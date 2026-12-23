// Badge from the Components file (Figma 241:10384): a pill that labels a
// status.
//
//   type   positive | caution | informative | negative | neutral
//   mode   light | dark            set per badge, whatever the app theme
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

export interface BadgeProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  type?: BadgeType;
  mode?: BadgeMode;
  /** Shows the status icon before the label. */
  icon?: boolean;
  children: ReactNode;
}

export function Badge({
  type = 'positive',
  mode = 'light',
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
      {...rest}
    >
      {icon && <span className="badge-icon" aria-hidden="true" />}
      {children}
    </span>
  );
}
