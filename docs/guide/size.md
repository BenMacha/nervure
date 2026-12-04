---
description: What nervure weighs, measured. Import one chart, or load each type the first time it is drawn, so that your build stays small.
---

# Size and lazy loading

You ship what you draw. nervure has no dependency, and each chart is a module of its own.

<Bench />

## Pick your charts

```ts
import { createChart, registerChart } from '@nervure/chart/core';
import { pie } from '@nervure/chart/charts/basic/pie';
import { xy } from '@nervure/chart/charts/basic/xy/index';

registerChart('pie', pie);
registerChart('xy', xy);
```

The rest never enters your bundle. The [source folder](https://github.com/nervurejs/nervure/tree/main/src/charts) lists the paths.

## Load when drawn

```ts
import { createChart, load } from '@nervure/chart/lazy';

const chart = await createChart(host, spec);  // fetches the code of its type, once
await load('sankey', 'map');                  // ahead of time
```

Vite, webpack, Rollup, esbuild and Parcel make a small file of each type. Before you give another type to `chart.update`, call `load` for it.

## In a framework

`@nervure/chart/react`, `@nervure/chart/vue` and `@nervure/chart/svelte` hold every chart. `@nervure/chart/react/core`, `@nervure/chart/vue/core` and `@nervure/chart/svelte/core` hold none: register those you draw.

```tsx
import { registerChart } from '@nervure/chart/core';
import { gauge } from '@nervure/chart/charts/basic/gauge';
import { Chart } from '@nervure/chart/react/core';

registerChart('gauge', gauge);
```

## Many points

A scatter plot paints more than 3000 points on one canvas. Axes, legend and labels stay SVG, and the tooltip finds the nearest point. Draw 100 000 points here, with a canvas and with SVG:

<ClientOnly><DenseBench /></ClientOnly>

## While it runs

A chart that is drawn does nothing: no loop, no timer. Live charts stop in hidden tabs, and draw at most ten times a second.
