---
description: Install nervure from npm, pnpm, yarn, bun, GitHub or a CDN.
---

# Install

::: code-group

```bash [npm]
npm install nervure
```

```bash [pnpm]
pnpm add nervure
```

```bash [yarn]
yarn add nervure
```

```bash [bun]
bun add nervure
```

```bash [Deno]
deno add npm:nervure
```

```bash [From GitHub]
npm install github:nervurejs/nervure
```

:::

yarn, pnpm, bun and Deno read the npm registry: the package is the same everywhere. Without a bundler, use [one script tag](/guide/cdn).

React and Vue are optional: they are needed only by `nervure/react` and `nervure/vue`.

| Import | For |
|---|---|
| `nervure` | `createChart`, in any project |
| `nervure/react` | React, Next.js, Remix, Gatsby |
| `nervure/vue` | Vue 3, Nuxt |
| `nervure/svelte` | Svelte, SvelteKit |
| `nervure/element` | the `<nervure-chart>` web component, for Angular, Solid, Astro and plain HTML |
| `nervure/live` | live data |
| `nervure/server` | event streams on your server |
| `nervure/stimulus` | Symfony UX, Rails, Laravel |
| `nervure/dashboard` | dashboards |
| `nervure/maps` | map files |
| `nervure/lazy`, `nervure/core`, `nervure/charts/*` | [only what you draw](/guide/size) |
| `nervure/samples` | made-up data for each chart |

## Other packages of the family

| Package | Install | Read |
|---|---|---|
| `@nervure/icons`, animated SVG icons | `npm install @nervure/icons` | [Icons guide](/icons/guide), [every icon](/icons/) |
| `nervure/symfony`, Symfony UX bundle | `composer require nervure/symfony` | [Symfony](/guide/symfony-laravel#symfony-nervure-symfony) |
| `nervure/laravel`, Blade and Livewire | `composer require nervure/laravel` | [Laravel](/guide/symfony-laravel#laravel-nervure-laravel) |
