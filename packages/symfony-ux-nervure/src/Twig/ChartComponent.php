<?php

declare(strict_types=1);

namespace BenMacha\UxNervure\Twig;

use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;

/**
 * `<twig:Nervure:Chart :spec="spec" height="300" theme="dark" toolbar />`.
 *
 * Other attributes (class, id, data-*) go on the element.
 */
#[AsTwigComponent('Nervure:Chart', template: '@Nervure/components/Chart.html.twig')]
final class ChartComponent
{
    /** @var array<string, mixed>|\JsonSerializable */
    public array|\JsonSerializable $spec = [];
    public int|string|null $height = null;
    public ?string $theme = null;
    public ?string $locale = null;
    public bool|string|null $animation = null;
    public bool|string|null $toolbar = null;
    public bool|string|null $zoom = null;

    /** @return array<string, mixed> */
    public function options(): array
    {
        return [
            'height' => $this->height,
            'theme' => $this->theme,
            'locale' => $this->locale,
            'animation' => $this->animation,
            'toolbar' => $this->toolbar,
            'zoom' => $this->zoom,
        ];
    }
}
