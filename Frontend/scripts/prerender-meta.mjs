import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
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

function buildStaticMainInnerHtml(routePath, meta) {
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
      </section>`;
  } else if (routePath === '/sundargutka') {
    extraSection = `
      <section>
        <h2>Sundar Gutka 17 Sacred Banis</h2>
        <ul style="margin:0.75rem 0 0 1.25rem;display:flex;flex-direction:column;gap:0.45rem;">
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
        <ul style="margin:0.75rem 0 0 1.25rem;display:flex;flex-direction:column;gap:0.4rem;">
          ${otherTracks
            .map((t) => `<li><a href="/audio/${escapeAttr(t.slug)}">${escapeHtml(t.english_name)} (${escapeHtml(t.punjabi_name)}) Audio Paath</a></li>`)
            .join('\n          ')}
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

function buildBodyHtml(routePath, meta, ssr) {
  if (ssr?.hasExactSsrRoute?.(routePath)) {
    return ssr.renderRoute(routePath);
  }
  const inner = buildStaticMainInnerHtml(routePath, meta);
  const shellHtml = ssr.renderShell(routePath);
  return shellHtml.replace(
    /<main class="main-content"><\/main>/i,
    `<main class="main-content">${inner}</main>`
  );
}

function renderHtmlForRoute(baseHtml, routePath, ssr) {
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
  const chunkCssTag = resolveRouteChunkCssTag(routePath);
  const headAdditions = [heroPreloadTag, chunkCssTag, routeScriptTag].filter(Boolean).join('\n    ');

  if (/<script[^>]*id="shabadsetu-route-jsonld"[^>]*>[\s\S]*?<\/script>/i.test(out)) {
    out = out.replace(
      /<script[^>]*id="shabadsetu-route-jsonld"[^>]*>[\s\S]*?<\/script>/i,
      headAdditions
    );
  } else {
    out = out.replace('</head>', `    ${headAdditions}\n  </head>`);
  }

  const bodyHtml = buildBodyHtml(routePath, meta, ssr);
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

  let generatedCount = 0;
  let exactSsrCount = 0;
  for (const loc of locs) {
    const routePath = loc.replace(SITE_ORIGIN, '') || '/';
    const rendered = renderHtmlForRoute(baseHtml, routePath, ssr);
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

  // Also prerender alternate Bani routes so crawlers never receive the homepage fallback canonical
  const alternateBaniRoutes = [
    ...Array.from({ length: 10 }, (_, i) => `/nitnem/bani/${i + 8}`),
    ...Array.from({ length: 7 }, (_, i) => `/sundargutka/bani/${i + 1}`),
  ];

  let altGeneratedCount = 0;
  for (const altRoute of alternateBaniRoutes) {
    const rendered = renderHtmlForRoute(baseHtml, altRoute, ssr);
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
