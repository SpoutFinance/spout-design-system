'use client';

// Radio button from the Components file (Figma 405:4636).
//
//   size     lg | md | sm       16 / 14 / 12px
//   mode     light | dark       set per radio, whatever the app theme
//   states   Default (unchecked), Selected (checked), Disabled
//
// A real <input type="radio">: group radios with the same `name`, and use
// checked / defaultChecked / onChange as usual. Unlike a native radio,
// clicking a selected one (or pressing Space) clears it; pass deselectable={false} where a choice
// must always stay made. When controlled, clear your value in onDeselect. It has no label of its own,
// as in the design: wrap it in a <label> with text, or pass aria-label.
// Orca colour tokens; the sizes come from the "Pending design" block in
// styles/theme.css. Styles in styles/radio-button.css.

import type { InputHTMLAttributes, KeyboardEvent, MouseEvent } from 'react';
import { cn } from '@/lib/utils';

export type RadioSize = 'lg' | 'md' | 'sm';
export type RadioMode = 'light' | 'dark';

export interface RadioButtonProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  size?: RadioSize;
  mode?: RadioMode;
  /** Clicking a selected radio clears it. Default true. */
  deselectable?: boolean;
  /** Called when a click clears the radio (onChange only reports selecting). */
  onDeselect?: () => void;
}

export function RadioButton({
  size = 'lg',
  mode = 'light',
  deselectable = true,
  onDeselect,
  onClick,
  onKeyUp,
  className,
  ...rest
}: RadioButtonProps) {
  const clear = (input: HTMLInputElement) => {
    // Controlled radios follow their `checked` prop instead.
    if (rest.checked === undefined) input.checked = false;
    onDeselect?.();
  };

  // Browsers ignore Space on a selected radio, so it clears here.
  const handleKeyUp = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyUp?.(e);
    if (!deselectable || e.defaultPrevented) return;
    if (e.key !== ' ' || !e.currentTarget.checked) return;
    // Otherwise the same key press would select it again.
    e.preventDefault();
    clear(e.currentTarget);
  };

  const handleClick = (e: MouseEvent<HTMLInputElement>) => {
    onClick?.(e);
    if (!deselectable || e.defaultPrevented) return;
    // A click that selects is followed by a change event; a click on a radio
    // that was already selected is not. So no change means: clear it.
    const input = e.currentTarget;
    let changed = false;
    const onChanged = () => {
      changed = true;
    };
    input.addEventListener('change', onChanged);
    window.setTimeout(() => {
      input.removeEventListener('change', onChanged);
      if (!changed && input.checked) clear(input);
    });
  };

  return (
    <span className={cn('radio', `radio-${size}`, className)} data-mode={mode}>
      <input
        type="radio"
        className="radio-input"
        {...rest}
        onClick={handleClick}
        onKeyUp={handleKeyUp}
      />
      <span className="radio-mark" aria-hidden="true" />
    </span>
  );
}
