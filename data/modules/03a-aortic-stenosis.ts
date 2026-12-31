import type { EchoModule } from '@/lib/types';
import { checked, mildModSev, pending } from './_helpers';

export const aorticStenosis: EchoModule = {
  slug: 'aortic-stenosis', group: 3, completeness: 'full',
  title: { vi: 'Hẹp van động mạch chủ', en: 'Aortic stenosis' },
  summary: 'Ba con số Vmax, chênh áp trung bình và AVA phải kể cùng một câu chuyện. Khi không khớp, tìm dòng thấp hoặc sai số LVOT trước khi kết luận.',
  stage: { view: 'a5c', variant: { avCalcified: true, wallExtra: 0.35 }, variantLabel: 'Van ĐMC vôi hoá, LV dày đồng tâm', color: 'as', mode: 'color' },
  views: ['a5c', 'a3c', 'plax', 'psax-av'],
  sections: [
    {
      id: 'as-measure', title: 'Đo ba thành phần của phương trình liên tục',
      blocks: [
        {
          type: 'steps', items: [
            { title: 'Đường kính LVOT', view: 'plax', body: 'PLAX phóng to, giữa tâm thu, từ mép trong tới mép trong, ngang chân lá van. Đo 3 lần, lấy trị lớn nhất hợp lý.' },
            { title: 'VTI LVOT', view: 'a5c', body: 'PW ngay dưới vùng tăng tốc. Phổ mảnh, có tiếng click đóng van.' },
            { title: 'Vmax, MG, VTI van ĐMC', view: 'a3c', body: 'CW từ mọi cửa sổ, bắt buộc có cạnh ức phải bằng đầu dò bút chì. Lấy giá trị cao nhất, bỏ phần râu mờ.' },
            { title: 'Hình thái van', view: 'psax-av', body: 'Số lá van, mức vôi hoá. Van hai lá bẩm sinh: đo thêm ĐMC lên.' },
          ],
        },
        { type: 'formula', name: 'AVA', expr: 'π × (LVOT/2)² × VTI LVOT / VTI AV', note: 'Sai 1 mm ở LVOT 20 mm làm AVA sai khoảng 10%.', source: checked('eacvi-ase-as-2017', 'Phương trình liên tục') },
      ],
    },
    {
      id: 'as-discordant', title: 'Khi các con số không khớp',
      blocks: [
        { type: 'bullets', items: ['AVA < 1,0 + MG < 40 + SVi ≤ 35 + LVEF < 50%: dobutamine liều thấp tìm dự trữ co bóp', 'AVA < 1,0 + MG < 40 + SVi ≤ 35 + LVEF ≥ 50%: đo lại LVOT, đo khi huyết áp ổn, CT điểm vôi', 'AVA < 1,0 + MG < 40 + SVi > 35: nhiều khả năng hẹp vừa hoặc LVOT đo nhỏ', 'AVA ≥ 1,0 + MG ≥ 40: tìm trạng thái dòng cao, hở van ĐMC phối hợp'] },
        { type: 'callout', body: 'Điểm vôi CT ủng hộ hẹp khít: nam > 2000 AU, nữ > 1200 AU.', source: checked('esc-eacts-vhd-2025') },
      ],
    },
  ],
  cutoffs: [
    { id: 'as-vmax', parameter: { vi: 'AV Vmax', en: 'Peak velocity' }, unit: 'm/s', direction: 'high', limits: { all: [2.55, 2.95, 3.95] }, bands: [{ level: 'normal', label: 'Xơ hoá', text: '≤ 2,5' }, { level: 'mild', text: '2,6–2,9' }, { level: 'moderate', text: '3,0–3,9' }, { level: 'severe', text: '≥ 4,0' }], measurement: 'avVmax', only: 'native-av', source: checked('eacvi-ase-as-2017', 'Bảng 3') },
    { id: 'as-mg', parameter: { vi: 'Chênh áp trung bình', en: 'Mean gradient' }, unit: 'mmHg', direction: 'high', strict: true, limits: { all: [20, 40] }, bands: mildModSev('< 20', '20–39', '≥ 40'), measurement: 'avMg', only: 'native-av', source: checked('acc-aha-vhd-2020') },
    { id: 'as-ava', parameter: { vi: 'AVA', en: 'Aortic valve area' }, unit: 'cm²', direction: 'low', limits: { all: [1.505, 1] }, bands: mildModSev('> 1,5', '1,0–1,5', '< 1,0'), measurement: 'ava', only: 'native-av', source: checked('acc-aha-vhd-2020') },
    { id: 'as-avai', parameter: { vi: 'AVAi', en: 'Indexed AVA' }, unit: 'cm²/m²', direction: 'low', indexed: true, limits: { all: [0.855, 0.6] }, bands: mildModSev('> 0,85', '0,60–0,85', '< 0,60'), measurement: 'avai', only: 'native-av', source: checked('eacvi-ase-as-2017', 'Bảng 3'), note: 'Người béo phì: AVAi phóng đại mức hẹp.' },
    { id: 'as-dvi', parameter: { vi: 'DVI', en: 'Dimensionless index' }, unit: '', direction: 'low', limits: { all: [0.505, 0.25] }, bands: mildModSev('> 0,50', '0,25–0,50', '< 0,25'), measurement: 'dvi', only: 'native-av', source: checked('eacvi-ase-as-2017', 'Bảng 3'), note: 'Không cần đường kính LVOT.' },
    { id: 'as-svi', parameter: { vi: 'SVi', en: 'Stroke volume index' }, unit: 'mL/m²', direction: 'low', strict: true, indexed: true, limits: { all: [35] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Dòng thấp' }], measurement: 'svi', source: checked('esc-eacts-vhd-2025', 'mục 8.2') },
  ],
  calculators: ['bsa', 'aortic', 'lflg', 'lv'],
  comparisons: [
    { id: 'as-grade', topic: 'Định nghĩa hẹp khít', verdict: 'same', ase: { text: 'Vmax ≥ 4,0 m/s, MG ≥ 40 mmHg hoặc AVA < 1,0 cm².', source: checked('acc-aha-vhd-2020') }, eacvi: { text: 'ESC/EACTS 2025: MG ≥ 40 mmHg, Vmax ≥ 4,0 m/s, AVA ≤ 1,0 cm² (hoặc ≤ 0,6 cm²/m²); ca không khớp thì chia nhóm theo SVi, chênh áp và LVEF.', source: checked('esc-eacts-vhd-2025', 'mục 8.2') }, takeaway: 'Luôn ghi SVi cạnh AVA. ACC/AHA ghi AVA ≤ 1,0 còn EACVI ghi < 1,0: đừng tranh cãi ở con số 1,0.' },
    { id: 'as-lvot', topic: 'Vị trí đo LVOT', verdict: 'same', ase: { text: 'Tài liệu chung nêu rõ chưa có đồng thuận. Đo ngang vòng van dễ lặp lại và khớp mức với Doppler; có labo đo thấp hơn về phía mỏm.', source: checked('eacvi-ase-as-2017', 'Mục đường kính LVOT') }, eacvi: { text: 'Cùng văn bản. Khi dòng tăng tốc ngay ở vòng van thì lùi cổng PW về mỏm 0,5–1 cm.', source: checked('eacvi-ase-as-2017', 'Mục đường kính LVOT') }, takeaway: 'Ghi vị trí đo; dùng lại đúng đường kính đó ở các lần theo dõi.' },
    { id: 'as-early', topic: 'Can thiệp sớm khi chưa có triệu chứng', verdict: 'differs', ase: { text: 'ACC/AHA 2020: IIa khi nguy cơ phẫu thuật thấp và có thêm yếu tố nguy cơ (Vmax ≥ 5, BNP > 3 lần, tiến triển ≥ 0,3 m/s/năm, gắng sức bất thường).', source: checked('acc-aha-vhd-2020') }, eacvi: { text: 'ESC/EACTS 2025: IIa cho hẹp khít chênh áp cao, LVEF ≥ 50%, nguy cơ thủ thuật thấp, như một lựa chọn thay cho theo dõi.', source: checked('esc-eacts-vhd-2025') }, takeaway: 'Hẹp khít không triệu chứng nay là lý do chuyển Heart Team, không chỉ hẹn khám lại.' },
  ],
  interventions: [
    { id: 'as-symptomatic', condition: 'Hẹp khít chênh áp cao, có triệu chứng', accAha: { text: 'Thay van ĐMC (SAVR hoặc TAVI).', cls: 'I', source: pending('acc-aha-vhd-2020') }, esc: { text: 'Can thiệp van ĐMC khi MG ≥ 40 mmHg, Vmax ≥ 4,0 m/s, AVA ≤ 1,0 cm².', cls: 'I', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 4') }, actionId: 'as-pathway' },
    { id: 'as-ef', condition: 'Hẹp khít, không triệu chứng, LVEF < 50%', accAha: { text: 'Thay van (giai đoạn C2).', cls: 'I', source: checked('acc-aha-vhd-2020') }, esc: { text: 'Can thiệp khi không có nguyên nhân khác gây giảm LVEF.', cls: 'I', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 4') }, actionId: 'as-pathway' },
    { id: 'as-asym', condition: 'Hẹp khít, không triệu chứng, LVEF ≥ 50%', accAha: { text: 'Nguy cơ phẫu thuật thấp và: Vmax ≥ 5 m/s, BNP > 3 lần, Vmax tăng ≥ 0,3 m/s/năm, hoặc gắng sức bất thường.', cls: 'IIa', source: checked('acc-aha-vhd-2020') }, esc: { text: 'Hẹp khít chênh áp cao, nguy cơ thủ thuật thấp: nên cân nhắc can thiệp sớm thay cho theo dõi.', cls: 'IIa', loe: 'A', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 4') }, followUp: 'Nếu theo dõi: khám và siêu âm ít nhất mỗi 6 tháng.', actionId: 'as-pathway' },
    { id: 'as-mode', condition: 'Chọn SAVR hay TAVI (van ba lá, giải phẫu phù hợp)', accAha: { text: '< 65 tuổi: SAVR. 65–80: một trong hai, quyết định chung. > 80 tuổi hoặc kỳ vọng sống < 10 năm: TAVI đường đùi.', cls: 'I', source: checked('acc-aha-vhd-2020') }, esc: { text: '≥ 70 tuổi: TAVI. < 70 tuổi và nguy cơ phẫu thuật thấp: SAVR.', cls: 'I', source: checked('esc-eacts-vhd-2025') } },
  ],
  actions: [
    {
      id: 'as-pathway', title: 'Hẹp khít van ĐMC: từ siêu âm tới Heart Team', source: checked('esc-eacts-vhd-2025'),
      intro: 'Các mục có số đo được tự đánh dấu từ máy tính. Mục còn lại cần xác nhận lâm sàng.',
      checklist: [
        { text: 'AV Vmax từ ít nhất hai cửa sổ', measurement: 'avVmax' },
        { text: 'Chênh áp trung bình', measurement: 'avMg' },
        { text: 'AVA theo phương trình liên tục', measurement: 'ava' },
        { text: 'SVi để phân nhóm dòng', measurement: 'svi' },
        { text: 'LVEF biplane', measurement: 'lvef' },
        { text: 'Số lá van, đường kính ĐMC lên' },
        { text: 'Bệnh van phối hợp: MR, TR, hẹp hai lá' },
        { text: 'Khai thác triệu chứng; gắng sức nếu bệnh sử không rõ' },
      ],
      flow: [
        { when: 'Chênh áp cao + triệu chứng, hoặc LVEF < 50%', then: 'Chỉ định can thiệp mức I theo cả hai hội: chuyển Heart Team', tone: 'go' },
        { when: 'Chênh áp cao, không triệu chứng, LVEF ≥ 50%', then: 'Bàn can thiệp sớm nếu nguy cơ thủ thuật thấp; nếu không, theo dõi mỗi 6 tháng', tone: 'watch' },
        { when: 'AVA < 1,0 nhưng MG < 40, SVi ≤ 35', then: 'LVEF < 50%: dobutamine. LVEF ≥ 50%: đo lại, CT điểm vôi', tone: 'info' },
      ],
    },
  ],
  pitfalls: [
    {
      id: 'as-angle', kind: 'pitfall', title: 'Chùm CW lệch dòng phụt', why: 'Dòng phụt lệch tâm về phía cung lớn ĐMC. Chỉ dùng cửa sổ mỏm sẽ bỏ sót Vmax cao nhất.',
      correct: { visual: { kind: 'doppler-angle', angleDeg: 0, trueVelocity: 4.6, unit: 'm/s' }, caption: 'Song song dòng máu: 4,6 m/s, chênh áp tối đa 85 mmHg.' },
      wrong: { visual: { kind: 'doppler-angle', angleDeg: 35, trueVelocity: 4.6, unit: 'm/s' }, caption: 'Lệch 35°: 3,8 m/s, chênh áp 57 mmHg. Hẹp khít bị đọc thành hẹp vừa.' },
      fix: ['Cạnh ức phải bằng đầu dò bút chì là bắt buộc', 'Thử mỏm, cạnh ức phải, hõm ức, dưới sườn', 'Không dùng chức năng chỉnh góc'], impact: 'Lệch 35° làm chênh áp thấp hơn thật khoảng 33%.',
    },
    {
      id: 'as-shadow', kind: 'pitfall', title: 'Bóng lưng từ van vôi hoá', why: 'Vôi chặn chùm tia, che dòng hở và bờ vòng van phía sau.',
      correct: { visual: { kind: 'sector', view: 'plax', phase: 0.15 }, caption: 'Van mảnh, thấy rõ thành sau gốc ĐMC.' },
      wrong: { visual: { kind: 'sector', view: 'plax', variant: { avCalcified: true }, phase: 0.15 }, caption: 'Dải đen sau van: không kết luận về cấu trúc nằm trong bóng.' },
      fix: ['Đổi cửa sổ để bóng đổ về hướng khác', 'TEE hoặc CT khi cần đo vòng van', 'Giảm gain khi planimetry van vôi hoá'],
    },
    {
      id: 'as-mr', kind: 'pitfall', title: 'Nhầm phổ hở hai lá với phổ hẹp van ĐMC', why: 'Hai dòng cùng hướng ở cửa sổ mỏm. Dòng MR bắt đầu ngay từ co đồng thể tích nên dài hơn.',
      correct: { visual: { kind: 'spectral', trace: 'cw-av' }, caption: 'Phổ AS bắt đầu sau QRS một khoảng ngắn, kết thúc khi van ĐMC đóng.' },
      wrong: { visual: { kind: 'sector', view: 'a3c', color: 'mr', phase: 0.2 }, caption: 'Dòng MR nằm sát LVOT ở A3C, dễ lọt vào chùm CW.' },
      fix: ['So thời gian phổ với tiếng đóng/mở van', 'Dùng Doppler màu định vị trước khi bật CW'],
    },
  ],
  keywords: ['hẹp van động mạch chủ', 'AS', 'AVA', 'TAVI', 'TAVR', 'SAVR', 'chênh áp', 'Vmax', 'DVI', 'LFLG', 'dobutamine', 'phương trình liên tục'],
};
