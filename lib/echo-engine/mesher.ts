/**
 * Trích bề mặt từ hàm khoảng cách (Surface Nets) + tính hình đích cuối tâm thu bằng phép chiếu Newton.
 * Kết quả là một lưới với morph target ED→ES: GPU nội suy, không phải dựng lại lưới mỗi frame.
 */
import { heartStateAt, ES_PHASE, rvCollapseWave, septalBounceWave } from './cycle';
import { BASE_DESCENT, makeHeart, type Heart, type HeartVariant, type StructureId } from './heartModel';
import type { V3 } from './vec';

type Sdf = (x: number, y: number, z: number) => number;

export interface MorphMesh {
  id: StructureId;
  positions: Float32Array;
  normals: Float32Array;
  positionsES: Float32Array;
  normalsES: Float32Array;
  indices: Uint32Array;
  /** hình tại lúc buồng tim phải bị ép hoặc vách dội (đầu tâm trương); chỉ có khi biến thể cần */
  positionsX?: Float32Array;
  normalsX?: Float32Array;
}

const BOXES: Record<StructureId, [V3, V3]> = {
  lvOuter: [[-3.9, -3.9, -1], [3.9, 3.9, 9.6]],
  lvInner: [[-3, -3, -1.4], [3, 3, 8.8]],
  rvOuter: [[-7.4, -5, -2.6], [2.6, 5.4, 8]],
  rvInner: [[-7, -4.6, -2.4], [2.2, 5, 7.6]],
  la: [[-2.6, -3.8, -5.6], [3.4, 1.4, 1.2]],
  ra: [[-7.2, -5, -5.2], [-1, 1, 1.4]],
  aorta: [[-3.4, -9.8, -14], [5.6, 4, 5.4]],
  pa: [[-5.8, -2.6, -7.6], [5.4, 4.8, -0.2]],
  veins: [[-7.4, -11.6, -11.6], [5.2, 2.6, 3.8]],
};
const CELL: Record<StructureId, number> = {
  lvOuter: 0.36, lvInner: 0.32, rvOuter: 0.36, rvInner: 0.34, la: 0.32, ra: 0.34, aorta: 0.34, pa: 0.32, veins: 0.32,
};

function surfaceNets(f: Sdf, [lo, hi]: [V3, V3], h: number) {
  const nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1;
  const val = new Float32Array(nx * ny * nz);
  for (let k = 0, i = 0; k < nz; k++)
    for (let j = 0; j < ny; j++) for (let x = 0; x < nx; x++, i++) val[i] = f(lo[0] + x * h, lo[1] + j * h, lo[2] + k * h);
  const at = (x: number, y: number, z: number) => x + nx * (y + ny * z);
  const vid = new Int32Array(val.length).fill(-1);
  const pos: number[] = [];
  const idx: number[] = [];
  const corner = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const edges = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
  const g = new Float32Array(8);
  for (let z = 0; z < nz - 1; z++)
    for (let y = 0; y < ny - 1; y++)
      for (let x = 0; x < nx - 1; x++) {
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          g[c] = val[at(x + corner[c][0], y + corner[c][1], z + corner[c][2])];
          if (g[c] < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;
        let px = 0, py = 0, pz = 0, n = 0;
        for (const [a, b] of edges) {
          if ((g[a] < 0) === (g[b] < 0)) continue;
          const t = g[a] / (g[a] - g[b]);
          px += corner[a][0] + t * (corner[b][0] - corner[a][0]);
          py += corner[a][1] + t * (corner[b][1] - corner[a][1]);
          pz += corner[a][2] + t * (corner[b][2] - corner[a][2]);
          n++;
        }
        vid[at(x, y, z)] = pos.length / 3;
        pos.push(lo[0] + (x + px / n) * h, lo[1] + (y + py / n) * h, lo[2] + (z + pz / n) * h);
      }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) idx.push(a, c, b, b, c, d);
    else idx.push(a, b, c, b, d, c);
  };
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1; x < nx - 1; x++) {
        const a = val[at(x, y, z)] < 0;
        if (a !== val[at(x + 1, y, z)] < 0) quad(vid[at(x, y - 1, z - 1)], vid[at(x, y, z - 1)], vid[at(x, y - 1, z)], vid[at(x, y, z)], !a);
        if (a !== val[at(x, y + 1, z)] < 0) quad(vid[at(x - 1, y, z - 1)], vid[at(x, y, z - 1)], vid[at(x - 1, y, z)], vid[at(x, y, z)], a);
        if (a !== val[at(x, y, z + 1)] < 0) quad(vid[at(x - 1, y - 1, z)], vid[at(x, y - 1, z)], vid[at(x - 1, y, z)], vid[at(x, y, z)], !a);
      }
  return { positions: new Float32Array(pos), indices: new Uint32Array(idx) };
}

function gradient(f: Sdf, x: number, y: number, z: number, out: Float32Array) {
  const e = 0.03;
  const a = f(x + e, y, z) - f(x - e, y, z);
  const b = f(x, y + e, z) - f(x, y - e, z);
  const c = f(x, y, z + e) - f(x, y, z - e);
  const l = Math.sqrt(a * a + b * b + c * c) || 1;
  out[0] = a / l; out[1] = b / l; out[2] = c / l;
}

function normalsOf(f: Sdf, positions: Float32Array) {
  const n = new Float32Array(positions.length);
  const g = new Float32Array(3);
  for (let i = 0; i < positions.length; i += 3) {
    gradient(f, positions[i], positions[i + 1], positions[i + 2], g);
    n.set(g, i);
  }
  return n;
}

/** Kéo từng đỉnh ED về bề mặt ES qua các trạng thái trung gian. */
function projectToES(id: StructureId, positions: Float32Array, steps: Heart[]) {
  const out = positions.slice();
  const g = new Float32Array(3);
  const isStatic = id === 'veins';
  if (isStatic) return out;
  for (let i = 0; i < out.length; i += 3) {
    let x = out[i], y = out[i + 1], z = out[i + 2];
    let prev = 0;
    for (const heart of steps) {
      const dv = heart.state.v - prev;
      prev = heart.state.v;
      // dự đoán: đáy tim hạ về phía mỏm, giảm dần tới 0 tại mỏm và tại trần nhĩ
      const k = z > 0 ? Math.max(0, 1 - z / 8.2) : Math.max(0, 1 + z / 4.7);
      z += BASE_DESCENT * dv * k;
      const f = heart.sd[id];
      for (let it = 0; it < 2; it++) {
        const d = f(x, y, z);
        if (Math.abs(d) < 0.005) break;
        gradient(f, x, y, z, g);
        const s = Math.max(-0.4, Math.min(0.4, d)) * 0.95;
        x -= g[0] * s; y -= g[1] * s; z -= g[2] * s;
      }
    }
    out[i] = x; out[i + 1] = y; out[i + 2] = z;
  }
  return out;
}

/** Kéo đỉnh ED về hình của cùng buồng tim lúc bị ép / dội, thể tích giữ như ED. */
function projectTo(f: Sdf, positions: Float32Array) {
  const out = positions.slice(), g = new Float32Array(3);
  for (let i = 0; i < out.length; i += 3) {
    let x = out[i], y = out[i + 1], z = out[i + 2];
    for (let it = 0; it < 7; it++) {
      const d = f(x, y, z);
      if (Math.abs(d) < 0.008) break;
      gradient(f, x, y, z, g);
      const s = Math.max(-0.35, Math.min(0.35, d)) * 0.9;
      x -= g[0] * s; y -= g[1] * s; z -= g[2] * s;
    }
    out[i] = x; out[i + 1] = y; out[i + 2] = z;
  }
  return out;
}

/** Đường cong thời gian của hình thứ ba: ép buồng tim phải hoặc vách dội. */
export const extraWave = (v: HeartVariant) => (v.rvCollapse ? rvCollapseWave : v.septalBounce ? septalBounceWave : undefined);
const EXTRA_IDS: StructureId[] = ['lvOuter', 'lvInner', 'rvOuter', 'rvInner'];

export const STRUCTURES = Object.keys(BOXES) as StructureId[];

/** Dựng một cấu trúc; gọi tuần tự từng cấu trúc giữa các frame để không chặn giao diện. */
export function buildStructure(id: StructureId, variant: HeartVariant = {}, coarse = 1): MorphMesh {
  const ed = makeHeart(heartStateAt(0), variant);
  const at = (v: number) => makeHeart({ v, mv: 0, sl: 0 }, variant);
  const es = at(heartStateAt(ES_PHASE).v);
  const f = ed.sd[id];
  const { positions, indices } = surfaceNets(f, BOXES[id], CELL[id] * coarse);
  const positionsES = projectToES(id, positions, [at(0.25), at(0.5), at(0.75), es]);
  const mesh: MorphMesh = { id, positions, indices, normals: normalsOf(f, positions), positionsES, normalsES: normalsOf(es.sd[id], positionsES) };
  if (extraWave(variant) && EXTRA_IDS.includes(id)) {
    const fx = makeHeart({ ...heartStateAt(0), rvIn: 1, bounce: 1 }, variant).sd[id];
    mesh.positionsX = projectTo(fx, positions);
    mesh.normalsX = normalsOf(fx, mesh.positionsX);
  }
  return mesh;
}
