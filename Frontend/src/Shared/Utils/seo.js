import AUDIO_CATALOG_FALLBACK from '../../Features/AudioPaath/config/audioCatalogFallback.js';
import { getRouteAeoData } from '../Data/aeoContent.js';
import {
  HINDI_BANI_BY_ID,
  HINDI_BANI_BY_PATH,
  getHindiBaniPath,
  getPrimaryBaniPath,
} from '../Data/hindiBaniSeo.js';

const SITE_ORIGIN = 'https://www.shabadsetu.in';
const DEFAULT_IMAGE = `${SITE_ORIGIN}/og-image.jpg`;
const DEFAULT_IMAGE_ALT =
  'ShabadSetu — Digital Gurbani Sanctuary for Sri Guru Granth Sahib Ji, Daily Nitnem, Sundar Gutka, and Audio Paath';

const SINGLE_GURU_AUTHORS = new Set([
  'Guru Nanak Dev Ji',
  'Guru Gobind Singh Ji',
  'Guru Amar Das Ji',
  'Guru Arjan Dev Ji',
  'Guru Tegh Bahadur Ji',
]);

export const BANI_SEO_DATA = {
  '1': {
    name: 'Japji Sahib',
    gurmukhi: 'ਜਪੁਜੀ ਸਾਹਿਬ',
    author: 'Guru Nanak Dev Ji',
    desc: 'Read Japji Sahib online in clear Gurmukhi with transliteration and meanings on ShabadSetu. Foundational morning Nitnem Bani by Guru Nanak Dev Ji.',
  },
  '2': {
    name: 'Jaap Sahib',
    gurmukhi: 'ਜਾਪੁ ਸਾਹਿਬ',
    author: 'Guru Gobind Singh Ji',
    desc: 'Read Jaap Sahib online in clear Gurmukhi with transliteration and translations on ShabadSetu. Morning Nitnem Bani composed by Guru Gobind Singh Ji.',
  },
  '3': {
    name: 'Tav-Prasad Savaiye',
    gurmukhi: 'ਤਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ',
    author: 'Guru Gobind Singh Ji',
    desc: 'Read Tav-Prasad Savaiye online with Gurmukhi, transliteration, and meanings on ShabadSetu. Ten devotional stanzas of Daily Nitnem by Guru Gobind Singh Ji.',
  },
  '4': {
    name: 'Chaupai Sahib',
    gurmukhi: 'ਚੌਪਈ ਸਾਹਿਬ',
    author: 'Guru Gobind Singh Ji',
    desc: 'Read Chaupai Sahib (Benti Chaupai) online in Gurmukhi with transliteration and translations on ShabadSetu. Daily Nitnem prayer composed by Guru Gobind Singh Ji.',
  },
  '5': {
    name: 'Anand Sahib',
    gurmukhi: 'ਅਨੰਦੁ ਸਾਹਿਬ',
    author: 'Guru Amar Das Ji',
    desc: 'Read Anand Sahib (40 Pauris) online in Gurmukhi with transliteration and meanings on ShabadSetu. Hymn of bliss in Raag Ramkali by Guru Amar Das Ji.',
  },
  '6': {
    name: 'Rehras Sahib',
    gurmukhi: 'ਰਹਰਾਸਿ ਸਾਹਿਬ',
    author: 'Sikh Gurus',
    desc: 'Read Rehras Sahib online in Gurmukhi with transliteration and English or Punjabi meanings on ShabadSetu. Recite the traditional evening Nitnem prayer.',
  },
  '7': {
    name: 'Kirtan Sohila',
    gurmukhi: 'ਕੀਰਤਨ ਸੋਹਿਲਾ',
    author: 'Guru Nanak Dev Ji, Guru Ram Das Ji & Guru Arjan Dev Ji',
    desc: 'Read Kirtan Sohila online in Gurmukhi with transliteration and English or Punjabi meanings on ShabadSetu. Recite the serene nighttime Nitnem prayer.',
  },
  '8': {
    name: 'Sukhmani Sahib',
    gurmukhi: 'ਸੁਖਮਨੀ ਸਾਹਿਬ',
    author: 'Guru Arjan Dev Ji',
    desc: 'Read Sukhmani Sahib (24 Ashtpadis) online in Gurmukhi with transliteration and English/Punjabi translations on ShabadSetu. Composed by Guru Arjan Dev Ji.',
  },
  '9': {
    name: 'Asa Ki Vaar',
    gurmukhi: 'ਆਸਾ ਕੀ ਵਾਰ',
    author: 'Guru Nanak Dev Ji',
    desc: 'Read Asa Ki Vaar online in clear Gurmukhi with transliteration and meanings on ShabadSetu. Morning ballad in Raag Asa composed by Guru Nanak Dev Ji.',
  },
  '10': {
    name: 'Shabad Hazare',
    gurmukhi: 'ਸ਼ਬਦ ਹਜ਼ਾਰੇ',
    author: 'Guru Ram Das Ji & Guru Arjan Dev Ji',
    desc: 'Read Shabad Hazare online in clear Gurmukhi with Hindi/English transliteration and translations on ShabadSetu in a calm, distraction-free reader.',
  },
  '11': {
    name: 'Basant Ki Vaar',
    gurmukhi: 'ਬਸੰਤ ਕੀ ਵਾਰ',
    author: 'Guru Arjan Dev Ji',
    desc: 'Read Basant Ki Vaar online in Gurmukhi with transliteration and English or Punjabi meanings on ShabadSetu. Sacred Gurbani in Raag Basant by Guru Arjan Dev Ji.',
  },
  '12': {
    name: 'Salok Mahalla 9',
    gurmukhi: 'ਸਲੋਕ ਮਹਲਾ ੯',
    author: 'Guru Tegh Bahadur Ji',
    desc: 'Read Salok Mahalla 9 (57 couplets by Guru Tegh Bahadur Ji) online in Gurmukhi with transliteration and English or Punjabi translations on ShabadSetu.',
  },
  '13': {
    name: 'Dukh Bhanjani Sahib',
    gurmukhi: 'ਦੁਖ ਭੰਜਨੀ ਸਾਹਿਬ',
    author: 'Guru Arjan Dev Ji',
    desc: 'Read Dukh Bhanjani Sahib online in Gurmukhi with transliteration and English/Punjabi meanings on ShabadSetu. Sacred Shabads by Guru Arjan Dev Ji.',
  },
  '14': {
    name: 'Aarti',
    gurmukhi: 'ਆਰਤੀ',
    author: 'Guru Nanak Dev Ji & Bhagats',
    desc: 'Read Gurbani Aarti (Gagan Mai Thaal) online in Gurmukhi with transliteration and translations on ShabadSetu. Hymn by Guru Nanak Dev Ji and Bhagats.',
  },
  '15': {
    name: 'Ardaas',
    gurmukhi: 'ਅਰਦਾਸਿ',
    author: 'Sikh Panth Tradition',
    desc: 'Read Sikh Ardaas online in clear Gurmukhi with Hindi and English transliteration and meaning on ShabadSetu in a peaceful, distraction-free reader.',
  },
  '16': {
    name: 'Barah Maha',
    gurmukhi: 'ਬਾਰਹ ਮਾਹਾ',
    author: 'Guru Nanak Dev Ji & Guru Arjan Dev Ji',
    desc: 'Read Barah Maha (Twelve Months) online in Gurmukhi with transliteration and English or Punjabi translations on ShabadSetu. Sacred Gurbani reading.',
  },
  '17': {
    name: 'Sidh Gosht',
    gurmukhi: 'ਸਿਧ ਗੋਸਟਿ',
    author: 'Guru Nanak Dev Ji',
    desc: 'Read Sidh Gosht by Guru Nanak Dev Ji online in Gurmukhi with transliteration and meanings on ShabadSetu. Sacred dialogue in Raag Ramkali (73 Pauris).',
  },
};

const AUDIO_SEO_DATA = {
  'japji-sahib': {
    name: 'Japji Sahib Audio Paath',
    desc: 'Listen to Japji Sahib Audio Paath online on ShabadSetu. Peaceful morning Nitnem recitation by Guru Nanak Dev Ji.',
  },
  'jaap-sahib': {
    name: 'Jaap Sahib Audio Paath',
    desc: 'Listen to Jaap Sahib Audio Paath online on ShabadSetu. Morning Nitnem recitation composed by Guru Gobind Singh Ji.',
  },
  'tav-prasad-savaiye': {
    name: 'Tav-Prasad Savaiye Audio Paath',
    desc: 'Listen to Tav-Prasad Savaiye Audio Paath online on ShabadSetu. Peaceful morning Nitnem recitation of Guru Gobind Singh Ji’s ten Savaiye.',
  },
  'chaupai-sahib': {
    name: 'Chaupai Sahib Audio Paath',
    desc: 'Listen to Chaupai Sahib (Benti Chaupai) Audio Paath online on ShabadSetu. Calm daily Nitnem recitation composed by Guru Gobind Singh Ji.',
  },
  'anand-sahib': {
    name: 'Anand Sahib Audio Paath',
    desc: 'Listen to Anand Sahib Audio Paath online on ShabadSetu. Peaceful recitation of the Song of Bliss in Raag Ramkali by Guru Amar Das Ji.',
  },
  'rehras-sahib': {
    name: 'Rehras Sahib Audio Paath',
    desc: 'Listen to Rehras Sahib evening Audio Paath online on ShabadSetu. Calm recitation of the traditional Sikh evening prayer of gratitude.',
  },
  'kirtan-sohila': {
    name: 'Kirtan Sohila Audio Paath',
    desc: 'Listen to Kirtan Sohila nighttime Audio Paath online on ShabadSetu. Serene bedtime Nitnem recitation of five Shabads before rest.',
  },
  'sukhmani-sahib': {
    name: 'Sukhmani Sahib Audio Paath',
    desc: 'Listen to Sukhmani Sahib Audio Paath online on ShabadSetu. Full recitation of the Jewel of Peace by Guru Arjan Dev Ji.',
  },
  'mool-mantar': {
    name: 'Mool Mantar Audio Paath',
    desc: 'Listen to Mool Mantar Audio Paath online on ShabadSetu. Peaceful recitation of the opening verse of Sri Guru Granth Sahib Ji.',
  },
};

const AUDIO_SLUG_TO_BANI_ROUTE = {
  'japji-sahib': '/nitnem/bani/1',
  'jaap-sahib': '/nitnem/bani/2',
  'tav-prasad-savaiye': '/nitnem/bani/3',
  'chaupai-sahib': '/nitnem/bani/4',
  'anand-sahib': '/nitnem/bani/5',
  'rehras-sahib': '/nitnem/bani/6',
  'kirtan-sohila': '/nitnem/bani/7',
  'sukhmani-sahib': '/sundargutka/bani/8',
  'mool-mantar': '/reader?ang=1',
};

const BANI_ID_TO_AUDIO_SLUG = {
  '1': 'japji-sahib',
  '2': 'jaap-sahib',
  '3': 'tav-prasad-savaiye',
  '4': 'chaupai-sahib',
  '5': 'anand-sahib',
  '6': 'rehras-sahib',
  '7': 'kirtan-sohila',
  '8': 'sukhmani-sahib',
};

function buildAudioObjectSchema(track) {
  if (!track) return null;
  const audioInfo = AUDIO_SEO_DATA[track.slug];
  const targetRoute = AUDIO_SLUG_TO_BANI_ROUTE[track.slug] || '/audio';
  return {
    '@type': 'AudioObject',
    name: audioInfo?.name || `${track.english_name} Audio Paath`,
    description: audioInfo?.desc || track.description,
    url: `${SITE_ORIGIN}${targetRoute}`,
    ...(track.audio_url ? { contentUrl: track.audio_url } : {}),
    encodingFormat: 'audio/mpeg',
    inLanguage: 'pa',
    publisher: { '@id': `${SITE_ORIGIN}/#organization` },
  };
}

const ROUTE_SEO = {
  '/': {
    title: 'ShabadSetu — Read Gurbani, Nitnem & Audio Paath Online',
    description:
      'ShabadSetu (Shabad Setu): read Sri Guru Granth Sahib Ji, Daily Nitnem, Sundar Gutka, search Gurbani in Punjabi, Hindi & English, and listen to Audio Paath.',
    breadcrumbs: [{ name: 'Home', path: '/' }],
  },
  '/reader': {
    title: 'Gurbani Reader (Sri Guru Granth Sahib Ji) — ShabadSetu',
    description:
      'Read Sri Guru Granth Sahib Ji online by Ang (1–1430) with authentic Gurmukhi, transliteration, English and Punjabi translations on ShabadSetu.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Gurbani Reader', path: '/reader' },
    ],
  },
  '/search': {
    title: 'Gurbani Search (Gurmukhi & Transliteration) — ShabadSetu',
    description:
      'Search Gurbani online by first-letter Gurmukhi, Roman transliteration, Ang number, or Shabad keyword across Sri Guru Granth Sahib Ji on ShabadSetu.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Gurbani Search', path: '/search' },
    ],
  },
  '/nitnem': {
    title: 'Daily Nitnem – Japji Sahib, Rehras Sahib & More | ShabadSetu',
    description:
      'Recite Daily Nitnem online including Japji Sahib, Jaap Sahib, Tav-Prasad Savaiye, Chaupai Sahib, Anand Sahib, Rehras Sahib, and Kirtan Sohila on ShabadSetu.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Nitnem', path: '/nitnem' },
    ],
  },
  '/sundargutka': {
    title: 'Sundar Gutka – Sukhmani Sahib & 17 Banis | ShabadSetu',
    description:
      'Explore Sundar Gutka online on ShabadSetu including Sukhmani Sahib, Asa Ki Vaar, Salok Mahalla 9, Dukh Bhanjani Sahib, Aarti, Ardaas, and 17 sacred Banis.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Sundar Gutka', path: '/sundargutka' },
    ],
  },
  '/audio': {
    title: 'Audio Paath & Gurbani Listening — ShabadSetu',
    description:
      'Listen to peaceful Audio Paath recordings of Japji Sahib, Jaap Sahib, Rehras Sahib, Sukhmani Sahib, Kirtan Sohila, and Daily Nitnem Banis online on ShabadSetu.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Audio Paath', path: '/audio' },
    ],
    extraSchema: {
      '@type': 'CollectionPage',
      name: 'Audio Paath Library — ShabadSetu',
      description:
        'Collection of nine Gurbani Audio Paath recordings including Japji Sahib, Jaap Sahib, Tav-Prasad Savaiye, Chaupai Sahib, Anand Sahib, Rehras Sahib, Kirtan Sohila, Sukhmani Sahib, and Mool Mantar.',
      url: `${SITE_ORIGIN}/audio`,
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
      hasPart: AUDIO_CATALOG_FALLBACK.map(buildAudioObjectSchema).filter(Boolean),
    },
  },
  '/hukamnama': {
    title: 'Daily Hukamnama — Sri Harmandir Sahib | ShabadSetu',
    description:
      "Read today's Daily Hukamnama from Sri Harmandir Sahib (Golden Temple) in Gurmukhi with transliteration and English meaning on ShabadSetu.",
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Daily Hukamnama', path: '/hukamnama' },
    ],
  },
  '/live': {
    title: 'Live Kirtan — Watch Sacred Broadcasts | ShabadSetu',
    description:
      'Watch Live Kirtan, Gurmat Samagams, and scheduled sacred Gurbani broadcasts online directly on ShabadSetu.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Live Kirtan', path: '/live' },
    ],
  },
  '/faq': {
    title: 'Gurbani, Nitnem & Platform Guide (FAQ) — ShabadSetu',
    description:
      'Frequently asked questions and guide for ShabadSetu, Daily Nitnem, Sundar Gutka, Daily Hukamnama, Gurbani Search, and Audio Paath recitations.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Guide & FAQ', path: '/faq' },
    ],
  },
  '/about': {
    title: 'About ShabadSetu — Gurbani & Sikh Scripture Platform',
    description:
      'About ShabadSetu — an independent Gurbani and Sikh scripture platform for Sri Guru Granth Sahib Ji, Nitnem, Sundar Gutka, Audio Paath, and Sehaj Paath.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ],
  },
  '/contact': {
    title: 'Contact ShabadSetu',
    description:
      'Contact the ShabadSetu team for website or mobile app support, Gurbani feedback, bug reports, or general questions about our platform.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
  },
  '/privacy': {
    title: 'Privacy Policy — ShabadSetu',
    description:
      'Read the Privacy Policy for ShabadSetu Website and ShabadSetu Mobile, covering analytics, local storage, permissions, and how user data is handled.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy' },
    ],
  },
  '/terms': {
    title: 'Terms of Service — ShabadSetu',
    description:
      'Read the Terms of Service for ShabadSetu Website and ShabadSetu Mobile regarding scripture access, audio streaming, acceptable use, and disclaimers.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Terms', path: '/terms' },
    ],
  },
  '/refund-policy': {
    title: 'Seva & Refund Policy — ShabadSetu',
    description:
      'Read the voluntary Seva and Refund Policy for ShabadSetu, explaining contribution processing, cancellation terms, and how to request support.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Refund Policy', path: '/refund-policy' },
    ],
  },
  '/library': {
    title: 'My Library — ShabadSetu',
    description: 'Your personal saved Gurbani bookmarks and reading notes on ShabadSetu.',
    noindex: true,
  },
  '/progress': {
    title: 'Sehaj Paath Tracker (1,430 Angs) — ShabadSetu',
    description:
      'Track your Sehaj Paath across all 1,430 Angs of Sri Guru Granth Sahib Ji with calendar history, completion stats, and direct Reader links on ShabadSetu.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Sehaj Paath Tracker', path: '/progress' },
    ],
    extraSchema: {
      '@type': 'WebApplication',
      name: 'ShabadSetu Sehaj Paath Tracker',
      url: `${SITE_ORIGIN}/progress`,
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    },
  },
  '/simran': {
    title: 'Waheguru Simran Counter — Daily Jaap | ShabadSetu',
    description:
      'Use the free Waheguru Simran Counter on ShabadSetu with daily goals (13, 130, 1300, or custom), progress ring, and automatic local-day saving.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Waheguru Simran Counter', path: '/simran' },
    ],
    extraSchema: {
      '@type': 'WebApplication',
      name: 'ShabadSetu Waheguru Simran Counter',
      url: `${SITE_ORIGIN}/simran`,
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
      publisher: { '@id': `${SITE_ORIGIN}/#organization` },
    },
  },
  '/settings': {
    title: 'Reading Settings — ShabadSetu',
    description: 'Customize your ShabadSetu reading theme, Gurmukhi font size, and preferences.',
    noindex: true,
  },
};

function upsertMeta(selector, attrName, attrValue, content) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertAlternateLinks(alternates) {
  if (typeof document === 'undefined') return;
  document.head
    .querySelectorAll('link[rel="alternate"][data-shabadsetu-hreflang="true"]')
    .forEach((el) => el.remove());

  if (!Array.isArray(alternates)) return;
  alternates.forEach(({ hreflang, href }) => {
    const link = document.createElement('link');
    link.setAttribute('rel', 'alternate');
    link.setAttribute('hreflang', hreflang);
    link.setAttribute('href', href);
    link.setAttribute('data-shabadsetu-hreflang', 'true');
    document.head.appendChild(link);
  });
}

export function buildRouteJsonLdData({ title, description, canonicalUrl, breadcrumbs, extraSchema, canonicalPath }) {
  const graph = [
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: title,
      description,
      isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
    },
  ];

  if (Array.isArray(breadcrumbs) && breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: crumb.name,
        item: `${SITE_ORIGIN}${crumb.path}`,
      })),
    });
  }

  if (extraSchema) {
    graph.push(extraSchema);
  }

  const aeo = canonicalPath ? getRouteAeoData(canonicalPath) : null;
  if (aeo?.faqs?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      mainEntity: aeo.faqs.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.a,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function upsertRouteJsonLd(params) {
  if (typeof document === 'undefined') return;
  const scriptId = 'shabadsetu-route-jsonld';
  let script = document.getElementById(scriptId);
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = scriptId;
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify(buildRouteJsonLdData(params));
}

function removeRouteJsonLd() {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('shabadsetu-route-jsonld');
  if (existing) {
    existing.remove();
  }
}

export function resolveRouteSeo(pathname = '/') {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  if (ROUTE_SEO[cleanPath]) {
    return { ...ROUTE_SEO[cleanPath], canonicalPath: cleanPath };
  }

  // Dedicated Hindi transliteration (Devanagari) landing pages for all 17 Banis
  const hindiEntry = HINDI_BANI_BY_PATH[cleanPath];
  if (hindiEntry) {
    const canonicalPath = getHindiBaniPath(hindiEntry);
    const primaryPath = getPrimaryBaniPath(hindiEntry);
    const isCoreNitnem = hindiEntry.baseSection === 'nitnem';
    const audioSlug = BANI_ID_TO_AUDIO_SLUG[hindiEntry.id];
    const track = audioSlug
      ? AUDIO_CATALOG_FALLBACK.find((b) => b.slug === audioSlug)
      : null;
    const audioObj = track ? buildAudioObjectSchema(track) : null;

    return {
      title: hindiEntry.title,
      description: hindiEntry.description,
      keywords: hindiEntry.keywords,
      locale: 'hi_IN',
      htmlLang: 'hi',
      canonicalPath,
      noindex: !hindiEntry.hasVerifiedHindi,
      alternates: hindiEntry.hasVerifiedHindi
        ? [
            { hreflang: 'hi', href: `${SITE_ORIGIN}${canonicalPath}` },
            { hreflang: 'pa', href: `${SITE_ORIGIN}${primaryPath}` },
            { hreflang: 'x-default', href: `${SITE_ORIGIN}${primaryPath}` },
          ]
        : [],
      breadcrumbs: [
        { name: 'Home', path: '/' },
        {
          name: isCoreNitnem ? 'Daily Nitnem' : 'Sundar Gutka',
          path: isCoreNitnem ? '/nitnem' : '/sundargutka',
        },
        { name: hindiEntry.englishName, path: primaryPath },
        { name: 'Hindi', path: canonicalPath },
      ],
      extraSchema: hindiEntry.hasVerifiedHindi
        ? {
            '@type': 'CreativeWork',
            name: `${hindiEntry.englishName} in Hindi`,
            alternateName: [hindiEntry.hindiName, hindiEntry.gurmukhiName],
            description: hindiEntry.description,
            inLanguage: ['hi', 'pa'],
            mainEntityOfPage: `${SITE_ORIGIN}${canonicalPath}`,
            isBasedOn: `${SITE_ORIGIN}${primaryPath}`,
            ...(hindiEntry.author && SINGLE_GURU_AUTHORS.has(hindiEntry.author)
              ? { author: { '@type': 'Person', name: hindiEntry.author } }
              : {}),
            ...(audioObj ? { audio: audioObj } : {}),
            publisher: { '@id': `${SITE_ORIGIN}/#organization` },
          }
        : undefined,
    };
  }

  const baniMatch = cleanPath.match(/^\/(?:nitnem|sundargutka)\/(?:bani|sundergutka)\/([^/]+)$/);
  if (baniMatch) {
    const id = baniMatch[1];
    const info = BANI_SEO_DATA[id];
    const hindiAlt = HINDI_BANI_BY_ID[id];
    const numId = Number(id);
    const isCoreNitnem = numId >= 1 && numId <= 7;
    const canonicalPath = isCoreNitnem ? `/nitnem/bani/${id}` : `/sundargutka/bani/${id}`;
    const name = info?.name || `Bani ${id}`;
    const baseTitle = info?.gurmukhi ? `${name} (${info.gurmukhi})` : name;
    const withSection = `${baseTitle} | ${isCoreNitnem ? 'Nitnem' : 'Gurbani'} — ShabadSetu`;
    const title = withSection.length <= 60 ? withSection : `${baseTitle} — ShabadSetu`;
    const description =
      info?.desc ||
      `Read ${name} online with Gurmukhi, transliteration, and translation on ShabadSetu.`;

    return {
      title,
      description,
      canonicalPath,
      alternates: hindiAlt?.hasVerifiedHindi
        ? [
            { hreflang: 'pa', href: `${SITE_ORIGIN}${canonicalPath}` },
            { hreflang: 'hi', href: `${SITE_ORIGIN}${getHindiBaniPath(hindiAlt)}` },
            { hreflang: 'x-default', href: `${SITE_ORIGIN}${canonicalPath}` },
          ]
        : [],
      breadcrumbs: [
        { name: 'Home', path: '/' },
        {
          name: isCoreNitnem ? 'Daily Nitnem' : 'Sundar Gutka',
          path: isCoreNitnem ? '/nitnem' : '/sundargutka',
        },
        { name, path: canonicalPath },
      ],
      extraSchema: (() => {
        const audioSlug = BANI_ID_TO_AUDIO_SLUG[id];
        const track = audioSlug
          ? AUDIO_CATALOG_FALLBACK.find((b) => b.slug === audioSlug)
          : null;
        const audioObj = track ? buildAudioObjectSchema(track) : null;
        return {
          '@type': 'CreativeWork',
          name,
          ...(info?.gurmukhi ? { alternateName: info.gurmukhi } : {}),
          description,
          inLanguage: ['pa', 'en'],
          mainEntityOfPage: `${SITE_ORIGIN}${canonicalPath}`,
          ...(info?.author && SINGLE_GURU_AUTHORS.has(info.author)
            ? { author: { '@type': 'Person', name: info.author } }
            : {}),
          ...(audioObj ? { audio: audioObj } : {}),
          publisher: { '@id': `${SITE_ORIGIN}/#organization` },
        };
      })(),
    };
  }

  const audioMatch = cleanPath.match(/^\/audio\/([^/]+)$/);
  if (audioMatch) {
    const slug = audioMatch[1];
    const targetRoute = AUDIO_SLUG_TO_BANI_ROUTE[slug] || '/audio';
    const targetPathOnly = targetRoute.split('?')[0];
    const targetMeta = resolveRouteSeo(targetPathOnly);
    return {
      ...targetMeta,
      canonicalPath: targetPathOnly,
      noindex: true,
    };
  }

  return {
    title: 'Page Not Found — ShabadSetu',
    description: 'The requested page could not be found on ShabadSetu.',
    canonicalPath: cleanPath,
    noindex: true,
  };
}

export function applyRouteSeo(pathname = '/') {
  if (typeof document === 'undefined') return;
  const meta = resolveRouteSeo(pathname);
  const canonicalUrl = `${SITE_ORIGIN}${meta.canonicalPath === '/' ? '/' : meta.canonicalPath}`;

  document.title = meta.title;
  document.documentElement.lang = meta.htmlLang || 'en';
  upsertCanonical(canonicalUrl);
  upsertAlternateLinks(meta.alternates || []);
  upsertMeta('meta[name="description"]', 'name', 'description', meta.description);
  if (meta.keywords) {
    upsertMeta('meta[name="keywords"]', 'name', 'keywords', meta.keywords);
  }
  upsertMeta(
    'meta[name="robots"]',
    'name',
    'robots',
    meta.noindex ? 'noindex, follow' : 'index, follow'
  );

  upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', meta.locale || 'en_IN');
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertMeta('meta[property="og:image"]', 'property', 'og:image', DEFAULT_IMAGE);
  upsertMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', DEFAULT_IMAGE_ALT);

  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
  upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', DEFAULT_IMAGE);
  upsertMeta('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', DEFAULT_IMAGE_ALT);

  if (meta.noindex) {
    removeRouteJsonLd();
  } else {
    upsertRouteJsonLd({
      title: meta.title,
      description: meta.description,
      canonicalUrl,
      breadcrumbs: meta.breadcrumbs,
      extraSchema: meta.extraSchema,
      canonicalPath: meta.canonicalPath,
    });
  }
}
