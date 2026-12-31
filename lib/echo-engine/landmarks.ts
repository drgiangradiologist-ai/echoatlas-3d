/**
 * Nhãn giải phẫu TỰ ĐỘNG: hỏi chính mô hình xem mặt cắt đang đi qua mô nào rồi đặt nhãn vào giữa vùng đó.
 * Nhờ vậy mặt cắt mới (hoặc góc omniplane bất kỳ) có nhãn đúng mà không phải nhập toạ độ tay.
 */
import { ES_PHASE, contraction, heartStateAt } from './cycle';
import { makeHeart, Tissue, type HeartVariant } from './heartModel';
import { pointOnPlane, projectToPlane, type ScanPlane } from './scanPlane';
import type { ViewWindow } from '@/data/views';
import type { V3 } from './vec';

export interface Landmark { id: string; vi: string; en: string; x: number; d: number }
export interface MovingLandmark { id: string; vi: string; en: string; ed: [number, number]; es: [number, number]; /** chỉ hiện trong khoảng phase này (cấu trúc đi vào rồi ra khỏi mặt cắt) */ show?: [number, number] }

const NAMES: Record<string, [string, string]> = {
  lv: ['Thất trái (LV)', 'Left ventricle'], rv: ['Thất phải (RV)', 'Right ventricle'], la: ['Nhĩ trái (LA)', 'Left atrium'], ra: ['Nhĩ phải (RA)', 'Right atrium'],
  rvot: ['Đường ra RV (RVOT)', 'RV outflow tract'], root: ['Gốc ĐMC', 'Aortic root'], asc: ['ĐMC lên', 'Ascending aorta'], arch: ['Quai ĐMC', 'Aortic arch'], desc: ['ĐMC xuống', 'Descending aorta'],
  pa: ['Động mạch phổi', 'Pulmonary artery'], ivc: ['TM chủ dưới (IVC)', 'Inferior vena cava'], svc: ['TM chủ trên (SVC)', 'Superior vena cava'], hv: ['TM gan', 'Hepatic vein'], lpv: ['TM phổi trái', 'Left pulmonary vein'], rpv: ['TM phổi phải', 'Right pulmonary vein'], laa: ['Tiểu nhĩ trái (LAA)', 'Left atrial appendage'],
  effusion: ['Dịch màng ngoài tim', 'Pericardial effusion'], pleural: ['Dịch màng phổi', 'Pleural effusion'], clot: ['Huyết khối', 'Thrombus'], veg: ['Sùi', 'Vegetation'], flap: ['Vạt bóc tách', 'Intimal flap'],
  mv: ['Van hai lá', 'Mitral valve'], tv: ['Van ba lá', 'Tricuspid valve'], av: ['Van ĐMC', 'Aortic valve'], pvv: ['Van ĐMP', 'Pulmonic valve'],
  antsept: ['Vách trước', 'Anteroseptal wall'], infsept: ['Vách dưới', 'Inferoseptal wall'], inf: ['Thành dưới', 'Inferior wall'], inflat: ['Thành dưới bên', 'Inferolateral wall'], antlat: ['Thành trước bên', 'Anterolateral wall'], ant: ['Thành trước', 'Anterior wall'],
  rvfw: ['Thành tự do RV', 'RV free wall'], pap: ['Cơ nhú', 'Papillary muscle'],
};
export const LANDMARK_NAMES = NAMES;
/** Thứ tự ưu tiên khi hai nhãn chồng nhau. */
const ORDER = ['mv', 'av', 'lv', 'rv', 'la', 'ra', 'effusion', 'pleural', 'clot', 'veg', 'flap', 'laa', 'tv', 'root', 'asc', 'ivc', 'arch', 'desc', 'pvv', 'pa', 'rvot', 'antsept', 'infsept', 'inflat', 'antlat', 'ant', 'inf', 'rvfw', 'svc', 'hv', 'lpv', 'rpv', 'pap'];

const WALLS: [string, number][] = [['ant', 90], ['antlat', 30], ['inflat', -30], ['inf', -90], ['infsept', -150], ['antsept', 150]];

const STEP = 0.24;
const scratch = new Float32Array(1);

function regionId(code: number, p: V3): string | null {
  switch (code) {
    case Tissue.LV: return 'lv';
    case Tissue.RV: return p[1] > 1.6 && p[2] < 1.4 ? 'rvot' : 'rv';
    case Tissue.LA: return p[0] > 1.9 && p[1] > 0.1 && p[2] < -1.2 && p[2] > -4.2 ? 'laa' : 'la';
    case Tissue.RA: return 'ra';
    case Tissue.PA: return 'pa';
    case Tissue.EFFUSION: return 'effusion';
    case Tissue.PLEURAL: return 'pleural';
    case Tissue.THROMBUS: return 'clot';
    case Tissue.VEGETATION: return 'veg';
    case Tissue.FLAP: return 'flap';
    case Tissue.AO: return p[2] < -7.4 ? 'arch' : p[0] > 1.6 ? 'desc' : p[2] < -4 ? 'asc' : 'root';
    case Tissue.VEIN:
      if (p[0] < -5.0 && p[1] < -7) return 'hv';
      if (p[1] < -3.2 && p[0] < -3) return 'ivc';
      if (p[0] < -3 && p[2] < -4) return 'svc';
      return p[0] > 0.5 ? 'lpv' : 'rpv';
    default: return null;
  }
}

function landmarksAt(plane: ScanPlane, phase: number, variant?: HeartVariant, minScale = 1): Landmark[] {
  const heart = makeHeart(heartStateAt(phase), variant);
  const W = Math.ceil((Math.sin(plane.halfAngle) * plane.depth * 2) / STEP) + 2, H = Math.ceil(plane.depth / STEP) + 2;
  const id: (string | null)[] = new Array(W * H).fill(null);
  const xOf = (i: number) => (i - (W - 1) / 2) * STEP;
  const dOf = (j: number) => j * STEP;
  const inside = (x: number, d: number, m = 0) => Math.hypot(x, d) < plane.depth - m && Math.abs(Math.atan2(x, d)) < plane.halfAngle - m / Math.max(2, Math.hypot(x, d));
  for (let j = 1; j < H; j++)
    for (let i = 0; i < W; i++) {
      const x = xOf(i), d = dOf(j);
      if (!inside(x, d, 0.15)) continue;
      const p = pointOnPlane(plane, x, d);
      id[j * W + i] = regionId(heart.classify(p[0], p[1], p[2], scratch), p);
    }
  // biến đổi khoảng cách (chamfer) theo từng vùng → điểm nằm sâu nhất trong vùng
  const dist = new Float32Array(W * H);
  const at = (i: number, j: number, k: string) => (i < 0 || j < 0 || i >= W || j >= H || id[j * W + i] !== k ? 0 : dist[j * W + i]);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = id[j * W + i];
    if (k) dist[j * W + i] = Math.min(at(i - 1, j, k) + 1, at(i, j - 1, k) + 1, at(i - 1, j - 1, k) + 1.41, at(i + 1, j - 1, k) + 1.41);
  }
  const best = new Map<string, { v: number; i: number; j: number }>();
  for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) {
    const k = id[j * W + i];
    if (!k) continue;
    const v = (dist[j * W + i] = Math.min(dist[j * W + i], at(i + 1, j, k) + 1, at(i, j + 1, k) + 1, at(i + 1, j + 1, k) + 1.41, at(i - 1, j + 1, k) + 1.41));
    const b = best.get(k);
    if (!b || v > b.v) best.set(k, { v, i, j });
  }
  const out: Landmark[] = [];
  const push = (key: string, x: number, d: number) => out.push({ id: key, vi: NAMES[key][0], en: NAMES[key][1], x, d });
  const minR: Record<string, number> = { effusion: 1.5, clot: 1, rvot: 1.5, hv: 1.3, lpv: 1.4, rpv: 1.4, veg: 0.9, flap: 0.9, laa: 1.6 };
  for (const [k, b] of best) if (b.v >= (minR[k] ?? 2) * minScale) push(k, xOf(b.i), dOf(b.j));

  const point = (key: string, p: V3, tol: number, ok: readonly number[]) => {
    const q = projectToPlane(plane, p);
    if (Math.abs(q.off) > tol || !inside(q.x, q.d, 0.4)) return;
    // xác nhận đúng loại mô ngay trên mặt cắt, không chỉ gần đó
    for (const [ox, od] of [[0, 0], [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
      const s = pointOnPlane(plane, q.x + ox, q.d + od);
      if (ok.includes(heart.classify(s[0], s[1], s[2], scratch))) return push(key, q.x + ox, q.d + od);
    }
  };
  const L = heart.leaflets;
  for (const [key, l, tol] of [['mv', L.mitral, 1.3], ['tv', L.tricuspid, 1.3], ['av', L.aortic, 0.75], ['pvv', L.pulmonic, 0.75]] as const) {
    point(key, [l.center[0], l.center[1], l.center[2] + l.dir * l.edgeH * 0.6], tol, [Tissue.VALVE, Tissue.CALC]);
  }
  // thành thất trái: giao tuyến ở vùng giữa, bán kính lấy từ chính bề mặt trong/ngoài
  const zMid = 3.1 + heart.zb * 0.6;
  const isShort = Math.abs(plane.normal[2]) > 0.75;
  const zWall = isShort ? pointOnPlane(plane, 0, projectToPlane(plane, [0, 0, zMid]).d)[2] : zMid;
  for (const [key, deg] of WALLS) {
    const c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
    let ri = 0.4;
    while (ri < 4 && heart.sd.lvInner(c * ri, s * ri, zWall) < 0) ri += 0.05;
    let ro = ri;
    while (ro < 6 && heart.sd.lvOuter(c * ro, s * ro, zWall) < 0) ro += 0.05;
    if (ro - ri < 0.3) continue;
    const r = (ri + ro) / 2;
    point(key, [c * r, s * r, zWall], 0.8, [Tissue.MYO]);
  }
  const rvf: V3 = [-4.9, -1.2, 3];
  point('rvfw', rvf, 1.2, [Tissue.RVWALL]);
  return out;
}

/** Mạch máu nằm ngoài vùng quan tâm của từng cửa sổ: mô hình có cắt qua nhưng trên bệnh nhân hiếm khi thấy rõ. */
const HIDDEN: Partial<Record<ViewWindow, string[]>> = {
  parasternal: ['arch', 'lpv', 'rpv', 'svc', 'laa'], apical: ['arch', 'pa', 'svc', 'lpv', 'rpv', 'laa'], subcostal: ['arch', 'pa', 'lpv', 'rpv', 'svc', 'laa'],
};

const CAVITIES = new Set(['lv', 'rv', 'la', 'ra', 'pa', 'root', 'asc', 'ivc', 'svc', 'hv', 'lpv', 'rpv']);

/** Nhãn di chuyển theo chu chuyển: tính ở ED và ES rồi nội suy theo độ co thất. */
export function movingLandmarks(plane: ScanPlane, variant?: HeartVariant, window?: ViewWindow, max = 9): MovingLandmark[] {
  const hidden = (window && HIDDEN[window]) ?? [];
  const ed = landmarksAt(plane, 0, variant).filter((l) => !hidden.includes(l.id));
  const es = new Map(landmarksAt(plane, ES_PHASE, variant, 0.5).map((l) => [l.id, l]));
  ed.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
  const kept: MovingLandmark[] = [];
  const passing = ed.some((l) => l.id === 'mv') ? undefined : passingMitral(plane, variant);
  if (passing) kept.push(passing);
  for (const l of ed) {
    if (kept.length >= max) break;
    // buồng tim trượt khỏi mặt cắt ở cuối tâm thu (đáy tim hạ xuống): bỏ nhãn, nếu giữ sẽ chỉ nhầm sang buồng bên cạnh
    if (CAVITIES.has(l.id) && !es.has(l.id)) continue;
    const e = es.get(l.id) ?? l;
    // tránh nhãn chồng nhau
    if (kept.some((k) => Math.abs(k.ed[1] - l.d) < 0.75 && Math.abs(k.ed[0] - l.x) < 2.1)) continue;
    // vùng nhảy chỗ giữa ED và ES: giữ nguyên vị trí ED
    const jump = Math.hypot(e.x - l.x, e.d - l.d) > 2.2;
    kept.push({ id: l.id, vi: l.vi, en: l.en, ed: [l.x, l.d], es: jump ? [l.x, l.d] : [e.x, e.d] });
  }
  return kept;
}

/**
 * Trục ngắn ngang van hai lá: đáy tim hạ xuống và lên lại nên lá van chỉ nằm trong mặt cắt một phần chu chuyển.
 * Tìm khoảng phase thật sự cắt qua lá van, đặt nhãn ở lá sau để không che lỗ van.
 */
function passingMitral(plane: ScanPlane, variant?: HeartVariant): MovingLandmark | undefined {
  if (variant?.mechanicalMitral || Math.abs(plane.normal[2]) < 0.75) return;
  const seen: { phase: number; x: number; d: number }[] = [];
  for (let phase = 0.1; phase < 0.95; phase += 0.05) {
    const heart = makeHeart(heartStateAt(phase), variant);
    const c = heart.leaflets.mitral.center;
    const q = projectToPlane(plane, c);
    if (Math.abs(q.off) > 2.4) return;
    let deep: { x: number; d: number } | undefined;
    for (let d = q.d - 0.2; d < q.d + 1.8; d += 0.1) {
      const p = pointOnPlane(plane, q.x, d);
      if (heart.classify(p[0], p[1], p[2], scratch) === Tissue.VALVE) deep = { x: q.x, d };
    }
    if (deep) seen.push({ phase, ...deep });
    else if (seen.length > 2) break;
    else seen.length = 0;
  }
  if (seen.length < 3) return;
  const mid = seen[seen.length >> 1];
  const at: [number, number] = [mid.x, mid.d + 0.2];
  return { id: 'mv', vi: NAMES.mv[0], en: NAMES.mv[1], ed: at, es: at, show: [seen[0].phase - 0.02, seen[seen.length - 1].phase + 0.02] };
}

export const landmarkVisible = (l: MovingLandmark, phase: number) => !l.show || (phase >= l.show[0] && phase <= l.show[1]);

export function landmarkPosition(l: MovingLandmark, phase: number): [number, number] {
  const k = contraction(phase);
  return [l.ed[0] + (l.es[0] - l.ed[0]) * k, l.ed[1] + (l.es[1] - l.ed[1]) * k];
}
