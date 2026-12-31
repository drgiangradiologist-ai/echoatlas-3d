/** Trường vận tốc dòng máu giản lược cho Doppler màu: tổng các tia (jet) Gauss dọc theo đoạn thẳng. */
import { waveA, waveDagger, waveDiastolicDecay, waveE, waveEjection, waveHoloSystolic, waveMidLateSystolic } from './cycle';
import type { Heart } from './heartModel';
import { ASD0, ASD1, PDA0, PDA1, Tissue, VSD0, VSD1 } from './heartModel';
import { norm, sub, type V3 } from './vec';

export type FlowScenario = 'normal' | 'mr' | 'mr-ecc' | 'mr-ant' | 'ar' | 'tr' | 'tr-wide' | 'as' | 'ms' | 'lvoto' | 'vsd' | 'asd' | 'pda';

interface Jet { a: V3; b: V3; dir: V3; len: number; r0: number; r1: number; speed: number; codes: number }

const bit = (c: number) => 1 << c;
const LV_LA = bit(Tissue.LV) | bit(Tissue.LA);
const LV_AO = bit(Tissue.LV) | bit(Tissue.AO);
const RV_RA = bit(Tissue.RV) | bit(Tissue.RA);
const RV_PA = bit(Tissue.RV) | bit(Tissue.PA);
const AO = bit(Tissue.AO);
const LV_RV = bit(Tissue.LV) | bit(Tissue.RV);
const LA_RA = bit(Tissue.LA) | bit(Tissue.RA);
const AO_PA = bit(Tissue.AO) | bit(Tissue.PA);
const along = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

export interface FlowField {
  velocityAt: (x: number, y: number, z: number, code: number, out: Float32Array) => void;
  active: boolean;
}

/** Vận tốc theo m/s. */
export function makeFlow(phase: number, heart: Heart, scenario: FlowScenario): FlowField {
  const jets: Jet[] = [];
  const jet = (a: V3, b: V3, r0: number, r1: number, speed: number, codes: number) => {
    if (speed < 0.02) return;
    const d = sub(b, a);
    jets.push({ a, b, dir: norm(d), len: Math.hypot(...d), r0, r1, speed, codes });
  };
  const m = heart.leaflets.mitral.center;
  const t = heart.leaflets.tricuspid.center;
  const av = heart.leaflets.aortic.center;
  const pv = heart.leaflets.pulmonic.center;
  const fill = waveE(phase) * 0.85 + waveA(phase) * 0.6;
  const ej = waveEjection(phase);

  jet([m[0] - 0.2, m[1] - 0.4, m[2] - 3], [0.45, -0.25, 5.6], 1.1, 0.95, fill * (scenario === 'ms' ? 2.1 : 1), LV_LA);
  jet([t[0], t[1], t[2] - 2.6], [-3.6, -1.3, 4.6], 1.1, 1.0, fill * 0.62, RV_RA);
  jet([0.3, 0, 5.4], [-0.55, 0.36, heart.zb + 1.4], 1.4, 1.0, ej * 0.55, LV_AO);
  if (scenario === 'lvoto') {
    // gia tốc bắt đầu ngay chỗ lá trước chạm vách, không phải ở van ĐMC
    const dyn = waveDagger(phase);
    jet([-0.35, 0.25, heart.zb + 2.4], av, 0.42, 0.7, dyn * 4.4, LV_AO);
    jet([m[0], m[1], m[2] + 0.8], [m[0] + 0.95, m[1] - 0.62, -1.4], 0.3, 0.45, waveMidLateSystolic(phase) * 5.2, LV_LA);
    jet([m[0] + 0.95, m[1] - 0.62, -1.4], [m[0] + 0.55, m[1] - 0.5, -3.9], 0.45, 0.6, waveMidLateSystolic(phase) * 3.4, LV_LA);
  } else jet([-0.55, 0.36, heart.zb + 1.5], av, 1.0, 0.95, ej * 0.95, LV_AO);
  jet(av, [-1.62, 2.15, -5.9], scenario === 'as' ? 0.5 : 0.95, scenario === 'as' ? 1.3 : 1.2, ej * (scenario === 'as' ? 4.2 : 1.15), LV_AO);
  jet([-1.62, 2.15, -5.9], [-1.15, 2.15, -8.5], 1.2, 1.2, ej * 0.9, AO);
  jet([-1.15, 2.15, -8.5], [0.5, 0.95, -10.1], 1.2, 1.1, ej * 0.85, AO);
  jet([0.5, 0.95, -10.1], [2.6, -0.9, -9.3], 1.1, 1.0, ej * 0.85, AO);
  jet([2.6, -0.9, -9.3], [4.2, -1.9, -5.6], 1.0, 1.0, ej * 0.9, AO);
  jet([4.2, -1.9, -5.6], [3.8, -3.9, -1.4], 1.0, 1.0, ej * 0.85, AO);
  jet([3.8, -3.9, -1.4], [2.7, -8.6, 4.4], 1.0, 1.0, ej * 0.8, AO);
  jet([-3.2, 1.8, 2.4], [-2.75, 2.85, -0.3], 1.0, 1.0, ej * 0.6, RV_PA);
  jet([-2.75, 2.85, -0.3], pv, 1.0, 1.0, ej * 0.75, RV_PA);
  jet(pv, [1.35, 2.5, -4.1], 1.0, 1.1, ej * 0.9, RV_PA);

  // tia hở đặt gần giao tuyến các mặt cắt mỏm để mọi cửa sổ tiêu chuẩn đều cắt qua lõi tia
  if (scenario === 'mr') jet([m[0], m[1], m[2] + 0.9], [0.85, -0.75, -3.9], 0.3, 1.05, waveHoloSystolic(phase) * 4.8, LV_LA);
  if (scenario === 'tr') jet([t[0] + 0.5, t[1] - 0.95, t[2] + 0.8], [-3.05, -2.65, -3.6], 0.3, 1.0, waveHoloSystolic(phase) * 3.2, RV_RA);
  // dòng lệch tâm bám thành bên nhĩ trái: tia mỏng, phần lớn nằm sát thành
  if (scenario === 'mr-ecc') {
    jet([m[0], m[1], m[2] + 0.8], [m[0] + 0.85, m[1] + 0.45, -1.2], 0.28, 0.42, waveHoloSystolic(phase) * 4.8, LV_LA);
    jet([m[0] + 0.85, m[1] + 0.45, -1.2], [m[0] + 0.5, m[1] + 0.25, -3.9], 0.42, 0.55, waveHoloSystolic(phase) * 3.2, LV_LA);
  }
  // lật lá sau: dòng hở đi ngược về phía lá trước, bám thành trước nhĩ trái sát gốc ĐMC
  if (scenario === 'mr-ant') {
    jet([m[0] + 0.25, m[1] - 0.15, m[2] + 0.5], [m[0] - 0.75, m[1] + 0.35, -1.3], 0.32, 0.45, waveHoloSystolic(phase) * 4.9, LV_LA);
    jet([m[0] - 0.75, m[1] + 0.35, -1.3], [m[0] - 0.7, m[1] - 0.35, -4], 0.45, 0.6, waveHoloSystolic(phase) * 3.3, LV_LA);
  }
  // hở ba lá rất nặng: lỗ hở rộng, dòng gần như tầng, vận tốc thấp
  if (scenario === 'tr-wide') jet([t[0] + 0.5, t[1] - 0.95, t[2] + 1], [-3.3, -2.7, -4], 1.05, 1.35, waveHoloSystolic(phase) * 0.8, RV_RA);
  if (scenario === 'ar') jet(av, [0.25, -0.1, 4.6], 0.32, 1.0, waveDiastolicDecay(phase) * 3.9, LV_AO);
  // shunt trái–phải: thông liên thất (toàn tâm thu, vận tốc cao), thông liên nhĩ (vận tốc thấp, cuối tâm thu và tâm trương), ống động mạch (liên tục)
  if (scenario === 'vsd') jet(along(VSD0, VSD1, 0.1), along(VSD0, VSD1, 1.7), 0.3, 0.75, waveHoloSystolic(phase) * 4.6, LV_RV);
  if (scenario === 'asd') jet(along(ASD0, ASD1, -0.2), along(ASD0, ASD1, 1.7), 0.55, 0.9, 0.35 + 0.55 * waveHoloSystolic(phase) + 0.4 * fill, LA_RA);
  if (scenario === 'pda') jet(along(PDA0, PDA1, 0.05), along(PDA0, PDA1, 2.1), 0.26, 0.6, 2.4 + 1.6 * ej, AO_PA);

  return {
    active: jets.length > 0,
    velocityAt(x, y, z, code, out) {
      let vx = 0, vy = 0, vz = 0;
      const mask = 1 << code;
      for (const j of jets) {
        if (!(j.codes & mask)) continue;
        const px = x - j.a[0], py = y - j.a[1], pz = z - j.a[2];
        const s = px * j.dir[0] + py * j.dir[1] + pz * j.dir[2];
        if (s < -0.6 || s > j.len + 0.6) continue;
        const u = Math.min(1, Math.max(0, s / j.len));
        const r = j.r0 + (j.r1 - j.r0) * u;
        const d2 = px * px + py * py + pz * pz - s * s;
        const edge = s < 0 ? 1 + s / 0.6 : s > j.len ? 1 - (s - j.len) / 0.6 : 1;
        // động lượng được bảo toàn gần đúng: tia loe ra thì chậm lại
        const g = j.speed * edge * Math.min(1, (j.r0 / r) ** 1.2) * Math.exp(-d2 / (r * r * 0.62));
        vx += j.dir[0] * g; vy += j.dir[1] * g; vz += j.dir[2] * g;
      }
      out[0] = vx; out[1] = vy; out[2] = vz;
    },
  };
}
