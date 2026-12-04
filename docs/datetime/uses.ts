// One page per use of the date picker: what people search for, with a live example and the code.
export interface DateUse {
  slug: string;
  /** Short name in the menu. */
  menu: string;
  /** Title of the page and of the search result. */
  title: string;
  description: string;
  /** Id of the live example (DateTimeDemos.vue). */
  demo: string;
  /** What the page says first. */
  lead: string;
  /** Options of createDatePicker, as code. */
  options: string;
  /** Attributes of <nv-datetime>. */
  attributes: string;
  value: string;
  points: string[];
}

export const dateUses: DateUse[] = [
  {
    slug: 'period-picker',
    menu: 'Period block',
    title: 'Period picker with tabs: day, week, month, quarter, year',
    description: 'A period picker for dashboards and reports: tabs for day, week, month, quarter, year and a free range, ready-made periods, comparison with last year. Plain JavaScript, React, Vue, web component.',
    demo: 'period',
    lead: 'One block for every filter of a dashboard. The reader chooses the kind of period on a tab, then the period. The value is always a first and a last day, so your query stays the same.',
    options: "mode: 'period',\n  compare: true,",
    attributes: 'mode="period" compare',
    value: "{ start: '2026-10-01', end: '2026-12-31' }",
    points: [
      'Tabs: day, week, month, quarter, year, free range. Show only some with `granularities`.',
      'A ready-made period goes to its tab: "Last year" opens the year tab.',
      'The pick stays when the tab changes: 4 December becomes December, then 2026.',
      '`compare` gives the period to compare with: the same period last year, or the period just before.',
      'The selection gives `start` and `end` as instants in the time zone, and `granularity`.',
    ],
  },
  {
    slug: 'date-range-picker',
    menu: 'Date range',
    title: 'Date range picker with presets',
    description: 'A date range picker with no dependency: two clicks, ready-made periods (last 7 days, this month, this quarter), two or three months side by side, limits and closed days. JavaScript, React, Vue.',
    demo: 'range',
    lead: 'Two clicks pick a first and a last day, in any order. Ready-made periods sit beside the calendar. The value is two ISO dates, both included.',
    options: "mode: 'range',\n  presets: true,",
    attributes: 'mode="range" presets',
    value: "{ start: '2026-12-01', end: '2026-12-14' }",
    points: [
      'Thirteen ready-made periods, counted from today in the time zone, and your own.',
      'One to three months side by side (`months`), or stacked (`orientation: \'vertical\'`).',
      'The days between the two ends are shown while the pointer moves.',
      '`min`, `max` and `disable` close days: a closed day cannot be picked.',
    ],
  },
  {
    slug: 'datetime-picker-timezone',
    menu: 'Date and time, time zones',
    title: 'Date and time picker with time zones',
    description: 'A datetime picker that knows time zones: pick a day and an hour in Europe/Paris, UTC or any IANA zone, switch zone and keep the instant. ISO 8601 value with its offset. No dependency.',
    demo: 'datetime',
    lead: 'Pick a day and an hour in a time zone. The value carries the offset of the zone at that instant. When the reader changes the zone, the instant stays and the clock moves.',
    options: "time: true,\n  zone: 'Europe/Paris',\n  zones: ['Europe/Paris', 'UTC', 'America/New_York', 'Asia/Tokyo'],",
    attributes: 'time zone="Europe/Paris" zones="Europe/Paris,UTC,Asia/Tokyo"',
    value: "'2026-12-04T14:30+01:00'",
    points: [
      'Any IANA zone, with the zone data of the browser: the package ships none.',
      'Summer and winter time are right: `+01:00` in December, `+02:00` in July.',
      'An hour that does not exist moves forward; an hour that comes twice takes the first one.',
      '12 or 24 hours follow the language, or `hour12`. `minuteStep` and `seconds` set the fields.',
    ],
  },
  {
    slug: 'quarter-picker',
    menu: 'Quarter',
    title: 'Quarter picker (Q1 to Q4)',
    description: 'A quarter picker for reports and finance: Q1 to Q4 of any year, written T1 to T4 in French, value 2026-Q4, with the first and last instant of the quarter. JavaScript, React, Vue.',
    demo: 'quarter',
    lead: 'Four tiles for a year. The value is `2026-Q4`. The selection gives the first instant of the quarter and of the next one, so a query needs no date arithmetic.',
    options: "mode: 'quarter',\n  value: '2026-Q4',",
    attributes: 'mode="quarter" value="2026-Q4"',
    value: "'2026-Q4'",
    points: [
      'The short word follows the language: Q4, T4 (French, Spanish, Italian), K4 (Dutch, Swedish).',
      'Each tile shows its months. The current quarter is outlined.',
      '`min` and `max` close the quarters that are wholly outside.',
    ],
  },
  {
    slug: 'month-picker',
    menu: 'Month',
    title: 'Month picker',
    description: 'A month picker with no dependency: twelve tiles, value 2026-12, month names in every language of the browser. For reports, card expiry dates and archives. JavaScript, React, Vue.',
    demo: 'month',
    lead: 'Twelve tiles for a year. The value is `2026-12`. Month names come from the browser, in the language you set.',
    options: "mode: 'month',\n  value: '2026-12',",
    attributes: 'mode="month" value="2026-12"',
    value: "'2026-12'",
    points: [
      'The selection gives the first instant of the month and of the next one.',
      'The year title opens twelve years at a time.',
    ],
  },
  {
    slug: 'week-picker',
    menu: 'Week',
    title: 'Week picker with ISO week numbers',
    description: 'A week picker with ISO 8601 week numbers: click a day, the whole week is picked, value 2026-W49. Weeks start on Monday as the standard says. JavaScript, React, Vue.',
    demo: 'week',
    lead: 'Click any day: its whole week is picked. The value is `2026-W49`. Weeks are ISO 8601 weeks: they start on Monday, and week 1 holds the first Thursday of the year.',
    options: "mode: 'week',\n  value: '2026-W49',",
    attributes: 'mode="week" value="2026-W49"',
    value: "'2026-W49'",
    points: ['Week numbers are shown beside each row.', 'A week at the turn of the year belongs to the right ISO year: 1 January 2027 is in 2026-W53.'],
  },
  {
    slug: 'year-picker',
    menu: 'Year',
    title: 'Year picker',
    description: 'A year picker with no dependency: twelve years at a time, value 2026, digits of the language. JavaScript, React, Vue, web component.',
    demo: 'year',
    lead: 'Twelve years at a time. The value is `2026`. The arrows go twelve years back and forth.',
    options: "mode: 'year',\n  value: '2026',",
    attributes: 'mode="year" value="2026"',
    value: "'2026'",
    points: ['The selection gives the first instant of the year and of the next one.'],
  },
  {
    slug: 'time-picker',
    menu: 'Time',
    title: 'Time picker, 12 or 24 hours',
    description: 'A time picker with no dependency: hours and minutes, optional seconds, a step for the minutes, AM and PM where the language uses them. Value 14:30. JavaScript, React, Vue.',
    demo: 'time',
    lead: 'Hours and minutes, with seconds if you want them. The value is `14:30`, always on 24 hours, whatever the reader sees.',
    options: "mode: 'time',\n  minuteStep: 15,",
    attributes: 'mode="time" minute-step="15"',
    value: "'14:30'",
    points: ['AM and PM follow the language (`en-US`), or `hour12`.', 'The arrow keys change a field by its step.'],
  },
  {
    slug: 'multiple-dates-picker',
    menu: 'Several days',
    title: 'Multiple dates picker',
    description: 'Pick several separate days on one calendar: each click adds or removes a day. Value: a sorted list of ISO dates. JavaScript, React, Vue, web component.',
    demo: 'multiple',
    lead: 'Each click adds a day or takes it away. The value is a sorted list of ISO dates.',
    options: "mode: 'multiple',\n  value: ['2026-12-04', '2026-12-11'],",
    attributes: 'mode="multiple" value="2026-12-04,2026-12-11"',
    value: "['2026-12-04', '2026-12-11', '2026-12-18']",
    points: ['The panel stays open: close it with Apply or Escape.', '`min`, `max` and `disable` close days here too.'],
  },
  {
    slug: 'arabic-rtl-date-picker',
    menu: 'Arabic, right to left',
    title: 'Date picker in Arabic, right to left',
    description: 'A date picker that reads right to left: Arabic month and day names, Arabic-Indic digits where the locale uses them, the week start of each country, and arrow keys that follow the reading direction.',
    demo: 'arabic',
    lead: 'Set `locale` to an Arabic tag. The panel reads right to left, the week starts on the day of the country, and the arrow keys follow the reading direction.',
    options: "locale: 'ar-TN',\n  zone: 'Africa/Tunis',",
    attributes: 'locale="ar-TN" zone="Africa/Tunis"',
    value: "'2026-12-04'",
    points: [
      'Month and day names, and the digits, come from the browser for each Arabic locale.',
      'The words of the picker are written in Arabic; `labels` replaces any of them.',
      'The value stays ISO 8601 text in Latin digits: it is made for your code, not for the reader.',
    ],
  },
];
