import { z } from "zod";
import { formOptions } from "@/config/site";

/**
 * Normalises an Indian mobile number to 10 digits.
 * Accepts inputs such as "98765 43210", "+91 98765-43210", "09876543210".
 */
export function normaliseIndianMobile(raw: string): string {
  let digits = (raw ?? "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

const INDIAN_MOBILE = /^[6-9]\d{9}$/;

const lettersName = /^[\p{L}][\p{L}\s.'-]*$/u;

export const step1Schema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(80, "Name is too long — please use up to 80 characters.")
    .regex(lettersName, "Please use letters only for your name."),
  mobile_number: z
    .string()
    .trim()
    .max(20, "Please enter a valid 10-digit mobile number.")
    .refine((v) => INDIAN_MOBILE.test(normaliseIndianMobile(v)), {
      message: "Enter a valid 10-digit Indian mobile number (starting with 6–9).",
    }),
  current_city: z
    .string()
    .trim()
    .min(2, "Please enter your current city.")
    .max(60, "City name is too long."),
});

const req = (msg: string) => z.string().min(1, msg);

export const step2Schema = z.object({
  highest_qualification: req("Please select your highest qualification.").refine(
    (v) => (formOptions.qualifications as readonly string[]).includes(v),
    "Please select your highest qualification."
  ),
  graduation_year: req("Please select your graduation year.").regex(/^\d{4}$/, "Please select your graduation year."),
  employment_status: req("Please select your employment status.").refine(
    (v) => (formOptions.employmentStatus as readonly string[]).includes(v),
    "Please select your employment status."
  ),
  preferred_job_category: req("Please select a preferred job category.").refine(
    (v) => (formOptions.jobCategories as readonly string[]).includes(v),
    "Please select a preferred job category."
  ),
  paid_service_acknowledgement: z.enum(["yes", "no"], {
    message: "Please choose one option.",
  }),
  contact_consent: z.boolean().refine((v) => v === true, {
    message: "Please agree to be contacted so we can respond to your enquiry.",
  }),
});

export const enquirySchema = step1Schema.merge(step2Schema);

export type EnquiryFormValues = z.input<typeof enquirySchema>;
export type EnquiryData = z.output<typeof enquirySchema>;

export const STEP1_FIELDS = ["full_name", "mobile_number", "current_city"] as const;
