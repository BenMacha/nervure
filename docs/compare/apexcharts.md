---
title: nervure vs ApexCharts, JavaScript chart libraries compared
description: An open source alternative to ApexCharts? What nervure and ApexCharts share, what each does better, and how to move from one to the other.
---

# nervure or ApexCharts

ApexCharts draws interactive SVG charts with a toolbar, zoom and selection, and official components for several frameworks. Maps, grids and Gantt charts are separate products. Read its license on its site before you use it in a company.

## What differs

| | nervure | ApexCharts |
|---|---|---|
| License | MIT for everything | dual license: free under 2 million US dollars of yearly revenue, paid above, OEM license to ship inside a product ([LICENSE.md](https://github.com/apexcharts/apexcharts.js/blob/main/LICENSE.md)) |
| Maps, flows, diagrams | yes | other products, or no |
| Zoom and selection | drag to zoom | more complete |
| One chart alone | 13 to 15 kB | 276 kB gzipped for the whole library (8.10.0) |
| Server events and WebSocket | helpers | your code |

## Moving

```ts
createChart(host, {
  type: 'xy',
  categories: options.xaxis.categories,
  series: options.series.map((s) => ({ name: s.name, kind: options.chart.type === 'bar' ? 'bar' : 'line', data: s.data })),
});
```

[All comparisons](/compare/). Written from [the documentation of ApexCharts](https://apexcharts.com/docs/) on 1 December 2026. ApexCharts belongs to its owners, who have no part in this page.
