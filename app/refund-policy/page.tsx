import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import LegalPage, { OwnerNote } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "How refund conditions for MyCareerBridge's paid placement assistance service are communicated.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  const c = siteConfig.contact;
  const t = siteConfig.service_terms;
  return (
    <LegalPage
      title="Refund Policy"
      intro="Clarity before commitment: you'll always receive refund conditions in writing before you make any payment."
    >
      <h2>1. Our commitment</h2>
      <p>
        MyCareerBridge is a paid placement assistance service. Before you register or pay, we will give you the applicable
        fees, service terms and refund conditions <strong>in writing</strong>. Please read them carefully and ask us any
        questions before proceeding. Do not make a payment until you have received them.
      </p>

      {t.refundSummary && (
        <>
          <h2>2. Summary</h2>
          <p>{t.refundSummary}</p>
        </>
      )}

      <h2>{t.refundSummary ? "3" : "2"}. Refund conditions</h2>
      <p>The written refund conditions you receive will explain:</p>
      <ul>
        <li>When a refund may be available, including if placement assistance is unsuccessful <OwnerNote>conditions</OwnerNote></li>
        <li>Any portion of the fee that is non-refundable, and why <OwnerNote>details</OwnerNote></li>
        <li>How to request a refund and what information is needed <OwnerNote>process</OwnerNote></li>
        <li>How long refunds take to process and how they are paid <OwnerNote>timeline and method</OwnerNote></li>
      </ul>

      <h2>{t.refundSummary ? "4" : "3"}. No payments through this website</h2>
      <p>
        We never collect payments through this website or ask for card, bank or UPI PIN details in the enquiry form.
      </p>

      <h2>{t.refundSummary ? "5" : "4"}. Questions</h2>
      <p>
        Email <a href={`mailto:${c.email}`}>{c.email}</a> with the subject &ldquo;Refund query&rdquo;.
      </p>
    </LegalPage>
  );
}
