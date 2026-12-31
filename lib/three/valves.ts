/** Lưới lá van dựng lại mỗi khung từ cùng profile mà ảnh 2D đang dùng, nên van 3D và 2D mở–đóng y hệt nhau. */
import type { Heart, LeafletProfile } from '@/lib/echo-engine/heartModel';

const ARC = 14;
const RAD = 6;

interface Spec { key: keyof Heart['leaflets']; cusps: number; rot: number; lean: [number, number] }
export const VALVE_SPECS: Spec[] = [
  { key: 'mitral', cusps: 2, rot: 1.05, lean: [0.28, -0.16] },
  { key: 'tricuspid', cusps: 3, rot: 0.4, lean: [0, 0] },
  { key: 'aortic', cusps: 3, rot: 1.75, lean: [-0.05, 0.05] },
  { key: 'pulmonic', cusps: 3, rot: 0.6, lean: [0.25, -0.28] },
];

export const valveVertexCount = (s: Spec) => s.cusps * (ARC + 1) * (RAD + 1);

export function valveIndices(s: Spec) {
  const idx: number[] = [];
  for (let c = 0; c < s.cusps; c++) {
    const base = c * (ARC + 1) * (RAD + 1);
    for (let i = 0; i < ARC; i++)
      for (let j = 0; j < RAD; j++) {
        const a = base + i * (RAD + 1) + j, b = a + RAD + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
  }
  return idx;
}

export function fillValve(s: Spec, p: LeafletProfile, out: Float32Array) {
  let o = 0;
  const span = (Math.PI * 2) / s.cusps;
  for (let c = 0; c < s.cusps; c++)
    for (let i = 0; i <= ARC; i++) {
      const u = i / ARC;
      const th = s.rot + c * span + (0.015 + 0.97 * u) * span;
      // bờ tự do võng xuống ở giữa lá, dính vào mép van ở hai đầu
      const mid = Math.sin(u * Math.PI);
      const edgeRho = p.edgeRho + (p.annulus * 0.96 - p.edgeRho) * (1 - mid) ** 3;
      const edgeH = p.edgeH * (0.55 + 0.45 * mid);
      for (let j = 0; j <= RAD; j++) {
        const t = j / RAD;
        const rho = p.annulus + (edgeRho - p.annulus) * t;
        const h = edgeH * (t + 0.22 * Math.sin(t * Math.PI) * mid);
        let x = p.center[0] + Math.cos(th) * rho + s.lean[0] * h;
        let y = p.center[1] + Math.sin(th) * rho + s.lean[1] * h;
        let z = p.center[2] + p.dir * h;
        // SAM: phần bờ tự do của lá trước bị kéo về phía vách
        if (p.sam && Math.cos(th) * -0.87 + Math.sin(th) * 0.5 > 0) {
          const k = p.sam * mid * t * t;
          x -= 0.87 * 1.85 * k; y += 0.5 * 1.85 * k; z += 1.05 * k;
        }
        out[o++] = x; out[o++] = y; out[o++] = z;
      }
    }
}

