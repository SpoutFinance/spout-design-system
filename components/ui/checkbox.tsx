// Checkbox from the Components file (Figma 405:4732).
//
//   size     lg | md | sm       16 / 14 / 12px
//   mode     light | dark       set per checkbox, whatever the app theme
//   states   Default (unchecked), Selected (checked), Disabled
//
// A real <input type="checkbox">: use checked / defaultChecked / onChange as
// usual. It has no label of its own, as in the design: wrap it in a <label>
// with text, or pass aria-label. Orca colour and radius tokens; the sizes
// come from the "Pending design" block in styles/theme.css. Styles in
// styles/checkbox.css.

import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type CheckboxSize = 'lg' | 'md' | 'sm';
export type CheckboxMode = 'light' | 'dark';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  size?: CheckboxSize;
  mode?: CheckboxMode;
}

export function Checkbox({
  size = 'lg',
  mode = 'light',
  className,
  ...rest
}: CheckboxProps) {
  return (
    <span
      className={cn('checkbox', `checkbox-${size}`, className)}
      data-mode={mode}
    >
      <input type="checkbox" className="checkbox-input" {...rest} />
      <span className="checkbox-mark" aria-hidden="true" />
    </span>
  );
}
