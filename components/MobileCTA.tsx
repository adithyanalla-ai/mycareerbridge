"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { scrollToEnquiry } from "@/lib/scroll";

/**
 * Fixed bottom CTA for mobile. Hidden when:
 *  - the enquiry form or hero CTA is on screen ([data-hide-mobile-cta])
 *  - the footer is visible
 *  - the on-screen keyboard is open / a field is focused
 *  - the cookie consent bar is open
 */
export default function MobileCTA() {
  const [blockedBy, setBlockedBy] = useState<Set<Element>>(new Set());
  const [keyboard, setKeyboard] = useState(false);
  const [consentOpen, setConsentOpen] = useState(false);
  const [scrolledEnough, setScrolledEnough] = useState(false);
  const baseHeight = useRef(0);

  useEffect(() => {
    const targets = [
      ...Array.from(document.querySelectorAll("[data-hide-mobile-cta]")),
      document.getElementById("site-footer"),
    ].filter(Boolean) as Element[];
    const io = new IntersectionObserver(
      (entries) => {
        setBlockedBy((prev) => {
          const next = new Set(prev);
          entries.forEach((e) => (e.isIntersecting ? next.add(e.target) : next.delete(e.target)));
          return next;
        });
      },
      { threshold: 0.08 }
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolledEnough(window.scrollY > 240);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    baseHeight.current = window.visualViewport?.height ?? window.innerHeight;
    const vv = window.visualViewport;
    const onResize = () => {
      if (!vv) return;
      if (vv.height > baseHeight.current) baseHeight.current = vv.height;
      setKeyboard(vv.height < baseHeight.current * 0.75);
    };
    vv?.addEventListener("resize", onResize);

    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement && (el.tagName === "INPUT" || el.tagName === "SELECT" || el.tagName === "TEXTAREA");
    const onFocusIn = (e: FocusEvent) => isField(e.target) && setKeyboard(true);
    const onFocusOut = () => window.setTimeout(() => !isField(document.activeElement) && onResize(), 50);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);

    const syncConsent = () => setConsentOpen(document.documentElement.dataset.consentOpen === "true");
    const mo = new MutationObserver(syncConsent);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-consent-open"] });
    const raf = window.requestAnimationFrame(syncConsent);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      vv?.removeEventListener("resize", onResize);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      mo.disconnect();
    };
  }, []);

  const visible = scrolledEnough && blockedBy.size === 0 && !keyboard && !consentOpen;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-ivory/90 px-4 pt-3 backdrop-blur-md lg:hidden"
          style={{ paddingBottom: "calc(12px + var(--safe-bottom))" }}
        >
          <a
            href="#enquiry"
            onClick={(e) => {
              e.preventDefault();
              scrollToEnquiry();
            }}
            className="btn-primary w-full min-h-[52px] text-base"
          >
            Check My Eligibility
            <ArrowRight aria-hidden className="h-[18px] w-[18px]" />
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
