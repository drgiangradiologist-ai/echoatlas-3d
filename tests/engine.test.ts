import { describe, expect, it } from 'vitest';
import { TEE_STATIONS, VIEWS, type SpectralId } from '@/data/views';
import { MODULES } from '@/data/modules';
import { DEFAULT_AMPS, isRespiratory, SPECTRAL, spectralScale, spectralValue } from '@/lib/echo-engine/spectral';
import { makeHeart, Tissue, type HeartVariant } from '@/lib/echo-engine/heartModel';
import { ED_FRAME, ES_FRAME, FRAMES_PER_CYCLE, heartStateAt } from '@/lib/echo-engine/cycle';
import { landmarkVisible, movingLandmarks } from '@/lib/echo-engine/landmarks';
import { buildStructure } from '@/lib/echo-engine/mesher';
import { resolvePlane } from '@/lib/echo-engine/scanPlane';
import { renderSector, sectorGeometry } from '@/lib/echo-engine/sector';

const len = (v: readonly number[]) => Math.hypot(...v);
const dot = (a: readonly number[], b: readonly number[]) => a.reduce((s, x, i) => s + x * b[i], 0);

describe('mặt phẳng quét', () => {
  it.each([...VIEWS, ...TEE_STATIONS].map((v) => [v.abbr, v] as const))('%s: trục vuông góc, có nhãn trong ảnh', (_n, v) => {
    const p = resolvePlane(v.plane);
    expect(len(p.axis)).toBeCloseTo(1, 5); expect(len(p.right)).toBeCloseTo(1, 5); expect(dot(p.axis, p.right)).toBeCloseTo(0, 5);
    const ls = movingLandmarks(p);
    // mặt cắt quanh ĐMC xuống và quai chỉ có một mạch trong ảnh
    expect(ls.length).toBeGreaterThanOrEqual(/^(Desc Ao|UE arch)/.test(v.abbr) ? 1 : 2);
    for (const l of ls) { const r = Math.hypot(...l.ed); expect(r).toBeLessThanOrEqual(p.depth); }
  });
  it('omniplane xoay 180° cho ảnh lật trái–phải', () => {
    const s = TEE_STATIONS[0].plane, a = resolvePlane(s), b = resolvePlane(s, { rotateDeg: 180 });
    expect(dot(a.right, b.right)).toBeCloseTo(-1, 4);
  });
});

describe('rối loạn vận động vùng', () => {
  // bán kính buồng LV theo hướng thành trước (90°) và thành dưới (270°) ở mức giữa thất, cuối tâm thu
  const radius = (variant: HeartVariant, deg: number, phase = ES_FRAME / FRAMES_PER_CYCLE) => {
    const h = makeHeart(heartStateAt(phase), variant), z = 4, c = Math.cos((deg * Math.PI) / 180), s = Math.sin((deg * Math.PI) / 180);
    let r = 0; while (r < 6 && h.sd.lvInner(r * c, r * s, z) < 0) r += 0.02; return r;
  };
  const seg = (o: Record<number, number>) => ({ segments: Array.from({ length: 17 }, (_, i) => o[i + 1] ?? 1) });
  it('hệ số 1 cho mọi vùng giống tim bình thường', () => expect(radius(seg({}), 90)).toBeCloseTo(radius({}, 90), 1));
  it('vùng vô động đứng yên, vùng đối diện vẫn co, vùng loạn động phình ra', () => {
    const lad = seg({ 1: 0, 7: 0, 13: 0 }), ed = radius({}, 90, 0), es = radius({}, 90);
    expect(ed - es).toBeGreaterThan(0.3);
    expect(radius(lad, 90)).toBeCloseTo(ed, 0); expect(radius(lad, 90) - es).toBeGreaterThan(0.3);
    expect(radius(lad, 270)).toBeCloseTo(radius({}, 270), 1);
    expect(radius(seg({ 1: -0.35, 7: -0.35, 13: -0.35 }), 90)).toBeGreaterThan(radius(lad, 90));
  });
});

it('chu kỳ: khung ED và ES đúng vai trò, khép kín', () => {
  expect(heartStateAt(ED_FRAME / FRAMES_PER_CYCLE)).toEqual(heartStateAt(1));
  const c = Array.from({ length: FRAMES_PER_CYCLE }, (_, f) => heartStateAt(f / FRAMES_PER_CYCLE).v);
  expect(Math.abs(c.indexOf(Math.max(...c)) - ES_FRAME)).toBeLessThanOrEqual(1);
});

it('mesh thất trái: hữu hạn và nhỏ lại ở cuối tâm thu', () => {
  const m = buildStructure('lvInner', {}, 1.6);
  const vol = (p: Float32Array) => { let v = 0; for (let i = 0; i < m.indices.length; i += 3) { const [a, b, c] = [m.indices[i] * 3, m.indices[i + 1] * 3, m.indices[i + 2] * 3];
    v += (p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c])) / 6; } return Math.abs(v); };
  expect(m.positions.every(Number.isFinite) && m.positionsES.every(Number.isFinite)).toBe(true);
  const ef = 1 - vol(m.positionsES) / vol(m.positions);
  expect(ef).toBeGreaterThan(0.45); expect(ef).toBeLessThan(0.75);
});

it('ảnh quạt: có sáng tối trong quạt, trong suốt ngoài quạt, lặp lại giống hệt', () => {
  const plane = resolvePlane(VIEWS[0].plane), g = sectorGeometry(plane, 120);
  const draw = () => { const px = new Uint8ClampedArray(g.width * g.height * 4); renderSector({ phase: 0, plane, beams: 80, samples: 100, color: null }, g, px); return px; };
  const a = draw();
  expect(Math.max(...a.filter((_, i) => i % 4 === 0))).toBeGreaterThan(120);
  expect(a[0] + a[1] + a[2]).toBe(0);
  expect(draw()).toEqual(a);
});

it('PSAX ngang van hai lá: nhãn van chỉ hiện khi lá van nằm trong mặt cắt', () => {
  const v = VIEWS.find((x) => x.id === 'psax-mv')!;
  const ls = movingLandmarks(resolvePlane(v.plane), undefined, v.window);
  const mv = ls.find((l) => l.id === 'mv')!;
  expect(ls.some((l) => l.id === 'lv')).toBe(true);
  expect(landmarkVisible(mv, 0)).toBe(false);
  expect(landmarkVisible(mv, 0.48)).toBe(true);
});
it('phổ bệnh lý: hữu hạn, đúng hướng, PHT đúng định nghĩa', () => {
  for (const id of Object.keys(SPECTRAL) as SpectralId[]) for (let i = 0; i < 200; i++) expect(Number.isFinite(spectralValue(id, i / 200, DEFAULT_AMPS)), id).toBe(true);
  const a = { ...DEFAULT_AMPS, ar: 4, arPht: 300 };
  expect(spectralValue('cw-ar', 0.42, a)).toBeCloseTo(4, 5);
  expect(spectralValue('cw-ar', 0.42 + 300 / 860, a)).toBeCloseTo(4 * Math.SQRT1_2, 2);
  expect(spectralValue('pw-dao', 0.95, { ...a, daoRev: 25 })).toBeGreaterThan(0.2);
  expect(spectralValue('pw-dao', 0.95, { ...a, daoRev: 0 })).toBeLessThan(0.01);
  expect(spectralValue('cw-mr', 0.12, { ...a, mrLate: 1 })).toBeCloseTo(0, 5);
});

describe('biến thể nhóm cơ tim', () => {
  /** Đếm ô 3 mm theo mã mô trong hộp quanh tim. */
  const count = (phase: number, variant: HeartVariant) => {
    const h = makeHeart(heartStateAt(phase), variant), out = new Float32Array(1), n = new Map<number, number>();
    for (let x = -8; x <= 8; x += 0.3) for (let y = -7; y <= 7; y += 0.3) for (let z = -9; z <= 9; z += 0.3) { const c = h.classify(x, y, z, out); n.set(c, (n.get(c) ?? 0) + 1); }
    return (t: number) => n.get(t) ?? 0;
  };
  it('RV lõm trong đầu tâm trương làm buồng RV nhỏ lại (lõm khu trú), tâm thu thì không đổi', () => {
    const a = count(0.47, { effusion: 1.6 })(Tissue.RV), b = count(0.47, { effusion: 1.6, rvCollapse: 1 })(Tissue.RV);
    expect(b).toBeLessThan(a * 0.96);
    expect(count(0.25, { effusion: 1.6, rvCollapse: 1 })(Tissue.RV)).toBe(count(0.25, { effusion: 1.6 })(Tissue.RV));
  });
  it('McConnell: cuối tâm thu RV còn to hơn bình thường', () => expect(count(ES_FRAME / FRAMES_PER_CYCLE, { rvAkinesis: 1 })(Tissue.RV)).toBeGreaterThan(count(ES_FRAME / FRAMES_PER_CYCLE, {})(Tissue.RV) * 1.08));
  it('dịch màng ngoài tim và dịch màng phổi là hai mã mô khác nhau', () => {
    const p = count(0, { pleural: 1 }), e = count(0, { effusion: 1.4 });
    expect(p(Tissue.PLEURAL)).toBeGreaterThan(0); expect(p(Tissue.EFFUSION)).toBe(0);
    expect(e(Tissue.EFFUSION)).toBeGreaterThan(0); expect(e(Tissue.PLEURAL)).toBe(0);
  });
  it('huyết khối chỉ có khi bật', () => { expect(count(0.5, { clot: true })(Tissue.THROMBUS)).toBeGreaterThan(0); expect(count(0.5, {})(Tissue.THROMBUS)).toBe(0); });
  it('HCM thể mỏm và thành dày làm lòng thất trái nhỏ lại', () => {
    const n = count(0, {})(Tissue.LV);
    expect(count(0, { apicalExtra: 1.1 })(Tissue.LV)).toBeLessThan(n); expect(count(0, { wallExtra: 0.55 })(Tissue.LV)).toBeLessThan(n);
  });
});

describe('phổ nhóm cơ tim', () => {
  const peak = (id: SpectralId, a = DEFAULT_AMPS, insp = 0) => { let p = 0, v = 0; for (let i = 0; i < 1000; i++) { const x = Math.abs(spectralValue(id, i / 1000, a, insp)); if (x > v) { v = x; p = i / 1000; } } return { phase: p, v }; };
  it('LVOT cản động: đỉnh muộn hơn phổ van ĐMC bình thường', () => {
    const d = peak('cw-lvot-dyn', { ...DEFAULT_AMPS, lvotDyn: 4 });
    expect(d.v).toBeCloseTo(4, 1); expect(d.phase).toBeGreaterThan(peak('cw-av').phase + 0.05);
  });
  it('RVOT AT ngắn thì đỉnh tới sớm', () => expect(peak('pw-rvot', { ...DEFAULT_AMPS, rvotAt: 60 }).phase).toBeLessThan(peak('pw-rvot', { ...DEFAULT_AMPS, rvotAt: 140 }).phase - 0.05));
  it('hô hấp: sóng E hai lá giảm, ba lá tăng đúng tỉ lệ đã nhập', () => {
    const a = { ...DEFAULT_AMPS, respMv: 30, respTv: 60 };
    expect(peak('pw-mitral', a, 1).v / peak('pw-mitral', a, 0).v).toBeCloseTo(0.7, 3);
    expect(peak('pw-tricuspid', a, 1).v / peak('pw-tricuspid', a, 0).v).toBeCloseTo(1.6, 3);
    expect([isRespiratory('pw-mitral', a), isRespiratory('pw-mitral', DEFAULT_AMPS), isRespiratory('cw-tr', a)]).toEqual([true, false, false]);
  });
  it('thang đo đủ chứa mọi phổ mặc định của các chuyên đề', () => {
    for (const m of MODULES) if (m.stage.amps) for (const id of Object.keys(SPECTRAL) as SpectralId[]) {
      const a = { ...DEFAULT_AMPS, ...m.stage.amps }, s = spectralScale(id, a);
      for (let i = 0; i < 100; i++) for (const k of [0, 1]) { const v = spectralValue(id, i / 100, a, isRespiratory(id, a) ? k : 0); expect(v <= s.up && -v <= s.down, `${m.slug} ${id}`).toBe(true); }
    }
  });
});
