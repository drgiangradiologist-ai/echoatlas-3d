import type { CalculatorId, CutoffRow, SourceRef } from '@/lib/types';

const ok = (id: string, locator?: string): SourceRef => ({ id, review: 'crosschecked', ...(locator ? { locator } : {}) });

export type Tier3Id = 'tee' | 'stress' | 'pocus' | 'paed';

/** Ngưỡng và máy tính của phụ lục lâm sàng: cùng cấu trúc với chủ đề Tầng 1 để dùng chung bảng và thẻ máy tính. */
export const TIER3: Record<Tier3Id, { cutoffs: CutoffRow[]; calculators: CalculatorId[]; note?: string }> = {
  tee: {
    calculators: ['laa', 'ias', 'asd', 'mvrepair', 'atheroma'],
    cutoffs: [
      { id: 'te-laav', parameter: { vi: 'Vận tốc đổ ra của tiểu nhĩ trái', en: 'LAA emptying velocity' }, unit: 'cm/s', direction: 'low', strict: true, limits: { all: [27] }, bands: [{ level: 'normal', label: 'Trên mốc nguy cơ' }, { level: 'abnormal', label: 'Nguy cơ tắc mạch cao hơn' }], measurement: 'laaVel', note: 'Mốc nguy cơ từ nghiên cứu SPAF, không phải mốc loại trừ huyết khối.', source: ok('ase-embolism-2016', 'Mục huyết khối nhĩ trái') },
      { id: 'te-asa1', parameter: { vi: 'Vách liên nhĩ lệch về một bên', en: 'Septal excursion to one side' }, unit: 'mm', direction: 'high', strict: true, limits: { all: [10] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Phình vách liên nhĩ' }], measurement: 'asaOne', source: ok('ase-asd-pfo-2015', 'Mục phình vách liên nhĩ') },
      { id: 'te-asa2', parameter: { vi: 'Tổng biên độ của vách liên nhĩ', en: 'Total septal excursion' }, unit: 'mm', direction: 'high', strict: true, limits: { all: [15] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Phình vách liên nhĩ' }], measurement: 'asaTotal', source: ok('ase-asd-pfo-2015', 'Mục phình vách liên nhĩ') },
      { id: 'te-qpqs', parameter: { vi: 'Qp/Qs', en: 'Qp/Qs' }, unit: '', direction: 'high', strict: true, limits: { all: [1.5] }, bands: [{ level: 'normal', label: 'Dưới mốc cân nhắc đóng' }, { level: 'abnormal', label: 'Shunt có ý nghĩa' }], measurement: 'qpqs', source: ok('ase-asd-pfo-2015', 'Bảng 8') },
      { id: 'te-asdmax', parameter: { vi: 'Đường kính lỗ thông liên nhĩ', en: 'ASD diameter' }, unit: 'mm', direction: 'high', limits: { all: [38] }, bands: [{ level: 'normal', label: 'Trong giới hạn dụng cụ' }, { level: 'abnormal', label: 'Quá lớn để đóng qua da' }], measurement: 'asdMax', note: 'Giới hạn theo dụng cụ có tại thời điểm 2015: kiểm tra dụng cụ đang dùng.', source: ok('ase-asd-pfo-2015', 'Bảng 8') },
      { id: 'te-rim', parameter: { vi: 'Viền quanh lỗ thông liên nhĩ', en: 'ASD rims' }, unit: 'mm', direction: 'low', limits: { all: [5] }, bands: [{ level: 'normal', label: 'Đủ' }, { level: 'abnormal', label: 'Thiếu viền' }], note: 'Áp cho từng viền; máy tính bên trên đọc riêng sáu viền.', source: ok('ase-asd-pfo-2015', 'Bảng 8') },
      { id: 'te-mg-surg', parameter: { vi: 'Chênh áp trung bình sau phẫu thuật sửa van hai lá', en: 'Mean gradient after surgical mitral repair' }, unit: 'mmHg', direction: 'high', limits: { all: [6] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Gợi ý hẹp do sửa van' }], note: 'Đọc cùng diện tích van, nhịp tim và cung lượng.', source: ok('ase-surgical-tee-2020', 'Mục 3.1.5') },
      { id: 'te-mva-surg', parameter: { vi: 'Diện tích van sau phẫu thuật sửa van hai lá', en: 'MVA after surgical mitral repair' }, unit: 'cm²', direction: 'low', limits: { all: [1.8] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Gợi ý hẹp do sửa van' }], source: ok('ase-surgical-tee-2020', 'Mục 3.1.5') },
      { id: 'te-mg-teer', parameter: { vi: 'Chênh áp trung bình sau kẹp van', en: 'Mean gradient after TEER' }, unit: 'mmHg', direction: 'high', strict: true, limits: { all: [5] }, bands: [{ level: 'normal', label: 'Đạt mục tiêu' }, { level: 'abnormal', label: 'Chưa đạt' }], source: ok('ase-mteer-2026', 'Mục đánh giá trước khi thả kẹp') },
      { id: 'te-mva-teer', parameter: { vi: 'Diện tích van sau kẹp van', en: 'MVA after TEER' }, unit: 'cm²', direction: 'low', limits: { all: [2] }, bands: [{ level: 'normal', label: 'Đạt mục tiêu' }, { level: 'abnormal', label: 'Chưa đạt' }], note: 'Cộng diện tích từng lỗ đo trên 3D.', source: ok('ase-mteer-2026', 'Mục đánh giá trước khi thả kẹp') },
      // nguồn: < 2 bình thường; 2–3 nhẹ; > 3–5 vừa; > 5 nặng. Mốc 1,95 để đúng 2,0 đã là "nhẹ" (ô nhập có bước 0,1)
      { id: 'te-plaque', parameter: { vi: 'Bề dày nội mạc ĐMC ngực', en: 'Thoracic aortic intimal thickness' }, unit: 'mm', direction: 'high', limits: { all: [1.95, 3, 5] }, bands: [{ level: 'normal', label: 'Độ 1', text: '< 2' }, { level: 'mild', label: 'Độ 2, nhẹ', text: '2–3' }, { level: 'moderate', label: 'Độ 3, vừa', text: '> 3–5' }, { level: 'severe', label: 'Độ 4, nặng', text: '> 5' }], measurement: 'plaque', note: 'Độ 2–4 có phần di động hoặc loét thì xếp độ 5.', source: ok('ase-aorta-2015', 'Bảng 26') },
    ],
  },
  stress: {
    calculators: ['stress', 'reserve', 'lflg', 'exvalve', 'exdiastolic'],
    cutoffs: [
      { id: 'st-hr', parameter: { vi: 'Nhịp đỉnh so với nhịp tối đa theo tuổi', en: 'Percent of age-predicted maximal heart rate' }, unit: '%', direction: 'low', limits: { all: [85] }, bands: [{ level: 'normal', label: 'Đạt nhịp đích' }, { level: 'borderline', label: 'Chưa đạt' }], measurement: 'hrPct', note: 'Nhịp tối đa = 220 − tuổi. Chưa đạt mà không thấy rối loạn vận động vùng thì chỉ âm tính tới mức nhịp đã đạt.', source: ok('sbc-stress-2026') },
      { id: 'st-wmsi', parameter: { vi: 'WMSI lúc đỉnh', en: 'Peak wall motion score index' }, unit: '', direction: 'high', limits: { all: [1, 1.7] }, bands: [{ level: 'normal', label: 'Biến cố 0,8%/năm', text: '1,0' }, { level: 'moderate', label: 'Biến cố 2,6%/năm', text: '1,1–1,7' }, { level: 'severe', label: 'Biến cố 5,5%/năm' }], note: 'Tính ở tab Chấm điểm vùng. Tỉ lệ biến cố từ 3.121 bệnh nhân được theo dõi, SBC 2026 dẫn lại.', source: ok('sbc-stress-2026') },
      { id: 'st-cfr', parameter: { vi: 'Dự trữ vận tốc mạch vành (LAD)', en: 'Coronary flow velocity reserve (LAD)' }, unit: '', direction: 'low', limits: { all: [2] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Giảm' }], measurement: 'cfr', note: 'Giảm khi hẹp mạch thượng tâm mạc hoặc rối loạn vi mạch; riêng chỉ số này không phân biệt được.', source: ok('sbc-stress-2026') },
      { id: 'st-lvcr', parameter: { vi: 'Dự trữ co bóp LV (HATT/ESV, đỉnh : nghỉ)', en: 'LV contractile reserve' }, unit: '', direction: 'low', strict: true, limits: { all: [2] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Giảm' }], measurement: 'lvcr', note: 'Mốc 2,0 dùng cho gắng sức thể lực và dobutamine. Với thuốc giãn mạch, mốc là 1,1.', source: ok('abcde-stress-2021') },
      { id: 'st-hrr', parameter: { vi: 'Nhịp đỉnh / nhịp nghỉ', en: 'Peak/rest heart rate ratio' }, unit: '', direction: 'low', limits: { all: [1.8] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Giảm' }], measurement: 'hrr', note: 'Mốc 1,80 dùng cho gắng sức thể lực và dobutamine. Với thuốc giãn mạch, mốc là 1,22.', source: ok('abcde-stress-2021') },
      { id: 'st-svrise', parameter: { vi: 'SV tăng khi dobutamine', en: 'Stroke volume increase on dobutamine' }, unit: '%', direction: 'low', limits: { all: [20] }, bands: [{ level: 'normal', label: 'Có dự trữ dòng' }, { level: 'abnormal', label: 'Không có dự trữ dòng' }], measurement: 'svRise', source: ok('sbc-stress-2026') },
      { id: 'st-dseava', parameter: { vi: 'AVA khi dobutamine', en: 'AVA on dobutamine' }, unit: 'cm²', direction: 'low', strict: true, limits: { all: [1] }, bands: [{ level: 'mild', label: 'Hẹp giả khít' }, { level: 'severe', label: 'Vẫn khít' }], measurement: 'dseAva', note: 'Đọc cùng chênh áp và mức tăng SV.', source: ok('sbc-stress-2026') },
      { id: 'st-avaproj', parameter: { vi: 'AVA quy đổi về 250 mL/s', en: 'Projected AVA at normal flow rate' }, unit: 'cm²', direction: 'low', strict: true, limits: { all: [1] }, bands: [{ level: 'mild', label: 'Hẹp giả khít' }, { level: 'severe', label: 'Khít thật' }], measurement: 'avaProj', note: 'Lưu lượng = SV / thời gian tống máu. Ứng dụng chỉ quy đổi khi lưu lượng tăng từ 15%; điều kiện 15% này chưa mở được nguồn để đối chiếu.', source: ok('sbc-stress-2026') },
      { id: 'st-avmg', parameter: { vi: 'Chênh áp trung bình van ĐMC tăng thêm khi gắng sức', en: 'Exercise increase in AV mean gradient' }, unit: 'mmHg', direction: 'high', limits: { all: [20] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Nguy cơ cao hơn' }], measurement: 'avMgRise', note: 'Chỉ dùng cho hẹp khít KHÔNG triệu chứng.', source: ok('sbc-stress-2026') },
      { id: 'st-spap', parameter: { vi: 'sPAP khi gắng sức', en: 'Exercise sPAP' }, unit: 'mmHg', direction: 'high', limits: { all: [60] }, bands: [{ level: 'normal', label: 'Chưa vượt mốc' }, { level: 'abnormal', label: 'Bất thường' }], measurement: 'exSpap', note: 'Dùng cho hẹp van ĐMC không triệu chứng, hẹp và hở hai lá. RAP lấy từ IVC lúc nghỉ.', source: ok('sbc-stress-2026') },
      { id: 'st-mvmg', parameter: { vi: 'Chênh áp trung bình van hai lá khi gắng sức', en: 'Exercise mitral mean gradient' }, unit: 'mmHg', direction: 'high', limits: { all: [15] }, bands: [{ level: 'normal', label: 'Chưa vượt mốc' }, { level: 'abnormal', label: 'Có ý nghĩa' }], measurement: 'exMvMg', note: 'Trị số đo được lúc đỉnh, không phải mức tăng thêm. Với dobutamine, mốc là 18 mmHg.', source: ok('eacvi-ase-stress-2017', 'Phần hẹp van hai lá') },
      { id: 'st-ee', parameter: { vi: 'E/e′ trung bình khi gắng sức', en: 'Exercise average E/e′' }, unit: '', direction: 'high', strict: true, limits: { all: [10, 14] }, bands: [{ level: 'normal' }, { level: 'borderline', label: 'Trung gian', text: '10 đến < 14' }, { level: 'abnormal' }], measurement: 'exEe', note: 'Phải đi cùng TR Vmax tăng mới kết luận. Chỉ có e′ vách thì mốc bất thường là 15.', source: ok('ase-diastolic-2025', 'Mục 13') },
      { id: 'st-tr', parameter: { vi: 'TR Vmax khi gắng sức', en: 'Exercise TR Vmax' }, unit: 'm/s', direction: 'high', strict: true, limits: { all: [2.8, 3.2] }, bands: [{ level: 'normal' }, { level: 'borderline', label: 'Có khả năng', text: '2,8–3,1' }, { level: 'abnormal' }], measurement: 'exTr', note: 'Không đọc riêng: người khoẻ gắng sức mạnh cũng có thể vượt mốc. HFA/ESC dùng mốc trên 3,4 m/s.', source: ok('ase-diastolic-2025', 'Mục 13') },
      { id: 'st-lvot', parameter: { vi: 'Chênh áp LVOT khi gắng sức (HCM)', en: 'Exercise LVOT gradient (HCM)' }, unit: 'mmHg', direction: 'high', strict: true, limits: { all: [50] }, bands: [{ level: 'normal', label: 'Chưa vượt mốc' }, { level: 'abnormal', label: 'Tắc nghẽn có ý nghĩa' }], measurement: 'lvotGradEx', source: ok('sbc-stress-2026') },
    ],
  },
  pocus: {
    calculators: ['vexus', 'tamponade', 'pe'],
    cutoffs: [
      { id: 'po-ivc', parameter: { vi: 'Đường kính IVC (cửa vào của VExUS)', en: 'IVC diameter (VExUS gatekeeper)' }, unit: 'mm', direction: 'high', strict: true, limits: { all: [20] }, bands: [{ level: 'normal', label: 'VExUS 0' }, { level: 'abnormal', label: 'Đo tiếp ba tĩnh mạch' }], measurement: 'ivcD', note: 'Có thể sai ở vận động viên, người rất nhỏ hoặc rất to, và khi áp lực ổ bụng cao.', source: ok('vexus-review-2025') },
      { id: 'po-portal', parameter: { vi: 'Mức dao động tĩnh mạch cửa', en: 'Portal vein pulsatility fraction' }, unit: '%', direction: 'high', limits: { all: [30, 50] }, bands: [{ level: 'normal' }, { level: 'mild', label: 'Bất thường nhẹ' }, { level: 'severe', label: 'Bất thường nặng' }], measurement: 'portalPf', source: ok('vexus-review-2025') },
      { id: 'po-bline', parameter: { vi: 'Số B-lines trong một vùng phổi', en: 'B-lines per lung zone' }, unit: 'vạch', direction: 'high', strict: true, limits: { all: [3] }, bands: [{ level: 'normal', label: 'Vùng âm tính' }, { level: 'abnormal', label: 'Vùng dương tính' }], note: 'Hội chứng kẽ khi có từ hai vùng dương tính ở mỗi bên.', source: ok('pocus-arrest-review-2025') },
    ],
  },
  paed: {
    calculators: ['pda', 'kawasaki', 'bsa'],
    note: 'Ngưỡng của các chủ đề Tầng 1 là ngưỡng người lớn. Ở trẻ em, mọi kích thước đọc theo z-score, cùng một bộ tham chiếu cho cả ca và các lần sau.',
    cutoffs: [
      // nguồn: < 1,5 nhỏ; 1,5–3 vừa; > 3 lớn. Mốc 3,05 để đúng 3,0 vẫn là "vừa" (ô nhập có bước 0,1)
      { id: 'pd-pda', parameter: { vi: 'Đường kính ống động mạch', en: 'Ductal diameter' }, unit: 'mm', direction: 'high', strict: true, limits: { all: [1.5, 3.05] }, bands: [{ level: 'mild', label: 'Nhỏ' }, { level: 'moderate', label: 'Vừa', text: '1,5–3' }, { level: 'severe', label: 'Lớn', text: '> 3' }], measurement: 'pdaD', note: 'Đo chỗ hẹp nhất trên 2D. Doppler màu làm ống to hơn thật.', source: ok('hspda-review-2017') },
      { id: 'pd-laao', parameter: { vi: 'LA/Ao', en: 'LA:Ao ratio' }, unit: '', direction: 'high', strict: true, limits: { all: [1.5] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Quá tải buồng tim trái' }], measurement: 'laAo', note: 'Thông liên nhĩ rộng làm LA xẹp bớt, tỉ số thấp giả.', source: ok('hspda-review-2017') },
      { id: 'pd-end', parameter: { vi: 'Vận tốc cuối tâm trương qua ống', en: 'Ductal end-diastolic velocity' }, unit: 'm/s', direction: 'low', limits: { all: [2, 1] }, bands: [{ level: 'normal', label: 'Dòng bị hạn chế' }, { level: 'moderate', label: 'Dòng mạch đập, vừa', text: '1 đến < 2' }, { level: 'severe', label: 'Dòng mạch đập, ống lớn' }], measurement: 'pdaEndV', source: ok('hspda-review-2017') },
      { id: 'pd-z', parameter: { vi: 'z-score động mạch vành (Kawasaki)', en: 'Coronary artery z-score (Kawasaki)' }, unit: '', direction: 'high', strict: true, limits: { all: [2, 2.5, 5, 10] }, bands: [{ level: 'normal', label: 'Không giãn' }, { level: 'mild', label: 'Chỉ giãn', text: '2 đến < 2,5' }, { level: 'moderate', label: 'Phình nhỏ', text: '2,5 đến < 5' }, { level: 'severe', label: 'Phình vừa', text: '5 đến < 10' }, { level: 'severe', label: 'Khổng lồ' }], measurement: 'corZ', note: 'Đường kính từ 8 mm là phình khổng lồ dù z dưới 10. Giảm z từ 1 trở lên khi theo dõi cũng được tính là đã từng giãn.', source: ok('aha-kawasaki-2017', 'Đối chiếu qua Clin Exp Pediatr 2022;65:430') },
    ],
  },
};

export type StressModality = 'treadmill' | 'bike' | 'dobutamine' | 'vasodilator';
/** Vài mốc đổi theo loại gắng sức. Bảng ngưỡng, thẻ máy tính và báo cáo đều lấy hàng qua hàm này. */
export function stressRow(row: CutoffRow, modality?: StressModality): CutoffRow {
  if (modality === 'vasodilator') {
    if (row.id === 'st-hr') return { ...row, measurement: undefined, note: 'Không áp dụng cho thuốc giãn mạch: các thuốc này không nhằm đạt nhịp đích.' };
    if (row.id === 'st-lvcr') return { ...row, limits: { all: [1.1] }, note: 'Đang dùng mốc 1,1 của thuốc giãn mạch. Gắng sức thể lực và dobutamine dùng mốc 2,0.' };
    if (row.id === 'st-hrr') return { ...row, limits: { all: [1.22] }, note: 'Đang dùng mốc 1,22 của thuốc giãn mạch. Gắng sức thể lực và dobutamine dùng mốc 1,80.' };
  }
  if (modality === 'dobutamine' && row.id === 'st-mvmg') return { ...row, limits: { all: [18] }, note: 'Đang dùng mốc 18 mmHg của dobutamine. Gắng sức thể lực dùng mốc 15 mmHg.' };
  return row;
}
export const tier3Row = (id: string, modality?: StressModality): CutoffRow => stressRow(TIER3_CUTOFFS.find((r) => r.id === id)!, modality);

export const TIER3_CUTOFFS: CutoffRow[] = Object.values(TIER3).flatMap((t) => t.cutoffs);
/** Phụ lục chứa máy tính này, nếu nó thuộc Tầng 3. */
export const tier3HostOf = (c: CalculatorId): Tier3Id | undefined =>
  (Object.keys(TIER3) as Tier3Id[]).find((k) => TIER3[k].calculators.includes(c));
