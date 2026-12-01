// Gathers what the MCP server answers from: mcp/data.json, written at each build.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const load = async (file) => {
  const r = await build({ entryPoints: [file], bundle: true, format: 'esm', write: false });
  return import(`data:text/javascript;base64,${Buffer.from(r.outputFiles[0].contents).toString('base64')}`);
};
const { catalog } = await load('docs/.vitepress/data/catalog.ts');
const { literal, tabsFor } = await load('docs/.vitepress/data/code.ts');
const { sample } = await load('src/samples.ts');
const specs = JSON.parse(readFileSync('docs/.vitepress/data/specs.json', 'utf8'));
const short = (v) =>
  Array.isArray(v)
    ? v.slice(0, 8).map(short)
    : v && typeof v === 'object'
      ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, short(x)]))
      : v;
const charts = catalog.map((e) => {
  const spec = short(sample(e.kind, 4));
  return {
    id: e.id,
    kind: e.kind,
    type: spec.type,
    title: e.title,
    family: e.family,
    what: e.what,
    when: e.when,
    spec: literal(spec),
  };
});
const guides = Object.fromEntries(
  readdirSync('docs/guide')
    .filter((f) => f.endsWith('.md'))
    .map((f) => [
      f.slice(0, -3),
      readFileSync(`docs/guide/${f}`, 'utf8')
        .replace(/^---[\s\S]*?---\n/, '')
        .replace(/<ClientOnly>[\s\S]*?<\/ClientOnly>\n?/g, '')
        .trim(),
    ]),
);
const frameworks = Object.fromEntries(
  tabsFor({ type: 'TYPE' }).map((t) => [
    t.name.toLowerCase(),
    t.code.replace(/\{ type: 'TYPE' \}/g, '/* SPEC */').replace(/\{"type":"TYPE"\}/g, '/* SPEC AS JSON */'),
  ]),
);
const index = JSON.parse(readFileSync('maps/index.json', 'utf8'));
const maps = [
  { path: 'world', name: 'World' },
  { path: 'continents', name: 'Continents' },
  ...index.continents,
  ...index.countries.map(({ path, code, name, name_fr, name_ar, regions }) => ({
    path,
    code,
    name,
    name_fr,
    name_ar,
    regions,
  })),
  { path: 'france/departements', name: 'French departments' },
  { path: 'tunisia/delegations', name: 'Delegations of Tunisia' },
  ...index.france.map(({ path, name }) => ({ path, name: `Municipalities of ${name}` })),
];
writeFileSync(
  'mcp/data.json',
  JSON.stringify({
    version: JSON.parse(readFileSync('package.json', 'utf8')).version,
    charts,
    specs,
    guides,
    frameworks,
    maps,
    shared: readFileSync('src/types.ts', 'utf8')
      .match(/export interface (Base|RenderOptions|AnimationOptions|ExportOptions|ChartHandle)[\s\S]*?\n\}/g)
      .join('\n\n'),
  }),
);
console.log(`${charts.length} charts, ${Object.keys(guides).length} guides, ${maps.length} maps`);
