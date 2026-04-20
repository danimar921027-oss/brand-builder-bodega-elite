import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const URL = "http://localhost:3000/";
const OUT = "audit-results";
mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "mobile", width: 375, height: 667 },
];

const findings = { console: [], network: [], blockers: [], highs: [], mediums: [], nits: [] };

const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();

page.on("console", (msg) => {
  if (["error", "warning"].includes(msg.type())) {
    findings.console.push(`[${msg.type()}] ${msg.text()}`);
  }
});
page.on("pageerror", (e) => findings.console.push(`[pageerror] ${e.message}`));
page.on("requestfailed", (r) =>
  findings.network.push(`${r.url()} — ${r.failure()?.errorText}`)
);

console.log("→ Testing viewports (phase 1 fresh)");
for (const vp of VIEWPORTS) {
  await page.setViewportSize({ width: vp.width, height: vp.height });
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.screenshot({
    path: join(OUT, `01-phase1-${vp.name}.png`),
    fullPage: true,
  });
}

console.log("→ Testing all 5 phases at desktop");
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForTimeout(300);

// Fill phase 1
await page
  .locator("input[type=url]")
  .fill("https://bodega-elite.com/producto-de-prueba");
await page
  .locator("textarea")
  .first()
  .fill("Producto para hombres 25-45, mercado colombiano, precio medio");
await page.waitForTimeout(300);
await page.screenshot({
  path: join(OUT, `02-phase1-filled.png`),
  fullPage: true,
});

// Try clicking Next button
const nextBtn = page.locator('button:has-text("Siguiente")').first();
if (await nextBtn.isVisible()) {
  await nextBtn.click();
  await page.waitForTimeout(400);
}
await page.screenshot({ path: join(OUT, `03-phase2.png`), fullPage: true });

// Phase 2: confirm brand name
const brandInput = page.locator('input[placeholder*="LUMINA"]');
if (await brandInput.count()) {
  await brandInput.fill("APEX");
  await page.waitForTimeout(300);
}
await page.screenshot({
  path: join(OUT, `04-phase2-confirmed.png`),
  fullPage: true,
});

// Phase 3
const next3 = page.locator('button:has-text("Siguiente")').first();
if (await next3.isEnabled()) {
  await next3.click();
  await page.waitForTimeout(400);
}
await page.screenshot({ path: join(OUT, `05-phase3.png`), fullPage: true });

// Phase 4
const next4 = page.locator('button:has-text("Siguiente")').first();
if (await next4.isEnabled()) {
  await next4.click();
  await page.waitForTimeout(400);
}
await page.locator('input[placeholder*="COP"]').first().fill("$99.900");
await page.waitForTimeout(200);
await page.screenshot({ path: join(OUT, `06-phase4.png`), fullPage: true });

// Phase 5
const next5 = page.locator('button:has-text("Siguiente")').first();
if (await next5.isEnabled()) {
  await next5.click();
  await page.waitForTimeout(400);
}
await page.screenshot({ path: join(OUT, `07-phase5.png`), fullPage: true });

// Project selector dropdown
console.log("→ Testing project selector");
const selectorBtn = page.locator('header button:has-text("APEX"), header button:has-text("Mi marca")').first();
if (await selectorBtn.count()) {
  await selectorBtn.click();
  await page.waitForTimeout(300);
  await page.screenshot({
    path: join(OUT, `08-project-dropdown.png`),
    fullPage: false,
  });
  // Close
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
}

// Mobile phase 1 filled
console.log("→ Mobile render check");
await page.setViewportSize({ width: 375, height: 667 });
await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForTimeout(300);
await page.locator("input[type=url]").fill("https://example.com/product");
await page.waitForTimeout(300);
await page.screenshot({
  path: join(OUT, `09-mobile-phase1-filled.png`),
  fullPage: true,
});

// Accessibility: tab through elements
console.log("→ Keyboard navigation");
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(URL, { waitUntil: "networkidle" });
await page.waitForTimeout(300);
for (let i = 0; i < 6; i++) {
  await page.keyboard.press("Tab");
  await page.waitForTimeout(100);
}
await page.screenshot({
  path: join(OUT, `10-focus-states.png`),
  fullPage: false,
});

// Check horizontal scroll
const hasHscroll = await page.evaluate(
  () => document.documentElement.scrollWidth > document.documentElement.clientWidth
);
if (hasHscroll) findings.highs.push("Horizontal scroll detected at 1440px");

await page.setViewportSize({ width: 375, height: 667 });
await page.waitForTimeout(200);
const hasHscrollMobile = await page.evaluate(
  () => document.documentElement.scrollWidth > document.documentElement.clientWidth
);
if (hasHscrollMobile) findings.highs.push("Horizontal scroll at 375px (mobile)");

// Contrast checks — approximate
console.log("→ Computed styles check");
const styleChecks = await page.evaluate(() => {
  const getContrast = (fg, bg) => {
    // basic placeholder — just read computed styles
    return { fg, bg };
  };
  const body = getComputedStyle(document.body);
  const h1 = document.querySelector("h1");
  const h1Style = h1 ? getComputedStyle(h1) : null;
  return {
    bodyBg: body.backgroundColor,
    bodyColor: body.color,
    h1Color: h1Style?.color,
    h1FontFamily: h1Style?.fontFamily,
  };
});
writeFileSync(
  join(OUT, "styles.json"),
  JSON.stringify(styleChecks, null, 2)
);

writeFileSync(
  join(OUT, "findings.json"),
  JSON.stringify(findings, null, 2)
);

console.log("→ Console messages:", findings.console.length);
console.log("→ Network failures:", findings.network.length);

await browser.close();
console.log("✓ Audit complete. See", OUT);
