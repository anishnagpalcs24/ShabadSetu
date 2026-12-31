import apiClient from '../../../Services/api/client';
import { ENDPOINTS } from '../../../Services/api/endpoints';
import { normalizeVerse } from '../../../Shared/Utils/gurbani';

const BANIDB_TODAY = 'https://api.banidb.com/v2/hukamnamas/today';
const BANIDB_BY_DATE = 'https://api.banidb.com/v2/hukamnamas';
const GURBANINOW_TODAY = 'https://api.gurbaninow.com/v2/hukamnama/today';

const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

let memoryCache = null;
let memoryCacheDateKey = '';
let inFlightToday = null;

const HUKAMNAMA_STORAGE_PREFIX = 'shabadsetu_hukamnama_';

function getAmritsarDateParts(now = new Date()) {
  const amritsarDate = new Date(now.getTime() + 330 * 60 * 1000);
  return {
    year: amritsarDate.getUTCFullYear(),
    month: amritsarDate.getUTCMonth() + 1,
    day: amritsarDate.getUTCDate(),
  };
}

function getAmritsarDateKey(parts = getAmritsarDateParts()) {
  return `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
}

function readStoredHukamnama(dateKey) {
  try {
    const raw = localStorage.getItem(`${HUKAMNAMA_STORAGE_PREFIX}${dateKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.verses?.length ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredHukamnama(dateKey, data) {
  try {
    localStorage.setItem(`${HUKAMNAMA_STORAGE_PREFIX}${dateKey}`, JSON.stringify(data));
    // Clean up stale days to avoid filling storage
    for (let i = localStorage.length - 1; i >= 0; i -= 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(HUKAMNAMA_STORAGE_PREFIX) && k !== `${HUKAMNAMA_STORAGE_PREFIX}${dateKey}`) {
        localStorage.removeItem(k);
      }
    }
  } catch {
    // Ignore private mode / quota errors
  }
}

function extractGregorianParts(payload) {
  const greg = payload?.date?.gregorian || {};
  return {
    year: Number(greg.year),
    month: Number(greg.monthno ?? greg.month),
    day: Number(greg.date ?? greg.dayno),
  };
}

function isPayloadForDate(payload, expectedDate) {
  const actual = extractGregorianParts(payload);
  return (
    actual.year === expectedDate.year &&
    actual.month === expectedDate.month &&
    actual.day === expectedDate.day
  );
}

function isBaniDbPayload(raw) {
  return Boolean(
    raw &&
      Array.isArray(raw.shabads) &&
      raw.shabads.some((s) => Array.isArray(s?.verses) && s.verses.length > 0)
  );
}

function isBackendOrGurbaniNowPayload(raw) {
  return Boolean(raw && !raw.error && Array.isArray(raw.hukamnama) && raw.hukamnama.length > 0);
}

function formatDateBlock(dateObj) {
  const greg = dateObj?.gregorian || {};
  const nanaEn = dateObj?.nanakshahi?.english || {};
  const nanaPa = dateObj?.nanakshahi?.punjabi || {};

  let weekdayName = typeof greg.day === 'string' ? greg.day : '';
  let monthName = typeof greg.month === 'string' && !/^\d+$/.test(greg.month) ? greg.month : '';
  const dayNum = Number(greg.date);
  const yearNum = Number(greg.year);
  const monthNum = Number(greg.monthno ?? greg.month);

  if (!monthName && monthNum >= 1 && monthNum <= 12) {
    monthName = MONTHS_EN[monthNum - 1];
  }
  if (!weekdayName && yearNum > 0 && monthNum >= 1 && dayNum >= 1) {
    const utcDate = new Date(Date.UTC(yearNum, monthNum - 1, dayNum));
    weekdayName = WEEKDAYS_EN[utcDate.getUTCDay()] || '';
  }

  const gregorianParts = [
    weekdayName,
    monthName && dayNum ? `${monthName} ${dayNum}` : monthName || dayNum || '',
    yearNum || '',
  ].filter(Boolean);

  const nanakshahiEnParts = [
    nanaEn.date,
    nanaEn.month,
    nanaEn.year ? `${nanaEn.year} Nanakshahi` : '',
  ].filter(Boolean);

  const nanakshahiPaParts = [
    nanaPa.day,
    nanaPa.date,
    nanaPa.month,
    nanaPa.year ? `${nanaPa.year} ਨਾਨਕਸ਼ਾਹੀ` : '',
  ].filter(Boolean);

  return {
    gregorianLabel: gregorianParts.join(', '),
    nanakshahiEnglish: nanakshahiEnParts.join(' '),
    nanakshahiPunjabi: nanakshahiPaParts.join(' · '),
  };
}

function normalizeHukamnamaPayload(rawPayload, sourceApi) {
  const fromBaniDb = isBaniDbPayload(rawPayload);
  let rawItems = [];
  let info = {};
  let writerObj = {};
  let raagObj = {};
  let parsedAng = NaN;
  let shabadId = '';
  let attributionText = '';

  if (fromBaniDb) {
    const firstShabad = rawPayload.shabads[0] || {};
    info = firstShabad.shabadInfo || {};
    writerObj = info.writer || {};
    raagObj = info.raag || {};
    parsedAng = parseInt(info.pageNo ?? info.source?.pageNo, 10);
    shabadId = String(info.shabadId ?? rawPayload.shabadIds?.[0] ?? '');
    rawItems = rawPayload.shabads.flatMap((shabad) =>
      Array.isArray(shabad?.verses) ? shabad.verses : []
    );
  } else {
    info = rawPayload.hukamnamainfo || {};
    writerObj = typeof info.writer === 'object' ? info.writer : {};
    raagObj = typeof info.raag === 'object' ? info.raag : {};
    parsedAng = parseInt(info.pageno, 10);
    shabadId = Array.isArray(info.shabadid) ? info.shabadid[0] || '' : info.shabadid || '';
    rawItems = rawPayload.hukamnama || [];
    attributionText = info.attribution?.text || '';
  }

  const ang = !Number.isNaN(parsedAng) && parsedAng > 0 ? parsedAng : null;
  const verses = rawItems
    .map((item, idx) => {
      const normalized = normalizeVerse(item);
      return {
        ...normalized,
        id: normalized.id || `hukam_${idx}`,
        pageNumber: normalized.pageNumber || (ang ? String(ang) : ''),
        source: 'G',
      };
    })
    .filter((v) => Boolean(v.verse));

  if (verses.length === 0) {
    throw new Error('Daily Hukamnama is currently unavailable.');
  }

  const previewCandidate =
    verses.find((v, idx) => idx > 0 && !v.raw?.is_heading && v.translation) ||
    verses.find((v, idx) => idx > 0 && !v.raw?.is_heading) ||
    verses[0];

  const dates = formatDateBlock(rawPayload.date);
  const raag =
    raagObj.english ||
    raagObj.unicode ||
    (typeof info.raag === 'string' ? info.raag : '');
  const writer =
    writerObj.english ||
    writerObj.unicode ||
    info.author ||
    (typeof info.writer === 'string' ? info.writer : '');

  return {
    date: dates,
    ang,
    raag,
    raagUnicode: raagObj.unicode || '',
    writer,
    writerUnicode: writerObj.unicode || '',
    shabadId,
    sourceApi: sourceApi || (fromBaniDb ? 'BaniDB API' : 'GurbaniNow API'),
    attributionText,
    verses,
    previewVerse: previewCandidate
      ? {
          verse: previewCandidate.verse,
          translation: previewCandidate.translation,
        }
      : null,
  };
}

async function fetchJsonDirect(url) {
  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export const hukamnamaApi = {
  getCachedToday: () => {
    const dateKey = getAmritsarDateKey();
    if (memoryCache && memoryCacheDateKey === dateKey) return memoryCache;
    const stored = readStoredHukamnama(dateKey);
    if (stored) {
      memoryCache = stored;
      memoryCacheDateKey = dateKey;
      return stored;
    }
    return null;
  },

  getToday: async (forceRefresh = false) => {
    const expectedDate = getAmritsarDateParts();
    const dateKey = getAmritsarDateKey(expectedDate);

    if (!forceRefresh) {
      const cached = hukamnamaApi.getCachedToday();
      if (cached) return cached;
      if (inFlightToday) return inFlightToday;
    }

    const { year, month, day } = expectedDate;
    // Check ShabadSetu's edge-cached backend first (~40ms warm) before slow external APIs (~950ms)
    const candidates = [
      {
        label: 'Shared Backend',
        fetchFn: async () => {
          const response = await apiClient.get(ENDPOINTS.HUKAMNAMA.TODAY);
          return response?.data || response;
        },
      },
      {
        label: 'BaniDB API',
        fetchFn: () => fetchJsonDirect(`${BANIDB_BY_DATE}/${year}/${month}/${day}`),
      },
      {
        label: 'BaniDB API',
        fetchFn: () => fetchJsonDirect(BANIDB_TODAY),
      },
      {
        label: 'GurbaniNow API',
        fetchFn: () => fetchJsonDirect(GURBANINOW_TODAY),
      },
    ];

    const run = async () => {
      let bestRaw = null;
      let bestLabel = 'Shared Backend';
      let lastError = null;

      for (const candidate of candidates) {
        try {
          const raw = await candidate.fetchFn();
          if (isBaniDbPayload(raw) || isBackendOrGurbaniNowPayload(raw)) {
            if (isPayloadForDate(raw, expectedDate)) {
              const normalized = {
                ...normalizeHukamnamaPayload(raw, candidate.label),
                isLatestPublishedDate: true,
              };
              memoryCache = normalized;
              memoryCacheDateKey = dateKey;
              writeStoredHukamnama(dateKey, normalized);
              return normalized;
            }
            if (!bestRaw) {
              bestRaw = raw;
              bestLabel = candidate.label;
            }
          }
        } catch (err) {
          lastError = err;
        }
      }

      if (bestRaw) {
        const normalized = {
          ...normalizeHukamnamaPayload(bestRaw, bestLabel),
          isLatestPublishedDate: false,
        };
        memoryCache = normalized;
        memoryCacheDateKey = dateKey;
        return normalized;
      }

      throw lastError || new Error('Unable to load Daily Hukamnama.');
    };

    const promise = run().finally(() => {
      if (inFlightToday === promise) inFlightToday = null;
    });
    if (!forceRefresh) inFlightToday = promise;
    return promise;
  },
};

export default hukamnamaApi;
