import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BANI_SEO_DATA, buildRouteJsonLdData, resolveRouteSeo } from '../src/Shared/Utils/seo.js';
import { BANI_AEO_FACTS, getRouteAeoData } from '../src/Shared/Data/aeoContent.js';
import AUDIO_CATALOG_FALLBACK from '../src/Features/AudioPaath/config/audioCatalogFallback.js';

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

const AUDIO_SLUG_TO_TEXT_ROUTE = {
  'japji-sahib': { href: '/nitnem/bani/1', label: 'Read Japji Sahib Text' },
  'jaap-sahib': { href: '/nitnem/bani/2', label: 'Read Jaap Sahib Text' },
  'tav-prasad-savaiye': { href: '/nitnem/bani/3', label: 'Read Tav-Prasad Savaiye Text' },
  'chaupai-sahib': { href: '/nitnem/bani/4', label: 'Read Chaupai Sahib Text' },
  'anand-sahib': { href: '/nitnem/bani/5', label: 'Read Anand Sahib Text' },
  'rehras-sahib': { href: '/nitnem/bani/6', label: 'Read Rehras Sahib Text' },
  'kirtan-sohila': { href: '/nitnem/bani/7', label: 'Read Kirtan Sohila Text' },
  'sukhmani-sahib': { href: '/sundargutka/bani/8', label: 'Read Sukhmani Sahib Text' },
  'mool-mantar': { href: '/reader?ang=1', label: 'Read Mool Mantar on Ang 1' },
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(FRONTEND_ROOT, 'dist');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');
const SITEMAP_PATH = path.join(FRONTEND_ROOT, 'public', 'sitemap.xml');
const SITE_ORIGIN = 'https://www.shabadsetu.in';

function resolveHeroPreloadTag() {
  if (!fs.existsSync(ASSETS_DIR)) return '';
  const files = fs.readdirSync(ASSETS_DIR);
  const mobileHero = files.find((f) => /^hero-sanctuary-mobile-.*\.webp$/i.test(f));
  const desktopHero = files.find((f) => /^hero-sanctuary-(?!mobile).*\.webp$/i.test(f));
  if (!mobileHero && !desktopHero) return '';
  const srcSetParts = [];
  if (mobileHero) srcSetParts.push(`/assets/${mobileHero} 800w`);
  if (desktopHero) srcSetParts.push(`/assets/${desktopHero} 1280w`);
  const href = `/assets/${desktopHero || mobileHero}`;
  return `<link rel="preload" as="image" type="image/webp" fetchpriority="high" href="${href}" imagesrcset="${srcSetParts.join(', ')}" imagesizes="(max-width: 768px) 100vw, 64vw" />`;
}

function inlineEntryCss(html) {
  const linkMatch = html.match(/<link\s+rel="stylesheet"[^>]*href="(\/assets\/index-[^"]+\.css)"[^>]*>/i);
  if (!linkMatch) return html;
  const cssRelPath = linkMatch[1].replace(/^\//, '');
  const cssFullPath = path.join(DIST_DIR, cssRelPath);
  if (!fs.existsSync(cssFullPath)) return html;
  const cssContent = fs.readFileSync(cssFullPath, 'utf8');
  return html.replace(linkMatch[0], `<style>${cssContent}</style>`);
}

function escapeAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function replaceTag(html, regex, replacement) {
  return regex.test(html) ? html.replace(regex, replacement) : html;
}

function buildStaticBodyHtml(routePath, meta) {
  const aeo = getRouteAeoData(routePath);
  const baniMatch = routePath.match(/^\/(?:nitnem|sundargutka)\/bani\/(\d+)$/);
  const baniId = baniMatch ? baniMatch[1] : null;
  const baniInfo = baniId ? BANI_SEO_DATA[baniId] : null;
  const baniFacts = baniId ? BANI_AEO_FACTS[baniId] : null;

  const h1Text =
    routePath === '/'
      ? 'A Complete Digital Home for Sri Guru Granth Sahib Ji'
      : baniInfo
        ? `${baniInfo.name} (${baniInfo.gurmukhi})`
        : meta.title.replace(/\s*[—|]\s*ShabadSetu.*$/i, '');

  const introParas = [];
  if (aeo?.intro?.length) {
    introParas.push(...aeo.intro);
  } else if (baniFacts) {
    introParas.push(baniFacts.summary);
    if (baniFacts.structure) {
      introParas.push(`Structure: ${baniFacts.structure}.`);
    }
    if (baniInfo?.author) {
      introParas.push(`Attribution: ${baniInfo.author}.`);
    }
  } else {
    introParas.push(meta.description);
  }

  let extraSection = '';
  if (routePath === '/') {
    extraSection = `
      <section>
        <h2>Explore ShabadSetu — Gurbani Online, Daily Nitnem, Sundar Gutka, and Audio Paath</h2>
        <ul>
          <li><a href="/reader">Gurbani Reader</a> — Read Sri Guru Granth Sahib Ji (Ang 1–1430)</li>
          <li><a href="/nitnem">Daily Nitnem</a> — Morning, evening, and nighttime Sikh prayers</li>
          <li><a href="/sundargutka">Sundar Gutka</a> — 17 sacred Banis including Sukhmani Sahib and Asa Ki Vaar</li>
          <li><a href="/search">Gurbani Search</a> — Search in Punjabi (Gurmukhi), Hindi (Devanagari), or English</li>
          <li><a href="/audio">Audio Paath</a> — Listen to devotional Bani recitations online</li>
          <li><a href="/progress">Sehaj Paath Tracker</a> — Track reading across all 1,430 Angs locally</li>
          <li><a href="/simran">Waheguru Simran Counter</a> — Daily reflection counter with custom goals</li>
        </ul>
      </section>`;
  } else if (routePath === '/progress') {
    extraSection = `
      <section>
        <h2>Features</h2>
        <ul>
          <li>Track completed Angs across all 1,430 Angs of Sri Guru Granth Sahib Ji</li>
          <li>Jump to or mark any Ang complete directly from the tracker or Reader</li>
          <li>Monthly calendar reading log and recent daily history</li>
          <li>Archive Sampooran completions and begin a fresh Sehaj Paath</li>
        </ul>
        <p><a href="/reader">Open Gurbani Reader</a> · <a href="/simran">Waheguru Simran Counter</a> · <a href="/faq">Sehaj Paath FAQ</a></p>
      </section>`;
  } else if (routePath === '/simran') {
    extraSection = `
      <section>
        <h2>Features</h2>
        <ul>
          <li>Interactive circular repetition counter with goal progress ring</li>
          <li>Preset daily goals (13, 130, 1300) or custom target up to 99,999</li>
          <li>Saved privately on your device with automatic local-day reset</li>
          <li>Keyboard support (Spacebar) on desktop</li>
        </ul>
        <p><a href="/progress">Sehaj Paath Tracker</a> · <a href="/nitnem">Daily Nitnem</a> · <a href="/faq">Simran FAQ</a></p>
      </section>`;
  } else if (routePath === '/nitnem') {
    extraSection = `
      <section>
        <h2>Essential Daily Nitnem Banis</h2>
        <ul>
          ${[1, 2, 3, 4, 5, 6, 7]
            .map((id) => {
              const b = BANI_SEO_DATA[String(id)];
              return `<li><a href="/nitnem/bani/${id}">${escapeHtml(b.name)} (${escapeHtml(b.gurmukhi)})</a></li>`;
            })
            .join('\n          ')}
        </ul>
      </section>`;
  } else if (routePath === '/sundargutka') {
    extraSection = `
      <section>
        <h2>Sundar Gutka 17 Sacred Banis</h2>
        <ul>
          ${Object.entries(BANI_SEO_DATA)
            .map(([id, b]) => `<li><a href="/sundargutka/bani/${id}">${escapeHtml(b.name)} (${escapeHtml(b.gurmukhi)})</a></li>`)
            .join('\n          ')}
        </ul>
      </section>`;
  } else if (baniInfo && baniId) {
    const numId = Number(baniId);
    const isCoreNitnem = numId >= 1 && numId <= 7;
    const collectionHref = isCoreNitnem ? '/nitnem' : '/sundargutka';
    const collectionLabel = isCoreNitnem ? 'Daily Nitnem' : 'Sundar Gutka';
    const audioSlug = BANI_ID_TO_AUDIO_SLUG[baniId];
    const relatedIds = isCoreNitnem
      ? [1, 2, 3, 4, 5, 6, 7].filter((id) => id !== numId)
      : [8, 9, 10, 11, 12, 13, 14, 15, 16, 17].filter((id) => id !== numId);
    extraSection = `
      <nav aria-label="Related Banis and Audio">
        <p style="margin:0.75rem 0;">
          <a href="${collectionHref}">Browse ${collectionLabel}</a>${audioSlug ? ` · <a href="/audio/${audioSlug}">Listen to ${escapeHtml(baniInfo.name)} Audio Paath</a>` : ''} · <a href="/reader">Gurbani Reader</a> · <a href="/hukamnama">Daily Hukamnama</a>
        </p>
        <h2>Related ${collectionLabel} Banis</h2>
        <ul>
          ${relatedIds
            .map((id) => {
              const rel = BANI_SEO_DATA[String(id)];
              const relBase = id <= 7 ? '/nitnem/bani' : '/sundargutka/bani';
              return `<li><a href="${relBase}/${id}">${escapeHtml(rel.name)} (${escapeHtml(rel.gurmukhi)})</a></li>`;
            })
            .join('\n          ')}
        </ul>
      </nav>`;
  } else if (routePath.startsWith('/audio/')) {
    const slug = routePath.replace('/audio/', '');
    const track = AUDIO_CATALOG_FALLBACK.find((b) => b.slug === slug);
    const textLink = AUDIO_SLUG_TO_TEXT_ROUTE[slug];
    const otherTracks = AUDIO_CATALOG_FALLBACK.filter((b) => b.slug !== slug);
    extraSection = `
      <section>
        ${track ? `<p style="margin:0.75rem 0;">${escapeHtml(track.description)}</p>` : ''}
        ${track?.author ? `<p style="margin:0.5rem 0;">Attribution: ${escapeHtml(track.author)} · Category: ${escapeHtml(track.category || 'Gurbani Audio Paath')}.</p>` : ''}
        <p style="margin:0.75rem 0;">
          ${textLink ? `<a href="${textLink.href}">${escapeHtml(textLink.label)}</a> · ` : ''}<a href="/audio">All Audio Paath Recordings</a> · <a href="/nitnem">Daily Nitnem</a>
        </p>
        <h2>More Audio Paath Recordings</h2>
        <ul>
          ${otherTracks
            .map((t) => `<li><a href="/audio/${escapeAttr(t.slug)}">${escapeHtml(t.english_name)} (${escapeHtml(t.punjabi_name)}) Audio Paath</a></li>`)
            .join('\n          ')}
        </ul>
      </section>`;
  } else if (routePath === '/about') {
    extraSection = `
      <section>
        <h2>Publisher &amp; Data Sources</h2>
        <p>ShabadSetu (ਸ਼ਬਦ ਸੇਤੁ) is an independent spiritual and educational project built by Anish Nagpal (ShabadSetu Project). Gurbani search supports Punjabi (Gurmukhi), Hindi (Devanagari), and English, with direct Ang navigation (1–1430).</p>
        <p>Upstream data attribution: iGranth, BaniDB, GurbaniNow v2, and ImageKit.</p>
      </section>`;
  }

  let faqHtml = '';
  if (aeo?.faqs?.length) {
    faqHtml = `
      <section class="panel" style="margin-top:2rem;">
        <h2>Frequently Asked Questions</h2>
        <dl>
          ${aeo.faqs
            .map(
              (f) => `
          <div style="margin-bottom:0.75rem;">
            <dt><strong>${escapeHtml(f.q)}</strong></dt>
            <dd>${escapeHtml(f.a)}</dd>
          </div>`
            )
            .join('')}
        </dl>
      </section>`;
  }

  return `<div class="app-layout">
      <header class="navbar-header">
        <div class="container navbar-container">
          <a href="/" class="navbar-brand"><strong>ShabadSetu</strong></a>
          <nav aria-label="Primary navigation" class="navbar-desktop-nav">
            <a href="/" class="navbar-link">Home</a>
            <a href="/reader" class="navbar-link">Gurbani Reader</a>
            <a href="/search" class="navbar-link">Search</a>
            <a href="/nitnem" class="navbar-link">Nitnem</a>
            <a href="/sundargutka" class="navbar-link">Sundar Gutka</a>
            <a href="/audio" class="navbar-link">Audio Paath</a>
          </nav>
        </div>
      </header>
      <main class="main-content">
        <div class="container" style="padding:2rem 1rem;max-width:1120px;">
          <h1>${escapeHtml(h1Text)}</h1>
          ${introParas.map((p) => `<p style="margin:0.75rem 0;">${escapeHtml(p)}</p>`).join('\n          ')}
          ${extraSection}
          ${faqHtml}
        </div>
      </main>
      <footer class="footer-wrapper">
        <div class="container">
          <p>ShabadSetu (Shabad Setu) — Digital Gurbani Sanctuary · Built by Anish Nagpal</p>
          <nav aria-label="Footer navigation">
            <a href="/hukamnama">Daily Hukamnama</a> ·
            <a href="/progress">Sehaj Paath</a> ·
            <a href="/simran">Waheguru Simran</a> ·
            <a href="/faq">Guide &amp; FAQ</a> ·
            <a href="/about">About ShabadSetu</a> ·
            <a href="/privacy">Privacy Policy</a> ·
            <a href="/terms">Terms</a> ·
            <a href="/contact">Contact</a>
          </nav>
        </div>
      </footer>
    </div>`;
}

function renderHtmlForRoute(baseHtml, routePath) {
  const meta = resolveRouteSeo(routePath);
  if (meta.noindex) {
    return null;
  }

  const canonicalUrl = `${SITE_ORIGIN}${meta.canonicalPath === '/' ? '/' : meta.canonicalPath}`;
  let out = baseHtml;

  out = replaceTag(
    out,
    /<title>[\s\S]*?<\/title>/i,
    `<title>${escapeHtml(meta.title)}</title>`
  );
  out = replaceTag(
    out,
    /<meta\s+name="description"[^>]*>/i,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+name="robots"[^>]*>/i,
    `<meta name="robots" content="index, follow" />`
  );
  out = replaceTag(
    out,
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+property="og:title"[^>]*>/i,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+property="og:description"[^>]*>/i,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+property="og:url"[^>]*>/i,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+name="twitter:title"[^>]*>/i,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+name="twitter:description"[^>]*>/i,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
  );

  const routeJsonLd = JSON.stringify(
    buildRouteJsonLdData({
      title: meta.title,
      description: meta.description,
      canonicalUrl,
      breadcrumbs: meta.breadcrumbs,
      extraSchema: meta.extraSchema,
      canonicalPath: meta.canonicalPath,
    })
  );

  const routeScriptTag = `<script type="application/ld+json" id="shabadsetu-route-jsonld">${routeJsonLd}</script>`;
  const heroPreloadTag = routePath === '/' ? resolveHeroPreloadTag() : '';
  const headAdditions = [heroPreloadTag, routeScriptTag].filter(Boolean).join('\n    ');

  if (/<script[^>]*id="shabadsetu-route-jsonld"[^>]*>[\s\S]*?<\/script>/i.test(out)) {
    out = out.replace(
      /<script[^>]*id="shabadsetu-route-jsonld"[^>]*>[\s\S]*?<\/script>/i,
      headAdditions
    );
  } else {
    out = out.replace('</head>', `    ${headAdditions}\n  </head>`);
  }

  const staticBody = buildStaticBodyHtml(routePath, meta);
  out = out.replace(/<div id="root"><\/div>/i, `<div id="root">${staticBody}</div>`);

  return out;
}

const baseHtmlPath = path.join(DIST_DIR, 'index.html');
const baseHtml = inlineEntryCss(fs.readFileSync(baseHtmlPath, 'utf8'));
const sitemapXml = fs.readFileSync(SITEMAP_PATH, 'utf8');
const locs = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

let generatedCount = 0;
for (const loc of locs) {
  const routePath = loc.replace(SITE_ORIGIN, '') || '/';
  const rendered = renderHtmlForRoute(baseHtml, routePath);
  if (!rendered) continue;

  if (routePath === '/') {
    fs.writeFileSync(baseHtmlPath, rendered, 'utf8');
  } else {
    const cleanRel = routePath.replace(/^\/+/, '');
    const targetDir = path.join(DIST_DIR, cleanRel);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), rendered, 'utf8');
  }
  generatedCount += 1;
}

console.log(`Prerendered metadata & static HTML for ${generatedCount} canonical sitemap routes.`);

// Also prerender alternate Bani routes so crawlers never receive the homepage fallback canonical
const alternateBaniRoutes = [
  ...Array.from({ length: 10 }, (_, i) => `/nitnem/bani/${i + 8}`),
  ...Array.from({ length: 7 }, (_, i) => `/sundargutka/bani/${i + 1}`),
];

let altGeneratedCount = 0;
for (const altRoute of alternateBaniRoutes) {
  const rendered = renderHtmlForRoute(baseHtml, altRoute);
  if (!rendered) continue;
  const cleanRel = altRoute.replace(/^\/+/, '');
  const targetDir = path.join(DIST_DIR, cleanRel);
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, 'index.html'), rendered, 'utf8');
  altGeneratedCount += 1;
}

console.log(`Prerendered metadata & primary canonicals for ${altGeneratedCount} alternate Bani routes.`);
