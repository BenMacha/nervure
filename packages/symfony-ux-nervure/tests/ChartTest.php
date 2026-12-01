<?php

declare(strict_types=1);

namespace BenMacha\UxNervure\Tests;

use BenMacha\UxNervure\Chart;
use PHPUnit\Framework\TestCase;

final class ChartTest extends TestCase
{
    public function testXy(): void
    {
        $chart = Chart::xy()
            ->title('Orders')
            ->categories(['Jan', 'Feb'])
            ->series('Orders', [12, 18], kind: 'bar')
            ->series('Target', [15, 15], color: '#999', extra: ['dashed' => true])
            ->format(currency: 'EUR', compact: true)
            ->with('stacked', false);

        self::assertSame([
            'type' => 'xy',
            'categories' => ['Jan', 'Feb'],
            'series' => [
                ['name' => 'Orders', 'data' => [12, 18], 'kind' => 'bar'],
                ['name' => 'Target', 'data' => [15, 15], 'color' => '#999', 'dashed' => true],
            ],
            'title' => 'Orders',
            'format' => ['currency' => 'EUR', 'compact' => true],
            'stacked' => false,
        ], $chart->toArray());
        self::assertSame($chart->toArray(), $chart->jsonSerialize());
    }

    public function testPieGaugeKpi(): void
    {
        self::assertSame(
            ['type' => 'pie', 'data' => [['name' => 'Paris', 'value' => 3], ['name' => 'Lyon', 'value' => 2, 'color' => 'red']], 'inner' => 0.6],
            Chart::pie()->slice('Paris', 3)->slice('Lyon', 2, 'red')->with('inner', 0.6)->toArray(),
        );
        self::assertSame(['type' => 'gauge', 'value' => 60, 'max' => 80], Chart::gauge(60, 80)->toArray());
        self::assertSame(['type' => 'kpi', 'label' => 'Sales', 'value' => 12, 'previous' => 10], Chart::kpi('Sales', 12)->with('previous', 10)->toArray());
    }

    public function testMapAndTimeline(): void
    {
        $map = Chart::map('{"type":"FeatureCollection","features":[]}')->values(['FR' => 3])->point(2.35, 48.85, 'Paris');
        self::assertSame(['type' => 'FeatureCollection', 'features' => []], $map->toArray()['geo']);
        self::assertSame([['lon' => 2.35, 'lat' => 48.85, 'label' => 'Paris']], $map->toArray()['points']);

        $start = new \DateTimeImmutable('2026-01-01T00:00:00Z');
        $timeline = Chart::timeline()
            ->bar('Design', $start, $start->modify('+1 day'), 'Draft')
            ->bar('Design', 0, 10)
            ->mark('Launch', 5, 'Go');
        self::assertSame(['Design', 'Launch'], $timeline->toArray()['rows']);
        self::assertSame(1767225600000, $timeline->toArray()['bars'][0]['start']);
        self::assertSame(['row' => 'Launch', 'at' => 5, 'label' => 'Go'], $timeline->toArray()['marks'][0]);
    }

    public function testOf(): void
    {
        self::assertSame(['type' => 'radar', 'indicators' => []], Chart::of('radar', ['indicators' => []])->toArray());
    }
}
