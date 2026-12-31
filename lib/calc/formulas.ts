/** Công thức thuần tuý, không phụ thuộc UI. Đơn vị ghi trong tên biến. */

export const bsaMosteller = (heightCm: number, weightKg: number) => Math.sqrt((heightCm * weightKg) / 3600);
export const bsaDuBois = (heightCm: number, weightKg: number) => 0.007184 * heightCm ** 0.725 * weightKg ** 0.425;
export const bmi = (heightCm: number, weightKg: number) => weightKg / (heightCm / 100) ** 2;

export const ejectionFraction = (edv: number, esv: number) => ((edv - esv) / edv) * 100;
/** Khối cơ thất trái, công thức lập phương ASE (cm → g). */
export const lvMassCube = (ivsdMm: number, lviddMm: number, pwdMm: number) => {
  const [i, l, p] = [ivsdMm / 10, lviddMm / 10, pwdMm / 10];
  return 0.8 * 1.04 * ((i + l + p) ** 3 - l ** 3) + 0.6;
};
export const relativeWallThickness = (pwdMm: number, lviddMm: number) => (2 * pwdMm) / lviddMm;

export const circleArea = (diameterCm: number) => Math.PI * (diameterCm / 2) ** 2;
export const strokeVolume = (lvotDiameterMm: number, lvotVtiCm: number) => circleArea(lvotDiameterMm / 10) * lvotVtiCm;
/** Phương trình liên tục (cm²). */
export const avaContinuity = (lvotDiameterMm: number, lvotVtiCm: number, avVtiCm: number) =>
  strokeVolume(lvotDiameterMm, lvotVtiCm) / avVtiCm;
export const dvi = (lvotVti: number, avVti: number) => lvotVti / avVti;

/** Bernoulli giản lược (mmHg). */
export const bernoulli = (vMs: number) => 4 * vMs ** 2;
export const rvsp = (trVmaxMs: number, rapMmHg: number) => bernoulli(trVmaxMs) + rapMmHg;

/** Vận tốc đo được khi chùm tia lệch góc θ. */
export const measuredVelocity = (trueV: number, angleDeg: number) => trueV * Math.cos((angleDeg * Math.PI) / 180);
export const velocityErrorPct = (angleDeg: number) => (1 - Math.cos((angleDeg * Math.PI) / 180)) * 100;
export const gradientErrorPct = (angleDeg: number) => (1 - Math.cos((angleDeg * Math.PI) / 180) ** 2) * 100;

/** MVA theo thời gian nửa áp lực (van tự nhiên). */
export const mvaPht = (phtMs: number) => 220 / phtMs;
/** PISA: r (cm), Va (cm/s), Vmax (cm/s) → EROA (cm²). */
export const eroaPisa = (radiusCm: number, aliasCms: number, vmaxMs: number) => (2 * Math.PI * radiusCm ** 2 * aliasCms) / (vmaxMs * 100);
export const regurgitantVolume = (eroaCm2: number, vtiCm: number) => eroaCm2 * vtiCm;
/** Hở van ĐMC: LVOT đã chứa cả phần máu hở, nên mẫu số là thể tích qua LVOT. Hở bằng hoặc lớn hơn tổng là vô lý → NaN. */
export const aorticRf = (rvolMl: number, lvotSvMl: number) => (rvolMl < lvotSvMl ? (rvolMl / lvotSvMl) * 100 : NaN);
/** Hở hai lá: LVOT chỉ là phần máu đi tới, nên tổng = hở + LVOT. Chỉ đúng khi không có hở van ĐMC đáng kể. */
export const mitralRf = (rvolMl: number, lvotSvMl: number) => (rvolMl / (rvolMl + lvotSvMl)) * 100;

/** Thay đổi tương đối của GLS so với nền (%), dương = xấu đi. */
export const glsRelativeDecline = (baseline: number, current: number) => ((Math.abs(baseline) - Math.abs(current)) / Math.abs(baseline)) * 100;
/** Tỉ số giữ mỏm tương đối: mỏm / (đáy + giữa). */
export const apicalSparingRatio = (apical: number, mid: number, basal: number) => Math.abs(apical) / (Math.abs(basal) + Math.abs(mid));

export const fractionalAreaChange = (eda: number, esa: number) => ((eda - esa) / eda) * 100;
