# Changelog

Versions follow [semantic versioning](https://semver.org). Before 1.0, a minor version may change the spec.

## 0.2.0 - 2026-12-01

### Added

- Charts: treemap, packed circles, funnel, waterfall, heatmap, timeline, radial tree, sparkline
- Colours: palette in the theme, `setColor`, `setPalette`, `resetColors`; `color` is now optional everywhere
- Labels: heading, subheading, axis titles, own text per value, turned category names, labels on lines and scatter points
- Reference lines and notes, in the spec or with `addLine` and `addAnnotation`
- Smooth and step lines, gauge target, scatter groups and legend, own format per axis
- `decorate`, `insetTop` and `insetBottom` to add a header or a watermark

### Fixed

- CSS variables are resolved in exports
- Axis numbers and last category no longer overlap or leave the drawing on narrow screens

## 0.1.0 - 2026-12-01

First version: lines, areas, bands, bars, two axes, donut, radar, gauge, scatter, React wrapper, SVG and PNG export.
