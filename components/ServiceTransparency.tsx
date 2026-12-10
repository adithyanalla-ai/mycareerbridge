"use client";

import { ArrowUpRight, BadgeCheck, Briefcase, FileText, ReceiptText, Wallet } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { siteConfig } from "@/config/site";
import { Eyebrow, Reveal } from "@/components/ui";
import { useViewContent } from "@/components/useViewContent";

const points = [
  { icon: Wallet, text: "MyCareerBridge is a paid placement service." },
  {
    icon: ReceiptText,
    text: siteConfig.placement.fees.summary ?? "Fees are shared privately and in writing before registration or payment.",
  },
  { icon: Briefcase, text: "Opportunities depend on candidate qualifications and employer requirements." },
  { icon: BadgeCheck, text: "Recruitment follows legitimate employer-authorised procedures." },
  { icon: FileText, text: "Placement terms, payment and refund conditions are provided in writing before you commit." },
];

export default function ServiceTransparency() {
  const ref = useRef<HTMLElement>(null);
  useViewContent(ref, "Service Transparency");

  return (
    <section ref={ref} id="service-transparency" aria-labelledby="transparency-title" className="anchor-section bg-sage/60 py-20 sm:py-24 lg:py-32">
      <div className="container grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="order-2 lg:order-1 lg:col-span-6">
          <Reveal>
            <Eyebrow>Service transparency</Eyebrow>
            <h2 id="transparency-title" className="mt-4 text-section font-semibold text-navy">
              Clarity before <span className="text-teal">commitment.</span>
            </h2>
            <p className="mt-5 text-lead text-slate-600">Understand the service before deciding to proceed.</p>
          </Reveal>

          <ul className="mt-8 divide-y divide-navy/10 rounded-[24px] border border-navy/10 bg-white/80 px-5 sm:px-7">
            {points.map(({ icon: Icon, text }, i) => (
              <Reveal as="li" key={i} delay={0.05 * i} y={12} className="flex items-start gap-4 py-4 sm:py-5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal">
                  <Icon aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </span>
                <p className="text-[0.9375rem] font-medium leading-relaxed text-navy sm:text-base">{text}</p>
              </Reveal>
            ))}
          </ul>

          <Reveal delay={0.15} className="mt-7 flex flex-wrap gap-3">
            <Link href="/terms-and-conditions" className="btn-secondary group">
              Service Terms
              <ArrowUpRight aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            <Link href="/refund-policy" className="btn-secondary group">
              Refund Policy
              <ArrowUpRight aria-hidden className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </Reveal>
          <p className="mt-5 text-[0.8125rem] leading-relaxed text-muted">
            We never collect payments through this website. Please don&apos;t pay anyone without written fee and refund terms.
          </p>
        </div>

        <Reveal className="order-1 lg:order-2 lg:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-white lg:aspect-[5/6]">
            <Image
              src="/images/service-transparency.webp"
              alt="An advisor walking a candidate through printed service terms at a desk"
              fill
              quality={80}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover object-[55%_center]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
