---
title: "@nervure/icons vs useAnimations, icon sets compared"
description: "An open source alternative to useAnimations? Number of icons, license, colours and animation of useAnimations and @nervure/icons, side by side."
titleTemplate: ":title | nervure icons"
---

# @nervure/icons or useAnimations

useAnimations is a set of 300 animated icons for React (react-useanimations 3.1, MIT). [useAnimations](https://useanimations.com)

## What differs

| | @nervure/icons | useAnimations |
|---|---|---|
| Icons | 846, growing to 1,000 | 300 |
| License | MIT | MIT |
| Frameworks | HTML, web component, JavaScript, React, Vue | React |
| Colours | mono, two colours, four tints | one colour |
| Triggers | load, hover, click, loop | click and hover, as their documentation shows |

Both are small, MIT and animated. nervure works outside React too and adds colour.

## Moving

`<UseAnimations animation={bell} />` becomes `<Icon name="bell" animate="click" />`. Every icon has [its page](/icons/), with the code for HTML, JavaScript, React and Vue.

[All icon sets compared](/icons/compare/). Figures read on 3 December 2026 from the packages published on npm and from the public documentation of each set; [tell us](https://github.com/nervurejs/nervure/issues) what is wrong or out of date. Each set belongs to its owners, who have no part in this page. nervure draws its own icons: none is copied from these sets.
