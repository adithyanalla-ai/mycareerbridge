"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Info, Loader2, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { formOptions, graduationYears, siteConfig } from "@/config/site";
import { ATTRIBUTION_KEYS, getAttribution } from "@/lib/attribution";
import { createId, submitToFormspree } from "@/lib/formspree";
import { ENQUIRY_ID } from "@/lib/scroll";
import { trackFormStart, trackLead } from "@/lib/tracking";
import {
  enquirySchema,
  normaliseIndianMobile,
  STEP1_FIELDS,
  type EnquiryData,
  type EnquiryFormValues,
} from "@/lib/validation";

type Status = "idle" | "submitting" | "error";

const RECENT_KEY = "mcb_recent_submission_v1";
const RECENT_WINDOW_MS = 15 * 60 * 1000;

function fingerprint(d: EnquiryData) {
  return [normaliseIndianMobile(d.mobile_number), d.full_name.toLowerCase(), d.highest_qualification, d.graduation_year].join("|");
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error">
      <AlertCircle aria-hidden className="mt-[1px] h-4 w-4 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

export default function EligibilityForm() {
  const router = useRouter();
  const uid = useId();
  const [step, setStep] = useState<1 | 2>(1);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [duplicateNotice, setDuplicateNotice] = useState(false);
  const submittingRef = useRef(false);
  const consentAtRef = useRef<string | null>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const years = useMemo(() => graduationYears(), []);

  const {
    register,
    handleSubmit,
    trigger,
    control,
    setValue,
    setFocus,
    formState: { errors },
  } = useForm<EnquiryFormValues, unknown, EnquiryData>({
    resolver: zodResolver(enquirySchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    shouldUnregister: false,
    defaultValues: {
      full_name: "",
      mobile_number: "",
      current_city: "",
      highest_qualification: "",
      graduation_year: "",
      employment_status: "",
      preferred_job_category: "",
      paid_service_acknowledgement: undefined,
      contact_consent: false,
    },
  });

  const paid = useWatch({ control, name: "paid_service_acknowledgement" });
  const consent = useWatch({ control, name: "contact_consent" });
  const declinedPaid = paid === "no";

  useEffect(() => {
    if (consent && !consentAtRef.current) consentAtRef.current = new Date().toISOString();
    if (!consent) consentAtRef.current = null;
  }, [consent]);

  // Move focus to the step heading when the step changes (not on first load)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    // The two steps have different heights: if the top of the card has scrolled under the sticky
    // header, bring it back (scroll-margin on #eligibility-form keeps it clear of the header).
    const card = document.getElementById(ENQUIRY_ID);
    if (card && card.getBoundingClientRect().top < 60) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
    }
    const t = window.setTimeout(() => stepHeadingRef.current?.focus({ preventScroll: true }), 60);
    return () => window.clearTimeout(t);
  }, [step]);

  const goToStep2 = async () => {
    const ok = await trigger([...STEP1_FIELDS], { shouldFocus: true });
    if (ok) setStep(2);
  };

  const onInvalid = (errs: FieldErrors<EnquiryFormValues>) => {
    // If something on step 1 is somehow invalid, take the visitor back to it.
    if (STEP1_FIELDS.some((f) => errs[f])) {
      setStep(1);
      const first = STEP1_FIELDS.find((f) => errs[f]);
      if (first) window.setTimeout(() => setFocus(first), 80);
    }
  };

  const onSubmit = async (data: EnquiryData) => {
    if (submittingRef.current) return; // block double clicks
    if (data.paid_service_acknowledgement !== "yes") return; // free-only enquiries are not submitted

    // Client-side duplicate safeguard (same browser session only)
    try {
      const recent = JSON.parse(window.sessionStorage.getItem(RECENT_KEY) || "null") as { fp: string; at: number } | null;
      if (recent && recent.fp === fingerprint(data) && Date.now() - recent.at < RECENT_WINDOW_MS) {
        setDuplicateNotice(true);
        return;
      }
    } catch {
      /* ignore */
    }

    submittingRef.current = true;
    setStatus("submitting");
    setErrorMessage(null);
    setDuplicateNotice(false);

    const submissionId = createId("MCB");
    const submittedAt = new Date().toISOString();
    const attribution = getAttribution();

    const fields: Record<string, string> = {
      _subject: "New MyCareerBridge Candidate Enquiry",
      full_name: data.full_name,
      mobile_number: `+91 ${normaliseIndianMobile(data.mobile_number)}`,
      current_city: data.current_city,
      highest_qualification: data.highest_qualification,
      graduation_year: data.graduation_year,
      employment_status: data.employment_status,
      preferred_job_category: data.preferred_job_category,
      paid_service_acknowledgement: "Yes — would like to understand the applicable paid service fees and terms",
      lead_type: "Paid-service enquiry",
      contact_consent: "Yes — agreed to be contacted regarding this enquiry and acknowledged the Privacy Policy",
      consent_timestamp: consentAtRef.current ?? submittedAt,
      privacy_policy_version: siteConfig.policyVersion,
      submission_id: submissionId,
      submitted_at: submittedAt,
      landing_page_url: attribution.landing_page_url ?? window.location.origin + window.location.pathname,
      referrer: attribution.referrer ?? "",
      _gotcha: honeypotRef.current?.value ?? "",
    };
    ATTRIBUTION_KEYS.forEach((k) => {
      fields[k] = attribution[k] ?? "";
    });

    const result = await submitToFormspree(fields);

    if (result.ok) {
      try {
        window.sessionStorage.setItem(RECENT_KEY, JSON.stringify({ fp: fingerprint(data), at: Date.now() }));
      } catch {
        /* ignore */
      }
      trackLead(submissionId); // fires only here, after confirmed success
      router.push("/thank-you");
      // Some in-app browsers stall client-side routing: fall back to a normal page load.
      window.setTimeout(() => {
        if (window.location.pathname !== "/thank-you") window.location.replace(new URL("/thank-you", window.location.href).toString());
      }, 2500);
      return; // keep the button disabled while navigating
    }

    submittingRef.current = false;
    setStatus("error");
    setErrorMessage(result.message);
  };

  const ids = {
    name: `${uid}-name`,
    mobile: `${uid}-mobile`,
    city: `${uid}-city`,
    qual: `${uid}-qual`,
    year: `${uid}-year`,
    emp: `${uid}-emp`,
    cat: `${uid}-cat`,
    paid: `${uid}-paid`,
    consent: `${uid}-consent`,
  };
  const err = (k: keyof EnquiryFormValues) => errors[k]?.message as string | undefined;
  const describedBy = (id: string, k: keyof EnquiryFormValues) => (err(k) ? `${id}-error` : undefined);
  const submitting = status === "submitting";

  return (
    <div className="relative rounded-[28px] border border-line/90 bg-white p-5 shadow-form sm:p-7">
      {/* Header + progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id="enquiry-title" data-autofocus tabIndex={-1} className="text-[1.25rem] font-semibold tracking-tight text-navy sm:text-[1.375rem]">
            Check your eligibility
          </h2>
          <span className="shrink-0 rounded-full bg-sage px-3 py-1 text-xs font-semibold text-navy/80">
            Step {step} of 2
          </span>
        </div>
        <p className="mt-1 text-sm text-muted">Two short steps · about a minute</p>

        <div
          className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-sage"
          role="progressbar"
          aria-label="Form progress"
          aria-valuemin={1}
          aria-valuemax={2}
          aria-valuenow={step}
          aria-valuetext={`Step ${step} of 2`}
        >
          <motion.div
            className="h-full rounded-full bg-teal"
            initial={false}
            animate={{ width: step === 1 ? "50%" : "100%" }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
        <ol className="mt-2.5 flex justify-between text-xs font-medium">
          <li className={`flex items-center gap-1.5 ${step >= 1 ? "text-navy" : "text-muted"}`}>
            <span className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${step > 1 ? "bg-teal text-white" : "bg-navy text-white"}`}>
              {step > 1 ? <Check className="h-3 w-3" aria-hidden /> : "1"}
            </span>
            Basic details
          </li>
          <li className={`flex items-center gap-1.5 ${step === 2 ? "text-navy" : "text-muted"}`}>
            <span className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${step === 2 ? "bg-navy text-white" : "bg-line text-muted"}`}>2</span>
            Career details
          </li>
        </ol>
      </div>

      <form
        noValidate
        aria-labelledby="enquiry-title"
        onSubmit={(e) => void handleSubmit(onSubmit, onInvalid)(e)}
        onFocusCapture={() => trackFormStart()}
        onKeyDown={(e) => {
          // Enter on step 1 advances instead of submitting
          if (e.key === "Enter" && step === 1 && (e.target as HTMLElement).tagName === "INPUT") {
            e.preventDefault();
            void goToStep2();
          }
        }}
      >
        {/* Honeypot (Formspree _gotcha) */}
        <div className="hp-field" aria-hidden="true">
          <label htmlFor={`${uid}-gotcha`}>Leave this field empty</label>
          <input ref={honeypotRef} id={`${uid}-gotcha`} type="text" name="_gotcha" tabIndex={-1} autoComplete="off" defaultValue="" />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {step === 1 ? (
            <motion.fieldset
              key="step1"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
            >
              <legend className="mb-4 w-full">
                <h3 ref={step === 1 ? stepHeadingRef : undefined} tabIndex={-1} className="text-lg font-semibold text-navy">
                  Let&apos;s get to know you.
                </h3>
              </legend>

              <div>
                <label htmlFor={ids.name} className="field-label">
                  Full name <span className="text-teal" aria-hidden>*</span>
                </label>
                <input
                  id={ids.name}
                  type="text"
                  autoComplete="name"
                  autoCapitalize="words"
                  maxLength={80}
                  placeholder="As on your certificates"
                  className="field-input"
                  aria-required="true"
                  aria-invalid={err("full_name") ? true : undefined}
                  aria-describedby={describedBy(ids.name, "full_name")}
                  {...register("full_name")}
                />
                <FieldError id={`${ids.name}-error`} message={err("full_name")} />
              </div>

              <div>
                <label htmlFor={ids.mobile} className="field-label">
                  Mobile number <span className="text-teal" aria-hidden>*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center gap-2 pl-4 text-base font-medium text-navy" aria-hidden>
                    +91 <span className="h-5 w-px bg-line" />
                  </span>
                  <input
                    id={ids.mobile}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={17}
                    placeholder="98765 43210"
                    className="field-input pl-[4.25rem]"
                    aria-required="true"
                    aria-invalid={err("mobile_number") ? true : undefined}
                    aria-describedby={describedBy(ids.mobile, "mobile_number") ?? `${ids.mobile}-hint`}
                    {...register("mobile_number")}
                  />
                </div>
                {err("mobile_number") ? (
                  <FieldError id={`${ids.mobile}-error`} message={err("mobile_number")} />
                ) : (
                  <p id={`${ids.mobile}-hint`} className="mt-1.5 text-[0.8125rem] text-muted">
                    10-digit Indian mobile number. We&apos;ll use it only to respond to this enquiry.
                  </p>
                )}
              </div>

              <div>
                <label htmlFor={ids.city} className="field-label">
                  Current city <span className="text-teal" aria-hidden>*</span>
                </label>
                <input
                  id={ids.city}
                  type="text"
                  autoComplete="address-level2"
                  autoCapitalize="words"
                  maxLength={60}
                  placeholder="e.g. Hyderabad, Vijayawada"
                  className="field-input"
                  aria-required="true"
                  aria-invalid={err("current_city") ? true : undefined}
                  aria-describedby={describedBy(ids.city, "current_city")}
                  {...register("current_city")}
                />
                <FieldError id={`${ids.city}-error`} message={err("current_city")} />
              </div>

              <button type="button" onClick={goToStep2} className="btn-primary group mt-2 w-full">
                Continue
                <ArrowRight aria-hidden className="h-[18px] w-[18px] transition-transform group-hover:translate-x-0.5" />
              </button>
            </motion.fieldset>
          ) : (
            <motion.fieldset
              key="step2"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.22 }}
              className="space-y-4"
              disabled={submitting}
            >
              <legend className="mb-4 flex w-full items-center justify-between gap-3">
                <h3 ref={stepHeadingRef} tabIndex={-1} className="text-lg font-semibold text-navy">
                  Tell us about your career.
                </h3>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="-mr-2 inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 text-sm font-medium text-muted hover:bg-navy/5 hover:text-navy"
                >
                  <ArrowLeft aria-hidden className="h-4 w-4" /> Back
                </button>
              </legend>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor={ids.qual} className="field-label">
                    Highest qualification <span className="text-teal" aria-hidden>*</span>
                  </label>
                  <select
                    id={ids.qual}
                    className="field-input"
                    aria-required="true"
                    aria-invalid={err("highest_qualification") ? true : undefined}
                    aria-describedby={describedBy(ids.qual, "highest_qualification")}
                    {...register("highest_qualification")}
                  >
                    <option value="">Select</option>
                    {formOptions.qualifications.map((q) => (
                      <option key={q} value={q}>
                        {q}
                      </option>
                    ))}
                  </select>
                  <FieldError id={`${ids.qual}-error`} message={err("highest_qualification")} />
                </div>
                <div>
                  <label htmlFor={ids.year} className="field-label">
                    Graduation year <span className="text-teal" aria-hidden>*</span>
                  </label>
                  <select
                    id={ids.year}
                    className="field-input"
                    aria-required="true"
                    aria-invalid={err("graduation_year") ? true : undefined}
                    aria-describedby={describedBy(ids.year, "graduation_year")}
                    {...register("graduation_year")}
                  >
                    <option value="">Select</option>
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <FieldError id={`${ids.year}-error`} message={err("graduation_year")} />
                </div>
              </div>

              <div>
                <label htmlFor={ids.emp} className="field-label">
                  Employment status <span className="text-teal" aria-hidden>*</span>
                </label>
                <select
                  id={ids.emp}
                  className="field-input"
                  aria-required="true"
                  aria-invalid={err("employment_status") ? true : undefined}
                  aria-describedby={describedBy(ids.emp, "employment_status")}
                  {...register("employment_status")}
                >
                  <option value="">Select</option>
                  {formOptions.employmentStatus.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
                <FieldError id={`${ids.emp}-error`} message={err("employment_status")} />
              </div>

              <div>
                <label htmlFor={ids.cat} className="field-label">
                  Preferred job category <span className="text-teal" aria-hidden>*</span>
                </label>
                <select
                  id={ids.cat}
                  className="field-input"
                  aria-required="true"
                  aria-invalid={err("preferred_job_category") ? true : undefined}
                  aria-describedby={describedBy(ids.cat, "preferred_job_category")}
                  {...register("preferred_job_category")}
                >
                  <option value="">Select</option>
                  {formOptions.jobCategories.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
                <FieldError id={`${ids.cat}-error`} message={err("preferred_job_category")} />
              </div>

              {/* Paid-service acknowledgement */}
              <div
                role="radiogroup"
                aria-labelledby={`${ids.paid}-q`}
                aria-describedby={err("paid_service_acknowledgement") ? `${ids.paid}-error` : undefined}
                aria-required="true"
                className="rounded-2xl border border-line bg-ivory/70 p-4"
              >
                <p id={`${ids.paid}-q`} className="text-[0.9375rem] font-medium leading-snug text-navy">
                  MyCareerBridge provides paid placement assistance. Would you like to understand the applicable service
                  fees and terms? <span className="text-teal" aria-hidden>*</span>
                </p>
                <div className="mt-3 grid gap-2">
                  {(["yes", "no"] as const).map((v) => {
                    const checked = paid === v;
                    return (
                      <label
                        key={v}
                        className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[0.9375rem] transition-colors ${
                          checked ? "border-teal bg-teal-50 text-navy" : "border-line bg-white text-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <input type="radio" value={v} className="peer sr-only" {...register("paid_service_acknowledgement")} />
                        <span
                          aria-hidden
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 peer-focus-visible:ring-4 peer-focus-visible:ring-teal/25 ${
                            checked ? "border-teal" : "border-slate-300"
                          }`}
                        >
                          {checked && <span className="h-2.5 w-2.5 rounded-full bg-teal" />}
                        </span>
                        {formOptions.paidAcknowledgement[v]}
                      </label>
                    );
                  })}
                </div>
                <FieldError id={`${ids.paid}-error`} message={err("paid_service_acknowledgement")} />
              </div>

              <AnimatePresence initial={false}>
                {declinedPaid && (
                  <motion.div
                    key="free-note"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div role="status" className="rounded-2xl border border-navy/10 bg-sage/70 p-4 text-[0.9375rem] leading-relaxed text-navy">
                      <p className="flex items-start gap-2 font-semibold">
                        <Info aria-hidden className="mt-0.5 h-[18px] w-[18px] shrink-0 text-teal" />
                        Thanks for being upfront.
                      </p>
                      <p className="mt-1.5 text-slate-700">
                        MyCareerBridge only offers <strong className="font-semibold text-navy">paid</strong> placement
                        assistance, so we may not be the right fit if you&apos;re looking for free support — and that&apos;s
                        completely fine. You don&apos;t need to submit anything.
                      </p>
                      <p className="mt-1.5 text-slate-700">
                        If you&apos;d simply like to hear the fees and terms first, with no obligation, you can change your answer.
                      </p>
                      <button
                        type="button"
                        onClick={() => setValue("paid_service_acknowledgement", "yes", { shouldValidate: true })}
                        className="btn-secondary mt-3 min-h-[44px] px-4 text-sm"
                      >
                        I&apos;d like to know the fees and terms
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Consent */}
              <div>
                <label htmlFor={ids.consent} className="flex cursor-pointer items-start gap-3 text-[0.875rem] leading-relaxed text-slate-700">
                  <input
                    id={ids.consent}
                    type="checkbox"
                    className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 accent-[#008F83]"
                    aria-required="true"
                    aria-invalid={err("contact_consent") ? true : undefined}
                    aria-describedby={describedBy(ids.consent, "contact_consent")}
                    {...register("contact_consent")}
                  />
                  <span>
                    I agree to be contacted regarding my enquiry and acknowledge the{" "}
                    <Link href="/privacy-policy" target="_blank" className="font-medium text-teal underline underline-offset-4">
                      Privacy Policy
                    </Link>
                    . <span className="text-teal" aria-hidden>*</span>
                  </span>
                </label>
                <FieldError id={`${ids.consent}-error`} message={err("contact_consent")} />
              </div>

              <div aria-live="polite" aria-atomic="true">
                {status === "error" && errorMessage && (
                  <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-[0.875rem] text-red-800">
                    <AlertCircle aria-hidden className="mt-0.5 h-[18px] w-[18px] shrink-0" />
                    <div>
                      <p className="font-semibold">We couldn&apos;t submit your enquiry. Please try again.</p>
                      {errorMessage !== "We couldn't submit your enquiry. Please try again." && <p className="mt-0.5">{errorMessage}</p>}
                      <p className="mt-1">
                        Or email{" "}
                        <a href={`mailto:${siteConfig.contact.email}`} className="font-medium underline underline-offset-2">
                          {siteConfig.contact.email}
                        </a>
                        .
                      </p>
                    </div>
                  </div>
                )}
                {duplicateNotice && (
                  <div role="status" className="rounded-xl border border-line bg-ivory p-3.5 text-[0.875rem] text-navy">
                    It looks like you&apos;ve already sent an enquiry with these details a few minutes ago. Our team will be in
                    touch — there&apos;s no need to submit again.
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting || declinedPaid}
                aria-disabled={submitting || declinedPaid}
                className="btn-primary group w-full"
              >
                {submitting ? (
                  <>
                    <Loader2 aria-hidden className="h-[18px] w-[18px] animate-spin" />
                    Submitting your enquiry...
                  </>
                ) : (
                  <>
                    Submit My Enquiry
                    <ArrowRight aria-hidden className="h-[18px] w-[18px] transition-transform group-hover:translate-x-0.5" />
                  </>
                )}
              </button>

              <p className="flex items-start gap-2 text-[0.8125rem] leading-relaxed text-muted">
                <LockKeyhole aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-teal" />
                <span>
                  Your details are used only to respond to your enquiry. We never ask for Aadhaar, PAN, bank details or
                  payments on this website.
                </span>
              </p>
            </motion.fieldset>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
}
