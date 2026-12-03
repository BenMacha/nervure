---
description: Install the nervure charts (@nervure/chart), or the whole nervure family (nervure), from npm, pnpm, yarn, bun, GitHub or a CDN.
---

# Install

The charts are the package **`@nervure/chart`**:

::: code-group

```bash [npm]
npm install @nervure/chart
```

```bash [pnpm]
pnpm add @nervure/chart
```

```bash [yarn]
yarn add @nervure/chart
```

```bash [bun]
bun add @nervure/chart
```

```bash [Deno]
deno add npm:@nervure/chart
```

```bash [From GitHub]
npm install github:nervurejs/nervure
```

:::

yarn, pnpm, bun and Deno read the npm registry: the package is the same everywhere. Without a bundler, use [one script tag](/guide/cdn).

React and Vue are optional: they are needed only by `@nervure/chart/react` and `@nervure/chart/vue`.

| Import | For |
|---|---|
| `@nervure/chart` | `createChart`, in any project |
| `@nervure/chart/react` | React, Next.js, Remix, Gatsby |
| `@nervure/chart/vue` | Vue 3, Nuxt |
| `@nervure/chart/svelte` | Svelte, SvelteKit |
| `@nervure/chart/element` | the `<nervure-chart>` web component, for Angular, Solid, Astro and plain HTML |
| `@nervure/chart/live` | live data |
| `@nervure/chart/server` | event streams on your server |
| `@nervure/chart/stimulus` | Symfony UX, Rails, Laravel |
| `@nervure/chart/dashboard` | dashboards |
| `@nervure/chart/maps` | map files |
| `@nervure/chart/lazy`, `@nervure/chart/core`, `@nervure/chart/charts/*` | [only what you draw](/guide/size) |
| `@nervure/chart/samples` | made-up data for each chart |

## The whole family: `nervure`

```bash
npm install nervure
```

`nervure` is the family in one package: the charts and the icons, at the version of the same release. It has no code of its own, each entry re-exports the matching package, so the bundle is the same:

| With `nervure` | Same as |
|---|---|
| `nervure`, `nervure/react`, `nervure/vue`, `nervure/live`… | `@nervure/chart`, `@nervure/chart/react`, `@nervure/chart/vue`, `@nervure/chart/live`… |
| `nervure/icons`, `nervure/icons/react`, `nervure/icons/vue`, `nervure/icons/element`, `nervure/icons/<name>` | `@nervure/icons` and its entries |
| `npx -y nervure` | the MCP server for [AI assistants](/ai/) |

Projects that already import from `nervure` keep working: before 0.15 the charts were published under that name, they now come from `@nervure/chart` through it.

## Other packages of the family

| Package | Install | Read |
|---|---|---|
| `@nervure/icons`, animated SVG icons (also in `nervure`) | `npm install @nervure/icons` | [Icons guide](/icons/guide), [every icon](/icons/) |
| `nervure/symfony`, Symfony UX bundle | `composer require nervure/symfony` | [Symfony](/guide/symfony-laravel#symfony-nervure-symfony) |
| `nervure/laravel`, Blade and Livewire | `composer require nervure/laravel` | [Laravel](/guide/symfony-laravel#laravel-nervure-laravel) |
