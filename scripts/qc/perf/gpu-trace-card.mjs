// Modes: normal | nohas (strip :has() rules) | invalidation (adds layout-invalidation and JS stack categories).
// Real-GPU trace of the moment the Ch1 camera reaches card 1; summarise the longest task by category and component.
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const [, , out, mode = 'normal'] = process.argv;
const browser = await chromium.launch({ ...(process.env.QC_CHROME ? { executablePath: process.env.QC_CHROME } : { channel: 'chrome' }), headless: false, args: ['--window-size=1440,960'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })).newPage();
await page.goto('http://127.0.0.1:4199/identity-discontinuity-web/', { waitUntil: 'load' });
if (await page.locator('.opening-skip').isVisible().catch(() => false)) await page.locator('.opening-skip').click();
await page.waitForTimeout(4000);
if (mode === 'nohas') await page.evaluate(() => { let n = 0; for (const sheet of document.styleSheets) { const walk = (owner) => { for (let i = owner.cssRules.length - 1; i >= 0; i--) { const r = owner.cssRules[i]; if (r.selectorText?.includes(':has(')) { owner.deleteRule(i); n++; } else if (r.cssRules && !r.selectorText) walk(r); } }; walk(sheet); } console.log('removed', n); });
await page.locator('.opening-next').first().click();
await page.waitForFunction(() => document.querySelector('.narrative-stage')?.dataset.narrativePhase === 'camera', null, { timeout: 30000, polling: 30 });
await browser.startTracing(page, { path: out, categories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'v8.execute', 'blink', 'cc', 'gpu', ...(mode === 'invalidation' ? ['disabled-by-default-devtools.timeline.invalidationTracking', 'disabled-by-default-devtools.timeline.stack', 'disabled-by-default-devtools.timeline.frame', 'fonts', 'disabled-by-default-fonts', 'blink.debug', 'disabled-by-default-blink.debug.layout'] : [])] });
await page.waitForFunction(() => document.querySelector('.narrative-stage')?.dataset.narrativePhase === 'evidence', null, { timeout: 30000, polling: 30 });
await page.waitForTimeout(1500);
await browser.stopTracing();
await browser.close();
