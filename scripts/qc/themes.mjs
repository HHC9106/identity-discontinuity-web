// Card theme report for the 19 evidence cards (see CLEANUP_PLAN.md).
//
//   node scripts/qc/themes.mjs <capture-dir>/<viewport>-reduced [--json out.json]
//
// Intended design: every archive card uses one of exactly two themes, Light or Dark, and all cards
// in a theme share the same colours for each role. This reads styles.json from capture.mjs, classifies
// each card by its panel background, and lists every role colour so deviations from the theme are visible.
import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const { values: opts, positionals: [runDir] } = parseArgs({ allowPositionals: true, options: { json: { type: 'string' } } });
if (!runDir) { console.error('usage: themes.mjs <capture-dir>/<viewport>-reduced [--json out.json]'); process.exit(2); }
const styles = JSON.parse(readFileSync(`${runDir}/styles.json`, 'utf8'));

// Role → how to find it in an element key (last path segment), and which property to report.
const ROLES = [
	['panel', /^div\..*located-evidence/, 'background-color'],
	['panel border', /^div\..*located-evidence/, 'border-left'],
	['eyebrow', /selected-edge-note/, 'color'],
	['perspective', /perspective-label/, 'color'],
	['association', /association-label/, 'color'],
	['title', /^(h2|p\.documentary-summary)/, 'color'],
	['subtitle', /chapter-two-scope/, 'color'],
	['body', /evidence-narrative/, 'color'],
	['quote', /text-evidence/, 'color'],
	['image caption', /^(figcaption|span)(?!.*archive-detail)/, 'color', /figcaption/],
	['image link', /archive-detail-trigger/, 'color'],
	['sources toggle', /^summary/, 'color'],
	['back button', /^button\.directional-action(?!.*evidence-primary)/, 'color'],
	['next button', /^button\..*evidence-primary/, 'color'],
	['count', /evidence-count/, 'color'],
	['divider', /^footer\..*evidence-footer/, 'border-top'],
];

const luminance = (rgb) => {
	const [r, g, b] = (rgb.match(/[\d.]+/g) ?? [0, 0, 0]).map(Number);
	return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};

const cards = [];
for (const [step, elements] of Object.entries(styles)) {
	if (!/^\d+-ev-/.test(step) || step.endsWith('-sources')) continue;
	const entries = Object.entries(elements);
	const last = (key) => key.split('>').at(-1);
	const card = { step: step.replace(/^\d+-ev-/, ''), roles: {} };
	for (const [role, pattern, prop, ancestor] of ROLES) {
		const hits = entries.filter(([key]) => pattern.test(last(key)) && (!ancestor || ancestor.test(key)) && key.includes('located-evidence'));
		const values = [...new Set(hits.map(([, s]) => s[prop]).filter(Boolean))];
		if (values.length) card.roles[role] = values.join(' | ');
	}
	card.theme = card.roles.panel ? (luminance(card.roles.panel) > 0.5 ? 'Light' : 'Dark') : '?';
	cards.push(card);
}

// The most common value per role within a theme is treated as that theme's reference.
const reference = {};
for (const theme of ['Light', 'Dark']) {
	reference[theme] = {};
	for (const [role] of ROLES) {
		const counts = {};
		for (const card of cards.filter((c) => c.theme === theme && c.roles[role])) counts[card.roles[role]] = (counts[card.roles[role]] ?? 0) + 1;
		const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
		if (top) reference[theme][role] = top[0];
	}
}

const lines = [`Cards: ${cards.length} · Light: ${cards.filter((c) => c.theme === 'Light').length} · Dark: ${cards.filter((c) => c.theme === 'Dark').length}`, ''];
for (const theme of ['Light', 'Dark']) {
	lines.push(`${theme} theme reference (most common value per role):`);
	for (const [role, value] of Object.entries(reference[theme])) lines.push(`  ${role.padEnd(15)} ${value}`);
	lines.push('');
}
lines.push('Per card (✱ = differs from its theme reference):');
for (const card of cards) {
	const deviations = Object.entries(card.roles).filter(([role, value]) => reference[card.theme]?.[role] && reference[card.theme][role] !== value);
	lines.push(`  ${card.theme.padEnd(5)} ${card.step.slice(0, 70)}${deviations.length ? '' : '  (matches)'}`);
	for (const [role, value] of deviations) lines.push(`        ✱ ${role}: ${value}  (theme: ${reference[card.theme][role]})`);
}
console.log(lines.join('\n'));
if (opts.json) writeFileSync(opts.json, JSON.stringify({ reference, cards }, null, 1));
