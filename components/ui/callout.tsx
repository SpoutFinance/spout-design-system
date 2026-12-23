// Callout from the Components file (Figma 305:13405): a tinted box of
// centred text that highlights something the reader should not miss.
//
//   type   success | warning | error | informative | neutral
//   mode   light | dark            set per callout, whatever the app theme
//   size   md | sm                 14 / 12px text; padding 12 / 10 x 20
//
// Orca tokens only: bg tint fills, the status text colour for the mode, the
// label.m.strong / label.s.strong type styles, radius 8. Fills its
// container's width (the Figma frames are 310px). Styles in
// styles/callout.css.

import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type CalloutType =
  | 'success'
  | 'warning'
  | 'error'
  | 'informative'
  | 'neutral';
export type CalloutMode = 'light' | 'dark';
export type CalloutSize = 'md' | 'sm';

export interface CalloutProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  type?: CalloutType;
  mode?: CalloutMode;
  size?: CalloutSize;
  children: ReactNode;
}

const TYPE_STYLE: Record<CalloutSize, string> = {
  md: 'sm-font-label-m-strong',
  sm: 'sm-font-label-s-strong',
};

export function Callout({
  type = 'success',
  mode = 'light',
  size = 'md',
  className,
  children,
  ...rest
}: CalloutProps) {
  return (
    <div
      className={cn('callout', `callout-${size}`, TYPE_STYLE[size], className)}
      data-type={type}
      data-mode={mode}
      {...rest}
    >
      {children}
    </div>
  );
}
