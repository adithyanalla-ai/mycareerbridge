import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import LegalPage, { OwnerNote } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How MyCareerBridge collects, uses and protects information submitted through its enquiry form.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  const c = siteConfig.contact;
  const b = siteConfig.business;
  return (
    <LegalPage
      title="Privacy Policy"
      intro="This policy explains what information we collect when you enquire through this website, why we collect it, and the choices you have."
    >
      <h2>1. Who we are</h2>
      <p>
        This website is operated by {b.legalName ?? "MyCareerBridge"}
        {b.legalName ? "" : <OwnerNote>registered business / legal entity name</OwnerNote>}
        {b.address ? `, ${b.address}` : <OwnerNote>business address</OwnerNote>}. MyCareerBridge provides paid MNC placement
        assistance. You can contact us at <a href={`mailto:${c.email}`}>{c.email}</a>.
      </p>

      <h2>2. Information we collect</h2>
      <p>When you submit the eligibility enquiry form, we collect:</p>
      <ul>
        <li>Full name, mobile number and current city;</li>
        <li>Highest qualification, graduation year, employment status and preferred job category;</li>
        <li>Your answer about the paid nature of the service, your contact consent and the time you gave it;</li>
        <li>
          Campaign information from the link you used to reach us (for example UTM parameters and Meta campaign, ad set and ad
          IDs), the landing page address and the referring website, if available.
        </li>
      </ul>
      <p>
        We do <strong>not</strong> ask for Aadhaar, PAN, bank or card details, identity documents, passwords or payments
        through this website. Please don&apos;t send them to us through the form.
      </p>

      <h2>3. Why we use it</h2>
      <ul>
        <li>To review your profile and respond to your placement assistance enquiry;</li>
        <li>To contact you about eligibility, available opportunities, applicable fees and service terms;</li>
        <li>To understand which advertising campaigns bring enquiries, so we can improve them;</li>
        <li>To prevent spam and misuse of our enquiry form.</li>
      </ul>
      <p>
        We process your enquiry details on the basis of the consent you give when you tick the contact consent box. You can
        withdraw consent at any time (see section 7).
      </p>

      <h2>4. Third-party services we use</h2>
      <ul>
        <li>
          <strong>Formspree</strong> (Formspree, Inc.) processes and stores form submissions and forwards them to us by email.
          Submissions are handled under Formspree&apos;s own privacy policy and may be stored outside India.
        </li>
        <li>
          <strong>Email</strong>: enquiry notifications are delivered to our business email inbox <OwnerNote>email provider, e.g. Google Workspace / Gmail</OwnerNote>.
        </li>
        <li>
          <strong>Vercel</strong> hosts this website and may keep standard technical logs (such as IP address and browser type)
          for security and performance.
        </li>
        <li>
          <strong>Meta Pixel</strong> and <strong>Google Analytics</strong> — only if enabled by us and only after you allow
          them (see section 5).
        </li>
      </ul>

      <h2 id="cookies">5. Cookies, storage and tracking</h2>
      <p>
        This site uses your browser&apos;s session storage to remember campaign details and your progress between the two form
        steps. This is cleared when you close your browser session. A small local storage entry remembers your cookie choice.
      </p>
      <p>
        If we have enabled them, Meta Pixel and Google Analytics load <strong>only after you select &ldquo;Allow&rdquo;</strong>{" "}
        on the cookie bar. They help us measure visits and successful enquiries from our advertising. We do not send your name,
        mobile number or other form answers to Meta or Google through these tools. If you choose &ldquo;Decline&rdquo;, they are
        not loaded. You can reset your choice by clearing this site&apos;s data in your browser.
      </p>

      <h2>6. How long we keep information</h2>
      <p>
        We keep enquiry information only for as long as needed to respond to you and manage any resulting service relationship
        <OwnerNote>retention period, e.g. 12 months after last contact, and deletion process</OwnerNote>.
      </p>

      <h2>7. Your choices and rights</h2>
      <p>
        Subject to applicable law, including India&apos;s Digital Personal Data Protection Act, 2023, you may ask us to access,
        correct or delete your information, or withdraw your consent to be contacted. Email{" "}
        <a href={`mailto:${c.email}`}>{c.email}</a> with the subject &ldquo;Privacy request&rdquo;.
      </p>
      <p>
        Grievance contact: {b.grievanceOfficer ?? <OwnerNote>name and email of the person handling privacy grievances</OwnerNote>}.
      </p>

      <h2>8. Security</h2>
      <p>
        Information is sent to our form processor over an encrypted (HTTPS) connection. No method of transmission or storage
        is completely secure, but we limit access to enquiry data to people who need it to respond to you.
      </p>

      <h2>9. Children</h2>
      <p>This website and our service are intended for adults aged 18 or over.</p>

      <h2>10. Changes</h2>
      <p>
        We may update this policy. The version and date at the top of this page show when it last changed. The version you
        acknowledged is recorded with your enquiry.
      </p>
    </LegalPage>
  );
}
