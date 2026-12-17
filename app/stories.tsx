'use client';

// Story registry for the workbench (app/workbench.tsx). Each component lists its
// stories; a story renders a fixed example, and the Playground story is
// driven by the Controls panel. Add a component by adding an entry here.

import type { ReactNode } from 'react';
import {
  CtaButton,
  type CtaIntent,
  type CtaKind,
  type CtaSize,
} from '@/components/ui/cta-button';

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

export interface ButtonArgs {
  label: string;
  kind: CtaKind;
  intent: CtaIntent;
  size: CtaSize;
  icon: 'none' | 'leading' | 'trailing';
  state: 'default' | 'disabled' | 'loading';
  fullWidth: boolean;
}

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

export interface Story {
  id: string;
  name: string;
  /** Free-form example; omitted for the Playground, which reads Controls. */
  render?: (onClick: (label: string) => void) => ReactNode;
  /** Arguments the Controls panel starts from when this story is opened. */
  args?: Partial<ButtonArgs>;
  /** Shown above the canvas. */
  description?: string;
}

export interface ComponentEntry {
  id: string;
  name: string;
  group: string;
  figma?: string;
  stories: Story[];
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
    id: 'button',
    name: 'Button',
    group: 'Design system',
    figma: 'Components file, node 177:1859',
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
          'Dark #353535 on the dark theme, light #ededed on the light theme, #888 text.',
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
];
