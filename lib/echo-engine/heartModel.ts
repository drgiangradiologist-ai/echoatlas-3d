/**
 * MÔ HÌNH TIM ẨN (implicit / signed-distance) — nguồn hình học DUY NHẤT của ứng dụng.
 *
 *  - Lưới 3D (mesher.ts) trích bề mặt từ các hàm khoảng cách này.
 *  - Ảnh B-mode 2D (sector.ts) lấy mẫu chính các hàm này trên mặt phẳng quét.
 *  → mặt phẳng cắt 3D và ảnh 2D luôn khớp nhau, kể cả với mặt cắt mới thêm vào.
 *
 * Hệ toạ độ tim (cm): x = 3 giờ trên PSAX (thành bên), y = 12 giờ (thành trước), z = về phía mỏm.
 * z = 0 là mặt phẳng vòng van hai lá cuối tâm trương. Mô hình giản lược để DẠY HỌC, không dùng để đo.
 */
import type { HeartState } from './cycle';
import type { V3 } from './vec';

export const Tissue = {
  OUT: 0, LV: 1, RV: 2, LA: 3, RA: 4, AO: 5, PA: 6, VEIN: 7,
  MYO: 8, RVWALL: 9, THIN: 10, VALVE: 11, PAP: 12, PERI: 13, EFFUSION: 14, CALC: 15,
  PLEURAL: 16, THROMBUS: 17, VEGETATION: 18, FLAP: 19,
} as const;
export type TissueCode = (typeof Tissue)[keyof typeof Tissue];
export const isBlood = (c: number) => c >= Tissue.LV && c <= Tissue.VEIN;
export const isFluid = (c: number) => c === Tissue.EFFUSION || c === Tissue.PLEURAL;

/** Biến thể bệnh lý: mọi tham số mặc định = tim bình thường. */
export interface HeartVariant {
  /** cm dày thêm khu trú ở vách (HCM) */
  septalBulge?: number;
  /** cm dày thêm đồng tâm (amyloid, LVH) */
  wallExtra?: number;
  /** cm dịch màng ngoài tim */
  effusion?: number;
  /** hệ số giãn thất phải (1 = bình thường) và mức dẹt vách (0–1) */
  rvScale?: number;
  septalFlatten?: number;
  laScale?: number;
  /** van ĐMC vôi hoá, hạn chế mở */
  avCalcified?: boolean;
  /** hẹp van hai lá hậu thấp, lá van dạng vòm */
  mitralDoming?: boolean;
  /** van hai lá cơ học — gây bóng lưng */
  mechanicalMitral?: boolean;
  /** hệ số co bóp (1 = bình thường) */
  contractility?: number;
  /** 0–1: lá trước van hai lá bị kéo về vách giữa và cuối tâm thu */
  sam?: number;
  /** cm dày thêm ở nửa mỏm (HCM thể mỏm) */
  apicalExtra?: number;
  /** hệ số vận động dọc của vòng van (1 = bình thường); thấp khi amyloid */
  longitudinal?: number;
  /** cm dày thêm của thành tự do RV */
  rvWallExtra?: number;
  /** 0–1: thành tự do RV kém co, mỏm RV vẫn co (dấu McConnell khi gần 1) */
  rvAkinesis?: number;
  /** 'systole': quá tải áp lực; 'diastole': quá tải thể tích; mặc định dẹt cả hai thì */
  flattenIn?: 'systole' | 'diastole';
  raScale?: number;
  ivcScale?: number;
  /** 0–1: lõm thành tự do RV đầu tâm trương, lõm thành RA cuối tâm trương */
  rvCollapse?: number;
  raCollapse?: number;
  /** 0–1: dịch dồn ra sau theo trọng lực (lượng ít, nằm ngửa) */
  effusionPosterior?: number;
  /** cm mỡ thượng tâm mạc ở mặt trước RV */
  fatPad?: number;
  /** cm dịch màng phổi trái, nằm sau ĐMC xuống */
  pleural?: number;
  /** cm dày thêm của màng ngoài tim */
  periThick?: number;
  /** 0–1: vách liên thất dội đầu tâm trương */
  septalBounce?: number;
  /** huyết khối di động trong tim phải */
  clot?: boolean;
  /**
   * Hệ số vận động của 17 vùng LV theo thứ tự AHA (phần tử 0 = vùng 1):
   * 1 bình thường, > 1 tăng động, 0,3 giảm động, 0 vô động, < 0 loạn động.
   */
  segments?: readonly number[];
  /** cm giãn thêm của buồng LV */
  lvDilate?: number;
  /** lỗ thông: liên thất quanh màng, liên nhĩ lỗ thứ phát, còn ống động mạch (cm đường kính) */
  vsd?: number;
  asd?: number;
  pda?: number;
  /** huyết khối ở đáy tiểu nhĩ trái */
  laaThrombus?: boolean;
  /** sùi di động: mặt nhĩ của van hai lá, hoặc mặt thất của van ĐMC */
  vegetation?: 'mitral' | 'aortic';
  /** 0–1: đoạn P2 đứt dây chằng, lật vào nhĩ trái trong tâm thu */
  flail?: number;
  /** vạt bóc tách ĐMC: 'A' từ ĐMC lên, 'B' chỉ từ sau ĐM dưới đòn trái */
  dissection?: 'A' | 'B';
}

/** Góc tâm (độ, ngược chiều kim đồng hồ trên PSAX) của 6 vùng đáy/giữa và 4 vùng mỏm theo thứ tự đánh số AHA. */
export const RING6 = [90, 150, 210, 270, 330, 30] as const;
export const RING4 = [90, 180, 270, 0] as const;
/** Ranh giới đáy | giữa | mỏm | đỉnh mỏm trên trục z (cm, cuối tâm trương). */
export const SEGMENT_LEVELS = [2.7, 5.3, 7.5] as const;

export const BASE_DESCENT = 1.25;

// Mốc cố định của mạch máu lớn
const HOLD = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const PA1: V3 = [1.35, 2.5, -4.1], PA2: V3 = [1.3, 0.95, -5.85], PA3: V3 = [-1.5, -0.85, -6.25];
const RPA: V3 = [-4.8, -1.6, -6.6], LPA: V3 = [4.4, -0.9, -6.5];
const IVC0: V3 = [-4.2, -2.6, -2.2], IVC1: V3 = [-4.5, -10.5, 1.0];
const HV0: V3 = [-4.45, -7.6, -0.2], HV1: V3 = [-6.6, -10.2, 3.2];
const SVC0: V3 = [-4.1, -1.2, -3.8], SVC1: V3 = [-4.2, 1.4, -10.5];
const LPV0: V3 = [1.6, -1.4, -3.5], LPV1: V3 = [4.8, -0.1, -4.7];
const RPV0: V3 = [-0.8, -2.0, -3.4], RPV1: V3 = [-2.6, -4.6, -4.8];
/** Tiểu nhĩ trái: cổ, thân, đáy, thuỳ phụ. Nằm trước–bên, giữa tĩnh mạch phổi trái trên và thân động mạch phổi. */
export const LAA: readonly V3[] = [[1.5, -0.1, -2.6], [2.6, 0.75, -3.0], [3.05, 1.85, -2.75], [2.75, 2.6, -2.05]];
const LAA_R = [0.66, 0.6, 0.42] as const;
const BCA0: V3 = [-0.6, 1.8, -9.4], BCA1: V3 = [-1.5, 2.3, -13.2];
const LCC0: V3 = [0.6, 0.9, -10.2], LCC1: V3 = [0.4, 1.2, -13.5];
const LSA0: V3 = [1.9, -0.4, -9.9], LSA1: V3 = [2.2, -0.2, -13.4];
const MB0: V3 = [-2.7, -1.0, 5.1], MB1: V3 = [-5.0, -2.3, 4.5];
const TV_DESCENT = 2.0;
/** Đường đi của lỗ thông: đầu 0 nằm ở buồng áp lực cao. */
export const VSD0: V3 = [-1.0, 0.45, 1.5], VSD1: V3 = [-3.0, 1.65, 1.6];
export const ASD0: V3 = [-0.9, -1.3, -1.9], ASD1: V3 = [-3.0, -2.35, -1.8];
/** Đầu phía nhĩ trái của lỗ: kéo dài qua hết thành nhĩ. */
const ASD_LA: V3 = [-0.15, -0.92, -1.94];
export const PDA0: V3 = [3.1, -1.05, -8.1], PDA1: V3 = [1.75, 0.55, -6.1];

const ell = (x: number, y: number, z: number, a: number, b: number, c: number) => {
  const X = x / a, Y = y / b, Z = z / c;
  const k0 = Math.sqrt(X * X + Y * Y + Z * Z);
  const u = X / a, v = Y / b, w = Z / c;
  const k1 = Math.sqrt(u * u + v * v + w * w);
  return k1 < 1e-9 ? -Math.min(a, b, c) : (k0 * (k0 - 1)) / k1;
};

const seg = (x: number, y: number, z: number, a: V3, b: V3) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
  const px = x - a[0], py = y - a[1], pz = z - a[2];
  let t = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = px - bx * t, dy = py - by * t, dz = pz - bz * t;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
};

const seg2 = (r: number, h: number, r0: number, h0: number, r1: number, h1: number) => {
  const br = r1 - r0, bh = h1 - h0;
  let t = ((r - r0) * br + (h - h0) * bh) / (br * br + bh * bh || 1);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dr = r - r0 - br * t, dh = h - h0 - bh * t;
  return Math.sqrt(dr * dr + dh * dh);
};

const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);

/** Nhớ kết quả của điểm vừa tính — classify() gọi cùng một hàm nhiều lần cho mỗi điểm ảnh. */
const memo = (f: (x: number, y: number, z: number) => number) => {
  let X = NaN, Y = NaN, Z = NaN, D = 0;
  return (x: number, y: number, z: number) => {
    if (x === X && y === Y && z === Z) return D;
    X = x; Y = y; Z = z;
    return (D = f(x, y, z));
  };
};

/** Profil lá van: từ vòng van (rho0, h0) tới bờ tự do (rho1, h1). */
export interface LeafletProfile {
  center: V3;
  /** +1: lá van hướng về mỏm (van nhĩ–thất); −1: hướng ra gốc động mạch (van tổ chim) */
  dir: 1 | -1;
  annulus: number;
  edgeRho: number;
  edgeH: number;
  thickness: number;
  /** 0–1: phần bờ tự do lá trước bị kéo về phía vách (chỉ van hai lá) */
  sam?: number;
}

export type StructureId = 'lvOuter' | 'lvInner' | 'rvOuter' | 'rvInner' | 'la' | 'ra' | 'aorta' | 'pa' | 'veins';

export interface Heart {
  state: HeartState;
  variant: HeartVariant;
  zb: number;
  zt: number;
  sd: Record<StructureId, (x: number, y: number, z: number) => number>;
  epicardium: (x: number, y: number, z: number) => number;
  leaflets: { mitral: LeafletProfile; tricuspid: LeafletProfile; aortic: LeafletProfile; pulmonic: LeafletProfile };
  /** Ghi độ phản âm vào out[0], trả về mã mô. */
  classify: (x: number, y: number, z: number, out: Float32Array) => number;
}

/** Hệ số vận động tại một điểm, chuyển mềm giữa hai vùng kề nhau như cơ thật (vùng lành kéo theo vùng rìa). */
export function segmentField(seg17: readonly number[]) {
  // giá trị mỗi vùng giữ nguyên ở giữa vùng, chuyển dần về phía rìa
  const ease = (u: number) => HOLD((u - 0.15) / 0.7);
  const ring = (vals: number[], centers: readonly number[], deg: number) => {
    const step = 360 / centers.length;
    let i0 = 0, best = 999;
    for (let i = 0; i < centers.length; i++) {
      const d = (((deg - centers[i]) % 360) + 360) % 360;
      if (d < best) { best = d; i0 = i; }
    }
    const next = centers.findIndex((c) => (((c - centers[i0] - step) % 360) + 360) % 360 < 1);
    const t = ease(best / step);
    return vals[i0] * (1 - t) + vals[next] * t;
  };
  const b = seg17.slice(0, 6), m = seg17.slice(6, 12), a = seg17.slice(12, 16), cap = seg17[16] ?? 1;
  const aMean = (a[0] + a[1] + a[2] + a[3]) / 4;
  const [z1, z2, z3] = SEGMENT_LEVELS;
  const mix = (z: number, at: number) => HOLD((z - at + 0.9) / 1.8);
  return (x: number, y: number, z: number) => {
    const deg = (Math.atan2(y, x) * 180) / Math.PI;
    const w1 = mix(z, z1), w2 = mix(z, z2), w3 = mix(z, z3);
    let k = 0;
    if (w1 < 1) k += (1 - w1) * ring(b, RING6, deg);
    if (w1 > 0 && w2 < 1) k += w1 * (1 - w2) * ring(m, RING6, deg);
    if (w2 > 0) {
      const near = HOLD(Math.hypot(x, y) / 0.9);
      k += w2 * ((1 - w3) * (aMean + (ring(a, RING4, deg) - aMean) * near) + w3 * cap);
    }
    return k;
  };
}

export function makeHeart(state: HeartState, variant: HeartVariant = {}): Heart {
  const segs = variant.segments?.length === 17 && variant.segments.some((k) => k !== 1) ? variant.segments : undefined;
  const contractility = variant.contractility ?? 1;
  // khi có rối loạn vận động vùng, vòng van và cơ nhú dùng độ co trung bình của các vùng
  const v = state.v * contractility * (segs ? 0.35 + 0.65 * (segs.reduce((a, k) => a + k, 0) / 17) : 1);
  const wallExtra = variant.wallExtra ?? 0;
  const bulge = variant.septalBulge ?? 0;
  const eff = variant.effusion ?? 0;
  const rvS = variant.rvScale ?? 1;
  const flat = variant.septalFlatten ?? 0;
  const laS = variant.laScale ?? 1;
  const rvW = 0.36 + (variant.rvWallExtra ?? 0);
  const ak = variant.rvAkinesis ?? 0;
  const apx = variant.apicalExtra ?? 0;
  const bounce = (variant.septalBounce ?? 0) * (state.bounce ?? 0);
  const rvIn = (variant.rvCollapse ?? 0) * (state.rvIn ?? 0);
  const raIn = (variant.raCollapse ?? 0) * (state.raIn ?? 0);

  const zb = BASE_DESCENT * v * (variant.longitudinal ?? 1);
  const zt = 0.35 + TV_DESCENT * v * (variant.longitudinal ?? 1) * (1 - 0.6 * ak);

  // --- Thất trái ---------------------------------------------------------
  const lvWide = variant.lvDilate ?? 0;
  const lvA = 2.35 + lvWide - 0.78 * v - wallExtra * 0.45;
  const lvCz = 2.2 + 1.05 * v;
  const lvC = 6.0 + lvWide * 0.5 - 1.15 * v - wallExtra * 0.35;
  const wall = 0.88 + 0.44 * v + wallExtra;
  const oA = lvA + wall;
  const oC = lvC + 0.62 + 0.2 * v + wallExtra * 0.6;
  // mức dẹt tính theo bán kính hiện tại để vách vẫn dẹt ở cuối tâm thu khi quá tải áp lực
  const flatNow = Math.min(0.95, flat * (variant.flattenIn === 'diastole' ? 1 - v : variant.flattenIn === 'systole' ? 0.45 + 0.55 * v : 1) + 0.62 * bounce);
  const flatIn = lvA * (1 - 0.574 * flatNow);

  const AVc: V3 = [-1.3, 0.78, zb * 0.95 - 0.75];
  const lvotA: V3 = [-0.55 + bulge * 0.22, 0.36 - bulge * 0.12, zb + 1.7 - bulge * 0.75];
  const lvotR = 1.0 - bulge * 0.24;

  const lvBulge = (x: number, y: number, z: number) =>
    ell(x + 2.55 - 0.3 * v, y - 0.2, z - 2.7 - v * 0.6, 0.75 + bulge, 1.9, 2.3);

  const field = segs && segmentField(segs);
  const vAt = field && memo((x, y, z) => state.v * contractility * field(x, y, z));
  /** elip của LV tại một điểm; khi có vùng yếu thì mỗi hướng có độ co riêng */
  const lvEll = (x: number, y: number, z: number, outer: boolean) => {
    const q = vAt ? vAt(x, y, z) : v;
    if (q === v) return outer ? ell(x, y, z - lvCz, oA, oA, oC) : ell(x, y, z - lvCz, lvA, lvA, lvC);
    // chiều dọc theo độ co chung để mỏm không bị gãy; chỉ bán kính và độ dày thành đổi theo vùng
    const a = lvA - 0.78 * (q - v), w = Math.max(0.55, wall + 0.44 * (q - v));
    return outer ? ell(x, y, z - lvCz, a + w, a + w, lvC + 0.62 + 0.2 * q + wallExtra * 0.6) : ell(x, y, z - lvCz, a, a, lvC);
  };

  const lvInner = (x: number, y: number, z: number) => {
    let d = smax(lvEll(x, y, z, false), zb - z, 0.35);
    if (flatNow > 0) d = smax(d, -(x * 0.94 + y * 0.34) - flatIn, 0.5);
    if (apx > 0) d += apx * HOLD((z - 3.2) / 3);
    if (bulge > 0) d = smax(d, -lvBulge(x, y, z), 0.4);
    return smin(d, seg(x, y, z, lvotA, AVc) - lvotR, 0.3);
  };
  const lvOuter = memo((x, y, z) => {
    let d = smax(lvEll(x, y, z, true), zb - 0.4 - z, 0.5);
    if (flatNow > 0) d = smax(d, -(x * 0.94 + y * 0.34) - flatIn - wall, 0.6);
    return d;
  });

  // --- Thất phải ---------------------------------------------------------
  const rk = (1 - 0.17 * v * (1 - ak)) * rvS;
  const rvShift = 0.28 * v - (rvS - 1) * 0.9;
  const PVc: V3 = [0.62, 3.35, -1.5 + 0.8 * v];
  const rvotA: V3 = [-3.3 + rvShift, 1.7, 1.6 + 0.6 * v];
  const rvotB: V3 = [-2.75 + rvShift * 0.6, 2.85, -0.35 + 0.8 * v];
  const rvotR = 1.22 * (1 - 0.16 * v);
  const rvInner = memo((x, y, z) => {
    const inlet = ell(x + 3.25 - rvShift, y + 0.75, z - 1.9 - 0.6 * v, 2.7 * rk, 2.9 * rk, 4.9 - 0.6 * v);
    const body = ell(x + 2.3 - rvShift, y - 1.65, z - 2.2 - 0.6 * v, 2.65 * rk, 2.55 * rk, 4.3 - 0.5 * v);
    let d = smax(smin(inlet, body, 0.9), zt - z, 0.4);
    if (ak > 0) d += ak * 0.75 * v * HOLD((z - 3.4) / 1.8);
    d = smin(d, Math.min(seg(x, y, z, rvotA, rvotB), seg(x, y, z, rvotB, PVc)) - rvotR, 0.7);
    // chèn ép: thành trước và thành tự do bị đẩy lõm vào trong
    if (rvIn > 0.02) d = smax(d, -ell(x + 6.1 - 0.1 * rvIn, y - 2.6, z - 1.5, 2.6 * rvIn, 3.4 * rvIn, 2.7 * rvIn), 0.45);
    d = smax(d, -lvOuter(x, y, z), 0.25);
    return smax(d, 0.22 - aortaRoot(x, y, z), 0.2);
  });
  const rvOuter = (x: number, y: number, z: number) => rvInner(x, y, z) - rvW;

  // --- Gốc và quai ĐMC ---------------------------------------------------
  const sinus: V3 = [-1.36, 0.86, zb * 0.9 - 1.95];
  const ao: V3[] = [
    [-1.4, 1.0, zb * 0.7 - 2.9], [-1.62, 2.15, -5.9], [-1.15, 2.15, -8.5], [0.5, 0.95, -10.1],
    [2.6, -0.9, -9.3], [4.2, -1.9, -5.6], [3.8, -3.9, -1.4], [2.7, -8.6, 4.4],
  ];
  const aoR = [1.36, 1.42, 1.34, 1.25, 1.16, 1.12, 1.08];
  const aortaRoot = memo((x, y, z) =>
    Math.min(
      smin(ell(x - sinus[0], y - sinus[1], z - sinus[2], 1.62, 1.62, 1.25), seg(x, y, z, ao[0], ao[1]) - 1.36, 0.3),
      seg(x, y, z, AVc, sinus) - 1.02,
    ));
  /** khoảng cách tới vạt bóc tách: mặt phẳng dọc theo trục ĐMC, lệch khỏi tâm, phồng về phía lòng giả trong tâm thu */
  const flapFrom = variant.dissection === 'A' ? 0 : 4;
  const flapDist = (x: number, y: number, z: number) => {
    let best = 9, d = 9;
    for (let i = flapFrom; i < 7; i++) {
      const a = ao[i], b = ao[i + 1];
      const q = seg(x, y, z, a, b) - aoR[i];
      if (q >= best) continue;
      best = q;
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      // pháp tuyến của vạt: vuông góc với trục mạch, hướng gần như không đổi dọc ĐMC
      const k = (0.55 * ux + 0.8 * uy + 0.2 * uz) / (ux * ux + uy * uy + uz * uz);
      let nx = 0.55 - k * ux, ny = 0.8 - k * uy, nz = 0.2 - k * uz;
      const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const off = 0.12 + 0.34 * Math.min(1, state.sl * 1.4);
      d = Math.abs((x - a[0]) * nx + (y - a[1]) * ny + (z - a[2]) * nz - off) - 0.075;
    }
    return d;
  };
  const aorta = (x: number, y: number, z: number) => {
    let d = aortaRoot(x, y, z);
    if (z < -4.5 || x > 1.2) for (let i = 1; i < 7; i++) d = smin(d, seg(x, y, z, ao[i], ao[i + 1]) - aoR[i], 0.5);
    if (z < -9) {
      d = Math.min(d, seg(x, y, z, BCA0, BCA1) - 0.62, seg(x, y, z, LCC0, LCC1) - 0.46, seg(x, y, z, LSA0, LSA1) - 0.48);
    }
    return d;
  };

  // --- Động mạch phổi ----------------------------------------------------
  const pa = (x: number, y: number, z: number) =>
    Math.min(
      seg(x, y, z, PVc, PA1) - 1.18,
      seg(x, y, z, PA1, PA2) - 1.15,
      seg(x, y, z, PA2, PA3) - 0.86,
      seg(x, y, z, PA3, RPA) - 0.8,
      seg(x, y, z, PA2, LPA) - 0.82,
    );

  // --- Tâm nhĩ -----------------------------------------------------------
  const Mc: V3 = [0.72, -0.42, zb];
  const Tc: V3 = [-4.25, -1.9, zt];
  const laK = (0.86 + 0.16 * v) * laS;
  const laaK = 1 - 0.1 * (1 - v);
  const laaDist = (x: number, y: number, z: number) =>
    Math.min(seg(x, y, z, LAA[0], LAA[1]) - LAA_R[0] * laaK, seg(x, y, z, LAA[1], LAA[2]) - LAA_R[1] * laaK, seg(x, y, z, LAA[2], LAA[3]) - LAA_R[2] * laaK);
  const laRoof = -4.7 - (laS - 1) * 3;
  const laFloor = zb + 0.15;
  const la = memo((x, y, z) => {
    let d = ell(x - 0.35, y + 1.0, z - (laFloor + laRoof) / 2, 2.2 * laK, 2.0 * laK, (laFloor - laRoof) / 2);
    d = smin(d, seg(x, y, z, Mc, [0.45, -0.8, zb - 1.6]) - 1.42, 0.5);
    if (x > 0.8 && z > -4.6 && z < -0.8) d = smin(d, laaDist(x, y, z), 0.25);
    return smax(d, 0.28 - aortaRoot(x, y, z), 0.25);
  });
  const raFloor = zt + 0.12;
  const raK = (0.88 + 0.14 * v) * (1 + (rvS - 1) * 0.6) * (variant.raScale ?? 1);
  const ivcR = 0.92 * (variant.ivcScale ?? 1), hvR = 0.36 * (1 + ((variant.ivcScale ?? 1) - 1) * 1.3);
  const ra = memo((x, y, z) => {
    let d = ell(x + 4.15, y + 1.9, z - (raFloor - 4.5) / 2, 2.25 * raK, 2.15 * raK, (raFloor + 4.5) / 2);
    d = smin(d, seg(x, y, z, Tc, [-4.2, -1.9, zt - 1.6]) - 1.45, 0.5);
    if (raIn > 0.02) d = smax(d, -ell(x + 7.3, y + 1.6, z + 2.0, 2.3 * raIn, 2.6 * raIn, 2.0 * raIn), 0.4);
    d = smax(d, 0.24 - la(x, y, z), 0.2);
    return smax(d, 0.28 - aortaRoot(x, y, z), 0.2);
  });
  const veins = (x: number, y: number, z: number) =>
    Math.min(
      seg(x, y, z, IVC0, IVC1) - ivcR,
      seg(x, y, z, HV0, HV1) - hvR,
      seg(x, y, z, SVC0, SVC1) - 0.84,
      seg(x, y, z, LPV0, LPV1) - 0.5,
      seg(x, y, z, RPV0, RPV1) - 0.5,
    );

  // --- Van ---------------------------------------------------------------
  const domed = variant.mitralDoming ? 1 : 0;
  const o = state.mv;
  // SAM: bắt đầu khi thất đã co một phần, buông ra lúc van ĐMC đóng
  const sam = (variant.sam ?? 0) * HOLD((v - 0.22) / 0.4) * Math.min(1, state.sl * 2.2);
  const mitral: LeafletProfile = {
    sam,
    center: Mc, dir: 1, annulus: 1.5,
    edgeRho: 0.05 + (domed ? 0.32 : 1.02) * o,
    edgeH: 0.75 + (domed ? 0.95 : 1.05) * o,
    thickness: domed ? 0.15 : 0.075,
  };
  const tricuspid: LeafletProfile = {
    center: Tc, dir: 1, annulus: 1.5, edgeRho: 0.05 + 1.0 * o, edgeH: 0.65 + 0.95 * o, thickness: 0.07,
  };
  const s = state.sl * (variant.avCalcified ? 0.36 : 1);
  const aortic: LeafletProfile = {
    center: AVc, dir: -1, annulus: 1.0, edgeRho: 0.04 + 0.82 * s, edgeH: 0.5 + 0.55 * s,
    thickness: variant.avCalcified ? 0.2 : 0.07,
  };
  const pulmonic: LeafletProfile = {
    center: PVc, dir: -1, annulus: 1.15, edgeRho: 0.04 + 0.95 * state.sl, edgeH: 0.45 + 0.55 * state.sl, thickness: 0.06,
  };

  const flail = (variant.flail ?? 0) * (1 - Math.min(1, o * 4)) * HOLD((state.v - 0.03) / 0.12);
  const closedY = state.sl < 0.35;
  const mvDist = (x: number, y: number, z: number) => {
    const h = z - Mc[2];
    if (h < (flail > 0.05 ? -1.5 : -0.4) || h > 2.4) return 9;
    const drift = 0.32 * (h / mitral.edgeH);
    const dx = x - Mc[0] - 0.87 * drift, dy = y - Mc[1] + 0.5 * drift;
    const q = dx * 0.87 - dy * 0.5;
    const c = (dx * 0.5 + dy * 0.87) / 1.2;
    let d = seg2(Math.sqrt(q * q + c * c), h, 1.5, 0, mitral.edgeRho, mitral.edgeH) - mitral.thickness;
    if (flail > 0.05) {
      const p = (x - Mc[0]) * 0.87 - (y - Mc[1]) * 0.5, side = Math.abs((x - Mc[0]) * 0.5 + (y - Mc[1]) * 0.87);
      if (side < 0.8 && p > 0) {
        const bow = Math.min(seg2(p, h, 1.5, 0, 0.75, -0.42 * flail), seg2(p, h, 0.75, -0.42 * flail, 0.12, -1.05 * flail));
        d = Math.max(bow - 0.09, side - 0.75);
      }
    }
    if (sam > 0.05) {
      const p = (x - Mc[0]) * 0.87 - (y - Mc[1]) * 0.5;
      const bend = Math.min(seg2(p, h, -0.35, 0.5, -0.35 - 0.7 * sam, 0.75 + 0.7 * sam), seg2(p, h, -0.35 - 0.7 * sam, 0.75 + 0.7 * sam, -0.35 - 1.25 * sam, 0.75 + 0.95 * sam));
      d = Math.min(d, Math.max(bend - 0.1, Math.abs(c) - 0.75));
    }
    return d;
  };
  const tvDist = (x: number, y: number, z: number) => {
    const h = z - Tc[2];
    if (h < -0.4 || h > 2.2) return 9;
    return seg2(Math.sqrt((x - Tc[0]) ** 2 + (y - Tc[1]) ** 2), h, 1.5, 0, tricuspid.edgeRho, tricuspid.edgeH) - tricuspid.thickness;
  };
  const cuspDist = (p: LeafletProfile, x: number, y: number, z: number, axX: number, axY: number, rot: number) => {
    const h = -(z - p.center[2]);
    if (h < -0.4 || h > 1.6) return 9;
    const dx = x - p.center[0] - axX * h, dy = y - p.center[1] - axY * h;
    const rho = Math.sqrt(dx * dx + dy * dy);
    let d = seg2(rho, h, p.annulus, 0, p.edgeRho, p.edgeH) - p.thickness;
    if (closedY && rho < p.annulus + 0.1) {
      for (let k = 0; k < 3; k++) {
        const a = rot + (k * 2 * Math.PI) / 3;
        const cx = Math.cos(a), cy = Math.sin(a);
        if (dx * cx + dy * cy > 0) {
          const perp = Math.abs(dx * cy - dy * cx) - p.thickness * 0.8;
          d = Math.min(d, Math.max(perp, Math.abs(h - 0.55) - 0.35));
        }
      }
    }
    return d;
  };

  // chân cơ nhú bám theo thành tim ngay tại chỗ nó gắn vào
  const rAt = (cx: number, cy: number) => (field ? lvA - 0.78 * (state.v * contractility * field(cx * 2, cy * 2, 4.4) - v) : lvA);
  const rPA = rAt(0.966, -0.259), rPP = rAt(-0.574, -0.819);
  const pmA: [V3, V3] = [
    [0.95 * rPA * 0.966, -0.95 * rPA * 0.259, 5.3 + 0.25 * v],
    [(rPA - 0.34 * lvA) * 0.966, -(rPA - 0.34 * lvA) * 0.259, 3.7 + 0.5 * v],
  ];
  const pmP: [V3, V3] = [
    [-0.95 * rPP * 0.574, -0.95 * rPP * 0.819, 5.2 + 0.25 * v],
    [-(rPP - 0.34 * lvA) * 0.574, -(rPP - 0.34 * lvA) * 0.819, 3.6 + 0.5 * v],
  ];
  const papR = 0.4 + 0.06 * v + wallExtra * 0.15;

  // huyết khối dạng thừng, trôi qua van ba lá theo chu chuyển
  const clotD = (x: number, y: number, z: number) => {
    const s = zt - 1.1 + 1.9 * o;
    const w = 0.22 * Math.sin(z * 2.6 + o * 2);
    return Math.min(
      seg(x + w, y, z, [Tc[0] - 0.55, Tc[1] - 0.95, s - 1.3], [Tc[0] + 0.15, Tc[1] - 0.85, s + 0.1]),
      seg(x + w, y, z, [Tc[0] + 0.15, Tc[1] - 0.85, s + 0.1], [Tc[0] - 0.35, Tc[1] - 0.8, s + 1.4]),
    ) - 0.33;
  };

  // sùi: bám gần bờ tự do, chạy theo lá van; mặt nhĩ của van hai lá hoặc mặt thất của van ĐMC
  const vegAt: V3 | undefined = variant.vegetation === 'mitral'
    ? [Mc[0] - 0.87 * mitral.edgeRho * 0.85, Mc[1] + 0.5 * mitral.edgeRho * 0.85, Mc[2] + mitral.edgeH - 0.5 - 0.25 * (1 - o)]
    : variant.vegetation === 'aortic' ? [AVc[0] + 0.12, AVc[1] - 0.1, AVc[2] + 0.38 - 1.35 * state.sl] : undefined;
  const vegD = (x: number, y: number, z: number) => vegAt ? ell(x - vegAt[0], y - vegAt[1], z - vegAt[2], 0.36, 0.34, 0.5) + 0.05 * Math.sin(x * 11) * Math.cos(z * 9 + y * 7) : 9;

  const chambers = (x: number, y: number, z: number) =>
    Math.min(lvOuter(x, y, z), rvOuter(x, y, z), la(x, y, z) - 0.2, ra(x, y, z) - 0.2);

  const effPost = variant.effusionPosterior ?? 0, fatPad = variant.fatPad ?? 0, periThick = variant.periThick ?? 0, pleural = variant.pleural ?? 0;
  const classify = (x: number, y: number, z: number, out: Float32Array): number => {
    if (vegAt && vegD(x, y, z) < 0) { out[0] = 0.6; return Tissue.VEGETATION; }
    // 1. Van
    const mvd = mvDist(x, y, z);
    if (variant.mechanicalMitral) {
      const h = z - Mc[2];
      const rho = Math.hypot(x - Mc[0], y - Mc[1]);
      if (Math.abs(h - 0.1) < 0.2 && rho > 1.05 && rho < 1.6) { out[0] = 1.5; return Tissue.CALC; }
      const tilt = 0.25 + 1.15 * o;
      const q = Math.abs((x - Mc[0]) * 0.87 - (y - Mc[1]) * 0.5);
      if (rho < 1.1 && Math.abs((q - 0.35) * Math.sin(tilt) - (h - 0.1) * Math.cos(tilt)) < 0.09 && Math.abs(h - 0.1) < 0.95) {
        out[0] = 1.6; return Tissue.CALC;
      }
    } else if (mvd < 0) { out[0] = domed ? 1.05 : 0.82; return Tissue.VALVE; }
    if (tvDist(x, y, z) < 0) { out[0] = 0.72; return Tissue.VALVE; }
    if (cuspDist(aortic, x, y, z, -0.05, 0.05, 1.75) < 0) {
      out[0] = variant.avCalcified ? 1.5 : 0.8;
      return variant.avCalcified ? Tissue.CALC : Tissue.VALVE;
    }
    if (cuspDist(pulmonic, x, y, z, 0.25, -0.28, 0.6) < 0) { out[0] = 0.62; return Tissue.VALVE; }

    if (variant.clot && clotD(x, y, z) < 0 && (rvInner(x, y, z) < 0 || ra(x, y, z) < 0)) { out[0] = 0.52; return Tissue.THROMBUS; }

    // 2. Buồng máu
    const lvi = lvInner(x, y, z);
    if (lvi < 0) {
      if (seg(x, y, z, pmA[0], pmA[1]) < papR || seg(x, y, z, pmP[0], pmP[1]) < papR) { out[0] = 0.5; return Tissue.PAP; }
      out[0] = 0.012;
      return Tissue.LV;
    }
    const rvi = rvInner(x, y, z);
    if (rvi < 0) {
      if (seg(x, y, z, MB0, MB1) < 0.19) { out[0] = 0.5; return Tissue.PAP; }
      out[0] = 0.012;
      return Tissue.RV;
    }
    const lad = la(x, y, z);
    if (lad < 0) {
      if (x > 1.9 && y > 0.1 && z < -1.2) {
        if (variant.laaThrombus && ell(x - LAA[2][0] + 0.15, y - LAA[2][1] + 0.12, z - LAA[2][2] + 0.02, 0.62, 0.72, 0.6) < 0) { out[0] = 0.5; return Tissue.THROMBUS; }
        // cơ lược: gờ mảnh bám thành, không phải huyết khối
        if (lad > -0.17 && Math.sin(x * 5.2 + y * 6.5) > 0.72) { out[0] = 0.45; return Tissue.PAP; }
      }
      out[0] = 0.012;
      return Tissue.LA;
    }
    const rad = ra(x, y, z);
    if (rad < 0) { out[0] = 0.012; return Tissue.RA; }
    const aod = aorta(x, y, z);
    if (aod < 0) {
      if (variant.dissection && flapDist(x, y, z) < 0) { out[0] = 0.85; return Tissue.FLAP; }
      out[0] = 0.012;
      return Tissue.AO;
    }
    const pad = pa(x, y, z);
    if (pad < 0) { out[0] = 0.012; return Tissue.PA; }
    const vd = veins(x, y, z);
    if (vd < 0) { out[0] = 0.012; return Tissue.VEIN; }
    // lỗ thông chỉ khoét phần thành ngăn giữa hai buồng
    if (variant.vsd && seg(x, y, z, VSD0, VSD1) < variant.vsd / 2) { out[0] = 0.012; return Tissue.LV; }
    if (variant.asd && seg(x, y, z, ASD_LA, ASD1) < variant.asd / 2) { out[0] = 0.012; return Tissue.LA; }
    if (variant.pda && seg(x, y, z, PDA0, PDA1) < variant.pda / 2) { out[0] = 0.012; return Tissue.AO; }

    // 3. Thành
    const lvo = lvOuter(x, y, z);
    if (lvo < 0) {
      const mid = lvi / (lvi - lvo || 1);
      out[0] = 0.36 + 0.1 * Math.sin(mid * Math.PI) + (lvi < 0.12 ? 0.22 : 0);
      return Tissue.MYO;
    }
    if (rvi < rvW) { out[0] = 0.46; return Tissue.RVWALL; }
    if (lad < 0.2 || rad < 0.2) { out[0] = 0.5; return Tissue.THIN; }
    if (aod < 0.18 || pad < 0.15 || vd < 0.13) { out[0] = 0.66; return Tissue.THIN; }

    // 4. Màng ngoài tim và mô quanh tim
    const epi = Math.min(lvo, rvi - rvW, lad - 0.2, rad - 0.2);
    const back = x * 0.866 - y * 0.5;
    if (z > -4) {
      const e = eff > 0 && effPost > 0 ? eff * (1 - effPost * (1 - HOLD((back + 0.6) / 3))) : eff;
      if (e > 0.02 && epi < e) { out[0] = 0.012; return Tissue.EFFUSION; }
      const fat = fatPad > 0 ? fatPad * HOLD((-back - 1) / 2) : 0;
      if (epi < fat) { out[0] = 0.2 + 0.05 * Math.sin(x * 9 + z * 7); return Tissue.RVWALL; }
      if (epi < e + fat + 0.17 + periThick) { out[0] = periThick > 0.1 ? 1.35 : 0.95; return Tissue.PERI; }
    }
    if (pleural > 0 && z > -6.5 && z < 6.5) {
      // dịch màng phổi: áp mặt sau màng tim nhưng khi tới ĐMC xuống thì đi vòng ra phía sau mạch
      const near = 2.6 + 2.2 * HOLD((-z - 0.2) / 1.8), far = 5.3 + pleural;
      if (back > near && back < far) { out[0] = 0.012; return Tissue.PLEURAL; }
      if (back >= far && back < far + 0.22) { out[0] = 1.5; return Tissue.THIN; }
    }
    // mỡ/mô liên kết giữa các buồng
    out[0] = 0.16 + 0.16 * Math.exp(-epi * 1.1);
    return Tissue.OUT;
  };

  return {
    state, variant, zb, zt,
    sd: { lvOuter, lvInner, rvOuter, rvInner, la, ra, aorta, pa, veins },
    epicardium: chambers,
    leaflets: { mitral, tricuspid, aortic, pulmonic },
    classify,
  };
}

/** Ma trận tim → cơ thể: cột trái (L), lên trên (S), ra trước (A). */
export const BODY_LEFT: V3 = [0.853, 0.251, 0.458];
export const BODY_SUPERIOR: V3 = [0.2, 0.653, -0.731];
export const BODY_ANTERIOR: V3 = [-0.482, 0.715, 0.507];
