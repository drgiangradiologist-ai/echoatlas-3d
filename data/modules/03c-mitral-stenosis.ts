import type { EchoModule } from '@/lib/types';
import { checked, mildModSev, pending } from './_helpers';

export const mitralStenosis: EchoModule = {
  slug: 'mitral-stenosis', group: 3, completeness: 'full',
  title: { vi: 'Hẹp van hai lá', en: 'Mitral stenosis' },
  summary: 'Diện tích mở van là chính; chênh áp phụ thuộc nhịp tim và cung lượng nên phải ghi kèm nhịp tim. Hình thái van quyết định nong hay mổ.',
  stage: { view: 'plax', variant: { mitralDoming: true, laScale: 1.18 }, variantLabel: 'Hẹp hai lá hậu thấp: lá van dạng vòm, LA giãn', color: 'ms', spectral: { a4c: ['cw-mitral'], a2c: ['cw-mitral'] } },
  views: ['plax', 'psax-mv', 'a4c', 'a2c'],
  sections: [
    {
      id: 'ms-how', title: 'Trình tự đo', blocks: [
        { type: 'steps', items: [
          { title: 'Hình thái van', view: 'plax', body: 'Lá trước dạng "gậy khúc côn cầu", mép van dính. Phân biệt với hẹp do vôi vòng van: vôi từ vòng van lan vào, mép van không dính, nong không có tác dụng.' },
          { title: 'Planimetry', view: 'psax-mv', body: 'Quét chậm từ đáy xuống đúng bờ tự do, lúc van mở lớn nhất, gain thấp vừa đủ. Có 3D thì canh mặt phẳng bằng 3D. Đo ba lần ở nhịp xoang, năm nhịp khi rung nhĩ.' },
          { title: 'PHT', view: 'a4c', body: 'CW song song dòng qua van. Đo theo đường dốc của sóng E. Dốc gãy hai đoạn thì đo đoạn sau, dài hơn.' },
          { title: 'Chênh áp trung bình', view: 'a4c', body: 'Viền theo bờ phổ CW, ghi nhịp tim ngay lúc đo. Rung nhĩ: trung bình năm nhịp có độ dài gần nhau.' },
          { title: 'Hậu quả', view: 'a4c', body: 'LAVI, sPAP, chức năng RV, vòng van ba lá, mức hở hai lá đi kèm.' },
        ] },
        { type: 'formula', name: 'MVA theo PHT', expr: '220 / PHT (ms)', note: 'Không dùng trong 24–72 giờ sau nong van, khi hở van ĐMC nặng, LV kém giãn hoặc hẹp do vôi vòng van.', source: checked('ase-eae-stenosis-2009') },
      ],
    },
    {
      id: 'ms-wilkins', title: 'Điểm Wilkins', blocks: [
        { type: 'text', body: 'Mỗi mục 1–4 điểm, tổng 4–16. Tổng ≤ 8 là hình thái thuận lợi cho nong van.' },
        { type: 'bullets', items: [
          'Di động: 1 chỉ hạn chế ở đầu lá; 4 gần như không di động',
          'Dày lá van: 1 gần bình thường (4–5 mm); 4 dày nhiều toàn lá (> 8–10 mm)',
          'Vôi hoá: 1 một điểm sáng; 4 sáng lan rộng khắp lá van',
          'Dưới van: 1 dày ngay dưới lá van; 4 dày, co rút tới tận cơ nhú',
        ] },
        { type: 'callout', body: 'Điểm Wilkins không chấm riêng vôi ở mép van. Vôi cả hai mép làm nong kém hiệu quả và dễ rách lá van dù tổng điểm thấp: phải ghi riêng. ESC/EACTS 2025 xếp vôi nặng hoặc vôi cả hai mép vào chống chỉ định nong van.', source: checked('esc-eacts-vhd-2025', 'bảng 8') },
      ],
    },
    {
      id: 'ms-discordant', title: 'Khi triệu chứng và số đo không khớp', blocks: [
        { type: 'bullets', items: [
          'Khó thở nhiều nhưng chênh áp thấp lúc nghỉ: siêu âm gắng sức, đo chênh áp và sPAP khi nhịp nhanh',
          'Chênh áp cao nhưng MVA > 1,5 cm²: tìm nhịp nhanh, thiếu máu, cường giáp, thai kỳ hoặc hở hai lá phối hợp',
          'Planimetry và PHT nằm hai phía của mốc 1,5 cm²: kiểm tra mặt cắt trước, rồi xem có điều kiện nào làm PHT sai',
        ] },
      ],
    },
  ],
  cutoffs: [
    { id: 'ms-mva', parameter: { vi: 'MVA theo PHT', en: 'MVA by PHT' }, unit: 'cm²', direction: 'low', limits: { all: [1.505, 1.005] }, bands: [{ level: 'mild', label: 'Không khít', text: '> 1,5' }, { level: 'severe', label: 'Khít', text: '1,1–1,5' }, { level: 'severe', label: 'Rất khít', text: '≤ 1,0' }], measurement: 'mva', only: 'native-mv', source: checked('acc-aha-vhd-2020') },
    { id: 'ms-mva-plan', parameter: { vi: 'MVA planimetry', en: 'MVA by planimetry' }, unit: 'cm²', direction: 'low', limits: { all: [1.505, 1.005] }, bands: [{ level: 'mild', label: 'Không khít', text: '> 1,5' }, { level: 'severe', label: 'Khít', text: '1,1–1,5' }, { level: 'severe', label: 'Rất khít', text: '≤ 1,0' }], measurement: 'mvaPlan', only: 'native-mv', source: checked('acc-aha-vhd-2020'), note: 'Phương pháp tham chiếu của siêu âm khi mặt cắt đúng bờ tự do.' },
    { id: 'ms-pht', parameter: { vi: 'PHT', en: 'Pressure half-time' }, unit: 'ms', direction: 'high', strict: true, limits: { all: [150, 220] }, bands: [{ level: 'mild', label: 'Không khít' }, { level: 'severe', label: 'Khít', text: '150–219' }, { level: 'severe', label: 'Rất khít' }], measurement: 'mvPht', only: 'native-mv', source: checked('acc-aha-vhd-2020') },
    { id: 'ms-mg', parameter: { vi: 'Chênh áp trung bình', en: 'Mean gradient' }, unit: 'mmHg', direction: 'high', limits: { all: [4.99, 10] }, bands: mildModSev('< 5', '5–10', '> 10'), measurement: 'mvMg', only: 'native-mv', source: checked('ase-eae-stenosis-2009'), note: 'Thông số ủng hộ. Chỉ có nghĩa ở nhịp xoang 60–80 l/ph.' },
  ],
  calculators: ['ms', 'rv'],
  comparisons: [
    { id: 'ms-def', topic: 'Ngưỡng hẹp khít', verdict: 'partial', ase: { text: 'ACC/AHA 2020 coi MVA ≤ 1,5 cm² là khít, ≤ 1,0 cm² là rất khít. Bảng EAE/ASE 2009 gọi 1,0–1,5 cm² là vừa và < 1,0 cm² là nặng.', source: checked('acc-aha-vhd-2020') }, eacvi: { text: 'ESC/EACTS: hẹp có ý nghĩa lâm sàng khi MVA ≤ 1,5 cm².', source: checked('esc-eacts-vhd-2025', 'mục 10.2.1') }, takeaway: 'Ghi MVA bằng số và mốc đang dùng. Chữ "vừa" ở MVA 1,3 có thể làm chậm chỉ định.' },
    { id: 'ms-method', topic: 'Phương pháp đo MVA', verdict: 'same', ase: { text: 'Planimetry là tham chiếu; PHT để đối chiếu.', source: checked('ase-eae-stenosis-2009') }, eacvi: { text: 'Cùng tài liệu EAE/ASE; khuyến khích 3D để canh mặt phẳng.', source: checked('ase-eae-stenosis-2009', 'Mục B.1.2') }, takeaway: 'Báo cáo cả hai số. Chỉ có một số thì nói rõ vì sao không đo được số kia.' },
    { id: 'ms-asym', topic: 'Nong van khi chưa có triệu chứng', verdict: 'partial', ase: { text: 'ACC/AHA 2020: IIa khi hẹp khít, van thuận lợi và sPAP > 50 mmHg.', source: checked('acc-aha-vhd-2020') }, eacvi: { text: 'ESC/EACTS 2025: IIa khi nguy cơ thuyên tắc cao (tiền sử thuyên tắc, LA cản âm tự phát dày, rung nhĩ mới hoặc cơn) hoặc nguy cơ mất bù (sPAP > 50 mmHg, sắp mổ lớn, có thai hoặc muốn có thai).', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 8') }, takeaway: 'Ở người chưa có triệu chứng, báo cáo phải có sPAP, LAVI và cản âm tự phát trong LA.' },
  ],
  interventions: [
    { id: 'ms-pmc', condition: 'MVA ≤ 1,5 cm², có triệu chứng, hình thái van thuận lợi', accAha: { text: 'Nong van qua da nếu không có huyết khối LA và hở hai lá dưới mức vừa, tại trung tâm van tim toàn diện.', cls: 'I', source: checked('acc-aha-vhd-2020') }, esc: { text: 'Nong van qua da khi không có đặc điểm bất lợi. Cũng mức I khi chống chỉ định mổ hoặc nguy cơ mổ cao.', cls: 'I', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 8') }, followUp: 'TEE loại huyết khối tiểu nhĩ trước thủ thuật.', actionId: 'ms-check' },
    { id: 'ms-surg', condition: 'MVA ≤ 1,5 cm², có triệu chứng, không nong được', accAha: { text: 'Phẫu thuật van hai lá khi NYHA III–IV và nguy cơ mổ chấp nhận được.', cls: 'I', source: pending('acc-aha-vhd-2020') }, esc: { text: 'Phẫu thuật khi không thích hợp nong van.', cls: 'I', loe: 'C', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 8') }, actionId: 'ms-check' },
    { id: 'ms-asym-pmc', condition: 'MVA ≤ 1,5 cm², không triệu chứng, van thuận lợi', accAha: { text: 'Nong van khi sPAP > 50 mmHg.', cls: 'IIa', source: checked('acc-aha-vhd-2020') }, esc: { text: 'Nong van khi không có đặc điểm bất lợi và nguy cơ thuyên tắc hoặc mất bù huyết động cao.', cls: 'IIa', loe: 'C', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 8') }, followUp: 'Chưa can thiệp, theo ESC/EACTS 2025: siêu âm mỗi năm khi hẹp có ý nghĩa lâm sàng, mỗi 2–3 năm khi hẹp vừa.' },
    { id: 'ms-exercise', condition: 'MVA > 1,5 cm² nhưng có triệu chứng khi gắng sức', accAha: { text: 'Cân nhắc nong van nếu gắng sức chứng minh hẹp có ý nghĩa huyết động (chênh áp trung bình > 15 mmHg).', cls: 'IIb', source: pending('acc-aha-vhd-2020') }, esc: { text: 'Có thể cân nhắc nong van khi triệu chứng không có nguyên nhân khác và giải phẫu thuận lợi.', cls: 'IIb', source: checked('esc-eacts-vhd-2025', 'mục 10.2.3') } },
  ],
  actions: [{
    id: 'ms-check', title: 'Trước khi chuyển nong van hai lá', source: checked('acc-aha-vhd-2020'), intro: 'Các điều kiện siêu âm phải trả lời được.',
    checklist: [{ text: 'MVA bằng planimetry (2D hoặc 3D)', measurement: 'mvaPlan' }, { text: 'MVA theo PHT để đối chiếu', measurement: 'mva' }, { text: 'Chênh áp trung bình', measurement: 'mvMg' }, { text: 'Nhịp tim lúc đo', measurement: 'hr' }, { text: 'Điểm Wilkins, ghi từng mục' }, { text: 'Vôi mép van: không, một mép, hai mép' }, { text: 'Mức độ hở hai lá kèm theo' }, { text: 'TEE: không có huyết khối LA/LAA' }, { text: 'sPAP', measurement: 'spap' }],
    flow: [
      { when: 'Wilkins ≤ 8, hở hai lá dưới mức vừa, không huyết khối', then: 'Thuận lợi cho nong van', tone: 'go' },
      { when: 'Có huyết khối LA hoặc LAA', then: 'Hoãn, chống đông, TEE lại', tone: 'stop' },
      { when: 'Vôi nặng hoặc vôi cả hai mép van, hoặc hở hai lá từ mức vừa', then: 'Chống chỉ định nong van: hội chẩn phẫu thuật', tone: 'stop' },
      { when: 'Wilkins 9–11, các điều kiện khác thuận lợi', then: 'Quyết định từng ca tại trung tâm nhiều kinh nghiệm', tone: 'watch' },
    ],
  }],
  pitfalls: [
    { id: 'ms-plani', kind: 'pitfall', title: 'Planimetry không đúng bờ tự do', why: 'Van hình phễu: cắt cao hơn bờ tự do 5 mm thì diện tích đã lớn hơn nhiều.', correct: { visual: { kind: 'sector', view: 'psax-mv', variant: { mitralDoming: true }, phase: 0.5, tweak: { slide: [0, 0.15, 0] } }, caption: 'Mặt cắt qua bờ tự do: lỗ van nhỏ nhất.' }, wrong: { visual: { kind: 'sector', view: 'psax-mv', variant: { mitralDoming: true }, phase: 0.5, tweak: { slide: [0, -0.75, 0] } }, caption: 'Cắt gần vòng van: lỗ van lớn giả.' }, fix: ['Quét chậm từ đáy về mỏm, dừng ở lỗ nhỏ nhất', 'Dùng 3D để canh mặt phẳng', 'Giảm gain: gain cao làm lỗ van nhỏ giả'] },
    { id: 'ms-pht-short', kind: 'pitfall', title: 'PHT ngắn giả khi có hở van ĐMC nặng', pairLabels: ['Hẹp hai lá đơn thuần', 'Kèm hở van ĐMC nặng'], why: 'Máu hở từ ĐMC làm áp lực LV tâm trương tăng nhanh, chênh áp nhĩ–thất mất sớm. PHT ngắn lại dù van vẫn hẹp khít.', correct: { visual: { kind: 'spectral', trace: 'cw-mitral', amps: { ms: 2.1, msPht: 220 } }, caption: 'Hẹp khít đơn thuần: dốc thoải, PHT 220 ms, MVA khoảng 1,0 cm².' }, wrong: { visual: { kind: 'spectral', trace: 'cw-mitral', amps: { ms: 2.1, msPht: 110 } }, caption: 'Cùng van hẹp nhưng có hở van ĐMC nặng: PHT 110 ms, MVA tính ra 2,0 cm².' }, fix: ['Có hở van ĐMC từ mức vừa: dùng planimetry', 'LV dày, kém giãn cũng làm PHT ngắn', 'Ngay sau nong van: không dùng PHT'], impact: 'MVA có thể bị ghi gấp đôi thực tế.' },
    { id: 'ms-hr', kind: 'pearl', title: 'Chênh áp không kèm nhịp tim là số đo thiếu', why: 'Nhịp nhanh rút ngắn tâm trương nên chênh áp tăng dù diện tích van không đổi. Cùng một bệnh nhân có thể 6 mmHg ở 65 l/ph và 14 mmHg ở 110 l/ph.', fix: ['Ghi "chênh áp trung bình … mmHg ở … l/ph"', 'So sánh giữa các lần khám ở nhịp tim gần nhau', 'Nhập nhịp tim vào máy tính: báo cáo tự ghi kèm'] },
  ],
  keywords: ['hẹp van hai lá', 'MS', 'MVA', 'PHT', 'Wilkins', 'nong van', 'PMC', 'PMBC', 'hậu thấp', 'planimetry', 'vôi vòng van'],
};
