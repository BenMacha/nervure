<?php

declare(strict_types=1);

namespace BenMacha\LaravelNervure\Facades;

use BenMacha\LaravelNervure\Chart;
use Illuminate\Support\Facades\Facade;

/**
 * @method static Chart  xy()
 * @method static Chart  pie()
 * @method static Chart  gauge(int|float $value, int|float|null $max = null)
 * @method static Chart  kpi(string $label, int|float $value)
 * @method static Chart  map(array|string $geo)
 * @method static Chart  timeline()
 * @method static Chart  of(string $type, array $spec = [])
 * @method static string render(array|\JsonSerializable $spec, array $options = [])
 * @method static string scripts(?string $nonce = null)
 *
 * @see \BenMacha\LaravelNervure\Nervure
 */
final class Nervure extends Facade
{
    protected static function getFacadeAccessor(): string
    {
        return \BenMacha\LaravelNervure\Nervure::class;
    }
}
