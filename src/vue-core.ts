import { defineComponent, h, onBeforeUnmount, onMounted, shallowRef, watch, type PropType } from 'vue';
import { createChart } from './core/create.ts';
import { createFigure, type Figure, type FigureOptions } from './figure.ts';
import type { AnimationOptions, ChartHandle, ChartSpec, ThemeInput, ToolbarOptions } from './types.ts';

/** `<NervureChart :spec="spec" @ready="(chart) => …" />` for Vue 3 and Nuxt. */
export const NervureChart = defineComponent({
  name: 'NervureChart',
  props: {
    spec: { type: Object as PropType<ChartSpec>, required: true },
    theme: { type: [Object, String] as PropType<ThemeInput>, default: undefined },
    locale: { type: String, default: undefined },
    animation: { type: [Boolean, Object] as PropType<boolean | AnimationOptions>, default: true },
    toolbar: { type: [Boolean, Object] as PropType<boolean | ToolbarOptions>, default: false },
    zoom: { type: Boolean, default: false },
  },
  emits: { ready: (_chart: ChartHandle) => true },
  setup(props, { emit, expose }) {
    const host = shallowRef<HTMLElement>();
    const chart = shallowRef<ChartHandle>();
    const options = () => ({
      theme: props.theme,
      locale: props.locale,
      animation: props.animation,
      toolbar: props.toolbar,
      zoom: props.zoom,
    });
    onMounted(() => {
      chart.value = createChart(host.value!, props.spec, options());
      emit('ready', chart.value);
    });
    watch(
      () => [props.spec, props.theme, props.locale, props.animation, props.toolbar, props.zoom],
      () => chart.value?.update(props.spec, options()),
    );
    onBeforeUnmount(() => chart.value?.destroy());
    expose({ chart });
    return () => h('div', { ref: host, style: { width: '100%', height: '100%' } });
  },
});

/** `<NervureFigure :options="{ value: 1840, format: { currency: 'EUR' } }" />` */
export const NervureFigure = defineComponent({
  name: 'NervureFigure',
  props: { options: { type: Object as PropType<FigureOptions>, required: true } },
  setup(props) {
    const host = shallowRef<HTMLElement>();
    let figure: Figure | undefined;
    onMounted(() => {
      figure = createFigure(host.value!, props.options);
    });
    watch(
      () => props.options,
      (o) => figure?.update(o),
    );
    onBeforeUnmount(() => figure?.destroy());
    return () => h('span', { ref: host });
  },
});
export default NervureChart;
