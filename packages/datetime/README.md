# @nervure/datetime

A date and time picker from the [nervure](https://nervurejs.github.io) family. It picks one day, a range, several days, a week, a month, a quarter, a year or a time, in any time zone and 28 languages. Plain JavaScript, web component, React and Vue. MIT, no dependency, about 18 kB gzipped.

[Examples](https://nervurejs.github.io/datetime/) · [Guide](https://nervurejs.github.io/datetime/guide)

```sh
npm install @nervure/datetime
```

```js
import { createDatePicker } from '@nervure/datetime';

createDatePicker('#period', {
  mode: 'range',
  presets: true,
  locale: 'fr',
  zone: 'Europe/Paris',
  onChange: ({ value, start, end }) => load(start, end), // two instants, end excluded
});
```

On a text field, the panel opens under it. On any other element, the calendar is drawn inside it.

## What it picks

| Mode | Value |
|---|---|
| `date` | `2026-12-04` |
| `date` with `time: true` | `2026-12-04T14:30+01:00` |
| `range` | `{ start: '2026-12-01', end: '2026-12-31' }` |
| `multiple` | `['2026-12-04', '2026-12-11']` |
| `week` | `2026-W49` |
| `month` | `2026-12` |
| `quarter` | `2026-Q4` |
| `year` | `2026` |
| `time` | `14:30` |
| `period` | `{ start: '2026-10-01', end: '2026-12-31' }`, picked on tabs: day, week, month, quarter, year, free range |

Every value is ISO 8601 text. Each selection also gives `start` and `end`, two instants in the zone, so a query for a quarter or a week needs no date arithmetic.

## The period block

`mode: 'period'` is one block for the date filter of a dashboard: tabs for the kind of period, ready-made periods, and a comparison with last year or the period before. The value is always a first and a last day.

```js
createDatePicker('#filter', { mode: 'period', compare: true, orientation: 'vertical' });
```

## Web component, React, Vue

```html
<script type="module">import '@nervure/datetime/element';</script>
<nv-datetime mode="quarter" value="2026-Q4" locale="fr" name="quarter"></nv-datetime>
```

```jsx
import { DateTimePicker } from '@nervure/datetime/react';
<DateTimePicker mode="range" presets value={value} onChange={(s) => setValue(s.value)} />;
```

```vue
<NvDateTime v-model="day" :options="{ locale: 'ar-TN', zone: 'Africa/Tunis' }" />
```

The web component works as it is in Svelte, Angular, Astro, Twig and Blade.

## Time zones and languages

`zone` is `local`, `UTC` or an IANA name. The picker uses the zone data of the browser and ships none. Days of 23 and 25 hours are right. With `zones`, the reader switches zone and the instant stays.

`locale` is a BCP 47 tag. Month and day names, digits, the first day of the week and the 12 or 24 hour clock come from the browser. The words of the picker are written in 28 languages of Europe and in Arabic, which reads right to left. `labels` replaces any word.

## Look

Everything is a CSS variable on `.nv-dt`: `--nv-dt-accent`, `--nv-dt-bg`, `--nv-dt-ink`, `--nv-dt-radius`, `--nv-dt-cell`, and more in the [guide](https://nervurejs.github.io/datetime/guide#look). Light and dark themes, and `accent` for the main colour.

## License

MIT, Ali Ben Macha.
