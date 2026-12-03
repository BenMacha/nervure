<?php

declare(strict_types=1);

namespace BenMacha\LaravelNervure;

/**
 * Builds specs and writes the HTML of charts. Reached by the `Nervure` facade:
 *
 *     Nervure::xy()->categories(['Jan', 'Feb'])->series('Orders', [12, 18], kind: 'bar')->format(currency: 'EUR');
 */
final class Nervure
{
    /** Every character that could close an attribute or a tag is written as a \u escape. */
    private const JSON_FLAGS = \JSON_HEX_TAG | \JSON_HEX_AMP | \JSON_HEX_APOS | \JSON_HEX_QUOT | \JSON_UNESCAPED_UNICODE | \JSON_UNESCAPED_SLASHES | \JSON_PRESERVE_ZERO_FRACTION | \JSON_THROW_ON_ERROR;

    /** @param array<string, mixed> $config the `nervure` configuration */
    public function __construct(private readonly array $config = [])
    {
    }

    public function xy(): Chart
    {
        return Chart::xy();
    }

    public function pie(): Chart
    {
        return Chart::pie();
    }

    public function gauge(int|float $value, int|float|null $max = null): Chart
    {
        return Chart::gauge($value, $max);
    }

    public function kpi(string $label, int|float $value): Chart
    {
        return Chart::kpi($label, $value);
    }

    /** @param array<string, mixed>|string $geo GeoJSON or TopoJSON */
    public function map(array|string $geo): Chart
    {
        return Chart::map($geo);
    }

    public function timeline(): Chart
    {
        return Chart::timeline();
    }

    /** @param array<string, mixed> $spec */
    public function of(string $type, array $spec = []): Chart
    {
        return Chart::of($type, $spec);
    }

    /**
     * Attributes of the wrapper of a chart, before escaping.
     *
     * @param array<string, mixed>|\JsonSerializable $spec
     * @param array<string, mixed>                   $options height, theme, locale, animation, toolbar, zoom
     *
     * @return array{data-nervure-spec: string, data-nervure-options: string, style: string}
     */
    public function attributes(array|\JsonSerializable $spec, array $options = []): array
    {
        $height = $options['height'] ?? $this->config['height'] ?? 300;

        return [
            'data-nervure-spec' => self::json($spec),
            'data-nervure-options' => self::json($this->chartOptions($options)),
            'style' => 'height: '.(is_numeric($height) ? $height.'px' : $height).';',
        ];
    }

    /**
     * Render options of nervure, the configuration first.
     *
     * @param array<string, mixed> $options
     *
     * @return array<string, mixed>
     */
    public function chartOptions(array $options = []): array
    {
        $toolbar = self::flag($options['toolbar'] ?? $this->config['toolbar'] ?? false);
        $zoom = self::flag($options['zoom'] ?? $this->config['zoom'] ?? false);

        return array_filter([
            'theme' => $options['theme'] ?? $this->config['theme'] ?? 'auto',
            'locale' => $options['locale'] ?? $this->config['locale'] ?? null,
            'animation' => self::animation($options['animation'] ?? $this->config['animation'] ?? true),
            'toolbar' => $toolbar ?: null,
            'zoom' => $zoom ?: null,
        ], static fn ($v) => null !== $v);
    }

    /** HTML of a chart, for code outside Blade components. */
    public function render(array|\JsonSerializable $spec, array $options = []): string
    {
        $html = '';
        foreach ($this->attributes($spec, $options) + ($options['attr'] ?? []) as $name => $value) {
            $html .= ' '.e((string) $name).'="'.e((string) $value).'"';
        }

        return '<div'.$html.'><nervure-chart wire:ignore style="display: block; height: 100%"></nervure-chart></div>';
    }

    /** The script tags of `@nervureScripts`. */
    public function scripts(?string $nonce = null): string
    {
        $glue = file_get_contents(__DIR__.'/../resources/js/nervure-blade.js');
        $nonce = null !== $nonce && '' !== $nonce ? ' nonce="'.e($nonce).'"' : '';

        if ('vite' === ($this->config['assets'] ?? 'cdn')) {
            return "<!-- nervure: import '@nervure/chart/element' and vendor/nervure/laravel/resources/js/nervure-blade.js in resources/js/app.js -->";
        }

        $version = (string) ($this->config['version'] ?? '0.15.0');
        $url = str_replace('{version}', rawurlencode($version), (string) ($this->config['cdn'] ?? 'https://cdn.jsdelivr.net/npm/@nervure/chart@{version}/cdn/nervure.min.js'));

        return '<script src="'.e($url).'"'.$nonce.'></script>'."\n".'<script'.$nonce.'>'.$glue.'</script>';
    }

    /** JSON safe inside an HTML attribute or a script tag. */
    public static function json(mixed $value): string
    {
        if ($value instanceof \JsonSerializable) {
            $value = $value->jsonSerialize();
        }

        return json_encode([] === $value ? new \stdClass() : $value, self::JSON_FLAGS);
    }

    /** `true`, `false`, or `{start: 'visible'}` to play when the chart comes into view. */
    private static function animation(mixed $value): bool|array
    {
        if ('visible' === $value || 'manual' === $value) {
            return ['start' => $value];
        }

        return self::flag($value);
    }

    /** A bare Blade attribute gives true; "false", "0", "none" and "off" give false. */
    private static function flag(mixed $value): bool
    {
        if (\is_string($value)) {
            return !\in_array(strtolower($value), ['false', '0', 'none', 'off', 'no'], true);
        }

        return (bool) $value;
    }
}
