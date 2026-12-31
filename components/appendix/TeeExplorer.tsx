'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TEE_BY_ID, TEE_STATIONS, type TeeStation } from '@/data/views';
import type { ClipSpec } from '@/lib/echo-engine/frames';
import { StageFrame } from '../stage/Interactive2D3DStage';
import { Segmented } from '../ui/Segmented';
import { SourceBadge } from '../ui/SourceBadge';
import { useFocusTarget } from '../ui/useFocusTarget';

const LEVELS = [['ME', 'Giữa thực quản'], ['TG', 'Xuyên dạ dày'], ['AO', 'ĐMC xuống và quai ĐMC']] as const;
type Level = (typeof LEVELS)[number][0];
const isDao = (s: TeeStation) => s.id.startsWith('dao');
/** ĐMC xuống đọc cùng quai ĐMC, theo thứ tự rút đầu dò. */
const groupOf = (s: TeeStation): Level => (isDao(s) || s.level === 'UE' ? 'AO' : s.level);

/** Mỗi trạm là một vị trí đầu dò; thanh omniplane xoay mặt phẳng quanh chùm tia, 2D và 3D cùng đổi. */
export function TeeExplorer() {
  const [id, setId] = useState(TEE_STATIONS[0].id);
  const st = TEE_BY_ID[id];
  const [angle, setAngle] = useState(st.angle);
  const [caseNo, setCaseNo] = useState(-1);
  const [color, setColor] = useState(false);
  const pick = useCallback((s: string) => { setId(s); setAngle(TEE_BY_ID[s].angle); setCaseNo(-1); }, []);
  const show = useCallback((s: string) => { pick(s); requestAnimationFrame(() => document.getElementById('tee-stage')?.scrollIntoView({ block: 'start' })); }, [pick]);
  const onFocus = useCallback((f: string) => { if (!f.startsWith('tee:') || !TEE_BY_ID[f.slice(4)]) return false; show(f.slice(4)); return true; }, [show]);
  useFocusTarget(onFocus);
  // giữ nút của mặt cắt đang chọn trong tầm nhìn của dải nút, không cuộn cả trang
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current, on = el?.querySelector<HTMLElement>('[aria-selected=true]');
    if (el && on) el.scrollLeft = on.offsetLeft - el.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }, [id]);
  const cs = st.cases?.[caseNo];
  const spec: ClipSpec = useMemo(
    () => ({ plane: st.plane, tweak: { rotateDeg: angle - (st.plane.omniplane ?? 0) }, nearField: 'esophagus', variant: cs?.variant, color: color ? cs?.color ?? 'normal' : null }),
    [st, angle, cs, color],
  );
  const inRange = angle >= st.range[0] && angle <= st.range[1];
  // gợi ý mặt cắt chuẩn gần nhất ở cùng độ sâu đầu dò
  const near = TEE_STATIONS.filter((s) => s.level === st.level && isDao(s) === isDao(st) && s.id !== st.id && angle >= s.range[0] && angle <= s.range[1])[0];
  const no = TEE_STATIONS.indexOf(st);
  const step = (d: number) => pick(TEE_STATIONS[(no + d + TEE_STATIONS.length) % TEE_STATIONS.length].id);

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[62ch] text-sm">Chọn mặt cắt rồi kéo góc omniplane. Ảnh 2D và mặt cắt 3D xoay cùng nhau quanh chùm tia trung tâm.</p>
        <SourceBadge source={{ id: 'ase-tee-2013', review: 'crosschecked', locator: 'Bảng 10' }} full />
      </div>
      <div id="tee-stage" className="scroll-mt-3">
        <StageFrame
          spec={spec}
          title={`${st.abbr} ${angle}°`}
          subtitle={st.name.vi}
          windowKind="tee"
          caption={cs?.label}
          header={
            <div>
              <div className="flex flex-wrap items-center gap-2 p-2">
                <Segmented label="Vị trí đầu dò" size="sm" value={groupOf(st)} onChange={(l) => pick(TEE_STATIONS.find((s) => groupOf(s) === l)!.id)} options={LEVELS.map(([value, label]) => ({ value, label }))} />
                <span className="ml-auto flex items-center gap-1">
                  <button type="button" className="btn px-2.5" aria-label="Mặt cắt trước" onClick={() => step(-1)}>‹</button>
                  <span className="num min-w-14 text-center text-sm text-muted" aria-live="polite">{no + 1} / {TEE_STATIONS.length}</span>
                  <button type="button" className="btn px-2.5" aria-label="Mặt cắt sau" onClick={() => step(1)}>›</button>
                </span>
              </div>
              <div ref={strip} role="tablist" aria-label="Mặt cắt TEE" className="flex gap-1 overflow-x-auto px-2 pb-2">
                {TEE_STATIONS.filter((s) => groupOf(s) === groupOf(st)).map((s) => (
                  <button key={s.id} type="button" role="tab" aria-selected={s.id === id} title={s.name.vi} onClick={() => pick(s.id)} className={`num min-h-9 shrink-0 rounded px-2.5 text-sm pointer-coarse:min-h-11 ${s.id === id ? 'bg-bone font-semibold text-[#141a26]' : 'text-muted hover:bg-raised hover:text-text'}`}>{s.abbr}</button>
                ))}
              </div>
              <Omniplane angle={angle} range={st.range} onChange={setAngle} />
              <p className="px-3 pb-3 text-sm" aria-live="polite">
                {inRange ? <><span className="text-normal">Trong khoảng khuyến nghị.</span> {st.shows}</>
                  : near ? <>Góc này gần với {near.name.vi.toLowerCase().replace(/đmc/g, 'ĐMC').replace(/đmp/g, 'ĐMP')} ({near.range[0]}–{near.range[1]}°). <button type="button" className="text-focus underline underline-offset-2" onClick={() => pick(near.id)}>Chuyển sang {near.abbr}</button></>
                  : <span className="text-muted">Ngoài khoảng khuyến nghị của {st.abbr} ({st.range[0]}–{st.range[1]}°).</span>}
              </p>
            </div>
          }
          tools={
            <>
              {st.cases && <Segmented label="Tình trạng tim" size="sm" value={String(caseNo)} onChange={(v) => setCaseNo(Number(v))} options={[{ value: '-1', label: 'Bình thường' }, ...st.cases.map((c, i) => ({ value: String(i), label: c.label }))]} />}
              <button type="button" aria-pressed={color} onClick={() => setColor((c) => !c)} className={`btn ${color ? 'border-muted' : 'text-muted'}`}>
                <span aria-hidden className="h-3.5 w-2 rounded-xs" style={{ background: 'linear-gradient(var(--color-toward) 48%, #05080f 48% 52%, var(--color-away) 52%)' }} />
                Doppler màu
              </button>
            </>
          }
          footer={<div className="border-t border-line p-3 text-sm"><p className="font-medium">Lấy mặt cắt</p><p className="mt-1 text-text/85">{st.how}</p></div>}
        />
      </div>
      <h2 className="mt-10 mb-1 text-xl">28 mặt cắt theo thứ tự quét</h2>
      {LEVELS.map(([level, label]) => (
        <section key={level} className="mt-4">
          <h3 className="mb-2 text-base">{label}</h3>
          <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
            {TEE_STATIONS.filter((s) => groupOf(s) === level).map((s) => (
              <li key={s.id} className="bg-panel last:odd:sm:col-span-2">
                <button type="button" onClick={() => show(s.id)} aria-current={s.id === id || undefined} className={`block h-full w-full p-3 text-left hover:bg-raised ${s.id === id ? 'bg-raised' : ''}`}>
                  <span className="flex items-baseline justify-between gap-3"><span className="font-medium"><span className="num mr-1.5 text-muted">{TEE_STATIONS.indexOf(s) + 1}</span>{s.name.vi}</span><span className="num shrink-0 text-muted">{s.range[0]}–{s.range[1]}°</span></span>
                  <span className="block text-[13px] text-muted">{s.name.en}</span>
                  <span className="mt-1 block text-sm text-text/85">{s.shows}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function Omniplane({ angle, range, onChange }: { angle: number; range: [number, number]; onChange: (a: number) => void }) {
  const R = 46, cx = 60, cy = 56;
  const pt = (a: number, r = R) => { const t = Math.PI - (a * Math.PI) / 180; return [cx + Math.cos(t) * r, cy - Math.sin(t) * r]; };
  const [x, y] = pt(angle), [a0, b0] = pt(range[0]), [a1, b1] = pt(range[1]);
  return (
    <div className="flex items-center gap-4 px-3 pb-2">
      <svg viewBox="0 0 120 64" className="h-16 w-[120px] shrink-0" aria-hidden>
        <path d={`M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}`} fill="none" stroke="var(--color-edge)" strokeWidth="2" />
        <path d={`M${a0} ${b0}A${R} ${R} 0 0 1 ${a1} ${b1}`} fill="none" stroke="var(--color-normal)" strokeWidth="5" />
        <path d={`M${cx} ${cy}L${x} ${y}`} stroke="var(--color-bone)" strokeWidth="2.5" />
        <text x={cx} y={cy - 12} textAnchor="middle" fontSize="19" fontWeight="600" fill="var(--color-text)" stroke="var(--color-panel)" strokeWidth="5" paintOrder="stroke" className="font-display">{angle}°</text>
      </svg>
      <label className="min-w-0 flex-1 text-sm">
        <span className="flex justify-between text-muted"><span>Góc omniplane</span><span className="num">0°–180°</span></span>
        <input type="range" min={0} max={180} step={5} value={angle} aria-valuetext={`${angle} độ`} onChange={(e) => onChange(Number(e.target.value))} className="h-9 w-full accent-[var(--color-bone)]" />
      </label>
    </div>
  );
}
