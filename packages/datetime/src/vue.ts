import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch, type PropType } from 'vue';
import { createDatePicker } from './core.ts';
import type { Mode, Picker, PickerOptions, PickerValue, Selection } from './types.ts';

export type { Comparison, Granularity, Mode, Picker, PickerOptions, PickerValue, Selection } from './types.ts';

/** `<NvDateTime v-model="period" mode="range" presets locale="fr" />`. `change` gives the whole selection. */
export const NvDateTime = defineComponent({
  name: 'NvDateTime',
  props: {
    modelValue: { type: [String, Array, Object, Date] as PropType<PickerValue | Date>, default: undefined },
    mode: { type: String as PropType<Mode>, default: undefined },
    /** Every other option of the picker: zone, zones, locale, min, max, months, time, presets, format, disable... */
    options: { type: Object as PropType<PickerOptions>, default: () => ({}) },
    inline: { type: Boolean, default: false },
    name: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
  },
  emits: {
    'update:modelValue': (_value: PickerValue) => true,
    change: (_selection: Selection) => true,
  },
  setup(props, { emit, expose }) {
    const host = ref<HTMLElement | null>(null);
    let picker: Picker | null = null;
    const settings = (): PickerOptions => ({
      ...props.options,
      ...(props.mode ? { mode: props.mode } : {}),
      inline: props.inline || props.options.inline,
    });

    onMounted(() => {
      picker = createDatePicker(host.value!, {
        ...settings(),
        value: props.modelValue,
        onChange: (selection) => {
          props.options.onChange?.(selection);
          emit('update:modelValue', selection.value);
          emit('change', selection);
        },
      });
    });
    onBeforeUnmount(() => picker?.destroy());
    watch(
      () => [props.options, props.mode],
      () => picker?.update(settings()),
      { deep: true },
    );
    watch(
      () => props.modelValue,
      (value) => {
        if (picker && value !== undefined && JSON.stringify(picker.getValue()) !== JSON.stringify(value))
          picker.setValue(value);
      },
      { deep: true },
    );
    expose({ picker: () => picker });
    return () =>
      props.inline || props.options.inline
        ? h('div', { ref: host })
        : h('input', { ref: host, type: 'text', name: props.name, disabled: props.disabled });
  },
});
