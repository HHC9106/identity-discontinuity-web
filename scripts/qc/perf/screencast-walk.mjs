// Real-GPU screencast of the walk from the Opening through Ch3 (every card), with an event log, to find flicker frames.
// Env QC_NATIVE=1 real window + Retina density. Env QC_CSS injects a stylesheet (for A/B experiments).
// Usage: QC_CHROME=scripts/qc/perf/chrome-arm64.sh node_modules/.bin/node scripts/qc/perf/screencast-walk.mjs OUTDIR [URL] [lastChapter]
// Writes OUTDIR/fNNNNN_<ms>.jpg and OUTDIR/events.json (ms relative to the first frame). Analyse with flicker-frames.py.
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';
const [, , outDir, url = 'http://127.0.0.1:4199/identity-discontinuity-web/', lastChapter = 'chapter3'] = process.argv;
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ ...(process.env.QC_CHROME ? { executablePath: process.env.QC_CHROME } : { channel: 'chrome' }), headless: false, args: [process.env.QC_NATIVE ? '--window-size=1728,1080' : '--window-size=1440,960'] });
// QC_NATIVE=1: no viewport emulation, so the page uses the real window and the display's own pixel density (2× on Retina).
const context = await browser.newContext(process.env.QC_NATIVE ? { viewport: null, reducedMotion: 'no-preference' } : { viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
const page = await context.newPage();
await page.goto(url, { waitUntil: 'load' });
if (process.env.QC_CSS) await page.addStyleTag({ content: process.env.QC_CSS }); // experiment: inject CSS before the walk
const cdp = await context.newCDPSession(page);
let n = 0, t0;
cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
	t0 ??= metadata.timestamp;
	const ms = Math.round((metadata.timestamp - t0) * 1000);
	writeFileSync(`${outDir}/f${String(n++).padStart(5, '0')}_${ms}.jpg`, Buffer.from(data, 'base64'));
	await cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});
await page.evaluate(() => {
	window.__ev = [];
	const log = (what) => window.__ev.push([Date.now(), what]);
	window.__log = log;
	const watch = () => {
		const st = document.querySelector('.narrative-stage');
		if (!st || st.__watched) return; st.__watched = true;
		new MutationObserver(() => log(`chapter=${st.dataset.chapter} phase=${st.dataset.narrativePhase}`)).observe(st, { attributes: true, attributeFilter: ['data-narrative-phase', 'data-chapter'] });
		new MutationObserver(() => log('stage class=' + st.className.replace(/svelte-\w+/g, '').trim())).observe(st, { attributes: true, attributeFilter: ['class'] });
	};
	new MutationObserver(watch).observe(document.body, { subtree: true, childList: true }); watch();
	new MutationObserver((l) => { for (const m of l) { for (const n of m.addedNodes) if (n.nodeType === 1 && n.matches?.('.located-evidence, .located-evidence *') === false && n.querySelector?.('.located-evidence')) log('PANEL inserted'); for (const n of m.removedNodes) if (n.nodeType === 1 && n.querySelector?.('.located-evidence')) log('PANEL removed'); } }).observe(document.body, { subtree: true, childList: true });
});
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: 720, everyNthFrame: 1 });
const vis = (s) => page.locator(s).first().isVisible().catch(() => false);
const click = async (s) => { await page.evaluate((s) => window.__log('CLICK ' + s), s); await page.locator(s).first().click(); };
await page.waitForTimeout(12000);
const chapterNow = () => page.evaluate(() => document.querySelector('.narrative-stage')?.dataset.chapter ?? '');
for (let guard = 0; guard < 40; guard++) {
	let step = null;
	for (let i = 0; i < 40 && !step; i++) {
		if (await vis('.evidence-primary')) step = '.evidence-primary';
		else if (await vis('.opening-next')) step = '.opening-next';
		else { if (await vis('.evidence-toggle')) await page.locator('.evidence-toggle').first().click(); await page.waitForTimeout(400); }
	}
	if (!step) break;
	if (step === '.opening-next' && (await chapterNow()) === lastChapter) break;
	await click(step);
	await page.waitForTimeout(step === '.opening-next' ? 12000 : 5000);
}
await page.waitForTimeout(2000);
await cdp.send('Page.stopScreencast');
const ev = await page.evaluate(() => window.__ev);
await browser.close();
writeFileSync(`${outDir}/events.json`, JSON.stringify(ev.map(([t, w]) => [Math.round(t - t0 * 1000), w])));
console.log('frames', n, 'events', ev.length);
