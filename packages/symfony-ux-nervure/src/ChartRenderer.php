<?php

declare(strict_types=1);

namespace BenMacha\UxNervure;

use Twig\Extension\RuntimeExtensionInterface;

/**
 * Writes the HTML of a chart: an element carrying the Stimulus controller, its spec and its options.
 * The chart itself is drawn in the browser by nervure.
 */
final class ChartRenderer implements RuntimeExtensionInterface
{
    public const CONTROLLER = 'benmacha--ux-nervure--chart';

    /** Every character that could close an attribute or a tag is written as \uXXXX. */
    private const JSON_FLAGS = \JSON_HEX_TAG | \JSON_HEX_AMP | \JSON_HEX_APOS | \JSON_HEX_QUOT | \JSON_UNESCAPED_UNICODE | \JSON_UNESCAPED_SLASHES | \JSON_PRESERVE_ZERO_FRACTION | \JSON_THROW_ON_ERROR;

    /**
     * @param array{theme?: string, locale?: ?string, animation?: bool|string, toolbar?: bool, zoom?: bool, height?: int|string} $defaults
     */
    public function __construct(private readonly array $defaults = [])
    {
    }

    /**
     * Options: height, theme, locale, animation, toolbar, zoom, and attr (other attributes of the element).
     *
     * @param array<string, mixed>|\JsonSerializable $spec
     * @param array<string, mixed>                   $options
     */
    public function render(array|\JsonSerializable $spec, array $options = []): string
    {
        $attributes = $this->attributes($spec, $options);
        $html = '';
        foreach ($attributes as $name => $value) {
            if (null === $value || false === $value) {
                continue;
            }
            $html .= ' '.self::escape((string) $name).(true === $value ? '' : '="'.self::escape((string) $value).'"');
        }

        // The inner element holds the drawing: Live Components leave it alone, and update the values of its parent.
        return '<div'.$html.'><div data-live-ignore style="height: 100%" data-'.self::CONTROLLER.'-target="canvas"></div></div>';
    }

    /**
     * Attributes of the outer element, before escaping.
     *
     * @param array<string, mixed>|\JsonSerializable $spec
     * @param array<string, mixed>                   $options
     *
     * @return array<string, scalar|null>
     */
    public function attributes(array|\JsonSerializable $spec, array $options = []): array
    {
        $height = $options['height'] ?? $this->defaults['height'] ?? 300;
        $height = is_numeric($height) ? $height.'px' : (string) $height;

        /** @var array<string, scalar|null> $extra */
        $extra = $options['attr'] ?? [];
        $style = 'height: '.$height;
        if (isset($extra['style']) && '' !== $extra['style']) {
            $style .= '; '.$extra['style'];
        }
        $controller = self::CONTROLLER;
        if (isset($extra['data-controller']) && '' !== $extra['data-controller']) {
            $controller = $extra['data-controller'].' '.$controller;
        }
        unset($extra['style'], $extra['data-controller']);

        return [
            'data-controller' => $controller,
            'data-'.self::CONTROLLER.'-spec-value' => self::json($spec),
            'data-'.self::CONTROLLER.'-options-value' => self::json($this->chartOptions($options)),
            'style' => $style,
        ] + $extra;
    }

    /**
     * Render options of nervure, defaults of the bundle first.
     *
     * @param array<string, mixed> $options
     *
     * @return array<string, mixed>
     */
    public function chartOptions(array $options = []): array
    {
        $theme = $options['theme'] ?? $this->defaults['theme'] ?? 'auto';
        $locale = $options['locale'] ?? $this->defaults['locale'] ?? null;
        $animation = self::animation($options['animation'] ?? $this->defaults['animation'] ?? true);
        $toolbar = self::flag($options['toolbar'] ?? $this->defaults['toolbar'] ?? false);
        $zoom = self::flag($options['zoom'] ?? $this->defaults['zoom'] ?? false);

        return array_filter([
            'theme' => $theme,
            'locale' => $locale,
            'animation' => $animation,
            'toolbar' => $toolbar ?: null,
            'zoom' => $zoom ?: null,
        ], static fn ($v) => null !== $v);
    }

    /** JSON safe inside an HTML attribute or a script tag. */
    public static function json(mixed $value): string
    {
        if ($value instanceof \JsonSerializable) {
            $value = $value->jsonSerialize();
        }

        return json_encode([] === $value ? new \stdClass() : $value, self::JSON_FLAGS);
    }

    private static function escape(string $value): string
    {
        return htmlspecialchars($value, \ENT_QUOTES | \ENT_SUBSTITUTE | \ENT_HTML5, 'UTF-8');
    }

    /** `true`, `false`, or `{start: 'visible'}` to play when the chart comes into view. */
    private static function animation(mixed $value): bool|array
    {
        if ('visible' === $value || 'manual' === $value) {
            return ['start' => $value];
        }

        return self::flag($value);
    }

    /** A bare Twig attribute gives true; "false", "0", "none" and "off" give false. */
    private static function flag(mixed $value): bool
    {
        if (\is_string($value)) {
            return !\in_array(strtolower($value), ['false', '0', 'none', 'off', 'no'], true);
        }

        return (bool) $value;
    }
}
