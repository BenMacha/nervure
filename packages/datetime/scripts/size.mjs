// Budget: the whole picker, every mode, zone and language, stays small.
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const pkg = new URL('../', import.meta.url);
const BUDGET = 18 * 1024; // bytes gzipped, cdn/nervure-datetime.min.js
const size = gzipSync(readFileSync(new URL('cdn/nervure-datetime.min.js', pkg)), { level: 9 }).length;
console.log(`cdn/nervure-datetime.min.js: ${(size / 1024).toFixed(1)} kB gzipped, budget ${BUDGET / 1024} kB`);
if (size > BUDGET) process.exit(1);
