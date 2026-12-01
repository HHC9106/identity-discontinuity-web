// Compare two capture directories from scripts/qc/capture.mjs (see CLEANUP_PLAN.md, Phase 0).
//
//   node scripts/qc/compare.mjs <baseline-dir> <candidate-dir> [--pixel-tolerance 0] [--animated-tolerance 0.02]
//
// Per run (<viewport>-<motion>) it reports:
//   - computed-style / box differences per step (must be zero for every run),
//   - screenshot pixel differences: reduced runs must be pixel-identical (tolerance 0 by default);
//     animated mid-transition frames may differ by at most --animated-tolerance (fraction of pixels),
//   - motion fingerprint differences: the ordered setTimeout delays and the running animations
//     (name, duration, delay, easing, iterations) at each step.
// Exit code 1 if anything is over tolerance.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { parseArgs } from 'node:util';

const { chromium } = await import('playwright-core').catch(() => {
	console.error('playwright-core is not installed. Run: npm i --no-save playwright-core');
	process.exit(2);
});
const { values: opts, positionals: [baseDir, candDir] } = parseArgs({ allowPositionals: true, options: {
	'pixel-tolerance': { type: 'string', default: '0' },
	'animated-tolerance': { type: 'string', default: '0.02' },
	'max-report': { type: 'string', default: '12' },
} });
if (!baseDir || !candDir) { console.error('usage: compare.mjs <baseline-dir> <candidate-dir>'); process.exit(2); }

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage();
await page.setContent('<canvas id=a></canvas><canvas id=b></canvas>');
async function pixelDiff(fileA, fileB) {
	const a = readFileSync(fileA), b = readFileSync(fileB);
	if (a.equals(b)) return 0;
	return page.evaluate(async ([a64, b64]) => {
		const load = (src) => new Promise((ok) => { const img = new Image(); img.onload = () => ok(img); img.src = `data:image/png;base64,${src}`; });
		const [ia, ib] = await Promise.all([load(a64), load(b64)]);
		if (ia.width !== ib.width || ia.height !== ib.height) return 1;
		const read = (img, id) => { const c = document.getElementById(id); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, img.width, img.height).data; };
		const da = read(ia, 'a'), db = read(ib, 'b');
		let changed = 0;
		for (let i = 0; i < da.length; i += 4) if (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2]) > 6) changed++;
		return changed / (da.length / 4);
	}, [a.toString('base64'), b.toString('base64')]);
}

const maxReport = Number(opts['max-report']);
let failed = false;
const runs = readdirSync(baseDir).filter((d) => existsSync(`${baseDir}/${d}/styles.json`));
for (const run of runs) {
	const animated = run.endsWith('-animated');
	const out = [];
	if (!existsSync(`${candDir}/${run}/styles.json`)) { console.log(`✗ ${run}: missing in candidate`); failed = true; continue; }
	const sa = JSON.parse(readFileSync(`${baseDir}/${run}/styles.json`, 'utf8'));
	const sb = JSON.parse(readFileSync(`${candDir}/${run}/styles.json`, 'utf8'));
	const stepsA = Object.keys(sa), stepsB = Object.keys(sb);
	if (stepsA.join() !== stepsB.join()) out.push(`step sequence differs: ${stepsA.length} vs ${stepsB.length} steps`);
	// Mid-transition frames are timing-sensitive; their styles are compared only in reduced runs.
	let styleDiffs = 0;
	for (const step of stepsA.filter((s) => stepsB.includes(s) && !(animated && s.includes('ms')))) {
		const keys = new Set([...Object.keys(sa[step]), ...Object.keys(sb[step])]);
		for (const key of keys) {
			const x = sa[step][key], y = sb[step][key];
			if (JSON.stringify(x) === JSON.stringify(y)) continue;
			styleDiffs++;
			if (styleDiffs <= maxReport) {
				if (!x || !y) out.push(`[${step}] ${x ? 'removed' : 'added'}: ${key.slice(-110)}`);
				else out.push(`[${step}] ${key.slice(-90)}: ${Object.keys(x).filter((k) => JSON.stringify(x[k]) !== JSON.stringify(y[k])).map((k) => `${k} ${JSON.stringify(x[k])}→${JSON.stringify(y[k])}`).join('; ')}`);
			}
		}
	}
	if (styleDiffs) out.push(`${styleDiffs} element style/box differences`);
	if (existsSync(`${baseDir}/${run}/network.json`) && existsSync(`${candDir}/${run}/network.json`)) {
		// Attribute order is not meaningful (a persistent element may receive an attribute later than a fresh one).
		// Class token order is not meaningful either.
		const normalise = (line) => { const [tag, ...rest] = line.split(/ (?=[\w:-]+=")/); return [tag, ...rest.filter((attr) => attr !== 'class=""' && attr !== 'style=""').map((attr) => attr.startsWith('class="') ? `class="${attr.slice(7, -1).split(/\s+/).filter(Boolean).sort().join(' ')}"` : attr).sort()].join(' '); };
		const load = (dir) => Object.fromEntries(Object.entries(JSON.parse(readFileSync(`${dir}/${run}/network.json`, 'utf8'))).map(([k, v]) => [k, v.map(normalise)]));
		const na = load(baseDir);
		const nb = load(candDir);
		let netDiffs = 0;
		for (const step of Object.keys(na).filter((s) => nb[s])) {
			const a = na[step], b = nb[step];
			if (a.join('\n') === b.join('\n')) continue;
			netDiffs++;
			const i = a.findIndex((line, index) => line !== b[index]);
			if (netDiffs <= maxReport) out.push(`[${step}] network SVG differs (${a.length} vs ${b.length} elements); first at #${i}:\n        - ${(a[i] ?? '').slice(0, 240)}\n        + ${(b[i] ?? '').slice(0, 240)}`);
		}
		if (netDiffs) out.push(`${netDiffs} steps with network SVG differences`);
	}
	const tolerance = Number(opts['pixel-tolerance']);
	const animatedTolerance = Number(opts['animated-tolerance']);
	let worst = 0;
	for (const png of readdirSync(`${baseDir}/${run}`).filter((f) => f.endsWith('.png'))) {
		const other = `${candDir}/${run}/${png}`;
		if (!existsSync(other)) { out.push(`missing screenshot ${png}`); continue; }
		const diff = await pixelDiff(`${baseDir}/${run}/${png}`, other);
		worst = Math.max(worst, diff);
		const limit = animated && png.includes('ms') ? animatedTolerance : tolerance;
		if (diff > limit) out.push(`pixels ${png}: ${(diff * 100).toFixed(3)}% changed (limit ${(limit * 100).toFixed(3)}%)`);
	}
	const ma = JSON.parse(readFileSync(`${baseDir}/${run}/motion.json`, 'utf8'));
	const mb = JSON.parse(readFileSync(`${candDir}/${run}/motion.json`, 'utf8'));
	const timersA = ma.steps.flatMap((s) => s.timers.map((t) => t.join(':'))).join(' ');
	const timersB = mb.steps.flatMap((s) => s.timers.map((t) => t.join(':'))).join(' ');
	if (timersA !== timersB) out.push('setTimeout delay sequence differs (motion timing changed)');
	const animKey = (m) => JSON.stringify(m.steps.filter((s) => !s.name.includes('ms')).map((s) => s.animations.map(({ name, duration, delay, easing, iterations }) => [name, duration, delay, easing, iterations])));
	if (animKey(ma) !== animKey(mb)) out.push('running animation definitions differ (duration/delay/easing/name)');
	if (mb.errors.length) out.push(`${mb.errors.length} console errors: ${mb.errors[0].slice(0, 120)}`);
	const bad = out.length > 0;
	failed ||= bad;
	console.log(`${bad ? '✗' : '✓'} ${run}: ${stepsA.length} steps, worst pixel diff ${(worst * 100).toFixed(3)}%`);
	for (const line of out) console.log(`    ${line}`);
}
await browser.close();
process.exit(failed ? 1 : 0);
