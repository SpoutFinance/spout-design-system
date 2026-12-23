'use client';

// Search bar from the Components file (Figma 361:2235): a rounded search
// field with a leading search icon and a clear button.
//
//   mode     light | dark      set per field, whatever the app theme
//   states   Default: placeholder showing.
//            Pressed: the field is focused or has text; it takes the darker
//            fill, the stronger icon, and shows the clear button once there
//            is text to clear.
//
// A real <input type="search">: works controlled (value + onValueChange) or
// uncontrolled (defaultValue). Orca tokens, plus the outline width and pill
// corners from the "Pending design" block in styles/theme.css. Styles in
// styles/search-bar.css.

import {
  type ChangeEvent,
  type InputHTMLAttributes,
  useRef,
  useState,
} from 'react';
import { cn } from '@/lib/utils';

export type SearchBarMode = 'light' | 'dark';

export interface SearchBarProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'size' | 'value' | 'defaultValue'
  > {
  mode?: SearchBarMode;
  value?: string;
  defaultValue?: string;
  /** Called with the new text on every change, including a clear. */
  onValueChange?: (value: string) => void;
  /** Accessible name of the clear button. */
  clearLabel?: string;
}

export function SearchBar({
  mode = 'light',
  value,
  defaultValue = '',
  onValueChange,
  onChange,
  placeholder = 'Search',
  clearLabel = 'Clear search',
  className,
  ...rest
}: SearchBarProps) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const text = controlled ? value : inner;
  const input = useRef<HTMLInputElement>(null);

  const update = (next: string) => {
    if (!controlled) setInner(next);
    onValueChange?.(next);
  };

  return (
    // A label, so a click anywhere on the bar puts the cursor in the field.
    <label
      className={cn('search-bar', className)}
      data-mode={mode}
      data-filled={text !== '' || undefined}
    >
      <span className="search-bar-icon" aria-hidden="true" />
      <input
        ref={input}
        type="search"
        className="search-bar-input sm-font-input-s"
        placeholder={placeholder}
        aria-label={rest['aria-label'] ?? placeholder}
        value={text}
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          onChange?.(e);
          update(e.target.value);
        }}
        {...rest}
      />
      {text !== '' && (
        <button
          type="button"
          className="search-bar-clear"
          aria-label={clearLabel}
          onClick={() => {
            update('');
            input.current?.focus();
          }}
        />
      )}
    </label>
  );
}
