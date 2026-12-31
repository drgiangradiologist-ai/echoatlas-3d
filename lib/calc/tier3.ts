/** Phép tính và cách đọc cho gắng sức, sung huyết tĩnh mạch và nhi. Ngưỡng cắt lấy từ data/tier3.ts. */
import type { SignId } from '@/data/signs';
import type { Verdict } from './algorithms';

type Get = (id: string) => number | undefined;
type Signs = ReadonlySet<SignId>;
const vd = (level: Verdict['level'], vi: string, en: string, reasons: string[] = [], missing: string[] = []): Verdict => ({ level, vi, en, reasons, missing });
const n1 = (x: number, d = 0) => x.toFixed(d).replace('.', ',');

export const maxHr = (age: number) => 220 - age;
export const flowRate = (svMl: number, etMs: number) => (svMl / etMs) * 1000;
/**
 * AVA quy về lưu lượng 250 mL/s. Độ dốc lấy giữa lúc nghỉ và lúc dobutamine.
 * Lưu lượng phải tăng thật (≥ 15%) thì độ dốc mới có nghĩa.
 */
export const FLOW_RISE_MIN = 15;
export function projectedAva(avaRest: number, avaStress: number, qRest: number, qStress: number): number {
  if (qStress < qRest * (1 + FLOW_RISE_MIN / 100)) return NaN;
  return avaRest + ((avaStress - avaRest) / (qStress - qRest)) * (250 - qRest);
}

/** Mức gắng sức đạt được: âm tính chỉ đáng tin khi đạt nhịp đích. */
export function readHeartRate(get: Get): Verdict {
  const pct = get('hrPct');
  if (pct === undefined) return vd('indeterminate', 'Chưa đủ dữ liệu về nhịp tim đích', 'Target heart rate not assessable', [], [get('age') === undefined ? 'Tuổi' : '', get('hrPeak') === undefined ? 'Nhịp tim đỉnh' : ''].filter(Boolean));
  return pct >= 85
    ? vd('normal', 'Đã đạt nhịp tim đích', 'Target heart rate achieved', [`${n1(pct)}% nhịp tối đa theo tuổi`])
    : vd('moderate', 'Chưa đạt nhịp tim đích', 'Target heart rate not achieved', [`${n1(pct)}% nhịp tối đa theo tuổi: không có rối loạn vận động vùng cũng chưa loại trừ thiếu máu`]);
}

/** Hẹp van ĐMC dòng thấp, chênh áp thấp, LVEF giảm: đọc dobutamine liều thấp. */
export function readLflg(get: Get): Verdict {
  const rise = get('svRise'), ava = get('dseAva'), mg = get('dseMg'), proj = get('avaProj');
  const missing = [rise === undefined && 'SV lúc nghỉ và khi dobutamine', ava === undefined && 'AVA khi dobutamine', mg === undefined && 'Chênh áp trung bình khi dobutamine'].filter((x): x is string => !!x);
  const reasons = [rise !== undefined && `SV tăng ${n1(rise)}%`, ava !== undefined && `AVA ${n1(ava, 2)} cm²`, mg !== undefined && `MG ${n1(mg)} mmHg`, proj !== undefined && `AVA quy đổi ${n1(proj, 2)} cm²`].filter((x): x is string => !!x);
  if (ava === undefined || rise === undefined) return vd('indeterminate', 'Chưa đủ dữ liệu để đọc', 'Not enough data', reasons, missing);
  if (ava > 1.0) return vd('mild', 'Hẹp giả khít: van mở rộng khi dòng tăng', 'Pseudo-severe aortic stenosis', reasons, missing);
  if (mg !== undefined && mg >= 40) return vd('severe', 'Hẹp khít thật', 'True severe aortic stenosis', reasons, missing);
  if (rise < 20) return proj !== undefined && proj <= 1.0
    ? vd('severe', 'Không có dự trữ dòng, AVA quy đổi ủng hộ hẹp khít thật', 'No flow reserve; projected valve area supports true severe stenosis', reasons, missing)
    : vd('indeterminate', 'Không có dự trữ dòng: chưa kết luận được, đo điểm vôi bằng CT', 'No flow reserve: inconclusive, CT calcium scoring suggested', reasons, missing);
  if (proj !== undefined) return proj <= 1.0
    ? vd('severe', 'AVA quy đổi ≤ 1,0 cm²: ủng hộ hẹp khít thật', 'Projected valve area ≤1.0 cm² supports true severe stenosis', reasons, missing)
    : vd('mild', 'AVA quy đổi > 1,0 cm²: ủng hộ hẹp giả khít', 'Projected valve area >1.0 cm² supports pseudo-severe stenosis', reasons, missing);
  return vd('indeterminate', 'AVA còn ≤ 1,0 cm² nhưng chênh áp chưa tới 40 mmHg: tính AVA quy đổi hoặc đo điểm vôi bằng CT', 'Discordant response: projected valve area or CT calcium scoring suggested', reasons, missing);
}

/** Tâm trương khi gắng sức. E/e′ và TR phải cùng bất thường. */
export function readExDiastolic(get: Get): Verdict {
  const ee = get('exEe'), ees = get('exEeSeptal'), tr = get('exTr');
  const missing = [ee === undefined && ees === undefined && 'E và e′ khi gắng sức', tr === undefined && 'TR Vmax khi gắng sức'].filter((x): x is string => !!x);
  const reasons = [ee !== undefined ? `E/e′ trung bình ${n1(ee, 1)}` : ees !== undefined && `E/e′ vách ${n1(ees, 1)}`, tr !== undefined && `TR Vmax ${n1(tr, 1)} m/s`].filter((x): x is string => !!x);
  const eeHigh = ee !== undefined ? ee >= 14 : ees !== undefined ? ees >= 15 : undefined;
  if (eeHigh === undefined || tr === undefined) return vd('indeterminate', 'Chưa đủ dữ liệu để đọc', 'Not enough data', reasons, missing);
  if (eeHigh && tr >= 3.2) return vd('severe', 'Áp lực đổ đầy tăng khi gắng sức', 'Exercise-induced elevation of filling pressure', reasons);
  if (eeHigh && tr > 2.8) return vd('moderate', 'Có khả năng tăng áp lực đổ đầy khi gắng sức', 'Probable exercise-induced elevation of filling pressure', reasons);
  if ((ee ?? ees!) < 10 && tr < 2.8) return vd('normal', 'Áp lực đổ đầy không tăng khi gắng sức', 'Normal filling pressure response to exercise', reasons);
  if (!eeHigh && tr > 2.8) return vd('indeterminate', 'TR Vmax tăng đơn độc: không đủ để kết luận tăng áp lực đổ đầy', 'Isolated TR velocity increase: inconclusive', reasons);
  return vd('indeterminate', 'Kết quả trung gian', 'Intermediate response', reasons);
}

/** VExUS: IVC là cửa vào, sau đó đếm số tĩnh mạch có dạng sóng bất thường nặng. */
export function readVexus(get: Get, signs: Signs): Verdict {
  const ivc = get('ivcD'), pf = get('portalPf');
  if (ivc === undefined) return vd('indeterminate', 'Chưa đo IVC', 'IVC not measured', [], ['Đường kính IVC']);
  if (ivc < 20) return vd('normal', 'VExUS 0: IVC < 20 mm, không cần đo tiếp', 'VExUS grade 0 (IVC <20 mm)', [`IVC ${n1(ivc)} mm`]);
  const hv = signs.has('hvReversal') ? 2 : signs.has('hvBlunted') ? 1 : signs.has('hvNormal') ? 0 : undefined;
  const rn = signs.has('renalMono') ? 2 : signs.has('renalBi') ? 1 : signs.has('renalCont') ? 0 : undefined;
  const pv = pf === undefined ? undefined : pf > 50 ? 2 : pf > 30 ? 1 : 0;
  const all = [hv, pv, rn];
  const known = all.filter((x): x is 0 | 1 | 2 => x !== undefined);
  const severe = known.filter((x) => x === 2).length;
  const missing = [hv === undefined && 'Dạng sóng tĩnh mạch gan', pv === undefined && 'Tĩnh mạch cửa', rn === undefined && 'Tĩnh mạch trong thận'].filter((x): x is string => !!x);
  const word = (x: 0 | 1 | 2) => ['bình thường', 'bất thường nhẹ', 'bất thường nặng'][x];
  const reasons = [`IVC ${n1(ivc)} mm`, hv !== undefined && `TM gan ${word(hv)}`, pv !== undefined && `TM cửa ${word(pv)}`, rn !== undefined && `TM thận ${word(rn)}`].filter((x): x is string => !!x);
  if (severe >= 2) return vd('severe', 'VExUS 3: sung huyết nặng', 'VExUS grade 3: severe congestion', reasons, missing);
  // còn thiếu tĩnh mạch thì chưa biết có lên bậc hay không
  if (missing.length) return vd('indeterminate', `IVC giãn: ít nhất VExUS ${severe ? 2 : 1}, cần đo đủ ba tĩnh mạch`, `Dilated IVC: at least VExUS grade ${severe ? 2 : 1}, incomplete study`, reasons, missing);
  return severe === 1 ? vd('moderate', 'VExUS 2: sung huyết vừa', 'VExUS grade 2: moderate congestion', reasons) : vd('mild', 'VExUS 1: sung huyết nhẹ', 'VExUS grade 1: mild congestion', reasons);
}

/** Ống động mạch ở trẻ non tháng: liệt kê dấu hiệu, không tự kết luận cần điều trị. */
export function readPda(get: Get, signs: Signs): Verdict {
  const d = get('pdaD'), la = get('laAo'), end = get('pdaEndV');
  const hits = [d !== undefined && d >= 1.5 && `đường kính ${n1(d, 1)} mm`, la !== undefined && la >= 1.5 && `LA/Ao ${n1(la, 1)}`, end !== undefined && end < 2 && `vận tốc cuối tâm trương ${n1(end, 1)} m/s`, signs.has('daoRetro') && 'dòng tâm trương ĐMC xuống mất hoặc đảo'].filter((x): x is string => !!x);
  const asked = [d, la, end].filter((x) => x !== undefined).length + (signs.has('daoRetro') || signs.has('daoAnte') ? 1 : 0);
  const missing = [d === undefined && 'Đường kính ống', la === undefined && 'LA/Ao', end === undefined && 'Vận tốc cuối tâm trương qua ống', !signs.has('daoRetro') && !signs.has('daoAnte') && 'Dòng tâm trương ĐMC xuống'].filter((x): x is string => !!x);
  if (signs.has('pdaRl')) return vd('severe', 'Shunt qua ống có chiều phải–trái: áp lực ĐMP bằng hoặc cao hơn hệ thống, không đọc theo bảng này', 'Right-to-left or bidirectional ductal shunt: suprasystemic or systemic pulmonary pressure', [], []);
  if (!asked) return vd('indeterminate', 'Chưa đủ dữ liệu để đọc', 'Not enough data', [], missing);
  if (hits.length >= 3) return vd('severe', `Ống động mạch có ý nghĩa huyết động: ${hits.length} trong 4 dấu hiệu`, `Haemodynamically significant PDA features: ${hits.length} of 4`, hits, missing);
  if (hits.length) return vd('moderate', `Có ${hits.length} trong 4 dấu hiệu của ống có ý nghĩa huyết động`, `${hits.length} of 4 features of haemodynamically significant PDA`, hits, missing);
  return missing.length ? vd('indeterminate', 'Các dấu hiệu đã đo đều âm tính, còn dấu hiệu chưa đo', 'Measured features negative; study incomplete', [], missing) : vd('normal', 'Không có dấu hiệu ống có ý nghĩa huyết động', 'No features of a haemodynamically significant PDA', []);
}

/** Động mạch vành trong bệnh Kawasaki, theo z-score người đọc nhập (AHA 2017). */
export function readKawasaki(get: Get): Verdict {
  const z = get('corZ'), d = get('corD');
  if (z === undefined && !(d !== undefined && d >= 8)) return vd('indeterminate', 'Chưa có z-score động mạch vành', 'Coronary z-score not entered', [], ['z-score động mạch vành']);
  const why = [z !== undefined && `z ${n1(z, 1)}`, d !== undefined && `đường kính ${n1(d, 1)} mm`].filter((x): x is string => !!x);
  if ((z !== undefined && z >= 10) || (d !== undefined && d >= 8)) return vd('severe', 'Phình khổng lồ', 'Giant coronary aneurysm', why);
  if (z! >= 5) return vd('severe', 'Phình cỡ vừa', 'Medium coronary aneurysm', why, d === undefined ? ['Đường kính tuyệt đối (≥ 8 mm là phình khổng lồ)'] : []);
  if (z! >= 2.5) return vd('moderate', 'Phình nhỏ', 'Small coronary aneurysm', why);
  if (z! >= 2) return vd('mild', 'Chỉ giãn', 'Coronary dilation only', why);
  return vd('normal', 'Không giãn', 'No coronary involvement', why);
}
