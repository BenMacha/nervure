<?php

declare(strict_types=1);

namespace BenMacha\LaravelNervure;

/**
 * A small fluent builder for the most used nervure specs.
 *
 *     Chart::xy()->categories(['Jan', 'Feb'])->series('Orders', [12, 18], kind: 'bar')->format(currency: 'EUR');
 *
 * Any field of a spec can be set with `with()`; a plain PHP array works everywhere a Chart does.
 */
final class Chart implements \JsonSerializable
{
    /** @var array<string, mixed> */
    private array $spec;

    /** @param array<string, mixed> $spec */
    private function __construct(string $type, array $spec = [])
    {
        $this->spec = ['type' => $type] + $spec;
    }

    /** Any chart type of nervure, with its fields. */
    public static function of(string $type, array $spec = []): self
    {
        return new self($type, $spec);
    }

    /** Lines, bars and areas on categories. */
    public static function xy(): self
    {
        return new self('xy', ['categories' => [], 'series' => []]);
    }

    /** Pie, or a donut with `inner()`. */
    public static function pie(): self
    {
        return new self('pie', ['data' => []]);
    }

    public static function gauge(int|float $value, int|float|null $max = null): self
    {
        return new self('gauge', array_filter(['value' => $value, 'max' => $max], static fn ($v) => null !== $v));
    }

    /** A key figure, compared with a previous one. */
    public static function kpi(string $label, int|float $value): self
    {
        return new self('kpi', ['label' => $label, 'value' => $value]);
    }

    /**
     * A choropleth map. `$geo` is GeoJSON or TopoJSON, as a PHP array or a JSON string.
     */
    public static function map(array|string $geo): self
    {
        if (\is_string($geo)) {
            $geo = json_decode($geo, true, 512, \JSON_THROW_ON_ERROR);
        }

        return new self('map', ['geo' => $geo]);
    }

    /** Bars and marks on rows, along time. */
    public static function timeline(): self
    {
        return new self('timeline', ['rows' => [], 'bars' => []]);
    }

    public function title(string $title): self
    {
        return $this->with('title', $title);
    }

    /** @param list<string> $categories */
    public function categories(array $categories): self
    {
        return $this->with('categories', array_values(array_map('strval', $categories)));
    }

    /**
     * Adds a series (`xy`). `$kind` is line, bar, area or band; `$extra` takes any other field (color, axis, dashed…).
     *
     * @param list<int|float|null> $data
     * @param array<string, mixed> $extra
     */
    public function series(string $name, array $data, ?string $kind = null, ?string $color = null, array $extra = []): self
    {
        $series = array_filter(['name' => $name, 'data' => array_values($data), 'kind' => $kind, 'color' => $color], static fn ($v) => null !== $v);
        $this->spec['series'][] = $series + $extra;

        return $this;
    }

    /** Adds a slice (`pie`). */
    public function slice(string $name, int|float $value, ?string $color = null): self
    {
        $this->spec['data'][] = array_filter(['name' => $name, 'value' => $value, 'color' => $color], static fn ($v) => null !== $v);

        return $this;
    }

    /** Value of each place, by its key (`map`). */
    public function values(array $values): self
    {
        return $this->with('values', $values);
    }

    /** A point on the map (`map`). */
    public function point(float $lon, float $lat, string $label, int|float|null $value = null): self
    {
        $this->spec['points'][] = array_filter(['lon' => $lon, 'lat' => $lat, 'label' => $label, 'value' => $value], static fn ($v) => null !== $v);

        return $this;
    }

    /** A bar on a row (`timeline`); the row is added when it is new. Dates are timestamps in milliseconds or DateTime objects. */
    public function bar(string $row, int|float|\DateTimeInterface $start, int|float|\DateTimeInterface $end, ?string $label = null, ?string $color = null): self
    {
        $this->row($row);
        $this->spec['bars'][] = array_filter([
            'row' => $row,
            'start' => self::time($start),
            'end' => self::time($end),
            'label' => $label,
            'color' => $color,
        ], static fn ($v) => null !== $v);

        return $this;
    }

    /** A mark on a row (`timeline`). */
    public function mark(string $row, int|float|\DateTimeInterface $at, ?string $label = null, ?string $color = null): self
    {
        $this->row($row);
        $this->spec['marks'][] = array_filter(['row' => $row, 'at' => self::time($at), 'label' => $label, 'color' => $color], static fn ($v) => null !== $v);

        return $this;
    }

    /**
     * How figures are written: `format(currency: 'EUR', compact: true)`.
     */
    public function format(
        ?string $currency = null,
        bool|string|null $percent = null,
        ?string $unit = null,
        int|array|null $decimals = null,
        bool|int|null $compact = null,
        ?string $prefix = null,
        ?string $suffix = null,
        ?bool $sign = null,
        ?string $locale = null,
    ): self {
        $format = array_filter(compact('currency', 'percent', 'unit', 'decimals', 'compact', 'prefix', 'suffix', 'sign', 'locale'), static fn ($v) => null !== $v);

        return $this->with('format', $format);
    }

    /** Any other field of the spec: `with('stacked', true)`. */
    public function with(string $key, mixed $value): self
    {
        $this->spec[$key] = $value;

        return $this;
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return $this->spec;
    }

    /** @return array<string, mixed> */
    public function jsonSerialize(): array
    {
        return $this->spec;
    }

    private function row(string $row): void
    {
        $this->spec['rows'] ??= [];
        if (!\in_array($row, $this->spec['rows'], true)) {
            $this->spec['rows'][] = $row;
        }
    }

    private static function time(int|float|\DateTimeInterface $time): int|float
    {
        return $time instanceof \DateTimeInterface ? (int) $time->format('Uv') : $time;
    }
}
