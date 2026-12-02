import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { catalog } from '../.vitepress/data/catalog';
import { sample } from '../../src/samples.ts';

// the build runs from the root of the repository
const root = process.cwd();
const families = ['basic', 'finance', 'distribution', 'comparison', 'circular', 'flow', 'diagram', 'grid', 'map', 'domain', 'themes/energy', 'themes/living'];
/** The file that draws a chart type: what "Edit this page" opens. */
function source(kind: string): string | undefined {
  const type = (sample(kind, 1) as { type: string }).type;
  for (const f of families)
    for (const file of [`src/charts/${f}/${type}.ts`, `src/charts/${f}/${type}/index.ts`]) if (existsSync(resolve(root, file))) return file;
  return undefined;
}

export default { paths: () => catalog.map((e) => ({ params: { id: e.id, source: source(e.kind), title: e.title, description: `${e.title} in SVG: ${e.what} ${e.when} Live code to change and run, for React, Next.js, Vue, Svelte, Angular, Symfony, Laravel and HTML. Free, MIT.` } })) };
