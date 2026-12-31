/** Cách đọc số đo TEE: tiểu nhĩ trái, nghiệm pháp bọt, thông liên nhĩ, van hai lá sau sửa, mảng xơ vữa ĐMC. Ngưỡng ở data/tier3.ts. */
import type { SignId } from '@/data/signs';
import type { Verdict } from './algorithms';

type Get = (id: string) => number | undefined;
type Signs = ReadonlySet<SignId>;
const vd = (level: Verdict['level'], vi: string, en: string, reasons: string[] = [], missing: string[] = []): Verdict => ({ level, vi, en, reasons, missing });
const n1 = (x: number, d = 0) => x.toFixed(d).replace('.', ',');
const keep = (xs: (string | false | undefined)[]) => xs.filter((x): x is string => !!x);

/** Vận tốc đổ ra của tiểu nhĩ. Chỉ nói về dòng chảy, không thay cho việc nhìn thấy huyết khối. */
export function readLaa(get: Get): Verdict {
  const v = get('laaVel');
  if (v === undefined) return vd('indeterminate', 'Chưa đo vận tốc đổ ra', 'Emptying velocity not measured', [], ['Vận tốc đổ ra']);
  return v <= 27
    ? vd('moderate', 'Dòng tiểu nhĩ chậm, nguy cơ tắc mạch cao hơn', 'Low appendage emptying velocity, associated with higher thromboembolic risk', [`${n1(v)} cm/s`])
    : vd('normal', 'Vận tốc trên mốc nguy cơ', 'Emptying velocity above the risk threshold', [`${n1(v)} cm/s: vẫn phải nhìn trực tiếp để loại trừ huyết khối`]);
}

export const isAsa = (get: Get) => (get('asaOne') ?? 0) >= 10 || (get('asaTotal') ?? 0) >= 15;

/** Nghiệm pháp bọt. Nơi bọt đi vào quyết định; số nhịp chỉ dùng khi không nhìn rõ nơi vào. */
export function readBubble(get: Get, signs: Signs): Verdict {
  const beat = get('bubbleBeat'), asa = isAsa(get);
  const one = get('asaOne'), tot = get('asaTotal');
  const why = keep([beat !== undefined && !signs.has('bubbleNone') && `bọt vào nhĩ trái ở nhịp ${n1(beat)}`, one !== undefined && `vách lệch một bên ${n1(one)} mm`, tot !== undefined && `tổng biên độ ${n1(tot)} mm`]);
  const plus = asa ? { vi: ', kèm phình vách liên nhĩ', en: ' with atrial septal aneurysm' } : { vi: '', en: '' };
  if (signs.has('bubbleSeptum')) return vd('moderate', `Shunt phải–trái qua vách liên nhĩ${plus.vi}`, `Right-to-left shunt across the interatrial septum${plus.en}`, why);
  if (signs.has('bubblePv')) return vd('moderate', `Shunt trong phổi: bọt vào từ tĩnh mạch phổi${plus.vi}`, `Intrapulmonary shunt: bubbles entering from the pulmonary veins${plus.en}`, why);
  if (signs.has('bubbleNone')) {
    if (!signs.has('valsalvaOk')) return vd('indeterminate', `Không có bọt, nhưng chưa ghi Valsalva đạt nên chưa loại trừ PFO${plus.vi}`, `No bubbles seen; adequacy of Valsalva not documented${plus.en}`, why, ['Valsalva đạt']);
    return asa ? vd('mild', 'Phình vách liên nhĩ, không thấy shunt phải–trái', 'Atrial septal aneurysm without right-to-left shunt', why) : vd('normal', 'Không thấy shunt phải–trái khi Valsalva đạt', 'No right-to-left shunt with adequate Valsalva', why);
  }
  if (beat !== undefined) {
    const see = ['Nơi bọt đi vào'];
    if (beat <= 3) return vd('moderate', `Nhiều khả năng shunt trong tim${plus.vi}`, `Early bubbles: intracardiac shunt likely${plus.en}`, why, see);
    if (beat <= 6) return vd('indeterminate', `Bọt ở nhịp 4–6: chưa phân biệt được shunt trong tim với trong phổi${plus.vi}`, `Bubbles at beats 4–6: intracardiac and intrapulmonary shunt not distinguished${plus.en}`, why, see);
    return vd('moderate', `Bọt muộn: nghĩ tới shunt trong phổi${plus.vi}`, `Late bubbles: intrapulmonary shunt likely${plus.en}`, why, see);
  }
  if (asa) return vd('mild', 'Phình vách liên nhĩ', 'Atrial septal aneurysm', why, ['Nghiệm pháp bọt']);
  return vd('indeterminate', 'Chưa đủ dữ liệu để đọc', 'Not enough data', why, ['Nghiệm pháp bọt']);
}

export const ASD_RIMS = [
  ['rimAo', 'viền ĐMC', 'aortic'], ['rimAv', 'viền van nhĩ–thất', 'atrioventricular'], ['rimSup', 'viền SVC', 'superior'],
  ['rimInf', 'viền IVC', 'inferior'], ['rimPost', 'viền sau', 'posterior'], ['rimRupv', 'viền tĩnh mạch phổi phải', 'right upper pulmonary vein'],
] as const;

/** Liệt kê điểm bất lợi cho đóng lỗ thứ phát qua da. Không tự quyết định đóng hay không. */
export function readAsd(get: Get, signs: Signs): Verdict {
  const d = get('asdMax'), q = get('qpqs');
  const short = ASD_RIMS.filter(([k]) => get(k) !== undefined && get(k)! < 5);
  const missing = keep([d === undefined && 'Đường kính lỗ', ...ASD_RIMS.map(([k, vi]) => get(k) === undefined && vi), q === undefined && 'Qp/Qs']);
  if (signs.has('asdNotSecundum')) return vd('severe', 'Không phải lỗ thứ phát: không đóng qua da', 'Non-secundum defect: not suitable for transcatheter closure');
  const facts = keep([d !== undefined && `lỗ ${n1(d)} mm`, q !== undefined && `Qp/Qs ${n1(q, 1)}`]);
  if (signs.has('asdRl')) return vd('severe', 'Shunt phải–trái hoặc hai chiều: đánh giá tăng áp phổi trước khi nghĩ tới đóng lỗ', 'Right-to-left or bidirectional shunt: assess pulmonary hypertension before considering closure', facts, missing);
  const against = keep([d !== undefined && d > 38 && 'lỗ trên 38 mm', ...short.map(([k, vi]) => `${vi} ${n1(get(k)!, get(k)! % 1 ? 1 : 0)} mm`), q !== undefined && q < 1.5 && 'Qp/Qs dưới 1,5', signs.has('asdMulti') && 'nhiều lỗ']);
  const en = keep([d !== undefined && d > 38 && 'diameter >38 mm', ...short.map(([, , e]) => `deficient ${e} rim`), q !== undefined && q < 1.5 && 'Qp/Qs <1.5', signs.has('asdMulti') && 'multiple defects']);
  if (against.length) return vd('moderate', `Điểm bất lợi cho đóng qua da: ${against.join(', ')}`, `Unfavourable features for transcatheter closure: ${en.join(', ')}`, facts, missing);
  if (missing.length) return vd('indeterminate', facts.length || missing.length < 8 ? 'Phần đã đo không có điểm bất lợi, còn mục chưa đo' : 'Chưa đủ dữ liệu để đọc', 'Incomplete assessment for closure', facts, missing);
  return vd('normal', 'Lỗ thứ phát, đủ viền: hình thái phù hợp để đóng qua da', 'Secundum defect with adequate rims: anatomy suitable for transcatheter closure', facts);
}

export type MvRepair = 'surgical' | 'teer';
/** Van hai lá vừa sửa: hai bộ mốc khác nhau cho phẫu thuật và kẹp van. */
export function readMvRepair(get: Get, kind?: MvRepair): Verdict {
  const mg = get('postMvMg'), a = get('postMva');
  const missing = keep([!kind && 'Kiểu sửa van', mg === undefined && 'Chênh áp trung bình', a === undefined && 'Diện tích van trên 3D']);
  const why = keep([mg !== undefined && `chênh áp trung bình ${n1(mg, mg % 1 ? 1 : 0)} mmHg`, a !== undefined && `MVA ${n1(a, 1)} cm²`]);
  if (!kind || (mg === undefined && a === undefined)) return vd('indeterminate', 'Chưa đủ dữ liệu để đọc', 'Not enough data', why, missing);
  if (kind === 'surgical') {
    const hi = mg !== undefined && mg > 6, small = a !== undefined && a < 1.8;
    if (hi && small) return vd('severe', 'Hẹp hai lá do sửa van', 'Iatrogenic mitral stenosis after repair', why);
    if (hi || small) return vd('moderate', 'Một trong hai tiêu chuẩn hẹp hai lá: đọc lại theo nhịp tim và cung lượng', 'One of two criteria for iatrogenic mitral stenosis met: reassess with heart rate and output', why, missing);
    return missing.length ? vd('indeterminate', 'Tiêu chuẩn đã đo chưa gợi ý hẹp, còn tiêu chuẩn chưa đo', 'Measured criterion does not suggest stenosis; assessment incomplete', why, missing) : vd('normal', 'Không có hẹp hai lá do sửa van', 'No iatrogenic mitral stenosis', why);
  }
  const bad = (mg !== undefined && mg >= 5) || (a !== undefined && a < 2);
  if (bad) return vd('moderate', 'Chưa đạt mục tiêu sau kẹp: cân nhắc lợi ích giảm hở với mức hẹp', 'Post-TEER target not met: weigh residual regurgitation against stenosis', why, missing);
  return missing.length ? vd('indeterminate', 'Số đã đo đạt mục tiêu, còn số chưa đo', 'Measured value within target; assessment incomplete', why, missing) : vd('normal', 'Đạt mục tiêu dòng vào sau kẹp van', 'Post-TEER inflow target met', why);
}

/** Độ xơ vữa ĐMC 1–5 theo bề dày nội mạc; di động hoặc loét đưa lên độ 5. */
export function atheromaGrade(mm: number, mobile: boolean): 1 | 2 | 3 | 4 | 5 {
  const g = mm < 2 ? 1 : mm <= 3 ? 2 : mm <= 5 ? 3 : 4;
  return mobile && g > 1 ? 5 : g;
}
const GRADE_WORD = { 1: ['bình thường', 'normal'], 2: ['nhẹ', 'mild'], 3: ['vừa', 'moderate'], 4: ['nặng', 'severe'], 5: ['phức tạp', 'complex'] } as const;
export function readAtheroma(get: Get, signs: Signs): Verdict {
  const mm = get('plaque'), mobile = signs.has('plaqueMobile');
  if (mm === undefined) return vd('indeterminate', mobile ? 'Mảng di động hoặc loét: đo bề dày để phân độ' : 'Chưa đo bề dày mảng', mobile ? 'Mobile or ulcerated plaque: thickness needed for grading' : 'Plaque thickness not measured', [], ['Bề dày mảng']);
  const g = atheromaGrade(mm, mobile);
  const why = keep([`dày ${n1(mm, 1)} mm`, mobile && 'có phần di động hoặc loét']);
  return vd(g === 1 ? 'normal' : g === 2 ? 'mild' : g === 3 ? 'moderate' : 'severe', `Xơ vữa ĐMC độ ${g}: ${GRADE_WORD[g][0]}`, `Aortic atherosclerosis grade ${g}: ${GRADE_WORD[g][1]}`, why);
}
