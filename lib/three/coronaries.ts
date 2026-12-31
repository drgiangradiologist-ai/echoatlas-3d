/** Mạch vành giản lược: vài điểm mốc được chiếu lên thượng tâm mạc ở ED và ES để ống mạch bám theo nhịp đập. */
import { heartStateAt, ES_PHASE } from '@/lib/echo-engine/cycle';
import { makeHeart, type Heart, type HeartVariant } from '@/lib/echo-engine/heartModel';
import type { V3 } from '@/lib/echo-engine/vec';

const PATHS: { id: string; r: number; pts: V3[] }[] = [
  // LM → LAD theo rãnh liên thất trước xuống mỏm
  { id: 'lad', r: 0.17, pts: [[0.2, 1.8, -1.4], [1.3, 2.4, -0.3], [0.4, 3.5, 1.2], [-0.7, 3.5, 2.8], [-1.1, 3.1, 4.6], [-0.8, 2.3, 6.6], [-0.2, 1.1, 8.4], [0, 0, 9.2]] },
  { id: 'd1', r: 0.1, pts: [[0.4, 3.5, 1.2], [1.7, 3.0, 2.6], [2.6, 2.0, 4.2]] },
  // LCx theo rãnh nhĩ–thất trái
  { id: 'lcx', r: 0.15, pts: [[1.3, 2.4, -0.3], [2.7, 1.6, -0.2], [3.4, 0.1, 0], [2.9, -1.6, 0.1], [1.7, -2.9, 0.2]] },
  { id: 'om', r: 0.1, pts: [[3.4, 0.1, 0], [3.5, -0.3, 2], [3.1, -0.7, 4.2], [2.2, -0.8, 6.2]] },
  // RCA theo rãnh nhĩ–thất phải → PDA
  { id: 'rca', r: 0.17, pts: [[-2.7, 1.9, -1.4], [-4.9, 2.4, 0], [-6.6, 0.8, 0.5], [-6.9, -1.6, 0.6], [-5.6, -4.0, 0.7], [-3.0, -4.6, 0.7], [-1.3, -3.7, 0.9]] },
  { id: 'pda', r: 0.12, pts: [[-1.3, -3.7, 0.9], [-1.6, -3.4, 3.0], [-1.5, -2.7, 5.2], [-1.0, -1.7, 7.2]] },
];

const RING = 7;
const STEPS = 34;

function catmull(p: V3[], t: number): V3 {
  const n = p.length - 1;
  const f = Math.min(n - 1e-6, t * n), i = Math.floor(f), u = f - i;
  const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)];
  const h = (k: 0 | 1 | 2) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3);
  return [h(0), h(1), h(2)];
}

function grad(f: Heart['epicardium'], p: V3): V3 {
  const e = 0.05;
  const g: V3 = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)];
  const l = Math.hypot(...g) || 1;
  return [g[0] / l, g[1] / l, g[2] / l];
}

function settle(f: Heart['epicardium'], start: V3, lift: number): V3 {
  let p = start;
  for (let i = 0; i < 24; i++) {
    const d = f(p[0], p[1], p[2]) - lift;
    if (Math.abs(d) < 0.01) break;
    const g = grad(f, p), s = Math.max(-0.5, Math.min(0.5, d)) * 0.8;
    p = [p[0] - g[0] * s, p[1] - g[1] * s, p[2] - g[2] * s];
  }
  return p;
}

function tube(heart: Heart, pts: V3[], r: number, drop: number) {
  const f = heart.epicardium;
  let line = Array.from({ length: STEPS + 1 }, (_, i) => {
    const c = catmull(pts, i / STEPS);
    // đáy tim hạ về mỏm khi thất co
    return settle(f, [c[0], c[1], c[2] + drop * Math.max(0, 1 - Math.max(0, c[2]) / 9)], r * 0.55);
  });
  for (let k = 0; k < 2; k++) line = line.map((p, i) => (i === 0 || i === STEPS ? p : [0, 1, 2].map((j) => (line[i - 1][j] + 2 * p[j] + line[i + 1][j]) / 4) as unknown as V3));
  const pos = new Float32Array((STEPS + 1) * RING * 3), nor = new Float32Array(pos.length);
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)], b = line[Math.min(STEPS, i + 1)];
    let t: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const tl = Math.hypot(...t) || 1;
    t = [t[0] / tl, t[1] / tl, t[2] / tl];
    const n = grad(f, p);
    const w: V3 = [t[1] * n[2] - t[2] * n[1], t[2] * n[0] - t[0] * n[2], t[0] * n[1] - t[1] * n[0]];
    const rad = r * (1 - 0.45 * (i / STEPS));
    for (let q = 0; q < RING; q++) {
      const th = (q / RING) * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
      for (let k = 0; k < 3; k++) {
        const v = n[k] * c + w[k] * s;
        nor[(i * RING + q) * 3 + k] = v;
        pos[(i * RING + q) * 3 + k] = p[k] + v * rad;
      }
    }
  });
  return { pos, nor };
}

export function buildCoronaries(variant: HeartVariant) {
  const ed = makeHeart(heartStateAt(0), variant), es = makeHeart(heartStateAt(ES_PHASE), variant);
  const idx: number[] = [];
  for (let i = 0; i < STEPS; i++)
    for (let q = 0; q < RING; q++) {
      const a = i * RING + q, b = i * RING + ((q + 1) % RING);
      idx.push(a, b, a + RING, b, b + RING, a + RING);
    }
  return PATHS.map((p) => {
    const A = tube(ed, p.pts, p.r, 0), B = tube(es, p.pts, p.r, es.zb);
    return { id: p.id, positions: A.pos, normals: A.nor, positionsES: B.pos, normalsES: B.nor, indices: new Uint32Array(idx) };
  });
}
