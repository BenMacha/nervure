// Writes src/icons/index.ts from the files of src/icons: run it after adding or removing an icon.
import { readdirSync, writeFileSync } from 'node:fs';

const dir = new URL('../src/icons/', import.meta.url);
const files = readdirSync(dir)
  .filter((f) => f.endsWith('.ts') && f !== 'index.ts')
  .sort();
const camel = (s) => s.replace(/-(\w)/g, (_, c) => c.toUpperCase());
const names = files.map((f) => f.slice(0, -3));
const lines = [
  '// Written by scripts/generate.mjs from the files of this folder. Do not edit.',
  ...names.map((n) => `import { ${camel(n)} } from './${n}.ts';`),
  '',
  ...names.map((n) => `export { ${camel(n)} } from './${n}.ts';`),
  '',
  '/** Every icon, by name. */',
  'export const icons = {',
  ...names.map((n) => `  '${n}': ${camel(n)},`),
  '} as const;',
  '',
  '/** The name of an icon of the set. */',
  'export type IconName = keyof typeof icons;',
  '',
];
writeFileSync(new URL('index.ts', dir), lines.join('\n'));
console.log(`${names.length} icons in src/icons/index.ts`);
