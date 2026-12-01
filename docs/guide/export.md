---
aside: false
description: Save nervure charts as SVG, PNG, CSV or Markdown, with a menu or from code, and write a title and a caption in the file.
---

# Export

<ClientOnly><Try name="export" /></ClientOnly>

## A menu

`toolbar: true` adds a small button. It takes the formats, their labels, the name of the file, an icon, and what to write in the file. The formats are `svg`, `png` and `csv` by default; `md` is there when you ask for it:

```ts
createChart(host, spec, { toolbar: { formats: ['svg', 'png', 'csv', 'md'] } });
```

## From code

```ts
await chart.download('png', 'orders', { title: 'Orders', subtitle: '2026', caption: 'Source: me', background: '#fff', padding: 24, scale: 3 });

const svg = chart.toSVG({ title: 'Orders' });
const png = await chart.toPNG({ scale: 2 });
const csv = chart.toCSV();
const md = chart.toMarkdown();
```

| Option | Does |
|---|---|
| `title`, `subtitle`, `caption` | text written in the file only |
| `background` | the theme in PNG, transparent in SVG |
| `padding` | pixels around the drawing |
| `scale` | PNG only, 2 by default |

Headings, notes, what `decorate` adds and what your CSS changed are kept; tooltips and buttons are not. PNG files use system fonts, because a browser does not load web fonts inside an image. Cells of a CSV that look like a formula get a quote in front.

## Markdown

`chart.toMarkdown()` writes the data of the chart as a Markdown table, under the title of the chart as a heading: the same rows as the CSV, with the figures written as on the chart (its `format` and `locale`) and numbers aligned to the right. Paste it in a README, an issue, a wiki or a message to a language model. On a server, without a chart, `toMarkdown(spec)` from `nervure/render` does the same.

## Many points

A scatter plot with more than 3000 points paints them on a canvas (`render: 'auto'`, or `'canvas'` and `'svg'` to choose). Axes, legend and labels stay SVG; the tooltip and the click still find the nearest point. In an SVG export the points become a picture (a PNG inside the SVG), drawn at the resolution of the screen; in a PNG export they are drawn as the rest. For a file with real vector points, set `render: 'svg'`: the browser is slower with that many elements, but the file can be edited point by point.
