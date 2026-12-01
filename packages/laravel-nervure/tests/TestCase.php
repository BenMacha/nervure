<?php

declare(strict_types=1);

namespace BenMacha\LaravelNervure\Tests;

use BenMacha\LaravelNervure\NervureServiceProvider;
use Orchestra\Testbench\TestCase as Orchestra;

abstract class TestCase extends Orchestra
{
    protected function getPackageProviders($app): array
    {
        return [NervureServiceProvider::class];
    }

    protected function getPackageAliases($app): array
    {
        return ['Nervure' => \BenMacha\LaravelNervure\Facades\Nervure::class];
    }

    /** @return array{0: \DOMElement, 1: \DOMElement} the wrapper and the chart element */
    protected static function parse(string $html): array
    {
        $document = new \DOMDocument();
        $document->loadHTML('<!doctype html><meta charset="utf-8">'.$html, \LIBXML_NOERROR);
        $outer = $document->getElementsByTagName('body')->item(0)?->firstElementChild;
        self::assertInstanceOf(\DOMElement::class, $outer);
        $inner = $outer->firstElementChild;
        self::assertInstanceOf(\DOMElement::class, $inner);

        return [$outer, $inner];
    }
}
