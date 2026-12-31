'use client';
import { useCallback, useState } from 'react';
import { PROTOCOL_AREAS } from '@/data/protocols';
import { stressRow, TIER3, type Tier3Id } from '@/data/tier3';
import { useApp } from '@/lib/store';
import { DopplerCalculator } from '../calculators/DopplerCalculator';
import { CutoffTable } from '../module/CutoffTable';
import { Segmented } from '../ui/Segmented';
import { useFocusTarget } from '../ui/useFocusTarget';
import { ProtocolList } from './ProtocolList';
import { TeeExplorer } from './TeeExplorer';
import { WallMotionBoard } from './WallMotionBoard';

type Tab = 'views' | 'ask' | 'score' | 'measure';
const TAB_LABEL: Record<Tab, string> = { views: 'Mặt cắt', ask: 'Câu hỏi lâm sàng', score: 'Chấm điểm vùng', measure: 'Máy tính & ngưỡng' };
/** Đích cuộn tới nằm ở tab nào. */
const tabOf = (focus: string): Tab => (focus.startsWith('calc-') || focus.startsWith('cutoff-') ? 'measure' : focus === 'wall-motion' ? 'score' : focus.startsWith('tee:') ? 'views' : 'ask');
const TABS: Record<Tier3Id, Tab[]> = { tee: ['views', 'ask', 'measure'], stress: ['ask', 'score', 'measure'], pocus: ['ask', 'measure'], paed: ['ask', 'measure'] };

/** Khung chung cho TEE, gắng sức, POCUS và nhi: câu hỏi trước, số đo sau. Riêng TEE mở bằng mặt cắt. */
export function ClinicalAppendix({ area }: { area: Tier3Id }) {
  const pendingFocus = useApp((s) => s.focus);
  const patch = useApp((s) => s.patch);
  const modality = useApp((s) => s.report.stress.modality);
  const [tab, setTab] = useState<Tab>(() => (pendingFocus ? tabOf(pendingFocus) : TABS[area][0]));
  // đổi tab trước, để phần tử cần cuộn tới có mặt trên trang; hook tự dò lại cho tới khi thấy
  const handle = useCallback((f: string) => { setTab(tabOf(f)); return false; }, []);
  useFocusTarget(handle);
  const t = TIER3[area];
  const { title, intro } = PROTOCOL_AREAS[area];
  return (
    <main className="relative h-full lg:overflow-y-auto">
      <div className="mx-auto max-w-[1000px] px-4 pt-5 pb-16">
        <h1 className="text-[28px]">{title}</h1>
        <p className="mt-1 max-w-[70ch] text-text/85">{intro}</p>
        <div className="mt-4 mb-5"><Segmented label="Phần của phụ lục" value={tab} onChange={setTab} options={TABS[area].map((x) => ({ value: x, label: TAB_LABEL[x] }))} /></div>
        {tab === 'views' && <TeeExplorer />}
        {tab === 'ask' && <ProtocolList area={area} onOpen={(focus) => patch({ focus })} />}
        {tab === 'score' && <WallMotionBoard />}
        {tab === 'measure' && (
          <div className="space-y-8">
            {t.note && <p className="rounded-md border border-moderate/50 px-3 py-2 text-sm">{t.note}</p>}
            <section><h2 className="mb-3 text-xl">Máy tính</h2><DopplerCalculator ids={t.calculators} /></section>
            <section><h2 className="mb-3 text-xl">Ngưỡng</h2><CutoffTable rows={t.cutoffs.map((r) => stressRow(r, modality))} /></section>
          </div>
        )}
      </div>
    </main>
  );
}
