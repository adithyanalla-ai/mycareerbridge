/**
 * Campaign attribution capture.
 *
 * Reads UTM / Meta campaign parameters from the landing URL and keeps them in
 * sessionStorage (first-party, cleared when the browser session ends) so they
 * survive the two-step form and in-page navigation. Attribution values are
 * campaign metadata, not personal information, and are only sent to Formspree
 * as part of an enquiry the visitor submits themselves.
 */

export const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "campaign_id",
  "adset_id",
  "ad_id",
] as const;

export type AttributionKey = (typeof ATTRIBUTION_KEYS)[number];

export type Attribution = Partial<Record<AttributionKey, string>> & {
  landing_page_url?: string;
  referrer?: string;
};

const STORAGE_KEY = "mcb_attribution_v1";
const MAX_LEN = 200;

function safeRead(): Attribution {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Attribution) : {};
  } catch {
    return {};
  }
}

function safeWrite(data: Attribution) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable (private mode / in-app browser restrictions) */
  }
}

let memoryCopy: Attribution = {};

function sanitise(value: string | null): string | undefined {
  if (value == null) return undefined;
  const v = value.trim().slice(0, MAX_LEN);
  return v.length ? v : undefined;
}

/** Strip query values that could carry personal data (e.g. fbclid kept out). */
function cleanLandingUrl(href: string): string {
  try {
    const url = new URL(href);
    const kept = new URLSearchParams();
    ATTRIBUTION_KEYS.forEach((k) => {
      const v = url.searchParams.get(k);
      if (v) kept.set(k, v);
    });
    const qs = kept.toString();
    return `${url.origin}${url.pathname}${qs ? `?${qs}` : ""}`;
  } catch {
    return href.split("#")[0].slice(0, 500);
  }
}

/**
 * Call once on page load. New non-empty URL parameters update stored values;
 * empty or missing parameters never overwrite existing attribution.
 */
export function captureAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  const stored = { ...memoryCopy, ...safeRead() };
  const params = new URLSearchParams(window.location.search);

  const incoming: Attribution = {};
  ATTRIBUTION_KEYS.forEach((k) => {
    const v = sanitise(params.get(k));
    if (v) incoming[k] = v;
  });

  const hasNewCampaign = Object.keys(incoming).length > 0;
  const merged: Attribution = { ...stored, ...incoming };

  if (!merged.landing_page_url || hasNewCampaign) {
    merged.landing_page_url = cleanLandingUrl(window.location.href);
  }
  if (!merged.referrer) {
    const ref = sanitise(document.referrer);
    // Ignore self-referrals
    if (ref && !ref.startsWith(window.location.origin)) merged.referrer = ref.slice(0, 500);
  }

  memoryCopy = merged;
  safeWrite(merged);
  return merged;
}

export function getAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  const stored = { ...memoryCopy, ...safeRead() };
  return Object.keys(stored).length ? stored : captureAttribution();
}
