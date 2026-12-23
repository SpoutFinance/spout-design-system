// Radio button from the Components file (Figma 405:4636).
//
//   size     lg | md | sm       16 / 14 / 12px
//   mode     light | dark       set per radio, whatever the app theme
//   states   Default (unchecked), Selected (checked), Disabled
//
// A real <input type="radio">: group radios with the same `name`, and use
// checked / defaultChecked / onChange as usual. It has no label of its own,
// as in the design: wrap it in a <label> with text, or pass aria-label.
// Orca colour tokens; the sizes come from the "Pending design" block in
// styles/theme.css. Styles in styles/radio-button.css.

import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type RadioSize = 'lg' | 'md' | 'sm';
export type RadioMode = 'light' | 'dark';

export interface RadioButtonProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  size?: RadioSize;
  mode?: RadioMode;
}

export function RadioButton({
  size = 'lg',
  mode = 'light',
  className,
  ...rest
}: RadioButtonProps) {
  return (
    <span className={cn('radio', `radio-${size}`, className)} data-mode={mode}>
      <input type="radio" className="radio-input" {...rest} />
      <span className="radio-mark" aria-hidden="true" />
    </span>
  );
}
