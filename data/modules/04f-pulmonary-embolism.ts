import type { EchoModule } from '@/lib/types';
import { checked, pending } from './_helpers';

const ACUTE = { rvScale: 1.22, septalFlatten: 0.55, rvAkinesis: 1, raScale: 1.12, ivcScale: 1.25 } as const;

export const pulmonaryEmbolism: EchoModule = {
  slug: 'pulmonary-embolism', group: 4, completeness: 'full',
  title: { vi: 'Thuyên tắc phổi cấp', en: 'Acute pulmonary embolism' },
  summary: 'Siêu âm bình thường không loại trừ thuyên tắc phổi. Vai trò chính là phân tầng và hỗ trợ khi bệnh nhân sốc.',
  stage: { view: 'a4c', variant: ACUTE, variantLabel: 'RV giãn cấp, thành tự do giảm động, mỏm RV còn co', spectral: { 'psax-av': ['pw-rvot', 'cw-tr'], a4c: ['cw-tr', 'tdi-rv'] }, amps: { tr: 3.1, rvotAt: 52, rvotNotch: 1, rvS: 7.5 } },
  views: ['a4c', 'psax-pm', 'psax-av', 'sc-4c', 'sc-ivc'],
  sections: [
    {
      id: 'pe-how', title: 'Khảo sát tại giường', blocks: [
        { type: 'steps', items: [
          { title: 'RV/LV', view: 'a4c', body: 'Đo đáy hai thất ở cuối tâm trương, mặt cắt tập trung vào RV. Từ 1,0 trở lên là RV giãn.' },
          { title: 'Vận động thành tự do RV', view: 'a4c', body: 'McConnell: phần giữa thành tự do kém động, mỏm RV còn co tốt.' },
          { title: 'Vách', view: 'psax-pm', body: 'Vách dẹt trong tâm thu, LV nhỏ.' },
          { title: 'TAPSE và S′', view: 'a4c', body: 'TAPSE < 16 mm trong PE cấp liên quan tới tiên lượng xấu.' },
          { title: 'RVOT và TR', view: 'psax-av', body: 'AT < 60 ms và chênh áp TR < 60 mmHg cùng lúc là dấu 60/60. RV chưa quen tải nên không tạo được áp lực rất cao.' },
          { title: 'Huyết khối', view: 'sc-4c', body: 'Tìm trong RA, RV và thân ĐMP. Huyết khối di động là tình huống khẩn.' },
          { title: 'IVC', view: 'sc-ivc', body: 'Giãn, kém xẹp: phù hợp nhưng không đặc hiệu.' },
          { title: 'Tĩnh mạch chân', body: 'Ép tĩnh mạch đùi và khoeo. Không ép xẹp ở người nghi PE đủ để bắt đầu điều trị.' },
        ] },
      ],
    },
    {
      id: 'pe-value', title: 'Dấu hiệu đặc hiệu thì ít gặp', blocks: [
        { type: 'table', head: ['Dấu hiệu', 'Độ nhạy', 'Độ đặc hiệu'], rows: [
          ['McConnell', '19%', '100%'],
          ['Dấu 60/60', '25%', '94%'],
        ], source: pending('esc-pe-2019') },
        { type: 'callout', body: 'Có dấu hiệu thì đáng tin, không có thì không nói lên gì. Người ổn định cần CT mạch phổi hoặc xạ hình, không dùng siêu âm để loại trừ.', source: checked('esc-pe-2019') },
      ],
    },
    {
      id: 'pe-class', title: 'Hai hệ phân tầng', blocks: [
        { type: 'table', head: ['AHA/ACC 2026', 'Nghĩa', 'Gần với ESC 2019'], rows: [
          ['A', 'Phát hiện tình cờ, không triệu chứng', 'Thấp'],
          ['B', 'Có triệu chứng, điểm nguy cơ thấp', 'Thấp'],
          ['C1', 'Điểm nguy cơ cao, RV và men tim bình thường', 'Trung bình – thấp'],
          ['C2', 'RV hoặc men tim bất thường', 'Trung bình – thấp'],
          ['C3', 'Cả RV và men tim bất thường', 'Trung bình – cao'],
          ['D1', 'Tụt huyết áp thoáng qua', 'Trung bình – cao'],
          ['D2', 'Sốc dù huyết áp bình thường (lactate > 2 mmol/L…)', 'Trung bình – cao'],
          ['E1', 'Tụt huyết áp kéo dài hoặc sốc', 'Cao'],
          ['E2', 'Sốc kháng trị hoặc ngừng tim', 'Cao'],
        ], source: checked('acc-aha-pe-2026') },
        { type: 'text', body: 'Tương ứng giữa hai hệ là gần đúng. Siêu âm chỉ trả lời một phần: RV có bất thường không. App không tự xếp loại vì cần huyết áp, lactate, men tim và điểm lâm sàng.' },
      ],
    },
    {
      id: 'pe-chronic-signs', title: 'Khi nào nghĩ tới bệnh mạn', blocks: [
        { type: 'bullets', items: [
          'Thành tự do RV > 5 mm',
          'TR Vmax > 3,8 m/s hoặc chênh áp TR > 60 mmHg',
          'Vách dẹt kèm RV phì đại, thân ĐMP giãn nhiều',
          'Khó thở đã nhiều tháng, tiền sử thuyên tắc phổi',
        ] },
        { type: 'text', body: 'Có những dấu hiệu này thì nghĩ tới PE cấp trên nền tăng áp phổi do thuyên tắc mạn, và ghi vào báo cáo.' },
      ],
    },
  ],
  cutoffs: [
    { id: 'pe-rvlv', parameter: { vi: 'Tỉ số RV/LV', en: 'RV/LV ratio' }, unit: '', direction: 'high', strict: true, limits: { all: [1] }, bands: [{ level: 'normal', label: 'Không giãn' }, { level: 'abnormal', label: 'RV giãn' }], measurement: 'rvlv', source: checked('esc-pe-2019') },
    { id: 'pe-tapse', parameter: { vi: 'TAPSE trong PE cấp', en: 'TAPSE' }, unit: 'mm', direction: 'low', limits: { all: [16] }, measurement: 'tapse', source: checked('esc-pe-2019'), note: 'Khác mốc 17 mm của chức năng RV nói chung.' },
    { id: 'pe-at', parameter: { vi: 'RVOT AT', en: 'RVOT acceleration time' }, unit: 'ms', direction: 'low', limits: { all: [105, 60] }, bands: [{ level: 'normal' }, { level: 'borderline', label: 'Ngắn', text: '60–104' }, { level: 'abnormal', label: 'Rất ngắn: xét dấu 60/60' }], measurement: 'rvotAt', source: checked('esc-pe-2019') },
    { id: 'pe-rvwall', parameter: { vi: 'Bề dày thành RV', en: 'RV wall thickness' }, unit: 'mm', direction: 'high', limits: { all: [5] }, bands: [{ level: 'normal', label: 'Phù hợp quá tải cấp' }, { level: 'abnormal', label: 'Gợi ý quá tải mạn' }], measurement: 'rvWall', source: checked('ase-right-heart-2025'), note: 'Đo ở dưới sườn, cuối tâm trương, không tính mỡ và bè cơ.' },
    { id: 'pe-trv', parameter: { vi: 'TR Vmax trong nghi PE cấp', en: 'TR Vmax' }, unit: 'm/s', direction: 'high', limits: { all: [3.8] }, bands: [{ level: 'normal', label: 'Phù hợp quá tải cấp' }, { level: 'abnormal', label: 'Gợi ý quá tải mạn' }], measurement: 'trVmax', source: pending('esc-pe-2019') },
  ],
  calculators: ['pe', 'rv'],
  comparisons: [
    { id: 'pe-class-cmp', topic: 'Phân tầng', verdict: 'differs', ase: { text: 'AHA/ACC 2026: nhóm A–E, có nhóm phụ và ký hiệu R khi suy hô hấp.', source: checked('acc-aha-pe-2026') }, eacvi: { text: 'ESC 2019: cao, trung bình – cao, trung bình – thấp, thấp.', source: checked('esc-pe-2019') }, takeaway: 'Báo cáo nêu dữ kiện (RV/LV, TAPSE, huyết khối) để dùng được cho cả hai hệ.' },
    { id: 'pe-role', topic: 'Vai trò của siêu âm', verdict: 'same', ase: { text: 'Đánh giá RV để phân tầng; hỗ trợ khi không chụp được CT.', source: checked('acc-aha-pe-2026') }, eacvi: { text: 'ESC 2019: siêu âm tại giường ngay khi nghi PE nguy cơ cao. Không dùng thường quy để chẩn đoán ở người ổn định.', source: checked('esc-pe-2019') }, takeaway: 'Đừng viết "không thấy PE" trong kết luận. Viết "không thấy dấu hiệu quá tải RV".' },
    { id: 'pe-follow-cmp', topic: 'Sau xuất viện', verdict: 'same', ase: { text: 'Còn khó thở sau ít nhất 3 tháng chống đông: đánh giá bệnh thuyên tắc mạn.', source: checked('acc-aha-pe-2026') }, eacvi: { text: 'Khám lại sau 3–6 tháng; siêu âm khi còn khó thở hoặc có yếu tố nguy cơ CTEPH.', source: checked('esc-pe-2019') }, takeaway: 'Báo cáo lần đầu phải có TR Vmax và bề dày thành RV để so sau này.' },
  ],
  interventions: [
    { id: 'pe-lysis', condition: 'PE có sốc hoặc tụt huyết áp kéo dài', accAha: { text: 'Nhóm E: tiêu sợi huyết toàn thân là hợp lý; can thiệp qua ống thông hoặc phẫu thuật tuỳ trung tâm.', cls: 'IIa', source: checked('acc-aha-pe-2026') }, esc: { text: 'Tiêu sợi huyết toàn thân cho nguy cơ cao.', cls: 'I', loe: 'B', source: checked('esc-pe-2019') }, followUp: 'Chống chỉ định hoặc thất bại: lấy huyết khối bằng phẫu thuật hoặc qua ống thông.', actionId: 'pe-check' },
    { id: 'pe-d', condition: 'Tụt huyết áp thoáng qua hoặc sốc còn huyết áp (nhóm D)', accAha: { text: 'Có thể cân nhắc tiêu sợi huyết.', cls: 'IIb', source: checked('acc-aha-pe-2026') }, esc: { text: 'Tái tưới máu cứu vãn khi xấu đi dù đã chống đông.', cls: 'I', source: checked('esc-pe-2019') }, actionId: 'pe-check' },
    { id: 'pe-inter', condition: 'Huyết áp ổn định, có hoặc không có RV giãn', accAha: { text: 'Nhóm A–C2: không tiêu sợi huyết toàn thân, vì hại hơn lợi.', cls: 'III', source: checked('acc-aha-pe-2026') }, esc: { text: 'Không tiêu sợi huyết toàn thân thường quy.', cls: 'III', loe: 'B', source: checked('esc-pe-2019') }, followUp: 'RV bất thường và men tim tăng: theo dõi sát trong những ngày đầu.', actionId: 'pe-check' },
  ],
  actions: [
    {
      id: 'pe-check', title: 'Sốc, nghi thuyên tắc phổi, chưa chụp được CT', source: checked('esc-pe-2019'), intro: 'Siêu âm tại giường trong vài phút, song song với hồi sức.',
      checklist: [{ text: 'RV/LV và hình dạng vách', measurement: 'rvlv' }, { text: 'TAPSE', measurement: 'tapse' }, { text: 'McConnell' }, { text: 'TR Vmax', measurement: 'trVmax' }, { text: 'RVOT AT', measurement: 'rvotAt' }, { text: 'Huyết khối trong tim phải' }, { text: 'Tĩnh mạch đùi và khoeo' }, { text: 'Loại trừ chèn ép tim, bóc tách ĐMC, suy LV nặng' }],
      flow: [
        { when: 'Sốc + RV quá tải rõ, CT chưa làm được', then: 'Xử trí như PE nguy cơ cao', tone: 'stop' },
        { when: 'Sốc + RV bình thường', then: 'PE khó là nguyên nhân sốc: tìm nguyên nhân khác', tone: 'info' },
        { when: 'Ổn định, nghi PE', then: 'CT mạch phổi, không chờ siêu âm', tone: 'go' },
        { when: 'Huyết khối di động trong tim phải', then: 'Gọi đội PE, hội chẩn khẩn', tone: 'stop' },
      ],
    },
    {
      id: 'pe-follow', title: 'Khám lại sau thuyên tắc phổi', source: checked('esc-pe-2019'), intro: 'Mục tiêu: không bỏ sót tăng áp phổi do thuyên tắc mạn.',
      checklist: [{ text: 'Còn khó thở hoặc giảm gắng sức không' }, { text: 'TR Vmax', measurement: 'trVmax' }, { text: 'Dấu hiệu phụ của tăng áp phổi' }, { text: 'Bề dày thành RV', measurement: 'rvWall' }, { text: 'Đã chống đông đủ 3 tháng' }],
      flow: [
        { when: 'Khó thở + khả năng PH trung gian hoặc cao', then: 'Xạ hình V/Q, chuyển trung tâm CTEPH', tone: 'go' },
        { when: 'Khó thở, siêu âm bình thường', then: 'Nghiệm pháp gắng sức tim phổi, tìm nguyên nhân khác', tone: 'watch' },
        { when: 'Hết triệu chứng', then: 'Không cần siêu âm thường quy', tone: 'info' },
      ],
    },
  ],
  pitfalls: [
    { id: 'pe-chronic', kind: 'pitfall', title: 'Nhầm quá tải RV mạn với cấp', pairLabels: ['RV quá tải cấp', 'RV quá tải mạn'], why: 'RV giãn và vách dẹt có ở cả hai. Thành RV dày và áp lực rất cao cần thời gian mới có.', correct: { visual: { kind: 'sector', view: 'a4c', variant: ACUTE }, caption: 'Cấp: RV giãn, thành mỏng, mỏm còn co.' }, wrong: { visual: { kind: 'sector', view: 'a4c', variant: { rvScale: 1.22, septalFlatten: 0.6, rvWallExtra: 0.45, raScale: 1.3 } }, caption: 'Mạn: thành RV dày, RA giãn nhiều.' }, fix: ['Đo thành RV ở dưới sườn', 'Nghĩ tới bệnh thuyên tắc mạn khi TR Vmax > 3,8 m/s'] },
    { id: 'pe-mcc', kind: 'pitfall', title: 'McConnell không phải chỉ có ở PE', pairLabels: ['McConnell', 'RV co đều'], why: 'Nhồi máu thất phải cũng cho hình tương tự. Khác ở ECG, vận động thành dưới LV và áp lực phổi thấp.', correct: { visual: { kind: 'sector', view: 'a4c', variant: ACUTE, phase: 0.34 }, caption: 'Cuối tâm thu: giữa thành tự do gần như đứng yên, mỏm kéo vào.' }, wrong: { visual: { kind: 'sector', view: 'a4c', phase: 0.34 }, caption: 'Cuối tâm thu bình thường: cả thành tự do cùng co vào.' }, fix: ['Xem thành dưới LV và chuyển đạo V4R', 'TR Vmax thấp kèm RV kém co: nghĩ tới nhồi máu RV'] },
    { id: 'pe-clot', kind: 'pitfall', title: 'Nhầm cấu trúc bình thường với huyết khối', pairLabels: ['Huyết khối di động', 'Tim phải bình thường'], why: 'Lưới Chiari, van Eustachius, dải điều hoà và dây máy tạo nhịp đều là cấu trúc sáng trong tim phải.', correct: { visual: { kind: 'sector', view: 'a4c', variant: { ...ACUTE, clot: true }, phase: 0.5 }, caption: 'Khối dài, di động tự do, đi qua van ba lá trong tâm trương.' }, wrong: { visual: { kind: 'sector', view: 'a4c', phase: 0.5 }, caption: 'Không có khối trong RA và RV.' }, fix: ['Xem ở ít nhất hai mặt cắt', 'Cấu trúc bình thường có chỗ bám cố định'] },
    { id: 'pe-6060', kind: 'pearl', title: 'Dấu 60/60 cần cả hai vế', pairLabels: ['AT rất ngắn', 'AT bình thường'], why: 'AT ngắn một mình cũng gặp trong tăng áp phổi mạn. Chênh áp TR < 60 mmHg mới gợi ý RV chưa thích nghi.', correct: { visual: { kind: 'spectral', trace: 'pw-rvot', amps: { rvotAt: 50, rvotNotch: 1 } }, caption: 'AT 50 ms kèm khuyết giữa tâm thu.' }, wrong: { visual: { kind: 'spectral', trace: 'pw-rvot', amps: { rvotAt: 135 } }, caption: 'AT 135 ms: bình thường.' }, fix: ['Đo AT và TR Vmax trong cùng lần khám', 'Chênh áp TR > 60 mmHg: tìm bệnh mạn'] },
    { id: 'pe-normal', kind: 'pearl', title: 'RV bình thường không loại trừ PE', why: 'Phần lớn người bệnh PE ổn định có siêu âm bình thường.', fix: ['Kết luận: "không thấy dấu hiệu quá tải thất phải", kèm "siêu âm không loại trừ thuyên tắc phổi"', 'Còn nghi thì chụp CT'], impact: 'Báo cáo viết "bình thường" có thể làm dừng chẩn đoán.' },
  ],
  keywords: ['thuyên tắc phổi', 'PE', 'McConnell', '60/60', 'tiêu sợi huyết', 'RV giãn', 'CTEPH', 'huyết khối tim phải', 'sốc'],
};
