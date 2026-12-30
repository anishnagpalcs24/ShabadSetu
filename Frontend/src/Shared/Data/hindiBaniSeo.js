/**
 * Metadata and route registry for dedicated Hindi transliteration (Devanagari)
 * landing pages for all 17 Sundar Gutka Banis.
 *
 * Verification status against https://api.shabadsetu.in/api/v1/nitnem/bani/{id}
 * (checked 2026-12-30):
 * - 15/17 Banis have 100% verified Devanagari transliteration (`hasVerifiedHindi: true`).
 * - #11 Basant Ki Vaar (18 lines) and #13 Dukh Bhanjani Sahib (301 lines) currently
 *   return 0 Devanagari lines from the upstream API (`hasVerifiedHindi: false`).
 *   They are kept out of sitemap.xml and marked noindex until verified data exists.
 */

export const HINDI_BANI_ENTRIES = [
  {
    id: '1',
    slug: 'japji-sahib',
    baseSection: 'nitnem',
    englishName: 'Japji Sahib',
    hindiName: 'जपुजी साहिब',
    gurmukhiName: 'ਜਪੁਜੀ ਸਾਹਿਬ',
    author: 'Guru Nanak Dev Ji',
    hasVerifiedHindi: true,
    verseCount: 385,
    title: 'Japji Sahib in Hindi – जपुजी साहिब हिंदी में | ShabadSetu',
    description:
      'Read Japji Sahib in Hindi transliteration (Devanagari) on ShabadSetu. Complete 385-line morning Nitnem Bani by Guru Nanak Dev Ji with original Gurmukhi.',
    keywords:
      'Japji Sahib in Hindi, Japji Sahib Hindi transliteration, जपुजी साहिब हिंदी में, Japji Sahib path in Hindi',
    intro:
      'Read the complete Japji Sahib in Hindi (Devanagari transliteration) — the foundational morning Nitnem Bani revealed by Guru Nanak Dev Ji. This page provides script transliteration to assist pronunciation, preserving the original Gurmukhi verses unchanged.',
  },
  {
    id: '2',
    slug: 'jaap-sahib',
    baseSection: 'nitnem',
    englishName: 'Jaap Sahib',
    hindiName: 'जापु साहिब',
    gurmukhiName: 'ਜਾਪੁ ਸਾਹਿਬ',
    author: 'Guru Gobind Singh Ji',
    hasVerifiedHindi: true,
    verseCount: 801,
    title: 'Jaap Sahib in Hindi – जापु साहिब हिंदी में | ShabadSetu',
    description:
      'Read Jaap Sahib in Hindi transliteration (Devanagari) on ShabadSetu. Complete morning Nitnem Bani composed by Guru Gobind Singh Ji with original Gurmukhi.',
    keywords:
      'Jaap Sahib in Hindi, Jaap Sahib Hindi transliteration, जापु साहिब हिंदी में, Jaap Sahib path in Hindi',
    intro:
      'Read the complete Jaap Sahib in Hindi (Devanagari transliteration), composed by Guru Gobind Singh Ji as part of Daily Nitnem. This page displays Devanagari script transliteration alongside the preserved Gurmukhi text.',
  },
  {
    id: '3',
    slug: 'tav-prasad-savaiye',
    baseSection: 'nitnem',
    englishName: 'Tav-Prasad Savaiye',
    hindiName: 'तव प्रसादि सवैये',
    gurmukhiName: 'ਤਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ',
    author: 'Guru Gobind Singh Ji',
    hasVerifiedHindi: true,
    verseCount: 43,
    title: 'Tav-Prasad Savaiye in Hindi – तव प्रसादि सवैये | ShabadSetu',
    description:
      'Read Tav-Prasad Savaiye in Hindi transliteration (Devanagari) on ShabadSetu. Ten devotional stanzas of Daily Nitnem by Guru Gobind Singh Ji.',
    keywords:
      'Tav Prasad Savaiye in Hindi, Tav Prasad Savaiye Hindi transliteration, तव प्रसादि सवैये हिंदी में, Savaiye path in Hindi',
    intro:
      'Read Tav-Prasad Savaiye in Hindi (Devanagari transliteration) — ten devotional stanzas composed by Guru Gobind Singh Ji and recited in morning Nitnem. Presented strictly as script transliteration alongside original Gurmukhi.',
  },
  {
    id: '4',
    slug: 'chaupai-sahib',
    baseSection: 'nitnem',
    englishName: 'Chaupai Sahib',
    hindiName: 'चौपई साहिब',
    gurmukhiName: 'ਚੌਪਈ ਸਾਹਿਬ',
    author: 'Guru Gobind Singh Ji',
    hasVerifiedHindi: true,
    verseCount: 103,
    title: 'Chaupai Sahib in Hindi – चौपई साहिब हिंदी में | ShabadSetu',
    description:
      'Read Chaupai Sahib (Benti Chaupai) in Hindi transliteration (Devanagari) on ShabadSetu. Complete Daily Nitnem Bani composed by Guru Gobind Singh Ji.',
    keywords:
      'Chaupai Sahib in Hindi, Chaupai Sahib Hindi transliteration, चौपई साहिब हिंदी में, Benti Chaupai in Hindi',
    intro:
      'Read the complete Chaupai Sahib (Benti Chaupai) in Hindi (Devanagari transliteration), composed by Guru Gobind Singh Ji. Script transliteration makes pronunciation easy while preserving the original Gurmukhi.',
  },
  {
    id: '5',
    slug: 'anand-sahib',
    baseSection: 'nitnem',
    englishName: 'Anand Sahib',
    hindiName: 'अनंदु साहिब',
    gurmukhiName: 'ਅਨੰਦੁ ਸਾਹਿਬ',
    author: 'Guru Amar Das Ji',
    hasVerifiedHindi: true,
    verseCount: 210,
    title: 'Anand Sahib in Hindi – अनंदु साहिब हिंदी में | ShabadSetu',
    description:
      'Read Anand Sahib in Hindi transliteration (Devanagari) on ShabadSetu. Complete 40 Pauris in Raag Ramkali by Guru Amar Das Ji with Gurmukhi.',
    keywords:
      'Anand Sahib in Hindi, Anand Sahib Hindi transliteration, अनंदु साहिब हिंदी में, Anand Sahib path in Hindi',
    intro:
      'Read the complete Anand Sahib (40 Pauris) in Hindi (Devanagari transliteration), composed by Guru Amar Das Ji in Raag Ramkali. Designed for peaceful recitation with original Gurmukhi preserved.',
  },
  {
    id: '6',
    slug: 'rehras-sahib',
    baseSection: 'nitnem',
    englishName: 'Rehras Sahib',
    hindiName: 'रहरासि साहिब',
    gurmukhiName: 'ਰਹਰਾਸਿ ਸਾਹਿਬ',
    author: 'Sikh Gurus',
    hasVerifiedHindi: true,
    verseCount: 339,
    title: 'Rehras Sahib in Hindi – रहरासि साहिब हिंदी में | ShabadSetu',
    description:
      'Read Rehras Sahib in Hindi transliteration (Devanagari) on ShabadSetu. Complete evening Nitnem prayer in an easy-to-read Devanagari format.',
    keywords:
      'Rehras Sahib in Hindi, Rehras Sahib Hindi transliteration, रहरासि साहिब हिंदी में, Rehras Sahib path in Hindi',
    intro:
      'Read the complete Rehras Sahib in Hindi (Devanagari transliteration) — the traditional Sikh evening Nitnem prayer. This page provides Devanagari pronunciation transliteration alongside the original Gurmukhi.',
  },
  {
    id: '7',
    slug: 'kirtan-sohila',
    baseSection: 'nitnem',
    englishName: 'Kirtan Sohila',
    hindiName: 'कीर्तन सोहिला',
    gurmukhiName: 'ਕੀਰਤਨ ਸੋਹਿਲਾ',
    author: 'Guru Nanak Dev Ji, Guru Ram Das Ji & Guru Arjan Dev Ji',
    hasVerifiedHindi: true,
    verseCount: 54,
    title: 'Kirtan Sohila in Hindi – कीर्तन सोहिला हिंदी में | ShabadSetu',
    description:
      'Read Kirtan Sohila in Hindi transliteration (Devanagari) on ShabadSetu. Complete serene nighttime Nitnem prayer in clear Devanagari script.',
    keywords:
      'Kirtan Sohila in Hindi, Kirtan Sohila Hindi transliteration, कीर्तन सोहिला हिंदी में, Sohila Sahib in Hindi',
    intro:
      'Read the complete Kirtan Sohila in Hindi (Devanagari transliteration), the serene nighttime Nitnem Bani of five Shabads. Presented as faithful Devanagari transliteration with original Gurmukhi preserved.',
  },
  {
    id: '8',
    slug: 'sukhmani-sahib',
    baseSection: 'sundargutka',
    englishName: 'Sukhmani Sahib',
    hindiName: 'सुखमनी साहिब',
    gurmukhiName: 'ਸੁਖਮਨੀ ਸਾਹਿਬ',
    author: 'Guru Arjan Dev Ji',
    hasVerifiedHindi: true,
    verseCount: 2027,
    title: 'Sukhmani Sahib in Hindi – सुखमनी साहिब हिंदी में | ShabadSetu',
    description:
      'Read Sukhmani Sahib in Hindi transliteration (Devanagari) on ShabadSetu. Complete 24 Ashtpadis by Guru Arjan Dev Ji in a calm, readable format.',
    keywords:
      'Sukhmani Sahib in Hindi, Sukhmani Sahib Hindi transliteration, सुखमनी साहिब हिंदी में, Sukhmani Sahib path in Hindi',
    intro:
      'Read the complete Sukhmani Sahib (24 Ashtpadis) in Hindi (Devanagari transliteration), composed by Guru Arjan Dev Ji in Raag Gauri. Use the Ashtpadi selector to jump smoothly to any section.',
  },
  {
    id: '9',
    slug: 'asa-ki-vaar',
    baseSection: 'sundargutka',
    englishName: 'Asa Ki Vaar',
    hindiName: 'आसा की वार',
    gurmukhiName: 'ਆਸਾ ਕੀ ਵਾਰ',
    author: 'Guru Nanak Dev Ji',
    hasVerifiedHindi: true,
    verseCount: 734,
    title: 'Asa Ki Vaar in Hindi – आसा की वार हिंदी में | ShabadSetu',
    description:
      'Read Asa Ki Vaar in Hindi transliteration (Devanagari) on ShabadSetu. Complete morning ballad in Raag Asa composed by Guru Nanak Dev Ji.',
    keywords:
      'Asa Ki Vaar in Hindi, Asa Di Vaar Hindi transliteration, आसा की वार हिंदी में, Asa Ki Vaar path in Hindi',
    intro:
      'Read the complete Asa Ki Vaar in Hindi (Devanagari transliteration), composed by Guru Nanak Dev Ji in Raag Asa. Transliteration preserves the exact wording of the original Gurmukhi text.',
  },
  {
    id: '10',
    slug: 'shabad-hazare',
    baseSection: 'sundargutka',
    englishName: 'Shabad Hazare',
    hindiName: 'शबद हज़ारे',
    gurmukhiName: 'ਸ਼ਬਦ ਹਜ਼ਾਰੇ',
    author: 'Guru Ram Das Ji & Guru Arjan Dev Ji',
    hasVerifiedHindi: true,
    verseCount: 103,
    title: 'Shabad Hazare in Hindi – शबद हज़ारे हिंदी में | ShabadSetu',
    description:
      'Read Shabad Hazare in Hindi transliteration (Devanagari) on ShabadSetu. Complete sacred hymns in a calm, distraction-free Hindi reading view.',
    keywords:
      'Shabad Hazare in Hindi, Shabad Hazare Hindi transliteration, शबद हज़ारे हिंदी में, Shabad Hazare path in Hindi',
    intro:
      'Read the complete Shabad Hazare in Hindi (Devanagari transliteration) — devotional hymns in the Sundar Gutka collection. Original Gurmukhi remains preserved alongside Devanagari script.',
  },
  {
    id: '11',
    slug: 'basant-ki-vaar',
    baseSection: 'sundargutka',
    englishName: 'Basant Ki Vaar',
    hindiName: 'बसंत की वार',
    gurmukhiName: 'ਬਸੰਤ ਕੀ ਵਾਰ',
    author: 'Guru Arjan Dev Ji',
    hasVerifiedHindi: false,
    verseCount: 18,
    title: 'Basant Ki Vaar in Hindi – बसंत की वार | ShabadSetu',
    description:
      'Basant Ki Vaar by Guru Arjan Dev Ji in Raag Basant. Verified Hindi (Devanagari) transliteration is currently unavailable; read the original Gurmukhi Bani.',
    keywords: 'Basant Ki Vaar in Hindi, बसंत की वार, Basant Ki Vaar Gurmukhi',
    intro:
      'Verified Devanagari (Hindi) transliteration data for Basant Ki Vaar is not yet available from our scripture source. Rather than generating inaccurate text, ShabadSetu keeps the authentic original Gurmukhi Bani available.',
  },
  {
    id: '12',
    slug: 'salok-mahalla-9',
    baseSection: 'sundargutka',
    englishName: 'Salok Mahalla 9',
    hindiName: 'सलोक महला ९',
    gurmukhiName: 'ਸਲੋਕ ਮਹਲਾ ੯',
    author: 'Guru Tegh Bahadur Ji',
    hasVerifiedHindi: true,
    verseCount: 117,
    title: 'Salok Mahalla 9 in Hindi – सलोक महला ९ हिंदी में | ShabadSetu',
    description:
      'Read Salok Mahalla 9 in Hindi transliteration (Devanagari) on ShabadSetu. All 57 couplets composed by Guru Tegh Bahadur Ji in clear Hindi script.',
    keywords:
      'Salok Mahalla 9 in Hindi, Salok Mahalla 9 Hindi transliteration, सलोक महला ९ हिंदी में, Salok Mahalla Nauvan in Hindi',
    intro:
      'Read all 57 couplets of Salok Mahalla 9 in Hindi (Devanagari transliteration), composed by Guru Tegh Bahadur Ji. Provided strictly as script transliteration to assist reading alongside Gurmukhi.',
  },
  {
    id: '13',
    slug: 'dukh-bhanjani-sahib',
    baseSection: 'sundargutka',
    englishName: 'Dukh Bhanjani Sahib',
    hindiName: 'दुख भंजनी साहिब',
    gurmukhiName: 'ਦੁਖ ਭੰਜਨੀ ਸਾਹਿਬ',
    author: 'Guru Arjan Dev Ji',
    hasVerifiedHindi: false,
    verseCount: 301,
    title: 'Dukh Bhanjani Sahib in Hindi – दुख भंजनी साहिब | ShabadSetu',
    description:
      'Dukh Bhanjani Sahib by Guru Arjan Dev Ji. Verified Hindi (Devanagari) transliteration is currently unavailable; read the original Gurmukhi text on ShabadSetu.',
    keywords: 'Dukh Bhanjani Sahib in Hindi, दुख भंजनी साहिब, Dukh Bhanjani Sahib Gurmukhi',
    intro:
      'Verified Devanagari (Hindi) transliteration data for Dukh Bhanjani Sahib is not yet available from our scripture source. Rather than generating inaccurate text, ShabadSetu keeps the authentic original Gurmukhi Bani available.',
  },
  {
    id: '14',
    slug: 'aarti',
    baseSection: 'sundargutka',
    englishName: 'Aarti',
    hindiName: 'आरती',
    gurmukhiName: 'ਆਰਤੀ',
    author: 'Guru Nanak Dev Ji & Bhagats',
    hasVerifiedHindi: true,
    verseCount: 63,
    title: 'Gurbani Aarti in Hindi – आरती हिंदी में | ShabadSetu',
    description:
      'Read Gurbani Aarti (Gagan Mai Thaal) in Hindi transliteration (Devanagari) on ShabadSetu. Complete hymn by Guru Nanak Dev Ji and Bhagats.',
    keywords:
      'Gurbani Aarti in Hindi, Gagan Mai Thaal in Hindi, आरती हिंदी में, Sikh Aarti Hindi transliteration',
    intro:
      'Read Gurbani Aarti (Gagan Mai Thaal) in Hindi (Devanagari transliteration), including hymns by Guru Nanak Dev Ji and the Bhagats. Provided as authentic script transliteration alongside Gurmukhi.',
  },
  {
    id: '15',
    slug: 'ardaas',
    baseSection: 'sundargutka',
    englishName: 'Ardaas',
    hindiName: 'अरदासि',
    gurmukhiName: 'ਅਰਦਾਸਿ',
    author: 'Sikh Panth Tradition',
    hasVerifiedHindi: true,
    verseCount: 27,
    title: 'Sikh Ardaas in Hindi – अरदासि हिंदी में | ShabadSetu',
    description:
      'Read Sikh Ardaas in Hindi transliteration (Devanagari) on ShabadSetu. Complete traditional Sikh prayer in clear, easy-to-read Devanagari script.',
    keywords:
      'Ardaas in Hindi, Sikh Ardaas Hindi transliteration, अरदासि हिंदी में, Ardas path in Hindi',
    intro:
      'Read the complete traditional Sikh Ardaas in Hindi (Devanagari transliteration) on ShabadSetu. Designed for calm, clear reading alongside the preserved Gurmukhi text.',
  },
  {
    id: '16',
    slug: 'barah-maha',
    baseSection: 'sundargutka',
    englishName: 'Barah Maha',
    hindiName: 'बारह माहा',
    gurmukhiName: 'ਬਾਰਹ ਮਾਹਾ',
    author: 'Guru Nanak Dev Ji & Guru Arjan Dev Ji',
    hasVerifiedHindi: true,
    verseCount: 129,
    title: 'Barah Maha in Hindi – बारह माहा हिंदी में | ShabadSetu',
    description:
      'Read Barah Maha (Twelve Months) in Hindi transliteration (Devanagari) on ShabadSetu. Complete sacred Gurbani in an easy-to-read Devanagari view.',
    keywords:
      'Barah Maha in Hindi, Barah Maha Hindi transliteration, बारह माहा हिंदी में, Barah Maha path in Hindi',
    intro:
      'Read the complete Barah Maha in Hindi (Devanagari transliteration), the twelve-month devotional composition in the Sundar Gutka collection. Original Gurmukhi text remains preserved unchanged.',
  },
  {
    id: '17',
    slug: 'sidh-gosht',
    baseSection: 'sundargutka',
    englishName: 'Sidh Gosht',
    hindiName: 'सिध गोसटि',
    gurmukhiName: 'ਸਿਧ ਗੋਸਟਿ',
    author: 'Guru Nanak Dev Ji',
    hasVerifiedHindi: true,
    verseCount: 406,
    title: 'Sidh Gosht in Hindi – सिध गोसटि हिंदी में | ShabadSetu',
    description:
      'Read Sidh Gosht by Guru Nanak Dev Ji in Hindi transliteration (Devanagari) on ShabadSetu. Complete 73 Pauris in Raag Ramkali with original Gurmukhi.',
    keywords:
      'Sidh Gosht in Hindi, Sidh Gosht Hindi transliteration, सिध गोसटि हिंदी में, Sidh Gosht path in Hindi',
    intro:
      'Read the complete Sidh Gosht (73 Pauris) in Hindi (Devanagari transliteration) — Guru Nanak Dev Ji’s sacred spiritual dialogue in Raag Ramkali. Faithful Devanagari transliteration preserves every line.',
  },
];

export const getHindiBaniPath = (entry) =>
  `/${entry.baseSection}/${entry.slug}/hindi`;

export const getPrimaryBaniPath = (entry) =>
  `/${entry.baseSection}/bani/${entry.id}`;

export const HINDI_BANI_BY_ID = Object.fromEntries(
  HINDI_BANI_ENTRIES.map((e) => [String(e.id), e])
);

export const HINDI_BANI_BY_PATH = Object.fromEntries(
  HINDI_BANI_ENTRIES.map((e) => [getHindiBaniPath(e), e])
);

export const VERIFIED_HINDI_BANI_ENTRIES = HINDI_BANI_ENTRIES.filter(
  (e) => e.hasVerifiedHindi
);
