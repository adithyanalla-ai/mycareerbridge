/**
 * MyCareerBridge — automated mobile interaction audit (Playwright, Chromium engine).
 *
 *   npm run build && npx next start -p 3100     # in one terminal
 *   BASE_URL=http://localhost:3100 node qa/mobile-audit.cjs
 *
 * Needs `playwright` (+ a Chromium build) available to Node — it is NOT a project dependency.
 * Formspree is ALWAYS mocked with page.route(): this script never contacts the live endpoint.
 *
 * NOTE: these are EMULATION tests (Chromium with device metrics, touch events and a spoofed
 * User-Agent). They are not a substitute for physical iOS Safari / Android / in-app browsers.
 * Set PIXEL=1 (against a build made with NEXT_PUBLIC_META_PIXEL_ID set) to run ONLY the Lead-tracking checks.
 */
const { chromium } = require("playwright");

const BASE = process.env.BASE_URL || "http://localhost:3100";
const PIXEL = process.env.PIXEL === "1";
const FORMSPREE = "https://formspree.io/f/mdezajgg";

const WIDTHS = [320, 360, 375, 390, 393, 414, 430, 768, 1024, 1440];
const UAS = {
  "Android Chrome": "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
  "iOS Safari": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  "Instagram in-app": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 330.0.0.0.0",
  "Facebook in-app": "Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/460.0.0.0;]",
  "Samsung Internet": "Mozilla/5.0 (Linux; Android 14; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36",
  "Edge (Android)": "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36 EdgA/126.0.0.0",
  "Desktop Chrome": null,
  "Desktop Edge": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0",
};

const results = [];
let current = "";
const check = (name, ok, detail = "") => {
  results.push({ scope: current, name, ok: !!ok, detail });
  if (!ok) console.log(`  ✗ [${current}] ${name} ${detail}`);
};

const HEADER_OK = (top, desktop) => top >= (desktop ? 70 : 56) && top <= (desktop ? 140 : 130);

async function newPage(browser, { width, height = 800, ua, touch, route }) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    deviceScaleFactor: touch ? 2 : 1,
    ...(ua ? { userAgent: ua } : {}),
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && errors.push(`${m.type()}: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  const posts = [];
  await page.route("**/formspree.io/**", async (r) => {
    const req = r.request();
    if (req.method() === "POST") posts.push(req.postData() || "");
    await (route ? route(r) : r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) }));
  });
  // never let tests reach third-party trackers
  await page.route("**/connect.facebook.net/**", (r) => r.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
  return { ctx, page, errors, posts };
}

const act = (page, touch) => ({
  tap: (sel) => (touch ? page.locator(sel).first().tap() : page.locator(sel).first().click()),
  tapLoc: (loc) => (touch ? loc.tap() : loc.click()),
});

async function pageHealth(page, errors, width) {
  const info = await page.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
    const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
    const hrefs = [...document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute("href"));
    const broken = hrefs.filter((h) => h === "#" || !document.getElementById(h.slice(1)));
    const required = ["home", "eligibility", "eligibility-form", "how-it-works", "service-transparency", "faq"];
    const missing = required.filter((id) => !document.getElementById(id));
    const emptyHref = [...document.querySelectorAll("a")].filter((a) => !a.getAttribute("href") || a.getAttribute("href") === "#").length;
    return { dup, broken, missing, emptyHref, sw: document.documentElement.scrollWidth, iw: innerWidth };
  });
  check(`no horizontal overflow @${width}`, info.sw <= info.iw, `scrollWidth ${info.sw} > ${info.iw}`);
  check("no duplicate ids", info.dup.length === 0, info.dup.join(","));
  check("all #hash links resolve", info.broken.length === 0, info.broken.join(","));
  check("required section ids exist", info.missing.length === 0, info.missing.join(","));
  check("no empty/placeholder href", info.emptyHref === 0);
  check("no console errors/warnings", errors.length === 0, errors.slice(0, 3).join(" | "));
}

/** Any visible fixed element covering most of the viewport = a blocking overlay. */
async function noBlockingOverlay(page, label) {
  const bad = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll("body *")) {
      const cs = getComputedStyle(el);
      if (cs.position !== "fixed" || cs.display === "none" || cs.visibility === "hidden" || cs.pointerEvents === "none") continue;
      const r = el.getBoundingClientRect();
      if (r.width * r.height > innerWidth * innerHeight * 0.4) out.push(el.tagName + "." + String(el.className).slice(0, 40));
    }
    return out;
  });
  check(`no blocking overlay (${label})`, bad.length === 0, bad.join(","));
}

async function menuTests(page, touch, width) {
  const t = act(page, touch);
  const btn = page.locator('button[aria-controls="mobile-menu"]');
  const state = () =>
    page.evaluate(() => ({
      open: !!document.getElementById("mobile-menu"),
      overflow: document.documentElement.style.overflow,
      expanded: document.querySelector('button[aria-controls="mobile-menu"]').getAttribute("aria-expanded"),
      backdrop: !!document.querySelector(".z-backdrop"),
      y: Math.round(scrollY),
    }));

  await noBlockingOverlay(page, "menu closed at load");
  check("hamburger has aria-controls + aria-expanded=false", (await btn.getAttribute("aria-expanded")) === "false" && (await btn.getAttribute("aria-controls")) === "mobile-menu");
  await t.tapLoc(btn); // ONE tap
  await page.waitForTimeout(350);
  let s = await state();
  check("single tap opens menu", s.open && s.expanded === "true");
  check("page scroll locked while open", s.overflow === "hidden");
  const topEl = await page.evaluate(() => {
    const l = document.querySelector("#mobile-menu a");
    const r = l.getBoundingClientRect();
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return l.contains(hit);
  });
  check("menu links are the topmost element (above page)", topEl);

  await t.tapLoc(btn); // close button (same control, now "Close menu")
  await page.waitForTimeout(200);
  s = await state();
  check("close button closes immediately", !s.open && s.expanded === "false" && s.overflow === "" && !s.backdrop);

  // Escape
  await t.tapLoc(btn);
  await page.waitForTimeout(250);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(150);
  s = await state();
  check("Escape closes menu + restores scroll", !s.open && s.overflow === "");

  // tap outside (page area under the header)
  await t.tapLoc(btn);
  await page.waitForTimeout(250);
  await page.touchscreen?.tap && touch ? await page.touchscreen.tap(width / 2, 780) : await page.mouse.click(width / 2, 780);
  await page.waitForTimeout(200);
  s = await state();
  check("tap outside closes menu", !s.open && s.overflow === "" && !s.backdrop);
  await noBlockingOverlay(page, "after close");

  // each link navigates + closes + restores scrolling
  for (const [label, id] of [["How It Works", "how-it-works"], ["Eligibility", "eligibility"], ["FAQs", "faq"]]) {
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await t.tapLoc(btn);
    await page.waitForTimeout(250);
    await t.tapLoc(page.locator(`#mobile-menu >> text="${label}"`));
    await page.waitForTimeout(1600);
    s = await state();
    const top = await page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id);
    check(`menu "${label}" → #${id} (top=${top}) & closes`, !s.open && s.overflow === "" && top >= 0 && top <= 90, `top=${top} open=${s.open}`);
    check(`hash is #${id}`, (await page.evaluate(() => location.hash)) === `#${id}`);
  }
  // menu CTA
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await t.tapLoc(btn);
  await page.waitForTimeout(250);
  await t.tapLoc(page.locator("#mobile-menu a:has-text('Check My Eligibility')"));
  await page.waitForTimeout(1600);
  s = await state();
  const ft = await page.evaluate(() => Math.round(document.getElementById("eligibility-form").getBoundingClientRect().top));
  check(`menu CTA → #eligibility-form (top=${ft}) & closes`, !s.open && HEADER_OK(ft, false), `top=${ft}`);
  await noBlockingOverlay(page, "after menu CTA");
}

async function ctaTests(page, touch, desktop) {
  const t = act(page, touch);
  const labels = ["Check My Eligibility", "Explore Your Next Step", "Start With an Eligibility Check"];
  for (const label of labels) {
    const loc = page.locator(`main a:has-text("${label}")`).first();
    const n = await page.locator(`main a:has-text("${label}")`).count();
    check(`CTA "${label}" present`, n > 0);
    if (!n) continue;
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await loc.scrollIntoViewIfNeeded();
    // Make sure it is not covered by anything
    const covered = await loc.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return !el.contains(hit);
    });
    check(`CTA "${label}" not covered by another element`, !covered);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" })); // start far from the form for the "Final" ones
    await loc.scrollIntoViewIfNeeded();
    await t.tapLoc(loc);
    await page.waitForTimeout(1700);
    const top = await page.evaluate(() => Math.round(document.getElementById("eligibility-form").getBoundingClientRect().top));
    check(`CTA "${label}" → form beneath header (top=${top})`, HEADER_OK(top, desktop), `top=${top}`);
  }
  // How It Works hero secondary (≥ sm only by design)
  const hiw = page.locator('section a:has-text("How It Works")').first();
  if (await hiw.isVisible()) {
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await t.tapLoc(hiw);
    await page.waitForTimeout(1600);
    const top = await page.evaluate(() => Math.round(document.getElementById("how-it-works").getBoundingClientRect().top));
    check(`hero "How It Works" → #how-it-works (top=${top})`, top >= 0 && top <= 110, `top=${top}`);
  }
  // Final CTA block
  const fin = page.locator('main a:has-text("Check My Eligibility")').last();
  await fin.scrollIntoViewIfNeeded();
  await t.tapLoc(fin);
  await page.waitForTimeout(1700);
  const top2 = await page.evaluate(() => Math.round(document.getElementById("eligibility-form").getBoundingClientRect().top));
  check(`Final "Check My Eligibility" → form (top=${top2})`, HEADER_OK(top2, desktop), `top=${top2}`);
}

async function desktopNav(page) {
  for (const [label, id] of [["How It Works", "how-it-works"], ["Eligibility", "eligibility"], ["FAQs", "faq"]]) {
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.locator(`header nav[aria-label="Primary"] >> text="${label}"`).click();
    await page.waitForTimeout(1500);
    const top = await page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id);
    check(`desktop nav "${label}" → #${id} (top=${top})`, top >= 0 && top <= 100, `top=${top}`);
  }
  // headings not hidden under the sticky header
  const h = await page.evaluate(() => Math.round(document.querySelector("#faq h2").getBoundingClientRect().top));
  check("FAQ heading clear of header", h >= 84, `h2 top=${h}`);
}

async function stickyCtaTests(page, touch) {
  const t = act(page, touch);
  const cta = () => page.locator('a.btn-primary.fixed, div.fixed a:has-text("Check My Eligibility")').first();
  const visible = () => page.evaluate(() => !!document.querySelector("div.z-cta a"));
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(300);
  check("sticky CTA hidden at top", !(await visible()));
  await page.evaluate(() => scrollTo({ top: document.getElementById("how-it-works").offsetTop + 400, behavior: "instant" }));
  await page.waitForTimeout(700);
  check("sticky CTA visible mid-page", await visible());
  // safe area padding present
  const pad = await page.evaluate(() => getComputedStyle(document.querySelector("div.z-cta")).paddingBottom);
  check("sticky CTA uses safe-area padding", parseFloat(pad) >= 12, pad);
  // menu open hides it
  await t.tap('button[aria-controls="mobile-menu"]');
  await page.waitForTimeout(700);
  check("sticky CTA hidden while menu open", !(await visible()));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
  check("sticky CTA returns after menu closes", await visible());
  // tapping it scrolls to the form (hides there)
  await t.tapLoc(cta());
  await page.waitForTimeout(1800);
  const top = await page.evaluate(() => Math.round(document.getElementById("eligibility-form").getBoundingClientRect().top));
  check(`sticky CTA → form beneath header (top=${top})`, HEADER_OK(top, false), `top=${top}`);
  check("sticky CTA hidden while form visible", !(await visible()));
  check("sticky CTA did not trigger form step/submit/validation", (await page.locator("text=Step 1 of 2").count()) === 1 && (await page.locator(".field-error").count()) === 0);
  // footer hides it
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(700);
  check("sticky CTA hidden at footer", !(await visible()));
  // keyboard: focusing a field hides it
  await page.evaluate(() => scrollTo({ top: document.getElementById("how-it-works").offsetTop + 400, behavior: "instant" }));
  await page.waitForTimeout(600);
  check("sticky CTA visible again after leaving footer", await visible());
}

async function faqTests(page, touch) {
  const t = act(page, touch);
  const btns = page.locator("#faq button[aria-expanded]");
  const n = await btns.count();
  check("FAQ accordion has its buttons (>=10)", n >= 10, `n=${n}`);
  await btns.nth(3).scrollIntoViewIfNeeded();
  const before = await btns.nth(3).getAttribute("aria-expanded");
  await t.tapLoc(btns.nth(3));
  await page.waitForTimeout(450);
  check("FAQ item opens on a single tap", before === "false" && (await btns.nth(3).getAttribute("aria-expanded")) === "true");
  check("FAQ previously open item closed", (await btns.nth(0).getAttribute("aria-expanded")) === "false");
  await t.tapLoc(btns.nth(3));
  await page.waitForTimeout(450);
  check("FAQ item closes on tap", (await btns.nth(3).getAttribute("aria-expanded")) === "false");
  // mailto + instagram
  const mail = await page.locator('#faq a[href^="mailto:"]').count();
  check("FAQ email link is mailto:", mail >= 1);
  const ig = await page.locator('footer a[href*="instagram.com"]').first().getAttribute("target");
  check("Instagram link opens externally w/ rel", ig === "_blank" && (await page.locator('footer a[href*="instagram.com"]').first().getAttribute("rel")).includes("noopener"));
}

async function fillStep1(page, t, { name = "Test Candidate", mobile = "9876543210", city = "Hyderabad" } = {}) {
  await page.getByLabel(/Full name/).fill(name);
  await page.getByLabel(/Mobile number/).fill(mobile);
  await page.getByLabel(/Current city/).fill(city);
}
async function fillStep2(page, t, { consent = true } = {}) {
  await page.getByLabel(/Highest qualification/).selectOption("B.Tech / B.E.");
  await page.getByLabel(/Graduation year/).selectOption({ index: 5 });
  await page.getByLabel(/Employment status/).selectOption("Fresher");
  await page.getByLabel(/Preferred job category/).selectOption("IT / Software");
  await t.tapLoc(page.getByText("Yes, I would like to know more."));
  if (consent) await t.tapLoc(page.getByLabel(/I agree to be contacted/));
}

async function formTests(browser, { width, ua, touch }) {
  // ---- validation, step nav, preservation, error + retry, duplicate-submit guard, success ----
  let attempts = 0;
  const { ctx, page, errors, posts } = await newPage(browser, {
    width, ua, touch,
    route: async (r) => {
      attempts++;
      await new Promise((res) => setTimeout(res, 700)); // visible loading state
      if (attempts === 1) return r.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ error: "boom" }) });
      return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
    },
  });
  const t = act(page, touch);
  await page.goto(`${BASE}/?utm_source=ig&utm_medium=paid&utm_campaign=qa&utm_content=c1&utm_term=t1&campaign_id=11&adset_id=22&ad_id=33`, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await page.locator("#eligibility-form").scrollIntoViewIfNeeded();

  // all inputs focusable
  for (const re of [/Full name/, /Mobile number/, /Current city/]) {
    await t.tapLoc(page.getByLabel(re));
    check(`field ${re} receives focus`, await page.getByLabel(re).evaluate((e) => document.activeElement === e));
  }
  // mobile keyboard hints
  check("mobile field: type=tel + inputmode=numeric + 16px font", await page.getByLabel(/Mobile number/).evaluate((e) => e.type === "tel" && e.inputMode === "numeric" && parseFloat(getComputedStyle(e).fontSize) >= 16));

  // Continue with empty step 1 → errors visible, stays on step 1
  await t.tapLoc(page.getByRole("button", { name: /^Continue/ }));
  await page.waitForTimeout(500);
  check("Continue validates step 1 (errors visible, stays on step 1)", (await page.locator(".field-error").count()) >= 3 && (await page.locator("text=Step 1 of 2").count()) === 1);
  const errBox = await page.locator(".field-error").first().boundingBox();
  check("validation message is on screen & below header", errBox && errBox.y >= 60 && errBox.y < (await page.evaluate(() => innerHeight)), JSON.stringify(errBox));
  const focusedFirst = await page.getByLabel(/Full name/).evaluate((e) => document.activeElement === e);
  check("first invalid field focused", focusedFirst);
  const fieldTop = await page.getByLabel(/Full name/).evaluate((e) => Math.round(e.getBoundingClientRect().top));
  check(`focused field not hidden under sticky header (top=${fieldTop})`, fieldTop >= 68, `top=${fieldTop}`);

  await fillStep1(page, t);
  await t.tapLoc(page.getByRole("button", { name: /^Continue/ }));
  await page.waitForTimeout(700);
  check("Continue → step 2", (await page.locator("text=Step 2 of 2").count()) === 1);
  // Back keeps values
  await t.tapLoc(page.getByRole("button", { name: /Back/ }));
  await page.waitForTimeout(600);
  check("Back → step 1 keeps entered details", (await page.getByLabel(/Full name/).inputValue()) === "Test Candidate" && (await page.getByLabel(/Mobile number/).inputValue()) === "9876543210" && (await page.getByLabel(/Current city/).inputValue()) === "Hyderabad");
  await t.tapLoc(page.getByRole("button", { name: /^Continue/ }));
  await page.waitForTimeout(700);

  // submit empty step 2 → errors
  await t.tapLoc(page.getByRole("button", { name: /Submit My Enquiry/ }));
  await page.waitForTimeout(500);
  check("empty step 2 submit shows validation errors, no request", (await page.locator(".field-error").count()) >= 4 && posts.length === 0);

  // dropdowns & ack & consent
  await fillStep2(page, t, { consent: false });
  check("dropdowns accept selection", (await page.getByLabel(/Highest qualification/).inputValue()) === "B.Tech / B.E.");
  check("paid-service radio selectable", await page.locator('input[type=radio][value=yes]').isChecked());
  // 'No' path disables submit + offers a way back
  await t.tapLoc(page.getByText("No, I am looking for free placement assistance."));
  await page.waitForTimeout(400);
  check("declining paid service disables submit & shows note", (await page.getByRole("button", { name: /Submit My Enquiry/ }).isDisabled()) && (await page.locator("text=Thanks for being upfront").count()) === 1);
  await t.tapLoc(page.getByRole("button", { name: /like to know the fees and terms/ }));
  await page.waitForTimeout(300);
  check("'change answer' button re-selects Yes", await page.locator('input[type=radio][value=yes]').isChecked());
  // consent missing
  await t.tapLoc(page.getByRole("button", { name: /Submit My Enquiry/ }));
  await page.waitForTimeout(400);
  check("missing consent blocks submit with message", (await page.locator("text=Please agree to be contacted").count()) === 1 && posts.length === 0);
  await t.tapLoc(page.getByLabel(/I agree to be contacted/));
  check("consent checkbox toggles on tap", await page.getByLabel(/I agree to be contacted/).isChecked());

  // attempt 1 → 500: error shown, details preserved, still on step 2
  const submit = page.getByRole("button", { name: /Submit My Enquiry/ });
  await t.tapLoc(submit);
  await page.waitForTimeout(250);
  const loading = page.getByRole("button", { name: /Submitting/ });
  check("loading state shown & button disabled", (await loading.count()) === 1 && (await loading.isDisabled()));
  // hammer the button while loading — must not create duplicate requests
  await loading.click({ force: true, timeout: 500 }).catch(() => {});
  await page.waitForTimeout(1200);
  check("failed submission shows error, stays on page", (await page.locator("text=We couldn't submit your enquiry").count()) >= 1 && new URL(page.url()).pathname === "/");
  check("failed submission preserved entered details", (await page.getByLabel(/Highest qualification/).inputValue()) === "B.Tech / B.E." && (await page.getByLabel(/I agree to be contacted/).isChecked()));
  check("only ONE request sent despite repeated taps", posts.length === 1, `posts=${posts.length}`);

  // retry → success → /thank-you
  await t.tapLoc(page.getByRole("button", { name: /Submit My Enquiry/ }));
  await page.waitForURL("**/thank-you", { timeout: 8000 }).catch(() => {});
  check("success redirects to /thank-you", new URL(page.url()).pathname === "/thank-you");
  check("exactly two requests total (1 failed + 1 ok)", posts.length === 2, `posts=${posts.length}`);

  // payload integrity
  const body = posts[1] || "";
  const need = ["full_name", "mobile_number", "current_city", "highest_qualification", "graduation_year", "employment_status", "preferred_job_category", "paid_service_acknowledgement", "contact_consent", "consent_timestamp", "privacy_policy_version", "submission_id", "submitted_at", "landing_page_url", "referrer", "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "campaign_id", "adset_id", "ad_id", "_gotcha", "_subject", "lead_type"];
  const missing = need.filter((k) => !body.includes(`name="${k}"`));
  check("payload has every candidate/consent/UTM field", missing.length === 0, missing.join(","));
  check("payload carries UTM values", /name="utm_source"\r\n\r\nig/.test(body) && /name="ad_id"\r\n\r\n33/.test(body));

  // thank-you page buttons
  check("thank-you: Return to Homepage is a link to /", (await page.locator('a:has-text("Return to Homepage")').getAttribute("href")) === "/");
  await t.tapLoc(page.locator('a:has-text("Return to Homepage")'));
  await page.waitForURL(`${BASE}/`, { timeout: 5000 }).catch(() => {});
  check("Return to Homepage navigates home", new URL(page.url()).pathname === "/");
  // the deliberately mocked HTTP 500 is logged by the browser itself; anything else is a real error
  const realErrors = errors.filter((e) => !/status of 500/.test(e));
  check("no console errors during form flow", realErrors.length === 0, realErrors.slice(0, 3).join(" | "));
  await ctx.close();

}

/** Needs a build with NEXT_PUBLIC_META_PIXEL_ID set (PIXEL=1). fbevents.js is stubbed — nothing reaches Meta. */
async function pixelTests(browser) {
  const width = 390;
  for (const outcome of ["fail", "ok"]) {
    const r = await newPage(browser, {
      width, ua: UAS["Android Chrome"], touch: true,
      route: (rt) => rt.fulfill({ status: outcome === "ok" ? 200 : 500, contentType: "application/json", body: JSON.stringify(outcome === "ok" ? { ok: true } : { error: "x" }) }),
    });
    const tt = act(r.page, true);
    await r.page.addInitScript(() => localStorage.setItem("mcb_consent_v1", "granted"));
    await r.page.goto(BASE, { waitUntil: "networkidle" });
    const leadCount = () => r.page.evaluate(() => (window.fbq?.queue || []).filter((a) => a[1] === "Lead").length);
    check(`Pixel loaded (${outcome})`, await r.page.evaluate(() => typeof window.fbq === "function"));
    await r.page.locator("#eligibility-form").scrollIntoViewIfNeeded();
    await fillStep1(r.page, tt);
    await tt.tapLoc(r.page.getByRole("button", { name: /^Continue/ }));
    await r.page.waitForTimeout(600);
    await fillStep2(r.page, tt);
    check("Pixel: no Lead before submit", (await leadCount()) === 0);
    await tt.tapLoc(r.page.getByRole("button", { name: /Submit My Enquiry/ }));
    if (outcome === "ok") await r.page.waitForURL("**/thank-you", { timeout: 8000 });
    else await r.page.waitForTimeout(1500);
    await r.page.waitForTimeout(600);
    if (outcome === "fail") check("Pixel: NO Lead after failed submission", (await leadCount()) === 0);
    else {
      check("Pixel: exactly ONE Lead after confirmed success (client-side redirect)", (await leadCount()) === 1, `leads=${await leadCount()}`);
      const ev = await r.page.evaluate(() => (window.fbq.queue || []).find((a) => a[1] === "Lead"));
      check("Pixel: Lead carries a unique eventID and no candidate data", !!ev[3]?.eventID && !JSON.stringify(ev).includes("Test Candidate") && !JSON.stringify(ev).includes("9876543210"));
    }
    await r.ctx.close();
  }
  // visiting / refreshing /thank-you directly never creates a conversion
  const r = await newPage(browser, { width, ua: UAS["Android Chrome"], touch: true });
  await r.page.addInitScript(() => localStorage.setItem("mcb_consent_v1", "granted"));
  await r.page.goto(`${BASE}/thank-you`, { waitUntil: "networkidle" });
  await r.page.reload({ waitUntil: "networkidle" });
  check("Pixel: /thank-you visit/refresh fires NO Lead", (await r.page.evaluate(() => (window.fbq?.queue || []).filter((a) => a[1] === "Lead").length)) === 0);
  await r.ctx.close();
}

async function touchTargets(page, label) {
  const small = await page.evaluate(() => {
    const out = [];
    const sel = "a[href], button, input:not([type=hidden]):not(.sr-only), select, summary, [role=button]";
    for (const el of document.querySelectorAll(sel)) {
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) continue;
      if (el.closest(".hp-field") || el.closest(".sr-only") || el.classList.contains("sr-only") || el.type === "radio") continue;
      if (el.id === "" && el.matches("a") && el.closest("p, li") && cs.display === "inline" && el.closest("p")) continue; // inline text links (WCAG 2.5.8 exception)
      if (r.height < 44 || r.width < 44) out.push(`${el.tagName.toLowerCase()}:"${(el.textContent || el.getAttribute("aria-label") || el.type || "").trim().slice(0, 28)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
    }
    return out;
  });
  check(`touch targets ≥44px (${label})`, small.length === 0, small.slice(0, 6).join("; "));
}

async function interactiveNotBlocked(page, label) {
  const blocked = await page.evaluate(async () => {
    const out = [];
    const els = [...document.querySelectorAll("main a[href], main button, footer a[href]")].filter((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden" && !e.closest(".hp-field") && !e.closest("[aria-hidden=true]");
    });
    for (const el of els) {
      el.scrollIntoView({ block: "center", behavior: "instant" });
      await new Promise((r) => requestAnimationFrame(() => r()));
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const hit = document.elementFromPoint(Math.min(Math.max(r.x + r.width / 2, 1), innerWidth - 1), Math.min(Math.max(r.y + r.height / 2, 1), innerHeight - 1));
      if (!(el === hit || el.contains(hit))) out.push(`${el.tagName.toLowerCase()}:"${(el.textContent || "").trim().slice(0, 24)}" blocked by ${hit && hit.tagName}.${String(hit && hit.className).slice(0, 30)}`);
    }
    return out;
  });
  check(`every link/button is hit-testable, nothing covers it (${label})`, blocked.length === 0, blocked.slice(0, 4).join("; "));
}

(async () => {
  const browser = await chromium.launch();
  const started = Date.now();

  if (PIXEL) {
    current = "meta-pixel";
    console.log(`\n== ${current}`);
    await pixelTests(browser);
    await browser.close();
    const failed = results.filter((r) => !r.ok);
    console.log(`\n${results.length - failed.length}/${results.length} pixel checks passed`);
    failed.forEach((f) => console.log(` - ${f.name} ${f.detail}`));
    process.exit(failed.length ? 1 : 0);
  }

  // 1) viewport matrix
  for (const width of WIDTHS) {
    const touch = width < 1024;
    current = `${width}px ${touch ? "touch" : "desktop"}`;
    console.log(`\n== ${current}`);
    const { ctx, page, errors } = await newPage(browser, { width, ua: touch ? UAS["Android Chrome"] : null, touch });
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(500);
    await pageHealth(page, errors, width);
    if (touch) {
      await menuTests(page, true, width);
      await ctaTests(page, true, false);
      await stickyCtaTests(page, true);
    } else {
      await desktopNav(page);
      await ctaTests(page, false, true);
      check("hamburger hidden on desktop", !(await page.locator('button[aria-controls="mobile-menu"]').isVisible()));
    }
    await faqTests(page, touch);
    await interactiveNotBlocked(page, `${width}px`);
    if (touch) await touchTargets(page, `${width}px`);
    await ctx.close();
  }

  // 2) form flow at representative widths
  for (const width of [320, 390, 768, 1440]) {
    current = `form @${width}px`;
    console.log(`\n== ${current}`);
    await formTests(browser, { width, ua: width < 1024 ? UAS["Android Chrome"] : null, touch: width < 1024 });
  }

  // 3) browser User-Agent matrix (emulated UA strings only)
  for (const [name, ua] of Object.entries(UAS)) {
    const touch = !name.startsWith("Desktop");
    current = `UA: ${name} (emulated)`;
    console.log(`\n== ${current}`);
    const { ctx, page, errors } = await newPage(browser, { width: touch ? 390 : 1280, ua, touch });
    await page.goto(BASE, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    await pageHealth(page, errors, touch ? 390 : 1280);
    if (touch) await menuTests(page, true, 390);
    else await desktopNav(page);
    await ctaTests(page, touch, !touch);
    await ctx.close();
  }

  // 4) reduced motion: scroll still lands correctly, instantly
  current = "reduced-motion";
  console.log(`\n== ${current}`);
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto(BASE, { waitUntil: "networkidle" });
    check("html scroll-behavior is auto under reduced motion", (await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)) === "auto");
    await page.locator('main a:has-text("Check My Eligibility")').first().tap();
    await page.waitForTimeout(250);
    const top = await page.evaluate(() => Math.round(document.getElementById("eligibility-form").getBoundingClientRect().top));
    check(`reduced-motion jump lands under header (top=${top})`, HEADER_OK(top, false));
    await ctx.close();
    const c2 = await browser.newContext({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });
    const p2 = await c2.newPage();
    await p2.goto(BASE, { waitUntil: "networkidle" });
    check("html scroll-behavior is smooth by default", (await p2.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)) === "smooth");
    await c2.close();
  }

  // 5) deep link with hash lands beneath header
  current = "deep-link";
  console.log(`\n== ${current}`);
  for (const id of ["faq", "service-transparency", "how-it-works", "eligibility", "eligibility-form"]) {
    const { ctx, page } = await newPage(browser, { width: 390, ua: UAS["iOS Safari"], touch: true });
    await page.goto(`${BASE}/#${id}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(900);
    const top = await page.evaluate((i) => Math.round(document.getElementById(i).getBoundingClientRect().top), id);
    check(`/#${id} deep link lands beneath header (top=${top})`, top >= 0 && top <= 130, `top=${top}`);
    await ctx.close();
  }

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  const scopes = [...new Set(results.map((r) => r.scope))];
  console.log("\n================ SUMMARY ================");
  for (const s of scopes) {
    const rs = results.filter((r) => r.scope === s);
    console.log(`${rs.every((r) => r.ok) ? "PASS" : "FAIL"}  ${s}  (${rs.filter((r) => r.ok).length}/${rs.length})`);
  }
  console.log(`\n${results.length - failed.length}/${results.length} checks passed in ${((Date.now() - started) / 1000).toFixed(0)}s`);
  if (failed.length) {
    console.log("\nFAILURES:");
    failed.forEach((f) => console.log(` - [${f.scope}] ${f.name} ${f.detail}`));
    process.exit(1);
  }
})();
