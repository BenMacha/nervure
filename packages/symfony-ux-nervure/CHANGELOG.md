# Changelog

## 1.0.0 (unreleased)

- `NervureBundle`, with the `nervure` configuration: theme, locale, animation, toolbar, zoom, height.
- Twig component `<twig:Nervure:Chart :spec="spec" />` and Twig function `render_nervure_chart(spec, options)`.
- `Chart` builder for xy, pie, gauge, kpi, map and timeline specs, and any other type with `Chart::of()`.
- Stimulus controller for AssetMapper and Webpack Encore: draws the chart, draws it again when its values change (Turbo Streams, Live Components), removes it with its element.
