"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { isGuaranteeActive, siteConfig } from "@/config/site";
import { Eyebrow, Reveal } from "@/components/ui";

const c = siteConfig.contact;
const p = siteConfig.placement;

const List = ({ items }: { items: readonly string[] }) => (
  <ul className="mt-2 list-disc space-y-1 pl-5">
    {items.map((i) => (
      <li key={i}>{i}</li>
    ))}
  </ul>
);

const refundLink = (
  <Link href="/refund-policy" className="font-medium text-teal underline underline-offset-4">
    refund policy
  </Link>
);

/** FAQ entries about the placement outcome. Guarantee-specific answers only appear once approved (see config). */
function placementFaqs(): { q: string; a: React.ReactNode }[] {
  if (isGuaranteeActive()) {
    const g = p.guarantee;
    return [
      {
        q: "What does the placement guarantee cover?",
        a: `${g.outcome}. The guarantee applies to candidates who meet the eligibility requirements and complete the structured placement process under their written service agreement.`,
      },
      { q: "Who qualifies for guaranteed placement?", a: <>Candidates who meet the following requirements:<List items={g.eligibilityRequirements ?? []} /></> },
      { q: "When does the 45-day timeline begin?", a: g.timelineStartCondition ?? "" },
      { q: "What are my responsibilities?", a: <>To keep the guarantee valid, candidates need to:<List items={g.candidateResponsibilities ?? []} /></> },
      {
        q: "What happens if the guaranteed placement is not delivered?",
        a: (
          <>
            The following conditions apply, as set out in the {refundLink} and your written agreement:
            <List items={p.refund.conditions ?? []} />
            {p.refund.processingTimeline && <p className="mt-2">Refund processing: {p.refund.processingTimeline}</p>}
          </>
        ),
      },
    ];
  }
  return [
    {
      q: "What outcome does the service work towards?",
      a: "MyCareerBridge is an employment placement service. Our structured placement process is built around placing eligible candidates in MNC roles, not just arranging interviews. The placement terms, eligibility conditions and timeline that apply to you are set out in your written service terms, which you receive before you register or pay.",
    },
    {
      q: "What does the 45-day process mean?",
      a: p.showTimeline
        ? `Our intended placement timeline is up to ${p.intendedTimelineDays} days ${p.timelineNote}. When the timeline starts and the conditions that apply are confirmed in your written service terms before you register or pay.`
        : "Any applicable placement timeline is confirmed in your written service terms before you register.",
    },
  ];
}

const faqs: { q: string; a: React.ReactNode }[] = [
  {
    q: "What is MyCareerBridge?",
    a: "MyCareerBridge provides paid MNC employment placement services. We assess your eligibility, guide you through a structured placement process and support you through employer-authorised recruitment towards employment.",
  },
  {
    q: "Is this a paid placement service?",
    a: "Yes. MyCareerBridge is a paid placement service. Fees and service terms are shared with you privately, in writing, before you register or make any payment, so you can decide without pressure.",
  },
  {
    q: "Who can enquire?",
    a: "Freshers and graduates, people returning after a career break, and working professionals looking for their next role are all welcome to enquire. Eligibility depends on your qualifications, experience and employer requirements.",
  },
  ...placementFaqs(),
  {
    q: "Which kinds of roles are covered?",
    a: "We work with both IT and Non-IT opportunities, where available. The roles we can pursue for you depend on your qualifications, experience and preferences, and on employer requirements.",
  },
  {
    q: "How much does the service cost?",
    a:
      p.fees.summary ??
      "Fees are shared with you privately and in writing before registration or payment. We never collect payments through this website, and you're free to decide not to proceed.",
  },
  {
    q: "Can freshers apply?",
    a: "Yes. Freshers and recent graduates can enquire. We'll assess your qualification and graduation year against suitable available opportunities.",
  },
  {
    q: "Can candidates with career gaps enquire?",
    a: "Yes. If you're returning after a career break, you're welcome to enquire. Opportunities depend on your profile and each employer's requirements.",
  },
  ...(isGuaranteeActive()
    ? []
    : [
        {
          q: "What if the placement is not completed?",
          a: (
            <>
              What applies in that case, including any refund eligibility, is set out in the written service terms and{" "}
              {refundLink} shared with you before payment.
              {p.refund.summary ? ` ${p.refund.summary}` : ""}
            </>
          ),
        },
      ]),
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
