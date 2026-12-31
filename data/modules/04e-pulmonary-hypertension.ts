import type { EchoModule } from '@/lib/types';
import { checked, pending } from './_helpers';

const PRESSURE = { rvScale: 1.18, septalFlatten: 0.6, rvWallExtra: 0.3, raScale: 1.2, ivcScale: 1.25 } as const;

export const pulmonaryHypertension: EchoModule = {
  slug: 'pulmonary-hypertension', group: 4, completeness: 'full',
  title: { vi: 'Tăng áp phổi', en: 'Pulmonary hypertension' },
  summary: 'Siêu âm cho khả năng, không cho chẩn đoán: TR Vmax cộng dấu hiệu từ ít nhất hai nhóm.',
  stage: { view: 'psax-pm', variant: PRESSURE, variantLabel: 'Quá tải áp lực RV: thành RV dày, vách dẹt cả hai thì', spectral: { 'psax-av': ['pw-rvot', 'cw-pr', 'cw-tr'], a4c: ['cw-tr', 'tdi-rv'], 'sc-ivc': ['pw-hv'] }, amps: { tr: 4.1, rvotAt: 72, rvotNotch: 1, prEarly: 2.7, prEnd: 1.6, rvS: 8.5 } },
  views: ['psax-pm', 'a4c', 'psax-av', 'sc-ivc', 'plax'],
  sections: [
    {
      id: 'ph-how', title: 'Trình tự đo', blocks: [
        { type: 'steps', items: [
          { title: 'TR Vmax', view: 'a4c', body: 'Tìm phổ hở ba lá ở A4C, RV lệch, PSAX van ĐMC và dưới sườn. Lấy vận tốc cao nhất của phổ rõ viền. Phổ mờ: bơm nước muối lắc hoặc cản âm.' },
          { title: 'RV và LV đáy', view: 'a4c', body: 'Mặt cắt tập trung vào RV, cuối tâm trương. RV/LV đáy > 1,0 là RV giãn.' },
          { title: 'Vách liên thất', view: 'psax-pm', body: 'Chỉ số lệch tâm = đường kính song song vách / đường kính vuông góc vách. Đo cả cuối tâm thu và cuối tâm trương.' },
          { title: 'RVOT', view: 'psax-av', body: 'PW ngay dưới van ĐMP. Đo từ lúc bắt đầu tới đỉnh. Nhìn có khuyết giữa tâm thu không.' },
          { title: 'Hở van ĐMP', view: 'psax-av', body: 'CW: vận tốc đầu tâm trương ước lượng mPAP, vận tốc cuối tâm trương ước lượng áp lực ĐMP tâm trương.' },
          { title: 'Thân ĐMP', view: 'psax-av', body: 'Đường kính lớn hơn 25 mm hoặc lớn hơn gốc ĐMC.' },
          { title: 'IVC và RA', view: 'sc-ivc', body: 'IVC và độ xẹp để ước lượng RAP. Diện tích RA đo ở cuối tâm thu, A4C.' },
          { title: 'Tim trái', view: 'a4c', body: 'LAVI, E/e′, van hai lá, van ĐMC. Bệnh tim trái là nguyên nhân thường gặp nhất.' },
        ] },
        { type: 'formula', name: 'sPAP', expr: '4 × TR Vmax² + RAP', note: 'Không dùng khi có hẹp van hoặc phễu ĐMP: sPAP lúc đó thấp hơn áp lực RV.', source: checked('ase-right-heart-2025') },
      ],
    },
    {
      id: 'ph-groups', title: 'Ba nhóm dấu hiệu phụ', blocks: [
        { type: 'table', head: ['Nhóm', 'Dấu hiệu'], rows: [
          ['A – Thất', 'RV/LV đáy > 1,0; chỉ số lệch tâm > 1,1; TAPSE/sPAP < 0,55 mm/mmHg'],
          ['B – Động mạch phổi', 'RVOT AT < 105 ms hoặc khuyết giữa tâm thu; PR đầu tâm trương > 2,2 m/s; ĐMP > 25 mm hoặc lớn hơn gốc ĐMC'],
          ['C – IVC và RA', 'IVC > 21 mm và xẹp kém (< 50% khi hít mạnh); diện tích RA cuối tâm thu > 18 cm²'],
        ] },
        { type: 'callout', body: 'Cần dấu hiệu từ ít nhất HAI nhóm khác nhau. Ba dấu hiệu cùng nhóm A vẫn chỉ tính là một nhóm.', source: checked('esc-ph-2022') },
        { type: 'table', head: ['TR Vmax', 'Không đủ dấu hiệu phụ', 'Đủ dấu hiệu phụ'], rows: [
          ['≤ 2,8 m/s hoặc không đo được', 'Thấp', 'Trung gian'],
          ['2,9–3,4 m/s', 'Trung gian', 'Cao'],
          ['> 3,4 m/s', 'Cao', 'Cao'],
        ], source: checked('esc-ph-2022') },
      ],
    },
    {
      id: 'ph-cause', title: 'Đọc để đoán nhóm nguyên nhân', blocks: [
        { type: 'table', head: ['Gợi ý', 'Tim trái (nhóm 2)', 'Trước mao mạch'], rows: [
          ['Tim trái', 'LA giãn, LV dày hoặc giãn', 'Bình thường hoặc nhỏ'],
          ['E/e′', '> 14', '< 8'],
          ['Chức năng tâm trương', 'Thường từ độ II', 'Bình thường hoặc độ I'],
          ['RVOT AT', '—', '≤ 105 ms, có thể có khuyết giữa tâm thu'],
          ['Chỉ số lệch tâm LV', '< 1,2', '> 1,1, vách dẹt trong tâm thu'],
          ['Tim phải', 'Bình thường tới giai đoạn muộn', 'RV/LV > 1, RA ≥ 19 cm², thành RV dày'],
        ], source: checked('ase-right-heart-2025', 'Bảng 8') },
        { type: 'text', body: 'Tìm thêm shunt: thông liên nhĩ xoang tĩnh mạch, ống động mạch. RV giãn không giải thích được thì bơm nước muối lắc và khảo sát tĩnh mạch phổi.' },
      ],
    },
    {
      id: 'ph-follow', title: 'Theo dõi bệnh nhân PAH', blocks: [
        { type: 'text', body: 'ESC/ERS 2022 dùng ba tầng nguy cơ. Siêu âm đóng góp hai thông số và dịch màng ngoài tim.' },
        { type: 'table', head: ['Thông số', 'Thấp', 'Trung gian', 'Cao'], rows: [
          ['Diện tích RA (cm²)', '< 18', '18–26', '> 26'],
          ['TAPSE/sPAP (mm/mmHg)', '> 0,32', '0,19–0,32', '< 0,19'],
          ['Dịch màng ngoài tim', 'Không', 'Rất ít', 'Vừa hoặc nhiều'],
        ], source: checked('esc-ph-2022') },
      ],
    },
  ],
  cutoffs: [
    { id: 'ph-tr', parameter: { vi: 'TR Vmax', en: 'TR Vmax' }, unit: 'm/s', direction: 'high', limits: { all: [2.8, 3.4] }, bands: [{ level: 'normal', label: 'Khả năng thấp*' }, { level: 'borderline', label: 'Khả năng trung gian*', text: '2,9–3,4' }, { level: 'severe', label: 'Khả năng cao' }], measurement: 'trVmax', source: checked('esc-ph-2022'), note: '*Có dấu hiệu phụ từ ≥ 2 nhóm thì nâng lên một mức.' },
    { id: 'ph-rvlv', parameter: { vi: 'A: RV/LV đáy', en: 'RV/LV basal ratio' }, unit: '', direction: 'high', limits: { all: [1] }, measurement: 'rvlv', source: checked('esc-ph-2022') },
    { id: 'ph-ei', parameter: { vi: 'A: Chỉ số lệch tâm LV', en: 'LV eccentricity index' }, unit: '', direction: 'high', limits: { all: [1.1] }, measurement: 'lvEi', source: checked('esc-ph-2022'), note: 'Lấy giá trị lớn hơn giữa cuối tâm thu và cuối tâm trương.' },
    { id: 'ph-coupling', parameter: { vi: 'A: TAPSE/sPAP', en: 'TAPSE/PASP' }, unit: 'mm/mmHg', direction: 'low', limits: { all: [0.55] }, measurement: 'tapsePasp', source: checked('esc-ph-2022') },
    { id: 'ph-at', parameter: { vi: 'B: RVOT AT', en: 'RVOT acceleration time' }, unit: 'ms', direction: 'low', limits: { all: [105] }, measurement: 'rvotAt', source: checked('esc-ph-2022') },
    { id: 'ph-pr', parameter: { vi: 'B: PR đầu tâm trương', en: 'Early diastolic PR velocity' }, unit: 'm/s', direction: 'high', limits: { all: [2.2] }, measurement: 'prVel', source: checked('esc-ph-2022') },
    { id: 'ph-pa', parameter: { vi: 'B: Đường kính ĐMP', en: 'PA diameter' }, unit: 'mm', direction: 'high', limits: { all: [25] }, measurement: 'paD', source: checked('esc-ph-2022'), note: 'Hoặc lớn hơn gốc ĐMC.' },
    { id: 'ph-ivc', parameter: { vi: 'C: IVC (khi xẹp < 50%)', en: 'IVC diameter' }, unit: 'mm', direction: 'high', limits: { all: [21] }, measurement: 'ivcD', source: checked('esc-ph-2022') },
    { id: 'ph-ra', parameter: { vi: 'C: Diện tích RA', en: 'RA area' }, unit: 'cm²', direction: 'high', limits: { all: [18] }, measurement: 'raArea', source: checked('esc-ph-2022'), note: 'Đo cuối tâm thu.' },
    { id: 'ph-risk-tapse', parameter: { vi: 'TAPSE/sPAP khi theo dõi PAH', en: 'TAPSE/PASP risk tier in PAH' }, unit: 'mm/mmHg', direction: 'low', limits: { all: [0.3201, 0.19] }, bands: [{ level: 'normal', label: 'Nguy cơ thấp', text: '> 0,32' }, { level: 'moderate', label: 'Trung gian', text: '0,19–0,32' }, { level: 'severe', label: 'Nguy cơ cao' }], source: checked('esc-ph-2022'), note: 'Chỉ dùng cho người đã xác định PAH.' },
  ],
  calculators: ['ph', 'rv', 'diastolic'],
  comparisons: [
    { id: 'ph-def', topic: 'Định nghĩa huyết động', verdict: 'same', ase: { text: 'mPAP > 20 mmHg; PVR > 2 WU là bất thường.', source: checked('ase-right-heart-2025') }, eacvi: { text: 'mPAP > 20 mmHg; tiền mao mạch khi PAWP ≤ 15 mmHg và PVR > 2 WU.', source: checked('esc-ph-2022') }, takeaway: 'Bản cũ dùng ≥ 25 mmHg. Đọc hồ sơ cũ cần chú ý.' },
    { id: 'ph-report', topic: 'Cách báo cáo', verdict: 'partial', ase: { text: 'ASE 2025: báo sPAP kèm RAP ước lượng, cùng thông số RV và RVOT.', source: checked('ase-right-heart-2025') }, eacvi: { text: 'ESC/ERS 2022: báo khả năng PH dựa trên TR Vmax, không dựa trên sPAP, vì RAP ước lượng sai nhiều.', source: checked('esc-ph-2022') }, takeaway: 'Ghi cả hai: TR Vmax và khả năng PH trước, sPAP sau.' },
    { id: 'ph-tapse', topic: 'TAPSE/sPAP', verdict: 'partial', ase: { text: 'ASE 2025: người khoẻ khoảng 0,5–0,7 mm/mmHg.', source: checked('ase-right-heart-2025') }, eacvi: { text: 'ESC/ERS: < 0,55 là dấu hiệu phụ; mốc 0,32 và 0,19 để phân tầng PAH.', source: checked('esc-ph-2022') }, takeaway: '0,55 dùng để phát hiện, 0,32 dùng để tiên lượng. Đừng hoán đổi.' },
  ],
  interventions: [
    { id: 'ph-refer', condition: 'Khả năng cao, hoặc trung gian kèm yếu tố nguy cơ PAH hoặc CTEPH', esc: { text: 'Chuyển trung tâm tăng áp phổi, thông tim phải.', source: checked('esc-ph-2022') }, accAha: { text: 'ASE 2025: siêu âm để sàng lọc và định hướng; xác định bằng thông tim phải.', source: checked('ase-right-heart-2025', 'Phần tăng áp phổi') }, followUp: 'Dấu hiệu nặng (RV suy, tiến triển nhanh, ngất): chuyển khẩn.', actionId: 'ph-check' },
    { id: 'ph-cteph', condition: 'PH chưa rõ nguyên nhân', esc: { text: 'Xạ hình thông khí – tưới máu để tìm thuyên tắc phổi mạn.', cls: 'I', source: pending('esc-ph-2022') }, accAha: { text: 'Sau PE: đánh giá CTEPH khi còn khó thở sau ít nhất 3 tháng chống đông.', source: checked('acc-aha-pe-2026') }, actionId: 'ph-check' },
    { id: 'ph-lhd', condition: 'PH do bệnh tim trái', esc: { text: 'Tối ưu bệnh nền trước khi đánh giá bệnh mạch phổi.', cls: 'I', source: pending('esc-ph-2022') }, accAha: { text: 'Cùng hướng xử trí.', source: pending('acc-aha-hf-2022') } },
  ],
  actions: [{
    id: 'ph-check', title: 'Khả năng PH trung gian hoặc cao', source: checked('esc-ph-2022'), intro: 'Tìm nguyên nhân thường gặp nhất trước: bệnh tim trái và bệnh phổi.',
    checklist: [{ text: 'TR Vmax', measurement: 'trVmax' }, { text: 'Dấu hiệu nhóm A: RV/LV, chỉ số lệch tâm, TAPSE/sPAP', measurement: 'tapsePasp' }, { text: 'Dấu hiệu nhóm B: RVOT AT, PR, đường kính ĐMP', measurement: 'rvotAt' }, { text: 'Dấu hiệu nhóm C: IVC, diện tích RA', measurement: 'raArea' }, { text: 'LAVI', measurement: 'lavi' }, { text: 'E/e′', measurement: 'eeAvg' }, { text: 'Bệnh van tim trái, shunt' }, { text: 'Tiền sử thuyên tắc phổi, bệnh mô liên kết, bệnh gan, HIV' }],
    flow: [
      { when: 'RV suy, ngất, tiến triển nhanh', then: 'Chuyển khẩn trung tâm tăng áp phổi', tone: 'stop' },
      { when: 'Khả năng cao, tim trái bình thường', then: 'Chuyển trung tâm tăng áp phổi, thông tim phải', tone: 'go' },
      { when: 'LA giãn, E/e′ cao, bệnh van trái', then: 'Nghĩ nhóm 2: tối ưu tim trái trước', tone: 'info' },
      { when: 'Khả năng thấp, vẫn khó thở', then: 'Tìm nguyên nhân khác; có yếu tố nguy cơ thì siêu âm lại', tone: 'watch' },
    ],
  }],
  pitfalls: [
    { id: 'ph-d', kind: 'pitfall', title: 'Dấu chữ D giả do cắt chếch', pairLabels: ['Vách dẹt thật', 'Cắt chếch'], why: 'PSAX chếch làm LV bầu dục dù áp lực RV bình thường.', correct: { visual: { kind: 'sector', view: 'psax-pm', variant: PRESSURE, phase: 0.32 }, caption: 'Vách dẹt thật, RV giãn, LV hình chữ D.' }, wrong: { visual: { kind: 'sector', view: 'psax-pm', tweak: { tiltDeg: 24, slide: [0, 0.2, 0] }, phase: 0.32 }, caption: 'Tim bình thường cắt chếch: LV bầu dục, RV không giãn.' }, fix: ['Chỉnh cho LV tròn ở tim bình thường, thấy đủ hai cơ nhú', 'So với A4C: RV có giãn thật không'] },
    { id: 'ph-when', kind: 'pearl', title: 'Vách dẹt lúc nào?', pairLabels: ['Quá tải áp lực (cuối tâm thu)', 'Quá tải thể tích (cuối tâm thu)'], why: 'Dẹt ở tâm thu là quá tải áp lực. Chỉ dẹt ở tâm trương là quá tải thể tích, ví dụ thông liên nhĩ hoặc hở ba lá nặng.', correct: { visual: { kind: 'sector', view: 'psax-pm', variant: { rvScale: 1.22, septalFlatten: 0.95, flattenIn: 'systole' }, phase: 0.32 }, caption: 'Cuối tâm thu vách vẫn dẹt: áp lực RV cao.' }, wrong: { visual: { kind: 'sector', view: 'psax-pm', variant: { rvScale: 1.22, septalFlatten: 0.95, flattenIn: 'diastole' }, phase: 0.32 }, caption: 'Cuối tâm thu vách tròn lại: chỉ dẹt trong tâm trương.' }, fix: ['Dừng hình ở cả hai thì trước khi kết luận', 'Dẹt cả hai thì: quá tải phối hợp hoặc PH nặng'] },
    { id: 'ph-trace', kind: 'pitfall', title: 'Đo TR Vmax trên phổ mờ', why: 'Viền phổ không rõ thì chênh 0,3 m/s là bình thường, đủ để đổi mức khả năng.', fix: ['Chỉ đo khi thấy viền đầy đủ tới đỉnh', 'Không đo "râu" mờ ngoài viền', 'Không có phổ tốt: ghi "không đo được TR", không ghi "không có PH"'], impact: 'Không đo được TR không loại trừ PH: một phần người có PH không có phổ TR đủ tốt để đo.' },
    { id: 'ph-rvot', kind: 'pearl', title: 'RVOT AT là cứu cánh khi không có TR', pairLabels: ['AT bình thường', 'AT ngắn, có khuyết'], why: 'Phổ RVOT lấy được ở gần như mọi người. Có khuyết giữa tâm thu thì sức cản mạch phổi thường cao.', correct: { visual: { kind: 'spectral', trace: 'pw-rvot', amps: { rvotAt: 135 } }, caption: 'AT 135 ms, phổ vòm đều.' }, wrong: { visual: { kind: 'spectral', trace: 'pw-rvot', amps: { rvotAt: 70, rvotNotch: 1 } }, caption: 'AT 70 ms, có khuyết giữa tâm thu.' }, fix: ['Nhịp tim > 100 hoặc < 60 l/ph làm AT thay đổi: ghi nhịp tim', 'Đo ở giữa RVOT, không sát thành'] },
    { id: 'ph-severe-tr', kind: 'pitfall', title: 'Tin TR Vmax khi hở ba lá rất nặng', why: 'Khi van ba lá gần như không khép, áp lực RA và RV cân bằng nhanh. TR Vmax thấp dù áp lực phổi có thể cao.', fix: ['Phổ hình tam giác, đỉnh sớm: không dùng để tính sPAP', 'Dùng RVOT AT, vách và thông tim phải'] },
  ],
  keywords: ['tăng áp phổi', 'PH', 'PAH', 'TR Vmax', 'dấu chữ D', 'eccentricity', 'lệch tâm', 'RVOT AT', 'CTEPH', 'khuyết giữa tâm thu', 'sPAP'],
};
