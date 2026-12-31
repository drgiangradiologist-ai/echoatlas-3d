'use client';
import { useEffect, useRef, useState } from 'react';
import { assetUrl } from '@/lib/assetUrl';
import { TEE_BY_ID, VIEW_BY_ID } from '@/data/views';
import { resolvePlane } from '@/lib/echo-engine/scanPlane';
import { renderSector, sectorGeometry } from '@/lib/echo-engine/sector';
import { drawLung } from '@/lib/echo-engine/lung';
import { DEFAULT_AMPS, drawSpectral } from '@/lib/echo-engine/spectral';
import type { VisualSpec } from '@/lib/types';
import { DopplerAngle } from '../stage/DopplerAngle';

/** Vẽ ảnh minh hoạ từ khai báo trong dữ liệu: ảnh mô phỏng, phổ, góc Doppler hoặc file thật. */
export function VisualSpecView({ spec, label }: { spec: VisualSpec; label: string }) {
  if (spec.kind === 'doppler-angle') return <DopplerAngle angleDeg={spec.angleDeg} trueVelocity={spec.trueVelocity} unit={spec.unit} />;
  if (spec.kind === 'image') return <img src={assetUrl(spec.src)} alt={spec.alt} className="h-full w-full object-contain" />;
  if (spec.kind === 'video') return <video src={assetUrl(spec.src)} aria-label={spec.alt} controls muted loop playsInline className="h-full w-full object-contain" />;
  return <CanvasVisual spec={spec} label={label} />;
}

function CanvasVisual({ spec, label }: { spec: Extract<VisualSpec, { kind: 'sector' | 'tee' | 'spectral' | 'lung' }>; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const key = JSON.stringify(spec);
  useEffect(() => {
    const c = ref.current!;
    let timer: ReturnType<typeof setTimeout>;
    // chỉ dựng khi sắp nhìn thấy
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      timer = setTimeout(() => {
        const s: typeof spec = JSON.parse(key);
        if (s.kind === 'lung') {
          c.width = 420; c.height = 300;
          drawLung(c.getContext('2d')!, c.width, c.height, s.pattern);
        } else if (s.kind === 'spectral') {
          c.width = 420; c.height = 300;
          drawSpectral(c.getContext('2d', { willReadFrequently: true })!, c.width, c.height, { id: s.trace, amps: { ...DEFAULT_AMPS, tr: 3.2, av: 4.2, ...s.amps }, flaw: s.flaw, beats: s.beats ?? 2, showEcg: true });
        } else {
          const v = s.kind === 'tee' ? { plane: TEE_BY_ID[s.station].plane, nearField: 'esophagus' as const } : VIEW_BY_ID[s.view];
          const plane = resolvePlane(v.plane, s.tweak);
          const geo = sectorGeometry(plane, 340);
          c.width = geo.width; c.height = geo.height;
          const img = new ImageData(geo.width, geo.height);
          renderSector({ phase: s.phase ?? 0, plane, variant: s.variant, artifacts: s.kind === 'sector' ? s.artifacts : undefined, nearField: v.nearField, color: s.color ? { scenario: s.color, nyquist: 0.62 } : null, beams: 160, samples: 240 }, geo, img.data);
          c.getContext('2d')!.putImageData(img, 0, 0);
        }
        setReady(true);
      }, 20);
    }, { rootMargin: '300px' });
    io.observe(c);
    return () => { io.disconnect(); clearTimeout(timer); };
  }, [key]);
  return <canvas ref={ref} role="img" aria-label={label} className={`h-full w-full object-contain transition-opacity ${ready ? '' : 'opacity-0'}`} />;
}
