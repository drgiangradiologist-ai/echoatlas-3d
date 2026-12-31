import type { EchoModule } from '@/lib/types';
import { checked, mildModSev, pending } from './_helpers';

export const aorticRegurgitation: EchoModule = {
  slug: 'aortic-regurgitation', group: 3, completeness: 'full',
  title: { vi: 'Hở van động mạch chủ', en: 'Aortic regurgitation' },
  summary: 'Không chấm độ hở bằng chiều dài dòng màu. Ghép vena contracta, PISA, PHT và dòng đảo ngược ĐMC xuống, rồi đọc kích thước LV để biết đã tới lúc can thiệp chưa.',
  stage: { view: 'a5c', color: 'ar', mode: 'color', spectral: { a5c: ['cw-ar'], a3c: ['cw-ar'], ssn: ['pw-dao'] } },
  views: ['a5c', 'plax', 'psax-av', 'a3c', 'ssn'],
  sections: [
    {
      id: 'ar-mechanism', title: 'Tìm cơ chế trước khi đo', blocks: [
        { type: 'bullets', items: [
          'Lá van: hai lá bẩm sinh, thấp tim, thủng do viêm nội tâm mạc, sa lá van',
          'Gốc ĐMC: giãn vòng van, xoang Valsalva hoặc chỗ nối xoang–ống làm các lá van không áp được vào nhau',
          'Hở trung tâm thường do giãn gốc; hở lệch tâm thường do sa hoặc co rút một lá',
          'Đo ĐMC ở bốn mức: vòng van, xoang Valsalva, chỗ nối xoang–ống, ĐMC lên. Hở nhẹ nhưng ĐMC giãn vẫn có thể cần mổ',
        ] },
        { type: 'callout', body: 'Hở cấp (bóc tách, viêm nội tâm mạc, chấn thương): LV chưa giãn, PHT rất ngắn, van hai lá đóng sớm (thấy rõ nhất trên M-mode). Tiếng thổi có thể nhỏ. Đây là cấp cứu, không chờ đủ thông số định lượng.', source: checked('ase-regurg-2017', 'Phần hở van ĐMC, mục nguyên nhân') },
      ],
    },
    {
      id: 'ar-how', title: 'Trình tự đo', blocks: [
        { type: 'steps', items: [
          { title: 'Vena contracta', view: 'plax', body: 'PLAX phóng to, Nyquist 50–70 cm/s. Đo chỗ hẹp nhất của dòng hở ngay dưới lá van, không đo ở giữa LVOT nơi dòng đã loe ra.' },
          { title: 'PISA', view: 'a5c', body: 'Vùng hội tụ nằm ở phía ĐMC. Phóng to A5C, A3C hoặc cạnh ức phải, dời đường nền theo hướng dòng hở, đo bán kính đầu tâm trương. Khó đo khi van vôi hoá.' },
          { title: 'PHT', view: 'a5c', body: 'CW song song dòng hở, chỉnh gain để thấy trọn đường dốc từ đầu tới cuối tâm trương. Phổ nhạt hoặc đứt đoạn thì không đo.' },
          { title: 'ĐMC xuống', view: 'ssn', body: 'PW ở ĐMC xuống ngay dưới chỗ xuất phát động mạch dưới đòn trái, lọc thành thấp. Tìm dòng đảo kéo dài hết tâm trương và đo vận tốc cuối tâm trương.' },
          { title: 'Hậu quả lên LV', view: 'plax', body: 'LVIDs, LVESDi, LVESVi và LVEF. Dùng cùng một phương pháp ở mọi lần theo dõi, vì quyết định mổ dựa vào thay đổi của các số này.' },
        ] },
        { type: 'formula', name: 'Thể tích và phân suất hở', expr: 'EROA × VTI AR;  RF = thể tích hở / SV qua LVOT', note: 'LVOT đã chứa cả phần máu hở nên là mẫu số. Khi thể tích hở lớn hơn SV qua LVOT, một trong hai số đo đã sai.', source: checked('ase-regurg-2017', 'Phương pháp thể tích') },
      ],
    },
    {
      id: 'ar-conflict', title: 'Khi các thông số lệch nhau', blocks: [
        { type: 'bullets', items: [
          'PHT ngắn nhưng vena contracta nhỏ: nghĩ tới áp lực cuối tâm trương LV cao vì lý do khác, hoặc hở cấp',
          'PHT dài nhưng LV giãn, vena contracta rộng: hở nặng mạn đã thích nghi. PHT dài không loại trừ hở nặng',
          'ĐMC xuống đảo dòng hết tâm trương nhưng hở nhẹ: ĐMC cứng ở người cao tuổi, rò động–tĩnh mạch, còn ống động mạch',
          'Vẫn lệch sau khi đo lại: CMR đo phân suất hở; ngưỡng của CMR khác siêu âm, không dùng lẫn',
        ] },
      ],
    },
  ],
  cutoffs: [
    { id: 'ar-vc', parameter: { vi: 'Vena contracta', en: 'Vena contracta' }, unit: 'cm', direction: 'high', limits: { all: [0.295, 0.6] }, bands: mildModSev('< 0,3', '0,3–0,6', '> 0,6'), measurement: 'arVc', source: checked('ase-regurg-2017') },
    { id: 'ar-width', parameter: { vi: 'Bề rộng dòng hở / LVOT', en: 'Jet width / LVOT' }, unit: '%', direction: 'high', strict: true, limits: { all: [25, 65] }, bands: mildModSev('< 25', '25–64', '≥ 65'), source: checked('ase-regurg-2017'), note: 'Chỉ dùng cho dòng trung tâm.' },
    { id: 'ar-pht', parameter: { vi: 'PHT', en: 'Pressure half-time' }, unit: 'ms', direction: 'low', limits: { all: [500.01, 200] }, bands: mildModSev('> 500', '200–500', '< 200'), measurement: 'arPht', source: checked('ase-regurg-2017'), note: 'Phụ thuộc độ giãn nở của LV và ĐMC.' },
    { id: 'ar-eroa', parameter: { vi: 'EROA', en: 'EROA' }, unit: 'cm²', direction: 'high', strict: true, limits: { all: [0.1, 0.3] }, bands: mildModSev('< 0,10', '0,10–0,29', '≥ 0,30'), measurement: 'arEroa', source: checked('ase-regurg-2017'), note: 'Trong nhóm vừa, 0,20–0,29 cm² là vừa–nặng.' },
    { id: 'ar-rvol', parameter: { vi: 'Thể tích hở', en: 'Regurgitant volume' }, unit: 'mL', direction: 'high', strict: true, limits: { all: [30, 60] }, bands: mildModSev('< 30', '30–59', '≥ 60'), measurement: 'arRvol', source: checked('ase-regurg-2017'), note: 'Trong nhóm vừa, 45–59 mL là vừa–nặng.' },
    { id: 'ar-rf', parameter: { vi: 'Phân suất hở', en: 'Regurgitant fraction' }, unit: '%', direction: 'high', strict: true, limits: { all: [30, 50] }, bands: mildModSev('< 30', '30–49', '≥ 50'), measurement: 'arRf', source: checked('ase-regurg-2017') },
    { id: 'ar-dao', parameter: { vi: 'Dòng đảo cuối tâm trương, ĐMC xuống', en: 'End-diastolic reversal velocity' }, unit: 'cm/s', direction: 'high', strict: true, limits: { all: [20] }, bands: [{ level: 'normal', label: 'Không đặc hiệu' }, { level: 'severe', label: 'Ủng hộ hở nặng' }], measurement: 'aoEdv', source: checked('eacvi-regurg-2022') },
    { id: 'ar-lvesdi', parameter: { vi: 'LVESDi (mốc can thiệp)', en: 'Indexed LVESD' }, unit: 'mm/m²', direction: 'high', indexed: true, limits: { all: [22, 25] }, bands: [{ level: 'normal', label: 'Theo dõi' }, { level: 'borderline', label: 'Cân nhắc (IIb)' }, { level: 'abnormal', label: 'Mức I' }], measurement: 'lvesdi', source: checked('esc-eacts-vhd-2025') },
  ],
  calculators: ['ar', 'lv', 'bsa'],
  comparisons: [
    { id: 'ar-lv', topic: 'Mốc LV để can thiệp', verdict: 'differs', ase: { text: 'ACC/AHA 2020: LVEF ≤ 55% là mức I; LVESD > 50 mm hoặc > 25 mm/m² là IIa.', source: checked('acc-aha-vhd-2020') }, eacvi: { text: 'ESC/EACTS 2025: LVEF ≤ 50%, LVESD > 50 mm hoặc LVESDi > 25 mm/m² là mức I; IIb khi LVESDi > 22, LVESVi > 45 mL/m² hoặc LVEF ≤ 55%.', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 3') }, takeaway: 'Báo cáo phải có LVESDi và LVESVi, không chỉ LVEF.' },
    { id: 'ar-grade', topic: 'Số bậc phân độ', verdict: 'same', ase: { text: 'Ba độ chính; nhóm vừa tách thành nhẹ–vừa và vừa–nặng theo EROA, thể tích và phân suất hở.', source: checked('ase-regurg-2017') }, eacvi: { text: 'Cùng cách tách bốn mức khi có số định lượng.', source: pending('eacvi-regurg-2022') }, takeaway: 'Ghi EROA và thể tích hở bằng số. "Hở vừa" ở 32 mL và ở 57 mL cần lịch theo dõi khác nhau.' },
    { id: 'ar-descending', topic: 'Dòng đảo ngược ở ĐMC xuống', verdict: 'partial', ase: { text: 'Đảo ngược rõ, kéo dài hết tâm trương; không nhấn vào một con số vận tốc.', source: checked('acc-aha-vhd-2020') }, eacvi: { text: 'Đảo ngược hết tâm trương với vận tốc cuối tâm trương ≥ 20 cm/s.', source: checked('eacvi-regurg-2022') }, takeaway: 'Luôn đo vận tốc cuối tâm trương; ghi cả vị trí đặt cổng PW.' },
    { id: 'ar-aorta', topic: 'ĐMC lên giãn đi kèm', verdict: 'partial', ase: { text: 'Mổ van vì hở nặng và ĐMC lên ≥ 45 mm: cân nhắc thay ĐMC lên cùng lúc.', source: pending('acc-aha-vhd-2020') }, eacvi: { text: 'Mức IIa: thay gốc hoặc ĐMC lên cùng lúc khi đường kính ≥ 45 mm và nguy cơ mổ thấp.', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 3') }, takeaway: 'Đo ĐMC lên ở mọi ca hở van ĐMC. Không thấy rõ trên siêu âm thì đề nghị CT hoặc CMR.' },
  ],
  interventions: [
    { id: 'ar-sym', condition: 'Hở nặng có triệu chứng', accAha: { text: 'Phẫu thuật bất kể LVEF.', cls: 'I', source: pending('acc-aha-vhd-2020') }, esc: { text: 'Phẫu thuật bất kể chức năng LV.', cls: 'I', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 3') }, followUp: 'Không mổ được nhưng giải phẫu phù hợp: ESC/EACTS 2025 xếp TAVI mức IIb.', actionId: 'ar-check' },
    { id: 'ar-asym', condition: 'Hở nặng không triệu chứng, LV đạt mốc', accAha: { text: 'LVEF ≤ 55%.', cls: 'I', source: checked('acc-aha-vhd-2020') }, esc: { text: 'LVEF ≤ 50%, LVESD > 50 mm hoặc LVESDi > 25 mm/m² (nhất là khi BSA < 1,68 m²).', cls: 'I', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 3') }, actionId: 'ar-check' },
    { id: 'ar-early', condition: 'Hở nặng không triệu chứng, LV chưa đạt mốc mức I', accAha: { text: 'LVESD > 50 mm hoặc > 25 mm/m² với LVEF > 55%.', cls: 'IIa', source: checked('acc-aha-vhd-2020') }, esc: { text: 'LVESDi > 22 mm/m², LVESVi > 45 mL/m² hoặc LVEF ≤ 55%, nguy cơ mổ thấp.', cls: 'IIb', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 3') }, followUp: 'Chưa đạt mốc nào: ESC/EACTS 2025 khuyên theo dõi mỗi năm; mỗi 3–6 tháng khi gần mốc mổ, LV giãn dần hoặc LVEF giảm dần.', actionId: 'ar-check' },
    { id: 'ar-other', condition: 'Hở nặng, bệnh nhân mổ tim vì lý do khác', accAha: { text: 'Can thiệp van ĐMC cùng lúc.', cls: 'I', source: pending('acc-aha-vhd-2020') }, esc: { text: 'Can thiệp van ĐMC cùng lúc khi mổ bắc cầu hoặc mổ ĐMC lên.', cls: 'I', loe: 'C', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 3') }, followUp: 'Hở vừa trong cùng tình huống: cân nhắc theo tuổi và nguy cơ mổ lại.' },
  ],
  actions: [{
    id: 'ar-check', title: 'Hở van ĐMC nặng: đủ dữ liệu quyết định chưa?', source: checked('esc-eacts-vhd-2025'), intro: 'Kiểm tra các số đo quyết định thời điểm can thiệp.',
    checklist: [
      { text: 'Vena contracta', measurement: 'arVc' }, { text: 'EROA hoặc thể tích hở', measurement: 'arEroa' }, { text: 'Dòng đảo cuối tâm trương ở ĐMC xuống', measurement: 'aoEdv' },
      { text: 'LVIDs (LVESD)', measurement: 'lvids' }, { text: 'LVESDi', measurement: 'lvesdi' }, { text: 'LVESVi biplane', measurement: 'lvesvi' }, { text: 'LVEF', measurement: 'lvef' },
      { text: 'Đường kính ĐMC ở bốn mức' }, { text: 'Số lá van và cơ chế hở' },
    ],
    flow: [
      { when: 'Hở cấp hoặc nghi bóc tách ĐMC', then: 'Báo ngay bác sĩ điều trị, TEE hoặc CT khẩn, hội chẩn phẫu thuật', tone: 'stop' },
      { when: 'Hở nặng có triệu chứng', then: 'Chuyển phẫu thuật bất kể LVEF', tone: 'go' },
      { when: 'LVESDi > 25 mm/m² hoặc LVEF ≤ 50%', then: 'Mức I theo ESC/EACTS', tone: 'go' },
      { when: 'LVESDi 22–25, LVESVi > 45 hoặc LVEF 51–55%', then: 'LVEF ≤ 55% đã là mức I theo ACC/AHA; ESC xếp IIb. Đưa Heart Team', tone: 'watch' },
    ],
  }],
  pitfalls: [
    { id: 'ar-jet', kind: 'pitfall', title: 'Đo chiều rộng dòng hở quá xa lá van', why: 'Dòng hở loe ra nhanh trong LVOT; đo cách lá van hơn 1 cm sẽ ra số rộng giả.', correct: { visual: { kind: 'sector', view: 'plax', color: 'ar', phase: 0.5 }, caption: 'Đo ngay dưới lá van, nơi dòng hẹp nhất.' }, wrong: { visual: { kind: 'sector', view: 'a5c', color: 'ar', phase: 0.5 }, caption: 'Ở cửa sổ mỏm, độ phân giải bên kém làm dòng rộng giả.' }, fix: ['Phóng to PLAX', 'Nyquist 50–70 cm/s', 'Dòng lệch tâm: không dùng tỉ lệ bề rộng / LVOT'] },
    { id: 'ar-pht-trap', kind: 'pitfall', title: 'Đo PHT trên phổ không thấy trọn đường dốc', why: 'CW lệch dòng hoặc gain thấp làm mất bờ phổ. Đường kẻ khi đó là phỏng đoán.', correct: { visual: { kind: 'spectral', trace: 'cw-ar', amps: { ar: 4.4, arPht: 260 } }, caption: 'Bờ phổ rõ từ đầu tới cuối tâm trương: đo được PHT, ở đây khoảng 260 ms.' }, wrong: { visual: { kind: 'spectral', trace: 'cw-ar', flaw: 'low-gain', amps: { ar: 2.6, arPht: 700 } }, caption: 'Phổ nhạt, vận tốc đỉnh chỉ 2,6 m/s: chùm lệch dòng hở, PHT dài giả.' }, fix: ['Vận tốc đỉnh của AR thường trên 4 m/s; thấp hơn nhiều thì chỉnh lại hướng chùm', 'Thử A3C hoặc cạnh ức phải khi dòng lệch tâm'], impact: 'Hở nặng có thể bị đọc thành nhẹ.' },
    { id: 'ar-early-reversal', kind: 'pitfall', title: 'Nhầm đảo dòng ngắn đầu tâm trương với hở nặng', pairLabels: ['Đảo hết tâm trương', 'Chỉ đảo đầu tâm trương'], why: 'ĐMC xuống bình thường vẫn đảo dòng ngắn ngay sau khi van đóng. Hở nặng khi dòng đảo kéo dài hết tâm trương.', correct: { visual: { kind: 'spectral', trace: 'pw-dao', amps: { daoRev: 28 } }, caption: 'Đảo ngược hết tâm trương, cuối tâm trương 28 cm/s: ủng hộ hở nặng.' }, wrong: { visual: { kind: 'spectral', trace: 'pw-dao', amps: { daoRev: 0 } }, caption: 'Chỉ đảo ngắn đầu tâm trương: gặp ở người bình thường và hở nhẹ.' }, fix: ['Hạ lọc thành và thang vận tốc để thấy dòng chậm cuối tâm trương', 'Người cao tuổi ĐMC cứng: dòng đảo có thể kéo dài mà không hở nặng'] },
  ],
  keywords: ['hở van động mạch chủ', 'AR', 'PHT', 'vena contracta', 'LVESDi', 'PISA', 'EROA', 'đảo dòng', 'holodiastolic', 'bóc tách'],
};
