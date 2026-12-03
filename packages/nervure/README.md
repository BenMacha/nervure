# nervure

The nervure family in one package.

```bash
npm install nervure
```

| Import | Same as | What it gives |
|---|---|---|
| `nervure`, `nervure/react`, `nervure/vue`, `nervure/svelte`, `nervure/element`, `nervure/live`, `nervure/dashboard`, `nervure/maps`… | [`@nervure/chart`](https://www.npmjs.com/package/@nervure/chart) and its entries | 295 animated SVG charts, maps and diagrams |
| `nervure/icons`, `nervure/icons/react`, `nervure/icons/vue`, `nervure/icons/element`, `nervure/icons/<name>` | [`@nervure/icons`](https://www.npmjs.com/package/@nervure/icons) | animated SVG icons |
| `npx -y nervure` | `npx -y @nervure/chart` | the MCP server for AI assistants |
| `cdn.jsdelivr.net/npm/nervure@0.15/cdn/nervure.min.js` | `@nervure/chart/cdn/nervure.min.js` | one script tag |

```js
import { createChart } from 'nervure';
import { icon } from 'nervure/icons';
```

This package has no code of its own: each entry re-exports the matching package, at the version of the same release. Need only the charts or only the icons? Install `@nervure/chart` or `@nervure/icons`: the bundle is the same, the install is smaller.

Documentation: https://nervurejs.github.io. Source: https://github.com/nervurejs/nervure. MIT.
