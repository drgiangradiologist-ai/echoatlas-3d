'use client';
import { useEffect, useRef, type ReactNode } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
  /** ẩn thanh tiêu đề (Command Palette tự có ô tìm kiếm) */
  bare?: boolean;
}

export function Dialog({ open, onClose, title, children, className = '', bare }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className={`m-auto max-h-[88dvh] w-[min(680px,calc(100vw-24px))] overflow-hidden rounded-xl border border-edge bg-panel p-0 text-text ${className}`}
    >
      {open && (bare ? children : (
        <div className="flex max-h-[88dvh] flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
            <h2 className="text-xl">{title}</h2>
            <button type="button" className="btn btn-quiet -mr-2 -mt-1" onClick={onClose}>Đóng</button>
          </div>
          <div className="overflow-y-auto px-5 py-4">{children}</div>
        </div>
      ))}
    </dialog>
  );
}
