# Changelog of @nervure/icons

Versions follow [semantic versioning](https://semver.org). Before 1.0, a minor version may rename an icon or an option.

## 0.3.0 - 2026-12-04

### Added
- **157 new icons**, 1,003 in all, each with its motion. Shops and logistics (`coupon`, `pos-terminal`, `pallet`, `package-check`), the home (`washing-machine`, `oven`, `shower`, `balcony`, `wardrobe`), real estate (`house-lock`, `house-star`, `house-clock`, `tour-360`, `area-m2`, `open-house`), travel (`ferry`, `suitcase`, `passport`, `boarding-pass`, `ev-car`), events (`guitar`, `piano`, `spotlight`, `ribbon-cutting`), charts (`chart-bubble`, `chart-treemap`, `chart-heatmap`, `chart-waterfall`, `chart-boxplot`, `chart-sparkline`), development (`regex`, `json`, `sql`, `markdown`, `feature-flag`, `code-review`, `merge-conflict`, `cron`), servers (`serverless`, `uptime`, `latency`, `rate-limit`, `autoscale`, `failover`, `rollback`, `snapshot`), security (`passkey`, `encryption`, `audit-log`, `privacy`, `consent`, `permissions`), status (`verified`, `draft`, `in-progress`, `priority-high`, `snooze`, `unread`), people (`couple`, `user-star`, `user-key`, `user-edit`), learning (`quiz`, `exam`, `flashcards`, `e-learning`), media (`record`, `subtitles`, `picture-in-picture`, `mic-off`, `screen-share`, `waveform`, `cast`) and tools (`saw`, `pliers`, `bucket`, `wheelbarrow`, `multimeter`).

### Changed
- The CDN file with the 1,003 icons is 73 kB gzipped (62 kB with 846).

## 0.2.1 - 2026-12-03

### Fixed
- `injectStyles()` (and `icon()` with an animation) no longer throws when the document comes from another realm, as under jsdom in tests (Vitest, Jest) or from an iframe: the document is told by its node type instead of `instanceof Document`.

## 0.2.0 - 2026-12-03

### Added
- **712 new icons**, 846 in all, each with its motion, in 22 new families: files and documents, development, servers and cloud, shopping and money, health, food and drink, nature and animals, sport and games, media, security, text and editing, real estate and home, building and facilities, traffic and roads, places and maps, workplace and HR, education and science, people and gestures, tools and devices, holidays and events, money and crypto, flows and networks. Existing families grow too: interface (arrows, toggles, zoom, sparkles, panels, checklists), weather and energy (fog, hail, sunrise, wind turbine, solar panel), communication (reply, typing, video call).
- **Colour colouring**, `variant: 'color'`: four tints per icon (outline, accent, areas, detail), from the palette of its family or its own (`colors` in the definition). Change them with the `colors` option, the `colors` attribute of `<nv-icon>`, or the CSS properties `--nv-icon-c1` to `--nv-icon-c4`. Shapes take a tint with the flags `1` to `4`.
- `timing(def)`: the motion of an icon, the length of one play and of one turn of the loop, whether its moving part comes in or moves in place, and whether the loop turns at a steady speed.
- `PALETTES` and `colorsOf(def)`; static files in `svg/color/`.
- Servers and cloud, development and trades: server, rack, data center, cloud sync, SSH, console, prompt, git commit, fork and pull request, container, cluster, firewall, VPN, DNS, CDN, cache, logs, monitoring, backup, restore, memory, hard drive, debug, deploy, build, tests, packages, schedule, AI chip, neural network; presentation, organisation chart, sales pipeline, inventory, payslip, tax, e-signature, planner, report, KPI, survey, timesheet.

### Changed
- `house` and `building` move to the new family « Real estate and home », and « Business and real estate » becomes « Business ».
- Size budgets follow the set: on average under 80 bytes of data and 110 bytes of CDN file per icon, gzipped. The CDN file with the 846 icons is 62 kB gzipped.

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
