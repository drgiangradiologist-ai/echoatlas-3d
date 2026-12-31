'use client';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { CHANGELOG, GUIDELINE_BY_ID, GUIDELINES, REGISTRY_REVIEWED_ON } from '@/data/guidelines';
import { FORMULAS } from '@/data/formulas';
import { MODULE_BY_SLUG, MODULES } from '@/data/modules';
import { PROTOCOLS } from '@/data/protocols';
import { TIER3 } from '@/data/tier3';
import { normalize } from '@/lib/search';
import { to } from '@/lib/routes';
import type { GuidelineOrg, GuidelineStatus, ReviewState } from '@/lib/types';
import { Segmented } from '../ui/Segmented';
import { REVIEW, ReviewMark } from '../ui/SourceBadge';
import { useFocusTarget } from '../ui/useFocusTarget';

const STATUS: Record<GuidelineStatus, { label: string; c: string }> = {
  active: { label: 'Còn hiệu lực', c: 'var(--color-normal)' }, superseded: { label: 'Đã bị thay', c: 'var(--color-moderate)' }, draft: { label: 'Bản thảo', c: 'var(--color-focus)' },
};
const ORGS: GuidelineOrg[] = ['ASE', 'EACVI', 'ACC/AHA', 'ESC', 'BSE', 'Hội khác', 'Nghiên cứu'];
const date = (s: string) => s.split('-').reverse().join('/');

/** Đếm mức kiểm chứng của mọi trích dẫn trong dữ liệu: thước đo phần việc ký duyệt còn lại. */
function countReviews() {
  const n: Record<ReviewState, number> = { pending: 0, crosschecked: 0, 'signed-off': 0 };
  const walk = (x: unknown) => {
    if (Array.isArray(x)) return x.forEach(walk);
    if (x && typeof x === 'object') {
      const o = x as Record<string, unknown>;
      if (typeof o.id === 'string' && typeof o.review === 'string') n[o.review as ReviewState]++;
      Object.values(o).forEach(walk);
    }
  };
  walk([MODULES, PROTOCOLS, TIER3, FORMULAS]);
  return n;
}

export function GuidelineRegistry() {
  const [org, setOrg] = useState<GuidelineOrg | 'all'>('all');
  const [status, setStatus] = useState<GuidelineStatus | 'all'>('all');
  const [q, setQ] = useState('');
  useFocusTarget();
  const reviews = useMemo(countReviews, []);
  const total = reviews.pending + reviews.crosschecked + reviews['signed-off'];
  const list = useMemo(() => {
    const k = normalize(q);
    return GUIDELINES.filter((g) => (org === 'all' || g.organization.includes(org)) && (status === 'all' || g.status === status) && (!k || normalize(`${g.id} ${g.short} ${g.title} ${g.citation} ${g.notes}`).includes(k)))
      .sort((a, b) => b.year - a.year || a.short.localeCompare(b.short));
  }, [org, status, q]);
  const n = (s: GuidelineStatus) => GUIDELINES.filter((g) => g.status === s).length;

  return (
    <main className="relative h-full lg:overflow-y-auto">
      <div className="mx-auto max-w-[1080px] px-4 pt-5 pb-16">
        <h1 className="text-[28px]">Phiên bản guideline</h1>
        <p className="mt-2 max-w-[70ch]">Nguồn của mọi con số trong ứng dụng. Khi một tài liệu bị thay, đổi trạng thái ở đây thì badge trên mọi trang đổi theo. Rà soát gần nhất: {date(REGISTRY_REVIEWED_ON)}.</p>

        <section className="mt-6 rounded-lg border border-line bg-panel p-4" aria-labelledby="review-h">
          <h2 id="review-h" className="text-lg">Mức kiểm chứng của {total} trích dẫn</h2>
          <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-well" aria-hidden>
            <div style={{ width: `${(reviews['signed-off'] / total) * 100}%` }} className="bg-normal" />
            <div style={{ width: `${(reviews.crosschecked / total) * 100}%` }} className="bg-bone" />
            <div style={{ width: `${(reviews.pending / total) * 100}%` }} className="bg-edge" />
          </div>
          <ul className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
            {(['signed-off', 'crosschecked', 'pending'] as const).map((r) => (
              <li key={r} className="flex gap-2"><span className="mt-1.5"><ReviewMark review={r} /></span><span><span className="font-medium"><span className="num">{reviews[r]}</span> {REVIEW[r].label.toLowerCase()}</span><span className="block text-[13px] text-muted">{REVIEW[r].detail}</span></span></li>
            ))}
          </ul>
        </section>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Lọc theo tên, tác giả, năm" aria-label="Lọc guideline" className="field max-w-72 min-w-60 flex-1 text-sm" />
          <Segmented label="Tổ chức" size="sm" value={org} onChange={(v) => setOrg(v as typeof org)} options={[{ value: 'all', label: 'Mọi tổ chức' }, ...ORGS.map((o) => ({ value: o, label: o }))]} />
          <Segmented label="Trạng thái" size="sm" value={status} onChange={(v) => setStatus(v as typeof status)} options={[{ value: 'all', label: `Tất cả (${GUIDELINES.length})` }, { value: 'active', label: `Hiệu lực (${n('active')})` }, { value: 'superseded', label: `Đã thay (${n('superseded')})` }, { value: 'draft', label: `Bản thảo (${n('draft')})` }]} />
        </div>

        <ul className="mt-4 divide-y divide-line rounded-lg border border-line bg-panel">
          {list.map((g) => (
            <li key={g.id} id={g.id} className="grid gap-x-5 gap-y-1 p-4 md:grid-cols-[64px_minmax(0,1fr)_minmax(180px,240px)]">
              <div>
                <p className="num text-xl leading-tight">{g.year}</p>
                <p className="text-[13px] text-muted">{[...g.organization, ...(g.partners ?? [])].join(', ')}</p>
              </div>
              <div className="min-w-0">
                <p className={`font-medium ${g.status === 'superseded' ? 'text-muted line-through decoration-1' : ''}`}>{g.title}</p>
                <p className="mt-0.5 text-[13px] text-muted">{g.citation}{g.doi && <>. <a className="text-focus underline underline-offset-2" href={`https://doi.org/${g.doi}`} target="_blank" rel="noreferrer">DOI</a></>}</p>
                <p className="mt-1.5 text-sm text-text/85">{g.notes}</p>
              </div>
              <div className="text-sm">
                <p className="flex items-center gap-1.5"><i aria-hidden className="h-2 w-2 rounded-full" style={{ background: STATUS[g.status].c }} />{STATUS[g.status].label}</p>
                {g.supersededBy && <p className="text-[13px] text-muted">Thay bằng {GUIDELINE_BY_ID[g.supersededBy].short}</p>}
                {g.affectedModules.length > 0 && <p className="mt-1.5 text-[13px] leading-relaxed">{g.affectedModules.map((s, i) => <span key={s}>{i > 0 && ', '}<Link className="text-text/85 underline decoration-edge underline-offset-2 hover:decoration-text" href={to.module(s)}>{MODULE_BY_SLUG[s].title.vi}</Link></span>)}</p>}
                <p className="mt-1 font-mono text-[13px] text-muted">{g.id}</p>
              </div>
            </li>
          ))}
          {!list.length && (
            <li className="p-8 text-center text-muted">{status === 'draft' ? 'Chưa có bản thảo nào được đăng ký. Thêm tài liệu với status "draft" trong data/guidelines.ts để theo dõi trước khi ban hành.' : 'Không có guideline khớp bộ lọc.'}</li>
          )}
        </ul>

        <section className="mt-10">
          <h2 className="text-xl">Nhật ký nội dung</h2>
          {CHANGELOG.map((c) => (
            <div key={c.version} className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-[120px_minmax(0,1fr)]">
              <p><span className="num text-lg">{c.version}</span><span className="block text-[13px] text-muted">{date(c.date)}</span></p>
              <ul className="list-disc space-y-1 pl-5 marker:text-muted">{c.items.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
