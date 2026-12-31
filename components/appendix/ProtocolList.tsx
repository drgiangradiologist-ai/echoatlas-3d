'use client';
import Link from 'next/link';
import { CALCULATORS } from '@/data/calculators';
import { MODULE_BY_SLUG } from '@/data/modules';
import { PROTOCOLS, type QuickProtocol } from '@/data/protocols';
import { TEE_BY_ID, VIEW_BY_ID } from '@/data/views';
import { to } from '@/lib/routes';
import { VisualSpecView } from '../panel/VisualSpecView';
import { TONE } from '../ui/level';
import { SourceBadge } from '../ui/SourceBadge';

/** Giao thức theo câu hỏi lâm sàng. `onOpen` chuyển sang tab máy tính hoặc bảng chấm điểm của cùng trang. */
export function ProtocolList({ area, onOpen }: { area: QuickProtocol['area']; onOpen: (focus: string) => void }) {
  return (
    <div className="space-y-3">
      {PROTOCOLS.filter((p) => p.area === area).map((p, i) => (
        <details key={p.id} id={p.id} open={i === 0} className="group rounded-lg border border-line bg-panel">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-4 [&::-webkit-details-marker]:hidden">
            <span><span className="block font-display text-lg leading-snug font-semibold">{p.question}</span><span className="mt-0.5 block text-sm text-muted">{p.method}</span></span>
            <svg width="12" height="12" viewBox="0 0 10 10" aria-hidden className="mt-2 shrink-0 text-muted transition-transform group-open:rotate-90"><path d="m3 1 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
          </summary>
          <Protocol p={p} onOpen={onOpen} />
        </details>
      ))}
    </div>
  );
}

function Protocol({ p, onOpen }: { p: QuickProtocol; onOpen: (focus: string) => void }) {
  const calc = p.calculator && CALCULATORS.find((c) => c.id === p.calculator);
  return (
    <div className="space-y-6 border-t border-line p-4">
      {p.avoid && (
        <div className="rounded-md border border-severe/50 px-3 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-base">Không làm khi</h3><SourceBadge source={p.avoid.source} /></div>
          <ul className="mt-1.5 grid list-disc gap-x-8 gap-y-1 pl-5 text-sm marker:text-severe sm:grid-cols-2">{p.avoid.absolute.map((x) => <li key={x}>{x}</li>)}</ul>
          {p.avoid.relative && <p className="mt-2 text-sm"><span className="font-medium">Cân nhắc kỹ: </span>{p.avoid.relative.map((x, i) => (i ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join('; ')}.</p>}
        </div>
      )}
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-2 text-base">Làm</h3>
          <ol className="list-decimal space-y-1.5 pl-5 marker:text-muted">{p.steps.map((s) => <li key={s.text}>{s.text}{s.view && <span className="text-[13px] text-muted"> ({VIEW_BY_ID[s.view].abbr})</span>}{s.tee && <>{' '}<button type="button" onClick={() => onOpen(`tee:${s.tee}`)} className="text-[13px] text-focus underline underline-offset-2 pointer-coarse:py-2" aria-label={`Xem mặt cắt ${TEE_BY_ID[s.tee].abbr}`}>{TEE_BY_ID[s.tee].abbr}, {TEE_BY_ID[s.tee].angle}°</button></>}</li>)}</ol>
        </div>
        <div>
          <h3 className="mb-2 text-base">Đọc</h3>
          <ul className="space-y-2.5">{p.answers.map((r) => <li key={r.finding} className="grid grid-cols-[10px_minmax(0,1fr)] gap-2.5"><i aria-hidden className="mt-[7px] h-2.5 w-2.5 rounded-full" style={{ background: TONE[r.tone].color }} /><span>{r.finding}<span className="block font-medium"><span className="sr-only">{TONE[r.tone].label}: </span>{r.meaning}</span></span></li>)}</ul>
        </div>
      </div>
      {p.visuals && (
        <div className="grid gap-3 sm:grid-cols-3">
          {p.visuals.map((v) => (
            <figure key={v.label}>
              <div className="aspect-[4/3] overflow-hidden rounded-md bg-well"><VisualSpecView spec={v.visual} label={`Ảnh mô phỏng: ${v.label}`} /></div>
              <figcaption className="mt-1.5 text-[13px] leading-snug text-muted"><span className="block text-sm font-medium text-text">{v.label}</span>{v.caption}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {p.table && (
        <div>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="text-base">{p.table.title}</h3><SourceBadge source={p.table.source} /></div>
          <div className="overflow-x-auto rounded-md border border-line">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead><tr className="border-b border-line bg-raised">{p.table.head.map((h) => <th key={h} scope="col" className="px-3 py-2 font-medium">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">{p.table.rows.map((r) => <tr key={r.join()}>{r.map((c, i) => (i ? <td key={i} className="px-3 py-2 align-top">{c}</td> : <th key={i} scope="row" className="px-3 py-2 align-top font-medium">{c}</th>))}</tr>)}</tbody>
            </table>
          </div>
        </div>
      )}
      {p.stop && <p className="rounded-md border border-severe/50 px-3 py-2 text-sm">{p.stop}</p>}
      {p.traps && (
        <div><h3 className="mb-1.5 text-base">Dễ nhầm</h3><ul className="list-disc space-y-1 pl-5 text-sm marker:text-muted">{p.traps.map((t) => <li key={t}>{t}</li>)}</ul></div>
      )}
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {p.scoring && (p.area === 'stress'
          ? <button type="button" className="btn" onClick={() => onOpen('wall-motion')}>Chấm điểm vùng</button>
          : <ScoringLink />)}
        {calc && <button type="button" className="btn" onClick={() => onOpen(`calc-${calc.id}`)}>{calc.title.vi}</button>}
        {p.related && <Link href={to.module(p.related)} className="px-1 text-focus underline underline-offset-2">Mở chủ đề {MODULE_BY_SLUG[p.related].title.vi}</Link>}
        <span className="ml-auto flex flex-wrap gap-1.5">{p.sources.map((s) => <SourceBadge key={`${s.id}${s.review}`} source={s} full />)}</span>
      </div>
    </div>
  );
}

const ScoringLink = () => <Link href={to.appendix('stress')} className="btn no-underline">Mở phụ lục gắng sức</Link>;
