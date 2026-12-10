import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import LegalPage, { OwnerNote } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms for using the MyCareerBridge website and enquiring about its paid placement assistance service.",
  alternates: { canonical: "/terms-and-conditions" },
};

export default function TermsPage() {
  const c = siteConfig.contact;
  const t = siteConfig.service_terms;
  return (
    <LegalPage
      title="Terms and Conditions"
      intro="These terms cover your use of this website and how enquiries about our paid placement assistance service work."
    >
      <h2>1. About the service</h2>
      <p>
        MyCareerBridge provides <strong>paid</strong> MNC placement assistance: reviewing candidate profiles, identifying
        suitable opportunities and supporting candidates through applicable employer-authorised recruitment processes.
      </p>

      <h2>2. Enquiries are not a contract</h2>
      <p>
        Submitting the eligibility form is an enquiry only. It does not create an obligation for you to buy the service or for
        us to provide it. A service relationship begins only after you have received, read and accepted our written service
        terms, fee details and refund conditions.
      </p>

      <h2>3. Fees</h2>
      <p>
        {t.feeSummary ?? "Fees depend on the service applicable to your profile and are disclosed to you in writing before registration or any payment."}{" "}
        We do not collect payments through this website.
        <OwnerNote>accepted payment methods, invoicing and taxes</OwnerNote>
      </p>

      <h2>4. No guarantee of employment</h2>
      <p>
        Employment is <strong>not guaranteed</strong>. Hiring decisions are made solely by employers based on their own
        requirements, interviews and assessments. Opportunities depend on your actual qualifications, experience and employer
        requirements.
      </p>

      {t.showProcessingTimeline && (
        <>
          <h2>5. Processing timeline</h2>
          <p>
            Our placement assistance process typically runs for {t.processingTimeline.toLowerCase()}, {t.processingTimelineNote}.
            This is a process timeline, not a promise of a job offer within that period. The timeline that applies to you is
            confirmed in your written service terms.
          </p>
        </>
      )}

      <h2>{t.showProcessingTimeline ? "6" : "5"}. Your responsibilities</h2>
      <ul>
        <li>Provide accurate, truthful information about your qualifications and experience;</li>
        <li>Never make a payment without written fee and refund terms from MyCareerBridge;</li>
        <li>Attend interviews and assessments you agree to, and tell us promptly if your situation changes.</li>
      </ul>

      <h2>{t.showProcessingTimeline ? "7" : "6"}. Legitimate recruitment only</h2>
      <p>
        We work only through legitimate, employer-authorised recruitment arrangements. We do not use employer names or logos to
        imply partnerships that have not been verified.
      </p>

      <h2>{t.showProcessingTimeline ? "8" : "7"}. Refunds</h2>
      <p>
        Refund conditions are set out in our <Link href="/refund-policy">Refund Policy</Link> and in the written terms you
        receive before payment.
      </p>

      <h2>{t.showProcessingTimeline ? "9" : "8"}. Website content</h2>
      <p>
        Photographs on this website are illustrative and do not depict actual candidates, placements or employees. Website
        content is provided for general information and may change.
      </p>

      <h2>{t.showProcessingTimeline ? "10" : "9"}. Liability, governing law and disputes</h2>
      <p>
        <OwnerNote>limitation of liability, governing law (e.g. laws of India) and jurisdiction for disputes</OwnerNote>
      </p>

      <h2>{t.showProcessingTimeline ? "11" : "10"}. Contact</h2>
      <p>
        Questions about these terms: <a href={`mailto:${c.email}`}>{c.email}</a>.
      </p>
    </LegalPage>
  );
}
