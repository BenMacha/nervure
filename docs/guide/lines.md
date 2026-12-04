---
description: Missing values in lines and areas (break, join, zero), and stretches of a line drawn another way, such as a forecast in dashes.
---

# Lines, gaps and segments

<ClientOnly><Plot :height="320" :spec="{ type: 'xy', categories: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], series: [{ name: 'Sales', curve: 'smooth', data: [62, 70, 74, 81, 77, 86, 90, 84, 92, 95, 99, 104], segments: [{ from: 8, dashed: true, label: 'forecast' }] }] }" /></ClientOnly>

## Missing values

A `null` in the data of a line or an area is a missing value. `gaps` says how to draw it:

| `gaps` | Draws |
|---|---|
| `break` (default) | the line stops, and starts again after the gap; an isolated point keeps its dot |
| `join` | the points on each side of the gap are linked |
| `zero` | the missing value at 0, and 0 stays inside the axis |

```ts
series: [
  { name: 'Sensor A', data: [12, null, 15, 16, null, 14], gaps: 'join' },
  { name: 'Sensor B', data: [8, 9, null, null, 11, 10] },             // break
  { name: 'Sales', kind: 'area', data: [4, 6, null, 5], gaps: 'zero' },
]
```

<ClientOnly><Plot :height="280" :spec="{ type: 'xy', legend: true, categories: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], series: [{ name: 'break', data: [12, 14, null, 15, 17, null, 16] }, { name: 'join', data: [8, 9, null, 11, 12, null, 10], gaps: 'join' }, { name: 'zero', data: [4, 5, null, 6, 5, null, 7], gaps: 'zero', curve: 'step' }] }" /></ClientOnly>

With `gaps: 'zero'`, the value stays missing for the tooltip, the keyboard and the table: only the drawing shows 0. Bands (`kind: 'band'`) follow `gaps` too, on both of their lines.

## Segments

`segments` draws part of a line another way, by index in the series: from the point at `from` to the one at `to` (the last one when `to` is left out).

```ts
{
  name: 'Sales',
  data: [62, 70, 74, 81, 77, 86, 90, 84, 92, 95, 99, 104],
  segments: [{ from: 8, dashed: true, label: 'forecast' }],
}
```

| Field | Does |
|---|---|
| `from`, `to` | first and last index of the stretch |
| `dashed` | dashes; the dots of the stretch are left out, as on a dashed line |
| `color` | colour of the line, of its dots and of the area under it |
| `opacity` | opacity of the line, and of the area under it |
| `label` | said after the name of the series in the tooltip and to screen readers: `Sales (forecast), Dec: 104` |

nervure draws the line once for the whole series, then once for each segment, each copy kept to its stretch. So the curve is the same on both sides of a change, with `curve: 'linear'`, `'smooth'` or `'step'`. The area under it is the same too.

<ClientOnly><Plot :height="280" :spec="{ type: 'xy', categories: ['Q1','Q2','Q3','Q4','Q5','Q6','Q7','Q8','Q9','Q10'], series: [{ name: 'Revenue', kind: 'area', curve: 'step', data: [30, 34, 33, 38, 41, 40, 45, 47, 50, 52], segments: [{ from: 2, to: 4, color: '#e76f51', label: 'strike' }, { from: 7, dashed: true, opacity: 0.6, label: 'plan' }] }] }" /></ClientOnly>

Segments follow the zoom and `thin`: they are counted in the indexes of the whole series. They should not overlap. When they do, the last one listed wins for the dots and the tooltip.

The SVG and PNG exports keep them.
