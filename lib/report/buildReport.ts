/**
 * Dựng báo cáo song ngữ từ số đo đã nhập.
 * Nguyên tắc: (1) chỉ viết điều đã đo hoặc đã mô tả; (2) mục trống vào danh sách "chưa có", không thành "bình thường";
 * (3) mỗi phân loại kèm guideline đã dùng.
 */
import { INPUT_BY_ID, type InputId } from '@/data/calculators';
import { GUIDELINE_BY_ID } from '@/data/guidelines';
import { MODULE_BY_SLUG } from '@/data/modules';
import { signLabel, type SignId } from '@/data/signs';
import { tier3Row } from '@/data/tier3';
import { classify, fmt } from '@/lib/bands';
import { inputIssue, OUTPUTS, type Derived, type OutputId, type Values } from '@/lib/calc/derive';
import type { BsaMethod } from '@/lib/calc/derive';
import { regurgitationRows, type Regurgitation } from '@/lib/calc/valves';
import { arteryNames, EMPTY_WALL_MOTION, readStress, SCORE_LABEL, segmentNames, STAGE_LABEL, summarize, type Score, type SegmentReading, type Stage, type WallMotion } from '@/lib/calc/wallMotion';
import type { BandLevel, Bilingual, ModuleSlug, Sex } from '@/lib/types';
import type { ProsthesisKind, ReportFields, ValveGrade, ValveKey } from '@/lib/store';

export interface ReportSection { title: Bilingual; lines: Bilingual[] }
export interface BuiltReport {
  title: Bilingual;
  /** ca dưới 18 tuổi: các phân loại bên trong vẫn là ngưỡng người lớn */
  paediatric: boolean;
  sections: ReportSection[];
  conclusion: Bilingual[];
  /** số đo/mục mô tả chưa có */
  missing: Bilingual[];
  /** số đo bị loại vì ngoài khoảng chấp nhận */
  rejected: Bilingual[];
  guidelines: Bilingual[];
  isEmpty: boolean;
}

export interface ReportInput {
  sex: Sex;
  values: Values;
  derived: Derived;
  signs: readonly SignId[];
  bsaMethod: BsaMethod;
  diastolicVersion: '2025' | '2016';
  fields: ReportFields;
  wallMotion?: WallMotion;
}

const QUALITY: Record<string, Bilingual> = { good: { vi: 'tốt', en: 'good' }, fair: { vi: 'trung bình', en: 'fair' }, poor: { vi: 'kém, kết quả cần đọc thận trọng', en: 'poor; interpret with caution' } };
const RHYTHM: Record<string, Bilingual> = { sinus: { vi: 'nhịp xoang', en: 'sinus rhythm' }, af: { vi: 'rung nhĩ', en: 'atrial fibrillation' }, paced: { vi: 'nhịp máy', en: 'paced rhythm' }, other: { vi: 'nhịp khác', en: 'other rhythm' } };
const GRADE: Record<ValveGrade, Bilingual> = { none: { vi: 'không', en: 'no' }, mild: { vi: 'nhẹ', en: 'mild' }, moderate: { vi: 'vừa', en: 'moderate' }, severe: { vi: 'nặng', en: 'severe' } };
export const VALVES: Record<ValveKey, Bilingual> = {
  as: { vi: 'Hẹp van ĐMC', en: 'aortic stenosis' }, ar: { vi: 'Hở van ĐMC', en: 'aortic regurgitation' },
  ms: { vi: 'Hẹp van hai lá', en: 'mitral stenosis' }, mr: { vi: 'Hở van hai lá', en: 'mitral regurgitation' },
  ts: { vi: 'Hẹp van ba lá', en: 'tricuspid stenosis' }, tr: { vi: 'Hở van ba lá', en: 'tricuspid regurgitation' },
  ps: { vi: 'Hẹp van ĐMP', en: 'pulmonic stenosis' }, pr: { vi: 'Hở van ĐMP', en: 'pulmonic regurgitation' },
};
const KIND: Record<ProsthesisKind, Bilingual> = { bio: { vi: 'sinh học', en: 'surgical bioprosthesis' }, mech: { vi: 'cơ học', en: 'mechanical prosthesis' }, transcatheter: { vi: 'đặt qua da', en: 'transcatheter prosthesis' } };
const LEVEL_EN: Record<BandLevel, string> = { normal: 'normal', mild: 'mildly abnormal', moderate: 'moderately abnormal', severe: 'severely abnormal', borderline: 'borderline', 'mild-moderate': 'mildly to moderately abnormal', abnormal: 'abnormal' };
const MODALITY: Record<NonNullable<ReportFields['stress']['modality']>, Bilingual> = { treadmill: { vi: 'Gắng sức trên thảm chạy', en: 'Treadmill exercise' }, bike: { vi: 'Gắng sức xe đạp', en: 'Bicycle exercise' }, dobutamine: { vi: 'Dobutamine', en: 'Dobutamine infusion' }, vasodilator: { vi: 'Thuốc giãn mạch', en: 'Vasodilator stress' } };
const SYMPTOM: Record<NonNullable<ReportFields['stress']['symptoms']>, Bilingual> = { none: { vi: 'Không có triệu chứng', en: 'No symptoms' }, typical: { vi: 'Đau ngực điển hình', en: 'Typical angina' }, atypical: { vi: 'Triệu chứng không điển hình', en: 'Atypical symptoms' } };
const ECG: Record<NonNullable<ReportFields['stress']['ecg']>, Bilingual> = { normal: { vi: 'điện tim không biến đổi kiểu thiếu máu', en: 'no ischaemic ECG changes' }, ischaemic: { vi: 'điện tim có biến đổi kiểu thiếu máu', en: 'ischaemic ECG changes' }, nondiagnostic: { vi: 'điện tim không đọc được thiếu máu', en: 'ECG non-diagnostic for ischaemia' } };
const STOPPED: Record<NonNullable<ReportFields['stress']['stopped']>, Bilingual> = { target: { vi: 'dừng vì đã đạt nhịp đích', en: 'stopped at target heart rate' }, symptoms: { vi: 'dừng vì triệu chứng', en: 'stopped for symptoms' }, wallMotion: { vi: 'dừng vì rối loạn vận động vùng', en: 'stopped for wall motion abnormality' }, bp: { vi: 'dừng vì huyết áp', en: 'stopped for blood pressure response' }, arrhythmia: { vi: 'dừng vì loạn nhịp', en: 'stopped for arrhythmia' }, protocol: { vi: 'dừng khi hết quy trình', en: 'protocol completed' } };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const enNum = (n: number, digits?: number) => (digits === undefined ? String(Math.round(n * 100) / 100) : n.toFixed(digits));

function studyTitle(teeOnly: boolean, both: boolean, stress: boolean): Bilingual {
  const vi = [!teeOnly && 'qua thành ngực', (teeOnly || both) && 'qua thực quản', stress && 'gắng sức'].filter(Boolean) as string[];
  const en = [!teeOnly && 'transthoracic', (teeOnly || both) && 'transoesophageal', stress && 'stress'].filter(Boolean) as string[];
  const join = (x: string[], and: string) => (x.length > 1 ? `${x.slice(0, -1).join(', ')} ${and} ${x.at(-1)}` : x[0]);
  return { vi: `Báo cáo siêu âm tim ${join(vi, 'và')}`, en: `${cap(join(en, 'and'))} echocardiography report` };
}

export function buildReport({ sex, values, derived, signs, bsaMethod, diastolicVersion, fields, wallMotion = EMPTY_WALL_MOTION }: ReportInput): BuiltReport {
  const ticked = (...ids: SignId[]) => ids.filter((i) => signs.includes(i));
  /** Dấu hiệu đã đánh dấu thành một dòng; không đánh dấu thì không viết gì. */
  const signLine = (...ids: SignId[]): Bilingual | undefined => {
    const k = ticked(...ids).map(signLabel);
    return k.length ? { vi: `${k.map((x) => x.vi).join('; ')}.`, en: `${k.map((x) => x.en).join('; ')}.` } : undefined;
  };
  const { get, verdicts } = derived;
  const used = new Set<string>();
  const sections: ReportSection[] = [];
  const missing: Bilingual[] = [];
  const findings: { rank: number; text: Bilingual }[] = [];
  const find = (rank: number, vi: string, en: string) => findings.push({ rank, text: { vi, en } });

  /** "IVSd 13 mm" ở cả hai thứ tiếng; undefined nếu chưa có. */
  const num = (id: InputId | OutputId, label?: Bilingual): Bilingual | undefined => {
    const v = get(id);
    if (v === undefined) return undefined;
    const out = id in OUTPUTS ? OUTPUTS[id as OutputId] : undefined;
    const d = out ?? INPUT_BY_ID[id as InputId];
    const l = label ?? d.label;
    const unit = d.unit ? (d.unit === '%' ? '%' : ` ${d.unit}`) : '';
    return { vi: `${l.vi} ${fmt(v, out?.digits)}${unit}`, en: `${l.en} ${enNum(v, out?.digits)}${unit.replace('l/ph', 'bpm').replace('L/ph', 'L/min')}` };
  };
  const list = (...xs: (Bilingual | undefined)[]): Bilingual | undefined => {
    const k = xs.filter((x): x is Bilingual => !!x);
    return k.length ? { vi: `${k.map((x) => x.vi).join('; ')}.`, en: `${k.map((x) => x.en).join('; ')}.` } : undefined;
  };
  const grade = (slug: ModuleSlug, rowId: string) => {
    const row = MODULE_BY_SLUG[slug].cutoffs.find((c) => c.id === rowId)!;
    const v = row.measurement ? get(row.measurement) : undefined;
    if (v === undefined) return undefined;
    const band = classify(row, sex, v);
    if (band) used.add(row.source.id);
    return band ?? undefined;
  };
  const section = (vi: string, en: string, lines: (Bilingual | undefined)[]) => {
    const kept = lines.filter((x): x is Bilingual => !!x);
    if (kept.length) sections.push({ title: { vi, en }, lines: kept });
  };
  const need = (cond: boolean, vi: string, en: string) => { if (!cond) missing.push({ vi, en }); };
  const tee = fields.tee, teeOnly = tee.scope === 'tee';
  /** Mục thường quy của siêu âm qua thành ngực: không nhắc khi khảo sát chỉ có TEE. */
  const needTte: typeof need = (cond, vi, en) => { if (!teeOnly) need(cond, vi, en); };
  const modality = fields.stress.modality;
  /** Hàng ngưỡng Tầng 3, đã đổi mốc theo loại gắng sức. */
  const gradeT3 = (rowId: string) => {
    const row = tier3Row(rowId, modality), v = row.measurement ? get(row.measurement) : undefined;
    const band = v === undefined ? null : classify(row, sex, v);
    if (band) used.add(row.source.id);
    return band ?? undefined;
  };
  const measured = (...ids: (InputId | OutputId)[]) => ids.some((k) => get(k) !== undefined);
  const paediatric = get('age') !== undefined && get('age')! < 18;

  // --- Thông tin khảo sát
  section('Thông tin khảo sát', 'Study information', [
    fields.indication.trim() ? { vi: `Chỉ định: ${fields.indication.trim()}.`, en: `Indication: ${fields.indication.trim()}.` } : undefined,
    list({ vi: sex === 'male' ? 'Nam' : 'Nữ', en: sex === 'male' ? 'Male' : 'Female' }, get('age') !== undefined ? { vi: `${fmt(get('age')!)} tuổi`, en: `${enNum(get('age')!)} years old` } : undefined, num('height'), num('weight'), get('bsa') !== undefined ? { vi: `${num('bsa')!.vi} (${bsaMethod === 'dubois' ? 'Du Bois' : 'Mosteller'})`, en: `${num('bsa')!.en} (${bsaMethod === 'dubois' ? 'Du Bois' : 'Mosteller'})` } : undefined),
    list(fields.rhythm && { vi: cap(RHYTHM[fields.rhythm].vi), en: cap(RHYTHM[fields.rhythm].en) }, num('hr'), fields.quality && { vi: `chất lượng hình ${QUALITY[fields.quality].vi}`, en: `image quality ${QUALITY[fields.quality].en}` }),
    paediatric ? { vi: 'Bệnh nhân dưới 18 tuổi: các phân loại trong báo cáo dùng ngưỡng người lớn, cần đọc lại theo z-score.', en: 'Patient under 18: classifications below use adult thresholds and must be re-read against z-scores.' } : undefined,
  ]);
  need(!!fields.indication.trim(), 'Chỉ định', 'Indication');
  needTte(get('bsa') !== undefined, 'BSA (chiều cao, cân nặng)', 'BSA (height, weight)');
  need(!!fields.quality, 'Chất lượng hình', 'Image quality');

  // --- Vận động vùng lúc nghỉ: lấy từ bảng chấm điểm nếu đã chấm đủ
  const rest = summarize(wallMotion, 'rest');
  const restScored = rest.scored > 0 && rest.blank === 0;
  const byScore = (stage: Stage): Bilingual | undefined => {
    const parts = ([2, 3, 4] as Score[]).map((sc) => [sc, summarize(wallMotion, stage).abnormal.filter((n) => wallMotion[stage][n] === sc)] as const).filter(([, ns]) => ns.length);
    if (!parts.length) return undefined;
    return { vi: parts.map(([sc, ns]) => `${SCORE_LABEL[sc].vi.toLowerCase()} (${segmentNames(ns).vi})`).join('; '), en: parts.map(([sc, ns]) => `${SCORE_LABEL[sc].en} (${segmentNames(ns).en})`).join('; ') };
  };
  const restWma = byScore('rest');
  const wmAbnormal = fields.wallMotion === 'abnormal' || (!!restWma && fields.wallMotion !== 'normal');
  const wmNormal = fields.wallMotion === 'normal' || (!fields.wallMotion && restScored && !restWma && !rest.unseen);
  const wmFree = fields.wallMotion === 'abnormal' ? fields.wallMotionText.trim() : '';
  const wmText: Bilingual | undefined = wmAbnormal ? { vi: [restWma?.vi, wmFree].filter(Boolean).join('; '), en: [restWma?.en, wmFree].filter(Boolean).join('; ') } : undefined;
  if (restScored) used.add('sbc-stress-2026');

  // --- Thất trái
  const ef = get('lvef');
  const efBand = grade('lv-systolic', 'lvef');
  const efWord: Bilingual | undefined = efBand && {
    vi: { normal: 'chức năng tâm thu bảo tồn', mild: 'giảm nhẹ', moderate: 'giảm vừa', severe: 'giảm nặng' }[efBand.level as 'normal'] ?? efBand.label,
    en: { normal: 'preserved systolic function', mild: 'mildly reduced', moderate: 'moderately reduced', severe: 'severely reduced' }[efBand.level as 'normal'] ?? LEVEL_EN[efBand.level],
  };
  const gls = grade('strain-gls', 'gls');
  const geo = verdicts.geometry;
  if (geo) used.add('ase-eacvi-chamber-2015');
  section('Thất trái', 'Left ventricle', [
    list(num('ivsd'), num('lvidd'), num('pwd'), num('lvids')),
    list(num('edv'), num('esv'), num('lvedvi'), num('lvesvi')),
    ef !== undefined && efWord ? { vi: `LVEF ${fmt(ef, 0)}% (Simpson hai bình diện), ${efWord.vi}.`, en: `LVEF ${enNum(ef, 0)}% (biplane Simpson), ${efWord.en}.` } : undefined,
    geo ? { vi: `${geo.vi} (${geo.reasons.join(', ')}).`, en: `${geo.en} (LVMI ${enNum(get('lvmi')!, 0)} g/m², RWT ${enNum(get('rwt')!, 2)}).` } : undefined,
    gls ? { vi: `GLS ${fmt(get('gls')!)}%, ${gls.label.toLowerCase()}.`, en: `GLS ${enNum(get('gls')!)}%, ${LEVEL_EN[gls.level]}.` } : undefined,
    wmNormal ? { vi: 'Không ghi nhận rối loạn vận động vùng.', en: 'No regional wall motion abnormality seen.' } : undefined,
    wmText ? { vi: `Rối loạn vận động vùng: ${wmText.vi || '[chưa mô tả vùng]'}.`, en: `Regional wall motion abnormality: ${wmText.en || '[segments not specified]'}.` } : undefined,
    rest.wmsi !== undefined ? { vi: `WMSI lúc nghỉ ${fmt(rest.wmsi, 2)} (${rest.scored} vùng${rest.unseen ? `, ${rest.unseen} vùng không thấy rõ` : ''}).`, en: `Resting WMSI ${enNum(rest.wmsi, 2)} (${rest.scored} segments${rest.unseen ? `, ${rest.unseen} not visualised` : ''}).` } : undefined,
    fields.thrombus === 'present' ? { vi: 'Có huyết khối trong buồng tim.', en: 'Intracardiac thrombus present.' } : fields.thrombus === 'none' ? { vi: 'Không thấy huyết khối buồng tim trên siêu âm qua thành ngực.', en: 'No intracardiac thrombus seen on transthoracic imaging.' } : undefined,
  ]);
  if (ef !== undefined && efWord && efBand) find(efBand.level === 'normal' ? 6 : 1, `LVEF ${fmt(ef, 0)}%, ${efWord.vi}`, `LVEF ${enNum(ef, 0)}%, ${efWord.en}`);
  if (wmText) find(1, `Rối loạn vận động vùng${wmText.vi ? `: ${wmText.vi}` : ''}`, `Regional wall motion abnormality${wmText.en ? `: ${wmText.en}` : ''}`);
  if (fields.wallMotion === 'normal' && restWma) missing.push({ vi: `Mâu thuẫn: bạn chọn không rối loạn vận động vùng nhưng bảng chấm điểm lúc nghỉ ghi ${restWma.vi}. Báo cáo đang dùng lựa chọn của bạn.`, en: 'Conflict between the selected wall motion and the segment scores' });
  if (fields.thrombus === 'present') find(0, 'Huyết khối buồng tim', 'Intracardiac thrombus');
  if (geo && geo.level !== 'normal') find(4, geo.vi, geo.en);
  if (gls && gls.level === 'abnormal' && efBand?.level === 'normal') find(4, `GLS giảm (${fmt(get('gls')!)}%) dù LVEF bảo tồn`, `Reduced GLS (${enNum(get('gls')!)}%) despite preserved LVEF`);
  needTte(ef !== undefined, 'LVEF biplane', 'Biplane LVEF');
  needTte(!!fields.wallMotion || restScored || !!restWma, 'Vận động vùng', 'Regional wall motion');

  // --- Gắng sức
  const peak = summarize(wallMotion, 'peak'), low = summarize(wallMotion, 'low');
  const st = fields.stress;
  const lflgAsked = measured('dseLvotVti', 'dseAvVti', 'dseMg');
  const exdAsked = measured('exE', 'exESeptal', 'exELateral');
  const exvAsked = measured('exAvMg', 'exMvMg');
  const stressAsked = !!(modality || st.symptoms || st.ecg || st.stopped) || peak.scored > 0 || low.scored > 0 || lflgAsked || exdAsked || exvAsked || measured('hrPeak', 'sbpPeak', 'dobuMax', 'mets', 'esvPeak', 'edvPeak', 'cfvPeak', 'exTr');
  if (stressAsked) {
    const sr = readStress(wallMotion);
    const isch = [...sr.byReading.ischaemia, ...sr.byReading.biphasic].sort((a, b) => a - b);
    const hrV = verdicts.stress, vaso = modality === 'vasodilator', pct = get('hrPct');
    const both = rest.scored > 0 && peak.scored > 0;
    if (both) { used.add('bse-stress-2018'); used.add('sbc-stress-2026'); }
    if (modality || pct !== undefined) used.add('sbc-stress-2026');
    const wmsiLine = (['rest', 'low', 'peak'] as Stage[]).map((k) => [k, summarize(wallMotion, k)] as const).filter(([, x]) => x.wmsi !== undefined);
    const seg = (k: SegmentReading, vi: string, en: string): Bilingual | undefined => {
      const ns = sr.byReading[k];
      return ns.length ? { vi: `${vi}: ${segmentNames(ns).vi}.`, en: `${en}: ${segmentNames(ns).en}.` } : undefined;
    };
    const reserve = (id: 'lvcr' | 'hrr' | 'cfr', rowId: string): Bilingual | undefined => {
      const b = gradeT3(rowId), n = num(id);
      return b && n ? { vi: `${n.vi}, ${b.label.toLowerCase()}`, en: `${n.en}, ${b.level === 'normal' ? 'normal' : 'reduced'}` } : n;
    };
    const flagged = (rowId: string, n?: Bilingual): Bilingual | undefined => {
      const b = gradeT3(rowId);
      return b && n ? { vi: `${n.vi}, ${b.label.toLowerCase()}`, en: `${n.en}, ${b.level === 'normal' ? 'below the adverse threshold' : 'above the adverse threshold'}` } : n;
    };
    const lf = verdicts.lflg, xd = verdicts.exdiastolic;
    if (lflgAsked || exdAsked) used.add('sbc-stress-2026');
    section('Siêu âm gắng sức', 'Stress echocardiography', [
      list(modality && MODALITY[modality], num('dobuMax'), num('mets')),
      list(num('hrPeak'), !vaso && pct !== undefined ? { vi: `${fmt(pct, 0)}% nhịp tối đa theo tuổi`, en: `${enNum(pct, 0)}% of age-predicted maximum` } : undefined, num('sbpRest'), num('sbpPeak')),
      !vaso && pct !== undefined ? { vi: `${hrV.vi}.`, en: `${hrV.en}.` } : undefined,
      list(st.symptoms && SYMPTOM[st.symptoms], st.ecg && ECG[st.ecg], st.stopped && STOPPED[st.stopped]),
      wmsiLine.length ? { vi: `WMSI: ${wmsiLine.map(([k, x]) => `${STAGE_LABEL[k].vi.toLowerCase()} ${fmt(x.wmsi!, 2)}`).join('; ')}.`, en: `WMSI: ${wmsiLine.map(([k, x]) => `${STAGE_LABEL[k].en.toLowerCase()} ${enNum(x.wmsi!, 2)}`).join('; ')}.` } : undefined,
      seg('ischaemia', 'Rối loạn vận động mới hoặc nặng thêm', 'New or worsening wall motion abnormality'),
      seg('biphasic', 'Đáp ứng hai pha', 'Biphasic response'),
      seg('viable', 'Cải thiện khi gắng sức (còn sống)', 'Improvement with stress (viable)'),
      seg('unchanged', 'Giảm động không đổi', 'Fixed hypokinesis'),
      seg('scar', 'Vô hoặc loạn động không đổi (sẹo)', 'Fixed akinesis or dyskinesis (scar)'),
      both && peak.unseen ? { vi: `${peak.unseen} vùng không thấy rõ lúc đỉnh.`, en: `${peak.unseen} segments not visualised at peak.` } : undefined,
      list(num('lvefPeak'), num('lvefRise'), reserve('lvcr', 'st-lvcr'), reserve('hrr', 'st-hrr'), reserve('cfr', 'st-cfr')),
      lflgAsked ? list(num('svRise'), num('dseAva'), num('dseMg'), num('avaProj')) : undefined,
      lflgAsked && lf.level !== 'indeterminate' ? { vi: `${lf.vi}.`, en: `${lf.en}.` } : undefined,
      exdAsked || exvAsked || measured('exTr') ? list(num('exEe'), num('exEe') ? undefined : num('exEeSeptal'), num('exTr'), exvAsked ? flagged('st-spap', num('exSpap')) : num('exSpap'), flagged('st-avmg', num('avMgRise')), flagged('st-mvmg', num('exMvMg'))) : undefined,
      exdAsked && xd.level !== 'indeterminate' ? { vi: `${xd.vi}.`, en: `${xd.en}.` } : undefined,
    ]);
    if (both) {
      const terr = sr.territories.map((t) => arteryNames(t).short).join(', ');
      if (isch.length) find(0, `Gắng sức gây rối loạn vận động mới hoặc nặng thêm ở ${isch.length} vùng (${segmentNames(isch).vi}), gợi ý thiếu máu vùng ${terr}`, `Stress-induced wall motion abnormality in ${isch.length} segment${isch.length > 1 ? 's' : ''} (${segmentNames(isch).en}), suggesting ischaemia in the ${sr.territories.map((t) => arteryNames(t).en).join(' and ')} territory`);
      else if (sr.complete) {
        const cav: Bilingual = vaso || (pct !== undefined && pct >= 85) ? { vi: '', en: '' } : pct === undefined ? { vi: '; chưa có nhịp tim đỉnh để biết đã gắng sức đủ chưa', en: '; adequacy of stress not documented' } : { vi: `; mới đạt ${fmt(pct, 0)}% nhịp tối đa nên chưa loại trừ thiếu máu`, en: `; only ${enNum(pct, 0)}% of maximal heart rate achieved, ischaemia not excluded` };
        find(1, `Không có rối loạn vận động vùng mới ở mức gắng sức đã đạt${peak.unseen ? ` (${peak.unseen} vùng không thấy rõ)` : ''}${cav.vi}`, `No new wall motion abnormality at the level of stress achieved${peak.unseen ? ` (${peak.unseen} segments not visualised)` : ''}${cav.en}`);
      }
      const alive = [...sr.byReading.viable, ...sr.byReading.biphasic];
      if (alive.length) find(2, `Còn cơ sống ở ${alive.length} vùng (${segmentNames(alive).vi})`, `Viable myocardium in ${alive.length} segment${alive.length > 1 ? 's' : ''} (${segmentNames(alive).en})`);
      if (sr.byReading.scar.length) find(3, `Sẹo ở ${sr.byReading.scar.length} vùng`, `Scar in ${sr.byReading.scar.length} segment${sr.byReading.scar.length > 1 ? 's' : ''}`);
    }
    if (lflgAsked && lf.level !== 'indeterminate') find(1, `Dobutamine: ${lf.vi.charAt(0).toLowerCase()}${lf.vi.slice(1)}`, `Dobutamine: ${lf.en.charAt(0).toLowerCase()}${lf.en.slice(1)}`);
    if (exdAsked && xd.level === 'severe') find(2, xd.vi, xd.en);
    if (get('cfr') !== undefined && gradeT3('st-cfr')?.level === 'abnormal') find(2, `Giảm dự trữ vận tốc mạch vành ở LAD (${fmt(get('cfr')!, 2)})`, `Reduced coronary flow velocity reserve in the LAD (${enNum(get('cfr')!, 2)})`);
    need(!!modality, 'Gắng sức: loại gắng sức', 'Stress: modality');
    need(vaso || pct !== undefined, 'Gắng sức: nhịp tim đỉnh và tuổi', 'Stress: peak heart rate and age');
    need(!!st.symptoms, 'Gắng sức: triệu chứng', 'Stress: symptoms');
    need(!!st.ecg, 'Gắng sức: điện tim', 'Stress: ECG response');
    need(!!st.stopped, 'Gắng sức: lý do dừng', 'Stress: reason for termination');
    if (!lflgAsked && !exdAsked && !exvAsked) need(both && sr.complete, 'Gắng sức: chấm điểm đủ các vùng lúc nghỉ và lúc đỉnh', 'Stress: complete segment scoring at rest and peak');
    if (lflgAsked) need(!lf.missing.length, `Dobutamine: ${lf.missing.join(', ')}`, 'Dobutamine: remaining measurements');
    if (exdAsked) need(!xd.missing.length, `Tâm trương khi gắng sức: ${xd.missing.join(', ')}`, 'Exercise diastolic measurements');
  }

  // --- Bệnh cơ tim: chỉ viết khi có số đo hoặc dấu hiệu dành riêng cho câu hỏi đó
  const hcmAsked = ['maxWall', 'lvotGradRest', 'lvotGradProv', 'lvotGradEx'].some((k) => get(k) !== undefined) || ticked('sam', 'apicalAneurysm').length > 0;
  if (hcmAsked) {
    const h = verdicts.hcm, risk = get('hcmRisk');
    used.add('acc-aha-hcm-2024');
    const yn = (id: SignId) => (ticked(id).length ? { vi: 'có', en: 'yes' } : { vi: 'không', en: 'no' });
    const riskBand = risk !== undefined ? grade('hcm', 'hcm-risk') : undefined;
    section('Bệnh cơ tim phì đại', 'Hypertrophic cardiomyopathy', [
      list(num('maxWall'), num('laDiam'), num('lvotGradRest'), num('lvotGradProv'), num('lvotGradEx')),
      signLine('sam', 'apicalAneurysm'),
      h.level !== 'indeterminate' || get('maxWall') !== undefined ? { vi: `${h.vi}.`, en: `${h.en}.` } : undefined,
      riskBand ? {
        vi: `HCM Risk-SCD 5 năm ${fmt(risk!, 1)}% (tính với: đột tử trong gia đình ${yn('fhScd').vi}, nhịp nhanh thất không bền bỉ ${yn('nsvt').vi}, ngất không rõ nguyên nhân ${yn('syncope').vi}).`,
        en: `5-year HCM Risk-SCD ${enNum(risk!, 1)}% (calculated with: family history of SCD ${yn('fhScd').en}, NSVT ${yn('nsvt').en}, unexplained syncope ${yn('syncope').en}).`,
      } : undefined,
    ]);
    if (h.level === 'severe' || h.level === 'moderate') find(h.level === 'severe' ? 1 : 2, `${h.vi}${risk !== undefined ? `; HCM Risk-SCD ${fmt(risk, 1)}%` : ''}`, `${h.en}${risk !== undefined ? `; HCM Risk-SCD ${enNum(risk, 1)}%` : ''}`);
    else if (h.level === 'indeterminate' && get('maxWall') !== undefined) find(3, h.vi, h.en);
    if (ticked('apicalAneurysm').length) find(1, 'Phình mỏm thất trái', 'LV apical aneurysm');
    need(!h.missing.length, `HCM: ${h.missing.map((x) => x.charAt(0).toLowerCase() + x.slice(1)).join(', ')}`, 'HCM: required measurements');
    need(risk !== undefined || get('laDiam') !== undefined, 'HCM: đường kính LA trước–sau và tuổi để tính HCM Risk-SCD', 'HCM: LA diameter and age for HCM Risk-SCD');
  }
  // bề dày thành và E/e′ dùng chung với mọi ca, nên chỉ đọc hướng amyloid khi đã đo strain theo vùng hoặc đánh dấu
  const amyAsked = get('apicalRatio') !== undefined || get('sab') !== undefined || ticked('thickOther', 'biatrial', 'smallEffusion').length > 0;
  if (amyAsked) {
    const m = verdicts.amyloid;
    used.add('ase-amyloid-2019');
    section('Dấu hiệu amyloid tim', 'Features of cardiac amyloidosis', [
      list(num('wallMax'), num('eAvg'), num('eeAvg'), num('apicalRatio'), num('sab')),
      signLine('thickOther', 'biatrial', 'smallEffusion'),
      m.level !== 'indeterminate' ? { vi: `${m.vi}.`, en: `${m.en}.` } : undefined,
    ]);
    if (m.level === 'severe') find(1, `${m.vi}; đề nghị tìm protein đơn dòng và xạ hình xương`, `${m.en}; monoclonal protein testing and bone scintigraphy suggested`);
    else if (m.level === 'moderate') find(4, m.vi, m.en);
    need(!m.missing.length, `Amyloid: ${m.missing.join(', ')}`, 'Amyloid: remaining measurements');
  }

  // --- Tâm trương
  const d = verdicts.diastolic;
  const dGuide = diastolicVersion === '2025' ? 'ase-diastolic-2025' : 'ase-eacvi-diastolic-2016';
  const dKnown = d.level !== 'indeterminate';
  const dAny = ['e', 'eSeptal', 'eLateral', 'laVol', 'laStrain'].some((k) => get(k) !== undefined);
  // E/e′ không dùng được khi có van hai lá nhân tạo; rung nhĩ cần tiêu chuẩn riêng
  const cpShift = ticked('septalShift').length > 0;
  const isAf = fields.rhythm === 'af';
  const dAf = verdicts.diastolicAf;
  const dGradable = !isAf && !fields.prosthesis.mv && !cpShift;
  const afGradable = isAf && !fields.prosthesis.mv && !cpShift;
  const dAnyOwn = dAny && !(fields.prosthesis.mv && ['eSeptal', 'eLateral', 'laVol', 'laStrain'].every((k) => get(k) === undefined));
  if (dAnyOwn && dGradable) used.add(dGuide);
  if (dAnyOwn && afGradable) used.add('ase-diastolic-2025');
  section('Nhĩ trái và chức năng tâm trương', 'Left atrium and diastolic function', [
    list(num('e'), num('a'), num('ea'), num('eSeptal'), num('eLateral'), num('eeAvg')),
    list(num('lavi'), num('laStrain'), num('pvSD'), num('ivrt'), isAf ? num('eDt') : undefined),
    dAny && dGradable ? { vi: `${d.vi} (theo ${GUIDELINE_BY_ID[dGuide].short}).`, en: `${d.en} (per ${GUIDELINE_BY_ID[dGuide].short}).` } : undefined,
    dAny && afGradable ? { vi: `${dAf.vi} (theo ${GUIDELINE_BY_ID['ase-diastolic-2025'].short}, lưu đồ rung nhĩ).`, en: `${dAf.en} (per ${GUIDELINE_BY_ID['ase-diastolic-2025'].short}, AF algorithm).` } : undefined,
    cpShift && dAny && !fields.prosthesis.mv ? { vi: 'Nghi co thắt màng ngoài tim: không phân độ tâm trương vì e′ vách cao làm E/e′ thấp giả.', en: 'Suspected constriction: diastolic function not graded because a preserved medial e′ falsely lowers E/e′.' } : undefined,
    fields.prosthesis.mv && dAnyOwn ? { vi: 'Có van hai lá nhân tạo: không phân độ tâm trương vì E và E/e′ phản ánh chênh áp qua van.', en: 'Mitral prosthesis: diastolic function not graded because E and E/e′ reflect the transprosthetic gradient.' } : undefined,
  ]);
  if (dAny && afGradable && dAf.level === 'moderate') find(3, dAf.vi, dAf.en);
  if (dAny && dKnown && dGradable) find(d.level === 'normal' ? 7 : d.level === 'mild' ? 5 : 3, d.vi, d.en);
  if (afGradable) needTte(dAny && dAf.level !== 'indeterminate', 'Áp lực nhĩ trái khi rung nhĩ (E, e′ vách, TR Vmax, DT)', 'LA pressure in AF (E, medial e′, TR Vmax, DT)');
  needTte(!dGradable || (dAny && dKnown), 'Áp lực đổ đầy (E, A, e′, TR Vmax)', 'Filling pressure (E, A, e′, TR Vmax)');
  needTte(get('lavi') !== undefined, 'LAVI', 'LAVI');

  // --- Tim phải
  const tap = grade('rv-function', 'tapse');
  const spr = grade('rv-function', 'sprime');
  const fac = grade('rv-function', 'fac');
  const rvBands = [tap, spr, fac].filter((x) => x !== undefined);
  const rvBad = rvBands.filter((b) => b.level !== 'normal').length;
  const rvWord: Bilingual | undefined = rvBands.length === 0 ? undefined
    : rvBad === 0 ? { vi: `Chức năng tâm thu RV bình thường theo ${rvBands.length} chỉ số`, en: `Normal RV systolic function by ${rvBands.length} ${rvBands.length > 1 ? 'indices' : 'index'}` }
    : rvBad === rvBands.length ? { vi: 'Giảm chức năng tâm thu RV', en: 'Reduced RV systolic function' }
    : { vi: 'Các chỉ số chức năng RV không thống nhất', en: 'Discordant RV function indices' };
  const spap = get('spap');
  const pe = verdicts.pe;
  // số đo RV dùng chung với tăng áp phổi, nên chỉ đọc theo hướng thuyên tắc phổi khi người đọc đặt câu hỏi đó
  const peAsked = ticked('mcConnell', 'rightClot').length > 0 || /thuyên tắc phổi|pulmonary embol/i.test(fields.indication);
  const lower1 = (x: string) => (/^(TR|RV|LV|RA|PR|ĐMP)/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1));
  const ph = verdicts.ph;
  if (ph.level !== 'indeterminate') used.add('esc-ph-2022');
  section('Tim phải và áp lực phổi', 'Right heart and pulmonary pressure', [
    list(num('tapse'), num('sPrime'), num('fac'), num('rvfws')),
    rvWord && { vi: `${rvWord.vi}.`, en: `${rvWord.en}.` },
    list(num('trVmax'), num('ivcD'), num('ivcCollapse'), num('rap'), num('spap'), num('tapsePasp')),
    list(num('rvBasal'), num('lvBasal'), num('rvlv'), num('lvEi'), num('raArea'), num('rvWall')),
    list(num('rvotAt'), num('prVel'), num('paD')),
    signLine('septalFlat', 'rvotNotch', 'paGtAo', 'mcConnell', 'rightClot'),
    ph.level !== 'indeterminate' ? { vi: `${ph.vi} (ESC/ERS 2022; ${ph.reasons.map(lower1).join('; ')}).`, en: `${ph.en} (ESC/ERS 2022).` } : undefined,
    peAsked && pe.level !== 'indeterminate' ? { vi: `${pe.vi}.`, en: `${pe.en}.` } : undefined,
  ]);
  if (peAsked && pe.level !== 'indeterminate') {
    used.add('esc-pe-2019');
    find(ticked('rightClot').length ? 0 : pe.level === 'info' ? 5 : 1, `${pe.vi}${pe.level !== 'info' && pe.reasons.length ? ` (${pe.reasons.join('; ')})` : ''}`, pe.en);
  }
  if (peAsked) need(!pe.missing.length, `Quá tải thất phải: ${pe.missing.join(', ')}`, 'RV strain measurements');
  if (ph.missing.length && ph.level !== 'indeterminate') missing.push({ vi: `Dấu hiệu phụ của tăng áp phổi: ${ph.missing.map((x) => x.replace('Dấu hiệu ', '')).join(', ')} (có thể đổi mức khả năng)`, en: 'Additional signs of pulmonary hypertension not assessed' });
  if (rvWord && rvBad) find(2, rvWord.vi, rvWord.en);
  if (ph.level === 'severe' || ph.level === 'moderate') find(ph.level === 'severe' ? 2 : 4, `${ph.vi}${spap !== undefined ? ` (sPAP ước tính ${fmt(spap, 0)} mmHg)` : ''}`, `${ph.en}${spap !== undefined ? ` (estimated sPAP ${enNum(spap, 0)} mmHg)` : ''}`);
  needTte(rvBands.length > 0, 'Chức năng RV (TAPSE, S′ hoặc FAC)', 'RV function (TAPSE, S′ or FAC)');
  needTte(spap !== undefined, 'sPAP (TR Vmax, IVC)', 'sPAP (TR Vmax, IVC)');

  // --- Sung huyết tĩnh mạch
  if (measured('portalMax', 'portalMin') || ticked('hvNormal', 'hvBlunted', 'hvReversal', 'renalCont', 'renalBi', 'renalMono').length) {
    const v = verdicts.vexus;
    used.add('vexus-review-2025');
    section('Sung huyết tĩnh mạch', 'Venous congestion', [
      list(num('ivcD'), num('portalPf')), signLine('hvNormal', 'hvBlunted', 'hvReversal', 'renalCont', 'renalBi', 'renalMono'),
      get('ivcD') !== undefined ? { vi: `${v.vi}.`, en: `${v.en}.` } : undefined,
    ]);
    if (v.level === 'severe' || v.level === 'moderate') find(2, v.vi, v.en);
    need(!v.missing.length, `VExUS: ${v.missing.join(', ')}`, 'VExUS: remaining measurements');
  }

  // --- Nhi
  if (measured('pdaD', 'laAo', 'pdaEndV') || ticked('daoAnte', 'daoRetro', 'pdaRl').length) {
    const v = verdicts.pda;
    used.add('hspda-review-2017');
    section('Ống động mạch', 'Patent ductus arteriosus', [list(num('pdaD'), num('laAo'), num('pdaEndV')), signLine('daoAnte', 'daoRetro', 'pdaRl'), v.level !== 'indeterminate' ? { vi: `${v.vi}.`, en: `${v.en}.` } : undefined]);
    if (v.level !== 'indeterminate' && v.level !== 'normal') find(v.level === 'severe' ? 0 : 2, v.vi, v.en);
    need(!v.missing.length, `Ống động mạch: ${v.missing.join(', ')}`, 'PDA: remaining measurements');
  }
  if (measured('corZ', 'corD')) {
    const v = verdicts.kawasaki;
    if (v.level !== 'indeterminate') used.add('aha-kawasaki-2017');
    section('Động mạch vành (Kawasaki)', 'Coronary arteries (Kawasaki disease)', [list(num('corZ'), num('corD')), v.level !== 'indeterminate' ? { vi: `${v.vi}.`, en: `${v.en}.` } : undefined]);
    if (v.level !== 'indeterminate') find(v.level === 'normal' ? 5 : 0, `Động mạch vành: ${v.vi.charAt(0).toLowerCase()}${v.vi.slice(1)}`, v.en);
    need(!v.missing.length, v.missing.join(', '), 'Coronary z-score or absolute diameter');
  }

  // --- Van tim
  const pros = fields.prosthesis;
  const as = verdicts.aortic;
  // van nhân tạo dùng chung Vmax, VTI, PHT với van tự nhiên nhưng không được đọc bằng bảng hẹp van tự nhiên
  const asAny = !pros.av && (get('avVmax') !== undefined || get('avMg') !== undefined || get('ava') !== undefined);
  const msAny = !pros.mv && (get('mvaPlan') !== undefined || get('mva') !== undefined);
  if (asAny) used.add('eacvi-ase-as-2017');
  if (msAny) used.add('acc-aha-vhd-2020');
  const lower = (x: string) => x.charAt(0).toLowerCase() + x.slice(1);
  const skip = (k: ValveKey) => (k === 'as' && (asAny || !!pros.av)) || (k === 'ms' && !!pros.mv);
  const vk = Object.keys(VALVES) as ValveKey[];

  const REGURG: Record<Regurgitation, Bilingual | undefined> = {
    ar: list(num('arVc'), num('arPht'), num('arVmax'), num('arEroa'), num('arRvol'), num('arRf'), num('aoEdv')),
    mr: list(num('mrVc'), num('mrVmax'), num('eroa'), num('rvol'), num('mrRf')),
    tr: list(num('trVc'), num('trEroa'), num('trRvol'), num('tvAnn'), num('tvAnnI')),
  };
  for (const k of Object.keys(REGURG) as Regurgitation[]) for (const r of regurgitationRows(k)) if (get(r.measurement!) !== undefined) used.add(r.source.id);

  const prosName = (site: 'av' | 'mv', kind: ProsthesisKind): Bilingual => ({ vi: `Van ${site === 'av' ? 'ĐMC' : 'hai lá'} nhân tạo ${KIND[kind].vi}`, en: `${site === 'av' ? 'Aortic' : 'Mitral'} ${KIND[kind].en}` });
  const prosLines: (Bilingual | undefined)[] = [];
  if (pros.av) {
    const n = prosName('av', pros.av), v = verdicts.prosAv, any = get('avVmax') !== undefined || get('dvi') !== undefined;
    prosLines.push({ vi: `${n.vi}.`, en: `${n.en}.` }, list(num('avVmax'), num('avMg'), num('lvotD'), num('lvotVti'), num('dvi'), num('ava', { vi: 'EOA', en: 'EOA' }), num('avai', { vi: 'EOAi', en: 'Indexed EOA' }), num('avAt'), num('atEt')), list(num('avMgBase'), num('avMgDelta'), num('dviBase'), num('dviDrop')));
    if (any) {
      used.add('ase-prosthetic-2024');
      prosLines.push({ vi: `${v.vi}.`, en: `${v.en}.` });
      if (v.level !== 'normal') find(v.level === 'severe' ? 0 : v.level === 'info' ? 4 : 1, `${n.vi}: ${lower(v.vi)}`, `${n.en}: ${lower(v.en)}`);
      if (v.level === 'info' && verdicts.ppm && verdicts.ppm.level !== 'normal') prosLines.push({ vi: `${verdicts.ppm.vi}.`, en: `${verdicts.ppm.en}.` });
    } else need(false, 'Vmax, DVI qua van ĐMC nhân tạo', 'Aortic prosthesis Vmax and DVI');
  }
  if (pros.mv) {
    const n = prosName('mv', pros.mv), v = verdicts.prosMv, any = get('mvMg') !== undefined || get('e') !== undefined;
    prosLines.push({ vi: `${n.vi}.`, en: `${n.en}.` }, list(num('e'), num('mvMg'), num('hr'), num('mvPht'), num('mvDvi'), num('mvEoa'), num('mvEoai')));
    if (any) {
      used.add('ase-prosthetic-2024');
      prosLines.push({ vi: `${v.vi}.`, en: `${v.en}.` });
      if (v.level !== 'normal') find(v.level === 'severe' ? 0 : v.level === 'info' ? 4 : 1, `${n.vi}: ${lower(v.vi)}`, `${n.en}: ${lower(v.en)}`);
    } else need(false, 'Sóng E, chênh áp trung bình qua van hai lá nhân tạo', 'Mitral prosthesis E velocity and mean gradient');
  }

  const valveLines: (Bilingual | undefined)[] = [
    pros.av ? undefined : list(num('lvotD'), num('lvotVti'), num('avVmax'), num('avMg'), num('ava'), num('avai'), num('dvi'), num('svi')),
    asAny ? { vi: `${as.vi}.`, en: `${as.en}.` } : undefined,
    pros.mv ? undefined : list(num('mvaPlan'), num('mvPht'), num('mva'), num('mvMg'), get('mvMg') !== undefined ? num('hr') : undefined),
    ...prosLines,
    REGURG.ar, REGURG.mr, REGURG.tr,
  ];
  for (const k of vk) {
    const g = fields.valves[k];
    if (!g || skip(k)) continue;
    const v = VALVES[k];
    valveLines.push(g === 'none' ? { vi: `Không ${lower(v.vi)}.`, en: `No ${v.en}.` } : { vi: `${v.vi} ${GRADE[g].vi}.`, en: `${cap(GRADE[g].en)} ${v.en}.` });
  }
  section('Van tim', 'Valves', valveLines);
  if (asAny && as.level !== 'normal') find(as.level === 'severe' ? 0 : as.level === 'indeterminate' ? 1 : 3, as.vi, as.en);
  for (const k of vk) {
    const g = fields.valves[k];
    if (!g || g === 'none' || skip(k)) continue;
    if (g !== 'mild') find(g === 'severe' ? 0 : 3, `${VALVES[k].vi} ${GRADE[g].vi}`, `${cap(GRADE[g].en)} ${VALVES[k].en}`);
  }
  const conflict = asAny && fields.valves.as && as.level !== 'indeterminate' && ((as.level === 'normal' ? 'none' : as.level) !== fields.valves.as);
  if (conflict) missing.push({ vi: `Mâu thuẫn: bạn chọn hẹp van ĐMC "${GRADE[fields.valves.as!].vi}" nhưng số đo cho "${as.vi}". Báo cáo đang dùng kết quả theo số đo.`, en: 'Conflict between the selected and calculated AS grade' });
  // hở van và hẹp hai lá: người đọc chọn mức độ, ứng dụng chỉ nhắc khi số đo nói khác
  for (const k of ['ar', 'mr', 'tr', 'ms'] as const) {
    const v = verdicts[k], g = fields.valves[k];
    const measured = k === 'ms' ? msAny : regurgitationRows(k).some((r) => get(r.measurement!) !== undefined);
    if (!measured || skip(k)) continue;
    // bảng hẹp hai lá chỉ tách khít / chưa khít nên "nhẹ" và "vừa" đều khớp với "chưa khít"
    const agrees = v.level === 'indeterminate' || v.level === g || (k === 'ms' && v.level === 'mild' && g === 'moderate') || (v.level === 'normal' && g === 'none');
    if (!g) missing.push({ vi: `Chọn mức độ ${lower(VALVES[k].vi)}. Theo số đo: ${lower(v.vi)}`, en: `Select grade for ${VALVES[k].en}` });
    else if (!agrees) missing.push({ vi: `Mâu thuẫn: bạn chọn ${lower(VALVES[k].vi)} "${GRADE[g].vi}" nhưng số đo cho "${v.vi}". Báo cáo đang dùng mức bạn chọn.`, en: `Conflict between the selected and measured ${VALVES[k].en} grade` });
  }
  const undescribed = vk.filter((k) => !fields.valves[k] && !skip(k));
  if (undescribed.length && !teeOnly) missing.push({ vi: `Mô tả van: ${undescribed.map((k) => VALVES[k].vi.toLowerCase().replace('đmc', 'ĐMC').replace('đmp', 'ĐMP')).join(', ')}`, en: `Valve description: ${undescribed.map((k) => VALVES[k].en).join(', ')}` });

  // --- Màng ngoài tim
  const PERI: Record<string, Bilingual> = { none: { vi: 'Không tràn dịch màng ngoài tim.', en: 'No pericardial effusion.' }, small: { vi: 'Tràn dịch màng ngoài tim lượng ít.', en: 'Small pericardial effusion.' }, moderate: { vi: 'Tràn dịch màng ngoài tim lượng vừa.', en: 'Moderate pericardial effusion.' }, large: { vi: 'Tràn dịch màng ngoài tim lượng nhiều.', en: 'Large pericardial effusion.' } };
  const depth = get('effDepth');
  // chưa chọn mức thì lấy theo bề dày đo được; đã chọn thì giữ lựa chọn của người đọc và chỉ nhắc khi lệch
  const sizeBand = depth ? grade('pericardial-effusion', 'eff-size') : undefined;
  const measuredSize = sizeBand && ({ mild: 'small', moderate: 'moderate', severe: 'large' } as const)[sizeBand.level as 'mild'];
  const size = fields.pericardium ?? measuredSize ?? (ticked('smallEffusion').length ? 'small' : undefined);
  if (fields.pericardium && measuredSize && fields.pericardium !== measuredSize) missing.push({ vi: `Mâu thuẫn: bạn chọn tràn dịch "${{ none: 'không', small: 'ít', moderate: 'vừa', large: 'nhiều' }[fields.pericardium]}" nhưng lớp dịch đo được ${fmt(depth!)} mm. Báo cáo đang dùng mức bạn chọn.`, en: 'Conflict between the selected and measured effusion size' });
  const effusion = !!size && size !== 'none';
  // dịch ít thường không cần đọc dấu hiệu ép, trừ khi người đọc đã đo biến thiên hô hấp hoặc thấy buồng tim lõm
  const tampAsked = (effusion && (size !== 'small' || get('mvResp') !== undefined || get('tvResp') !== undefined)) || ticked('raCollapse', 'rvCollapse').length > 0;
  const cpAsked = cpShift || get('hvRatio') !== undefined || (!tampAsked && get('mvResp') !== undefined);
  const tamp = verdicts.tamponade, cp = verdicts.constriction;
  if (tampAsked && tamp.level !== 'indeterminate') used.add('ase-pericardial-2013');
  if (cpAsked) used.add('mayo-constriction-2014');
  section('Màng ngoài tim', 'Pericardium', [
    size && PERI[size],
    list(depth ? num('effDepth') : undefined, num('mvResp'), num('tvResp'), num('hvRatio'), cpAsked ? num('eSeptal') : undefined),
    signLine('raCollapse', 'rvCollapse', 'septalShift'),
    tampAsked && tamp.level !== 'indeterminate' ? { vi: `${tamp.vi}.`, en: `${tamp.en}.` } : undefined,
    cpAsked && cp.level !== 'indeterminate' ? { vi: `${cp.vi} (${cp.reasons.join('; ')}).`, en: `${cp.en}.` } : undefined,
  ]);
  if (effusion) find(size === 'large' ? 0 : 3, `${PERI[size!].vi.slice(0, -1)}${depth ? ` (${fmt(depth)} mm)` : ''}`, `${PERI[size!].en.slice(0, -1)}${depth ? ` (${enNum(depth)} mm)` : ''}`);
  if (tampAsked && (tamp.level === 'severe' || tamp.level === 'moderate')) find(tamp.level === 'severe' ? -1 : 1, tamp.vi, tamp.en);
  if (cpAsked && (cp.level === 'severe' || cp.level === 'moderate')) find(cp.level === 'severe' ? 0 : 2, cp.vi, cp.en);
  needTte(!!size, 'Màng ngoài tim', 'Pericardium');
  if (tampAsked) need(!tamp.missing.length, `Dấu hiệu ép tim: ${tamp.missing.join(', ')}`, 'Tamponade: remaining measurements');
  if (cpAsked) need(!cp.missing.length, `Co thắt: ${cp.missing.join(', ')}`, 'Constriction: remaining measurements');
  if (fields.thrombus === 'none' && ticked('rightClot').length) missing.push({ vi: 'Mâu thuẫn: bạn chọn không có huyết khối buồng tim nhưng đã đánh dấu huyết khối trong tim phải.', en: 'Conflict between thrombus selections' });

  // --- TEE
  const TEE_MEAS: (InputId | OutputId)[] = ['laaVel', 'laaW0', 'laaW45', 'laaW90', 'laaW135', 'laaDepth', 'bubbleBeat', 'asaOne', 'asaTotal', 'asdMax', 'rimAo', 'rimAv', 'rimSup', 'rimInf', 'rimPost', 'rimRupv', 'postMvMg', 'postMva', 'plaque'];
  const asdAsked = measured('asdMax', 'rimAo', 'rimAv', 'rimSup', 'rimInf', 'rimPost', 'rimRupv', 'rvotVti') || ticked('asdNotSecundum', 'asdMulti', 'asdRl').length > 0;
  const iasAsked = measured('bubbleBeat', 'asaOne', 'asaTotal') || ticked('bubbleSeptum', 'bubblePv', 'bubbleNone').length > 0;
  const repairAsked = !!tee.mvRepair || measured('postMvMg', 'postMva');
  const teeAsked = Object.values(tee).some(Boolean) || measured(...TEE_MEAS) || asdAsked || iasAsked || ticked('plaqueMobile').length > 0;
  if (teeAsked) {
    const line = (v: { vi: string; en: string; level: string }, guideline: string, evenOpen = false): Bilingual | undefined => {
      if (v.level === 'indeterminate' && !evenOpen) return undefined;
      used.add(guideline);
      return { vi: `${v.vi}.`, en: `${v.en}.` };
    };
    const rank = (level: string) => (level === 'severe' ? 0 : level === 'moderate' ? 1 : 3);
    const note = (v: { vi: string; en: string; level: string }) => { if (v.level !== 'normal' && v.level !== 'indeterminate') find(rank(v.level), v.vi, v.en); };
    const LAA: Record<NonNullable<typeof tee.laa>, Bilingual> = {
      clear: { vi: 'Không thấy huyết khối tiểu nhĩ trái', en: 'No left atrial appendage thrombus' },
      smoke: { vi: 'Máu quẩn ở tiểu nhĩ trái, không thấy huyết khối', en: 'Spontaneous echo contrast in the left atrial appendage without thrombus' },
      sludge: { vi: 'Bùn trong tiểu nhĩ trái, gần với huyết khối', en: 'Sludge in the left atrial appendage' },
      thrombus: { vi: 'Huyết khối tiểu nhĩ trái', en: 'Left atrial appendage thrombus' },
    };
    const VEG: Record<NonNullable<typeof tee.vegetation>, Bilingual> = {
      none: { vi: 'Không thấy khối nghĩ tới sùi', en: 'No mass suggestive of vegetation' },
      aortic: { vi: 'Khối bám van ĐMC, nghĩ tới sùi: đọc cùng cấy máu và lâm sàng', en: 'Aortic valve mass suggestive of vegetation: correlate with blood cultures and clinical findings' },
      mitral: { vi: 'Khối bám van hai lá, nghĩ tới sùi: đọc cùng cấy máu và lâm sàng', en: 'Mitral valve mass suggestive of vegetation: correlate with blood cultures and clinical findings' },
      other: { vi: 'Khối trong tim nghĩ tới sùi: ghi rõ vị trí', en: 'Intracardiac mass suggestive of vegetation: location to be specified' },
    };
    const DISS: Record<NonNullable<typeof tee.dissection>, Bilingual> = {
      none: { vi: 'Không thấy vạt bóc tách ở các đoạn ĐMC khảo sát được', en: 'No dissection flap in the visualised aortic segments' },
      A: { vi: 'Bóc tách ĐMC type A', en: 'Type A aortic dissection' },
      B: { vi: 'Bóc tách ĐMC type B', en: 'Type B aortic dissection' },
    };
    const COMP: Record<NonNullable<typeof tee.complication>, Bilingual> = {
      none: { vi: 'Không có biến chứng của thủ thuật.', en: 'No procedural complication.' },
      minor: { vi: 'Biến chứng nhẹ của thủ thuật.', en: 'Minor procedural complication.' },
      major: { vi: 'Biến chứng nặng của thủ thuật.', en: 'Major procedural complication.' },
    };
    const dot = (b: Bilingual | false | undefined): Bilingual | undefined => (b ? { vi: `${b.vi}.`, en: `${b.en}.` } : undefined);
    const laaV = get('laaVel') !== undefined ? verdicts.laa : undefined;
    const plaqueV = get('plaque') !== undefined || ticked('plaqueMobile').length ? verdicts.atheroma : undefined;
    section('Siêu âm qua thực quản', 'Transoesophageal echocardiography', [
      dot(tee.laa && LAA[tee.laa]),
      list(num('laaVel'), num('laaW0'), num('laaW45'), num('laaW90'), num('laaW135'), num('laaMax'), num('laaDepth')),
      laaV && line(laaV, 'ase-embolism-2016'),
      dot(tee.vegetation && VEG[tee.vegetation]),
      iasAsked ? list(num('bubbleBeat'), num('asaOne'), num('asaTotal')) : undefined,
      iasAsked ? signLine('valsalvaOk') : undefined,
      iasAsked ? line(verdicts.ias, 'ase-asd-pfo-2015', get('bubbleBeat') !== undefined || ticked('bubbleNone').length > 0) : undefined,
      asdAsked ? list(num('asdMax'), num('rimAo'), num('rimAv'), num('rimSup'), num('rimInf'), num('rimPost'), num('rimRupv'), num('qpqs')) : undefined,
      asdAsked ? signLine('asdMulti', 'rvOverload') : undefined,
      asdAsked ? line(verdicts.asd, 'ase-asd-pfo-2015') : undefined,
      tee.mvRepair ? { vi: tee.mvRepair === 'surgical' ? 'Van hai lá sau phẫu thuật sửa van.' : 'Van hai lá sau kẹp van qua da.', en: tee.mvRepair === 'surgical' ? 'Mitral valve after surgical repair.' : 'Mitral valve after transcatheter edge-to-edge repair.' } : undefined,
      repairAsked ? list(num('postMvMg'), num('postMva')) : undefined,
      repairAsked ? line(verdicts.mvrepair, tee.mvRepair === 'teer' ? 'ase-mteer-2026' : 'ase-surgical-tee-2020') : undefined,
      dot(tee.dissection && DISS[tee.dissection]),
      plaqueV ? list(num('plaque')) : undefined,
      plaqueV && line(plaqueV, 'ase-aorta-2015'),
      tee.complication && COMP[tee.complication],
    ]);
    if (tee.laa) find(tee.laa === 'clear' ? 3 : tee.laa === 'smoke' ? 1 : 0, LAA[tee.laa].vi, LAA[tee.laa].en);
    if (tee.vegetation) find(tee.vegetation === 'none' ? 3 : 0, VEG[tee.vegetation].vi, VEG[tee.vegetation].en);
    if (tee.dissection) find(tee.dissection === 'none' ? 3 : 0, DISS[tee.dissection].vi, DISS[tee.dissection].en);
    if (tee.complication === 'major') find(0, 'Biến chứng nặng của thủ thuật TEE', 'Major complication of the TEE procedure');
    if (laaV) note(laaV);
    if (iasAsked) note(verdicts.ias);
    if (asdAsked) note(verdicts.asd);
    if (repairAsked) note(verdicts.mvrepair);
    if (plaqueV) note(plaqueV);
    need(!!tee.scope, 'TEE: chọn chỉ TEE, hay TTE và TEE', 'TEE: study scope');
    need(!!tee.complication, 'TEE: có biến chứng của thủ thuật không', 'TEE: procedural complications');
    if (iasAsked) need(!verdicts.ias.missing.length, `PFO: ${verdicts.ias.missing.join(', ')}`, 'PFO: remaining data');
    if (asdAsked) need(!verdicts.asd.missing.length, `Thông liên nhĩ: ${verdicts.asd.missing.join(', ')}`, 'ASD: remaining measurements');
    if (repairAsked) need(!verdicts.mvrepair.missing.length, `Van hai lá sau sửa: ${verdicts.mvrepair.missing.join(', ')}`, 'Mitral repair: remaining measurements');
  }

  section('So sánh với lần trước', 'Comparison', [fields.comparison.trim() ? { vi: fields.comparison.trim(), en: fields.comparison.trim() } : undefined]);
  need(!!fields.comparison.trim(), 'So sánh với lần trước (ghi "không có lần trước" nếu là lần đầu)', 'Comparison with prior study');

  findings.sort((a, b) => a.rank - b.rank);
  const conclusion = findings.slice(0, 6).map((f) => ({ vi: `${f.text.vi}.`, en: `${f.text.en}.` }));
  for (const line of fields.extraConclusion.split('\n').map((l) => l.trim()).filter(Boolean)) conclusion.push({ vi: line, en: line });

  const rejected = (Object.keys(values) as InputId[])
    .filter((k) => inputIssue(k, values[k])?.level === 'error')
    .map((k) => ({ vi: `${INPUT_BY_ID[k].label.vi} = ${fmt(values[k]!)}`, en: `${INPUT_BY_ID[k].label.en} = ${values[k]}` }));

  return {
    title: studyTitle(teeOnly, tee.scope === 'both', stressAsked),
    paediatric, sections, conclusion, missing, rejected,
    guidelines: [...used].map((id) => GUIDELINE_BY_ID[id]).sort((a, b) => b.year - a.year).map((g) => ({ vi: `${g.short}: ${g.citation}`, en: `${g.shortEn ?? g.short}: ${g.citation}` })),
    isEmpty: Object.keys(values).length === 0 && sections.length <= 1,
  };
}

export function reportToText(r: BuiltReport, lang: 'vi' | 'en' | 'both'): string {
  const one = (l: 'vi' | 'en') => {
    const t = l === 'vi'
      ? { h: r.title.vi.toUpperCase(), c: 'KẾT LUẬN', g: 'Guideline sử dụng', n: 'Bản nháp. Cần bác sĩ đọc kết quả rà soát và ký.' }
      : { h: r.title.en.toUpperCase(), c: 'CONCLUSION', g: 'Guidelines applied', n: 'Draft. Requires review and signature by the interpreting physician.' };
    const out = [t.h, ''];
    for (const s of r.sections) {
      out.push(s.title[l].toUpperCase());
      for (const line of s.lines) out.push(`- ${line[l]}`);
      out.push('');
    }
    if (r.conclusion.length) {
      out.push(t.c);
      r.conclusion.forEach((c, i) => out.push(`${i + 1}. ${c[l]}`));
      out.push('');
    }
    if (r.guidelines.length) {
      out.push(`${t.g}: ${r.guidelines.map((g) => g[l].split(':')[0]).join('; ')}.`);
    }
    out.push(t.n);
    return out.join('\n');
  };
  return lang === 'both' ? `${one('vi')}\n\n----------\n\n${one('en')}` : one(lang);
}
