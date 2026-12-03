---
title: "@nervure/icons vs Heroicons, icon sets compared"
description: "An open source alternative to Heroicons? Number of icons, license, colours and animation of Heroicons and @nervure/icons, side by side."
titleTemplate: ":title | nervure icons"
---

# @nervure/icons or Heroicons

Heroicons is the set of Tailwind Labs: 324 icons drawn in four styles (outline 24, solid 24, mini 20, micro 16), MIT, with packages for React and Vue. [Heroicons](https://heroicons.com)

## What differs

| | @nervure/icons | Heroicons |
|---|---|---|
| Icons | 250, growing to 1,000 | 324, in four styles |
| License | MIT | MIT |
| Animation | 26 motions, CSS only | none |
| Colours | mono, two colours, four tints | one colour |
| Frameworks | HTML, web component, JavaScript, React, Vue | React, Vue, SVG to copy |

Heroicons is made for Tailwind interfaces and has a solid style for each icon; nervure has one style, but it moves and takes colours.

## Moving

Heroicons `<BellIcon className="size-6" />` becomes `<Icon name="bell" size={24} />`. Every icon has [its page](/icons/), with the code for HTML, JavaScript, React and Vue.

[All icon sets compared](/icons/compare/). Figures read on 3 December 2026 from the packages published on npm and from the public documentation of each set; [tell us](https://github.com/nervurejs/nervure/issues) what is wrong or out of date. Each set belongs to its owners, who have no part in this page. nervure draws its own icons: none is copied from these sets.
