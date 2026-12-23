// Switch (Figma SF-Internal-Dashboard 4491:8907): turns one setting on or off
// at once.
//
//   states   On (checked), Off, and Disabled in either
//   mode     light | dark       set per switch, whatever the app theme
//
// A real <input type="checkbox" role="switch">: use checked / defaultChecked /
// onChange as usual. It has no label of its own: wrap it in a <label> with
// text, or pass aria-label. Figma shows On only; Off and Disabled follow
// spout-client-web's switches. Orca tokens, plus the pill corners, shadow and
// slide from the "Pending design" block in styles/theme.css. Styles in
// styles/switch.css.

import type { InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export type SwitchMode = 'light' | 'dark';

export interface SwitchProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'role' | 'size'
  > {
  mode?: SwitchMode;
}

export function Switch({ mode = 'light', className, ...rest }: SwitchProps) {
  return (
    <span className={cn('switch', className)} data-mode={mode}>
      {/* The browser reads aria-checked from the checkbox itself. */}
      {/* biome-ignore lint/a11y/useAriaPropsForRole: see above */}
      <input type="checkbox" role="switch" className="switch-input" {...rest} />
      <span className="switch-track" aria-hidden="true" />
    </span>
  );
}
