"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

export function Modal({
  title,
  onClose,
  children,
  footer,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    function handleClose() {
      onClose();
    }

    dialog.addEventListener("close", handleClose);
    return () => {
      dialog.removeEventListener("close", handleClose);
      if (dialog.open) dialog.close();
    };
  }, [onClose, mounted]);

  if (!mounted) return null;

  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      className="text-ink"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex h-full max-h-[100dvh] min-h-0 flex-col bg-paper-2 sm:h-auto sm:max-h-[calc(100dvh-2rem)] sm:rounded-3xl sm:shadow-2xl">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line/80 px-5 py-4">
          <h2 id="dialog-title" className="min-w-0 font-serif text-2xl leading-tight text-ink sm:text-3xl">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full px-3 text-sm font-semibold text-ink-soft hover:bg-paper"
          >
            Close
          </button>
        </div>
        <div
          className={
            footer
              ? "max-h-[calc(100dvh-14rem)] min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4"
              : "max-h-[calc(100dvh-7rem)] min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4"
          }
        >
          {children}
        </div>
        {footer ? (
          <div className="shrink-0 border-t border-line bg-paper-2 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        ) : null}
      </div>
    </dialog>,
    document.body,
  );
}
