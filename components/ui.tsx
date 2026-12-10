"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ENQUIRY_ID, ensureScrolledTo, focusEnquiryHeading } from "@/lib/scroll";

/**
 * Primary CTA — every instance jumps to the single enquiry form (#eligibility-form).
 * It is a real anchor (navigation), so it works natively without JS, with no
 * preventDefault and no custom scroll code.
 */
export function EnquiryButton({
  children = "Check My Eligibility",
  className = "",
  withArrow = true,
  id,
  onNavigate,
}: {
  children?: React.ReactNode;
  className?: string;
  withArrow?: boolean;
  id?: string;
  onNavigate?: () => void;
}) {
  return (
    <a
      id={id}
      href={`#${ENQUIRY_ID}`}
      onClick={() => {
        onNavigate?.();
        ensureScrolledTo(ENQUIRY_ID);
        focusEnquiryHeading();
      }}
      className={`btn-primary group ${className}`}
    >
      {children}
      {withArrow && (
        <ArrowRight aria-hidden className="h-[18px] w-[18px] transition-transform duration-200 group-hover:translate-x-0.5" />
      )}
    </a>
  );
}

/** In-page section link: a plain anchor; `onNavigate` lets the mobile menu close itself. */
export function SectionLink({
  href,
  children,
  className = "",
  onNavigate,
}: {
  href: `#${string}`;
  children: React.ReactNode;
  className?: string;
  onNavigate?: () => void;
}) {
  return (
    <a
      href={href}
      onClick={() => {
        onNavigate?.();
        ensureScrolledTo(href.slice(1));
      }}
      className={className}
    >
      {children}
    </a>
  );
}

/** Scroll-triggered reveal. Short, subtle, and disabled for reduced motion via MotionConfig. */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  as = "div",
  ...rest
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "li" | "article";
} & Omit<HTMLMotionProps<"div">, "children">) {
  const Comp = as === "li" ? motion.li : as === "article" ? motion.article : motion.div;
  return (
    <Comp
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
      {...(rest as object)}
    >
      {children}
    </Comp>
  );
}

export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`eyebrow ${className}`}>{children}</p>;
}

/** Inline paid-service disclosure used near CTAs. */
export function PaidDisclosure({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <p className={`text-[0.8125rem] leading-relaxed ${tone === "dark" ? "text-muted" : "text-white/75"} ${className}`}>
      <span className={`font-semibold ${tone === "dark" ? "text-navy" : "text-white"}`}>Paid service.</span>{" "}
      MyCareerBridge provides paid placement assistance. Fees and terms are shared in writing before you register or
      pay. Employment is not guaranteed.
    </p>
  );
}
