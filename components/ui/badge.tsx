// Badge from the Components file (Figma 241:10384): a label for a
// status.
//
//   type   positive | caution | informative | negative | neutral
//   mode   light | dark            set per badge, whatever the app theme
//   shape  rounded | square        pill corners as in Figma, or 6px
//                                  ones; everything else is the same
//   icon   true shows the design's 16px status icon before the label
//
// Orca tokens only: the fills are the bg tint tokens, text and icon use the
// status text and icon tokens for the mode, type is sm-font-tag. Styles in
// styles/badge.css.

import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type BadgeType =
  | 'positive'
  | 'caution'
  | 'informative'
  | 'negative'
  | 'neutral';
export type BadgeMode = 'light' | 'dark';
export type BadgeShape = 'rounded' | 'square';

export interface BadgeProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  type?: BadgeType;
  mode?: BadgeMode;
  /** Pill corners or slightly rounded square ones. Default rounded. */
  shape?: BadgeShape;
  /** Shows the status icon before the label. */
  icon?: boolean;
  children: ReactNode;
}

export function Badge({
  type = 'positive',
  mode = 'light',
  shape = 'rounded',
  icon = false,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn('badge', 'sm-font-tag', className)}
      data-type={type}
      data-mode={mode}
      data-shape={shape}
      {...rest}
    >
      {icon && <span className="badge-icon" aria-hidden="true" />}
      {children}
    </span>
  );
}
