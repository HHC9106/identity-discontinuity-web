// rAF frame intervals and per-frame main-thread cost while the camera moves (Ch1 → Ch2), headful native Chrome.
// Usage: QC_CHROME=scripts/qc/perf/chrome-arm64.sh node_modules/.bin/node scripts/qc/perf/camera-frames.mjs [URL]   Env QC_CSS: inject CSS.
import { chromium } from 'playwright-core';
const url = process.argv[2] ?? 'http://127.0.0.1:4199/identity-discontinuity-web/';
const browser = await chromium.launch({ ...(process.env.QC_CHROME ? { executablePath: process.env.QC_CHROME } : { channel: 'chrome' }), headless: false, args: ['--window-size=1440,960'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await page.goto(url, { waitUntil: 'load' });
if (process.env.QC_CSS) await page.addStyleTag({ content: process.env.QC_CSS });
await page.evaluate(() => { const log = window.__f = []; let last = performance.now(); const raf = () => { const n = performance.now(); const st = document.querySelector('.narrative-stage'); log.push([(st?.dataset.chapter ?? '') + ':' + (st?.dataset.narrativePhase ?? 'boot'), n - last]); last = n; requestAnimationFrame(raf); }; requestAnimationFrame(raf); });
const vis = (s) => page.locator(s).first().isVisible().catch(() => false);
await page.waitForTimeout(12000);
for (let guard = 0; guard < 30; guard++) {
	let step = null;
	for (let i = 0; i < 40 && !step; i++) { if (await vis('.evidence-primary')) step = '.evidence-primary'; else if (await vis('.opening-next')) step = '.opening-next'; else await page.waitForTimeout(400); }
	if (!step) break;
	const ch = await page.evaluate(() => document.querySelector('.narrative-stage')?.dataset.chapter);
	if (step === '.opening-next' && ch === 'chapter2') break;
	await page.locator(step).first().click(); await page.waitForTimeout(step === '.opening-next' ? 12000 : 5000);
}
const f = await page.evaluate(() => window.__f);
const by = {};
for (const [p, d] of f) { const b = by[p] ??= { n: 0, ms: 0, over20: 0, over40: 0, max: 0 }; b.n++; b.ms += d; if (d > 20) b.over20++; if (d > 40) b.over40++; b.max = Math.max(b.max, Math.round(d)); }
for (const [p, b] of Object.entries(by)) console.log(p.padEnd(26), 'frames', b.n, 'avg', (b.ms / b.n).toFixed(1), 'ms  >20ms', b.over20, ' >40ms', b.over40, ' max', b.max);
await browser.close();
