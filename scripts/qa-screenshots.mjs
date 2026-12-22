// QA screenshots. Start the production server first: npm run build && npm start
// Then: npm run qa:shots   (saves to qa/screenshots/, prints console errors/warnings)
// Uses the Microsoft Edge or Chrome already installed; set QA_CHANNEL=chrome to switch.
import fs from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.env.QA_URL ?? "http://localhost:3000";
const OUT = "qa/screenshots";
const only = process.argv[2]; // optional: "home" or "projects"
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: process.env.QA_CHANNEL ?? "msedge" });
const problems = [];

async function page(width, height, reduced = false, colorScheme = "light") {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: reduced ? "reduce" : "no-preference", colorScheme });
  const p = await ctx.newPage();
  p.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") problems.push(`[${width}] ${m.type()}: ${m.text()}`);
  });
  p.on("pageerror", (e) => problems.push(`[${width}] pageerror: ${e.message}`));
  return { ctx, p };
}

async function hscroll(p, tag) {
  const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (over > 0) problems.push(`[${tag}] horizontal overflow ${over}px`);
}

if (!only || only === "home") {
  for (const [w, h] of [[375, 812], [768, 1024], [1280, 800], [1600, 1000]]) {
    const { ctx, p } = await page(w, h);
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await p.screenshot({ path: `${OUT}/home-${w}-1-load.png` });
    await p.waitForTimeout(3500);
    await p.screenshot({ path: `${OUT}/home-${w}-2-assembled.png` });
    const heroH = await p.evaluate(() => document.querySelector("section")?.getBoundingClientRect().height ?? 0);
    await p.evaluate((y) => window.scrollTo(0, y), Math.round((heroH - h) * 0.6));
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${OUT}/home-${w}-3-exploded.png` });
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.screenshot({ path: `${OUT}/home-${w}-full.png`, fullPage: true });
    await hscroll(p, `home ${w}`);
    await ctx.close();
  }
  const { ctx, p } = await page(1280, 800, true);
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `${OUT}/home-1280-reduced.png` });
  await ctx.close();
}

if (!only || only === "projects") {
  for (const slug of ["fpv-drone", "e-bike", "blob-card-dealer", "cnc-parts"]) {
    for (const [w, h] of [[375, 812], [1280, 800]]) {
      const { ctx, p } = await page(w, h);
      await p.goto(`${BASE}/projects/${slug}`, { waitUntil: "networkidle" });
      if (slug === "fpv-drone") {
        await p.locator("#explode").scrollIntoViewIfNeeded();
        await p.waitForTimeout(3000);
        await p.screenshot({ path: `${OUT}/project-${slug}-${w}-model.png` });
        await p.evaluate(() => window.scrollTo(0, 0));
      }
      await p.screenshot({ path: `${OUT}/project-${slug}-${w}-full.png`, fullPage: true });
      await hscroll(p, `${slug} ${w}`);
      await ctx.close();
    }
  }
}

if (!only || only === "dark") {
  for (const [w, h] of [[375, 812], [1280, 800]]) {
    const { ctx, p } = await page(w, h, false, "dark");
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await p.waitForTimeout(3500);
    await p.screenshot({ path: `${OUT}/dark-home-${w}.png` });
    await p.screenshot({ path: `${OUT}/dark-home-${w}-full.png`, fullPage: true });
    await p.goto(`${BASE}/projects/fpv-drone`, { waitUntil: "networkidle" });
    await p.locator("#explode").scrollIntoViewIfNeeded();
    await p.waitForTimeout(3000);
    await p.screenshot({ path: `${OUT}/dark-project-${w}-model.png` });
    // toggle back to day with the button and confirm it sticks after reload
    await p.getByRole("button", { name: /day mode/i }).first().click();
    await p.reload({ waitUntil: "networkidle" });
    const t = await p.evaluate(() => document.documentElement.dataset.theme);
    if (t !== "light") problems.push(`[dark ${w}] toggle did not persist (theme=${t})`);
    await hscroll(p, `dark ${w}`);
    await ctx.close();
  }
}

await browser.close();
console.log(problems.length ? "PROBLEMS:\n" + [...new Set(problems)].join("\n") : "No console errors, warnings, or horizontal overflow.");
