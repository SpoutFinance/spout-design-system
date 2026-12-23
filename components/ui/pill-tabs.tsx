'use client';

// Pill tabs (Figma SF-Internal-Dashboard 3377:15173 desktop, 3377:15462
// mobile): pills that switch between views. One pill, or a group of two to
// four.
//
// PillTab, one pill:
//   state     default | secondary     blue, or the quiet one
//   mode      light | dark            changes the secondary pill; the default
//             one is the same in both
//   layout    web | mobile | auto     43 or 35px tall; auto (default) is mobile
//             up to 767px wide
//
// PillTabs, a group of two, three or four; one is always chosen, shown in the
// default state, and the rest are secondary:
//   tabs      { value, label }, optionally disabled or with the id of the
//             panel they show (panelId)
//   value / defaultValue / onChange   controlled or not; starts on the first
//   mode / layout                     as above; 32px apart, or 16px on mobile
//
// Pills that do not fit move to the next line, with the same spacing. On mobile
// a line holds three at most, so a fourth short pill starts the second line. Keyboard: Tab
// reaches the chosen pill; arrows, Home and End move and choose. Styles in
// styles/pill-tabs.css.

import {
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { cn } from '@/lib/utils';

export type PillTabsMode = 'light' | 'dark';
export type PillTabsLayout = 'web' | 'mobile' | 'auto';

export type PillTabState = 'default' | 'secondary';

const TYPE: Record<PillTabsLayout, string> = {
  web: 'pending-font-nav-pill-l',
  mobile: 'pending-font-nav-pill-m',
  auto: 'pending-font-pill-tabs-auto',
};

export interface PillTabProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  state?: PillTabState;
  mode?: PillTabsMode;
  layout?: PillTabsLayout;
}

export function PillTab({
  state = 'default',
  mode = 'light',
  layout = 'auto',
  type = 'button',
  className,
  ...rest
}: PillTabProps) {
  return (
    <button
      type={type}
      className={cn('pill-tab', TYPE[layout], className)}
      data-state={state}
      data-mode={mode}
      data-layout={layout}
      {...rest}
    />
  );
}

export interface PillTabItem {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  /** Id of the panel this pill shows, for screen readers. */
  panelId?: string;
}

// useLayoutEffect warns when rendered on the server, where it does nothing.
const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** A group holds two, three or four pills. */
export type PillTabItems =
  | readonly [PillTabItem, PillTabItem]
  | readonly [PillTabItem, PillTabItem, PillTabItem]
  | readonly [PillTabItem, PillTabItem, PillTabItem, PillTabItem];

export interface PillTabsProps {
  tabs: PillTabItems;
  /** Names the row for screen readers, e.g. "Portfolio views". */
  'aria-label': string;
  /** The chosen pill. Leave it out to let the row keep track itself. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  mode?: PillTabsMode;
  layout?: PillTabsLayout;
  className?: string;
}

export function PillTabs({
  tabs,
  'aria-label': ariaLabel,
  value,
  defaultValue,
  onChange,
  mode = 'light',
  layout = 'auto',
  className,
}: PillTabsProps) {
  const [inner, setInner] = useState(defaultValue);
  const row = useRef<HTMLDivElement>(null);
  const items: readonly PillTabItem[] = tabs;
  const enabled = items.filter((t) => !t.disabled);
  const wanted = value ?? inner;
  // Always one chosen, even if the wanted pill is not in the row.
  const current = items.some((t) => t.value === wanted)
    ? wanted
    : enabled[0]?.value;

  // Mobile: three pills to a line at most. Only four short ones can break
  // that, so look at where the fourth landed and mark the row if it is still
  // on the first line; the styles then push it down.
  useIsomorphicLayoutEffect(() => {
    const el = row.current;
    if (!el || tabs.length < 4 || layout === 'web') return;
    const check = () => {
      el.removeAttribute('data-full-line');
      const [first, , , fourth] = Array.from(el.children) as HTMLElement[];
      const mobile =
        layout === 'mobile' || window.matchMedia('(max-width: 767px)').matches;
      if (mobile && first.offsetTop === fourth.offsetTop)
        el.setAttribute('data-full-line', '');
    };
    check();
    // Again when the row or a pill changes width, such as a rotated phone.
    const observer = new ResizeObserver(check);
    observer.observe(el);
    for (const pill of el.children) observer.observe(pill);
    return () => {
      observer.disconnect();
      el.removeAttribute('data-full-line');
    };
  }, [tabs, layout]);

  const choose = (next: string) => {
    if (next === current) return;
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const focused = (e.target as HTMLElement).dataset.value;
    const at = enabled.findIndex((t) => t.value === focused);
    if (at < 0) return;
    const last = enabled.length - 1;
    const to = {
      ArrowRight: at === last ? 0 : at + 1,
      ArrowLeft: at === 0 ? last : at - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = enabled[to].value;
    choose(next);
    row.current
      ?.querySelector<HTMLElement>(`[data-value="${CSS.escape(next)}"]`)
      ?.focus();
  };

  return (
    <div
      ref={row}
      role="tablist"
      aria-label={ariaLabel}
      className={cn('pill-tabs', className)}
      data-layout={layout}
      onKeyDown={onKeyDown}
    >
      {items.map((tab) => (
        <PillTab
          key={tab.value}
          role="tab"
          state={tab.value === current ? 'default' : 'secondary'}
          mode={mode}
          layout={layout}
          data-value={tab.value}
          aria-selected={tab.value === current}
          aria-controls={tab.panelId}
          tabIndex={tab.value === current ? 0 : -1}
          disabled={tab.disabled}
          onClick={() => choose(tab.value)}
        >
          {tab.label}
        </PillTab>
      ))}
    </div>
  );
}
