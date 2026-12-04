// Local helper: capture brand-review screenshots (hero, project card, footer, buttons).
// Usage: node scripts/brand-shots.mjs <baseUrl> <outDir> [theme=dark] [width=1440]
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const [base = 'http://localhost:3461', out = 'audit/brand', theme = 'dark', width = '1440'] =
  process.argv.slice(2);
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
const ctx = await browser.newContext({
  viewport: { width: Number(width), height: 900 },
  deviceScaleFactor: 2,
  colorScheme: theme,
  reducedMotion: 'reduce',
});
await ctx.addInitScript((t) => localStorage.setItem('theme', t), theme);
const page = await ctx.newPage();
await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(800);

const shot = async (name, fn) => {
  try {
    await fn();
    console.log('ok', name);
  } catch (e) {
    console.log('fail', name, e.message.split('\n')[0]);
  }
};

const suffix = `${width}-${theme}`;
await shot('hero', () => page.screenshot({ path: `${out}/hero-${suffix}.png` }));
await shot('header', () =>
  page.screenshot({ path: `${out}/nav-${suffix}.png`, clip: { x: 0, y: 0, width: Number(width), height: 96 } }),
);
// Sticky header and floating CTA would cover element shots below the fold.
const hideChrome = () =>
  page.addStyleTag({ content: 'header.sticky, .no-print.fixed { visibility: hidden !important; }' });

await shot('project-card', async () => {
  await hideChrome();
  const card = page.locator('#trabajo article').first();
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await card.screenshot({ path: `${out}/project-card-${suffix}.png` });
});
await shot('work-section', async () => {
  await page.locator('#trabajo').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await page.locator('#trabajo').screenshot({ path: `${out}/work-${suffix}.png` });
});
await shot('buttons', async () => {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  const row = page.locator('#inicio div').filter({ hasText: 'Hablemos por LinkedIn' }).filter({ hasText: 'Ver proyectos' }).last();
  await row.screenshot({ path: `${out}/buttons-hero-${suffix}.png` });
});
await shot('life-card', async () => {
  const card = page.locator('#vida article').nth(1);
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await card.screenshot({ path: `${out}/life-card-${suffix}.png` });
});
await shot('contact', async () => {
  await page.locator('#contacto').scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await page.locator('#contacto').screenshot({ path: `${out}/contact-${suffix}.png` });
});
await shot('footer', async () => {
  const f = page.locator('footer').last();
  await f.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(2600);
  await f.screenshot({ path: `${out}/footer-${suffix}.png` });
});
await shot('full', () => page.screenshot({ path: `${out}/home-full-${suffix}.png`, fullPage: true }));
await browser.close();
