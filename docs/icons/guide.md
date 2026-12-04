---
titleTemplate: ":title | nervure icons"
description: Install and use @nervure/icons, the animated SVG icons of nervure, in plain HTML, as a web component, in React and in Vue. Animation triggers, colours, sizes and accessibility.
---

# Icons guide

`@nervure/icons` is a set of {{ count }} animated SVG icons, apart from the charts. They are drawn by hand on a 24 × 24 grid, with a 2 px stroke and round ends. Each one draws itself in, then plays a motion of its own: the bell rings, the heart beats, the refresh arrows turn, the download arrow drops, the wind blows, the battery fills. [See them all](/icons/).

<script setup>
import { iconNames } from '@nervure/icons';
const count = iconNames.length;
</script>

## Install

```bash
npm install @nervure/icons
```

No dependency. React and Vue are optional peers, used only by their own entries.

| Entry | What it gives |
| --- | --- |
| `@nervure/icons` | `icon()`, `iconSvg()`, every icon by name, `iconCss`, `play()` |
| `@nervure/icons/core` | the same functions without any icon, to import icons one by one |
| `@nervure/icons/icons/<name>` | one icon (`@nervure/icons/icons/bell` exports `bell`) |
| `@nervure/icons/element` | the `<nv-icon>` web component |
| `@nervure/icons/react` | `<Icon>` |
| `@nervure/icons/vue` | `<NvIcon>` |
| `@nervure/icons/cdn/nervure-icons.min.js` | one file for a `<script>` tag: `<nv-icon>` and `window.nervureIcons` |
| `@nervure/icons/svg/<name>.svg`, `svg/duo/<name>.svg`, `svg/color/<name>.svg` | static files, for design tools |

## Plain JavaScript

```js
import { icon, iconSvg } from '@nervure/icons';

// An <svg> element
document.querySelector('#bell').append(icon('bell', { animate: 'hover', size: 20 }));

// Markup, on the server or in a template
const html = iconSvg('heart', { variant: 'duo', title: 'Like' });
```

`icon()` adds the animation stylesheet to the document the first time an animated icon is made. With `iconSvg()` nothing runs in the page: add `iconCss` once (in a `<style>`), or call `injectStyles()` in the browser, or pass `css: true` to put the stylesheet inside that one `<svg>`.

For the smallest bundle, import the core and the icons you use:

```js
import { icon } from '@nervure/icons/core';
import { bell } from '@nervure/icons/icons/bell';

icon(bell, { animate: 'load' });
```

The main entry is tree-shakeable too for named icons (`import { bell } from '@nervure/icons'`), but `icon('bell')` by name keeps the whole set (about 8 kB of data gzipped).

## Web component

```html
<script type="module">
  import '@nervure/icons/element';
</script>

<nv-icon name="bell" animate="hover"></nv-icon>
<nv-icon name="heart" variant="duo" size="32" accent="#d1495b" label="Favourites"></nv-icon>
```

Attributes: `name`, `size`, `color`, `accent`, `fill`, `colors` (tints separated by commas), `variant`, `animate`, `stroke-width`, `label`. The element draws in its light DOM, so the colour of the text and your CSS custom properties apply. `element.play()` plays the animation again.

Without a build tool, from a CDN (pin the version):

```html
<script src="https://cdn.jsdelivr.net/npm/@nervure/icons@0.2/cdn/nervure-icons.min.js"></script>
<nv-icon name="download" animate="hover"></nv-icon>
<script>
  document.body.append(nervureIcons.icon('sun', { animate: 'loop' }));
</script>
```

## React

```jsx
import { Icon } from '@nervure/icons/react';

export function Save() {
  return (
    <button className="nv-icon-trigger">
      <Icon name="download" animate="hover" /> Save
    </button>
  );
}
```

Props: `name` (a name or an icon object), the options below, `className`, and any other `<svg>` prop (`onClick`, `style`, `id`…). It renders on the server; the stylesheet is added on mount.

## Vue

```vue
<script setup>
import { NvIcon } from '@nervure/icons/vue';
</script>

<template>
  <NvIcon name="bell" animate="hover" :size="20" />
</template>
```

## Options

| Option | Default | |
| --- | --- | --- |
| `size` | `24` | pixels, or any CSS length (`'1em'`) |
| `strokeWidth` | `2` | in grid units: `1.5` reads better at 16 px and below, `2.5` at 64 px and above |
| `color` | `currentColor` | colour of the strokes |
| `variant` | `'mono'` | `'mono'`, `'duo'` or `'color'` |
| `accent` | nervure green `#2a9d8f` | marks of the duo colouring (`--nv-icon-accent`) |
| `fill` | the accent at 28 % | areas of the duo colouring (`--nv-icon-fill`) |
| `colors` | the icon's own | the four tints of the colour colouring, in order: outline, accent, areas, detail (`--nv-icon-c1` to `--nv-icon-c4`); an empty one keeps the icon's own |
| `animate` | `'none'` | `'none'`, `'load'`, `'hover'`, `'loop'` or `'click'` |
| `title` | none | accessible name |
| `class` | | extra classes on the `<svg>` |

## Animation

| `animate` | What happens |
| --- | --- |
| `none` | a still icon, no class or attribute for motion |
| `load` | draws in when it appears, then plays its motion once |
| `hover` | plays its motion while the pointer is on the icon, or on any parent with the class `nv-icon-trigger` (a button, a link, a menu item) |
| `click` | plays its motion on each click on the icon or on a parent with `nv-icon-trigger` |
| `loop` | draws in, then plays its motion again and again, with a rest between two |

The motions are CSS keyframes on `stroke-dashoffset`, `transform` and `opacity`: no JavaScript timer and no SMIL. Every motion ends where it started, so the resting icon is the last frame. `play(svg)` plays it again from code.

For `loading`, use `loader` or `spinner` with `animate="loop"`: they turn without a rest.

Each icon says how long it moves: `timing(def)` gives its motion, the length of one play and of one turn of the loop, and whether its moving part comes in or moves in place. [The page of each icon](/icons/) shows it in words.

```js
import { icons, timing } from '@nervure/icons';

timing(icons.bell); // { motion: 'ring', duration: 1000, loop: 1667, enters: false, steady: false }
```

### Less motion

When the reader asks for less motion (`prefers-reduced-motion: reduce`), nothing moves: the stylesheet turns every animation off and `icon()` draws a still icon, already finished.

## Colours

The strokes take `currentColor`: the icon follows the colour of the text. The `duo` colouring tints the areas and draws a few marks in a second colour. Set the colours once for a whole page or a part of it:

```css
.toolbar {
  color: #30466b;
  --nv-icon-accent: #d1495b;
  --nv-icon-fill: #fde7ea;
}
```

### Colour

`variant: 'color'` gives each icon four tints of its own: an outline, an accent, a light tint for the areas and a detail. Each family has its palette, some icons their own (the apple is red, the fish blue). Change one tint for one icon with `colors`, or for a whole part of the page in CSS:

```js
icon('apple', { variant: 'color', colors: ['#2b8a3e', '', '#b2f2bb'] }); // a green apple
```

```css
.shop {
  --nv-icon-c1: #5f3dc4; /* outline */
  --nv-icon-c2: #f08c00; /* accent */
  --nv-icon-c3: #e5dbff; /* areas */
  --nv-icon-c4: #2a9d8f; /* detail */
}
```

`PALETTES` holds the palettes by family and `colorsOf(def)` the four tints of an icon.

## Accessibility

An icon without `title` (or `label` on `<nv-icon>`) is decorative: `aria-hidden="true"`, as it should be next to a text. Give a title when the icon stands alone, in a button without text for example: the `<svg>` gets `role="img"`, an `aria-label` and a `<title>`.

```js
icon('trash', { title: 'Delete the row' });
```

## Size

Each icon module is under 1 kB as shipped; the renderer and its stylesheet are about 5 kB gzipped; the CDN file with every icon is about 73 kB gzipped for 1,003 icons. The test suite and `npm run size` in `packages/icons` keep these budgets: under 1 kB per icon module, and on average under 110 bytes gzipped per icon in the CDN file, so the set can grow to a thousand icons and stay small. The main `nervure` bundle does not include the icons.

## Draw your own

An icon is an object: a name, a family, tags, a motion and shapes written as strings on the 24 grid.

```js
import { icon } from '@nervure/icons/core';

const ticket = {
  name: 'ticket',
  category: 'business',
  tags: ['event'],
  motion: 'swing',
  origin: '12 4',
  shapes: ['*~M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z', '!M10 9v6'],
};
icon(ticket, { animate: 'hover' });
```

A shape is a path (`M…`), a circle (`o cx cy r`), a rectangle (`r x y width height radius`) or an ellipse (`e cx cy rx ry`), after optional flags: `*` area tinted in duo and colour, `!` mark in the accent colour, `#` solid shape, `%` faint, `~` part of the moving group, `^` moves on its own, after the previous one, `1` to `4` tint of the shape in the colour colouring. `colors` gives the icon its own four tints.
