<p align="center"><img src="https://raw.githubusercontent.com/nervurejs/nervure/main/docs/public/wordmark.svg" alt="nervure" width="360"></p>

<p align="center"><b>nervure, JavaScript charts for React, Vue, Svelte, Angular and HTML.</b><br>295 animated SVG charts, maps and diagrams (272 types), live data, dashboards, SVG, PNG and CSV export. No dependency. Animated icons, Symfony and Laravel too.</p>

<p align="center"><a href="https://nervurejs.github.io">Documentation</a> · <a href="https://nervurejs.github.io/charts/">Charts</a> · <a href="https://nervurejs.github.io/icons/">Icons</a> · <a href="https://nervurejs.github.io/editor">Editor</a> · <a href="https://nervurejs.github.io/ai/">AI assistants</a> · <a href="https://nervurejs.github.io/guide/live">Live data</a></p>

<p align="center">
  <a href="https://github.com/nervurejs/nervure/actions/workflows/ci.yml"><img src="https://github.com/nervurejs/nervure/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://www.npmjs.com/package/@nervure/chart"><img src="https://img.shields.io/npm/v/@nervure/chart.svg?label=%40nervure%2Fchart&color=2a9d8f" alt="@nervure/chart on npm"></a>
  <a href="https://www.npmjs.com/package/nervure"><img src="https://img.shields.io/npm/v/nervure.svg?label=nervure&color=2a9d8f" alt="nervure on npm"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2a9d8f.svg" alt="MIT license"></a>
</p>

![Charts drawn by nervure](https://raw.githubusercontent.com/nervurejs/nervure/main/docs/public/preview.svg)

## Why nervure

- **Plain SVG.** No canvas, no virtual DOM, nothing to install beside it. Style it, inspect it, print it.
- **Animated.** Charts draw themselves once, and stay still for people who ask for reduced motion.
- **Yours to change.** Palette, colours by name, titles, labels, reference lines and notes, from the spec or later from code.
- **Careful with labels.** They skip, shorten, turn or move apart instead of overlapping.
- **Safe and accessible.** Data is never parsed as HTML. Charts are described to screen readers, and clickable marks work with the keyboard.
- **Exports.** SVG and PNG, including your own header or watermark.

## The nervure family

| Package | What it gives | Install |
|---|---|---|
| [`@nervure/chart`](https://www.npmjs.com/package/@nervure/chart) | Charts, maps and diagrams in plain SVG, for JavaScript, React, Vue, Svelte, Angular and HTML ([docs](https://nervurejs.github.io/charts/)) | `npm install @nervure/chart` |
| [`@nervure/icons`](https://www.npmjs.com/package/@nervure/icons) | 1,003 animated SVG icons drawn by hand, mono, two colours or four tints of their own, each with its page, for HTML, web components, React and Vue ([gallery](https://nervurejs.github.io/icons/), [guide](https://nervurejs.github.io/icons/guide)) | `npm install @nervure/icons` |
| [`@nervure/datetime`](https://www.npmjs.com/package/@nervure/datetime) | Date and time picker: a day, a range, a week, a month, a quarter, a year or a time, in any time zone and 28 languages. HTML, web component, React and Vue | `npm install @nervure/datetime` |
| [`nervure/symfony`](https://packagist.org/packages/nervure/symfony) | Symfony UX bundle: Twig component and function, Stimulus, Turbo, Live Components ([guide](https://nervurejs.github.io/guide/symfony-laravel#symfony-nervure-symfony), [source](https://github.com/nervurejs/symfony)) | `composer require nervure/symfony` |
| [`nervure/laravel`](https://packagist.org/packages/nervure/laravel) | Blade component and directive, Livewire ([guide](https://nervurejs.github.io/guide/symfony-laravel#laravel-nervure-laravel), [source](https://github.com/nervurejs/laravel)) | `composer require nervure/laravel` |
| [`nervure`](https://www.npmjs.com/package/nervure) | The whole JavaScript family in one package: `nervure` is `@nervure/chart`, `nervure/icons` is `@nervure/icons`, `npx -y nervure` the MCP server ([details](https://nervurejs.github.io/guide/install#the-whole-family-nervure)) | `npm install nervure` |

Each one installs on its own and has no dependency (`nervure` only brings the two others). Projects that import from `nervure` keep working: since 0.15 the charts are published as `@nervure/chart`, and `nervure` re-exports them. The icons:

```html
<script type="module">
  import '@nervure/icons/element';
</script>

<nv-icon name="bell" animate="hover"></nv-icon>
```

```jsx
import { Icon } from '@nervure/icons/react'; // or { NvIcon } from '@nervure/icons/vue'

<Icon name="download" variant="duo" animate="hover" />
```

## Install

```bash
npm install @nervure/chart
yarn add @nervure/chart
pnpm add @nervure/chart
bun add @nervure/chart
deno add npm:@nervure/chart
```

Or the whole family, charts and icons, in one package: `npm install nervure` (`import { createChart } from 'nervure'` keeps working).

Or one script tag:

```html
<script src="https://cdn.jsdelivr.net/npm/@nervure/chart@0.15"></script>
<script src="https://unpkg.com/@nervure/chart@0.15"></script>
```

## Use

```ts
import { createChart } from '@nervure/chart';

const chart = createChart(document.querySelector('#chart'), {
  type: 'xy',
  categories: ['Jan', 'Feb', 'Mar', 'Apr'],
  legend: true,
  series: [
    { name: 'This year', data: [12, 18, 25, 31] },
    { name: 'Last year', data: [10, 14, 20, 24], dashed: true },
  ],
});
```

The element needs a height. The chart follows its size.

| Framework | Import |
|---|---|
| JavaScript, TypeScript | `nervure` |
| React, Next.js, Remix, Gatsby | `@nervure/chart/react` |
| Vue 3, Nuxt | `@nervure/chart/vue` |
| Svelte, SvelteKit | `@nervure/chart/svelte` |
| Angular, Solid, Astro, Lit, plain HTML | `@nervure/chart/element`: `<nervure-chart>` |
| Symfony UX and Turbo, Rails, Laravel | `@nervure/chart/stimulus`, or `<nervure-chart>` |
| Live data | `@nervure/chart/live`, and `@nervure/chart/server` on your server |
| Dashboards | `@nervure/chart/dashboard` |
| Maps | `@nervure/chart/maps` |
| Mermaid text | `@nervure/chart/mermaid`: `fromMermaid(text)` gives a spec ([guide](https://nervurejs.github.io/guide/mermaid)) |

Guides: [frameworks](https://nervurejs.github.io/guide/frameworks), [Symfony and Laravel](https://nervurejs.github.io/guide/symfony-laravel), [CDN](https://nervurejs.github.io/guide/cdn).

## Charts

| Family | Types |
|---|---|
| Lines, areas, bars | `xy`: lines (straight, smooth, steps), areas, bands, bars (grouped, stacked, horizontal), mixed, two axes, log scale, sparklines |
| Shares | `pie`, `treemap`, `pack`, `waffle`, `marimekko`, `sunburst`, `icicle`, `venn`, `pictogram` |
| Finance | `candlestick`, `ohlc`, `heikinashi`, `renko`, with volume and moving averages |
| Distribution | `histogram`, `boxplot`, `violin`, `beeswarm`, `ridgeline`, `errorbar`, `hexbin`, `scatter` |
| Comparison | `lollipop`, `dumbbell`, `bullet`, `slope`, `bump`, `pareto`, `likert`, `population`, `progress`, `parallel`, `waterfall`, `bars3d`, `kpi` |
| Time | `stream`, `horizon`, `calendar`, `timeline` (Gantt), `events` |
| Circular | `radar`, `rose`, `radialbar`, `polar`, `chord`, `gauge`, `speedometer`, `liquid`, `thermometer` |
| Flow | `sankey`, `pipeline`, `funnel`, `tunnel`, `network`, `arc` |
| Diagrams | `flowchart`, `orgchart`, `mindmap`, `sequence`, `er`, `tree`, `dendrogram`, `quadrant`, `fishbone`, `cycle`, `triangle`, `steps` |
| Grids | `heatmap`, `punchcard`, `hexmap`, `triangles`, `ternary`, `wordcloud` |
| Domains | `pitch`, `circuit`, `bracket`, `podium`, `ranking`, `barrace`, `body`, `organ`, `ecg`, `floorplan`, `building`, `tables`, `parliament` |
| Maps | `map`: choropleth, points and routes, seven projections, true sizes, globe |

[See them all, with live code](https://nervurejs.github.io/charts/). Missing one? `registerChart` adds your own.

## Animation

```ts
createChart(host, spec, { animation: false });                              // drawn at once
createChart(host, spec, { animation: { start: 'visible' } });               // when the reader gets there
createChart(host, spec, { animation: { start: 'manual' } }).play();         // when you decide
createChart(host, spec, { animation: { speed: 2, effect: 'fade', easing: 'linear', stagger: false, delay: 200 } });
```

Charts do not move for people who ask for reduced motion.

## Zoom

```ts
createChart(host, spec, { zoom: true });                        // any chart: buttons, ctrl + wheel, two fingers, drag
createChart(host, { type: 'candlestick', zoom: true, data });   // drag to look closer, axes follow
```

## Export

```ts
createChart(host, spec, { toolbar: true });                                 // a menu: SVG, PNG, CSV
chart.download('png', 'orders', { title: 'Orders', caption: 'Source: me', background: '#fff' });
chart.toSVG(); await chart.toPNG({ scale: 3 }); chart.toCSV();
```

A title, a subtitle and a caption can be written in the file only.

## Style

```css
.sales { --nervure-palette: #264653, #e76f51, #2a9d8f; --nervure-label: #333; --nervure-font: Inter, sans-serif; }
.sales [data-series="Last year"] { opacity: 0.5; }
.sales [data-part="axes"] text { font-style: italic; }
```

Every mark is plain SVG, and what your stylesheet changes is kept in exports. `theme` takes `'light'`, `'dark'`, `'auto'` or your own colours. `setPalette` and `setColor` change them later.

## Figures

```ts
import { createFigure } from '@nervure/chart/figure';

createFigure(host, {
  value: 1284500,
  format: { currency: 'EUR', compact: true, letters: ['K', 'M', 'B'] },  // counts up to €1.3M
  compare: { value: 1100000, label: 'last year' },                       // ▲ 16.8% last year
});
```

Any chart takes the same `format`. [More](https://nervurejs.github.io/guide/figures).

## Live data

```ts
import { append, live, poll } from '@nervure/chart/live';

live(chart, spec, poll('/api/price', { every: 1000 }), {
  apply: (data, previous) => append(previous, data.time, { Price: data.price }, 60),
});
```

`events` reads server-sent events and `socket` a WebSocket. Retries, hidden tabs and bursts are handled. `@nervure/chart/server` streams from your own server.

## Maps

```ts
import { loadMap } from '@nervure/chart/maps';

createChart(host, { type: 'map', geo: await loadMap('countries/tn'), values: { 'TN-11': 1056 }, legend: true, zoom: true });
```

World, continents, regions of every country, French departments and municipalities, or your own GeoJSON and TopoJSON. [Sources and licenses](maps/README.md).

## Dashboards

```ts
import { createDashboard } from '@nervure/chart/dashboard';

createDashboard(host, { link: true, editable: true, items: [
  { id: 'revenue', title: 'Revenue', width: 8, spec: revenue },
  { id: 'goal', title: 'Goal', width: 4, spec: goal },
] });
```

Icons too: [`@nervure/icons`](https://nervurejs.github.io/icons/), 1,003 animated SVG icons of the same family, in [`packages/icons`](packages/icons/README.md).

## AI assistants

```bash
npx -y nervure                                  # MCP server, for any assistant
claude mcp add nervure -- npx -y nervure        # Claude Code
/plugin marketplace add nervurejs/nervure        # Claude Code plugin: skill and server
```

Pages for [Claude](https://nervurejs.github.io/ai/claude), [ChatGPT and Codex](https://nervurejs.github.io/ai/chatgpt), [Perplexity](https://nervurejs.github.io/ai/perplexity), [Cursor, Windsurf, Zed and JetBrains](https://nervurejs.github.io/ai/editors), [Copilot](https://nervurejs.github.io/ai/copilot), [Gemini](https://nervurejs.github.io/ai/gemini), [OpenCode, OpenClaw, Hermes and others](https://nervurejs.github.io/ai/open). Also a [skill](skills/nervure/SKILL.md) and [llms-full.txt](https://nervurejs.github.io/llms-full.txt).

## Size

You only ship what you draw.

| In your bundle | Gzipped |
|---|---|
| One chart (gauge, pie, candlestick) | 13 to 15 kB |
| Lines, areas and bars | 24 kB |
| Maps | 17 kB |
| All types except 3D (199) | 173 kB |
| The one-file build, with dashboards and maps | 178 kB |
| Its made-up data and dashboard templates, in a second file | 26 kB |
| The Mermaid reader, in a third file | 8 kB |
| The thirty 3D charts, in a fourth file | 35 kB |
| The 43 theme charts (weather, energy, transport, real estate, money…), in a fifth file | 52 kB |
| Animated icons, `@nervure/icons` (all 1,003) | 73 kB |

```ts
// Pick your charts
import { createChart, registerChart } from '@nervure/chart/core';
import { pie } from '@nervure/chart/charts/basic/pie';
registerChart('pie', pie);

// Or fetch each type the first time it is drawn: 12 kB at the start
import { createChart } from '@nervure/chart/lazy';
const chart = await createChart(host, spec);
```

In a framework, `@nervure/chart/react/core`, `@nervure/chart/vue/core` and `@nervure/chart/svelte/core` come without any chart. Measure again with `npm run bench`.

## Limits

Each mark is an SVG element: aim for a few thousand at most. PNG files use system fonts. Until 1.0, a minor version may change the spec. See the [changelog](CHANGELOG.md).

## Contribute

Read [CONTRIBUTING](CONTRIBUTING.md) and the [roadmap](ROADMAP.md). Work happens on `dev`. `main` is what is released.

```bash
npm install
npm run check      # lint, types, tests, size
npm run docs:dev   # documentation
```

## Sponsors

nervure is free and stays free. These companies pay for the time it takes, and use it in their products.

<table>
  <tr>
    <td align="center" width="33%">
      <a href="https://github.com/Kerkonia"><img src=".github/sponsors/kerkonia.png" height="64" alt="Kerkonia"></a><br>
      <b><a href="https://github.com/Kerkonia">Kerkonia</a></b><br>
      <sub>The company behind Pepprio and Pignelle</sub>
    </td>
    <td align="center" width="33%">
      <a href="https://github.com/pepprio"><img src=".github/sponsors/pepprio.svg" height="64" alt="Pepprio"></a><br>
      <b><a href="https://github.com/pepprio">Pepprio</a></b> · <a href="https://pepprio.com">pepprio.com</a><br>
      <sub>Every delivery order on one tablet, for restaurants</sub>
    </td>
    <td align="center" width="33%">
      <a href="https://github.com/Pignelle">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset=".github/sponsors/pignelle-clair.svg">
          <img src=".github/sponsors/pignelle.svg" height="64" alt="Pignelle">
        </picture>
      </a><br>
      <b><a href="https://github.com/Pignelle">Pignelle</a></b> · <a href="https://pignelle.com">pignelle.com</a><br>
      <sub>Tools for real estate agencies</sub>
    </td>
  </tr>
</table>

To support nervure yourself: [GitHub Sponsors](https://github.com/sponsors/BenMacha).

## Maintainer

<a href="https://github.com/BenMacha"><img src="https://github.com/BenMacha.png?size=160" width="80" height="80" alt="Ali Ben Macha" align="left"></a>

**[Ali Ben Macha](https://github.com/BenMacha)**, IT and generative AI project manager, full-stack developer (Symfony, React). Contributor to [Symfony](https://github.com/symfony/symfony/pulls?q=is%3Apr+author%3ABenMacha), [API Platform](https://github.com/api-platform/core/pulls?q=is%3Apr+author%3ABenMacha) and [Caddy](https://github.com/caddyserver/caddy/pulls?q=is%3Apr+author%3ABenMacha). [benmacha.tn](https://benmacha.tn) · contact@benmacha.tn

<br clear="left">

[![Ali Ben Macha: IT and AI project manager, nervure, Pepprio and open source contributions](https://raw.githubusercontent.com/BenMacha/BenMacha/main/profile-contrib/cover.svg)](https://github.com/BenMacha)

MIT © [Ali Ben Macha](https://benmacha.tn)
