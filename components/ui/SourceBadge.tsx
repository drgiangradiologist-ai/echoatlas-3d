'use client';
import { useEffect, useId, useRef, useState } from 'react';
import { GUIDELINE_BY_ID } from '@/data/guidelines';
import type { ReviewState, SourceRef } from '@/lib/types';

export const REVIEW: Record<ReviewState, { label: string; detail: string }> = {
  pending: { label: 'Chờ đối chiếu', detail: 'Soạn theo kiến thức chuyên môn, chưa mở nguyên bản để đối chiếu.' },
  crosschecked: { label: 'Đã khớp nguồn', detail: 'Đã so với nguyên bản hoặc nguồn tra cứu khi soạn (12/2026). Chưa có bác sĩ ký duyệt.' },
  'signed-off': { label: 'Đã ký duyệt', detail: 'Bác sĩ phụ trách đã đối chiếu nguyên bản.' },
};

/** Vòng rỗng → nửa → đầy: mức kiểm chứng tăng dần, không phụ thuộc màu. */
export function ReviewMark({ review }: { review: ReviewState }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className="shrink-0">
      <circle cx="5" cy="5" r="4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      {review === 'crosschecked' && <path d="M5 1a4 4 0 0 1 0 8Z" fill="currentColor" />}
      {review === 'signed-off' && <circle cx="5" cy="5" r="4" fill="currentColor" />}
    </svg>
  );
}

/** `full`: giữ phần trong ngoặc của nhãn, dùng khi các nguồn cùng năm đứng cạnh nhau. */
export function SourceBadge({ source, full }: { source: SourceRef; full?: boolean }) {
  const g = GUIDELINE_BY_ID[source.id];
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top?: number; bottom?: number }>({ left: 0 });
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Escape') return;
      if (e.type === 'pointerdown' && (pop.current?.contains(e.target as Node) || btn.current?.contains(e.target as Node))) return;
      if (e instanceof KeyboardEvent) { e.stopPropagation(); e.preventDefault(); }
      setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close, true);
    document.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close, true);
      document.removeEventListener('scroll', close, true);
    };
  }, [open]);

  if (!g) return <span className="text-[13px] text-severe">Thiếu nguồn: {source.id}</span>;
  const old = g.status === 'superseded';
  const toggle = () => {
    const r = btn.current!.getBoundingClientRect();
    const left = Math.max(12, Math.min(r.left, window.innerWidth - 332));
    setPos(r.bottom + 230 < window.innerHeight ? { left, top: r.bottom + 6 } : { left, bottom: window.innerHeight - r.top + 6 });
    setOpen((o) => !o);
  };
  return (
    <>
      <button
        ref={btn}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={id}
        aria-label={`Nguồn ${g.short}, ${old ? 'đã bị thay thế' : 'còn hiệu lực'}, ${REVIEW[source.review].label.toLowerCase()}`}
        className={`inline-flex min-h-6 max-w-full items-center whitespace-nowrap gap-1.5 rounded border px-1.5 text-left text-[13px] leading-tight pointer-coarse:min-h-9 ${old ? 'border-moderate/60 text-moderate' : 'border-edge text-muted hover:text-text'}`}
      >
        <ReviewMark review={source.review} />
        <span className={old ? 'line-through' : ''}>{full ? g.short : g.short.replace(/ \(.*\)$/, '')}</span>
        {old && <span className="hidden xl:inline">cũ</span>}
      </button>
      {open && (
        <div ref={pop} id={id} role="dialog" aria-label={`Chi tiết nguồn ${g.short}`} style={pos} className="fixed z-50 w-80 rounded-lg border border-edge bg-raised p-4 text-left text-sm font-normal whitespace-normal text-text shadow-2xl">
          <p className="font-medium">{g.title}</p>
          <p className="mt-1 text-[13px] text-muted">{g.citation}{source.locator ? `, ${source.locator}` : ''}</p>
          <p className="mt-3 text-[13px]">
            {old
              ? <span className="text-moderate">Đã bị thay thế{g.supersededBy ? ` bởi ${GUIDELINE_BY_ID[g.supersededBy].short}` : ''}. Chỉ dùng để đọc báo cáo cũ.</span>
              : <span className="text-normal">Còn hiệu lực</span>}
          </p>
          <p className="mt-2 flex gap-2 text-[13px]"><span className="mt-1"><ReviewMark review={source.review} /></span><span>{REVIEW[source.review].label}. {REVIEW[source.review].detail}</span></p>
          {g.doi && <a className="mt-3 inline-block text-[13px] text-focus underline underline-offset-2" href={`https://doi.org/${g.doi}`} target="_blank" rel="noreferrer">Mở nguyên bản (DOI)</a>}
        </div>
      )}
    </>
  );
}
