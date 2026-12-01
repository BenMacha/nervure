<?php

declare(strict_types=1);

namespace BenMacha\LaravelNervure\View\Components;

use BenMacha\LaravelNervure\Nervure;
use Illuminate\Contracts\View\View;
use Illuminate\View\Component;

/**
 * `<x-nervure-chart :spec="$spec" height="300" theme="dark" toolbar />`.
 *
 * Other attributes (class, id, wire:key…) go on the wrapper.
 */
final class Chart extends Component
{
    /** @param array<string, mixed>|\JsonSerializable $spec */
    public function __construct(
        private readonly Nervure $nervure,
        public array|\JsonSerializable $spec = [],
        public int|string|null $height = null,
        public ?string $theme = null,
        public ?string $locale = null,
        public bool|string|null $animation = null,
        public bool|string|null $toolbar = null,
        public bool|string|null $zoom = null,
    ) {
    }

    /** @return array<string, string> */
    public function chartAttributes(): array
    {
        return $this->nervure->attributes($this->spec, [
            'height' => $this->height,
            'theme' => $this->theme,
            'locale' => $this->locale,
            'animation' => $this->animation,
            'toolbar' => $this->toolbar,
            'zoom' => $this->zoom,
        ]);
    }

    public function render(): View
    {
        return view('nervure::components.chart');
    }
}
