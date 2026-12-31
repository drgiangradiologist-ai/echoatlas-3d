'use client';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { arteriesOf, READ_SOURCE, SCORE_SOURCE, SEGMENTS, TERRITORY, TERRITORY_SOURCE, type Segment, type Territory } from '@/data/segments';
import { VIEW_BY_ID, type ViewId } from '@/data/views';
import { arteryNames, motionOf, READING, readStress, SCORE_LABEL, segmentNames, segmentsOf, STAGE_LABEL, summarize, wmsiRisk, type Score, type SegmentReading, type Stage } from '@/lib/calc/wallMotion';
import { fmt } from '@/lib/bands';
import { CineClock } from '@/lib/echo-engine/cineClock';
import { RING4, RING6 } from '@/lib/echo-engine/heartModel';
import { useApp } from '@/lib/store';
import { CineLoop2D } from '../stage/CineLoop2D';
import { LEVEL_COLOR } from '../ui/level';
import { Segmented } from '../ui/Segmented';
import { SourceBadge } from '../ui/SourceBadge';

const SCORES: Score[] = [1, 2, 3, 4, 0];
const COLOR: Record<Score, string> = { 1: 'var(--color-normal)', 2: 'var(--color-moderate)', 3: 'var(--color-severe)', 4: 'var(--color-dyskinetic)', 0: 'var(--color-muted)' };
const MARK: Record<Score, string> = { 1: '1', 2: '2', 3: '3', 4: '4', 0: '×' };
const STAGES: Stage[] = ['rest', 'low', 'peak'];
const CLIP_VIEWS: ViewId[] = ['a4c', 'a2c', 'a3c', 'psax-mv', 'psax-pm'];

/** Cung vành khăn trên bản đồ mắt bò; góc tính như mô hình tim: 0° bên, 90° trước. */
function arc(r0: number, r1: number, mid: number, half: number): string {
  const at = (r: number, deg: number) => `${(160 + r * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(160 - r * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`;
  const a = mid - half, b = mid + half;
  return r0 === 0 ? `M160 160L${at(r1, a)}A${r1} ${r1} 0 0 0 ${at(r1, b)}Z` : `M${at(r0, a)}L${at(r1, a)}A${r1} ${r1} 0 0 0 ${at(r1, b)}L${at(r0, b)}A${r0} ${r0} 0 0 1 ${at(r0, a)}Z`;
}
interface Cell { seg: Segment; d: string; x: number; y: number }
function cells(model: 16 | 17): Cell[] {
  const cap = model === 17 ? 32 : 0;
  return SEGMENTS.filter((s) => s.n <= model).map((seg) => {
    if (seg.level === 'apex') return { seg, d: `M128 160a32 32 0 1 0 64 0a32 32 0 1 0 -64 0Z`, x: 160, y: 160 };
    const ring = seg.level === 'basal' ? [110, 150] : seg.level === 'mid' ? [72, 110] : [cap, 72];
    const mid = seg.level === 'apical' ? RING4[seg.n - 13] : RING6[(seg.n - 1) % 6];
    const r = seg.level === 'apical' && !cap ? 44 : (ring[0] + ring[1]) / 2;
    return { seg, d: arc(ring[0], ring[1], mid, seg.level === 'apical' ? 45 : 30), x: 160 + r * Math.cos((mid * Math.PI) / 180), y: 160 - r * Math.sin((mid * Math.PI) / 180) };
  });
}

export function WallMotionBoard() {
  const w = useApp((s) => s.wallMotion);
  const patch = useApp((s) => s.patch);
  const [stage, setStage] = useState<Stage>('rest');
  const [brush, setBrush] = useState<Score>(1);
  const [paint, setPaint] = useState<'score' | 'territory'>('score');
  const [hover, setHover] = useState<number | null>(null);
  const shapes = useMemo(() => cells(w.model), [w.model]);
  const all = segmentsOf(w);
  const scores = w[stage];

  const put = (n: number, v: Score | undefined) => {
    const next = { ...scores };
    if (v === undefined) delete next[n]; else next[n] = v;
    patch({ wallMotion: { ...w, [stage]: next } });
  };
  const click = (n: number) => put(n, scores[n] === brush ? undefined : brush);
  const onKey = (e: KeyboardEvent, n: number) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); click(n); }
    else if (/^[0-4]$/.test(e.key)) { e.preventDefault(); put(n, Number(e.key) as Score); }
    else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); put(n, undefined); }
  };
  const fillRest = () => patch({ wallMotion: { ...w, [stage]: { ...Object.fromEntries(all.map((s) => [s.n, 1])), ...scores } } });
  const blanks = all.filter((s) => scores[s.n] === undefined).length;
  const sum = summarize(w, stage);
  const now = hover ? SEGMENTS[hover - 1] : undefined;

  return (
    <div id="wall-motion" className="space-y-6">
      <p className="max-w-[72ch] text-text/85">Chọn mức vận động, rồi bấm vào từng vùng. Điểm dựa trên độ dày lên của thành, không dựa trên hướng di chuyển. Hai clip mô phỏng bên cạnh đổi theo điểm bạn chấm.</p>

      <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
        <section aria-label="Bản đồ vùng thất trái" className="rounded-lg border border-line bg-panel p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Segmented label="Giai đoạn" size="sm" value={stage} onChange={setStage} options={STAGES.map((s) => ({ value: s, label: { rest: 'Nghỉ', low: 'Liều thấp', peak: 'Đỉnh' }[s] }))} />
            <Segmented label="Mô hình vùng" size="sm" value={String(w.model) as '16' | '17'} onChange={(m) => patch({ wallMotion: { ...w, model: Number(m) as 16 | 17 } })} options={[{ value: '16', label: '16' }, { value: '17', label: '17' }]} />
          </div>
          <svg viewBox="0 0 320 320" className="mx-auto mt-2 block w-full max-w-[340px] select-none" role="group" aria-label={`Chấm điểm ${STAGE_LABEL[stage].vi.toLowerCase()}`}>
            <defs>
              {SEGMENTS.filter((s) => s.alt).map((s) => (
                <pattern key={s.n} id={`terr-${s.n}`} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="12" height="12" style={{ fill: `color-mix(in srgb, ${TERRITORY[s.territory].color} 45%, var(--color-panel))` }} />
                  <rect width="6" height="12" style={{ fill: `color-mix(in srgb, ${TERRITORY[s.alt!].color} 45%, var(--color-panel))` }} />
                </pattern>
              ))}
            </defs>
            {shapes.map(({ seg, d, x, y }) => {
              const v = scores[seg.n];
              const c = paint === 'territory' ? TERRITORY[seg.territory].color : v === undefined ? undefined : COLOR[v];
              return (
                <g key={seg.n} role="button" tabIndex={0} aria-pressed={v !== undefined} aria-label={`Vùng ${seg.n}, ${seg.vi}: ${v === undefined ? 'chưa chấm' : SCORE_LABEL[v].vi.toLowerCase()}`}
                  onClick={() => click(seg.n)} onKeyDown={(e) => onKey(e, seg.n)} onPointerEnter={() => setHover(seg.n)} onPointerLeave={() => setHover(null)} onFocus={() => setHover(seg.n)} onBlur={() => setHover(null)}
                  className="group/seg cursor-pointer outline-none">
                  <path d={d} style={{ fill: paint === 'territory' && seg.alt ? `url(#terr-${seg.n})` : c ? `color-mix(in srgb, ${c} ${paint === 'territory' ? 45 : 58}%, var(--color-panel))` : 'var(--color-raised)' }} stroke="var(--color-ink)" strokeWidth="2.5" className="group-hover/seg:brightness-125 group-focus-visible/seg:stroke-focus" />
                  <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="num pointer-events-none text-[17px] font-semibold" fill={v === undefined ? 'var(--color-muted)' : 'var(--color-text)'}>{v === undefined ? '·' : MARK[v]}</text>
                </g>
              );
            })}
            {([['Trước', 160, 6], ['Dưới', 160, 316], ['Vách', 6, 160, -90], ['Bên', 316, 160, 90]] as const).map(([t, x, y, r]) => (
              <text key={t} x={x} y={y} textAnchor="middle" dominantBaseline="central" transform={r ? `rotate(${r} ${x} ${y})` : undefined} fill="var(--color-muted)" className="text-[11px]">{t}</text>
            ))}
          </svg>
          <p className="mt-1 h-[60px] overflow-hidden text-center text-[13px] leading-5 text-muted" aria-hidden>{now ? <><span className="text-text">Vùng {now.n}: {now.vi}</span><br />{now.views.map((x) => VIEW_BY_ID[x].abbr).join(', ')} · {arteryNames({ ids: arteriesOf(now) }).short}</> : 'Nhìn từ mỏm lên: thành trước ở trên, vách bên trái.'}</p>
          <div role="radiogroup" aria-label="Mức vận động để chấm" className="mt-2 space-y-1">
            {SCORES.map((s) => (
              <button key={s} type="button" role="radio" aria-checked={brush === s} onClick={() => setBrush(s)} className={`flex w-full items-center gap-2.5 rounded-md border px-2 py-1.5 text-left text-sm pointer-coarse:min-h-11 ${brush === s ? 'border-bone bg-raised' : 'border-transparent hover:bg-raised'}`}>
                <span className="num grid h-6 w-6 shrink-0 place-items-center rounded text-sm font-semibold" style={{ background: `color-mix(in srgb, ${COLOR[s]} 58%, var(--color-panel))` }}>{MARK[s]}</span>
                <span>{SCORE_LABEL[s].vi}<span className="block text-[13px] leading-tight text-muted">{SCORE_LABEL[s].rule}</span></span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn" disabled={!blanks} onClick={fillRest}>{blanks === all.length ? 'Tất cả bình thường' : 'Còn lại bình thường'}</button>
            {stage !== 'rest' && <button type="button" className="btn" disabled={!Object.keys(w.rest).length} onClick={() => patch({ wallMotion: { ...w, [stage]: { ...w.rest } } })}>Chép từ lúc nghỉ</button>}
            <button type="button" className="btn" disabled={blanks === all.length} onClick={() => patch({ wallMotion: { ...w, [stage]: {} } })}>Xoá</button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3">
            <Segmented label="Tô màu theo" size="sm" value={paint} onChange={setPaint} options={[{ value: 'score', label: 'Theo điểm' }, { value: 'territory', label: 'Theo nhánh vành' }]} />
            {paint === 'territory' && <span className="flex flex-wrap gap-x-3 gap-y-1 text-[13px]">{(Object.keys(TERRITORY) as Territory[]).map((t) => <span key={t} className="flex items-center gap-1.5"><i aria-hidden className="h-2.5 w-2.5 rounded-sm" style={{ background: TERRITORY[t].color }} />{t}</span>)}<span className="text-muted">Sọc: thay đổi theo người</span></span>}
          </div>
        </section>

        <div className="min-w-0 space-y-5">
          <ClipPair stage={stage} />
          <WmsiTable />
          <p className="text-sm text-muted" aria-live="polite">{sum.wmsi === undefined ? (sum.blank < all.length ? `Còn ${sum.blank} vùng chưa chấm ở ${STAGE_LABEL[stage].vi.toLowerCase()}: chưa tính WMSI.` : '') : sum.unseen ? `${sum.unseen} vùng không thấy rõ, không tính vào WMSI.` : ''}</p>
        </div>
      </div>

      <Reading />
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted"><span>Nguồn:</span><SourceBadge source={SCORE_SOURCE} /><SourceBadge source={READ_SOURCE} /><span>Vùng cấp máu:</span><SourceBadge source={TERRITORY_SOURCE} /></div>
    </div>
  );
}

/** Hai clip chạy cùng đồng hồ: lúc nghỉ và giai đoạn đang xem. */
function ClipPair({ stage }: { stage: Stage }) {
  const w = useApp((s) => s.wallMotion);
  const [view, setView] = useState<ViewId>('a4c');
  const [clock] = useState(() => new CineClock());
  const [playing, setPlaying] = useState(false);
  const root = useRef<HTMLElement>(null);
  const other: Stage = stage === 'rest' ? 'peak' : stage;
  useEffect(() => clock.subscribe(() => setPlaying(clock.playing)), [clock]);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { clock.seek(17); return; }
    let auto = true;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (auto) clock.play(); } else { auto = clock.playing; clock.pause(); }
    }, { threshold: 0.12 });
    io.observe(root.current!);
    return () => { io.disconnect(); clock.pause(); };
  }, [clock]);
  const v = VIEW_BY_ID[view];
  return (
    <section ref={root} aria-label="Clip mô phỏng theo điểm đã chấm" className="rounded-lg border border-line bg-panel p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <Segmented label="Mặt cắt" size="sm" value={view} onChange={setView} options={CLIP_VIEWS.map((x) => ({ value: x, label: VIEW_BY_ID[x].abbr }))} />
        <button type="button" className="btn" onClick={() => (clock.playing ? clock.pause() : clock.play())}>{playing ? 'Dừng' : 'Phát'}</button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {([['rest', w.rest], [other, w[other]]] as const).map(([s, sc]) => (
          <figure key={s}>
            <div className="aspect-[4/3.6] overflow-hidden rounded-md bg-black"><CineLoop2D clock={clock} label={`Ảnh mô phỏng ${v.abbr}, ${STAGE_LABEL[s].vi.toLowerCase()}`} spec={{ plane: v.plane, nearField: v.nearField, variant: { segments: motionOf(w, s) } }} /></div>
            <figcaption className="mt-1 text-sm">{STAGE_LABEL[s].vi}{!Object.keys(sc).length && <span className="text-muted"> (chưa chấm, vẽ như bình thường)</span>}</figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-2 text-[13px] text-muted">Ảnh mô phỏng để đối chiếu cách chấm, không phải hình của bệnh nhân.</p>
    </section>
  );
}

function WmsiTable() {
  const w = useApp((s) => s.wallMotion);
  const rows = STAGES.map((s) => [s, summarize(w, s)] as const).filter(([s, r]) => s !== 'low' || r.scored + r.unseen > 0);
  const peak = rows.find(([s]) => s === 'peak')![1].wmsi;
  return (
    <section aria-label="WMSI" className="rounded-lg border border-line bg-panel">
      <table className="w-full text-left text-sm">
        <thead><tr className="border-b border-line text-muted"><th scope="col" className="px-3 py-2 font-medium">Giai đoạn</th><th scope="col" className="px-3 py-2 font-medium">Đã chấm</th><th scope="col" className="px-3 py-2 font-medium">Bất thường</th><th scope="col" className="px-3 py-2 text-right font-medium">WMSI</th></tr></thead>
        <tbody className="divide-y divide-line">
          {rows.map(([s, r]) => (
            <tr key={s}><th scope="row" className="px-3 py-2 font-medium">{STAGE_LABEL[s].vi}</th><td className="num px-3 py-2">{r.scored + r.unseen}/{w.model}</td><td className="num px-3 py-2">{r.scored ? r.abnormal.length : '—'}</td><td className="num px-3 py-2 text-right text-xl">{r.wmsi === undefined ? <span className="text-muted">—</span> : fmt(r.wmsi, 2)}</td></tr>
          ))}
        </tbody>
      </table>
      {peak !== undefined && <p className="border-t border-line px-3 py-2 text-[13px] text-muted">WMSI đỉnh {wmsiRisk(peak).band}: nhóm có tỉ lệ biến cố {wmsiRisk(peak).rate} mỗi năm trong nghiên cứu 3.121 bệnh nhân.</p>}
    </section>
  );
}

const ORDER: SegmentReading[] = ['ischaemia', 'biphasic', 'viable', 'unchanged', 'scar', 'normal'];

/** Đọc từng vùng giữa nghỉ và đỉnh. */
function Reading() {
  const w = useApp((s) => s.wallMotion);
  const r = readStress(w);
  const started = Object.keys(w.rest).length > 0 && Object.keys(w.peak).length > 0;
  if (!started) return <p className="rounded-lg border border-dashed border-edge px-4 py-5 text-center text-muted">Chấm cả lúc nghỉ và lúc đỉnh để đọc từng vùng: bình thường, thiếu máu, còn sống hay sẹo.</p>;
  const lowUsed = Object.keys(w.low).length > 0;
  return (
    <section className="rounded-lg border border-line bg-panel p-4" aria-live="polite">
      <h2 className="text-xl">Đọc từng vùng</h2>
      <ul className="mt-3 space-y-2.5">
        {ORDER.filter((k) => r.byReading[k].length).map((k) => (
          <li key={k} className="grid grid-cols-[10px_minmax(0,1fr)] gap-2.5">
            <i aria-hidden className="mt-[7px] h-2.5 w-2.5 rounded-full" style={{ background: LEVEL_COLOR[READING[k].level] }} />
            <span><span className="font-medium">{READING[k].vi}: {r.byReading[k].length} vùng</span>{k !== 'normal' && <span className="block text-sm text-muted">{segmentNames(r.byReading[k]).vi}</span>}</span>
          </li>
        ))}
      </ul>
      {r.territories.length > 0 && <p className="mt-3 text-sm">Vùng cấp máu nghi ngờ: {r.territories.map((t) => `${arteryNames(t).vi}, ${t.count} vùng`).join('; ')}. Cấp máu thay đổi theo từng người, không thay được chụp mạch vành.</p>}
      {r.byReading.pending.length > 0 && <p className="mt-3 text-sm text-moderate">{r.byReading.pending.length} vùng chưa đọc được vì thiếu điểm ở một giai đoạn hoặc không thấy rõ.</p>}
      {!lowUsed && r.byReading.ischaemia.some((n) => (w.rest[n] ?? 1) > 1) && <p className="mt-2 text-sm text-muted">Có vùng yếu từ lúc nghỉ rồi nặng thêm. Chấm thêm liều thấp nếu có, để nhận ra đáp ứng hai pha.</p>}
    </section>
  );
}
