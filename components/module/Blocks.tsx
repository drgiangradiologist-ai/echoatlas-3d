'use client';
import { VIEW_BY_ID, type ViewId } from '@/data/views';
import type { Block } from '@/lib/types';
import { SourceBadge } from '../ui/SourceBadge';

/** Mọi kiểu nội dung trong dữ liệu được vẽ ở đây; thêm kiểu mới = thêm một nhánh. */
export function Blocks({ blocks, onView }: { blocks: Block[]; onView: (v: ViewId) => void }) {
  return <div className="space-y-4">{blocks.map((b, i) => <BlockView key={i} b={b} onView={onView} />)}</div>;
}

function BlockView({ b, onView }: { b: Block; onView: (v: ViewId) => void }) {
  switch (b.type) {
    case 'text': return <p className="max-w-[68ch]">{b.body}</p>;
    case 'steps':
      return (
        <ol className="space-y-3">
          {b.items.map((s, i) => (
            <li key={s.title} className="grid grid-cols-[28px_minmax(0,1fr)] gap-3">
              <span className="num mt-0.5 flex h-7 w-7 items-center justify-center rounded-full border border-edge text-sm">{i + 1}</span>
              <div>
                <p className="flex flex-wrap items-baseline gap-x-3 font-medium">
                  {s.title}
                  {s.view && <button type="button" onClick={() => onView(s.view!)} className="min-h-6 text-[13px] font-normal text-focus underline underline-offset-2 pointer-coarse:min-h-10">Xem {VIEW_BY_ID[s.view].abbr}</button>}
                </p>
                <p className="mt-0.5 max-w-[68ch] text-text/85">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      );
    case 'bullets': return <ul className="max-w-[70ch] list-disc space-y-1.5 pl-5 marker:text-muted">{b.items.map((x) => <li key={x}>{x}</li>)}</ul>;
    case 'settings':
      return (
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead className="bg-raised text-muted"><tr><th className="px-3 py-2 font-medium">Nút chỉnh</th><th className="px-3 py-2 font-medium">Mục tiêu</th><th className="px-3 py-2 font-medium">Dấu hiệu chỉnh sai</th></tr></thead>
            <tbody className="divide-y divide-line">{b.items.map((r) => <tr key={r.control}><th scope="row" className="px-3 py-2 align-top font-medium">{r.control}</th><td className="px-3 py-2 align-top">{r.aim}</td><td className="px-3 py-2 align-top text-text/85">{r.error}</td></tr>)}</tbody>
          </table>
        </div>
      );
    case 'formula':
      return (
        <div className="rounded-lg border border-line bg-well p-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-muted">{b.name}</p><SourceBadge source={b.source} /></div>
          <p className="num mt-1 text-lg">{b.expr}</p>
          {b.note && <p className="mt-1 text-sm text-text/85">{b.note}</p>}
        </div>
      );
    case 'table':
      return (
        <div>
          <div className="max-w-[76ch] overflow-x-auto rounded-lg border border-line">
            <table className="w-full text-left text-sm">
              <thead className="bg-raised text-muted"><tr>{b.head.map((h, i) => <th key={i} scope="col" className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">
                {b.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => (i === 0 ? <th key={i} scope="row" className="px-3 py-2 align-top font-medium">{c}</th> : <td key={i} className="px-3 py-2 align-top text-text/85">{c}</td>))}</tr>)}
              </tbody>
            </table>
          </div>
          {b.source && <div className="mt-2"><SourceBadge source={b.source} /></div>}
        </div>
      );
    case 'callout':
      return (
        <div className="rounded-lg bg-raised p-3">
          <p className="max-w-[72ch]">{b.body}</p>
          {b.source && <div className="mt-2"><SourceBadge source={b.source} /></div>}
        </div>
      );
  }
}
