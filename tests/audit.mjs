import { chromium } from 'playwright-core';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const axeSource = await fs.readFile(require.resolve('axe-core/axe.min.js'), 'utf8');

const CHROME = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const URL = process.env.SITE_URL || 'http://127.0.0.1:4173/';
const OUT = path.join(os.tmpdir(), 'manikanta-portfolio-qa');
await fs.mkdir(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const totals = { violations: 0, incomplete: 0, passes: 0, scans: 0 };
const allViolations = [];

async function runAxe(page, label) {
  // Let finite fades, counters and state transitions settle so axe never samples a blended mid-frame.
  await page.waitForFunction(() => document.getAnimations().every((a) => {
    const timing = a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : null;
    return !timing || timing.iterations === Infinity || a.playState !== 'running';
  }), null, { timeout: 5000 }).catch(() => {});
  await page.evaluate(axeSource);
  const res = await page.evaluate(async () => {
    return await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
      resultTypes: ['violations', 'incomplete'],
    });
  });
  totals.scans += 1;
  totals.violations += res.violations.length;
  totals.incomplete += res.incomplete.length;
  totals.passes += res.passes.length;
  console.log(`\n== axe: ${label} ==`);
  console.log(`violations: ${res.violations.length}, incomplete: ${res.incomplete.length}, passes: ${res.passes.length}`);
  for (const v of res.violations) {
    allViolations.push({ label, id: v.id, nodes: v.nodes.length });
    console.log(`  VIOLATION [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes)`);
    for (const n of v.nodes.slice(0, 6)) {
      console.log('     ' + n.target.join(' ') + ' :: ' + (n.failureSummary || '').replace(/\s+/g, ' ').slice(0, 260));
    }
  }
  for (const v of res.incomplete) {
    console.log(`  incomplete [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} nodes) -> ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' ; ')}`);
  }
}

async function openPage(width, height, options = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, ...options });
  const page = await ctx.newPage();
  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(900);
  return { ctx, page };
}

/* ===================== 1. Desktop: default → interactive → form states ===================== */
{
  const { ctx, page } = await openPage(1440, 900);
  await runAxe(page, 'desktop 1440 — initial page');

  // Repository explorer: filtered state, then empty state, then reset.
  await page.locator('[data-repo-filter="ai"]').scrollIntoViewIfNeeded();
  await page.click('[data-repo-filter="ai"]');
  await page.waitForTimeout(320);
  await runAxe(page, 'desktop 1440 — repository explorer filtered (AI & data)');
  await page.fill('#repo-search', 'zzzz-no-match');
  await page.waitForTimeout(150);
  await runAxe(page, 'desktop 1440 — repository explorer empty state with clear-filters button');
  await page.click('[data-repo-reset]');
  await page.waitForTimeout(150);

  // Switch every interactive region into a state that exposes alternate content.
  await page.click('#trace-tab-cieverse');
  await page.click('#stack-tab-web');
  await page.locator('.gesture-btn[data-gesture="peace"]').scrollIntoViewIfNeeded();
  await page.click('.gesture-btn[data-gesture="peace"]');
  await page.locator('[data-rag-run]').scrollIntoViewIfNeeded();
  await page.click('[data-rag-run]');
  await page.waitForFunction(() => document.querySelector('[data-rag-status]').textContent.startsWith('Done'), null, { timeout: 6000 });
  await page.waitForTimeout(100);
  await page.locator('[data-board] .task').first().click();
  await page.waitForTimeout(100);
  await runAxe(page, 'desktop 1440 — alternate tabs, gesture, RAG done, board moved');

  // Scroll-settled states for the motion sections: reel (posters, ribbons) then vault (rings, chips, steps).
  const scrollSettled = async (sel, offset, wait) => {
    await page.evaluate(([s, o]) => {
      const el = document.querySelector(s);
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - o, behavior: 'instant' });
    }, [sel, offset]);
    await page.waitForTimeout(wait);
  };
  await scrollSettled('.reel__window', 120, 900);
  await runAxe(page, 'desktop 1440 — reel revealed (posters, ribbons, footer links)');
  await scrollSettled('.vault__stage', 100, 1400);
  await runAxe(page, 'desktop 1440 — vault revealed (rings, glass chips, three steps)');
  await page.locator('#contact-title').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await runAxe(page, 'desktop 1440 — contact finale revealed (orbit rings, amber tile)');

  // Error summary + inline errors.
  await page.locator('#contact-form button[type="submit"]').scrollIntoViewIfNeeded();
  await page.click('#contact-form button[type="submit"]');
  await page.waitForTimeout(150);
  await page.locator('#contact-form').screenshot({ path: path.join(OUT, 'axe-form-errors.png') });
  await runAxe(page, 'desktop 1440 — form errors + focused summary');

  // Valid draft handoff state.
  await page.fill('#cf-name', 'Ada Lovelace');
  await page.fill('#cf-email', 'ada@example.no');
  await page.fill('#cf-message', 'Hello Manikanta — I would like to talk about a data engineering role.');
  await page.click('#contact-form button[type="submit"]');
  await page.waitForTimeout(400);
  await page.locator('#contact-form').screenshot({ path: path.join(OUT, 'axe-form-valid.png') });
  await runAxe(page, 'desktop 1440 — valid form, honest draft status');
  await ctx.close();
}

/* ===================== 2. Mobile 390: default, gesture, errors ===================== */
{
  const { ctx, page } = await openPage(390, 844, { deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  await runAxe(page, 'mobile 390 — initial page');

  await page.locator('#gesture').scrollIntoViewIfNeeded();
  await page.click('.gesture-btn[data-gesture="swipe"]');
  await page.waitForTimeout(120);
  await runAxe(page, 'mobile 390 — gesture Swipe selected');

  await page.locator('[data-repo-filter="fork"]').scrollIntoViewIfNeeded();
  await page.click('[data-repo-filter="fork"]');
  await page.waitForTimeout(320);
  await runAxe(page, 'mobile 390 — repository explorer filtered to working forks');

  const mScroll = async (sel, offset, wait) => {
    await page.evaluate(([s, o]) => {
      const el = document.querySelector(s);
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - o, behavior: 'instant' });
    }, [sel, offset]);
    await page.waitForTimeout(wait);
  };
  await mScroll('.reel__window', 90, 900);
  await runAxe(page, 'mobile 390 — reel revealed (posters without ribbons)');
  await mScroll('.vault__stage', 90, 1400);
  await runAxe(page, 'mobile 390 — vault revealed (rings, single-column steps)');

  await page.locator('#contact-form button[type="submit"]').scrollIntoViewIfNeeded();
  await page.click('#contact-form button[type="submit"]');
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(OUT, 'axe-mobile-form-errors.png') });
  await runAxe(page, 'mobile 390 — form errors + focused summary');
  await ctx.close();
}

/* ===================== 3. Small 320: default ===================== */
{
  const { ctx, page } = await openPage(320, 700);
  await runAxe(page, 'small 320 — initial page');
  for (const [sel, offset, wait, label] of [['.reel__window', 80, 900, 'small 320 — reel revealed'], ['.vault__stage', 80, 1400, 'small 320 — vault revealed']]) {
    await page.evaluate(([s, o]) => {
      const el = document.querySelector(s);
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - o, behavior: 'instant' });
    }, [sel, offset]);
    await page.waitForTimeout(wait);
    await runAxe(page, label);
  }
  await ctx.close();
}

/* ===================== 4. Reduced motion desktop: settled states ===================== */
{
  const { ctx, page } = await openPage(1280, 800, { reducedMotion: 'reduce' });
  await page.click('#stack-tab-ai');
  await page.locator('.gesture-btn[data-gesture="fist"]').scrollIntoViewIfNeeded();
  await page.click('.gesture-btn[data-gesture="fist"]');
  await page.locator('[data-rag-run]').scrollIntoViewIfNeeded();
  await page.click('[data-rag-run]');
  await page.waitForTimeout(120);
  await runAxe(page, 'desktop 1280 reduced motion — AI tab, Fist gesture, RAG settled');
  for (const [sel, offset, wait, label] of [['.reel__window', 110, 500, 'desktop 1280 reduced motion — reel static'], ['.vault__stage', 90, 700, 'desktop 1280 reduced motion — vault static']]) {
    await page.evaluate(([s, o]) => {
      const el = document.querySelector(s);
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - o, behavior: 'instant' });
    }, [sel, offset]);
    await page.waitForTimeout(wait);
    await runAxe(page, label);
  }
  await ctx.close();
}

await browser.close();

console.log(`\n=== axe summary ===`);
console.log(`${totals.scans} scans · ${totals.violations} violations · ${totals.incomplete} incomplete · ${totals.passes} passing rule groups`);
if (allViolations.length) {
  console.log('Violations:');
  allViolations.forEach((v) => console.log(` - [${v.label}] ${v.id} (${v.nodes} nodes)`));
  process.exitCode = 1;
} else {
  console.log('No axe violations across any audited state.');
}
