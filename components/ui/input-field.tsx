'use client';

// Input field from the Components file (Figma 361:3706): a small amount
// field with right-aligned text, such as "$0". Its colours, fade and typing
// rules are the ones on spout-client-web's Buy and Borrow amount fields.
//
//   format   usd | number | none          usd shows $1,234.50, number shows
//                                         1,234.5, none leaves the text alone
//   mode     light | dark                 set per field, whatever the theme
//   status   warning | error              the gold or red outline
//   states   Default, Active (focused, or holding an amount above zero),
//            Disabled (the disabled attribute; it hides any status)
//
// A real <input>: placeholder, inputMode and so on work as usual. `value`,
// `defaultValue` and `onValueChange` carry the plain number as text ("1250"),
// never the $ or commas. A key that would not leave a valid amount is
// refused. `status="error"` also sets aria-invalid. It has no label of its
// own, as in the design: pair it with a <label> or pass aria-label. Orca
// tokens, plus the outline width and the dark outline colour from the
// "Pending design" block in styles/theme.css. Styles in
// styles/input-field.css.

import {
  type ChangeEvent,
  type InputHTMLAttributes,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { cn } from '@/lib/utils';

export type InputFieldFormat = 'usd' | 'number' | 'none';
export type InputFieldMode = 'light' | 'dark';
export type InputFieldStatus = 'warning' | 'error';

export interface InputFieldProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'size' | 'type' | 'value' | 'defaultValue'
  > {
  format?: InputFieldFormat;
  /** Most decimals that can be typed. Not used when format is none. */
  maxDecimals?: number;
  mode?: InputFieldMode;
  status?: InputFieldStatus;
  /** Fill the container instead of the standard 150px. */
  fullWidth?: boolean;
  value?: string;
  defaultValue?: string;
  /** Called with the plain value ("1250"), without $ or commas. */
  onValueChange?: (value: string) => void;
}

/** "1234.5" to "1,234.5"; keeps a decimal that is still being typed. */
function group(raw: string): string {
  if (!raw || raw === '.') return raw;
  const [int, frac] = raw.split('.');
  const grouped = Number(int || 0).toLocaleString('en-US');
  return frac === undefined ? grouped : `${grouped}.${frac}`;
}

function display(raw: string, format: InputFieldFormat): string {
  if (format === 'none') return raw;
  return format === 'usd' && raw ? `$${group(raw)}` : group(raw);
}

/** The plain amount in what was typed, or null to refuse the key. */
function parse(typed: string, maxDecimals: number): string | null {
  const raw = typed.replace(/[$,]/g, '');
  if (!/^\d*\.?\d*$/.test(raw)) return null;
  return (raw.split('.')[1]?.length ?? 0) > maxDecimals ? null : raw;
}

const digits = (s: string) => s.replace(/[^\d.]/g, '').length;

export function InputField({
  format = 'usd',
  maxDecimals = 2,
  mode = 'light',
  status,
  fullWidth = false,
  value,
  defaultValue = '',
  onValueChange,
  onChange,
  inputMode = format === 'none' ? undefined : 'decimal',
  className,
  ...rest
}: InputFieldProps) {
  const [inner, setInner] = useState(defaultValue);
  const raw = value ?? inner;

  // Adding commas rewrites the text, which would throw the cursor to the end.
  // Remember how many digits followed it and put it back in the same place.
  const caret = useRef<{ el: HTMLInputElement; after: number } | null>(null);
  const [, redraw] = useState(0);
  useLayoutEffect(() => {
    if (!caret.current) return;
    const { el, after } = caret.current;
    caret.current = null;
    let at = el.value.startsWith('$') ? 1 : 0;
    while (at < el.value.length && digits(el.value.slice(at)) > after) at++;
    el.setSelectionRange(at, at);
  });

  const change = (e: ChangeEvent<HTMLInputElement>) => {
    const el = e.target;
    let next: string | null = el.value;
    if (format !== 'none') {
      next = parse(el.value, maxDecimals);
      const at = el.selectionStart ?? el.value.length;
      caret.current = { el, after: digits(el.value.slice(at)) };
      redraw((n) => n + 1);
    }
    if (next === null) return;
    if (value === undefined) setInner(next);
    onValueChange?.(next);
    onChange?.(e);
  };

  const filled = format === 'none' ? raw !== '' : Number(raw) > 0;
  return (
    <input
      type="text"
      className={cn(
        'input-field',
        'sm-font-input-l-strong',
        fullWidth && 'input-field-full',
        className,
      )}
      data-mode={mode}
      data-status={status}
      data-filled={filled || undefined}
      aria-invalid={status === 'error' || undefined}
      inputMode={inputMode}
      value={display(raw, format)}
      onChange={change}
      {...rest}
    />
  );
}
