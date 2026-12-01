# Changelog

## 1.0.0 (unreleased)

- Service provider, discovered by Laravel, and `config/nervure.php`: theme, locale, animation, toolbar, zoom, height, CDN or Vite.
- Blade component `<x-nervure-chart :spec="$spec" />` and the `@nervureScripts` directive (CDN version pinned in the configuration).
- `Nervure` facade with the chart builder: xy, pie, gauge, kpi, map and timeline, and any other type with `Nervure::of()`.
- Livewire 3: the chart is kept across re-renders (`wire:ignore`) and drawn again when its spec changes.
