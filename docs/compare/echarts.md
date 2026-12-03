---
title: nervure vs Apache ECharts, JavaScript chart libraries compared
description: An open source alternative to Apache ECharts? What nervure and Apache ECharts share, what each does better, and how to move from one to the other.
---

# nervure or Apache ECharts

ECharts covers almost everything, draws millions of points, and renders on a canvas or in SVG. It is under the Apache 2.0 license, with a theme builder and a large community.

## What differs

| | nervure | ECharts |
|---|---|---|
| Very large data | canvas for dense scatter plots, thinning for lines | yes, with progressive drawing |
| Size, everything | 173 kB gzipped | 359 kB gzipped (6.1.0), less with `echarts/core` |
| Mermaid text | read and drawn (`@nervure/chart/mermaid`) | no |
| Diagrams | flowchart, mind map, sequence, entities | graph and tree |
| Style with CSS | every mark | not on a canvas |
| Map files | 239 countries, ready | yours to find |
| Dashboards | yes | by hand |
| 3D | one isometric bar chart | ECharts GL |

## Moving

`xAxis.data` becomes `categories`; `series` keep their data:

```ts
createChart(host, {
  type: 'xy',
  categories: option.xAxis.data,
  series: option.series.map((s) => ({ name: s.name, kind: s.type === 'bar' ? 'bar' : 'line', curve: s.smooth ? 'smooth' : 'linear', data: s.data })),
});
```

[All comparisons](/compare/). Written from [the documentation of Apache ECharts](https://echarts.apache.org/en/feature.html) on 1 December 2026. Apache ECharts belongs to its owners, who have no part in this page.
