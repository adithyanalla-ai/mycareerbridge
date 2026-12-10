import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Instagram, Mail } from "lucide-react";
import { siteConfig } from "@/config/site";
import Logo from "@/components/Logo";
import SuccessMark from "@/components/SuccessMark";

export const metadata: Metadata = {
  title: "Enquiry received",
  description: "Your MyCareerBridge enquiry has been received.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/thank-you" },
};

/**
 * Deliberately fires NO tracking events. The Lead event is sent from the form
 * only after Formspree confirms success, so visiting or refreshing this page
 * can never create a conversion. No candidate data is passed in the URL.
 */
export default function ThankYouPage() {
  const c = siteConfig.contact;
  return (
    <main id="main" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ivory">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-sage/80 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-48 -left-40 h-[480px] w-[480px] rounded-full bg-teal/[0.06] blur-3xl" />

      <header className="container relative flex h-20 items-center">
        <Link href="/" aria-label="MyCareerBridge — home" className="rounded-md">
          <Logo height={40} className="h-9 w-auto" priority />
        </Link>
      </header>

      <div className="container relative flex flex-1 items-center justify-center py-10">
        <div className="w-full max-w-2xl text-center">
          <SuccessMark />
          <h1 className="mt-8 text-section font-semibold text-navy">Your enquiry has been received.</h1>
          <p className="mx-auto mt-5 max-w-md text-lead text-slate-600">
            Our team will review your profile and contact you regarding eligibility, available opportunities and applicable
            service terms.
          </p>

          <div className="mx-auto mt-8 max-w-md rounded-2xl border border-line bg-white p-5 text-left text-[0.875rem] leading-relaxed text-slate-600 shadow-soft">
            <p>
              <span className="font-semibold text-navy">A quick reminder:</span> MyCareerBridge is a paid service. Please only
              make a payment after you&apos;ve received and read the written fees, service terms and refund conditions. We will
              never ask for your Aadhaar, PAN, bank PIN or passwords.
            </p>
          </div>

          <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link href="/" className="btn-primary whitespace-nowrap">
              <ArrowLeft aria-hidden className="h-[18px] w-[18px]" />
              Return to Homepage
            </Link>
            <a href={`mailto:${c.email}`} className="btn-secondary whitespace-nowrap">
              <Mail aria-hidden className="h-[18px] w-[18px]" />
              Contact via Email
            </a>
            <a href={c.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary whitespace-nowrap">
              <Instagram aria-hidden className="h-[18px] w-[18px]" />
              Follow on Instagram
            </a>
          </div>
          {c.whatsappNumber && (
            <p className="mt-4 text-sm">
              <a className="font-medium text-teal underline underline-offset-4" href={`https://wa.me/${c.whatsappNumber}`} target="_blank" rel="noopener noreferrer">
                Message us on WhatsApp
              </a>
            </p>
          )}
        </div>
      </div>

      <footer className="container relative py-8 text-center text-[0.8125rem] text-muted">
        <Link href="/privacy-policy" className="inline-flex min-h-[44px] items-center px-1 hover:text-navy">Privacy Policy</Link>
        <span className="px-2" aria-hidden>·</span>
        <Link href="/terms-and-conditions" className="inline-flex min-h-[44px] items-center px-1 hover:text-navy">Terms and Conditions</Link>
        <span className="px-2" aria-hidden>·</span>
        <Link href="/refund-policy" className="inline-flex min-h-[44px] items-center px-1 hover:text-navy">Refund Policy</Link>
      </footer>
    </main>
  );
}
