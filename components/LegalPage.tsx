import Link from "next/link";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { siteConfig } from "@/config/site";
import Logo from "@/components/Logo";
import Footer from "@/components/Footer";

export function OwnerNote({ children }: { children: React.ReactNode }) {
  if (siteConfig.policiesVerified) return null;
  return (
    <span className="mx-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[0.8125rem] font-medium text-amber-900">
      [To be confirmed: {children}]
    </span>
  );
}

export default function LegalPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-ivory/90 backdrop-blur-md">
        <div className="container flex h-[68px] items-center justify-between">
          <Link href="/" aria-label="MyCareerBridge — home" className="rounded-md">
            <Logo height={36} className="h-8 w-auto" />
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-navy hover:bg-navy/5">
            <ArrowLeft aria-hidden className="h-4 w-4" /> Back to home
          </Link>
        </div>
      </header>

      <main id="main" className="bg-ivory">
        <div className="container max-w-3xl py-14 sm:py-20">
          <p className="eyebrow">Policies</p>
          <h1 className="mt-4 text-section font-semibold text-navy">{title}</h1>
          <p className="mt-4 text-lead text-slate-600">{intro}</p>
          <p className="mt-4 text-sm text-muted">
            Last updated: {siteConfig.policyLastUpdated} · Version {siteConfig.policyVersion}
          </p>

          {!siteConfig.policiesVerified && (
            <div role="note" className="mt-8 flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-[0.9375rem] leading-relaxed text-amber-950">
              <AlertTriangle aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <p>
                <strong>Draft pending business review.</strong> This page is a working framework. Items marked
                &ldquo;To be confirmed&rdquo; must be completed with verified business details and reviewed (ideally by a
                legal adviser) before launch. Nothing here should be read as a promise that has not been confirmed in writing.
              </p>
            </div>
          )}

          <article className="prose-legal mt-10">{children}</article>
        </div>
      </main>
      <Footer minimal />
    </>
  );
}
