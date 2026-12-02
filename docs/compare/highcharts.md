---
title: nervure vs Highcharts, JavaScript chart libraries compared
description: An open source alternative to Highcharts? What nervure and Highcharts share, what each does better, the license difference, and how to move from one to the other.
---

# nervure or Highcharts

Highcharts is one of the oldest and most complete chart libraries. It draws in SVG, has modules for stock charts, maps, Gantt charts and accessibility, and a paid license with support. It is free only for non-commercial use ([license](https://www.highcharts.com/license)).

## What differs

| | nervure | Highcharts |
|---|---|---|
| License | MIT, for everything, also commercial | paid for commercial use |
| Drawing | SVG | SVG |
| Types | 199 (214 charts and maps) | very many, in several products |
| Maps | 239 countries ready, in the same library | Highcharts Maps, a separate product |
| Gantt, flowcharts, mind maps, sequence | yes | Gantt as a separate product; no flowcharts |
| Size, everything | 171 kB gzipped; one chart 11 to 13 kB | 99 kB gzipped for the core (13.1.1), modules added on top |
| Export | SVG, PNG, CSV, Markdown, Figma | PNG, JPEG, PDF, SVG, CSV, XLS (export module) |
| Server rendering | SVG strings without a browser | export server |
| Support | the community, GitHub issues | paid support |

## Choose Highcharts when

- you need a support contract and years of stability guarantees;
- you need stock charts with navigator and range selector, or PDF export out of the box.

## Choose nervure when

- the license must stay MIT for a commercial product;
- charts, maps and diagrams should look like one family, from one package;
- your bundle matters: load only the charts you draw.

## Moving

`xAxis.categories` become `categories`, `series[].data` stay `series[].data`:

```ts
// Highcharts
Highcharts.chart('host', { chart: { type: 'column' }, xAxis: { categories: ['Jan', 'Feb'] }, series: [{ name: 'Sales', data: [3, 5] }] });
// nervure
createChart(host, { type: 'xy', categories: ['Jan', 'Feb'], series: [{ name: 'Sales', data: [3, 5], kind: 'bar' }] });
```

[All comparisons](/compare/). Written from [the documentation of Highcharts](https://www.highcharts.com/docs/) on 2 December 2026. Highcharts belongs to its owners, who have no part in this page.
