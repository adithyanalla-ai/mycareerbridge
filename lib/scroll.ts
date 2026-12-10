/**
 * In-page navigation.
 *
 * All section links and CTAs are real anchors (`<a href="#id">`) so the browser
 * performs the scroll natively. Smooth scrolling and the sticky-header offset are
 * handled in CSS (`scroll-behavior` gated on prefers-reduced-motion, and
 * `scroll-margin-top` on every target — see globals.css), which works in Android
 * Chrome, iOS Safari and in-app browsers.
 *
 * We deliberately do NOT call `window.scrollTo` + `history.replaceState` here:
 * Next.js patches `replaceState`, treats it as a navigation and resets the scroll
 * position to the top, which cancelled the scroll started by the link.
 */

export const SECTION_IDS = {
  home: "home",
  eligibility: "eligibility",
  form: "eligibility-form",
  howItWorks: "how-it-works",
  transparency: "service-transparency",
  faq: "faq",
} as const;

export const ENQUIRY_ID = SECTION_IDS.form;

/**
 * After a CTA jumps to the form, move keyboard / screen-reader focus to the form
 * heading without scrolling (the browser is already scrolling). The heading is not
 * an input, so no mobile keyboard is opened.
 */
export function focusEnquiryHeading() {
  if (typeof document === "undefined") return;
  window.requestAnimationFrame(() => {
    const target = document.getElementById(ENQUIRY_ID)?.querySelector<HTMLElement>("[data-autofocus]");
    target?.focus({ preventScroll: true });
  });
}
