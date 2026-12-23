'use client';

// Story registry for the workbench (app/workbench.tsx). Each component lists its
// stories; a story renders a fixed example, and the Playground story is
// driven by the Controls panel. Add a component by adding an entry here.

import { useTheme } from 'next-themes';
import {
  type ReactNode,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  Badge,
  type BadgeMode,
  type BadgeShape,
  type BadgeType,
} from '@/components/ui/badge';
import {
  Banner,
  type BannerMode,
  type BannerType,
} from '@/components/ui/banner';
import { ButtonDock, type ButtonDockMode } from '@/components/ui/button-dock';
import {
  Callout,
  type CalloutMode,
  type CalloutSize,
  type CalloutType,
} from '@/components/ui/callout';
import {
  Checkbox,
  type CheckboxMode,
  type CheckboxSize,
} from '@/components/ui/checkbox';
import {
  CtaButton,
  type CtaIntent,
  type CtaKind,
  type CtaSize,
} from '@/components/ui/cta-button';
import { Dropdown, type DropdownMode } from '@/components/ui/dropdown';
import {
  FilterGroup,
  type FilterGroupItem,
  type FilterGroupItems,
  FilterPill,
  type FilterPillLayout,
  type FilterPillMode,
  SortPill,
} from '@/components/ui/filter-pill';
import {
  InputField,
  type InputFieldFormat,
  type InputFieldMode,
  type InputFieldStatus,
} from '@/components/ui/input-field';
import {
  Modal,
  ModalCard,
  type ModalLayout,
  type ModalMode,
} from '@/components/ui/modal';
import {
  NavPill,
  type NavPillKind,
  type NavPillSize,
} from '@/components/ui/nav-pill';
import {
  PillTab,
  type PillTabItem,
  type PillTabItems,
  type PillTabState,
  PillTabs,
  type PillTabsLayout,
  type PillTabsMode,
} from '@/components/ui/pill-tabs';
import {
  RadioButton,
  type RadioMode,
  type RadioSize,
} from '@/components/ui/radio-button';
import { SearchBar, type SearchBarMode } from '@/components/ui/search-bar';
import { Select, type SelectMode } from '@/components/ui/select';
import { Switch, type SwitchMode } from '@/components/ui/switch';
import { Toast, type ToastMode, type ToastType } from '@/components/ui/toast';
import { FOUNDATION_STORIES as F } from './foundations';

/** Placeholder icon for the button's leading / trailing slot. */
export function PlusIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M8 3v10M3 8h10"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export type ButtonArgs = {
  label: string;
  kind: CtaKind;
  intent: CtaIntent;
  size: CtaSize;
  icon: 'none' | 'leading' | 'trailing';
  state: 'default' | 'disabled' | 'loading';
  fullWidth: boolean;
};

export const DEFAULT_BUTTON_ARGS: ButtonArgs = {
  label: 'Button',
  kind: 'primary',
  intent: 'brand',
  size: 'lg',
  icon: 'none',
  state: 'default',
  fullWidth: false,
};

/** One configured button, also used by the Playground. */
export function renderButton(
  a: ButtonArgs,
  onClick?: (label: string) => void,
): ReactNode {
  return (
    <CtaButton
      kind={a.kind}
      intent={a.intent}
      size={a.size}
      fullWidth={a.fullWidth}
      disabled={a.state === 'disabled'}
      loading={a.state === 'loading'}
      leadingIcon={a.icon === 'leading' ? <PlusIcon /> : undefined}
      trailingIcon={a.icon === 'trailing' ? <PlusIcon /> : undefined}
      onClick={() => onClick?.(a.label)}
    >
      {a.label}
    </CtaButton>
  );
}

/** JSX for the current args, for the Code panel. Defaults are left out. */
export function buttonCode(a: ButtonArgs): string {
  const props: string[] = [];
  if (a.kind !== 'primary') props.push(`kind="${a.kind}"`);
  if (a.intent !== 'brand') props.push(`intent="${a.intent}"`);
  if (a.size !== 'lg') props.push(`size="${a.size}"`);
  if (a.icon === 'leading') props.push('leadingIcon={<Icon />}');
  if (a.icon === 'trailing') props.push('trailingIcon={<Icon />}');
  if (a.state === 'disabled') props.push('disabled');
  if (a.state === 'loading') props.push('loading');
  if (a.fullWidth) props.push('fullWidth');
  const open = props.length
    ? `<CtaButton\n  ${props.join('\n  ')}\n>`
    : '<CtaButton>';
  return `import { CtaButton } from '@/components/ui/cta-button';\n\n${open}\n  ${a.label}\n</CtaButton>`;
}

/** Playground settings: string or on / off values, keyed by control. */
export type Args = Record<string, string | boolean>;

/** One control in the Controls panel. */
export type Field = {
  key: string;
  label: string;
  /** Hides the control when it does not apply to the current args. */
  when?: (args: Args) => boolean;
} & (
  | { type: 'text' }
  | { type: 'toggle' }
  | { type: 'select'; options: { value: string; label: string }[] }
);

/** What a component's Playground story, Controls and Code panels need. */
export interface Playground {
  defaults: Args;
  fields: Field[];
  render: (args: Args, onClick: (label: string) => void) => ReactNode;
  /** JSX for the current args, for the Code panel. */
  code: (args: Args) => string;
  /** A note under the controls for the current args, if any. */
  hint?: (args: Args) => string | undefined;
  /** Fixed canvas width for the current args, if any. */
  canvasWidth?: (args: Args) => string | undefined;
}

export interface Story {
  id: string;
  name: string;
  /** Free-form example; omitted for the Playground, which reads Controls. */
  render?: (onClick: (label: string) => void) => ReactNode;
  /** Arguments the Controls panel starts from when this story is opened. */
  args?: Args;
  /** Shown above the canvas. */
  description?: string;
}

export interface ComponentEntry {
  id: string;
  name: string;
  group: string;
  figma?: string;
  /** Documentation pages (Foundations): no Playground, Controls or Code. */
  docs?: boolean;
  playground?: Playground;
  /** Lay stories out across the canvas's full width (full-width components). */
  fullWidth?: boolean;
  stories: Story[];
}

const SIZE_OPTIONS = [
  { value: 'lg', label: 'Large' },
  { value: 'md', label: 'Medium' },
  { value: 'sm', label: 'Small' },
];

const BUTTON_PLAYGROUND: Playground = {
  defaults: DEFAULT_BUTTON_ARGS,
  fields: [
    { key: 'label', label: 'Label', type: 'text' },
    {
      key: 'kind',
      label: 'Type',
      type: 'select',
      options: [
        { value: 'primary', label: 'Primary' },
        { value: 'secondary', label: 'Secondary' },
      ],
    },
    {
      key: 'intent',
      label: 'Intent',
      type: 'select',
      options: [
        { value: 'brand', label: 'Brand' },
        { value: 'buy', label: 'Buy' },
        { value: 'sell', label: 'Sell' },
      ],
    },
    { key: 'size', label: 'Size', type: 'select', options: SIZE_OPTIONS },
    {
      key: 'icon',
      label: 'Icon',
      type: 'select',
      options: [
        { value: 'none', label: 'None' },
        { value: 'leading', label: 'Leading' },
        { value: 'trailing', label: 'Trailing' },
      ],
    },
    {
      key: 'state',
      label: 'State',
      type: 'select',
      options: [
        { value: 'default', label: 'Default' },
        { value: 'loading', label: 'Loading' },
        { value: 'disabled', label: 'Disabled' },
      ],
    },
    { key: 'fullWidth', label: 'Full width', type: 'toggle' },
  ],
  render: (a, c) => renderButton(a as ButtonArgs, c),
  code: (a) => buttonCode(a as ButtonArgs),
  hint: (a) =>
    a.kind === 'secondary' && a.intent !== 'brand'
      ? 'The design has Secondary in Brand only; Buy and Sell fall back to the Secondary grey.'
      : undefined,
  canvasWidth: (a) => (a.fullWidth ? '360px' : undefined),
};

// ── Button dock ─────────────────────────────────────────────────────────────

export type DockArgs = {
  layout: 'single' | 'double';
  size: CtaSize;
  mode: ButtonDockMode;
  background: boolean;
  primaryLabel: string;
  secondaryLabel: string;
};

const DEFAULT_DOCK_ARGS: DockArgs = {
  layout: 'single',
  size: 'lg',
  mode: 'dark',
  background: true,
  primaryLabel: 'Button',
  secondaryLabel: 'Button',
};

/** The Figma frames are 402px wide, a phone's width. */
const DOCK_FRAME = '402px';

function renderDock(a: DockArgs, onClick?: (label: string) => void) {
  return (
    <div style={{ width: DOCK_FRAME }}>
      <ButtonDock
        size={a.size}
        mode={a.mode}
        background={a.background}
        primary={{
          label: a.primaryLabel,
          onClick: () => onClick?.(a.primaryLabel),
        }}
        secondary={
          a.layout === 'double'
            ? {
                label: a.secondaryLabel,
                onClick: () => onClick?.(a.secondaryLabel),
              }
            : undefined
        }
      />
    </div>
  );
}

function dockCode(a: DockArgs): string {
  const props: string[] = [];
  if (a.size !== 'lg') props.push(`size="${a.size}"`);
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  if (!a.background) props.push('background={false}');
  props.push(`primary={{ label: '${a.primaryLabel}', onClick: onPrimary }}`);
  if (a.layout === 'double') {
    props.push(
      `secondary={{ label: '${a.secondaryLabel}', onClick: onSecondary }}`,
    );
  }
  return `import { ButtonDock } from '@/components/ui/button-dock';\n\n<ButtonDock\n  ${props.join('\n  ')}\n/>`;
}

const DOCK_PLAYGROUND: Playground = {
  defaults: DEFAULT_DOCK_ARGS,
  fields: [
    {
      key: 'layout',
      label: 'Layout',
      type: 'select',
      options: [
        { value: 'single', label: 'Single' },
        { value: 'double', label: 'Double' },
      ],
    },
    { key: 'size', label: 'Size', type: 'select', options: SIZE_OPTIONS },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    { key: 'background', label: 'Background', type: 'toggle' },
    { key: 'primaryLabel', label: 'Primary label', type: 'text' },
    { key: 'secondaryLabel', label: 'Secondary label', type: 'text' },
  ],
  render: (a, c) => renderDock(a as DockArgs, c),
  code: (a) => dockCode(a as DockArgs),
  hint: (a) =>
    a.layout === 'single'
      ? 'The secondary label shows in the Double layout.'
      : undefined,
};

// ── Badge ───────────────────────────────────────────────────────────────────

export type BadgeArgs = {
  label: string;
  type: BadgeType;
  mode: BadgeMode;
  shape: BadgeShape;
  icon: boolean;
};

const DEFAULT_BADGE_ARGS: BadgeArgs = {
  label: 'Badge',
  type: 'positive',
  mode: 'dark',
  shape: 'rounded',
  icon: false,
};

const BADGE_TYPES: { value: BadgeType; label: string }[] = [
  { value: 'positive', label: 'Positive' },
  { value: 'caution', label: 'Caution' },
  { value: 'informative', label: 'Informative' },
  { value: 'negative', label: 'Negative' },
  { value: 'neutral', label: 'Neutral' },
];

function badgeCode(a: BadgeArgs): string {
  const props: string[] = [];
  if (a.type !== 'positive') props.push(`type="${a.type}"`);
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  if (a.shape !== 'rounded') props.push(`shape="${a.shape}"`);
  if (a.icon) props.push('icon');
  const open = props.length ? `<Badge ${props.join(' ')}>` : '<Badge>';
  return `import { Badge } from '@/components/ui/badge';\n\n${open}${a.label}</Badge>`;
}

const BADGE_PLAYGROUND: Playground = {
  defaults: DEFAULT_BADGE_ARGS,
  fields: [
    { key: 'label', label: 'Label', type: 'text' },
    { key: 'type', label: 'Type', type: 'select', options: BADGE_TYPES },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    {
      key: 'shape',
      label: 'Shape',
      type: 'select',
      options: [
        { value: 'rounded', label: 'Rounded' },
        { value: 'square', label: 'Square' },
      ],
    },
    { key: 'icon', label: 'Icon', type: 'toggle' },
  ],
  render: (a) => {
    const b = a as BadgeArgs;
    return (
      <Badge type={b.type} mode={b.mode} shape={b.shape} icon={b.icon}>
        {b.label}
      </Badge>
    );
  },
  code: (a) => badgeCode(a as BadgeArgs),
};

/** Every type in one mode, without and with the icon. */
function badgeMode(mode: BadgeMode) {
  return (
    <div className="flex flex-col" style={{ gap: '12px' }}>
      {BADGE_TYPES.map((t) => (
        <div
          key={t.value}
          className="flex items-center"
          style={{ gap: '16px' }}
        >
          <span className="dev-caption" style={{ width: '88px' }}>
            {t.label}
          </span>
          <Badge type={t.value} mode={mode}>
            Badge
          </Badge>
          <Badge type={t.value} mode={mode} icon>
            Badge
          </Badge>
        </div>
      ))}
    </div>
  );
}

/** Every type in one shape, dark then light, without and with the icon. */
function badgeShape(shape: BadgeShape) {
  return (
    <div className="flex flex-col" style={{ gap: '12px' }}>
      {BADGE_TYPES.map((t) => (
        <div
          key={t.value}
          className="flex items-center"
          style={{ gap: '16px' }}
        >
          <span className="dev-caption" style={{ width: '88px' }}>
            {t.label}
          </span>
          {(['dark', 'light'] as const).flatMap((mode) =>
            [false, true].map((icon) => (
              <Badge
                key={`${mode}-${icon}`}
                type={t.value}
                mode={mode}
                shape={shape}
                icon={icon}
              >
                Badge
              </Badge>
            )),
          )}
        </div>
      ))}
    </div>
  );
}

// ── Nav pill ─────────────────────────────────────────────────────────────────

export type PillArgs = {
  label: string;
  kind: NavPillKind;
  size: NavPillSize;
  stroke: boolean;
  fullWidth: boolean;
};

const DEFAULT_PILL_ARGS: PillArgs = {
  label: 'Nav pill',
  kind: 'primary',
  size: 'lg',
  stroke: false,
  fullWidth: false,
};

function pillCode(a: PillArgs): string {
  const props: string[] = [];
  if (a.kind !== 'primary') props.push(`kind="${a.kind}"`);
  if (a.size !== 'lg') props.push(`size="${a.size}"`);
  if (a.stroke) props.push('stroke');
  if (a.fullWidth) props.push('fullWidth');
  const open = props.length ? `<NavPill ${props.join(' ')}>` : '<NavPill>';
  return `import { NavPill } from '@/components/ui/nav-pill';\n\n${open}${a.label}</NavPill>`;
}

const PILL_PLAYGROUND: Playground = {
  defaults: DEFAULT_PILL_ARGS,
  fields: [
    { key: 'label', label: 'Label', type: 'text' },
    {
      key: 'kind',
      label: 'Type',
      type: 'select',
      options: [
        { value: 'primary', label: 'Primary' },
        { value: 'secondary', label: 'Secondary' },
        { value: 'tertiary', label: 'Tertiary' },
      ],
    },
    { key: 'size', label: 'Size', type: 'select', options: SIZE_OPTIONS },
    { key: 'stroke', label: 'Stroke', type: 'toggle' },
    { key: 'fullWidth', label: 'Full width', type: 'toggle' },
  ],
  render: (a, c) => {
    const p = a as PillArgs;
    return (
      <NavPill
        kind={p.kind}
        size={p.size}
        stroke={p.stroke}
        fullWidth={p.fullWidth}
        onClick={() => c(p.label)}
      >
        {p.label}
      </NavPill>
    );
  },
  code: (a) => pillCode(a as PillArgs),
  canvasWidth: (a) => (a.fullWidth ? '104px' : undefined),
};

/** One kind as in the Figma sheet: each size, default and hover rows,
    without and with the stroke, in 104px frames. */
function pillKind(kind: NavPillKind, onClick: (label: string) => void) {
  return (
    <div className="flex flex-col" style={{ gap: '20px' }}>
      {SIZES.map((size) => (
        <div key={size} className="flex flex-col" style={{ gap: '8px' }}>
          <span className="dev-caption">{SIZE_NAME[size]}</span>
          {(['default', 'hover'] as const).map((state) => (
            <div
              key={state}
              className="flex items-center"
              style={{ gap: '20px' }}
            >
              <span className="dev-caption" style={{ width: '56px' }}>
                {state === 'default' ? 'Default' : 'Hover'}
              </span>
              {[false, true].map((stroke) => (
                <div key={String(stroke)} style={{ width: '104px' }}>
                  <NavPill
                    kind={kind}
                    size={size}
                    stroke={stroke}
                    fullWidth
                    data-state={state === 'hover' ? 'hover' : undefined}
                    onClick={() => onClick('Nav pill')}
                  >
                    Nav pill
                  </NavPill>
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ── Pill tabs ───────────────────────────────────────────────────────────────

export type PillTabsArgs = {
  layout: Exclude<PillTabsLayout, 'auto'>;
  mode: PillTabsMode;
  group: boolean;
  state: PillTabState;
  count: '2' | '3' | '4';
  pill1: string;
  pill2: string;
  pill3: string;
  pill4: string;
};

const DEFAULT_PILL_TABS_ARGS: PillTabsArgs = {
  layout: 'web',
  mode: 'dark',
  group: false,
  state: 'default',
  count: '2',
  pill1: 'Pill 1',
  pill2: 'Pill 2',
  pill3: 'Pill 3',
  pill4: 'Pill 4',
};

function pillTabItems(a: PillTabsArgs): PillTabItem[] {
  return [a.pill1, a.pill2, a.pill3, a.pill4]
    .slice(0, Number(a.count))
    .map((label, i) => ({ value: `pill-${i + 1}`, label }));
}

function pillTabsExample(a: PillTabsArgs, onClick: (label: string) => void) {
  if (!a.group)
    return (
      <PillTab
        state={a.state}
        mode={a.mode}
        layout={a.layout}
        onClick={() => onClick(a.pill1)}
      >
        {a.pill1}
      </PillTab>
    );
  const items = pillTabItems(a);
  return (
    // Mobile: a 375px phone less Orca's 20px margins, to show the wrapping.
    <div style={{ width: a.layout === 'mobile' ? '335px' : undefined }}>
      <PillTabs
        // Start again on the first pill when the number changes.
        key={a.count}
        aria-label="Example views"
        mode={a.mode}
        layout={a.layout}
        tabs={items as unknown as PillTabItems}
        onChange={(v) => {
          const label = items.find((t) => t.value === v)?.label;
          onClick(String(label ?? v));
        }}
      />
    </div>
  );
}

/** Examples in the page's own theme: the Dark / Light theme button at the top
    switches them. */
function PillTabsInTheme({
  examples,
  onClick,
}: {
  examples: Partial<PillTabsArgs>[];
  onClick: (label: string) => void;
}) {
  const { resolvedTheme } = useTheme();
  const mode = resolvedTheme === 'light' ? 'light' : 'dark';
  return (
    <div className="flex flex-col" style={{ gap: '40px' }}>
      {examples.map((e) => (
        <div key={JSON.stringify(e)}>
          {pillTabsExample({ ...DEFAULT_PILL_TABS_ARGS, ...e, mode }, onClick)}
        </div>
      ))}
    </div>
  );
}

const PILL_GROUPS_WEB: Partial<PillTabsArgs>[] = [
  { group: true, count: '2' },
  { group: true, count: '3' },
  { group: true, count: '4' },
];

const PILL_GROUPS_MOBILE: Partial<PillTabsArgs>[] = [
  { layout: 'mobile', group: true, count: '3' },
  {
    layout: 'mobile',
    group: true,
    count: '3',
    pill1: 'Longer pill 1',
    pill2: 'Longer pill 2',
    pill3: 'Longer pill 3',
  },
  { layout: 'mobile', group: true, count: '4' },
];

function pillTabsCode(a: PillTabsArgs): string {
  const mode = a.mode === 'light' ? '' : ` mode="${a.mode}"`;
  if (!a.group) {
    const state = a.state === 'default' ? '' : ` state="${a.state}"`;
    return `import { PillTab } from '@/components/ui/pill-tabs';\n\n<PillTab${state}${mode}>${a.pill1}</PillTab>`;
  }
  const tabs = pillTabItems(a)
    .map((t) => `    { value: '${t.value}', label: '${t.label}' },`)
    .join('\n');
  return `import { PillTabs } from '@/components/ui/pill-tabs';\n\n<PillTabs\n  aria-label="Views"${mode && `\n ${mode}`}\n  tabs={[\n${tabs}\n  ]}\n  value={pill}\n  onChange={setPill}\n/>`;
}

const PILL_TABS_PLAYGROUND: Playground = {
  defaults: DEFAULT_PILL_TABS_ARGS,
  fields: [
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    {
      key: 'layout',
      label: 'Device',
      type: 'select',
      options: [
        { value: 'web', label: 'Web' },
        { value: 'mobile', label: 'Mobile' },
      ],
    },
    { key: 'group', label: 'Grouping', type: 'toggle' },
    {
      key: 'state',
      label: 'State',
      type: 'select',
      options: [
        { value: 'default', label: 'Default' },
        { value: 'secondary', label: 'Secondary' },
      ],
      when: (a) => !a.group,
    },
    {
      key: 'count',
      label: 'Pills',
      type: 'select',
      options: [
        { value: '2', label: '2' },
        { value: '3', label: '3' },
        { value: '4', label: '4' },
      ],
      when: (a) => !!a.group,
    },
    { key: 'pill1', label: 'Pill 1 text', type: 'text' },
    {
      key: 'pill2',
      label: 'Pill 2 text',
      type: 'text',
      when: (a) => !!a.group,
    },
    {
      key: 'pill3',
      label: 'Pill 3 text',
      type: 'text',
      when: (a) => !!a.group && Number(a.count) >= 3,
    },
    {
      key: 'pill4',
      label: 'Pill 4 text',
      type: 'text',
      when: (a) => !!a.group && a.count === '4',
    },
  ],
  render: (a, c) => pillTabsExample(a as PillTabsArgs, c),
  code: (a) => pillTabsCode(a as PillTabsArgs),
  hint: () => 'In code the pills pick web or mobile by screen width.',
};

// ── Callout ─────────────────────────────────────────────────────────────────

const CALLOUT_TEXT =
  "This is a callout. Use it to highlight something the reader shouldn't miss.";

export type CalloutArgs = {
  text: string;
  type: CalloutType;
  mode: CalloutMode;
  size: CalloutSize;
};

const DEFAULT_CALLOUT_ARGS: CalloutArgs = {
  text: CALLOUT_TEXT,
  type: 'success',
  mode: 'dark',
  size: 'md',
};

const CALLOUT_TYPES: { value: CalloutType; label: string }[] = [
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
  { value: 'error', label: 'Error' },
  { value: 'informative', label: 'Informative' },
  { value: 'neutral', label: 'Neutral' },
];

/** The Figma frames are 310px wide. */
const CALLOUT_FRAME = '310px';

function calloutCode(a: CalloutArgs): string {
  const props: string[] = [];
  if (a.type !== 'success') props.push(`type="${a.type}"`);
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  if (a.size !== 'md') props.push(`size="${a.size}"`);
  const open = props.length ? `<Callout ${props.join(' ')}>` : '<Callout>';
  return `import { Callout } from '@/components/ui/callout';\n\n${open}\n  ${a.text}\n</Callout>`;
}

const CALLOUT_PLAYGROUND: Playground = {
  defaults: DEFAULT_CALLOUT_ARGS,
  fields: [
    { key: 'text', label: 'Text', type: 'text' },
    { key: 'type', label: 'Type', type: 'select', options: CALLOUT_TYPES },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    {
      key: 'size',
      label: 'Size',
      type: 'select',
      options: [
        { value: 'md', label: 'Medium' },
        { value: 'sm', label: 'Small' },
      ],
    },
  ],
  render: (a) => {
    const c = a as CalloutArgs;
    return (
      <div style={{ width: CALLOUT_FRAME }}>
        <Callout type={c.type} mode={c.mode} size={c.size}>
          {c.text}
        </Callout>
      </div>
    );
  },
  code: (a) => calloutCode(a as CalloutArgs),
};

/** Every type in one size, dark and light side by side, as in Figma. */
function calloutSize(size: CalloutSize) {
  return (
    <div className="flex flex-col" style={{ gap: '16px' }}>
      {CALLOUT_TYPES.map((t) => (
        <div key={t.value} className="flex flex-col" style={{ gap: '6px' }}>
          <span className="dev-caption">{t.label}</span>
          <div className="flex flex-wrap" style={{ gap: '16px' }}>
            {(['dark', 'light'] as const).map((mode) => (
              <div key={mode} style={{ width: CALLOUT_FRAME }}>
                <Callout type={t.value} mode={mode} size={size}>
                  {CALLOUT_TEXT}
                </Callout>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Toast ───────────────────────────────────────────────────────────────────

export type ToastArgs = {
  title: string;
  description: string;
  type: ToastType;
  mode: ToastMode;
  icon: boolean;
  persistent: boolean;
};

const DEFAULT_TOAST_ARGS: ToastArgs = {
  title: 'This is a basic toast',
  description: 'This is a subheading for a toast',
  type: 'success',
  mode: 'dark',
  icon: true,
  persistent: true,
};

const TOAST_TYPES: { value: ToastType; label: string }[] = [
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
  { value: 'error', label: 'Error' },
  { value: 'informative', label: 'Informative' },
  { value: 'neutral', label: 'Neutral' },
];

/** The Figma toasts are 409px wide. */
const TOAST_FRAME = '409px';

function renderToast(a: ToastArgs, onClick?: (label: string) => void) {
  return (
    <div style={{ width: TOAST_FRAME }}>
      <Toast
        type={a.type}
        mode={a.mode}
        title={a.title}
        description={a.description || undefined}
        icon={a.icon}
        onClose={a.persistent ? () => onClick?.('Dismiss') : undefined}
      />
    </div>
  );
}

function toastCode(a: ToastArgs): string {
  const props: string[] = [];
  if (a.type !== 'success') props.push(`type="${a.type}"`);
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  props.push(`title="${a.title}"`);
  if (a.description) props.push(`description="${a.description}"`);
  if (!a.icon) props.push('icon={false}');
  if (a.persistent) props.push('onClose={dismiss}');
  return `import { Toast } from '@/components/ui/toast';\n\n<Toast\n  ${props.join('\n  ')}\n/>`;
}

const TOAST_PLAYGROUND: Playground = {
  defaults: DEFAULT_TOAST_ARGS,
  fields: [
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'description', label: 'Subheading', type: 'text' },
    { key: 'type', label: 'Type', type: 'select', options: TOAST_TYPES },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    { key: 'icon', label: 'Leading icon', type: 'toggle' },
    { key: 'persistent', label: 'Close button', type: 'toggle' },
  ],
  render: (a, c) => renderToast(a as ToastArgs, c),
  code: (a) => toastCode(a as ToastArgs),
  hint: () => 'Clear the subheading to hide it.',
};

/** The base toast's options, dark and light side by side. */
function toastBase(onClick: (label: string) => void) {
  const variants: { name: string; args: Partial<ToastArgs> }[] = [
    { name: 'Default', args: {} },
    { name: 'No subheading', args: { description: '' } },
    { name: 'No leading icon', args: { icon: false } },
    { name: 'Not persistent (no close button)', args: { persistent: false } },
  ];
  return (
    <div className="flex flex-col" style={{ gap: '20px' }}>
      {variants.map((v) => (
        <div key={v.name} className="flex flex-col" style={{ gap: '8px' }}>
          <span className="dev-caption">{v.name}</span>
          <div className="flex flex-wrap" style={{ gap: '16px' }}>
            {(['dark', 'light'] as const).map((mode) => (
              <span key={mode}>
                {renderToast(
                  { ...DEFAULT_TOAST_ARGS, ...v.args, mode },
                  onClick,
                )}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Every type in one mode, as in the Figma Toast set. */
function toastTypes(mode: ToastMode, onClick: (label: string) => void) {
  return (
    <div className="flex flex-col" style={{ gap: '16px' }}>
      {TOAST_TYPES.map((t) => (
        <div key={t.value} className="flex flex-col" style={{ gap: '6px' }}>
          <span className="dev-caption">{t.label}</span>
          {renderToast({ ...DEFAULT_TOAST_ARGS, type: t.value, mode }, onClick)}
        </div>
      ))}
    </div>
  );
}

// ── Banner ──────────────────────────────────────────────────────────────────

const BANNER_TEXT =
  '0% Interest on margin. Always, no matter the market conditions.';

export type BannerArgs = {
  text: string;
  type: BannerType;
  mode: BannerMode;
  dismissible: boolean;
};

const DEFAULT_BANNER_ARGS: BannerArgs = {
  text: BANNER_TEXT,
  type: 'default',
  mode: 'dark',
  dismissible: true,
};

const BANNER_TYPES: { value: BannerType; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'caution', label: 'Caution' },
  { value: 'positive', label: 'Positive' },
  { value: 'special', label: 'Special' },
  { value: 'informative', label: 'Informative' },
];

/** A banner across the canvas. Its partly transparent gradients show the
    canvas through them, so switch the theme to see each page colour. */
function renderBanner(a: BannerArgs, onClick?: (label: string) => void) {
  return (
    <Banner
      type={a.type}
      mode={a.mode}
      onDismiss={a.dismissible ? () => onClick?.('Dismiss') : undefined}
    >
      {a.text}
    </Banner>
  );
}

function bannerCode(a: BannerArgs): string {
  const props: string[] = [];
  if (a.type !== 'default') props.push(`type="${a.type}"`);
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  if (a.dismissible) props.push('onDismiss={dismiss}');
  const open = props.length ? `<Banner ${props.join(' ')}>` : '<Banner>';
  return `import { Banner } from '@/components/ui/banner';\n\n${open}\n  ${a.text}\n</Banner>`;
}

const BANNER_PLAYGROUND: Playground = {
  defaults: DEFAULT_BANNER_ARGS,
  fields: [
    { key: 'text', label: 'Text', type: 'text' },
    { key: 'type', label: 'Type', type: 'select', options: BANNER_TYPES },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    { key: 'dismissible', label: 'Dismissible', type: 'toggle' },
  ],
  render: (a, c) => renderBanner(a as BannerArgs, c),
  code: (a) => bannerCode(a as BannerArgs),
};

/** Every type in one mode, full width. */
function bannerMode(mode: BannerMode, onClick: (label: string) => void) {
  return (
    <div className="flex flex-col" style={{ gap: '16px', width: '100%' }}>
      {BANNER_TYPES.map((t) => (
        <div key={t.value} className="flex flex-col" style={{ gap: '6px' }}>
          <span className="dev-caption">{t.label}</span>
          {renderBanner(
            { ...DEFAULT_BANNER_ARGS, type: t.value, mode },
            onClick,
          )}
        </div>
      ))}
    </div>
  );
}

// ── Search bar ──────────────────────────────────────────────────────────────

export type SearchArgs = {
  placeholder: string;
  text: string;
  mode: SearchBarMode;
};

const DEFAULT_SEARCH_ARGS: SearchArgs = {
  placeholder: 'Search stocks',
  text: '',
  mode: 'dark',
};

/** The Figma frames are 348px wide. */
const SEARCH_FRAME = '348px';

/** The search bar on its own, straight on the canvas. */
function renderSearch(a: SearchArgs) {
  return (
    <div style={{ width: SEARCH_FRAME }}>
      <SearchBar
        // Remount when the Text control changes, so it shows that text.
        key={a.text}
        mode={a.mode}
        placeholder={a.placeholder}
        defaultValue={a.text}
      />
    </div>
  );
}

function searchCode(a: SearchArgs): string {
  const props: string[] = [];
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  props.push(`placeholder="${a.placeholder}"`);
  props.push('value={query}');
  props.push('onValueChange={setQuery}');
  return `import { SearchBar } from '@/components/ui/search-bar';\n\n<SearchBar\n  ${props.join('\n  ')}\n/>`;
}

const SEARCH_PLAYGROUND: Playground = {
  defaults: DEFAULT_SEARCH_ARGS,
  fields: [
    { key: 'placeholder', label: 'Placeholder', type: 'text' },
    { key: 'text', label: 'Text', type: 'text' },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
  ],
  render: (a) => renderSearch(a as SearchArgs),
  code: (a) => searchCode(a as SearchArgs),
  hint: () =>
    'You can also type in the field: it takes the Pressed look while focused or holding text.',
};

/** Default and Pressed in both modes, as in the Figma sheet. */
function searchStates() {
  return (
    <div className="flex flex-col" style={{ gap: '16px' }}>
      {[
        { name: 'Default', text: '' },
        { name: 'Pressed (holding text)', text: 'Search stocks' },
      ].map((s) => (
        <div key={s.name} className="flex flex-col" style={{ gap: '6px' }}>
          <span className="dev-caption">{s.name}</span>
          <div className="flex flex-wrap" style={{ gap: '16px' }}>
            {(['dark', 'light'] as const).map((mode) => (
              <span key={mode}>
                {renderSearch({ ...DEFAULT_SEARCH_ARGS, text: s.text, mode })}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Radio button ────────────────────────────────────────────────────────────

export type RadioArgs = {
  size: RadioSize;
  mode: RadioMode;
  checked: boolean;
  disabled: boolean;
};

const DEFAULT_RADIO_ARGS: RadioArgs = {
  size: 'lg',
  mode: 'dark',
  checked: false,
  disabled: false,
};

/** Components side by side, straight on the canvas with nothing behind. */
function inRow(children: ReactNode) {
  return (
    <div className="flex items-center" style={{ gap: '12px' }}>
      {children}
    </div>
  );
}

/** Labels beside a component follow the workbench theme, as the canvas does. */
const LABEL_COLOUR = 'var(--buy-text)';

function radioCode(a: RadioArgs): string {
  const props: string[] = ['name="choice"', 'value="a"'];
  if (a.size !== 'lg') props.push(`size="${a.size}"`);
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  if (a.checked) props.push('defaultChecked');
  if (a.disabled) props.push('disabled');
  props.push('aria-label="Option A"');
  return `import { RadioButton } from '@/components/ui/radio-button';\n\n<RadioButton ${props.join(' ')} />`;
}

const RADIO_PLAYGROUND: Playground = {
  defaults: DEFAULT_RADIO_ARGS,
  fields: [
    { key: 'size', label: 'Size', type: 'select', options: SIZE_OPTIONS },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    { key: 'checked', label: 'Selected', type: 'toggle' },
    { key: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  render: (a) => {
    const r = a as RadioArgs;
    return inRow(
      <RadioButton
        // Remount when Selected changes, so it starts in that state.
        key={String(r.checked)}
        size={r.size}
        mode={r.mode}
        defaultChecked={r.checked}
        disabled={r.disabled}
        aria-label="Option"
      />,
    );
  },
  code: (a) => radioCode(a as RadioArgs),
};

const RADIO_STATES = [
  { name: 'Default', checked: false, disabled: false },
  { name: 'Selected', checked: true, disabled: false },
  { name: 'Disabled', checked: true, disabled: true },
];

/** The Figma sheet: each state, every size, dark and light. */
function radioStates() {
  return (
    <div className="flex flex-col" style={{ gap: '12px' }}>
      {RADIO_STATES.map((st) => (
        <div
          key={st.name}
          className="flex items-center"
          style={{ gap: '16px' }}
        >
          <span className="dev-caption" style={{ width: '64px' }}>
            {st.name}
          </span>
          {(['dark', 'light'] as const).map((mode) => (
            <span key={mode}>
              {inRow(
                SIZES.map((size) => (
                  <RadioButton
                    key={size}
                    size={size}
                    mode={mode}
                    defaultChecked={st.checked}
                    disabled={st.disabled}
                    aria-label={`${st.name} ${SIZE_NAME[size]} ${mode}`}
                    // Separate groups, so every Selected radio stays checked.
                    name={`radio-${st.name}-${mode}-${size}`}
                  />
                )),
              )}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** A working group: one choice, with labels. */
function radioGroup(mode: RadioMode) {
  return inRow(
    <fieldset
      className="flex flex-col"
      style={{ gap: '10px', border: 0, margin: 0, padding: 0 }}
    >
      <legend
        className="sm-font-label-m-strong"
        style={{
          marginBottom: '8px',
          color: LABEL_COLOUR,
        }}
      >
        Repayment ({mode})
      </legend>
      {['Monthly', 'Quarterly', 'At maturity (unavailable)'].map((label, i) => (
        <label
          key={label}
          htmlFor={`repay-${mode}-${i}`}
          className="flex items-center sm-font-label-m"
          style={{
            gap: '8px',
            color: LABEL_COLOUR,
          }}
        >
          <RadioButton
            id={`repay-${mode}-${i}`}
            name={`repay-${mode}`}
            value={label}
            mode={mode}
            defaultChecked={i === 0}
            disabled={i === 2}
          />
          {label}
        </label>
      ))}
    </fieldset>,
  );
}

// ── Checkbox ────────────────────────────────────────────────────────────────

export type CheckboxArgs = {
  size: CheckboxSize;
  mode: CheckboxMode;
  checked: boolean;
  disabled: boolean;
};

const DEFAULT_CHECKBOX_ARGS: CheckboxArgs = {
  size: 'lg',
  mode: 'dark',
  checked: false,
  disabled: false,
};

function checkboxCode(a: CheckboxArgs): string {
  const props: string[] = [];
  if (a.size !== 'lg') props.push(`size="${a.size}"`);
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  if (a.checked) props.push('defaultChecked');
  if (a.disabled) props.push('disabled');
  props.push('aria-label="Accept terms"');
  return `import { Checkbox } from '@/components/ui/checkbox';\n\n<Checkbox ${props.join(' ')} />`;
}

const CHECKBOX_PLAYGROUND: Playground = {
  defaults: DEFAULT_CHECKBOX_ARGS,
  fields: [
    { key: 'size', label: 'Size', type: 'select', options: SIZE_OPTIONS },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    { key: 'checked', label: 'Selected', type: 'toggle' },
    { key: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  render: (a) => {
    const c = a as CheckboxArgs;
    return inRow(
      <Checkbox
        // Remount when Selected changes, so it starts in that state.
        key={String(c.checked)}
        size={c.size}
        mode={c.mode}
        defaultChecked={c.checked}
        disabled={c.disabled}
        aria-label="Option"
      />,
    );
  },
  code: (a) => checkboxCode(a as CheckboxArgs),
};

/** The Figma sheet: each state, every size, dark and light. */
function checkboxStates() {
  return (
    <div className="flex flex-col" style={{ gap: '12px' }}>
      {RADIO_STATES.map((st) => (
        <div
          key={st.name}
          className="flex items-center"
          style={{ gap: '16px' }}
        >
          <span className="dev-caption" style={{ width: '64px' }}>
            {st.name}
          </span>
          {(['dark', 'light'] as const).map((mode) => (
            <span key={mode}>
              {inRow(
                SIZES.map((size) => (
                  <Checkbox
                    key={size}
                    size={size}
                    mode={mode}
                    defaultChecked={st.checked}
                    disabled={st.disabled}
                    aria-label={`${st.name} ${SIZE_NAME[size]} ${mode}`}
                  />
                )),
              )}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** A working list with labels. */
function checkboxList(mode: CheckboxMode) {
  return inRow(
    <fieldset
      className="flex flex-col"
      style={{ gap: '10px', border: 0, margin: 0, padding: 0 }}
    >
      <legend
        className="sm-font-label-m-strong"
        style={{ marginBottom: '8px', color: LABEL_COLOUR }}
      >
        Notifications ({mode})
      </legend>
      {['Price alerts', 'Margin calls', 'Product news (unavailable)'].map(
        (label, i) => (
          <label
            key={label}
            htmlFor={`notify-${mode}-${i}`}
            className="flex items-center sm-font-label-m"
            style={{ gap: '8px', color: LABEL_COLOUR }}
          >
            <Checkbox
              id={`notify-${mode}-${i}`}
              mode={mode}
              defaultChecked={i === 0}
              disabled={i === 2}
            />
            {label}
          </label>
        ),
      )}
    </fieldset>,
  );
}

// ── Switch ──────────────────────────────────────────────────────────────────

export type SwitchArgs = {
  mode: SwitchMode;
  on: boolean;
  disabled: boolean;
};

const DEFAULT_SWITCH_ARGS: SwitchArgs = {
  mode: 'dark',
  on: true,
  disabled: false,
};

function switchCode(a: SwitchArgs): string {
  const props: string[] = [];
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  if (a.on) props.push('defaultChecked');
  if (a.disabled) props.push('disabled');
  props.push('aria-label="Auto roll"');
  return `import { Switch } from '@/components/ui/switch';\n\n<Switch ${props.join(' ')} />`;
}

function switchExample(a: SwitchArgs, onClick: (label: string) => void) {
  return (
    <Switch
      // Remount when On changes, so it starts in that state.
      key={String(a.on)}
      mode={a.mode}
      defaultChecked={a.on}
      disabled={a.disabled}
      aria-label="Setting"
      onChange={(e) => onClick(e.target.checked ? 'On' : 'Off')}
    />
  );
}

/** Examples in the page's own theme: the Dark / Light theme button at the top
    switches them. */
function SwitchInTheme({
  examples,
  onClick,
}: {
  examples: Partial<SwitchArgs>[];
  onClick: (label: string) => void;
}) {
  const { resolvedTheme } = useTheme();
  const mode = resolvedTheme === 'light' ? 'light' : 'dark';
  return inRow(
    examples.map((e) => (
      <span key={JSON.stringify(e)}>
        {switchExample({ ...DEFAULT_SWITCH_ARGS, ...e, mode }, onClick)}
      </span>
    )),
  );
}

const SWITCH_PLAYGROUND: Playground = {
  defaults: DEFAULT_SWITCH_ARGS,
  fields: [
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    { key: 'on', label: 'Switch', type: 'toggle' },
    { key: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  render: (a, c) => switchExample(a as SwitchArgs, c),
  code: (a) => switchCode(a as SwitchArgs),
};

// ── Input field ─────────────────────────────────────────────────────────────

export type InputFieldArgs = {
  format: InputFieldFormat;
  placeholder: string;
  text: string;
  mode: InputFieldMode;
  status: 'none' | InputFieldStatus;
  disabled: boolean;
};

const DEFAULT_INPUT_ARGS: InputFieldArgs = {
  format: 'usd',
  placeholder: '$0',
  text: '',
  mode: 'dark',
  status: 'none',
  disabled: false,
};

function renderInput(a: InputFieldArgs, extra?: { label?: string }) {
  return inRow(
    <div>
      <InputField
        // Remount when the controls change, so it shows that amount.
        key={`${a.format} ${a.text}`}
        format={a.format}
        mode={a.mode}
        status={a.status === 'none' ? undefined : a.status}
        disabled={a.disabled}
        placeholder={a.placeholder}
        defaultValue={a.text}
        aria-label={extra?.label ?? 'Amount'}
      />
    </div>,
  );
}

function inputCode(a: InputFieldArgs): string {
  const props: string[] = [];
  if (a.format !== 'usd') props.push(`format="${a.format}"`);
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  if (a.status !== 'none') props.push(`status="${a.status}"`);
  if (a.disabled) props.push('disabled');
  props.push(`placeholder="${a.placeholder}"`);
  props.push('aria-label="Amount"');
  props.push('value={amount}');
  props.push('onValueChange={setAmount}');
  return `import { InputField } from '@/components/ui/input-field';\n\n<InputField\n  ${props.join('\n  ')}\n/>`;
}

const INPUT_PLAYGROUND: Playground = {
  defaults: DEFAULT_INPUT_ARGS,
  fields: [
    { key: 'placeholder', label: 'Placeholder', type: 'text' },
    { key: 'text', label: 'Amount', type: 'text' },
    {
      key: 'format',
      label: 'Format',
      type: 'select',
      options: [
        { value: 'usd', label: 'Dollars' },
        { value: 'number', label: 'Number' },
        { value: 'none', label: 'Plain text' },
      ],
    },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'none', label: 'None' },
        { value: 'warning', label: 'Warning' },
        { value: 'error', label: 'Error' },
      ],
    },
    { key: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  render: (a) => renderInput(a as InputFieldArgs),
  code: (a) => inputCode(a as InputFieldArgs),
  hint: () =>
    'Click the field and type an amount: it adds the $ and commas, and refuses letters.',
};

const INPUT_STATES: { name: string; args: Partial<InputFieldArgs> }[] = [
  { name: 'Default', args: {} },
  { name: 'Active (has amount)', args: { text: '1250' } },
  { name: 'Disabled', args: { disabled: true } },
  { name: 'Warning', args: { status: 'warning', text: '1250' } },
  { name: 'Error', args: { status: 'error', text: '1250' } },
];

/** Each state, dark and light. Any field is also Active while focused. */
function inputStates() {
  return (
    <div className="flex flex-col" style={{ gap: '12px' }}>
      {INPUT_STATES.map((st) => (
        <div
          key={st.name}
          className="flex items-center"
          style={{ gap: '16px' }}
        >
          <span className="dev-caption" style={{ width: '104px' }}>
            {st.name}
          </span>
          {(['dark', 'light'] as const).map((mode) => (
            <span key={mode}>
              {renderInput(
                { ...DEFAULT_INPUT_ARGS, ...st.args, mode },
                { label: `${st.name} ${mode}` },
              )}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

// ── Select ──────────────────────────────────────────────────────────────────

/** Three options, plain or with the empty grey square. */
const selectOptions = (icons: boolean) =>
  ['Option1', 'Option2', 'Option3'].map((label) => ({
    value: label,
    label,
    icon: icons || undefined,
  }));

export type SelectArgs = {
  placeholder: string;
  mode: SelectMode;
  disabled: boolean;
  icons: boolean;
};

const DEFAULT_SELECT_ARGS: SelectArgs = {
  placeholder: 'Select',
  mode: 'dark',
  disabled: false,
  icons: false,
};

/** Room under each select for its open menu (field + gap + three rows). */
const SELECT_ROOM = '200px';

function renderSelect(
  a: SelectArgs,
  extra?: { value?: string; open?: boolean; label?: string },
) {
  return inRow(
    <div
      style={{
        minHeight: extra?.open ? SELECT_ROOM : undefined,
      }}
    >
      <Select
        key={`${a.mode}-${a.icons}-${a.disabled}`}
        mode={a.mode}
        disabled={a.disabled}
        placeholder={a.placeholder}
        options={selectOptions(a.icons)}
        defaultValue={extra?.value ?? (a.icons ? 'Option1' : null)}
        defaultOpen={extra?.open}
        aria-label={extra?.label ?? 'Choose an option'}
      />
    </div>,
  );
}

function selectCode(a: SelectArgs): string {
  const props: string[] = [];
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  if (a.disabled) props.push('disabled');
  props.push(`placeholder="${a.placeholder}"`);
  props.push('aria-label="Choose an option"');
  const icon = a.icons ? ', icon: true' : '';
  props.push(
    `options={[\n    { value: 'option1', label: 'Option1'${icon} },\n    { value: 'option2', label: 'Option2'${icon} },\n  ]}`,
  );
  props.push('value={option}');
  props.push('onValueChange={setOption}');
  return `import { Select } from '@/components/ui/select';\n\n<Select\n  ${props.join('\n  ')}\n/>`;
}

const SELECT_PLAYGROUND: Playground = {
  defaults: DEFAULT_SELECT_ARGS,
  fields: [
    { key: 'placeholder', label: 'Placeholder', type: 'text' },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    { key: 'disabled', label: 'Disabled', type: 'toggle' },
    { key: 'icons', label: 'Square icon', type: 'toggle' },
  ],
  render: (a) => (
    <div style={{ minHeight: SELECT_ROOM }}>
      {renderSelect(a as SelectArgs)}
    </div>
  ),
  code: (a) => selectCode(a as SelectArgs),
  hint: () =>
    'Open it with a click or the keyboard: arrows move, Enter picks, Escape closes.',
};

const SELECT_STATES: {
  name: string;
  value?: string;
  open?: boolean;
  disabled?: boolean;
}[] = [
  { name: 'Default' },
  { name: 'Clicked', open: true },
  { name: 'Selected', value: 'Option1' },
  { name: 'Selected, clicked', value: 'Option1', open: true },
  { name: 'Disabled', disabled: true },
];

const SELECT_ICON_STATES: typeof SELECT_STATES = [
  { name: 'Default' },
  { name: 'Clicked', open: true },
  { name: 'Disabled', disabled: true },
];

/** Each state, dark and light, plain or with the square icon. */
function selectStates(icons: boolean) {
  return (
    <div className="flex flex-col" style={{ gap: '12px' }}>
      {(icons ? SELECT_ICON_STATES : SELECT_STATES).map((st) => (
        <div key={st.name} className="flex items-start" style={{ gap: '16px' }}>
          <span
            className="dev-caption"
            style={{ width: '104px', paddingTop: '8px' }}
          >
            {st.name}
          </span>
          {(['dark', 'light'] as const).map((mode) => (
            <span key={mode}>
              {renderSelect(
                {
                  ...DEFAULT_SELECT_ARGS,
                  mode,
                  icons,
                  disabled: !!st.disabled,
                },
                { value: st.value, open: st.open, label: `${st.name} ${mode}` },
              )}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

// ── Dropdown ────────────────────────────────────────────────────────────────

/** The design's sample row icon, coloured with the mode's icon token. */
function optionIcon(mode: DropdownMode) {
  return (
    <span
      style={{
        display: 'block',
        backgroundColor:
          mode === 'dark' ? 'var(--sm-color-icon-1)' : 'var(--sm-color-icon-4)',
        mask: 'url("/icons/dropdown/option-icon.svg") center / contain no-repeat',
      }}
    />
  );
}

export type DropdownArgs = {
  mode: DropdownMode;
  check: boolean;
  icons: boolean;
  disableLast: boolean;
};

const DEFAULT_DROPDOWN_ARGS: DropdownArgs = {
  mode: 'dark',
  check: true,
  icons: false,
  disableLast: false,
};

/** Room under the button for its open menu. */
const DROPDOWN_ROOM = '200px';

/** A dropdown that remembers what was picked, so its check moves. */
function DropdownPreview({
  args: a,
  onClick,
  open,
}: {
  args: DropdownArgs;
  onClick?: (label: string) => void;
  open?: boolean;
}) {
  const [picked, setPicked] = useState('Option1');
  return inRow(
    <div
      style={{
        width: 'var(--pending-menu-w)',
        minHeight: open ? DROPDOWN_ROOM : undefined,
      }}
    >
      <Dropdown
        mode={a.mode}
        defaultOpen={open}
        items={['Option1', 'Option2', 'Option3'].map((label, i) => ({
          label,
          selected: a.check ? label === picked : undefined,
          icon: a.icons ? optionIcon(a.mode) : undefined,
          disabled: a.disableLast && i === 2,
          onSelect: () => {
            setPicked(label);
            onClick?.(label);
          },
        }))}
      />
    </div>,
  );
}

function dropdownCode(a: DropdownArgs): string {
  const props: string[] = [];
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  props.push('label="More options"');
  props.push(
    `items={[\n${['Option1', 'Option2']
      .map((label) =>
        [
          `    { label: '${label}'`,
          a.check && `selected: picked === '${label}'`,
          a.icons && 'icon: <Icon />',
          `onSelect: () => ${a.check ? 'setPicked' : 'run'}('${label}') }`,
        ]
          .filter(Boolean)
          .join(', '),
      )
      .join(',\n')},\n  ]}`,
  );
  return `import { Dropdown } from '@/components/ui/dropdown';\n\n<Dropdown\n  ${props.join('\n  ')}\n/>`;
}

const DROPDOWN_PLAYGROUND: Playground = {
  defaults: DEFAULT_DROPDOWN_ARGS,
  fields: [
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    { key: 'check', label: 'Check', type: 'toggle' },
    { key: 'icons', label: 'Row icons', type: 'toggle' },
    { key: 'disableLast', label: 'Disable last row', type: 'toggle' },
  ],
  render: (a, c) => (
    <div style={{ minHeight: DROPDOWN_ROOM }}>
      <DropdownPreview args={a as DropdownArgs} onClick={c} />
    </div>
  ),
  code: (a) => dropdownCode(a as DropdownArgs),
  hint: () =>
    'Open it with a click or the keyboard: arrows move, Enter picks (logged under Actions), Escape closes. Turn Check off for a menu of actions.',
};

/** The Figma sheet: Default and Pressed (menu open), dark and light. Hover
    is the button under the mouse. */
function dropdownStates(onClick: (label: string) => void) {
  return (
    <div className="flex flex-col" style={{ gap: '12px' }}>
      {[
        { name: 'Default', open: false },
        { name: 'Pressed (open)', open: true },
      ].map((st) => (
        <div key={st.name} className="flex items-start" style={{ gap: '16px' }}>
          <span
            className="dev-caption"
            style={{ width: '104px', paddingTop: '5px' }}
          >
            {st.name}
          </span>
          {(['dark', 'light'] as const).map((mode) => (
            <span key={mode}>
              <DropdownPreview
                args={{ ...DEFAULT_DROPDOWN_ARGS, mode }}
                onClick={onClick}
                open={st.open}
              />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

// ── Filter and sort ─────────────────────────────────────────────────────────

export type FilterSortArgs = {
  show: 'both' | 'filter' | 'sort';
  mode: FilterPillMode;
  layout: Exclude<FilterPillLayout, 'auto'>;
  /** Filters only: Sort is always a single pill. */
  group: boolean;
  count: '2' | '3' | '4';
  /** Filters only, one setting per filter: tick any number of options. */
  checkbox1: boolean;
  checkbox2: boolean;
  checkbox3: boolean;
  checkbox4: boolean;
  applied: boolean;
};

const DEFAULT_FILTER_SORT_ARGS: FilterSortArgs = {
  show: 'both',
  mode: 'dark',
  layout: 'web',
  group: false,
  count: '2',
  checkbox1: false,
  checkbox2: false,
  checkbox3: false,
  checkbox4: false,
  applied: false,
};

const FILTER_OPTIONS = [1, 2, 3].map((n) => ({
  value: `filter-${n}`,
  label: `Filter ${n}`,
}));
const SORT_OPTIONS = [1, 2, 3].map((n) => ({
  value: `sort-${n}`,
  label: `Sort ${n}`,
}));

/** Whether each filter in the row has checkboxes, left to right. */
function filterCheckboxes(a: FilterSortArgs): boolean[] {
  return [a.checkbox1, a.checkbox2, a.checkbox3, a.checkbox4].slice(
    0,
    a.group ? Number(a.count) : 1,
  );
}

function filterSortExample(
  a: FilterSortArgs,
  onClick: (label: string) => void,
  open = false,
) {
  const report = (options: typeof FILTER_OPTIONS) => (value: string) =>
    onClick(options.find((o) => o.value === value)?.label ?? value);
  // On mobile the app opens a sheet, so here a press is only reported.
  const onMobilePress = () => onClick('Opens the mobile modal');
  const filter = (
    label: string,
    checkboxes: boolean,
    chosen = ['filter-1'],
  ): FilterGroupItem =>
    checkboxes
      ? {
          label,
          options: FILTER_OPTIONS,
          onMobilePress,
          checkboxes: true,
          defaultValue: chosen,
          onValueChange: (v) =>
            onClick(
              FILTER_OPTIONS.filter((o) => v.includes(o.value))
                .map((o) => o.label)
                .join(', ') || 'None',
            ),
        }
      : {
          label,
          options: FILTER_OPTIONS,
          onMobilePress,
          onValueChange: report(FILTER_OPTIONS),
        };
  const group = filterCheckboxes(a).map((on, i) =>
    filter(`Filter pill ${i + 1}`, on),
  );
  return (
    <div
      className="flex flex-wrap items-start"
      style={{
        gap: '20px',
        // Mobile: a 375px phone less Orca's 20px margins, to show the wrapping.
        width: a.layout === 'mobile' ? '335px' : undefined,
      }}
    >
      {a.show !== 'sort' &&
        (a.group ? (
          <FilterGroup
            mode={a.mode}
            layout={a.layout}
            filters={group as unknown as FilterGroupItems}
          />
        ) : (
          <FilterPill
            {...filter(
              'Filter',
              a.checkbox1,
              open ? ['filter-1', 'filter-2'] : undefined,
            )}
            mode={a.mode}
            layout={a.layout}
            defaultOpen={open}
          />
        ))}
      {a.show !== 'filter' && (
        <SortPill
          // Remount when Sort applied changes, so it starts in that state.
          key={`sort-${a.applied}`}
          mode={a.mode}
          layout={a.layout}
          options={SORT_OPTIONS}
          onMobilePress={onMobilePress}
          defaultValue={a.applied ? 'sort-2' : 'sort-1'}
          defaultOpen={open}
          onValueChange={report(SORT_OPTIONS)}
        />
      )}
    </div>
  );
}

/** Whether the toast about the mobile pills is open. Kept outside the preview,
    so the toast can slide out after the preview has gone. */
const mobileFilterNote = {
  open: false,
  listeners: new Set<() => void>(),
  set(open: boolean) {
    mobileFilterNote.open = open;
    for (const listener of mobileFilterNote.listeners) listener();
  },
  subscribe(listener: () => void) {
    mobileFilterNote.listeners.add(listener);
    return () => {
      mobileFilterNote.listeners.delete(listener);
    };
  },
};

/** The toast at the bottom right of the page saying why the mobile pills open
    nothing here. The workbench renders it once. */
export function MobileFilterToast() {
  const { resolvedTheme } = useTheme();
  const open = useSyncExternalStore(
    mobileFilterNote.subscribe,
    () => mobileFilterNote.open,
    () => false,
  );
  return (
    <div
      style={{
        position: 'fixed',
        right: '20px',
        bottom: '20px',
        zIndex: 50,
        width: TOAST_FRAME,
        maxWidth: 'calc(100vw - 40px)',
      }}
    >
      <Toast
        type="informative"
        mode={resolvedTheme === 'light' ? 'light' : 'dark'}
        slide
        open={open}
        title="Opens a modal on mobile"
        description="Filter and sort open from the bottom of the screen. Not testable here."
        onClose={() => mobileFilterNote.set(false)}
      />
    </div>
  );
}

/** The mobile pills: the toast opens with them and closes when they go.
    Pressing a pill brings a dismissed toast back. */
function MobileFilterDemo({
  onClick,
  children,
}: {
  onClick: (label: string) => void;
  children: (press: (label: string) => void) => ReactNode;
}) {
  useEffect(() => {
    mobileFilterNote.set(true);
    return () => mobileFilterNote.set(false);
  }, []);
  return children((label) => {
    onClick(label);
    mobileFilterNote.set(true);
  });
}

/** Room below the pills for an open menu (gap + three rows). */
const FILTER_MENU_ROOM = '160px';

/** Examples in the page's own theme: the Dark / Light theme button at the top
    switches them. */
function FilterSortInTheme({
  examples,
  open,
  onClick,
}: {
  examples: Partial<FilterSortArgs>[];
  open?: boolean;
  onClick: (label: string) => void;
}) {
  const { resolvedTheme } = useTheme();
  const mode = resolvedTheme === 'light' ? 'light' : 'dark';
  const mobile = examples.some((e) => e.layout === 'mobile');
  const list = (press: (label: string) => void) => (
    <div
      className="flex flex-col"
      style={{
        gap: mobile ? '24px' : '40px',
        paddingBottom: mobile ? undefined : FILTER_MENU_ROOM,
      }}
    >
      {examples.map((e) => (
        <div key={JSON.stringify(e)}>
          {filterSortExample(
            { ...DEFAULT_FILTER_SORT_ARGS, ...e, mode },
            press,
            open,
          )}
        </div>
      ))}
    </div>
  );
  return mobile ? (
    <MobileFilterDemo onClick={onClick}>{list}</MobileFilterDemo>
  ) : (
    list(onClick)
  );
}

const FILTER_GROUPS: Partial<FilterSortArgs>[] = [
  { show: 'filter', group: true, count: '2' },
  { show: 'filter', group: true, count: '3' },
  { show: 'filter', group: true, count: '4' },
];

const FILTER_GROUPS_AND_SORT: Partial<FilterSortArgs>[] = FILTER_GROUPS.map(
  (g) => ({ ...g, show: 'both' }),
);

const FILTER_SORT_MOBILE: Partial<FilterSortArgs>[] = [
  { layout: 'mobile', show: 'both' },
  { layout: 'mobile', show: 'both', group: true, count: '2' },
  { layout: 'mobile', show: 'filter', group: true, count: '4' },
];

function filterSortCode(a: FilterSortArgs): string {
  const mode = a.mode === 'light' ? '' : `\n  mode="${a.mode}"`;
  const optionList = (name: string) =>
    `const ${name.toLowerCase()}Options = [\n${[1, 2, 3]
      .map(
        (n) =>
          `  { value: '${name.toLowerCase()}-${n}', label: '${name} ${n}' },`,
      )
      .join('\n')}\n];`;
  const press = (name: string) =>
    a.layout === 'mobile' ? `\n  onMobilePress={open${name}Sheet}` : '';
  const names: string[] = [];
  const lists: string[] = [];
  const body: string[] = [];
  if (a.show !== 'sort') {
    lists.push(optionList('Filter'));
    if (a.group) {
      names.push('FilterGroup');
      const items = filterCheckboxes(a)
        .map(
          (on, i) =>
            `    { label: 'Filter pill ${i + 1}', options: filterOptions${on ? ', checkboxes: true' : ''}${a.layout === 'mobile' ? ', onMobilePress: openFilterSheet' : ''} },`,
        )
        .join('\n');
      body.push(`<FilterGroup${mode}\n  filters={[\n${items}\n  ]}\n/>`);
    } else {
      names.push('FilterPill');
      body.push(
        `<FilterPill\n  label="Filter"${mode}${a.checkbox1 ? '\n  checkboxes' : ''}\n  options={filterOptions}\n  value={filter}\n  onValueChange={setFilter}${press('Filter')}\n/>`,
      );
    }
  }
  if (a.show !== 'filter') {
    names.push('SortPill');
    lists.push(optionList('Sort'));
    body.push(
      `<SortPill${mode}\n  options={sortOptions}\n  value={sort}\n  onValueChange={setSort}${press('Sort')}\n/>`,
    );
  }
  return `import { ${names.join(', ')} } from '@/components/ui/filter-pill';\n\n${lists.join('\n')}\n\n${body.join('\n')}`;
}

const FILTER_SORT_PLAYGROUND: Playground = {
  defaults: DEFAULT_FILTER_SORT_ARGS,
  fields: [
    {
      key: 'show',
      label: 'Show',
      type: 'select',
      options: [
        { value: 'both', label: 'Filter and sort' },
        { value: 'filter', label: 'Filter only' },
        { value: 'sort', label: 'Sort only' },
      ],
    },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    {
      key: 'layout',
      label: 'Device',
      type: 'select',
      options: [
        { value: 'web', label: 'Web' },
        { value: 'mobile', label: 'Mobile' },
      ],
    },
    {
      key: 'group',
      label: 'Filter group',
      type: 'toggle',
      when: (a) => a.show !== 'sort',
    },
    {
      key: 'count',
      label: 'Filters',
      type: 'select',
      options: [
        { value: '2', label: '2' },
        { value: '3', label: '3' },
        { value: '4', label: '4' },
      ],
      when: (a) => a.show !== 'sort' && !!a.group,
    },
    {
      key: 'checkbox1',
      label: 'Checkbox',
      type: 'toggle',
      when: (a) => a.layout === 'web' && a.show !== 'sort' && !a.group,
    },
    ...(['1st', '2nd', '3rd', '4th'] as const).map(
      (nth, i): Field => ({
        key: `checkbox${i + 1}`,
        label: `Checkbox on ${nth}`,
        type: 'toggle',
        when: (a) =>
          a.layout === 'web' &&
          a.show !== 'sort' &&
          !!a.group &&
          i < Number(a.count),
      }),
    ),
    {
      key: 'applied',
      label: 'Sort applied',
      type: 'toggle',
      when: (a) => a.show !== 'filter',
    },
  ],
  render: (a, c) =>
    a.layout === 'mobile' ? (
      <MobileFilterDemo onClick={c}>
        {(press) => filterSortExample(a as FilterSortArgs, press)}
      </MobileFilterDemo>
    ) : (
      <div style={{ paddingBottom: FILTER_MENU_ROOM }}>
        {filterSortExample(a as FilterSortArgs, c)}
      </div>
    ),
  code: (a) => filterSortCode(a as FilterSortArgs),
  hint: () => 'In code the pills pick web or mobile by screen width.',
};

// ── Modal ───────────────────────────────────────────────────────────────────

export type ModalArgs = {
  layout: ModalLayout;
  mode: ModalMode;
  title: string;
  heading: string;
  subheading: string;
  buttons: 'double' | 'single' | 'none';
  primaryLabel: string;
  secondaryLabel: string;
};

const DEFAULT_MODAL_ARGS: ModalArgs = {
  layout: 'web',
  mode: 'dark',
  title: 'Modal heading',
  heading: 'Heading',
  subheading:
    'This is an example of a subheading. It is long enough to run onto a second line.',
  buttons: 'double',
  primaryLabel: 'Button 2',
  secondaryLabel: 'Button 1',
};

/** The props a ModalCard and a Modal share, from the controls. */
function modalProps(a: ModalArgs, onClick?: (label: string) => void) {
  return {
    mode: a.mode,
    title: a.title,
    heading: a.heading,
    subheading: a.subheading,
    primary:
      a.buttons === 'none'
        ? undefined
        : { label: a.primaryLabel, onClick: () => onClick?.(a.primaryLabel) },
    secondary:
      a.buttons === 'double'
        ? {
            label: a.secondaryLabel,
            onClick: () => onClick?.(a.secondaryLabel),
          }
        : undefined,
  };
}

/** One example, dark then light. */
function modalModes(a: Partial<ModalArgs>, onClick: (label: string) => void) {
  return (
    <div className="flex flex-col" style={{ gap: '24px' }}>
      {(['dark', 'light'] as const).map((mode) => (
        <ModalCard
          key={mode}
          {...modalProps({ ...DEFAULT_MODAL_ARGS, ...a, mode }, onClick)}
          layout={a.layout}
          onClose={() => onClick('Close')}
        />
      ))}
    </div>
  );
}

/** Buttons that open the real modal over the page. */
function ModalOpener({ onClick }: { onClick: (label: string) => void }) {
  const [mode, setMode] = useState<ModalMode | null>(null);
  const close = (label: string) => {
    onClick(label);
    setMode(null);
  };
  return inRow(
    <>
      {(['dark', 'light'] as const).map((m) => (
        <CtaButton key={m} size="md" onClick={() => setMode(m)}>
          Open {m} modal
        </CtaButton>
      ))}
      {(['dark', 'light'] as const).map((m) => (
        <Modal
          key={m}
          {...modalProps({ ...DEFAULT_MODAL_ARGS, mode: m }, close)}
          open={mode === m}
          onClose={() => close('Close')}
        />
      ))}
    </>,
  );
}

function modalCode(a: ModalArgs): string {
  const props: string[] = ['open={open}', 'onClose={() => setOpen(false)}'];
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  props.push(`title="${a.title}"`);
  if (a.heading) props.push(`heading="${a.heading}"`);
  if (a.subheading) props.push(`subheading="${a.subheading}"`);
  if (a.buttons !== 'none')
    props.push(`primary={{ label: '${a.primaryLabel}', onClick: onConfirm }}`);
  if (a.buttons === 'double')
    props.push(
      `secondary={{ label: '${a.secondaryLabel}', onClick: () => setOpen(false) }}`,
    );
  return `import { Modal } from '@/components/ui/modal';\n\n<Modal\n  ${props.join('\n  ')}\n/>`;
}

const MODAL_PLAYGROUND: Playground = {
  defaults: DEFAULT_MODAL_ARGS,
  fields: [
    {
      key: 'layout',
      label: 'Device',
      type: 'select',
      options: [
        { value: 'web', label: 'Web' },
        { value: 'mobile', label: 'Mobile' },
      ],
    },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'dark', label: 'Dark' },
        { value: 'light', label: 'Light' },
      ],
    },
    {
      key: 'buttons',
      label: 'Buttons',
      type: 'select',
      options: [
        { value: 'double', label: 'Two' },
        { value: 'single', label: 'One' },
        { value: 'none', label: 'None' },
      ],
    },
    { key: 'title', label: 'Title bar', type: 'text' },
    { key: 'heading', label: 'Heading', type: 'text' },
    { key: 'subheading', label: 'Subheading', type: 'text' },
    { key: 'primaryLabel', label: 'Primary label', type: 'text' },
    { key: 'secondaryLabel', label: 'Secondary label', type: 'text' },
  ],
  render: (a, c) => (
    <ModalCard
      {...modalProps(a as ModalArgs, c)}
      layout={(a as ModalArgs).layout}
      onClose={() => c('Close')}
    />
  ),
  code: (a) => modalCode(a as ModalArgs),
  hint: () =>
    'Shown in place here. See the Open story for the modal over the page. In code the modal picks web or mobile by screen width.',
};

/** Each size, single and double, with no fill or top line. Dark and light
    look the same without them. */
function dockNoBackground(onClick: (label: string) => void) {
  return (
    <div className="flex flex-col" style={{ gap: '20px' }}>
      {SIZES.map((size) => (
        <div key={size} className="flex flex-col" style={{ gap: '8px' }}>
          <span className="dev-caption">{SIZE_NAME[size]}</span>
          <div className="flex flex-wrap" style={{ gap: '16px' }}>
            {(['single', 'double'] as const).map((layout) => (
              <div key={layout}>
                {renderDock(
                  { ...DEFAULT_DOCK_ARGS, layout, size, background: false },
                  onClick,
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const DOCK_MODES: ButtonDockMode[] = ['dark', 'light'];

/** Each size in Dark and Light side by side, as in the Figma frames. */
function dockSizes(
  layout: DockArgs['layout'],
  onClick: (label: string) => void,
) {
  return (
    <div className="flex flex-col" style={{ gap: '20px' }}>
      {SIZES.map((size) => (
        <div key={size} className="flex flex-col" style={{ gap: '8px' }}>
          <span className="dev-caption">{SIZE_NAME[size]}</span>
          <div className="flex flex-wrap" style={{ gap: '16px' }}>
            {DOCK_MODES.map((mode) => (
              <div key={mode} className="flex flex-col" style={{ gap: '4px' }}>
                <span className="dev-caption">
                  {mode === 'light' ? 'Light' : 'Dark'}
                </span>
                {renderDock(
                  { ...DEFAULT_DOCK_ARGS, layout, size, mode },
                  onClick,
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const row = (children: ReactNode) => (
  <div className="flex flex-wrap items-center" style={{ gap: '16px' }}>
    {children}
  </div>
);

const SIZES: CtaSize[] = ['lg', 'md', 'sm'];
const SIZE_NAME: Record<CtaSize, string> = {
  lg: 'Large',
  md: 'Medium',
  sm: 'Small',
};

function intentStory(
  intent: CtaIntent,
  kind: CtaKind,
  onClick: (label: string) => void,
) {
  return (
    <div className="flex flex-col" style={{ gap: '20px' }}>
      {SIZES.map((s) => (
        <div key={s} className="flex flex-col" style={{ gap: '8px' }}>
          <span className="dev-caption">{SIZE_NAME[s]}</span>
          {row(
            <>
              {renderButton(
                { ...DEFAULT_BUTTON_ARGS, intent, kind, size: s },
                onClick,
              )}
              {renderButton(
                {
                  ...DEFAULT_BUTTON_ARGS,
                  intent,
                  kind,
                  size: s,
                  icon: 'leading',
                },
                onClick,
              )}
              {renderButton(
                {
                  ...DEFAULT_BUTTON_ARGS,
                  intent,
                  kind,
                  size: s,
                  icon: 'trailing',
                },
                onClick,
              )}
              {kind === 'primary' &&
                renderButton(
                  {
                    ...DEFAULT_BUTTON_ARGS,
                    intent,
                    kind,
                    size: s,
                    state: 'loading',
                  },
                  onClick,
                )}
              {renderButton(
                {
                  ...DEFAULT_BUTTON_ARGS,
                  intent,
                  kind,
                  size: s,
                  state: 'disabled',
                },
                onClick,
              )}
            </>,
          )}
        </div>
      ))}
    </div>
  );
}

export const COMPONENTS: ComponentEntry[] = [
  {
    id: 'foundations',
    name: 'Orca v1.0',
    group: 'Foundations',
    figma: 'Foundations - Product (JntZFn2fMb7d014TB0zpkB)',
    docs: true,
    stories: [
      { id: 'colour', name: 'Colour', render: F.colour },
      { id: 'primitives', name: 'Colour primitives', render: F.primitives },
      { id: 'type', name: 'Typography', render: F.type },
      { id: 'spacing', name: 'Spacing', render: F.spacing },
      { id: 'radius', name: 'Radius', render: F.radius },
      { id: 'opacity', name: 'Opacity', render: F.opacity },
      { id: 'grid', name: 'Grid', render: F.grid },
      { id: 'pending', name: 'Pending design', render: F.pending },
    ],
  },
  {
    id: 'button',
    name: 'Button',
    group: 'Design system',
    figma: 'Components file, node 177:1859',
    playground: BUTTON_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description:
          'Change any option in Controls and the button updates live. Clicks are logged under Actions.',
      },
      {
        id: 'primary-brand',
        name: 'Primary · Brand',
        description: 'Navy #082567, hover #041d56.',
        render: (c) => intentStory('brand', 'primary', c),
        args: { kind: 'primary', intent: 'brand' },
      },
      {
        id: 'secondary',
        name: 'Secondary',
        description: 'Grey #eef0f4 with #353535 text, hover #ededed.',
        render: (c) => intentStory('brand', 'secondary', c),
        args: { kind: 'secondary', intent: 'brand' },
      },
      {
        id: 'buy',
        name: 'Primary · Buy',
        description: 'Green #3bb14c, hover #369739.',
        render: (c) => intentStory('buy', 'primary', c),
        args: { kind: 'primary', intent: 'buy' },
      },
      {
        id: 'sell',
        name: 'Primary · Sell',
        description: 'Red #ff5e3b, hover #c0392b.',
        render: (c) => intentStory('sell', 'primary', c),
        args: { kind: 'primary', intent: 'sell' },
      },
      {
        id: 'sizes',
        name: 'Sizes',
        description: 'Large 48px, Medium 40px, Small 28px tall.',
        render: (c) =>
          row(
            SIZES.map((s) => (
              <span key={s}>
                {renderButton(
                  { ...DEFAULT_BUTTON_ARGS, size: s, label: SIZE_NAME[s] },
                  c,
                )}
              </span>
            )),
          ),
        args: { size: 'lg' },
      },
      {
        id: 'loading',
        name: 'Loading',
        description:
          'Hover fill with a spinner; the label stays as the accessible name.',
        render: (c) =>
          row(
            (['brand', 'buy', 'sell'] as CtaIntent[]).map((i) => (
              <span key={i}>
                {renderButton(
                  { ...DEFAULT_BUTTON_ARGS, intent: i, state: 'loading' },
                  c,
                )}
              </span>
            )),
          ),
        args: { state: 'loading' },
      },
      {
        id: 'disabled',
        name: 'Disabled',
        description:
          'cta.disabled.1 on the dark theme, cta.disabled.2 on the light theme, text.disabled.1 label.',
        render: (c) =>
          row(
            SIZES.map((s) => (
              <span key={s}>
                {renderButton(
                  { ...DEFAULT_BUTTON_ARGS, size: s, state: 'disabled' },
                  c,
                )}
              </span>
            )),
          ),
        args: { state: 'disabled' },
      },
      {
        id: 'full-width',
        name: 'Full width',
        description:
          'Stretches to its container, as in the 360px Figma frames.',
        render: (c) => (
          <div style={{ width: '360px' }} className="flex flex-col gap-3">
            {renderButton({ ...DEFAULT_BUTTON_ARGS, fullWidth: true }, c)}
            {renderButton(
              { ...DEFAULT_BUTTON_ARGS, intent: 'buy', fullWidth: true },
              c,
            )}
            {renderButton(
              { ...DEFAULT_BUTTON_ARGS, intent: 'sell', fullWidth: true },
              c,
            )}
          </div>
        ),
        args: { fullWidth: true },
      },
    ],
  },
  {
    id: 'button-dock',
    name: 'Button dock',
    group: 'Design system',
    figma: 'Components file, node 225:6346',
    playground: DOCK_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description: 'Change any option in Controls and the dock updates live.',
      },
      {
        id: 'single',
        name: 'Single',
        description:
          'One primary button across the dock, in the dark and light modes.',
        render: (c) => dockSizes('single', c),
        args: { layout: 'single' },
      },
      {
        id: 'double',
        name: 'Double',
        description:
          'Secondary on the left, primary on the right, in the dark and light modes.',
        render: (c) => dockSizes('double', c),
        args: { layout: 'double' },
      },
      {
        id: 'no-background',
        name: 'No background',
        description:
          'Single and double with no fill or top line. The frame and spacing stay the same.',
        render: (c) => dockNoBackground(c),
        args: { background: false },
      },
    ],
  },
  {
    id: 'badge',
    name: 'Badge',
    group: 'Design system',
    figma: 'Components file, node 241:10384',
    playground: BADGE_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description:
          'Change any option in Controls and the badge updates live.',
      },
      {
        id: 'dark',
        name: 'Dark',
        description: 'Every type in the dark mode, without and with the icon.',
        render: () => badgeMode('dark'),
        args: { mode: 'dark' },
      },
      {
        id: 'light',
        name: 'Light',
        description: 'Every type in the light mode, without and with the icon.',
        render: () => badgeMode('light'),
        args: { mode: 'light' },
      },
      {
        id: 'rounded',
        name: 'Rounded',
        description: 'Pill corners, the default. Every type, dark and light.',
        render: () => badgeShape('rounded'),
        args: { shape: 'rounded' },
      },
      {
        id: 'square',
        name: 'Square',
        description:
          'Slightly rounded square corners (6px). Every type, dark and light.',
        render: () => badgeShape('square'),
        args: { shape: 'square' },
      },
    ],
  },
  {
    id: 'nav-pill',
    name: 'Nav pills',
    group: 'Design system',
    figma: 'Components file, node 262:11838',
    playground: PILL_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description: 'Change any option in Controls and the pill updates live.',
      },
      {
        id: 'primary',
        name: 'Primary',
        description:
          'Navy fill, white text. Default and hover rows, without and with the stroke.',
        render: (c) => pillKind('primary', c),
        args: { kind: 'primary' },
      },
      {
        id: 'secondary',
        name: 'Secondary',
        description:
          'Charcoal fill, white text. Default and hover rows, without and with the stroke.',
        render: (c) => pillKind('secondary', c),
        args: { kind: 'secondary' },
      },
      {
        id: 'tertiary',
        name: 'Tertiary',
        description:
          'Light grey fill, charcoal text. Default and hover rows, without and with the stroke.',
        render: (c) => pillKind('tertiary', c),
        args: { kind: 'tertiary' },
      },
    ],
  },
  {
    id: 'pill-tabs',
    name: 'Pill tabs',
    group: 'Design system',
    figma:
      'SF-Internal-Dashboard, nodes 3377:15173 (web) and 3377:15462 (mobile)',
    playground: PILL_TABS_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description:
          'Change any option in Controls and the pills update live. Turn on Grouping for two to four pills.',
      },
      {
        id: 'default',
        name: 'Default',
        description: 'The chosen pill. Blue in both dark and light.',
        render: (c) => <PillTabsInTheme examples={[{}]} onClick={c} />,
        args: { state: 'default' },
      },
      {
        id: 'secondary',
        name: 'Secondary',
        description:
          'A pill that is not chosen. Switch between Dark and Light theme at the top to see each one.',
        render: (c) => (
          <PillTabsInTheme examples={[{ state: 'secondary' }]} onClick={c} />
        ),
        args: { state: 'secondary' },
      },
      {
        id: 'group',
        name: 'Group, web',
        description:
          'Two, three or four pills, 32px apart. Click one to choose it.',
        render: (c) => (
          <PillTabsInTheme examples={PILL_GROUPS_WEB} onClick={c} />
        ),
        args: { group: true },
      },
      {
        id: 'group-mobile',
        name: 'Group, mobile',
        description:
          'Two to four pills, 16px apart. Up to three short ones share a line; the rest, and longer ones, move to the next.',
        render: (c) => (
          <PillTabsInTheme examples={PILL_GROUPS_MOBILE} onClick={c} />
        ),
        args: { layout: 'mobile', group: true, count: '3' },
      },
    ],
  },
  {
    id: 'callout',
    name: 'Callout',
    group: 'Design system',
    figma: 'Components file, node 305:13405',
    playground: CALLOUT_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description:
          'Change any option in Controls and the callout updates live.',
      },
      {
        id: 'medium',
        name: 'Medium',
        description: 'Every type, dark and light, at 14px.',
        render: () => calloutSize('md'),
        args: { size: 'md' },
      },
      {
        id: 'small',
        name: 'Small',
        description: 'Every type, dark and light, at 12px.',
        render: () => calloutSize('sm'),
        args: { size: 'sm' },
      },
    ],
  },
  {
    id: 'toast',
    name: 'Toast',
    group: 'Design system',
    figma:
      'Components file, nodes 324:15697 (Base Toast) and 324:15946 (Toast)',
    playground: TOAST_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description:
          'Change any option in Controls and the toast updates live.',
      },
      {
        id: 'base',
        name: 'Base toast',
        description:
          'The options: subheading, leading icon and close button, dark and light.',
        render: (c) => toastBase(c),
      },
      {
        id: 'types-dark',
        name: 'Types · Dark',
        description: 'Each type changes the status icon colour.',
        render: (c) => toastTypes('dark', c),
        args: { mode: 'dark' },
      },
      {
        id: 'types-light',
        name: 'Types · Light',
        description:
          'The same icon colours on the light toast. Figma shows only Success in light.',
        render: (c) => toastTypes('light', c),
        args: { mode: 'light' },
      },
    ],
  },
  {
    id: 'banner',
    name: 'Banner',
    group: 'Design system',
    figma: 'Components file, node 344:620',
    playground: BANNER_PLAYGROUND,
    fullWidth: true,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description:
          'Change any option in Controls and the banner updates live.',
      },
      {
        id: 'dark',
        name: 'Dark',
        description: 'Every type in dark mode. Best seen on the dark theme.',
        render: (c) => bannerMode('dark', c),
        args: { mode: 'dark' },
      },
      {
        id: 'light',
        name: 'Light',
        description:
          'Every type in light mode. Positive, Special and Informative are partly transparent, so the page shows through: use the light theme to see them as they appear in the app.',
        render: (c) => bannerMode('light', c),
        args: { mode: 'light' },
      },
    ],
  },
  {
    id: 'search-bar',
    name: 'Search bar',
    group: 'Design system',
    figma: 'Components file, node 361:2235',
    playground: SEARCH_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description:
          'Change any option in Controls, or type in the field and clear it.',
      },
      {
        id: 'states',
        name: 'States',
        description:
          'Default and Pressed, dark and light. Click a Default field to see the Pressed look while focused.',
        render: () => searchStates(),
      },
    ],
  },
  {
    id: 'radio-button',
    name: 'Radio button',
    group: 'Design system',
    figma: 'Components file, node 405:4636',
    playground: RADIO_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description:
          'Change any option in Controls, or click the radio. Click again to clear it.',
      },
      {
        id: 'states',
        name: 'States',
        description:
          'Default, Selected and Disabled at Large, Medium and Small, dark and light, as in the Figma sheet.',
        render: () => radioStates(),
      },
      {
        id: 'group',
        name: 'Group',
        description:
          'A working group with labels: click or use the arrow keys, and click the selected one again to clear it. The third option is disabled.',
        render: () => (
          <div className="flex flex-wrap" style={{ gap: '16px' }}>
            {radioGroup('dark')}
            {radioGroup('light')}
          </div>
        ),
      },
    ],
  },
  {
    id: 'checkbox',
    name: 'Checkbox',
    group: 'Design system',
    figma: 'Components file, node 405:4732',
    playground: CHECKBOX_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description: 'Change any option in Controls, or click the checkbox.',
      },
      {
        id: 'states',
        name: 'States',
        description:
          'Default, Selected and Disabled at Large, Medium and Small, dark and light, as in the Figma sheet.',
        render: () => checkboxStates(),
      },
      {
        id: 'list',
        name: 'List',
        description:
          'A working list with labels: click a label or press Space. The third option is disabled.',
        render: () => (
          <div className="flex flex-wrap" style={{ gap: '16px' }}>
            {checkboxList('dark')}
            {checkboxList('light')}
          </div>
        ),
      },
    ],
  },
  {
    id: 'switch',
    name: 'Switch',
    group: 'Design system',
    figma: 'SF-Internal-Dashboard, node 4491:8907',
    playground: SWITCH_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description: 'Change any option in Controls, or click the switch.',
      },
      {
        id: 'on',
        name: 'On',
        description: 'Navy in both dark and light.',
        render: (c) => <SwitchInTheme examples={[{ on: true }]} onClick={c} />,
        args: { on: true },
      },
      {
        id: 'off',
        name: 'Off',
        description:
          'Grey. Switch between Dark and Light theme at the top to see each one.',
        render: (c) => <SwitchInTheme examples={[{ on: false }]} onClick={c} />,
        args: { on: false },
      },
      {
        id: 'disabled',
        name: 'Disabled',
        description:
          'On and off, at half strength. Switch between Dark and Light theme at the top to see each one.',
        render: (c) => (
          <SwitchInTheme
            examples={[
              { on: true, disabled: true },
              { on: false, disabled: true },
            ]}
            onClick={c}
          />
        ),
        args: { disabled: true },
      },
    ],
  },
  {
    id: 'input-field',
    name: 'Input field',
    group: 'Design system',
    figma: 'Components file, node 361:3706',
    playground: INPUT_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description:
          'Change any option in Controls, or click and type in the field.',
      },
      {
        id: 'states',
        name: 'States',
        description:
          'Every state, dark and light. A field is Active while focused or holding an amount: click a Default one to see it fade in.',
        render: () => inputStates(),
      },
    ],
  },
  {
    id: 'select',
    name: 'Select',
    group: 'Design system',
    figma:
      'Components file, nodes 383:1975 (Select - Base) and 383:2200 (Select - Main); SF-Internal-Dashboard, node 4491:8454 (with icon)',
    playground: SELECT_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description:
          'Change any option in Controls, then open the select and pick an option.',
      },
      {
        id: 'states',
        name: 'States',
        description:
          'Default, Clicked, Selected, Selected and clicked, and Disabled, dark and light. Hover an option to see its hover row.',
        render: () => selectStates(false),
      },
      {
        id: 'with-icon',
        name: 'With icon',
        description:
          'The same select with a grey square on the left, ready for an icon. The menu rows have it too.',
        render: () => selectStates(true),
        args: { icons: true },
      },
    ],
  },
  {
    id: 'dropdown',
    name: 'Dropdown',
    group: 'Design system',
    figma: 'Components file, node 471:7484',
    playground: DROPDOWN_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description:
          'Change any option in Controls, then open the menu and run an action.',
      },
      {
        id: 'states',
        name: 'States',
        description:
          'Default and Pressed (menu open), dark and light. Hover the ••• button or a row to see their hover looks.',
        render: (c) => dropdownStates(c),
      },
    ],
  },
  {
    id: 'filter-pill',
    name: 'Filter and sort',
    group: 'Design system',
    figma: "None: taken from spout-client-web's Buy page",
    playground: FILTER_SORT_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description: 'Change any option in Controls, or open a pill.',
      },
      {
        id: 'filter',
        name: 'Filter',
        description: 'One filter. It reads the chosen option.',
        render: (c) => (
          <FilterSortInTheme examples={[{ show: 'filter' }]} onClick={c} />
        ),
        args: { show: 'filter' },
      },
      {
        id: 'filter-open',
        name: 'Filter, open',
        description: 'A tick marks the chosen option.',
        render: (c) => (
          <FilterSortInTheme examples={[{ show: 'filter' }]} open onClick={c} />
        ),
        args: { show: 'filter' },
      },
      {
        id: 'filter-checkbox',
        name: 'Filter, checkbox',
        description:
          'Tick any number of options. The menu stays open, and the pill counts the rest: Filter 1 +1.',
        render: (c) => (
          <FilterSortInTheme
            examples={[{ show: 'filter', checkbox1: true }]}
            open
            onClick={c}
          />
        ),
        args: { show: 'filter', checkbox1: true },
      },
      {
        id: 'filter-group',
        name: 'Filter group',
        description: 'Two, three or four filters. Each keeps its own choice.',
        render: (c) => (
          <FilterSortInTheme examples={FILTER_GROUPS} onClick={c} />
        ),
        args: { show: 'filter', group: true },
      },
      {
        id: 'filter-group-checkbox',
        name: 'Filter group, checkbox',
        description:
          'Each filter has its own setting: here the first takes several options and the second only one.',
        render: (c) => (
          <FilterSortInTheme
            examples={[{ show: 'filter', group: true, checkbox1: true }]}
            onClick={c}
          />
        ),
        args: { show: 'filter', group: true, checkbox1: true },
      },
      {
        id: 'sort',
        name: 'Sort',
        description: 'Always reads Sort, and always a single pill.',
        render: (c) => (
          <FilterSortInTheme examples={[{ show: 'sort' }]} onClick={c} />
        ),
        args: { show: 'sort' },
      },
      {
        id: 'sort-applied',
        name: 'Sort, applied',
        description: 'A tick shows that the list is not in its default order.',
        render: (c) => (
          <FilterSortInTheme
            examples={[{ show: 'sort', applied: true }]}
            onClick={c}
          />
        ),
        args: { show: 'sort', applied: true },
      },
      {
        id: 'sort-open',
        name: 'Sort, open',
        description: 'The menu with a sort chosen.',
        render: (c) => (
          <FilterSortInTheme
            examples={[{ show: 'sort', applied: true }]}
            open
            onClick={c}
          />
        ),
        args: { show: 'sort', applied: true },
      },
      {
        id: 'filter-sort',
        name: 'Filter and sort',
        description: 'One filter with Sort.',
        render: (c) => (
          <FilterSortInTheme examples={[{ show: 'both' }]} onClick={c} />
        ),
        args: { show: 'both' },
      },
      {
        id: 'filter-group-sort',
        name: 'Filter group and sort',
        description: 'Two, three or four filters, with one Sort.',
        render: (c) => (
          <FilterSortInTheme examples={FILTER_GROUPS_AND_SORT} onClick={c} />
        ),
        args: { show: 'both', group: true },
      },
      {
        id: 'mobile',
        name: 'Mobile',
        description:
          '32px tall instead of 38px. This page shows the size only.',
        render: (c) => (
          <FilterSortInTheme examples={FILTER_SORT_MOBILE} onClick={c} />
        ),
        args: { layout: 'mobile' },
      },
    ],
  },
  {
    id: 'modal',
    name: 'Modal',
    group: 'Design system',
    figma:
      'SF-Internal-Dashboard, nodes 4231:8635 (web) and 2810:93624 (mobile)',
    playground: MODAL_PLAYGROUND,
    stories: [
      {
        id: 'playground',
        name: 'Playground',
        description:
          'Change any option in Controls and the modal updates live.',
      },
      {
        id: 'open',
        name: 'Open',
        description:
          'The real modal over the page. Close it with the cross, Escape, a button or a click outside.',
        render: (c) => <ModalOpener onClick={c} />,
      },
      {
        id: 'two-buttons',
        name: 'Two buttons',
        description: 'A secondary and a primary button, both medium.',
        render: (c) => modalModes({}, c),
        args: { buttons: 'double' },
      },
      {
        id: 'one-button',
        name: 'One button',
        description: 'One primary button across the modal, medium.',
        render: (c) =>
          modalModes({ buttons: 'single', primaryLabel: 'Button 1' }, c),
        args: { buttons: 'single', primaryLabel: 'Button 1' },
      },
      {
        id: 'mobile',
        name: 'Mobile, two buttons',
        description:
          'On phones the modal is a sheet at the bottom of the screen, with larger text and the same medium buttons.',
        render: (c) => modalModes({ layout: 'mobile' }, c),
        args: { layout: 'mobile' },
      },
      {
        id: 'mobile-one-button',
        name: 'Mobile, one button',
        description: 'One primary button across the sheet, medium.',
        render: (c) =>
          modalModes(
            { layout: 'mobile', buttons: 'single', primaryLabel: 'Button 1' },
            c,
          ),
        args: { layout: 'mobile', buttons: 'single', primaryLabel: 'Button 1' },
      },
    ],
  },
];
