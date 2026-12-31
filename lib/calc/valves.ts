/**
 * Tổng hợp số đo van tim. Mốc cắt lấy thẳng từ bảng ngưỡng trong data/modules, không chép lại ở đây.
 *
 * Cách tổng hợp là quy tắc của ứng dụng, KHÔNG phải thuật toán in trong guideline: chỉ gọi tên mức độ khi ít nhất hai
 * phương pháp độc lập cùng nói một điều; lệch nhau thì nêu rõ lệch ở đâu và để người đọc quyết định.
 */
import { MODULE_BY_SLUG } from '@/data/modules';
import { bandIndex, bandsOf, fmt } from '@/lib/bands';
import type { CutoffRow, ModuleSlug } from '@/lib/types';
import type { Num, Verdict } from './algorithms';

export type Regurgitation = 'ar' | 'mr' | 'tr';
type Get = (id: string) => number | undefined;

const has = (x: Num): x is number => x !== undefined && Number.isFinite(x);
const RANK_VI = ['nhẹ', 'vừa', 'nặng', 'rất nặng (massive)', 'cực nặng (torrential)'];
const RANK_EN = ['mild', 'moderate', 'severe', 'massive', 'torrential'];
const LEVELS = ['mild', 'moderate', 'severe', 'severe', 'severe'] as const;

/** Mỗi phương pháp gồm các hàng ngưỡng cùng xuất phát từ một phép đo; EROA và thể tích hở đều từ PISA nên chỉ tính một lần. */
const LESION: Record<Regurgitation, { slug: ModuleSlug; vi: string; en: string; methods: { vi: string; en: string; rows: string[] }[]; need: string }> = {
  ar: {
    slug: 'aortic-regurgitation', vi: 'Hở van ĐMC', en: 'aortic regurgitation', need: 'Vena contracta, PISA hoặc PHT',
    methods: [{ vi: 'vena contracta', en: 'vena contracta', rows: ['ar-vc'] }, { vi: 'PISA', en: 'PISA', rows: ['ar-eroa', 'ar-rvol'] }, { vi: 'PHT', en: 'PHT', rows: ['ar-pht'] }],
  },
  mr: {
    slug: 'mitral-regurgitation', vi: 'Hở van hai lá', en: 'mitral regurgitation', need: 'Vena contracta hoặc PISA',
    methods: [{ vi: 'vena contracta', en: 'vena contracta', rows: ['mr-vc'] }, { vi: 'PISA', en: 'PISA', rows: ['mr-eroa', 'mr-rvol'] }],
  },
  tr: {
    slug: 'right-valves', vi: 'Hở van ba lá', en: 'tricuspid regurgitation', need: 'Vena contracta hoặc PISA',
    methods: [{ vi: 'vena contracta', en: 'vena contracta', rows: ['tr-vc'] }, { vi: 'PISA', en: 'PISA', rows: ['tr-eroa', 'tr-rvol'] }],
  },
};

const rowsOf = (slug: ModuleSlug, ids: string[]): CutoffRow[] => ids.map((id) => MODULE_BY_SLUG[slug].cutoffs.find((c) => c.id === id)!);

/** Id của mọi hàng ngưỡng dùng để phân độ, cho phần trích dẫn trong báo cáo. */
export const regurgitationRows = (k: Regurgitation): CutoffRow[] => rowsOf(LESION[k].slug, LESION[k].methods.flatMap((m) => m.rows));

export function gradeRegurgitation(kind: Regurgitation, get: Get): Verdict {
  const L = LESION[kind];
  const found: { vi: string; en: string; rank: number }[] = [];
  const reasons: string[] = [];
  for (const m of L.methods) {
    const hits = rowsOf(L.slug, m.rows).flatMap((r) => {
      const v = get(r.measurement!);
      if (v === undefined) return [];
      const rank = bandIndex(r, 'male', v);
      return [{ rank, text: `${r.parameter.vi} ${fmt(v)}${r.unit ? ` ${r.unit}` : ''}: ${bandsOf(r, 'male')[rank].label.toLowerCase()}` }];
    });
    if (!hits.length) continue;
    found.push({ vi: m.vi, en: m.en, rank: Math.max(...hits.map((h) => h.rank)) });
    reasons.push(...hits.map((h) => h.text));
  }
  // dấu hiệu chỉ có giá trị ủng hộ khi dương tính; âm tính không có nghĩa là hở nhẹ
  if (kind === 'ar' && has(get('aoEdv')) && get('aoEdv')! >= 20) reasons.push(`Dòng đảo cuối tâm trương ở ĐMC xuống ${fmt(get('aoEdv')!)} cm/s: ủng hộ hở nặng`);
  if (kind === 'mr' && has(get('e')) && get('e')! > 1.2 && found.length) reasons.push(`E ${fmt(get('e')!)} m/s: ủng hộ hở nặng nếu không hẹp van`);
  if (kind === 'mr' && has(get('eroa')) && get('eroa')! >= 0.3 && get('eroa')! < 0.4) reasons.push('EROA 0,30–0,39 cm² có thể đã nặng nếu là hở thứ phát với lỗ hình liềm');

  if (!found.length) return { level: 'indeterminate', vi: 'Chưa đủ dữ liệu để phân độ', en: 'Insufficient data for grading', reasons, missing: [L.need] };
  if (found.length === 1) {
    const other = L.methods.filter((m) => m.vi !== found[0].vi).map((m) => m.vi).join(' hoặc ');
    return { level: 'indeterminate', vi: `Mới có một phương pháp (${found[0].vi}: ${RANK_VI[found[0].rank]}), chưa đủ để kết luận mức độ`, en: `Single method only (${found[0].en}: ${RANK_EN[found[0].rank]}); grade not concluded`, reasons, missing: [other] };
  }
  const ranks = found.map((f) => f.rank);
  const lo = Math.min(...ranks), hi = Math.max(...ranks);
  if (lo === hi) return { level: LEVELS[lo], vi: `${L.vi} ${RANK_VI[lo]}: ${found.length} phương pháp thống nhất`, en: `${RANK_EN[lo][0].toUpperCase()}${RANK_EN[lo].slice(1)} ${L.en}; ${found.length} methods concordant`, reasons, missing: [] };
  const list = (vi: boolean) => found.map((f) => `${vi ? f.vi : f.en} ${vi ? RANK_VI[f.rank] : RANK_EN[f.rank]}`).join(', ');
  return hi - lo === 1
    ? { level: 'indeterminate', vi: `Các phương pháp lệch nhau một bậc: ${list(true)}`, en: `Methods differ by one grade: ${list(false)}`, reasons, missing: [] }
    : { level: 'indeterminate', vi: `Các phương pháp trái ngược: ${list(true)}. Kiểm tra lại số đo, cân nhắc TEE hoặc CMR`, en: `Discordant methods: ${list(false)}; recheck measurements, consider TEE or CMR`, reasons, missing: [] };
}

/* ---------------- Hẹp van hai lá ---------------- */
export function gradeMitralStenosis(i: { planimetry: Num; pht: Num; meanGrad: Num; hr: Num }): Verdict {
  const reasons: string[] = [];
  if (has(i.planimetry)) reasons.push(`Planimetry ${fmt(i.planimetry, 1)} cm²`);
  if (has(i.pht)) reasons.push(`Theo PHT ${fmt(i.pht, 1)} cm²`);
  if (has(i.meanGrad)) reasons.push(`Chênh áp trung bình ${fmt(i.meanGrad)} mmHg${has(i.hr) ? ` ở ${fmt(i.hr)} l/ph` : ''}`);
  const missing: string[] = [];
  if (has(i.meanGrad) && !has(i.hr)) missing.push('Nhịp tim lúc đo chênh áp');
  const area = i.planimetry ?? i.pht;
  if (!has(area)) return { level: 'indeterminate', vi: 'Cần MVA (planimetry hoặc PHT) để phân độ', en: 'MVA (planimetry or PHT) required for grading', reasons, missing: ['MVA', ...missing] };
  if (has(i.planimetry) && has(i.pht) && (i.planimetry <= 1.5) !== (i.pht <= 1.5))
    return { level: 'indeterminate', vi: 'Planimetry và PHT nằm hai phía của mốc 1,5 cm²: kiểm tra mặt cắt planimetry và điều kiện dùng PHT', en: 'Planimetry and PHT fall on opposite sides of 1.5 cm²; recheck both', reasons, missing };
  if (area <= 1) return { level: 'severe', vi: 'Hẹp van hai lá rất khít (MVA ≤ 1,0 cm²)', en: 'Very severe mitral stenosis (MVA ≤1.0 cm²)', reasons, missing };
  if (area <= 1.5) return { level: 'severe', vi: 'Hẹp van hai lá khít (MVA ≤ 1,5 cm²)', en: 'Severe mitral stenosis (MVA ≤1.5 cm²)', reasons, missing };
  return { level: area > 4 ? 'normal' : 'mild', vi: area > 4 ? 'Diện tích van hai lá bình thường' : 'Hẹp van hai lá chưa tới mức khít (MVA > 1,5 cm²)', en: area > 4 ? 'Normal mitral valve area' : 'Mitral stenosis, not severe (MVA >1.5 cm²)', reasons, missing };
}

/* ---------------- Van ĐMC nhân tạo ---------------- */
/** ASE 2024: so với siêu âm nền theo bảng 6, sau đó đi theo lưu đồ hình 13. */
export function readAorticProsthesis(i: { vmax: Num; dvi: Num; at: Num; atEt?: Num; iEoa: Num; bmi: Num; mg?: Num; mgBase?: Num; dviBase?: Num; transcatheter?: boolean }): Verdict {
  const reasons: string[] = [];
  if (has(i.vmax)) reasons.push(`Vmax ${fmt(i.vmax, 1)} m/s`);
  if (has(i.dvi)) reasons.push(`DVI ${fmt(i.dvi, 2)}`);
  if (has(i.at)) reasons.push(`AT ${fmt(i.at)} ms`);
  if (has(i.atEt)) reasons.push(`AT/ET ${fmt(i.atEt, 2)}`);
  if (has(i.iEoa)) reasons.push(`EOAi ${fmt(i.iEoa, 2)} cm²/m²`);
  const v = (level: Verdict['level'], vi: string, en: string, missing: string[] = []): Verdict => ({ level, vi, en, reasons, missing });
  if (!has(i.vmax)) return v('indeterminate', 'Cần Vmax qua van nhân tạo', 'Prosthetic peak velocity required', ['AV Vmax']);

  // so với nền: chênh áp tăng PHẢI đi cùng DVI giảm mới nghĩ tới thoái hoá van
  const rise = has(i.mg) && has(i.mgBase) ? i.mg - i.mgBase : undefined;
  const drop = has(i.dvi) && has(i.dviBase) ? i.dviBase - i.dvi : undefined;
  if (rise !== undefined) reasons.push(`chênh áp trung bình ${rise >= 0 ? 'tăng' : 'giảm'} ${fmt(Math.abs(rise))} mmHg so với nền`);
  if (drop !== undefined) reasons.push(`DVI ${drop >= 0 ? 'giảm' : 'tăng'} ${fmt(Math.abs(drop), 2)} so với nền`);
  const fell = (abs: number, rel: number) => drop !== undefined && (drop >= abs - 1e-9 || drop / i.dviBase! >= rel - 1e-9);
  if (rise !== undefined && rise >= 10) {
    if (rise >= 20 && i.mg! >= 30 && fell(0.2, 0.4)) return v('severe', 'Gợi ý hẹp có ý nghĩa: chênh áp tăng và DVI giảm nhiều so với nền', 'Findings suggest significant stenosis: marked gradient rise and DVI fall from baseline');
    if (i.mg! >= 20 && fell(0.1, 0.2)) return v('moderate', 'Có thể hẹp: chênh áp tăng và DVI giảm so với nền', 'Possible stenosis: gradient rise with DVI fall from baseline');
    if (drop === undefined) return v('indeterminate', 'Chênh áp tăng so với nền: cần DVI hiện tại và DVI lúc nền', 'Gradient increased from baseline; current and baseline DVI required', ['DVI lúc nền']);
  }
  if (i.vmax < 3) {
    if (has(i.dvi) && i.dvi < 0.25) return v('indeterminate', 'Vận tốc không cao nhưng DVI < 0,25: chưa loại trừ tắc nghẽn kèm dòng thấp', 'Velocity <3 m/s but DVI <0.25; obstruction with low flow not excluded');
    return v('normal', 'Vận tốc qua van nhân tạo không cao; so với siêu âm nền', 'Prosthetic velocity not elevated; compare with baseline', has(i.dvi) ? [] : ['DVI']);
  }
  if (!has(i.dvi)) return v('indeterminate', 'Vận tốc cao: cần DVI để tìm nguyên nhân', 'Elevated velocity; DVI required to identify the cause', ['DVI (VTI LVOT, VTI AV)']);
  const contour = has(i.at) || has(i.atEt), late = (has(i.at) && i.at > 100) || (has(i.atEt) && i.atEt > 0.37);
  const noShape = contour ? [] : ['Thời gian tăng tốc (AT)'], noBase = i.transcatheter && rise === undefined ? ['Chênh áp và DVI lúc nền'] : [];
  if (i.dvi < 0.25) {
    if (!contour) return v('moderate', 'Nghi tắc nghẽn van nhân tạo (DVI < 0,25)', 'Suspected prosthetic obstruction (DVI <0.25)', [...noShape, ...noBase]);
    return late
      ? v('severe', 'Gợi ý tắc nghẽn van nhân tạo: DVI thấp và phổ đạt đỉnh muộn', 'Findings suggest prosthetic obstruction: low DVI with late-peaking jet')
      : v('indeterminate', 'DVI thấp nhưng phổ đạt đỉnh sớm: kiểm tra vị trí PW ở LVOT, tìm hẹp dưới van', 'Low DVI with early-peaking jet; check PW position and subvalvular obstruction');
  }
  if (i.dvi < 0.3) return v('moderate', 'Có thể hẹp (DVI 0,25–0,29): so EOA với giá trị tham chiếu của loại van', 'Possible stenosis (DVI 0.25–0.29); compare EOA with the reference for valve type and size', [...noShape, ...noBase]);
  if (late) return v('indeterminate', 'DVI không thấp nhưng phổ đạt đỉnh muộn: cổng PW có thể quá sát van, đo lại', 'DVI not reduced but jet peaks late; PW sample may be too close to the valve, remeasure');
  if (!has(i.iEoa)) return v('indeterminate', 'DVI không thấp: ít nghĩ tắc nghẽn, cần EOAi để xét mismatch', 'DVI not reduced; indexed EOA required to assess mismatch', ['EOAi (LVOT d, BSA)', ...noBase]);
  const limit = has(i.bmi) && i.bmi >= 30 ? 0.7 : 0.85;
  return i.iEoa <= limit
    ? v('info', 'Phù hợp mismatch: DVI không thấp, EOAi nhỏ', 'Consistent with patient–prosthesis mismatch: DVI not reduced, small indexed EOA', noBase)
    : v('info', 'Phù hợp dòng cao hoặc phục hồi áp lực; kiểm tra lại đường kính LVOT', 'Consistent with high flow or pressure recovery; recheck LVOT diameter', noBase);
}

/* ---------------- Van hai lá nhân tạo ---------------- */
export function readMitralProsthesis(i: { e: Num; meanGrad: Num; dvi: Num; pht: Num }): Verdict {
  const reasons: string[] = [];
  if (has(i.e)) reasons.push(`E ${fmt(i.e)} m/s`);
  if (has(i.meanGrad)) reasons.push(`Chênh áp trung bình ${fmt(i.meanGrad)} mmHg`);
  if (has(i.dvi)) reasons.push(`DVI ${fmt(i.dvi, 1)}`);
  if (has(i.pht)) reasons.push(`PHT ${fmt(i.pht)} ms`);
  const v = (level: Verdict['level'], vi: string, en: string, missing: string[] = []): Verdict => ({ level, vi, en, reasons, missing });
  if (!has(i.e) && !has(i.meanGrad)) return v('indeterminate', 'Cần sóng E và chênh áp trung bình qua van', 'Peak E velocity and mean gradient required', ['Sóng E', 'Chênh áp trung bình']);
  const high = (has(i.e) && i.e >= 1.9) || (has(i.meanGrad) && i.meanGrad > 5);
  if (!high) return v('normal', 'Vận tốc và chênh áp qua van không cao; so với siêu âm nền', 'Velocity and gradient not elevated; compare with baseline', [...(has(i.e) ? [] : ['Sóng E']), ...(has(i.meanGrad) ? [] : ['Chênh áp trung bình'])]);
  if (has(i.pht) && i.pht > 200) return v('severe', 'Gợi ý tắc nghẽn van hai lá nhân tạo: PHT kéo dài', 'Findings suggest mitral prosthetic obstruction: prolonged PHT', has(i.dvi) ? [] : ['DVI van hai lá']);
  if (!has(i.dvi)) return v('indeterminate', 'Vận tốc hoặc chênh áp cao: cần DVI van hai lá để tìm nguyên nhân', 'Elevated velocity or gradient; mitral DVI required', ['DVI van hai lá (VTI van, VTI LVOT)', ...(has(i.pht) ? [] : ['PHT'])]);
  if (i.dvi < 2.2) return v('info', 'Phù hợp dòng cao, nhịp nhanh hoặc mismatch (DVI < 2,2)', 'Consistent with high flow, tachycardia or mismatch (DVI <2.2)', has(i.pht) ? [] : ['PHT']);
  if (!has(i.pht)) return v('indeterminate', 'DVI cao: cần PHT để tách hở và tắc nghẽn', 'High DVI; PHT required to separate regurgitation from obstruction', ['PHT']);
  return i.pht < 130
    ? v('moderate', 'Nghi hở van hoặc hở cạnh van: DVI cao, PHT ngắn. Cần TEE', 'Suspected prosthetic or paravalvular regurgitation: high DVI, short PHT; TEE indicated')
    : v('moderate', 'Có thể tắc nghẽn: DVI cao, PHT 130–200 ms. Cần TEE hoặc CT', 'Possible obstruction: high DVI, PHT 130–200 ms; TEE or CT indicated');
}
