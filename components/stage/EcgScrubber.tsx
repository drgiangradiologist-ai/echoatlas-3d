'use client';
import { useMemo, useRef, useSyncExternalStore, type PointerEvent } from 'react';
import type { CineClock } from '@/lib/echo-engine/cineClock';
import { ecg, ED_FRAME, ES_FRAME, FRAMES_PER_CYCLE } from '@/lib/echo-engine/cycle';
import { Segmented } from '../ui/Segmented';

const W = 960, H = 54;

/** Thanh kéo khung hình trên nền ECG, có mốc cuối tâm trương (ED) và cuối tâm thu (ES). */
export function EcgScrubber({ clock }: { clock: CineClock }) {
  const frame = useSyncExternalStore(clock.subscribe, () => clock.frame, () => 0);
  const playing = useSyncExternalStore(clock.subscribe, () => clock.playing, () => false);
  const speed = useSyncExternalStore(clock.subscribe, () => clock.speed, () => 0.5);
  const track = useRef<HTMLDivElement>(null);
  const path = useMemo(() => Array.from({ length: 481 }, (_, i) => `${i ? 'L' : 'M'}${((i / 480) * W).toFixed(1)} ${(H - 9 - ecg(i / 480) * 38).toFixed(1)}`).join(''), []);
  const x = (f: number) => (f / FRAMES_PER_CYCLE) * 100;
  const seek = (e: PointerEvent) => {
    const r = track.current!.getBoundingClientRect();
    clock.pause();
    clock.seek(Math.max(0, Math.min(FRAMES_PER_CYCLE - 1, Math.floor(((e.clientX - r.left) / r.width) * FRAMES_PER_CYCLE))));
  };
  const at = frame === ED_FRAME ? 'cuối tâm trương' : frame === ES_FRAME ? 'cuối tâm thu' : frame < ES_FRAME ? 'tâm thu' : 'tâm trương';
  return (
    <div className="border-t border-line px-3 pt-2 pb-3">
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label="Khung hình trong chu chuyển tim"
        aria-valuemin={1}
        aria-valuemax={FRAMES_PER_CYCLE}
        aria-valuenow={frame + 1}
        aria-valuetext={`Khung ${frame + 1}, ${at}`}
        className="relative h-[54px] cursor-ew-resize touch-none select-none"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); seek(e); }}
        onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e); }}
        onKeyDown={(e) => {
          const d = { ArrowRight: 1, ArrowLeft: -1, PageUp: 6, PageDown: -6 }[e.key];
          if (d) { e.preventDefault(); clock.step(d); }
          if (e.key === 'Home') { e.preventDefault(); clock.pause(); clock.seek(ED_FRAME); }
          if (e.key === 'End') { e.preventDefault(); clock.pause(); clock.seek(ES_FRAME); }
        }}
      >
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect x="0" y="0" width={(ES_FRAME / FRAMES_PER_CYCLE) * W} height={H} fill="rgb(26 36 54 / 0.8)" />
          <path d={path} fill="none" stroke="var(--color-ecg)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          <line x1={(ES_FRAME / FRAMES_PER_CYCLE) * W} x2={(ES_FRAME / FRAMES_PER_CYCLE) * W} y1="0" y2={H} stroke="var(--color-edge)" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="absolute top-0.5 left-4 text-[13px] leading-none text-muted">Tâm thu</span>
        <span className="absolute top-0.5 text-[13px] leading-none text-muted" style={{ left: `calc(${x(ES_FRAME)}% + 6px)` }}>Tâm trương</span>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-bone" style={{ left: `${x(frame)}%` }} />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" className="btn btn-main w-[76px]" onClick={() => (playing ? clock.pause() : clock.play())}>{playing ? 'Dừng' : 'Phát'}</button>
        <button type="button" className="btn px-2.5" aria-label="Lùi một khung" onClick={() => clock.step(-1)}>−1</button>
        <button type="button" className="btn px-2.5" aria-label="Tiến một khung" onClick={() => clock.step(1)}>+1</button>
        <button type="button" className="btn" aria-pressed={frame === ED_FRAME && !playing} title="Cuối tâm trương" onClick={() => { clock.pause(); clock.seek(ED_FRAME); }}>ED</button>
        <button type="button" className="btn" aria-pressed={frame === ES_FRAME && !playing} title="Cuối tâm thu" onClick={() => { clock.pause(); clock.seek(ES_FRAME); }}>ES</button>
        <Segmented label="Tốc độ" size="sm" value={String(speed)} onChange={(v) => clock.setSpeed(Number(v))} options={[{ value: '0.25', label: '¼×' }, { value: '0.5', label: '½×' }, { value: '1', label: '1×' }]} />
        <span className="num ml-auto text-sm text-muted">Khung {frame + 1}/{FRAMES_PER_CYCLE}, {at}</span>
      </div>
    </div>
  );
}
