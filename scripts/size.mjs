// The size of the one-file build is a promise: it fails when it grows past the budget.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const BUDGET = 132 * 1024;
const size = gzipSync(readFileSync(new URL('../cdn/nervure.min.js', import.meta.url))).length;
console.log(`${(size / 1024).toFixed(1)} kB gzipped, budget ${BUDGET / 1024} kB`);
if (size > BUDGET) process.exit(1);
