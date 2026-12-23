'use client';

// Modal (Figma SF-Internal-Dashboard 4231:8635): a title bar, content, and
// one or two buttons.
//
//   title        text of the bar at the top
//   heading      optional heading above the content
//   subheading   optional text under the heading
//   children     anything else; the modal grows with it
//   primary / secondary   one or two buttons, always the medium Button dock
//                without its background
//   mode         light | dark      set per modal, whatever the app theme
//   layout       web | mobile     mobile is a sheet on the bottom edge with the
//                phone text sizes; Modal picks by screen width (auto)
//   minHeight    optional; the buttons stay at the bottom
//
// 435px wide on the web; the mobile sheet (Figma 2810:93624) fills the screen's
// width. Both have 24px around the content and under the buttons, 36px between the two.
//
// Modal is the real thing: a <dialog> over the page that keeps focus inside
// and closes with the cross, Escape or a click outside. It is controlled: it
// calls onClose, and you set `open` to false. ModalCard is the same look in
// flow, for previews and docs. Styles in styles/modal.css.

import {
  type MouseEvent,
  type ReactNode,
  type SyntheticEvent,
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
} from 'react';
import { cn } from '@/lib/utils';
import { ButtonDock, type ButtonDockAction } from './button-dock';

export type ModalMode = 'light' | 'dark';
export type ModalLayout = 'web' | 'mobile';

/** Orca's mobile grid: up to 767px. */
const MOBILE_QUERY = '(max-width: 767px)';

function subscribeMobile(onChange: () => void) {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function useIsMobile() {
  return useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}

/** Each layout's text styles. */
const TYPE = {
  web: {
    title: 'pending-font-modal-title',
    heading: 'pending-font-modal-heading',
    subheading: 'sm-font-label-l',
  },
  mobile: {
    title: 'pending-font-modal-title-mobile',
    heading: 'pending-font-modal-heading-mobile',
    subheading: 'pending-font-modal-subheading-mobile',
  },
} as const;

export interface ModalCardProps {
  title: ReactNode;
  heading?: ReactNode;
  subheading?: ReactNode;
  children?: ReactNode;
  /** The main action, on the right when there are two. */
  primary?: ButtonDockAction;
  /** Adds a secondary button on the left. Needs `primary`. */
  secondary?: Omit<ButtonDockAction, 'intent'>;
  mode?: ModalMode;
  /** Web card or mobile sheet. Default web. */
  layout?: ModalLayout;
  /** Any CSS length. The modal still grows past it to fit its content. */
  minHeight?: string;
  /** Called by the cross. Without it there is no cross. */
  onClose?: () => void;
  /** Accessible name of the cross. */
  closeLabel?: string;
  /** Id for the title, when something outside needs to point at it. */
  titleId?: string;
  className?: string;
}

export function ModalCard({
  title,
  heading,
  subheading,
  children,
  primary,
  secondary,
  mode = 'light',
  layout = 'web',
  minHeight,
  onClose,
  closeLabel = 'Close',
  titleId,
  className,
}: ModalCardProps) {
  const type = TYPE[layout];
  return (
    <div
      className={cn('modal', className)}
      data-mode={mode}
      data-layout={layout}
      style={minHeight ? { minHeight } : undefined}
    >
      <div className="modal-header">
        <h2 id={titleId} className={cn('modal-title', type.title)}>
          {title}
        </h2>
        {onClose && (
          <button
            type="button"
            className="modal-close"
            aria-label={closeLabel}
            onClick={onClose}
          >
            <span className="modal-close-icon" aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="modal-body">
        {(heading || subheading) && (
          <div className="modal-text">
            {heading && (
              <h3 className={cn('modal-heading', type.heading)}>{heading}</h3>
            )}
            {subheading && (
              <p className={cn('modal-subheading', type.subheading)}>
                {subheading}
              </p>
            )}
          </div>
        )}
        {children}
      </div>
      {primary && (
        <ButtonDock
          className="modal-actions"
          size="md"
          mode={mode}
          background={false}
          primary={primary}
          secondary={secondary}
        />
      )}
    </div>
  );
}

export interface ModalProps extends Omit<ModalCardProps, 'titleId' | 'layout'> {
  /** Default auto: the mobile sheet up to 767px, the web modal above. */
  layout?: ModalLayout | 'auto';
  open: boolean;
  /** Called by the cross, Escape and a click outside. */
  onClose: () => void;
  /** False keeps the modal open when the page around it is clicked. */
  closeOnOutsideClick?: boolean;
}

export function Modal({
  open,
  onClose,
  closeOnOutsideClick = true,
  layout = 'auto',
  ...card
}: ModalProps) {
  const isMobile = useIsMobile();
  const shown = layout === 'auto' ? (isMobile ? 'mobile' : 'web') : layout;
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // Where the press began, so dragging out of the modal does not close it.
  const pressedOutside = useRef(false);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      // Start on the modal itself rather than on its cross.
      el.focus();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  const isSelf = (e: SyntheticEvent) => e.target === e.currentTarget;

  return (
    // The keyboard's way out is Escape, handled by onCancel.
    // biome-ignore lint/a11y/useKeyWithClickEvents: see above
    <dialog
      ref={dialog}
      className="modal-dialog"
      data-mode={card.mode ?? 'light'}
      data-layout={shown}
      aria-labelledby={titleId}
      tabIndex={-1}
      onCancel={(e) => {
        if (!isSelf(e)) return;
        e.preventDefault();
        onClose();
      }}
      // The browser can close a dialog by itself; keep `open` in step.
      onClose={(e) => isSelf(e) && open && onClose()}
      onMouseDown={(e) => {
        pressedOutside.current = isSelf(e);
      }}
      onClick={(e: MouseEvent) => {
        if (closeOnOutsideClick && isSelf(e) && pressedOutside.current)
          onClose();
      }}
    >
      {open && (
        <ModalCard
          {...card}
          layout={shown}
          titleId={titleId}
          onClose={onClose}
        />
      )}
    </dialog>
  );
}
