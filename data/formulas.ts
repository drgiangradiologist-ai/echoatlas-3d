import type { CalculatorId, SourceRef } from '@/lib/types';

export interface FormulaDef {
  id: string;
  group: 'Thể trạng' | 'Thất trái' | 'Tâm trương' | 'Tim phải' | 'Van tim' | 'Strain' | 'Cơ tim & màng tim' | 'Gắng sức' | 'POCUS & nhi' | 'TEE';
  name: string;
  expr: string;
  unit: string;
  /** đơn vị đầu vào — nơi hay nhầm nhất */
  inputs: string;
  limits: string;
  calculator?: CalculatorId;
  source: SourceRef;
}

const p = (id: string): SourceRef => ({ id, review: 'pending' });
const c = (id: string, locator?: string): SourceRef => ({ id, review: 'crosschecked', locator });

export const FORMULAS: FormulaDef[] = [
  { id: 'f-mosteller', group: 'Thể trạng', name: 'BSA Mosteller', expr: '√(cao × nặng / 3600)', unit: 'm²', inputs: 'cm, kg', limits: 'Bảng theo tuổi và BSA trong phụ lục ASE/EACVI 2015 dùng công thức này. Ghi tên công thức trong báo cáo.', calculator: 'bsa', source: c('ase-eacvi-chamber-2015', 'Phụ lục, phần phương pháp') },
  { id: 'f-dubois', group: 'Thể trạng', name: 'BSA Du Bois', expr: '0,007184 × cao^0,725 × nặng^0,425', unit: 'm²', inputs: 'cm, kg', limits: 'Còn là mặc định trên nhiều máy siêu âm. Không trộn hai công thức khi theo dõi cùng một bệnh nhân.', calculator: 'bsa', source: p('ase-eacvi-chamber-2015') },
  { id: 'f-ef', group: 'Thất trái', name: 'LVEF', expr: '(EDV − ESV) / EDV × 100', unit: '%', inputs: 'mL', limits: 'Sai khi cụt mỏm hoặc viền nội mạc không rõ.', calculator: 'lv', source: c('ase-eacvi-chamber-2015', 'Mục 2.2') },
  { id: 'f-mass', group: 'Thất trái', name: 'Khối cơ LV (cube)', expr: '0,8 × 1,04 × [(IVS + LVID + PW)³ − LVID³] + 0,6', unit: 'g', inputs: 'cm (ứng dụng nhận mm và tự đổi)', limits: 'Không dùng khi vách phì đại khu trú hoặc LV biến dạng.', calculator: 'lv', source: c('ase-eacvi-chamber-2015', 'Bảng 5') },
  { id: 'f-rwt', group: 'Thất trái', name: 'RWT', expr: '2 × PWd / LVIDd', unit: '', inputs: 'cùng đơn vị', limits: 'Mốc 0,42 phân biệt đồng tâm và lệch tâm.', calculator: 'lv', source: c('ase-eacvi-chamber-2015', 'Bảng 6') },
  { id: 'f-ee', group: 'Tâm trương', name: 'E/e′', expr: 'E / e′', unit: '', inputs: 'E (m/s) × 100, e′ (cm/s)', limits: 'Không dùng khi vôi hoá vòng van nặng, van nhân tạo, co thắt màng ngoài tim.', calculator: 'diastolic', source: c('ase-diastolic-2025', 'Hình 3') },
  { id: 'f-rvsp', group: 'Tim phải', name: 'sPAP ước tính', expr: '4 × (TR Vmax)² + RAP', unit: 'mmHg', inputs: 'm/s, mmHg', limits: 'Chỉ đúng khi không có hẹp van hoặc phễu ĐMP. Thấp giả khi TR rất nặng.', calculator: 'rv', source: c('ase-right-heart-2025', 'Bảng 4') },
  { id: 'f-fac', group: 'Tim phải', name: 'RV FAC', expr: '(EDA − ESA) / EDA × 100', unit: '%', inputs: 'cm²', limits: 'Cần mặt cắt mỏm hướng thất phải.', calculator: 'rv', source: c('ase-right-heart-2025', 'Bảng 3') },
  { id: 'f-bernoulli', group: 'Van tim', name: 'Bernoulli rút gọn', expr: 'ΔP = 4v²', unit: 'mmHg', inputs: 'm/s', limits: 'Bỏ qua vận tốc trước hẹp. Tính cả V1 khi V1 > 1,5 m/s hoặc Vmax < 3 m/s; sai khi có hai chỗ hẹp nối tiếp.', calculator: 'aortic', source: c('eacvi-ase-as-2017', 'Mục chênh áp trung bình') },
  { id: 'f-sv', group: 'Van tim', name: 'Thể tích nhát bóp LVOT', expr: '0,785 × D² × VTI', unit: 'mL', inputs: 'cm, cm', limits: 'Sai số D được bình phương: lệch 1 mm ở 20 mm làm SV lệch khoảng 10%.', calculator: 'aortic', source: c('eacvi-ase-as-2017', 'Phương trình liên tục') },
  { id: 'f-ava', group: 'Van tim', name: 'AVA (phương trình liên tục)', expr: '0,785 × D² × VTI LVOT / VTI AV', unit: 'cm²', inputs: 'cm', limits: 'VTI LVOT và VTI AV phải cùng nhịp hoặc cùng độ dài chu kỳ.', calculator: 'aortic', source: c('eacvi-ase-as-2017', 'Phương trình liên tục') },
  { id: 'f-dvi', group: 'Van tim', name: 'DVI', expr: 'VTI LVOT / VTI AV', unit: '', inputs: 'cm', limits: 'Không phụ thuộc đường kính LVOT: dùng khi không đo được D.', calculator: 'aortic', source: c('eacvi-ase-as-2017', 'Tỉ số vận tốc') },
  { id: 'f-mva', group: 'Van tim', name: 'MVA theo PHT', expr: '220 / PHT', unit: 'cm²', inputs: 'ms', limits: 'Không dùng ngay sau nong van, khi AR nặng, LV kém giãn hoặc van nhân tạo.', calculator: 'ms', source: c('ase-eae-stenosis-2009', 'Mục B.1.3') },
  { id: 'f-eroa', group: 'Van tim', name: 'EROA (PISA)', expr: '2πr² × Va / Vmax', unit: 'cm²', inputs: 'cm, cm/s, m/s × 100', limits: 'Giả định bán cầu. Dòng cuối tâm thu (sa van): đo cả khung sẽ cao giả.', calculator: 'mitral', source: c('ase-regurg-2017', 'Phương pháp PISA') },
  { id: 'f-rvol', group: 'Van tim', name: 'Thể tích hở', expr: 'EROA × VTI dòng hở', unit: 'mL', inputs: 'cm², cm', limits: 'Kế thừa mọi sai số của EROA.', calculator: 'mitral', source: c('ase-regurg-2017', 'Phương pháp PISA') },
  { id: 'f-ar-rf', group: 'Van tim', name: 'Phân suất hở van ĐMC', expr: 'thể tích hở / SV qua LVOT × 100', unit: '%', inputs: 'mL', limits: 'LVOT đã chứa phần máu hở. Kết quả ≥ 100% nghĩa là số đo sai.', calculator: 'ar', source: c('ase-regurg-2017', 'Phương pháp thể tích') },
  { id: 'f-mr-rf', group: 'Van tim', name: 'Phân suất hở hai lá', expr: 'thể tích hở / (thể tích hở + SV qua LVOT) × 100', unit: '%', inputs: 'mL', limits: 'Không dùng khi có hở van ĐMC đáng kể.', calculator: 'mitral', source: c('ase-regurg-2017', 'Phương pháp thể tích') },
  { id: 'f-mv-dvi', group: 'Van tim', name: 'DVI van hai lá nhân tạo', expr: 'VTI van hai lá / VTI LVOT', unit: '', inputs: 'cm', limits: 'Ngược chiều với DVI van ĐMC: càng lớn càng bất thường. Không dùng khi hở van ĐMC đáng kể.', calculator: 'prosthesis-mitral', source: c('ase-prosthetic-2024', 'Hình 5') },
  { id: 'f-at-et', group: 'Van tim', name: 'AT/ET', expr: 'thời gian tăng tốc / thời gian tống máu', unit: '', inputs: 'ms', limits: 'Đo trên cùng một phổ CW. LV co bóp kém làm AT kéo dài.', calculator: 'prosthesis', source: c('ase-prosthetic-2024', 'Bảng 5') },
  { id: 'f-gls', group: 'Strain', name: 'GLS giảm tương đối', expr: '(|GLS nền| − |GLS nay|) / |GLS nền| × 100', unit: '%', inputs: '%', limits: 'Chỉ so khi cùng hãng máy và phần mềm.', calculator: 'strain', source: c('ase-eacvi-strain-2025', 'Phần độc tính tim') },
  { id: 'f-apical', group: 'Strain', name: 'Tỉ số giữ mỏm', expr: 'LS mỏm / (LS đáy + LS giữa)', unit: '', inputs: '%', limits: 'Trên 1 nghĩa là mỏm gấp hơn hai lần trung bình phần còn lại: gợi ý amyloid, không thay cho xét nghiệm.', calculator: 'strain', source: c('ase-eacvi-strain-2025', 'Đồng thuận về suy tim giai đoạn B') },
  { id: 'f-hcm-risk', group: 'Cơ tim & màng tim', name: 'HCM Risk-SCD 5 năm', expr: '1 − 0,998^exp(PI)', unit: '%', inputs: 'PI = 0,15939858 × bề dày − 0,00294271 × bề dày² + 0,0259082 × LA (mm) + 0,00446131 × chênh áp LVOT (mmHg) + 0,4583082 × đột tử gia đình + 0,82639195 × NSVT + 0,71650361 × ngất − 0,01799934 × tuổi', limits: 'Từ 16 tuổi. Lấy chênh áp nghỉ hoặc Valsalva, không lấy gắng sức. Không đáng tin khi thành > 35 mm.', calculator: 'hcm', source: c('esc-cm-2023') },
  { id: 'f-iwt', group: 'Cơ tim & màng tim', name: 'Điểm IWT (nghi amyloid)', expr: 'RWT > 0,6: 3; E/e′ > 11: 1; TAPSE < 19: 2; |GLS| < 13: 1; strain vách mỏm/đáy > 2,9: 3', unit: 'điểm', inputs: 'RWT = (IVSd + PWd) / LVIDd, khác RWT thường dùng', limits: 'Từ 8 điểm gợi ý mạnh. Điểm thấp không loại trừ.', calculator: 'amyloid', source: { id: 'esc-amyloid-2021', review: 'crosschecked', locator: 'Mốc từng mục khớp ESC Heart Fail 2022 (PMC9773758); chưa mở bài gốc' } },
  { id: 'f-resp-mv', group: 'Cơ tim & màng tim', name: 'Biến thiên hô hấp của sóng E', expr: '(E thở ra − E hít vào) / E thở ra × 100', unit: '%', inputs: 'm/s; ba lá đổi thứ tự trừ', limits: 'Không dùng khi rung nhĩ nhanh, thở máy hoặc COPD nặng.', calculator: 'tamponade', source: c('ase-pericardial-2013') },
  { id: 'f-hv', group: 'Cơ tim & màng tim', name: 'Tỉ số đảo ngược tĩnh mạch gan', expr: 'V đảo ngược cuối tâm trương / V sóng D', unit: '', inputs: 'cùng nhịp, thở ra', limits: 'Hở ba lá nặng làm sai kết quả.', calculator: 'constriction', source: c('mayo-constriction-2014') },
  { id: 'f-ei', group: 'Tim phải', name: 'Chỉ số lệch tâm LV', expr: 'D song song vách / D vuông góc vách', unit: '', inputs: 'mm, PSAX giữa thất', limits: 'Cắt chếch cho số cao giả.', calculator: 'ph', source: c('esc-ph-2022') },
  { id: 'f-hrmax', group: 'Gắng sức', name: 'Nhịp tim đích', expr: '0,85 × (220 − tuổi)', unit: 'l/ph', inputs: 'tuổi (năm)', limits: 'Không áp dụng cho thuốc giãn mạch.', calculator: 'stress', source: c('sbc-stress-2026') },
  { id: 'f-wmsi', group: 'Gắng sức', name: 'WMSI', expr: 'tổng điểm / số vùng thấy rõ', unit: '', inputs: '1 bình thường, 2 giảm động, 3 vô động, 4 loạn động', limits: 'Vùng không thấy rõ bị loại khỏi cả tử số và mẫu số. Ứng dụng chờ chấm hết mới tính.', source: c('sbc-stress-2026') },
  { id: 'f-lvcr', group: 'Gắng sức', name: 'Dự trữ co bóp LV', expr: '(HATT / LVESV lúc đỉnh) : (HATT / LVESV lúc nghỉ)', unit: '', inputs: 'mmHg, mL', limits: 'Mốc 2,0 cho gắng sức thể lực và dobutamine, 1,1 cho thuốc giãn mạch.', calculator: 'reserve', source: c('abcde-stress-2021') },
  { id: 'f-cfr', group: 'Gắng sức', name: 'Dự trữ vận tốc mạch vành', expr: 'V tâm trương LAD lúc giãn mạch / lúc nghỉ', unit: '', inputs: 'cùng góc Doppler', limits: 'Không phân biệt hẹp thượng tâm mạc với rối loạn vi mạch.', calculator: 'reserve', source: c('sbc-stress-2026') },
  { id: 'f-flow', group: 'Gắng sức', name: 'Lưu lượng qua van ĐMC', expr: 'SV / thời gian tống máu', unit: 'mL/s', inputs: 'mL, giây (ứng dụng nhận ms và tự đổi)', limits: 'Bản tiếng Anh của SBC 2026 in nhầm mẫu số là phân suất tống máu.', calculator: 'lflg', source: c('sbc-stress-2026') },
  { id: 'f-avaproj', group: 'Gắng sức', name: 'AVA quy đổi về 250 mL/s', expr: 'AVA nghỉ + (ΔAVA / ΔQ) × (250 − Q nghỉ)', unit: 'cm²', inputs: 'cm², mL/s', limits: 'Lưu lượng phải tăng thật; ứng dụng đòi tối thiểu 15%.', calculator: 'lflg', source: c('sbc-stress-2026') },
  { id: 'f-qpqs', group: 'TEE', name: 'Qp/Qs', expr: '(D RVOT² × VTI RVOT) / (D LVOT² × VTI LVOT)', unit: '', inputs: 'mm, cm', limits: 'Sai số đường kính bị bình phương. Không dùng khi hở van ĐMP hoặc hở van ĐMC đáng kể.', calculator: 'asd', source: c('ase-asd-pfo-2015') },
  { id: 'f-portal', group: 'POCUS & nhi', name: 'Mức dao động tĩnh mạch cửa', expr: '(Vmax − Vmin) / Vmax × 100', unit: '%', inputs: 'cùng một phổ', limits: 'Hở ba lá và xơ gan có thông động–tĩnh mạch cũng làm tăng.', calculator: 'vexus', source: c('vexus-review-2025') },
];
