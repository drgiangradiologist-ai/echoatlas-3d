/**
 * Chu chuyển tim chuẩn hoá: phase ∈ [0, 1), phase 0 = đỉnh R (cuối tâm trương, ED).
 * Mọi thành phần (3D, 2D, ECG, phổ Doppler) đều đọc cùng các đường cong này.
 */
export const FRAMES_PER_CYCLE = 48;
export const ES_PHASE = 0.36;
export const ED_FRAME = 0;
export const ES_FRAME = Math.round(ES_PHASE * FRAMES_PER_CYCLE);

type Key = readonly [phase: number, value: number];

function keyed(keys: readonly Key[]) {
  return (phase: number): number => {
    const t = ((phase % 1) + 1) % 1;
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const [t0, a] = keys[i - 1];
        const [t1, b] = keys[i];
        const u = (t - t0) / (t1 - t0 || 1);
        return a + (b - a) * (u * u * (3 - 2 * u));
      }
    }
    return keys[keys.length - 1][1];
  };
}

/** Độ co thất: 0 = ED (thể tích lớn nhất), 1 = ES (nhỏ nhất). */
export const contraction = keyed([[0, 0], [0.05, 0.04], [ES_PHASE, 1], [0.41, 0.97], [0.56, 0.3], [0.8, 0.22], [1, 0]]);
export const mitralOpen = keyed([[0, 0], [0.4, 0], [0.48, 1], [0.62, 0.45], [0.8, 0.32], [0.89, 0.8], [0.985, 0], [1, 0]]);
export const semilunarOpen = keyed([[0, 0], [0.05, 0], [0.085, 1], [0.3, 0.85], [ES_PHASE, 0], [1, 0]]);

/** Dòng đổ đầy qua van nhĩ–thất: sóng E và A chuẩn hoá theo đỉnh = 1. */
export const waveE = keyed([[0, 0], [0.4, 0], [0.475, 1], [0.64, 0.04], [0.7, 0], [1, 0]]);
export const waveA = keyed([[0, 0], [0.82, 0], [0.9, 1], [0.985, 0], [1, 0]]);
/** Dòng tống máu qua van tổ chim, đỉnh = 1. */
export const waveEjection = keyed([[0, 0], [0.055, 0], [0.16, 1], [0.27, 0.6], [ES_PHASE, 0], [1, 0]]);
/** Dòng hở toàn tâm thu (MR/TR): vòm đều, đỉnh = 1. */
export function waveHoloSystolic(phase: number): number {
  const t = ((phase > 0.98 ? phase - 1 : phase) + 0.02) / 0.43;
  return t <= 0 || t >= 1 ? 0 : Math.sin(Math.PI * t) ** 0.6;
}
/** Dòng hở tâm trương (AR). */
export const waveDiastolicDecay = keyed([[0, 0.1], [0.02, 0], [0.36, 0], [0.42, 1], [0.98, 0.45], [1, 0.1]]);
/** Dòng LVOT bị cản động: tăng chậm đầu tâm thu rồi vọt lên cuối tâm thu (hình "dao găm"). */
export function waveDagger(phase: number): number {
  const t0 = 0.055, peak = 0.3, t1 = 0.365;
  if (phase <= t0 || phase >= t1) return 0;
  if (phase > peak) return Math.cos(((phase - peak) / (t1 - peak)) * (Math.PI / 2)) ** 0.8;
  const u = (phase - t0) / (peak - t0);
  return 0.34 * Math.sqrt(u) + 0.66 * u ** 3.4;
}
/** Hở hai lá do SAM: chủ yếu giữa và cuối tâm thu. */
export const waveMidLateSystolic = keyed([[0, 0], [0.09, 0], [0.24, 1], [0.34, 0.8], [0.4, 0], [1, 0]]);

/** Lõm thành tự do RV đầu tâm trương và lõm thành RA cuối tâm trương – đầu tâm thu (chèn ép tim). */
export const rvCollapseWave = keyed([[0, 0], [0.38, 0], [0.47, 1], [0.64, 0.75], [0.82, 0], [1, 0]]);
export const raCollapseWave = keyed([[0, 1], [0.12, 0.85], [0.3, 0], [0.74, 0], [0.9, 0.9], [1, 1]]);
/** Vách dội đầu tâm trương (co thắt): lệch sang trái rất nhanh rồi bật lại. */
export const septalBounceWave = keyed([[0, 0], [0.4, 0], [0.45, 1], [0.5, 0.1], [0.56, 0.45], [0.64, 0], [1, 0]]);

/** Vận tốc mô vòng van: s' dương (về phía mỏm), e' và a' âm. */
export const tissueS = keyed([[0, 0], [0.04, 0], [0.14, 1], [0.34, 0], [1, 0]]);
export const tissueE = keyed([[0, 0], [0.39, 0], [0.46, 1], [0.58, 0], [1, 0]]);
export const tissueA = keyed([[0, 0], [0.82, 0], [0.89, 1], [0.97, 0], [1, 0]]);

/** Điện tâm đồ tổng hợp, biên độ ~[-0.25, 1]. */
export function ecg(phase: number): number {
  const t = ((phase % 1) + 1) % 1;
  const g = (c: number, w: number, a: number) => {
    let d = Math.abs(t - c);
    d = Math.min(d, 1 - d);
    return a * Math.exp(-(d * d) / (2 * w * w));
  };
  return g(0.855, 0.022, 0.13) + g(0.982, 0.006, -0.12) + g(0, 0.008, 1) + g(0.02, 0.007, -0.22) + g(0.29, 0.038, 0.24);
}

export interface HeartState {
  /** 0 = ED, 1 = ES */
  v: number;
  mv: number;
  sl: number;
  /** 0–1, chỉ có tác dụng khi biến thể bệnh lý tương ứng được bật */
  rvIn?: number;
  raIn?: number;
  bounce?: number;
}

export const heartStateAt = (phase: number): HeartState => ({
  v: contraction(phase),
  mv: mitralOpen(phase),
  sl: semilunarOpen(phase),
  rvIn: rvCollapseWave(phase),
  raIn: raCollapseWave(phase),
  bounce: septalBounceWave(phase),
});
