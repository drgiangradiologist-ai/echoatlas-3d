'use client';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CINE } from '@/data/assets';
import { VIEW_BY_ID, type SpectralId, type ViewId } from '@/data/views';
import { CineClock } from '@/lib/echo-engine/cineClock';
import { nyquistFor, type ClipSpec } from '@/lib/echo-engine/frames';
import { movingLandmarks } from '@/lib/echo-engine/landmarks';
import { resolvePlane } from '@/lib/echo-engine/scanPlane';
import type { StageDefaults } from '@/lib/types';
import { Segmented } from '../ui/Segmented';
import { CineLoop2D } from './CineLoop2D';
import { EcgScrubber } from './EcgScrubber';
import { HEART_SETTINGS, HeartControls, HeartViewer3D, type HeartSettings, type HeartViewerHandle } from './HeartViewer3D';
import { LabelOverlay } from './LabelOverlay';
import { QuizPanel, useQuiz } from './QuizPanel';
import { SpectralStrip } from './SpectralStrip';
import type { SpectralAmps } from '@/lib/echo-engine/spectral';

type Layout = 'both' | '2d' | '3d';
type Labels = 'off' | 'study' | 'quiz';

interface Props {
  view: ViewId;
  views: ViewId[];
  onView: (v: ViewId) => void;
  defaults: StageDefaults;
}

/** Phòng tương tác: lát cắt 3D và ảnh 2D cùng một mặt phẳng, cùng một thời điểm. */
export function Interactive2D3DStage({ view, views, onView, defaults }: Props) {
  const def = VIEW_BY_ID[view];
  const [pathology, setPathology] = useState(true);
  const [color, setColor] = useState(defaults.mode === 'color');
  const variant = pathology && defaults.variant ? defaults.variant : undefined;
  const flow = color ? (pathology ? defaults.color ?? 'normal' : 'normal') : null;
  const spec: ClipSpec = useMemo(() => ({ plane: def.plane, nearField: def.nearField, variant, color: flow }), [def, variant, flow]);
  const spectral = useMemo(() => [...new Set([...((pathology && defaults.spectral?.[view]) || []), ...(def.spectral ?? [])])], [pathology, defaults, view, def]);
  return (
    <StageFrame
      spec={spec}
      title={def.abbr}
      subtitle={def.name.vi}
      windowKind={def.window}
      cine={variant ? undefined : CINE[view]}
      spectral={spectral}
      amps={pathology ? defaults.amps : undefined}
      header={
        <div role="tablist" aria-label="Mặt cắt" className="flex gap-1 overflow-x-auto p-2">
          {views.map((v) => (
            <button key={v} type="button" role="tab" aria-selected={v === view} title={VIEW_BY_ID[v].name.vi} onClick={() => onView(v)}
              className={`num min-h-9 shrink-0 rounded px-2.5 text-sm pointer-coarse:min-h-11 ${v === view ? 'bg-bone font-semibold text-[#141a26]' : 'text-muted hover:bg-raised hover:text-text'}`}>
              {VIEW_BY_ID[v].abbr}
            </button>
          ))}
        </div>
      }
      tools={
        <>
          {(defaults.variant || (defaults.color && defaults.color !== 'normal')) && (
            <Segmented label="Tình trạng tim" size="sm" value={pathology ? 'path' : 'normal'} onChange={(v) => setPathology(v === 'path')} options={[{ value: 'normal', label: 'Tim bình thường' }, { value: 'path', label: 'Bệnh lý' }]} />
          )}
          <button type="button" aria-pressed={color} onClick={() => setColor((c) => !c)} className={`btn ${color ? 'border-muted' : 'text-muted'}`}>
            <span aria-hidden className="h-3.5 w-2 rounded-xs" style={{ background: 'linear-gradient(var(--color-toward) 48%, #05080f 48% 52%, var(--color-away) 52%)' }} />
            Doppler màu
          </button>
        </>
      }
      caption={variant && defaults.variantLabel ? defaults.variantLabel : undefined}
      footer={
        <div className="grid gap-x-6 gap-y-3 border-t border-line p-3 text-sm sm:grid-cols-2">
          <div><p className="font-medium">Lấy mặt cắt</p><p className="mt-1 text-text/85">{def.probe}</p></div>
          <div><p className="font-medium">Ảnh đạt khi thấy</p><ul className="mt-1 list-disc pl-4 text-text/85 marker:text-muted">{def.mustSee.map((m) => <li key={m}>{m}</li>)}</ul></div>
        </div>
      }
    />
  );
}

interface FrameProps {
  spec: ClipSpec;
  title: string;
  subtitle: string;
  windowKind: 'parasternal' | 'apical' | 'subcostal' | 'suprasternal' | 'tee';
  cine?: (typeof CINE)[ViewId];
  spectral?: readonly SpectralId[];
  amps?: Partial<SpectralAmps>;
  header?: ReactNode;
  tools?: ReactNode;
  caption?: string;
  footer?: ReactNode;
}

/** Khung dùng chung cho TTE và TEE: chỉ cần một mặt phẳng quét là có đủ 2D, 3D, nhãn và ECG. */
export function StageFrame({ spec, title, subtitle, windowKind, cine, spectral, amps, header, tools, caption, footer }: FrameProps) {
  const [clock] = useState(() => new CineClock());
  const [layout, setLayout] = useState<Layout>('both');
  const [labels, setLabels] = useState<Labels>('off');
  const [selected, setSelected] = useState<string | null>(null);
  const [heartSettings, setHeartSettings] = useState<HeartSettings>(HEART_SETTINGS);
  const [brokenSrc, setBrokenSrc] = useState<string | null>(null);
  // Nhãn và Doppler màu tính từ mô hình, không khớp giải phẫu của một bệnh nhân cụ thể: chỉ vẽ trên ảnh mô phỏng
  const usable = cine && cine.src !== brokenSrc ? cine : undefined;
  const live = labels === 'off' && !spec.color ? usable : undefined;
  const heart = useRef<HeartViewerHandle>(null);
  const root = useRef<HTMLElement>(null);

  const landmarks = useMemo(() => movingLandmarks(resolvePlane(spec.plane, spec.tweak), spec.variant, windowKind), [spec, windowKind]);
  const quiz = useQuiz(landmarks, labels === 'quiz');
  const chosen = landmarks.find((l) => l.id === selected);

  // tự phát khi nhìn thấy; tôn trọng thiết lập giảm chuyển động
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let auto = true;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (auto) clock.play(); }
      else { auto = clock.playing; clock.pause(); }
    }, { threshold: 0.12 });
    io.observe(root.current!);
    return () => { io.disconnect(); clock.pause(); };
  }, [clock]);

  return (
    <section ref={root} aria-label="Phòng tương tác 2D và 3D" className="overflow-hidden rounded-lg border border-line bg-panel">
      {header && <div className="border-b border-line">{header}</div>}
      <div className="flex flex-wrap items-center gap-2 p-2">
        <Segmented label="Bố cục" size="sm" value={layout} onChange={setLayout} options={[{ value: 'both', label: '2D và 3D' }, { value: '2d', label: 'Chỉ 2D' }, { value: '3d', label: 'Chỉ 3D' }]} />
        <Segmented label="Nhãn giải phẫu" size="sm" value={labels} onChange={(l) => { setLabels(l); if (l !== 'off' && layout === '3d') setLayout('both'); }} options={[{ value: 'off', label: 'Ẩn nhãn' }, { value: 'study', label: 'Học' }, { value: 'quiz', label: 'Đố' }]} />
        {tools}
      </div>
      <div className={`grid border-t border-line bg-well ${layout === 'both' ? 'sm:grid-cols-2' : ''}`}>
        <div className={`relative ${layout === 'both' ? 'aspect-[1.22] sm:aspect-[1.08] sm:max-h-[56dvh]' : 'aspect-[1.3] max-h-[66dvh] w-full'} ${layout === '3d' ? 'hidden' : ''}`}>
          <div className="absolute inset-x-1 top-2 bottom-1">
            <CineLoop2D spec={spec} clock={clock} cine={live} onCineError={() => setBrokenSrc(cine!.src)} label={live ? `Clip thật ${title}` : `Ảnh ${title} mô phỏng`} onDraw={(c, k) => heart.current?.onSlice(c, k)}>
              {(geo) => labels !== 'off' && (
                <LabelOverlay geo={geo} clock={clock} landmarks={landmarks} mode={labels} selected={selected} onSelect={setSelected} target={quiz.current?.id} />
              )}
            </CineLoop2D>
          </div>
          <div className="pointer-events-none absolute top-2 left-3">
            <p className="num text-lg leading-none font-semibold">{title}</p>
          </div>
          {spec.color && (
            <div aria-hidden className="pointer-events-none absolute top-2 right-3 flex flex-col items-end gap-0.5">
              <div className="h-16 w-2.5" style={{ background: 'linear-gradient(#ffe36b, var(--color-toward) 40%, #1a0503 50%, #04081c 50%, var(--color-away) 62%, #8fe6ff)' }} />
              <span className="num text-[13px] text-muted">±{Math.round(nyquistFor(spec.plane.depth) * 100)} cm/s</span>
            </div>
          )}
        </div>
        <div className={`${layout === 'both' ? 'aspect-[1.1] border-t border-line sm:aspect-auto sm:border-t-0 sm:border-l' : 'aspect-[1.3] max-h-[66dvh] w-full'} ${layout === '2d' ? 'hidden' : ''}`}>
          <HeartViewer3D ref={heart} clock={clock} variant={spec.variant} label={`Tim 3D với mặt cắt ${title}`} settings={heartSettings} />
        </div>
      </div>
      {layout !== '2d' && <HeartControls value={heartSettings} onChange={setHeartSettings} />}
      <p className="flex flex-wrap gap-x-4 border-t border-line px-3 py-2 text-[13px] text-muted">
        <span className="text-text">{subtitle}</span>
        {caption && <span>{caption}</span>}
        <span>{live ? 'Clip thật; lát cắt trong khung 3D là mô phỏng' : usable ? 'Nhãn và Doppler màu chỉ vẽ trên ảnh mô phỏng, không phải clip thật' : 'Ảnh mô phỏng để học, không dùng để đo'}</span>
        {cine && !usable && <span className="text-moderate">Không tải được clip thật</span>}
      </p>
      {labels === 'study' && (
        <p aria-live="polite" className="border-t border-line px-3 py-2 text-sm">{chosen ? <><span className="font-medium">{chosen.vi}</span> <span className="text-muted">{chosen.en}</span></> : <span className="text-muted">Chạm một nhãn để xem tên đầy đủ.</span>}</p>
      )}
      {labels === 'quiz' && <div className="border-t border-line p-3"><QuizPanel quiz={quiz} /></div>}
      <EcgScrubber clock={clock} />
      {spectral && spectral.length > 0 && <SpectralStrip ids={spectral} clock={clock} stageAmps={amps} />}
      {footer}
    </section>
  );
}
