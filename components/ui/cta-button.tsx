'use client';

// CTA button from the Components file (Figma 177:1859).
//
//   kind     primary | secondary     secondary exists for the brand intent only
//   intent   brand | buy | sell      navy / green / red fills
//   size     lg | md | sm            48 / 40 / 28px tall, 16 / 14 / 12px text
//   icon     leadingIcon / trailingIcon (18 / 16 / 14px slot)
//   states   hover (CSS), disabled, loading (spinner on the hover fill)
//
// Built on Orca v1.0 tokens: colours are the sm-color-cta-* tokens, type is
// the Orca cta style for the size (sm-font-cta-l / m / s), spacing is the
// space-* scale. Styles in styles/cta-button.css. Disabled follows the theme:
// cta.disabled.1 on dark, cta.disabled.2 on light.
//
// Separate from components/ui/button.tsx (the generic react-aria button) so
// adopting this design is an explicit, screen-by-screen change.

import Image from 'next/image';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type CtaKind = 'primary' | 'secondary';
export type CtaIntent = 'brand' | 'buy' | 'sell';
export type CtaSize = 'lg' | 'md' | 'sm';

export interface CtaButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  kind?: CtaKind;
  intent?: CtaIntent;
  size?: CtaSize;
  /** Replaces the label with a spinner and blocks clicks. */
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  /** Stretch to the container's width (the design's 360px frames are fill). */
  fullWidth?: boolean;
  children: ReactNode;
}

const SPINNER: Record<CtaSize, number> = { lg: 18, md: 16, sm: 14 };
// Orca type style per button size.
const TYPE: Record<CtaSize, string> = {
  lg: 'sm-font-cta-l',
  md: 'sm-font-cta-m',
  sm: 'sm-font-cta-s',
};

export function CtaButton({
  kind = 'primary',
  intent = 'brand',
  size = 'lg',
  loading = false,
  leadingIcon,
  trailingIcon,
  fullWidth = false,
  disabled,
  className,
  type = 'button',
  children,
  ...rest
}: CtaButtonProps) {
  // The design has no secondary buy / sell; fall back to brand.
  const tone = kind === 'secondary' ? 'secondary' : intent;
  const px = SPINNER[size];
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'cta-btn',
        `cta-btn-${size}`,
        TYPE[size],
        `cta-btn-${tone}`,
        loading && 'cta-btn-loading',
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {/* Label (and icons) always lay out, so a button keeps its width
          when it starts loading; while loading they are hidden and the
          spinner sits centred over them. */}
      <span
        className="cta-btn-content"
        aria-hidden={loading || undefined}
        style={loading ? { visibility: 'hidden' } : undefined}
      >
        {leadingIcon && (
          <span className="cta-btn-icon" aria-hidden="true">
            {leadingIcon}
          </span>
        )}
        <span>{children}</span>
        {trailingIcon && (
          <span className="cta-btn-icon" aria-hidden="true">
            {trailingIcon}
          </span>
        )}
      </span>
      {loading && (
        <>
          <Image
            src={`/icons/button/spinner-${px}.svg`}
            alt=""
            width={px}
            height={px}
            className="cta-btn-spinner"
            unoptimized
          />
          {/* Keeps the button's accessible name while the label is hidden. */}
          <span className="sr-only">{children}</span>
        </>
      )}
    </button>
  );
}
