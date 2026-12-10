"use client";

import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import Logo from "@/components/Logo";
import { EnquiryButton, SectionLink } from "@/components/ui";

const MENU_ID = "mobile-menu";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);

  const closeMenu = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // While the menu is open: lock page scroll, close on Escape, close if the viewport
  // grows to the desktop layout, and tell other components (sticky CTA) via a data attribute.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    root.dataset.menuOpen = "true";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = () => mq.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);

    return () => {
      root.style.overflow = previousOverflow;
      delete root.dataset.menuOpen;
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  /**
   * Link/CTA tapped inside the menu. Release the scroll lock synchronously — before the
   * browser performs the anchor jump that follows this handler — then close the menu.
   */
  const onMenuNavigate = useCallback(() => {
    document.documentElement.style.overflow = "";
    delete document.documentElement.dataset.menuOpen;
    setOpen(false);
  }, []);

  const solid = scrolled || open;

  return (
    <>
      {/* Tap-outside layer. Rendered only while the menu is open (never lingers in the DOM),
          and kept outside <header> because backdrop-filter would otherwise trap `fixed`. */}
      {open && <div aria-hidden className="fixed inset-0 z-backdrop bg-navy/30 lg:hidden" onClick={closeMenu} />}

      <header
        className={`fixed inset-x-0 top-0 z-header transition-[background-color,border-color,box-shadow] duration-300 ${
          solid
            ? "border-b border-line/80 bg-ivory/90 shadow-[0_8px_24px_-18px_rgba(20,36,61,0.35)] backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        {/* Tapping empty header space (not a link/button) also closes the menu */}
        <div
          className="container flex h-[68px] items-center justify-between lg:h-[84px]"
          onClick={(e) => e.target === e.currentTarget && closeMenu()}
        >
          <Link href="/" aria-label="MyCareerBridge — home" className="inline-flex min-h-[44px] shrink-0 items-center rounded-md">
            <Logo priority height={44} className="h-9 w-auto lg:h-11" />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {siteConfig.nav.map((item) => (
              <SectionLink
                key={item.href}
                href={item.href as `#${string}`}
                className="rounded-full px-4 py-2 text-[0.9375rem] font-medium text-navy/80 transition-colors hover:bg-navy/5 hover:text-navy"
              >
                {item.label}
              </SectionLink>
            ))}
            <EnquiryButton className="ml-3 min-h-[46px] px-5" withArrow={false} />
          </nav>

          <button
            ref={menuBtn}
            type="button"
            className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-navy hover:bg-navy/5 lg:hidden"
            aria-expanded={open}
            aria-controls={MENU_ID}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
          </button>
        </div>

        {/* Mounted only while open: nothing invisible can sit over the page after closing. */}
        {open && (
          <motion.nav
            id={MENU_ID}
            aria-label="Mobile"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[calc(100dvh-68px)] overflow-y-auto overscroll-contain border-t border-line/70 bg-ivory lg:hidden"
          >
            <ul className="container flex flex-col py-3">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <SectionLink
                    href={item.href as `#${string}`}
                    onNavigate={onMenuNavigate}
                    className="flex min-h-[52px] items-center border-b border-line/60 text-[1.0625rem] font-medium text-navy"
                  >
                    {item.label}
                  </SectionLink>
                </li>
              ))}
              <li className="pb-2 pt-4">
                <EnquiryButton className="w-full" onNavigate={onMenuNavigate} />
              </li>
            </ul>
          </motion.nav>
        )}
      </header>
    </>
  );
}
