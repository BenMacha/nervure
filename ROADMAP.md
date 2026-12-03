# Roadmap

What is planned, in order. Open an issue before you start on one of these, so that two people do not do the same work. Small fixes need no issue.

## Done

- 0.4 to 0.7: 87 chart types, maps of 239 countries, live data, figures that count, zoom for every chart, dashboard templates by trade, true sizes on maps, MCP server
- 0.8: thinning of long series, Kagi chart, Kanban board, shaded zones, SVG export accepted by every program
- 0.9: 150 charts and maps (136 types)
- 0.10: 214 charts and maps (199 types): Health, Places and Sport families, seven more maps
- 0.11: Mermaid import (`@nervure/chart/mermaid`): flowcharts, sequence, Gantt, timeline, mindmap, pie, journey, quadrant, ER, Kanban, XY and Sankey diagrams as specs
- 0.12: what Chart.js has: events on marks, tooltip control, legend options, plugins, stack groups, colours from values, point shapes, axis options, line segments and gaps, easings and looping
- 0.13: ten 3D charts in SVG in their own entry `@nervure/chart/3d` (pie, donut, columns, stacked, ribbons, surface, scatter, pyramid, funnel, map), turned by drag or keyboard

### 0.9: reading

- [x] Linked cursors between charts (`sync`, `syncZoom`)
- [x] Time axis (`xScale: 'time'`, dates placed to scale)
- [x] Keyboard reading of every mark
- [x] Data table beside a chart (`table`)

### 0.9: size of data and more charts

- [x] Canvas drawing for dense scatter plots (`render: 'canvas'`)
- [x] Server-side SVG without a browser (`@nervure/chart/render`)
- [x] Point and figure, contour, cartogram, links between Gantt bars
- [x] Facets: the same chart, repeated by group

### 0.9: integrations

- [x] Symfony UX package with a Twig component (`nervure/symfony`)
- [x] Laravel package with a Blade component (`nervure/laravel`)
- [x] Figma and Markdown exports

## 1.0

- [ ] The spec does not change any more without a major version
- [ ] Right-to-left layouts
- [ ] Accessibility review by an outside person: [volunteers welcome](https://github.com/nervurejs/nervure/issues)

## Good first issues

A new sample in `src/samples.ts`, a missing translation of a map, an example in the documentation, a test at a size nobody tried.
