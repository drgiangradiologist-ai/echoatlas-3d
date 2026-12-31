'use client';
import { useEffect, useState } from 'react';
import { GUIDELINE_BY_ID } from '@/data/guidelines';
import { useApp, type PanelTab } from '@/lib/store';
import type { ComparisonItem, EchoModule, InterventionItem, PitfallItem, Recommendation } from '@/lib/types';
import { SourceBadge } from '../ui/SourceBadge';
import { ClinicalActionDialog } from './ClinicalActionDialog';
import { VisualSpecView } from './VisualSpecView';

export const PANEL_TABS: { id: PanelTab; label: string }[] = [
  { id: 'compare', label: 'ASE vs EACVI' }, { id: 'intervention', label: 'Chỉ định can thiệp' }, { id: 'pitfalls', label: 'Bẫy kỹ thuật' },
];
const VERDICT = { same: { label: 'Thống nhất', c: 'var(--color-normal)' }, partial: { label: 'Khác một phần', c: 'var(--color-moderate)' }, differs: { label: 'Khác nhau', c: 'var(--color-severe)' } } as const;

/** Tầng 2: có mặt ở mọi chuyên đề, luôn đủ ba tab, dữ liệu lấy từ chính module. */
export function ThreeTierRightPanel({ module: m, onClose }: { module: EchoModule; onClose?: () => void }) {
  const tab = useApp((s) => s.tab);
  const patch = useApp((s) => s.patch);
  const [actionId, setActionId] = useState<string | null>(null);
  const count = { compare: m.comparisons.length, intervention: m.interventions.length, pitfalls: m.pitfalls.length };
  useEffect(() => setActionId(null), [m.slug]);
  const move = (d: number) => {
    const i = PANEL_TABS.findIndex((t) => t.id === tab);
    const n = PANEL_TABS[(i + d + 3) % 3].id;
    patch({ tab: n });
    document.getElementById(`tab-${n}`)?.focus();
  };
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-stretch border-b border-line">
        <div role="tablist" aria-label="So sánh, can thiệp và bẫy kỹ thuật" className="flex min-w-0 flex-1 overflow-x-auto">
          {PANEL_TABS.map((t) => (
            <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={tab === t.id} aria-controls="tier2-panel" tabIndex={tab === t.id ? 0 : -1} onClick={() => patch({ tab: t.id })}
              onKeyDown={(e) => { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); }}
              className={`relative min-h-12 flex-1 px-1 text-[13px] font-medium xl:text-sm whitespace-nowrap ${tab === t.id ? 'text-text' : 'text-muted hover:text-text'}`}>
              {t.label} <span className="num hidden font-normal text-muted xl:inline">{count[t.id]}</span>
              {tab === t.id && <span aria-hidden className="absolute inset-x-2 bottom-0 h-0.5 bg-bone" />}
            </button>
          ))}
        </div>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Thu gọn cột phải" title="Thu gọn" className="shrink-0 border-l border-line px-3 text-muted hover:text-text">
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="m3 1 5 5-5 5M10.5 1v10" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
          </button>
        )}
      </div>
      <div id="tier2-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="relative min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        {tab === 'compare' && m.comparisons.map((c) => <Comparison key={c.id} c={c} />)}
        {tab === 'intervention' && m.interventions.map((i) => <Intervention key={i.id} i={i} onAction={setActionId} />)}
        {tab === 'pitfalls' && m.pitfalls.map((p) => <Pitfall key={p.id} p={p} />)}
      </div>
      <ClinicalActionDialog action={m.actions.find((a) => a.id === actionId) ?? null} onClose={() => setActionId(null)} />
    </div>
  );
}

/** Tên cột theo nơi thật sự ban hành: khi ASE/EACVI không có tài liệu riêng thì ghi đúng hội đồng được trích. */
const issuer = (id: string, org: 'ASE' | 'EACVI') => {
  const o = GUIDELINE_BY_ID[id].organization;
  return o.includes(org) ? org : o.join(' / ');
};

function Comparison({ c }: { c: ComparisonItem }) {
  const v = VERDICT[c.verdict];
  return (
    <article id={`compare-${c.id}`} className="rounded-lg border border-line">
      <header className="flex items-baseline justify-between gap-3 px-3 pt-3 pb-2">
        <h3 className="text-base">{c.topic}</h3>
        <span className="flex shrink-0 items-center gap-1.5 text-[13px]"><i aria-hidden className="h-2 w-2 rounded-full" style={{ background: v.c }} />{v.label}</span>
      </header>
      <div className="grid grid-cols-2 divide-x divide-line border-y border-line text-sm">
        {([['ASE', c.ase], ['EACVI', c.eacvi]] as const).map(([org, side]) => (
          <div key={org} className="flex min-w-0 flex-col p-2.5">
            <p className="text-[13px] text-muted">{issuer(side.source.id, org)}</p>
            <p className="mt-1 mb-2 flex-1">{side.text}</p>
            <div><SourceBadge source={side.source} /></div>
          </div>
        ))}
      </div>
      <p className="bg-raised px-3 py-2.5 text-sm"><span className="font-medium">Trong thực hành: </span>{c.takeaway}</p>
    </article>
  );
}

function Rec({ name, r }: { name: string; r?: Recommendation }) {
  if (!r) return null;
  return (
    <div className="border-t border-line px-3 py-2.5 text-sm">
      <div className="mb-1 flex flex-wrap items-center gap-2">
        <span className="text-[13px] text-muted">{name}</span>
        {r.cls && <span className="num rounded border border-text/60 px-1.5 text-[13px] leading-5" title="Class of recommendation">Mức {r.cls}{r.loe ? `, bằng chứng ${r.loe}` : ''}</span>}
        <span className="ml-auto"><SourceBadge source={r.source} /></span>
      </div>
      <p>{r.text}</p>
    </div>
  );
}

function Intervention({ i, onAction }: { i: InterventionItem; onAction: (id: string) => void }) {
  return (
    <article id={`intervention-${i.id}`} className="rounded-lg border border-line">
      <h3 className="px-3 py-3 text-base">{i.condition}</h3>
      <Rec name="ACC/AHA" r={i.accAha} />
      <Rec name="ESC" r={i.esc} />
      {i.followUp && <p className="border-t border-line px-3 py-2.5 text-sm text-text/85">{i.followUp}</p>}
      {i.actionId && <div className="border-t border-line p-3"><button type="button" className="btn btn-main w-full" onClick={() => onAction(i.actionId!)}>Clinical Action: mở checklist</button></div>}
    </article>
  );
}

function Pitfall({ p }: { p: PitfallItem }) {
  return (
    <article id={`pitfall-${p.id}`} className="overflow-hidden rounded-lg border border-line">
      <header className="px-3 pt-3 pb-2">
        <p className="text-[13px] text-muted">{p.kind === 'pearl' ? 'Mẹo' : 'Bẫy'}</p>
        <h3 className="text-base">{p.title}</h3>
        <p className="mt-1 text-sm text-text/85">{p.why}</p>
      </header>
      {p.correct && p.wrong && (
        <div className="grid grid-cols-2 gap-px border-y border-line bg-line">
          {([[p.pairLabels?.[0] ?? 'Ảnh chuẩn', p.correct, p.pairLabels ? 'var(--color-muted)' : 'var(--color-normal)'], [p.pairLabels?.[1] ?? 'Ảnh lỗi', p.wrong, p.pairLabels ? 'var(--color-muted)' : 'var(--color-severe)']] as const).map(([t, x, c]) => (
            <figure key={t} className="flex flex-col bg-well">
              <figcaption className="order-2 flex-1 bg-panel px-2.5 py-2 text-[13px] leading-snug"><span className="mb-0.5 flex items-center gap-1.5 font-medium"><i aria-hidden className="h-2 w-2 rounded-full" style={{ background: c }} />{t}</span>{x.caption}</figcaption>
              <div className="aspect-[4/3] p-1"><VisualSpecView spec={x.visual} label={`${t}: ${x.caption}`} /></div>
            </figure>
          ))}
        </div>
      )}
      <ul className="list-disc space-y-1 px-3 py-3 pl-7 text-sm marker:text-muted">{p.fix.map((f) => <li key={f}>{f}</li>)}</ul>
      {p.impact && <p className="border-t border-line px-3 py-2 text-sm"><span className="font-medium">Hậu quả: </span>{p.impact}</p>}
    </article>
  );
}
