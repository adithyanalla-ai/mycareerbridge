import { siteConfig } from "@/config/site";

export type SubmitResult =
  | { ok: true }
  | { ok: false; kind: "rate_limit" | "unavailable" | "validation" | "network" | "unknown"; message: string };

export const SUBMIT_MESSAGES = {
  generic: "We couldn't submit your enquiry. Please try again.",
  rateLimit:
    "We're receiving a lot of enquiries right now. Please wait a minute and try again — your details are still filled in.",
  unavailable:
    "Our enquiry service is temporarily unavailable. Your details are saved on this page — please try again shortly, or email us.",
  network: "You appear to be offline or the connection dropped. Please check your connection and try again.",
  validation: "Some details couldn't be accepted. Please review the form and try again.",
} as const;

/**
 * Submits named fields to Formspree via AJAX (Accept: application/json).
 * Resolves `ok: true` ONLY when Formspree returns a 2xx response with `ok: true`.
 */
export async function submitToFormspree(
  fields: Record<string, string>,
  opts: { endpoint?: string; timeoutMs?: number } = {}
): Promise<SubmitResult> {
  const endpoint = opts.endpoint ?? siteConfig.formspreeEndpoint;
  const body = new FormData();
  Object.entries(fields).forEach(([k, v]) => body.append(k, v));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 20000);

  let res: Response;
  try {
    res = await fetch(endpoint, {
      method: "POST",
      body,
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
  } catch {
    clearTimeout(timer);
    return { ok: false, kind: "network", message: SUBMIT_MESSAGES.network };
  }
  clearTimeout(timer);

  let json: { ok?: boolean; errors?: Array<{ message?: string; code?: string }>; error?: string } = {};
  try {
    json = await res.json();
  } catch {
    /* non-JSON response */
  }

  if (res.ok && json.ok !== false) {
    return { ok: true };
  }

  if (res.status === 429) return { ok: false, kind: "rate_limit", message: SUBMIT_MESSAGES.rateLimit };
  if (res.status === 403 || res.status === 402 || res.status >= 500) {
    // 403/402: form disabled or submission quota exceeded on the Formspree plan
    return { ok: false, kind: "unavailable", message: SUBMIT_MESSAGES.unavailable };
  }
  if (res.status === 422 || res.status === 400) {
    return { ok: false, kind: "validation", message: SUBMIT_MESSAGES.validation };
  }
  return { ok: false, kind: "unknown", message: SUBMIT_MESSAGES.generic };
}

/** RFC4122-ish unique id; uses crypto.randomUUID where available. */
export function createId(prefix: string): string {
  try {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
      return `${prefix}-${crypto.randomUUID()}`;
    }
  } catch {
    /* fall through */
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
