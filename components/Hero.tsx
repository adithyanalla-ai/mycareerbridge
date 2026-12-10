import Image from "next/image";
import { CalendarClock, ShieldCheck, Wallet } from "lucide-react";
import { siteConfig } from "@/config/site";
import EligibilityForm from "@/components/EligibilityForm";
import { EnquiryButton, SectionLink } from "@/components/ui";
import { ENQUIRY_ID } from "@/lib/scroll";

export default function Hero() {
  const t = siteConfig.service_terms;
  return (
    <section id="home" aria-labelledby="hero-title" className="anchor-home relative isolate overflow-hidden pb-14 pt-[92px] sm:pb-20 lg:pb-24 lg:pt-[124px]">
      {/* Quiet brand atmosphere */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-sage/70 blur-3xl" />
        <div className="absolute -left-32 top-1/3 h-[380px] w-[380px] rounded-full bg-teal/[0.05] blur-3xl" />
        <svg className="absolute right-0 top-24 hidden w-[46vw] max-w-[720px] text-teal/15 lg:block" viewBox="0 0 600 240" fill="none">
          <path d="M0 230 C 160 40, 440 40, 600 230" stroke="currentColor" strokeWidth="1.5" />
          <path d="M60 236 C 200 80, 400 80, 540 236" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>

      <div className="container grid grid-cols-1 gap-x-12 gap-y-8 lg:grid-cols-12 lg:gap-y-10">
        {/* Content */}
        <div className="lg:col-span-7 lg:row-start-1 lg:pt-4">
          <p className="eyebrow animate-rise" style={{ animationDelay: "0ms" }}>
            {siteConfig.service}
          </p>
          <h1 id="hero-title" className="mt-4 text-hero font-semibold text-navy sm:mt-5">
            <span className="block animate-rise" style={{ animationDelay: "60ms" }}>
              Your next career move.
            </span>
            <span className="block animate-rise text-teal" style={{ animationDelay: "160ms" }}>
              Towards an MNC.
            </span>
          </h1>
          <p className="mt-5 max-w-[34rem] animate-rise text-lead text-slate-600" style={{ animationDelay: "260ms" }}>
            Explore corporate career opportunities through structured MNC placement assistance.
          </p>

          <ul className="mt-6 flex animate-rise flex-wrap gap-2.5" style={{ animationDelay: "340ms" }} aria-label="Service information">
            {t.showProcessingTimeline && (
              <li className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-[0.875rem] font-medium text-navy shadow-soft">
                <CalendarClock aria-hidden className="h-4 w-4 text-teal" />
                {t.processingTimelineLabel}
              </li>
            )}
            <li className="inline-flex items-center gap-2 rounded-full border border-teal/25 bg-teal-50 px-3.5 py-2 text-[0.875rem] font-semibold text-teal-700">
              <Wallet aria-hidden className="h-4 w-4" />
              Paid Placement Assistance
            </li>
          </ul>

          <p className="mt-4 max-w-[36rem] animate-rise text-[0.8125rem] leading-relaxed text-muted" style={{ animationDelay: "400ms" }}>
            <span className="font-semibold text-navy">This is a paid service.</span> Fees and terms are shared in writing
            before you register or pay.{t.showProcessingTimeline && ` Timeline ${t.processingTimelineNote}.`} Employment is not
            guaranteed.
          </p>

          <div className="mt-7 flex animate-rise flex-col gap-3 sm:flex-row" style={{ animationDelay: "460ms" }} data-hide-mobile-cta>
            <EnquiryButton className="w-full sm:w-auto" />
            <SectionLink href="#how-it-works" className="btn-secondary hidden sm:inline-flex sm:w-auto">
              How It Works
            </SectionLink>
          </div>
        </div>

        {/* Form — the single enquiry form for the whole site */}
        <div
          id={ENQUIRY_ID}
          data-hide-mobile-cta
          className="anchor-form lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-start xl:pl-4"
        >
          <EligibilityForm />
        </div>

        {/* Photograph */}
        <div className="lg:col-span-7 lg:row-start-2">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-sage sm:aspect-[16/10] lg:aspect-[16/9]">
            <Image
              src="/images/hero-career.webp"
              alt="A young professional walking confidently out of a modern corporate office"
              fill
              priority
              fetchPriority="high"
              quality={80}
              sizes="(min-width: 1280px) 720px, (min-width: 1024px) 56vw, 100vw"
              className="animate-settle object-cover object-[70%_35%]"
            />
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/25 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-2 text-[0.8125rem] font-medium text-navy shadow-soft backdrop-blur sm:bottom-5 sm:left-5">
              <ShieldCheck aria-hidden className="h-4 w-4 text-teal" />
              Structured, transparent process
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
