---
title: "@nervure/icons vs Font Awesome, icon sets compared"
description: "An open source alternative to Font Awesome? Number of icons, license, colours and animation of Font Awesome and @nervure/icons, side by side."
titleTemplate: ":title | nervure icons"
---

# @nervure/icons or Font Awesome

Font Awesome is the most known icon set. The free package 7.3 has 2,001 solid, 273 regular and 609 brand icons; icons under CC BY 4.0, fonts under SIL OFL, code under MIT. Pro adds many more styles, duotone among them. [Font Awesome](https://fontawesome.com)

## What differs

| | @nervure/icons | Font Awesome |
|---|---|---|
| Icons | 551, growing to 1,000 | 2,883 free, many more in Pro |
| License | MIT | icons CC BY 4.0, code MIT |
| Animation | 26 motions drawn for each icon, four triggers | CSS classes for any icon: spin, beat, bounce, fade, beat-fade, flip, shake |
| Colours | mono, two colours, four tints | one colour free, duotone in Pro |
| Brand logos | none | 609 |
| Delivery | SVG elements, no font | web font, or SVG with JavaScript |

Font Awesome animates any icon with a few generic motions; nervure draws a motion for each icon (the bell rings, the battery fills, the bin lifts its lid).

## Moving

`<i class="fa-solid fa-bell fa-shake"></i>` becomes `<nv-icon name="bell" animate="loop"></nv-icon>`. Every icon has [its page](/icons/), with the code for HTML, JavaScript, React and Vue.

[All icon sets compared](/icons/compare/). Figures read on 3 December 2026 from the packages published on npm and from the public documentation of each set; [tell us](https://github.com/nervurejs/nervure/issues) what is wrong or out of date. Each set belongs to its owners, who have no part in this page. nervure draws its own icons: none is copied from these sets.
