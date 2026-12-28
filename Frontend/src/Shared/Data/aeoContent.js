/**
 * Shared factual AEO/GEO content, FAQs, and Bani introductions.
 * Used by React pages (visible UI), seo.js (FAQPage JSON-LD),
 * and scripts/prerender-meta.mjs (static HTML body prerendering)
 * so visible text and structured data stay 100% identical.
 */

export const HOME_AEO = {
  heading: 'About ShabadSetu (Shabad Setu) — Independent Gurbani & Sikh Scripture Platform',
  intro: [
    'ShabadSetu (also searched as Shabad Setu, official website https://www.shabadsetu.in/) is an independent Gurbani and Sikh scripture platform providing access to Sri Guru Granth Sahib Ji, Daily Nitnem, Sundar Gutka, Gurbani search, Audio Paath, and Sehaj Paath tracking.',
    'Built for the global Sikh Sangat and Gurbani learners, visitors can read Ang-by-Ang from Ang 1 to 1,430 with Pad Chhed or Larivaar formatting, search in Punjabi (Gurmukhi), Hindi (Devanagari), or English, and stream devotional Audio Paath without creating an account. ShabadSetu is dedicated exclusively to Sikh scripture reading, search, and listening—not general document processing or OCR.',
  ],
  faqs: [
    {
      q: 'What is ShabadSetu (Shabad Setu)?',
      a: 'ShabadSetu (Shabad Setu) is an independent Gurbani and Sikh scripture platform (https://www.shabadsetu.in/) with a companion Android app, dedicated to reading Sri Guru Granth Sahib Ji, reciting Daily Nitnem, exploring Sundar Gutka, searching Gurbani, listening to Audio Paath, and tracking Sehaj Paath.',
    },
    {
      q: 'What scriptures and features does ShabadSetu provide?',
      a: 'ShabadSetu provides Ang-by-Ang reading of Sri Guru Granth Sahib Ji (Ang 1–1430), 7 Daily Nitnem Banis, 17 sacred Banis in Sundar Gutka, multi-language Gurbani Search (Punjabi, Hindi, and English), 9 Audio Paath recordings, and local Sehaj Paath progress tracking.',
    },
    {
      q: 'What is the official website of ShabadSetu?',
      a: 'The official website of the ShabadSetu Gurbani platform is https://www.shabadsetu.in/. All public scriptures, Nitnem, Sundar Gutka, Gurbani Search, and Audio Paath features are free to access without sign-up.',
    },
  ],
};

export const NITNEM_AEO = {
  heading: 'Understanding Daily Nitnem',
  intro: [
    'Nitnem (ਨਿਤਨੇਮ) refers to the daily routine of Sikh devotional Banis recited at specific times of the day. On ShabadSetu, you can read the core Nitnem Banis online in Gurmukhi with transliteration and translations, or listen via Audio Paath.',
    'Note: While the core Nitnem prayers are widely shared, the exact sequence, inclusion of additional Banis, or length (such as 6 vs. 40 Pauris of Anand Sahib or specific Chaupai Sahib recensions) can vary across Sikh traditions and Rehat Maryada.',
  ],
  faqs: [
    {
      q: 'What is Nitnem?',
      a: 'Nitnem means "daily routine" in Punjabi and refers to a set of sacred Sikh prayers (Banis) traditionally recited each day in the morning, evening, and before sleep for spiritual reflection and discipline.',
    },
    {
      q: 'Which Banis are traditionally included in morning Nitnem?',
      a: 'Morning (Amritvela) Nitnem traditionally includes Japji Sahib, Jaap Sahib, Tav-Prasad Savaiye, Chaupai Sahib (Benti Chaupai), and Anand Sahib. Exact recensions or lengths can differ across Sikh traditions.',
    },
    {
      q: 'Which Bani is traditionally recited in the evening?',
      a: 'Rehras Sahib (ਰਹਰਾਸਿ ਸਾਹਿਬ) is traditionally recited in the evening around sunset as a prayer of gratitude and reflection.',
    },
    {
      q: 'Which Bani is traditionally recited before sleeping?',
      a: 'Kirtan Sohila (ਕੀਰਤਨ ਸੋਹਿਲਾ) is traditionally recited at bedtime before going to sleep.',
    },
    {
      q: 'How can I read Nitnem online on ShabadSetu?',
      a: 'Open the Daily Nitnem page and choose any Bani card—such as Japji Sahib, Jaap Sahib, Tav-Prasad Savaiye, Chaupai Sahib, Anand Sahib, Rehras Sahib, or Kirtan Sohila—to read in Gurmukhi with optional Hindi or English transliteration, translations, and font-size controls.',
    },
    {
      q: 'What is the purpose of daily Nitnem?',
      a: 'Daily Nitnem helps cultivate mindfulness, gratitude, humility, and continuous remembrance of the Divine (Simran) throughout the morning, evening, and night.',
    },
  ],
};

export const SUNDAR_GUTKA_AEO = {
  heading: 'About the Sundar Gutka Collection',
  intro: [
    'Sundar Gutka (ਸੁੰਦਰ ਗੁਟਕਾ ਸਾਹਿਬ) is a curated collection of sacred Sikh Banis extending beyond the core Daily Nitnem prayers. ShabadSetu brings together 17 traditional Banis—including Sukhmani Sahib, Asa Ki Vaar, Salok Mahalla 9, Dukh Bhanjani Sahib, Aarti, Ardaas, Barah Maha, and Sidh Gosht—in one distraction-free reader.',
    'Beginners can browse all 17 Banis using the category pills (All, Nitnem, Stotras, Savaiye, Other) or filter by English or Gurmukhi name in the search box.',
  ],
  faqs: [
    {
      q: 'What is Sundar Gutka?',
      a: 'Sundar Gutka is a compendium of daily and occasional Sikh prayers (Banis) compiled in one accessible volume for regular recitation and study.',
    },
    {
      q: 'Which Banis are available in ShabadSetu Sundar Gutka?',
      a: 'ShabadSetu includes 17 Banis: the 7 core Nitnem Banis plus Sukhmani Sahib, Asa Ki Vaar, Shabad Hazare, Basant Ki Vaar, Salok Mahalla 9, Dukh Bhanjani Sahib, Aarti, Ardaas, Barah Maha, and Sidh Gosht.',
    },
    {
      q: 'How do I navigate and read Banis in Sundar Gutka?',
      a: 'Use the category filters (All, Nitnem, Stotras, Savaiye, Other) or type a Bani name in the filter box, then tap any Bani card to open its full Gurmukhi text, transliteration, and translation.',
    },
  ],
};

export const SEARCH_AEO = {
  heading: 'How ShabadSetu Gurbani Search Works',
  intro: [
    'ShabadSetu Gurbani Search lets you locate Shabads and verses across Sikh scriptures in three languages: Punjabi (Gurmukhi), Hindi (Devanagari), and English. For Punjabi and Hindi, built-in virtual keyboards provide Akshar and Matra keys alongside your physical keyboard.',
    'Supported search modes include First-Letter Start (matching the first Gurmukhi letter of each word from the start of a line), First-Letter Anywhere, Full Gurmukhi Word/Line, All/Any Gurmukhi or English Words, and direct Ang jump by typing a number from 1 to 1430.',
  ],
  faqs: [
    {
      q: 'How do I search Gurbani by first letters in Punjabi or Hindi?',
      a: 'Select Punjabi or Hindi above the search box and type the first letters of the words in a Shabad line (for example, "ਸ ਗ" in Gurmukhi) using either the on-screen virtual keyboard or your device keyboard.',
    },
    {
      q: 'Can I search Gurbani in English or by translation?',
      a: 'Yes. Select the English tab to search English translations (such as "True Name" or "Creator") without needing a Gurmukhi keyboard.',
    },
    {
      q: 'How do I jump directly to an Ang of Sri Guru Granth Sahib Ji?',
      a: 'Type an Ang number between 1 and 1430 (or "Ang 708") into the search bar and press Enter or click the quick Ang jump button to open that Ang directly in the Gurbani Reader.',
    },
  ],
};

export const AUDIO_AEO = {
  heading: 'Listening to Audio Paath on ShabadSetu',
  intro: [
    'Audio Paath on ShabadSetu offers calm, focused audio recitations of essential Sikh Banis—including Japji Sahib, Jaap Sahib, Tav-Prasad Savaiye, Chaupai Sahib, Anand Sahib, Rehras Sahib, Kirtan Sohila, Sukhmani Sahib, and Mool Mantar.',
    'Each available track includes play/pause controls, a seekable progress bar, playback speed adjustment, repeat mode, and a persistent mini-player that stays accessible as you browse other pages on ShabadSetu.',
  ],
  faqs: [
    {
      q: 'What Audio Paath recordings are available on ShabadSetu?',
      a: 'ShabadSetu currently provides Audio Paath for Japji Sahib, Jaap Sahib, Tav-Prasad Savaiye, Chaupai Sahib, Anand Sahib, Rehras Sahib, Kirtan Sohila, Sukhmani Sahib, and Mool Mantar.',
    },
    {
      q: 'What playback controls are supported in Audio Paath?',
      a: 'The Audio Paath player supports play/pause, scrubbing along the timeline, adjustable playback speed, track repeat, and a persistent mini-player while navigating across pages.',
    },
    {
      q: 'Can I read the Bani text while listening to Audio Paath?',
      a: 'Yes. You can start Audio Paath from the Audio library or directly inside supported Bani reader pages, or keep the mini-player active while reading in Nitnem or Sundar Gutka.',
    },
  ],
};

export const BANI_AEO_FACTS = {
  '1': {
    summary: 'Japji Sahib (ਜਪੁਜੀ ਸਾਹਿਬ) is the opening and foundational composition of Sri Guru Granth Sahib Ji, composed by Guru Nanak Dev Ji. It begins with the Mool Mantar and is recited as the first morning Nitnem prayer.',
    structure: 'Mool Mantar, opening Salok, 38 Pauris, and concluding Salok',
  },
  '2': {
    summary: 'Jaap Sahib (ਜਾਪੁ ਸਾਹਿਬ) is a morning Nitnem composition by Guru Gobind Singh Ji that appears at the opening of Sri Dasam Granth Sahib Ji, praising the formless, attribute-less, and sovereign nature of the Divine.',
    structure: '199 verses across multiple poetic meters (Chhands)',
  },
  '3': {
    summary: 'Tav-Prasad Savaiye (ਤਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ) is a morning Nitnem Bani composed by Guru Gobind Singh Ji emphasizing that genuine love and devotion surpass outward rituals.',
    structure: '10 Savaiya stanzas',
  },
  '4': {
    summary: 'Chaupai Sahib (ਚੌਪਈ ਸਾਹਿਬ / Benti Chaupai) is a daily prayer composed by Guru Gobind Singh Ji seeking divine protection, inner strength, and spiritual clarity.',
    structure: 'Traditional Chaupai stanzas (recitation length may vary by tradition)',
  },
  '5': {
    summary: 'Anand Sahib (ਅਨੰਦੁ ਸਾਹਿਬ) is the Song of Bliss composed by Guru Amar Das Ji in Raag Ramkali in Sri Guru Granth Sahib Ji.',
    structure: '40 Pauris (with 6-Pauri or 40-Pauri recitation practices depending on tradition)',
  },
  '6': {
    summary: 'Rehras Sahib (ਰਹਰਾਸਿ ਸਾਹਿਬ) is the traditional Sikh evening prayer recited around sunset, expressing gratitude and reflecting on divine majesty.',
    structure: 'Compiled hymns from Sikh Gurus (exact composition may vary slightly across traditions)',
  },
  '7': {
    summary: 'Kirtan Sohila (ਕੀਰਤਨ ਸੋਹਿਲਾ) is the traditional nighttime prayer recited before sleep, comprising five Shabads by Guru Nanak Dev Ji, Guru Ram Das Ji, and Guru Arjan Dev Ji.',
    structure: '5 Shabads',
  },
  '8': {
    summary: 'Sukhmani Sahib (ਸੁਖਮਨੀ ਸਾਹਿਬ) is a revered composition by Guru Arjan Dev Ji in Raag Gauri in Sri Guru Granth Sahib Ji, focusing on inner peace, humility, and remembrance of Naam.',
    structure: '24 Ashtpadis, each preceded by a Salok',
  },
  '9': {
    summary: 'Asa Ki Vaar (ਆਸਾ ਕੀ ਵਾਰ) is a morning ballad composed by Guru Nanak Dev Ji in Raag Asa in Sri Guru Granth Sahib Ji, traditionally sung in Kirtan during morning gatherings.',
    structure: '24 Pauris accompanied by Saloks',
  },
  '10': {
    summary: 'Shabad Hazare (ਸ਼ਬਦ ਹਜ਼ਾਰੇ) is a collection of Shabads reflecting deep spiritual longing and devotion, featuring compositions by Guru Ram Das Ji and Guru Arjan Dev Ji.',
    structure: 'Selected devotional Shabads',
  },
  '11': {
    summary: 'Basant Ki Vaar (ਬਸੰਤ ਕੀ ਵਾਰ) is a short ballad composed by Guru Arjan Dev Ji in Raag Basant in Sri Guru Granth Sahib Ji.',
    structure: 'Pauris in Raag Basant',
  },
  '12': {
    summary: 'Salok Mahalla 9 (ਸਲੋਕ ਮਹਲਾ ੯) consists of reflective couplets composed by Guru Tegh Bahadur Ji near the conclusion of Sri Guru Granth Sahib Ji, contemplating detachment, truth, and impermanence.',
    structure: '57 Saloks (couplets)',
  },
  '13': {
    summary: 'Dukh Bhanjani Sahib (ਦੁਖ ਭੰਜਨੀ ਸਾਹਿਬ) is a compilation of Shabads by Guru Arjan Dev Ji from Sri Guru Granth Sahib Ji recited for comfort, healing, and spiritual solace.',
    structure: 'Selected Shabads by Guru Arjan Dev Ji',
  },
  '14': {
    summary: 'Gurbani Aarti (ਆਰਤੀ — Gagan Mai Thaal) features Guru Nanak Dev Ji’s hymn in Raag Dhanasari alongside hymns by Bhagats, portraying the entire cosmos as a continuous offering of devotion.',
    structure: 'Shabads by Guru Nanak Dev Ji and Bhagats',
  },
  '15': {
    summary: 'Ardaas (ਅਰਦਾਸਿ) is the formal Sikh prayer of supplication, gratitude, and remembrance offered at the conclusion of daily Nitnem or congregational gatherings.',
    structure: 'Opening invocation from Guru Gobind Singh Ji followed by Sikh Panth tradition',
  },
  '16': {
    summary: 'Barah Maha (ਬਾਰਹ ਮਾਹਾ) presents poetic reflections across the twelve lunar months, reminding the soul of constant devotion in every season.',
    structure: 'Twelve-month poetic sections',
  },
  '17': {
    summary: 'Sidh Gosht (ਸਿਧ ਗੋਸਟਿ) is a spiritual dialogue between Guru Nanak Dev Ji and Siddh yogis recorded in Raag Ramkali in Sri Guru Granth Sahib Ji, explaining truthful living in the world.',
    structure: '73 Pauris in dialogue form',
  },
};

export const HUKAMNAMA_AEO = {
  heading: 'About Daily Hukamnama (Sri Harmandir Sahib, Amritsar)',
  intro: [
    'The Daily Hukamnama (ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ) is the daily sacred command (Mukhwak) read from Sri Guru Granth Sahib Ji at Sachkhand Sri Harmandir Sahib (Golden Temple), Amritsar.',
    'On ShabadSetu, you can read today’s Hukamnama in Gurmukhi with transliteration and English or Punjabi meanings, inspect the Raag, author, and Ang number, or open the full Ang directly in the Gurbani Reader.',
  ],
  faqs: [
    {
      q: 'What is the Daily Hukamnama?',
      a: 'The Daily Hukamnama is the daily Shabad read from Sri Guru Granth Sahib Ji at Sri Harmandir Sahib, Amritsar, offering spiritual guidance and reflection for the day.',
    },
    {
      q: 'Can I read today’s Hukamnama with English and Punjabi meanings on ShabadSetu?',
      a: 'Yes. The ShabadSetu Daily Hukamnama view displays the Gurmukhi text alongside optional Hindi/English transliteration, English translation, Punjabi Teeka, and a direct link to the corresponding Ang in the Gurbani Reader.',
    },
  ],
};

export const SEHAJ_PAATH_AEO = {
  heading: 'Sehaj Paath Tracker (1,430 Angs)',
  intro: [
    'A Sehaj Paath is a gradual, complete reading of Sri Guru Granth Sahib Ji (all 1,430 Angs) at one’s own pace. The ShabadSetu Sehaj Paath Tracker lets you record completed Angs, jump straight to your next unread Ang in the Gurbani Reader, view monthly calendar logs, and archive Sampooran completions.',
    'All Sehaj Paath progress is stored privately in your browser without requiring an account.',
  ],
  faqs: [
    {
      q: 'What is a Sehaj Paath?',
      a: 'A Sehaj Paath is a slow, unhurried, complete reading of Sri Guru Granth Sahib Ji across all 1,430 Angs, traditionally completed at a personal daily pace.',
    },
    {
      q: 'How does the ShabadSetu Sehaj Paath Tracker save my progress?',
      a: 'Progress, completed Angs, daily reading logs, and Sampooran completion counts are saved locally in your browser storage—no login or account is required. You can also mark Angs complete directly from the Gurbani Reader.',
    },
  ],
};

export const SIMRAN_AEO = {
  heading: 'Waheguru Simran Counter',
  intro: [
    'The ShabadSetu Waheguru Simran Counter is a calm, distraction-free daily reflection counter designed for Naam Simran. Tap the circle, click the button, or press Space on desktop after each repetition.',
    'Choose a preset daily goal (13, 130, or 1300) or enter a custom target up to 99,999. Your count saves automatically on your device and resets fresh each local calendar day.',
  ],
  faqs: [
    {
      q: 'How do I use the Waheguru Simran Counter on ShabadSetu?',
      a: 'Open the Waheguru Simran page and tap the circle, click "Count Waheguru", or press Space on desktop to log each repetition. Select a preset goal (13, 130, 1300) or type a custom daily target.',
    },
    {
      q: 'Does my Simran count reset automatically?',
      a: 'Yes. Your repetition count is saved locally for the current calendar day and automatically starts fresh at 0 the next local day, while preserving your chosen daily goal.',
    },
  ],
};

export function getRouteAeoData(pathname = '/') {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  if (clean === '/faq') {
    return {
      heading: 'ShabadSetu Gurbani, Nitnem & Platform FAQ',
      intro: [...HOME_AEO.intro, ...NITNEM_AEO.intro],
      faqs: [
        ...HOME_AEO.faqs,
        ...NITNEM_AEO.faqs,
        ...SUNDAR_GUTKA_AEO.faqs,
        ...HUKAMNAMA_AEO.faqs,
        ...SEHAJ_PAATH_AEO.faqs,
        ...SIMRAN_AEO.faqs,
        ...SEARCH_AEO.faqs,
        ...AUDIO_AEO.faqs,
      ],
    };
  }
  return null;
}
