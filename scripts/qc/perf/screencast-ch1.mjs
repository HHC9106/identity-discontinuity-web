import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
const [, , outDir, url = 'http://127.0.0.1:4199/identity-discontinuity-web/'] = process.argv;
const browser = await chromium.launch({ channel: 'chrome', headless: process.env.QC_HEADFUL !== '1', args: ['--window-size=1440,960'] });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
const page = await context.newPage();
await page.goto(url, { waitUntil: 'load' });
if (await page.locator('.opening-skip').isVisible().catch(() => false)) await page.locator('.opening-skip').click();
await page.waitForTimeout(4000);
await page.locator('.opening-next').first().click();
await page.waitForFunction(() => document.querySelector('.narrative-stage')?.dataset.narrativePhase === 'enter', null, { timeout: 30000, polling: 50 });
// start a little before the camera phase
await page.waitForFunction(() => document.querySelector('.narrative-stage')?.dataset.narrativePhase === 'camera', null, { timeout: 30000, polling: 20 }).catch(() => {});
await page.evaluate(() => { window.__ev = []; const w = () => Date.now();
	const world = document.querySelector('.camera-world'), svg = document.querySelector('.network-svg');
	new MutationObserver(() => window.__ev.push([w(), 'world transform=' + (world.style.transform || 'none').slice(0, 30)])).observe(world, { attributes: true, attributeFilter: ['style'] });
	new MutationObserver(() => window.__ev.push([w(), 'viewBox=' + svg.getAttribute('viewBox')])).observe(svg, { attributes: true, attributeFilter: ['viewBox'] });
	new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1 && (n.matches?.('.located-evidence') || n.querySelector?.('.located-evidence'))) window.__ev.push([w(), 'PANEL inserted']); for (const n of m.removedNodes) if (n.nodeType === 1 && (n.matches?.('.located-evidence') || n.querySelector?.('.located-evidence'))) window.__ev.push([w(), 'PANEL removed']); }).observe(document.body, { subtree: true, childList: true });
	const st = document.querySelector('.narrative-stage'); new MutationObserver(() => window.__ev.push([w(), 'phase=' + st.dataset.narrativePhase])).observe(st, { attributes: true, attributeFilter: ['data-narrative-phase'] });
});
const cdp = await context.newCDPSession(page);
let n = 0, t0;
cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
	t0 ??= metadata.timestamp;
	const phase = '';
	writeFileSync(`${outDir}/f${String(n++).padStart(3, '0')}_${((metadata.timestamp - t0) * 1000).toFixed(0)}.jpg`, Buffer.from(data, 'base64'));
	await cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, maxWidth: 720, everyNthFrame: 1 });
await page.waitForTimeout(3500);
await cdp.send('Page.stopScreencast');
const ev = await page.evaluate(() => window.__ev);
await browser.close();
const base = t0 * 1000;
let last = '';
for (const [t, what] of ev) { const k = what.startsWith('world') ? what.split('(')[0] : what; if (k === last && what.startsWith('world')) continue; last = k; console.log(`${String(Math.round(t - base)).padStart(6)}ms  ${what}`); }
console.log('frames', n);
