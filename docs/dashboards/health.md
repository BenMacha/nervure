---
aside: false
title: Health dashboard
description: A beating heart, a trace, oxygen, a check-up on a body, and the activity of a service. A free dashboard template in SVG, for React, Vue, Svelte, Angular, Symfony, Laravel or HTML.
---

# Health dashboard

A beating heart, a trace, oxygen, a check-up on a body, and the activity of a service. The figures are made up. Cards move with the mouse, or the arrow keys on their title.

<ClientOnly><Templates name="health" /></ClientOnly>

## Code

```ts
import { createDashboard } from '@nervure/chart/dashboard';
import { template } from '@nervure/chart/templates';
import { icon, type IconName } from '@nervure/icons'; // optional: npm install @nervure/icons

const board = createDashboard(host, {
  items: template('health'), // each card carries the name of its icon
  link: true,
  editable: true,
  icon: (name) => icon(name as IconName, { animate: 'load' }),
});

// Then your own figures, card by card; order() gives their names
board.update(board.order()[0], { type: 'kpi', label: 'This year', value: 1284500 });
```

[Other templates](/dashboards/)

This template explains. It is not a medical device, and must not be used to care for someone.
