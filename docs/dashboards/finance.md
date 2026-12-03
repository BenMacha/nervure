---
aside: false
title: Finance dashboard
description: Candlesticks, a portfolio, gains and risks. A free dashboard template in SVG, for React, Vue, Svelte, Angular, Symfony, Laravel or HTML.
---

# Finance dashboard

Candlesticks, a portfolio, gains and risks. The figures are made up. Cards move with the mouse, or the arrow keys on their title.

<ClientOnly><Templates name="finance" /></ClientOnly>

## Code

```ts
import { createDashboard } from '@nervure/chart/dashboard';
import { template } from '@nervure/chart/templates';

const board = createDashboard(host, { items: template('finance'), link: true, editable: true });

// Then your own figures, card by card; order() gives their names
board.update(board.order()[0], { type: 'kpi', label: 'This year', value: 1284500 });
```

[Other templates](/dashboards/)
