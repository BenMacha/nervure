<?php

declare(strict_types=1);

namespace BenMacha\UxNervure;

use BenMacha\UxNervure\Twig\ChartComponent;
use BenMacha\UxNervure\Twig\NervureExtension;
use Symfony\Component\AssetMapper\AssetMapperInterface;
use Symfony\Component\Config\Definition\Configurator\DefinitionConfigurator;
use Symfony\Component\DependencyInjection\ContainerBuilder;
use Symfony\Component\DependencyInjection\Loader\Configurator\ContainerConfigurator;
use Symfony\Component\HttpKernel\Bundle\AbstractBundle;

/**
 * nervure charts in Twig.
 *
 *     nervure:
 *         theme: auto      # light, dark or auto
 *         locale: ~        # the language of the page by default
 *         animation: true  # true, false or visible (plays when the chart comes into view)
 *         toolbar: false   # export button
 */
final class NervureBundle extends AbstractBundle
{
    protected string $extensionAlias = 'nervure';

    public function configure(DefinitionConfigurator $definition): void
    {
        $definition->rootNode()
            ->children()
                ->enumNode('theme')->values(['light', 'dark', 'auto'])->defaultValue('auto')->end()
                ->scalarNode('locale')->defaultNull()->end()
                ->scalarNode('animation')
                    ->defaultTrue()
                    ->validate()
                        ->ifTrue(static fn ($v) => !\is_bool($v) && !\in_array($v, ['visible', 'manual'], true))
                        ->thenInvalid('animation must be true, false, "visible" or "manual", %s given.')
                    ->end()
                ->end()
                ->booleanNode('toolbar')->defaultFalse()->end()
                ->booleanNode('zoom')->defaultFalse()->end()
                ->scalarNode('height')->defaultValue(300)->end()
            ->end();
    }

    /** @param array<string, mixed> $config */
    public function loadExtension(array $config, ContainerConfigurator $container, ContainerBuilder $builder): void
    {
        $services = $container->services();
        $services->set('nervure.chart_renderer', ChartRenderer::class)
            ->args([$config])
            ->tag('twig.runtime');
        $services->alias(ChartRenderer::class, 'nervure.chart_renderer');
        $services->set('nervure.twig_extension', NervureExtension::class)
            ->tag('twig.extension');
        $services->set('nervure.twig_component.chart', ChartComponent::class)
            ->tag('twig.component', ['key' => 'Nervure:Chart', 'template' => '@Nervure/components/Chart.html.twig']);
    }

    public function prependExtension(ContainerConfigurator $container, ContainerBuilder $builder): void
    {
        if (!$this->isAssetMapperAvailable($builder)) {
            return;
        }

        $builder->prependExtensionConfig('framework', [
            'asset_mapper' => [
                'paths' => [
                    __DIR__.'/../assets/dist' => '@benmacha/ux-nervure',
                ],
            ],
        ]);
    }

    private function isAssetMapperAvailable(ContainerBuilder $builder): bool
    {
        if (!interface_exists(AssetMapperInterface::class)) {
            return false;
        }

        $bundlesMetadata = $builder->getParameter('kernel.bundles_metadata');
        if (!\is_array($bundlesMetadata) || !isset($bundlesMetadata['FrameworkBundle'])) {
            return false;
        }

        return is_file($bundlesMetadata['FrameworkBundle']['path'].'/Resources/config/asset_mapper.php');
    }
}
