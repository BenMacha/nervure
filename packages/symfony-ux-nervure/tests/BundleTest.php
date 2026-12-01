<?php

declare(strict_types=1);

namespace BenMacha\UxNervure\Tests;

use BenMacha\UxNervure\Chart;
use BenMacha\UxNervure\ChartRenderer;
use BenMacha\UxNervure\Tests\Fixtures\TestKernel;
use PHPUnit\Framework\TestCase;
use Twig\Environment;

final class BundleTest extends TestCase
{
    private const SPEC = ['type' => 'gauge', 'value' => 60];

    protected function tearDown(): void
    {
        restore_exception_handler();
    }

    private function twig(array $config = []): Environment
    {
        $kernel = new TestKernel($config);
        $kernel->boot();
        $twig = $kernel->getContainer()->get('test.service_container')->get('twig');
        self::assertInstanceOf(Environment::class, $twig);

        return $twig;
    }

    /** @return array{0: \DOMElement, 1: \DOMElement} the outer element and the inner one */
    private static function parse(string $html): array
    {
        $document = new \DOMDocument();
        $document->loadHTML('<!doctype html><meta charset="utf-8">'.$html, \LIBXML_NOERROR);
        $outer = $document->getElementsByTagName('body')->item(0)?->firstElementChild;
        self::assertInstanceOf(\DOMElement::class, $outer);
        $inner = $outer->firstElementChild;
        self::assertInstanceOf(\DOMElement::class, $inner);

        return [$outer, $inner];
    }

    public function testTheComponentRendersTheController(): void
    {
        $html = $this->twig()->render('component.html.twig', ['spec' => self::SPEC]);
        [$outer, $inner] = self::parse($html);

        self::assertSame(ChartRenderer::CONTROLLER, $outer->getAttribute('data-controller'));
        self::assertSame(self::SPEC, json_decode($outer->getAttribute('data-benmacha--ux-nervure--chart-spec-value'), true));
        self::assertSame(
            ['theme' => 'dark', 'animation' => true, 'toolbar' => true],
            json_decode($outer->getAttribute('data-benmacha--ux-nervure--chart-options-value'), true),
        );
        self::assertSame('height: 320px', $outer->getAttribute('style'));
        self::assertSame('card', $outer->getAttribute('class'));
        self::assertSame('orders', $outer->getAttribute('id'));
        self::assertTrue($inner->hasAttribute('data-live-ignore'));
        self::assertSame('canvas', $inner->getAttribute('data-benmacha--ux-nervure--chart-target'));
    }

    public function testTheFunctionUsesTheConfiguration(): void
    {
        $html = $this->twig(['theme' => 'light', 'locale' => 'fr-FR', 'toolbar' => true])->render('function.html.twig', ['spec' => self::SPEC]);
        [$outer] = self::parse($html);

        self::assertSame(
            ['theme' => 'light', 'locale' => 'fr-FR', 'animation' => ['start' => 'visible'], 'toolbar' => true],
            json_decode($outer->getAttribute('data-benmacha--ux-nervure--chart-options-value'), true),
        );
        self::assertSame('height: 50vh', $outer->getAttribute('style'));
        self::assertSame('card', $outer->getAttribute('class'));
    }

    public function testTheComponentTakesTheBuilder(): void
    {
        $spec = Chart::xy()->categories(['Jan', 'Feb'])->series('Orders', [12, 18], kind: 'bar')->format(currency: 'EUR');
        [$outer] = self::parse($this->twig()->render('component.html.twig', ['spec' => $spec]));

        self::assertSame($spec->toArray(), json_decode($outer->getAttribute('data-benmacha--ux-nervure--chart-spec-value'), true));
    }

    public function testJsonCannotLeaveTheAttribute(): void
    {
        $spec = ['type' => 'kpi', 'label' => '"><script>alert(1)</script> & \'quotes\' </div>', 'value' => 1];
        $html = $this->twig()->render('component.html.twig', ['spec' => $spec]);

        self::assertStringNotContainsString('<script', $html);
        self::assertStringNotContainsString('</div> ', $html);
        self::assertSame(2, substr_count($html, '<div'));
        self::assertMatchesRegularExpression('/spec-value="[^"<>\']+"/', $html);
        [$outer] = self::parse($html);
        self::assertSame($spec, json_decode($outer->getAttribute('data-benmacha--ux-nervure--chart-spec-value'), true));
    }

    public function testAnEmptySpecIsAnObject(): void
    {
        self::assertSame('{}', ChartRenderer::json([]));
        $json = ChartRenderer::json(['a' => '</script> & "\'']);
        self::assertSame(['a' => '</script> & "\''], json_decode($json, true));
        self::assertSame(0, preg_match('/[<>&\']/', $json));
        self::assertSame(4, substr_count($json, '"'));
    }

    public function testAWrongAnimationIsRefused(): void
    {
        $this->expectException(\Symfony\Component\Config\Definition\Exception\InvalidConfigurationException::class);
        $this->twig(['animation' => 'sometimes']);
    }
}
