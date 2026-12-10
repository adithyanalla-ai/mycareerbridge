# MyCareerBridge — MNC Employment Placement Services Landing Page

A mobile-first, conversion-focused landing page for **MyCareerBridge**, built with Next.js (App Router), TypeScript,
Tailwind CSS and Framer Motion. Candidate enquiries go straight to Formspree, so you don't need a backend or database.

- **Form endpoint:** `https://formspree.io/f/mdezajgg` (used by default)
- **Hosting:** Vercel (with GitHub for source control)
- **Pages:** `/` · `/thank-you` · `/privacy-policy` · `/terms-and-conditions` · `/refund-policy`

---

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack build) · React 19 · TypeScript 5 |
| Styling | Tailwind CSS 3.4 · Poppins (self-hosted via `next/font/local`, so no build-time Google Fonts request) |
| Motion | Framer Motion 12 (respects `prefers-reduced-motion`) |
| Forms | React Hook Form 7 + Zod 4 · Formspree AJAX submission |
| Icons | Lucide React |
| Images | Pre-optimised WebP + `next/image` (AVIF/WebP delivery) |

`npm audit` reported 0 vulnerabilities on 10 Dec 2026.

---

## Quick start (local)

```bash
npm install
cp .env.example .env.local   # optional — the Formspree endpoint already has a default
npm run dev                  # http://localhost:3000
```

Other scripts:

```bash
npm run build      # production build (must pass before deploying)
npm run start      # serve the production build
npm run lint       # ESLint (flat config)
npm run typecheck  # TypeScript only
```

> **Local testing tip:** don't send test submissions to the live endpoint while developing. To test the error
> state, point `NEXT_PUBLIC_FORMSPREE_ENDPOINT` at a URL that doesn't exist in `.env.local`. To test success, do one
> authorised live test (see the launch checklist).

---

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_FORMSPREE_ENDPOINT` | No (defaults to `https://formspree.io/f/mdezajgg`) | Public form endpoint. It's a submission URL, not a secret. |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Production URL such as `https://www.yourdomain.in`. Used for canonical URLs, Open Graph, `sitemap.xml` and `robots.txt`. If it's empty, Vercel's own production URL is used, then `http://localhost:3000`. |
| `NEXT_PUBLIC_META_PIXEL_ID` | Optional | Meta Pixel ID (digits only). If empty, no pixel loads and no consent bar appears. |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional | GA4 ID (`G-XXXXXXXXXX`). If empty, GA is skipped. |

`NEXT_PUBLIC_*` values are built into the browser bundle at build time. **After you change any of them on Vercel,
redeploy.** Never put private Formspree account keys, Meta Conversions API tokens or any other secret in a
`NEXT_PUBLIC_` variable.

---

## Deploy: GitHub → Vercel

1. **Extract** `MyCareerBridge-Website.zip`.
2. **Push to GitHub:**
   ```bash
   cd mycareerbridge
   git init
   git add .
   git commit -m "MyCareerBridge landing page"
   git branch -M main
   git remote add origin https://github.com/<your-account>/mycareerbridge.git
   git push -u origin main
   ```
   `.gitignore` already excludes `node_modules`, `.next` and `.env*` files.
3. **Import the repo in Vercel:** vercel.com → *Add New… → Project* → choose the repository.
4. **Framework preset:** *Next.js*. Keep the default build settings (`npm run build`, output managed by Vercel).
5. **Environment variables:** add the optional ones from the table above. Set `NEXT_PUBLIC_SITE_URL` once you
   know your domain.
6. **Deploy.**
7. **Test the live eligibility form** with one authorised submission (see below).
8. **Check the submission arrived** in your Formspree dashboard and email.
9. **Add your production domain** (Vercel → Project → *Settings → Domains*), set `NEXT_PUBLIC_SITE_URL` to it, then redeploy.
10. **Test Meta Pixel events** (see below) before you run conversion-optimised ads.

There's no separate backend or server to host.

---

## Formspree setup

In the Formspree dashboard for form `mdezajgg`:

- **Notification email:** make sure it delivers to `mycareerbridge.in@gmail.com` (or your chosen inbox).
- **Allowed domains (recommended):** limit submissions to your production domain (plus your `*.vercel.app` preview
  domain while testing).
- **Spam protection:** the site sends Formspree's `_gotcha` honeypot field and uses its built-in spam filtering. If
  your plan supports it, you can turn on Formspree's reCAPTCHA or Turnstile. Note that Formspree's CAPTCHA for AJAX
  forms needs extra client-side setup, so check Formspree's current docs before enabling it. The site doesn't
  include a fake CAPTCHA.
- **Redirect:** not needed. The site handles success itself and moves to `/thank-you` **only** after Formspree
  returns a successful response.
- **Plan limits:** if you go over the monthly quota, Formspree rejects submissions. The form then shows an "enquiry
  service temporarily unavailable" message and keeps the visitor's details on the page. Watch your usage while ads
  are running.

### Fields sent with every enquiry

`full_name`, `mobile_number` (normalised to `+91 XXXXXXXXXX`), `current_city`, `highest_qualification`,
`graduation_year`, `employment_status`, `preferred_job_category`, `paid_service_acknowledgement`, `lead_type`,
`contact_consent`, `consent_timestamp`, `privacy_policy_version`, `submission_id`, `submitted_at` (ISO 8601 UTC),
`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `campaign_id`, `adset_id`, `ad_id`,
`landing_page_url`, `referrer`, `_subject` (= "New MyCareerBridge Candidate Enquiry"), `_gotcha`.

Attribution fields that weren't in the ad link are sent **empty**, never guessed. `landing_page_url` keeps only the
campaign parameters above, so click IDs such as `fbclid` are removed.

### Free-only enquiries

If a visitor chooses "No, I am looking for free placement assistance", the form explains that MyCareerBridge is a
paid service, lets them change their answer without pressure, and **doesn't submit**. Every submission you receive
has therefore acknowledged the paid service.

---

## Campaign tracking (UTM + Meta)

Use URL parameters in your Instagram and Facebook ads. In Meta Ads Manager → Ad → *URL parameters*:

```
utm_source={{site_source_name}}&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&utm_term={{adset.name}}&campaign_id={{campaign.id}}&adset_id={{adset.id}}&ad_id={{ad.id}}
```

These values are captured when the page loads and kept for the browser session (`sessionStorage`), across both form
steps. Values that are already stored are never overwritten with empty ones.

### Meta Pixel events

| Event | Type | When |
| --- | --- | --- |
| `PageView` | Standard | Page load, after consent |
| `ViewContent` | Standard | Once per page view, when "How It Works" or "Service Transparency" is meaningfully in view |
| `FormStart` | **Custom** (`trackCustom`) | The first time the visitor interacts with the form (once per session) |
| `Lead` | Standard | **Only** after Formspree confirms a successful submission, with `eventID` = the `submission_id` |

`Lead` is **not** sent for CTA clicks, finishing step 1, invalid or failed submissions, direct visits to
`/thank-you`, or refreshes of `/thank-you`. It's also de-duplicated per `eventID`. No candidate details are ever
sent to Meta or Google.

**Consent:** Meta Pixel and GA load only after the visitor taps **Allow** on a small, non-blocking cookie bar. The
bar appears only when a pixel or GA ID is configured. If they decline, nothing loads.

**Testing the pixel:** install the *Meta Pixel Helper* browser extension, or use Events Manager → *Test events*.
Open the site, accept cookies, scroll to How It Works, start the form, then make one authorised submission. You
should see `PageView`, `ViewContent`, `FormStart` (custom) and exactly one `Lead`.

**Conversions API:** not included, and not needed for launch. If you add it later, send events from a server-side
function that keeps the access token secret, and reuse `submission_id` as the `event_id` so Meta de-duplicates the
browser and server events.

---

## Where to edit things

| What | Where |
| --- | --- |
| Contact details, phone or WhatsApp (once verified), legal name, registration, address | `config/site.ts` → `contact`, `business` |
| Placement timeline text, or hide it completely | `config/site.ts` → `placement.showTimeline`, `timelineLabel`, `timelineNote` |
| Guarantee terms (eligibility, timeline start, candidate responsibilities) | `config/site.ts` → `placement.guarantee.*` |
| Fee and refund terms, refund processing time, liability clause | `config/site.ts` → `placement.fees`, `placement.refund`, `placement.legal` |
| Hero headline/support copy (current and guarantee variant) | `config/site.ts` → `hero` |
| **Switch on the guarantee wording** (hero variant, guarantee FAQs, Terms section) | set `placement.guarantee.approved: true` **and** `policiesVerified: true`; it only activates when every field in `missingGuaranteeInfo()` is supplied (`isGuaranteeActive()`) |
| Mark the policies as reviewed (removes the "draft" notices) | `config/site.ts` → `policiesVerified: true`, and update `policyVersion` / `policyLastUpdated` |
| Form options (qualifications, categories, etc.) | `config/site.ts` → `formOptions` |
| Validation rules | `lib/validation.ts` |
| Formspree submission and error handling | `lib/formspree.ts` |
| Pixel, GA and consent | `lib/tracking.ts`, `components/ConsentBanner.tsx` |
| Policy wording | `app/privacy-policy`, `app/terms-and-conditions`, `app/refund-policy` |

### Brand assets

- `public/brand/mycareerbridge-logo-original.jpg`: the supplied logo, untouched.
- `public/brand/mycareerbridge-logo.png` / `.webp`: the same logo with the background removed (transparent).
- `public/brand/mycareerbridge-logo-horizontal.png`: a horizontal lockup used in the header. It's made from the
  original symbol and wordmark pixels, side by side, so the wordmark stays readable at header height. **Please approve
  it.** If you'd rather show only the stacked original, change `variant` to `"stacked"` in `components/Logo.tsx` usage.
- `app/icon.png`, `app/apple-icon.png`, `app/favicon.ico`: generated from the original brand symbol.
- `public/images/*.webp`: the 11 supplied photographs, converted to WebP and compressed.
  `public/images/og-image.jpg` is a 1200×630 JPEG for reliable social previews.

All photographs are AI-generated illustrative scenes. The footer says so, and no image is presented as a real
candidate, placement or testimonial.

---

## Project structure

```
app/                      routes, metadata, sitemap.ts, robots.ts, icons, fonts
  thank-you/              confirmation page (no tracking, noindex)
  privacy-policy/ terms-and-conditions/ refund-policy/
components/               Header, Hero, ServiceOverview, JobSearch, Eligibility, EligibilityForm,
                          HowItWorks, ServiceTransparency, CorporateCareers, FAQ, FinalCTA, Footer,
                          MobileCTA, ConsentBanner, Logo, ParallaxImage, LegalPage, ui
config/site.ts            all business details and options
lib/                      formspree.ts, validation.ts, tracking.ts, attribution.ts, scroll.ts
qa/                       mobile-audit.cjs (Playwright, mocked Formspree)
public/images, public/brand
```

There is one enquiry form, in the hero (`#eligibility-form`). Every "Check My Eligibility" button on the page jumps to
it, so you never get duplicate forms or duplicate submissions.

### In-page navigation and stacking

- Section anchors: `#home`, `#eligibility`, `#eligibility-form`, `#how-it-works`, `#service-transparency`, `#faq`.
  (Older links using `#enquiry`, `#faqs` or `#transparency` no longer exist — update any ads or emails that use them.)
- Links and CTAs are plain `<a href="#id">` anchors. Smooth scrolling is CSS (`scroll-behavior`, only when the
  visitor has not asked for reduced motion) and the sticky-header offset is `scroll-margin-top` (`.anchor-*` classes in
  `globals.css`). Do **not** add `history.replaceState`/`scrollTo` scroll code: Next.js treats `replaceState` as a
  navigation and resets the scroll to the top.
- Stacking scale (`tailwind.config.ts` → `zIndex`): page content `auto` < sticky CTA `z-cta` (30) < menu backdrop
  `z-backdrop` (40) < header + mobile menu `z-header` (50) < cookie bar `z-banner` (60) < skip link `z-skip`.
  Decorative layers must carry `pointer-events-none`.

### Automated mobile audit

`qa/mobile-audit.cjs` is a Playwright script (Playwright is not a project dependency) covering the mobile menu, every
CTA, sticky CTA, FAQ, anchors, touch-target sizes, overlay hit-testing and the full two-step form with **mocked**
Formspree responses. Run it against a production build:

```bash
npm run build && npx next start -p 3100
BASE_URL=http://localhost:3100 node qa/mobile-audit.cjs
```

---

## Production launch checklist

**Business details (required before launch)**
- [ ] Confirm that "Up to 45-day placement process" matches your written service terms. If not, set `placement.showTimeline: false`.
- [ ] Add your verified legal or business name, registration (GSTIN/CIN/Udyam) and address to `config/site.ts`, if applicable.
- [ ] Prepare your written fee schedule, service agreement and refund terms. Candidates get these **before** they pay.
- [ ] Finish every amber "To be confirmed" item in the three policy pages: retention period, grievance contact,
      email provider. Terms/Refund pages read their content from `placement.*` (refund conditions, refund processing time, liability and governing law). Ideally have a lawyer review them. Then set
      `policiesVerified: true`.
- [ ] Add a phone or WhatsApp number only after it's verified (`contact.phone`, `contact.whatsappNumber`).
- [ ] Approve the horizontal header logo lockup, or switch to the stacked original.

**Deployment**
- [ ] Deploy to Vercel. `npm run build` must pass.
- [ ] Connect your domain and set `NEXT_PUBLIC_SITE_URL`, then redeploy.
- [ ] Check `https://yourdomain/sitemap.xml` and `/robots.txt` show the right domain.
- [ ] Check the social preview with Meta's Sharing Debugger (developers.facebook.com/tools/debug).

**Form (one authorised live test)**
- [ ] Submit one real test enquiry yourself, with your own details marked "TEST", from a phone on the live site.
- [ ] Confirm it appears in the Formspree dashboard and the notification email, with all the fields listed above.
- [ ] Open the site from a link containing UTM parameters, submit again, and confirm the UTM values arrive.
- [ ] Delete the test submissions in Formspree.
- [ ] Set Formspree's allowed domains, and check your plan's monthly limit.

**Tracking**
- [ ] Add `NEXT_PUBLIC_META_PIXEL_ID` (and optionally GA), then redeploy.
- [ ] In Events Manager → Test events, check `PageView`, `ViewContent`, `FormStart` and **exactly one** `Lead` per
      real submission. Check that refreshing `/thank-you` doesn't add a `Lead`.
- [ ] Only then set up the `Lead` event as the conversion goal for website-conversion ad campaigns.

**Quality**
- [ ] Open the site inside the Instagram and Facebook in-app browsers (tap your own ad or a link in your bio).
- [ ] Run Lighthouse (mobile) on the live URL. Targets: Performance > 90, LCP < 2.5 s, CLS < 0.1, INP < 200 ms.
      These are targets, not guarantees.

---

## What was tested before delivery

Automated browser tests ran against the production build at 320, 375, 390, 768 and 1440 px, with the Formspree
endpoint **mocked**. No live submissions were sent. They covered:

- required-field and Indian mobile validation (including `+91 98765-43210` style input), step navigation, and data
  kept between the two steps;
- the free-only path, which blocks submission and offers a no-pressure way to reconsider;
- HTTP 500 and 429 responses, which show the right messages, keep the form values and leave no `Lead`;
- the loading state, double-click protection (exactly one request), and moving to `/thank-you` only on success;
- the request: exact endpoint, `POST`, `Accept: application/json`, all named fields, UTM and Meta IDs captured,
  empty values not invented, and `fbclid` removed;
- consent: the pixel only loads after Allow, `FormStart` fires once, exactly one `Lead` is sent with
  `eventID = submission_id` and no personal data, and refreshing or directly visiting `/thank-you` sends no `Lead`;
- nav links, every CTA scrolling to the form, the mobile sticky CTA hiding near the form and the footer, keyboard
  use of the FAQ accordion, the policy pages, and no horizontal scrolling at any width.

Not tested here: real Instagram/Facebook in-app browsers, real Formspree delivery, and Lighthouse on the live
domain. These need the deployed site, so they're in the checklist above.
