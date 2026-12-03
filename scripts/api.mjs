// Writes docs/api.md and the fields of each chart from the comments of the types, so that the pages always match the code.
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8').trim();
const types = read('types.ts').replace(/^(import|export) type .*\n/gm, '');
const files = readdirSync(new URL('../src/specs/', import.meta.url)).map((f) => read(`specs/${f}`));
const specs = {};
for (const source of [types, ...files]) {
  for (const m of source.matchAll(/(?:\/\*\*[^\n]*\*\/\n)?export interface (\w+Spec) extends [\s\S]*?\n\}/g)) {
    const type = /type: '(\w+)'/.exec(m[0])?.[1];
    // The names used by the spec (a point, a node) come with it.
    const uses = [...new Set([...m[0].matchAll(/: ([A-Z]\w+)(?:\[\])?;/g)].map((x) => x[1]))].flatMap(
      (name) =>
        source.match(
          new RegExp(
            `(?:\\/\\*\\*[^\\n]*\\*\\/\\n)?export (?:interface ${name} |type ${name} =)[\\s\\S]*?(?:\\n\\}|;)`,
          ),
        )?.[0] ?? [],
    );
    const parent = /extends (\w+)/.exec(m[0])?.[1];
    if (parent !== 'Base')
      uses.unshift(
        source.match(new RegExp(`(?:export )?interface ${parent} [\\s\\S]*?\\n\\}`))?.[0] ?? '',
        source.match(/export interface Candle [\s\S]*?\n\}/)?.[0] ?? '',
      );
    if (type)
      specs[type] = [m[0], ...new Set(uses)]
        .filter(Boolean)
        .join('\n\n')
        .replace(/^export /gm, '');
  }
}
mkdirSync(new URL('../docs/.vitepress/data/', import.meta.url), { recursive: true });
writeFileSync(new URL('../docs/.vitepress/data/specs.json', import.meta.url), JSON.stringify(specs, null, 1));
const live = read('live.ts')
  .split('\n')
  .filter((l) => /^export (interface|type|function)|^\/\*\* /.test(l))
  .map((l) => l.replace(/ \{$/, ' { … }'))
  .join('\n');
writeFileSync(
  new URL('../docs/api.md', import.meta.url),
  `---
description: Every function, option and field of nervure.
---

# API

Written from the source at each release. The fields of each chart are on [its page](/charts/).

## Functions

| Function | From | Does |
|---|---|---|
| \`createChart(host, spec, options?)\` | \`nervure\` | draws a chart and returns its handle |
| \`registerChart(type, definition)\` | \`nervure\` | adds [your own type](/guide/custom) |
| \`createChart\`, \`load\` | \`@nervure/chart/lazy\` | [fetches each type when drawn](/guide/size) |
| \`Chart\` | \`@nervure/chart/react\` | React component |
| \`NervureChart\` | \`@nervure/chart/vue\` | Vue component |
| \`chart\` | \`@nervure/chart/svelte\` | Svelte action |
| \`<nervure-chart>\` | \`@nervure/chart/element\` | web component |
| \`chartController\` | \`@nervure/chart/stimulus\` | Stimulus controller |
| \`live\`, \`poll\`, \`events\`, \`socket\`, \`append\` | \`@nervure/chart/live\` | [live data](/guide/live) |
| \`eventStream\` | \`@nervure/chart/server\` | event stream for your server |
| \`createDashboard\` | \`@nervure/chart/dashboard\` | [dashboards](/guide/dashboards) |
| \`loadMap\`, \`listMaps\` | \`@nervure/chart/maps\` | [map files](/guide/maps) |
| \`sample\`, \`samples\` | \`@nervure/chart/samples\` | made-up data |
| \`fromMermaid\`, \`parseMermaid\` | \`@nervure/chart/mermaid\` | [Mermaid text as a spec](/guide/mermaid) |
| \`types3d\` | \`@nervure/chart/3d\` | registers the [3D charts](/guide/3d) when imported |
| \`typesThemes\` | \`@nervure/chart/themes\` | registers the [theme charts](/guide/themes) when imported |

## Options, handle and basic charts

\`\`\`ts
${types}
\`\`\`

## Live data

\`\`\`ts
${live}
\`\`\`
`,
);
console.log(`${Object.keys(specs).length} specs`);
