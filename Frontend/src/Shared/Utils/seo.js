const SITE_ORIGIN = 'https://www.shabadsetu.in';
const DEFAULT_IMAGE = `${SITE_ORIGIN}/golden-temple.jpg`;

const BANI_SEO_NAMES = {
  '1': { name: 'Japji Sahib', desc: 'Read and recite Japji Sahib online with Gurmukhi, transliteration, and English/Punjabi translation on ShabadSetu.' },
  '2': { name: 'Jaap Sahib', desc: 'Read Jaap Sahib online in clear Gurmukhi with transliteration and translations on ShabadSetu.' },
  '3': { name: 'Tav-Prasad Savaiye', desc: 'Read Tav-Prasad Savaiye online as part of your Daily Nitnem on ShabadSetu.' },
  '4': { name: 'Chaupai Sahib', desc: 'Read Chaupai Sahib online with Gurmukhi and translations on ShabadSetu.' },
  '5': { name: 'Anand Sahib', desc: 'Read Anand Sahib online with Gurmukhi, transliteration, and meanings on ShabadSetu.' },
  '6': { name: 'Rehras Sahib', desc: 'Read evening Rehras Sahib online with Gurmukhi and translations on ShabadSetu.' },
  '7': { name: 'Kirtan Sohila', desc: 'Read nighttime Kirtan Sohila online with Gurmukhi and translations on ShabadSetu.' },
  '8': { name: 'Sukhmani Sahib', desc: 'Read Sukhmani Sahib online in clear Gurmukhi with English and Punjabi meanings on ShabadSetu.' },
};

const ROUTE_SEO = {
  '/': {
    title: 'ShabadSetu — Digital Gurbani Sanctuary | Gurbani Online, Nitnem & Audio Paath',
    description:
      'ShabadSetu is a peaceful digital Gurbani sanctuary to read Sri Guru Granth Sahib Ji online, search Gurbani, recite Daily Nitnem (Japji Sahib, Sukhmani Sahib), explore Sundar Gutka, and listen to Audio Paath.',
    breadcrumbs: [{ name: 'Home', path: '/' }],
  },
  '/reader': {
    title: 'Gurbani Reader (Sri Guru Granth Sahib Ji) — ShabadSetu',
    description:
      'Read Sri Guru Granth Sahib Ji online by Ang (1–1430) with authentic Gurmukhi, transliteration, English and Punjabi translations, and Daily Hukamnama support on ShabadSetu.',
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
    title: 'Daily Nitnem Banis (Japji Sahib, Rehras Sahib, Kirtan Sohila) — ShabadSetu',
    description:
      'Recite Daily Nitnem online including Japji Sahib, Jaap Sahib, Tav-Prasad Savaiye, Chaupai Sahib, Anand Sahib, Rehras Sahib, and Kirtan Sohila on ShabadSetu.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Nitnem', path: '/nitnem' },
    ],
  },
  '/sundargutka': {
    title: 'Sundar Gutka Online (Sukhmani Sahib, Asa Di Vaar & Banis) — ShabadSetu',
    description:
      'Explore Sundar Gutka online on ShabadSetu including Sukhmani Sahib, Asa Di Vaar, Ardas, and essential Sikh Banis with clean Gurmukhi typography.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Sundar Gutka', path: '/sundargutka' },
    ],
  },
  '/audio': {
    title: 'Audio Paath & Gurbani Kirtan Listening — ShabadSetu',
    description:
      'Listen to peaceful Audio Paath recordings of Japji Sahib, Rehras Sahib, Sukhmani Sahib, and Daily Nitnem Banis online on ShabadSetu.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Audio Paath', path: '/audio' },
    ],
  },
  '/about': {
    title: 'About ShabadSetu — Digital Gurbani & Kirtan Platform',
    description:
      'Learn about ShabadSetu, our mission to preserve authentic Gurbani reading, Daily Hukamnama, Nitnem, Audio Paath, and Live Kirtan.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
    ],
  },
  '/contact': {
    title: 'Contact ShabadSetu',
    description: 'Contact the ShabadSetu team for support, feedback, or questions.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Contact', path: '/contact' },
    ],
  },
  '/privacy': {
    title: 'Privacy Policy — ShabadSetu',
    description: 'Read the Privacy Policy for ShabadSetu Website and ShabadSetu Mobile.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Privacy Policy', path: '/privacy' },
    ],
  },
  '/terms': {
    title: 'Terms of Service — ShabadSetu',
    description: 'Read the Terms of Service for ShabadSetu Website and ShabadSetu Mobile.',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Terms', path: '/terms' },
    ],
  },
  '/refund-policy': {
    title: 'Seva & Refund Policy — ShabadSetu',
    description: 'Read the voluntary Seva and Refund Policy for ShabadSetu.',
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
    title: 'Sehaj Paath Progress — ShabadSetu',
    description: 'Track your personal Sehaj Paath reading progress on ShabadSetu.',
    noindex: true,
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

function upsertRouteJsonLd({ title, description, canonicalUrl, breadcrumbs }) {
  if (typeof document === 'undefined') return;
  const scriptId = 'shabadsetu-route-jsonld';
  let script = document.getElementById(scriptId);
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = scriptId;
    document.head.appendChild(script);
  }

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

  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graph,
  });
}

export function resolveRouteSeo(pathname = '/') {
  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  if (ROUTE_SEO[cleanPath]) {
    return { ...ROUTE_SEO[cleanPath], canonicalPath: cleanPath };
  }

  const baniMatch = cleanPath.match(/^\/(?:nitnem|sundargutka)\/(?:bani|sundergutka)\/([^/]+)$/);
  if (baniMatch) {
    const id = baniMatch[1];
    const info = BANI_SEO_NAMES[id];
    const name = info?.name || `Bani ${id}`;
    return {
      title: `${name} Online — ShabadSetu`,
      description:
        info?.desc ||
        `Read ${name} online with Gurmukhi, transliteration, and translation on ShabadSetu.`,
      canonicalPath: cleanPath,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: cleanPath.startsWith('/sundargutka') ? 'Sundar Gutka' : 'Nitnem', path: cleanPath.startsWith('/sundargutka') ? '/sundargutka' : '/nitnem' },
        { name, path: cleanPath },
      ],
    };
  }

  const audioMatch = cleanPath.match(/^\/audio\/([^/]+)$/);
  if (audioMatch) {
    const slug = audioMatch[1]
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    return {
      title: `${slug} Audio Paath — ShabadSetu`,
      description: `Listen to ${slug} Audio Paath online in peaceful quality on ShabadSetu.`,
      canonicalPath: cleanPath,
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Audio Paath', path: '/audio' },
        { name: slug, path: cleanPath },
      ],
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
  upsertCanonical(canonicalUrl);
  upsertMeta('meta[name="description"]', 'name', 'description', meta.description);
  upsertMeta(
    'meta[name="robots"]',
    'name',
    'robots',
    meta.noindex ? 'noindex, nofollow' : 'index, follow'
  );

  upsertMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertMeta('meta[property="og:image"]', 'property', 'og:image', DEFAULT_IMAGE);

  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);

  if (!meta.noindex) {
    upsertRouteJsonLd({
      title: meta.title,
      description: meta.description,
      canonicalUrl,
      breadcrumbs: meta.breadcrumbs,
    });
  }
}
