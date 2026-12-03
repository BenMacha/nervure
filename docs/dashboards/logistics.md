---
aside: false
title: Logistics dashboard
description: Orders, delays, flows, stock and network. A free dashboard template in SVG, for React, Vue, Svelte, Angular, Symfony, Laravel or HTML.
---

# Logistics dashboard

Orders, delays, flows, stock and network. The figures are made up. Cards move with the mouse, or the arrow keys on their title.

<ClientOnly><Templates name="logistics" /></ClientOnly>

## Code

```ts
import { createDashboard } from '@nervure/chart/dashboard';
import { template } from '@nervure/chart/templates';
import { icon, type IconName } from '@nervure/icons'; // optional: npm install @nervure/icons

const board = createDashboard(host, {
  items: template('logistics'), // each card carries the name of its icon
  link: true,
  editable: true,
  icon: (name) => icon(name as IconName, { animate: 'load' }),
});

// Then your own figures, card by card; order() gives their names
board.update(board.order()[0], { type: 'kpi', label: 'This year', value: 1284500 });
```

[Other templates](/dashboards/)
