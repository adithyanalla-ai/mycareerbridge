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
  service: "MNC Employment Placement Services",
  serviceType: "Paid Placement Service",

  seo: {
    title: "MyCareerBridge | MNC Employment Placement Services",
    description:
      "Structured MNC employment placement services for eligible candidates. Check your eligibility for IT and Non-IT opportunities, where available. Paid placement service.",
    keywords: [
      "MNC employment placement services",
      "MNC placement",
      "placement services for freshers",
      "IT and non-IT job placement",
      "corporate career opportunities",
      "placement services in Hyderabad",
      "placement services in Telangana",
      "placement services in Andhra Pradesh",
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
   * Placement service terms — the single source of truth for every public statement about the
   * placement outcome, timeline, fees and refunds.
   *
   * RULES
   *  - Anything `null` has NOT been supplied/approved by the owner. Never fill it with a guess.
   *  - The guarantee wording (hero variant, FAQ answers, Terms section) stays OFF until
   *    `isGuaranteeActive()` is true, which needs `guarantee.approved` AND `policiesVerified`
   *    AND every field listed in `missingGuaranteeInfo()`.
   */
  placement: {
    /** Intended placement timeline. Publicly shown only as "up to N-day placement process" until approved. */
    intendedTimelineDays: 45,
    showTimeline: true,
    timelineLabel: "Up to 45-day placement process",
    /** Qualifier shown wherever the timeline is explained (no unapproved detail). */
    timelineNote: "for eligible candidates, as set out in your written service terms",

    guarantee: {
      /** Owner sign-off that the written guarantee terms may be advertised. Keep false until then. */
      approved: false as boolean,
      /** Intended outcome (internal until approved): employment, not merely interviews. */
      outcome: "Employment placement within a maximum of 45 days for eligible candidates",
      /** Who qualifies. Supply as a list of plain-language requirements from the signed agreement. */
      eligibilityRequirements: null as readonly string[] | null,
      /** The event that starts the 45 days (e.g. a specific document/payment/verification milestone). */
      timelineStartCondition: null as string | null,
      /** What the candidate must do for the guarantee to apply. */
      candidateResponsibilities: null as readonly string[] | null,
    },

    fees: {
      /** Fees are shared privately and in writing before registration or payment. The website never takes payment. */
      communicatedPrivatelyInWriting: true,
      collectedOnWebsite: false,
      /** Public fee summary, only if the owner wants one published. */
      summary: null as string | null,
    },

    refund: {
      /** Owner-approved refund conditions, one per item. */
      conditions: null as readonly string[] | null,
      /** How long refunds take and how they are paid. */
      processingTimeline: null as string | null,
      /** Optional short public summary of the refund terms. */
      summary: null as string | null,
    },

    /** Terms & Conditions clauses that need owner-approved wording before policies can be verified. */
    legal: {
      liabilityAndGoverningLaw: null as string | null,
    },
  },

  /** Hero copy. The guarantee variant is only used when `isGuaranteeActive()` is true. */
  hero: {
    current: {
      line1: "Your next career move.",
      line2: "Towards an MNC.",
      support: "Structured MNC employment placement services for eligible candidates.",
    },
    guaranteeVariant: {
      line1: "Your MNC career.",
      line2: "Within 45 days.",
      support: "Guaranteed MNC placement for eligible candidates.",
      highlights: ["MNC Placement Guarantee", "45-Day Placement Timeline", "Paid Placement Service"],
      termsLabel: "View guarantee terms",
      termsHref: "/terms-and-conditions#placement-terms",
    },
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
    { label: "FAQs", href: "#faq" },
  ],
} as const;

export type SiteConfig = typeof siteConfig;

/** Items still required before the guarantee can be advertised. Empty array = nothing missing. */
export function missingGuaranteeInfo(): string[] {
  const p = siteConfig.placement;
  const missing: string[] = [];
  if (!p.guarantee.eligibilityRequirements?.length) missing.push("guarantee eligibility requirements");
  if (!p.guarantee.timelineStartCondition) missing.push("45-day timeline start condition");
  if (!p.guarantee.candidateResponsibilities?.length) missing.push("candidate responsibilities");
  if (!p.refund.conditions?.length) missing.push("refund conditions");
  if (!p.refund.processingTimeline) missing.push("refund processing timeline");
  if (!p.legal.liabilityAndGoverningLaw) missing.push("liability / governing law / disputes clause");
  return missing;
}

/**
 * True only when the owner has approved the guarantee, policies are verified AND every required
 * term has been supplied. Gates ALL guarantee wording on the site.
 */
export function isGuaranteeActive(): boolean {
  return (
    siteConfig.placement.guarantee.approved &&
    siteConfig.policiesVerified &&
    missingGuaranteeInfo().length === 0
  );
}

/** The hero copy currently allowed to be shown. */
export function getHeroCopy() {
  return isGuaranteeActive() ? siteConfig.hero.guaranteeVariant : siteConfig.hero.current;
}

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
