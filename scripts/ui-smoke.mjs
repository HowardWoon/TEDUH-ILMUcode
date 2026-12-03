// UI smoke check for Hari Ini. Needs the app running on http://localhost:3000 (npm run build && npm run start).
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const URL = process.env.TEDUH_URL ?? "http://localhost:3000";
const LEVEL_WORDS = /Rendah|Berhati-hati|Bahaya|Tidak dapat sahkan/;
mkdirSync(".scratch", { recursive: true });

const browser = await chromium.launch();
let failed = false;
const check = (ok, msg) => { console.log(`${ok ? "PASS" : "FAIL"} ${msg}`); if (!ok) failed = true; };

async function run(width, height, shot, toggleSim) {
  const ctx = await browser.newContext({ viewport: { width, height }, permissions: [] });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "networkidle" });
  const canopy = page.locator("section.canopy");
  await canopy.waitFor({ timeout: 20000 });
  if (toggleSim) {
    await page.getByRole("button", { name: "Simulasi Tengahari" }).click();
    await page.getByText("SIMULASI:", { exact: false }).first().waitFor({ timeout: 20000 });
  }
  const { sw, iw } = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  check(sw <= iw, `${width}x${height}${toggleSim ? " sim" : ""}: no horizontal scroll (${sw} <= ${iw})`);
  check(LEVEL_WORDS.test(await canopy.innerText()), `${width}x${height}${toggleSim ? " sim" : ""}: level word visible`);
  await page.screenshot({ path: `.scratch/${shot}` });
  console.log(`wrote .scratch/${shot}`);
  await ctx.close();
}

async function overlay() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => localStorage.setItem("teduh.prefs", JSON.stringify({ lang: "ms", area: "Petaling Jaya", shiftStart: "10:00", shiftEnd: "21:00", experience: "6m+", restMin: 30, voice: "f" })));
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Saya rasa tak sihat" }).click();
  const dlg = page.locator("dialog[open]");
  await dlg.waitFor();
  const firstHref = await dlg.evaluate((d) => {
    const el = d.querySelector("a[href], button, input, select, textarea, [tabindex]");
    return el ? el.getAttribute("href") : null;
  });
  check(firstHref === "tel:999", `overlay: first focusable is tel:999 (${firstHref})`);
  check((await page.evaluate(() => document.activeElement?.getAttribute("href"))) === "tel:999", "overlay: tel:999 has focus on open");
  await page.screenshot({ path: ".scratch/overlay.png" });
  await dlg.getByLabel("Rasa nak pengsan").check();
  await dlg.getByRole("button", { name: "Semak" }).click();
  await dlg.getByText("Dapatkan bantuan segera").waitFor();
  check(await dlg.locator('a[href="tel:999"]').isVisible(), "result: tel:999 visible on red screen");
  check(!/bagus|selamat|\bsafe/i.test(await dlg.innerText()), "result: no reassurance words");
  await page.screenshot({ path: ".scratch/result.png" });
  console.log("wrote .scratch/overlay.png, .scratch/result.png");
  await ctx.close();
}

try {
  await run(390, 844, "hari-ini-390.png", false);
  await run(360, 780, "hari-ini-360.png", false);
  await run(390, 844, "hari-ini-sim.png", true);
  await overlay();
} catch (e) {
  check(false, String(e));
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);