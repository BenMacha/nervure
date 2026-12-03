---
title: Icon sets compared, animated SVG icons
description: "@nervure/icons beside Lucide, Heroicons, Font Awesome, Material Symbols, Phosphor, Tabler, Lordicon and useAnimations: number of icons, license, colours, animation, frameworks. When to choose another set."
titleTemplate: ":title | nervure icons"
---

# @nervure/icons and the other sets

Good icon sets exist, many larger than this one. This page says what each is made for, so that you choose well, even if it is not nervure. Figures read on 3 December 2026 from the packages published on npm and from the public documentation of each set; [tell us](https://github.com/nervurejs/nervure/issues) what is wrong or out of date. Each set belongs to its owners, who have no part in this page. nervure draws its own icons: none is copied from these sets.

| | @nervure/icons | [Lucide](/icons/compare/lucide) | [Heroicons](/icons/compare/heroicons) | [Font Awesome Free](/icons/compare/font-awesome) | [Material Symbols](/icons/compare/material-symbols) | [Phosphor](/icons/compare/phosphor) | [Tabler](/icons/compare/tabler) |
|---|---|---|---|---|---|---|---|
| Icons | 846, growing to 1,000 | 2,177 | 324, in 4 styles | 2,001 solid, 273 regular, 609 brands | 3,945, in 3 styles | 1,512, in 6 weights | 5,525 outline, 1,373 filled |
| License | MIT | ISC | MIT | icons CC BY 4.0, code MIT | Apache 2.0 | MIT | MIT |
| Grid, stroke | 24, 2 px round | 24, 2 px round | 24, 20 and 16 | font or SVG | 24, variable weight | 256, 6 weights | 24, 2 px round |
| Colours | mono, two colours, or four tints of its own per icon | one | one | one; duotone in Pro | one, filled or not | one; a duotone weight | one |
| Animation | built in: 26 motions, on load, hover, click or loop, CSS only | none | none | CSS classes: spin, beat, bounce, fade, flip, shake | none | none | none |
| Less motion respected | yes | no animation | no animation | your CSS | no animation | no animation | no animation |
| Frameworks | HTML, web component, JavaScript, React, Vue, CDN | many packages | React, Vue | font, SVG with JavaScript, many wrappers | font, SVG | React, Vue, web | many packages |
| Runtime dependencies | none | none | none | none | none | none | none |

And the animated sets:

| | @nervure/icons | [Lordicon](/icons/compare/lordicon) | [useAnimations](/icons/compare/useanimations) |
|---|---|---|---|
| Icons | 846, growing to 1,000 | about 9,700 free and 39,200 paid, as their pricing page says | 300 |
| License | MIT | free with a credit on your site, or paid | MIT |
| How it moves | CSS on SVG paths | Lottie animations, played by their element | its own animation code |
| Frameworks | HTML, web component, JavaScript, React, Vue | web component, JavaScript | React |
| Colours | mono, two colours, four tints | several colours per icon | one |

## Choose another set when

- **You need an icon this set does not have yet.** Tabler, Material Symbols, Lucide and Font Awesome have thousands. 846 is a start.
- **You need brand logos.** Font Awesome Free has 609. nervure draws no brand logo.
- **You want very rich animation.** Lordicon animates with Lottie, frame by frame, with effects CSS cannot do.
- **You need a variable weight or optical size.** Material Symbols is a variable font.

## Choose nervure when

- **The icon should move without a player.** The motions are CSS on the SVG: no Lottie, no JavaScript loop, nothing when the reader asks for less motion.
- **You want colour.** Each icon has four tints of its own, which you change with one property, besides one colour or two.
- **It goes with nervure charts.** Same grid, same stroke, same green.

[Every icon](/icons/) · [Icons guide](/icons/guide) · [Chart libraries compared](/compare/)
