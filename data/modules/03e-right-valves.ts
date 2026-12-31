import type { EchoModule } from '@/lib/types';
import { checked, mildModSev, pending } from './_helpers';

const FIVE = (texts: [string, string, string, string, string]) => [
  { level: 'mild' as const, text: texts[0] }, { level: 'moderate' as const, text: texts[1] }, { level: 'severe' as const, text: texts[2] },
  { level: 'severe' as const, label: 'Rất nặng', text: texts[3] }, { level: 'severe' as const, label: 'Cực nặng', text: texts[4] },
];

export const rightValves: EchoModule = {
  slug: 'right-valves', group: 3, completeness: 'full',
  title: { vi: 'Van ba lá và van động mạch phổi', en: 'Tricuspid and pulmonic valves' },
  summary: 'Phân độ đủ hở ba lá và đo vòng van trong mọi ca có bệnh van tim trái. Can thiệp có lợi nhất khi thất phải còn bù.',
  stage: { view: 'a4c', color: 'tr', mode: 'color', variant: { rvScale: 1.14 }, variantLabel: 'Hở ba lá, buồng tim phải giãn', spectral: { 'sc-ivc': ['pw-hv'] } },
  views: ['a4c', 'psax-av', 'sc-4c', 'sc-ivc'],
  sections: [
    {
      id: 'tr-mechanism', title: 'Hở ba lá: tìm cơ chế', blocks: [
        { type: 'bullets', items: [
          'Thứ phát do nhĩ: rung nhĩ lâu năm, RA và vòng van giãn, RV gần bình thường, lá van ít bị kéo',
          'Thứ phát do thất: tăng áp phổi hoặc bệnh tim trái, RV giãn, lá van bị kéo xuống',
          'Do dây điện cực: dây chèn, dính hoặc làm thủng lá van. Dò theo dây từ RA qua van ở nhiều mặt cắt',
          'Nguyên phát: Ebstein, viêm nội tâm mạc, carcinoid, sa van, chấn thương do sinh thiết',
        ] },
      ],
    },
    {
      id: 'tr-how', title: 'Hở ba lá: trình tự đo', blocks: [
        { type: 'steps', items: [
          { title: 'Vòng van ba lá', view: 'a4c', body: 'A4C hướng RV, cuối tâm trương, từ mép trong tới mép trong ở chân lá van.' },
          { title: 'Vena contracta', view: 'a4c', body: 'Nyquist 50–60 cm/s. Đo ở hai mặt cắt vuông góc rồi lấy trung bình: lỗ hở ba lá thường hình elip.' },
          { title: 'PISA', view: 'a4c', body: 'Hạ đường nền về khoảng 28 cm/s theo hướng dòng hở, đo bán kính giữa tâm thu. Bán kính > 9 mm gợi ý hở nặng.' },
          { title: 'CW dòng hở', view: 'psax-av', body: 'Lấy từ nhiều cửa sổ. Phổ đậm, tam giác, đỉnh sớm: hở rất nặng, áp lực RA và RV cân bằng sớm.' },
          { title: 'Tĩnh mạch gan', view: 'sc-ivc', body: 'PW ở tĩnh mạch gan. Đảo ngược sóng S ủng hộ hở nặng; sóng S chỉ giảm thì không đặc hiệu.' },
        ] },
        { type: 'callout', body: 'Hở ba lá đổi nhiều theo lượng dịch và hô hấp. Đánh giá để quyết định can thiệp khi bệnh nhân đã được lợi tiểu tối ưu, và ghi điều đó trong báo cáo.', source: checked('esc-eacts-vhd-2025', 'mục 11.2') },
      ],
    },
    {
      id: 'pv-how', title: 'Van động mạch phổi', blocks: [
        { type: 'steps', items: [
          { title: 'Hẹp van', view: 'psax-av', body: 'CW qua van ĐMP ở PSAX hoặc dưới sườn. Dùng PW dò từng mức để tách hẹp dưới van, tại van và trên van.' },
          { title: 'Hở van', view: 'psax-av', body: 'Dòng hở nặng rộng, ngắn, gần như dòng tầng nên dễ bỏ sót. CW thấy phổ dốc đứng, chấm dứt trước cuối tâm trương.' },
          { title: 'Hậu quả lên RV', view: 'a4c', body: 'Kích thước RV, TAPSE, FAC. Hở van ĐMP nặng sau mổ Fallot: theo dõi thể tích RV bằng CMR.' },
        ] },
        { type: 'formula', name: 'Chỉ số PR', expr: 'thời gian dòng hở / thời gian tâm trương', note: 'Dưới 0,77 gợi ý hở đáng kể. Áp lực cuối tâm trương RV cao cũng làm chỉ số giảm.', source: checked('ase-regurg-2017') },
        { type: 'callout', body: 'Có hẹp van hoặc phễu ĐMP: sPAP không bằng áp lực tâm thu RV tính từ TR Vmax. Phải trừ chênh áp qua chỗ hẹp.', source: checked('ase-eae-stenosis-2009', 'Phần hẹp van ĐMP') },
      ],
    },
  ],
  cutoffs: [
    { id: 'tr-vc', parameter: { vi: 'TR: vena contracta', en: 'TR vena contracta' }, unit: 'cm', direction: 'high', strict: true, limits: { all: [0.3, 0.7, 1.4, 2.1] }, bands: FIVE(['< 0,3', '0,3–0,69', '0,7–1,3', '1,4–2,0', '≥ 2,1']), measurement: 'trVc', source: checked('eacvi-regurg-2022'), note: 'Trung bình hai mặt cắt vuông góc. Khung ba độ của ASE dừng ở "nặng" (≥ 0,7).' },
    { id: 'tr-eroa', parameter: { vi: 'TR: EROA', en: 'TR EROA' }, unit: 'cm²', direction: 'high', strict: true, limits: { all: [0.2, 0.4, 0.6, 0.8] }, bands: FIVE(['< 0,20', '0,20–0,39', '0,40–0,59', '0,60–0,79', '≥ 0,80']), measurement: 'trEroa', source: checked('eacvi-regurg-2022') },
    { id: 'tr-rvol', parameter: { vi: 'TR: thể tích hở', en: 'TR regurgitant volume' }, unit: 'mL', direction: 'high', strict: true, limits: { all: [30, 45, 60, 75] }, bands: FIVE(['< 30', '30–44', '45–59', '60–74', '≥ 75']), measurement: 'trRvol', source: pending('eacvi-regurg-2022'), note: 'Các mốc từ 45 mL đã khớp nguồn tra cứu; mốc 30 mL chưa.' },
    { id: 'tr-ann', parameter: { vi: 'Vòng van ba lá', en: 'Tricuspid annulus' }, unit: 'mm', direction: 'high', strict: true, limits: { all: [40] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Giãn' }], measurement: 'tvAnn', source: checked('esc-eacts-vhd-2025', 'mục 11.4.1.2') },
    { id: 'tr-anni', parameter: { vi: 'Vòng van ba lá theo BSA', en: 'Indexed annulus' }, unit: 'mm/m²', direction: 'high', indexed: true, limits: { all: [21] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Giãn' }], measurement: 'tvAnnI', source: checked('esc-eacts-vhd-2025', 'mục 11.4.1.2') },
    { id: 'ps-vmax', parameter: { vi: 'Hẹp van ĐMP: Vmax', en: 'PS peak velocity' }, unit: 'm/s', direction: 'high', limits: { all: [2.99, 4] }, bands: mildModSev('< 3', '3–4', '> 4'), source: checked('ase-eae-stenosis-2009'), note: 'Tương ứng chênh áp tối đa < 36, 36–64 và > 64 mmHg. RV suy làm số này thấp giả.' },
    { id: 'pr-pht', parameter: { vi: 'Hở van ĐMP: PHT', en: 'PR pressure half-time' }, unit: 'ms', direction: 'low', limits: { all: [100] }, bands: [{ level: 'normal', label: 'Không gợi ý nặng' }, { level: 'severe', label: 'Gợi ý hở đáng kể' }], source: checked('ase-regurg-2017') },
  ],
  calculators: ['tr', 'rv', 'bsa'],
  comparisons: [
    { id: 'tr-grade', topic: 'Số bậc phân độ hở ba lá', verdict: 'differs', ase: { text: 'Ba độ: nhẹ, vừa, nặng (EROA ≥ 0,40 cm², thể tích hở ≥ 45 mL).', source: checked('ase-regurg-2017') }, eacvi: { text: 'Thêm rất nặng (massive, EROA 0,60–0,79) và cực nặng (torrential, ≥ 0,80 cm²).', source: checked('eacvi-regurg-2022') }, takeaway: 'Dùng năm bậc khi theo dõi trước và sau can thiệp qua da: giảm từ cực nặng xuống nặng đã là cải thiện, khung ba độ không thấy được.' },
    { id: 'tr-ttvi', topic: 'Can thiệp van ba lá qua da', verdict: 'differs', ase: { text: 'ACC/AHA 2020: chưa có khuyến cáo trong bộ dữ liệu này; tài liệu ra trước khi có các thử nghiệm chính.', source: pending('acc-aha-vhd-2020') }, eacvi: { text: 'ESC/EACTS 2025: IIa (mức chứng cứ A) cho hở nặng có triệu chứng, nguy cơ mổ cao, không có suy RV nặng hoặc tăng áp phổi trước mao mạch.', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 9') }, takeaway: 'Hở ba lá nặng ở người không mổ được nay là lý do chuyển trung tâm van tim, không chỉ tăng lợi tiểu.' },
    { id: 'tr-annulus', topic: 'Sửa van ba lá khi mổ van tim trái', verdict: 'partial', ase: { text: 'Hở nặng: mức I. Hở nhẹ hơn nhưng vòng van > 40 mm hoặc từng suy tim phải: IIa.', source: pending('acc-aha-vhd-2020') }, eacvi: { text: 'Hở nặng: khuyến cáo sửa. Hở vừa: nên cân nhắc. Hở nhẹ kèm vòng van ≥ 40 mm hoặc > 21 mm/m²: có thể cân nhắc sau khi xét kỹ nguy cơ, gồm nguy cơ phải đặt máy tạo nhịp.', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 9') }, takeaway: 'Mọi báo cáo trước mổ van tim trái phải có đường kính vòng van ba lá, kể cả khi hở nhẹ.' },
  ],
  interventions: [
    { id: 'tr-concomitant', condition: 'Hở nặng, đang mổ van tim trái', accAha: { text: 'Can thiệp van ba lá cùng lúc.', cls: 'I', source: checked('acc-aha-vhd-2020') }, esc: { text: 'Can thiệp van ba lá cùng lúc.', cls: 'I', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 9') }, actionId: 'tr-check' },
    { id: 'tr-mild', condition: 'Hở nhẹ–vừa kèm giãn vòng van, đang mổ van tim trái', accAha: { text: 'Cân nhắc khi vòng van > 40 mm hoặc có dấu hiệu suy tim phải trước đó.', cls: 'IIa', source: pending('acc-aha-vhd-2020') }, esc: { text: 'Hở vừa: sửa van cùng lúc, mức IIa. Hở nhẹ thứ phát kèm vòng van ≥ 40 mm hoặc > 21 mm/m²: mức IIb.', cls: 'IIa', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 9') } },
    { id: 'tr-isolated', condition: 'Hở nguyên phát nặng đơn độc, có triệu chứng suy tim phải', accAha: { text: 'Phẫu thuật để giảm triệu chứng và giảm nhập viện.', cls: 'IIa', source: checked('acc-aha-vhd-2020') }, esc: { text: 'Phẫu thuật khi không có suy RV nặng hoặc tăng áp phổi nặng.', cls: 'I', loe: 'C', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 9') }, followUp: 'Chưa có triệu chứng nhưng RV giãn hoặc giảm chức năng: ESC/EACTS 2025 xếp IIa, ACC/AHA 2020 xếp IIb. Hở thứ phát nặng có triệu chứng, không cần mổ van tim trái: ESC/EACTS 2025 xếp phẫu thuật IIa.', actionId: 'tr-check' },
    { id: 'tr-transcatheter', condition: 'Hở nặng có triệu chứng, nguy cơ mổ cao', esc: { text: 'Can thiệp qua da khi không có suy RV nặng hoặc tăng áp phổi trước mao mạch.', cls: 'IIa', loe: 'A', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 9') }, actionId: 'tr-check' },
  ],
  actions: [{
    id: 'tr-check', title: 'Hở ba lá nặng: đánh giá trước can thiệp', source: checked('esc-eacts-vhd-2025'), intro: 'Mục tiêu là can thiệp trước khi RV suy không hồi phục.',
    checklist: [{ text: 'Vena contracta ở hai mặt cắt', measurement: 'trVc' }, { text: 'EROA', measurement: 'trEroa' }, { text: 'Vòng van ba lá', measurement: 'tvAnn' }, { text: 'TAPSE', measurement: 'tapse' }, { text: 'S′ hoặc FAC', measurement: 'sPrime' }, { text: 'sPAP (có thể thấp giả khi hở rất nặng)', measurement: 'spap' }, { text: 'Cơ chế: vòng van, lá van, dây điện cực' }, { text: 'Đã lợi tiểu tối ưu trước khi đo' }, { text: 'Chức năng gan, thận' }],
    flow: [
      { when: 'Nặng + triệu chứng, RV còn tốt, mổ được', then: 'Heart Team: phẫu thuật', tone: 'go' },
      { when: 'Nặng + triệu chứng, nguy cơ mổ cao, RV chưa suy nặng', then: 'Heart Team: can thiệp qua da (ESC IIa)', tone: 'go' },
      { when: 'Do dây điện cực', then: 'Hội chẩn điện sinh lý về rút hoặc đặt lại dây trước khi can thiệp van', tone: 'watch' },
      { when: 'RV suy nặng hoặc tăng áp phổi trước mao mạch nặng', then: 'Thận trọng, đo thông tim phải trước', tone: 'stop' },
    ],
  }],
  pitfalls: [
    { id: 'tr-massive', kind: 'pitfall', title: 'sPAP thấp giả khi hở ba lá rất nặng', pairLabels: ['Phổ dùng được', 'Phổ không dùng được'], why: 'RA và RV gần như thông nhau, chênh áp RV–RA thấp và mất sớm. Bernoulli cho số thấp dù áp lực phổi có thể cao.', correct: { visual: { kind: 'spectral', trace: 'cw-tr', amps: { tr: 3.2 } }, caption: 'Phổ hình parabol: dùng được công thức Bernoulli.' }, wrong: { visual: { kind: 'spectral', trace: 'cw-tr', amps: { tr: 2, trEarly: 1 } }, caption: 'Phổ tam giác, đỉnh sớm, vận tốc thấp: sPAP tính ra không đáng tin.' }, fix: ['Không kết luận "áp lực phổi bình thường"', 'Thông tim phải khi cần quyết định can thiệp'], impact: 'sPAP có thể bị ghi thấp hơn thật hàng chục mmHg.' },
    { id: 'tr-laminar', kind: 'pitfall', title: 'Hở cực nặng mà dòng màu nhạt', pairLabels: ['Lỗ hở nhỏ', 'Lỗ hở rất rộng'], why: 'Lỗ hở rất rộng làm dòng chảy gần như dòng tầng, vận tốc thấp, không có khảm màu. Mắt quen tìm dòng khảm nên bỏ sót.', correct: { visual: { kind: 'sector', view: 'a4c', color: 'tr', phase: 0.18, variant: { rvScale: 1.14 } }, caption: 'Hở qua lỗ nhỏ: dòng nhanh, khảm màu, dễ nhận ra.' }, wrong: { visual: { kind: 'sector', view: 'a4c', color: 'tr-wide', phase: 0.18, variant: { rvScale: 1.25 } }, caption: 'Hở qua lỗ rất rộng: màu gần đồng nhất, ít khảm, dễ tưởng là dòng bình thường.' }, fix: ['Nhìn 2D trước: lá van có áp được vào nhau không', 'RA, RV, IVC giãn mà "không thấy hở": xem lại phổ CW và tĩnh mạch gan'] },
    { id: 'ps-spap', kind: 'pitfall', title: 'TR Vmax cao do hẹp van ĐMP, không phải tăng áp phổi', why: 'TR Vmax đo áp lực tâm thu RV. Có hẹp đường ra RV thì áp lực này cao dù áp lực ĐMP bình thường hoặc thấp.', fix: ['TR Vmax cao: luôn bật màu và CW qua van ĐMP trước khi viết "tăng áp phổi"', 'sPAP = 4 × (TR Vmax)² + RAP − chênh áp qua van ĐMP'], impact: 'Có thể dẫn tới chẩn đoán và điều trị tăng áp phổi sai.' },
    { id: 'tr-hv', kind: 'pitfall', title: 'Coi sóng S giảm ở tĩnh mạch gan là hở nặng', pairLabels: ['S đảo ngược', 'S chỉ thấp'], why: 'Rung nhĩ, RV suy và áp lực RA cao đều làm sóng S giảm. Chỉ đảo ngược sóng S mới ủng hộ hở nặng.', correct: { visual: { kind: 'spectral', trace: 'pw-hv', amps: { hvS: 0.38 } }, caption: 'Sóng S đảo ngược, nằm trên đường nền: ủng hộ hở ba lá nặng.' }, wrong: { visual: { kind: 'spectral', trace: 'pw-hv', amps: { hvS: -0.12 } }, caption: 'Sóng S chỉ thấp, vẫn dưới đường nền: không đặc hiệu.' }, fix: ['Bật ECG để không nhầm sóng A với sóng S đảo', 'Đo khi thở nhẹ hoặc cuối thì thở ra'] },
  ],
  keywords: ['van ba lá', 'TR', 'van động mạch phổi', 'PS', 'PR', 'torrential', 'massive', 'vòng van', 'dây điện cực', 'Ebstein', 'TTVI', 'T-TEER'],
};
