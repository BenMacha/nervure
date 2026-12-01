// Writes docs/api.md from the comments of src/types.ts, so that the page always matches the code.
import { readFileSync, writeFileSync } from 'node:fs';

const block = (file) => readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8').trim();
const live = block('live.ts')
  .split('\n')
  .filter((l) => /^export (interface|type|function)|^\/\*\* /.test(l))
  .map((l) => l.replace(/ \{$/, ' { … }'))
  .join('\n');
writeFileSync(
  new URL('../docs/api.md', import.meta.url),
  `---
description: Every field of the nervure specs, options and methods.
---

# API

Written from the source at each release.

## Functions

| Function | From | Does |
|---|---|---|
| \`createChart(host, spec, options?)\` | \`nervure\` | draws a chart and returns its handle |
| \`Chart\` | \`nervure/react\` | React component |
| \`NervureChart\` | \`nervure/vue\` | Vue component |
| \`chart\` | \`nervure/svelte\` | Svelte action |
| \`<nervure-chart>\` | \`nervure/element\` | web component |
| \`live\`, \`poll\`, \`events\`, \`socket\`, \`append\` | \`nervure/live\` | live data |
| \`eventStream\` | \`nervure/server\` | event stream for your server |

## Specs, options and handle

\`\`\`ts
${block('types.ts')}
\`\`\`

## Live data

\`\`\`ts
${live}
\`\`\`
`,
);
