// Classical Jyotish texts shown on the Classical Texts page.
//
// Copyright rule for links (see the page's "How we choose links" section):
//   A free copy is linked only when it was published in 1930 or earlier (public domain in the
//   United States, where the scans are hosted) AND its translator or editor died more than 60
//   years ago (India: life + 60 years) or the holding library marks the scan public domain.
//   Links go only to libraries and archives, never to uploaded copies of modern translations.
// Summaries are written for this site; no translated text is reproduced.

export type TextCategory = 'Astronomy' | 'Natal astrology' | 'Mundane astrology' | 'Jaimini system'

export type FreeCopy = {
  title: string
  detail: string
  url: string
  library: string
  /** Why this copy is safe to link. */
  basis: string
}

export type ClassicalText = {
  id: string
  name: string
  sanskrit: string
  author: string
  period: string
  category: TextCategory
  summary: string
  topics: string[]
  freeCopies: FreeCopy[]
  /** Modern translations, named for reference only. They are in copyright and are not linked. */
  modernTranslations: string[]
  /** Shown when there is no free copy, or when there is something else readers should know. */
  note?: string
  related?: { label: string; path: string }[]
  /** Whether this app's readings cite the book, and what for (or why not). */
  inApp: { used: boolean; detail: string }
}

export const classicalTexts: ClassicalText[] = [
  {
    id: 'vedanga-jyotisha',
    inApp: { used: false, detail: 'Astronomy and calendar only, so there are no readings to cite.' },
    name: 'Vedanga Jyotisha',
    sanskrit: 'वेदाङ्गज्योतिष',
    author: 'Lagadha',
    period: 'Late Vedic period; scholars’ dates range widely, from about 1400 BCE to the later first millennium BCE',
    category: 'Astronomy',
    summary:
      'The oldest surviving Indian text on astronomy. It is a short calendar manual that tells priests how to time Vedic rituals by the Sun and Moon. It survives in two versions, linked to the Rig Veda and the Yajur Veda.',
    topics: ['Five-year cycle (yuga) of solar and lunar years', 'Sun and Moon at the solstices', 'Tithis and nakshatras for fixing ritual days', 'Units of time'],
    freeCopies: [
      {
        title: 'Contributions to the Explanation of the Jyotisha-Vedánga',
        detail: 'G. Thibaut, Journal of the Asiatic Society of Bengal, vol. 46 (1877). Text with English explanation.',
        url: 'https://biostor.org/reference/281345',
        library: 'BioStor (Biodiversity Heritage Library)',
        basis: 'Published 1877; Thibaut died in 1914.',
      },
      {
        title: 'Vedic Chronology and Vedanga Jyotisha',
        detail: 'B. G. Tilak (1925, published after his death). A study of the text and its dating.',
        url: 'https://archive.org/details/vedicchronologya033083mbp',
        library: 'Internet Archive (Universal Library)',
        basis: 'Published 1925; Tilak died in 1920.',
      },
    ],
    modernTranslations: ['T. S. Kuppanna Sastry and K. V. Sarma, Indian National Science Academy (1985)'],
  },
  {
    id: 'surya-siddhanta',
    inApp: { used: false, detail: 'Astronomy only. The app calculates with a modern ephemeris instead of its rules (see Compare).' },
    name: 'Surya Siddhanta',
    sanskrit: 'सूर्यसिद्धान्त',
    author: 'Unknown; tradition says the Sun god taught it to Maya',
    period: 'Core text about the 4th–5th century CE, revised in later centuries',
    category: 'Astronomy',
    summary:
      'The best-known classical textbook of Indian astronomy. It explains how to work out the mean and true positions of the planets, predict eclipses and keep time. Many traditional Panchangs were calculated by its rules.',
    topics: ['Units of time and the yuga cycle', 'Mean and true planetary positions', 'Solar and lunar eclipses', 'Planetary conjunctions', 'Astronomical instruments'],
    freeCopies: [
      {
        title: 'Translation of the Sûrya-Siddhânta, a Text-Book of Hindu Astronomy',
        detail: 'Rev. Ebenezer Burgess, with notes by W. D. Whitney. Journal of the American Oriental Society, vol. 6 (1860).',
        url: 'https://archive.org/details/jstor-592174',
        library: 'Internet Archive (JSTOR Early Journal Content)',
        basis: 'Published 1860; the translator and editor both died in the 1800s.',
      },
    ],
    modernTranslations: [],
    note: 'This app calculates positions with the modern Swiss Ephemeris, not with Surya Siddhanta rules, so its numbers can differ from a traditional Saura Panchang.',
    related: [{ label: 'Daily Panchang', path: '/panchang' }],
  },
  {
    id: 'panchasiddhantika',
    inApp: { used: false, detail: 'Astronomy only, so there are no readings to cite.' },
    name: 'Panchasiddhantika',
    sanskrit: 'पञ्चसिद्धान्तिका',
    author: 'Varahamihira',
    period: '6th century CE',
    category: 'Astronomy',
    summary:
      'Varahamihira’s summary of the five astronomical schools of his day: Paulisha, Romaka, Vasishtha, Saura and Paitamaha. Several of these systems survive only through this book, which also shows the Greek influence on Indian astronomy.',
    topics: ['The five siddhantas compared', 'Calendar and time calculations', 'Planetary and eclipse methods', 'Early Indian trigonometry'],
    freeCopies: [
      {
        title: 'The Panchasiddhantika: the Astronomical Work of Varaha Mihira',
        detail: 'G. Thibaut and Mahamahopadhyaya Sudhakara Dvivedi, Benares (1889). Sanskrit text, Sanskrit commentary and English translation.',
        url: 'https://archive.org/details/in.ernet.dli.2015.110157',
        library: 'Internet Archive (Digital Library of India)',
        basis: 'Published 1889; Thibaut died in 1914 and Dvivedi in 1910.',
      },
    ],
    modernTranslations: ['O. Neugebauer and D. Pingree, The Pañcasiddhāntikā of Varāhamihira (1970–71)'],
  },
  {
    id: 'brihat-jataka',
    inApp: { used: true, detail: 'Lagna (through the Satyacharya note), Moon sign, birth Nakshatra, planets in houses and the dashas of the Sun to Saturn.' },
    name: 'Brihat Jataka',
    sanskrit: 'बृहज्जातक',
    author: 'Varahamihira',
    period: '6th century CE',
    category: 'Natal astrology',
    summary:
      'Varahamihira’s compact standard work on reading a birth chart. Most later writers on natal astrology build on it, and many of its verses are still quoted today.',
    topics: ['Nature of signs and planets', 'Planetary strength', 'Yogas, including Nabhasa and Raja yogas', 'Longevity', 'Results of planets in signs and houses'],
    freeCopies: [
      {
        title: 'The Brihat Jataka of Varaha Mihira (second edition)',
        detail: 'Translated into English by N. Chidambaram Iyer, revised by him before his death; Madras (1905). The verse references in this app follow this edition.',
        url: 'https://archive.org/details/brihatjataka00varaiala',
        library: 'Internet Archive (University of California Libraries)',
        basis: 'Published 1905; the translator died in 1892.',
      },
      {
        title: 'The Brihat Jataka of Varaha Mihira (first edition)',
        detail: 'Translated into English by N. Chidambaram Iyer, Madras (1885).',
        url: 'https://wellcomecollection.org/works/afmgm695',
        library: 'Wellcome Collection',
        basis: 'Published 1885; the translator died in 1892.',
      },
    ],
    modernTranslations: ['V. Subrahmanya Sastri', 'B. Suryanarain Rao'],
    note: 'This app’s Moon-sign, birth-Nakshatra, planet-in-house and dasha readings (Sun to Saturn) are based on chapters 8, 16, 17 and 20 of this book, and its Lagna readings on the Satyacharya passages quoted in the translator’s notes to 18.20. Each reading cites its verse.',
    related: [{ label: 'Kundli readings', path: '/kundli' }],
  },
  {
    id: 'brihat-samhita',
    inApp: { used: true, detail: 'Jupiter and Saturn transits (ch. 104). Its Nakshatra chapter (101) is compared with Brihat Jataka 16.' },
    name: 'Brihat Samhita',
    sanskrit: 'बृहत्संहिता',
    author: 'Varahamihira',
    period: '6th century CE',
    category: 'Mundane astrology',
    summary:
      'An encyclopaedia of over a hundred chapters. It covers what planetary movements mean for countries, rulers and harvests, along with weather and rain forecasting, omens, architecture, temple images and gems.',
    topics: ['Planets, comets and eclipses and their effects on the world', 'Rainfall and weather forecasting', 'Earthquakes and omens', 'Architecture (vastu) and temples', 'Gems and other objects'],
    freeCopies: [
      {
        title: 'The Brihat Samhita of Varaha Mihira',
        detail: 'Translated into English by N. Chidambaram Iyer, Madura (1884–85). The transit references in this app follow this translation.',
        url: 'https://wellcomecollection.org/works/hzaaf9ak',
        library: 'Wellcome Collection',
        basis: 'Published 1884–85; the translator died in 1892.',
      },
    ],
    modernTranslations: ['M. Ramakrishna Bhat, Motilal Banarsidass'],
    note: 'Chapter 104 describes the transits of the planets counted from the natal Moon. This app’s Jupiter and Saturn transit readings are based on verses 25–45 and cite them.',
    related: [{ label: 'PDF Reports', path: '/reports' }],
  },
  {
    id: 'saravali',
    inApp: { used: false, detail: 'No public-domain copy to check verses against, so it is not cited.' },
    name: 'Saravali',
    sanskrit: 'सारावली',
    author: 'Kalyanavarma',
    period: 'About the 10th century CE',
    category: 'Natal astrology',
    summary:
      'A large handbook of natal astrology that expands on Varahamihira. It is known for its detailed results of planets joined together in one sign, and of the Moon in each sign.',
    topics: ['Results of two or more planets together', 'Planets in each sign and house', 'The Moon’s position', 'Yogas and longevity'],
    freeCopies: [],
    modernTranslations: ['R. Santhanam, Ranjan Publications'],
    note: 'We could not confirm a free copy that is out of copyright. A 1907 Sanskrit-only edition is online, but we could not confirm its editor’s dates, so we do not link it.',
  },
  {
    id: 'bphs',
    inApp: { used: false, detail: 'The Vimshottari dasha and the D9/D10 charts that the app calculates come from this tradition, but with no public-domain copy to check verses against it is not cited.' },
    name: 'Brihat Parashara Hora Shastra',
    sanskrit: 'बृहत्पाराशरहोराशास्त्र',
    author: 'Attributed to the sage Parashara',
    period: 'Compiled over many centuries; printed editions differ widely',
    category: 'Natal astrology',
    summary:
      'The main text of the Parashari school, which most Indian astrologers follow today. It is the classical source for divisional charts and for Vimshottari dasha.',
    topics: ['The sixteen divisional charts (vargas)', 'Vimshottari and other dasha systems', 'House-by-house analysis', 'Yogas', 'Ashtakavarga'],
    freeCopies: [],
    modernTranslations: ['R. Santhanam, Ranjan Publications', 'Girish Chand Sharma, Sagar Publications'],
    note: 'PDFs of the popular English translations are easy to find online, but those translations are still in copyright, so we do not link them. Buy or borrow a printed copy.',
    related: [
      { label: 'Dasha Analysis', path: '/dasha' },
      { label: 'Divisional Charts', path: '/divisional-charts' },
    ],
  },
  {
    id: 'phaladeepika',
    inApp: { used: false, detail: 'No public-domain copy to check verses against, so it is not cited.' },
    name: 'Phaladeepika',
    sanskrit: 'फलदीपिका',
    author: 'Mantreswara',
    period: 'South India; date debated, between about the 13th and 16th centuries CE',
    category: 'Natal astrology',
    summary:
      'A practical, well-organised guide to judging a horoscope. It is popular because it gathers the rules needed for day-to-day chart reading into one place.',
    topics: ['Planets in houses and signs', 'Yogas', 'Dashas and their results', 'Transits (gochara)'],
    freeCopies: [],
    modernTranslations: ['V. Subrahmanya Sastri (first edition 1937)', 'G. S. Kapoor, Ranjan Publications'],
    note: 'No free copy is linked. The English translations are from 1937 or later, and we could not confirm that any of them is out of copyright.',
  },
  {
    id: 'jataka-parijata',
    inApp: { used: false, detail: 'No public-domain copy to check verses against, so it is not cited.' },
    name: 'Jataka Parijata',
    sanskrit: 'जातकपारिजात',
    author: 'Vaidyanatha Dikshita',
    period: 'About the 15th century CE',
    category: 'Natal astrology',
    summary:
      'A detailed natal-astrology work that brings together and explains rules from earlier authorities.',
    topics: ['Signs, planets and their strengths', 'Yogas', 'Longevity', 'Dashas', 'Results of houses'],
    freeCopies: [],
    modernTranslations: ['V. Subrahmanya Sastri (from 1932)'],
    note: 'No free copy is linked. The English translation dates from 1932, and we could not confirm that it is out of copyright.',
  },
  {
    id: 'jaimini-sutras',
    inApp: { used: false, detail: 'The app does not calculate the Jaimini system, so there is nothing to attach it to.' },
    name: 'Jaimini Sutras',
    sanskrit: 'जैमिनिसूत्र',
    author: 'Attributed to the sage Jaimini',
    period: 'Date uncertain',
    category: 'Jaimini system',
    summary:
      'Short aphorisms (sutras), also called the Upadesha Sutras, that set out a separate system of astrology. The terse wording is hard to read without a commentary.',
    topics: ['Chara karakas (variable significators)', 'Aspects between signs (rashi drishti)', 'Arudha padas', 'Chara dasha and other sign-based dashas'],
    freeCopies: [],
    modernTranslations: ['B. Suryanarain Rao, Motilal Banarsidass', 'Sanjay Rath'],
    note: 'No free copy is linked. The editions we found online are later, revised editions that may still be in copyright.',
  },
]
