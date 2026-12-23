'use client';

// Toast from the Components file: "Base Toast" (Figma 324:15697) and its
// "Toast" states (Figma 324:15946), as one component.
//
//   type          success | warning | error | informative | neutral
//                 the colour of the status icon
//   mode          light | dark       set per toast, whatever the app theme
//   title         the toast's heading (heading.ui.s)
//   description   optional line under it, the design's "subheading"
//   icon          the design's leading status icon, on by default
//   onClose       shows the close button: the design's "persistent" toast,
//                 which stays until dismissed
//   open          shows the toast, on by default. Set it to false to close it,
//                 from the close button or a timer
//   slide         slides up from the bottom when it opens and back down when
//                 it closes, for a toast at the bottom of the screen. Keep the
//                 toast rendered and use `open`, so it has time to slide out
//
// Only the toast itself: showing, stacking and timing toasts out belong to
// whatever presents them. Orca tokens, plus the shadow from the "Pending
// design" block in styles/theme.css. Styles in styles/toast.css.

import { type HTMLAttributes, type ReactNode, useState } from 'react';
import { cn } from '@/lib/utils';

export type ToastType =
  | 'success'
  | 'warning'
  | 'error'
  | 'informative'
  | 'neutral';
export type ToastMode = 'light' | 'dark';

export interface ToastProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  type?: ToastType;
  mode?: ToastMode;
  title: ReactNode;
  /** The line under the title (the design's subheading). */
  description?: ReactNode;
  /** Shows the leading status icon. */
  icon?: boolean;
  /** Shows the close button and is called when it is pressed. */
  onClose?: () => void;
  /** Accessible name of the close button. */
  closeLabel?: string;
  /** Whether the toast shows. */
  open?: boolean;
  /** Slides up from the bottom on opening, back down on closing. */
  slide?: boolean;
}

export function Toast({
  type = 'success',
  mode = 'light',
  title,
  description,
  icon = true,
  onClose,
  closeLabel = 'Dismiss',
  open = true,
  slide = false,
  className,
  onAnimationEnd,
  ...rest
}: ToastProps) {
  // Stays on the page after closing until it has slid out.
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  if (!open && present && !slide) setPresent(false);
  if (!open && !present) return null;

  return (
    <div
      // Errors interrupt; the other types wait for a pause.
      role={type === 'error' ? 'alert' : 'status'}
      className={cn('toast', className)}
      data-type={type}
      data-mode={mode}
      data-slide={slide ? (open ? 'in' : 'out') : undefined}
      onAnimationEnd={(e) => {
        onAnimationEnd?.(e);
        // By name: the slide in may only just have ended when it closes.
        if (!open && e.animationName === 'toast-slide-out') setPresent(false);
      }}
      {...rest}
    >
      <div className="toast-body">
        {icon && <span className="toast-icon" aria-hidden="true" />}
        <div className="toast-text">
          <p className="toast-title sm-font-heading-ui-s">{title}</p>
          {description && (
            <p className="toast-description sm-font-label-m">{description}</p>
          )}
        </div>
      </div>
      {onClose && (
        <button
          type="button"
          className="toast-close"
          aria-label={closeLabel}
          onClick={onClose}
        />
      )}
    </div>
  );
}
