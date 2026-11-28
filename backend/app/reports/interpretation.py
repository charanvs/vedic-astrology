"""Rule-based traditional readings keyed by verified calculation results.

Each reading is selected deterministically from app/reports/interpretations/<lang>.json
using the engine's stable identifiers, so the text can never contradict the chart.

Readings with a classical source follow Varahamihira: Brihat Jataka for the Lagna (Satyacharya, as
quoted in its notes), Moon sign, birth Nakshatra, planets in houses and the periods of the Sun to
Saturn; Brihat Samhita for the transits of Jupiter and Saturn. Their chapter/verse references live in
interpretations/classical.json, which is shared by all languages and must cover every one of them.
"""
import json
from datetime import datetime
from decimal import Decimal
from functools import lru_cache
from zoneinfo import ZoneInfo
from app.reports.config import INTERPRETATION_ROOT, SUPPORTED_LANGUAGES
from app.reports.localization import MissingTranslationError, translator

PLANETS = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn", "rahu", "ketu")
HOUSES = tuple(str(number) for number in range(1, 13))
REQUIRED_KEYS = {
    "lagna": set(HOUSES),
    "moon_rashi": set(HOUSES),
    "nakshatra": {str(number) for number in range(1, 28)},
    "mahadasha": set(PLANETS),
    "matching_bands": {"excellent", "good", "average", "low"},
}
KOOTAS = ("varna", "vashya", "tara", "yoni", "graha_maitri", "gana", "bhakoot", "nadi")
KOOTA_STATES = ("full", "partial", "none")
TRANSIT_PLANETS = ("jupiter", "saturn", "rahu")
GOCHARA_BODIES = ("jupiter", "saturn", "rahu", "ketu")
CLASSICAL_PLANETS = ("sun", "moon", "mars", "mercury", "jupiter", "venus", "saturn")
TEMPLATES = {"house_title": ("{planet}", "{house}"), "antardasha_title": ("{maha}", "{antar}"),
    "antardasha_house_template": ("{planet}", "{house}", "{focus}"), "transit_title": ("{planet}", "{sign}", "{house}"),
    "node_transit_title": ("{rahu_sign}", "{rahu_house}", "{ketu_sign}", "{ketu_house}")}


@lru_cache(maxsize=3)
def readings(language: str) -> dict:
    if language not in SUPPORTED_LANGUAGES: raise ValueError(f"Unsupported report language: {language}")
    values = json.loads((INTERPRETATION_ROOT / f"{language}.json").read_text(encoding="utf-8"))
    for group, keys in REQUIRED_KEYS.items():
        entries = values.get(group, {})
        missing = sorted(key for key in keys if not (entries.get(key, {}).get("title") and entries.get(key, {}).get("text")))
        if missing: raise MissingTranslationError(f"Missing {language} interpretation entries in {group}: {', '.join(missing)}")
    names, ordinals, houses = values.get("planet_names", {}), values.get("house_ordinals", {}), values.get("planet_house", {})
    missing = [f"planet_names.{p}" for p in PLANETS if not names.get(p)] + [f"house_ordinals.{h}" for h in HOUSES if not ordinals.get(h)]
    missing += [f"planet_house.{p}.{h}" for p in PLANETS for h in HOUSES if not houses.get(p, {}).get(h)]
    kootas = values.get("matching_kootas", {})
    missing += [f"matching_kootas.{k}.{f}" for k in KOOTAS for f in ("title", *KOOTA_STATES) if not kootas.get(k, {}).get(f)]
    missing += [f"{group}.{h}" for group in ("sign_names", "house_focus") for h in HOUSES if not values.get(group, {}).get(h)]
    missing += [f"antardasha.{p}" for p in PLANETS if not values.get("antardasha", {}).get(p)]
    missing += [f"gochara.{p}.{h}" for p in GOCHARA_BODIES for h in HOUSES if not values.get("gochara", {}).get(p, {}).get(h)]
    missing += [key for key, placeholders in TEMPLATES.items() if not all(p in values.get(key, "") for p in placeholders)]
    if missing: raise MissingTranslationError(f"Missing {language} interpretation entries: {', '.join(missing)}")
    if "planet_sign_extra" not in values or "planet_house_variants" not in values:
        raise MissingTranslationError(f"Missing {language} interpretation entries: planet_house_variants, planet_sign_extra")
    if language != "en":
        baseline = readings("en")
        def keys(group: str, data: dict) -> set:
            if group == "planet_sign_extra": return {(p, s) for p, signs in data[group].items() for s, text in signs.items() if text}
            return {(p, h, s) for p, houses in data[group].items() for h, signs in houses.items() for s, text in signs.items() if text}
        for group in ("planet_house_variants", "planet_sign_extra"):
            missing_keys = keys(group, baseline) - keys(group, values)
            if missing_keys: raise MissingTranslationError(f"Missing {language} interpretation entries in {group}: {sorted(missing_keys)}")
    return values


def _valid_refs(refs, sources) -> bool:
    if not refs: return False
    for ref in refs:
        source = sources.get(ref.get("source"))
        chapter = source and source["chapters"].get(str(ref.get("chapter")))
        if not chapter or not 1 <= ref.get("verse", 0) <= chapter["verses"]: return False
        if not chapter["pages"][0] <= ref.get("page", 0) <= chapter["pages"][1]: return False
        if "{canvas}" in source["page_url"] and not ref.get("canvas"): return False
        if ref.get("note") not in (None, "satyacharya"): return False
    return True


CITED_GROUPS = (("lagna", HOUSES), ("moon_rashi", HOUSES), ("nakshatra", tuple(str(n) for n in range(1, 28))),
    ("mahadasha", CLASSICAL_PLANETS), ("antardasha", CLASSICAL_PLANETS))
CITED_TRANSITS = ("jupiter", "saturn")


@lru_cache(maxsize=1)
def classical() -> dict:
    """Varahamihira verse references. Fails closed if any cited reading lacks a valid reference."""
    values = json.loads((INTERPRETATION_ROOT / "classical.json").read_text(encoding="utf-8"))
    sources, problems = values["sources"], []
    for group, keys in CITED_GROUPS:
        problems += [f"{group}.{k}" for k in keys if not _valid_refs(values.get(group, {}).get(k), sources)]
    problems += [f"planet_house.{p}.{h}" for p in CLASSICAL_PLANETS for h in HOUSES
                 if not _valid_refs(values.get("planet_house", {}).get(p, {}).get(h), sources)]
    problems += [f"planet_sign_extra.{p}.{s}" for p, signs in readings("en")["planet_sign_extra"].items() for s in signs
                 if not _valid_refs(values.get("planet_sign_extra", {}).get(p, {}).get(s), sources)]
    problems += [f"gochara.{p}.{h}" for p in CITED_TRANSITS for h in HOUSES
                 if not _valid_refs(values.get("gochara", {}).get(p, {}).get(h), sources)]
    if not _valid_refs(values.get("strength"), sources): problems.append("strength")
    if problems: raise MissingTranslationError(f"Missing or invalid classical references: {', '.join(problems)}")
    return values


def cited(group: str, *keys: str) -> list[dict] | None:
    """The references for a reading, or None when it is a general traditional reading."""
    node = classical().get(group)
    for key in keys: node = node.get(key) if isinstance(node, dict) else None
    return node or None


def classical_source(refs: list[dict] | None, language: str) -> dict | None:
    """A citation such as "Brihat Jataka 20.6, 20.2", linked to the printed page of the first verse."""
    if not refs: return None
    sources, t = classical()["sources"], translator(language)
    parts: list[tuple[str, list[str]]] = []
    for ref in refs:
        number = f"{ref['chapter']}.{ref['verse']}" + (f" ({t('satyacharya_note')})" if ref.get("note") else "")
        if parts and parts[-1][0] == ref["source"]: parts[-1][1].append(number)
        else: parts.append((ref["source"], [number]))
    label = "; ".join(f"{t(sources[source]['label_key'])} {', '.join(numbers)}" for source, numbers in parts)
    first = refs[0]
    return {"text_id": first["source"], "label": label, "refs": [dict(ref) for ref in refs],
        "url": sources[first["source"]]["page_url"].format(page=first["page"], canvas=first.get("canvas", ""))}


def house_reading_text(values: dict, planet: str, house: str, lagna_sign: str, planet_sign: str) -> str:
    """The planet-in-house text, using Brihat Jataka's sign-specific wording where the verse gives one."""
    text = values["planet_house_variants"].get(planet, {}).get(house, {}).get(lagna_sign) or values["planet_house"][planet][house]
    extra = values["planet_sign_extra"].get(planet, {}).get(planet_sign)
    return f"{text} {extra}" if extra else text


def build_interpretation(d1: dict, dasha: dict, language: str) -> list[dict]:
    values = readings(language)
    moon = next(planet for planet in d1["planets"] if planet["identifier"] == "moon")
    mahadasha = dasha["current"]["mahadasha"]
    lagna, moon_sign, nakshatra = str(d1["lagna"]["rashi"]["number"]), str(moon["rashi"]["number"]), str(moon["nakshatra"]["number"])
    lord = mahadasha["planet_identifier"]
    return [
        {"label_key": "lagna", **values["lagna"][lagna], "source": classical_source(cited("lagna", lagna), language)},
        {"label_key": "moon_rashi", **values["moon_rashi"][moon_sign], "source": classical_source(cited("moon_rashi", moon_sign), language)},
        {"label_key": "birth_nakshatra", **values["nakshatra"][nakshatra], "source": classical_source(cited("nakshatra", nakshatra), language)},
        {"label_key": "current_mahadasha", **values["mahadasha"][lord], "period": (mahadasha["start_local"].date(), mahadasha["end_local"].date()),
            "source": classical_source(cited("mahadasha", lord), language)},
    ]


def build_house_readings(d1: dict, language: str) -> list[dict]:
    values = readings(language)
    by_planet = {planet["identifier"]: planet for planet in d1["planets"]}
    lagna_sign = str(d1["lagna"]["rashi"]["number"])
    items = []
    for identifier in PLANETS:
        house, sign = str(by_planet[identifier]["house"]), str(by_planet[identifier]["rashi"]["number"])
        title = values["house_title"].format(planet=values["planet_names"][identifier], house=values["house_ordinals"][house])
        refs = list(cited("planet_house", identifier, house) or [])
        if refs and values["planet_sign_extra"].get(identifier, {}).get(sign):
            refs += [ref for ref in cited("planet_sign_extra", identifier, sign) or [] if ref not in refs]
        source = classical_source(refs, language)
        items.append({"planet": identifier, "house": int(house), "title": title,
            "text": house_reading_text(values, identifier, house, lagna_sign, sign), "source": source})
    return items


def score_band(total: Decimal) -> str:
    if total >= 33: return "excellent"
    if total >= 25: return "good"
    if total >= 18: return "average"
    return "low"


def koota_state(score: Decimal, maximum: Decimal) -> str:
    if score >= maximum: return "full"
    return "partial" if score > 0 else "none"


def build_matching_interpretation(result: dict, language: str) -> dict:
    values = readings(language)
    by_id = {koota["id"]: koota for koota in result["kootas"]}
    kootas = []
    for identifier in KOOTAS:
        koota, entry = by_id[identifier], values["matching_kootas"][identifier]
        kootas.append({"id": identifier, "title": entry["title"], "score": koota["score"], "maximum": koota["maximum"], "text": entry[koota_state(koota["score"], koota["maximum"])]})
    return {"band": values["matching_bands"][score_band(Decimal(result["total_score"]))], "kootas": kootas}


def build_forecast(d1: dict, dasha: dict, transits: dict, window: tuple[datetime, datetime], timezone: str, language: str) -> dict:
    values, zone, (start, end) = readings(language), ZoneInfo(timezone), window
    names, ordinals = values["planet_names"], values["house_ordinals"]
    houses = {planet["identifier"]: str(planet["house"]) for planet in d1["planets"]}
    moon_sign = next(planet for planet in d1["planets"] if planet["identifier"] == "moon")["rashi"]["number"]
    periods = []
    for mahadasha in dasha["mahadashas"]:
        for antardasha in mahadasha["children"]:
            if antardasha["end_utc"] <= start or antardasha["start_utc"] >= end: continue
            lord, house = antardasha["planet_identifier"], houses[antardasha["planet_identifier"]]
            focus = values["antardasha_house_template"].format(planet=names[lord], house=ordinals[house], focus=values["house_focus"][house])
            periods.append({"title": values["antardasha_title"].format(maha=names[mahadasha["planet_identifier"]], antar=names[lord]),
                "start": antardasha["start_local"].date(), "end": antardasha["end_local"].date(),
                "current": antardasha["start_utc"] <= start < antardasha["end_utc"], "text": f"{values['antardasha'][lord]} {focus}",
                "source": classical_source(cited("antardasha", lord), language)})
    items = []
    for planet in TRANSIT_PLANETS:
        for segment in transits[planet]:
            house = str((segment.sign - moon_sign) % 12 + 1)
            item = {"planet": planet, "sign": segment.sign, "house": int(house),
                "start": segment.start_utc.astimezone(zone).date(), "end": segment.end_utc.astimezone(zone).date(),
                "current": segment.start_utc <= start < segment.end_utc,
                "source": classical_source(cited("gochara", planet, house), language) if planet in CITED_TRANSITS else None}
            if planet == "rahu":
                ketu_sign = (segment.sign + 5) % 12 + 1
                ketu_house = str((ketu_sign - moon_sign) % 12 + 1)
                item.update(ketu_sign=ketu_sign, ketu_house=int(ketu_house), text=f"{values['gochara']['rahu'][house]} {values['gochara']['ketu'][ketu_house]}",
                    title=values["node_transit_title"].format(rahu_sign=values["sign_names"][str(segment.sign)], rahu_house=ordinals[house],
                        ketu_sign=values["sign_names"][str(ketu_sign)], ketu_house=ordinals[ketu_house]))
            else:
                item.update(text=values["gochara"][planet][house],
                    title=values["transit_title"].format(planet=names[planet], sign=values["sign_names"][str(segment.sign)], house=ordinals[house]))
            items.append(item)
    items.sort(key=lambda item: (item["start"], TRANSIT_PLANETS.index(item["planet"])))
    return {"periods": periods, "transits": items}
