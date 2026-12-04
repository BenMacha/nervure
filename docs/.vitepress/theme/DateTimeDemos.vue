<script setup lang="ts">
// The examples of @nervure/datetime: each one is a real picker, with the value it gives and the code that makes it.
import { computed, reactive, ref } from 'vue';
import { LANGUAGES, type PickerOptions, type PickerValue, type Selection } from '@nervure/datetime';
import { NvDateTime } from '@nervure/datetime/vue';

const props = defineProps<{ only?: string }>();

interface Example {
  id: string;
  title: string;
  about: string;
  inline?: boolean;
  value: PickerValue;
  options: PickerOptions;
  code: string;
}

const LANGUAGE_NAMES = new Intl.DisplayNames('en', { type: 'language' });
const ZONES = ['local', 'UTC', 'Europe/Paris', 'Europe/London', 'Africa/Tunis', 'America/New_York', 'America/Los_Angeles', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney'];
const ACCENTS = ['#e04f39', '#0c7a6b', '#2f6fed', '#7c3aed', '#E30513', '#d97706'];

const look = reactive({ locale: 'en', zone: 'local', accent: ACCENTS[0]!, theme: 'auto' as 'auto' | 'light' | 'dark' });
const shared = computed<PickerOptions>(() => ({ locale: look.locale, zone: look.zone, accent: look.accent, theme: look.theme }));

const examples: Example[] = [
  {
    id: 'period',
    title: 'The period block: tabs, periods and comparison',
    about: 'For a dashboard. The reader chooses the kind of period on a tab, then the period. The value is always a first and a last day; the selection also gives the period to compare with.',
    inline: true,
    value: { start: '2026-10-01', end: '2026-12-31' },
    options: { mode: 'period', compare: true },
    code: `createDatePicker('#period', {\n  mode: 'period',\n  compare: true,\n  onChange: ({ value, granularity, start, end, compare }) => load(start, end, compare),\n});`,
  },
  {
    id: 'date',
    title: 'One day',
    about: 'A text field with its panel. Type an ISO date or pick one. The form receives 2026-12-04.',
    value: '2026-12-04',
    options: {},
    code: `createDatePicker('#day', { value: '2026-12-04' });`,
  },
  {
    id: 'range',
    title: 'A range, with ready-made periods',
    about: 'Two clicks, in any order. The periods are counted from today in the zone.',
    inline: true,
    value: { start: '2026-12-01', end: '2026-12-14' },
    options: { mode: 'range', presets: true },
    code: `createDatePicker('#period', {\n  mode: 'range',\n  presets: true,\n  onChange: ({ start, end }) => load(start, end), // two instants, end excluded\n});`,
  },
  {
    id: 'datetime',
    title: 'Day and hour, in a time zone',
    about: 'The value carries the offset of the zone. Change the zone: the instant stays, the clock moves.',
    inline: true,
    value: '2026-12-04T14:30',
    options: { time: true, zones: ['Europe/Paris', 'UTC', 'America/New_York', 'Asia/Tokyo'], minuteStep: 5 },
    code: `createDatePicker('#meeting', {\n  time: true,\n  zone: 'Europe/Paris',\n  zones: ['Europe/Paris', 'UTC', 'America/New_York', 'Asia/Tokyo'],\n  minuteStep: 5,\n});`,
  },
  {
    id: 'quarter',
    title: 'A quarter',
    about: 'Q1 to Q4, written T1 to T4 in French. The selection gives the first instant of the quarter and of the next.',
    inline: true,
    value: '2026-Q4',
    options: { mode: 'quarter' },
    code: `createDatePicker('#quarter', { mode: 'quarter', value: '2026-Q4' });`,
  },
  {
    id: 'month',
    title: 'A month',
    about: 'For a report or a card expiry. The value is 2026-12.',
    inline: true,
    value: '2026-12',
    options: { mode: 'month' },
    code: `createDatePicker('#month', { mode: 'month', value: '2026-12' });`,
  },
  {
    id: 'week',
    title: 'A week',
    about: 'ISO 8601 weeks, from Monday, with their numbers. The value is 2026-W49.',
    inline: true,
    value: '2026-W49',
    options: { mode: 'week' },
    code: `createDatePicker('#week', { mode: 'week', value: '2026-W49' });`,
  },
  {
    id: 'year',
    title: 'A year',
    about: 'Twelve years at a time.',
    inline: true,
    value: '2026',
    options: { mode: 'year' },
    code: `createDatePicker('#year', { mode: 'year', value: '2026' });`,
  },
  {
    id: 'multiple',
    title: 'Several days',
    about: 'Each click adds or removes a day.',
    inline: true,
    value: ['2026-12-04', '2026-12-11', '2026-12-18'],
    options: { mode: 'multiple' },
    code: `createDatePicker('#days', { mode: 'multiple', value: ['2026-12-04', '2026-12-11'] });`,
  },
  {
    id: 'time',
    title: 'A time of day',
    about: '24 hours, or AM and PM where the language uses them.',
    inline: true,
    value: '14:30',
    options: { mode: 'time', minuteStep: 15 },
    code: `createDatePicker('#time', { mode: 'time', value: '14:30', minuteStep: 15 });`,
  },
  {
    id: 'limits',
    title: 'Limits and closed days',
    about: 'A first and a last day, and no weekend. A closed day cannot be picked, by click, keyboard or typing.',
    inline: true,
    value: '2026-12-10',
    options: { min: '2026-12-03', max: '2027-01-15', disable: (_date, weekday) => weekday >= 5 },
    code: `createDatePicker('#visit', {\n  min: '2026-12-03',\n  max: '2027-01-15',\n  disable: (date, weekday) => weekday >= 5, // 0 Monday to 6 Sunday\n});`,
  },
  {
    id: 'vertical',
    title: 'Vertical: periods above, months stacked',
    about: 'For a side panel or a phone. The same picker, with orientation set to vertical.',
    inline: true,
    value: { start: '2026-12-08', end: '2026-12-21' },
    options: { mode: 'range', presets: ['last7', 'thisMonth', 'thisQuarter', 'yearToDate'], orientation: 'vertical' },
    code: `createDatePicker('#side', {\n  mode: 'range',\n  presets: ['last7', 'thisMonth', 'thisQuarter', 'yearToDate'],\n  orientation: 'vertical',\n});`,
  },
  {
    id: 'arabic',
    title: 'Arabic, right to left',
    about: 'The panel reads right to left, the week starts on the day of the country, and the arrow keys follow.',
    inline: true,
    value: '2026-12-04',
    options: { locale: 'ar-TN', zone: 'Africa/Tunis' },
    code: `createDatePicker('#date', { locale: 'ar-TN', zone: 'Africa/Tunis' });`,
  },
  {
    id: 'months',
    title: 'Three months side by side, with week numbers',
    about: 'For a long stay or a planning.',
    inline: true,
    value: { start: '2026-12-20', end: '2027-01-08' },
    options: { mode: 'range', months: 3, weekNumbers: true },
    code: `createDatePicker('#stay', { mode: 'range', months: 3, weekNumbers: true });`,
  },
];

const shownExamples = computed(() => (props.only ? examples.filter((e) => e.id === props.only) : examples));
const values = reactive<Record<string, PickerValue>>(Object.fromEntries(examples.map((e) => [e.id, e.value])));
const selections = reactive<Record<string, Selection | null>>({});
const copied = ref('');

const show = (value: PickerValue): string => (value === null ? 'null' : typeof value === 'string' ? value : JSON.stringify(value));
const instants = (s: Selection | null | undefined): string => (s?.start && s.end ? `${s.start.toISOString()} → ${s.end.toISOString()}` : '');
const compared = (s: Selection | null | undefined): string => (s?.compare ? `${s.compare.value.start} → ${s.compare.value.end} (${s.compare.with})` : '');
async function copy(code: string): Promise<void> {
  await navigator.clipboard.writeText(code);
  copied.value = code;
  setTimeout(() => { if (copied.value === code) copied.value = ''; }, 1500);
}
</script>

<template>
  <div class="dt-demos">
    <form v-if="!only" class="dt-look" aria-label="Look of the examples" @submit.prevent>
      <label>Language
        <select v-model="look.locale"><option v-for="l in LANGUAGES" :key="l" :value="l">{{ LANGUAGE_NAMES.of(l) }} ({{ l }})</option></select>
      </label>
      <label>Time zone
        <select v-model="look.zone"><option v-for="z in ZONES" :key="z" :value="z">{{ z.replace(/_/g, ' ') }}</option></select>
      </label>
      <label>Theme
        <select v-model="look.theme"><option value="auto">auto</option><option value="light">light</option><option value="dark">dark</option></select>
      </label>
      <fieldset><legend>Accent</legend>
        <button v-for="c in ACCENTS" :key="c" type="button" class="dt-swatch" :style="{ background: c }" :aria-pressed="look.accent === c" :aria-label="c" @click="look.accent = c" />
        <input v-model="look.accent" type="color" aria-label="Another colour">
      </fieldset>
    </form>

    <article v-for="e in shownExamples" :id="only ? undefined : e.id" :key="e.id" class="dt-card">
      <header><h3>{{ e.title }}</h3><p>{{ e.about }}</p></header>
      <div class="dt-live">
        <NvDateTime v-model="values[e.id]" :inline="e.inline" :options="{ ...shared, ...e.options }" :key="e.id" @change="(s: Selection) => (selections[e.id] = s)" />
      </div>
      <dl class="dt-out" aria-live="polite">
        <dt>value</dt><dd><code>{{ show(values[e.id] ?? null) }}</code></dd>
        <template v-if="instants(selections[e.id])"><dt>instants</dt><dd><code>{{ instants(selections[e.id]) }}</code></dd></template>
        <template v-if="selections[e.id]?.granularity"><dt>granularity</dt><dd><code>{{ selections[e.id]?.granularity }}</code></dd></template>
        <template v-if="compared(selections[e.id])"><dt>compare</dt><dd><code>{{ compared(selections[e.id]) }}</code></dd></template>
      </dl>
      <div v-if="!only" class="dt-code"><pre><code>{{ e.code }}</code></pre><button type="button" @click="copy(e.code)">{{ copied === e.code ? 'Copied' : 'Copy' }}</button></div>
    </article>
  </div>
</template>

<style scoped>
.dt-demos { display: grid; grid-template-columns: minmax(0, 1fr); gap: 22px; margin: 24px 0; }
.dt-look { display: flex; flex-wrap: wrap; gap: 14px 22px; align-items: end; padding: 14px 16px; border: 1px solid var(--vp-c-divider); border-radius: 10px; position: sticky; top: calc(var(--vp-nav-height) + env(safe-area-inset-top, 0px) + 8px); z-index: 5; background: var(--vp-c-bg); }
.dt-look label, .dt-look legend { display: grid; gap: 4px; font-size: 12px; color: var(--vp-c-text-2); }
.dt-look select { height: 32px; padding: 0 8px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 14px; max-width: 220px; }
.dt-look fieldset { border: 0; padding: 0; margin: 0; display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.dt-look legend { float: left; width: 100%; margin-bottom: 4px; }
.dt-swatch { width: 24px; height: 24px; border-radius: 50%; border: 2px solid var(--vp-c-bg); box-shadow: 0 0 0 1px var(--vp-c-divider); cursor: pointer; }
.dt-swatch[aria-pressed=true] { box-shadow: 0 0 0 2px var(--vp-c-text-1); }
.dt-look input[type=color] { width: 30px; height: 28px; padding: 0; border: 0; background: none; cursor: pointer; }
.dt-card { border: 1px solid var(--vp-c-divider); border-radius: 12px; padding: 18px; display: grid; gap: 14px; min-width: 0; scroll-margin-top: 140px; }
.dt-card h3 { margin: 0; font-size: 17px; border: 0; padding: 0; }
.dt-card header p { margin: 4px 0 0; color: var(--vp-c-text-2); font-size: 14px; line-height: 1.5; }
.dt-live { overflow-x: auto; padding: 2px; min-width: 0; max-width: 100%; }
.dt-live :deep(input[type=text]) { height: 38px; width: min(100%, 280px); padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 15px; }
.dt-out { display: grid; grid-template-columns: auto 1fr; gap: 4px 12px; margin: 0; font-size: 13px; }
.dt-out dt { color: var(--vp-c-text-2); }
.dt-out dd { margin: 0; min-width: 0; overflow-wrap: anywhere; }
.dt-code { position: relative; }
.dt-code pre { margin: 0; padding: 12px 14px; border-radius: 8px; background: var(--vp-c-bg-soft); overflow-x: auto; font-size: 13px; line-height: 1.55; }
.dt-code button { position: absolute; top: 8px; right: 8px; font-size: 12px; padding: 3px 8px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-2); cursor: pointer; }
</style>
