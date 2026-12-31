import type { EchoModule } from '@/lib/types';
import { checked, pending } from './_helpers';

export const diastolicFunction: EchoModule = {
  slug: 'diastolic-function', group: 2, completeness: 'full',
  title: { vi: 'Chức năng tâm trương và áp lực đổ đầy', en: 'LV diastolic function and filling pressure' },
  summary: 'Từ 2025, ASE hỏi một câu trước tiên: áp lực đổ đầy lúc nghỉ có tăng không? Ba biến số trả lời trước, biến số bổ sung gỡ các ca không thống nhất.',
  stage: { view: 'a4c', mode: 'color' }, views: ['a4c', 'a2c', 'a5c', 'a3c'],
  sections: [
    {
      id: 'acquire', title: 'Lấy tín hiệu',
      blocks: [
        {
          type: 'steps', items: [
            { title: 'PW qua van hai lá', view: 'a4c', body: 'Cửa sổ mẫu 1–3 mm ngay đầu lá van khi mở, chùm tia dọc dòng đổ đầy (thường lệch nhẹ về thành bên).' },
            { title: 'TDI vòng van', view: 'a4c', body: 'Cửa sổ mẫu 5–10 mm tại vòng van vách và bên, góc < 20°. Thang vận tốc ± 20 cm/s.' },
            { title: 'TR Vmax', view: 'a4c', body: 'CW từ nhiều cửa sổ, lấy giá trị cao nhất có bờ phổ đầy đủ.' },
            { title: 'Thể tích và strain nhĩ trái', view: 'a2c', body: 'Đo ở khung ngay trước khi van hai lá mở. Mặt cắt phải kéo dài trục LA, không dùng chung hình đo LV.' },
          ],
        },
      ],
    },
    {
      id: 'algorithm', title: 'Đọc theo ASE 2025 (nhịp xoang)',
      blocks: [
        { type: 'bullets', items: [
          'Bước 1 — ba biến số: e′ giảm (vách ≤ 6, bên ≤ 7 hoặc trung bình ≤ 6,5 cm/s); E/e′ tăng (vách ≥ 15, bên ≥ 13 hoặc trung bình ≥ 14); TR Vmax ≥ 2,8 m/s hoặc PASP ≥ 35 mmHg.',
          'Cả ba bình thường → áp lực đổ đầy bình thường.',
          'Cả ba bất thường → áp lực đổ đầy tăng; E/A < 2 là độ II, E/A ≥ 2 là độ III.',
          'Chỉ e′ giảm và E/A ≤ 0,8 → độ I, áp lực lúc nghỉ bình thường.',
          'Còn lại → Bước 2: S/D tĩnh mạch phổi ≤ 0,67, LASr ≤ 18%, LAVI > 34 mL/m²; thiếu cả ba thì dùng IVRT ≤ 70 ms.',
        ] },
        { type: 'callout', body: 'Ở Bước 2, chỉ cần một biến số bổ sung bất thường là kết luận áp lực tăng. Có RAP thì dùng PASP; không ước tính được RAP mới dựa vào TR Vmax. S/D tĩnh mạch phổi có thể thấp ở người trẻ khoẻ mạnh.', source: checked('ase-diastolic-2025', 'Hình 3 và mục 11') },
        { type: 'callout', body: 'Không áp dụng khi rung nhĩ, hẹp hai lá ở mọi mức, hở hai lá tiên phát nặng, vôi hoá vòng van hai lá từ vừa trở lên, đã sửa, thay hoặc kẹp van hai lá, tim ghép, LVAD, tăng áp phổi không do tim, co thắt màng ngoài tim. Rung nhĩ có thuật toán riêng ở mục dưới.', source: checked('ase-diastolic-2025', 'Hình 3') },
      ],
    },
    {
      id: 'af', title: 'Đọc áp lực nhĩ trái khi rung nhĩ',
      blocks: [
        { type: 'text', body: 'Không phân độ I–III. Chỉ trả lời áp lực nhĩ trái có tăng hay không, sau khi lấy trung bình nhiều nhát bóp.' },
        { type: 'table', head: ['Bước', 'Đếm dấu hiệu', 'Kết luận'], rows: [
          ['1', 'E ≥ 1,0 m/s; E/e′ vách > 11; TR Vmax > 2,8 m/s hoặc PASP > 35 mmHg; DT ≤ 160 ms', '0–1: bình thường. Từ 3: tăng. Đúng 2: sang bước 2'],
          ['2', 'LASr < 18%; S/D tĩnh mạch phổi < 1; BMI > 30', '0: bình thường. Từ 2: tăng. Chỉ 1, hoặc không đo được: không xác định'],
        ], source: checked('ase-diastolic-2025', 'Hình 8') },
      ],
    },
  ],
  cutoffs: [
    { id: 'e-septal', parameter: { vi: 'e′ vách', en: 'Septal e′' }, unit: 'cm/s', direction: 'low', strict: true, limits: { all: [6] }, measurement: 'eSeptal', source: checked('ase-diastolic-2025'), note: 'Bản 2016 dùng < 7.' },
    { id: 'e-lateral', parameter: { vi: 'e′ bên', en: 'Lateral e′' }, unit: 'cm/s', direction: 'low', strict: true, limits: { all: [7] }, measurement: 'eLateral', source: checked('ase-diastolic-2025'), note: 'Bản 2016 dùng < 10.' },
    { id: 'e-avg', parameter: { vi: 'e′ trung bình', en: 'Average e′' }, unit: 'cm/s', direction: 'low', strict: true, limits: { all: [6.5] }, measurement: 'eAvg', source: checked('ase-diastolic-2025') },
    { id: 'ee-avg', parameter: { vi: 'E/e′ trung bình', en: 'Average E/e′' }, unit: '', direction: 'high', strict: true, limits: { all: [14] }, measurement: 'eeAvg', source: checked('ase-diastolic-2025') },
    { id: 'ee-septal', parameter: { vi: 'E/e′ vách', en: 'Septal E/e′' }, unit: '', direction: 'high', strict: true, limits: { all: [15] }, measurement: 'eeSeptal', source: checked('ase-diastolic-2025') },
    { id: 'ee-lateral', parameter: { vi: 'E/e′ bên', en: 'Lateral E/e′' }, unit: '', direction: 'high', strict: true, limits: { all: [13] }, measurement: 'eeLateral', source: checked('ase-diastolic-2025') },
    { id: 'dd-tr', parameter: { vi: 'TR Vmax', en: 'TR Vmax' }, unit: 'm/s', direction: 'high', strict: true, limits: { all: [2.8] }, measurement: 'trVmax', source: checked('ase-diastolic-2025') },
    { id: 'lavi', parameter: { vi: 'LAVI', en: 'Indexed LA volume' }, unit: 'mL/m²', direction: 'high', indexed: true, limits: { all: [34, 41, 48] }, otherEnd: { all: 16 }, measurement: 'lavi', source: checked('ase-eacvi-chamber-2015', 'Bảng 4'), note: 'Thuật toán 2025 dùng mốc > 34.' },
    { id: 'lasr', parameter: { vi: 'LASr (trị tuyệt đối)', en: 'LA reservoir strain' }, unit: '%', direction: 'low', strict: true, limits: { all: [18] }, measurement: 'laStrain', source: checked('ase-diastolic-2025') },
    { id: 'pvsd', parameter: { vi: 'S/D tĩnh mạch phổi', en: 'Pulmonary vein S/D' }, unit: '', direction: 'low', strict: true, limits: { all: [0.67] }, measurement: 'pvSD', source: checked('ase-diastolic-2025') },
    { id: 'ivrt', parameter: { vi: 'IVRT', en: 'IVRT' }, unit: 'ms', direction: 'low', strict: true, limits: { all: [70] }, measurement: 'ivrt', source: checked('ase-diastolic-2025') },
  ],
  calculators: ['bsa', 'diastolic', 'exdiastolic'],
  comparisons: [
    { id: 'dd-version', topic: 'Phiên bản đang dùng', verdict: 'differs', ase: { text: 'ASE 2025 thay bản 2016: ngưỡng e′ không theo tuổi, đưa LA strain vào thuật toán, giảm nhóm "không xác định".', source: checked('ase-diastolic-2025') }, eacvi: { text: 'Bản 2025 do ASE ban hành; tài liệu đồng thuận gần nhất có EACVI là bản 2016.', source: checked('ase-eacvi-diastolic-2016') }, takeaway: 'Ghi năm guideline cạnh kết luận. Dùng nút 2025/2016 trong máy tính khi so với báo cáo cũ.' },
    { id: 'dd-e', topic: 'Ngưỡng e′', verdict: 'differs', ase: { text: 'Vách ≤ 6, bên ≤ 7, trung bình ≤ 6,5 cm/s.', source: checked('ase-diastolic-2025') }, eacvi: { text: 'Vách < 7 hoặc bên < 10 cm/s.', source: checked('ase-eacvi-diastolic-2016') }, takeaway: 'Người lớn tuổi khoẻ mạnh ít bị dán nhãn rối loạn tâm trương hơn.' },
    { id: 'dd-la', topic: 'Vai trò nhĩ trái', verdict: 'partial', ase: { text: 'LAVI chuyển xuống bước 2, cạnh LASr ≤ 18% và S/D ≤ 0,67.', source: checked('ase-diastolic-2025') }, eacvi: { text: 'LAVI > 34 là một trong các tiêu chí chính.', source: checked('ase-eacvi-diastolic-2016') }, takeaway: 'Rung nhĩ, vận động viên, bệnh van hai lá: LAVI lớn không đồng nghĩa áp lực cao.' },
  ],
  interventions: [
    { id: 'dd-hfpef', condition: 'Nghi suy tim LVEF bảo tồn (HFpEF)', accAha: { text: 'Kết hợp triệu chứng, LVEF ≥ 50% và bằng chứng tăng áp lực đổ đầy lúc nghỉ hoặc gắng sức; có thể dùng điểm H2FPEF.', source: pending('acc-aha-hf-2022') }, esc: { text: 'LVEF ≥ 50% và chưa từng < 50%, có triệu chứng, kèm bất thường cấu trúc/chức năng tim khách quan.', source: checked('esc-hf-2026') }, followUp: 'Áp lực lúc nghỉ bình thường không loại trừ HFpEF: làm siêu âm gắng sức.', actionId: 'hfpef' },
  ],
  actions: [
    {
      id: 'hfpef', title: 'Khó thở, LVEF bảo tồn: đi tiếp thế nào?', source: checked('ase-diastolic-2025', 'Mục 16'),
      intro: 'Dùng sau khi đã có kết quả áp lực đổ đầy lúc nghỉ.',
      checklist: [
        { text: 'LVEF ≥ 50%', measurement: 'lvef' },
        { text: 'E/e′ trung bình', measurement: 'eeAvg' },
        { text: 'TR Vmax', measurement: 'trVmax' },
        { text: 'LAVI', measurement: 'lavi' },
        { text: 'LASr', measurement: 'laStrain' },
        { text: 'Đã loại bệnh van, co thắt màng ngoài tim, amyloid, thiếu máu cục bộ' },
      ],
      flow: [
        { when: 'Áp lực đổ đầy lúc nghỉ tăng', then: 'Phù hợp HFpEF khi có triệu chứng; tìm nguyên nhân đặc hiệu', tone: 'go' },
        { when: 'Áp lực lúc nghỉ bình thường, còn khó thở khi gắng sức', then: 'Siêu âm tâm trương gắng sức: theo dõi E/e′ và TR Vmax', tone: 'watch' },
        { when: 'Gắng sức vẫn không rõ', then: 'Thông tim đo áp lực lúc nghỉ và gắng sức', tone: 'info' },
      ],
    },
  ],
  pitfalls: [
    {
      id: 'tdi-angle', kind: 'pitfall', title: 'TDI lệch trục vòng van', why: 'e′ là vận tốc dọc. Khi chùm tia lệch, e′ thấp giả và kéo E/e′ lên cao giả.',
      correct: { visual: { kind: 'doppler-angle', angleDeg: 8, trueVelocity: 9, unit: 'cm/s' }, caption: 'Lệch 8°: sai số khoảng 1%.' },
      wrong: { visual: { kind: 'doppler-angle', angleDeg: 38, trueVelocity: 9, unit: 'cm/s' }, caption: 'Lệch 38°: e′ 9 cm/s đo thành 7 cm/s.' },
      fix: ['Dịch đầu dò để thành bên nằm dọc chùm tia', 'Thu hẹp quạt, đặt vòng van ở giữa'], impact: 'E/e′ cao giả → chẩn đoán nhầm tăng áp lực đổ đầy.',
    },
    {
      id: 'pw-position', kind: 'pitfall', title: 'Đặt cửa sổ mẫu PW sai chỗ', why: 'Đặt ở vòng van làm E thấp và A tương đối cao; đặt sâu trong thất làm phổ rộng và mờ.',
      correct: { visual: { kind: 'spectral', trace: 'pw-mitral' }, caption: 'Phổ mảnh, E và A tách rõ, có khoảng trống dưới bờ phổ.' },
      wrong: { visual: { kind: 'spectral', trace: 'pw-mitral', flaw: 'over-gain' }, caption: 'Phổ đặc, bờ nhoè: đo E sẽ cao giả.' },
      fix: ['Dùng Doppler màu tìm trục dòng chảy trước', 'Cửa sổ mẫu 1–3 mm ngay đầu lá van'],
    },
    { id: 'dd-pearl', kind: 'pearl', title: 'E/A = 1 không phải là "bình thường"', why: 'Giả bình thường hoá cho E/A 0,8–2 với áp lực đã tăng.', fix: ['Nhìn e′ trước: e′ thấp cùng E/A bình thường là giả bình thường hoá', 'Nghiệm pháp Valsalva: E/A giảm ≥ 50% ủng hộ tăng áp lực'] },
  ],
  keywords: ['tâm trương', "E/e'", 'E/A', "e'", 'LAVI', 'LAP', 'HFpEF', 'áp lực đổ đầy', 'IVRT', 'diastolic'],
};
