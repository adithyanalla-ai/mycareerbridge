"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import Logo from "@/components/Logo";
import { EnquiryButton, SectionLink } from "@/components/ui";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuBtn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300 ${
        solid
          ? "border-b border-line/80 bg-ivory/90 shadow-[0_8px_24px_-18px_rgba(20,36,61,0.35)] backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="container flex h-[68px] items-center justify-between lg:h-[84px]">
        <Link href="/" aria-label="MyCareerBridge — home" className="shrink-0 rounded-md">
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
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-line/70 bg-ivory lg:hidden"
          >
            <ul className="container flex flex-col py-3">
              {siteConfig.nav.map((item) => (
                <li key={item.href}>
                  <SectionLink
                    href={item.href as `#${string}`}
                    onNavigate={() => setOpen(false)}
                    className="flex min-h-[52px] items-center border-b border-line/60 text-[1.0625rem] font-medium text-navy"
                  >
                    {item.label}
                  </SectionLink>
                </li>
              ))}
              <li className="pb-2 pt-4" onClick={() => setOpen(false)}>
                <EnquiryButton className="w-full" />
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
