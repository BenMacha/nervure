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


## Safety

Names and categories are written as text, never parsed as HTML. `decorate` and colours come from your code: do not build them from what visitors type.
