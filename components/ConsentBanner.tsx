"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CONSENT_EVENT, getConsent, setConsent, trackingConfigured } from "@/lib/tracking";

/**
 * Small, non-blocking consent bar. Only appears when Meta Pixel or GA is
 * configured — with no tracking configured there is nothing to consent to.
 */
export default function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!trackingConfigured) return;
    const sync = () => setVisible(getConsent() === "unset");
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    return () => window.removeEventListener(CONSENT_EVENT, sync);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.consentOpen = visible ? "true" : "false";
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="Cookie preferences"
      className="fixed inset-x-3 z-banner mx-auto max-w-xl rounded-2xl border border-line bg-white/95 p-4 shadow-lift backdrop-blur-md sm:inset-x-auto sm:left-6 sm:p-5"
      style={{ bottom: "calc(12px + var(--safe-bottom))" }}
    >
      <p className="text-[0.875rem] leading-relaxed text-slate-700">
        We&apos;d like to use analytics and advertising cookies (Meta Pixel / Google Analytics) to understand which
        campaigns help people find us. They&apos;re off unless you allow them.{" "}
        <Link href="/privacy-policy#cookies" className="font-medium text-teal underline underline-offset-4">
          Learn more
        </Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => setConsent("granted")} className="btn-primary min-h-[44px] flex-1 px-4 text-sm">
          Allow
        </button>
        <button type="button" onClick={() => setConsent("denied")} className="btn-secondary min-h-[44px] flex-1 px-4 text-sm">
          Decline
        </button>
      </div>
    </div>
  );
}
