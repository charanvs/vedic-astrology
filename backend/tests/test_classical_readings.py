"""Brihat Jataka references for Moon-sign, birth-Nakshatra and planet-in-house readings."""
import copy
import json

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, delete
from sqlalchemy.orm import sessionmaker

from app.core.config import get_settings
from app.db.session import get_db
from app.main import create_app
from app.models import BirthProfile, Location, User
from app.reports import interpretation
from app.reports.calculations import collect_kundli
from app.reports.interpretation import (CLASSICAL_PLANETS, HOUSES, build_forecast, build_house_readings, build_interpretation, classical,
    house_reading_text, readings)
from app.reports.localization import MissingTranslationError, translator
from tests.auth_helpers import authenticate
from tests.test_reports_step12 import synthetic_profile

TEXT_NAME = {"en": "Brihat Jataka", "hi": "बृहज्जातक", "pa": "ਬ੍ਰਿਹਤ ਜਾਤਕ"}
SAMHITA_NAME = {"en": "Brihat Samhita", "hi": "बृहत्संहिता", "pa": "ਬ੍ਰਿਹਤ ਸੰਹਿਤਾ"}
SATYACHARYA = {"en": "Satyacharya", "hi": "सत्याचार्य", "pa": "ਸਤਿਆਚਾਰੀਆ"}
# Brihat Samhita 104: Jupiter's transits from the Moon in verses 25-31, Saturn's in 39-45.
JUPITER_VERSE = {1: 25, 2: 25, 3: 26, 4: 26, 5: 27, 6: 28, 7: 29, 8: 30, 9: 30, 10: 31, 11: 31, 12: 31}
SATURN_VERSE = {1: 39, 2: 40, 3: 41, 4: 42, 5: 43, 6: 43, 7: 44, 8: 44, 9: 44, 10: 45, 11: 45, 12: 45}
DASHA_VERSE = {"sun": 12, "moon": 13, "mars": 14, "mercury": 15, "jupiter": 16, "venus": 17, "saturn": 18}
# Verse of Brihat Jataka chapter 16 that describes each Nakshatra (two per verse, Punarvasu alone in verse 4).
NAKSHATRA_VERSE = [1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14]
# Chapter 20: Sun 1-3, Moon 4-5, Mars and Mercury 6, Jupiter 7, Venus 8, Saturn 9; others borrow the Sun's or Jupiter's verse.
SUN_VERSE = {h: 1 if h <= 2 else 2 if h <= 6 else 3 for h in range(1, 13)}


def verses(refs):
    return [(ref["chapter"], ref["verse"]) for ref in refs]


def test_every_classical_reading_has_a_valid_reference():
    refs = classical()
    assert refs["sources"]["brihat-jataka"]["scan"] == "https://archive.org/details/brihatjataka00varaiala"
    assert refs["sources"]["brihat-samhita"]["scan"] == "https://wellcomecollection.org/works/hzaaf9ak"
    for sign in HOUSES:
        assert refs["lagna"][sign] == [{**refs["lagna"][sign][0], "source": "brihat-jataka", "chapter": 18, "verse": 20, "note": "satyacharya"}]
    for planet, verse in DASHA_VERSE.items():
        assert verses(refs["mahadasha"][planet]) == verses(refs["antardasha"][planet]) == [(8, verse)]
    for house in range(1, 13):
        jupiter, saturn = refs["gochara"]["jupiter"][str(house)], refs["gochara"]["saturn"][str(house)]
        assert verses(jupiter) == [(104, JUPITER_VERSE[house])] and verses(saturn) == [(104, SATURN_VERSE[house])]
        assert jupiter[0]["source"] == saturn[0]["source"] == "brihat-samhita"
        assert jupiter[0]["canvas"] == jupiter[0]["page"] + 234  # Wellcome image number for that printed page
    assert not {"rahu", "ketu"} & set(refs["mahadasha"]) and not {"rahu", "ketu"} & set(refs["gochara"])
    for sign in HOUSES:
        assert verses(refs["moon_rashi"][sign]) == [(17, int(sign))]
    for number, verse in enumerate(NAKSHATRA_VERSE, start=1):
        assert verses(refs["nakshatra"][str(number)]) == [(16, verse)]
    for house in range(1, 13):
        cited = {planet: verses(refs["planet_house"][planet][str(house)]) for planet in CLASSICAL_PLANETS}
        assert cited["sun"] == [(20, SUN_VERSE[house])]
        assert cited["moon"] == [(20, 4 if house <= 6 else 5)]
        assert cited["jupiter"] == [(20, 7)]
        assert cited["mars"] == ([(20, 6)] if house in (1, 2, 9) else [(20, 6), (20, SUN_VERSE[house])])
        assert cited["mercury"] == ([(20, 6)] if house <= 8 else [(20, 6), (20, SUN_VERSE[house])])
        assert cited["venus"] == ([(20, 8)] if house in (1, 5, 7) else [(20, 8), (20, 7)])
        assert cited["saturn"] == ([(20, 9)] if house == 1 else [(20, 9), (20, SUN_VERSE[house])])
    assert "rahu" not in refs["planet_house"] and "ketu" not in refs["planet_house"]


@pytest.mark.parametrize("language", ["en", "hi", "pa"])
def test_cited_readings_name_their_source(language):
    values, name = readings(language), TEXT_NAME[language]
    texts = [entry["text"] for group in ("moon_rashi", "nakshatra") for entry in values[group].values()]
    texts += [values["planet_house"][planet][house] for planet in CLASSICAL_PLANETS for house in HOUSES]
    texts += [text for houses in values["planet_house_variants"].values() for signs in houses.values() for text in signs.values()]
    texts += [values["mahadasha"][p]["text"] for p in CLASSICAL_PLANETS] + [values["antardasha"][p] for p in CLASSICAL_PLANETS]
    assert all(name in text for text in texts)
    assert all(name in entry["text"] and SATYACHARYA[language] in entry["text"] for entry in values["lagna"].values())
    assert all(SAMHITA_NAME[language] in values["gochara"][p][h] for p in ("jupiter", "saturn") for h in HOUSES)
    assert not any(name in values["mahadasha"][p]["text"] for p in ("rahu", "ketu"))


def test_missing_reference_fails_closed(tmp_path, monkeypatch):
    broken = copy.deepcopy(json.loads((interpretation.INTERPRETATION_ROOT / "classical.json").read_text(encoding="utf-8")))
    del broken["planet_house"]["venus"]["7"]
    broken["nakshatra"]["3"][0]["verse"] = 40
    for name in ("en.json", "hi.json", "pa.json"):
        (tmp_path / name).write_text((interpretation.INTERPRETATION_ROOT / name).read_text(encoding="utf-8"), encoding="utf-8")
    (tmp_path / "classical.json").write_text(json.dumps(broken), encoding="utf-8")
    monkeypatch.setattr(interpretation, "INTERPRETATION_ROOT", tmp_path)
    readings.cache_clear(); classical.cache_clear()
    try:
        with pytest.raises(MissingTranslationError, match=r"nakshatra\.3.*planet_house\.venus\.7"):
            classical()
    finally:
        readings.cache_clear(); classical.cache_clear()


def test_missing_translated_variant_fails_closed(tmp_path, monkeypatch):
    for name in ("en.json", "hi.json"):
        (tmp_path / name).write_text((interpretation.INTERPRETATION_ROOT / name).read_text(encoding="utf-8"), encoding="utf-8")
    hindi = json.loads((tmp_path / "hi.json").read_text(encoding="utf-8"))
    del hindi["planet_house_variants"]["saturn"]["1"]["10"]
    (tmp_path / "hi.json").write_text(json.dumps(hindi, ensure_ascii=False), encoding="utf-8")
    monkeypatch.setattr(interpretation, "INTERPRETATION_ROOT", tmp_path)
    readings.cache_clear()
    try:
        with pytest.raises(MissingTranslationError, match="planet_house_variants"):
            readings("hi")
    finally:
        readings.cache_clear()


def test_sign_specific_wording_follows_the_verse():
    values = readings("en")
    assert "as happy as a king" in house_reading_text(values, "saturn", "1", "7", "7")
    assert "poverty" in house_reading_text(values, "saturn", "1", "1", "1")
    assert "many children" in house_reading_text(values, "moon", "1", "1", "1")
    assert house_reading_text(values, "moon", "1", "3", "3") == values["planet_house"]["moon"]["1"]
    assert house_reading_text(values, "venus", "4", "9", "12").endswith("Venus in Pisces, as here, brings wealth.")
    assert "Pisces" not in house_reading_text(values, "venus", "4", "9", "11")


@pytest.mark.parametrize("language", ["en", "hi", "pa"])
def test_chart_readings_carry_sources(language):
    values = collect_kundli(synthetic_profile(), "summary", {"interpretation"}, "365.25_day", None)
    d1 = values["d1"]
    moon = next(p for p in d1["planets"] if p["identifier"] == "moon")
    items = {item["label_key"]: item for item in build_interpretation(d1, values["dasha"], language)}
    assert items["lagna"]["source"]["label"] == f"{TEXT_NAME[language]} 18.20 ({translator(language)('satyacharya_note')})"
    lord = values["dasha"]["current"]["mahadasha"]["planet_identifier"]
    if lord in DASHA_VERSE: assert items["current_mahadasha"]["source"]["label"] == f"{TEXT_NAME[language]} 8.{DASHA_VERSE[lord]}"
    else: assert items["current_mahadasha"]["source"] is None
    assert items["moon_rashi"]["source"]["label"] == f"{TEXT_NAME[language]} 17.{moon['rashi']['number']}"
    nakshatra_verse = NAKSHATRA_VERSE[moon["nakshatra"]["number"] - 1]
    assert items["birth_nakshatra"]["source"]["label"] == f"{TEXT_NAME[language]} 16.{nakshatra_verse}"
    assert items["birth_nakshatra"]["source"]["url"].startswith("https://archive.org/details/brihatjataka00varaiala/page/16")
    for item in build_house_readings(d1, language):
        if item["planet"] in ("rahu", "ketu"): assert item["source"] is None
        else: assert item["source"]["label"].startswith(TEXT_NAME[language] + " 20.")


# --- API ---------------------------------------------------------------------------------------------

engine = create_engine(get_settings().database_url(test=True), pool_pre_ping=True)
TestingSession = sessionmaker(bind=engine, expire_on_commit=False)
app = create_app()


def override_db():
    with TestingSession() as session:
        yield session


app.dependency_overrides[get_db] = override_db
client = TestClient(app)


@pytest.fixture
def owned_profile():
    client.cookies.clear()
    with TestingSession() as db:
        db.execute(delete(BirthProfile)); db.execute(delete(Location)); db.execute(delete(User)); db.commit()
    authenticate(client, TestingSession, app)
    location = client.post("/api/locations", json={"city": "Chandigarh", "state": "Chandigarh", "country": "India", "country_code": "IN",
        "latitude": 30.7333, "longitude": 76.7794, "timezone": "Asia/Kolkata"}).json()
    profile = client.post("/api/birth-profiles", json={"full_name": "Test Person", "gender": "prefer_not_to_say", "birth_date": "2000-01-15",
        "birth_time": "10:30:00", "birth_time_unknown": False, "location_id": location["id"]})
    assert profile.status_code == 201
    return profile.json()


def test_readings_endpoint_returns_cited_readings(owned_profile):
    response = client.get(f"/api/reports/birth-profiles/{owned_profile['id']}/readings", params={"language": "hi"})
    assert response.status_code == 200
    body = response.json()
    assert [item["label_key"] for item in body["items"]] == ["lagna", "moon_rashi", "birth_nakshatra", "current_mahadasha"]
    assert body["items"][1]["source"]["label"].startswith("बृहज्जातक 17.")
    assert body["items"][0]["source"]["label"].startswith("बृहज्जातक 18.20")
    assert body["items"][3]["period"] and body["items"][3]["source"]["label"].startswith("बृहज्जातक 8.")  # Sun Mahadasha for this profile
    assert len(body["house_readings"]) == 9 and body["labels"]["classical_source"] == "स्रोत"


def test_readings_endpoint_protects_other_users_profiles(owned_profile):
    authenticate(client, TestingSession, app)  # a different user
    assert client.get(f"/api/reports/birth-profiles/{owned_profile['id']}/readings").status_code == 404
    assert client.get(f"/api/reports/birth-profiles/{owned_profile['id']}/readings", params={"language": "fr"}).status_code == 422


def test_readings_endpoint_needs_exact_birth_time(owned_profile):
    client.patch(f"/api/birth-profiles/{owned_profile['id']}", json={"birth_time_unknown": True, "birth_time": None})
    response = client.get(f"/api/reports/birth-profiles/{owned_profile['id']}/readings")
    assert response.status_code == 422 and "birth time" in response.json()["detail"].lower()


@pytest.mark.parametrize("language", ["en", "hi", "pa"])
def test_forecast_cites_dasha_and_transit_verses(language):
    from datetime import UTC, datetime
    reference = datetime(2026, 11, 15, tzinfo=UTC)
    values = collect_kundli(synthetic_profile(), "summary", {"forecast"}, "365.25_day", reference)
    forecast = build_forecast(values["d1"], values["dasha"], values["transits"], values["forecast_window"], "Asia/Kolkata", language)
    assert forecast["periods"] and forecast["transits"]
    for period in forecast["periods"]:
        source = period["source"]
        assert source is None or source["label"].startswith(TEXT_NAME[language] + " 8.")
    for item in forecast["transits"]:
        if item["planet"] == "rahu": assert item["source"] is None
        else:
            verse = (JUPITER_VERSE if item["planet"] == "jupiter" else SATURN_VERSE)[item["house"]]
            assert item["source"]["label"] == f"{SAMHITA_NAME[language]} 104.{verse}"
            assert item["source"]["url"] == f"https://wellcomecollection.org/works/hzaaf9ak/items?canvas={item['source']['refs'][0]['canvas']}"
