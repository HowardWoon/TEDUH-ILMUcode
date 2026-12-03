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

try {
  await run(390, 844, "hari-ini-390.png", false);
  await run(360, 780, "hari-ini-360.png", false);
  await run(390, 844, "hari-ini-sim.png", true);
} catch (e) {
  check(false, String(e));
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);