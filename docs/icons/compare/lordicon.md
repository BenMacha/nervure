---
title: "@nervure/icons vs Lordicon, icon sets compared"
description: "An open source alternative to Lordicon? Number of icons, license, colours and animation of Lordicon and @nervure/icons, side by side."
titleTemplate: ":title | nervure icons"
---

# @nervure/icons or Lordicon

Lordicon is a large library of animated icons made with Lottie: about 9,700 free icons (free with a credit on your site) and 39,200 paid ones, as their pricing page says. Its element plays them on hover, click or in a loop, with several colours. [Lordicon](https://lordicon.com)

## What differs

| | @nervure/icons | Lordicon |
|---|---|---|
| Icons | 551, growing to 1,000 | about 9,700 free, 39,200 paid |
| License | MIT, no credit asked | free with a credit, or paid |
| Animation | CSS on the SVG paths, 26 motions | Lottie, frame by frame |
| What it loads | the SVG and one stylesheet | their player element and a JSON file per icon |
| Less motion | respected, the icon stays still | see their documentation |
| Colours | mono, two colours, four tints | several colours per icon |

Lordicon animations are richer (morphing, effects); nervure icons are lighter, need no player and no credit, and stay plain SVG you can style.

## Moving

A `<lord-icon trigger="hover">` becomes `<nv-icon animate="hover">`. Every icon has [its page](/icons/), with the code for HTML, JavaScript, React and Vue.

[All icon sets compared](/icons/compare/). Figures read on 3 December 2026 from the packages published on npm and from the public documentation of each set; [tell us](https://github.com/nervurejs/nervure/issues) what is wrong or out of date. Each set belongs to its owners, who have no part in this page. nervure draws its own icons: none is copied from these sets.
