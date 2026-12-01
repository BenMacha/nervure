import { createChart as draw } from './core/create.ts';
import { registerChart, type ChartDefinition } from './core/registry.ts';
import type { ChartHandle, ChartSpec, RenderOptions } from './types.ts';

type Loader = () => Promise<ChartDefinition<never>>;
// One import for each type: a bundler makes a small file of each, fetched when the type is first drawn.
const loaders: Record<string, Loader> = {
  kagi: async () => (await import('./charts/finance/kagi.ts')).kagi,
  kanban: async () => (await import('./charts/diagram/kanban.ts')).kanban,
  parliament: async () => (await import('./charts/domain/parliament.ts')).parliament,
  tables: async () => (await import('./charts/domain/tables.ts')).tables,
  building: async () => (await import('./charts/domain/building.ts')).building,
  floorplan: async () => (await import('./charts/domain/floorplan.ts')).floorplan,
  ecg: async () => (await import('./charts/domain/ecg.ts')).ecg,
  organ: async () => (await import('./charts/domain/organ.ts')).organ,
  body: async () => (await import('./charts/domain/body.ts')).body,
  bracket: async () => (await import('./charts/domain/bracket.ts')).bracket,
  podium: async () => (await import('./charts/domain/podium.ts')).podium,
  ranking: async () => (await import('./charts/domain/ranking.ts')).ranking,
  barrace: async () => (await import('./charts/domain/barrace.ts')).barrace,
  circuit: async () => (await import('./charts/domain/circuit.ts')).circuit,
  pitch: async () => (await import('./charts/domain/pitch.ts')).pitch,
  arc: async () => (await import('./charts/flow/arc.ts')).arc,
  bars3d: async () => (await import('./charts/comparison/bars3d.ts')).bars3d,
  beeswarm: async () => (await import('./charts/distribution/beeswarm.ts')).beeswarm,
  boxplot: async () => (await import('./charts/distribution/boxplot.ts')).boxplot,
  bullet: async () => (await import('./charts/comparison/bullet.ts')).bullet,
  bump: async () => (await import('./charts/comparison/bump.ts')).bump,
  calendar: async () => (await import('./charts/grid/calendar.ts')).calendar,
  candlestick: async () => (await import('./charts/finance/candlestick.ts')).candlestick,
  chord: async () => (await import('./charts/circular/chord.ts')).chord,
  cycle: async () => (await import('./charts/diagram/cycle.ts')).cycle,
  dendrogram: async () => (await import('./charts/flow/dendrogram.ts')).dendrogram,
  dumbbell: async () => (await import('./charts/comparison/dumbbell.ts')).dumbbell,
  er: async () => (await import('./charts/diagram/er.ts')).er,
  errorbar: async () => (await import('./charts/distribution/errorbar.ts')).errorbar,
  events: async () => (await import('./charts/diagram/events.ts')).events,
  fishbone: async () => (await import('./charts/diagram/fishbone.ts')).fishbone,
  flowchart: async () => (await import('./charts/diagram/flowchart.ts')).flowchart,
  funnel: async () => (await import('./charts/basic/funnel.ts')).funnel,
  gauge: async () => (await import('./charts/basic/gauge.ts')).gauge,
  heatmap: async () => (await import('./charts/basic/heatmap.ts')).heatmap,
  heikinashi: async () => (await import('./charts/finance/heikinashi.ts')).heikinashi,
  hexbin: async () => (await import('./charts/distribution/hexbin.ts')).hexbin,
  hexmap: async () => (await import('./charts/grid/hexmap.ts')).hexmap,
  histogram: async () => (await import('./charts/distribution/histogram.ts')).histogram,
  horizon: async () => (await import('./charts/comparison/horizon.ts')).horizon,
  icicle: async () => (await import('./charts/flow/icicle.ts')).icicle,
  kpi: async () => (await import('./charts/comparison/kpi.ts')).kpi,
  likert: async () => (await import('./charts/comparison/likert.ts')).likert,
  liquid: async () => (await import('./charts/circular/liquid.ts')).liquid,
  lollipop: async () => (await import('./charts/comparison/lollipop.ts')).lollipop,
  map: async () => (await import('./charts/map/map.ts')).map,
  marimekko: async () => (await import('./charts/comparison/marimekko.ts')).marimekko,
  mindmap: async () => (await import('./charts/diagram/mindmap.ts')).mindmap,
  network: async () => (await import('./charts/flow/network.ts')).network,
  ohlc: async () => (await import('./charts/finance/ohlc.ts')).ohlc,
  orgchart: async () => (await import('./charts/diagram/orgchart.ts')).orgchart,
  pack: async () => (await import('./charts/basic/pack.ts')).pack,
  parallel: async () => (await import('./charts/comparison/parallel.ts')).parallel,
  pareto: async () => (await import('./charts/comparison/pareto.ts')).pareto,
  pictogram: async () => (await import('./charts/comparison/pictogram.ts')).pictogram,
  pie: async () => (await import('./charts/basic/pie.ts')).pie,
  pipeline: async () => (await import('./charts/flow/pipeline.ts')).pipeline,
  polar: async () => (await import('./charts/circular/polar.ts')).polar,
  population: async () => (await import('./charts/comparison/population.ts')).population,
  progress: async () => (await import('./charts/comparison/progress.ts')).progress,
  punchcard: async () => (await import('./charts/grid/punchcard.ts')).punchcard,
  quadrant: async () => (await import('./charts/diagram/quadrant.ts')).quadrant,
  radar: async () => (await import('./charts/basic/radar.ts')).radar,
  radialbar: async () => (await import('./charts/circular/radialbar.ts')).radialbar,
  renko: async () => (await import('./charts/finance/renko.ts')).renko,
  ridgeline: async () => (await import('./charts/distribution/ridgeline.ts')).ridgeline,
  rose: async () => (await import('./charts/circular/rose.ts')).rose,
  sankey: async () => (await import('./charts/flow/sankey.ts')).sankey,
  scatter: async () => (await import('./charts/basic/scatter.ts')).scatter,
  sequence: async () => (await import('./charts/diagram/sequence.ts')).sequence,
  slope: async () => (await import('./charts/comparison/slope.ts')).slope,
  speedometer: async () => (await import('./charts/circular/speedometer.ts')).speedometer,
  steps: async () => (await import('./charts/diagram/steps.ts')).steps,
  stream: async () => (await import('./charts/comparison/stream.ts')).stream,
  sunburst: async () => (await import('./charts/flow/sunburst.ts')).sunburst,
  ternary: async () => (await import('./charts/grid/ternary.ts')).ternary,
  thermometer: async () => (await import('./charts/circular/thermometer.ts')).thermometer,
  timeline: async () => (await import('./charts/basic/timeline.ts')).timeline,
  tree: async () => (await import('./charts/basic/tree.ts')).tree,
  treemap: async () => (await import('./charts/basic/treemap.ts')).treemap,
  triangle: async () => (await import('./charts/diagram/triangle.ts')).triangle,
  triangles: async () => (await import('./charts/grid/triangles.ts')).triangles,
  tunnel: async () => (await import('./charts/flow/tunnel.ts')).tunnel,
  venn: async () => (await import('./charts/circular/venn.ts')).venn,
  violin: async () => (await import('./charts/distribution/violin.ts')).violin,
  waffle: async () => (await import('./charts/comparison/waffle.ts')).waffle,
  waterfall: async () => (await import('./charts/basic/waterfall.ts')).waterfall,
  wordcloud: async () => (await import('./charts/grid/wordcloud.ts')).wordcloud,
  xy: async () => (await import('./charts/basic/xy/index.ts')).xy,
  /* batch B */
  diverging: async () => (await import('./charts/comparison/diverging.ts')).diverging,
  range: async () => (await import('./charts/comparison/range.ts')).range,
  barcode: async () => (await import('./charts/comparison/barcode.ts')).barcode,
  cleveland: async () => (await import('./charts/comparison/cleveland.ts')).cleveland,
  circularbar: async () => (await import('./charts/comparison/circularbar.ts')).circularbar,
  facet: async () => (await import('./charts/comparison/facet.ts')).facet,
  bubblematrix: async () => (await import('./charts/comparison/bubblematrix.ts')).bubblematrix,
  scorecard: async () => (await import('./charts/comparison/scorecard.ts')).scorecard,
  nested: async () => (await import('./charts/comparison/nested.ts')).nested,
  // batch C: finance and time
  pointfigure: async () => (await import('./charts/finance/pointfigure.ts')).pointfigure,
  depth: async () => (await import('./charts/finance/depth.ts')).depth,
  volumeprofile: async () => (await import('./charts/finance/volumeprofile.ts')).volumeprofile,
  drawdown: async () => (await import('./charts/finance/drawdown.ts')).drawdown,
  returns: async () => (await import('./charts/finance/returns.ts')).returns,
  spiral: async () => (await import('./charts/time/spiral.ts')).spiral,
  gantt: async () => (await import('./charts/time/gantt.ts')).gantt,
  milestones: async () => (await import('./charts/time/milestones.ts')).milestones,
  clock: async () => (await import('./charts/time/clock.ts')).clock,
  // Batch A: distribution and statistics.
  contour: async () => (await import('./charts/distribution/contour.ts')).contour,
  density: async () => (await import('./charts/distribution/density.ts')).density,
  ecdf: async () => (await import('./charts/distribution/ecdf.ts')).ecdf,
  fan: async () => (await import('./charts/distribution/fan.ts')).fan,
  qq: async () => (await import('./charts/distribution/qq.ts')).qq,
  raincloud: async () => (await import('./charts/distribution/raincloud.ts')).raincloud,
  regression: async () => (await import('./charts/distribution/regression.ts')).regression,
  strip: async () => (await import('./charts/distribution/strip.ts')).strip,
  wilkinson: async () => (await import('./charts/distribution/wilkinson.ts')).wilkinson,
  // flow, hierarchy and diagrams, batch D
  alluvial: async () => (await import('./charts/flow/alluvial.ts')).alluvial,
  circlepack: async () => (await import('./charts/flow/circlepack.ts')).circlepack,
  adjacency: async () => (await import('./charts/flow/adjacency.ts')).adjacency,
  tidytree: async () => (await import('./charts/flow/tidytree.ts')).tidytree,
  swimlane: async () => (await import('./charts/diagram/swimlane.ts')).swimlane,
  journey: async () => (await import('./charts/diagram/journey.ts')).journey,
  pyramid: async () => (await import('./charts/diagram/pyramid.ts')).pyramid,
  decision: async () => (await import('./charts/diagram/decision.ts')).decision,
  roadmap: async () => (await import('./charts/diagram/roadmap.ts')).roadmap,
  swot: async () => (await import('./charts/diagram/swot.ts')).swot,
  wbs: async () => (await import('./charts/diagram/wbs.ts')).wbs,
  // Domains and maps, batch E.
  rings: async () => (await import('./charts/domain/rings.ts')).rings,
  battery: async () => (await import('./charts/domain/battery.ts')).battery,
  weather: async () => (await import('./charts/domain/weather.ts')).weather,
  league: async () => (await import('./charts/domain/league.ts')).league,
  hypnogram: async () => (await import('./charts/domain/hypnogram.ts')).hypnogram,
  elevation: async () => (await import('./charts/domain/elevation.ts')).elevation,
  seatmap: async () => (await import('./charts/domain/seatmap.ts')).seatmap,
  moon: async () => (await import('./charts/domain/moon.ts')).moon,
  cartogram: async () => (await import('./charts/map/cartogram.ts')).cartogram,
  // Maps
  flowmap: async () => (await import('./charts/map/flowmap.ts')).flowmap,
  spikemap: async () => (await import('./charts/map/spikemap.ts')).spikemap,
  dotdensity: async () => (await import('./charts/map/dotdensity.ts')).dotdensity,
  hexbinmap: async () => (await import('./charts/map/hexbinmap.ts')).hexbinmap,
  pinmap: async () => (await import('./charts/map/pinmap.ts')).pinmap,
  piemap: async () => (await import('./charts/map/piemap.ts')).piemap,
  // Places
  metro: async () => (await import('./charts/places/metro.ts')).metro,
  departures: async () => (await import('./charts/places/departures.ts')).departures,
  arena: async () => (await import('./charts/places/arena.ts')).arena,
  parking: async () => (await import('./charts/places/parking.ts')).parking,
  warehouse: async () => (await import('./charts/places/warehouse.ts')).warehouse,
  rooms: async () => (await import('./charts/places/rooms.ts')).rooms,
  queue: async () => (await import('./charts/places/queue.ts')).queue,
  lift: async () => (await import('./charts/places/lift.ts')).lift,
  property: async () => (await import('./charts/places/property.ts')).property,
  amenities: async () => (await import('./charts/places/amenities.ts')).amenities,
  skyline: async () => (await import('./charts/places/skyline.ts')).skyline,
  busline: async () => (await import('./charts/places/busline.ts')).busline,
  expo: async () => (await import('./charts/places/expo.ts')).expo,
  marina: async () => (await import('./charts/places/marina.ts')).marina,
  energy: async () => (await import('./charts/places/energy.ts')).energy,
  isochrone: async () => (await import('./charts/places/isochrone.ts')).isochrone,
  wayfinding: async () => (await import('./charts/places/wayfinding.ts')).wayfinding,
  train: async () => (await import('./charts/places/train.ts')).train,
  marey: async () => (await import('./charts/places/marey.ts')).marey,
};

const ready = new Map<string, Promise<void>>();

/** Fetches some chart types ahead of time. */
export async function load(...types: string[]): Promise<void> {
  await Promise.all(types.map(fetchType));
}

async function fetchType(type: string): Promise<void> {
  const loader = loaders[type];
  if (!loader) return; // added with registerChart, or unknown: `createChart` says so
  let known = ready.get(type);
  if (!known) {
    known = loader().then((definition) => {
      registerChart(type, definition);
    });
    ready.set(type, known);
    known.catch(() => ready.delete(type)); // a failed request may be tried again
  }
  await known;
}

/** `createChart` that fetches only the code of the type it draws. */
export async function createChart(host: HTMLElement, spec: ChartSpec, options?: RenderOptions): Promise<ChartHandle> {
  await load(spec.type);
  return draw(host, spec, options);
}
export type * from './types.ts';
