---
description: 'Linked cursors between nervure charts: the same category, date or x value under the pointer in every chart of a group.'
---

# Linked charts

Charts given the same `sync` name show the same place under the pointer: the crosshair and the tooltip follow in each of them.

<ClientOnly><Plot :height="200" :options="{ sync: 'guide-linked', syncZoom: true }" :spec="{ type: 'xy', zoom: true, categories: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'], series: [{ name: 'Visits', data: [12, 18, 25, 31, 28, 35, 40, 38], curve: 'smooth' }] }" /></ClientOnly>
<ClientOnly><Plot :height="200" :options="{ sync: 'guide-linked', syncZoom: true }" :spec="{ type: 'xy', zoom: true, categories: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'], series: [{ name: 'Orders', kind: 'bar', data: [5, 8, 6, 9, 12, 10, 14, 13] }] }" /></ClientOnly>

```ts
const options = { sync: 'sales', syncZoom: true };
createChart(visits, visitsSpec, options);
createChart(orders, ordersSpec, options);
```

- Categories are matched by name, so the charts may have them in another order, or only some of them.
- On a [time axis](/guide/time), the nearest date is shown, even when the charts have different dates.
- A `scatter` shares its x value: the nearest point of the others is shown.
- `syncZoom: true`: dragging to zoom an `xy` chart with `zoom` shows the same categories in the others; a double click brings them all back.
- `destroy()` leaves the group. Groups live in the page only: nothing is global.

In a [dashboard](/guide/dashboards), `sync: true` links every card.
