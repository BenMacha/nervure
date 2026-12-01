---
description: Use nervure from a CDN with one script tag, without any build tool.
---

# CDN and plain HTML

```html
<script src="https://nervure.benmacha.tn/nervure.min.js"></script>
<div id="chart" style="height: 300px"></div>
<script>
  nervure.createChart(document.getElementById('chart'), {
    type: 'treemap',
    data: [{ name: 'Bread', value: 48 }, { name: 'Fruit', value: 36 }, { name: 'Cheese', value: 27 }],
  });
</script>
```

The web component is included:

```html
<nervure-chart style="height: 300px" spec='{"type":"gauge","value":64}'></nervure-chart>
```

In production, name a version: the file never changes.

```html
<script src="https://cdn.jsdelivr.net/npm/nervure@0.4.0"></script>
<script src="https://unpkg.com/nervure@0.4.0"></script>
```

Live data is included too: `nervure.live`, `nervure.poll`, `nervure.events`, `nervure.socket` and `nervure.append`, and so are `createDashboard`, `loadMap` and `sample`.
