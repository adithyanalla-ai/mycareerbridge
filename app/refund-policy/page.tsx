import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "How refund conditions for MyCareerBridge's paid MNC employment placement services are communicated.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  const c = siteConfig.contact;
  const r = siteConfig.placement.refund;
  let n = 0;
  const h = (label: string) => (
    <h2>
      {++n}. {label}
    </h2>
  );
  return (
    <LegalPage
      title="Refund Policy"
      intro="Clarity before commitment: you'll always receive refund conditions in writing before you make any payment."
    >
      {h("Our commitment")}
      <p>
        MyCareerBridge is a paid placement service. Before you register or pay, we will give you the applicable fees, service
        terms and refund conditions <strong>in writing</strong>. Please read them carefully and ask us any questions before
        proceeding. Do not make a payment until you have received them.
      </p>

      {r.summary && (
        <>
          {h("Summary")}
          <p>{r.summary}</p>
        </>
      )}

      {h("Refund conditions")}
      {r.conditions?.length ? (
        <ul>{r.conditions.map((i) => <li key={i}>{i}</li>)}</ul>
      ) : (
        <p>The refund conditions that apply to your service are provided to you in writing before you register or pay.</p>
      )}
      {r.processingTimeline && (
        <p>
          <strong>Refund processing:</strong> {r.processingTimeline}
        </p>
      )}

      {h("No payments through this website")}
      <p>
        We never collect payments through this website or ask for card, bank or UPI PIN details in the enquiry form.
      </p>

      {h("Questions")}
      <p>
        Email <a href={`mailto:${c.email}`}>{c.email}</a> with the subject &ldquo;Refund query&rdquo;.
      </p>
    </LegalPage>
  );
}
