<p align="center"><img src="https://raw.githubusercontent.com/BenMacha/nervure/main/docs/public/wordmark.svg" alt="nervure" width="360"></p>

<p align="center"><b>Animated SVG charts for JavaScript, TypeScript and React.</b><br>12 chart types, about 14 kB gzipped, no dependency, for every framework.</p>

<p align="center"><a href="https://nervure.benmacha.tn">Documentation</a> · <a href="https://nervure.benmacha.tn/playground">Playground</a> · <a href="https://nervure.benmacha.tn/guide/live">Live data</a></p>

<p align="center">
  <a href="https://github.com/BenMacha/nervure/actions/workflows/ci.yml"><img src="https://github.com/BenMacha/nervure/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2a9d8f.svg" alt="MIT license"></a>
</p>

![Charts drawn by nervure](https://raw.githubusercontent.com/BenMacha/nervure/main/docs/public/preview.png)

## Why nervure

- **Plain SVG.** No canvas, no virtual DOM, nothing to install beside it. Style it, inspect it, print it.
- **Animated.** Charts draw themselves once, and stay still for people who ask for reduced motion.
- **Yours to change.** Palette, colours by name, titles, labels, reference lines and notes, from the spec or later from code.
- **Careful with labels.** They skip, shorten, turn or move apart instead of overlapping.
- **Safe and accessible.** Data is never parsed as HTML. Charts are described to screen readers, and clickable marks work with the keyboard.
- **Exports.** SVG and PNG, including your own header or watermark.

## Install

```bash
npm install nervure      # or pnpm add, yarn add, bun add
```

Or one script tag:

```html
<script src="https://cdn.jsdelivr.net/gh/BenMacha/nervure@v0.3.0/cdn/nervure.min.js"></script>
```

## Quick start

```ts
import { createChart } from 'nervure';

const chart = createChart(document.querySelector('#chart')!, {
  type: 'xy',
  categories: ['Jan', 'Feb', 'Mar', 'Apr'],
  legend: true,
  series: [
    { name: 'This year', data: [12, 18, 25, 31] },
    { name: 'Last year', data: [10, 14, 20, 24], dashed: true },
  ],
});
```

The host element must have a size. The chart follows it.

### React

```tsx
import { Chart } from 'nervure/react';

<Chart spec={spec} locale="en-GB" style={{ height: 300 }} onReady={(chart) => { ref.current = chart; }} />
```

Keep `spec` and `theme` memoised: a new object redraws the chart.

Also `nervure/vue`, `nervure/svelte` and the `<nervure-chart>` web component (`nervure/element`) for Angular, Solid, Astro and plain HTML. See [frameworks](https://nervure.benmacha.tn/guide/frameworks).

### Live data

```ts
import { append, live, poll } from 'nervure/live';

live(chart, spec, poll('/api/price', { every: 1000 }), {
  apply: (data, previous) => append(previous, data.time, { Price: data.price }, 60),
});
```

`events` reads server-sent events and `socket` a WebSocket; `nervure/server` streams from your own server. See [live data](https://nervure.benmacha.tn/guide/live).

## Charts

| `type` | Draws |
|---|---|
| `xy` | lines (straight, smooth, steps), areas, bands, bars (grouped, stacked, horizontal), two axes, sparklines (`bare`) |
| `pie` | pie and donut, with outside labels |
| `radar` | radar |
| `gauge` | half-circle gauge, with a target |
| `scatter` | scatter and bubbles, groups, quadrants |
| `treemap`, `pack` | proportions as rectangles or circles |
| `funnel` | steps and conversion rates |
| `waterfall` | gains and losses between two totals |
| `heatmap` | a value per row and column |
| `timeline` | Gantt bars and milestones |
| `tree` | radial tree, branches fold on click |

## Colours

```ts
// A palette for everything that has no colour of its own
createChart(host, spec, { theme: { palette: ['#30466b', '#d1495b', '#2a9d8f'] } });

// Later, from a colour picker for example
chart.setPalette(['#264653', '#e76f51', '#2a9d8f']);
chart.setColor('Last year', '#b8b4ad');
chart.resetColors();
```

`theme` also sets text, grid and background colours and the font. CSS variables work, and are resolved in exports.

## Labels and notes

```ts
const spec = {
  type: 'xy',
  heading: 'Orders', subheading: 'All shops',
  xTitle: 'Month', axes: [{ title: 'Orders', format: (v) => `${v} k` }],
  categories, series: [{ name: 'Orders', data, showLabel: true }],
  lines: [{ value: 75, label: 'Target' }],
  annotations: [{ at: 'May', value: 84, text: 'New shop' }],
};

chart.addLine({ value: 60, label: 'Average' });
chart.addAnnotation({ at: 'Sep', value: 59, text: 'Holiday' });
chart.clearNotes();
```

`labels` replaces the text of each value, `labelAngle` turns category names, `format` writes every number.

## The chart handle

| Method | Does |
|---|---|
| `update(spec, options?)` | draws another spec, animated |
| `refresh(spec)` | draws new data at once |
| `setColor`, `setPalette`, `resetColors` | changes colours |
| `addAnnotation`, `addLine`, `clearNotes` | adds notes and lines (`xy`, `scatter`) |
| `toSVG()` | standalone SVG text |
| `toPNG(scale?, background?)` | PNG as a `Blob` |
| `resize()`, `destroy()` | redraws, cleans up |

Every field is described in [`src/types.ts`](https://github.com/BenMacha/nervure/blob/main/src/types.ts).

## Limits

No zoom or pan. Meant for up to a few hundred marks per chart: each one is an SVG element. PNG export uses system fonts, not web fonts. Until 1.0, a minor version may change the spec; see the [changelog](CHANGELOG.md).

## Develop

```bash
npm install
npm run dev        # demo page
npm run docs:dev   # documentation
npm test
npm run build
```

See [CONTRIBUTING.md](CONTRIBUTING.md). MIT © Ali Ben Macha.
