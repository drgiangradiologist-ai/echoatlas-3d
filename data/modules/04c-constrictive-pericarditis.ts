import type { EchoModule } from '@/lib/types';
import { checked, pending } from './_helpers';

const CONSTRICTION = { periThick: 0.45, septalBounce: 1, laScale: 1.08, raScale: 1.1, ivcScale: 1.3 } as const;

export const constrictivePericarditis: EchoModule = {
  slug: 'constrictive-pericarditis', group: 4, completeness: 'full',
  title: { vi: 'Viêm màng ngoài tim co thắt', en: 'Constrictive pericarditis' },
  summary: 'Suy tim phải với e′ vách bình thường hoặc cao: nghĩ tới co thắt, không phải bệnh cơ tim hạn chế.',
  stage: { view: 'a4c', variant: CONSTRICTION, variantLabel: 'Màng ngoài tim dày, vách nảy đầu tâm trương, nhĩ giãn nhẹ', spectral: { a4c: ['pw-mitral', 'tdi-septal', 'tdi-lateral'], 'sc-ivc': ['pw-hv'] }, amps: { e: 1.05, a: 0.5, respMv: 32, eSeptal: 13, eLateral: 10, hvS: -0.3, hvRev: 0.95, respTv: 50 } },
  views: ['a4c', 'psax-pm', 'plax', 'sc-ivc'],
  sections: [
    {
      id: 'cp-how', title: 'Trình tự khảo sát', blocks: [
        { type: 'steps', items: [
          { title: 'Ghi nhịp thở', body: 'Bật kênh hô hấp trước khi đo. Để bệnh nhân thở bình thường, không nín thở, không thở sâu. Tốc độ quét 25–50 mm/s để thấy nhiều nhịp thở trên một hình.' },
          { title: 'Vách dịch chuyển theo hô hấp', view: 'a4c', body: 'Hít vào vách lệch sang trái, thở ra trở lại. Khác với vách nảy, xảy ra trong từng nhịp ở đầu tâm trương. M-mode ở PLAX hoặc PSAX giúp thấy rõ.' },
          { title: 'e′ vách và e′ bên', view: 'a4c', body: 'e′ vách bảo tồn hoặc cao, từ 9 cm/s trở lên; e′ vách thường cao hơn e′ bên (annulus reversus).' },
          { title: 'Dòng qua van hai lá', view: 'a4c', body: 'E/A > 0,8, DT ngắn. Đo sóng E ở nhịp đầu tiên sau hít vào và nhịp đầu tiên sau thở ra.' },
          { title: 'Tĩnh mạch gan', view: 'sc-ivc', body: 'PW cách chỗ đổ vào IVC 1–2 cm. Đo vận tốc đảo ngược cuối tâm trương khi thở ra, chia cho sóng D xuôi dòng cùng nhịp.' },
          { title: 'IVC', view: 'sc-ivc', body: 'Giãn, xẹp kém. IVC bình thường khi không dùng lợi tiểu thì co thắt ít khả năng.' },
          { title: 'Màng ngoài tim', view: 'plax', body: 'Dày, dính, vôi. Siêu âm đánh giá bề dày kém: CT hoặc CMR trả lời câu này.' },
        ] },
        { type: 'formula', name: 'Tỉ số đảo ngược tĩnh mạch gan', expr: 'V đảo ngược cuối tâm trương / V sóng D (thở ra)', note: '≥ 0,79 ủng hộ co thắt.', source: checked('mayo-constriction-2014') },
      ],
    },
    {
      id: 'cp-mayo', title: 'Tiêu chuẩn Mayo', blocks: [
        { type: 'text', body: 'Vách dịch chuyển theo hô hấp là điều kiện nền. Có thêm e′ vách ≥ 9 cm/s hoặc tỉ số đảo ngược tĩnh mạch gan ≥ 0,79 thì đủ tiêu chuẩn.' },
        { type: 'table', head: ['Dấu hiệu', 'Độ nhạy', 'Độ đặc hiệu'], rows: [
          ['Vách dịch chuyển + (e′ vách ≥ 9 hoặc TM gan ≥ 0,79)', '87%', '91%'],
          ['Cả ba dấu hiệu', '64%', '97%'],
        ], source: checked('mayo-constriction-2014') },
        { type: 'callout', body: 'Số liệu từ một trung tâm chuyên sâu, trên ca có tỉ lệ bệnh cao. Ở phòng khám thông thường, giá trị dự báo dương sẽ thấp hơn.', source: checked('mayo-constriction-2014') },
      ],
    },
    {
      id: 'cp-rcm', title: 'Co thắt hay hạn chế', blocks: [
        { type: 'table', head: ['', 'Co thắt', 'Bệnh cơ tim hạn chế'], rows: [
          ['e′ vách', 'Rõ, thường cao hơn e′ bên', 'Thấp, thường < 7 cm/s'],
          ['Vách theo hô hấp', 'Dịch chuyển rõ', 'Không'],
          ['E hai lá theo hô hấp', 'Đổi trên 25%', 'Gần như không đổi'],
          ['E ba lá theo hô hấp', 'Đổi trên 40%', 'Gần như không đổi'],
          ['Đảo ngược TM gan', 'Rõ khi thở ra', 'Rõ khi hít vào'],
          ['Hai nhĩ', 'Giãn vừa', 'Giãn nhiều'],
          ['Strain', 'Theo chu vi giảm, theo chiều dọc còn tốt', 'Theo chiều dọc giảm, theo chu vi còn tốt'],
        ], source: checked('ase-pericardial-2013', 'Phần viêm màng ngoài tim co thắt') },
        { type: 'callout', body: 'Hai bệnh có thể cùng tồn tại, hay gặp nhất sau xạ trị lồng ngực. Khi đó e′ vách thấp không loại trừ co thắt.' },
      ],
    },
    {
      id: 'cp-forms', title: 'Các thể cần nhận ra', blocks: [
        { type: 'bullets', items: [
          'Mạn tính: màng tim xơ, vôi; điều trị bằng cắt màng ngoài tim',
          'Thoáng qua: còn viêm, có thể hết sau điều trị kháng viêm',
          'Tràn dịch – co thắt: sau khi dẫn lưu dịch, áp lực RA không giảm về dưới 10 mmHg hoặc không giảm được một nửa. Siêu âm lại ngay sau chọc dịch',
          'Khu trú: sau mổ tim hoặc xạ trị, dấu hiệu có thể chỉ ở một bên',
        ] },
      ],
    },
  ],
  cutoffs: [
    { id: 'cp-e', parameter: { vi: 'e′ vách khi nghi co thắt', en: 'Septal e′' }, unit: 'cm/s', direction: 'high', strict: true, limits: { all: [9] }, bands: [{ level: 'borderline', label: 'Không ủng hộ co thắt' }, { level: 'abnormal', label: 'Ủng hộ co thắt' }], measurement: 'eSeptal', source: checked('mayo-constriction-2014'), note: 'Chỉ dùng mốc này khi đang nghi co thắt. Người khoẻ cũng có e′ vách ≥ 9.' },
    { id: 'cp-hv', parameter: { vi: 'TM gan: đảo ngược / sóng D khi thở ra', en: 'Hepatic vein expiratory reversal ratio' }, unit: '', direction: 'high', strict: true, limits: { all: [0.79] }, bands: [{ level: 'borderline', label: 'Chưa đạt' }, { level: 'abnormal', label: 'Ủng hộ co thắt' }], measurement: 'hvRatio', source: checked('mayo-constriction-2014') },
    { id: 'cp-ann', parameter: { vi: 'e′ vách / e′ bên', en: 'Medial/lateral e′ ratio' }, unit: '', direction: 'high', strict: true, limits: { all: [0.91] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Annulus reversus: ủng hộ co thắt' }], measurement: 'annRatio', source: checked('mayo-constriction-2014'), note: 'Độ nhạy khoảng 75%. Mất giá trị khi thành bên hoặc vách có nhồi máu.' },
    { id: 'cp-resp', parameter: { vi: 'E hai lá giảm khi hít vào', en: 'Mitral E inspiratory fall' }, unit: '%', direction: 'high', strict: true, limits: { all: [25] }, bands: [{ level: 'normal', label: 'Chưa đạt mốc kinh điển' }, { level: 'abnormal', label: 'Ủng hộ co thắt' }], measurement: 'mvResp', source: checked('ase-pericardial-2013'), note: 'Nghiên cứu Mayo dùng mốc 14,6%, nhạy hơn. Không thấy biến thiên thì cũng không loại trừ.' },
  ],
  calculators: ['constriction', 'diastolic', 'rv'],
  comparisons: [
    { id: 'cp-imaging', topic: 'Hình ảnh cần làm', verdict: 'same', ase: { text: 'ASE 2013: siêu âm trước; CT hoặc CMR để đo bề dày, vôi hoá và viêm.', source: checked('ase-pericardial-2013') }, eacvi: { text: 'ESC 2025: hình ảnh đa phương thức cho mọi ca nghi co thắt.', source: checked('esc-pericardial-2025') }, takeaway: 'Siêu âm đủ để nghi và mô tả huyết động. Quyết định mổ cần thêm CT hoặc CMR.' },
    { id: 'cp-transient', topic: 'Co thắt thoáng qua', verdict: 'same', ase: { text: 'Đồng thuận ACC 2025: tìm viêm bằng CMR ngấm thuốc và CRP; kháng viêm trước khi nghĩ tới mổ.', source: checked('acc-pericarditis-2025') }, eacvi: { text: 'ESC 2025: thử kháng viêm 3–6 tháng khi còn viêm hoạt động; huyết động co thắt có thể hồi phục.', source: checked('esc-pericardial-2025') }, takeaway: 'CRP tăng hoặc CMR ngấm thuốc: kháng viêm, siêu âm lại, rồi mới bàn cắt màng tim.' },
    { id: 'cp-threshold', topic: 'Biến thiên hô hấp của sóng E', verdict: 'partial', ase: { text: 'Mốc kinh điển: giảm từ 25% ở hai lá, tăng từ 40% ở ba lá.', source: checked('ase-pericardial-2013') }, eacvi: { text: 'Cùng mốc; nhấn mạnh rung nhĩ và COPD làm phép đo kém tin cậy.', source: pending('esc-pericardial-2025') }, takeaway: 'Ghi phần trăm và cách tính. Không để một con số quyết định.' },
  ],
  interventions: [
    { id: 'cp-surgery', condition: 'Co thắt mạn, hoặc còn triệu chứng dù điều trị nội', esc: { text: 'Cắt màng ngoài tim, cắt triệt để tại trung tâm có kinh nghiệm.', cls: 'I', loe: 'C', source: checked('esc-pericardial-2025') }, accAha: { text: 'Chưa có guideline ACC/AHA riêng. Đồng thuận ACC 2025 cùng hướng: mổ khi co thắt không hồi phục.', source: checked('acc-pericarditis-2025') }, followUp: 'Trước mổ: siêu âm đánh giá chức năng RV, hở ba lá và bệnh cơ tim kèm theo.', actionId: 'cp-check' },
    { id: 'cp-antiinflam', condition: 'Co thắt mới, còn dấu hiệu viêm', esc: { text: 'Kháng viêm 3–6 tháng rồi đánh giá lại trước khi quyết định mổ.', source: checked('esc-pericardial-2025') }, accAha: { text: 'Kháng viêm trước, theo dõi CRP và CMR.', source: checked('acc-pericarditis-2025') }, followUp: 'Siêu âm lại: vách dịch chuyển, e′ vách và IVC phải cải thiện.', actionId: 'cp-check' },
    { id: 'cp-tb', condition: 'Co thắt do lao', esc: { text: 'Thuốc kháng lao để phòng tiến triển.', cls: 'I', loe: 'C', source: pending('esc-pericardial-2025') }, accAha: { text: 'Cùng hướng xử trí.', source: pending('acc-pericarditis-2025') } },
  ],
  actions: [{
    id: 'cp-check', title: 'Co thắt hay hạn chế?', source: checked('ase-pericardial-2013'), intro: 'Hai bệnh giống nhau về lâm sàng, điều trị ngược nhau.',
    checklist: [{ text: 'Vách dịch chuyển theo hô hấp, có ghi nhịp thở' }, { text: 'e′ vách', measurement: 'eSeptal' }, { text: 'e′ bên để tìm annulus reversus', measurement: 'eLateral' }, { text: 'TM gan khi thở ra', measurement: 'hvRatio' }, { text: 'Biến thiên E hai lá', measurement: 'mvResp' }, { text: 'IVC', measurement: 'ivcD' }, { text: 'Tiền sử: mổ tim, xạ trị, lao, viêm màng ngoài tim' }, { text: 'CRP' }],
    flow: [
      { when: 'Vách dịch chuyển + e′ vách ≥ 9 hoặc TM gan ≥ 0,79', then: 'Đủ tiêu chuẩn Mayo: CT hoặc CMR, chuyển trung tâm', tone: 'go' },
      { when: 'Còn dấu hiệu viêm (CRP, CMR)', then: 'Kháng viêm trước, siêu âm lại', tone: 'watch' },
      { when: 'e′ vách thấp, hai nhĩ rất giãn, vách không dịch chuyển', then: 'Nghiêng về hạn chế: tìm amyloid', tone: 'info' },
      { when: 'Siêu âm và CT/CMR không thống nhất', then: 'Thông tim đo áp lực hai thất cùng lúc theo hô hấp', tone: 'watch' },
    ],
  }],
  pitfalls: [
    { id: 'cp-ee', kind: 'pitfall', title: 'Tin E/e′ khi có co thắt', pairLabels: ['Co thắt', 'Bệnh cơ tim hạn chế'], why: 'Trong co thắt, áp lực đổ đầy càng cao thì e′ vách càng cao, nên E/e′ thấp (annulus paradoxus).', correct: { visual: { kind: 'spectral', trace: 'tdi-septal', amps: { eSeptal: 13 } }, caption: 'e′ vách 13 cm/s. E 1,05 m/s cho E/e′ = 8, trông như bình thường.' }, wrong: { visual: { kind: 'spectral', trace: 'tdi-septal', amps: { eSeptal: 4, annulus: 0.65 } }, caption: 'e′ vách 4 cm/s: thư giãn kém, kiểu bệnh cơ tim.' }, fix: ['Không dùng thuật toán tâm trương thông thường khi nghi co thắt', 'Dựa vào IVC, tĩnh mạch gan và vách theo hô hấp'], impact: 'Báo cáo "áp lực đổ đầy bình thường" ở người đang suy tim phải.' },
    { id: 'cp-copd', kind: 'pitfall', title: 'Biến thiên hô hấp do bệnh phổi', pairLabels: ['Co thắt', 'Không biến thiên'], why: 'COPD, béo phì và thở gắng sức cũng làm sóng E thay đổi nhiều. Khi đó dòng tĩnh mạch chủ trên tăng mạnh lúc hít vào; trong co thắt thì gần như không đổi.', correct: { visual: { kind: 'spectral', trace: 'pw-mitral', amps: { e: 1.05, a: 0.5, respMv: 32 }, beats: 4 }, caption: 'Sóng E giảm ngay ở nhịp đầu sau hít vào.' }, wrong: { visual: { kind: 'spectral', trace: 'pw-mitral', amps: { e: 1.05, a: 0.5, respMv: 4 }, beats: 4 }, caption: 'Sóng E gần như không đổi theo hô hấp.' }, fix: ['Đo thêm Doppler tĩnh mạch chủ trên', 'Cho thở êm rồi đo lại', 'Bệnh phổi hiếm khi có e′ vách cao kèm đảo ngược TM gan khi thở ra'] },
    { id: 'cp-bounce', kind: 'pitfall', title: 'Gọi mọi vách bất thường là vách nảy', why: 'Bloc nhánh trái, tạo nhịp RV, sau mổ tim và quá tải RV đều làm vách chuyển động lạ.', correct: { visual: { kind: 'sector', view: 'a4c', variant: CONSTRICTION, phase: 0.45 }, caption: 'Co thắt: vách giật sang trái đầu tâm trương, màng ngoài tim dày.' }, wrong: { visual: { kind: 'sector', view: 'a4c', phase: 0.45 }, caption: 'Đầu tâm trương bình thường: vách cong đều về phía RV.' }, pairLabels: ['Vách nảy', 'Vách bình thường'], fix: ['Xem ECG trước', 'Đi tìm thay đổi theo nhịp thở, không chỉ theo nhịp tim'] },
    { id: 'cp-dry', kind: 'pearl', title: 'Nghiệm pháp dịch khi đang dùng lợi tiểu', why: 'Giảm thể tích có thể che dấu hiệu co thắt.', fix: ['IVC nhỏ mà vẫn nghi: khảo sát lại sau khi bù dịch hoặc giảm lợi tiểu', 'Biến thiên thấp mà áp lực LA rất cao: đo lại ở tư thế ngồi hoặc đầu cao'] },
    { id: 'cp-calcified', kind: 'pearl', title: 'Màng ngoài tim không dày vẫn có thể co thắt', why: 'Một phần ca được mổ có màng ngoài tim không dày trên hình.', fix: ['Không dùng bề dày để loại trừ', 'Để huyết động quyết định'] },
  ],
  keywords: ['co thắt', 'màng ngoài tim', 'annulus reversus', 'annulus paradoxus', 'septal bounce', 'vách nảy', 'pericarditis', 'Mayo', 'tĩnh mạch gan', 'cắt màng ngoài tim', 'lao'],
};
