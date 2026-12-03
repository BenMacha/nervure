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

const board = createDashboard(host, { items: template('logistics'), link: true, editable: true });

// Then your own figures, card by card; order() gives their names
board.update(board.order()[0], { type: 'kpi', label: 'This year', value: 1284500 });
```

[Other templates](/dashboards/)
