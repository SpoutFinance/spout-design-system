'use client';

// UI pill from the Components file (Figma 262:11838): a small rounded button
// for choices such as a time range or a filter.
//
//   kind     primary | secondary | tertiary   navy / charcoal / light grey
//   size     lg | md | sm                     40 / 32 / 26px tall
//   stroke   adds the design's 1.5px outline, drawn outside the pill
//   states   hover (CSS)
//
// Orca tokens for fills, text and spacing. Pill corners, the stroke width,
// stroke colours and the three UI pill type styles are not in Orca v1.0 and
// come from the "Pending design" block in styles/theme.css. Styles in
// styles/ui-pill.css.

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type UiPillKind = 'primary' | 'secondary' | 'tertiary';
export type UiPillSize = 'lg' | 'md' | 'sm';

export interface UiPillProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  kind?: UiPillKind;
  size?: UiPillSize;
  /** The design's 1.5px outline. */
  stroke?: boolean;
  /** Stretch to the container's width (the Figma frames are 104px). */
  fullWidth?: boolean;
  children: ReactNode;
}

// Type style per size (pending: Orca has no UI pill styles yet).
const TYPE: Record<UiPillSize, string> = {
  lg: 'pending-font-ui-pill-l',
  md: 'pending-font-ui-pill-m',
  sm: 'pending-font-ui-pill-s',
};

export function UiPill({
  kind = 'primary',
  size = 'lg',
  stroke = false,
  fullWidth = false,
  className,
  type = 'button',
  children,
  ...rest
}: UiPillProps) {
  return (
    <button
      type={type}
      className={cn(
        'ui-pill',
        `ui-pill-${size}`,
        TYPE[size],
        fullWidth && 'ui-pill-full',
        className,
      )}
      data-kind={kind}
      data-stroke={stroke || undefined}
      {...rest}
    >
      {children}
    </button>
  );
}
