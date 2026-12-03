import { categories, icons, timing, type IconDef } from '../../packages/icons/src/index.ts';

// One page per icon, made from the definitions of packages/icons
const family = (def: IconDef) => categories.find((c) => c.id === def.category)?.name ?? def.category;
const seconds = (ms: number) => `${(ms / 1000).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} s`;

export default {
  paths: () =>
    Object.values(icons as Record<string, IconDef>).map((def) => ({
      params: {
        name: def.name,
        source: `packages/icons/src/icons/${def.name}.ts`,
        title: `${def.name.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())} icon`,
        description: `Animated SVG ${def.name.replace(/-/g, ' ')} icon (${def.tags.join(', ')}), family ${family(def)}: it plays a ${def.motion} motion in ${seconds(timing(def).duration)}, once, on hover, on click or in a loop. Mono, two colours or its own four tints, any size. HTML, React, Vue. Free, MIT.`,
      },
    })),
};
