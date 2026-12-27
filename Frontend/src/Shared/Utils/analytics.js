import { resolveRouteSeo } from './seo';

export const GA_MEASUREMENT_ID =
  import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-NX6XRBM8QD';

const SITE_ORIGIN = 'https://www.shabadsetu.in';
let lastTrackedPath = null;

function isGtagReady() {
  return typeof window !== 'undefined' && typeof window.gtag === 'function';
}

/**
 * Send a deduplicated GA4 page_view for public routes only.
 * Private / noindex routes (e.g., library, progress, settings, 404) are skipped,
 * and URL query parameters are intentionally omitted to avoid leaking search queries or PII.
 */
export function trackPageView(pathname) {
  if (!isGtagReady() || !pathname) return;

  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (lastTrackedPath === cleanPath) return;

  const meta = resolveRouteSeo(cleanPath);
  if (meta?.noindex) {
    lastTrackedPath = cleanPath;
    return;
  }

  lastTrackedPath = cleanPath;

  window.gtag('event', 'page_view', {
    send_to: GA_MEASUREMENT_ID,
    page_path: cleanPath,
    page_title: meta?.title || (typeof document !== 'undefined' ? document.title : 'ShabadSetu'),
    page_location: `${SITE_ORIGIN}${cleanPath === '/' ? '/' : cleanPath}`,
  });
}

/**
 * Send a safe custom GA4 event with non-PII parameters.
 */
export function trackEvent(eventName, params = {}) {
  if (!isGtagReady() || !eventName) return;

  window.gtag('event', eventName, {
    send_to: GA_MEASUREMENT_ID,
    ...params,
  });
}
