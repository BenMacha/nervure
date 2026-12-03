// The size of the one-file build is a promise: it fails when it grows past the budget.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const BUDGET = 180 * 1024;
const size = gzipSync(readFileSync(new URL('../cdn/nervure.min.js', import.meta.url))).length;
console.log(`${(size / 1024).toFixed(1)} kB gzipped, budget ${BUDGET / 1024} kB`);
if (size > BUDGET) process.exit(1);

// The Mermaid reader is a file of its own (`@nervure/chart/mermaid`, cdn/nervure.mermaid.min.js): it stays small.
const MERMAID = 12 * 1024;
const mermaid = gzipSync(readFileSync(new URL('../cdn/nervure.mermaid.min.js', import.meta.url))).length;
console.log(`mermaid: ${(mermaid / 1024).toFixed(1)} kB gzipped, budget ${MERMAID / 1024} kB`);
if (mermaid > MERMAID) process.exit(1);

// The 3D family is a file of its own too (`@nervure/chart/3d`, cdn/nervure.3d.min.js), loaded after nervure.min.js.
const THREE_D = 36 * 1024;
const three = gzipSync(readFileSync(new URL('../cdn/nervure.3d.min.js', import.meta.url))).length;
console.log(`3d: ${(three / 1024).toFixed(1)} kB gzipped, budget ${THREE_D / 1024} kB`);
if (three > THREE_D) process.exit(1);

// The theme charts (weather, nature, energy, everyday life) are a file of their own (`@nervure/chart/themes`,
// cdn/nervure.themes.min.js), loaded after nervure.min.js.
const THEMES = 64 * 1024;
const themes = gzipSync(readFileSync(new URL('../cdn/nervure.themes.min.js', import.meta.url))).length;
console.log(`themes: ${(themes / 1024).toFixed(1)} kB gzipped, budget ${THEMES / 1024} kB`);
if (themes > THEMES) process.exit(1);
