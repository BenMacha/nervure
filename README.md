# nervure

Animated SVG charts in about 8 kB gzipped. No dependency, framework-free, with a React wrapper.

Lines, areas, bands, bars (grouped, stacked, horizontal), two axes, donut, radar, gauge and scatter.

- Entrance animations that respect `prefers-reduced-motion`
- Tooltips, legends, labels that skip or shorten instead of overlapping
- Light and dark themes, CSS variables as colours
- SVG and PNG export, with your own header or watermark
- Gaps in the data, negative values, empty data
- Data is never parsed as HTML

![Twelve charts drawn by nervure](docs/preview.png)

## Install

```bash
npm install nervure
```

## Use

```ts
import { createChart } from 'nervure';

const chart = createChart(document.querySelector('#chart')!, {
  type: 'xy',
  categories: ['Jan', 'Feb', 'Mar'],
  legend: true,
  series: [
    { name: 'This year', data: [12, 18, 25], color: '#d1495b' },
    { name: 'Last year', data: [10, 14, 20], color: '#2a9d8f', dashed: true },
  ],
});

chart.update(nextSpec);
const png = await chart.toPNG();
chart.destroy();
```

The host element must have a size; the chart follows it.

```tsx
import { Chart } from 'nervure/react';

<Chart spec={spec} locale="en-GB" style={{ height: 300 }} />
```

Keep `spec` and `theme` memoised: a new object redraws the chart.

## Specs

| `type` | For |
|---|---|
| `xy` | `kind: 'line' \| 'area' \| 'band' \| 'bar'` per series; `horizontal`, `stacked`, `totals`, two `axes` |
| `pie` | pie (`inner: 0`) or donut |
| `radar`, `gauge`, `scatter` | `scatter` points with an `id` can be clicked and focused |

Every field is documented in [`src/types.ts`](src/types.ts). Try them all with `npm run dev`.

## Status

0.x: the spec may still change between minor versions.

## License

MIT © Ali Ben Macha. Written from scratch; please do not contribute code copied from another chart library.
