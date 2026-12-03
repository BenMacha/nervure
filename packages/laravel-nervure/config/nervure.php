<?php

declare(strict_types=1);

return [
    // light, dark or auto (follows the reader's system).
    'theme' => env('NERVURE_THEME', 'auto'),

    // Language of the figures and dates; the language of the page when null.
    'locale' => null,

    // true, false, or 'visible': plays when the chart comes into view.
    'animation' => true,

    // Export button (SVG, PNG, CSV).
    'toolbar' => false,

    'zoom' => false,

    // Height of a chart: pixels, or any CSS length.
    'height' => 300,

    // How @nervureScripts loads nervure: 'cdn' writes the script tags, 'vite' writes nothing
    // (import nervure in resources/js/app.js, see the README).
    'assets' => env('NERVURE_ASSETS', 'cdn'),

    // Version of nervure loaded from the CDN: pinned, so that a new release changes nothing by itself.
    'version' => '0.15.0',

    'cdn' => 'https://cdn.jsdelivr.net/npm/@nervure/chart@{version}/cdn/nervure.min.js',
];
