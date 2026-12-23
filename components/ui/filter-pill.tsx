'use client';

// Filter and sort pills, taken from spout-client-web (its FilterPill and
// FilterMenu on Buy, Borrow and Portfolio).
//
//   FilterPill   reads the chosen option: "All Types", then "Stocks"
//                with `checkboxes`, any number: "Stocks +1"
//   FilterGroup  two to four filter pills in a row; each keeps its own choice,
//                and has checkboxes or not
//   SortPill     always reads "Sort"; a tick follows it once anything but
//                the default sort is chosen. Always a single pill, on its own
//                or beside a filter or a filter group
//   mode         light | dark      set per pill, whatever the app theme
//   layout       auto | web | mobile   38px tall on the web, 32px on mobile,
//                where `onMobilePress` opens the page's own bottom sheet
//                instead of the menu
//
// All open a menu of { value, label } options with a tick on the chosen one,
// or a Checkbox on each. Click or Enter / Space / arrows open it; arrows, Home and End move;
// Enter or Space picks or ticks; Escape or a click outside closes. Controlled (value +
// onValueChange) or not (defaultValue). Orca tokens, plus the sizes in the
// "Pending design" block in styles/theme.css. Styles in styles/filter-pill.css.

import {
  type KeyboardEvent,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { cn } from '@/lib/utils';
import { Checkbox } from './checkbox';

export type FilterPillMode = 'light' | 'dark';
export type FilterPillLayout = 'web' | 'mobile' | 'auto';

export interface FilterPillOption {
  value: string;
  label: string;
}

/** One option at a time, or any number of them with checkboxes. */
type FilterChoice =
  | {
      checkboxes?: false;
      value?: string;
      /** Defaults to the first option. */
      defaultValue?: string;
      onValueChange?: (value: string) => void;
    }
  | {
      /** Show a checkbox on every option. The menu stays open while ticking. */
      checkboxes: true;
      value?: string[];
      /** Defaults to none. */
      defaultValue?: string[];
      onValueChange?: (value: string[]) => void;
    };

interface PillBase {
  /** What the pill filters by, such as "Type". Read out by screen readers;
      also shown while no option is chosen. */
  label: string;
  options: FilterPillOption[];
  /** The pill edge the menu lines up with. It swaps, or the
      menu slides across, if part of the menu would be cut off. */
  align?: 'left' | 'right';
  /** On mobile the options open in a sheet from the bottom, which belongs to
      the page: open it here. The menu is then for the web only. */
  onMobilePress?: () => void;
}

interface PillLook {
  mode?: FilterPillMode;
  /** 38px tall on the web, 32px on mobile. `auto` is mobile up to 767px. */
  layout?: FilterPillLayout;
  /** Start with the menu open (for previews and docs). */
  defaultOpen?: boolean;
  className?: string;
}

/** One pill of a FilterGroup: a FilterPill's own settings. */
export type FilterGroupItem = PillBase & FilterChoice;

export type FilterPillProps = FilterGroupItem & PillLook;

export interface SortPillProps extends Omit<PillBase, 'label'>, PillLook {
  label?: string;
  value?: string;
  /** Defaults to `defaultSort`. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The sort that shows no tick. Defaults to the first option. */
  defaultSort?: string;
}

const list = (value?: string) => (value === undefined ? undefined : [value]);

export function FilterPill(props: FilterPillProps) {
  const { label, options, align, onMobilePress } = props;
  const { mode, layout, defaultOpen, className } = props;
  const shared = {
    label,
    options,
    align,
    onMobilePress,
    mode,
    layout,
    defaultOpen,
    className,
  };
  if (props.checkboxes)
    return (
      <MenuPill
        // Its own key, so turning checkboxes on or off starts afresh.
        key="checkboxes"
        {...shared}
        multiple
        values={props.value}
        defaultValues={props.defaultValue ?? []}
        onChange={props.onValueChange}
      />
    );
  return (
    <MenuPill
      {...shared}
      values={list(props.value)}
      defaultValues={list(props.defaultValue ?? options[0]?.value) ?? []}
      onChange={([v]) => props.onValueChange?.(v)}
    />
  );
}

export function SortPill({
  label = 'Sort',
  value,
  defaultValue,
  onValueChange,
  defaultSort,
  ...rest
}: SortPillProps) {
  const unsorted = defaultSort ?? rest.options[0]?.value;
  return (
    <MenuPill
      {...rest}
      label={label}
      values={list(value)}
      defaultValues={list(defaultValue ?? unsorted) ?? []}
      onChange={([v]) => onValueChange?.(v)}
      unsorted={unsorted}
    />
  );
}

/** Two to four filters; one alone is a FilterPill. */
export type FilterGroupItems =
  | readonly [FilterGroupItem, FilterGroupItem]
  | readonly [FilterGroupItem, FilterGroupItem, FilterGroupItem]
  | readonly [
      FilterGroupItem,
      FilterGroupItem,
      FilterGroupItem,
      FilterGroupItem,
    ];

export interface FilterGroupProps {
  /** Each needs its own `label`. */
  filters: FilterGroupItems;
  /** Names the row for screen readers. */
  'aria-label'?: string;
  mode?: FilterPillMode;
  layout?: FilterPillLayout;
  className?: string;
}

export function FilterGroup({
  filters,
  mode = 'light',
  layout = 'auto',
  className,
  'aria-label': ariaLabel = 'Filters',
}: FilterGroupProps) {
  return (
    <fieldset aria-label={ariaLabel} className={cn('filter-group', className)}>
      {filters.map((f) => (
        <FilterPill key={f.label} {...f} mode={mode} layout={layout} />
      ))}
    </fieldset>
  );
}

const MOBILE_QUERY = '(max-width: 767px)';

function useIsMobile() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(MOBILE_QUERY);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}

/** Left and right edges of what can be seen around an element: the window,
    less anything a scrolling or clipping parent hides. */
function visibleArea(el: HTMLElement) {
  let left = 0;
  let right = document.documentElement.clientWidth;
  for (let p = el.parentElement; p; p = p.parentElement) {
    if (getComputedStyle(p).overflowX === 'visible') continue;
    const box = p.getBoundingClientRect();
    left = Math.max(left, box.left);
    right = Math.min(right, box.right);
  }
  return { left, right };
}

function MenuPill({
  label,
  options,
  values,
  defaultValues,
  onChange,
  multiple = false,
  mode = 'light',
  layout = 'auto',
  align = 'right',
  onMobilePress,
  defaultOpen = false,
  className,
  unsorted,
}: PillBase &
  PillLook & {
    values?: string[];
    defaultValues: string[];
    onChange?: (values: string[]) => void;
    multiple?: boolean;
    /** Set by SortPill: keep the label, and tick any other value. */
    unsorted?: string;
  }) {
  const [inner, setInner] = useState(defaultValues);
  const selected = values ?? inner;
  const [open, setOpen] = useState(defaultOpen);
  // Index of the highlighted option while the menu is open.
  const [active, setActive] = useState(-1);
  const [side, setSide] = useState(align);
  const [shift, setShift] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const baseId = useId();

  const isMobile = useIsMobile();
  // Pressing the pill opens the page's sheet instead of the menu.
  const sheet =
    !!onMobilePress && (layout === 'mobile' || (layout === 'auto' && isMobile));

  const picked = options.filter((o) => selected.includes(o.value));
  const chosen = picked[0] ? options.indexOf(picked[0]) : -1;
  // "Filter 1", or "Filter 1 +2" when more are ticked.
  const more = picked.length > 1 ? ` +${picked.length - 1}` : '';
  const text = picked[0] ? picked[0].label + more : label;
  const isSort = unsorted !== undefined;
  const last = options.length - 1;

  // A click outside closes the menu.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  // Keep the whole menu in view: line up with the pill's other edge if that
  // fits better, then slide it in from the side for whatever is still cut off.
  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      if (!root.current || !menu.current) return;
      const pill = root.current.getBoundingClientRect();
      const width = menu.current.offsetWidth;
      const area = visibleArea(root.current);
      const at = { left: pill.left, right: pill.right - width };
      const cutOff = (x: number) =>
        Math.max(area.left - x, 0) + Math.max(x + width - area.right, 0);
      const other = align === 'right' ? 'left' : 'right';
      const next = cutOff(at[other]) < cutOff(at[align]) ? other : align;
      const x = Math.max(Math.min(at[next], area.right - width), area.left);
      setSide(next);
      setShift(x - at[next]);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [open, align]);

  // A long menu scrolls to keep the keyboard's row in view.
  useEffect(() => {
    if (open && active >= 0)
      document
        .getElementById(`${baseId}-opt-${active}`)
        ?.scrollIntoView({ block: 'nearest' });
  }, [open, active, baseId]);

  // Opened with a pointer, no row is highlighted until one is hovered.
  const show = (keyboard: boolean) => {
    setActive(keyboard ? Math.max(chosen, 0) : -1);
    setOpen(true);
  };

  const choose = (i: number) => {
    const o = options[i];
    if (!o) return;
    let next = [o.value];
    if (multiple)
      // Kept in the menu's order, whatever order they are ticked in.
      next = options
        .map((x) => x.value)
        .filter((v) => selected.includes(v) !== (v === o.value));
    if (values === undefined) setInner(next);
    onChange?.(next);
    if (!multiple) setOpen(false);
    trigger.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Tab') return setOpen(false);
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        show(true);
      }
      return;
    }
    const from = active < 0 ? Math.max(chosen, 0) : active;
    const moves: Record<string, number> = {
      ArrowDown: active < 0 ? from : Math.min(from + 1, last),
      ArrowUp: active < 0 ? from : Math.max(from - 1, 0),
      Home: 0,
      End: last,
    };
    if (e.key in moves) setActive(moves[e.key]);
    else if (e.key === 'Enter' || e.key === ' ') choose(active);
    else if (e.key === 'Escape') setOpen(false);
    else return;
    e.preventDefault();
  };

  // A plain button for the sheet, or a combobox for the menu.
  const popup = sheet
    ? ({ 'aria-haspopup': 'dialog' } as const)
    : ({
        role: 'combobox',
        'aria-haspopup': 'listbox',
        'aria-expanded': open,
        'aria-controls': `${baseId}-list`,
        'aria-activedescendant':
          open && active >= 0 ? `${baseId}-opt-${active}` : undefined,
        onKeyDown,
      } as const);

  return (
    <div
      ref={root}
      className={cn('filter-pill', className)}
      data-mode={mode}
      data-layout={layout}
      data-open={open || undefined}
      data-align={side}
    >
      <button
        ref={trigger}
        type="button"
        className="filter-pill-trigger"
        aria-label={
          picked[0]
            ? `${label}: ${picked.map((o) => o.label).join(', ')}`
            : label
        }
        {...popup}
        onClick={() => {
          if (sheet) onMobilePress?.();
          else if (open) setOpen(false);
          else show(false);
        }}
      >
        <span className="sm-font-cta-m">{isSort ? label : text}</span>
        {isSort && selected[0] !== unsorted && (
          <span
            className="filter-pill-check filter-pill-applied"
            aria-hidden="true"
          />
        )}
        <span className="filter-pill-chevron" aria-hidden="true" />
      </button>

      {open && !sheet && (
        <div
          ref={menu}
          id={`${baseId}-list`}
          role="listbox"
          aria-label={label}
          aria-multiselectable={multiple || undefined}
          className="filter-pill-menu"
          style={{ translate: `${shift}px` }}
          tabIndex={-1}
          onMouseLeave={() => setActive(-1)}
        >
          {options.map((o, i) => (
            // Focus stays on the pill, which points at the highlighted option
            // with aria-activedescendant and handles the keys (WAI-ARIA
            // select-only combobox pattern).
            // biome-ignore lint/a11y/useFocusableInteractive: see above
            // biome-ignore lint/a11y/useKeyWithClickEvents: see above
            <div
              key={o.value}
              id={`${baseId}-opt-${i}`}
              role="option"
              className="filter-pill-option sm-font-label-l-strong"
              aria-selected={selected.includes(o.value)}
              data-active={i === active || undefined}
              // Keep focus on the pill while clicking an option.
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(i)}
            >
              {multiple && (
                // Shows the state only: the option takes the clicks and is
                // what screen readers announce.
                <Checkbox
                  className="filter-pill-checkbox"
                  mode={mode}
                  checked={selected.includes(o.value)}
                  readOnly
                  tabIndex={-1}
                  aria-hidden="true"
                />
              )}
              <span className="filter-pill-label">{o.label}</span>
              {!multiple && selected.includes(o.value) && (
                <span className="filter-pill-check" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
