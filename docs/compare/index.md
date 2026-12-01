---
title: Compare chart libraries
description: nervure beside amCharts, Chart.js, Apache ECharts and ApexCharts. What each one does, and when to choose another than nervure.
---

# nervure and the others

There are good chart libraries already. This page says what each is made for, so that you choose well, even if it is not nervure. Written from their public documentation on 1 December 2026; [tell us](https://github.com/BenMacha/nervure/issues) what is wrong or out of date.

| | nervure | [amCharts 5](https://docs.amcharts.com/v5/) | [Chart.js](https://www.chartjs.org/docs/latest/) | [ECharts](https://echarts.apache.org/en/feature.html) | [ApexCharts](https://apexcharts.com/docs/) |
|---|---|---|---|---|---|
| Drawing | SVG | canvas | canvas | canvas or SVG | SVG |
| License | MIT | free with their logo, or paid | MIT | Apache 2.0 | see their site |
| Runtime dependencies | none | none of note | one | one | see their site |
| Lines, bars, pies | yes | yes | yes | yes | yes |
| Candlesticks | yes | yes | plugin | yes | yes |
| Sankey, chord, network | yes | yes | plugin | Sankey and graph | no |
| Maps | yes, with 239 countries | yes, many files | plugin | yes | separate product |
| Flowcharts, mind maps, sequence | yes | no | no | no | no |
| Style the marks with CSS | yes | no | no | in SVG mode | yes |
| Export menu | SVG, PNG, CSV | SVG, PNG, PDF, XLSX and more | no | PNG or SVG | yes |
| Animation off | one option | without its theme | one option | one option | one option |
| Live data helpers | polling, SSE, WebSocket | your code | plugin | your code | your code |
| Dashboards | yes | no | no | no | no |
| Very large data | no | yes | with thinning | yes | some |
| Keyboard and screen readers | yes | yes | your code | descriptions | yes |

## Choose another when

- **You draw hundreds of thousands of points.** SVG has one element by mark. ECharts and amCharts draw on a canvas.
- **You need PDF or Excel files.** amCharts writes them.
- **You want years of questions already answered.** Chart.js has the largest community.
- **Your designers work from a paid suite with support.** amCharts and Highcharts sell it.

## Choose nervure when

- you want marks that your own CSS can reach, print and inspect;
- charts, maps and diagrams should look like one family;
- your bundle matters: [one chart is 11 to 13 kB](/guide/size);
- you want nothing between you and the license: MIT, for everything.

## One by one

- [nervure or amCharts](/compare/amcharts)
- [nervure or Chart.js](/compare/chartjs)
- [nervure or ECharts](/compare/echarts)
- [nervure or ApexCharts](/compare/apexcharts)
