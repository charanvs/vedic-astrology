// Study material for the Classical Texts page: what this app takes from the classical books, what it
// leaves out and why, and comparisons that can be checked against the public-domain translations.
// Wording is our own; verse numbers follow N. Chidambaram Iyer's translations (Brihat Jataka 1905,
// Brihat Samhita 1884-85). Keep this file in step with backend/app/reports/interpretations/classical.json.

export const BJ_SCAN = 'https://archive.org/details/brihatjataka00varaiala'
export const bjPage = (page: number) => `${BJ_SCAN}/page/${page}/mode/1up`
export const BS_SCAN = 'https://wellcomecollection.org/works/hzaaf9ak'
export const bsCanvas = (canvas: number) => `${BS_SCAN}/items?canvas=${canvas}`

export type CoverageStatus = 'cited' | 'general' | 'calculated'
export type CoverageRow = { reading: string; where: string; status: CoverageStatus; source: string; link?: string; note: string }

export const coverage: CoverageRow[] = [
  { reading: 'Lagna (rising sign), 12 readings', where: 'Kundli screen, PDF', status: 'cited', source: 'Satyacharya, quoted in the notes to Brihat Jataka 18.20', link: bjPage(179),
    note: 'Varahamihira says the Moon-sign results of chapter 17 also apply to the rising sign (18.20). His translator adds separate rising-sign readings from the astrologer Satyacharya, which the app uses. Most of that passage is about the manner of death, which we leave out.' },
  { reading: 'Moon sign, 12 readings', where: 'Kundli screen, PDF', status: 'cited', source: 'Brihat Jataka 17.1–12', link: bjPage(168),
    note: 'Verse 17.13 adds that the results are full only when the Moon, its sign and the sign’s lord are strong.' },
  { reading: 'Birth Nakshatra, 27 readings', where: 'Kundli screen, PDF', status: 'cited', source: 'Brihat Jataka 16.1–14', link: bjPage(164),
    note: 'Two Nakshatras per verse (Punarvasu has verse 4 alone). The same chapter also appears in Brihat Samhita as chapter 101; see Compare.' },
  { reading: 'Sun to Saturn in the 12 houses, 84 readings', where: 'Kundli screen, PDF', status: 'cited', source: 'Brihat Jataka 20.1–9', link: bjPage(189),
    note: 'Where a verse says a planet gives “the same results as the Sun” (or Jupiter), both verses are cited. Sign-specific wording is used where the verse gives it.' },
  { reading: 'Rahu and Ketu in the houses', where: 'Kundli screen, PDF', status: 'general', source: '—',
    note: 'Brihat Jataka’s chapter on planets in houses covers only the Sun to Saturn. Later books (Saravali, BPHS, Phaladeepika) cover Rahu and Ketu, but we found no public-domain copy to check their verses against.' },
  { reading: 'Mahadasha of the Sun to Saturn', where: 'Kundli screen, PDF', status: 'cited', source: 'Brihat Jataka 8.12–18', link: bjPage(88),
    note: 'Each verse gives the good results of a strong period and the bad results of a weak one (8.19). Only the results are taken from Brihat Jataka; the dates come from Vimshottari, a different system (see Compare).' },
  { reading: 'Antardasha of the Sun to Saturn', where: 'PDF forecast', status: 'cited', source: 'Brihat Jataka 8.12–18', link: bjPage(88),
    note: 'The commentator on Brihat Jataka applies the same verses to sub-periods (translator’s note to 8.12).' },
  { reading: 'Mahadasha and Antardasha of Rahu and Ketu', where: 'Kundli screen, PDF', status: 'general', source: '—',
    note: 'Brihat Jataka has no Rahu or Ketu periods. Vimshottari periods of the nodes are described in BPHS, which we could not verify against a free copy.' },
  { reading: 'Jupiter and Saturn transits from the Moon', where: 'PDF forecast', status: 'cited', source: 'Brihat Samhita 104.25–31 and 104.39–45', link: bsCanvas(481),
    note: 'Verse 104.46 says a good transit gives results only in proportion to the running dasha and one’s station in life.' },
  { reading: 'Rahu–Ketu transit', where: 'PDF forecast', status: 'general', source: '—', note: 'Brihat Samhita 104 does not cover the nodes.' },
  { reading: 'Kundli matching (Ashtakoota)', where: 'Matching screen, PDF', status: 'general', source: '—',
    note: 'The eight-koota scoring comes from later Muhurta texts, not from any of the ten books listed here.' },
  { reading: 'Planetary positions, Panchang, D9 and D10 charts', where: 'Their own screens', status: 'calculated', source: 'Swiss Ephemeris, Lahiri ayanamsa',
    note: 'These are calculations, not readings. Positions use a modern ephemeris, not Surya Siddhanta rules, so they can differ from a traditional Saura Panchang.' },
]

export type Omission = { topic: string; source: string; reason: string }

/** Parts of Brihat Jataka the app does not use, and why. */
export const omissions: Omission[] = [
  { topic: 'Length of life and early death', source: 'Brihat Jataka ch. 6–7, 25', reason: 'Deliberately left out. Predicting death or illness can cause real harm, and the app does not do it.' },
  { topic: 'Health, disability and physical appearance', source: 'Throughout', reason: 'Deliberately left out of every reading, for the same reason.' },
  { topic: 'Yogas (Raja, Nabhasa, lunar, two-planet, ascetic)', source: 'Brihat Jataka ch. 11–15, 22–23', reason: 'Not yet calculated. Each yoga needs its own tested detection rule; a possible next step.' },
  { topic: 'Planetary aspects', source: 'Brihat Jataka ch. 19', reason: 'Not yet calculated. Results depend on combinations of the Moon’s sign and the aspecting planet.' },
  { topic: 'Ashtakavarga', source: 'Brihat Jataka ch. 9', reason: 'Not yet calculated. The transit forecast also skips Ashtakavarga and Vedha refinements, and says so.' },
  { topic: 'Planets in each sign (other than the Moon)', source: 'Brihat Jataka ch. 18', reason: 'Not yet used; the readings cover the Moon’s sign and every planet’s house.' },
  { topic: 'Transits of the Sun, Moon, Mars, Mercury and Venus', source: 'Brihat Samhita 104.5–24, 32–38', reason: 'The forecast follows only the slow planets, whose transits last long enough to plan around.' },
  { topic: 'Horoscopes of women, conception, lost horoscopes, drekkana images', source: 'Brihat Jataka ch. 4, 24, 26, 27', reason: 'Outside the scope of a birth-chart reading, or based on assumptions about women and family that the app does not repeat.' },
  { topic: 'The Jaimini system', source: 'Jaimini Sutras', reason: 'The app does not calculate chara karakas, sign aspects or chara dasha, so there is nothing to attach these sutras to.' },
]

export const writingRules = [
  'Every reading is written for this app in modern, neutral language. No translated text is copied.',
  'A citation is added only when the reading says what the verse says; otherwise the reading is marked as general.',
  'Harsh verses (for example Ardra, Ashlesha and Hasta) are kept as tendencies to guard against, not removed.',
  'Where the translator records another reading of a verse, the app mentions it.',
  'Readings are traditional beliefs, not scientific predictions, and must not guide medical, legal or financial decisions.',
]

// --- Compare ----------------------------------------------------------------------------------

export type NakshatraDifference = { nakshatra: string; jataka: string; samhita: string }

/** Brihat Jataka 16 and Brihat Samhita 101 give the same 27 descriptions; these are the places where they differ. */
export const nakshatraDifferences: NakshatraDifference[] = [
  { nakshatra: 'Ashwini (v. 1)', jataka: 'popular', samhita: 'of pleasant manners' },
  { nakshatra: 'Ardra (v. 3)', jataka: 'given to cruelty', samhita: 'troublesome' },
  { nakshatra: 'Magha (v. 6)', jataka: 'very rich and living in comfort', samhita: 'wealth and comfort not mentioned' },
  { nakshatra: 'Purva Phalguni (v. 6)', jataka: 'good-looking', samhita: 'appearance not mentioned' },
  { nakshatra: 'Uttara Phalguni (v. 7)', jataka: 'living in comfort', samhita: 'living in comfort and luxury' },
  { nakshatra: 'Swati (v. 8)', jataka: '“unable to bear thirst” given only as another reading', samhita: '“unable to bear thirst” in the main text' },
  { nakshatra: 'Vishakha (v. 9)', jataka: 'clear in speech; “skilled at earning” given as another reading', samhita: 'both clear in speech and skilled at earning' },
  { nakshatra: 'Purva Bhadrapada (v. 13)', jataka: 'clear in speech; “skilled at earning” given as another reading', samhita: 'both clear in speech and skilled at earning' },
  { nakshatra: 'Revati (v. 14)', jataka: 'liked by all and brave in battle', samhita: 'of pleasant manners and deeply learned' },
]

export type CompareRow = { aspect: string; left: string; right: string }

export const dashaComparison: { left: string; right: string; rows: CompareRow[] } = {
  left: 'Brihat Jataka ch. 8', right: 'Vimshottari (used for dates in this app)',
  rows: [
    { aspect: 'Which period comes first', left: 'The strongest of the Lagna, Sun and Moon, then planets in the angles, the next houses and the remaining houses from it (8.1–2)', right: 'The lord of the Moon’s birth Nakshatra' },
    { aspect: 'Length of each period', left: 'Worked out from each planet’s share of the life span; at full strength the Sun gives 19 years, the Moon 25, Mars 15, Mercury 12, Jupiter 15, Venus 21, Saturn 20 (7.1, 8.2)', right: 'Fixed: Ketu 7, Venus 20, Sun 6, Moon 10, Mars 7, Rahu 18, Jupiter 16, Saturn 19, Mercury 17 years' },
    { aspect: 'Sub-periods', left: 'Fractions set by where other planets sit from the period lord: same house ½, 5th or 9th ⅓, 7th ⅐, 4th or 8th ¼ (8.3–4)', right: 'In proportion to each planet’s period, in the fixed order starting from the period lord' },
    { aspect: 'Rahu and Ketu', left: 'Not included', right: 'Included (25 of the 120 years)' },
    { aspect: 'A fixed 120-year scheme', left: 'Yes, the “natural” periods: Moon 1, Mars 2, Mercury 9, Venus 20, Jupiter 18, Sun 20, Saturn 50 years (8.9)', right: 'Yes, the whole system totals 120 years' },
    { aspect: 'Good or bad period', left: 'Judged from the lord’s dignity: exalted, debilitated, rising towards or falling from exaltation (8.5–8)', right: 'Judged by later texts from the lord’s house, rulership and strength' },
  ],
}

/** Brihat Samhita 104.4: houses from the natal Moon where each planet's transit is favourable. */
export const transitSummary: { planet: string; favourable: string }[] = [
  { planet: 'Sun', favourable: '3, 6, 10, 11' },
  { planet: 'Moon', favourable: '1, 3, 6, 7, 10, 11' },
  { planet: 'Mars', favourable: '3, 6, 11' },
  { planet: 'Mercury', favourable: '2, 4, 6, 8, 10, 11' },
  { planet: 'Jupiter', favourable: '2, 5, 7, 9, 11' },
  { planet: 'Venus', favourable: 'unfavourable only in 6, 7 and 10' },
  { planet: 'Saturn', favourable: '3, 6, 11' },
]

export const transitCheck: CompareRow[] = [
  { aspect: 'Jupiter', left: '2, 5, 7, 9, 11', right: 'Good results in exactly these houses (104.25–31): wealth and pleasures, children and property, comfort, success, recovery of wealth' },
  { aspect: 'Saturn', left: '3, 6, 11', right: 'Clearly good in the 3rd and 6th (104.41, 43); mixed in the 11th, which brings wealth but a hardened heart (104.45)' },
]

export const transitTiming = 'Brihat Samhita 104.49–50 adds when a transit acts: the Sun and Mars in the first half of a sign, the Moon and Saturn in the second half, and Mercury throughout.'

export const astronomyComparison: { left: string; right: string; rows: CompareRow[] } = {
  left: 'Surya Siddhanta', right: 'This app',
  rows: [
    { aspect: 'Method', left: 'Mean motions from whole numbers of revolutions in a great cycle, then corrections for true position', right: 'Swiss Ephemeris, a numerical ephemeris based on NASA JPL data' },
    { aspect: 'Length of the sidereal year', left: 'About 365.2588 days (365 days 6 hours 12 minutes 36.56 seconds, after Burgess)', right: 'About 365.2564 days, the modern value' },
    { aspect: 'Start of the zodiac', left: 'Fixed by the text’s own rules', right: 'Lahiri ayanamsa, the Indian government standard' },
    { aspect: 'Effect', left: 'Basis of traditional Saura Panchangs', right: 'Tithi and Nakshatra end times can differ from such Panchangs by minutes or more' },
  ],
}

export const schoolComparison: { left: string; right: string; rows: CompareRow[] } = {
  left: 'Parashari (followed by this app)', right: 'Jaimini',
  rows: [
    { aspect: 'Significators', left: 'Fixed: the Sun for the father, the Moon for the mother, and so on', right: 'Variable (chara karakas), ranked by degree; the planet with the highest degree is the Atmakaraka' },
    { aspect: 'Aspects', left: 'Planets aspect the 7th house; Mars also the 4th and 8th, Jupiter the 5th and 9th, Saturn the 3rd and 10th', right: 'Signs aspect signs (rashi drishti)' },
    { aspect: 'Dashas', left: 'Mainly Vimshottari, from the Moon’s Nakshatra', right: 'Sign-based, such as chara dasha' },
    { aspect: 'Special points', left: 'Divisional charts such as D9 and D10', right: 'Arudha padas, karakamsha and others' },
    { aspect: 'In this app', left: 'Vimshottari dasha, D9 and D10 charts, whole-sign houses', right: 'Not calculated' },
  ],
}
