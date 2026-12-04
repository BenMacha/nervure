# nervure for Symfony UX

Animated SVG charts, maps and dashboards of [nervure](https://nervurejs.github.io) in Twig. The bundle gives a Twig component, a Twig function and a Stimulus controller. It works with AssetMapper or Webpack Encore, Turbo and Live Components.

Documentation: **https://nervurejs.github.io/guide/symfony-laravel**

## Install

```bash
composer require nervure/symfony
```

Symfony Flex enables the bundle, adds the controller to `assets/controllers.json` and, with AssetMapper, adds `nervure` to `importmap.php`. Without Flex:

```php
// config/bundles.php
BenMacha\UxNervure\NervureBundle::class => ['all' => true],
```

```bash
php bin/console importmap:require @nervure/chart                          # AssetMapper
npm install @nervure/chart --save-dev && npm install ./vendor/nervure/symfony/assets   # Webpack Encore
```

and in `assets/controllers.json`:

```json
{
  "controllers": {
    "@nervure/symfony": { "chart": { "enabled": true, "fetch": "eager" } }
  }
}
```

PHP 8.2+, Symfony 6.4, 7 or 8.

## Configure

```yaml
# config/packages/nervure.yaml
nervure:
  theme: auto # light, dark or auto
  locale: ~ # the language of the page by default
  animation: true # true, false, or visible: plays when the chart comes into view
  toolbar: false # export button (SVG, PNG, CSV)
  zoom: false
  height: 300 # pixels, or any CSS length
```

## Use

```php
use BenMacha\UxNervure\Chart;

$spec = Chart::xy()
    ->categories(['Jan', 'Feb', 'Mar'])
    ->series('Orders', [120, 180, 150], kind: 'bar')
    ->format(currency: 'EUR');
```

```twig
<twig:Nervure:Chart :spec="spec" height="300" theme="dark" toolbar />

{{ render_nervure_chart(spec, {height: 300, animation: 'visible'}) }}
```

A spec is a PHP array or a `Chart`. The builder knows `xy`, `pie`, `gauge`, `kpi`, `map` and `timeline`. `Chart::of('sankey', [...])` and `->with('field', $value)` reach every other type and field. The specs of the 89 chart types: https://nervurejs.github.io/charts/

Other attributes of the component (`class`, `id`, `data-*`) go on the chart element.

## Turbo and Live Components

The chart goes away with its element. It is drawn again when its `spec` changes, from a Turbo Stream that replaces the element, a Turbo Frame, or a Live Component that renders again.

```php
#[AsLiveComponent]
final class Sales
{
    use DefaultActionTrait;

    #[LiveProp(writable: true)]
    public string $year = '2026';

    public function spec(): Chart
    {
        return Chart::xy()->categories([...])->series('Sales', [...]);
    }
}
```

```twig
<div {{ attributes }}>
    <select data-model="year">…</select>
    <twig:Nervure:Chart :spec="this.spec" />
</div>
```

## Events

```js
document.addEventListener('nervure--symfony--chart:connect', (event) => {
  const chart = event.detail.chart; // chart.toPNG(), chart.setColor(), chart.toggle()…
});
```

## License

MIT, Ali Ben Macha.
