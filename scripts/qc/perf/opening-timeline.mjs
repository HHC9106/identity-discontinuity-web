// Sample the Opening: archive image opacity vs camera scale, from navigation start.
import { chromium } from 'playwright-core';
const [, , url, headful] = process.argv;
const browser = await chromium.launch({ channel: 'chrome', headless: headful !== 'headful' });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
await context.addInitScript(() => {
	window.__samples = [];
	const tick = () => {
		const imgs = [...document.querySelectorAll('.opening-world [data-detail]')];
		const world = document.querySelector('.camera-world');
		const m = world ? getComputedStyle(world).transform : 'none';
		const scale = m && m !== 'none' ? Math.hypot(...m.match(/-?[\d.e-]+/g).slice(0, 2).map(Number)) : 1;
		const vb = document.querySelector('.network-svg')?.getAttribute('viewBox');
		window.__samples.push({ t: Math.round(performance.now()), imgs: imgs.map((i) => +getComputedStyle(i).opacity).map((o) => o.toFixed(2)), scale: +scale.toFixed(3), vbw: vb ? +vb.split(' ')[2] : null, anim: imgs[0]?.getAnimations()[0]?.currentTime });
	};
	setInterval(tick, 100);
});
const page = await context.newPage();
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(16000);
const samples = await page.evaluate(() => window.__samples);
await browser.close();
const firstImg = samples.find((s) => s.imgs.length);
const lastVisible = [...samples].reverse().find((s) => s.imgs.some((o) => +o > 0.02));
const zoomStart = samples.find((s, i) => i > 0 && s.scale !== 1 && Math.abs(s.scale - samples[i - 1].scale) > 0.001);
const zoomEnd = [...samples].reverse().find((s, i, arr) => i < arr.length - 1 && Math.abs(s.scale - arr[i + 1].scale) > 0.001);
console.log(JSON.stringify({ imagesAppearAt: firstImg?.t, imagesAnimClockAt: firstImg?.anim, lastImageVisibleAt: lastVisible?.t, lastVisibleOpacities: lastVisible?.imgs, cameraZoomStartsAt: zoomStart?.t, cameraZoomEndsAt: zoomEnd?.t }));
for (const s of samples.filter((_, i) => i % 5 === 0)) console.log(`${String(s.t).padStart(6)}ms  imgs ${s.imgs.join(' ') || '-'}  scale ${s.scale}  anim ${s.anim === undefined ? '-' : Math.round(s.anim)}`);
