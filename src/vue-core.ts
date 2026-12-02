import { defineComponent, h, onBeforeUnmount, onMounted, shallowRef, watch, type PropType } from 'vue';
import { createChart } from './core/create.ts';
import { createFigure, type Figure, type FigureOptions } from './figure.ts';
import type {
  AnimationOptions,
  ChartHandle,
  ChartPointEvent,
  ChartSpec,
  NervurePlugin,
  ThemeInput,
  ToolbarOptions,
  TooltipOptions,
} from './types.ts';

/** `<NervureChart :spec="spec" @ready="(chart) => …" @click="(point) => …" />` for Vue 3 and Nuxt. */
export const NervureChart = defineComponent({
  name: 'NervureChart',
  props: {
    spec: { type: Object as PropType<ChartSpec>, required: true },
    theme: { type: [Object, String] as PropType<ThemeInput>, default: undefined },
    locale: { type: String, default: undefined },
    animation: { type: [Boolean, Object] as PropType<boolean | AnimationOptions>, default: true },
    toolbar: { type: [Boolean, Object] as PropType<boolean | ToolbarOptions>, default: false },
    zoom: { type: Boolean, default: false },
    tooltip: { type: [Boolean, Object] as PropType<boolean | TooltipOptions>, default: true },
    plugins: { type: Array as PropType<NervurePlugin[]>, default: undefined },
    /** `@click`: a click (or Enter) on a mark. */
    onClick: { type: Function as PropType<(point: ChartPointEvent) => void>, default: undefined },
    /** `@hover`: the pointer reaches a mark, `null` when it leaves. */
    onHover: { type: Function as PropType<(point: ChartPointEvent | null) => void>, default: undefined },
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
      tooltip: props.tooltip,
      plugins: props.plugins,
      onClick: props.onClick && ((p: ChartPointEvent) => props.onClick?.(p)),
      onHover: props.onHover && ((p: ChartPointEvent | null) => props.onHover?.(p)),
    });
    onMounted(() => {
      chart.value = createChart(host.value!, props.spec, options());
      emit('ready', chart.value);
    });
    watch(
      () => [
        props.spec,
        props.theme,
        props.locale,
        props.animation,
        props.toolbar,
        props.zoom,
        props.tooltip,
        props.plugins,
        !props.onClick,
        !props.onHover,
      ],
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
