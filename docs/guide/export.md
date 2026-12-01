---
aside: false
description: Save nervure charts as SVG, PNG or CSV, with a menu or from code, and write a title and a caption in the file.
---

# Export

<ClientOnly><Try name="export" /></ClientOnly>

## A menu

`toolbar: true` adds a small button. It takes the formats, their labels, the name of the file, an icon, and what to write in the file.

## From code

```ts
await chart.download('png', 'orders', { title: 'Orders', subtitle: '2026', caption: 'Source: me', background: '#fff', padding: 24, scale: 3 });

const svg = chart.toSVG({ title: 'Orders' });
const png = await chart.toPNG({ scale: 2 });
const csv = chart.toCSV();
```

| Option | Does |
|---|---|
| `title`, `subtitle`, `caption` | text written in the file only |
| `background` | the theme in PNG, transparent in SVG |
| `padding` | pixels around the drawing |
| `scale` | PNG only, 2 by default |

Headings, notes, what `decorate` adds and what your CSS changed are kept; tooltips and buttons are not. PNG files use system fonts, because a browser does not load web fonts inside an image. Cells of a CSV that look like a formula get a quote in front.
