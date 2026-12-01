# Maps

TopoJSON files, read by the `map` chart.

| Folder | Holds | Source and license |
|---|---|---|
| `world`, `continents`, `continents/*` | countries | [Natural Earth](https://www.naturalearthdata.com), public domain |
| `countries/*` | first-level regions of each country | Natural Earth, public domain |
| `countries/tn`, `tunisia/delegations` | governorates and delegations of Tunisia | OpenStreetMap, by [geoBoundaries](https://www.geoboundaries.org), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/): name the source, share changes of the data alike |
| `france/*` | departments and municipalities | IGN and Insee, by [geo.api.gouv.fr](https://geo.api.gouv.fr), [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/): name the source |

Countries have their two-letter code as `id`, regions their ISO 3166-2 code, French places their Insee code. Names are in English, French and Arabic (`name`, `name_fr`, `name_ar`). Palestine is one country, `PS`.

The shapes are simplified for the screen: do not measure land with them. `node scripts/maps.mjs <sources>` builds them again.
