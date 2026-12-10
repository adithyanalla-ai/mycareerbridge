import type { Metadata } from "next";
import Link from "next/link";
import { isGuaranteeActive, siteConfig } from "@/config/site";
import LegalPage from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms for using the MyCareerBridge website and enquiring about its paid MNC employment placement services.",
  alternates: { canonical: "/terms-and-conditions" },
};

export default function TermsPage() {
  const c = siteConfig.contact;
  const p = siteConfig.placement;
  const g = p.guarantee;
  const active = isGuaranteeActive();
  let n = 0;
  const h = (label: string, id?: string) => (
    <h2 id={id}>
      {++n}. {label}
    </h2>
  );

  return (
    <LegalPage
      title="Terms and Conditions"
      intro="These terms cover your use of this website and how enquiries about our paid MNC employment placement services work."
    >
      {h("About the service")}
      <p>
        MyCareerBridge provides <strong>paid</strong> MNC employment placement services: a candidate eligibility assessment
        and a structured placement process, supported through employer-authorised recruitment, towards employment.
      </p>

      {h("Enquiries are not a contract")}
      <p>
        Submitting the eligibility form is an enquiry only. It does not create an obligation for you to buy the service or for
        us to provide it. A service relationship begins only after you have received, read and accepted our written service
        terms, fee details and refund conditions.
      </p>

      {h("Fees")}
      <p>
        {p.fees.summary ?? "Fees depend on the service applicable to your profile. They are shared with you privately, in writing, before registration or any payment."}{" "}
        We do not collect payments through this website.
      </p>

      {h("Placement terms", "placement-terms")}
      {active ? (
        <>
          <p>
            {g.outcome}. This applies to candidates who meet the eligibility requirements below and complete the structured
            placement process.
          </p>
          <h3>Eligibility requirements</h3>
          <ul>{g.eligibilityRequirements?.map((i) => <li key={i}>{i}</li>)}</ul>
        </>
      ) : (
        <p>
          Our service is directed at employment placement for eligible candidates. The placement commitment, eligibility
          requirements, how the placement timeline is measured and the remedies that apply are set out in the written service
          terms you receive before you register or pay. Hiring decisions are made by employers; outcomes depend on your
          qualifications, experience and employer requirements.
        </p>
      )}

      {p.showTimeline && (
        <>
          {h("Placement timeline")}
          <p>
            Our intended placement timeline is up to {p.intendedTimelineDays} days {p.timelineNote}.{" "}
            {g.timelineStartCondition ?? "When the timeline starts, and any conditions that apply, are specified in your written service terms."}
          </p>
        </>
      )}

      {h("Your responsibilities")}
      {g.candidateResponsibilities?.length ? (
        <ul>{g.candidateResponsibilities.map((i) => <li key={i}>{i}</li>)}</ul>
      ) : (
        <ul>
          <li>Provide accurate, truthful information about your qualifications and experience;</li>
          <li>Never make a payment without written fee and refund terms from MyCareerBridge;</li>
          <li>Attend interviews and assessments you agree to, and tell us promptly if your situation changes.</li>
        </ul>
      )}

      {h("Legitimate recruitment only")}
      <p>
        We work only through legitimate, employer-authorised recruitment arrangements. We do not use employer names or logos to
        imply partnerships that have not been verified.
      </p>

      {h("Refunds")}
      <p>
        Refund conditions are set out in our <Link href="/refund-policy">Refund Policy</Link> and in the written terms you
        receive before payment.
      </p>

      {h("Website content")}
      <p>
        Photographs on this website are illustrative and do not depict actual candidates, placements or employees. Website
        content is provided for general information and may change.
      </p>

      {p.legal.liabilityAndGoverningLaw && (
        <>
          {h("Liability, governing law and disputes")}
          <p>{p.legal.liabilityAndGoverningLaw}</p>
        </>
      )}

      {h("Contact")}
      <p>
        Questions about these terms: <a href={`mailto:${c.email}`}>{c.email}</a>.
      </p>
    </LegalPage>
  );
}
