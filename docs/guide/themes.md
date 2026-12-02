---
description: Theme charts in SVG with nervure — weather (meteogram, wind rose, sun path, barometer), nature (tree rings, river level, air quality, species count), electricity (load curve, generation mix, power plants, meter, tariff clock), nuclear power (reactor, dose rate, fleet), oil and gas (crude spread, tank farm, refinery, gas storage, degree days).
---

# Theme charts

Some charts belong to one trade: a meteogram, a wind rose, a load curve, a tank farm. They are a separate entry, `nervure/themes`, so they do not grow the main file. Like every other chart they are plain SVG, take the theme and the palette, have tooltips and keyboard reading, and export to SVG, PNG, CSV and Markdown.

<ClientOnly><Plot :height="340" :spec="{ type: 'gasstorage', periods: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], data: [72, 55, 40, 33, 41, 55, 68, 79, null, null, null, null], low: [55, 38, 24, 20, 28, 42, 55, 66, 75, 82, 78, 66], high: [88, 76, 62, 55, 62, 74, 85, 93, 97, 99, 96, 90], average: [74, 58, 44, 38, 45, 58, 70, 80, 88, 92, 88, 80], target: { period: 'Nov', value: 90 } }" /></ClientOnly>

## Load them

```ts
import { createChart } from 'nervure';
import 'nervure/themes'; // registers the theme types

createChart(host, { type: 'barometer', value: 1013.2, previous: 1009.8 });
```

In a page without a bundler, load the browser file after the main one:

```html
<script src="https://cdn.jsdelivr.net/npm/nervure"></script>
<script src="https://cdn.jsdelivr.net/npm/nervure/cdn/nervure.themes.min.js"></script>
```

`nervure/lazy` knows them too: `createChart` from `nervure/lazy` fetches the code of a theme type the first time it is drawn.

## The types

The data are yours: nervure draws them and does not compute the weather, an index or a price. Units are written as you give them (`unit`, `priceUnit`…); the defaults are said below.

### Weather

| Type | What it shows | Data |
|---|---|---|
| [`meteogram`](/charts/meteogram) | Temperature line, rain bars (mm) and a wind arrow for each step | `data: [{ label, temperature, rain, wind, gust, direction }]`, `feels` |
| [`windrose`](/charts/wind-rose) | % of the time the wind blows from each direction, by speed class | `classes`, `data: [{ direction, values }]`, `calm` |
| [`sunpath`](/charts/sun-path) | Arc of the sun, sunrise and sunset, twilights, moon, now | `sunrise`, `sunset`, `dawn`, `dusk`, `moonrise`, `moonset`, `now`, `previous` |
| [`barometer`](/charts/barometer) | Pressure in hPa on a dial, with the tendency over three hours | `value`, `previous`, `since` |

### Nature

| Type | What it shows | Data |
|---|---|---|
| [`treerings`](/charts/tree-rings) | One ring a year, as wide as its growth in mm | `data: [{ year, width }]`, `events` |
| [`riverlevel`](/charts/river-level) | River height with flood levels and a forecast | `data: [{ label, level }]`, `thresholds`, `forecastFrom` |
| [`airquality`](/charts/air-quality-index) | An index on its bands (the United States bands by default) and its pollutants | `value`, `pollutants`, `bands` |
| [`species`](/charts/species-count) | Small figures for the counts of a survey, and the change | `data: [{ name, kind, count, previous }]`, `each` |

### Electricity

| Type | What it shows | Data |
|---|---|---|
| [`loadcurve`](/charts/load-curve) | Load over a day (MW), peak hours, price (€/MWh) | `data`, `every`, `price`, `peak` |
| [`genmix`](/charts/generation-mix) | Generation stacked by source, demand on top | `sources: [{ name, kind, data }]`, `demand`, `every`, `start` |
| [`plantboard`](/charts/power-plant-board) | Units as tiles: state, output and capacity | `data: [{ name, site, kind, capacity, output, state }]` |
| [`powermeter`](/charts/electricity-meter) | Meter index on rolling digits, use since a reading, registers | `value`, `previous`, `registers`, `power` |
| [`tariffclock`](/charts/tariff-clock) | Tariff periods on a 24-hour dial, use of each hour, now | `periods: [{ from, to, name, price }]`, `usage`, `now` |

`kind` gives a source its usual colour: `nuclear`, `hydro`, `wind`, `solar`, `gas`, `coal`, `oil`, `bio`, `imports`, `storage`, `other`.

### Nuclear

| Type | What it shows | Data |
|---|---|---|
| [`reactor`](/charts/reactor-panel) | Control rods and fuel, power %, coolant °C, pressure bar | `power`, `rods`, `temperature`, `pressure`, `nominal`, `state` |
| [`doserate`](/charts/dose-rate-dial) | Dose rate in µSv/h on a logarithmic dial, dose in mSv against a limit | `value`, `total`, `limit`, `bands` |
| [`reactorfleet`](/charts/reactor-fleet) | Each reactor over weeks, and the power the fleet has left | `periods`, `data: [{ name, capacity, states }]` |

The bands of `doserate` are rough usual levels, not a rule: give your own with `bands`.

### Oil and gas

| Type | What it shows | Data |
|---|---|---|
| [`crudespread`](/charts/crude-oil-spread) | Two crude prices ($/bbl) and their gap | `data: [{ label, first, second }]`, `names` |
| [`tankfarm`](/charts/tank-farm) | Tanks in 3D filled to their level | `data: [{ name, volume, capacity, product }]`, `view` |
| [`refinery`](/charts/refinery-yields) | Products of a barrel, light at the top | `data: [{ name, share }]`, `input` |
| [`gasstorage`](/charts/gas-storage) | % full over the year against past years and a target | `periods`, `data`, `low`, `high`, `average`, `target` |
| [`degreedays`](/charts/degree-days) | Heating degree days against the normal, gas used | `data: [{ label, degreeDays, normal, use }]`, `base` |
