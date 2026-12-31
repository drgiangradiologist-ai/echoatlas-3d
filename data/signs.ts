import type { CalculatorId } from '@/lib/types';

/**
 * Dấu hiệu định tính người đọc tự đánh dấu. Bỏ trống nghĩa là CHƯA ghi nhận, không phải "không có" —
 * trừ ba yếu tố lâm sàng của HCM Risk-SCD, vì công thức bắt buộc có/không (giao diện và báo cáo đều nói rõ).
 */
export const SIGNS = [
  // HCM
  { id: 'fhScd', calculator: 'hcm', label: { vi: 'Đột tử ở người thân bậc một', en: 'Family history of sudden cardiac death' } },
  { id: 'nsvt', calculator: 'hcm', label: { vi: 'Nhịp nhanh thất không bền bỉ trên Holter', en: 'Non-sustained ventricular tachycardia' } },
  { id: 'syncope', calculator: 'hcm', label: { vi: 'Ngất không rõ nguyên nhân', en: 'Unexplained syncope' } },
  { id: 'sam', calculator: 'hcm', label: { vi: 'Có SAM lá trước van hai lá', en: 'Systolic anterior motion of the mitral valve' } },
  { id: 'apicalAneurysm', calculator: 'hcm', label: { vi: 'Phình mỏm thất trái', en: 'LV apical aneurysm' } },
  // Amyloid
  { id: 'thickOther', calculator: 'amyloid', label: { vi: 'Thành RV, van hoặc vách liên nhĩ dày', en: 'Thickened RV wall, valves or interatrial septum' } },
  { id: 'biatrial', calculator: 'amyloid', label: { vi: 'Hai nhĩ giãn', en: 'Biatrial enlargement' } },
  { id: 'smallEffusion', calculator: 'amyloid', label: { vi: 'Dịch màng ngoài tim lượng ít', en: 'Small pericardial effusion' } },
  // Co thắt
  { id: 'septalShift', calculator: 'constriction', label: { vi: 'Vách dịch chuyển theo hô hấp', en: 'Respirophasic ventricular septal shift' } },
  // Chèn ép
  { id: 'raCollapse', calculator: 'tamponade', label: { vi: 'RA lõm quá 1/3 chu kỳ tim', en: 'RA collapse for more than one third of the cardiac cycle' } },
  { id: 'rvCollapse', calculator: 'tamponade', label: { vi: 'RV lõm trong tâm trương', en: 'RV diastolic collapse' } },
  { id: 'phKnown', calculator: 'tamponade', label: { vi: 'Đã biết tăng áp phổi hoặc phì đại RV', en: 'Known pulmonary hypertension or RV hypertrophy' } },
  // Tăng áp phổi
  { id: 'septalFlat', calculator: 'ph', group: 'A', label: { vi: 'Vách liên thất dẹt', en: 'Flattened interventricular septum' } },
  { id: 'rvotNotch', calculator: 'ph', group: 'B', label: { vi: 'Phổ RVOT có khuyết giữa tâm thu', en: 'Mid-systolic notching of RVOT flow' } },
  { id: 'paGtAo', calculator: 'ph', group: 'B', label: { vi: 'ĐMP lớn hơn gốc ĐMC', en: 'Pulmonary artery larger than aortic root' } },
  { id: 'noTr', calculator: 'ph', label: { vi: 'Đã tìm nhưng không đo được phổ hở ba lá', en: 'TR velocity not measurable' } },
  // Thuyên tắc phổi
  { id: 'mcConnell', calculator: 'pe', label: { vi: 'Dấu McConnell', en: 'McConnell sign' } },
  { id: 'rightClot', calculator: 'pe', label: { vi: 'Huyết khối trong tim phải', en: 'Right heart thrombus' } },
  // Sung huyết tĩnh mạch: mỗi tĩnh mạch chỉ chọn một dạng sóng
  { id: 'hvNormal', calculator: 'vexus', radio: 'Tĩnh mạch gan', short: 'S lớn hơn D', label: { vi: 'Tĩnh mạch gan: sóng S lớn hơn D', en: 'Hepatic vein: S greater than D' } },
  { id: 'hvBlunted', calculator: 'vexus', radio: 'Tĩnh mạch gan', short: 'S nhỏ hơn D', label: { vi: 'Tĩnh mạch gan: sóng S nhỏ hơn D', en: 'Hepatic vein: S less than D' } },
  { id: 'hvReversal', calculator: 'vexus', radio: 'Tĩnh mạch gan', short: 'S đảo ngược', label: { vi: 'Tĩnh mạch gan: sóng S đảo ngược', en: 'Hepatic vein: systolic flow reversal' } },
  { id: 'renalCont', calculator: 'vexus', radio: 'Tĩnh mạch trong thận', short: 'Liên tục', label: { vi: 'Tĩnh mạch trong thận: liên tục', en: 'Intrarenal vein: continuous flow' } },
  { id: 'renalBi', calculator: 'vexus', radio: 'Tĩnh mạch trong thận', short: 'Hai pha', label: { vi: 'Tĩnh mạch trong thận: hai pha', en: 'Intrarenal vein: biphasic flow' } },
  { id: 'renalMono', calculator: 'vexus', radio: 'Tĩnh mạch trong thận', short: 'Một pha', label: { vi: 'Tĩnh mạch trong thận: một pha', en: 'Intrarenal vein: monophasic flow' } },
  // Ống động mạch
  { id: 'daoAnte', calculator: 'pda', radio: 'Dòng tâm trương ở ĐMC xuống', short: 'Xuôi dòng', label: { vi: 'ĐMC xuống: dòng tâm trương xuôi dòng', en: 'Descending aorta: antegrade diastolic flow' } },
  { id: 'daoRetro', calculator: 'pda', radio: 'Dòng tâm trương ở ĐMC xuống', short: 'Mất hoặc đảo ngược', label: { vi: 'ĐMC xuống: dòng tâm trương mất hoặc đảo ngược', en: 'Descending aorta: absent or retrograde diastolic flow' } },
  { id: 'pdaRl', calculator: 'pda', label: { vi: 'Shunt qua ống có chiều phải–trái hoặc hai chiều', en: 'Right-to-left or bidirectional ductal shunt' } },
  // TEE: nghiệm pháp bọt
  { id: 'bubbleSeptum', calculator: 'ias', radio: 'Bọt vào nhĩ trái', short: 'Qua vách', label: { vi: 'Bọt đi qua vách liên nhĩ', en: 'Bubbles crossing the interatrial septum' } },
  { id: 'bubblePv', calculator: 'ias', radio: 'Bọt vào nhĩ trái', short: 'Từ TM phổi', label: { vi: 'Bọt vào từ tĩnh mạch phổi', en: 'Bubbles entering from the pulmonary veins' } },
  { id: 'bubbleNone', calculator: 'ias', radio: 'Bọt vào nhĩ trái', short: 'Không có', label: { vi: 'Không có bọt trong nhĩ trái', en: 'No bubbles in the left atrium' } },
  { id: 'valsalvaOk', calculator: 'ias', label: { vi: 'Valsalva đạt (vách lệch sang trái khi thả hơi)', en: 'Adequate Valsalva (leftward septal shift on release)' } },
  // TEE: thông liên nhĩ
  { id: 'asdNotSecundum', calculator: 'asd', label: { vi: 'Không phải lỗ thứ phát (tiên phát, xoang tĩnh mạch, xoang vành)', en: 'Non-secundum defect (primum, sinus venosus or coronary sinus)' } },
  { id: 'asdMulti', calculator: 'asd', label: { vi: 'Nhiều lỗ', en: 'Multiple defects' } },
  { id: 'asdRl', calculator: 'asd', label: { vi: 'Shunt phải–trái hoặc hai chiều', en: 'Right-to-left or bidirectional shunt' } },
  { id: 'rvOverload', calculator: 'asd', label: { vi: 'RV quá tải thể tích', en: 'RV volume overload' } },
  // TEE: mảng xơ vữa
  { id: 'plaqueMobile', calculator: 'atheroma', label: { vi: 'Có phần di động hoặc loét', en: 'Mobile or ulcerated component' } },
] as const satisfies readonly { id: string; calculator: CalculatorId; group?: 'A' | 'B' | 'C'; /** các dấu hiệu cùng nhóm loại trừ nhau */ radio?: string; short?: string; label: { vi: string; en: string } }[];

export type SignId = (typeof SIGNS)[number]['id'];
export const signsFor = (c: CalculatorId) => SIGNS.filter((s) => s.calculator === c);
/** Dấu hiệu khác không thể đúng cùng lúc với dấu hiệu này. */
export const rivalSigns = (id: SignId): SignId[] => {
  const me = SIGNS.find((s) => s.id === id)!;
  return 'radio' in me ? SIGNS.filter((s) => 'radio' in s && s.radio === me.radio && s.calculator === me.calculator && s.id !== id).map((s) => s.id) : [];
};
export const signLabel = (id: SignId) => SIGNS.find((s) => s.id === id)!.label;
