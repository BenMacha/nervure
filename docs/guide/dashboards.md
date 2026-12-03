---
aside: false
description: Build a dashboard of linked charts that readers can move, with nervure.
---

# Dashboards

<ClientOnly><DashboardDemo /></ClientOnly>

```ts
import { createDashboard } from '@nervure/chart/dashboard';
import { icon, type IconName } from '@nervure/icons'; // optional

const board = createDashboard(host, {
  link: true,       // a series hidden in one chart is hidden in all
  editable: true,   // cards move with the mouse, or the arrow keys on their title
  onMove: (ids) => localStorage.setItem('order', JSON.stringify(ids)),
  icon: (name) => icon(name as IconName, { animate: 'hover' }), // turns a card's icon name into an element
  items: [
    { id: 'revenue', title: 'Revenue', icon: 'growth', width: 8, height: 3, spec: revenue },
    { id: 'goal', title: 'Goal', icon: 'target', width: 4, height: 3, spec: goal, options: { toolbar: true } },
  ],
});

board.update('goal', nextGoal);
board.add({ id: 'map', title: 'Map', width: 12, spec: map });
board.move('map', 0);
board.chart('revenue')?.download('png');
board.destroy();
```

| Option | Default | Does |
|---|---|---|
| `columns` | 12 | columns of the grid |
| `rowHeight`, `gap` | 110, 16 | pixels |
| `stackUnder` | 640 | under this width, one card by line |
| `sync` | | `true`: [linked cursors](/guide/linked) between the cards; a name: with charts outside too |
| `syncZoom` | | with `sync`, zooming one `xy` card zooms the others |
| `icon` | | `(name, item) => Element`: draws the `icon` of a card that is a name |
| `theme`, `locale`, `animation`, `toolbar`, `keyboard`, `table` | | given to every chart |

Cards are plain HTML: style `.nervure-dashboard`, `.nervure-card`, `.nervure-card-title` and `.nervure-card-icon`.

## Icons

A card can show an icon before its title, a KPI tile as well as a chart. Its `icon` is either an element of your own, or a name that the `icon` option of the dashboard turns into an element. nervure draws no icon and depends on no icon set: the names of the [templates](/dashboards/) are those of [@nervure/icons](/icons/), but any set works.

```ts
import { icon, type IconName } from '@nervure/icons';

createDashboard(host, {
  icon: (name) => icon(name as IconName, { size: 18, variant: 'duo', animate: 'load' }),
  items: [
    { id: 'sales', title: 'Sales', icon: 'cash-register', width: 3, height: 2, spec: { type: 'kpi', value: 4200 } },
    { id: 'logo', title: 'Ours', icon: myOwnSvgElement, width: 3, height: 2, spec: other },
  ],
});
```

- `animate: 'load'` draws the icon in with its card; `play()` draws every icon again, as it plays the charts again.
- `animate: 'hover'` moves the icon when the pointer comes over its card: a card with an icon has the class `nv-icon-trigger` of `@nervure/icons`.
- The icon is decorative (`aria-hidden`): the title says what the card is.
- Without the `icon` option, names are ignored and cards show their title alone.
