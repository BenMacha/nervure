---
title: "@nervure/icons vs Lucide, icon sets compared"
description: "An open source alternative to Lucide? Number of icons, license, colours and animation of Lucide and @nervure/icons, side by side."
titleTemplate: ":title | nervure icons"
---

# @nervure/icons or Lucide

Lucide is a large, clean and well maintained set, fork of Feather, on the same 24 grid with a 2 px round stroke as nervure. 2,177 icons in lucide-static 1.87, ISC license, packages for most frameworks. [Lucide](https://lucide.dev)

## What differs

| | @nervure/icons | Lucide |
|---|---|---|
| Icons | 551, growing to 1,000 | 2,177 |
| License | MIT | ISC |
| Animation | 26 motions, CSS only, four triggers | none built in |
| Colours | mono, two colours, four tints per icon | one colour |
| Frameworks | HTML, web component, JavaScript, React, Vue | React, Vue, Svelte, Angular, Solid and more |

The two sets share a grid and a stroke: an interface can use both. Lucide covers far more names today; nervure adds the motion and the colours.

## Moving

Lucide `<ArrowRight />` becomes `<Icon name="arrow-right" />`, the class names keep their meaning: `size`, `color`, `strokeWidth`. Every icon has [its page](/icons/), with the code for HTML, JavaScript, React and Vue.

[All icon sets compared](/icons/compare/). Figures read on 3 December 2026 from the packages published on npm and from the public documentation of each set; [tell us](https://github.com/nervurejs/nervure/issues) what is wrong or out of date. Each set belongs to its owners, who have no part in this page. nervure draws its own icons: none is copied from these sets.
