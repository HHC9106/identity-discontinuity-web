// Visual + motion baseline capture for behaviour-preserving cleanup (see CLEANUP_PLAN.md, Phase 0).
//
// Usage (after `npm run build && npm run preview -- --port 4199`):
//   npm i --no-save playwright-core          # dev-only, never saved to package.json
//   node scripts/qc/capture.mjs --out qc-baseline [--viewports desktop,land,port] [--motion reduced,animated]
//
// For each viewport × motion mode it walks Opening → Ch1–4 → every evidence frame (+ source panel) → Ending and writes:
//   <out>/<viewport>-<motion>/NN-<step>.png   screenshots
//   <out>/<viewport>-<motion>/styles.json     computed styles + boxes of every visible UI element per step
//   <out>/<viewport>-<motion>/motion.json     (animated) setTimeout delay log + running CSS/Web animations per step
// Uses the locally installed Google Chrome (channel: 'chrome'); no browser download.
import { mkdirSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const { chromium } = await import('playwright-core').catch(() => {
	console.error('playwright-core is not installed. Run: npm i --no-save playwright-core');
	process.exit(2);
});

const { values: args } = parseArgs({ options: {
	out: { type: 'string', default: 'qc-baseline' },
	url: { type: 'string', default: 'http://127.0.0.1:4199/identity-discontinuity-web/' },
	viewports: { type: 'string', default: 'desktop,land,port' },
	motion: { type: 'string', default: 'reduced,animated' },
} });

const VIEWPORTS = {
	desktop: { width: 1440, height: 900, mobile: false },
	land: { width: 844, height: 390, mobile: true },
	port: { width: 390, height: 844, mobile: true },
};
const STYLE_PROPS = ['font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing', 'text-transform', 'color', 'background-color', 'border-top', 'border-left', 'border-bottom', 'border-radius', 'padding', 'margin', 'opacity', 'transform', 'z-index', 'text-decoration-line', 'display', 'visibility'];

// Installed before any page script: records every timer delay the app schedules, in call order.
function instrumentTimers() {
	const log = [];
	window.__qcTimers = log;
	const wrap = (name) => {
		const original = window[name].bind(window);
		window[name] = (fn, delay, ...rest) => { log.push([name === 'setTimeout' ? 't' : 'i', Math.round(Number(delay) || 0)]); return original(fn, delay, ...rest); };
	};
	wrap('setTimeout');
	wrap('setInterval');
}

function snapshot(props) {
	const visible = (el) => {
		const r = el.getBoundingClientRect();
		if (r.width < 1 || r.height < 1) return false;
		const s = getComputedStyle(el);
		return s.visibility !== 'hidden' && s.display !== 'none';
	};
	const keyOf = (el) => {
		const parts = [];
		for (let node = el; node && node !== document.body; node = node.parentElement) {
			const cls = [...node.classList].filter((c) => !c.startsWith('svelte-')).sort().join('.');
			const siblings = node.parentElement ? [...node.parentElement.children].filter((n) => n.tagName === node.tagName) : [];
			parts.unshift(`${node.tagName.toLowerCase()}${cls ? `.${cls}` : ''}${siblings.length > 1 ? `:${siblings.indexOf(node)}` : ''}`);
		}
		return parts.join('>');
	};
	// UI layer only: skip the thousands of network <path>/<line> nodes, keep SVG text labels.
	const nodes = [...document.querySelectorAll('body *')].filter((el) => !(el instanceof SVGElement) || el.tagName === 'text');
	const styles = {};
	for (const el of nodes) {
		if (!visible(el)) continue;
		const s = getComputedStyle(el);
		const r = el.getBoundingClientRect();
		const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(' ').slice(0, 60);
		styles[keyOf(el)] = { box: [r.x, r.y, r.width, r.height].map((v) => Math.round(v)), text: own, ...Object.fromEntries(props.map((p) => [p, s.getPropertyValue(p)])) };
	}
	const animations = document.getAnimations().map((a) => {
		const t = a.effect?.getTiming?.() ?? {};
		const target = a.effect?.target;
		return { name: a.animationName ?? a.transitionProperty ?? a.id ?? 'waapi', target: target ? `${target.tagName?.toLowerCase()}.${[...(target.classList ?? [])].filter((c) => !c.startsWith('svelte-')).join('.')}` : '', duration: t.duration, delay: t.delay, easing: t.easing, iterations: t.iterations, fill: t.fill };
	}).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
	// Network SVG fingerprint: every element with all its attributes, in document order. Refactors of the
	// network rendering must reproduce this exactly at every settled step.
	const network = [...document.querySelectorAll('.network-svg *')].map((el) => `${el.tagName}${[...el.attributes].filter((a) => !/^svelte-/.test(a.value)).map((a) => ` ${a.name}="${a.value.replace(/\s*svelte-[a-z0-9]+/g, '')}"`).join('')}`);
	return { styles, animations, network, timers: window.__qcTimers?.splice(0) ?? [] };
}

async function run(viewportName, motion) {
	const vp = VIEWPORTS[viewportName];
	const dir = `${args.out}/${viewportName}-${motion}/`;
	mkdirSync(dir, { recursive: true });
	const browser = await chromium.launch({ channel: 'chrome', headless: true });
	const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: vp.mobile, hasTouch: vp.mobile, reducedMotion: motion === 'reduced' ? 'reduce' : 'no-preference' });
	await context.addInitScript(instrumentTimers);
	const page = await context.newPage();
	const errors = [];
	page.on('pageerror', (e) => errors.push(String(e)));
	page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
	const steps = [];
	const animated = motion === 'animated';
	const wait = (ms) => page.waitForTimeout(ms);
	const visible = (sel) => page.locator(sel).first().isVisible().catch(() => false);
	const capture = async (tag, suffix = '') => {
		const index = String(steps.length + 1).padStart(2, '0');
		const name = `${index}-${tag.replace(/[^a-z0-9-]+/gi, '_').slice(0, 60)}${suffix}`;
		if (!suffix.startsWith('@')) {
			// Settled steps: wait for finite animations to finish and two frames to paint, so runs line up exactly.
			await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getTiming?.().iterations === Infinity), null, { timeout: 8000 }).catch(() => {});
			await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
		}
		const data = await page.evaluate(snapshot, STYLE_PROPS);
		await page.screenshot({ path: `${dir}${name}.png` });
		steps.push({ name, ...data });
	};
	// Animated mode also captures mid-transition frames at fixed offsets after an action.
	const settle = async (tag, settleMs) => {
		if (animated) {
			let elapsed = 0;
			for (const at of [400, 1500]) { await wait(at - elapsed); elapsed = at; await capture(tag, `@${at}ms`); }
			await wait(Math.max(0, settleMs - elapsed));
		} else await wait(settleMs);
	};

	await page.goto(args.url, { waitUntil: 'networkidle' });
	await wait(800);
	// The motion choice only appears when the device prefers reduced motion; otherwise the Opening starts.
	if (await visible('.motion-choice')) {
		await capture('motion-choice');
		await page.getByRole('button', { name: animated ? /Animated/i : /Reduced Motion/i }).click();
	}
	await settle('opening', animated ? 1600 : 1500);
	if (await visible('.orientation-prompt')) { await capture('orientation'); await page.locator('.orientation-prompt button').click(); await wait(800); }
	if (await visible('.opening-skip')) await page.locator('.opening-skip').click();
	await wait(animated ? 6000 : 3000);
	await capture('opening-settled');

	let lastFrame = '';
	for (let step = 0; step < 90; step++) {
		if (await visible('.ending-card')) break;
		if (await visible('.orientation-prompt')) { await page.locator('.orientation-prompt button').click(); await wait(800); continue; }
		if (await visible('.chapter-evidence')) {
			// The eyebrow line (e.g. "Mexican | 1930 Census") identifies each of the 19 cards.
			const label = (await page.locator('.chapter-evidence .selected-edge-note').first().textContent().catch(() => '')).trim();
			const count = (await page.locator('.evidence-count').first().textContent().catch(() => '')).replace(/\s/g, '').replace('/', 'of');
			const frameTag = `ev-${count}-${label}`;
			if (frameTag !== lastFrame) {
				await capture(frameTag);
				const details = page.locator('.chapter-evidence details').first();
				if (await details.isVisible().catch(() => false)) {
					await details.locator('summary').click({ timeout: 4000 }).catch(() => {});
					await wait(300);
					await capture(frameTag, '-sources');
					await details.locator('summary').click({ timeout: 4000 }).catch(() => {});
					await wait(200);
				}
				lastFrame = frameTag;
			}
			const primary = page.locator('.evidence-primary').first();
			if (await primary.isVisible()) { await primary.click(); await settle(`${frameTag}-next`, animated ? 4500 : 1800); continue; }
		}
		if (await visible('.opening-next')) {
			// Name chapter steps by destination (e.g. "02 · Origin vs Descent"), not by loop count, so runs line up.
			const next = ((await page.locator('.opening-next').first().getAttribute('aria-label').catch(() => '')) ?? '').replace(/^Enter Chapter /, '');
			await capture(`handoff-to-${next}`);
			await page.locator('.opening-next').first().click();
			await settle(`chapter-enter-${next}`, animated ? 11000 : 4000);
			continue;
		}
		if (await visible('.evidence-toggle')) { await capture('chapter-live'); await page.locator('.evidence-toggle').first().click(); await wait(1500); continue; }
		await wait(1500);
	}
	await wait(animated ? 11000 : 2500);
	await capture('ending');

	const styles = Object.fromEntries(steps.map(({ name, styles }) => [name, styles]));
	writeFileSync(`${dir}styles.json`, JSON.stringify(styles));
	writeFileSync(`${dir}network.json`, JSON.stringify(Object.fromEntries(steps.filter(({ name }) => !name.includes('@')).map(({ name, network }) => [name, network]))));
	writeFileSync(`${dir}motion.json`, JSON.stringify({ errors, steps: steps.map(({ name, animations, timers }) => ({ name, animations, timers })) }, null, 1));
	await browser.close();
	console.log(`${viewportName}-${motion}: ${steps.length} steps, ${errors.length} console errors`);
}

// Runs are sequential: parallel browsers compete for CPU and shift animation timing between runs.
for (const viewport of args.viewports.split(',')) for (const motion of args.motion.split(',')) await run(viewport, motion);
