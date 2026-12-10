/**
 * Consent-gated Meta Pixel + Google Analytics.
 *
 * Nothing is loaded unless (a) the relevant ID is configured and (b) the
 * visitor has accepted analytics/advertising cookies. All helpers are no-ops
 * otherwise, so the site never crashes when tracking is not configured.
 *
 * Events:
 *  - PageView     standard, on load (after consent)
 *  - ViewContent  standard, once per page view when key service info is seen
 *  - FormStart    custom (trackCustom), once per browser session
 *  - Lead         standard, ONLY after Formspree confirms success, with a
 *                 unique eventID; de-duplicated per eventID.
 * No candidate details are ever sent as event parameters.
 */
import { siteConfig } from "@/config/site";

type Fbq = ((...args: unknown[]) => void) & { callMethod?: unknown; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type ConsentState = "granted" | "denied" | "unset";

const CONSENT_KEY = "mcb_consent_v1";
const FORM_START_KEY = "mcb_form_start_v1";
const LEAD_IDS_KEY = "mcb_lead_ids_v1";
export const CONSENT_EVENT = "mcb:consent-change";

const PIXEL_ID = siteConfig.tracking.metaPixelId;
const GA_ID = siteConfig.tracking.gaMeasurementId;

export const trackingConfigured = Boolean(PIXEL_ID || GA_ID);

let pixelLoaded = false;
let gaLoaded = false;
const viewContentSent = new Set<string>();

function storageGet(store: "local" | "session", key: string): string | null {
  try {
    return (store === "local" ? window.localStorage : window.sessionStorage).getItem(key);
  } catch {
    return null;
  }
}
function storageSet(store: "local" | "session", key: string, value: string) {
  try {
    (store === "local" ? window.localStorage : window.sessionStorage).setItem(key, value);
  } catch {
    /* ignore */
  }
}

export function getConsent(): ConsentState {
  if (typeof window === "undefined") return "unset";
  const v = storageGet("local", CONSENT_KEY);
  return v === "granted" || v === "denied" ? v : "unset";
}

export function setConsent(state: "granted" | "denied") {
  storageSet("local", CONSENT_KEY, state);
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: state }));
  if (state === "granted") initTracking();
}

function canTrack(): boolean {
  return typeof window !== "undefined" && trackingConfigured && getConsent() === "granted";
}

function loadMetaPixel(id: string) {
  if (pixelLoaded || !/^\d{6,20}$/.test(id)) return;
  pixelLoaded = true;
  /* Standard Meta Pixel base code (typed) */
  const w = window;
  if (!w.fbq) {
    const n: Fbq = function (...args: unknown[]) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const self = n as any;
      if (self.callMethod) self.callMethod(...args);
      else self.queue.push(args);
    } as Fbq;
    if (!w._fbq) w._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    w.fbq = n;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
  }
  w.fbq!("init", id);
  w.fbq!("track", "PageView");
}

function loadGA(id: string) {
  if (gaLoaded || !/^G-[A-Z0-9]+$/i.test(id)) return;
  gaLoaded = true;
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", id, { anonymize_ip: true });
}

/** Loads configured scripts if the visitor has consented. Safe to call repeatedly. */
export function initTracking() {
  if (!canTrack()) return;
  if (PIXEL_ID) loadMetaPixel(PIXEL_ID);
  if (GA_ID) loadGA(GA_ID);
}

export function trackViewContent(contentName: string) {
  if (!canTrack() || viewContentSent.has(contentName)) return;
  viewContentSent.add(contentName);
  window.fbq?.("track", "ViewContent", { content_name: contentName, content_category: "MNC Placement Assistance" });
  window.gtag?.("event", "view_item", { item_name: contentName });
}

export function trackFormStart() {
  if (!canTrack() || storageGet("session", FORM_START_KEY)) return;
  storageSet("session", FORM_START_KEY, "1");
  window.fbq?.("trackCustom", "FormStart", { form_name: "Eligibility Enquiry" });
  window.gtag?.("event", "form_start", { form_name: "Eligibility Enquiry" });
}

/**
 * Fire ONLY after Formspree confirms a successful submission.
 * `eventId` must be unique per genuine conversion; repeat calls with the same
 * id are ignored (protects against double clicks / re-renders).
 */
export function trackLead(eventId: string) {
  if (!canTrack() || !eventId) return;
  let ids: string[] = [];
  try {
    ids = JSON.parse(storageGet("session", LEAD_IDS_KEY) || "[]");
  } catch {
    ids = [];
  }
  if (ids.includes(eventId)) return;
  ids.push(eventId);
  storageSet("session", LEAD_IDS_KEY, JSON.stringify(ids.slice(-20)));
  window.fbq?.("track", "Lead", { content_name: "Eligibility Enquiry" }, { eventID: eventId });
  window.gtag?.("event", "generate_lead", { form_name: "Eligibility Enquiry", event_id: eventId });
}
