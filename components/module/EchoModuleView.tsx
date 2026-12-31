'use client';
import { useCallback, useRef, useState } from 'react';
import { GROUPS, MODULE_BY_SLUG } from '@/data/modules';
import { VIEW_BY_ID, type ViewId } from '@/data/views';
import { useApp } from '@/lib/store';
import type { ModuleSlug } from '@/lib/types';
import { DopplerCalculator } from '../calculators/DopplerCalculator';
import { PANEL_TABS, ThreeTierRightPanel } from '../panel/ThreeTierRightPanel';
import { Interactive2D3DStage } from '../stage/Interactive2D3DStage';
import { Dialog } from '../ui/Dialog';
import { useFocusTarget } from '../ui/useFocusTarget';
import { Blocks } from './Blocks';
import { CutoffTable } from './CutoffTable';

/** MODULE TEMPLATE: mọi chuyên đề dùng chung trang này, nội dung đến hoàn toàn từ data/modules. */
export function EchoModuleView({ slug }: { slug: ModuleSlug }) {
  const m = MODULE_BY_SLUG[slug];
  const [view, setView] = useState<ViewId>(m.stage.view);
  const { rightOpen, sheetOpen, patch } = useApp();
  const stage = useRef<HTMLDivElement>(null);

  const showView = useCallback((v: ViewId) => {
    setView(v);
    stage.current?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, []);
  const onFocus = useCallback((f: string) => {
    if (!f.startsWith('view:')) return false;
    showView(f.slice(5) as ViewId);
    return true;
  }, [showView]);
  useFocusTarget(onFocus);

  const views = m.views.includes(view) ? m.views : [...m.views, view];
  const jump = [
    { id: 'stage', label: `Hình ảnh ${VIEW_BY_ID[view].abbr}` },
    ...m.sections.map((s) => ({ id: s.id, label: s.title })),
    ...(m.cutoffs.length ? [{ id: 'cutoffs', label: 'Ngưỡng' }] : []),
    ...(m.calculators.length ? [{ id: 'calculators', label: 'Máy tính' }] : []),
  ];

  return (
    <div className="flex h-full">
      <main className="relative min-w-0 flex-1 lg:overflow-y-auto">
        <div className="mx-auto max-w-[920px] px-4 pt-5 pb-28 lg:pb-16">
          <header>
            {m.group > 1 && m.group < 5 && <p className="text-sm text-muted">{GROUPS[m.group - 1].title}</p>}
            <h1 className="mt-0.5 text-[28px]">{m.title.vi}</h1>
            <p className="text-muted">{m.title.en}</p>
            <p className="mt-3 max-w-[68ch]">{m.summary}</p>
            <p className="mt-2 text-sm text-muted">Số liệu là dữ liệu mẫu, chưa có bác sĩ ký duyệt. Bấm vào nhãn nguồn để xem mức kiểm chứng.</p>
            {m.completeness === 'core' && <p className="mt-2 text-sm text-muted">Bản rút gọn: đủ ngưỡng chính và ba tab, phần quy trình sẽ mở rộng sau.</p>}
          </header>
          <nav aria-label="Trong trang này" className="mt-4 flex gap-x-4 gap-y-1 overflow-x-auto text-sm">
            {jump.map((j) => (
              <button key={j.id} type="button" onClick={() => document.getElementById(j.id)?.scrollIntoView({ block: 'start', behavior: 'smooth' })} className="min-h-8 shrink-0 text-muted underline decoration-edge underline-offset-4 hover:text-text pointer-coarse:min-h-11">{j.label}</button>
            ))}
          </nav>
          <div id="stage" ref={stage} className="mt-3 scroll-mt-3"><Interactive2D3DStage view={view} views={views} onView={setView} defaults={m.stage} /></div>
          {m.sections.map((s) => (
            <section key={s.id} id={s.id} className="mt-10 scroll-mt-4"><h2 className="mb-3 text-xl">{s.title}</h2><Blocks blocks={s.blocks} onView={showView} /></section>
          ))}
          {m.cutoffs.length > 0 && <section id="cutoffs" className="mt-10 scroll-mt-4"><h2 className="mb-3 text-xl">Ngưỡng tham chiếu</h2><CutoffTable rows={m.cutoffs} /></section>}
          {m.calculators.length > 0 && (
            <section id="calculators" className="mt-10 scroll-mt-4">
              <h2 className="mb-1 text-xl">Máy tính</h2>
              <p className="mb-3 text-sm text-muted">Số nhập ở đây dùng chung cho mọi trang và đi thẳng vào báo cáo.</p>
              <DopplerCalculator ids={m.calculators} />
            </section>
          )}
        </div>
      </main>

      {/* Cột phải trên màn rộng: thu gọn thành thanh dọc */}
      {rightOpen
        ? <aside aria-label="Tầng 2" className="hidden w-[clamp(340px,30vw,480px)] shrink-0 border-l border-line bg-panel lg:block"><ThreeTierRightPanel module={m} onClose={() => patch({ rightOpen: false })} /></aside>
        : (
          <aside aria-label="Tầng 2, đang thu gọn" className="hidden w-12 shrink-0 flex-col items-stretch border-l border-line bg-panel lg:flex">
            {PANEL_TABS.map((t) => (
              <button key={t.id} type="button" onClick={() => patch({ tab: t.id, rightOpen: true })} className="border-b border-line px-1 py-5 text-sm font-medium text-muted [writing-mode:vertical-rl] hover:bg-raised hover:text-text">{t.label}</button>
            ))}
          </aside>
        )}

      {/* Màn hẹp: ba nút cố định ở đáy, mở thành tấm phủ */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] lg:hidden">
        {PANEL_TABS.map((t) => <button key={t.id} type="button" onClick={() => patch({ tab: t.id, sheetOpen: true })} className="min-h-12 flex-1 border-l border-line px-1 text-[13px] font-medium first:border-l-0">{t.label}</button>)}
      </div>
      <SheetOnNarrow open={sheetOpen} onClose={() => patch({ sheetOpen: false })}><ThreeTierRightPanel module={m} /></SheetOnNarrow>
    </div>
  );
}

function SheetOnNarrow({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  const narrow = typeof window !== 'undefined' && !matchMedia('(min-width: 64rem)').matches;
  return (
    <Dialog open={open && narrow} onClose={onClose} title="So sánh, can thiệp, bẫy kỹ thuật" bare className="mb-0 h-[88dvh] w-full max-w-none rounded-b-none">
      <div className="flex h-[88dvh] flex-col">
        <div className="min-h-0 flex-1">{children}</div>
        <button type="button" className="btn m-3" onClick={onClose}>Đóng</button>
      </div>
    </Dialog>
  );
}
