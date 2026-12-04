---
title: Compare chart libraries
description: nervure charts beside amCharts, Chart.js, Apache ECharts, ApexCharts, Highcharts and Recharts, JavaScript chart libraries compared. What each one does, and when to choose another than nervure.
---

# nervure and the others

There are good chart libraries already. This page says what each is made for, so that you choose well, even if it is not nervure. We wrote it from their public documentation on 1 December 2026. We checked sizes and licenses on 2 December 2026, from the files published on npm. [Tell us](https://github.com/nervurejs/nervure/issues) what is wrong or out of date.

| | nervure | [amCharts 5](https://docs.amcharts.com/v5/) | [Chart.js](https://www.chartjs.org/docs/latest/) | [ECharts](https://echarts.apache.org/en/feature.html) | [ApexCharts](https://apexcharts.com/docs/) |
|---|---|---|---|---|---|
| Drawing | SVG | canvas | canvas | canvas or SVG | SVG |
| License | MIT | free with their logo, or paid | MIT | Apache 2.0 | free under 2 M$ revenue, paid above |
| Size, whole library (gzip) | 173 kB, one chart 13 to 15 kB | see their site | 70 kB | 359 kB | 276 kB |
| Runtime dependencies | none | none of note | one | one | see their site |
| Lines, bars, pies | yes | yes | yes | yes | yes |
| Candlesticks | yes | yes | plugin | yes | yes |
| Sankey, chord, network | yes | yes | plugin | Sankey and graph | no |
| Maps | yes, with 239 countries | yes, many files | plugin | yes | separate product |
| 3D charts | 11 types in SVG (pie, columns, surface, scatter, map…) | some (pie, columns) | no | ECharts GL, WebGL | no |
| Flowcharts, mind maps, sequence | yes | no | no | no | no |
| Style the marks with CSS | yes | no | no | in SVG mode | yes |
| Export menu | SVG, PNG, CSV, Markdown, Figma | SVG, PNG, PDF, XLSX and more | no | PNG or SVG | yes |
| Mermaid text | yes | no | no | no | no |
| SVG on the server, no browser | yes | no | no | yes (SSR mode) | no |
| Animation off | one option | without its theme | one option | one option | one option |
| Live data helpers | polling, SSE, WebSocket | your code | plugin | your code | your code |
| Dashboards | yes | no | no | no | no |
| Very large data | thinning, canvas scatter | yes | with thinning | yes | some |
| Keyboard and screen readers | yes | yes | your code | descriptions | yes |

## Choose another when

- **You draw hundreds of thousands of points.** SVG has one element by mark. ECharts and amCharts draw on a canvas.
- **You need PDF or Excel files.** amCharts writes them.
- **You want years of questions already answered.** Chart.js has the largest community.
- **Your designers work from a paid suite with support.** amCharts and Highcharts sell it.

## Choose nervure when

- you want marks that your own CSS can reach, print and inspect
- charts, maps and diagrams should look like one family
- your bundle matters: [one chart is 13 to 15 kB](/guide/size)
- you want nothing between you and the license: MIT, for everything.

## One by one

- [nervure or amCharts](/compare/amcharts)
- [nervure or Chart.js](/compare/chartjs)
- [nervure or ECharts](/compare/echarts)
- [nervure or ApexCharts](/compare/apexcharts)
- [nervure or Highcharts](/compare/highcharts)
- [nervure or Recharts](/compare/recharts)
