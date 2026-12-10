/**
 * MyCareerBridge — central business configuration.
 *
 * Everything business-specific lives here so it can be updated without
 * touching components. Values marked `null` are deliberately left empty:
 * they must be supplied and verified by the business owner before launch.
 * Never fill these with guessed or illustrative values.
 */

const FORMSPREE_DEFAULT = "https://formspree.io/f/mdezajgg";

function cleanUrl(value?: string | null): string | null {
  if (!value) return null;
  const v = value.trim().replace(/\/+$/, "");
  return v.length ? v : null;
}

/** Resolves the public site URL without inventing a domain. */
export function getSiteUrl(): string {
  const explicit = cleanUrl(process.env.NEXT_PUBLIC_SITE_URL);
  if (explicit) return explicit;
  // Vercel system variable (set automatically on Vercel deployments)
  const vercel = cleanUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const siteConfig = {
  name: "MyCareerBridge",
  tagline: "Your next career move.",
  service: "MNC Placement Assistance",
  serviceType: "Paid Placement Assistance",

  seo: {
    title: "MyCareerBridge | MNC Placement Assistance",
    description:
      "Explore corporate career opportunities through MyCareerBridge's structured paid placement assistance. Check your eligibility and understand the process.",
    keywords: [
      "MNC placement assistance",
      "graduate career assistance",
      "career opportunities for freshers",
      "corporate career assistance",
      "placement assistance in Hyderabad",
      "placement assistance in Telangana",
      "placement assistance in Andhra Pradesh",
    ],
    ogImage: "/images/og-image.jpg",
  },

  contact: {
    email: "mycareerbridge.in@gmail.com",
    instagramUrl: "https://www.instagram.com/mycareerbridge.in/",
    instagramHandle: "@mycareerbridge.in",
    /** Verified business phone, e.g. "+91 XXXXX XXXXX". Leave null until verified. */
    phone: null as string | null,
    /** Verified WhatsApp Business number in international format without "+", e.g. "91XXXXXXXXXX". */
    whatsappNumber: null as string | null,
  },

  /**
   * Verified legal/business identity. Shown in the footer and policies
   * only when supplied. Do NOT invent registration details or addresses.
   */
  business: {
    legalName: null as string | null,
    registration: null as string | null, // e.g. GSTIN / CIN / Udyam number
    address: null as string | null,
    grievanceOfficer: null as string | null, // name + email for privacy requests
  },

  /**
   * Service terms. `processingTimeline` is displayed only while
   * `showProcessingTimeline` is true — set it to false if the timeline is not
   * part of your actual written service terms.
   */
  service_terms: {
    showProcessingTimeline: true,
    processingTimeline: "Up to 45 days",
    processingTimelineLabel: "Up to 45-day processing timeline",
    processingTimelineNote: "subject to verified service conditions and eligibility",
    /** Actual published fee information. Leave null — fees are disclosed individually in writing. */
    feeSummary: null as string | null,
    /** Short summary of the written refund terms, once approved. */
    refundSummary: null as string | null,
  },

  /**
   * Set to true only after the owner (and ideally a legal adviser) has
   * reviewed and approved the policy pages. While false, policy pages show
   * a visible "pending review" notice.
   */
  policiesVerified: false,
  policyVersion: "2026-12-draft-1",
  policyLastUpdated: "10 December 2026",

  formspreeEndpoint: cleanUrl(process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT) ?? FORMSPREE_DEFAULT,

  tracking: {
    metaPixelId: (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "").trim(),
    gaMeasurementId: (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "").trim(),
  },

  nav: [
    { label: "How It Works", href: "#how-it-works" },
    { label: "Eligibility", href: "#eligibility" },
    { label: "FAQs", href: "#faqs" },
  ],
} as const;

export type SiteConfig = typeof siteConfig;

/** Form option lists — kept here so they can be edited centrally. */
export const formOptions = {
  qualifications: ["Diploma", "B.Tech / B.E.", "B.Sc", "B.Com", "BBA", "BA", "BCA", "MBA", "MCA", "Other"],
  employmentStatus: [
    "Fresher",
    "Currently employed",
    "Currently seeking employment",
    "Returning after a career gap",
  ],
  jobCategories: [
    "IT / Software",
    "Non-IT",
    "Customer Support / BPO",
    "Operations",
    "Finance / Accounts",
    "Sales / Marketing",
    "Open to suitable opportunities",
    "Other",
  ],
  paidAcknowledgement: {
    yes: "Yes, I would like to know more.",
    no: "No, I am looking for free placement assistance.",
  },
} as const;

/** Graduation years: next 2 years (final-year students) back to 30 years ago. */
export function graduationYears(now = new Date()): string[] {
  const current = now.getFullYear();
  const years: string[] = [];
  for (let y = current + 2; y >= current - 30; y--) years.push(String(y));
  return years;
}
