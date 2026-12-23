'use client';

// Story registry for the workbench (app/workbench.tsx). Each component lists its
// stories; a story renders a fixed example, and the Playground story is
// driven by the Controls panel. Add a component by adding an entry here.

import type { ReactNode } from 'react';
import { Badge, type BadgeMode, type BadgeType } from '@/components/ui/badge';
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
  InputField,
  type InputFieldMode,
  type InputFieldStatus,
} from '@/components/ui/input-field';
import {
  RadioButton,
  type RadioMode,
  type RadioSize,
} from '@/components/ui/radio-button';
import { SearchBar, type SearchBarMode } from '@/components/ui/search-bar';
import { Select, type SelectMode } from '@/components/ui/select';
import { Toast, type ToastMode, type ToastType } from '@/components/ui/toast';
import {
  UiPill,
  type UiPillKind,
  type UiPillSize,
} from '@/components/ui/ui-pill';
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
export type Field =
  | { key: string; label: string; type: 'text' }
  | { key: string; label: string; type: 'toggle' }
  | {
      key: string;
      label: string;
      type: 'select';
      options: { value: string; label: string }[];
    };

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
  primaryLabel: string;
  secondaryLabel: string;
};

const DEFAULT_DOCK_ARGS: DockArgs = {
  layout: 'single',
  size: 'lg',
  mode: 'light',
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
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
      ],
    },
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
  icon: boolean;
};

const DEFAULT_BADGE_ARGS: BadgeArgs = {
  label: 'Badge',
  type: 'positive',
  mode: 'light',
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
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
      ],
    },
    { key: 'icon', label: 'Icon', type: 'toggle' },
  ],
  render: (a) => {
    const b = a as BadgeArgs;
    return (
      <Badge type={b.type} mode={b.mode} icon={b.icon}>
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

// ── UI pill ─────────────────────────────────────────────────────────────────

export type PillArgs = {
  label: string;
  kind: UiPillKind;
  size: UiPillSize;
  stroke: boolean;
  fullWidth: boolean;
};

const DEFAULT_PILL_ARGS: PillArgs = {
  label: 'UI Pill',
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
  const open = props.length ? `<UiPill ${props.join(' ')}>` : '<UiPill>';
  return `import { UiPill } from '@/components/ui/ui-pill';\n\n${open}${a.label}</UiPill>`;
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
      <UiPill
        kind={p.kind}
        size={p.size}
        stroke={p.stroke}
        fullWidth={p.fullWidth}
        onClick={() => c(p.label)}
      >
        {p.label}
      </UiPill>
    );
  },
  code: (a) => pillCode(a as PillArgs),
  canvasWidth: (a) => (a.fullWidth ? '104px' : undefined),
};

/** One kind as in the Figma sheet: each size, default and hover rows,
    without and with the stroke, in 104px frames. */
function pillKind(kind: UiPillKind, onClick: (label: string) => void) {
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
                  <UiPill
                    kind={kind}
                    size={size}
                    stroke={stroke}
                    fullWidth
                    data-state={state === 'hover' ? 'hover' : undefined}
                    onClick={() => onClick('UI Pill')}
                  >
                    UI Pill
                  </UiPill>
                </div>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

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
  mode: 'light',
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
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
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
            {(['light', 'dark'] as const).map((mode) => (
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
  mode: 'light',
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
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
      ],
    },
    { key: 'icon', label: 'Leading icon', type: 'toggle' },
    { key: 'persistent', label: 'Close button', type: 'toggle' },
  ],
  render: (a, c) => renderToast(a as ToastArgs, c),
  code: (a) => toastCode(a as ToastArgs),
  hint: () => 'Clear the subheading to hide it.',
};

/** The base toast's options, light and dark side by side. */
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
            {(['light', 'dark'] as const).map((mode) => (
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
  mode: 'light',
  dismissible: true,
};

const BANNER_TYPES: { value: BannerType; label: string }[] = [
  { value: 'default', label: 'Default' },
  { value: 'caution', label: 'Caution' },
  { value: 'positive', label: 'Positive' },
  { value: 'special', label: 'Special' },
  { value: 'informative', label: 'Informative' },
];

/** A banner on the page colour of its mode, so the partly transparent
    gradients show what they look like on that page. */
function renderBanner(a: BannerArgs, onClick?: (label: string) => void) {
  return (
    <div
      style={{
        width: '100%',
        background:
          a.mode === 'light'
            ? 'var(--sm-color-surface-light-primary)'
            : 'var(--sm-color-surface-dark-primary)',
      }}
    >
      <Banner
        type={a.type}
        mode={a.mode}
        onDismiss={a.dismissible ? () => onClick?.('Dismiss') : undefined}
      >
        {a.text}
      </Banner>
    </div>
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
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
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
  mode: 'light',
};

/** The Figma frames are 348px wide. */
const SEARCH_FRAME = '348px';

/** A search bar on the page colour of its mode, as it sits in the app. */
function renderSearch(a: SearchArgs) {
  return (
    <div
      style={{
        width: SEARCH_FRAME,
        padding: '16px',
        boxSizing: 'content-box',
        background:
          a.mode === 'light'
            ? 'var(--sm-color-surface-light-primary)'
            : 'var(--sm-color-surface-dark-primary)',
      }}
    >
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
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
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
  mode: 'light',
  checked: false,
  disabled: false,
};

/** A swatch of the mode's page colour to sit radios on. */
function onPage(mode: RadioMode, children: ReactNode) {
  return (
    <div
      className="flex items-center"
      style={{
        gap: '12px',
        padding: '12px 16px',
        background:
          mode === 'light'
            ? 'var(--sm-color-surface-light-primary)'
            : 'var(--sm-color-surface-dark-primary)',
      }}
    >
      {children}
    </div>
  );
}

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
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
      ],
    },
    { key: 'checked', label: 'Selected', type: 'toggle' },
    { key: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  render: (a) => {
    const r = a as RadioArgs;
    return onPage(
      r.mode,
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
              {onPage(
                mode,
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
  return onPage(
    mode,
    <fieldset
      className="flex flex-col"
      style={{ gap: '10px', border: 0, margin: 0, padding: 0 }}
    >
      <legend
        className="sm-font-label-m-strong"
        style={{
          marginBottom: '8px',
          color:
            mode === 'light'
              ? 'var(--sm-color-text-dark-primary)'
              : 'var(--sm-color-text-light-primary)',
        }}
      >
        Repayment
      </legend>
      {['Monthly', 'Quarterly', 'At maturity (unavailable)'].map((label, i) => (
        <label
          key={label}
          htmlFor={`repay-${mode}-${i}`}
          className="flex items-center sm-font-label-m"
          style={{
            gap: '8px',
            color:
              mode === 'light'
                ? 'var(--sm-color-text-dark-primary)'
                : 'var(--sm-color-text-light-primary)',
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
  mode: 'light',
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
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
      ],
    },
    { key: 'checked', label: 'Selected', type: 'toggle' },
    { key: 'disabled', label: 'Disabled', type: 'toggle' },
  ],
  render: (a) => {
    const c = a as CheckboxArgs;
    return onPage(
      c.mode,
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
              {onPage(
                mode,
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
  const text =
    mode === 'light'
      ? 'var(--sm-color-text-dark-primary)'
      : 'var(--sm-color-text-light-primary)';
  return onPage(
    mode,
    <fieldset
      className="flex flex-col"
      style={{ gap: '10px', border: 0, margin: 0, padding: 0 }}
    >
      <legend
        className="sm-font-label-m-strong"
        style={{ marginBottom: '8px', color: text }}
      >
        Notifications
      </legend>
      {['Price alerts', 'Margin calls', 'Product news (unavailable)'].map(
        (label, i) => (
          <label
            key={label}
            htmlFor={`notify-${mode}-${i}`}
            className="flex items-center sm-font-label-m"
            style={{ gap: '8px', color: text }}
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

// ── Input field ─────────────────────────────────────────────────────────────

export type InputFieldArgs = {
  placeholder: string;
  text: string;
  mode: InputFieldMode;
  status: 'none' | InputFieldStatus;
  disabled: boolean;
};

const DEFAULT_INPUT_ARGS: InputFieldArgs = {
  placeholder: '$0',
  text: '',
  mode: 'light',
  status: 'none',
  disabled: false,
};

/** The Figma frames are 144px wide. */
const INPUT_FRAME = '144px';

function renderInput(a: InputFieldArgs, extra?: { label?: string }) {
  return onPage(
    a.mode,
    <div style={{ width: INPUT_FRAME }}>
      <InputField
        // Remount when the Text control changes, so it shows that text.
        key={a.text}
        mode={a.mode}
        status={a.status === 'none' ? undefined : a.status}
        disabled={a.disabled}
        placeholder={a.placeholder}
        defaultValue={a.text}
        inputMode="decimal"
        aria-label={extra?.label ?? 'Amount'}
      />
    </div>,
  );
}

function inputCode(a: InputFieldArgs): string {
  const props: string[] = [];
  if (a.mode !== 'light') props.push(`mode="${a.mode}"`);
  if (a.status !== 'none') props.push(`status="${a.status}"`);
  if (a.disabled) props.push('disabled');
  props.push(`placeholder="${a.placeholder}"`);
  props.push('inputMode="decimal"');
  props.push('aria-label="Amount"');
  props.push('value={amount}');
  props.push('onChange={(e) => setAmount(e.target.value)}');
  return `import { InputField } from '@/components/ui/input-field';\n\n<InputField\n  ${props.join('\n  ')}\n/>`;
}

const INPUT_PLAYGROUND: Playground = {
  defaults: DEFAULT_INPUT_ARGS,
  fields: [
    { key: 'placeholder', label: 'Placeholder', type: 'text' },
    { key: 'text', label: 'Text', type: 'text' },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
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
  hint: () => 'Click the field to see the Active state, and type an amount.',
};

const INPUT_STATES: { name: string; args: Partial<InputFieldArgs> }[] = [
  { name: 'Default', args: {} },
  { name: 'Active (focused)', args: { text: '$0' } },
  { name: 'Disabled', args: { disabled: true } },
  { name: 'Warning', args: { status: 'warning', text: '$0' } },
  { name: 'Error', args: { status: 'error', text: '$0' } },
];

/** The Figma sheet: each state, dark and light. Active is shown by
    focusing the field, so it is the one state drawn by the browser. */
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

/** The design's logo stand-in: a plain square, white on dark, grey on light. */
function logoStandIn(mode: SelectMode) {
  return (
    <span
      style={{
        display: 'block',
        background:
          mode === 'dark' ? 'var(--sm-color-icon-1)' : 'var(--sm-color-icon-2)',
      }}
    />
  );
}

const selectOptions = (mode: SelectMode) =>
  ['Option1', 'Option2', 'Option3'].map((label) => ({
    value: label,
    label,
    icon: logoStandIn(mode),
  }));

export type SelectArgs = {
  placeholder: string;
  mode: SelectMode;
  disabled: boolean;
  logos: boolean;
};

const DEFAULT_SELECT_ARGS: SelectArgs = {
  placeholder: 'Select',
  mode: 'light',
  disabled: false,
  logos: true,
};

/** The Figma frames are 144px wide. */
const SELECT_FRAME = '144px';

/** Room under each select for its open menu (field + gap + three rows). */
const SELECT_ROOM = '200px';

function renderSelect(
  a: SelectArgs,
  extra?: { value?: string; open?: boolean; label?: string },
) {
  return onPage(
    a.mode,
    <div
      style={{
        width: SELECT_FRAME,
        minHeight: extra?.open ? SELECT_ROOM : undefined,
      }}
    >
      <Select
        key={`${a.mode}-${a.logos}-${a.disabled}`}
        mode={a.mode}
        disabled={a.disabled}
        placeholder={a.placeholder}
        placeholderIcon={a.logos ? logoStandIn(a.mode) : undefined}
        options={selectOptions(a.mode).map((o) =>
          a.logos ? o : { ...o, icon: undefined },
        )}
        defaultValue={extra?.value ?? null}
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
  props.push('aria-label="Choose an asset"');
  props.push(
    `options={[\n    { value: 'aapl', label: 'Apple', icon: <AppleLogo /> },\n    { value: 'msft', label: 'Microsoft', icon: <MicrosoftLogo /> },\n  ]}`,
  );
  props.push('value={asset}');
  props.push('onValueChange={setAsset}');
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
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
      ],
    },
    { key: 'disabled', label: 'Disabled', type: 'toggle' },
    { key: 'logos', label: 'Logo slot', type: 'toggle' },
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

/** The Figma sheets: each state, dark and light. */
function selectStates() {
  return (
    <div className="flex flex-col" style={{ gap: '12px' }}>
      {SELECT_STATES.map((st) => (
        <div key={st.name} className="flex items-start" style={{ gap: '16px' }}>
          <span
            className="dev-caption"
            style={{ width: '104px', paddingTop: '20px' }}
          >
            {st.name}
          </span>
          {(['dark', 'light'] as const).map((mode) => (
            <span key={mode}>
              {renderSelect(
                { ...DEFAULT_SELECT_ARGS, mode, disabled: !!st.disabled },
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
  icons: boolean;
  disableLast: boolean;
};

const DEFAULT_DROPDOWN_ARGS: DropdownArgs = {
  mode: 'light',
  icons: true,
  disableLast: false,
};

/** Room under the button for its open menu. */
const DROPDOWN_ROOM = '200px';

function renderDropdown(
  a: DropdownArgs,
  onClick?: (label: string) => void,
  open?: boolean,
) {
  return onPage(
    a.mode,
    <div
      style={{
        width: 'var(--pending-menu-w)',
        minHeight: open ? DROPDOWN_ROOM : undefined,
      }}
    >
      <Dropdown
        key={`${a.mode}-${a.icons}-${a.disableLast}`}
        mode={a.mode}
        defaultOpen={open}
        items={['Edit', 'Duplicate', 'Archive'].map((label, i) => ({
          label,
          icon: a.icons ? optionIcon(a.mode) : undefined,
          disabled: a.disableLast && i === 2,
          onSelect: () => onClick?.(label),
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
    `items={[\n    { label: 'Edit', icon: <EditIcon />, onSelect: edit },\n    { label: 'Archive', icon: <ArchiveIcon />, onSelect: archive },\n  ]}`,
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
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
      ],
    },
    { key: 'icons', label: 'Row icons', type: 'toggle' },
    { key: 'disableLast', label: 'Disable last row', type: 'toggle' },
  ],
  render: (a, c) => (
    <div style={{ minHeight: DROPDOWN_ROOM }}>
      {renderDropdown(a as DropdownArgs, c)}
    </div>
  ),
  code: (a) => dropdownCode(a as DropdownArgs),
  hint: () =>
    'Open it with a click or the keyboard: arrows move, Enter runs the action (logged under Actions), Escape closes.',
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
            style={{ width: '104px', paddingTop: '16px' }}
          >
            {st.name}
          </span>
          {(['dark', 'light'] as const).map((mode) => (
            <span key={mode}>
              {renderDropdown(
                { ...DEFAULT_DROPDOWN_ARGS, mode },
                onClick,
                st.open,
              )}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

const DOCK_MODES: ButtonDockMode[] = ['light', 'dark'];

/** Each size in Light and Dark side by side, as in the Figma frames. */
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
          'One primary button across the dock, in the light and dark modes.',
        render: (c) => dockSizes('single', c),
        args: { layout: 'single' },
      },
      {
        id: 'double',
        name: 'Double',
        description:
          'Secondary on the left, primary on the right, in the light and dark modes.',
        render: (c) => dockSizes('double', c),
        args: { layout: 'double' },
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
        id: 'light',
        name: 'Light',
        description: 'Every type in the light mode, without and with the icon.',
        render: () => badgeMode('light'),
        args: { mode: 'light' },
      },
      {
        id: 'dark',
        name: 'Dark',
        description: 'Every type in the dark mode, without and with the icon.',
        render: () => badgeMode('dark'),
        args: { mode: 'dark' },
      },
    ],
  },
  {
    id: 'ui-pill',
    name: 'UI pill',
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
        description: 'Every type, light and dark, at 14px.',
        render: () => calloutSize('md'),
        args: { size: 'md' },
      },
      {
        id: 'small',
        name: 'Small',
        description: 'Every type, light and dark, at 12px.',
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
          'The options: subheading, leading icon and close button, light and dark.',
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
        description: 'Every type on the dark page.',
        render: (c) => bannerMode('dark', c),
        args: { mode: 'dark' },
      },
      {
        id: 'light',
        name: 'Light',
        description:
          'Every type on the light page. Positive, Special and Informative are partly transparent, so the light page shows through.',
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
          'Default and Pressed, dark and light, each on its page colour. Click a Default field to see the Pressed look while focused.',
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
        description: 'Change any option in Controls, or click the radio.',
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
          'A working group with labels: click or use the arrow keys. The third option is disabled.',
        render: () => (
          <div className="flex flex-wrap" style={{ gap: '16px' }}>
            {radioGroup('light')}
            {radioGroup('dark')}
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
            {checkboxList('light')}
            {checkboxList('dark')}
          </div>
        ),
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
          'Default, Disabled, Warning and Error, dark and light. Active is the focused field: click one to see it.',
        render: () => inputStates(),
      },
    ],
  },
  {
    id: 'select',
    name: 'Select',
    group: 'Design system',
    figma:
      'Components file, nodes 383:1975 (Select - Base) and 383:2200 (Select - Main)',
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
        render: () => selectStates(),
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
];
