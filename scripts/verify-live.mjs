import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const URL = "https://iridescent-lolly-13299d.netlify.app/";
const OUT = "audit-results";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext();
const page = await ctx.newPage();
const errs = [];
page.on("console", (m) => ["error", "warning"].includes(m.type()) && errs.push(`[${m.type()}] ${m.text()}`));
page.on("pageerror", (e) => errs.push(`[pageerror] ${e.message}`));

console.log("Testing live URL:", URL);

await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(URL, { waitUntil: "networkidle", timeout: 30000 });
await page.waitForTimeout(1500);
await page.screenshot({ path: join(OUT, `live-desktop.png`), fullPage: true });
console.log("✓ desktop screenshot");

await page.setViewportSize({ width: 375, height: 667 });
await page.waitForTimeout(300);
await page.screenshot({ path: join(OUT, `live-mobile.png`), fullPage: true });
console.log("✓ mobile screenshot");

// Interaction test
await page.setViewportSize({ width: 1440, height: 900 });
await page.locator("input[type=url]").fill("https://bodega-elite.com/test");
await page.waitForTimeout(500);
await page.screenshot({ path: join(OUT, `live-filled.png`), fullPage: true });
console.log("✓ filled phase 1 screenshot");

console.log("\nConsole errors:", errs.length);
errs.forEach((e) => console.log("  ", e));

await browser.close();
console.log("\n✓ Live verification complete");
