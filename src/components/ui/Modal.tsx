import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidthClass?: string;
  eyebrow?: string;
  hideHeader?: boolean;
}

/** Accessible modal dialog: focus moves in, Tab stays inside, Escape closes,
    background scroll is locked and focus returns to the trigger. */
export function Modal({ title, onClose, children, maxWidthClass = 'max-w-lg', eyebrow, hideHeader = false }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const panel = panelRef.current;
    const focusableSelector =
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const focusFirst = () => {
      const focusable = panel?.querySelectorAll<HTMLElement>(focusableSelector);
      if (focusable && focusable.length > 0) {
        focusable[0].focus();
      } else {
        panel?.focus();
      }
    };
    const timer = window.setTimeout(focusFirst, 30);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(focusableSelector)).filter(
        (element) => element.offsetParent !== null || element === document.activeElement,
      );
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousFocus && typeof previousFocus.focus === 'function') {
        window.setTimeout(() => previousFocus.focus(), 0);
      }
    };
  }, [onClose]);

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-night/55 p-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="presentation"
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        initial={{ opacity: 0, y: 26, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.28, ease: [0.22, 0.9, 0.3, 1] }}
        className={`paper-card relative max-h-[92dvh] w-full ${maxWidthClass} overflow-y-auto overscroll-contain rounded-[1.75rem] p-5 shadow-lift outline-none sm:rounded-[2.2rem] sm:p-7`}
      >
        {!hideHeader && (
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              {eyebrow && <p className="font-hand text-xl text-burnt">{eyebrow}</p>}
              <h2 className="text-2xl font-extrabold leading-tight sm:text-3xl">{title}</h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brown/20 bg-cream text-xl font-bold text-brown transition hover:bg-[#f3e0c4] active:scale-95"
              aria-label="Close dialog"
            >
              ×
            </button>
          </div>
        )}
        {hideHeader && (
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-brown/20 bg-cream/95 text-xl font-bold text-brown shadow-soft transition hover:bg-[#f3e0c4] active:scale-95"
            aria-label="Close dialog"
          >
            ×
          </button>
        )}
        {children}
      </motion.div>
    </motion.div>,
    document.body,
  );
}
