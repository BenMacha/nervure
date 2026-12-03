<?php

declare(strict_types=1);

namespace BenMacha\LaravelNervure\Tests;

use BenMacha\LaravelNervure\Facades\Nervure;
use Illuminate\Support\Facades\Blade;
use Orchestra\Testbench\Attributes\DefineEnvironment;

final class ComponentTest extends TestCase
{
    private const SPEC = ['type' => 'gauge', 'value' => 60];

    public function testTheComponentRendersTheChart(): void
    {
        $html = Blade::render('<x-nervure-chart :spec="$spec" height="320" theme="dark" toolbar class="card" id="orders" />', ['spec' => self::SPEC]);
        [$outer, $inner] = self::parse($html);

        self::assertSame(self::SPEC, json_decode($outer->getAttribute('data-nervure-spec'), true));
        self::assertSame(['theme' => 'dark', 'animation' => true, 'toolbar' => true], json_decode($outer->getAttribute('data-nervure-options'), true));
        self::assertSame('height: 320px;', $outer->getAttribute('style'));
        self::assertSame('card', $outer->getAttribute('class'));
        self::assertSame('orders', $outer->getAttribute('id'));
        self::assertSame('nervure-chart', $inner->tagName);
        self::assertTrue($inner->hasAttribute('wire:ignore'));
    }

    public function testTheComponentTakesTheBuilder(): void
    {
        $spec = Nervure::xy()->categories(['Jan', 'Feb'])->series('Orders', [12, 18], kind: 'bar')->format(currency: 'EUR');
        [$outer] = self::parse(Blade::render('<x-nervure-chart :spec="$spec" />', ['spec' => $spec]));

        self::assertSame($spec->toArray(), json_decode($outer->getAttribute('data-nervure-spec'), true));
        self::assertSame('height: 300px;', $outer->getAttribute('style'));
    }

    public function testJsonCannotLeaveTheAttribute(): void
    {
        $spec = ['type' => 'kpi', 'label' => '"><script>alert(1)</script> & \'quotes\' </div>', 'value' => 1];
        $html = Blade::render('<x-nervure-chart :spec="$spec" />', ['spec' => $spec]);

        self::assertStringNotContainsString('<script', $html);
        self::assertSame(1, substr_count($html, '<div'));
        self::assertMatchesRegularExpression('/data-nervure-spec="[^"<>\']+"/', $html);
        [$outer] = self::parse($html);
        self::assertSame($spec, json_decode($outer->getAttribute('data-nervure-spec'), true));
    }

    public function testAStyleIsAddedToTheHeight(): void
    {
        [$outer] = self::parse(Blade::render('<x-nervure-chart :spec="$spec" height="40vh" style="margin: 0" />', ['spec' => self::SPEC]));

        self::assertSame('height: 40vh; margin: 0;', $outer->getAttribute('style'));
    }

    #[DefineEnvironment('frenchDarkConfig')]
    public function testTheConfigurationGivesTheDefaults(): void
    {
        [$outer] = self::parse(Blade::render('<x-nervure-chart :spec="$spec" animation="false" />', ['spec' => self::SPEC]));

        self::assertSame(['theme' => 'dark', 'locale' => 'fr-FR', 'animation' => false, 'toolbar' => true], json_decode($outer->getAttribute('data-nervure-options'), true));
        self::assertSame('height: 50vh;', $outer->getAttribute('style'));
    }

    public function testTheScriptsComeFromThePinnedCdn(): void
    {
        $html = Blade::render('@nervureScripts');

        self::assertStringContainsString('<script src="https://cdn.jsdelivr.net/npm/@nervure/chart@0.15.0/cdn/nervure.min.js"></script>', $html);
        self::assertStringContainsString("customElements.whenDefined('nervure-chart')", $html);
    }

    public function testTheScriptsTakeANonce(): void
    {
        self::assertStringContainsString('<script nonce="abc">', Blade::render("@nervureScripts('abc')"));
    }

    #[DefineEnvironment('viteConfig')]
    public function testWithViteTheScriptsAreYours(): void
    {
        $html = Blade::render('@nervureScripts');

        self::assertStringNotContainsString('<script', $html);
        self::assertStringContainsString('nervure-blade.js', $html);
    }

    public function testRenderOutsideBlade(): void
    {
        [$outer, $inner] = self::parse(Nervure::render(self::SPEC, ['attr' => ['class' => 'card']]));

        self::assertSame(self::SPEC, json_decode($outer->getAttribute('data-nervure-spec'), true));
        self::assertSame('card', $outer->getAttribute('class'));
        self::assertSame('nervure-chart', $inner->tagName);
    }

    protected function frenchDarkConfig($app): void
    {
        $app['config']->set('nervure.theme', 'dark');
        $app['config']->set('nervure.locale', 'fr-FR');
        $app['config']->set('nervure.toolbar', true);
        $app['config']->set('nervure.height', '50vh');
    }

    protected function viteConfig($app): void
    {
        $app['config']->set('nervure.assets', 'vite');
    }
}
