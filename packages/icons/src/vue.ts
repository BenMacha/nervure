import { defineComponent, h, onMounted, watch, type PropType, type VNode } from 'vue';
import { iconTree, injectStyles, type IconNode } from './core.ts';
import { resolveIcon } from './index.ts';
import type { IconName } from './icons/index.ts';
import type { IconDef, Trigger, Variant } from './types.ts';

export type { IconName } from './icons/index.ts';
export type { IconDef, IconOptions, Trigger, Variant } from './types.ts';

const toVue = (node: IconNode): VNode => {
  const { xmlns: _, ...attrs } = node.attrs;
  return h(
    node.tag,
    attrs,
    node.children.map((c) => (typeof c === 'string' ? c : toVue(c))),
  );
};

/** `<NvIcon name="bell" animate="hover" />`. */
export const NvIcon = defineComponent({
  name: 'NvIcon',
  props: {
    name: { type: [String, Object] as PropType<IconName | IconDef>, required: true },
    size: { type: [Number, String] as PropType<number | string>, default: undefined },
    color: { type: String, default: undefined },
    accent: { type: String, default: undefined },
    fill: { type: String, default: undefined },
    colors: { type: Array as PropType<readonly string[]>, default: undefined },
    variant: { type: String as PropType<Variant>, default: undefined },
    animate: { type: String as PropType<Trigger>, default: undefined },
    strokeWidth: { type: Number, default: undefined },
    title: { type: String, default: undefined },
  },
  setup(props) {
    const styles = (): void => {
      if (props.animate && props.animate !== 'none') injectStyles(document);
    };
    onMounted(styles);
    watch(() => props.animate, styles);
    return () =>
      toVue(
        iconTree(resolveIcon(props.name), {
          size: props.size,
          color: props.color,
          accent: props.accent,
          fill: props.fill,
          colors: props.colors,
          variant: props.variant,
          animate: props.animate,
          strokeWidth: props.strokeWidth,
          title: props.title,
        }),
      );
  },
});

export { NvIcon as Icon };
