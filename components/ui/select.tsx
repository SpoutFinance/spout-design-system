'use client';

// Select from the Components file: "Select - Base" (Figma 383:1975, the
// closed field) and "Select - Main" (Figma 383:2200, the field with its
// menu), as one component.
//
//   options   { value, label, icon?, disabled? }[]; icon fills the design's
//             18px logo slot, such as a stock logo
//   mode      light | dark          set per select, whatever the app theme
//   states    Default, Clicked (menu open), Selected, Disabled; options show
//             a hover row and a check on the selected one
//
// Behaves like a native select, following the WAI-ARIA "select-only
// combobox" pattern: click or Enter / Space / arrows open it; arrows,
// Home and End move; Enter or Space picks; Escape or a click outside
// closes. Controlled (value + onValueChange) or not (defaultValue).
// Orca tokens, plus the outline width and dark hover from the "Pending
// design" block in styles/theme.css. Styles in styles/select.css.

import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { cn } from '@/lib/utils';

export type SelectMode = 'light' | 'dark';

export interface SelectOption {
  value: string;
  label: string;
  /** Shown in the 18px logo slot before the label. */
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** Shown while nothing is chosen. */
  placeholder?: string;
  /** Logo slot content while nothing is chosen. */
  placeholderIcon?: ReactNode;
  mode?: SelectMode;
  disabled?: boolean;
  /** Start with the menu open (for previews and docs). */
  defaultOpen?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}

export function Select({
  options,
  value,
  defaultValue = null,
  onValueChange,
  placeholder = 'Select',
  placeholderIcon,
  mode = 'light',
  disabled = false,
  defaultOpen = false,
  id,
  className,
  ...aria
}: SelectProps) {
  const [inner, setInner] = useState<string | null>(defaultValue);
  const selected = value !== undefined ? value : inner;
  const [open, setOpen] = useState(defaultOpen && !disabled);
  // Index of the highlighted option while the menu is open.
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const autoId = useId();
  const baseId = id ?? autoId;
  const listId = `${baseId}-list`;

  const current = options.find((o) => o.value === selected);
  const enabled = options
    .map((o, i) => (o.disabled ? -1 : i))
    .filter((i) => i >= 0);

  // A click outside closes the menu.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const show = (start?: number) => {
    const at = options.findIndex((o) => o.value === selected);
    setActive(start ?? (at >= 0 ? at : (enabled[0] ?? -1)));
    setOpen(true);
  };

  const choose = (i: number) => {
    const o = options[i];
    if (!o || o.disabled) return;
    if (value === undefined) setInner(o.value);
    onValueChange?.(o.value);
    setOpen(false);
    trigger.current?.focus();
  };

  const step = (dir: 1 | -1) => {
    if (!enabled.length) return;
    const pos = enabled.indexOf(active);
    const next =
      pos < 0
        ? enabled[dir === 1 ? 0 : enabled.length - 1]
        : enabled[Math.min(Math.max(pos + dir, 0), enabled.length - 1)];
    setActive(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        step(1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        step(-1);
        break;
      case 'Home':
        e.preventDefault();
        setActive(enabled[0] ?? -1);
        break;
      case 'End':
        e.preventDefault();
        setActive(enabled[enabled.length - 1] ?? -1);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        choose(active);
        break;
      case 'Escape':
        e.preventDefault();
        setOpen(false);
        break;
      case 'Tab':
        setOpen(false);
        break;
    }
  };

  return (
    <div
      ref={root}
      className={cn('select', className)}
      data-mode={mode}
      data-open={open || undefined}
    >
      <button
        ref={trigger}
        id={baseId}
        type="button"
        role="combobox"
        className="select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={
          open && active >= 0 ? `${baseId}-opt-${active}` : undefined
        }
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        {...aria}
      >
        <span className="select-value">
          {(current?.icon ?? placeholderIcon) && (
            <span className="select-logo" aria-hidden="true">
              {current?.icon ?? placeholderIcon}
            </span>
          )}
          <span className="select-text sm-font-input-l-strong">
            {current?.label ?? placeholder}
          </span>
        </span>
        <span className="select-chevron" aria-hidden="true" />
      </button>

      {open && (
        <div id={listId} role="listbox" className="select-menu" tabIndex={-1}>
          {options.map((o, i) => (
            // Options are not focusable and take no keys of their own: focus
            // stays on the combobox, which points at the highlighted option
            // with aria-activedescendant and handles the keys (WAI-ARIA
            // select-only combobox pattern).
            // biome-ignore lint/a11y/useFocusableInteractive: see above
            // biome-ignore lint/a11y/useKeyWithClickEvents: see above
            <div
              key={o.value}
              id={`${baseId}-opt-${i}`}
              role="option"
              className="select-option"
              aria-selected={o.value === selected}
              aria-disabled={o.disabled || undefined}
              data-active={i === active || undefined}
              // Keep focus on the trigger while clicking an option.
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => !o.disabled && setActive(i)}
              onClick={() => choose(i)}
            >
              <span className="select-value">
                {o.icon && (
                  <span className="select-logo" aria-hidden="true">
                    {o.icon}
                  </span>
                )}
                <span className="select-text sm-font-input-l-strong">
                  {o.label}
                </span>
              </span>
              {o.value === selected && (
                <span className="select-check" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
