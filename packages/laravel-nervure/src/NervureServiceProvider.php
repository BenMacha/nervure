<?php

declare(strict_types=1);

namespace BenMacha\LaravelNervure;

use BenMacha\LaravelNervure\View\Components\Chart as ChartComponent;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\ServiceProvider;

final class NervureServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->mergeConfigFrom(__DIR__.'/../config/nervure.php', 'nervure');
        $this->app->singleton(Nervure::class, static fn ($app) => new Nervure((array) $app['config']->get('nervure', [])));
        $this->app->alias(Nervure::class, 'nervure');
    }

    public function boot(): void
    {
        $this->loadViewsFrom(__DIR__.'/../resources/views', 'nervure');
        Blade::component('nervure-chart', ChartComponent::class);
        Blade::directive('nervureScripts', static fn (string $expression): string => '<?php echo app(\\'.Nervure::class.'::class)->scripts('.('' !== trim($expression) ? $expression : '\\Illuminate\\Support\\Facades\\Vite::cspNonce()').'); ?>');

        if ($this->app->runningInConsole()) {
            $this->publishes([__DIR__.'/../config/nervure.php' => $this->app->configPath('nervure.php')], 'nervure-config');
            $this->publishes([__DIR__.'/../resources/views' => $this->app->resourcePath('views/vendor/nervure')], 'nervure-views');
        }
    }
}
