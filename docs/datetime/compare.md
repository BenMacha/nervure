---
titleTemplate: ":title | nervure"
title: Date pickers compared
description: "@nervure/datetime compared with flatpickr, the jQuery DateTimePicker of XDSoft, react-datepicker and the native date input: dependencies, modes, time zones, languages, frameworks."
---

# Date pickers compared

There are good date pickers already. This page says what each is made for, so that you choose well, even if it is not this one. We wrote it from their public documentation on 4 December 2026. [Tell us](https://github.com/nervurejs/nervure/issues) what is wrong or out of date.

| | @nervure/datetime | flatpickr | XDSoft DateTimePicker | react-datepicker | Native `<input type="date">` |
|---|---|---|---|---|---|
| Needs | nothing | nothing | jQuery | React and date-fns | nothing |
| Day, range, several days | yes | yes | day and time | yes | day |
| Week, month, quarter, year | built in | week and month with plugins | no | month, quarter and year | week and month in some browsers |
| Period block with tabs and comparison | yes | no | no | no | no |
| Time zones | any IANA zone, switch in the panel | no | no | no | no |
| Value | ISO 8601 text and two instants | `Date` objects and text | text | `Date` objects | ISO text |
| Languages | 28 for its words, every browser language for names | about 60 files to load | about 50 | the locales of date-fns | the browser |
| Right to left | yes | partly, with CSS | yes | with CSS | yes |
| Plain JavaScript | yes | yes | with jQuery | no | yes |
| Web component, React, Vue | all three | wrappers by others | no | React | every framework |

## Take another one when

- **You only need a simple date in a form.** The native input costs nothing and follows the device.
- **You already use jQuery and its plugins.** The XDSoft picker fits there.
- **Your app is React only and already uses date-fns.** react-datepicker shares that code.
- **You need a very small file for a single day.** flatpickr is lighter when you load no plugin and no language.

## Take this one when

- the date goes to a query: you want `start` and `end` as instants, right on days when the clock changes;
- your readers are in several time zones, or your server is in UTC and your readers are not;
- you need weeks, months, quarters and years, or one block that offers them all;
- the same picker must work in several frameworks, or in Twig and Blade templates;
- you want your own colours and CSS without overriding a theme.
