// @ts-expect-error The browser project has no Node type dependency; Vite runs this hook in Node.
import { rm } from 'node:fs/promises';
import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

const excludedArchiveScans = [
  'census-1970-origin-race-questionnaire.webp',
  'wong-kim-ark-departure-1894.webp',
];

export default defineConfig({
  base: '/identity-discontinuity-web/',
  plugins: [
    svelte(),
    {
      name: 'exclude-unused-archive-scans',
      apply: 'build',
      async writeBundle({ dir }) {
        if (!dir) return;
        // Vite copies public before writeBundle. Remove only these copies from the output.
        await Promise.all(excludedArchiveScans.map((file) =>
          rm(`${dir}/archives/${file}`, { force: true }),
        ));
      },
    },
  ],
  build: { sourcemap: false },
});
