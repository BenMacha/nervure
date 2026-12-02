---
title: nervure vs amCharts, JavaScript chart libraries compared
description: An open source alternative to amCharts? What nervure and amCharts share, what each does better, and how to move from one to the other.
---

# nervure or amCharts

amCharts 5 is one of the widest libraries: XY, pie, radar, hierarchies, flows, word clouds, stock charts, Gantt and [maps](https://docs.amcharts.com/v5/charts/map-chart/) with many projections. Its [export menu](https://docs.amcharts.com/v5/concepts/exporting/export-menu/) writes PNG, JPG, SVG, PDF, XLSX, CSV and more. It is free if you keep its logo on the chart, and paid otherwise.

## What differs

| | nervure | amCharts 5 |
|---|---|---|
| Code for a chart | one object | root, chart, axes and series built in order |
| Marks | SVG you can style | canvas |
| Animation | on, off, or options, in one place | a [theme](https://docs.amcharts.com/v5/concepts/animations/) to apply, then settings by element |
| Diagrams | flowchart, mind map, sequence, entities | no |
| Logo on the chart | none | yes, without a license |
| PDF and Excel | no | yes |
| Zoom with scrollbars | drag to zoom | yes, more complete |

## Moving

A root, a chart, two axes and a series become one object:

```ts
createChart(document.querySelector('#chartdiv'), {
  type: 'xy',
  categories: data.map((d) => d.country),
  series: [{ name: 'Value', kind: 'bar', data: data.map((d) => d.value) }],
});
```

[All comparisons](/compare/). Written from [the documentation of amCharts](https://docs.amcharts.com/v5/) on 1 December 2026. amCharts belongs to its owners, who have no part in this page.
