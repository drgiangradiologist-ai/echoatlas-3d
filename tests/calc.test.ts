import { describe, expect, it } from 'vitest';
import { CALCULATORS, DEMO_CASE, INPUT_BY_ID, type InputId } from '@/data/calculators';
import { MODULE_BY_SLUG, MODULES } from '@/data/modules';
import { bandIndex, bandsOf, classify, rowApplies } from '@/lib/bands';
import * as A from '@/lib/calc/algorithms';
import { CALC_OUTPUTS, derive, OUTPUTS, type Values } from '@/lib/calc/derive';
import * as F from '@/lib/calc/formulas';

const O = { bsa: 'mosteller', diastolic: '2025', signs: [] } as const;

describe('công thức', () => {
  it.each([
    ['BSA Mosteller 180 cm, 80 kg', F.bsaMosteller(180, 80), 2.0, 2],
    ['BSA Du Bois 180 cm, 80 kg', F.bsaDuBois(180, 80), 1.996, 2],
    ['LVEF 120/50', F.ejectionFraction(120, 50), 58.33, 1],
    ['LV mass 10/50/10', F.lvMassCube(10, 50, 10), 181.9, 0],
    ['RWT 10/50', F.relativeWallThickness(10, 50), 0.4, 3],
    ['SV 20 mm × 20 cm', F.strokeVolume(20, 20), 62.83, 1],
    ['AVA 20 mm, 20/100', F.avaContinuity(20, 20, 100), 0.628, 2],
    ['Bernoulli 4 m/s', F.bernoulli(4), 64, 5],
    ['RVSP 3 m/s + 8', F.rvsp(3, 8), 44, 5],
    ['MVA PHT 220', F.mvaPht(220), 1, 5],
    ['EROA r 1 cm, Va 40, Vmax 5', F.eroaPisa(1, 40, 5), 0.503, 2],
    ['Sai số vận tốc 60°', F.velocityErrorPct(60), 50, 5],
    ['Sai số chênh áp 60°', F.gradientErrorPct(60), 75, 5],
    ['GLS −20 → −17', F.glsRelativeDecline(-20, -17), 15, 5],
    ['FAC 20/12', F.fractionalAreaChange(20, 12), 40, 5],
  ])('%s', (_n, got, want, digits) => expect(got).toBeCloseTo(want, digits));
});

describe('RAP từ IVC', () => {
  it.each([[21, 51, 3], [22, 50, 15], [21, 50, 8], [22, 51, 8]])('IVC %i mm, xẹp %i%% → %i', (d, c, v) => expect(A.rapFromIvc(d, c)!.value).toBe(v));
  it('thiếu độ xẹp thì không suy ra', () => expect(A.rapFromIvc(20, undefined)).toBeNull());
});

const base = { e: 0.7, a: 0.7, eSeptal: 9, eLateral: 12, trVmax: 2.3, lavi: 28, laStrain: undefined, pvSD: undefined, ivrt: undefined, lvef: 60 };
describe('tâm trương ASE 2025', () => {
  const g = (o: Partial<A.DiastolicInput>) => A.diastolic2025({ ...base, ...o });
  it('bình thường', () => expect(g({}).level).toBe('normal'));
  it('độ I: e′ giảm đơn độc, E/A ≤ 0,8', () => expect(g({ e: 0.5, a: 0.8, eSeptal: 5, eLateral: 6 }).level).toBe('mild'));
  it('độ II: ba biến số bất thường, E/A < 2', () => expect(g({ e: 1, a: 0.8, eSeptal: 5, eLateral: 6, trVmax: 3 }).level).toBe('moderate'));
  it('độ III: E/A ≥ 2', () => expect(g({ e: 1.2, a: 0.5, eSeptal: 5, eLateral: 6, trVmax: 3 }).level).toBe('severe'));
  it('thiếu biến số thì không kết luận', () => {
    expect(g({ eSeptal: undefined, eLateral: undefined }).level).toBe('indeterminate');
    expect(g({ trVmax: undefined }).level).toBe('indeterminate');
  });
  it('bước 1 không thống nhất, không có biến bổ sung → không xác định', () => expect(g({ trVmax: 3, lavi: undefined }).level).toBe('indeterminate'));
  it('đầu vào trống không bao giờ ra bình thường', () => {
    const none = { e: undefined, a: undefined, eSeptal: undefined, eLateral: undefined, trVmax: undefined, lavi: undefined, laStrain: undefined, pvSD: undefined, ivrt: undefined, lvef: undefined };
    expect(A.diastolic2025(none).level).toBe('indeterminate');
    expect(A.diastolic2016(none, false).level).toBe('indeterminate');
    expect(A.diastolic2016(none, true).level).toBe('indeterminate');
  });
  it('2016: đúng một nửa tiêu chuẩn dương tính → không xác định', () => expect(A.diastolic2016({ ...base, eSeptal: 5, lavi: 40 }, false).level).toBe('indeterminate'));
});

describe('hẹp van ĐMC', () => {
  const g = (o: Partial<A.AorticInput>) => A.gradeAorticStenosis({ vmax: undefined, meanGrad: undefined, ava: undefined, bsa: 1.8, svi: 40, lvef: 60, ...o });
  it('khít chênh áp cao', () => expect(g({ vmax: 4, meanGrad: 40, ava: 0.8 }).level).toBe('severe'));
  it('AVA nhỏ, chênh áp thấp: không tự gọi là khít', () => {
    expect(g({ vmax: 3.2, meanGrad: 25, ava: 0.8, svi: 28, lvef: 35 }).en).toMatch(/Low-flow low-gradient/);
    expect(g({ vmax: 3.2, meanGrad: 25, ava: 0.8, svi: 28, lvef: 60 }).en).toMatch(/Paradoxical/);
    expect(g({ vmax: 3.2, meanGrad: 25, ava: 0.8, svi: undefined }).missing).toContain('SVi (BSA)');
  });
  it('chênh áp cao nhưng AVA ≥ 1,0: nhắc kiểm tra', () => expect(g({ vmax: 4.2, ava: 1.2 }).vi).toMatch(/sai số đo/));
  it('vừa, nhẹ, trống', () => {
    expect(g({ vmax: 3.4, meanGrad: 26, ava: 1.2 }).level).toBe('moderate');
    expect(g({ vmax: 2.7, meanGrad: 14, ava: 1.7 }).level).toBe('mild');
    expect(g({}).level).toBe('indeterminate');
  });
});

describe('khả năng tăng áp phổi', () => {
  it.each([[2.8, 0, 'normal'], [2.8, 2, 'moderate'], [2.9, 0, 'moderate'], [3.4, 2, 'severe'], [3.5, 0, 'severe']])('TR %f, %i nhóm dấu hiệu → %s', (v, n, l) => expect(A.phProbability(v, n).level).toBe(l));
});

it('góc Doppler: im lặng ở 0°, nhắc ≤ 20°, cảnh báo > 20°', () => {
  expect(A.dopplerAngleWarning(0)).toBeNull();
  expect(A.dopplerAngleWarning(20)!.severe).toBe(false);
  expect(A.dopplerAngleWarning(25)!.severe).toBe(true);
});

describe('derive', () => {
  it('ca minh hoạ khớp phép tính tay', () => {
    const d = derive(DEMO_CASE.values, 'male', O);
    expect(d.get('lvef')).toBeCloseTo((108 - 45) / 1.08, 5);
    expect(d.get('ava')).toBeCloseTo((Math.PI * 21) / 96, 5);
    expect(d.verdicts.aortic.level).toBe('severe');
  });
  it('giá trị ngoài khoảng và ESV ≥ EDV bị loại khỏi phép tính', () => {
    expect(derive({ height: 1.7, weight: 70 }, 'male', O).get('bsa')).toBeUndefined();
    expect(derive({ edv: 80, esv: 90 }, 'male', O).get('lvef')).toBeUndefined();
  });
  it('nêu đúng biến số còn thiếu', () => expect(derive({ lvotD: 20 }, 'male', O).missing('ava')).toEqual(['lvotVti', 'avVti']));
  it('mọi đầu ra đều khai báo đầu vào có thật và có chỗ hiển thị', () => {
    const shown = new Set(Object.values(CALC_OUTPUTS).flat());
    for (const [id, o] of Object.entries(OUTPUTS)) { expect(shown.has(id as never), id).toBe(true); for (const n of o.needs) expect(INPUT_BY_ID[n], n).toBeDefined(); }
    for (const c of CALCULATORS) for (const o of CALC_OUTPUTS[c.id]) for (const n of OUTPUTS[o].needs) if (!['height', 'weight', 'hr'].includes(n)) expect([...c.inputs, ...(c.optional ?? [])], `${c.id}.${o}`).toContain(n as InputId);
  });
});

describe('hở van: gộp nhiều phương pháp', () => {
  const v = (x: Values) => derive(x, 'male', O).verdicts;
  // PISA r 0,9 cm, Va 40, Vmax 5 → EROA 0,41
  const mrPisa = { pisaR: 0.9, pisaVa: 40, mrVmax: 5 };
  it('một phương pháp thì không gọi tên mức độ', () => {
    const r = v({ mrVc: 0.8 }).mr;
    expect(r.level).toBe('indeterminate'); expect(r.missing).toEqual(['PISA']);
  });
  it('hai phương pháp thống nhất mới phân độ', () => expect(v({ mrVc: 0.8, ...mrPisa }).mr.level).toBe('severe'));
  it('lệch một bậc và trái ngược đều không tự chọn mức độ', () => {
    expect(v({ mrVc: 0.5, ...mrPisa }).mr).toMatchObject({ level: 'indeterminate', vi: expect.stringMatching(/lệch nhau một bậc/) });
    expect(v({ mrVc: 0.2, ...mrPisa }).mr).toMatchObject({ level: 'indeterminate', vi: expect.stringMatching(/trái ngược/) });
  });
  it('EROA và thể tích hở cùng từ PISA nên chỉ tính là một phương pháp', () => expect(v({ ...mrPisa, mrVti: 160 }).mr.level).toBe('indeterminate'));
  it('mốc biên hở van ĐMC', () => {
    const a = (arVc: number, arPht: number) => v({ arVc, arPht }).ar.level;
    expect(a(0.65, 190)).toBe('severe'); expect(a(0.6, 200)).toBe('moderate'); expect(a(0.3, 500)).toBe('moderate'); expect(a(0.25, 510)).toBe('mild');
  });
  it('dòng đảo cuối tâm trương âm tính không kéo mức độ xuống', () => expect(v({ arVc: 0.7, arPht: 180, aoEdv: 0 }).ar.level).toBe('severe'));
  it('hở ba lá năm bậc', () => expect(v({ trVc: 2.2, trPisaR: 1.4, trPisaVa: 28, trVmax: 2.2 }).tr.vi).toMatch(/massive|torrential|lệch/));
  it('phân suất hở van ĐMC ≥ 100% bị coi là vô lý, không in ra', () => {
    const d = derive({ arPisaR: 1.2, arPisaVa: 40, arVmax: 4, arVti: 200, lvotD: 20, lvotVti: 20 }, 'male', O);
    expect(d.get('arRvol')!).toBeGreaterThan(d.get('sv')!); expect(d.get('arRf')).toBeUndefined(); expect(d.missing('arRf')).toEqual([]);
  });
  it('phân suất hở: van ĐMC chia cho SV LVOT, hai lá chia cho tổng', () => {
    const d = derive({ arPisaR: 0.7, arPisaVa: 40, arVmax: 4.5, arVti: 180, ...mrPisa, mrVti: 150, lvotD: 22, lvotVti: 25 }, 'male', O);
    expect(d.get('arRf')).toBeCloseTo((d.get('arRvol')! / d.get('sv')!) * 100, 6);
    expect(d.get('mrRf')).toBeCloseTo((d.get('rvol')! / (d.get('rvol')! + d.get('sv')!)) * 100, 6);
  });
});

describe('hẹp hai lá và van nhân tạo', () => {
  const v = (x: Values) => derive(x, 'male', O).verdicts;
  it('hẹp hai lá theo MVA, không theo chênh áp', () => {
    expect(v({ mvaPlan: 1.5 }).ms.level).toBe('severe'); expect(v({ mvaPlan: 1.6 }).ms.level).toBe('mild');
    expect(v({ mvMg: 14 }).ms).toMatchObject({ level: 'indeterminate', missing: expect.arrayContaining(['MVA', 'Nhịp tim lúc đo chênh áp']) });
    expect(v({ mvaPlan: 1.2, mvPht: 110 }).ms.vi).toMatch(/hai phía của mốc/);
  });
  const dvi = (x: number) => ({ lvotVti: 100 * x * 0.2, avVti: 20 });
  it('van ĐMC nhân tạo: tắc, mismatch, dòng cao', () => {
    expect(v({ avVmax: 4, ...dvi(0.2), avAt: 120 }).prosAv.level).toBe('severe');
    expect(v({ avVmax: 4, ...dvi(0.2), avAt: 70 }).prosAv.level).toBe('indeterminate');
    expect(v({ avVmax: 2.4, ...dvi(0.2) }).prosAv.vi).toMatch(/chưa loại trừ/);
    const body = { height: 170, weight: 75 };
    expect(v({ avVmax: 3.6, lvotVti: 24, avVti: 60, lvotD: 20, ...body }).prosAv.vi).toMatch(/mismatch/);
    expect(v({ avVmax: 3.6, lvotVti: 34, avVti: 60, lvotD: 24, ...body }).prosAv.vi).toMatch(/dòng cao/);
  });
  it('van ĐMC nhân tạo: DVI 0,25–0,29 là có thể hẹp, AT/ET thay được AT', () => {
    expect(v({ avVmax: 3.4, ...dvi(0.27), avAt: 85 }).prosAv.vi).toMatch(/Có thể hẹp/);
    expect(v({ avVmax: 4.2, ...dvi(0.2), avAt: 95, avEt: 240 }).prosAv.level).toBe('severe');
  });
  it('van ĐMC nhân tạo: so với siêu âm nền cần cả chênh áp tăng lẫn DVI giảm', () => {
    const now = { avVmax: 3.6, avMg: 32, ...dvi(0.3) };
    expect(v({ ...now, avMgBase: 10, dviBase: 0.55 }).prosAv.level).toBe('severe');
    expect(v({ ...now, avMg: 24, avMgBase: 12, dviBase: 0.42 }).prosAv.level).toBe('moderate');
    expect(v({ ...now, avMgBase: 10, dviBase: 0.31 }).prosAv.vi).not.toMatch(/hẹp/i);
    expect(v({ ...now, avMgBase: 10 }).prosAv.missing).toContain('DVI lúc nền');
  });
  it('van hai lá nhân tạo: hở và tắc tách nhau bằng PHT', () => {
    const m = { e: 2.2, mvMg: 8, mvProsVti: 50, lvotVti: 20 };
    expect(v({ ...m, mvPht: 90 }).prosMv.vi).toMatch(/hở/); expect(v({ ...m, mvPht: 240 }).prosMv.vi).toMatch(/tắc nghẽn/);
    expect(v({ e: 1.4, mvMg: 4 }).prosMv.level).toBe('normal');
  });
  it('mỗi hàng chỉ đánh dấu đúng loại van', () => {
    const row = MODULE_BY_SLUG['aortic-stenosis'].cutoffs.find((c) => c.id === 'as-ava')!, pv = MODULE_BY_SLUG['prosthetic-valves'].cutoffs.find((c) => c.id === 'pv-mv-mg')!;
    expect([rowApplies(row, {}), rowApplies(row, { av: 'bio' }), rowApplies(pv, { av: 'bio' }), rowApplies(pv, { mv: 'mech' })]).toEqual([true, false, false, true]);
  });
});

describe('áp lực đổ đầy theo ASE 2025', () => {
  const v = (x: Values) => derive(x, 'male', O).verdicts;
  it('có RAP thì PASP thay cho TR Vmax', () => {
    const base = { e: 0.7, a: 0.7, eSeptal: 9, eLateral: 12, trVmax: 2.7 };
    expect(v(base).diastolic.level).toBe('normal');
    expect(v({ ...base, ivcD: 25, ivcCollapse: 20 }).diastolic.reasons.join()).toMatch(/PASP ≥ 35/);
  });
  it('rung nhĩ: đếm bốn dấu hiệu, đúng hai thì sang bước 2', () => {
    const lo = { e: 0.8, eSeptal: 9, trVmax: 2.5, eDt: 200 }, two = { e: 1.1, eSeptal: 7, trVmax: 2.5, eDt: 200 };
    expect(v(lo).diastolicAf.level).toBe('normal'); expect(v({ ...two, trVmax: 3 }).diastolicAf.level).toBe('moderate');
    expect(v(two).diastolicAf).toMatchObject({ level: 'indeterminate', missing: expect.arrayContaining(['LASr']) });
    const s2 = { laStrain: 25, pvSD: 1.2, height: 170, weight: 65 };
    expect(v({ ...two, ...s2 }).diastolicAf.level).toBe('normal');
    expect(v({ ...two, ...s2, laStrain: 12 }).diastolicAf.level).toBe('indeterminate');
    expect(v({ ...two, ...s2, laStrain: 12, pvSD: 0.6 }).diastolicAf.level).toBe('moderate');
  });
});

describe('khoảng ngưỡng', () => {
  it('LVEF theo giới: 53% là bình thường ở nam, giảm nhẹ ở nữ', () => {
    const r = MODULE_BY_SLUG['lv-systolic'].cutoffs.find((c) => c.id === 'lvef')!;
    expect(classify(r, 'male', 53)!.level).toBe('normal');
    expect(classify(r, 'female', 53)!.level).toBe('mild');
  });
  it('mọi hàng: các khoảng liền nhau, mức không giảm khi giá trị xấu đi', () => {
    for (const m of MODULES) for (const row of m.cutoffs) for (const sex of ['male', 'female'] as const) {
      const lim = row.limits[sex] ?? row.limits.all;
      if (!lim) continue;
      const n = bandsOf(row, sex).length;
      expect(n, `${m.slug}/${row.id}`).toBe(lim.length + 1);
      const s = row.direction === 'high' ? 1 : -1;
      const far = Math.abs(lim[lim.length - 1]) + Math.abs(lim[0]) + 1;
      const probe = [lim[0] - s * far, ...lim.map((x) => x + s * 1e-6)];
      expect(probe.map((v) => bandIndex(row, sex, v)), `${m.slug}/${row.id}`).toEqual(probe.map((_, i) => i));
    }
  });
});
