---
title: "@nervure/icons vs Material Symbols, icon sets compared"
description: "An open source alternative to Material Symbols? Number of icons, license, colours and animation of Material Symbols and @nervure/icons, side by side."
titleTemplate: ":title | nervure icons"
---

# @nervure/icons or Material Symbols

Material Symbols is the set of Google: 3,945 icons in the outlined style (and rounded, sharp), Apache 2.0, as a variable font with fill, weight, grade and optical size, or as SVG files. [Material Symbols](https://fonts.google.com/icons)

## What differs

| | @nervure/icons | Material Symbols |
|---|---|---|
| Icons | 250, growing to 1,000 | 3,945 per style, three styles |
| License | MIT | Apache 2.0 |
| Animation | 26 motions, CSS only | none |
| Colours | mono, two colours, four tints | one colour, filled or not |
| Delivery | SVG elements, JavaScript, React, Vue | variable font, SVG files |

Material Symbols follows Material Design and tunes its weight with the text; nervure moves and colours its icons.

## Moving

A `<span class="material-symbols-outlined">notifications</span>` becomes `<nv-icon name="bell"></nv-icon>`. Every icon has [its page](/icons/), with the code for HTML, JavaScript, React and Vue.

[All icon sets compared](/icons/compare/). Figures read on 3 December 2026 from the packages published on npm and from the public documentation of each set; [tell us](https://github.com/nervurejs/nervure/issues) what is wrong or out of date. Each set belongs to its owners, who have no part in this page. nervure draws its own icons: none is copied from these sets.
