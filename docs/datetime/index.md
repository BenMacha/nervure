---
titleTemplate: ":title | nervure"
layout: doc
sidebar: true
title: Date and time picker
description: "A date and time picker with no dependency: one day, a range, several days, a week, a month, a quarter, a year or a time, in any time zone and 28 languages, for HTML, web components, React and Vue."
---

# Date and time picker

`@nervure/datetime` picks one day, a range, several days, a week, a month, a quarter, a year or a time. Its period block puts them on tabs for a dashboard. It reads and writes ISO 8601 text, in any time zone. It speaks 28 languages and reads right to left in Arabic. It has no dependency and weighs about 18 kB gzipped.

```sh
npm install @nervure/datetime
```

Change the language, the time zone, the theme and the accent colour here. Every example below follows.

<ClientOnly><DateTimeDemos /></ClientOnly>

Read the [guide](/datetime/guide) for every option, the web component, React, Vue and the CSS variables. See how it [compares with other pickers](/datetime/compare).

## By use

<ul><li v-for="u in dateUses" :key="u.slug"><a :href="withBase(`/datetime/${u.slug}`)">{{ u.title }}</a></li></ul>

<script setup>
import { withBase } from 'vitepress';
import { dateUses } from './uses';
</script>
