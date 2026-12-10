"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { EnquiryButton, Eyebrow, Reveal } from "@/components/ui";
import { useViewContent } from "@/components/useViewContent";

const steps = [
  { title: "Share Your Profile", text: "Tell us about your qualifications and career preferences." },
  { title: "Candidate Eligibility Assessment", text: "Your profile is assessed against suitable available opportunities." },
  { title: "Review Service Terms", text: "Understand applicable fees, timelines and refund conditions." },
  { title: "Structured Placement Process", text: "Receive structured support through the employer-authorised recruitment process, towards employment." },
];

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  useViewContent(sectionRef, "How It Works");
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 75%", "end 55%"] });
  const scaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section ref={sectionRef} id="how-it-works" aria-labelledby="how-title" className="anchor-section py-20 sm:py-24 lg:py-32">
      <div className="container grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <Eyebrow>How it works</Eyebrow>
              <h2 id="how-title" className="mt-4 text-section font-semibold text-navy">
                Your career move,
                <br />
                <span className="text-teal">simplified.</span>
              </h2>
              <p className="mt-5 text-lead text-slate-600">
                A clear, step-by-step process — so you understand where you stand before deciding anything.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="mt-8">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-sage">
                <Image
                  src="/images/career-consultation.webp"
                  alt="A career consultant reviewing a candidate's documents with him across a desk"
                  fill
                  quality={80}
                  sizes="(min-width: 1024px) 460px, 100vw"
                  className="object-cover object-[45%_center]"
                />
              </div>
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-7 lg:pt-4">
          <div className="relative">
            {/* Timeline track + animated fill (decorative, outside the <ol>) */}
            <div aria-hidden className="pointer-events-none absolute bottom-10 left-[23px] top-6 w-px bg-line sm:left-[27px]" />
            <motion.div
              aria-hidden
              style={{ scaleY }}
              className="pointer-events-none absolute bottom-10 left-[23px] top-6 w-px origin-top bg-teal sm:left-[27px]"
            />
            <ol ref={listRef} className="relative">
            {steps.map((s, i) => (
              <Reveal as="li" key={s.title} delay={0.06 * i} className="relative flex gap-5 pb-10 last:pb-0 sm:gap-7 sm:pb-14">
                <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-teal/30 bg-ivory text-[0.9375rem] font-semibold text-teal shadow-[0_0_0_6px_#FAF8F3] sm:h-14 sm:w-14 sm:text-base">
                  0{i + 1}
                </span>
                <div className="flex-1 rounded-[22px] border border-line bg-white p-5 shadow-soft sm:p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal">Step 0{i + 1}</p>
                  <h3 className="mt-1.5 text-[1.1875rem] font-semibold tracking-tight text-navy sm:text-[1.3125rem]">{s.title}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted sm:text-base">{s.text}</p>
                </div>
              </Reveal>
            ))}
            </ol>
          </div>

          <Reveal className="mt-10 rounded-[22px] bg-sage/70 p-6 sm:ml-[84px]">
            <p className="text-[0.9375rem] leading-relaxed text-navy/80">
              Submitting an enquiry doesn&apos;t commit you to anything. Fees and service terms are shared in writing before
              you decide to register.
            </p>
            <EnquiryButton className="mt-5 w-full sm:w-auto" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
