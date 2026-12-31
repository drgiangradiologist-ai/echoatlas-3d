'use client';
import Link from 'next/link';
import { useMemo, useState, type ReactNode } from 'react';
import { MODULE_BY_SLUG } from '@/data/modules';
import { buildReport, reportToText, VALVES } from '@/lib/report/buildReport';
import { to } from '@/lib/routes';
import { useApp, useDerived, type StressFields, type ReportFields, type TeeFields, type ValveGrade, type ValveKey } from '@/lib/store';
import type { CalculatorId } from '@/lib/types';
import { DopplerCalculator, ModalitySwitch, MvRepairSwitch, ProsthesisSwitch } from '../calculators/DopplerCalculator';
import { ClinicalActionDialog } from '../panel/ClinicalActionDialog';
import { ThreeTierRightPanel } from '../panel/ThreeTierRightPanel';
import { Segmented } from '../ui/Segmented';
import { useFocusTarget } from '../ui/useFocusTarget';

type Lang = 'vi' | 'en' | 'both';
/** Máy tính trong tab Số đo, chia nhóm để không phải cuộn qua hơn hai mươi thẻ. */
export const CALC_GROUPS = [
  { id: 'basic', label: 'Cơ bản', ids: ['bsa', 'lv', 'diastolic', 'rv', 'strain'] },
  { id: 'valve', label: 'Van tim', ids: ['aortic', 'ar', 'ms', 'mitral', 'tr', 'prosthesis', 'prosthesis-mitral'] },
  { id: 'muscle', label: 'Cơ tim & màng tim', ids: ['hcm', 'amyloid', 'constriction', 'tamponade', 'ph', 'pe'] },
  { id: 'stress', label: 'Gắng sức', ids: ['stress', 'reserve', 'lflg', 'exvalve', 'exdiastolic'] },
  { id: 'tee', label: 'TEE', ids: ['laa', 'ias', 'asd', 'mvrepair', 'atheroma'] },
  { id: 'other', label: 'POCUS & nhi', ids: ['vexus', 'pda', 'kawasaki'] },
] as const satisfies readonly { id: string; label: string; ids: readonly CalculatorId[] }[];
const GRADES: { value: ValveGrade; label: string }[] = [{ value: 'none', label: 'Không' }, { value: 'mild', label: 'Nhẹ' }, { value: 'moderate', label: 'Vừa' }, { value: 'severe', label: 'Nặng' }];

export function StructuredReportGenerator() {
  useFocusTarget();
  const s = useApp();
  const derived = useDerived();
  const [lang, setLang] = useState<Lang>('vi');
  const [copied, setCopied] = useState<'ok' | 'fail' | null>(null);
  const [checking, setChecking] = useState(false);
  const [group, setGroup] = useState<(typeof CALC_GROUPS)[number]['id']>('basic');
  const [step, setStep] = useState<'describe' | 'measure' | 'guide'>('describe');
  const m = MODULE_BY_SLUG['structured-report'];
  const report = useMemo(
    () => buildReport({ sex: s.sex, values: s.values, derived, signs: s.signs, bsaMethod: s.bsaMethod, diastolicVersion: s.diastolicVersion, fields: s.report, wallMotion: s.wallMotion }),
    [s.sex, s.values, derived, s.signs, s.bsaMethod, s.diastolicVersion, s.report, s.wallMotion],
  );
  const text = useMemo(() => reportToText(report, lang), [report, lang]);
  const f = s.report;
  const set = s.setReport;

  const copy = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; }
    catch {
      // trang nội bộ http hoặc khung nhúng không cho dùng Clipboard API
      const t = document.createElement('textarea');
      t.value = text; t.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(t); t.select();
      ok = document.execCommand('copy');
      t.remove();
    }
    setCopied(ok ? 'ok' : 'fail');
    setTimeout(() => setCopied(null), 2500);
  };

  return (
    <main className="relative h-full lg:overflow-hidden">
      <div className="grid h-full lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="relative min-w-0 px-4 pt-5 pb-10 lg:overflow-y-auto">
          <h1 className="text-[28px]">{m.title.vi}</h1>
          <p className="mt-2 max-w-[64ch]">{m.summary}</p>
          <div className="mt-4"><Segmented label="Phần nhập" value={step} onChange={setStep} options={[{ value: 'describe', label: 'Mô tả' }, { value: 'measure', label: 'Số đo' }, { value: 'guide', label: 'Chuẩn & lưu ý' }]} /></div>
          {step === 'describe' && (
            <div className="mt-5 space-y-5">
              <Row label="Chỉ định"><input className="field" value={f.indication} onChange={(e) => set({ indication: e.target.value })} placeholder="Ví dụ: khó thở khi gắng sức" /></Row>
              <div className="flex flex-wrap gap-x-8 gap-y-4">
                <Choice label="Chất lượng hình" k="quality" options={[['good', 'Tốt'], ['fair', 'Trung bình'], ['poor', 'Kém']]} />
                <Choice label="Nhịp" k="rhythm" options={[['sinus', 'Xoang'], ['af', 'Rung nhĩ'], ['paced', 'Nhịp máy'], ['other', 'Khác']]} />
              </div>
              <div>
                <Choice label="Vận động vùng" k="wallMotion" options={[['normal', 'Không rối loạn'], ['abnormal', 'Có rối loạn']]} />
                {f.wallMotion === 'abnormal' && <input aria-label="Vùng rối loạn vận động" className="field mt-2" value={f.wallMotionText} onChange={(e) => set({ wallMotionText: e.target.value })} placeholder="Ví dụ: giảm động thành dưới vùng đáy và giữa" />}
                <p className="mt-1.5 text-[13px] text-muted"><Link href={to.appendix('stress')} onClick={() => s.patch({ focus: 'wall-motion' })} className="text-focus underline underline-offset-2">Chấm điểm từng vùng</Link> để báo cáo tự ghi tên vùng và WMSI.</p>
              </div>
              <fieldset>
                <legend className="mb-2 text-sm font-medium">Van tim</legend>
                <div className="mb-3 space-y-2 rounded-lg border border-line bg-panel px-3 py-2"><ProsthesisSwitch site="av" /><ProsthesisSwitch site="mv" /></div>
                <div className="divide-y divide-line rounded-lg border border-line bg-panel">
                  {(Object.keys(VALVES) as ValveKey[]).filter((k) => !(k === 'as' && f.prosthesis.av) && !(k === 'ms' && f.prosthesis.mv)).map((k) => (
                    <div key={k} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                      <span className="text-sm">{VALVES[k].vi}</span>
                      <Segmented label={VALVES[k].vi} size="sm" value={f.valves[k]} onChange={(g) => set({ valves: { ...f.valves, [k]: g } })} onClear={() => { const v = { ...f.valves }; delete v[k]; set({ valves: v }); }} options={GRADES} />
                    </div>
                  ))}
                </div>
              </fieldset>
              <div className="flex flex-wrap gap-x-8 gap-y-4">
                <Choice label="Tràn dịch màng ngoài tim" k="pericardium" options={[['none', 'Không'], ['small', 'Ít'], ['moderate', 'Vừa'], ['large', 'Nhiều']]} />
                <Choice label="Huyết khối buồng tim" k="thrombus" options={[['none', 'Không thấy'], ['present', 'Có']]} />
              </div>
              <fieldset className="min-w-0 rounded-lg border border-line bg-panel p-3">
                <legend className="px-1 text-sm font-medium">Gắng sức (bỏ trống nếu không làm)</legend>
                <div className="space-y-3">
                  <div><p className="mb-1 text-sm">Loại gắng sức</p><ModalitySwitch /></div>
                  <StressChoice label="Triệu chứng" k="symptoms" options={[['none', 'Không'], ['typical', 'Đau ngực điển hình'], ['atypical', 'Không điển hình']]} />
                  <StressChoice label="Điện tim" k="ecg" options={[['normal', 'Không biến đổi'], ['ischaemic', 'Kiểu thiếu máu'], ['nondiagnostic', 'Không đọc được']]} />
                  <StressChoice label="Lý do dừng" k="stopped" options={[['target', 'Đạt nhịp đích'], ['symptoms', 'Triệu chứng'], ['wallMotion', 'Vận động vùng'], ['bp', 'Huyết áp'], ['arrhythmia', 'Loạn nhịp'], ['protocol', 'Hết quy trình']]} />
                </div>
              </fieldset>
              <fieldset className="min-w-0 rounded-lg border border-line bg-panel p-3">
                <legend className="px-1 text-sm font-medium">TEE (bỏ trống nếu không làm)</legend>
                <div className="space-y-3">
                  <TeeChoice label="Khảo sát lần này" k="scope" options={[['tee', 'Chỉ TEE'], ['both', 'TTE và TEE']]} />
                  <TeeChoice label="Tiểu nhĩ trái" k="laa" options={[['clear', 'Không có huyết khối'], ['smoke', 'Máu quẩn'], ['sludge', 'Bùn'], ['thrombus', 'Huyết khối']]} />
                  <TeeChoice label="Khối nghĩ tới sùi" k="vegetation" options={[['none', 'Không thấy'], ['aortic', 'Van ĐMC'], ['mitral', 'Van hai lá'], ['other', 'Vị trí khác']]} />
                  <TeeChoice label="Vạt bóc tách ĐMC" k="dissection" options={[['none', 'Không thấy'], ['A', 'Type A'], ['B', 'Type B']]} />
                  <div><p className="mb-1 text-sm">Van hai lá vừa sửa</p><MvRepairSwitch /></div>
                  <TeeChoice label="Biến chứng của thủ thuật" k="complication" options={[['none', 'Không'], ['minor', 'Nhẹ'], ['major', 'Nặng']]} />
                </div>
                <p className="mt-3 text-[13px] text-muted">PFO, thông liên nhĩ và mảng xơ vữa: nhập ở tab Số đo, nhóm TEE.</p>
              </fieldset>
              <Row label="So sánh với lần trước"><textarea className="field" value={f.comparison} onChange={(e) => set({ comparison: e.target.value })} placeholder="Ngày, phương pháp đo và thay đổi chính" /></Row>
              <Row label="Ý kết luận thêm" hint="Mỗi dòng thành một ý. Phần bạn tự gõ được giữ nguyên trong cả hai bản ngôn ngữ."><textarea className="field" value={f.extraConclusion} onChange={(e) => set({ extraConclusion: e.target.value })} /></Row>
            </div>
          )}
          {step === 'measure' && (
            <div className="mt-5">
              <div className="mb-4"><Segmented label="Nhóm máy tính" size="sm" value={group} onChange={setGroup} options={CALC_GROUPS.map((g) => ({ value: g.id, label: g.label }))} /></div>
              <DopplerCalculator ids={CALC_GROUPS.find((g) => g.id === group)!.ids} />
            </div>
          )}
          {step === 'guide' && <div className="mt-5 rounded-lg border border-line bg-panel"><ThreeTierRightPanel module={m} /></div>}
        </div>

        <section aria-label="Bản xem trước báo cáo" className="flex min-h-0 min-w-0 flex-col border-line bg-panel max-lg:border-t lg:border-l">
          <div className="flex flex-wrap items-center gap-2 border-b border-line p-3">
            <Segmented label="Ngôn ngữ" size="sm" value={lang} onChange={setLang} options={[{ value: 'vi', label: 'Tiếng Việt' }, { value: 'en', label: 'English' }, { value: 'both', label: 'Song ngữ' }]} />
            <button type="button" className="btn ml-auto" onClick={() => setChecking(true)}>Rà soát</button>
            <button type="button" className="btn btn-main min-w-24" disabled={report.isEmpty} onClick={copy}>{copied === 'ok' ? 'Đã sao chép' : 'Sao chép'}</button>
          </div>
          <div className="min-h-0 flex-1 p-4 lg:overflow-y-auto">
            <p aria-live="polite" className="sr-only">{copied === 'ok' ? 'Đã sao chép báo cáo' : ''}</p>
            {report.paediatric && !report.isEmpty && <p role="alert" className="mb-3 rounded-md border border-moderate/60 px-3 py-2 text-sm">Bệnh nhân dưới 18 tuổi: các mức độ bên dưới dùng ngưỡng người lớn. Đọc lại kích thước theo z-score trước khi ký.</p>}
            {copied === 'fail' && <p role="alert" className="mb-3 text-sm text-severe">Trình duyệt chặn sao chép. Bôi đen phần báo cáo bên dưới rồi nhấn Ctrl/Cmd + C.</p>}
            {report.rejected.length > 0 && <p role="alert" className="mb-3 rounded-md border border-severe/60 px-3 py-2 text-sm">Không đưa vào báo cáo vì ngoài khoảng chấp nhận: {report.rejected.map((r) => r.vi).join('; ')}.</p>}
            {report.missing.length > 0 && !report.isEmpty && (
              <details className="mb-4 rounded-md border border-moderate/50 px-3 py-2 text-sm">
                <summary className="cursor-pointer font-medium">Chưa có {report.missing.length} mục</summary>
                <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-muted">{report.missing.map((x) => <li key={x.vi}>{x.vi}</li>)}</ul>
              </details>
            )}
            {report.isEmpty ? (
              <div className="rounded-lg border border-dashed border-edge p-8 text-center">
                <p>Chưa có số đo nào.</p>
                <p className="mt-1 text-sm text-muted">Nhập ở tab Số đo, ở máy tính của từng chủ đề, hoặc xem thử một ca hẹp van ĐMC.</p>
                <button type="button" className="btn btn-main mt-4" onClick={s.loadDemo}>Nạp ca minh hoạ</button>
              </div>
            ) : (
              <>
                {s.isDemo && <p className="mb-3 text-sm text-moderate">Đang dùng ca minh hoạ, không phải bệnh nhân thật.</p>}
                <div>{(lang === 'both' ? (['vi', 'en'] as const) : [lang]).map((l) => <Preview key={l} r={report} l={l} />)}</div>
              </>
            )}
          </div>
        </section>
      </div>
      <ClinicalActionDialog action={checking ? m.actions[0] : null} onClose={() => setChecking(false)} />
    </main>
  );
}

function Preview({ r, l }: { r: ReturnType<typeof buildReport>; l: 'vi' | 'en' }) {
  return (
    <article lang={l} className="max-w-[72ch] text-[15px] not-first:mt-8 not-first:border-t not-first:border-line not-first:pt-8">
      <h2 className="text-xl">{r.title[l]}</h2>
      {r.conclusion.length > 0 && (
        <section className="mt-4 rounded-lg bg-raised p-4">
          <h3 className="text-base">{l === 'vi' ? 'Kết luận' : 'Conclusion'}</h3>
          <ol className="mt-1.5 list-decimal space-y-1 pl-5 marker:text-muted">{r.conclusion.map((c, i) => <li key={i}>{c[l]}</li>)}</ol>
        </section>
      )}
      {r.sections.map((s) => (
        <section key={s.title.en} className="mt-4"><h3 className="text-base">{s.title[l]}</h3><ul className="mt-1 space-y-1 text-text/90">{s.lines.map((x, i) => <li key={i}>{x[l]}</li>)}</ul></section>
      ))}
      {r.guidelines.length > 0 && <section className="mt-5 text-[13px] text-muted"><h3 className="text-sm font-medium">{l === 'vi' ? 'Guideline đã dùng' : 'Guidelines applied'}</h3><ul className="mt-1">{r.guidelines.map((g) => <li key={g.en}>{g[l]}</li>)}</ul></section>}
      <p className="mt-4 text-sm">{l === 'vi' ? 'Bản nháp. Cần bác sĩ đọc kết quả rà soát và ký.' : 'Draft. Requires review and signature by the interpreting physician.'}</p>
    </article>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <label className="block"><span className="mb-1 block text-sm font-medium">{label}</span>{children}{hint && <span className="mt-1 block text-[13px] text-muted">{hint}</span>}</label>;
}

function StressChoice<K extends Exclude<keyof StressFields, 'modality'>>({ label, k, options }: { label: string; k: K; options: [NonNullable<StressFields[K]>, string][] }) {
  const stress = useApp((s) => s.report.stress);
  const set = useApp((s) => s.setReport);
  return (
    <div>
      <p className="mb-1 text-sm">{label}</p>
      <Segmented label={label} size="sm" value={stress[k] as string | undefined} onChange={(x) => set({ stress: { ...stress, [k]: x } })} onClear={() => set({ stress: { ...stress, [k]: undefined } })} options={options.map(([value, l]) => ({ value: value as string, label: l }))} />
    </div>
  );
}

function TeeChoice<K extends keyof TeeFields>({ label, k, options }: { label: string; k: K; options: [NonNullable<TeeFields[K]>, string][] }) {
  const tee = useApp((s) => s.report.tee);
  const set = useApp((s) => s.setReport);
  return (
    <div>
      <p className="mb-1 text-sm">{label}</p>
      <Segmented label={label} size="sm" value={tee[k] as string | undefined} onChange={(x) => set({ tee: { ...tee, [k]: x } })} onClear={() => set({ tee: { ...tee, [k]: undefined } })} options={options.map(([value, l]) => ({ value: value as string, label: l }))} />
    </div>
  );
}

type ChoiceKey = 'quality' | 'rhythm' | 'wallMotion' | 'pericardium' | 'thrombus';
function Choice<K extends ChoiceKey>({ label, k, options }: { label: string; k: K; options: [NonNullable<ReportFields[K]>, string][] }) {
  const v = useApp((s) => s.report[k]);
  const set = useApp((s) => s.setReport);
  return (
    <div>
      <p className="mb-1 text-sm font-medium">{label}</p>
      <Segmented label={label} size="sm" value={v} onChange={(x) => set({ [k]: x } as Partial<ReportFields>)} onClear={() => set({ [k]: undefined } as Partial<ReportFields>)} options={options.map(([value, l]) => ({ value: value as string as NonNullable<ReportFields[K]> & string, label: l }))} />
    </div>
  );
}
