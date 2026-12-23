'use client';

// Banner from the Components file (Figma 344:620): a full-width strip of
// centred text across the top of a page, such as an announcement.
//
//   type        default | caution | positive | special | informative
//               the gradient fill
//   mode        light | dark   the bottom divider; set per banner
//   onDismiss   shows the close button (the design's "dismissible")
//
// Text is white in every variant. The gradients, the divider width and the
// type style are not in Orca v1.0 and come from the "Pending design" block
// in styles/theme.css. Styles in styles/banner.css.

import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type BannerType =
  | 'default'
  | 'caution'
  | 'positive'
  | 'special'
  | 'informative';
export type BannerMode = 'light' | 'dark';

export interface BannerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  type?: BannerType;
  mode?: BannerMode;
  /** Shows the close button and is called when it is pressed. */
  onDismiss?: () => void;
  /** Accessible name of the close button. */
  dismissLabel?: string;
  children: ReactNode;
}

export function Banner({
  type = 'default',
  mode = 'light',
  onDismiss,
  dismissLabel = 'Dismiss',
  className,
  children,
  ...rest
}: BannerProps) {
  return (
    <div
      className={cn('banner', className)}
      data-type={type}
      data-mode={mode}
      {...rest}
    >
      <p className="banner-text pending-font-nav-pill-s">{children}</p>
      {onDismiss && (
        <button
          type="button"
          className="banner-close"
          aria-label={dismissLabel}
          onClick={onDismiss}
        />
      )}
    </div>
  );
}
