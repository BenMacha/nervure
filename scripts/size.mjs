// The size of the one-file build is a promise: it fails when it grows past the budget.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const BUDGET = 180 * 1024;
const size = gzipSync(readFileSync(new URL('../cdn/nervure.min.js', import.meta.url))).length;
console.log(`${(size / 1024).toFixed(1)} kB gzipped, budget ${BUDGET / 1024} kB`);
if (size > BUDGET) process.exit(1);

// The Mermaid reader is a file of its own (`nervure/mermaid`, cdn/nervure.mermaid.min.js): it stays small.
const MERMAID = 12 * 1024;
const mermaid = gzipSync(readFileSync(new URL('../cdn/nervure.mermaid.min.js', import.meta.url))).length;
console.log(`mermaid: ${(mermaid / 1024).toFixed(1)} kB gzipped, budget ${MERMAID / 1024} kB`);
if (mermaid > MERMAID) process.exit(1);
