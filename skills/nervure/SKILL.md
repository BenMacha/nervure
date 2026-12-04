---
name: nervure
description: Draw charts, maps, diagrams and dashboards with nervure, an SVG library without dependency. Use when someone wants a chart, graph, plot, candlestick, sankey, gauge, flowchart, org chart, mind map, choropleth map, dashboard or live chart in JavaScript, TypeScript, React, Next.js, Vue, Nuxt, Svelte, Angular, Symfony, Laravel or plain HTML.
license: MIT
---

# nervure

One object in, one SVG out. Install with `npm install @nervure/chart`.

```ts
import { createChart } from '@nervure/chart';

const chart = createChart(host, {
  type: 'xy',
  categories: ['Jan', 'Feb', 'Mar'],
  series: [{ name: 'Orders', kind: 'bar', data: [12, 18, 25] }],
});
```

The host element must have a height.

## Steps

1. Choose the type from what the reader must see: trend → `xy` line, amounts → `xy` bar, shares → `pie` or `treemap`, prices → `candlestick`, flow → `sankey`, steps → `funnel`, goal → `gauge` or `bullet`, distribution → `histogram` or `boxplot`, places → `map`, process → `flowchart`, team → `orgchart`.
2. Read its fields before you write: the `nervure` MCP server (`get_chart`), or https://nervurejs.github.io/charts/, or `node_modules/nervure/dist/specs/*.d.ts`. Never invent a field.
3. Use the adapter of the project: `@nervure/chart/react`, `@nervure/chart/vue`, `@nervure/chart/svelte`, `@nervure/chart/element` (Angular, HTML, Symfony, Laravel), `@nervure/chart/stimulus`.
4. Keep the spec stable between renders (`useMemo`, `computed`): a new object draws again.
5. Small bundle: `@nervure/chart/core` with `registerChart`, or `@nervure/chart/lazy`.

## Types

xy, pie, radar, gauge, scatter, heatmap, timeline, treemap, pack, funnel, waterfall, tree, candlestick, ohlc, heikinashi, renko, violin, beeswarm, ridgeline, histogram, errorbar, boxplot, hexbin, lollipop, dumbbell, bullet, slope, bump, pareto, likert, population, marimekko, pictogram, waffle, progress, bars3d, stream, horizon, parallel, kpi, rose, radialbar, polar, chord, liquid, thermometer, speedometer, venn, sankey, arc, network, pipeline, tunnel, sunburst, icicle, dendrogram, flowchart, orgchart, mindmap, sequence, er, quadrant, fishbone, cycle, triangle, steps, events, hexmap, ternary, calendar, punchcard, wordcloud, triangles, pitch, circuit, barrace, ranking, podium, bracket, body, organ, ecg, floorplan, building, tables, parliament, map; with `@nervure/chart/3d` (or `cdn/nervure.3d.min.js`): pie3d, donut3d, columns3d, stacked3d, ribbon3d, surface3d, scatter3d, pyramid3d, funnel3d, map3d, bubbles3d, area3d, line3d, histogram3d, waterfall3d, gauge3d, cylinder3d, cone3d, polar3d, heatmap3d, globe3d, building3d, treemap3d, flow3d, radar3d, progress3d, pictorial3d, candles3d, timeline3d, wall3d; with `@nervure/chart/themes` (or `cdn/nervure.themes.min.js`): meteogram, windrose, sunpath, barometer, treerings, riverlevel, airquality, species, loadcurve, genmix, plantboard, powermeter, tariffclock, reactor, doserate, reactorfleet, crudespread, tankfarm, refinery, gasstorage, degreedays, delays, modeshare, journeys, carcluster, evcharge, carservice, priceladder, yieldgrid, lots3d, amortization, debtratio, borrowing, halving, volcone, wallet, compound, envelopes, fxboard, specmatrix, ratings, pricetrack, stocklevel.

## Often needed

```ts
createChart(host, spec, { animation: false });                                  // no movement
createChart(host, spec, { animation: { start: 'visible' }, toolbar: true });    // on scroll, with an export menu
createChart(host, spec, { theme: 'auto', locale: 'fr' });                       // dark mode, number format
chart.refresh(next);                                                            // new data, no animation
chart.update(next); chart.setPalette([...]); chart.download('png'); chart.destroy();
```

```ts
import { append, live, poll } from '@nervure/chart/live';
live(chart, spec, poll('/api/price', { every: 1000 }), { apply: (d, previous) => append(previous, d.time, { Price: d.price }, 60) });
```

```ts
import { loadMap } from '@nervure/chart/maps';
createChart(host, { type: 'map', geo: await loadMap('countries/tn'), values: { 'TN-11': 1056 }, legend: true });
```

```ts
import { createFigure } from '@nervure/chart/figure';
createFigure(host, { value: 1284500, format: { currency: 'EUR', compact: true }, compare: { value: 1100000, label: 'last year' } });
```

## Good charts

- One message for each chart. Say it in `heading`.
- Start bars at zero. No pie with more than five slices. No 3D where values must be compared.
- Write a `description` for screen readers. Colour is never the only clue.
- Keep API keys on the server: the browser reads your own endpoint.
