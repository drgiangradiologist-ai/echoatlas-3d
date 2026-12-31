import type { EchoModule } from '@/lib/types';
import { checked, pending } from './_helpers';

const AMYLOID = { wallExtra: 0.55, laScale: 1.16, raScale: 1.15, rvWallExtra: 0.28, longitudinal: 0.4, effusion: 0.35 } as const;

export const amyloidosis: EchoModule = {
  slug: 'amyloidosis', group: 4, completeness: 'full',
  title: { vi: 'Amyloidosis tim', en: 'Cardiac amyloidosis' },
  summary: 'Thành dày mà điện thế ECG thấp hoặc bình thường, tâm trương hạn chế, GLS giữ mỏm: nghĩ tới amyloid trước khi ghi "tăng huyết áp".',
  stage: { view: 'a4c', variant: AMYLOID, variantLabel: 'Thành LV và RV dày, hai nhĩ giãn, vòng van gần như không đi xuống, ít dịch', amps: { e: 0.95, a: 0.35, eSeptal: 3.5, eLateral: 4.5, annulus: 0.5, rvS: 7 } },
  views: ['a4c', 'plax', 'psax-pm', 'a2c', 'sc-4c'],
  sections: [
    {
      id: 'amy-how', title: 'Trình tự đánh giá', blocks: [
        { type: 'steps', items: [
          { title: 'Bề dày thành', view: 'plax', body: 'IVSd, PWd và LVIDd. Từ 12 mm trở lên mà không có nguyên nhân rõ thì đi tiếp các bước sau. Thể ATTR có thể dày không đối xứng, giống HCM.' },
          { title: 'Thành RV, van và vách liên nhĩ', view: 'sc-4c', body: 'Thành RV > 5 mm, lá van và vách liên nhĩ dày. Nhiều cấu trúc cùng dày có giá trị hơn một mình LV dày.' },
          { title: 'Hai nhĩ và dịch màng tim', view: 'a4c', body: 'Hai nhĩ giãn dù thất không giãn; dịch màng ngoài tim lượng ít.' },
          { title: 'TDI vòng van', view: 'a4c', body: 's′, e′ và a′ thường đều dưới 5 cm/s. E/e′ > 13 hay gặp.' },
          { title: 'Dòng qua van hai lá', view: 'a4c', body: 'Giai đoạn muộn: kiểu hạn chế, E/A > 1,5, DT < 150 ms. Sóng A nhỏ dù nhịp xoang: nhĩ co kém, nguy cơ huyết khối.' },
          { title: 'Strain', view: 'a2c', body: 'GLS từ ba mặt cắt mỏm, tính tỉ số giữ mỏm. Bản đồ mắt bò có mỏm đỏ, đáy và giữa nhạt.' },
          { title: 'Thể tích nhát bóp', view: 'a4c', body: 'SVi thường thấp dù LVEF bảo tồn, vì lòng thất nhỏ.' },
        ] },
        { type: 'formula', name: 'Tỉ số giữ mỏm', expr: '|LS mỏm| / (|LS đáy| + |LS giữa|)', note: '> 1 gợi ý amyloid: độ nhạy 93%, độ đặc hiệu 82% trong nghiên cứu gốc.', source: checked('ase-amyloid-2019') },
      ],
    },
    {
      id: 'amy-flags', title: 'Dấu hiệu gợi ý ngoài siêu âm', blocks: [
        { type: 'bullets', items: [
          'Hội chứng ống cổ tay hai bên, hẹp ống sống thắt lưng, đứt gân cơ nhị đầu tự phát',
          'Điện thế ECG thấp hoặc không tương xứng với bề dày thành; hình giả nhồi máu',
          'Bệnh thần kinh ngoại biên, tụt huyết áp tư thế; không còn dung nạp thuốc hạ áp',
          'Troponin tăng nhẹ kéo dài, NT-proBNP cao không tương xứng',
          'Lưỡi to, bầm quanh mắt, protein niệu: nghĩ tới thể AL',
          'Hẹp van ĐMC dòng thấp, chênh áp thấp ở người cao tuổi',
        ] },
      ],
    },
    {
      id: 'amy-score', title: 'Điểm IWT cho thành dày', blocks: [
        { type: 'text', body: 'Tổng tối đa 10 điểm, từ 8 điểm trở lên gợi ý mạnh; nghiên cứu đối chiếu coi dưới 5 điểm là ít khả năng. Ca có thành dày mới dùng.' },
        { type: 'bullets', items: ['RWT = (IVSd + PWd) / LVIDd > 0,6: 3 điểm', 'E/e′ > 11: 1 điểm', 'TAPSE < 19 mm: 2 điểm', 'GLS (trị tuyệt đối) < 13%: 1 điểm', 'Strain vách mỏm / vách đáy > 2,9: 3 điểm'] },
        { type: 'callout', body: 'Điểm thấp không loại trừ bệnh: trong một nghiên cứu kiểm chứng độc lập, độ nhạy chỉ 38% dù độ đặc hiệu 99%. BSE không khuyên dùng riêng một thang điểm nào. Điểm từng mục ở đây khớp với một nghiên cứu áp dụng thang điểm, chưa mở bài gốc.', source: { id: 'esc-amyloid-2021', review: 'crosschecked', locator: 'Mốc từng mục khớp ESC Heart Fail 2022 (PMC9773758); chưa mở bài gốc' } },
      ],
    },
    {
      id: 'amy-wording', title: 'Cách viết kết luận', blocks: [
        { type: 'text', body: 'BSE 2023 khuyên chọn một trong ba câu, không ghi thể AL hay ATTR từ siêu âm:' },
        { type: 'bullets', items: [
          'Không gợi ý: thành bình thường, nhĩ bình thường, e′ > 10 cm/s, GLS bình thường, không giữ mỏm',
          'Chưa rõ: có vài dấu hiệu nhưng không đủ',
          'Gợi ý: thành dày, GLS giảm kiểu giữ mỏm, đổ đầy hạn chế, vận tốc mô rất thấp',
        ] },
        { type: 'callout', body: 'Phần gộp dấu hiệu ở máy tính bên dưới là quy tắc của ứng dụng, mượn ba câu kết luận này. BSE không đưa công thức đếm.', source: checked('bse-amyloid-2023') },
      ],
    },
  ],
  cutoffs: [
    { id: 'amy-wall', parameter: { vi: 'Bề dày thành LV (vách hoặc thành sau)', en: 'LV wall thickness' }, unit: 'mm', direction: 'high', strict: true, limits: { all: [12] }, bands: [{ level: 'normal', label: 'Chưa đạt mốc' }, { level: 'abnormal', label: 'Cần tìm nguyên nhân' }], measurement: 'wallMax', source: checked('ase-amyloid-2019'), note: 'Nhạy nhưng không đặc hiệu. Không phân biệt nam nữ.' },
    { id: 'amy-ratio', parameter: { vi: 'Tỉ số giữ mỏm', en: 'Relative apical sparing' }, unit: '', direction: 'high', limits: { all: [1] }, bands: [{ level: 'normal', label: 'Không giữ mỏm' }, { level: 'abnormal', label: 'Gợi ý amyloid' }], measurement: 'apicalRatio', source: checked('ase-amyloid-2019') },
    { id: 'amy-sab', parameter: { vi: 'Strain vách: mỏm / đáy', en: 'Septal apex-to-base ratio' }, unit: '', direction: 'high', limits: { all: [2.1, 2.9] }, bands: [{ level: 'normal' }, { level: 'borderline', label: 'Gợi ý', text: '2,2–2,9' }, { level: 'abnormal', label: 'Gợi ý, đủ 3 điểm IWT' }], measurement: 'sab', source: pending('esc-amyloid-2021'), note: 'Khác với tỉ số giữ mỏm ở trên: chỉ lấy hai đoạn vách.' },
    { id: 'amy-e', parameter: { vi: 'e′ trung bình', en: 'Average e′' }, unit: 'cm/s', direction: 'low', limits: { all: [10, 5] }, bands: [{ level: 'normal', label: 'Không ủng hộ amyloid', text: '≥ 10' }, { level: 'borderline', label: 'Không đặc hiệu', text: '5–9,9' }, { level: 'abnormal', label: 'Rất thấp: ủng hộ' }], measurement: 'eAvg', source: checked('bse-amyloid-2023') },
    { id: 'amy-iwt', parameter: { vi: 'Điểm IWT', en: 'IWT score' }, unit: 'điểm', direction: 'high', strict: true, limits: { all: [8] }, bands: [{ level: 'borderline', label: 'Không loại trừ' }, { level: 'abnormal', label: 'Gợi ý mạnh' }], measurement: 'iwt', source: { id: 'esc-amyloid-2021', review: 'crosschecked', locator: 'Mốc từng mục khớp ESC Heart Fail 2022 (PMC9773758); chưa mở bài gốc' } },
  ],
  calculators: ['amyloid', 'strain', 'lv', 'diastolic'],
  comparisons: [
    { id: 'amy-path', topic: 'Đường chẩn đoán', verdict: 'same', ase: { text: 'Siêu âm gợi ý, tìm protein đơn dòng, xạ hình xương, sinh thiết khi cần.', source: checked('ase-amyloid-2019') }, eacvi: { text: 'ESC: cùng trình tự. Ngấm xương độ 2–3 và không có protein đơn dòng thì chẩn đoán ATTR không cần sinh thiết.', source: checked('esc-amyloid-2021') }, takeaway: 'Ghi "gợi ý amyloid, đề nghị tìm protein đơn dòng và xạ hình xương", không chỉ "phì đại thất trái".' },
    { id: 'amy-echo', topic: 'Tiêu chuẩn siêu âm', verdict: 'partial', ase: { text: 'ASNC/AHA/ASE: thành dày, tâm trương giảm từ độ II, vận tốc mô thấp, GLS giảm kiểu giữ mỏm.', source: checked('ase-amyloid-2019') }, eacvi: { text: 'Tuyên bố ESC 2021: thành ≥ 12 mm cộng với nhóm dấu hiệu điển hình, hoặc điểm đa thông số.', source: checked('esc-amyloid-2021') }, takeaway: 'Không có con số đơn lẻ nào đủ. Báo cáo từng dấu hiệu đã đo.' },
    { id: 'amy-treat', topic: 'Thuốc cho thể ATTR', verdict: 'partial', ase: { text: 'ACC/AHA/HFSA 2022: tafamidis cho ATTR-CM NYHA I–III.', source: checked('acc-aha-hf-2022') }, eacvi: { text: 'ESC suy tim 2026 mở rộng sang ba thuốc: tafamidis, acoramidis hoặc vutrisiran.', source: checked('esc-hf-2026') }, takeaway: 'Có thuốc làm chậm bệnh nên phát hiện sớm bằng siêu âm có ý nghĩa thật.' },
  ],
  interventions: [
    { id: 'amy-attr', condition: 'ATTR-CM đã xác định, NYHA I–III', accAha: { text: 'Tafamidis để giảm biến cố tim mạch.', cls: 'I', loe: 'B-R', source: checked('acc-aha-hf-2022') }, esc: { text: 'Tafamidis, acoramidis hoặc vutrisiran, cho cả thể hoang dại và di truyền.', cls: 'I', source: checked('esc-hf-2026') }, followUp: 'Siêu âm định kỳ cùng máy và phần mềm strain; ghi GLS, SVi, LVEF.', actionId: 'amy-check' },
    { id: 'amy-al', condition: 'Có protein đơn dòng, nghi thể AL', accAha: { text: 'Chuyển huyết học khẩn, sinh thiết mô xác định.', source: checked('ase-amyloid-2019') }, esc: { text: 'Cùng hướng: thể AL có tổn thương tim tiến triển nhanh, không chờ xạ hình xương.', source: checked('esc-amyloid-2021') }, actionId: 'amy-check' },
    { id: 'amy-af', condition: 'Rung nhĩ kèm amyloid tim', accAha: { text: 'Chống đông là hợp lý bất kể CHA₂DS₂-VASc.', cls: 'IIa', source: pending('acc-aha-hf-2022') }, esc: { text: 'Chống đông bất kể thang điểm nguy cơ.', source: pending('esc-cm-2023') }, followUp: 'Trước sốc điện: TEE dù đã uống chống đông, vì huyết khối nhĩ hay gặp.' },
  ],
  actions: [{
    id: 'amy-check', title: 'Nghi amyloid tim: bước tiếp theo', source: checked('esc-amyloid-2021'), intro: 'Thể AL cần huyết học khẩn: làm xét nghiệm protein đơn dòng trước hoặc cùng lúc với xạ hình.',
    checklist: [{ text: 'Bề dày thành', measurement: 'wallMax' }, { text: 'GLS và bản đồ mắt bò', measurement: 'gls' }, { text: 'Tỉ số giữ mỏm', measurement: 'apicalRatio' }, { text: 'E/e′ và độ tâm trương', measurement: 'eeAvg' }, { text: 'Thành RV, vách liên nhĩ, van có dày không' }, { text: 'So điện thế ECG với bề dày thành' }, { text: 'Chuỗi nhẹ tự do huyết thanh, điện di miễn dịch cố định máu và nước tiểu' }],
    flow: [
      { when: 'Có protein đơn dòng', then: 'Chuyển huyết học khẩn, sinh thiết', tone: 'stop' },
      { when: 'Không có protein đơn dòng, xạ hình xương độ 2–3', then: 'ATTR-CM: xét nghiệm gene TTR, bàn điều trị đặc hiệu', tone: 'go' },
      { when: 'Không có protein đơn dòng, xạ hình độ 0–1, vẫn nghi', then: 'CMR, cân nhắc sinh thiết', tone: 'watch' },
      { when: 'Xạ hình dương tính nhưng có protein đơn dòng', then: 'Không kết luận ATTR: cần sinh thiết xác định loại', tone: 'stop' },
    ],
  }],
  pitfalls: [
    { id: 'amy-hyper', kind: 'pitfall', title: 'Gán cho tăng huyết áp', pairLabels: ['Dày do tăng huyết áp', 'Kiểu amyloid'], why: 'Cùng là thành dày, LVEF bình thường ở người lớn tuổi. Khác nhau ở các cấu trúc khác và vận tốc mô.', correct: { visual: { kind: 'sector', view: 'a4c', variant: { wallExtra: 0.45 }, phase: 0.34 }, caption: 'Tăng huyết áp: chỉ LV dày, vòng van vẫn đi xuống rõ trong tâm thu.' }, wrong: { visual: { kind: 'sector', view: 'a4c', variant: AMYLOID, phase: 0.34 }, caption: 'Amyloid: RV cũng dày, hai nhĩ giãn, ít dịch, vòng van hầu như đứng yên.' }, fix: ['Đo GLS cho mọi ca thành ≥ 12 mm không rõ nguyên nhân', 'Hỏi ống cổ tay, hẹp ống sống, tụt huyết áp tư thế', 'Đang giảm dần thuốc hạ áp là một manh mối'] },
    { id: 'amy-tdi', kind: 'pitfall', title: 'Bỏ qua e′ vì LVEF còn tốt', pairLabels: ['e′ bình thường', 'e′ kiểu amyloid'], why: 'Sợi dọc hỏng trước sợi vòng. LVEF có thể 60% khi vòng van gần như không di chuyển.', correct: { visual: { kind: 'spectral', trace: 'tdi-septal', amps: { eSeptal: 10 } }, caption: 'e′ vách 10 cm/s, s′ và a′ rõ.' }, wrong: { visual: { kind: 'spectral', trace: 'tdi-septal', amps: { eSeptal: 3.5, annulus: 0.5 } }, caption: 'e′ vách 3,5 cm/s; s′ và a′ cũng dưới 5 cm/s dù co bóp nhìn bình thường.' }, fix: ['Luôn đọc TDI cùng LVEF', 'Tính SVi: thể tích nhát bóp thấp là dấu hiệu thật của suy bơm'] },
    { id: 'amy-gls', kind: 'pitfall', title: 'Giữ mỏm giả', why: 'Bám dính kém ở đáy, vòng van vôi hoặc mặt cắt mỏm bị cụt đều làm strain đáy thấp giả, tạo ra hình giữ mỏm.', fix: ['Xem lại đường bám của từng đoạn đáy trước khi tin bản đồ mắt bò', 'Cả ba mặt cắt phải cùng kiểu', 'Hẹp van ĐMC nặng cũng có thể cho hình giữ mỏm'], impact: 'Đưa người bệnh đi xạ hình và xét nghiệm không cần thiết.' },
    { id: 'amy-as', kind: 'pearl', title: 'Hẹp van ĐMC kèm amyloid', why: 'Hai bệnh cùng gặp ở người cao tuổi. Dòng thấp do amyloid làm chênh áp thấp dù van hẹp khít.', fix: ['Nghĩ tới khi hẹp khít chênh áp thấp, SVi thấp, E/A cao và s′ rất thấp', 'Xác định độ khít bằng điểm vôi hoá trên CT', 'Vẫn có thể thay van; amyloid làm thay đổi tiên lượng và thuốc'] },
    { id: 'amy-word', kind: 'pearl', title: 'Tránh mô tả "lấp lánh dạng hạt"', why: 'Hình này đến từ máy cũ không dùng hoà âm mô, máy mới làm cơ tim nào cũng có thể sáng.', fix: ['Mô tả bằng số đo: bề dày, e′, GLS, tỉ số giữ mỏm', 'BSE 2023 khuyên không dùng từ này trong báo cáo'] },
  ],
  keywords: ['amyloid', 'ATTR', 'AL', 'giữ mỏm', 'tafamidis', 'acoramidis', 'vutrisiran', 'hạn chế', 'xạ hình xương', 'PYP', 'IWT', 'mắt bò'],
};
