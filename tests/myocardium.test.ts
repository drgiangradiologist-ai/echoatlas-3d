import { describe, expect, it } from 'vitest';
import { DEMO_CASE, INPUT_BY_ID } from '@/data/calculators';
import { MODULE_BY_SLUG } from '@/data/modules';
import { SIGNS, type SignId } from '@/data/signs';
import { derive, type Values } from '@/lib/calc/derive';
import { hcmRiskScd, iwtScore } from '@/lib/calc/myocardium';
import { buildReport, reportToText } from '@/lib/report/buildReport';
import { EMPTY_REPORT, type ReportFields } from '@/lib/store';

const D = (values: Values, signs: SignId[] = []) => derive(values, 'male', { bsa: 'mosteller', diastolic: '2025', signs });
const V = (values: Values, signs: SignId[] = []) => D(values, signs).verdicts;
const report = (values: Values, signs: SignId[] = [], fields: Partial<ReportFields> = {}) =>
  buildReport({ sex: 'male', values, signs, derived: D(values, signs), bsaMethod: 'mosteller', diastolicVersion: '2025', fields: { ...EMPTY_REPORT, ...fields } });
const text = (...a: Parameters<typeof report>) => reportToText(report(...a), 'both');
const VIET = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;

it('dấu hiệu: id không trùng', () => expect(new Set(SIGNS.map((s) => s.id)).size).toBe(SIGNS.length));

describe('HCM', () => {
  it('Risk-SCD khớp phép tính tay', () => {
    // PI = 3,18797 − 1,17708 + 1,16587 + 0,26767 − 0,80997 = 2,63446 → 1 − 0,998^13,936
    expect(hcmRiskScd({ wall: 20, la: 45, grad: 60, age: 45, fh: false, nsvt: false, syncope: false })).toBeCloseTo(2.75, 2);
    // thêm cả ba yếu tố lâm sàng: PI tăng 2,00120
    expect(hcmRiskScd({ wall: 20, la: 45, grad: 60, age: 45, fh: true, nsvt: true, syncope: true })).toBeCloseTo((1 - 0.998 ** Math.exp(2.634455 + 2.00120368)) * 100, 3);
  });
  const base = { maxWall: 20, laDiam: 45, lvotGradRest: 20, age: 45 };
  it('chênh áp nghỉ < 50 mà chưa Valsalva thì không ra điểm và nói rõ vì sao', () => {
    const d = D(base);
    expect(d.get('hcmRisk')).toBeUndefined(); expect(d.issue('hcmRisk')).toMatch(/Valsalva/);
    expect(D({ ...base, lvotGradProv: 60 }).get('hcmRisk')).toBeCloseTo(2.75, 2);
  });
  it('chênh áp gắng sức không đi vào Risk-SCD nhưng tính vào chênh áp lớn nhất', () => {
    const d = D({ ...base, lvotGradProv: 25, lvotGradEx: 90 });
    expect(d.get('lvotMax')).toBe(90);
    expect(d.get('hcmRisk')).toBeCloseTo(D({ ...base, lvotGradProv: 25 }).get('hcmRisk')!, 6);
  });
  it.each([[{ age: 15 }, /16 tuổi/], [{ maxWall: 36 }, /35 mm/], [{ maxWall: 12 }, /chưa đạt/]])('ngoài phạm vi dùng thang điểm %j', (p, re) => {
    const d = D({ ...base, lvotGradProv: 60, ...p });
    expect(d.get('hcmRisk')).toBeUndefined(); expect(d.issue('hcmRisk')).toMatch(re);
  });
  it('nghỉ 20, chưa kích thích: không được gọi là không tắc nghẽn', () => {
    const v = V(base).hcm;
    expect(v.vi).toMatch(/chưa kích thích/); expect(v.missing).toContain('Chênh áp LVOT khi Valsalva');
    expect(V({ ...base, lvotGradProv: 20 }).hcm.vi).toMatch(/kể cả khi kích thích/);
  });
  it('mốc 30 và 50 mmHg, 13 và 15 mm', () => {
    expect(V({ ...base, lvotGradRest: 30 }).hcm.vi).toMatch(/tắc nghẽn lúc nghỉ/);
    expect(V({ ...base, lvotGradProv: 50 }).hcm).toMatchObject({ level: 'severe' });
    expect(V({ maxWall: 12, lvotGradRest: 5, lvotGradProv: 8 }).hcm.level).toBe('normal');
    expect(V({ maxWall: 13, lvotGradRest: 5, lvotGradProv: 8 }).hcm.level).toBe('indeterminate');
    expect(V({ maxWall: 15, lvotGradRest: 5, lvotGradProv: 8 }).hcm.level).toBe('moderate');
  });
  it('báo cáo ghi rõ ba yếu tố lâm sàng đã dùng để tính', () => {
    const t = text({ ...base, lvotGradProv: 60 }, ['nsvt']);
    expect(t).toMatch(/đột tử trong gia đình không, nhịp nhanh thất không bền bỉ có/); expect(t).toMatch(/NSVT yes, unexplained syncope no/);
  });
});

describe('amyloid', () => {
  it('điểm IWT: từng mốc', () => {
    expect(iwtScore({ rwt: 0.61, ee: 12, tapse: 18, gls: -12.5, sab: 3 })).toBe(10);
    expect(iwtScore({ rwt: 0.6, ee: 11, tapse: 19, gls: -13, sab: 2.9 })).toBe(0);
  });
  const typical = { ivsd: 16, pwd: 15, lvidd: 40, e: 0.95, a: 0.35, eSeptal: 3.5, eLateral: 4.5, glsApical: -16, glsMid: -8, glsBasal: -5 };
  it('gợi ý, chưa rõ, không gợi ý', () => {
    expect(V(typical).amyloid.level).toBe('severe');
    expect(V({ ivsd: 14, pwd: 13, lvidd: 45, e: 0.9, a: 0.8, eSeptal: 5, eLateral: 7 }).amyloid.level).toBe('moderate');
    expect(V({ ivsd: 9, pwd: 9, lvidd: 48, e: 0.8, a: 0.6, eSeptal: 10, eLateral: 13, glsApical: -22, glsMid: -20, glsBasal: -18 }).amyloid.level).toBe('normal');
    expect(V({ ivsd: 14, pwd: 13 }).amyloid.level).toBe('indeterminate');
  });
  it('không tự viết vào báo cáo của ca không hỏi tới amyloid', () => {
    expect(text(DEMO_CASE.values)).not.toMatch(/amyloid/i);
    expect(text(typical)).toMatch(/protein đơn dòng/);
  });
  it('không bao giờ nêu thể AL hay ATTR', () => expect(text(typical, ['thickOther'])).not.toMatch(/ATTR|\bAL\b/));
});

describe('co thắt', () => {
  it('tiêu chuẩn Mayo: vách dịch chuyển kèm e′ vách ≥ 9 hoặc TM gan ≥ 0,79', () => {
    expect(V({ eSeptal: 9 }, ['septalShift']).constriction.level).toBe('severe');
    expect(V({ eSeptal: 8.5, hvRev: 32, hvD: 40 }, ['septalShift']).constriction.level).toBe('severe');
    expect(V({ eSeptal: 8.5, hvRev: 31, hvD: 40 }, ['septalShift']).constriction.level).toBe('moderate');
    expect(V({ eSeptal: 12, hvRev: 38, hvD: 40 }, ['septalShift']).constriction.vi).toMatch(/cả ba/);
  });
  it('e′ vách cao một mình ở người khoẻ không thành co thắt', () => {
    expect(V({ eSeptal: 12, eLateral: 15 }).constriction.level).toBe('indeterminate');
    expect(text({ eSeptal: 12, eLateral: 15 })).not.toMatch(/co thắt|constrict/i);
  });
  it('nghi co thắt thì báo cáo không phân độ tâm trương', () => {
    const t = text({ e: 1.05, a: 0.5, eSeptal: 13, eLateral: 10, trVmax: 2.5 }, ['septalShift'], { rhythm: 'sinus' });
    expect(t).toMatch(/không phân độ tâm trương vì e′ vách cao/); expect(t).not.toMatch(/Grade I|độ I/);
  });
});

describe('ép tim', () => {
  it('biến thiên hô hấp: mẫu số là lúc thở ra', () => {
    const d = D({ mvEExp: 0.8, mvEInsp: 0.5, tvEExp: 0.4, tvEInsp: 0.7 });
    expect(d.get('mvResp')).toBeCloseTo(37.5, 6); expect(d.get('tvResp')).toBeCloseTo(75, 6);
  });
  it('chiều ngược thì không in số', () => { const d = D({ mvEExp: 0.5, mvEInsp: 0.8 }); expect(d.get('mvResp')).toBeUndefined(); expect(d.issue('mvResp')).toMatch(/thở máy/); });
  it('không có số đo thì không nói là không có dấu hiệu', () => {
    expect(V({ effDepth: 22 }).tamponade.level).toBe('indeterminate');
    expect(text({ effDepth: 22 })).not.toMatch(/không loại trừ chèn ép|RV lõm/);
  });
  it('đếm dấu hiệu', () => {
    expect(V({ ivcD: 24, ivcCollapse: 30 }).tamponade.level).toBe('moderate');
    expect(V({ ivcD: 24, ivcCollapse: 30, mvEExp: 0.8, mvEInsp: 0.5 }).tamponade.level).toBe('severe');
    expect(V({}, ['rvCollapse']).tamponade.level).toBe('severe');
    expect(V({ ivcD: 15, ivcCollapse: 60 }).tamponade).toMatchObject({ level: 'info' });
  });
  it('báo cáo: mức lượng dịch lấy theo bề dày khi chưa chọn, nhắc khi lệch', () => {
    expect(text({ effDepth: 22 })).toMatch(/lượng nhiều/);
    const r = report({ effDepth: 22 }, [], { pericardium: 'small' });
    expect(r.missing.some((m) => /Mâu thuẫn.*22 mm/.test(m.vi))).toBe(true); expect(reportToText(r, 'vi')).toMatch(/lượng ít/);
  });
  it('dấu hiệu ép tim đứng đầu kết luận', () => expect(report({ effDepth: 22, ivcD: 25, ivcCollapse: 20 }, ['rvCollapse'], { valves: { as: 'severe' } }).conclusion[0].en).toMatch(/tamponade/));
});

describe('tăng áp phổi', () => {
  it('ba dấu hiệu cùng nhóm A chỉ tính một nhóm', () => {
    const v = V({ trVmax: 2.9, rvBasal: 50, lvBasal: 40, lvEi: 1.4 }, ['septalFlat']).ph;
    expect(v.level).toBe('moderate'); expect(v.reasons[1]).toMatch(/^nhóm A/);
    expect(V({ trVmax: 2.9, rvBasal: 50, lvBasal: 40, rvotAt: 80 }).ph.level).toBe('severe');
  });
  it('IVC giãn nhưng xẹp tốt không tính là nhóm C', () => {
    expect(V({ trVmax: 2.9, rvotAt: 80, ivcD: 23, ivcCollapse: 60 }).ph.level).toBe('moderate');
    expect(V({ trVmax: 2.9, rvotAt: 80, ivcD: 23, ivcCollapse: 40 }).ph.level).toBe('severe');
  });
  it('không đo được TR: phải xem đủ hai nhóm mới được nói thấp', () => {
    expect(V({}, ['noTr']).ph.level).toBe('indeterminate');
    expect(V({ rvotAt: 130, raArea: 14 }, ['noTr']).ph.level).toBe('normal');
    expect(V({ rvotAt: 80, raArea: 22 }, ['noTr']).ph.level).toBe('moderate');
  });
  it('nhắc nhóm chưa đánh giá khi còn có thể đổi mức', () => {
    expect(V({ trVmax: 2.5 }).ph.missing).toHaveLength(3); expect(V({ trVmax: 3.6 }).ph.missing).toEqual([]);
  });
});

describe('thuyên tắc phổi', () => {
  it('mốc biên và dấu 60/60 cần cả hai vế', () => {
    expect(V({ rvBasal: 40, lvBasal: 40 }).pe.level).toBe('moderate');
    expect(V({ rvBasal: 39, lvBasal: 40, tapse: 16 }).pe.level).toBe('info');
    expect(V({ rvotAt: 55, trVmax: 3 }).pe.reasons).toContain('dấu 60/60');
    expect(V({ rvotAt: 55, trVmax: 4.2 }).pe.reasons.join()).not.toMatch(/60\/60/);
  });
  it('luôn nhắc siêu âm không loại trừ, và chỉ nói khi được hỏi', () => {
    const n = { rvBasal: 34, lvBasal: 44, tapse: 22 };
    expect(text(n, [], { indication: 'Nghi thuyên tắc phổi' })).toMatch(/không loại trừ thuyên tắc phổi/);
    expect(text(n)).not.toMatch(/thuyên tắc phổi|embolism/i);
  });
  it('huyết khối tim phải lên đầu và báo mâu thuẫn với lựa chọn "không huyết khối"', () => {
    const r = report({ rvBasal: 50, lvBasal: 38 }, ['rightClot'], { thrombus: 'none' });
    expect(r.conclusion[0].en).toMatch(/Right heart thrombus/); expect(r.missing.some((m) => /Mâu thuẫn.*huyết khối/.test(m.vi))).toBe(true);
  });
});

it('bản tiếng Anh không lẫn tiếng Việt khi nhập mọi thứ của nhóm cơ tim', () => {
  const values: Values = Object.fromEntries(Object.values(INPUT_BY_ID).map((d) => [d.id, d.usual ? (d.usual[0] + d.usual[1]) / 2 : (d.min + d.max) / 2]));
  const all = SIGNS.map((s) => s.id);
  const chosen: Values = { ...values, esv: 50, edv: 120, maxWall: 22, lvotGradRest: 40, lvotGradProv: 80, mvEExp: 0.9, mvEInsp: 0.6, tvEExp: 0.4, tvEInsp: 0.7, ivcD: 25, ivcCollapse: 30, rvEda: 30, rvEsa: 20 };
  for (const signs of [all, [] as SignId[]]) expect(reportToText(report(chosen, signs, { quality: 'good', rhythm: 'sinus', wallMotion: 'normal' }), 'en')).not.toMatch(VIET);
});

it('hai mốc TAPSE khác nhau được giữ riêng: 17 mm cho RV nói chung, 16 mm cho thuyên tắc phổi', () => {
  expect(MODULE_BY_SLUG['pulmonary-embolism'].cutoffs.find((c) => c.id === 'pe-tapse')!.limits.all).toEqual([16]);
  expect(MODULE_BY_SLUG['rv-function'].cutoffs.find((c) => c.id === 'tapse')!.limits.all![0]).toBe(17);
});
