# @nervure/icons

Animated SVG icons from the [nervure](https://nervurejs.github.io) family. 1,003 icons are drawn by hand on a 24 grid, in one colour, two colours or four tints of their own. They draw themselves in and move: the bell rings, the heart beats, the download drops. Plain JavaScript, web component, React and Vue. MIT, no dependency.

**[See every icon](https://nervurejs.github.io/icons/)** · [Guide](https://nervurejs.github.io/icons/guide)

```bash
npm install @nervure/icons
```

```js
import { icon, iconSvg } from '@nervure/icons';

document.body.append(icon('bell', { animate: 'hover' }));
const markup = iconSvg('heart', { variant: 'duo', title: 'Like' }); // on the server
```

```html
<script type="module">import '@nervure/icons/element';</script>
<nv-icon name="download" animate="hover" variant="duo"></nv-icon>
```

```jsx
import { Icon } from '@nervure/icons/react';
<Icon name="refresh" animate="click" />;
```

```vue
<script setup>import { NvIcon } from '@nervure/icons/vue';</script>
<NvIcon name="sun" animate="loop" />
```

Options: `size`, `color`, `accent`, `fill`, `colors` (four tints), `variant` (`mono`, `duo`, `color`), `animate` (`none`, `load`, `hover`, `click`, `loop`), `strokeWidth`, `title`. Without a `title`, an icon is decorative (`aria-hidden`). Readers who ask for less motion get still icons.

Static files for design tools are in `svg/`, `svg/duo/` and `svg/color/`. Each icon has its page, with its motion, its timing, its colours and its code: https://nervurejs.github.io/icons/bell.

## Develop

From the root of the repository, after `npm ci`:

```bash
cd packages/icons
npm run check      # types, build, tests, size budgets
npm run generate   # after adding or removing a file in src/icons
```

Each icon is one file of `src/icons`. Draw new ones by hand: no path is copied from another icon set.

## Publish

A tag `icons-v1.2.3` runs `.github/workflows/icons.yml`, which tests the package, makes a GitHub release and publishes to npm with provenance. Once: create the `@nervure` organisation on npmjs.com, publish a first version by hand or add the package, then add a trusted publisher for `nervurejs/nervure`, workflow `icons.yml`.
