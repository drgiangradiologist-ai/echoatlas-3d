'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { assetUrl } from '@/lib/assetUrl';
import type { CineAsset } from '@/data/assets';
import type { CineClock } from '@/lib/echo-engine/cineClock';
import { FRAMES_PER_CYCLE, ES_FRAME } from '@/lib/echo-engine/cycle';
import { getClip, renderFrame, type Clip, type ClipSpec } from '@/lib/echo-engine/frames';

export interface OverlayGeometry { width: number; height: number; pxPerCm: number; apexX: number; apexY: number }

interface Props {
  spec: ClipSpec;
  clock: CineClock;
  label: string;
  /** clip thật; khi lỗi tải, nơi gọi bỏ `cine` để hiện lại ảnh mô phỏng */
  cine?: CineAsset;
  onCineError?: () => void;
  /** gọi mỗi khi ảnh trên canvas đổi, để 3D cập nhật texture lát cắt */
  onDraw?: (canvas: HTMLCanvasElement, clip: Clip) => void;
  children?: (geo: OverlayGeometry) => ReactNode;
}

export function CineLoop2D({ spec, clock, label, cine, onCineError, onDraw, children }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<OverlayGeometry | null>(null);
  const drawRef = useRef(onDraw);
  drawRef.current = onDraw;
  const specKey = JSON.stringify(spec);
  const useVideo = !!cine;

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const s: ClipSpec = JSON.parse(specKey);
    const clip = getClip(s);
    c.width = clip.geo.width;
    c.height = clip.geo.height;
    const ctx = c.getContext('2d')!;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let next = 0;
    const paint = (sharp: boolean) => {
      ctx.putImageData(renderFrame(clip, s, clock.frame, sharp), 0, 0);
      drawRef.current?.(c, clip);
    };
    // lúc phát: khung thô vẽ ngay, khung nét dựng dần trong thời gian rảnh rồi được dùng ở vòng sau
    const fill = () => {
      timer = undefined;
      if (!clock.playing) {
        if (!clip.sharp[clock.frame]) paint(true);
        return;
      }
      for (let i = 0; i < FRAMES_PER_CYCLE && clip.sharp[next]; i++) next = (next + 1) % FRAMES_PER_CYCLE;
      if (clip.sharp[next]) return;
      renderFrame(clip, s, next, true);
      timer = setTimeout(fill, 45);
    };
    const onTick = () => {
      paint(false);
      timer ??= setTimeout(fill, clock.playing ? 45 : 60);
    };
    paint(true);
    const off = clock.subscribe(onTick);
    if (clock.playing) timer = setTimeout(fill, 45);

    const measure = () => {
      const b = box.current;
      if (!b) return;
      const k = Math.min(b.clientWidth / clip.geo.width, b.clientHeight / clip.geo.height);
      setGeo({
        width: b.clientWidth, height: b.clientHeight, pxPerCm: clip.geo.pxPerCm * k,
        apexX: (b.clientWidth - clip.geo.width * k) / 2 + clip.geo.apexX * k, apexY: (b.clientHeight - clip.geo.height * k) / 2 + clip.geo.apexY * k,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box.current!);
    return () => { off(); clearTimeout(timer); ro.disconnect(); };
  }, [specKey, clock]);

  // Clip thật: đổi khung của ứng dụng sang thời điểm trong video, neo theo ED và ES
  useEffect(() => {
    if (!useVideo || !cine) return;
    const sync = () => {
      const v = video.current;
      if (!v || v.readyState < 1) return;
      const { edFrame, esFrame, frames, fps } = cine;
      const sys = (esFrame - edFrame + frames) % frames;
      const f = clock.frame <= ES_FRAME ? (clock.frame / ES_FRAME) * sys : sys + ((clock.frame - ES_FRAME) / (FRAMES_PER_CYCLE - ES_FRAME)) * (frames - sys);
      const t = (((edFrame + f) % frames) + 0.5) / fps;
      if (!v.seeking && Math.abs(v.currentTime - t) > 0.4 / fps) v.currentTime = t;
    };
    const v = video.current;
    v?.addEventListener('loadedmetadata', sync);
    v?.addEventListener('seeked', sync);
    const off = clock.subscribe(sync);
    sync();
    return () => { off(); v?.removeEventListener('loadedmetadata', sync); v?.removeEventListener('seeked', sync); };
  }, [useVideo, cine, clock]);

  return (
    <div ref={box} className="relative h-full w-full">
      <canvas ref={canvas} role="img" aria-label={label} className={`absolute inset-0 h-full w-full object-contain ${useVideo ? 'invisible' : ''}`} />
      {useVideo && <video ref={video} src={assetUrl(cine!.src)} muted playsInline preload="auto" onError={onCineError} aria-label={label} className="absolute inset-0 h-full w-full object-contain" />}
      {geo && children?.(geo)}
    </div>
  );
}
