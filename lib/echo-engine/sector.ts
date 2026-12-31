/**
 * Mô phỏng ảnh hình quạt theo đúng trình tự máy siêu âm:
 *   lấy mẫu theo chùm tia (toạ độ cực) → phản xạ gương + suy giảm + bóng lưng → speckle → nén log → scan-convert.
 * Nhờ làm việc trong miền chùm tia nên bóng lưng, đa phản xạ, gain… xuất hiện tự nhiên như trên máy thật.
 */
import { heartStateAt } from './cycle';
import { makeFlow, type FlowScenario } from './flow';
import { isBlood, isFluid, makeHeart, Tissue, type HeartVariant } from './heartModel';
import type { ScanPlane } from './scanPlane';

export interface SectorArtifacts {
  /** 1 = tối ưu */
  gain?: number;
  /** đa phản xạ gần đầu dò (0–1) */
  reverb?: number;
  /** mất tín hiệu một phần quạt do xương sườn/phổi: tâm và độ rộng (−1…1) */
  ribShadow?: { at: number; width: number };
  /** nhiễu nền (0–1) */
  noise?: number;
}

export interface RenderOptions {
  phase: number;
  plane: ScanPlane;
  variant?: HeartVariant;
  artifacts?: SectorArtifacts;
  color?: { scenario: FlowScenario; nyquist: number } | null;
  /** môi trường trước tim */
  nearField?: 'chest' | 'liver' | 'esophagus';
  beams: number;
  samples: number;
}

export interface SectorGeometry { width: number; height: number; pxPerCm: number; apexX: number; apexY: number }

/** Kích thước ảnh sao cho toàn bộ hình quạt vừa khung. */
export function sectorGeometry(plane: ScanPlane, height: number): SectorGeometry {
  const pxPerCm = (height - 6) / plane.depth;
  const halfW = Math.sin(plane.halfAngle) * plane.depth * pxPerCm;
  return { width: Math.ceil(halfW * 2 + 6), height, pxPerCm, apexX: halfW + 3, apexY: 3 };
}

// --- speckle: độ lớn của nhiễu Gauss phức sau khi lọc theo PSF (thống kê Rayleigh như ảnh thật).
// Tra bảng theo toạ độ vật chất nên đốm di chuyển cùng thành tim.
const NB = 256, NS = 512;
const speckle = (() => {
  let seed = 1337;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const field = () => {
    const raw = new Float32Array(NB * NS);
    for (let i = 0; i < raw.length; i++) raw[i] = Math.sqrt(-2 * Math.log(1 - rnd() * 0.99999)) * Math.cos(2 * Math.PI * rnd());
    const pass = (src: Float32Array, k: number[], stepB: number, stepS: number) => {
      const dst = new Float32Array(NB * NS);
      const h = k.length >> 1;
      for (let b = 0; b < NB; b++)
        for (let s = 0; s < NS; s++) {
          let a = 0;
          for (let i = -h; i <= h; i++) a += k[i + h] * src[((b + i * stepB) & (NB - 1)) * NS + ((s + i * stepS) & (NS - 1))];
          dst[b * NS + s] = a;
        }
      return dst;
    };
    return pass(pass(raw, [0.12, 0.3, 0.46, 0.3, 0.12], 1, 0), [0.25, 0.6, 0.25], 0, 1);
  };
  const re = field(), im = field();
  const out = new Float32Array(NB * NS);
  let sum = 0;
  for (let i = 0; i < out.length; i++) sum += out[i] = Math.hypot(re[i], im[i]);
  const k = out.length / sum;
  for (let i = 0; i < out.length; i++) out[i] *= k;
  return out;
})();

interface PolarBuffers { amp: Float32Array; tmp: Float32Array; refl: Float32Array; vel: Float32Array; code: Uint8Array }
let buffers: (PolarBuffers & { n: number }) | null = null;
const getBuffers = (n: number): PolarBuffers => {
  if (!buffers || buffers.n < n) {
    buffers = {
      n, amp: new Float32Array(n), tmp: new Float32Array(n), refl: new Float32Array(n), vel: new Float32Array(n), code: new Uint8Array(n),
    };
  }
  return buffers;
};

const NO_FLOW = 99;
/** Nén động (gamma) thay cho nén log của máy siêu âm. */
const GREY = Float32Array.from({ length: 1024 }, (_, i) => (i / 1023) ** 0.66 * 255);

export function renderSector(opts: RenderOptions, geo: SectorGeometry, target: Uint8ClampedArray): void {
  const { plane, beams: B, samples: S, artifacts = {}, nearField = 'chest' } = opts;
  const heart = makeHeart(heartStateAt(opts.phase), opts.variant);
  const v = heart.state.v;
  const flow = opts.color ? makeFlow(opts.phase, heart, opts.color.scenario) : null;
  const { amp, tmp, refl, vel, code } = getBuffers(B * S);
  const o = new Float32Array(3);
  const { probe: P, axis: A, right: R } = plane;
  const dr = plane.depth / S;
  const gain = artifacts.gain ?? 1;
  const noise = artifacts.noise ?? 0;
  const frameJitter = Math.floor(opts.phase * 48) * 7;

  // 1) Bắn chùm tia: phân loại mô dọc từng tia
  const dirs = new Float32Array(B * 3);
  for (let b = 0; b < B; b++) {
    const th = ((b / (B - 1)) * 2 - 1) * plane.halfAngle;
    const sn = Math.sin(th), cs = Math.cos(th);
    const dx = A[0] * cs + R[0] * sn, dy = A[1] * cs + R[1] * sn, dz = A[2] * cs + R[2] * sn;
    dirs[b * 3] = dx; dirs[b * 3 + 1] = dy; dirs[b * 3 + 2] = dz;
    const row = b * S;
    for (let s = 0; s < S; s++) {
      const r = (s + 0.5) * dr;
      const x = P[0] + dx * r, y = P[1] + dy * r, z = P[2] + dz * r;
      const c = heart.classify(x, y, z, o);
      code[row + s] = c;
      refl[row + s] = o[0];
      vel[row + s] = NO_FLOW;
      if (flow && isBlood(c)) {
        flow.velocityAt(x, y, z, c, o);
        vel[row + s] = -(o[0] * dx + o[1] * dy + o[2] * dz);
      }
    }
  }

  // 2) Biên độ hồi âm: tán xạ (speckle) + phản xạ gương phụ thuộc góc + suy giảm/bóng lưng
  const dTh = (2 * plane.halfAngle) / (B - 1);
  for (let b = 0; b < B; b++) {
    const u = (b / (B - 1)) * 2 - 1;
    const row = b * S;
    const rowL = Math.max(0, b - 2) * S, rowR = Math.min(B - 1, b + 2) * S;
    const dx = dirs[b * 3], dy = dirs[b * 3 + 1], dz = dirs[b * 3 + 2];
    let rib = 1;
    if (artifacts.ribShadow) {
      const q = Math.abs(u - artifacts.ribShadow.at) / artifacts.ribShadow.width;
      rib = q < 1 ? 0.03 : Math.min(1, 0.03 + (q - 1) * 3);
    }
    const edgeFade = Math.min(1, (1 - Math.abs(u)) * 7 + 0.3);
    let transmit = 1;
    let entered = false;
    for (let s = 0; s < S; s++) {
      const r = (s + 0.5) * dr;
      const c = code[row + s];
      const f = refl[row + s];
      if (c !== Tissue.OUT) entered = true;
      let bi = b, si = s;
      if (v > 0.01 && c !== Tissue.OUT) {
        // "gỡ" biến dạng co bóp để lấy toạ độ vật chất
        const x = P[0] + dx * r, y = P[1] + dy * r, z = P[2] + dz * r;
        const kz = z > 0 ? Math.max(0, 1 - z / 8.2) : z > -5 ? 1 + z / 5 : 0;
        const k = c === Tissue.MYO || c === Tissue.PAP ? 1 + 0.22 * v : 1;
        const qx = x * k - P[0], qy = y * k - P[1], qz = z - 1.25 * v * kz - P[2];
        const X = qx * R[0] + qy * R[1] + qz * R[2];
        const D = qx * A[0] + qy * A[1] + qz * A[2];
        si = Math.sqrt(X * X + D * D) / dr;
        bi = ((Math.atan2(X, D) / plane.halfAngle + 1) / 2) * (B - 1);
      }
      // bước tra bảng cố định theo cm/độ để cỡ đốm không đổi khi đổi độ phân giải
      const n = speckle[((bi * (168 / B)) & (NB - 1)) * NS + ((si * (300 / S)) & (NS - 1))];

      const ax = refl[row + Math.min(S - 1, s + 2)] - refl[row + Math.max(0, s - 2)];
      const lat = ((refl[rowR + s] - refl[rowL + s]) * dr) / Math.max(0.05, r * dTh);
      const ax2 = ax * ax;
      const perp = ax2 / (ax2 + lat * lat + 0.0025);
      let a: number;
      if (c === Tissue.OUT) {
        const deep = r / plane.depth;
        if (nearField === 'liver' && !entered) a = 0.24 * n;
        else if (nearField === 'esophagus' && !entered) a = 0.2 * n;
        else a = (f - 0.09) * n * Math.max(0.12, 1 - 1.05 * deep);
      } else if (isBlood(c) || isFluid(c)) {
        a = f * n + Math.abs(ax) * perp * 0.06;
      } else if (c === Tissue.MYO || c === Tissue.PAP || c === Tissue.RVWALL || c === Tissue.THROMBUS || c === Tissue.VEGETATION) {
        a = f * (0.12 + 0.72 * n) * (0.62 + 0.38 * perp) + Math.abs(ax) * perp * 0.42;
      } else if (c === Tissue.CALC) {
        a = f * (0.7 + 0.3 * n);
      } else {
        // cấu trúc mỏng: sáng khi vuông góc chùm tia, mờ dần khi song song
        a = f * (0.35 + 0.65 * n) * (0.3 + 0.8 * perp);
      }
      a *= transmit;
      if (c === Tissue.CALC) transmit *= 0.84;
      if (r < 1.6 && nearField !== 'esophagus') a += (1.6 - r) * 0.2 * (0.3 + 0.7 * n);
      if (artifacts.reverb && r < 9) {
        const k = r / 1.55;
        const q = k - Math.floor(k) - 0.5;
        a += artifacts.reverb * 0.5 * Math.exp((-q * q) / 0.006) * (1 - r / 9.5) * (0.4 + 0.6 * n);
      }
      if (noise) {
        const j = speckle[((b * 5 + frameJitter) & (NB - 1)) * NS + ((s * 3 + frameJitter * 13) & (NS - 1))];
        a += noise * 0.14 * j * (0.35 + 0.65 * (r / plane.depth));
      }
      tmp[row + s] = a * rib * edgeFade * (1.08 - 0.3 * (r / plane.depth));
    }
  }

  // 3) Độ phân giải bên kém hơn độ phân giải trục, xấu dần theo chiều sâu
  for (let b = 0; b < B; b++) {
    const l1 = Math.max(0, b - 1) * S, r1 = Math.min(B - 1, b + 1) * S, row = b * S;
    for (let s = 0; s < S; s++) {
      const w = 0.16 + 0.14 * (s / S);
      const mid = tmp[row + s] * 0.8 + (tmp[row + Math.max(0, s - 1)] + tmp[row + Math.min(S - 1, s + 1)]) * 0.1;
      amp[row + s] = mid * (1 - 2 * w) + (tmp[l1 + s] + tmp[r1 + s]) * w;
    }
  }

  // 4) Scan-convert từ toạ độ cực về pixel (bảng tra dựng một lần cho mỗi khung hình học)
  const lut = scanLut(plane, geo, B, S);
  const nyq = opts.color?.nyquist ?? 0.6;
  const total = geo.width * geo.height;
  const k0 = gain * 1.45 * 1023;
  for (let p = 0, i = 0; p < total; p++, i += 4) {
    const i0 = lut.index[p];
    if (i0 < 0) { target[i] = target[i + 1] = target[i + 2] = target[i + 3] = 0; continue; }
    const tb = lut.tb[p], ts = lut.ts[p], i1 = i0 + S;
    const a = (amp[i0] * (1 - ts) + amp[i0 + 1] * ts) * (1 - tb) + (amp[i1] * (1 - ts) + amp[i1 + 1] * ts) * tb;
    const g = GREY[Math.min(1023, Math.max(0, (a * k0) | 0))];
    let cr = g * 0.985, cg = g * 0.995, cb = g;
    if (flow && lut.inBox[p]) {
      const k = (tb < 0.5 ? i0 : i1) + (ts < 0.5 ? 0 : 1);
      let q = vel[k];
      if (q !== NO_FLOW && Math.abs(q) > 0.09) {
        const n = speckle[(k * 7 + frameJitter * 31) & (NB * NS - 1)];
        q *= 0.86 + 0.14 * n;
        // dòng rối: vận tốc phân tán → khảm màu
        if (Math.abs(q) > nyq * 2.2) q += (n - 0.8) * nyq * 1.8;
        // aliasing: quấn quanh giới hạn Nyquist
        q = ((((q + nyq) % (2 * nyq)) + 2 * nyq) % (2 * nyq)) - nyq;
        const [dr0, dg0, db0] = dopplerColor(q / nyq);
        cr = dr0; cg = dg0; cb = db0;
      }
    }
    target[i] = cr; target[i + 1] = cg; target[i + 2] = cb; target[i + 3] = 255;
  }
}

/** Bảng màu Doppler: đỏ = hướng về đầu dò, xanh = rời xa. q ∈ [-1, 1]. */
export function dopplerColor(q: number): [number, number, number] {
  const m = Math.min(1, Math.abs(q));
  return q > 0
    ? [120 + 135 * Math.min(1, m * 1.6), 12 + 215 * m * m, 10 + 40 * m]
    : [8 + 70 * m * m, 30 + 195 * m * m, 125 + 130 * Math.min(1, m * 1.6)];
}

interface ScanLut { key: string; index: Int32Array; tb: Float32Array; ts: Float32Array; inBox: Uint8Array }
const luts: ScanLut[] = [];

/** Hộp màu theo tỉ lệ quạt: |góc| < 0,62 và 16–93% chiều sâu. */
export const COLOR_BOX = { angle: 0.62, r0: 0.16, r1: 0.93 };

function scanLut(plane: ScanPlane, geo: SectorGeometry, B: number, S: number): ScanLut {
  const key = [plane.halfAngle, plane.depth, geo.width, geo.height, B, S].join();
  const hit = luts.find((l) => l.key === key);
  if (hit) return hit;
  const { width: W, height: H, pxPerCm, apexX, apexY } = geo;
  const lut: ScanLut = {
    key, index: new Int32Array(W * H).fill(-1), tb: new Float32Array(W * H), ts: new Float32Array(W * H), inBox: new Uint8Array(W * H),
  };
  const dr = plane.depth / S;
  for (let py = 0, p = 0; py < H; py++)
    for (let px = 0; px < W; px++, p++) {
      const X = (px - apexX) / pxPerCm, D = (py - apexY) / pxPerCm;
      const r = Math.sqrt(X * X + D * D);
      const u = Math.atan2(X, D) / plane.halfAngle;
      if (r >= plane.depth || r < 0.05 || Math.abs(u) > 1) continue;
      const fb = ((u + 1) / 2) * (B - 1), fs = Math.max(0, r / dr - 0.5);
      const b0 = Math.min(B - 2, fb | 0), s0 = Math.min(S - 2, fs | 0);
      lut.index[p] = b0 * S + s0;
      lut.tb[p] = fb - b0;
      lut.ts[p] = fs - s0;
      lut.inBox[p] = Math.abs(u) < COLOR_BOX.angle && r > plane.depth * COLOR_BOX.r0 && r < plane.depth * COLOR_BOX.r1 ? 1 : 0;
    }
  luts.unshift(lut);
  luts.length = Math.min(luts.length, 8);
  return lut;
}

/** Mã mô tại một điểm ảnh — dùng để kiểm tra nhãn giải phẫu đặt đúng chỗ. */
export function tissueAt(phase: number, variant: HeartVariant | undefined, p: readonly [number, number, number]) {
  return makeHeart(heartStateAt(phase), variant).classify(p[0], p[1], p[2], new Float32Array(1));
}
