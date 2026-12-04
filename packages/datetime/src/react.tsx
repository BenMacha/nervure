import { createElement, useEffect, useRef, type CSSProperties, type ReactElement } from 'react';
import { createDatePicker } from './core.ts';
import type { Picker, PickerOptions } from './types.ts';

export type { Comparison, Granularity, Mode, Picker, PickerOptions, PickerValue, Selection } from './types.ts';

export interface DateTimePickerProps extends Omit<PickerOptions, 'class'> {
  /** Classes of the text field, or of the box of an inline calendar. */
  className?: string;
  /** Classes of the panel. */
  panelClassName?: string;
  style?: CSSProperties;
  /** Name of the form value (ISO text). */
  name?: string;
  id?: string;
  disabled?: boolean;
  'aria-label'?: string;
  /** Receives the picker: `open()`, `close()`, `getSelection()`. */
  pickerRef?: (picker: Picker | null) => void;
}

const same = (a: unknown, b: unknown): boolean => a === b || JSON.stringify(a) === JSON.stringify(b);

/** `<DateTimePicker mode="range" presets value={value} onChange={(s) => setValue(s.value)} />`. */
export function DateTimePicker(props: DateTimePickerProps): ReactElement {
  const { className, panelClassName, style, name, id, disabled, pickerRef, 'aria-label': label, ...options } = props;
  const host = useRef<HTMLElement | null>(null);
  const picker = useRef<Picker | null>(null);
  const latest = useRef(options);
  latest.current = options;
  const inline = !!options.inline;

  useEffect(() => {
    const p = createDatePicker(host.current!, {
      ...latest.current,
      class: panelClassName,
      onChange: (s) => latest.current.onChange?.(s),
      onOpen: () => latest.current.onOpen?.(),
      onClose: () => latest.current.onClose?.(),
    });
    picker.current = p;
    pickerRef?.(p);
    return () => {
      p.destroy();
      picker.current = null;
      pickerRef?.(null);
    };
    // The picker is made once for a field or a box; the other options go through update()
  }, [inline, name]);

  const { value, onChange: _c, onOpen: _o, onClose: _x, ...rest } = options;
  const settings = JSON.stringify(rest, (_, v: unknown) => (typeof v === 'function' ? String(v) : v));
  useEffect(() => {
    picker.current?.update({ ...rest, class: panelClassName });
  }, [settings, panelClassName]);
  useEffect(() => {
    const p = picker.current;
    if (p && value !== undefined && !same(p.getValue(), value instanceof Date ? null : value)) p.setValue(value);
  }, [value instanceof Date ? value.getTime() : JSON.stringify(value)]);

  const ref = (node: HTMLElement | null): void => {
    host.current = node;
  };
  return inline
    ? createElement('div', { ref, id, className, style })
    : createElement('input', { ref, id, name, className, style, disabled, type: 'text', 'aria-label': label });
}
