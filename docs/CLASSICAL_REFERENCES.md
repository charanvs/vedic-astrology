# Classical references

## What is cited

Readings that cite a source follow two works by Varahamihira (6th century CE). They appear on the Kundli screen and in the PDF reports in English, Hindi and Punjabi.

| Reading | Count | Source | Layout |
|---|---|---|---|
| Lagna (rising sign) | 12 | Brihat Jataka 18.20, translator's note quoting **Satyacharya** | One passage per rising sign, numbered 1–12 in the note. |
| Moon in each sign | 12 | Brihat Jataka ch. 17, vv. 1–12 | v. 13: results are full only when the Moon, its sign and the sign's lord are strong. |
| Birth Nakshatra | 27 | Brihat Jataka ch. 16, vv. 1–14 | Two Nakshatras per verse; Punarvasu has v. 4 to itself. |
| Planets in houses (Sun–Saturn) | 84 | Brihat Jataka ch. 20, vv. 1–9 | Sun 1–3, Moon 4–5, Mars and Mercury 6, Jupiter 7, Venus 8, Saturn 9. Where a verse says "the same as the Sun" (or Jupiter), both verses are cited, e.g. *20.6, 20.2*. |
| Mahadasha (Sun–Saturn) | 7 | Brihat Jataka ch. 8, vv. 12–18 | Each verse gives the good results of a strong period and the bad results of a weak one (v. 19). |
| Antardasha (Sun–Saturn), in the forecast | 7 | Brihat Jataka ch. 8, vv. 12–18 | The commentator applies the same verses to sub-periods (translator's note to v. 12). |
| Jupiter transits from the Moon | 12 | Brihat Samhita ch. 104, vv. 25–31 | |
| Saturn transits from the Moon | 12 | Brihat Samhita ch. 104, vv. 39–45 | v. 46: results scale with the running dasha and one's station; v. 53: good results fail when the planet is debilitated or combust. |

**Sign-specific wording.** Where a verse depends on a sign, the reading uses that wording:
- Sun in the Ascendant with Aries or Libra rising.
- Moon in the Ascendant with Aries, Taurus or Cancer rising.
- Saturn in the Ascendant with Libra, Sagittarius, Capricorn, Aquarius or Pisces rising.
- Venus in Pisces.

**Still general readings.** These are labelled "General traditional reading; no classical verse is cited":
- **Rahu and Ketu** (in houses, dashas and transits): Varahamihira does not cover them.
- **Ashtakoota matching:** it comes from later Muhurta texts.

Saravali, Brihat Parashara Hora Shastra, Phaladeepika and Jataka Parijata cover Rahu and Ketu, but no public-domain copy could be found to check verse numbers against, so they are not cited.

## Editions and links

- **Brihat Jataka:** N. Chidambaram Iyer, 2nd edition, Madras 1905 (<https://archive.org/details/brihatjataka00varaiala>). Links go to the printed page: `/page/{page}/mode/1up`.
- **Brihat Samhita:** N. Chidambaram Iyer, Madura 1884–85 (<https://wellcomecollection.org/works/hzaaf9ak>). Links go to the viewer image: `items?canvas={canvas}`. Image *n* is printed page *n − 234* for chapter 104.
- **Copyright:** the translator died in January 1892 (preface to the 1905 edition). The Internet Archive marks the 1905 scan as not in copyright, and the Wellcome Collection marks the 1884–85 scan public domain.
- **Reference file:** `backend/app/reports/interpretations/classical.json`. It is shared by all languages. Each reference names its `source`, `chapter`, `verse` and printed `page`; Brihat Samhita references also have `canvas`. Lagna references carry `"note": "satyacharya"`.

## Wording rules

- **Our own words:** the readings are written for this app in modern, neutral language. No translated text is reproduced.
- **What is left out:** physical descriptions, and claims about health, disability and death. Satyacharya's lagna passages are largely about the manner of death, and none of that is used.
- **Harsh verses:** for example Ardra, Ashlesha and Hasta. These are kept as "tendencies to guard against", not dropped.
- **Variant readings:** where the translator records one, the reading mentions it.

## Safeguards

`app/reports/interpretation.py` fails closed if:
- any cited reading lacks a valid reference (known source, chapter, verse in range, page within that chapter, canvas where needed);
- a Hindi or Punjabi catalogue is missing a sign-specific variant.

`tests/test_classical_readings.py` also checks:
- every reference against the layout above;
- that every cited reading names its source in its own language;
- that the forecast cites the right dasha and transit verses.

The Classical Texts page (`/classical-texts`) lists the books and the public-domain copies; its copyright rule is described there.

## Study material in the app

The Classical Texts page has *In this app* and *Compare* tabs (`/classical-texts?tab=coverage`, `?tab=compare`). Their content is in `frontend/src/constants/classicalStudy.ts`; keep it in step with `classical.json` when references change. The comparisons are drawn only from the public-domain translations, so they can be checked page by page.
