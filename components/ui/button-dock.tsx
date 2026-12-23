'use client';

// Button dock from the Components file (Figma 225:6346): the bar that holds a
// screen's main action at the bottom of a mobile view.
//
//   layout   single (primary only) | double (secondary left, primary right)
//            set by whether `secondary` is passed
//   size     lg | md | sm            the CtaButton size; dock 96 / 88 / 76 tall
//   mode     light | dark            surface.primary fill, divider.1 top line;
//            set per dock, whatever the app theme (default light)
//   background  true | false       false removes the fill and the top line and
//            keeps the frame and spacing, so the page shows through
//
// Built from CtaButton, so the buttons keep its hover, disabled and loading
// states. Orca tokens only; styles in styles/button-dock.css. The dock fills
// its container's width; place it (fixed, sticky or in flow) where it is used.

import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { CtaButton, type CtaButtonProps, type CtaSize } from './cta-button';

/** One dock button: any CtaButton prop except those the dock decides. */
export type ButtonDockAction = Omit<
  CtaButtonProps,
  'kind' | 'size' | 'fullWidth' | 'children'
> & { label: ReactNode };

export type ButtonDockMode = 'light' | 'dark';

export interface ButtonDockProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  size?: CtaSize;
  /** Light or dark dock, whatever the app theme. Default light. */
  mode?: ButtonDockMode;
  /** False removes the fill and top line; size and spacing stay. Default
      true. */
  background?: boolean;
  /** The main action, on the right in a double dock. */
  primary: ButtonDockAction;
  /** Adds a secondary button on the left: the design's double layout. */
  secondary?: Omit<ButtonDockAction, 'intent'>;
}

export function ButtonDock({
  size = 'lg',
  mode = 'light',
  background = true,
  primary,
  secondary,
  className,
  ...rest
}: ButtonDockProps) {
  const { label: primaryLabel, ...primaryProps } = primary;
  return (
    <div
      className={cn('btn-dock', className)}
      data-layout={secondary ? 'double' : 'single'}
      data-mode={mode}
      data-background={background ? undefined : 'none'}
      {...rest}
    >
      {secondary &&
        (() => {
          const { label, ...props } = secondary;
          return (
            <CtaButton {...props} kind="secondary" size={size} fullWidth>
              {label}
            </CtaButton>
          );
        })()}
      <CtaButton {...primaryProps} kind="primary" size={size} fullWidth>
        {primaryLabel}
      </CtaButton>
    </div>
  );
}
