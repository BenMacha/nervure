---
aside: false
title: Education dashboard
description: Pupils, marks, attendance and the top of the class. A free dashboard template in SVG, for React, Vue, Svelte, Angular, Symfony, Laravel or HTML.
---

# Education dashboard

Pupils, marks, attendance and the top of the class. The figures are made up. Cards move with the mouse, or the arrow keys on their title.

<ClientOnly><Templates name="education" /></ClientOnly>

## Code

```ts
import { createDashboard } from '@nervure/chart/dashboard';
import { template } from '@nervure/chart/templates';

const board = createDashboard(host, { items: template('education'), link: true, editable: true });

// Then your own figures, card by card; order() gives their names
board.update(board.order()[0], { type: 'kpi', label: 'This year', value: 1284500 });
```

[Other templates](/dashboards/)
