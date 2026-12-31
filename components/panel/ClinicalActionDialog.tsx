'use client';
import { useState } from 'react';
import { INPUT_BY_ID, type InputId } from '@/data/calculators';
import { fmt } from '@/lib/bands';
import { OUTPUTS, type OutputId } from '@/lib/calc/derive';
import { useDerived } from '@/lib/store';
import type { ClinicalAction } from '@/lib/types';
import { TONE } from '../ui/level';
import { Dialog } from '../ui/Dialog';
import { SourceBadge } from '../ui/SourceBadge';

export function ClinicalActionDialog({ action, onClose }: { action: ClinicalAction | null; onClose: () => void }) {
  return (
    <Dialog open={!!action} onClose={onClose} title={action?.title ?? ''}>
      {action && <ActionBody key={action.id} action={action} />}
    </Dialog>
  );
}

function ActionBody({ action }: { action: ClinicalAction }) {
  const { get } = useDerived();
  const [ticked, setTicked] = useState<Record<number, boolean>>({});
  const auto = (m?: string) => {
    const v = m ? get(m) : undefined;
    if (v === undefined || !m) return undefined;
    const d = m in OUTPUTS ? OUTPUTS[m as OutputId] : INPUT_BY_ID[m as InputId];
    return `${fmt(v, 'digits' in d ? d.digits : undefined)}${d.unit ? ` ${d.unit}` : ''}`;
  };
  const done = action.checklist.filter((c, i) => ticked[i] ?? auto(c.measurement) !== undefined).length;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2"><p className="max-w-[60ch] text-text/85">{action.intro}</p><SourceBadge source={action.source} /></div>
      <section>
        <h3 className="mb-2 flex items-baseline justify-between text-base">Dữ liệu cần có <span className="num text-sm text-muted">{done}/{action.checklist.length}</span></h3>
        <ul className="divide-y divide-line rounded-lg border border-line">
          {action.checklist.map((c, i) => {
            const v = auto(c.measurement);
            return (
              <li key={c.text}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 px-3 py-2">
                  <input type="checkbox" checked={ticked[i] ?? v !== undefined} onChange={(e) => setTicked((t) => ({ ...t, [i]: e.target.checked }))} className="h-4 w-4 shrink-0 accent-[var(--color-bone)]" />
                  <span className="flex-1">{c.text}</span>
                  {v ? <span className="num text-sm">{v}</span> : c.measurement ? <span className="text-[13px] text-moderate">chưa đo</span> : null}
                </label>
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <h3 className="mb-2 text-base">Hướng xử trí</h3>
        <ol className="space-y-2">
          {action.flow.map((f) => (
            <li key={f.when} className="grid overflow-hidden rounded-lg border border-line sm:grid-cols-[1fr_24px_1.2fr] sm:items-center">
              <p className="bg-well px-3 py-2.5 sm:self-stretch">{f.when}</p>
              <svg viewBox="0 0 24 12" aria-hidden className="mx-auto hidden h-3 w-6 sm:block"><path d="M2 6h18m-5-4 5 4-5 4" fill="none" stroke={TONE[f.tone].color} strokeWidth="1.8" /></svg>
              <p className="px-3 py-2.5"><span className="block text-[13px]" style={{ color: TONE[f.tone].color }}>{TONE[f.tone].label}</span>{f.then}</p>
            </li>
          ))}
        </ol>
      </section>
      <p className="text-sm text-muted">Hỗ trợ tra cứu, không thay cho quyết định của bác sĩ điều trị và Heart Team.</p>
    </div>
  );
}
