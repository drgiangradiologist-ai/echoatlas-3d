import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { CINE, HEART_MODEL } from '@/data/assets';
import { CALCULATORS, INPUT_BY_ID } from '@/data/calculators';
import { FORMULAS } from '@/data/formulas';
import { GUIDELINE_BY_ID, GUIDELINES } from '@/data/guidelines';
import { MODULE_BY_SLUG, MODULES } from '@/data/modules';
import { PROTOCOLS } from '@/data/protocols';
import * as SEG from '@/data/segments';
import { TIER3, TIER3_CUTOFFS } from '@/data/tier3';
import { assetUrl } from '@/lib/assetUrl';
import { TEE_STATIONS, VIEW_BY_ID } from '@/data/views';
import { OUTPUTS } from '@/lib/calc/derive';
import { search, searchIndex } from '@/lib/search';

/** Thu mọi SourceRef trong một cây dữ liệu, kèm đường dẫn để báo lỗi. */
function sources(x: unknown, path = ''): { id: string; review: string; path: string }[] {
  if (Array.isArray(x)) return x.flatMap((v, i) => sources(v, `${path}[${i}]`));
  if (!x || typeof x !== 'object') return [];
  const o = x as Record<string, unknown>;
  const own = typeof o.id === 'string' && typeof o.review === 'string' ? [{ id: o.id, review: o.review, path }] : [];
  return [...own, ...Object.entries(o).flatMap(([k, v]) => sources(v, `${path}.${k}`))];
}
const ALL = [...sources(MODULES, 'modules'), ...sources(FORMULAS, 'formulas'), ...sources(PROTOCOLS, 'protocols'), ...sources(TIER3, 'tier3'), ...sources(CALCULATORS, 'calculators'), ...sources([SEG.TERRITORY_SOURCE, SEG.SCORE_SOURCE, SEG.READ_SOURCE], 'segments')];
const uniq = (xs: string[], what: string) => expect(xs.filter((x, i) => xs.indexOf(x) !== i), what).toEqual([]);

describe('nguồn', () => {
  it('mọi trích dẫn trỏ tới guideline có trong registry', () => expect(ALL.filter((s) => !GUIDELINE_BY_ID[s.id]).map((s) => `${s.path} → ${s.id}`)).toEqual([]));
  it('ngưỡng cắt không lấy từ guideline đã bị thay', () => {
    const cut = MODULES.flatMap((m) => m.cutoffs.map((c) => ({ at: `${m.slug}/${c.id}`, g: GUIDELINE_BY_ID[c.source.id] })));
    expect(cut.filter((c) => c.g.status !== 'active').map((c) => `${c.at} → ${c.g.id}`)).toEqual([]);
  });
  it('guideline: id không trùng, bản bị thay có bản kế nhiệm còn hiệu lực', () => {
    uniq(GUIDELINES.map((g) => g.id), 'guideline id');
    for (const g of GUIDELINES) {
      if (g.status === 'superseded') expect(GUIDELINE_BY_ID[g.supersededBy!]?.status, g.id).toBe('active');
      else expect(g.supersededBy, g.id).toBeUndefined();
      for (const s of g.affectedModules) expect(MODULE_BY_SLUG[s], `${g.id} → ${s}`).toBeDefined();
    }
  });
  it('module dùng một guideline còn hiệu lực thì guideline đó khai báo module trong affectedModules', () => {
    const lack = MODULES.flatMap((m) => [...new Set(sources(m).map((s) => s.id))].filter((id) => GUIDELINE_BY_ID[id].status === 'active' && !GUIDELINE_BY_ID[id].affectedModules.includes(m.slug)).map((id) => `${id} ← ${m.slug}`));
    expect(lack).toEqual([]);
  });
  it('bộ dữ liệu mẫu không tự nhận đã được bác sĩ ký', () => expect(ALL.filter((s) => s.review === 'signed-off')).toEqual([]));
});

describe('module', () => {
  it.each(MODULES.map((m) => [m.slug, m] as const))('%s đủ ba tab và liên kết hợp lệ', (_s, m) => {
    expect(m.comparisons.length).toBeGreaterThan(0);
    expect(m.interventions.length).toBeGreaterThan(0);
    expect(m.pitfalls.length).toBeGreaterThan(0);
    for (const v of [m.stage.view, ...m.views]) expect(VIEW_BY_ID[v]).toBeDefined();
    for (const i of m.interventions) { expect(i.accAha || i.esc, i.id).toBeTruthy(); if (i.actionId) expect(m.actions.map((a) => a.id), i.id).toContain(i.actionId); }
    const known = (k?: string) => !k || k in OUTPUTS || k in INPUT_BY_ID;
    for (const c of m.cutoffs) expect(known(c.measurement), `${c.id}: ${c.measurement}`).toBe(true);
    for (const a of m.actions) for (const c of a.checklist) expect(known(c.measurement), `${a.id}: ${c.measurement}`).toBe(true);
    uniq([...m.cutoffs, ...m.pitfalls, ...m.interventions, ...m.comparisons].map((x) => x.id), m.slug);
  });
  it('có ít nhất một nút Clinical Action ở mỗi nhóm 1–4', () => { for (const g of [1, 2, 3, 4]) expect(MODULES.some((m) => m.group === g && m.interventions.some((i) => i.actionId)), `nhóm ${g}`).toBe(true); });
  it('mặt cắt chuẩn TEE nằm trong khoảng góc của nó', () => { for (const s of TEE_STATIONS) { expect(s.angle).toBeGreaterThanOrEqual(s.range[0]); expect(s.angle).toBeLessThanOrEqual(s.range[1]); } });
  it('file media khai báo trong assets.ts có thật trong public/', () => {
    const files = [HEART_MODEL?.url, ...Object.values(CINE).map((c) => c?.src)].filter((x): x is string => !!x && x.startsWith('/'));
    expect(files.filter((f) => !existsSync(`public${f}`))).toEqual([]);
  });
});

describe('phụ lục lâm sàng', () => {
  it('ngưỡng: id không trùng, số đo có thật, nguồn còn hiệu lực', () => {
    uniq(TIER3_CUTOFFS.map((c) => c.id), 'tier3 cutoff');
    for (const c of TIER3_CUTOFFS) {
      expect(!c.measurement || c.measurement in OUTPUTS || c.measurement in INPUT_BY_ID, c.id).toBe(true);
      expect(GUIDELINE_BY_ID[c.source.id].status, c.id).toBe('active');
      expect((c.bands?.length ?? 2) - 1, c.id).toBe((c.limits.all ?? c.limits.male)!.length);
    }
  });
  it('giao thức: id không trùng, mặt cắt có thật, máy tính nằm ngay trong phụ lục đó', () => {
    uniq(PROTOCOLS.map((p) => p.id), 'protocol');
    for (const p of PROTOCOLS) {
      for (const s of p.steps) if (s.view) expect(VIEW_BY_ID[s.view], `${p.id}: ${s.view}`).toBeDefined();
      for (const v of p.visuals ?? []) if (v.visual.kind === 'sector') expect(VIEW_BY_ID[v.visual.view], p.id).toBeDefined();
      if (p.calculator) expect(TIER3[p.area].calculators, p.id).toContain(p.calculator);
      for (const r of p.table?.rows ?? []) expect(r.length, p.id).toBe(p.table!.head.length);
      expect(p.sources.length, p.id).toBeGreaterThan(0);
    }
  });
  it('gắng sức có thuốc hoặc nguy cơ thì phải ghi chống chỉ định', () => { for (const id of ['st-ischemia', 'st-dobutamine', 'st-vaso', 'st-as']) expect(PROTOCOLS.find((p) => p.id === id)!.avoid?.absolute.length, id).toBeGreaterThan(0); });
  it('mọi máy tính đều có nơi hiển thị và tìm được', () => { for (const c of CALCULATORS) expect(searchIndex().find((i) => i.key === `k:${c.id}`)?.href, c.id).toBeTruthy(); });
});

describe('tìm kiếm', () => {
  it('khoá không trùng', () => uniq(searchIndex().map((i) => i.key), 'search key'));
  it.each([['cut mom', /mỏm/i], ["e/e'", /E\/e′/], ['EROA', /EROA/], ['hep van dong mach chu', /Hẹp van động mạch chủ/], ['BSA', /BSA/], ['bicaval', /bicaval/i], ['chen ep tim', /ép tim/i], ['WMSI', /WMSI/], ['kawasaki', /Kawasaki/], ['vexus', /VExUS/], ['dobutamine', /dobutamine/i], ['ong dong mach', /[Ốố]ng động mạch/]])('"%s" ra kết quả đúng ở 5 dòng đầu', (q, re) => {
    expect(search(q, 5).some((i) => re.test(`${i.title} ${i.detail}`)), search(q, 5).map((i) => i.title).join(' | ')).toBe(true);
  });
  it('gõ bừa không ra kết quả', () => expect(search('zzqqxx')).toEqual([]));
});

describe('đường dẫn file khi trang nằm trong thư mục con', () => {
  it('chỉ thêm tiền tố cho đường dẫn gốc', () => {
    expect(assetUrl('/cine/a4c.mp4', '/kho')).toBe('/kho/cine/a4c.mp4');
    expect(assetUrl('/cine/a4c.mp4', '')).toBe('/cine/a4c.mp4');
    expect(assetUrl('https://vi.du/a.mp4', '/kho')).toBe('https://vi.du/a.mp4');
    expect(assetUrl('//vi.du/a.mp4', '/kho')).toBe('//vi.du/a.mp4');
  });
});
