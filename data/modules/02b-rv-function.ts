import type { EchoModule } from '@/lib/types';
import { checked, pending } from './_helpers';

export const rvFunction: EchoModule = {
  slug: 'rv-function', group: 2, completeness: 'full',
  title: { vi: 'Thất phải: TAPSE, S′, FAC, strain', en: 'Right ventricular size and function' },
  summary: 'Không một chỉ số đơn lẻ nào đủ cho RV. Ghép ít nhất hai chỉ số chức năng với kích thước và sPAP.',
  stage: { view: 'a4c' }, views: ['a4c', 'psax-pm', 'sc-4c', 'sc-ivc', 'psax-av'],
  sections: [
    {
      id: 'rv-how', title: 'Cách đo',
      blocks: [
        {
          type: 'steps', items: [
            { title: 'A4C hướng RV', view: 'a4c', body: 'Dịch đầu dò ra ngoài một chút sao cho RV rộng nhất nhưng mỏm LV vẫn ở giữa quạt. Đo đường kính đáy ở một phần ba dưới, cuối tâm trương.' },
            { title: 'TAPSE và S′', view: 'a4c', body: 'M-mode và TDI qua vòng van ba lá phía thành tự do, chùm tia dọc theo hướng dịch chuyển.' },
            { title: 'FAC', view: 'a4c', body: 'Vẽ viền dưới bè cơ, gồm cả dải điều hoà, ở ED và ES.' },
            { title: 'Hình dạng vách', view: 'psax-pm', body: 'Dẹt tâm thu gợi ý quá tải áp lực, dẹt tâm trương gợi ý quá tải thể tích.' },
            { title: 'Thành RV và IVC', view: 'sc-4c', body: 'Đo bề dày thành tự do cuối tâm trương, loại mỡ và bè cơ. Sau đó xoay lấy IVC.' },
          ],
        },
        { type: 'formula', name: 'sPAP', expr: '4 × TR Vmax² + RAP', note: 'Chỉ dùng khi không có hẹp đường ra RV/van ĐMP.', source: checked('ase-right-heart-2025', 'Bảng 4') },
      ],
    },
    {
      id: 'rap', title: 'Ước tính áp lực nhĩ phải',
      blocks: [
        { type: 'bullets', items: ['IVC ≤ 21 mm và xẹp > 50% → 3 mmHg (0–5)', 'Hai tiêu chí không thống nhất → 8 mmHg (5–10)', 'IVC > 21 mm và xẹp < 50% → 15 mmHg (10–20)'] },
        { type: 'callout', body: 'IVC > 25 mm, xẹp < 50%, tĩnh mạch gan giãn và có cản âm tự nhiên hoặc dòng ngược gợi ý RAP rất cao (khoảng 20 mmHg).', source: checked('ase-right-heart-2025') },
      ],
    },
  ],
  cutoffs: [
    { id: 'rv-basal', parameter: { vi: 'Đường kính đáy RV', en: 'RV basal diameter' }, unit: 'mm', direction: 'high', limits: { all: [41, 44, 49] }, source: checked('ase-right-heart-2025') },
    { id: 'rv-wall', parameter: { vi: 'Bề dày thành tự do RV', en: 'RV free-wall thickness' }, unit: 'mm', direction: 'high', limits: { all: [5, 9] }, source: checked('ase-right-heart-2025') },
    { id: 'tapse', parameter: { vi: 'TAPSE', en: 'TAPSE' }, unit: 'mm', direction: 'low', limits: { all: [17, 10.5] }, bands: [{ level: 'normal', text: '≥ 17' }, { level: 'mild-moderate', text: '11–16' }, { level: 'severe', text: '≤ 10' }], measurement: 'tapse', source: checked('ase-right-heart-2025'), note: 'Mốc nhẹ/vừa ở giữa chưa thống nhất giữa các nguồn thứ cấp.' },
    { id: 'sprime', parameter: { vi: 'S′ (TDI xung)', en: 'RV S′' }, unit: 'cm/s', direction: 'low', limits: { all: [9.5, 5.05] }, bands: [{ level: 'normal', text: '≥ 9,5' }, { level: 'mild-moderate', text: '5,1–9,4' }, { level: 'severe', text: '≤ 5,0' }], measurement: 'sPrime', source: checked('ase-right-heart-2025') },
    { id: 'fac', parameter: { vi: 'FAC', en: 'Fractional area change' }, unit: '%', direction: 'low', limits: { all: [35, 22.5] }, bands: [{ level: 'normal', text: '≥ 35' }, { level: 'mild-moderate', text: '23–34' }, { level: 'severe', text: '≤ 22' }], measurement: 'fac', source: checked('ase-right-heart-2025') },
    { id: 'rvfws', parameter: { vi: 'Strain thành tự do RV', en: 'RV free-wall strain' }, unit: '%', direction: 'high', limits: { all: [-20, -11] }, measurement: 'rvfws', source: checked('ase-right-heart-2025'), note: 'Đồng thuận strain 2025 dùng −20% ở nam, −21% ở nữ.' },
    { id: 'tapse-pasp', parameter: { vi: 'TAPSE/sPAP', en: 'RV–PA coupling' }, unit: 'mm/mmHg', direction: 'low', limits: { all: [0.55] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Mất ghép RV–PA' }], measurement: 'tapsePasp', source: pending('esc-ph-2022'), note: 'ASE 2025 nêu khoảng bình thường 0,5–0,7.' },
    { id: 'ra-vol', parameter: { vi: 'RAVI', en: 'Indexed RA volume' }, unit: 'mL/m²', direction: 'high', indexed: true, limits: { all: [30, 41] }, source: checked('ase-right-heart-2025') },
  ],
  calculators: ['rv'],
  comparisons: [
    { id: 'rv-severity', topic: 'Phân độ giảm chức năng RV', verdict: 'partial', ase: { text: 'Bản 2025 lần đầu chia độ nặng cho TAPSE, S′, FAC và strain.', source: checked('ase-right-heart-2025') }, eacvi: { text: 'Vẫn dựa trên ngưỡng bình thường/bất thường của tài liệu chung 2015.', source: checked('ase-eacvi-chamber-2015', 'Bảng 10') }, takeaway: 'Các chỉ số có thể cho độ nặng khác nhau ở cùng bệnh nhân. Ghi từng chỉ số, rồi mới kết luận chung.' },
    { id: 'rv-strain', topic: 'Strain RV', verdict: 'same', ase: { text: 'Ưu tiên strain thành tự do; bình thường khi âm hơn −20%.', source: checked('ase-eacvi-strain-2025') }, eacvi: { text: 'Đồng thuận chung 2025; kỹ thuật ROI theo chuẩn EACVI 2018.', source: checked('eacvi-strain-2018') }, takeaway: 'Ghi rõ strain "thành tự do" hay "toàn bộ RV" vì hai số khác nhau.' },
    { id: 'rv-pap', topic: 'Kết luận về áp lực phổi', verdict: 'differs', ase: { text: 'Báo cáo sPAP ước tính kèm RAP; sPAP bình thường khoảng ≤ 34 mmHg.', source: checked('ase-right-heart-2025') }, eacvi: { text: 'ESC/ERS: báo khả năng PH thấp/trung gian/cao theo TR Vmax và dấu hiệu phụ, không dựa vào con số sPAP.', source: checked('esc-ph-2022') }, takeaway: 'Ghi cả TR Vmax, sPAP lẫn mức khả năng PH.' },
  ],
  interventions: [
    { id: 'rv-ph', condition: 'Khả năng PH cao hoặc trung gian kèm yếu tố nguy cơ', esc: { text: 'Chuyển trung tâm tăng áp phổi, thông tim phải để xác định.', source: pending('esc-ph-2022') }, accAha: { text: 'Áp dụng cùng hướng: siêu âm chỉ sàng lọc, chẩn đoán xác định bằng thông tim phải.', source: checked('ase-right-heart-2025', 'Phần tăng áp phổi') }, actionId: 'rv-dysfunction' },
  ],
  actions: [
    {
      id: 'rv-dysfunction', title: 'RV giãn hoặc giảm chức năng: tìm nguyên nhân', source: pending('ase-right-heart-2025'),
      intro: 'Trả lời bốn câu hỏi: quá tải áp lực, quá tải thể tích, bệnh cơ RV, hay hậu quả của tim trái?',
      checklist: [
        { text: 'Có TR Vmax với phổ đầy đủ', measurement: 'trVmax' },
        { text: 'Có RAP từ IVC', measurement: 'rap' },
        { text: 'Có ít nhất hai chỉ số chức năng RV', measurement: 'tapse' },
        { text: 'Đã khảo sát vách liên nhĩ và tĩnh mạch phổi (shunt)' },
        { text: 'Đã đánh giá áp lực đổ đầy LV', measurement: 'eeAvg' },
      ],
      flow: [
        { when: 'Giãn cấp, thành RV mỏng, dấu McConnell', then: 'Nghĩ tới thuyên tắc phổi cấp, báo ngay', tone: 'stop' },
        { when: 'Thành RV ≥ 5 mm, vách dẹt tâm thu', then: 'Quá tải áp lực mạn: chuyển đường tăng áp phổi', tone: 'watch' },
        { when: 'Vách dẹt tâm trương, dòng qua PV tăng', then: 'Tìm ASD, bất thường hồi lưu tĩnh mạch phổi, TR nặng', tone: 'info' },
      ],
    },
  ],
  pitfalls: [
    {
      id: 'rv-focus', kind: 'pitfall', title: 'Đo RV trên A4C thường quy', why: 'Chỉ cần xoay nhẹ là đường kính RV đổi nhiều; A4C chuẩn cho LV thường cắt RV không qua chỗ rộng nhất.',
      correct: { visual: { kind: 'sector', view: 'a4c', tweak: { slide: [-0.9, 0, 0] } }, caption: 'A4C hướng RV: thấy hết thành tự do.' },
      wrong: { visual: { kind: 'sector', view: 'a4c', tweak: { rotateDeg: 24, slide: [0.7, 0, 0] } }, caption: 'RV bị cắt hụt, trông nhỏ giả.' },
      fix: ['Dịch ra ngoài, giữ mỏm LV ở giữa quạt', 'Ghi "RV-focused" trên ảnh để lần sau lặp lại'],
    },
    {
      id: 'tr-incomplete', kind: 'pitfall', title: 'Đo TR Vmax trên phổ không đầy đủ', why: 'Bờ phổ mờ hoặc chỉ thấy một phần làm Vmax thấp giả; ngược lại, đo vào phần "râu" làm cao giả.',
      correct: { visual: { kind: 'spectral', trace: 'cw-tr' }, caption: 'Bờ phổ liên tục, đỉnh tròn rõ.' },
      wrong: { visual: { kind: 'spectral', trace: 'cw-tr', flaw: 'incomplete' }, caption: 'Không có bờ phổ: không được đo.' },
      fix: ['Thử ít nhất ba cửa sổ: PSAX-AV, A4C hướng RV, dưới sườn', 'Bơm nước muối lắc nếu tín hiệu yếu', 'Không đo được thì ghi "không đo được", không ghi "không có PH"'], impact: 'Sai 0,3 m/s ở mức 3 m/s làm sPAP sai khoảng 7–8 mmHg.',
    },
    { id: 'tapse-pearl', kind: 'pearl', title: 'TAPSE đánh lừa khi nào?', why: 'TAPSE chỉ đo một điểm và phụ thuộc chuyển động toàn tim: thấp giả sau mổ tim, cao giả khi hở ba lá nặng.', fix: ['Sau phẫu thuật tim: tin FAC, 3D RVEF hoặc strain hơn', 'Hở ba lá nặng: TAPSE bình thường không loại trừ RV yếu'] },
  ],
  keywords: ['RV', 'TAPSE', 'FAC', 'S prime', 'sPAP', 'PASP', 'RAP', 'IVC', 'thất phải', 'coupling'],
};
