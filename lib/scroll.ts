/** Smoothly scrolls to an in-page section, respecting reduced-motion and the sticky header. */
export function scrollToId(id: string, opts: { focus?: boolean } = {}) {
  if (typeof window === "undefined") return;
  const el = document.getElementById(id.replace(/^#/, ""));
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const headerOffset = window.innerWidth >= 1024 ? 96 : 76;
  const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  if (opts.focus) {
    const target = el.querySelector<HTMLElement>("[data-autofocus]") ?? el;
    window.setTimeout(() => target.focus({ preventScroll: true }), reduce ? 0 : 450);
  }
  if (history.replaceState) history.replaceState(null, "", `#${el.id}`);
}

export const ENQUIRY_ID = "enquiry";

export function scrollToEnquiry() {
  scrollToId(ENQUIRY_ID, { focus: true });
}
