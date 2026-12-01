// Frame-interval stats per chapter:phase over Opening → Ch1 cards → Ch2 first card. Env: QC_CHROME (native browser), QC_THROTTLE (CPU slowdown).
import { chromium } from 'playwright-core';
const browser = await chromium.launch({ ...(process.env.QC_CHROME ? { executablePath: process.env.QC_CHROME } : { channel: 'chrome' }), headless: false, args: ['--window-size=1440,960'] });
const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
if (process.env.QC_THROTTLE) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.QC_THROTTLE) });
await page.goto(process.argv[2] ?? 'http://127.0.0.1:4199/identity-discontinuity-web/', { waitUntil: 'load' });
await page.evaluate(() => { const log = window.__f = []; let last = performance.now(); const raf = () => { const n = performance.now(); const st = document.querySelector('.narrative-stage'); log.push([(st?.dataset.chapter ?? '') + ':' + (st?.dataset.narrativePhase ?? 'boot'), n - last]); last = n; requestAnimationFrame(raf); }; requestAnimationFrame(raf); });
const vis = (s) => page.locator(s).first().isVisible().catch(() => false);
await page.waitForTimeout(12000);
// Ch1 → card 1 → card 2, then Ch2 → first card (the 1930 transition)
for (const step of ['.opening-next', '.evidence-primary', '.evidence-primary', '.evidence-primary', '.evidence-primary', '.evidence-primary', '.opening-next', '.evidence-primary']) {
  for (let i = 0; i < 30 && !(await vis(step)); i++) { if (await vis('.evidence-toggle')) await page.locator('.evidence-toggle').first().click(); await page.waitForTimeout(500); }
  if (!(await vis(step))) break;
  await page.locator(step).first().click(); await page.waitForTimeout(step === '.opening-next' ? 13000 : 5000);
}
const f = await page.evaluate(() => window.__f);
const by = {};
for (const [p, d] of f) { const b = by[p] ??= { n: 0, over20: 0, over33: 0, over50: 0, max: 0 }; b.n++; if (d > 20) b.over20++; if (d > 33.4) b.over33++; if (d > 50) b.over50++; b.max = Math.max(b.max, Math.round(d)); }
console.log(process.env.QC_CHROME ? 'native' : 'rosetta', 'throttle', process.env.QC_THROTTLE ?? 1); for (const [p, b] of Object.entries(by)) console.log(p.padEnd(24), JSON.stringify(b));
await browser.close();
