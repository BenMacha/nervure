<?php

declare(strict_types=1);

namespace BenMacha\UxNervure\Twig;

use BenMacha\UxNervure\ChartRenderer;
use Twig\Extension\AbstractExtension;
use Twig\TwigFunction;

/**
 * `{{ render_nervure_chart(spec, {height: 300, theme: 'dark', toolbar: true}) }}`.
 */
final class NervureExtension extends AbstractExtension
{
    public function getFunctions(): array
    {
        return [
            new TwigFunction('render_nervure_chart', [ChartRenderer::class, 'render'], ['is_safe' => ['html']]),
        ];
    }
}
