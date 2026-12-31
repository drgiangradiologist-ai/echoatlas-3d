import { describe, expect, it } from 'vitest';
import { PROTOCOLS } from '@/data/protocols';
import { TEE_PROTOCOLS } from '@/data/protocols-tee';
import type { SignId } from '@/data/signs';
import { tier3Row } from '@/data/tier3';
import { TEE_BY_ID, TEE_STATIONS } from '@/data/views';
import { classify } from '@/lib/bands';
import { derive, type Values } from '@/lib/calc/derive';
import { atheromaGrade, type MvRepair } from '@/lib/calc/tee';
import { buildReport, reportToText } from '@/lib/report/buildReport';
import { search } from '@/lib/search';
import { EMPTY_REPORT, type TeeFields } from '@/lib/store';

const D = (v: Values, signs: SignId[] = [], mvRepair?: MvRepair) => derive(v, 'male', { bsa: 'mosteller', diastolic: '2025', signs, mvRepair });
const V = (v: Values, signs: SignId[] = [], mvRepair?: MvRepair) => D(v, signs, mvRepair).verdicts;
const rep = (v: Values, tee: TeeFields = {}, signs: SignId[] = []) =>
  buildReport({ sex: 'male', values: v, signs, derived: D(v, signs, tee.mvRepair), bsaMethod: 'mosteller', diastolicVersion: '2025', fields: { ...EMPTY_REPORT, tee } });
const RIMS = { rimAo: 7, rimAv: 9, rimSup: 12, rimInf: 10, rimPost: 11, rimRupv: 10 };
const FLOW = { rvotD: 26, rvotVti: 26, lvotD: 20, lvotVti: 20 };

describe('dữ liệu TEE', () => {
  it('đủ 28 mặt cắt, id không trùng, theo thứ tự ASE/SCA 2013', () => {
    expect(TEE_STATIONS).toHaveLength(28);
    expect(new Set(TEE_STATIONS.map((s) => s.id)).size).toBe(28);
    expect(TEE_STATIONS[0].id).toBe('me-5c'); expect(TEE_STATIONS.at(-1)!.id).toBe('ue-sax');
    for (const s of TEE_STATIONS) { expect(s.how.length, s.id).toBeGreaterThan(10); expect(s.shows.length, s.id).toBeGreaterThan(10); }
  });
  it('giao thức trỏ tới mặt cắt có thật và nằm trong danh sách chung', () => {
    for (const p of TEE_PROTOCOLS) {
      expect(PROTOCOLS).toContain(p);
      for (const s of p.steps) if (s.tee) expect(TEE_BY_ID[s.tee], `${p.id}: ${s.tee}`).toBeDefined();
      for (const v of p.visuals ?? []) if (v.visual.kind === 'tee') expect(TEE_BY_ID[v.visual.station], v.label).toBeDefined();
      if (p.table) for (const r of p.table.rows) expect(r, `${p.id}: ${r[0]}`).toHaveLength(p.table.head.length);
    }
  });
  it('tìm được mặt cắt, máy tính và câu hỏi TEE', () => {
    expect(search('tiểu nhĩ trái').some((x) => x.focus === 'tee:me-laa')).toBe(true);
    expect(search('PFO').some((x) => x.focus === 'te-pfo')).toBe(true);
    expect(search('Qp/Qs').length).toBeGreaterThan(0);
  });
});

describe('cách đọc số đo TEE', () => {
  it('tiểu nhĩ: 27 cm/s đã là chậm, và không bao giờ kết luận loại trừ huyết khối', () => {
    expect(V({ laaVel: 27 }).laa.level).toBe('moderate'); expect(V({ laaVel: 28 }).laa.level).toBe('normal'); expect(V({}).laa.level).toBe('indeterminate');
    expect(V({ laaVel: 60 }).laa.reasons.join()).toMatch(/vẫn phải nhìn trực tiếp/);
    expect(D({ laaW0: 20, laaW45: 22, laaW90: 25, laaW135: 23 }).get('laaMax')).toBe(25);
    expect(D({ laaW0: 20, laaW45: 22, laaW90: 25 }).get('laaMax')).toBeUndefined();
  });
  it('nghiệm pháp bọt: nơi bọt vào thắng số nhịp', () => {
    expect(V({ bubbleBeat: 7 }, ['bubbleSeptum']).ias.vi).toMatch(/qua vách/);
    expect(V({ bubbleBeat: 2 }, ['bubblePv']).ias.vi).toMatch(/trong phổi/);
    expect(V({ bubbleBeat: 3 }).ias.vi).toMatch(/trong tim/);
    expect(V({ bubbleBeat: 5 }).ias.level).toBe('indeterminate');
    expect(V({ bubbleBeat: 7 }).ias.vi).toMatch(/trong phổi/);
  });
  it('không có bọt chỉ có giá trị khi Valsalva đạt', () => {
    expect(V({}, ['bubbleNone']).ias.level).toBe('indeterminate');
    expect(V({}, ['bubbleNone', 'valsalvaOk']).ias.level).toBe('normal');
  });
  it('phình vách: từ 10 mm một bên hoặc 15 mm tổng', () => {
    expect(V({ asaOne: 10 }).ias.vi).toMatch(/Phình vách/); expect(V({ asaTotal: 15 }).ias.vi).toMatch(/Phình vách/);
    expect(V({ asaOne: 9, asaTotal: 14 }).ias.level).toBe('indeterminate');
  });
  it('thông liên nhĩ: đủ dữ liệu mới gọi là phù hợp', () => {
    expect(D(FLOW).get('qpqs')).toBeCloseTo(2.197, 2);
    expect(V({ asdMax: 18, ...RIMS, ...FLOW }).asd.level).toBe('normal');
    expect(V({ asdMax: 18, ...RIMS }).asd).toMatchObject({ level: 'indeterminate', missing: ['Qp/Qs'] });
    expect(V({ asdMax: 18, ...RIMS, rimInf: 4, ...FLOW }).asd.vi).toMatch(/viền IVC 4 mm/);
    expect(V({ asdMax: 18, ...RIMS, rimInf: 5, ...FLOW }).asd.level).toBe('normal');
    expect(V({ asdMax: 39, ...RIMS, ...FLOW }).asd.vi).toMatch(/38 mm/);
    expect(V({ asdMax: 18, ...RIMS, ...FLOW }, ['asdNotSecundum']).asd.vi).toMatch(/không đóng qua da/);
    expect(V({ asdMax: 18, ...RIMS, ...FLOW }, ['asdRl']).asd.level).toBe('severe');
  });
  it('van hai lá sau sửa: hai bộ mốc, chưa chọn kiểu thì không đọc', () => {
    expect(V({ postMvMg: 7, postMva: 1.6 }).mvrepair.level).toBe('indeterminate');
    expect(V({ postMvMg: 7, postMva: 1.6 }, [], 'surgical').mvrepair.vi).toBe('Hẹp hai lá do sửa van');
    expect(V({ postMvMg: 7, postMva: 2.6 }, [], 'surgical').mvrepair.level).toBe('moderate');
    expect(V({ postMvMg: 6, postMva: 1.8 }, [], 'surgical').mvrepair.level).toBe('normal');
    expect(V({ postMvMg: 5, postMva: 2.4 }, [], 'teer').mvrepair.level).toBe('moderate');
    expect(V({ postMvMg: 4, postMva: 2 }, [], 'teer').mvrepair.level).toBe('normal');
    expect(V({ postMvMg: 4 }, [], 'teer').mvrepair.missing).toEqual(['Diện tích van trên 3D']);
  });
  it('độ xơ vữa khớp với bảng ngưỡng', () => {
    expect([1.9, 2, 3, 3.1, 5, 5.1].map((x) => atheromaGrade(x, false))).toEqual([1, 2, 2, 3, 3, 4]);
    expect(atheromaGrade(2.5, true)).toBe(5); expect(atheromaGrade(1, true)).toBe(1);
    const row = tier3Row('te-plaque');
    const lv = ['normal', 'mild', 'moderate', 'severe'];
    for (const x of [0.5, 1.9, 2, 2.9, 3, 3.1, 4.9, 5, 5.1, 9]) expect(classify(row, 'male', x)!.level, String(x)).toBe(lv[atheromaGrade(x, false) - 1]);
  });
  it('ngưỡng trong bảng cho cùng kết quả với thuật toán ở đúng mốc', () => {
    expect(classify(tier3Row('te-laav'), 'male', 27)!.level).toBe('abnormal'); expect(classify(tier3Row('te-laav'), 'male', 28)!.level).toBe('normal');
    expect(classify(tier3Row('te-asa1'), 'male', 10)!.level).toBe('abnormal'); expect(classify(tier3Row('te-asa2'), 'male', 15)!.level).toBe('abnormal');
    expect(classify(tier3Row('te-qpqs'), 'male', 1.5)!.level).toBe('abnormal'); expect(classify(tier3Row('te-asdmax'), 'male', 38)!.level).toBe('normal');
    expect(classify(tier3Row('te-rim'), 'male', 5)!.level).toBe('normal'); expect(classify(tier3Row('te-rim'), 'male', 4)!.level).toBe('abnormal');
    expect(classify(tier3Row('te-mg-teer'), 'male', 5)!.level).toBe('abnormal'); expect(classify(tier3Row('te-mg-surg'), 'male', 6)!.level).toBe('normal');
  });
});

describe('báo cáo TEE', () => {
  const vnChar = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
  it('không làm TEE thì không có mục TEE', () => {
    const r = rep({ edv: 110, esv: 45 });
    expect(r.title.vi).toBe('Báo cáo siêu âm tim qua thành ngực');
    expect(r.sections.some((s) => s.title.en.startsWith('Transoesophageal'))).toBe(false);
    expect(r.missing.some((m) => m.vi.startsWith('TEE'))).toBe(false);
  });
  it('chỉ TEE: tên báo cáo đổi và không nhắc các mục thường quy của TTE', () => {
    const r = rep({ laaVel: 22 }, { scope: 'tee', laa: 'thrombus', complication: 'none' });
    expect(r.title).toEqual({ vi: 'Báo cáo siêu âm tim qua thực quản', en: 'Transoesophageal echocardiography report' });
    expect(r.missing.map((m) => m.vi).join()).not.toMatch(/LVEF|LAVI|TAPSE|Mô tả van|BSA/);
    expect(r.conclusion[0].vi).toBe('Huyết khối tiểu nhĩ trái.');
    expect(r.guidelines.map((g) => g.vi).join()).toMatch(/nguồn tắc mạch/);
  });
  it('TTE và TEE: vẫn nhắc mục TTE, và nhắc ghi biến chứng', () => {
    const r = rep({}, { scope: 'both', laa: 'clear' });
    expect(r.title.en).toBe('Transthoracic and transoesophageal echocardiography report');
    const miss = r.missing.map((m) => m.vi).join('\n');
    expect(miss).toMatch(/LVEF/); expect(miss).toMatch(/biến chứng/);
  });
  it('không chọn sùi, bóc tách thì không viết gì về chúng', () => {
    const t = reportToText(rep({}, { scope: 'tee', laa: 'clear' }), 'both');
    expect(t).not.toMatch(/sùi|vegetation|bóc tách|dissection|xơ vữa|atheroscl/i);
  });
  it('chưa ghi Valsalva đạt thì không được viết là không có PFO', () => {
    const t = reportToText(rep({}, { scope: 'tee' }, ['bubbleNone']), 'vi');
    expect(t).toMatch(/chưa loại trừ PFO/); expect(t).not.toMatch(/Không thấy shunt/);
  });
  it('bản tiếng Anh sạch và số ý bằng bản tiếng Việt', () => {
    const r = rep({ laaVel: 22, laaDepth: 28, bubbleBeat: 5, asaOne: 12, asdMax: 40, ...RIMS, rimAo: 2, ...FLOW, postMvMg: 7, postMva: 1.5, plaque: 6 },
      { scope: 'both', laa: 'smoke', vegetation: 'aortic', dissection: 'B', mvRepair: 'surgical', complication: 'minor' }, ['asdMulti', 'rvOverload', 'plaqueMobile', 'valsalvaOk']);
    expect(reportToText(r, 'en')).not.toMatch(vnChar);
    for (const c of [...r.conclusion, ...r.sections.flatMap((s) => s.lines)]) { expect(c.vi).toBeTruthy(); expect(c.en).toBeTruthy(); }
  });
});
