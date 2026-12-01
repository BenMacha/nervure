---
description: Keyboard, screen reader and reduced motion support in nervure.
---

# Accessibility

- Each chart is an image with a text: its `title` and `description`, or a summary of the data. Write your own `description` for what the chart shows.
- Points, items and tree nodes that can be clicked take the focus and answer to Enter and Space.
- Charts do not move for people who ask for reduced motion.
- Text in shapes is black or white, whichever reads better.
- Colour is not always enough: add labels, or a table beside the chart.

## Keyboard

Tab reaches the chart. Then:

| Key | Does |
|---|---|
| ← → | previous or next mark of the series |
| ↑ ↓ | the same place in the previous or next series |
| Home, End | first or last mark of the series |
| Enter, Space | what a click on the mark does |
| Escape | leaves the marks |

The mark gets a ring and its tooltip, and a live region says it to screen readers: `Sales, Mar: 30`. Lines, bars, areas, scatter points, pie slices, treemaps and most charts that show one shape by value map to their marks. The others are read row by row from their table, with nothing drawn. Rings and tooltips do not move, so they suit readers who ask for reduced motion.

<ClientOnly><Plot :height="260" :spec="{ type: 'xy', title: 'Sales and goal', categories: ['Jan','Feb','Mar','Apr','May','Jun'], legend: true, series: [{ name: 'Sales', kind: 'bar', data: [12, 18, 30, 26, 34, 40] }, { name: 'Goal', data: [15, 20, 25, 30, 35, 40] }] }" /></ClientOnly>

Click the chart or reach it with Tab, then use the arrows. `keyboard: false` turns this off, for a sparkline in a list for example.

## Data table

```ts
createChart(host, spec, { table: true });      // under the chart
createChart(host, spec, { table: 'beside' });  // on the right, the drawing takes 60 %
createChart(host, spec, { table: 'toggle' });  // a Table button in the toolbar
```

The table is plain HTML (`<table>` with `<th scope>`), with the same rows as the CSV export and the format of the chart. It is never part of the SVG or PNG export. Style it with `.nervure-table`.

<ClientOnly><Plot :height="240" :options="{ table: 'toggle' }" :spec="{ type: 'xy', title: 'Revenue', format: { currency: 'EUR' }, categories: ['Q1','Q2','Q3','Q4'], legend: true, series: [{ name: '2023', kind: 'bar', data: [1200, 1500, 1300, 1800] }, { name: '2024', kind: 'bar', data: [1400, 1600, 1700, 2100] }] }" /></ClientOnly>

## Safety

Names and categories are written as text, never parsed as HTML. `decorate` and colours come from your code: do not build them from what visitors type.
