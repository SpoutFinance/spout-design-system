'use client';

// Nav pill, called "UI Pill" in the Components file (Figma 262:11838): a small rounded button
// for choices such as a time range or a filter.
//
//   kind     primary | secondary | tertiary   navy / charcoal / light grey
//   size     lg | md | sm                     40 / 32 / 26px tall
//   stroke   adds the design's 1.5px outline, drawn outside the pill
//   states   hover and keyboard focus (CSS): a band of light sweeps across
//            the pill, as on spout-client-web's nav pills
//
// Orca tokens for fills, text and spacing. Pill corners, the stroke width,
// stroke colours and the three nav pill type styles are not in Orca v1.0 and
// come from the "Pending design" block in styles/theme.css. Styles in
// styles/nav-pill.css.

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type NavPillKind = 'primary' | 'secondary' | 'tertiary';
export type NavPillSize = 'lg' | 'md' | 'sm';

export interface NavPillProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  kind?: NavPillKind;
  size?: NavPillSize;
  /** The design's 1.5px outline. */
  stroke?: boolean;
  /** Stretch to the container's width (the Figma frames are 104px). */
  fullWidth?: boolean;
  children: ReactNode;
}

// Type style per size (pending: Orca has no nav pill styles yet).
const TYPE: Record<NavPillSize, string> = {
  lg: 'pending-font-nav-pill-l',
  md: 'pending-font-nav-pill-m',
  sm: 'pending-font-nav-pill-s',
};

export function NavPill({
  kind = 'primary',
  size = 'lg',
  stroke = false,
  fullWidth = false,
  className,
  type = 'button',
  children,
  ...rest
}: NavPillProps) {
  return (
    <button
      type={type}
      className={cn(
        'nav-pill',
        `nav-pill-${size}`,
        TYPE[size],
        fullWidth && 'nav-pill-full',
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
