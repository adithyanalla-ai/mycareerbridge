"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { siteConfig } from "@/config/site";
import { Eyebrow, Reveal } from "@/components/ui";

const c = siteConfig.contact;
const t = siteConfig.service_terms;

const faqs: { q: string; a: React.ReactNode }[] = [
  {
    q: "What is MyCareerBridge?",
    a: "MyCareerBridge is a paid MNC placement assistance service. We review your profile, help you understand suitable corporate opportunities and support you through applicable employer-authorised recruitment processes.",
  },
  {
    q: "Is this a paid placement service?",
    a: "Yes. MyCareerBridge provides paid placement assistance. The actual fees and terms are shared with you in writing before you register or make any payment, so you can decide without pressure.",
  },
  {
    q: "Who can enquire?",
    a: "Freshers and graduates, people returning after a career break, and working professionals looking for their next role are all welcome to enquire. Suitability depends on your qualifications, experience and employer requirements.",
  },
  {
    q: "What does the 45-day process mean?",
    a: t.showProcessingTimeline
      ? `“${t.processingTimeline}” is the expected processing timeline for our placement assistance process, ${t.processingTimelineNote}. It describes how long the assistance process typically runs — it is not a promise of a job offer within that period. The applicable timeline is confirmed in your written service terms.`
      : "Any applicable processing timeline is confirmed in your written service terms before you register.",
  },
  {
    q: "How much does the service cost?",
    a:
      t.feeSummary ??
      "Fees depend on the service applicable to your profile and are disclosed in writing before registration or payment. We never collect payments through this website, and you're free to decide not to proceed.",
  },
  {
    q: "Can freshers apply?",
    a: "Yes. Freshers and recent graduates can enquire. We'll review your qualification and graduation year against suitable available opportunities.",
  },
  {
    q: "Can candidates with career gaps enquire?",
    a: "Yes. If you're returning after a career break, you're welcome to enquire. Opportunities depend on your profile and each employer's requirements.",
  },
  {
    q: "Is employment guaranteed?",
    a: "No. Employment is not guaranteed. Hiring decisions are made solely by employers based on their own requirements, interviews and assessments. We provide assistance through the process.",
  },
  {
    q: "What happens if placement is unsuccessful?",
    a: (
      <>
        What happens in that case — including any refund eligibility — is set out in the written service terms and{" "}
        <Link href="/refund-policy" className="font-medium text-teal underline underline-offset-4">
          refund policy
        </Link>{" "}
        shared with you before payment. Please read them carefully and ask us any questions before proceeding.
        {t.refundSummary ? ` ${t.refundSummary}` : ""}
      </>
    ),
  },
  {
    q: "How can I contact your team?",
    a: (
      <>
        Submit the eligibility form on this page, email us at{" "}
        <a href={`mailto:${c.email}`} className="font-medium text-teal underline underline-offset-4">
          {c.email}
        </a>
        , or message us on Instagram at{" "}
        <a href={c.instagramUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-teal underline underline-offset-4">
          {c.instagramHandle}
        </a>
        .
      </>
    ),
  },
];

function Item({ q, a, open, onToggle }: { q: string; a: React.ReactNode; open: boolean; onToggle: () => void }) {
  const id = useId();
  return (
    <li className="border-b border-navy/10 last:border-b-0">
      <h3>
        <button
          type="button"
          id={`${id}-btn`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-5 py-5 text-left text-[1rem] font-semibold text-navy transition-colors hover:text-teal sm:py-6 sm:text-[1.0625rem]"
        >
          {q}
          <span
            aria-hidden
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
              open ? "rotate-45 border-teal bg-teal text-white" : "border-navy/15 text-navy"
            }`}
          >
            <Plus className="h-4 w-4" />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-btn`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="max-w-3xl pb-6 pr-12 text-[0.9375rem] leading-relaxed text-slate-600 sm:text-base">{a}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" aria-labelledby="faq-title" className="anchor-section relative isolate overflow-hidden bg-ivory py-20 sm:py-24 lg:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <Image src="/images/brand-background.webp" alt="" fill sizes="100vw" quality={70} className="object-cover object-right opacity-50" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ivory via-ivory/95 to-ivory/70" />
      </div>
      <div className="container relative grid gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-4">
          <Eyebrow>FAQs</Eyebrow>
          <h2 id="faq-title" className="mt-4 text-section font-semibold text-navy">
            Everything you need to know.
          </h2>
          <p className="mt-5 text-lead text-slate-600">
            Straight answers about the service, fees and what to expect. Still unsure? Just ask.
          </p>
          <a href={`mailto:${c.email}`} className="mt-4 inline-flex min-h-[44px] items-center font-medium text-teal underline decoration-teal/30 underline-offset-4 hover:decoration-teal">
            {c.email}
          </a>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-8">
          <ul className="rounded-[26px] border border-line bg-white/90 px-5 shadow-soft backdrop-blur-sm sm:px-8">
            {faqs.map((f, i) => (
              <Item key={f.q} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
