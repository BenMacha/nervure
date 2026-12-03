---
aside: false
title: Sport dashboard
description: A football line-up, a race, a cup bracket, a podium and the top scorers. A free dashboard template in SVG, for React, Vue, Svelte, Angular, Symfony, Laravel or HTML.
---

# Sport dashboard

A football line-up, a race, a cup bracket, a podium and the top scorers. The figures are made up. Cards move with the mouse, or the arrow keys on their title.

<ClientOnly><Templates name="sport" /></ClientOnly>

## Code

```ts
import { createDashboard } from '@nervure/chart/dashboard';
import { template } from '@nervure/chart/templates';
import { icon, type IconName } from '@nervure/icons'; // optional: npm install @nervure/icons

const board = createDashboard(host, {
  items: template('sport'), // each card carries the name of its icon
  link: true,
  editable: true,
  icon: (name) => icon(name as IconName, { animate: 'load' }),
});

// Then your own figures, card by card; order() gives their names
board.update(board.order()[0], { type: 'kpi', label: 'This year', value: 1284500 });
```

[Other templates](/dashboards/)
