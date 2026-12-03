# Changelog of @nervure/icons

Versions follow [semantic versioning](https://semver.org). Before 1.0, a minor version may rename an icon or an option.

## 0.1.1 - 2026-12-03

### Changed
- Repository and issue links point to `nervurejs/nervure`, where the package now lives. First version published from GitHub Actions with provenance.

## 0.1.0 - 2026-12-02

### Added
- **134 animated SVG icons**, drawn by hand on a 24 × 24 grid with a 2 px round stroke, in seven families: interface (52), charts and data (17), business and real estate (17), weather and energy (18), transport (11), communication (9) and status (10).
- **Two colourings**: `mono` (`currentColor`) and `duo`, which tints the areas (`--nv-icon-fill`) and draws marks in an accent colour (`--nv-icon-accent`, nervure green by default).
- **Animations in CSS only** (`stroke-dashoffset`, `transform`, `opacity`): every icon draws itself in, then plays a motion of its own among 26 (the bell rings, the heart beats, refresh turns, download drops, wind blows, the battery fills, search scans, the check draws, the spinner turns…). Triggers `none`, `load`, `hover` (also from a parent with `nv-icon-trigger`), `click` and `loop`. Nothing moves for readers who ask for less motion.
- `icon()` (an `<svg>` element), `iconSvg()` (markup, for the server), `iconCss`, `injectStyles()`, `play()`; options `size`, `color`, `accent`, `fill`, `variant`, `animate`, `strokeWidth`, `title` and `class`.
- One module per icon (`@nervure/icons/icons/bell`) with `@nervure/icons/core`, for the smallest bundles.
- The `<nv-icon>` web component (`@nervure/icons/element`), `<Icon>` for React (`@nervure/icons/react`), `<NvIcon>` for Vue (`@nervure/icons/vue`), and the one-file build `cdn/nervure-icons.min.js` (13.3 kB gzipped with every icon).
- Static files for design tools: `svg/<name>.svg` and `svg/duo/<name>.svg`.
- Decorative by default (`aria-hidden`); a `title` gives `role="img"`, an `aria-label` and a `<title>`.
