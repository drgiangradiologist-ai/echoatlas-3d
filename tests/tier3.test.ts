import { describe, expect, it } from 'vitest';
import { classify } from '@/lib/bands';
import { SEGMENTS } from '@/data/segments';
import { rivalSigns, type SignId } from '@/data/signs';
import { tier3Row } from '@/data/tier3';
import { derive, type Values } from '@/lib/calc/derive';
import { attribute, EMPTY_WALL_MOTION, motionOf, readSegment, readStress, summarize, wmsiRisk, type Score, type WallMotion } from '@/lib/calc/wallMotion';
import { buildReport, reportToText } from '@/lib/report/buildReport';
import { EMPTY_REPORT, type ReportFields } from '@/lib/store';

const D = (v: Values, signs: SignId[] = []) => derive(v, 'male', { bsa: 'mosteller', diastolic: '2025', signs });
const V = (v: Values, signs: SignId[] = []) => D(v, signs).verdicts;
const all = (s: Score, n = 16) => Object.fromEntries(SEGMENTS.slice(0, n).map((x) => [x.n, s])) as WallMotion['rest'];
const wm = (p: Partial<WallMotion>): WallMotion => ({ ...EMPTY_WALL_MOTION, ...p });
const rep = (v: Values, o: { signs?: SignId[]; fields?: Partial<ReportFields>; wm?: WallMotion } = {}) =>
  buildReport({ sex: 'male', values: v, signs: o.signs ?? [], derived: D(v, o.signs), bsaMethod: 'mosteller', diastolicVersion: '2025', fields: { ...EMPTY_REPORT, ...o.fields }, wallMotion: o.wm });
const vi = (r: ReturnType<typeof rep>) => r.conclusion.map((c) => c.vi).join('\n');

describe('điểm vận động vùng', () => {
  it('WMSI chỉ tính khi chấm hết, vùng không thấy rõ bị loại khỏi mẫu số', () => {
    expect(summarize(wm({ rest: { 1: 3 } }), 'rest').wmsi).toBeUndefined();
    expect(summarize(wm({ rest: all(1) }), 'rest').wmsi).toBe(1);
    expect(summarize(wm({ rest: { ...all(1), 1: 3, 7: 3, 13: 0 } }), 'rest').wmsi).toBeCloseTo((13 + 6) / 15);
    expect(summarize(wm({ rest: all(0) }), 'rest').wmsi).toBeUndefined();
  });
  it('mô hình 17 vùng đòi thêm đỉnh mỏm', () => {
    expect(summarize(wm({ model: 17, rest: all(1) }), 'rest').blank).toBe(1);
    expect(summarize(wm({ model: 17, rest: all(1, 17) }), 'rest').wmsi).toBe(1);
  });
  // nghỉ, liều thấp, đỉnh → cách đọc (BSE bảng 6)
  it.each([
    [1, undefined, 1, 'normal'], [1, undefined, 2, 'ischaemia'], [1, undefined, 4, 'ischaemia'], [2, undefined, 2, 'unchanged'], [2, undefined, 3, 'ischaemia'],
    [2, undefined, 1, 'viable'], [3, undefined, 1, 'viable'], [3, 2, 3, 'biphasic'], [3, 1, 2, 'biphasic'], [3, 2, 2, 'viable'], [3, 3, 3, 'scar'], [3, undefined, 4, 'scar'], [4, undefined, 3, 'scar'],
    [undefined, undefined, 1, 'pending'], [1, undefined, 0, 'pending'],
  ] as const)('%s → %s → %s: %s', (r, l, p, want) => expect(readSegment(r as Score, l as Score, p as Score)).toBe(want));
  it('gom vùng thiếu máu theo nhánh vành và báo chưa đủ khi còn vùng trống', () => {
    const r = readStress(wm({ rest: all(1), peak: { ...all(1), 1: 3, 7: 3, 13: 3, 4: 2 } }));
    expect(r.territories).toEqual([{ ids: ['LAD'], count: 3 }, { ids: ['RCA'], count: 1 }]); expect(r.complete).toBe(true);
    expect(readStress(wm({ rest: all(1), peak: { 1: 3 } })).complete).toBe(false);
    expect(readStress(wm({ rest: all(1), peak: { ...all(1), 5: 0 } })).complete).toBe(true);
    expect(readStress(EMPTY_WALL_MOTION).complete).toBe(false);
  });
  it('vùng cấp máu để ngỏ: chỉ chốt một nhánh khi nhánh đó giải thích được hết', () => {
    expect(attribute([6, 12])).toEqual([{ ids: ['LAD', 'LCx'], count: 2 }]);
    expect(attribute([5, 6])).toEqual([{ ids: ['LCx'], count: 2 }]);
    expect(attribute([4, 10, 11])).toEqual([{ ids: ['RCA'], count: 3 }]);
    expect(attribute([1, 7, 15, 5])).toEqual([{ ids: ['LAD'], count: 3 }, { ids: ['LCx', 'RCA'], count: 1 }]);
    expect(attribute([])).toEqual([]);
  });
  it('nhóm nguy cơ theo WMSI', () => expect([1, 1.06, 1.7, 1.71].map((x) => wmsiRisk(x).rate)).toEqual(['0,8%', '2,6%', '2,6%', '5,5%']));
  it('hệ số cho mô hình tim: 17 số, vùng vô động đứng yên, vùng loạn động đi ngược', () => {
    const m = motionOf(wm({ rest: { 1: 3, 2: 4, 3: 2 } }), 'rest');
    expect(m).toHaveLength(17); expect(m[0]).toBe(0); expect(m[1]).toBeLessThan(0); expect(m[2]).toBeGreaterThan(0); expect(m[2]).toBeLessThan(1); expect(m[3]).toBe(1);
  });
});

describe('gắng sức', () => {
  it('nhịp đích', () => {
    expect(V({ age: 60, hrPeak: 136 }).stress.level).toBe('normal');
    expect(V({ age: 60, hrPeak: 135 }).stress.level).toBe('moderate');
    expect(V({ hrPeak: 150 }).stress.missing).toEqual(['Tuổi']);
  });
  const as = { lvotD: 20, lvotVti: 12, avVti: 50 };
  it('AVA thấp chênh áp thấp: khít thật, giả khít, không có dự trữ', () => {
    expect(V({ ...as, dseLvotVti: 16, dseAvVti: 70, dseMg: 45 }).lflg.level).toBe('severe');
    expect(V({ ...as, dseLvotVti: 16, dseAvVti: 45, dseMg: 28 }).lflg.level).toBe('mild');
    expect(V({ ...as, dseLvotVti: 13, dseAvVti: 53, dseMg: 32 }).lflg.level).toBe('indeterminate');
    expect(V(as).lflg.level).toBe('indeterminate');
  });
  it('AVA quy đổi dùng thời gian tống máu, không dùng LVEF, và cần lưu lượng tăng', () => {
    const d = D({ ...as, avEt: 300, dseLvotVti: 16, dseAvVti: 60, dseEt: 280 });
    const sv = 0.785 * 4 * 12, sv2 = 0.785 * 4 * 16, q = sv / 0.3, q2 = sv2 / 0.28, a = sv / 50, a2 = sv2 / 60;
    expect(d.get('qRest')).toBeCloseTo(q, 0); expect(d.get('avaProj')).toBeCloseTo(a + ((a2 - a) / (q2 - q)) * (250 - q), 2);
    const flat = D({ ...as, avEt: 300, dseLvotVti: 12.5, dseAvVti: 52, dseEt: 300 });
    expect(flat.get('avaProj')).toBeUndefined(); expect(flat.issue('avaProj')).toMatch(/dưới 15%/);
  });
  it('tâm trương: E/e′ và TR phải cùng bất thường', () => {
    const e = { exE: 1.5, exESeptal: 8, exELateral: 10 };
    expect(V({ ...e, exTr: 3.2 }).exdiastolic.level).toBe('severe');
    expect(V({ ...e, exTr: 2.6 }).exdiastolic.level).toBe('indeterminate');
    expect(V({ ...e, exTr: 3 }).exdiastolic.level).toBe('moderate');
    expect(V({ exE: 1, exESeptal: 11, exELateral: 13, exTr: 3.2 }).exdiastolic.vi).toMatch(/đơn độc/);
    expect(V({ exE: 1, exESeptal: 11, exELateral: 13, exTr: 2.6 }).exdiastolic.level).toBe('normal');
  });
  it('thuốc giãn mạch dùng mốc riêng và không đọc nhịp đích', () => {
    const lv = (x: number, m?: 'vasodilator' | 'bike') => classify(tier3Row('st-lvcr', m), 'male', x)!.level;
    expect([lv(1.5, 'bike'), lv(1.5, 'vasodilator'), lv(2, 'bike'), lv(2.01)]).toEqual(['abnormal', 'normal', 'abnormal', 'normal']);
    expect(tier3Row('st-hr', 'vasodilator').measurement).toBeUndefined();
    expect(classify(tier3Row('st-mvmg', 'dobutamine'), 'male', 17)!.level).toBe('normal'); expect(classify(tier3Row('st-mvmg'), 'male', 17)!.level).toBe('abnormal');
  });
});

describe('VExUS', () => {
  it.each([
    [{ ivcD: 18 }, [], 'normal'], [{ ivcD: 22, portalMax: 30, portalMin: 25 }, ['hvNormal', 'renalCont'], 'mild'], [{ ivcD: 22, portalMax: 30, portalMin: 10 }, ['hvBlunted', 'renalBi'], 'moderate'],
    [{ ivcD: 22, portalMax: 30, portalMin: 10 }, ['hvReversal'], 'severe'], [{ ivcD: 22 }, ['hvReversal'], 'indeterminate'],
  ] as [Values, SignId[], string][])('%o %o → %s', (v, s, want) => expect(V(v, s).vexus.level).toBe(want));
  it('dạng sóng của cùng một tĩnh mạch loại trừ nhau', () => { expect(rivalSigns('hvReversal').sort()).toEqual(['hvBlunted', 'hvNormal']); expect(rivalSigns('pdaRl')).toEqual([]); });
});

describe('nhi', () => {
  it('ống động mạch: đếm dấu hiệu, shunt phải–trái không đọc theo bảng', () => {
    expect(V({ pdaD: 2, laAo: 1.6, pdaEndV: 0.8 }).pda.level).toBe('severe');
    expect(V({ pdaD: 1.2, laAo: 1.2, pdaEndV: 2.4 }, ['daoAnte']).pda.level).toBe('normal');
    expect(V({ pdaD: 1.2 }).pda.level).toBe('indeterminate');
    expect(V({ pdaD: 1, laAo: 1.1 }, ['pdaRl']).pda.vi).toMatch(/phải–trái/);
  });
  it.each([[1.9, undefined, /Không giãn/], [2, undefined, /Chỉ giãn/], [2.5, undefined, /Phình nhỏ/], [5, 5, /cỡ vừa/], [10, 5, /khổng lồ/], [6, 8, /khổng lồ/], [undefined, 8, /khổng lồ/]] as const)('Kawasaki z %s, %s mm', (z, d, re) => expect(V({ corZ: z, corD: d } as Values).kawasaki.vi).toMatch(re));
  it('bảng ngưỡng và cách đọc Kawasaki khớp nhau ở từng mốc', () => {
    for (const z of [1.9, 2, 2.4, 2.5, 4.9, 5, 9.9, 10]) expect(classify(tier3Row('pd-z'), 'male', z)!.label.toLowerCase().split(' ').pop(), String(z)).toBe(V({ corZ: z, corD: 4 }).kawasaki.vi.toLowerCase().split(' ').pop());
    expect(classify(tier3Row('pd-pda'), 'male', 3)!.label).toBe('Vừa'); expect(classify(tier3Row('pd-pda'), 'male', 3.1)!.label).toBe('Lớn');
  });
});

describe('báo cáo gắng sức', () => {
  const lad = wm({ rest: all(1), peak: { ...all(1), 1: 3, 7: 3, 13: 2 } });
  it('nêu số vùng, tên vùng và nhánh nghi ngờ', () => {
    const r = rep({ age: 60, hr: 70, hrPeak: 140 }, { wm: lad, fields: { stress: { modality: 'bike' } } });
    expect(r.conclusion[0].vi).toMatch(/3 vùng .*LAD/); expect(r.title.vi).toMatch(/gắng sức/); expect(reportToText(r, 'en')).toMatch(/STRESS ECHO/);
  });
  it('không có rối loạn vận động nhưng chưa đạt nhịp đích: không viết như âm tính', () => {
    const none = wm({ rest: all(1), peak: all(1) });
    expect(vi(rep({ age: 60, hrPeak: 110 }, { wm: none }))).toMatch(/chưa loại trừ thiếu máu/);
    expect(vi(rep({ age: 60 }, { wm: none }))).toMatch(/chưa có nhịp tim đỉnh/);
    expect(vi(rep({ age: 60, hrPeak: 150 }, { wm: none }))).not.toMatch(/chưa/);
    expect(vi(rep({ age: 60, hrPeak: 90 }, { wm: none, fields: { stress: { modality: 'vasodilator' } } }))).not.toMatch(/chưa/);
  });
  it('chấm dở thì không kết luận không có thiếu máu', () => {
    const r = rep({ age: 60, hrPeak: 150 }, { wm: wm({ rest: all(1), peak: { 1: 1 } }) });
    expect(vi(r)).not.toMatch(/Không có rối loạn/); expect(r.missing.some((m) => /chấm điểm đủ/.test(m.vi))).toBe(true);
  });
  it('điểm lúc nghỉ đi vào phần thất trái và báo mâu thuẫn', () => {
    const w = wm({ rest: { ...all(1), 4: 3, 10: 2 } });
    expect(reportToText(rep({}, { wm: w }), 'vi')).toMatch(/giảm động \(dưới, giữa\); vô động \(dưới, đáy\)/);
    expect(rep({}, { wm: w, fields: { wallMotion: 'normal' } }).missing.some((m) => /Mâu thuẫn.*vận động vùng/.test(m.vi))).toBe(true);
    expect(rep({}, { wm: wm({ rest: { ...all(1), 5: 0 } }) }).sections.flatMap((s) => s.lines).some((l) => /Không ghi nhận rối loạn/.test(l.vi))).toBe(false);
  });
  it('không gắng sức thì báo cáo không nhắc tới', () => { const r = rep({ age: 60, hr: 70 }); expect(r.title.vi).not.toMatch(/gắng sức/); expect(JSON.stringify(r)).not.toMatch(/gắng sức/i); });
  it('dưới 18 tuổi thì ghi rõ ngưỡng người lớn', () => { expect(reportToText(rep({ age: 5 }), 'vi')).toMatch(/dưới 18 tuổi/); expect(reportToText(rep({ age: 18 }), 'vi')).not.toMatch(/dưới 18 tuổi/); });
  it('bản tiếng Anh không lẫn tiếng Việt', () => {
    const w = wm({ model: 17, rest: { ...all(1, 17), 1: 2, 2: 3, 3: 3, 4: 2, 5: 4 }, low: { ...all(1, 17), 2: 2, 3: 2 }, peak: { ...all(1, 17), 1: 2, 2: 3, 3: 2, 4: 1, 5: 4, 6: 3, 7: 0 } });
    const v: Values = { age: 60, hr: 70, hrPeak: 120, sbpRest: 130, sbpPeak: 170, dobuMax: 40, mets: 6, edv: 120, esv: 60, edvPeak: 110, esvPeak: 40, cfvRest: 25, cfvPeak: 40, exE: 1.5, exESeptal: 8, exELateral: 10, exTr: 3.2, avMg: 30, exAvMg: 55, exMvMg: 16, ivcD: 22, ivcCollapse: 30, lvotD: 20, lvotVti: 12, avVti: 50, dseLvotVti: 16, dseAvVti: 70, dseMg: 45, avEt: 300, dseEt: 280 };
    for (const m of ['treadmill', 'bike', 'dobutamine', 'vasodilator'] as const) for (const stopped of ['target', 'symptoms', 'wallMotion', 'bp', 'arrhythmia', 'protocol'] as const)
      expect(reportToText(rep(v, { wm: w, fields: { stress: { modality: m, symptoms: 'atypical', ecg: 'nondiagnostic', stopped } } }), 'en')).not.toMatch(/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i);
  });
});
