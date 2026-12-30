import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BANI_SEO_DATA, buildRouteJsonLdData, resolveRouteSeo } from '../src/Shared/Utils/seo.js';
import { BANI_AEO_FACTS, getRouteAeoData } from '../src/Shared/Data/aeoContent.js';
import {
  HINDI_BANI_BY_PATH,
  HINDI_BANI_ENTRIES,
  VERIFIED_HINDI_BANI_ENTRIES,
  getHindiBaniPath,
  getPrimaryBaniPath,
} from '../src/Shared/Data/hindiBaniSeo.js';
import AUDIO_CATALOG_FALLBACK from '../src/Features/AudioPaath/config/audioCatalogFallback.js';

const BANI_API_BASE = 'https://api.shabadsetu.in/api/v1/nitnem/bani';

async function fetchVerifiedHindiVerses(baniId) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(`${BANI_API_BASE}/${encodeURIComponent(baniId)}`, {
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const json = await res.json();
    const d = json?.data || json;
    const list = Array.isArray(d?.bani)
      ? d.bani
      : Array.isArray(d?.verses)
        ? d.verses
        : Array.isArray(d?.lines)
          ? d.lines
          : [];
    const lines = [];
    for (const item of list) {
      const line = item?.line || item;
      const dev =
        line?.transliteration?.devanagari ||
        line?.transliteration?.hindi ||
        line?.transliteration?.hi;
      const hi =
        typeof dev === 'object'
          ? dev?.text || dev?.unicode || ''
          : typeof dev === 'string'
            ? dev
            : line?.hindiTransliteration || '';
      const gu =
        line?.gurmukhi?.unicode ||
        line?.gurmukhi?.akhar ||
        (typeof line?.verse === 'string' ? line.verse : line?.verse?.unicode || '');
      if (hi && hi.trim()) {
        lines.push({ hi: hi.trim(), gu: gu ? gu.trim() : '' });
      }
    }
    return lines;
  } catch (err) {
    console.warn(`[prerender] Could not fetch Hindi verses for Bani ${baniId}: ${err.message}`);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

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
const SSR_DIR = path.join(FRONTEND_ROOT, '.ssr');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');
const SITEMAP_PATH = path.join(FRONTEND_ROOT, 'public', 'sitemap.xml');
const SITE_ORIGIN = 'https://www.shabadsetu.in';

const ROUTE_CHUNK_CSS_PREFIX = {
  '/progress': 'ProgressPage-',
  '/simran': 'SimranCounterPage-',
};

function resolveRouteChunkCssTag(routePath) {
  const prefix = ROUTE_CHUNK_CSS_PREFIX[routePath];
  if (!prefix || !fs.existsSync(ASSETS_DIR)) return '';
  const files = fs.readdirSync(ASSETS_DIR);
  const cssFile = files.find((f) => f.startsWith(prefix) && f.endsWith('.css'));
  if (!cssFile) return '';
  const cssContent = fs.readFileSync(path.join(ASSETS_DIR, cssFile), 'utf8');
  return `<style>${cssContent}</style>`;
}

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

function buildStaticMainInnerHtml(routePath, meta, hindiVersesMap = new Map()) {
  const hindiEntry = HINDI_BANI_BY_PATH[routePath];
  if (hindiEntry) {
    const primaryHref = getPrimaryBaniPath(hindiEntry);
    const verses = hindiVersesMap.get(String(hindiEntry.id)) || [];
    const verseHtml =
      hindiEntry.hasVerifiedHindi && verses.length > 0
        ? `<div lang="hi" style="margin-top:1.5rem;display:flex;flex-direction:column;gap:0.65rem;text-align:center;">
          ${verses
            .map(
              (v) =>
                `<div>${v.gu ? `<div lang="pa" class="gurbani-text" style="font-size:1.25rem;color:var(--color-scripture, #1e3a30);line-height:1.65;">${escapeHtml(v.gu)}</div>` : ''}<div style="font-size:1.15rem;color:var(--color-scripture, #1e3a30);line-height:1.6;">${escapeHtml(v.hi)}</div></div>`
            )
            .join('\n          ')}
        </div>`
        : !hindiEntry.hasVerifiedHindi
          ? `<p style="margin:1rem 0;color:var(--color-text-secondary);">Verified Hindi (Devanagari) transliteration is currently unavailable for ${escapeHtml(hindiEntry.englishName)} from our scripture source. <a href="${escapeAttr(primaryHref)}">Read ${escapeHtml(hindiEntry.englishName)} in original Gurmukhi</a>.</p>`
          : '';

    const relatedLinks = VERIFIED_HINDI_BANI_ENTRIES.filter((b) => b.id !== String(hindiEntry.id))
      .map(
        (b) =>
          `<li><a href="${escapeAttr(getHindiBaniPath(b))}">${escapeHtml(b.englishName)} in Hindi (${escapeHtml(b.hindiName)})</a></li>`
      )
      .join('\n          ');

    return `<div class="container" style="padding:2rem 1rem 3rem;max-width:860px;">
        <article class="panel">
          <h1 style="margin-bottom:0.5rem;text-align:center;">${escapeHtml(hindiEntry.englishName)} in Hindi — ${escapeHtml(hindiEntry.hindiName)}</h1>
          <p lang="pa" class="gurbani-text" style="text-align:center;color:var(--color-text-secondary);margin:0 0 0.5rem;">${escapeHtml(hindiEntry.gurmukhiName)} · ${escapeHtml(hindiEntry.author)}</p>
          <p style="margin:0.65rem 0;color:var(--color-text-secondary);line-height:1.65;text-align:center;">${escapeHtml(hindiEntry.intro)}</p>
          <p style="text-align:center;margin:0.5rem 0 1rem;"><a href="${escapeAttr(primaryHref)}">Read original Gurmukhi (${escapeHtml(hindiEntry.englishName)})</a> · <a href="/sundargutka">Sundar Gutka (17 Banis)</a> · <a href="/nitnem">Daily Nitnem</a></p>
          ${verseHtml}
          <nav aria-label="Other Banis in Hindi" style="margin-top:2rem;padding-top:1rem;border-top:1px solid var(--color-border);">
            <h2>More Banis in Hindi (देवनागरी लिप्यंतरण)</h2>
            <ul style="margin:0.75rem 0 0 1.25rem;display:flex;flex-direction:column;gap:0.35rem;">
              ${relatedLinks}
            </ul>
          </nav>
        </article>
      </div>`;
  }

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
  if (routePath === '/nitnem') {
    const nitnemHindiLinks = VERIFIED_HINDI_BANI_ENTRIES.filter((b) => b.baseSection === 'nitnem')
      .map(
        (b) =>
          `<li><a href="${escapeAttr(getHindiBaniPath(b))}">${escapeHtml(b.englishName)} in Hindi (${escapeHtml(b.hindiName)})</a></li>`
      )
      .join('\n          ');
    extraSection = `
      <section>
        <h2>Essential Daily Nitnem Banis</h2>
        <ul style="margin:0.75rem 0 0 1.25rem;display:flex;flex-direction:column;gap:0.45rem;">
          ${[1, 2, 3, 4, 5, 6, 7]
            .map((id) => {
              const b = BANI_SEO_DATA[String(id)];
              return `<li><a href="/nitnem/bani/${id}">${escapeHtml(b.name)} (${escapeHtml(b.gurmukhi)})</a></li>`;
            })
            .join('\n          ')}
        </ul>
      </section>
      <section style="margin-top:1.5rem;">
        <h2>Read Nitnem in Hindi (देवनागरी लिप्यंतरण)</h2>
        <ul style="margin:0.75rem 0 0 1.25rem;display:flex;flex-direction:column;gap:0.4rem;">
          ${nitnemHindiLinks}
        </ul>
      </section>`;
  } else if (routePath === '/sundargutka') {
    const hindiCollectionLinks = VERIFIED_HINDI_BANI_ENTRIES.map(
      (b) =>
        `<li><a href="${escapeAttr(getHindiBaniPath(b))}">${escapeHtml(b.englishName)} in Hindi (${escapeHtml(b.hindiName)})</a></li>`
    ).join('\n          ');
    extraSection = `
      <section>
        <h2>Sundar Gutka 17 Sacred Banis</h2>
        <ul style="margin:0.75rem 0 0 1.25rem;display:flex;flex-direction:column;gap:0.45rem;">
          ${Object.entries(BANI_SEO_DATA)
            .map(([id, b]) => `<li><a href="/sundargutka/bani/${id}">${escapeHtml(b.name)} (${escapeHtml(b.gurmukhi)})</a></li>`)
            .join('\n          ')}
        </ul>
      </section>
      <section style="margin-top:1.5rem;">
        <h2>Read Banis in Hindi (देवनागरी लिप्यंतरण)</h2>
        <ul style="margin:0.75rem 0 0 1.25rem;display:flex;flex-direction:column;gap:0.4rem;">
          ${hindiCollectionLinks}
        </ul>
      </section>`;
  } else if (baniInfo && baniId) {
    const numId = Number(baniId);
    const isCoreNitnem = numId >= 1 && numId <= 7;
    const collectionHref = isCoreNitnem ? '/nitnem' : '/sundargutka';
    const collectionLabel = isCoreNitnem ? 'Daily Nitnem' : 'Sundar Gutka';
    const audioSlug = BANI_ID_TO_AUDIO_SLUG[baniId];
    const hindiEntry = VERIFIED_HINDI_BANI_ENTRIES.find((b) => b.id === String(baniId));
    const hindiLinkHtml = hindiEntry
      ? ` · <a href="${escapeAttr(getHindiBaniPath(hindiEntry))}">Read in Hindi (${escapeHtml(hindiEntry.hindiName)})</a>`
      : '';
    const relatedIds = isCoreNitnem
      ? [1, 2, 3, 4, 5, 6, 7].filter((id) => id !== numId)
      : [8, 9, 10, 11, 12, 13, 14, 15, 16, 17].filter((id) => id !== numId);
    extraSection = `
      <nav aria-label="Related Banis and Audio">
        <p style="margin:0.75rem 0;">
          <a href="${collectionHref}">Browse ${collectionLabel}</a>${hindiLinkHtml}${audioSlug ? ` · <a href="/audio">Listen to ${escapeHtml(baniInfo.name)} Audio Paath</a>` : ''} · <a href="/reader">Gurbani Reader</a> · <a href="/hukamnama">Daily Hukamnama</a>
        </p>
        <h2>Related ${collectionLabel} Banis</h2>
        <ul style="margin:0.75rem 0 0 1.25rem;display:flex;flex-direction:column;gap:0.4rem;">
          ${relatedIds
            .map((id) => {
              const rel = BANI_SEO_DATA[String(id)];
              const relBase = id <= 7 ? '/nitnem/bani' : '/sundargutka/bani';
              return `<li><a href="${relBase}/${id}">${escapeHtml(rel.name)} (${escapeHtml(rel.gurmukhi)})</a></li>`;
            })
            .join('\n          ')}
        </ul>
      </nav>`;
  } else if (routePath === '/audio') {
    extraSection = `
      <section>
        <h2>Available Audio Paath Recordings</h2>
        <ul style="margin:0.75rem 0 0 1.25rem;display:flex;flex-direction:column;gap:0.45rem;">
          ${AUDIO_CATALOG_FALLBACK.map((t) => {
            const textLink = AUDIO_SLUG_TO_TEXT_ROUTE[t.slug];
            const href = textLink ? textLink.href : '/audio';
            return `<li><a href="${escapeAttr(href)}">${escapeHtml(t.english_name)} (${escapeHtml(t.punjabi_name)})</a> — ${escapeHtml(t.description)}</li>`;
          }).join('\n          ')}
        </ul>
      </section>`;
  }

  let faqHtml = '';
  if (aeo?.faqs?.length) {
    faqHtml = `
      <section style="margin-top:1.75rem;">
        <h2>Frequently Asked Questions</h2>
        <dl style="margin-top:0.75rem;">
          ${aeo.faqs
            .map(
              (f) => `
          <div style="margin-bottom:0.75rem;">
            <dt><strong>${escapeHtml(f.q)}</strong></dt>
            <dd style="margin-top:0.2rem;color:var(--color-text-secondary);">${escapeHtml(f.a)}</dd>
          </div>`
            )
            .join('')}
        </dl>
      </section>`;
  }

  return `<div class="container" style="padding:2rem 1rem 3rem;max-width:960px;">
        <div class="panel">
          <h1 style="margin-bottom:0.75rem;">${escapeHtml(h1Text)}</h1>
          ${introParas.map((p) => `<p style="margin:0.65rem 0;color:var(--color-text-secondary);line-height:1.65;">${escapeHtml(p)}</p>`).join('\n          ')}
          ${extraSection}
          ${faqHtml}
        </div>
      </div>`;
}

function buildBodyHtml(routePath, meta, ssr, hindiVersesMap) {
  if (ssr?.hasExactSsrRoute?.(routePath)) {
    return ssr.renderRoute(routePath);
  }
  const inner = buildStaticMainInnerHtml(routePath, meta, hindiVersesMap);
  const shellHtml = ssr.renderShell(routePath);
  return shellHtml.replace(
    /<main class="main-content"><\/main>/i,
    `<main class="main-content">${inner}</main>`
  );
}

function renderHtmlForRoute(baseHtml, routePath, ssr, { allowNoindex = false, hindiVersesMap = new Map() } = {}) {
  const meta = resolveRouteSeo(routePath);
  if (meta.noindex && !allowNoindex) {
    return null;
  }

  const canonicalUrl = `${SITE_ORIGIN}${meta.canonicalPath === '/' ? '/' : meta.canonicalPath}`;
  let out = baseHtml;

  if (meta.htmlLang) {
    out = replaceTag(
      out,
      /<html\s+lang="[^"]*"/i,
      `<html lang="${escapeAttr(meta.htmlLang)}"`
    );
  }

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
  if (meta.keywords) {
    out = replaceTag(
      out,
      /<meta\s+name="keywords"[^>]*>/i,
      `<meta name="keywords" content="${escapeAttr(meta.keywords)}" />`
    );
  }
  out = replaceTag(
    out,
    /<meta\s+name="robots"[^>]*>/i,
    `<meta name="robots" content="${meta.noindex ? 'noindex, follow' : 'index, follow'}" />`
  );
  out = replaceTag(
    out,
    /<link\s+rel="canonical"[^>]*>/i,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`
  );
  if (meta.locale) {
    out = replaceTag(
      out,
      /<meta\s+property="og:locale"[^>]*>/i,
      `<meta property="og:locale" content="${escapeAttr(meta.locale)}" />`
    );
  }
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

  const hreflangTags = Array.isArray(meta.alternates)
    ? meta.alternates
        .map(
          (a) =>
            `<link rel="alternate" hreflang="${escapeAttr(a.hreflang)}" href="${escapeAttr(a.href)}" data-shabadsetu-hreflang="true" />`
        )
        .join('\n    ')
    : '';

  const routeJsonLd = meta.noindex
    ? ''
    : JSON.stringify(
        buildRouteJsonLdData({
          title: meta.title,
          description: meta.description,
          canonicalUrl,
          breadcrumbs: meta.breadcrumbs,
          extraSchema: meta.extraSchema,
          canonicalPath: meta.canonicalPath,
        })
      );

  const routeScriptTag = routeJsonLd
    ? `<script type="application/ld+json" id="shabadsetu-route-jsonld">${routeJsonLd}</script>`
    : '';
  const heroPreloadTag = routePath === '/' ? resolveHeroPreloadTag() : '';
  const chunkCssTag = resolveRouteChunkCssTag(routePath);
  const headAdditions = [hreflangTags, heroPreloadTag, chunkCssTag, routeScriptTag]
    .filter(Boolean)
    .join('\n    ');

  if (/<script[^>]*id="shabadsetu-route-jsonld"[^>]*>[\s\S]*?<\/script>/i.test(out)) {
    out = out.replace(
      /<script[^>]*id="shabadsetu-route-jsonld"[^>]*>[\s\S]*?<\/script>/i,
      headAdditions
    );
  } else {
    out = out.replace('</head>', `    ${headAdditions}\n  </head>`);
  }

  const bodyHtml = buildBodyHtml(routePath, meta, ssr, hindiVersesMap);
  out = out.replace(/<div id="root"><\/div>/i, `<div id="root">${bodyHtml}</div>`);

  return out;
}

const ssrEntryPath = path.join(SSR_DIR, 'entry-server.js');
try {
  const ssr = await import(pathToFileURL(ssrEntryPath).href);
  const baseHtmlPath = path.join(DIST_DIR, 'index.html');
  const baseHtml = inlineEntryCss(fs.readFileSync(baseHtmlPath, 'utf8'));
  const sitemapXml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const locs = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

  // Fetch verified Devanagari Hindi verses for the 15 supported Banis so Googlebot
  // receives complete crawlable Hindi scripture text in static HTML without JS.
  const hindiVersesMap = new Map();
  let fetchedHindiBaniCount = 0;
  await Promise.all(
    VERIFIED_HINDI_BANI_ENTRIES.map(async (entry) => {
      const verses = await fetchVerifiedHindiVerses(entry.id);
      if (verses.length > 0) {
        hindiVersesMap.set(String(entry.id), verses);
        fetchedHindiBaniCount += 1;
      }
    })
  );
  console.log(
    `Fetched verified Hindi (Devanagari) verses for ${fetchedHindiBaniCount}/${VERIFIED_HINDI_BANI_ENTRIES.length} Banis.`
  );

  let generatedCount = 0;
  let exactSsrCount = 0;
  for (const loc of locs) {
    const routePath = loc.replace(SITE_ORIGIN, '') || '/';
    const rendered = renderHtmlForRoute(baseHtml, routePath, ssr, { hindiVersesMap });
    if (!rendered) continue;
    if (ssr.hasExactSsrRoute(routePath)) exactSsrCount += 1;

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

  console.log(
    `Prerendered metadata & HTML for ${generatedCount} canonical sitemap routes (${exactSsrCount} exact React SSR routes).`
  );

  // Also prerender unavailable Hindi routes (#11 & #13) as noindex, follow with honest message
  const unavailableHindiRoutes = HINDI_BANI_ENTRIES.filter((e) => !e.hasVerifiedHindi).map(
    getHindiBaniPath
  );
  for (const unavailRoute of unavailableHindiRoutes) {
    const rendered = renderHtmlForRoute(baseHtml, unavailRoute, ssr, {
      allowNoindex: true,
      hindiVersesMap,
    });
    if (!rendered) continue;
    const cleanRel = unavailRoute.replace(/^\/+/, '');
    const targetDir = path.join(DIST_DIR, cleanRel);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), rendered, 'utf8');
  }
  console.log(
    `Prerendered ${unavailableHindiRoutes.length} unavailable Hindi Bani routes as noindex, follow.`
  );

  // Also prerender alternate Bani routes so crawlers never receive the homepage fallback canonical
  const alternateBaniRoutes = [
    ...Array.from({ length: 10 }, (_, i) => `/nitnem/bani/${i + 8}`),
    ...Array.from({ length: 7 }, (_, i) => `/sundargutka/bani/${i + 1}`),
  ];

  let altGeneratedCount = 0;
  for (const altRoute of alternateBaniRoutes) {
    const rendered = renderHtmlForRoute(baseHtml, altRoute, ssr, { hindiVersesMap });
    if (!rendered) continue;
    const cleanRel = altRoute.replace(/^\/+/, '');
    const targetDir = path.join(DIST_DIR, cleanRel);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, 'index.html'), rendered, 'utf8');
    altGeneratedCount += 1;
  }

  console.log(`Prerendered metadata & primary canonicals for ${altGeneratedCount} alternate Bani routes.`);
} finally {
  fs.rmSync(SSR_DIR, { recursive: true, force: true });
}
