/** Thuật toán phân loại. Mỗi kết quả luôn kèm lý do và phần dữ liệu còn thiếu. */
import type { Severity } from '@/lib/types';
import * as F from './formulas';

export type Num = number | undefined;
const has = (x: Num): x is number => x !== undefined && Number.isFinite(x);

export interface Verdict {
  level: Severity | 'indeterminate' | 'info';
  vi: string;
  en: string;
  reasons: string[];
  missing: string[];
}

/* ---------------- RAP từ IVC ---------------- */
export function rapFromIvc(ivcMm: Num, collapsePct: Num): { value: 3 | 8 | 15; range: string } | null {
  if (!has(ivcMm) || !has(collapsePct)) return null;
  const small = ivcMm <= 21, collapses = collapsePct > 50;
  if (small && collapses) return { value: 3, range: '0–5' };
  if (!small && !collapses) return { value: 15, range: '10–20' };
  return { value: 8, range: '5–10' };
}

/* ---------------- Chức năng tâm trương ---------------- */
export interface DiastolicInput {
  e: Num; a: Num; eSeptal: Num; eLateral: Num; trVmax: Num; lavi: Num; laStrain: Num; pvSD: Num; ivrt: Num; lvef: Num;
  /** có khi đã ước tính được RAP từ IVC; khi đó thay cho TR Vmax */
  pasp?: Num;
}

const mean = (...xs: Num[]) => {
  const v = xs.filter(has);
  return v.length ? v.reduce((p, c) => p + c, 0) / v.length : undefined;
};

export function eOverE(i: Pick<DiastolicInput, 'e' | 'eSeptal' | 'eLateral'>) {
  const cms = has(i.e) ? i.e * 100 : undefined;
  const avg = has(i.eSeptal) && has(i.eLateral) ? mean(i.eSeptal, i.eLateral) : undefined;
  return {
    septal: has(cms) && has(i.eSeptal) ? cms / i.eSeptal : undefined,
    lateral: has(cms) && has(i.eLateral) ? cms / i.eLateral : undefined,
    average: has(cms) && has(avg) ? cms / avg : undefined,
    avgE: avg,
  };
}

/** Áp lực đổ đầy theo ASE 2025 (nhịp xoang, không có tình huống loại trừ). */
export function diastolic2025(i: DiastolicInput): Verdict {
  const r = eOverE(i);
  const reasons: string[] = [];
  const missing: string[] = [];
  const ea = has(i.e) && has(i.a) && i.a > 0 ? i.e / i.a : undefined;

  const lowE = has(r.avgE) ? r.avgE <= 6.5 : has(i.eSeptal) ? i.eSeptal <= 6 : has(i.eLateral) ? i.eLateral <= 7 : undefined;
  const hiEe = has(r.average) ? r.average >= 14 : has(r.septal) ? r.septal >= 15 : has(r.lateral) ? r.lateral >= 13 : undefined;
  const hiTr = has(i.pasp) ? i.pasp >= 35 : has(i.trVmax) ? i.trVmax >= 2.8 : undefined;
  if (lowE === undefined) missing.push('e′ vách hoặc e′ bên');
  if (hiEe === undefined) missing.push('sóng E');
  if (hiTr === undefined) missing.push('TR Vmax (hoặc PASP)');
  if (ea === undefined) missing.push('sóng A');
  if (lowE !== undefined) reasons.push(`e′ ${lowE ? 'giảm' : 'bình thường'}`);
  if (hiEe !== undefined) reasons.push(`E/e′ ${hiEe ? 'tăng' : 'không tăng'}`);
  if (hiTr !== undefined) reasons.push(has(i.pasp) ? `PASP ${hiTr ? '≥ 35 mmHg' : '< 35 mmHg'}` : `TR Vmax ${hiTr ? '≥ 2,8 m/s' : '< 2,8 m/s'}`);

  const raised = (): Verdict => {
    if (ea === undefined) return { level: 'moderate', vi: 'Tăng áp lực đổ đầy — cần E/A để phân độ', en: 'Elevated LV filling pressure; E/A needed for grading', reasons, missing };
    return ea >= 2
      ? { level: 'severe', vi: 'Rối loạn tâm trương độ III, tăng áp lực đổ đầy', en: 'Grade III diastolic dysfunction with elevated LV filling pressure', reasons: [...reasons, 'E/A ≥ 2'], missing }
      : { level: 'moderate', vi: 'Rối loạn tâm trương độ II, tăng áp lực đổ đầy', en: 'Grade II diastolic dysfunction with elevated LV filling pressure', reasons: [...reasons, 'E/A < 2'], missing };
  };
  const indeterminate = (vi: string): Verdict => ({ level: 'indeterminate', vi, en: 'Filling pressure indeterminate; additional variables required', reasons, missing });

  if (lowE === undefined || hiEe === undefined) return indeterminate('Chưa đủ dữ liệu để ước tính áp lực đổ đầy');
  if (hiTr === undefined && !lowE && !hiEe) return indeterminate('Cần TR Vmax để hoàn tất bước 1');

  const count = [lowE, hiEe, hiTr === true].filter(Boolean).length;
  if (count === 0) return { level: 'normal', vi: 'Áp lực đổ đầy bình thường, không gợi ý rối loạn tâm trương', en: 'Normal LV filling pressure; no evidence of diastolic dysfunction', reasons, missing };
  if (count === 3) return raised();

  if (lowE && !hiEe && hiTr === false && ea !== undefined && ea <= 0.8)
    return { level: 'mild', vi: 'Rối loạn tâm trương độ I, áp lực đổ đầy lúc nghỉ bình thường', en: 'Grade I diastolic dysfunction with normal resting LV filling pressure', reasons: [...reasons, 'E/A ≤ 0,8'], missing };

  // Bước 2: biến số bổ sung
  const extra: { label: string; abnormal: boolean }[] = [];
  if (has(i.pvSD)) extra.push({ label: 'S/D tĩnh mạch phổi ≤ 0,67', abnormal: i.pvSD <= 0.67 });
  if (has(i.laStrain)) extra.push({ label: 'LASr ≤ 18%', abnormal: Math.abs(i.laStrain) <= 18 });
  if (has(i.lavi)) extra.push({ label: 'LAVI > 34 mL/m²', abnormal: i.lavi > 34 });
  if (!extra.length && has(i.ivrt)) extra.push({ label: 'IVRT ≤ 70 ms', abnormal: i.ivrt <= 70 });
  if (!extra.length) {
    missing.push('LASr, S/D tĩnh mạch phổi, LAVI hoặc IVRT');
    return indeterminate('Bước 1 không thống nhất — cần biến số bổ sung');
  }
  const pos = extra.filter((x) => x.abnormal);
  if (pos.length) {
    reasons.push(...pos.map((x) => x.label));
    return raised();
  }
  reasons.push('biến số bổ sung không gợi ý tăng áp lực');
  return lowE
    ? { level: 'mild', vi: 'Rối loạn tâm trương độ I, áp lực đổ đầy lúc nghỉ bình thường', en: 'Grade I diastolic dysfunction with normal resting LV filling pressure', reasons, missing }
    : { level: 'normal', vi: 'Áp lực đổ đầy lúc nghỉ bình thường', en: 'Normal resting LV filling pressure', reasons, missing };
}

/** Áp lực đổ đầy khi rung nhĩ, ASE 2025 hình 8. Không phân độ tâm trương, chỉ trả lời áp lực có tăng không. */
export function diastolicAf(i: { e: Num; eSeptal: Num; trVmax: Num; pasp: Num; dt: Num; laStrain: Num; pvSD: Num; bmi: Num }): Verdict {
  const reasons: string[] = [], missing: string[] = [];
  const first: [string, string, boolean | undefined][] = [
    ['E ≥ 1,0 m/s', 'sóng E', has(i.e) ? i.e >= 1 : undefined],
    ['E/e′ vách > 11', 'e′ vách', has(i.e) && has(i.eSeptal) ? (i.e * 100) / i.eSeptal > 11 : undefined],
    [has(i.pasp) ? 'PASP > 35 mmHg' : 'TR Vmax > 2,8 m/s', 'TR Vmax', has(i.pasp) ? i.pasp > 35 : has(i.trVmax) ? i.trVmax > 2.8 : undefined],
    ['DT ≤ 160 ms', 'thời gian giảm tốc sóng E', has(i.dt) ? i.dt <= 160 : undefined],
  ];
  const pos = first.filter((x) => x[2]).length, blank = first.filter((x) => x[2] === undefined);
  reasons.push(`${pos}/${first.length - blank.length} dấu hiệu dương tính`, ...first.filter((x) => x[2]).map((x) => x[0]));
  const up: Verdict = { level: 'moderate', vi: 'Rung nhĩ: áp lực nhĩ trái tăng', en: 'Atrial fibrillation with elevated left atrial pressure', reasons, missing };
  const ok: Verdict = { level: 'normal', vi: 'Rung nhĩ: áp lực nhĩ trái lúc nghỉ bình thường', en: 'Atrial fibrillation with normal resting left atrial pressure', reasons, missing };
  const unsure = (vi: string): Verdict => ({ level: 'indeterminate', vi, en: 'Atrial fibrillation; left atrial pressure indeterminate', reasons, missing });
  if (pos >= 3) return up;
  if (pos + blank.length <= 1) return ok;
  if (blank.length) { missing.push(...blank.map((x) => x[1])); return unsure('Rung nhĩ: chưa đủ dữ liệu để ước tính áp lực nhĩ trái'); }
  const second: [string, string, boolean | undefined][] = [
    ['LASr < 18%', 'LASr', has(i.laStrain) ? Math.abs(i.laStrain) < 18 : undefined],
    ['S/D tĩnh mạch phổi < 1', 'S/D tĩnh mạch phổi', has(i.pvSD) ? i.pvSD < 1 : undefined],
    ['BMI > 30', 'chiều cao và cân nặng', has(i.bmi) ? i.bmi > 30 : undefined],
  ];
  const p2 = second.filter((x) => x[2]).length, b2 = second.filter((x) => x[2] === undefined);
  reasons.push(...second.filter((x) => x[2]).map((x) => x[0]));
  if (p2 >= 2) return up;
  if (p2 === 0 && !b2.length) return ok;
  missing.push(...b2.map((x) => x[1]));
  return unsure(b2.length ? 'Rung nhĩ, hai dấu hiệu dương tính: cần thêm LASr, S/D tĩnh mạch phổi và BMI' : 'Rung nhĩ: không xác định được áp lực nhĩ trái');
}

/** ASE/EACVI 2016 — giữ để đọc lại báo cáo cũ. `myocardialDisease`: EF giảm hoặc có bệnh cơ tim. */
export function diastolic2016(i: DiastolicInput, myocardialDisease: boolean): Verdict {
  const r = eOverE(i);
  const reasons: string[] = [];
  const missing: string[] = [];
  const ea = has(i.e) && has(i.a) && i.a > 0 ? i.e / i.a : undefined;
  const hiEe = has(r.average) ? r.average > 14 : has(r.septal) ? r.septal > 15 : has(r.lateral) ? r.lateral > 13 : undefined;
  const hiTr = has(i.trVmax) ? i.trVmax > 2.8 : undefined;
  const bigLa = has(i.lavi) ? i.lavi > 34 : undefined;
  if (hiEe === undefined) missing.push('E và e′');
  if (hiTr === undefined) missing.push('TR Vmax');
  if (bigLa === undefined) missing.push('LAVI');

  if (!myocardialDisease) {
    const lowE = has(i.eSeptal) && i.eSeptal < 7 ? true : has(i.eLateral) && i.eLateral < 10 ? true : has(i.eSeptal) || has(i.eLateral) ? false : undefined;
    const tests = [hiEe, lowE, hiTr, bigLa].filter((x): x is boolean => x !== undefined);
    const pos = tests.filter(Boolean).length;
    reasons.push(`${pos}/${tests.length} tiêu chuẩn dương tính`);
    if (tests.length < 3) return { level: 'indeterminate', vi: 'Chưa đủ tiêu chuẩn để kết luận', en: 'Insufficient criteria', reasons, missing };
    if (pos * 2 < tests.length) return { level: 'normal', vi: 'Chức năng tâm trương bình thường', en: 'Normal diastolic function', reasons, missing };
    if (pos * 2 === tests.length) return { level: 'indeterminate', vi: 'Không xác định', en: 'Indeterminate diastolic function', reasons, missing };
    reasons.push('chuyển sang phân độ');
  }
  if (ea === undefined) return { level: 'indeterminate', vi: 'Cần E/A để phân độ', en: 'E/A required for grading', reasons, missing: [...missing, 'sóng A'] };
  if (ea >= 2) return { level: 'severe', vi: 'Độ III, tăng áp lực nhĩ trái', en: 'Grade III, elevated LAP', reasons: [...reasons, 'E/A ≥ 2'], missing };
  if (ea <= 0.8 && has(i.e) && i.e <= 0.5) return { level: 'mild', vi: 'Độ I, áp lực nhĩ trái bình thường', en: 'Grade I, normal LAP', reasons: [...reasons, 'E/A ≤ 0,8 và E ≤ 50 cm/s'], missing };
  const t = [hiEe, hiTr, bigLa].filter((x): x is boolean => x !== undefined);
  const pos = t.filter(Boolean).length;
  reasons.push(`${pos}/${t.length} tiêu chuẩn áp lực dương tính`);
  if (t.length < 2 || pos * 2 === t.length) return { level: 'indeterminate', vi: 'Không xác định được áp lực nhĩ trái', en: 'LAP and grade indeterminate', reasons, missing };
  return pos * 2 > t.length
    ? { level: 'moderate', vi: 'Độ II, tăng áp lực nhĩ trái', en: 'Grade II, elevated LAP', reasons, missing }
    : { level: 'mild', vi: 'Độ I, áp lực nhĩ trái bình thường', en: 'Grade I, normal LAP', reasons, missing };
}

/* ---------------- Hẹp van ĐMC ---------------- */
export interface AorticInput { vmax: Num; meanGrad: Num; ava: Num; bsa: Num; svi: Num; lvef: Num }

export function gradeAorticStenosis(i: AorticInput): Verdict {
  const reasons: string[] = [];
  const missing: string[] = [];
  if (!has(i.vmax)) missing.push('AV Vmax');
  if (!has(i.meanGrad)) missing.push('Chênh áp trung bình');
  if (!has(i.ava)) missing.push('AVA (LVOT d, VTI LVOT, VTI AV)');
  if (!has(i.vmax) && !has(i.meanGrad) && !has(i.ava))
    return { level: 'indeterminate', vi: 'Chưa đủ dữ liệu', en: 'Insufficient data', reasons, missing };

  const highGrad = (has(i.vmax) && i.vmax >= 4) || (has(i.meanGrad) && i.meanGrad >= 40);
  const avai = has(i.ava) && has(i.bsa) ? i.ava / i.bsa : undefined;
  const smallAva = has(i.ava) && i.ava < 1;
  if (has(i.vmax)) reasons.push(`Vmax ${i.vmax.toFixed(1).replace('.', ',')} m/s`);
  if (has(i.meanGrad)) reasons.push(`MG ${Math.round(i.meanGrad)} mmHg`);
  if (has(i.ava)) reasons.push(`AVA ${i.ava.toFixed(2).replace('.', ',')} cm²${avai ? ` (${avai.toFixed(2).replace('.', ',')} cm²/m²)` : ''}`);

  if (highGrad) {
    if (has(i.ava) && i.ava >= 1)
      return { level: 'severe', vi: 'Hẹp khít van ĐMC theo chênh áp nhưng AVA ≥ 1,0 cm² — tìm trạng thái dòng cao hoặc sai số đo', en: 'High-gradient severe AS with AVA ≥1.0 cm²; exclude high-flow state or measurement error', reasons, missing };
    const very = has(i.vmax) && i.vmax >= 5;
    return { level: 'severe', vi: very ? 'Hẹp rất khít van ĐMC, chênh áp cao' : 'Hẹp khít van ĐMC, chênh áp cao', en: very ? 'Very severe high-gradient aortic stenosis' : 'Severe high-gradient aortic stenosis', reasons, missing };
  }
  if (smallAva) {
    if (!has(i.svi) || !has(i.lvef)) {
      if (!has(i.svi)) missing.push('SVi (BSA)');
      if (!has(i.lvef)) missing.push('LVEF');
      return { level: 'indeterminate', vi: 'AVA < 1,0 cm² nhưng chênh áp thấp — cần SVi và LVEF để phân nhóm', en: 'Discordant grading (AVA <1.0 cm², low gradient); SVi and LVEF required', reasons, missing };
    }
    reasons.push(`SVi ${Math.round(i.svi)} mL/m²`, `LVEF ${Math.round(i.lvef)}%`);
    if (i.svi <= 35)
      return i.lvef < 50
        ? { level: 'indeterminate', vi: 'Hẹp van ĐMC dòng thấp – chênh áp thấp, LVEF giảm: cần siêu âm dobutamine liều thấp', en: 'Low-flow low-gradient AS with reduced LVEF; low-dose dobutamine echo indicated', reasons, missing }
        : { level: 'indeterminate', vi: 'Hẹp van ĐMC dòng thấp – chênh áp thấp, LVEF bảo tồn ("nghịch lý"): kiểm tra lại số đo, đo điểm vôi CT', en: 'Paradoxical low-flow low-gradient AS; recheck measurements, CT calcium score', reasons, missing };
    return { level: 'moderate', vi: 'Dòng bình thường – chênh áp thấp: nhiều khả năng hẹp vừa', en: 'Normal-flow low-gradient AS; severe stenosis unlikely', reasons, missing };
  }
  if ((has(i.vmax) && i.vmax >= 3) || (has(i.meanGrad) && i.meanGrad >= 20) || (has(i.ava) && i.ava <= 1.5))
    return { level: 'moderate', vi: 'Hẹp van ĐMC vừa', en: 'Moderate aortic stenosis', reasons, missing };
  if (has(i.vmax) && i.vmax >= 2.6) return { level: 'mild', vi: 'Hẹp van ĐMC nhẹ', en: 'Mild aortic stenosis', reasons, missing };
  if (has(i.vmax)) return { level: 'normal', vi: 'Không hẹp van ĐMC có ý nghĩa', en: 'No significant aortic stenosis', reasons, missing };
  return { level: 'indeterminate', vi: 'Cần thêm AV Vmax', en: 'AV Vmax required', reasons, missing };
}

/* ---------------- Tăng áp phổi (ESC/ERS 2022) ---------------- */
export function phProbability(trVmax: Num, otherSigns: Num): Verdict {
  if (!has(trVmax)) return { level: 'indeterminate', vi: 'Cần TR Vmax và dấu hiệu phụ', en: 'TR Vmax and additional signs required', reasons: [], missing: ['TR Vmax'] };
  const signs = (otherSigns ?? 0) >= 2;
  const reasons = [`TR Vmax ${trVmax.toFixed(1).replace('.', ',')} m/s`, signs ? 'có dấu hiệu phụ từ ≥ 2 nhóm' : 'chưa đủ dấu hiệu phụ'];
  if (trVmax > 3.4 || (trVmax > 2.8 && signs)) return { level: 'severe', vi: 'Khả năng tăng áp phổi: cao', en: 'High echocardiographic probability of PH', reasons, missing: [] };
  if (trVmax > 2.8 || signs) return { level: 'moderate', vi: 'Khả năng tăng áp phổi: trung gian', en: 'Intermediate echocardiographic probability of PH', reasons, missing: [] };
  return { level: 'normal', vi: 'Khả năng tăng áp phổi: thấp', en: 'Low echocardiographic probability of PH', reasons, missing: [] };
}

/* ---------------- Hình thái thất trái ---------------- */
export function lvGeometry(lvmi: Num, rwt: Num, sex: 'male' | 'female'): Verdict | null {
  if (!has(lvmi) || !has(rwt)) return null;
  const big = lvmi > (sex === 'male' ? 115 : 95), thick = rwt > 0.42;
  const r = [`LVMI ${Math.round(lvmi)} g/m²`, `RWT ${rwt.toFixed(2).replace('.', ',')}`];
  if (big && thick) return { level: 'moderate', vi: 'Phì đại đồng tâm thất trái', en: 'Concentric LV hypertrophy', reasons: r, missing: [] };
  if (big) return { level: 'moderate', vi: 'Phì đại lệch tâm thất trái', en: 'Eccentric LV hypertrophy', reasons: r, missing: [] };
  if (thick) return { level: 'mild', vi: 'Tái cấu trúc đồng tâm thất trái', en: 'Concentric LV remodeling', reasons: r, missing: [] };
  return { level: 'normal', vi: 'Hình thái thất trái bình thường', en: 'Normal LV geometry', reasons: r, missing: [] };
}

/* ---------------- Mismatch van nhân tạo ĐMC ---------------- */
export function aorticPpm(iEoa: Num, bmiValue: Num): Verdict | null {
  if (!has(iEoa)) return null;
  const obese = has(bmiValue) && bmiValue >= 30;
  const [m, s] = obese ? [0.7, 0.55] : [0.85, 0.65];
  const reasons = [`EOAi ${iEoa.toFixed(2).replace('.', ',')} cm²/m²`, obese ? 'ngưỡng cho BMI ≥ 30' : 'ngưỡng cho BMI < 30'];
  if (iEoa <= s) return { level: 'severe', vi: 'Mismatch van–bệnh nhân nặng', en: 'Severe patient–prosthesis mismatch', reasons, missing: [] };
  if (iEoa <= m) return { level: 'moderate', vi: 'Mismatch van–bệnh nhân vừa', en: 'Moderate patient–prosthesis mismatch', reasons, missing: [] };
  return { level: 'normal', vi: 'Không có mismatch có ý nghĩa', en: 'No significant patient–prosthesis mismatch', reasons, missing: [] };
}

/** Cảnh báo góc Doppler dùng chung cho mọi phép đo vận tốc. */
export function dopplerAngleWarning(angleDeg: Num): { severe: boolean; vi: string } | null {
  if (!has(angleDeg) || angleDeg <= 0) return null;
  const v = F.velocityErrorPct(angleDeg), g = F.gradientErrorPct(angleDeg);
  const f = (x: number) => x.toFixed(x < 10 ? 1 : 0).replace('.', ',');
  if (angleDeg <= 20) return { severe: false, vi: `Lệch ${angleDeg}°: vận tốc thấp hơn thực ${f(v)}%, chênh áp thấp hơn ${f(g)}%.` };
  return { severe: true, vi: `Lệch ${angleDeg}° (> 20°): vận tốc thấp hơn thực ${f(v)}%, chênh áp thấp hơn ${f(g)}%. Đổi cửa sổ hoặc xoay đầu dò, không chỉnh góc bằng phần mềm.` };
}
