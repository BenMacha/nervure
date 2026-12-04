# Changelog of @nervure/datetime

Versions follow [semantic versioning](https://semver.org). Before 1.0, a minor version may rename an option.

## 0.1.0 - 2026-12-04

### Added
- First version. A date and time picker with no dependency, about 16 kB gzipped.
- Nine picks: one day, a range, several days, an ISO week, a month, a quarter, a year, a time, and the hour with a day or a range (`time: true`).
- Values are ISO 8601 text (`2026-12-04`, `2026-W49`, `2026-Q4`, `2026-12-04T14:30+01:00`). Each selection also gives its two instants, `start` and `end` (excluded), ready for a query.
- Time zones: `local`, `UTC` or any IANA name, with the zone data of the browser. Days of 23 and 25 hours are right. `zones` lets the reader switch, and the instant stays.
- Languages: month names, day names, digits, first day of the week and 12 or 24 hours from the browser; the words of the picker in 28 languages of Europe and Arabic, right to left.
- Ready-made periods for ranges (`presets`): today, last 7 and 30 days, this and last week, month, quarter and year, year to date, and your own.
- Limits (`min`, `max`), closed days (`disable`), one to three months side by side, week numbers.
- Keyboard and screen readers: dialog, grid, arrows, Home and End, Page up and down, Escape.
- Look: CSS variables on `.nv-dt`, light and dark themes, `accent`.
- Entries: `createDatePicker`, `<nv-datetime>` (`@nervure/datetime/element`), React (`/react`), Vue (`/vue`), one-file CDN build, `style.css`.
