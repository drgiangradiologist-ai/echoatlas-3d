import type { EchoModule } from '@/lib/types';
import { checked, pending } from './_helpers';

const TAMPONADE = { effusion: 1.6, rvCollapse: 1, raCollapse: 1, ivcScale: 1.35 } as const;

export const pericardialEffusion: EchoModule = {
  slug: 'pericardial-effusion', group: 4, completeness: 'full',
  title: { vi: 'Tràn dịch màng ngoài tim và chèn ép tim', en: 'Pericardial effusion and tamponade' },
  summary: 'Chèn ép tim là chẩn đoán lâm sàng; siêu âm cho biết dịch ở đâu, tim có đang bị ép không và chọc vào đường nào.',
  stage: { view: 'sc-4c', variant: TAMPONADE, variantLabel: 'Dịch nhiều quanh tim, RA và RV bị ép trong tâm trương', spectral: { a4c: ['pw-mitral', 'pw-tricuspid'], 'sc-ivc': ['pw-hv'] }, amps: { e: 0.7, respMv: 35, respTv: 65, hvS: -0.35, hvRev: 0.7 } },
  views: ['sc-4c', 'plax', 'a4c', 'psax-pm', 'sc-ivc'],
  sections: [
    {
      id: 'pe-how', title: 'Trình tự khảo sát', blocks: [
        { type: 'steps', items: [
          { title: 'Xác định đúng khoang', view: 'plax', body: 'Tăng độ sâu để thấy động mạch chủ xuống. Dịch màng ngoài tim nằm TRƯỚC nó; dịch màng phổi trái nằm SAU.' },
          { title: 'Đo và mô tả', view: 'plax', body: 'Đo lớp dày nhất ở cuối tâm trương. Ghi vị trí, có toàn thể hay khu trú, có vách, sợi fibrin hay khối.' },
          { title: 'RA', view: 'sc-4c', body: 'Thành RA lõm vào từ cuối tâm trương. Kéo dài quá một phần ba chu kỳ tim mới có giá trị.' },
          { title: 'RV', view: 'sc-4c', body: 'Thành tự do RV lõm trong đầu tâm trương. Dùng M-mode cùng ECG để chắc rằng đang ở tâm trương.' },
          { title: 'IVC', view: 'sc-ivc', body: '> 21 mm và xẹp dưới 50%: nhạy, nhưng không đặc hiệu. IVC nhỏ thì chèn ép tim ít khả năng.' },
          { title: 'Biến thiên hô hấp', view: 'a4c', body: 'PW hai lá và ba lá, quét chậm, ghi nhịp thở. Lấy nhịp đầu tiên sau hít vào và sau thở ra.' },
          { title: 'Nguyên nhân', view: 'plax', body: 'Nhìn gốc và quai ĐMC, van, vận động vùng, khối trong hoặc quanh tim. Bóc tách ĐMC thay đổi toàn bộ hướng xử trí.' },
        ] },
        { type: 'formula', name: 'Biến thiên hô hấp', expr: '(E thở ra − E hít vào) / E thở ra × 100%', note: 'Hai lá giảm khi hít vào, ba lá tăng khi hít vào. App lấy lúc thở ra làm mẫu số cho cả hai van; ghi cách tính vào báo cáo.', source: checked('ase-pericardial-2013') },
      ],
    },
    {
      id: 'eff-meaning', title: 'Dấu hiệu nào có giá trị gì', blocks: [
        { type: 'table', head: ['Dấu hiệu', 'Đọc thế nào'], rows: [
          ['RA lõm > 1/3 chu kỳ', 'Gần như luôn đi với chèn ép; lõm ngắn hơn thì không đủ'],
          ['RV lõm đầu tâm trương', 'Lúc đầu chỉ khi hít vào, nặng dần thì thấy cả chu kỳ thở; huyết áp có thể chưa tụt'],
          ['IVC giãn, không xẹp', 'Nói lên RAP cao; cũng gặp trong suy tim phải, hở ba lá, thở máy'],
          ['E hai lá giảm > 30%', 'Bình thường giảm dưới 30%. Rung nhĩ và thở máy làm sai'],
          ['E ba lá thay đổi > 60%', 'Bình thường dưới 60%'],
          ['TM gan đảo ngược khi thở ra', 'Dự báo dương 82%, dự báo âm 88%; khoảng một phần ba bệnh nhân không đo được'],
        ], source: checked('ase-pericardial-2013', 'Phần chèn ép tim') },
        { type: 'callout', body: 'Tốc độ tích dịch quan trọng hơn lượng dịch: máu chảy nhanh gây ép với lượng ít, dịch tích chậm có thể rất nhiều mà chưa ép.', source: checked('ase-pericardial-2013', 'Hình 16') },
      ],
    },
    {
      id: 'eff-tap', title: 'Trước khi chọc', blocks: [
        { type: 'steps', items: [
          { title: 'Loại trừ chống chỉ định', body: 'Bóc tách ĐMC, vỡ tim sau nhồi máu: chuyển mổ. Nghi ngờ mà còn ổn định thì chụp CT.' },
          { title: 'Chọn đường', view: 'a4c', body: 'Chọn chỗ dịch dày nhất, gần da nhất và không có gan, phổi hay mạch vú trong chen giữa. Thường là mỏm hoặc dưới sườn.' },
          { title: 'Đo', view: 'sc-4c', body: 'Khoảng cách từ da tới dịch và bề dày lớp dịch ở cuối tâm trương, theo đúng hướng kim.' },
          { title: 'Xác nhận kim', body: 'Bơm nước muối lắc: bọt phải hiện trong khoang màng ngoài tim, không phải trong buồng tim.' },
          { title: 'Sau chọc', view: 'sc-ivc', body: 'Đo lại lớp dịch, IVC và e′ vách. IVC vẫn giãn sau khi hết dịch thì tìm tràn dịch – co thắt.' },
        ] },
      ],
    },
    {
      id: 'eff-special', title: 'Tình huống dễ bỏ sót', blocks: [
        { type: 'bullets', items: [
          'Sau mổ tim: dịch hoặc máu đông khu trú sau nhĩ, siêu âm qua thành ngực thường không thấy; cần TEE hoặc CT',
          'Tăng áp phổi nặng: RA và RV không lõm dù đang chèn ép; dẫn lưu nhanh có thể nguy hiểm',
          'Giảm thể tích: chèn ép với IVC nhỏ, huyết áp thấp, dấu hiệu kín đáo',
          'Dịch màng phổi trái lượng lớn cũng có thể ép tim và làm RV lõm',
        ] },
      ],
    },
  ],
  cutoffs: [
    { id: 'eff-size', parameter: { vi: 'Bề dày lớp dịch cuối tâm trương', en: 'Effusion depth' }, unit: 'mm', direction: 'high', strict: true, limits: { all: [10, 20.01] }, bands: [{ level: 'mild', label: 'Ít', text: '< 10' }, { level: 'moderate', label: 'Vừa', text: '10–20' }, { level: 'severe', label: 'Nhiều', text: '> 20' }], measurement: 'effDepth', source: checked('ase-pericardial-2013'), note: 'ASE có thêm mức rất nhiều, > 25 mm.' },
    { id: 'eff-mv', parameter: { vi: 'E hai lá giảm khi hít vào', en: 'Mitral E inspiratory fall' }, unit: '%', direction: 'high', limits: { all: [30] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Ủng hộ chèn ép tim' }], measurement: 'mvResp', source: checked('ase-pericardial-2013') },
    { id: 'eff-tv', parameter: { vi: 'E ba lá tăng khi hít vào', en: 'Tricuspid E inspiratory rise' }, unit: '%', direction: 'high', limits: { all: [60] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Ủng hộ chèn ép tim' }], measurement: 'tvResp', source: checked('ase-pericardial-2013') },
    { id: 'eff-ivc', parameter: { vi: 'IVC (nếu xẹp < 50%)', en: 'IVC diameter' }, unit: 'mm', direction: 'high', limits: { all: [21] }, bands: [{ level: 'normal', label: 'Chèn ép tim ít khả năng' }, { level: 'abnormal', label: 'Phù hợp với chèn ép tim' }], measurement: 'ivcD', source: checked('ase-pericardial-2013') },
  ],
  calculators: ['tamponade', 'rv'],
  comparisons: [
    { id: 'eff-size-cmp', topic: 'Phân mức lượng dịch', verdict: 'same', ase: { text: 'Ít < 10 mm, vừa 10–20 mm, nhiều > 20 mm, rất nhiều > 25 mm.', source: checked('ase-pericardial-2013') }, eacvi: { text: 'ESC dùng cùng mốc 10 và 20 mm. Dịch > 20 mm là yếu tố nguy cơ tiến triển.', source: checked('esc-pericardial-2025') }, takeaway: 'Ghi mm và vị trí. Lần sau so được bằng số.' },
    { id: 'eff-triage', topic: 'Quyết định chọc dịch', verdict: 'partial', ase: { text: 'Mô tả dấu hiệu siêu âm của chèn ép tim và cách chọn đường chọc.', source: checked('ase-pericardial-2013') }, eacvi: { text: 'ESC có thang điểm phân loại chèn ép tim gồm nguyên nhân, lâm sàng và hình ảnh: từ 6 điểm thì chọc ngay.', source: checked('esc-tamponade-triage-2014') }, takeaway: 'Báo cáo dấu hiệu đã thấy. Quyết định chọc dựa vào cả lâm sàng.' },
    { id: 'eff-diag', topic: 'Chọc dịch để chẩn đoán', verdict: 'partial', ase: { text: 'ASE 2013 không đưa mức khuyến cáo.', source: checked('ase-pericardial-2013') }, eacvi: { text: 'ESC 2025: dịch vừa tới nhiều chưa rõ nguyên nhân sau hình ảnh đa phương thức thì nên cân nhắc chọc (IIa).', source: checked('esc-pericardial-2025') }, takeaway: 'Không chèn ép thì hỏi trước: kết quả dịch có đổi điều trị không.' },
  ],
  interventions: [
    { id: 'eff-tamp', condition: 'Chèn ép tim', esc: { text: 'Chọc dịch hoặc dẫn lưu cấp cứu.', cls: 'I', loe: 'C', source: checked('esc-pericardial-2025') }, accAha: { text: 'Chưa có guideline ACC/AHA riêng. ASE 2013: chọc dịch dưới hướng dẫn siêu âm là lựa chọn đầu tay.', source: checked('ase-pericardial-2013', 'Phần chèn ép tim') }, actionId: 'tamponade' },
    { id: 'eff-suspected', condition: 'Nghi viêm màng ngoài tim do vi khuẩn hoặc ung thư, hoặc dịch vừa–nhiều còn triệu chứng dù điều trị', esc: { text: 'Chọc dịch để chẩn đoán và điều trị.', cls: 'I', loe: 'C', source: checked('esc-pericardial-2025') }, accAha: { text: 'Cùng hướng xử trí.', source: pending('acc-pericarditis-2025') }, actionId: 'tamponade' },
    { id: 'eff-surgery', condition: 'Dịch mủ, không chọc được qua da, hoặc tái phát', esc: { text: 'Dẫn lưu phẫu thuật; mở cửa sổ màng ngoài tim khi tái phát.', cls: 'I', loe: 'C', source: checked('esc-pericardial-2025') }, accAha: { text: 'ASE 2013: CT giúp chọn giữa dẫn lưu qua da và phẫu thuật khi dịch khu trú hoặc phức tạp.', source: checked('ase-pericardial-2013', 'Phần chèn ép tim') } },
    { id: 'eff-follow', condition: 'Dịch nhiều, không chèn ép, chưa rõ nguyên nhân', esc: { text: 'Theo dõi siêu âm mỗi 3–6 tháng khi ổn định; dày hơn khi mới xuất hiện.', source: pending('esc-pericardial-2025') }, accAha: { text: 'ASE 2013: thường chưa cần dẫn lưu khi chưa có triệu chứng, chưa nghi mủ và chưa chèn ép.', source: checked('ase-pericardial-2013', 'Phần tràn dịch') }, followUp: 'Tăng dần hoặc có dấu hiệu ép: chọc dịch.' },
  ],
  actions: [{
    id: 'tamponade', title: 'Nghi chèn ép tim', source: checked('esc-pericardial-2025'), intro: 'Huyết áp thấp kèm dịch quanh tim: coi là chèn ép tim cho tới khi chứng minh ngược lại. Không trì hoãn vì thiếu một số đo.',
    checklist: [{ text: 'Lâm sàng: huyết áp, mạch, mạch nghịch > 10 mmHg' }, { text: 'IVC và độ xẹp', measurement: 'ivcD' }, { text: 'Lõm RA hoặc RV trong tâm trương' }, { text: 'Biến thiên E hai lá', measurement: 'mvResp' }, { text: 'Đã nhìn gốc và quai ĐMC: không bóc tách' }, { text: 'Bề dày dịch ở đường chọc', measurement: 'effDepth' }, { text: 'Đông máu, thuốc chống đông' }],
    flow: [
      { when: 'Sốc hoặc sắp sốc', then: 'Chọc dịch cấp cứu ngay, siêu âm dẫn đường', tone: 'stop' },
      { when: 'Do bóc tách ĐMC hoặc vỡ tim', then: 'Phẫu thuật cấp cứu, không chậm lại vì chọc dịch', tone: 'stop' },
      { when: 'Có dấu hiệu ép trên siêu âm, huyết áp còn giữ', then: 'Theo dõi liên tục, chuẩn bị chọc sớm; báo bác sĩ điều trị ngay', tone: 'watch' },
      { when: 'Dịch nhiều, không có dấu hiệu ép', then: 'Tìm nguyên nhân, siêu âm lại theo diễn biến', tone: 'info' },
    ],
  }],
  pitfalls: [
    { id: 'eff-pleural', kind: 'pitfall', title: 'Nhầm dịch màng phổi trái', pairLabels: ['Dịch màng ngoài tim', 'Dịch màng phổi'], why: 'Cả hai đều là khoang đen sau LV ở PLAX. Mốc phân biệt là động mạch chủ xuống.', correct: { visual: { kind: 'sector', view: 'plax', variant: { effusion: 1.4 }, tweak: { depth: 18 } }, caption: 'Dịch len giữa tim và ĐMC xuống.' }, wrong: { visual: { kind: 'sector', view: 'plax', variant: { pleural: 1 }, tweak: { depth: 18 } }, caption: 'Dịch nằm sau ĐMC xuống, không len vào giữa tim và ĐMC.' }, fix: ['Tăng độ sâu để thấy ĐMC xuống', 'Kiểm tra lại ở dưới sườn', 'Cả hai loại dịch có thể cùng có'] },
    { id: 'eff-fat', kind: 'pitfall', title: 'Nhầm mỡ thượng tâm mạc với dịch', pairLabels: ['Dịch màng ngoài tim', 'Mỡ thượng tâm mạc'], why: 'Mỡ nằm trước RV, giảm âm nhưng có hạt, và di chuyển cùng tim. Dịch thật thường nằm sau trước.', correct: { visual: { kind: 'sector', view: 'sc-4c', variant: { effusion: 1 } }, caption: 'Dịch: đen đồng nhất, bao quanh tim.' }, wrong: { visual: { kind: 'sector', view: 'sc-4c', variant: { fatPad: 0.9 } }, caption: 'Mỡ: lớp xám có hạt chỉ ở phía trước.' }, fix: ['Khoang chỉ có phía trước, phía sau không có: nghĩ tới mỡ', 'Tăng nhẹ gain để thấy hạt', 'Còn nghi: CT'] },
    { id: 'eff-time', kind: 'pitfall', title: 'Gọi RV nhỏ cuối tâm thu là RV bị ép', pairLabels: ['Lõm tâm trương', 'Tâm thu bình thường'], why: 'RV co nhỏ là bình thường ở tâm thu. Chỉ có lõm trong lúc van ba lá mở mới là bị ép.', correct: { visual: { kind: 'sector', view: 'sc-4c', variant: TAMPONADE, phase: 0.47 }, caption: 'Đầu tâm trương: thành tự do RV lõm vào khi buồng thất phải đang đổ đầy.' }, wrong: { visual: { kind: 'sector', view: 'sc-4c', variant: { effusion: 1.6 }, phase: 0.32 }, caption: 'Cuối tâm thu, không bị ép: RV nhỏ nhưng thành vẫn cong đều.' }, fix: ['M-mode qua thành RV và van hai lá, kèm ECG', 'Lấy lúc van nhĩ thất mở làm mốc tâm trương'] },
    { id: 'eff-ph', kind: 'pearl', title: 'Chèn ép tim không có RV lõm', why: 'Tăng áp phổi hoặc phì đại RV làm áp lực trong RV cao hơn áp lực màng ngoài tim.', fix: ['Dựa vào lâm sàng, IVC và biến thiên hô hấp', 'Tìm LA hoặc LV bị ép', 'Hội chẩn trước khi dẫn lưu: rút dịch nhanh có thể làm RV giãn cấp'] },
    { id: 'eff-post', kind: 'pearl', title: 'Tụt huyết áp sau mổ tim', why: 'Máu đông khu trú sau nhĩ gây ép mà không có dịch quanh tim.', fix: ['Hình ngực mờ không có nghĩa là không có dịch', 'TEE hoặc CT sớm'] },
  ],
  keywords: ['tràn dịch', 'chèn ép tim', 'tamponade', 'chọc dịch', 'màng ngoài tim', 'sụp RV', 'sụp RA', 'mạch nghịch', 'mỡ thượng tâm mạc', 'dịch màng phổi'],
};
