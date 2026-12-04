---
titleTemplate: ":title | nervure"
---

# {{ $params.title }}

{{ $params.lead }}

<ClientOnly><DateTimeDemos :only="$params.demo" /></ClientOnly>

## The code

<DateTimeCode :options="$params.options" :attributes="$params.attributes" />

The value is <code>{{ $params.value }}</code>. Read the [guide](/datetime/guide) for every option, and see [every example](/datetime/).

## What it does

<ul><li v-for="p in $params.points" :key="p" v-html="p.replace(/`([^`]+)`/g, '<code>$1</code>')" /></ul>

## Why this one

- No dependency, about 18 kB gzipped for every mode, zone and language.
- Values are ISO 8601 text. Each selection also gives two instants, `start` and `end`, in the time zone.
- 28 languages and right to left. Keyboard and screen readers.
- Your CSS and your colours, through CSS variables. Light and dark.
- The same picker in plain JavaScript, as a web component, in React and in Vue.
