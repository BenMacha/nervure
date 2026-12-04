// The one-file build: registers <nv-datetime> and exposes window.nervureDateTime.
import { defineDateTimeElement } from './element.ts';
import { LANGUAGES, PERIODS, createDatePicker, injectStyles, labelsFor, period, pickerCss } from './index.ts';

defineDateTimeElement();
(globalThis as unknown as { nervureDateTime: object }).nervureDateTime = {
  createDatePicker,
  injectStyles,
  pickerCss,
  labelsFor,
  period,
  PERIODS,
  LANGUAGES,
};
