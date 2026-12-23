'use client';

// Dropdown from the Components file (Figma 471:7484): a "more" (•••) button
// that opens the select's menu, for actions or for choosing one of a few.
//
//   items    { label, selected?, icon?, onSelect, disabled? }[]; selected
//            shows the check, icon fills an 18px slot before the label
//   mode     light | dark       set per dropdown, whatever the app theme
//   states   Default, Hover, Pressed (menu open); menu rows have a hover row
//
// Follows the WAI-ARIA menu button pattern: click or Enter / Space / Down
// opens the menu and focuses the first item (Up: the last); arrows, Home and
// End move; Enter or Space runs the item; Escape closes and returns focus to
// the button; Tab or a click outside closes. The menu looks and moves like
// the select's, which follows spout-client-web. Orca tokens, plus sizes,
// shadow and motion from the "Pending design" block in styles/theme.css.
// Styles in styles/dropdown.css.

import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { cn } from '@/lib/utils';

export type DropdownMode = 'light' | 'dark';

export interface DropdownItem {
  label: string;
  /** For menus that choose one of a few: true shows the check. Leave it out
      of every item in a menu of actions. */
  selected?: boolean;
  /** Shown in the 18px slot before the label. */
  icon?: ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
}

export interface DropdownProps {
  items: DropdownItem[];
  mode?: DropdownMode;
  /** Accessible name of the ••• button. */
  label?: string;
  /** Start with the menu open (for previews and docs). */
  defaultOpen?: boolean;
  className?: string;
}

export function Dropdown({
  items,
  mode = 'light',
  label = 'More options',
  defaultOpen = false,
  className,
}: DropdownProps) {
  const [open, setOpen] = useState(defaultOpen);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // Item to focus once the menu has rendered.
  const [focusAt, setFocusAt] = useState<number | null>(null);
  const menuId = useId();

  const enabled = items
    .map((it, i) => (it.disabled ? -1 : i))
    .filter((i) => i >= 0);
  // A menu of choices, not actions; the keyboard starts at the chosen one.
  const choices = items.some((it) => it.selected !== undefined);
  const first = enabled.find((i) => items[i].selected) ?? enabled[0];

  useEffect(() => {
    if (open && focusAt !== null) {
      itemRefs.current[focusAt]?.focus();
      setFocusAt(null);
    }
  }, [open, focusAt]);

  // A click outside closes the menu.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const openAt = (i: number | undefined) => {
    setOpen(true);
    setFocusAt(i ?? null);
  };

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };

  const onButtonKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openAt(first);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      openAt(enabled[enabled.length - 1]);
    }
  };

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = enabled.indexOf(
      itemRefs.current.indexOf(document.activeElement as HTMLButtonElement),
    );
    const focus = (i: number | undefined) =>
      i !== undefined && itemRefs.current[i]?.focus();
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        focus(enabled[(at + 1) % enabled.length]);
        break;
      case 'ArrowUp':
        e.preventDefault();
        focus(enabled[(at - 1 + enabled.length) % enabled.length]);
        break;
      case 'Home':
        e.preventDefault();
        focus(enabled[0]);
        break;
      case 'End':
        e.preventDefault();
        focus(enabled[enabled.length - 1]);
        break;
      case 'Escape':
        e.preventDefault();
        close(true);
        break;
      case 'Tab':
        close(false);
        break;
    }
  };

  return (
    <div
      ref={root}
      className={cn('dropdown', className)}
      data-mode={mode}
      data-open={open || undefined}
    >
      <button
        ref={button}
        type="button"
        className="dropdown-button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? close(false) : openAt(undefined))}
        onKeyDown={onButtonKey}
      >
        <span className="dropdown-dots" aria-hidden="true" />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          className="dropdown-menu"
          onKeyDown={onMenuKey}
        >
          {items.map((it, i) => (
            <button
              key={it.label}
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              type="button"
              {...(choices
                ? { role: 'menuitemradio', 'aria-checked': !!it.selected }
                : { role: 'menuitem' })}
              className="dropdown-item"
              disabled={it.disabled}
              tabIndex={-1}
              onClick={() => {
                it.onSelect?.();
                close(true);
              }}
            >
              {it.icon && (
                <span className="dropdown-item-icon" aria-hidden="true">
                  {it.icon}
                </span>
              )}
              <span className="dropdown-item-label sm-font-label-m-strong">
                {it.label}
              </span>
              {it.selected && (
                <span className="dropdown-check" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
