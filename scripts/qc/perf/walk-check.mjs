// Functional walk through the whole story in one browser engine: Opening → Ch1–Ch4 (every card) → Ending.
// Reports page/console errors, the phases reached, the Ch2 1930 Next lock, the imagined ending lines, and frame stats.
// It cannot see blank-frame flicker (automation captures miss it; judge that by eye or with a macOS screen recording).
// Usage: node_modules/.bin/node scripts/qc/perf/walk-check.mjs <chromium|webkit|firefox> [URL]
import { chromium, devices, firefox, webkit } from 'playwright-core';
const [, , engine = 'webkit', url = 'http://127.0.0.1:4199/identity-discontinuity-web/'] = process.argv;
const launcher = { chromium, firefox, webkit }[engine];
const browser = await launcher.launch(engine === 'chromium' && process.env.QC_CHROME ? { executablePath: process.env.QC_CHROME, headless: false } : { headless: false });
// Env QC_DEVICE emulates a phone in landscape, e.g. QC_DEVICE="iPhone 15".
const device = process.env.QC_DEVICE ? devices[process.env.QC_DEVICE + ' landscape'] : undefined;
const page = await (await browser.newContext(device ?? { viewport: { width: 1440, height: 900 } })).newPage();
const problems = [];
page.on('pageerror', (error) => problems.push('page error: ' + error.message));
page.on('console', (message) => { if (message.type() === 'error') problems.push('console error: ' + message.text()); });
await page.goto(url, { waitUntil: 'load' });
await page.evaluate(() => {
	window.__phases = []; window.__frames = [];
	let last = performance.now();
	const tick = () => { const now = performance.now(); const st = document.querySelector('.narrative-stage'); const key = st ? `${st.dataset.chapter}:${st.dataset.narrativePhase}` : 'boot';
		if (window.__phases.at(-1) !== key) window.__phases.push(key); window.__frames.push([key, now - last]); last = now; requestAnimationFrame(tick); };
	requestAnimationFrame(tick);
});
const visible = (selector) => page.locator(selector).first().isVisible().catch(() => false);
const phase = () => page.evaluate(() => { const st = document.querySelector('.narrative-stage'); return `${st?.dataset.chapter}:${st?.dataset.narrativePhase}`; });
let lockChecked = false; // the first Ch2 card (1930) holds Next until its line animation ends
await page.locator('.opening-next').first().waitFor({ timeout: 90000 });
for (let guard = 0; guard < 60; guard++) {
	if ((await phase()).endsWith(':ending')) break;
	let step = null;
	for (let i = 0; i < 80 && !step; i++) {
		if (!lockChecked && (await phase()) === 'chapter2:evidence' && await visible('.evidence-primary:disabled')) {
			lockChecked = true;
			const started = Date.now();
			await page.locator('.evidence-primary:enabled').first().waitFor({ timeout: 10000 }).catch(() => {});
			console.log(`Ch2 1930 Next lock: disabled when the card appeared, enabled after about ${((Date.now() - started) / 1000).toFixed(1)}s`);
		}
		if (await visible('.evidence-primary:enabled')) step = '.evidence-primary';
		else if (await visible('.opening-next')) step = '.opening-next';
		else await page.waitForTimeout(250);
	}
	if (!step) { problems.push('stuck at ' + await phase()); break; }
	await page.locator(step).first().click();
	await page.waitForTimeout(step === '.opening-next' ? 9000 : 3500);
}
const reachedEnding = (await phase()).endsWith(':ending');
if (reachedEnding) await page.waitForTimeout(10000);
const result = await page.evaluate(() => ({
	phases: window.__phases,
	imaginedLines: document.querySelectorAll('.imagined-origin').length,
	endingTraceShown: [...document.querySelectorAll('.territorial-layer.ending-trace')].some((g) => getComputedStyle(g).display !== 'none'),
	networkFilters: [...document.querySelectorAll('.network-svg *')].filter((e) => getComputedStyle(e).filter !== 'none').length,
	endingCard: Boolean([...document.querySelectorAll('h1, h2')].find((h) => h.textContent.includes('Who gets to name us'))),
	frames: window.__frames,
}));
const byChapter = {};
for (const [key, ms] of result.frames) { const chapter = key.split(':')[0]; const b = byChapter[chapter] ??= { n: 0, total: 0, over50: 0, max: 0 }; b.n++; b.total += ms; if (ms > 50) b.over50++; b.max = Math.max(b.max, ms); }
console.log(`engine: ${engine} (${browser.version()})`);
console.log('chapters reached:', [...new Set(result.phases.map((p) => p.split(':')[0]))].join(' → '));
console.log('ending island trace shown:', result.endingTraceShown, '| elements with a filter:', result.networkFilters);
console.log('reached ending:', reachedEnding, '| ending card shown:', result.endingCard, '| imagined lines:', result.imaginedLines);
for (const [chapter, b] of Object.entries(byChapter)) console.log(`  ${chapter.padEnd(9)} avg frame ${(b.total / b.n).toFixed(1)}ms, frames over 50ms: ${b.over50}, worst ${Math.round(b.max)}ms`);
console.log(problems.length ? 'PROBLEMS:\n  ' + [...new Set(problems)].join('\n  ') : 'no errors');
await browser.close();
