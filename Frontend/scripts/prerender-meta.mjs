import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildRouteJsonLdData, resolveRouteSeo } from '../src/Shared/Utils/seo.js';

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
    /<meta\s+name="description"[\s\S]*?\/>/i,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`
  );
  out = replaceTag(
    out,
    /<link\s+rel="canonical"[\s\S]*?\/>/i,
    `<link rel="canonical" href="${escapeAttr(canonicalUrl)}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+property="og:title"[\s\S]*?\/>/i,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+property="og:description"[\s\S]*?\/>/i,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+property="og:url"[\s\S]*?\/>/i,
    `<meta property="og:url" content="${escapeAttr(canonicalUrl)}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
  );
  out = replaceTag(
    out,
    /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
  );

  const routeJsonLd = JSON.stringify(
    buildRouteJsonLdData({
      title: meta.title,
      description: meta.description,
      canonicalUrl,
      breadcrumbs: meta.breadcrumbs,
      extraSchema: meta.extraSchema,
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

console.log(`Prerendered metadata HTML for ${generatedCount} canonical sitemap routes.`);
