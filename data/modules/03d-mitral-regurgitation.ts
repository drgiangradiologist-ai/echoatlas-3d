import type { EchoModule } from '@/lib/types';
import { checked, mildModSev, pending } from './_helpers';

export const mitralRegurgitation: EchoModule = {
  slug: 'mitral-regurgitation', group: 3, completeness: 'full',
  title: { vi: 'Hở van hai lá', en: 'Mitral regurgitation' },
  summary: 'Trả lời hai câu hỏi theo thứ tự: nguyên phát hay thứ phát, rồi mới nặng tới đâu. Cùng một EROA nhưng hai cơ chế dẫn tới hai hướng điều trị khác nhau.',
  stage: { view: 'a4c', color: 'mr', mode: 'color', variant: { laScale: 1.12 }, variantLabel: 'Hở hai lá, LA giãn', spectral: { a4c: ['cw-mr', 'pw-pv'], a2c: ['cw-mr'], a3c: ['cw-mr'] } },
  views: ['a4c', 'a2c', 'a3c', 'plax', 'psax-mv'],
  sections: [
    {
      id: 'mr-mechanism', title: 'Bước 1: cơ chế', blocks: [
        { type: 'bullets', items: [
          'Carpentier I (vận động lá van bình thường): giãn vòng van do LA lớn, thủng lá van',
          'Carpentier II (vận động quá mức): sa van, đứt dây chằng. Dòng hở hướng ngược phía lá bị sa',
          'Carpentier IIIa (hạn chế cả hai thì): hậu thấp, xạ trị, thuốc',
          'Carpentier IIIb (hạn chế tâm thu): LV giãn kéo lá van xuống. Dòng hở trung tâm hoặc hướng ra sau',
        ] },
        { type: 'text', body: 'Nguyên phát là bệnh của lá van và dây chằng. Thứ phát do thất: lá van gần bình thường, LV giãn hoặc rối loạn vận động. Thứ phát do nhĩ: LV không giãn, LVEF bảo tồn, LA và vòng van giãn, thường có rung nhĩ lâu năm.' },
        { type: 'callout', body: 'Sa van: ghi phân đoạn theo Carpentier (A1–A3, P1–P3), có lá van phấp phới hay không, vôi vòng van hay không. Bác sĩ phẫu thuật cần các thông tin này để dự đoán khả năng sửa van.', source: checked('ase-regurg-2017', 'Phần hở van hai lá, mục cơ chế') },
      ],
    },
    {
      id: 'mr-how', title: 'Bước 2: mức độ', blocks: [
        { type: 'steps', items: [
          { title: 'Huyết áp', body: 'Ghi huyết áp lúc siêu âm. Hở thứ phát thay đổi nhiều theo hậu tải; số đo khi đang gây mê thường nhẹ hơn thực tế.' },
          { title: 'Vena contracta', view: 'plax', body: 'Đo vuông góc đường khép van ở PLAX hoặc A3C, Nyquist 50–70 cm/s. Không dùng A2C vì mặt cắt song song đường khép van.' },
          { title: 'PISA', view: 'a4c', body: 'Phóng to, hạ đường nền Nyquist về 30–40 cm/s theo hướng dòng hở. Đo bán kính cùng thời điểm với đỉnh Vmax trên CW.' },
          { title: 'Phổ CW', view: 'a4c', body: 'Phổ đậm, tam giác, đỉnh sớm: hở nặng. Phổ nhạt, parabol: thường nhẹ. Xem dòng hở chiếm cả hay chỉ cuối tâm thu.' },
          { title: 'Tĩnh mạch phổi và dòng qua van', view: 'a4c', body: 'Đảo ngược sóng S ở hơn một tĩnh mạch phổi đặc hiệu cho hở nặng. E > 1,2 m/s ủng hộ hở nặng; sóng A trội gần như loại trừ hở nặng.' },
        ] },
        { type: 'formula', name: 'EROA (PISA)', expr: '2πr² × Va / Vmax MR', note: 'Giả định vùng hội tụ là bán cầu. Lỗ hình liềm hoặc hai dòng hở sẽ ra số thấp hơn thật; dòng sát thành có thể ra số cao hơn thật.', source: checked('ase-regurg-2017') },
        { type: 'formula', name: 'Phân suất hở', expr: 'thể tích hở / (thể tích hở + SV qua LVOT)', note: 'Chỉ đúng khi không có hở van ĐMC đáng kể.', source: checked('ase-regurg-2017', 'Phương pháp thể tích') },
      ],
    },
    {
      id: 'mr-teer', title: 'Khi nghĩ tới kẹp van qua da (TEER)', blocks: [
        { type: 'bullets', items: [
          'Đo MVA bằng planimetry 3D ở mức đầu lá van; đo chênh áp ở nhịp 60–80 l/ph',
          'Hở tiên phát: khe lá phấp phới dưới 10 mm và rộng dưới 15 mm là thuận lợi',
          'Hở thứ phát do thất: phần lá còn áp trên 3 mm, chiều cao lều dưới 11 mm là thuận lợi',
          'Sau mỗi clip: đo lại mức hở còn lại và chênh áp trung bình trước khi thả',
        ] },
        { type: 'table', head: ['', 'Thuận lợi', 'Khó, cần nơi nhiều kinh nghiệm', 'Thường không làm được'], rows: [
          ['Vị trí', 'A2–P2', 'A1–P1, A3–P3 hoặc nhiều đoạn', 'Khe hoặc thủng lá, viêm nội tâm mạc'],
          ['MVA', '> 4 cm²', '3–4 cm²', '< 3 cm², hoặc chênh áp > 5 mmHg'],
          ['Chiều dài lá sau', '> 10 mm', '6–10 mm, tuỳ thiết bị', '< 6 mm'],
          ['Vôi', 'Không', 'Vòng van, hoặc lá ngoài vùng kẹp', 'Vôi nặng ngay vùng kẹp'],
          ['Lá van', 'Mềm, dày bình thường', 'Barlow, dày, hạn chế nhẹ', 'Dày co rút do thấp'],
        ], source: checked('ase-mteer-2026', 'Hình 2 và 3') },
      ],
    },
  ],
  cutoffs: [
    { id: 'mr-vc', parameter: { vi: 'Vena contracta', en: 'Vena contracta' }, unit: 'cm', direction: 'high', strict: true, limits: { all: [0.3, 0.7] }, bands: mildModSev('< 0,3', '0,3–0,69', '≥ 0,7'), measurement: 'mrVc', source: checked('ase-regurg-2017'), note: 'Trung bình hai mặt cắt (biplane): nặng khi ≥ 0,8 cm.' },
    { id: 'mr-eroa', parameter: { vi: 'EROA', en: 'EROA' }, unit: 'cm²', direction: 'high', strict: true, limits: { all: [0.2, 0.4] }, bands: mildModSev('< 0,20', '0,20–0,39', '≥ 0,40'), measurement: 'eroa', source: checked('ase-regurg-2017'), note: 'Hở thứ phát, lỗ hình liềm: EROA ≥ 0,30 cm² có thể đã nặng.' },
    { id: 'mr-rvol', parameter: { vi: 'Thể tích hở', en: 'Regurgitant volume' }, unit: 'mL', direction: 'high', strict: true, limits: { all: [30, 60] }, bands: mildModSev('< 30', '30–59', '≥ 60'), measurement: 'rvol', source: checked('ase-regurg-2017'), note: 'Trạng thái dòng thấp: ≥ 45 mL có thể đã nặng.' },
    { id: 'mr-rf', parameter: { vi: 'Phân suất hở', en: 'Regurgitant fraction' }, unit: '%', direction: 'high', strict: true, limits: { all: [30, 50] }, bands: mildModSev('< 30', '30–49', '≥ 50'), measurement: 'mrRf', source: checked('ase-regurg-2017') },
    { id: 'mr-e', parameter: { vi: 'Sóng E (không hẹp van)', en: 'Peak E velocity' }, unit: 'm/s', direction: 'high', limits: { all: [1.2] }, bands: [{ level: 'normal', label: 'Không đặc hiệu' }, { level: 'severe', label: 'Ủng hộ hở nặng' }], measurement: 'e', only: 'native-mv', source: checked('ase-regurg-2017') },
    { id: 'mr-lvesdi', parameter: { vi: 'LVESDi (mốc can thiệp)', en: 'Indexed LVESD' }, unit: 'mm/m²', direction: 'high', strict: true, indexed: true, limits: { all: [20] }, bands: [{ level: 'normal', label: 'Theo dõi' }, { level: 'abnormal', label: 'Đạt mốc' }], measurement: 'lvesdi', source: checked('esc-eacts-vhd-2025'), note: 'Chỉ áp dụng cho hở nguyên phát nặng.' },
  ],
  calculators: ['mitral', 'lv', 'bsa'],
  comparisons: [
    { id: 'mr-asym', topic: 'Hở nguyên phát không triệu chứng: mốc LV', verdict: 'partial', ase: { text: 'ACC/AHA 2020: LVEF ≤ 60% hoặc LVESD ≥ 40 mm.', source: checked('acc-aha-vhd-2020') }, eacvi: { text: 'ESC/EACTS 2025: LVEF ≤ 60%, LVESD ≥ 40 mm hoặc LVESDi ≥ 20 mm/m².', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 6') }, takeaway: 'Tính LVESDi cho người nhỏ: 36 mm ở BSA 1,5 m² đã là 24 mm/m².' },
    { id: 'mr-early', topic: 'Sửa van sớm khi LV chưa suy', verdict: 'differs', ase: { text: 'ACC/AHA 2020: IIa khi khả năng sửa bền > 95% và tử vong mổ dự kiến < 1%.', source: pending('acc-aha-vhd-2020') }, eacvi: { text: 'ESC/EACTS 2025: mức I khi nguy cơ mổ thấp, dễ sửa bền và có ít nhất ba trong bốn dấu hiệu: rung nhĩ, sPAP > 50 mmHg, LA giãn, hở ba lá thứ phát từ vừa.', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 6') }, takeaway: 'Báo cáo hở nguyên phát nặng cần có LAVI, sPAP, mức hở ba lá và nhịp tim dù LV còn tốt.' },
    { id: 'mr-smr', topic: 'Hở thứ phát do thất', verdict: 'differs', ase: { text: 'ACC/AHA 2020: TEER mức IIa khi LVEF 20–50%, LVESD ≤ 70 mm, sPAP ≤ 70 mmHg và vẫn còn triệu chứng dù điều trị tối ưu.', source: checked('acc-aha-vhd-2020') }, eacvi: { text: 'ESC/EACTS 2025: TEER mức I khi LVEF < 50%, còn triệu chứng dù điều trị tối ưu và đạt bộ tiêu chuẩn (LVEF 20–50%, LVESD ≤ 70 mm, sPAP ≤ 70 mmHg...). Không đạt đủ: IIb.', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 7, bảng 7') }, takeaway: 'Ghi đủ LVEF, LVESD và sPAP: đây là ba số quyết định bệnh nhân có vào được tiêu chuẩn TEER hay không.' },
    { id: 'mr-smr-grade', topic: 'Ngưỡng nặng ở hở thứ phát', verdict: 'same', ase: { text: 'Giữ mốc EROA 0,40 cm², chấp nhận mốc thấp hơn khi lỗ hình liềm.', source: checked('ase-regurg-2017') }, eacvi: { text: 'Mốc thấp hơn có thể áp dụng khi lỗ hở hình elip hoặc dòng thấp.', source: checked('esc-eacts-vhd-2025') }, takeaway: 'EROA 0,30–0,39 cm² ở LV giãn: đừng viết "hở vừa" rồi dừng. Thêm 3D hoặc CMR.' },
  ],
  interventions: [
    { id: 'mr-primary-sym', condition: 'Nguyên phát, nặng, có triệu chứng', accAha: { text: 'Phẫu thuật, ưu tiên sửa van.', cls: 'I', source: pending('acc-aha-vhd-2020') }, esc: { text: 'Phẫu thuật khi Heart Team đánh giá mổ được; ưu tiên sửa van nếu kết quả bền.', cls: 'I', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 6') }, followUp: 'Nguy cơ mổ cao, giải phẫu phù hợp: cả ACC/AHA 2020 và ESC/EACTS 2025 xếp TEER mức IIa.', actionId: 'mr-check' },
    { id: 'mr-primary', condition: 'Nguyên phát, nặng, không triệu chứng, LV bắt đầu suy', accAha: { text: 'LVEF ≤ 60% hoặc LVESD ≥ 40 mm: phẫu thuật, ưu tiên sửa van.', cls: 'I', source: checked('acc-aha-vhd-2020') }, esc: { text: 'LVEF ≤ 60%, LVESD ≥ 40 mm hoặc LVESDi ≥ 20 mm/m²: phẫu thuật.', cls: 'I', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 6') }, actionId: 'mr-check' },
    { id: 'mr-primary-early', condition: 'Nguyên phát, nặng, không triệu chứng, LV còn tốt, nguy cơ mổ thấp', accAha: { text: 'Sửa van khi khả năng sửa bền > 95% và tử vong dự kiến < 1%.', cls: 'IIa', source: pending('acc-aha-vhd-2020') }, esc: { text: 'Sửa van khi kết quả bền và có ít nhất ba trong bốn: rung nhĩ, sPAP > 50 mmHg, LA giãn (LAVI ≥ 60 mL/m² hoặc đường kính ≥ 55 mm), hở ba lá thứ phát từ vừa. Chỉ có rung nhĩ, sPAP > 50 mmHg hoặc LA giãn: IIa.', cls: 'I', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 6') }, followUp: 'Chưa mổ: siêu âm mỗi 6 tháng.', actionId: 'mr-check' },
    { id: 'mr-secondary', condition: 'Thứ phát do thất, nặng, còn triệu chứng dù điều trị tối ưu', accAha: { text: 'TEER khi LVEF 20–50%, LVESD ≤ 70 mm, sPAP ≤ 70 mmHg.', cls: 'IIa', source: checked('acc-aha-vhd-2020') }, esc: { text: 'TEER khi LVEF < 50% và đạt bộ tiêu chuẩn lâm sàng, siêu âm.', cls: 'I', loe: 'A', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 7') }, actionId: 'mr-check' },
    { id: 'mr-atrial', condition: 'Thứ phát do nhĩ, nặng, còn triệu chứng sau điều trị và kiểm soát nhịp', esc: { text: 'Phẫu thuật van (IIa); TEER khi không mổ được (IIb).', cls: 'IIa', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 7') }, followUp: 'ACC/AHA 2020 chưa có khuyến cáo riêng cho thể này trong bộ dữ liệu.', actionId: 'mr-check' },
  ],
  actions: [{
    id: 'mr-check', title: 'Hở hai lá nặng: chuyển đường nào?', source: checked('esc-eacts-vhd-2025'), intro: 'Xác định cơ chế trước, sau đó xem mốc LV.',
    checklist: [{ text: 'Cơ chế: nguyên phát / thứ phát thất / thứ phát nhĩ' }, { text: 'Vena contracta', measurement: 'mrVc' }, { text: 'EROA', measurement: 'eroa' }, { text: 'Thể tích hở', measurement: 'rvol' }, { text: 'LVEF', measurement: 'lvef' }, { text: 'LVIDs (LVESD)', measurement: 'lvids' }, { text: 'LVESDi', measurement: 'lvesdi' }, { text: 'LAVI', measurement: 'lavi' }, { text: 'sPAP', measurement: 'spap' }, { text: 'TEE đánh giá khả năng sửa hoặc kẹp van' }],
    flow: [
      { when: 'Hở cấp do đứt cơ nhú hoặc dây chằng, phù phổi', then: 'Cấp cứu: hồi sức và hội chẩn phẫu thuật ngay', tone: 'stop' },
      { when: 'Nguyên phát + triệu chứng hoặc LV đạt mốc', then: 'Phẫu thuật, ưu tiên sửa van', tone: 'go' },
      { when: 'Thứ phát do thất, còn triệu chứng sau tối ưu thuốc và CRT', then: 'Heart Team xét TEER', tone: 'go' },
      { when: 'Thứ phát do nhĩ', then: 'Kiểm soát rung nhĩ; ESC xếp phẫu thuật IIa, can thiệp qua da IIb', tone: 'watch' },
    ],
  }],
  pitfalls: [
    { id: 'mr-ecc', kind: 'pitfall', title: 'Dòng hở lệch tâm trông nhỏ hơn thật', pairLabels: ['Dòng trung tâm', 'Dòng lệch tâm'], why: 'Dòng bám thành LA mất năng lượng vào thành và dẹt lại nên diện tích màu nhỏ dù hở nặng. Diện tích màu còn thay đổi theo Nyquist, gain và huyết áp.', correct: { visual: { kind: 'sector', view: 'a4c', color: 'mr', phase: 0.2 }, caption: 'Dòng trung tâm: dễ thấy, nhưng diện tích màu vẫn chỉ để định vị, không để phân độ.' }, wrong: { visual: { kind: 'sector', view: 'a4c', color: 'mr-ecc', phase: 0.2 }, caption: 'Dòng bám thành bên LA: diện tích màu nhỏ, dễ bị đọc thành hở nhẹ–vừa.' }, fix: ['Thấy dòng bám thành: nghĩ tới hở nặng cho tới khi chứng minh ngược lại', 'Dựa vào vena contracta, PISA, tĩnh mạch phổi', 'Tìm lá van phấp phới; TEE khi còn nghi ngờ'], impact: 'Hở nặng do sa van dễ bị hạ một tới hai bậc.' },
    { id: 'mr-late', kind: 'pitfall', title: 'Tính EROA cho cả tâm thu khi hở chỉ ở cuối tâm thu', pairLabels: ['Hở toàn tâm thu', 'Hở cuối tâm thu'], why: 'Sa van có thể chỉ hở nửa sau tâm thu. PISA đo ở một khung hình, nên EROA tức thời lớn nhưng thể tích hở cả nhịp nhỏ.', correct: { visual: { kind: 'spectral', trace: 'cw-mr', amps: { mr: 5.2 } }, caption: 'Hở toàn tâm thu: EROA phản ánh đúng mức độ.' }, wrong: { visual: { kind: 'spectral', trace: 'cw-mr', amps: { mr: 5.2, mrLate: 1 } }, caption: 'Hở chỉ nửa sau tâm thu: viền VTI đúng phần có dòng, dùng thể tích hở thay cho EROA.' }, fix: ['Xem CW và M-mode màu để biết hở bắt đầu lúc nào', 'Báo cáo thể tích hở kèm chữ "cuối tâm thu"'], impact: 'EROA 0,40 cm² chỉ cuối tâm thu có thể tương đương hở vừa.' },
    { id: 'mr-pv', kind: 'pitfall', title: 'Đọc sóng S tĩnh mạch phổi khi rung nhĩ', pairLabels: ['S đảo ngược', 'S chỉ thấp'], why: 'Rung nhĩ và LVEF thấp đều làm sóng S giảm. Sóng S giảm chưa đủ để gọi là hở nặng; đảo ngược mới đặc hiệu.', correct: { visual: { kind: 'spectral', trace: 'pw-pv', amps: { pvS: -0.42 } }, caption: 'Sóng S đảo ngược dưới đường nền: ủng hộ mạnh hở nặng.' }, wrong: { visual: { kind: 'spectral', trace: 'pw-pv', amps: { pvS: 0.16 } }, caption: 'Sóng S chỉ thấp: không đặc hiệu.' }, fix: ['Đặt cổng PW sâu 0,5–1 cm trong tĩnh mạch phổi', 'Lấy ít nhất hai tĩnh mạch: dòng lệch tâm có thể chỉ làm đảo ngược một bên'] },
  ],
  keywords: ['hở van hai lá', 'MR', 'PISA', 'EROA', 'TEER', 'MitraClip', 'sa van', 'thứ phát', 'Carpentier', 'lệch tâm', 'Coanda'],
};
