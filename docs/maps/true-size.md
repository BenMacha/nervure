---
aside: false
title: The true size of countries
description: A flat map of the world where every country has its true size, with Equal Earth and Gall-Peters beside Mercator, and two countries compared at the same scale.
---

# The true size of countries

A sphere cannot be laid flat without stretching something. Mercator keeps angles and swells the north: Greenland looks as large as Africa, which is fourteen times larger. Equal Earth keeps every area true.

<ClientOnly><TrueSize /></ClientOnly>

## In your page

```ts
import { createChart } from '@nervure/chart';
import { loadMap } from '@nervure/chart/maps';

createChart(host, { type: 'map', geo: await loadMap('world'), projection: 'equalEarth', area: true, zoom: true });
```

`area: true` writes the square kilometres in the tooltip, and `areaOf(feature)` gives them in code. [Projections](/guide/maps#projections)
