'use client';
import { useId, type ReactNode } from 'react';
import { CALCULATORS, INPUT_BY_ID, type InputId } from '@/data/calculators';
import { signsFor, type SignId } from '@/data/signs';
import { tier3Row, type StressModality } from '@/data/tier3';
import { dopplerAngleWarning, type Verdict } from '@/lib/calc/algorithms';
import { CALC_OUTPUTS, inputIssue, OUTPUTS, type OutputId } from '@/lib/calc/derive';
import { bandIndex, bandsOf, fmt, rowApplies } from '@/lib/bands';
import { MODULE_BY_SLUG } from '@/data/modules';
import { useApp, useDerived, type ProsthesisKind } from '@/lib/store';
import type { CalculatorId, CutoffRow, ModuleSlug } from '@/lib/types';
import { DopplerAngle } from '../stage/DopplerAngle';
import { LEVEL_COLOR } from '../ui/level';
import { Segmented } from '../ui/Segmented';
import { SourceBadge } from '../ui/SourceBadge';
import { NumberInput } from './NumberInput';

/** Bảng ngưỡng dùng để tô mức của từng kết quả. */
type RowRef = [ModuleSlug | 'tier3', string];
const GRADED: Partial<Record<OutputId | InputId, RowRef>> = {
  lvef: ['lv-systolic', 'lvef'], lvedvi: ['lv-systolic', 'lvedvi'], lvesvi: ['lv-systolic', 'lvesvi'], eeAvg: ['diastolic-function', 'ee-avg'], eeSeptal: ['diastolic-function', 'ee-septal'], eeLateral: ['diastolic-function', 'ee-lateral'], eAvg: ['diastolic-function', 'e-avg'], lavi: ['diastolic-function', 'lavi'],
  fac: ['rv-function', 'fac'], tapsePasp: ['rv-function', 'tapse-pasp'], ava: ['aortic-stenosis', 'as-ava'], avai: ['aortic-stenosis', 'as-avai'], dvi: ['aortic-stenosis', 'as-dvi'], svi: ['aortic-stenosis', 'as-svi'],
  eroa: ['mitral-regurgitation', 'mr-eroa'], rvol: ['mitral-regurgitation', 'mr-rvol'], mrRf: ['mitral-regurgitation', 'mr-rf'],
  arEroa: ['aortic-regurgitation', 'ar-eroa'], arRvol: ['aortic-regurgitation', 'ar-rvol'], arRf: ['aortic-regurgitation', 'ar-rf'],
  trEroa: ['right-valves', 'tr-eroa'], trRvol: ['right-valves', 'tr-rvol'], tvAnnI: ['right-valves', 'tr-anni'], mva: ['mitral-stenosis', 'ms-mva'],
  atEt: ['prosthetic-valves', 'pv-atet'], mvDvi: ['prosthetic-valves', 'pv-mv-dvi'], mvEoai: ['prosthetic-valves', 'pv-mv-ppm'],
  glsDecline: ['strain-gls', 'gls-decline'], apicalRatio: ['strain-gls', 'apical-ratio'],
  lvotMax: ['hcm', 'hcm-lvot'], hcmRisk: ['hcm', 'hcm-risk'], wallMax: ['amyloidosis', 'amy-wall'], sab: ['amyloidosis', 'amy-sab'], iwt: ['amyloidosis', 'amy-iwt'],
  tvResp: ['pericardial-effusion', 'eff-tv'], hvRatio: ['constrictive-pericarditis', 'cp-hv'], annRatio: ['constrictive-pericarditis', 'cp-ann'], rvlv: ['pulmonary-hypertension', 'ph-rvlv'],
  hrPct: ['tier3', 'st-hr'], hrr: ['tier3', 'st-hrr'], lvcr: ['tier3', 'st-lvcr'], cfr: ['tier3', 'st-cfr'], svRise: ['tier3', 'st-svrise'], dseAva: ['tier3', 'st-dseava'], avaProj: ['tier3', 'st-avaproj'],
  exEe: ['tier3', 'st-ee'], avMgRise: ['tier3', 'st-avmg'], portalPf: ['tier3', 'po-portal'], qpqs: ['tier3', 'te-qpqs'],
};
/** Cùng một số đo nhưng đọc theo bảng khác tuỳ thẻ: van nhân tạo, co thắt, ép tim… */
const CARD_GRADED: Partial<Record<CalculatorId, typeof GRADED>> = {
  prosthesis: { ava: undefined, avai: ['prosthetic-valves', 'pv-ppm'], dvi: ['prosthetic-valves', 'pv-dvi'] },
  amyloid: { eAvg: ['amyloidosis', 'amy-e'], apicalRatio: ['amyloidosis', 'amy-ratio'] },
  constriction: { mvResp: ['constrictive-pericarditis', 'cp-resp'] },
  tamponade: { mvResp: ['pericardial-effusion', 'eff-mv'] },
  ph: { tapsePasp: ['pulmonary-hypertension', 'ph-coupling'] },
  pe: { rvlv: ['pulmonary-embolism', 'pe-rvlv'] },
  exvalve: { exSpap: ['tier3', 'st-spap'] },
};
/** Số nhập thẳng, không qua phép tính, nhưng vẫn cần đọc theo bảng ngưỡng. */
const READ_INPUTS: Partial<Record<CalculatorId, [InputId, string][]>> = {
  exvalve: [['exMvMg', 'st-mvmg']], exdiastolic: [['exTr', 'st-tr']], vexus: [['ivcD', 'po-ivc']],
  pda: [['pdaD', 'pd-pda'], ['laAo', 'pd-laao'], ['pdaEndV', 'pd-end']], kawasaki: [['corZ', 'pd-z']],
  laa: [['laaVel', 'te-laav']], ias: [['asaOne', 'te-asa1'], ['asaTotal', 'te-asa2']], asd: [['asdMax', 'te-asdmax']], atheroma: [['plaque', 'te-plaque']],
};

/** Số đo lúc nghỉ đứng cạnh số đo lúc gắng sức: ghi rõ để không nhập nhầm ô. */
const INPUT_LABEL: Partial<Record<CalculatorId, Partial<Record<InputId, string>>>> = {
  stress: { hr: 'Nhịp tim lúc nghỉ' }, reserve: { edv: 'LVEDV lúc nghỉ', esv: 'LVESV lúc nghỉ' }, exvalve: { avMg: 'Chênh áp trung bình van ĐMC lúc nghỉ' },
  lflg: { lvotVti: 'VTI LVOT lúc nghỉ', avVti: 'VTI van ĐMC lúc nghỉ', avEt: 'Thời gian tống máu lúc nghỉ', dseEt: 'Thời gian tống máu khi dobutamine' },
};
const EOA_LABEL: Partial<Record<OutputId, string>> = { ava: 'EOA (phương trình liên tục)', avai: 'EOAi' };

const rowOf = (ref: RowRef | undefined, modality?: StressModality): CutoffRow | undefined => {
  if (!ref) return undefined;
  if (ref[0] !== 'tier3') return MODULE_BY_SLUG[ref[0]].cutoffs.find((c) => c.id === ref[1]);
  const row = tier3Row(ref[1], modality);
  return row.measurement ? row : undefined;
};

export function DopplerCalculator({ ids }: { ids: readonly CalculatorId[] }) {
  return <div className="space-y-4">{ids.map((id) => <CalculatorCard key={id} id={id} />)}</div>;
}

function CalculatorCard({ id }: { id: CalculatorId }) {
  const def = CALCULATORS.find((c) => c.id === id)!;
  const sex = useApp((s) => s.sex);
  const { get, missing, issue, verdicts } = useDerived();
  const labelOf = (i: InputId) => INPUT_LABEL[id]?.[i] ?? INPUT_BY_ID[i].label.vi;
  const angle = get('angle');
  const rhythm = useApp((s) => s.report.rhythm);
  const version = useApp((s) => s.diastolicVersion);
  const prosthesis = useApp((s) => s.report.prosthesis);
  const signs = useApp((s) => s.signs);
  const modality = useApp((s) => s.report.stress.modality);
  return (
    <article id={`calc-${id}`} className="scroll-mt-4 rounded-lg border border-line bg-panel">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <h3 className="text-lg">{def.title.vi}</h3>
        <div className="flex flex-wrap items-center gap-2"><MethodSwitch id={id} /><SourceBadge source={id === 'diastolic' && version === '2016' ? { id: 'ase-eacvi-diastolic-2016', review: 'crosschecked' } : def.source} /></div>
      </header>
      {(id === 'prosthesis' || id === 'prosthesis-mitral') && <div className="border-b border-line px-4 py-3"><ProsthesisSwitch site={id === 'prosthesis' ? 'av' : 'mv'} /></div>}
      <div className="grid gap-x-6 gap-y-4 p-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div>
          <div className="grid grid-cols-2 gap-3">{def.inputs.map((i) => <NumberField key={i} id={i} label={labelOf(i)} />)}</div>
          {!!def.optional?.length && (
            <details className="mt-3" open={def.optional.some((o) => get(o) !== undefined) || undefined}>
              <summary className="cursor-pointer py-1 text-sm text-muted hover:text-text">Số đo bổ sung ({def.optional.length})</summary>
              <div className="mt-2 grid grid-cols-2 gap-3">{def.optional.map((i) => <NumberField key={i} id={i} label={labelOf(i)} />)}</div>
            </details>
          )}
        </div>
        <div>
          <dl className="divide-y divide-line">
            {CALC_OUTPUTS[id].map((o) => {
              const v = get(o), d = OUTPUTS[o];
              const row = rowOf(o in (CARD_GRADED[id] ?? {}) ? CARD_GRADED[id]![o] : GRADED[o], modality);
              const band = v !== undefined && row && rowApplies(row, prosthesis) ? bandsOf(row, sex)[bandIndex(row, sex, v)] : undefined;
              const lack = missing(o);
              return (
                <div key={o} className="flex items-baseline justify-between gap-3 py-2 first:pt-0">
                  <dt className="min-w-0">
                    <span className="text-sm">{id === 'prosthesis' && o in EOA_LABEL ? EOA_LABEL[o] : d.label.vi}</span>
                    {v === undefined && (lack.length
                      ? <span className="block text-[13px] text-muted">Thiếu {lack.map(labelOf).join(', ')}</span>
                      : <span className="block text-[13px] text-severe">{issue(o) ?? 'Kết quả không hợp lý: các số nhập mâu thuẫn nhau, đo lại.'}</span>)}
                    {band && <span className="flex items-center gap-1.5 text-[13px]"><i className="h-2 w-2 rounded-full" style={{ background: LEVEL_COLOR[band.level] }} />{band.label}</span>}
                  </dt>
                  <dd className="num shrink-0 text-xl whitespace-nowrap">{v === undefined ? <span className="text-muted">—</span> : <>{fmt(v, d.digits)} <span className="text-sm text-muted">{d.unit}</span></>}</dd>
                </div>
              );
            })}
            {READ_INPUTS[id]?.map(([i, rowId]) => {
              const v = get(i), d = INPUT_BY_ID[i], row = rowOf(['tier3', rowId], modality);
              const band = v !== undefined && row ? bandsOf(row, sex)[bandIndex(row, sex, v)] : undefined;
              return (
                <div key={i} className="flex items-baseline justify-between gap-3 py-2 first:pt-0">
                  <dt className="min-w-0"><span className="text-sm">{d.label.vi}</span>{band ? <span className="flex items-center gap-1.5 text-[13px]"><i className="h-2 w-2 rounded-full" style={{ background: LEVEL_COLOR[band.level] }} />{band.label}</span> : <span className="block text-[13px] text-muted">Chưa nhập</span>}</dt>
                  <dd className="num shrink-0 text-xl whitespace-nowrap">{v === undefined ? <span className="text-muted">—</span> : <>{fmt(v)} <span className="text-sm text-muted">{d.unit}</span></>}</dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
      {id === 'lv' && verdicts.geometry && <VerdictLine v={verdicts.geometry} />}
      {id === 'diastolic' && (prosthesis.mv
        ? <Note>Ca này đang ghi van hai lá nhân tạo: E và E/e′ phản ánh chênh áp qua van nên không phân độ.</Note>
        : signs.includes('septalShift')
          ? <Note>Ca này đang nghi co thắt màng ngoài tim: e′ vách cao làm E/e′ thấp giả nên không phân độ.</Note>
          : rhythm === 'af'
            ? <VerdictLine v={verdicts.diastolicAf}><p className="mt-1 text-[13px] text-muted">Ca này đang ghi rung nhĩ: đọc theo lưu đồ riêng của ASE 2025, chỉ trả lời áp lực có tăng hay không. Lấy trung bình nhiều nhát bóp.</p></VerdictLine>
            : <VerdictLine v={verdicts.diastolic} />)}
      {id === 'rv' && <VerdictLine v={verdicts.ph}><p className="mt-1 text-[13px] text-muted">Dấu hiệu phụ còn lại nhập ở thẻ “Khả năng tăng áp phổi”.</p></VerdictLine>}
      {(id === 'hcm' || id === 'amyloid' || id === 'constriction' || id === 'tamponade' || id === 'ph' || id === 'pe') && (
        <>
          <SignList id={id} />
          <VerdictLine v={verdicts[id]}><How id={id} /></VerdictLine>
        </>
      )}
      {id === 'stress' && (modality === 'vasodilator'
        ? <Note>Thuốc giãn mạch không nhằm đạt nhịp đích: đọc theo vận động vùng và dự trữ mạch vành.</Note>
        : <VerdictLine v={verdicts.stress}><How id={id} /></VerdictLine>)}
      {id === 'reserve' && <p className="border-t border-line px-4 py-3 text-[13px] text-muted">{HOW.reserve}</p>}
      {id === 'exvalve' && <p className="border-t border-line px-4 py-3 text-[13px] text-muted">{HOW.exvalve}</p>}
      {(id === 'lflg' || id === 'exdiastolic' || id === 'kawasaki') && <VerdictLine v={verdicts[id]}><How id={id} /></VerdictLine>}
      {(id === 'laa' || id === 'mvrepair') && <VerdictLine v={verdicts[id]}><How id={id} /></VerdictLine>}
      {(id === 'vexus' || id === 'pda' || id === 'ias' || id === 'asd' || id === 'atheroma') && <><SignList id={id} /><VerdictLine v={verdicts[id]}><How id={id} /></VerdictLine></>}
      {id === 'aortic' && (prosthesis.av
        ? <Note>Ca này đang ghi van ĐMC nhân tạo: không phân độ như hẹp van tự nhiên. Đọc ở thẻ “Van ĐMC nhân tạo”.</Note>
        : <VerdictLine v={verdicts.aortic} />)}
      {id === 'ms' && (prosthesis.mv
        ? <Note>Ca này đang ghi van hai lá nhân tạo: không tính diện tích van bằng 220/PHT. Đọc ở thẻ “Van hai lá nhân tạo”.</Note>
        : <VerdictLine v={verdicts.ms} />)}
      {(id === 'ar' || id === 'tr' || id === 'mitral') && (
        <VerdictLine v={verdicts[id === 'mitral' ? 'mr' : id]}>
          <p className="mt-1 text-[13px] text-muted">Cách gộp này là của ứng dụng, không phải thuật toán in trong guideline. Người đọc chọn mức độ cuối cùng ở báo cáo.</p>
        </VerdictLine>
      )}
      {id === 'prosthesis' && (prosthesis.av
        ? <><VerdictLine v={verdicts.prosAv} />{verdicts.ppm && (verdicts.prosAv.level === 'normal' || verdicts.prosAv.level === 'info'
          ? <VerdictLine v={verdicts.ppm} />
          : <Note>Chưa đọc mismatch: EOAi thấp có thể do chính tắc nghẽn. Loại trừ tắc nghẽn trước.</Note>)}</>
        : <Note>Chọn loại van ở trên để đọc kết quả theo bảng van nhân tạo.</Note>)}
      {id === 'prosthesis-mitral' && (prosthesis.mv
        ? <VerdictLine v={verdicts.prosMv} />
        : <Note>Chọn loại van ở trên để đọc kết quả theo bảng van nhân tạo.</Note>)}
      {id === 'aortic' && (
        <div className="border-t border-line p-4">
          <p className="mb-2 text-sm font-medium">Góc giữa chùm Doppler và dòng máu</p>
          <AngleControl />
          <AngleWarning angle={angle} />
        </div>
      )}
    </article>
  );
}

const Note = ({ children }: { children: ReactNode }) => <p className="border-t border-line px-4 py-3 text-sm">{children}</p>;

const KINDS: { value: 'native' | ProsthesisKind; label: string }[] = [{ value: 'native', label: 'Tự nhiên' }, { value: 'bio', label: 'Sinh học' }, { value: 'mech', label: 'Cơ học' }, { value: 'transcatheter', label: 'Qua da' }];

/** Loại van của ca: quyết định dùng bảng van tự nhiên hay van nhân tạo ở máy tính, bảng ngưỡng và báo cáo. */
export function ProsthesisSwitch({ site }: { site: 'av' | 'mv' }) {
  const p = useApp((s) => s.report.prosthesis);
  const setReport = useApp((s) => s.setReport);
  const label = site === 'av' ? 'Van ĐMC của ca này' : 'Van hai lá của ca này';
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm">{label}</span>
      <Segmented label={label} size="sm" value={p[site] ?? 'native'} onChange={(v) => setReport({ prosthesis: { ...p, [site]: v === 'native' ? undefined : v } })} options={KINDS} />
    </div>
  );
}

function MethodSwitch({ id }: { id: CalculatorId }) {
  const { bsaMethod, diastolicVersion, patch } = useApp();
  if (id === 'bsa') return <Segmented label="Công thức BSA" size="sm" value={bsaMethod} onChange={(v) => patch({ bsaMethod: v })} options={[{ value: 'mosteller', label: 'Mosteller' }, { value: 'dubois', label: 'Du Bois' }]} />;
  if (id === 'stress' || id === 'reserve' || id === 'exvalve') return <ModalitySwitch />;
  if (id === 'mvrepair') return <MvRepairSwitch />;
  if (id === 'diastolic') return <Segmented label="Phiên bản guideline" size="sm" value={diastolicVersion} onChange={(v) => patch({ diastolicVersion: v })} options={[{ value: '2025', label: 'ASE 2025' }, { value: '2016', label: '2016 (cũ)', title: 'Đã bị thay thế; dùng để đọc lại báo cáo cũ' }]} />;
  return null;
}

export const MODALITIES: { value: StressModality; label: string }[] = [{ value: 'treadmill', label: 'Thảm chạy' }, { value: 'bike', label: 'Xe đạp' }, { value: 'dobutamine', label: 'Dobutamine' }, { value: 'vasodilator', label: 'Giãn mạch' }];
/** Loại gắng sức của ca: đổi mốc của dự trữ co bóp, dự trữ nhịp tim và chênh áp van hai lá. */
export function ModalitySwitch() {
  const stress = useApp((s) => s.report.stress);
  const setReport = useApp((s) => s.setReport);
  return <Segmented label="Loại gắng sức" size="sm" value={stress.modality} onChange={(modality) => setReport({ stress: { ...stress, modality } })} onClear={() => setReport({ stress: { ...stress, modality: undefined } })} options={MODALITIES} />;
}

/** Phẫu thuật và kẹp van có hai bộ mốc khác nhau. */
export function MvRepairSwitch() {
  const tee = useApp((s) => s.report.tee);
  const setReport = useApp((s) => s.setReport);
  return <Segmented label="Kiểu sửa van hai lá" size="sm" value={tee.mvRepair} onChange={(mvRepair) => setReport({ tee: { ...tee, mvRepair } })} onClear={() => setReport({ tee: { ...tee, mvRepair: undefined } })} options={[{ value: 'surgical', label: 'Phẫu thuật' }, { value: 'teer', label: 'Kẹp van' }]} />;
}

const How = ({ id }: { id: keyof typeof HOW }) => <p className="mt-1 text-[13px] text-muted">{HOW[id]}</p>;

/** Nguồn gốc của cách gộp, ghi ngay dưới kết quả để không ai tưởng đây là thuật toán in trong guideline. */
const HOW = {
  hcm: 'HCM Risk-SCD tính theo công thức công bố năm 2014, dùng chênh áp nghỉ hoặc Valsalva. Không dùng cho vận động viên, bệnh chuyển hoá, sau ngừng tim hoặc sau giảm bề dày vách.',
  amyloid: 'Cách đếm dấu hiệu là của ứng dụng. Siêu âm không phân biệt được thể AL với ATTR.',
  constriction: 'Theo tiêu chuẩn Mayo: vách dịch chuyển theo hô hấp, kèm e′ vách hoặc tĩnh mạch gan.',
  tamponade: 'Cách đếm dấu hiệu là của ứng dụng. Chèn ép tim là chẩn đoán lâm sàng: không chờ đủ dấu hiệu khi bệnh nhân sốc.',
  ph: 'Theo ESC/ERS 2022: dấu hiệu phải đến từ ít nhất hai nhóm A, B, C.',
  pe: 'Cách gộp là của ứng dụng. Không tự xếp nhóm nguy cơ vì còn cần huyết áp, lactate, men tim và điểm lâm sàng.',
  stress: 'Nhịp tối đa = 220 − tuổi. Kết luận về thiếu máu dựa vào vận động vùng, không dựa vào nhịp tim.',
  reserve: 'Dự trữ co bóp = (HATT / LVESV lúc đỉnh) : (HATT / LVESV lúc nghỉ). Dự trữ mạch vành = vận tốc tâm trương ở LAD lúc giãn mạch : lúc nghỉ, đo cùng góc.',
  exvalve: 'Chênh áp phụ thuộc nhịp tim và dòng chảy: ghi mức gắng sức và nhịp tim cùng kết quả.',
  lflg: 'Lưu lượng = SV / thời gian tống máu. AVA quy đổi = AVA nghỉ + (AVA tăng thêm / lưu lượng tăng thêm) × (250 − lưu lượng nghỉ). Ứng dụng chỉ quy đổi khi lưu lượng tăng từ 15%; điều kiện này chưa đối chiếu được nguồn.',
  exdiastolic: 'Theo ASE 2025: E/e′ trung bình ≥ 14 (chỉ có vách: ≥ 15) và TR Vmax ≥ 3,2 m/s. TR Vmax trên 2,8 nhưng dưới 3,2 thì chỉ là có khả năng. HFA/ESC dùng mốc trên 3,4 m/s.',
  vexus: 'Thang điểm từ y văn, chưa có guideline chuẩn hoá. Hở ba lá và xơ gan làm sai lệch dạng sóng.',
  pda: 'Quy tắc “từ ba trên bốn dấu hiệu” là của ứng dụng: chưa có định nghĩa thống nhất. Quyết định điều trị cần lâm sàng và tuổi sau sinh.',
  laa: 'Mốc 27 cm/s là mốc nguy cơ tắc mạch trong một nghiên cứu, không dùng để loại trừ huyết khối. Chọn cỡ dụng cụ theo bảng của hãng.',
  ias: 'Ưu tiên nơi bọt đi vào. Khi chỉ có số nhịp: ASE coi bọt trong 3–6 nhịp là shunt trong tim; ứng dụng để nhịp 4–6 là chưa phân biệt được.',
  asd: 'Ứng dụng liệt kê điểm bất lợi theo Bảng 8 của ASE 2015, không tự quyết định đóng hay không.',
  mvrepair: 'Phẫu thuật: chênh áp trung bình trên 6 mmHg và MVA dưới 1,8 cm². Kẹp van: mục tiêu dưới 5 mmHg và từ 2,0 cm².',
  atheroma: 'Đo vuông góc với thành ĐMC, ở chỗ dày nhất.',
  kawasaki: 'Ứng dụng không tự tính z-score vì các bộ tham chiếu cho kết quả rất khác nhau. Nhập số từ bộ mà đơn vị đang dùng.',
} as const;

function SignList({ id }: { id: CalculatorId }) {
  const on = useApp((s) => s.signs);
  const toggle = useApp((s) => s.toggleSign);
  const radios = signsFor(id).flatMap((s) => ('radio' in s ? [s] : []));
  const groups = [...new Set(radios.map((s) => s.radio))].map((name) => [name, radios.filter((s) => s.radio === name)] as const);
  return (
    <fieldset className="border-t border-line px-4 py-3">
      <legend className="sr-only">Dấu hiệu ghi nhận được</legend>
      <p aria-hidden className="mb-1 text-sm font-medium">Dấu hiệu ghi nhận được</p>
      <div className="grid gap-x-6 sm:grid-cols-2">
        {groups.map(([name, items]) => (
          <div key={name} className="py-1 sm:col-span-2">
            <p className="mb-1 text-sm">{name}</p>
            <Segmented label={name} size="sm" value={items.find((s) => on.includes(s.id))?.id} onChange={toggle} onClear={() => toggle(items.find((s) => on.includes(s.id))!.id)} options={items.map((s) => ({ value: s.id as SignId, label: s.short }))} />
          </div>
        ))}
        {signsFor(id).filter((s) => !('radio' in s)).map((s) => (
          <label key={s.id} className="flex min-h-8 cursor-pointer items-start gap-2 py-1 text-sm pointer-coarse:min-h-11">
            <input type="checkbox" checked={on.includes(s.id)} onChange={() => toggle(s.id)} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-bone)]" />
            <span>{'group' in s ? `${s.group}: ` : ''}{s.label.vi}</span>
          </label>
        ))}
      </div>
      <p className="mt-1 text-[13px] text-muted">{id === 'hcm' ? 'Đột tử, nhịp nhanh thất và ngất nằm trong công thức: không đánh dấu được tính là không có.' : 'Không đánh dấu nghĩa là chưa ghi nhận, báo cáo sẽ không viết thành “không có”.'}</p>
    </fieldset>
  );
}

export function VerdictLine({ v, children }: { v: Verdict; children?: ReactNode }) {
  return (
    <div className="border-t border-line px-4 py-3" aria-live="polite">
      <p className="flex items-start gap-2.5 font-medium"><i aria-hidden className="mt-[7px] h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: LEVEL_COLOR[v.level] }} />{v.vi}</p>
      {v.reasons.length > 0 && <p className="mt-0.5 pl-5 text-sm text-muted">{v.reasons.join('; ')}</p>}
      {v.missing.length > 0 && <p className="mt-0.5 pl-5 text-sm text-moderate">Còn thiếu: {v.missing.join(', ')}</p>}
      <div className="pl-5">{children}</div>
    </div>
  );
}

export function NumberField({ id, label }: { id: InputId; label?: string }) {
  const d = INPUT_BY_ID[id];
  const value = useApp((s) => s.values[id]);
  const values = useApp((s) => s.values);
  const raw = inputIssue(id, value);
  // khoảng "thường gặp" soạn cho người lớn: không nhắc ở trẻ em, vẫn giữ báo lỗi ngoài khoảng chấp nhận
  const issue = raw?.level === 'warn' && values.age !== undefined && values.age < 18 ? null : raw;
  const hintId = useId();
  // ES phải nhỏ hơn ED, nếu không phép tính bỏ qua giá trị này
  const reversed = (id === 'esv' && values.edv !== undefined && value !== undefined && value >= values.edv) || (id === 'rvEsa' && values.rvEda !== undefined && value !== undefined && value >= values.rvEda);
  const msg = reversed ? 'Lớn hơn hoặc bằng giá trị cuối tâm trương. Kiểm tra lại hai số.' : issue?.vi ?? d.hint;
  const bad = reversed || issue?.level === 'error';
  return (
    <label className="block min-w-0">
      <span className="mb-1 block text-sm leading-tight">{label ?? d.label.vi}</span>
      <span className="relative block">
        <NumberInput id={id} describedBy={msg ? hintId : undefined} invalid={bad} className={`field num pr-14 text-lg ${bad ? 'border-severe' : ''}`} />
        {d.unit && <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[13px] text-muted">{d.unit}</span>}
      </span>
      {msg && <span id={hintId} className={`mt-1 block text-[13px] leading-snug ${bad ? 'text-severe' : issue ? 'text-moderate' : 'text-muted'}`}>{msg}</span>}
    </label>
  );
}

function AngleControl() {
  const angle = useApp((s) => s.values.angle);
  const v = useApp((s) => s.values.avVmax) ?? 4;
  const setValue = useApp((s) => s.setValue);
  return (
    <div className="grid items-center gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
      <div className="h-[130px] rounded bg-well"><DopplerAngle angleDeg={angle ?? 0} trueVelocity={v} unit="m/s" /></div>
      <label className="block text-sm">
        <span className="flex justify-between"><span>Góc lệch ước lượng</span><span className="num text-base">{angle ?? 0}°</span></span>
        <input type="range" min={0} max={60} step={5} value={angle ?? 0} onChange={(e) => setValue('angle', Number(e.target.value))} className="mt-2 h-8 w-full accent-[var(--color-bone)]" />
      </label>
    </div>
  );
}

function AngleWarning({ angle }: { angle?: number }) {
  const w = dopplerAngleWarning(angle);
  if (!w) return <p className="mt-2 text-sm text-muted">Song song với dòng máu: không có sai số do góc.</p>;
  return <p role={w.severe ? 'alert' : undefined} className={`mt-2 text-sm ${w.severe ? 'font-medium text-severe' : 'text-text/85'}`}>{w.vi}</p>;
}
