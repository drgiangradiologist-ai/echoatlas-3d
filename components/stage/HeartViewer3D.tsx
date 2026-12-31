'use client';
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react';
import type { LayerId } from '@/data/assets';
import type { CineClock } from '@/lib/echo-engine/cineClock';
import type { HeartVariant } from '@/lib/echo-engine/heartModel';
import type { Clip } from '@/lib/echo-engine/frames';
import type { HeartScene, Orientation } from '@/lib/three/heartScene';
import { Segmented } from '../ui/Segmented';
import { HeartFallback } from './HeartFallback';

export interface HeartViewerHandle { onSlice: (canvas: HTMLCanvasElement, clip: Clip) => void }

const LAYERS: { id: LayerId; label: string }[] = [
  { id: 'myocardium', label: 'Cơ tim' }, { id: 'chambers', label: 'Buồng tim' }, { id: 'valves', label: 'Van' }, { id: 'coronaries', label: 'Mạch vành' }, { id: 'vessels', label: 'Mạch lớn' },
];

export interface HeartSettings { layers: Record<LayerId, boolean>; clipOn: boolean; orient: Orientation }
export const HEART_SETTINGS: HeartSettings = { layers: { myocardium: true, chambers: true, valves: true, coronaries: true, vessels: true }, clipOn: true, orient: 'image' };

interface Props { ref?: Ref<HeartViewerHandle>; clock: CineClock; variant?: HeartVariant; label: string; settings: HeartSettings }

/** Hàng nút của khung 3D, đặt ngoài khung hình để không chiếm chỗ của tim. */
export function HeartControls({ value, onChange }: { value: HeartSettings; onChange: (s: HeartSettings) => void }) {
  const { layers, clipOn, orient } = value;
  return (
    <div role="group" aria-label="Điều khiển tim 3D" className="flex flex-wrap items-center gap-1.5 border-t border-line p-2">
            {LAYERS.map((l) => (
        <button key={l.id} type="button" aria-pressed={layers[l.id]} onClick={() => onChange({ ...value, layers: { ...layers, [l.id]: !layers[l.id] } })}
          className={`min-h-8 rounded border px-2 text-[13px] pointer-coarse:min-h-11 ${layers[l.id] ? 'border-edge bg-raised' : 'border-line text-muted line-through decoration-1'}`}>
          {l.label}
        </button>
      ))}
      <button type="button" aria-pressed={clipOn} onClick={() => onChange({ ...value, clipOn: !clipOn })} className={`min-h-8 rounded border px-2 text-[13px] sm:ml-auto pointer-coarse:min-h-11 ${clipOn ? 'border-caliper text-caliper' : 'border-line text-muted'}`}>Cắt mặt quét</button>
      <Segmented label="Hướng nhìn" size="sm" value={orient} onChange={(o) => onChange({ ...value, orient: o })} options={[{ value: 'image', label: 'Theo ảnh' }, { value: 'body', label: 'Theo cơ thể' }]} />
    </div>
  );
}

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch { return false; }
};

export function HeartViewer3D({ ref, clock, variant = {}, label, settings }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<HeartScene | null>(null);
  const last = useRef<{ canvas: HTMLCanvasElement; clip: Clip } | null>(null);
  const [slice, setSlice] = useState<{ canvas: HTMLCanvasElement; clip: Clip } | null>(null);
  const [mode, setMode] = useState<'pending' | 'webgl' | 'canvas'>('pending');
  const [progress, setProgress] = useState<number | null>(0);
  const [notice, setNotice] = useState('');
  const { layers, clipOn, orient } = settings;
  const compass = useRef<SVGSVGElement>(null);
  const vkey = JSON.stringify(variant);
  const opts = useRef({ layers, clipOn, orient });
  opts.current = { layers, clipOn, orient };

  useImperativeHandle(ref, () => ({
    onSlice(canvas, clip) {
      const changed = last.current?.clip !== clip || last.current.canvas !== canvas;
      last.current = { canvas, clip };
      if (changed) { setSlice(last.current); scene.current?.setSlice(clip.plane, clip.geo, canvas); }
      else scene.current?.refreshSlice();
    },
  }), []);

  const drawCompass = useCallback((a: Record<'left' | 'up' | 'front', [number, number]>) => {
    const svg = compass.current;
    if (!svg) return;
    const shown: [number, number][] = [];
    for (const k of ['up', 'left', 'front'] as const) {
      const g = svg.querySelector(`[data-axis=${k}]`)!;
      const [x, y] = a[k];
      g.querySelector('line')!.setAttribute('x2', String(x * 20));
      g.querySelector('line')!.setAttribute('y2', String(y * 20));
      const t = g.querySelector('text')!;
      t.setAttribute('transform', `translate(${x * 30} ${y * 27})`);
      // trục vuông góc màn hình, hoặc chữ sắp đè lên chữ trước: ẩn
      const at: [number, number] = [x * 30, y * 27];
      const clash = Math.hypot(x, y) < 0.45 || shown.some((s) => Math.abs(s[0] - at[0]) < 34 && Math.abs(s[1] - at[1]) < 14);
      if (!clash) shown.push(at);
      t.setAttribute('opacity', clash ? '0' : '1');
    }
  }, []);

  useEffect(() => {
    if (!hasWebGL()) { setMode('canvas'); setProgress(null); return; }
    setMode('webgl');
    setProgress(0);
    const ac = new AbortController();
    let mine: HeartScene | null = null;
    (async () => {
      try {
        const { createHeartScene } = await import('@/lib/three/heartScene');
        mine = await createHeartScene(host.current!, {
          variant: JSON.parse(vkey), onNotice: setNotice, onCompass: drawCompass,
          onProgress: (d, t) => setProgress(d >= t ? null : d / t),
        }, ac.signal);
        if (ac.signal.aborted) { mine.dispose(); return; }
        scene.current = mine;
        mine.setLayers(opts.current.layers);
        mine.setClip(opts.current.clipOn);
        if (last.current) mine.setSlice(last.current.clip.plane, last.current.clip.geo, last.current.canvas);
        mine.setOrientation(opts.current.orient);
        mine.setPhase(clock.phase);
      } catch (e) {
        if ((e as Error).name !== 'AbortError') { setMode('canvas'); setProgress(null); }
      }
    })();
    const off = clock.subscribe(() => scene.current?.setPhase(clock.phase));
    return () => { ac.abort(); off(); mine?.dispose(); if (scene.current === mine) scene.current = null; };
  }, [vkey, clock, drawCompass]);

  useEffect(() => { scene.current?.setLayers(layers); }, [layers]);
  useEffect(() => { scene.current?.setClip(clipOn); }, [clipOn]);
  useEffect(() => { scene.current?.setOrientation(orient); scene.current?.resetCamera(); }, [orient]);

  return (
    <div ref={host} role="group" aria-label={label} className="relative h-full overflow-hidden">
        {mode === 'canvas' && <HeartFallback clock={clock} variant={variant} layers={layers} clipOn={clipOn} clip={slice?.clip ?? null} image={slice?.canvas ?? null} />}
        {mode === 'webgl' && (
          <svg ref={compass} viewBox="-42 -36 84 72" aria-hidden className="pointer-events-none absolute right-1 bottom-1 z-10 h-[72px] w-[84px]">
            {([['left', 'Trái', '#9aa8bf'], ['up', 'Đầu', '#e6ebf4'], ['front', 'Trước', '#9aa8bf']] as const).map(([k, t, c]) => (
              <g key={k} data-axis={k}><line x1="0" y1="0" x2="0" y2="0" stroke={c} strokeWidth="1.5" /><text textAnchor="middle" dominantBaseline="central" fontSize="13" fill={c}>{t}</text></g>
            ))}
          </svg>
        )}
        {progress !== null && (
          <div role="status" className="absolute inset-x-4 top-3 text-[13px] text-muted">
            Đang dựng tim 3D
            <div className="mt-1 h-0.5 bg-line"><div className="h-full bg-bone transition-[width]" style={{ width: `${progress * 100}%` }} /></div>
          </div>
        )}
        {(notice || mode === 'canvas') && <p className="absolute top-2 left-3 max-w-[80%] text-[13px] text-muted">{notice || 'Thiết bị không có WebGL: đang dùng bản vẽ rút gọn, chưa có lớp van và mạch vành.'}</p>}
    </div>
  );
}
