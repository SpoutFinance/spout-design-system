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
//
// Only the toast itself: showing, stacking and timing toasts out belong to
// whatever presents them. Orca tokens, plus the shadow from the "Pending
// design" block in styles/theme.css. Styles in styles/toast.css.

import type { HTMLAttributes, ReactNode } from 'react';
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
}

export function Toast({
  type = 'success',
  mode = 'light',
  title,
  description,
  icon = true,
  onClose,
  closeLabel = 'Dismiss',
  className,
  ...rest
}: ToastProps) {
  return (
    <div
      // Errors interrupt; the other types wait for a pause.
      role={type === 'error' ? 'alert' : 'status'}
      className={cn('toast', className)}
      data-type={type}
      data-mode={mode}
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
