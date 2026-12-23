// Input field from the Components file (Figma 361:3706): a small amount
// field with right-aligned text, such as "$0".
//
//   mode     light | dark                 set per field, whatever the theme
//   status   warning | error              the gold or red outline
//   states   Default, Active (focused), Disabled (the disabled attribute)
//
// A real <input>: use value / onChange, placeholder, inputMode and so on as
// usual. `status="error"` also sets aria-invalid. It has no label of its own,
// as in the design: pair it with a <label> or pass aria-label. Orca tokens,
// plus the outline width from the "Pending design" block in
// styles/theme.css. Styles in styles/input-field.css.

import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type InputFieldMode = 'light' | 'dark';
export type InputFieldStatus = 'warning' | 'error';

export interface InputFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  mode?: InputFieldMode;
  status?: InputFieldStatus;
}

export function InputField({
  mode = 'light',
  status,
  className,
  ...rest
}: InputFieldProps) {
  return (
    <input
      className={cn('input-field', 'sm-font-input-l-strong', className)}
      data-mode={mode}
      data-status={status}
      aria-invalid={status === 'error' || undefined}
      {...rest}
    />
  );
}
