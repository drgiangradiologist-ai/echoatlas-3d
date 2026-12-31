/**
 * Tổng hợp số đo cho nhóm cơ tim, màng ngoài tim và quá tải thất phải.
 *
 * Mốc cắt lấy từ bảng ngưỡng trong data/modules. Cách đếm và gộp dấu hiệu là quy tắc của ứng dụng, trừ hai chỗ có công thức
 * hoặc tiêu chuẩn công bố sẵn: HCM Risk-SCD và tiêu chuẩn Mayo của co thắt. Dấu hiệu chưa đánh dấu không bao giờ được viết thành "không có".
 */
import { MODULE_BY_SLUG } from '@/data/modules';
import type { SignId } from '@/data/signs';
import { bandIndex, bandsOf, fmt } from '@/lib/bands';
import type { ModuleSlug } from '@/lib/types';
import { phProbability, type Verdict } from './algorithms';

type Get = (id: string) => number | undefined;
export type Signs = ReadonlySet<SignId>;

const rowOf = (slug: ModuleSlug, id: string) => MODULE_BY_SLUG[slug].cutoffs.find((c) => c.id === id)!;
/** Bậc của số đo trên một hàng ngưỡng; undefined khi chưa đo. */
const rank = (get: Get, slug: ModuleSlug, id: string): number | undefined => {
  const r = rowOf(slug, id), v = get(r.measurement!);
  return v === undefined ? undefined : bandIndex(r, 'male', v);
};
/** true/false khi đã đo, undefined khi chưa đo. */
const beyond = (get: Get, slug: ModuleSlug, id: string) => { const i = rank(get, slug, id); return i === undefined ? undefined : i > 0; };
const NEED = (vi: string, en: string, missing: string[], reasons: string[] = []): Verdict => ({ level: 'indeterminate', vi, en, reasons, missing });

/* ---------------- HCM ---------------- */

/** HCM Risk-SCD (O'Mahony 2014). `grad` là chênh áp LVOT lớn nhất lúc nghỉ hoặc Valsalva, không lấy chênh áp gắng sức. */
export function hcmRiskScd(i: { wall: number; la: number; grad: number; age: number; fh: boolean; nsvt: boolean; syncope: boolean }): number {
  const pi = 0.15939858 * i.wall - 0.00294271 * i.wall ** 2 + 0.0259082 * i.la + 0.00446131 * i.grad
    + 0.4583082 * +i.fh + 0.82639195 * +i.nsvt + 0.71650361 * +i.syncope - 0.01799934 * i.age;
  return (1 - 0.998 ** Math.exp(pi)) * 100;
}

/** Vì sao chưa tính được HCM Risk-SCD dù đã đủ ô nhập. */
export function hcmRiskIssue(v: { maxWall: number; lvotGradRest: number; lvotGradProv?: number; age: number }): string | null {
  if (v.age < 16) return 'Thang điểm này chỉ dùng từ 16 tuổi.';
  if (v.maxWall < 13) return 'Bề dày tối đa chưa đạt mốc HCM nên không tính điểm.';
  if (v.maxWall > 35) return 'Thang điểm không đáng tin khi thành dày trên 35 mm.';
  if (v.lvotGradRest < 50 && v.lvotGradProv === undefined) return 'Chênh áp nghỉ dưới 50 mmHg: cần thêm chênh áp khi Valsalva.';
  return null;
}

export function readHcm(get: Get, signs: Signs): Verdict {
  const wall = get('maxWall'), rest = get('lvotGradRest'), val = get('lvotGradProv'), ex = get('lvotGradEx'), max = get('lvotMax'), risk = get('hcmRisk'), ef = get('lvef');
  const reasons: string[] = [], missing: string[] = [];
  const add = (label: string, x: number | undefined) => x !== undefined && reasons.push(`${label} ${fmt(x)} mmHg`);
  add('LVOT nghỉ', rest); add('Valsalva', val); add('gắng sức', ex);
  const g = [rest, val, ex].filter((x): x is number => x !== undefined);
  const top = max ?? (g.length ? Math.max(...g) : undefined);
  const obstRank = top === undefined ? undefined : bandIndex(rowOf('hcm', 'hcm-lvot'), 'male', top);
  const provoked = val !== undefined || ex !== undefined;

  const obst = obstRank === undefined ? { vi: 'chưa có chênh áp LVOT', en: 'LVOT gradient not recorded' }
    : obstRank > 0 ? (rest !== undefined && rest >= 30 ? { vi: 'tắc nghẽn lúc nghỉ', en: 'resting LVOT obstruction' } : { vi: 'tắc nghẽn khi kích thích', en: 'provocable LVOT obstruction' })
    : provoked ? { vi: 'không tắc nghẽn, kể cả khi kích thích', en: 'no LVOT obstruction at rest or with provocation' }
    : { vi: 'không tắc nghẽn lúc nghỉ, chưa kích thích', en: 'no resting LVOT obstruction; provocation not performed' };
  if (rest === undefined) missing.push('Chênh áp LVOT nghỉ');
  if (!provoked && (rest === undefined || rest < 50)) missing.push('Chênh áp LVOT khi Valsalva');

  if (risk !== undefined) reasons.push(`HCM Risk-SCD ${fmt(risk, 1)}% (${bandsOf(rowOf('hcm', 'hcm-risk'), 'male')[bandIndex(rowOf('hcm', 'hcm-risk'), 'male', risk)].label.toLowerCase().replace('icd', 'ICD').replace(':', ',')})`);
  const major = [
    wall !== undefined && wall >= 30 && 'thành ≥ 30 mm', ef !== undefined && ef < 50 && 'LVEF < 50%', signs.has('apicalAneurysm') && 'phình mỏm',
    signs.has('fhScd') && 'đột tử trong gia đình', signs.has('syncope') && 'ngất',
  ].filter((x): x is string => !!x);
  if (major.length) reasons.push(`yếu tố nguy cơ lớn theo AHA/ACC đã ghi nhận: ${major.join(', ')}`);

  if (wall === undefined) return NEED(g.length ? `Chưa có bề dày thành tối đa; ${obst.vi}` : 'Cần bề dày thành tối đa và chênh áp LVOT', g.length ? `Maximal wall thickness not recorded; ${obst.en}` : 'Maximal wall thickness and LVOT gradient required', ['Bề dày thành tối đa', ...missing], reasons);
  const w = rank(get, 'hcm', 'hcm-wall')!;
  const head = w === 0 ? { vi: `Bề dày tối đa ${fmt(wall)} mm, chưa đạt mốc HCM`, en: `Maximal wall thickness ${fmt(wall).replace(',', '.')} mm, below the HCM threshold` }
    : w === 1 ? { vi: `Bề dày tối đa ${fmt(wall)} mm: chỉ đủ khi có người thân mắc HCM hoặc gene dương tính`, en: `Maximal wall thickness ${fmt(wall).replace(',', '.')} mm: diagnostic only with a family history of HCM or a positive genotype` }
    : { vi: `Bề dày tối đa ${fmt(wall)} mm, đạt mốc HCM nếu không có nguyên nhân khác`, en: `Maximal wall thickness ${fmt(wall).replace(',', '.')} mm, meeting the HCM threshold if not explained by another cause` };
  const level: Verdict['level'] = (obstRank ?? 0) >= 2 || (risk !== undefined && risk >= 6) || major.length > 0 ? 'severe' : (obstRank ?? 0) === 1 || w >= 2 ? 'moderate' : w === 1 ? 'indeterminate' : 'normal';
  return { level, vi: `${head.vi}; ${obst.vi}`, en: `${head.en}; ${obst.en}`, reasons, missing };
}

/* ---------------- Amyloid ---------------- */

/** Điểm IWT (thành dày). Mốc từng mục theo nghiên cứu áp dụng thang điểm trên 624 bệnh nhân (ESC Heart Fail 2022); chưa mở bài gốc. */
export function iwtScore(i: { rwt: number; ee: number; tapse: number; gls: number; sab: number }): number {
  return (i.rwt > 0.6 ? 3 : 0) + (i.ee > 11 ? 1 : 0) + (i.tapse < 19 ? 2 : 0) + (Math.abs(i.gls) < 13 ? 1 : 0) + (i.sab > 2.9 ? 3 : 0);
}

export function readAmyloid(get: Get, signs: Signs): Verdict {
  const wall = get('wallMax');
  const reasons: string[] = [], missing: string[] = [];
  const thick = beyond(get, 'amyloidosis', 'amy-wall');
  if (wall !== undefined) reasons.push(`thành dày nhất ${fmt(wall)} mm`);

  const ratio = beyond(get, 'amyloidosis', 'amy-ratio'), sab = beyond(get, 'amyloidosis', 'amy-sab');
  const strain = ratio || sab ? true : ratio === undefined && sab === undefined ? undefined : false;
  if (strain) reasons.push(ratio ? `strain giữ mỏm (tỉ số ${fmt(get('apicalRatio')!)})` : `strain vách mỏm/đáy ${fmt(get('sab')!)}`);
  const e = rank(get, 'amyloidosis', 'amy-e');
  const tissue = e === undefined ? undefined : e === 2;
  if (tissue) reasons.push(`e′ trung bình ${fmt(get('eAvg')!, 1)} cm/s`);
  const ee = get('eeAvg'), ea = get('ea');
  const filling = ee === undefined && ea === undefined ? undefined : (ee ?? 0) > 13 || (ea ?? 0) > 1.5;
  if (filling) reasons.push((ee ?? 0) > 13 ? `E/e′ ${fmt(ee!, 1)}` : `E/A ${fmt(ea!)}`);
  const structure = (['thickOther', 'biatrial', 'smallEffusion'] as const).filter((s) => signs.has(s));
  if (structure.length) reasons.push(structure.map((s) => ({ thickOther: 'cấu trúc khác cũng dày', biatrial: 'hai nhĩ giãn', smallEffusion: 'ít dịch màng tim' })[s]).join(', '));
  const iwt = get('iwt');
  if (iwt !== undefined) reasons.push(`điểm IWT ${fmt(iwt)}/10${iwt >= 8 ? ' (gợi ý mạnh)' : ''}`);

  if (strain === undefined) missing.push('Strain đáy, giữa, mỏm');
  if (tissue === undefined) missing.push('e′ vách và bên');
  if (filling === undefined) missing.push('Sóng E, A');
  const n = [strain, tissue, filling, structure.length > 0].filter(Boolean).length;

  if (thick === undefined) return NEED(n ? 'Có dấu hiệu gợi ý nhưng chưa có bề dày thành' : 'Cần bề dày thành và ít nhất một nhóm dấu hiệu khác', n ? 'Supportive features present; wall thickness not recorded' : 'Wall thickness and at least one other feature required', ['IVSd, PWd', ...missing], reasons);
  if (thick && (n >= 3 || (strain && n >= 2))) return { level: 'severe', vi: 'Siêu âm gợi ý amyloid tim', en: 'Echocardiographic features suggestive of cardiac amyloidosis', reasons, missing };
  if (n > 0) return { level: 'moderate', vi: 'Chưa rõ: có dấu hiệu nhưng chưa đủ để gợi ý amyloid tim', en: 'Equivocal: some features present, insufficient to suggest cardiac amyloidosis', reasons, missing };
  if (missing.length) return NEED(thick ? 'Thành dày; chưa đủ dữ liệu để xét amyloid' : 'Chưa đủ dữ liệu để xét amyloid', thick ? 'Increased wall thickness; insufficient data to assess for amyloidosis' : 'Insufficient data to assess for amyloidosis', missing, reasons);
  return thick
    ? { level: 'info', vi: 'Thành dày nhưng các số đo khác không gợi ý amyloid; tìm nguyên nhân khác', en: 'Increased wall thickness without other features of amyloidosis; consider other causes', reasons, missing }
    : { level: 'normal', vi: 'Không có dấu hiệu gợi ý amyloid trong các số đã nhập', en: 'No features suggestive of cardiac amyloidosis in the recorded data', reasons, missing };
}

/* ---------------- Co thắt ---------------- */
export function readConstriction(get: Get, signs: Signs): Verdict {
  const e = beyond(get, 'constrictive-pericarditis', 'cp-e'), hv = beyond(get, 'constrictive-pericarditis', 'cp-hv'), mv = beyond(get, 'constrictive-pericarditis', 'cp-resp'), ann = beyond(get, 'constrictive-pericarditis', 'cp-ann');
  const shift = signs.has('septalShift');
  const reasons: string[] = [];
  if (shift) reasons.push('vách dịch chuyển theo hô hấp');
  if (e !== undefined) reasons.push(`e′ vách ${fmt(get('eSeptal')!)} cm/s`);
  if (hv !== undefined) reasons.push(`TM gan ${fmt(get('hvRatio')!)}`);
  if (mv) reasons.push(`E hai lá giảm ${fmt(get('mvResp')!, 0)}% khi hít vào`);
  if (ann) reasons.push('annulus reversus');
  const missing = [!shift && 'Vách dịch chuyển theo hô hấp', e === undefined && 'e′ vách', hv === undefined && 'Tĩnh mạch gan thì thở ra'].filter((x): x is string => !!x);

  if (shift && (e || hv)) return { level: 'severe', vi: `Đủ tiêu chuẩn Mayo của viêm màng ngoài tim co thắt${e && hv ? ' (cả ba dấu hiệu)' : ''}`, en: `Mayo Clinic echocardiographic criteria for constrictive pericarditis met${e && hv ? ' (all three findings)' : ''}`, reasons, missing: [] };
  if (shift && e === false && hv === false) return { level: 'moderate', vi: 'Vách dịch chuyển theo hô hấp nhưng e′ vách và tĩnh mạch gan không ủng hộ co thắt', en: 'Respirophasic septal shift without supportive medial e′ or hepatic vein findings', reasons, missing: [] };
  if (shift) return NEED('Có vách dịch chuyển theo hô hấp, cần thêm e′ vách hoặc tĩnh mạch gan', 'Respirophasic septal shift present; medial e′ or hepatic vein Doppler required', missing, reasons);
  if (e || hv || mv) return NEED('Có số đo phù hợp với co thắt nhưng chưa ghi nhận vách dịch chuyển theo hô hấp', 'Measurements compatible with constriction; respirophasic septal shift not recorded', missing, reasons);
  return NEED('Chưa đủ dữ liệu để xét co thắt', 'Insufficient data to assess for constriction', missing, reasons);
}

/* ---------------- Chèn ép tim ---------------- */
export function readTamponade(get: Get, signs: Signs): Verdict {
  const depth = get('effDepth'), ivc = beyond(get, 'pericardial-effusion', 'eff-ivc'), col = get('ivcCollapse');
  const plethora = ivc === undefined || col === undefined ? undefined : ivc && col < 50;
  const mv = beyond(get, 'pericardial-effusion', 'eff-mv'), tv = beyond(get, 'pericardial-effusion', 'eff-tv');
  const found: string[] = [], foundEn: string[] = [];
  const hit = (c: boolean | undefined, vi: string, en: string) => { if (c) { found.push(vi); foundEn.push(en); } };
  hit(signs.has('rvCollapse'), 'RV lõm trong tâm trương', 'RV diastolic collapse');
  hit(signs.has('raCollapse'), 'RA lõm kéo dài', 'prolonged RA collapse');
  hit(plethora, 'IVC giãn, kém xẹp', 'plethoric IVC');
  hit(mv, `E hai lá giảm ${fmt(get('mvResp') ?? 0, 0)}%`, `mitral E inspiratory fall ${Math.round(get('mvResp') ?? 0)}%`);
  hit(tv, `E ba lá tăng ${fmt(get('tvResp') ?? 0, 0)}%`, `tricuspid E inspiratory rise ${Math.round(get('tvResp') ?? 0)}%`);
  const missing = [depth === undefined && 'Bề dày lớp dịch', plethora === undefined && 'IVC và độ xẹp', mv === undefined && 'E hai lá theo hô hấp'].filter((x): x is string => !!x);
  const reasons = [...found];
  if (signs.has('phKnown')) reasons.push('có tăng áp phổi hoặc phì đại RV: RA và RV có thể không lõm dù đang bị ép');
  const measured = [plethora, mv, tv].filter((x) => x !== undefined).length + (signs.has('rvCollapse') || signs.has('raCollapse') ? 1 : 0);
  if (!measured) return NEED('Chưa có số đo để xét dấu hiệu ép tim', 'No data to assess for tamponade physiology', missing, reasons);
  if (signs.has('rvCollapse') || found.length >= 2) return { level: 'severe', vi: `Có ${found.length} dấu hiệu ép tim trên siêu âm: đối chiếu ngay với huyết áp và lâm sàng`, en: `Echocardiographic signs of tamponade physiology (${foundEn.join(', ')}); immediate clinical correlation required`, reasons, missing };
  if (found.length === 1) return { level: 'moderate', vi: 'Có một dấu hiệu ép tim, chưa đủ để kết luận: đối chiếu với lâm sàng', en: `Single sign of tamponade physiology (${foundEn[0]}); clinical correlation required`, reasons, missing };
  return { level: 'info', vi: 'Chưa thấy dấu hiệu ép tim trong các số đã nhập; không loại trừ chèn ép tim', en: 'No signs of tamponade physiology in the recorded data; tamponade not excluded', reasons, missing };
}

/* ---------------- Tăng áp phổi ---------------- */

/** Nhóm dấu hiệu phụ của ESC/ERS 2022: true = có, false = đã đo và không có, undefined = chưa đánh giá. */
export function phGroups(get: Get, signs: Signs): Record<'A' | 'B' | 'C', { on: boolean | undefined; found: string[] }> {
  const S: ModuleSlug = 'pulmonary-hypertension';
  const b = (id: string) => beyond(get, S, id);
  const ivc = b('ph-ivc'), col = get('ivcCollapse');
  const make = (xs: [boolean | undefined, string][]) => ({ on: xs.some(([c]) => c) ? true : xs.some(([c]) => c === false) ? false : undefined, found: xs.filter(([c]) => c).map(([, t]) => t) });
  const tick = (id: SignId) => (signs.has(id) ? true : undefined);
  return {
    A: make([[b('ph-rvlv'), 'RV/LV > 1,0'], [b('ph-ei'), 'chỉ số lệch tâm > 1,1'], [b('ph-coupling'), 'TAPSE/sPAP < 0,55'], [tick('septalFlat'), 'vách dẹt']]),
    B: make([[b('ph-at'), 'RVOT AT < 105 ms'], [b('ph-pr'), 'PR > 2,2 m/s'], [b('ph-pa'), 'ĐMP > 25 mm'], [tick('rvotNotch'), 'khuyết giữa tâm thu'], [tick('paGtAo'), 'ĐMP lớn hơn gốc ĐMC']]),
    C: make([[ivc === undefined || col === undefined ? undefined : ivc && col < 50, 'IVC giãn, kém xẹp'], [b('ph-ra'), 'RA > 18 cm²']]),
  };
}

export function readPh(get: Get, signs: Signs): Verdict {
  const tr = get('trVmax'), g = phGroups(get, signs);
  const keys = ['A', 'B', 'C'] as const;
  const on = keys.filter((k) => g[k].on), unknown = keys.filter((k) => g[k].on === undefined);
  const signText = on.map((k) => `nhóm ${k}: ${g[k].found.join(', ')}`);
  const noTr = tr === undefined && signs.has('noTr');
  if (tr === undefined && !noTr) return NEED('Cần TR Vmax và dấu hiệu phụ', 'TR Vmax and additional signs required', ['TR Vmax'], signText);
  // không đo được TR thì ESC/ERS xếp như TR ≤ 2,8 m/s, nhưng chỉ có nghĩa khi đã xem đủ hai nhóm dấu hiệu
  if (noTr && on.length < 2 && unknown.length > 1) return NEED('Không đo được TR và chưa xem đủ dấu hiệu phụ', 'TR not measurable and additional signs incompletely assessed', unknown.map((k) => `Dấu hiệu nhóm ${k}`), signText);
  const v = phProbability(noTr ? 0 : tr, on.length);
  const canChange = v.level !== 'severe' && on.length < 2 && on.length + unknown.length >= 2;
  return {
    ...v,
    en: noTr ? `${v.en} (TR velocity not measurable)` : v.en,
    reasons: [noTr ? 'Không đo được phổ hở ba lá' : v.reasons[0], signText.length ? signText.join('; ') : 'chưa ghi nhận dấu hiệu phụ'],
    missing: canChange ? unknown.map((k) => `Dấu hiệu nhóm ${k}`) : [],
  };
}

/* ---------------- Thuyên tắc phổi ---------------- */
export function readPe(get: Get, signs: Signs): Verdict {
  const S: ModuleSlug = 'pulmonary-embolism';
  const ratio = beyond(get, S, 'pe-rvlv'), tapse = beyond(get, S, 'pe-tapse'), at = rank(get, S, 'pe-at'), grad = get('trGrad');
  const sixty = at === undefined || grad === undefined ? undefined : at === 2 && grad < 60;
  const chronic = [beyond(get, S, 'pe-trv') && `TR Vmax ${fmt(get('trVmax')!)} m/s`, beyond(get, S, 'pe-rvwall') && `thành RV ${fmt(get('rvWall')!)} mm`].filter((x): x is string => !!x);
  const found: string[] = [], foundEn: string[] = [];
  const hit = (c: boolean | undefined, vi: string, en: string) => { if (c) { found.push(vi); foundEn.push(en); } };
  hit(ratio, `RV/LV ${fmt(get('rvlv') ?? 0)}`, `RV/LV ratio ${(get('rvlv') ?? 0).toFixed(2)}`);
  hit(tapse, `TAPSE ${fmt(get('tapse') ?? 0)} mm`, `TAPSE ${get('tapse')} mm`);
  hit(signs.has('mcConnell'), 'dấu McConnell', 'McConnell sign');
  hit(sixty, 'dấu 60/60', '60/60 sign');
  const missing = [ratio === undefined && 'RV/LV', tapse === undefined && 'TAPSE'].filter((x): x is string => !!x);
  const reasons = [...found];
  if (chronic.length) reasons.push(`${chronic.join(', ')}: gợi ý quá tải mạn, nghĩ tới bệnh thuyên tắc phổi mạn`);
  if (signs.has('rightClot')) return { level: 'severe', vi: 'Có huyết khối trong tim phải: báo khẩn', en: `Right heart thrombus: urgent notification required${foundEn.length ? ` (${foundEn.join(', ')})` : ''}`, reasons, missing };
  if (found.length) return { level: found.length > 1 ? 'severe' : 'moderate', vi: 'Có dấu hiệu quá tải thất phải', en: `Signs of right ventricular strain (${foundEn.join(', ')})`, reasons, missing };
  if (missing.length === 2) return NEED('Chưa đủ dữ liệu để xét quá tải thất phải', 'Insufficient data to assess right ventricular strain', missing, reasons);
  return { level: 'info', vi: 'Không thấy dấu hiệu quá tải thất phải trong các số đã nhập; không loại trừ thuyên tắc phổi', en: 'No signs of right ventricular strain in the recorded data; pulmonary embolism not excluded', reasons, missing };
}
