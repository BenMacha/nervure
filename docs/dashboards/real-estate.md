---
aside: false
title: Real estate dashboard
description: Fees, sales, a building floor by floor, the plan of a flat and the top advisers. A free dashboard template in SVG, for React, Vue, Svelte, Angular, Symfony, Laravel or HTML.
---

# Real estate dashboard

Fees, sales, a building floor by floor, the plan of a flat and the top advisers. The figures are made up. Cards move with the mouse, or the arrow keys on their title.

<ClientOnly><Templates name="real-estate" /></ClientOnly>

## Code

```ts
import { createDashboard } from '@nervure/chart/dashboard';
import { template } from '@nervure/chart/templates';

const board = createDashboard(host, { items: template('real-estate'), link: true, editable: true });

// Then your own figures, card by card; order() gives their names
board.update(board.order()[0], { type: 'kpi', label: 'This year', value: 1284500 });
```

[Other templates](/dashboards/)
