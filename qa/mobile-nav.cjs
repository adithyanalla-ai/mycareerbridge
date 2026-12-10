/**
 * Focused regression test for the mobile navigation links only.
 *   BASE_URL=http://localhost:3100 node qa/mobile-nav.cjs
 * Chromium emulation (touch + spoofed UA); not a substitute for real devices. No network calls leave localhost.
 */
const { chromium } = require("playwright");
const BASE = process.env.BASE_URL || "http://localhost:3100";
const UAS = {
  "Android Chrome": "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
  "iOS Safari": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
};
const LINKS = [
  ["How It Works", "how-it-works", "#how-title"],
  ["Eligibility", "eligibility", "#eligibility-title"],
  ["FAQs", "faq", "#faq-title"],
  ["Check My Eligibility", "eligibility-form", "#enquiry-title"],
];
let fails = 0, total = 0;
const ok = (n, c, d = "") => { total++; if (!c) { fails++; console.log(`  ✗ ${n} ${d}`); } };

(async () => {
  const b = await chromium.launch();
  for (const [uaName, ua] of Object.entries(UAS)) {
    for (const sabotage of [false, true]) {
      for (const width of [320, 390]) {
        const tag = `${uaName} @${width}${sabotage ? " [native jump sabotaged]" : ""}`;
        const ctx = await b.newContext({ viewport: { width, height: 760 }, isMobile: true, hasTouch: true, userAgent: ua });
        const page = await ctx.newPage();
        const errs = [];
        page.on("pageerror", (e) => errs.push(e.message));
        page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
        if (sabotage)
          // runs after React's handlers (bubble, on document): cancels the browser's own hash jump
          await page.addInitScript(() => document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) e.preventDefault(); }));
        await page.goto(BASE, { waitUntil: "networkidle" });
        await page.waitForTimeout(400);
        await page.evaluate(() => { window.__noReloadMarker = 1; });

        // ids == hrefs, each unique
        const map = await page.evaluate(() => {
          const open = document.querySelector('button[aria-controls="mobile-menu"]'); open.click();
          return new Promise((r) => setTimeout(() => {
            const hrefs = [...document.querySelectorAll("#mobile-menu a")].map((a) => a.getAttribute("href"));
            const res = hrefs.map((h) => [h, document.querySelectorAll(`[id="${h.slice(1)}"]`).length]);
            open.click(); r(res);
          }, 300));
        });
        ok(`${tag}: menu hrefs → exactly one element each`, map.length === 4 && map.every(([, n]) => n === 1), JSON.stringify(map));

        for (let round = 1; round <= 2; round++) {
          for (const [label, id, headingSel] of LINKS) {
            await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
            await page.waitForTimeout(150);
            await page.tap('button[aria-controls="mobile-menu"]');
            await page.waitForTimeout(300);
            const wasLocked = await page.evaluate(() => document.documentElement.style.overflow === "hidden");
            await page.locator("#mobile-menu").getByRole("link", { name: label, exact: true }).tap(); // ONE tap
            await page.waitForTimeout(1700);
            const s = await page.evaluate(([i, h]) => {
              const el = document.getElementById(i), hd = document.querySelector(h);
              const r = hd.getBoundingClientRect();
              // is the heading hit-testable (not under header/overlay)?
              const hit = document.elementFromPoint(Math.min(r.x + 10, innerWidth - 1), r.y + r.height / 2);
              return {
                menu: !!document.getElementById("mobile-menu"),
                backdrop: !!document.querySelector(".z-backdrop"),
                overflow: document.documentElement.style.overflow + "|" + document.body.style.overflow,
                top: Math.round(el.getBoundingClientRect().top),
                headingTop: Math.round(r.top),
                headingVisible: r.top >= 68 && r.bottom <= innerHeight && (hit === hd || hd.contains(hit)),
                hash: location.hash,
                y: Math.round(scrollY),
              };
            }, [id, headingSel]);
            const where = `${tag} round ${round} "${label}"`;
            ok(`${where}: menu was scroll-locked when open`, wasLocked);
            ok(`${where}: menu closed + backdrop removed`, !s.menu && !s.backdrop, JSON.stringify(s));
            ok(`${where}: document scroll restored`, s.overflow === "|", s.overflow);
            ok(`${where}: scrolled to #${id} in one tap (y=${s.y})`, s.y > 0 && (sabotage || s.hash === `#${id}`), JSON.stringify(s));
            ok(`${where}: heading visible below sticky header (top=${s.headingTop})`, s.headingVisible, JSON.stringify(s));
            // normal scrolling resumes
            const y0 = await page.evaluate(() => scrollY);
            await page.mouse.wheel(0, 300).catch(() => {});
            await page.evaluate(() => scrollBy({ top: 200, behavior: "instant" }));
            ok(`${where}: page scrolls afterwards`, (await page.evaluate(() => scrollY)) !== y0);
          }
        }
        ok(`${tag}: no full page reload (JS state survived all taps)`, (await page.evaluate(() => window.__noReloadMarker)) === 1);
        ok(`${tag}: no runtime errors`, errs.length === 0, errs.slice(0, 2).join("|"));
        await ctx.close();
      }
    }
  }
  await b.close();
  console.log(`\n${total - fails}/${total} mobile-navigation checks passed`);
  process.exit(fails ? 1 : 0);
})();
