import { describe, expect, it } from 'vitest';
import { DEMO_CASE } from '@/data/calculators';
import type { SignId } from '@/data/signs';
import { derive, type Values } from '@/lib/calc/derive';
import { buildReport, reportToText } from '@/lib/report/buildReport';
import { EMPTY_REPORT, type ReportFields } from '@/lib/store';

const make = (values: Values, fields: Partial<ReportFields> = {}, sex: 'male' | 'female' = 'male', signs: SignId[] = []) =>
  buildReport({ sex, values, signs, derived: derive(values, sex, { bsa: 'mosteller', diastolic: '2025', signs }), bsaMethod: 'mosteller', diastolicVersion: '2025', fields: { ...EMPTY_REPORT, ...fields } });

describe('báo cáo', () => {
  it('trống thì không có kết luận nào', () => { const r = make({}); expect(r.isEmpty).toBe(true); expect(r.conclusion).toEqual([]); });
  it('không tự suy diễn bình thường cho phần chưa đo', () => {
    const r = make({ edv: 110, esv: 45 });
    const t = reportToText(r, 'both');
    expect(t).not.toMatch(/van.*bình thường|normal valve|tâm trương|diastolic|màng ngoài tim|pericardi/i);
    expect(r.missing.length).toBeGreaterThan(3);
  });
  it('hẹp van khít đứng đầu kết luận; hai ngôn ngữ cùng số ý', () => {
    const r = make(DEMO_CASE.values, { valves: { as: 'severe', mr: 'mild' } });
    expect(r.conclusion[0].en).toMatch(/aortic stenosis/i);
    for (const c of r.conclusion) { expect(c.vi).toBeTruthy(); expect(c.en).toBeTruthy(); }
    expect(reportToText(r, 'vi')).toContain('0,69');
    expect(reportToText(r, 'en')).toContain('0.69');
  });
  it('bản tiếng Anh không lẫn tiếng Việt', () => {
    const r = make(DEMO_CASE.values, { quality: 'good', rhythm: 'sinus', wallMotion: 'normal', valves: { as: 'severe', mr: 'mild' }, pericardium: 'none', thrombus: 'none' });
    expect(reportToText(r, 'en')).not.toMatch(/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i);
  });
  it('giá trị ngoài khoảng được liệt kê và không dùng', () => {
    const r = make({ height: 1.7, weight: 70, edv: 110, esv: 45 });
    expect(r.rejected.length).toBe(1);
    expect(reportToText(r, 'vi')).not.toMatch(/BSA \d/);
  });
  it('rung nhĩ: không in độ rối loạn tâm trương', () => {
    const v = { e: 1.1, a: 0.5, eSeptal: 5, eLateral: 6, trVmax: 3 };
    expect(reportToText(make(v, { rhythm: 'sinus' }), 'en')).toMatch(/Grade III/);
    const af = reportToText(make(v, { rhythm: 'af' }), 'both');
    expect(af).not.toMatch(/Grade I|độ I/);
    expect(af).toMatch(/Rung nhĩ: áp lực nhĩ trái tăng \(theo ASE 2025, lưu đồ rung nhĩ\)/);
    expect(reportToText(make({ e: 0.7, trVmax: 2.4 }, { rhythm: 'af' }), 'vi')).toMatch(/chưa đủ dữ liệu để ước tính áp lực nhĩ trái/);
    expect(reportToText(make(v, { rhythm: 'af', prosthesis: { mv: 'bio' } }), 'vi')).not.toMatch(/lưu đồ rung nhĩ/);
  });
  it('van ĐMC nhân tạo không bao giờ bị đọc thành hẹp van tự nhiên', () => {
    const r = make(DEMO_CASE.values, { prosthesis: { av: 'bio' }, valves: { as: 'severe' } });
    const t = reportToText(r, 'both');
    expect(t).not.toMatch(/hẹp (khít |rất khít )?van ĐMC|aortic stenosis/i);
    expect(t).toMatch(/Van ĐMC nhân tạo sinh học/); expect(t).toMatch(/EOA /);
  });
  it('van hai lá nhân tạo: không có MVA theo PHT, không phân độ tâm trương', () => {
    const t = reportToText(make({ e: 2.1, a: 0.6, eSeptal: 5, eLateral: 6, trVmax: 3, mvPht: 220, mvMg: 9, hr: 80 }, { prosthesis: { mv: 'mech' } }), 'both');
    expect(t).not.toMatch(/MVA|Grade I|độ I/); expect(t).toMatch(/không phân độ tâm trương/); expect(t).toMatch(/tắc nghẽn/);
  });
  it('hở van: số đo không tự thành kết luận, chỉ nhắc chọn mức độ hoặc báo mâu thuẫn', () => {
    const v = { arVc: 0.7, arPht: 180 };
    const none = make(v);
    expect(none.conclusion).toEqual([]); expect(none.missing.some((m) => /Chọn mức độ hở van ĐMC/.test(m.vi))).toBe(true);
    const wrong = make(v, { valves: { ar: 'mild' } });
    expect(wrong.missing.some((m) => /Mâu thuẫn.*hở van ĐMC/.test(m.vi))).toBe(true);
    const ok = make(v, { valves: { ar: 'severe' } });
    expect(ok.conclusion[0].vi).toMatch(/Hở van ĐMC nặng/); expect(ok.missing.some((m) => /Mâu thuẫn/.test(m.vi))).toBe(false);
    expect(ok.guidelines.some((g) => /ASE 2017/.test(g.vi))).toBe(true);
  });
  it('bản tiếng Anh của mọi dòng van mới không lẫn tiếng Việt', () => {
    const all = { arVc: 0.7, arPht: 180, arPisaR: 0.7, arPisaVa: 40, arVmax: 4, arVti: 150, aoEdv: 25, mrVc: 0.5, pisaR: 0.7, pisaVa: 40, mrVmax: 5, mrVti: 150, trVc: 0.8, trPisaR: 0.8, trPisaVa: 28, trVmax: 3, trVti: 90, tvAnn: 42, height: 160, weight: 55, hr: 80, lvotD: 20, lvotVti: 20, avVti: 90, avVmax: 4, avMg: 40, avAt: 120, avEt: 300, e: 2, mvMg: 8, mvPht: 150, mvProsVti: 50 };
    for (const prosthesis of [{}, { av: 'mech', mv: 'bio' }] as const) expect(reportToText(make({ ...all, mvaPlan: 1.2 }, { prosthesis, valves: { ar: 'severe', mr: 'moderate', tr: 'severe' } }), 'en')).not.toMatch(/[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i);
  });
});
