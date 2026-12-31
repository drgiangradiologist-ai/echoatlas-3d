import type { EchoModule } from '@/lib/types';
import { checked, pending } from './_helpers';

export const prostheticValves: EchoModule = {
  slug: 'prosthetic-valves', group: 3, completeness: 'full',
  title: { vi: 'Van nhân tạo, bóng lưng và mismatch', en: 'Prosthetic valves' },
  summary: 'Chênh áp cao có ba nguyên nhân chính: tắc nghẽn, mismatch, dòng cao. DVI, thời gian tăng tốc và EOAi tách chúng ra.',
  stage: { view: 'a4c', variant: { mechanicalMitral: true }, variantLabel: 'Van hai lá cơ học hai đĩa: bóng lưng che LA' },
  views: ['a4c', 'a5c', 'a3c', 'plax'],
  sections: [
    {
      id: 'pv-before', title: 'Trước khi đặt đầu dò', blocks: [
        { type: 'bullets', items: [
          'Loại van, cỡ van, ngày đặt. Không có thẻ van thì hỏi nơi mổ: giá trị bình thường khác nhau theo từng loại và cỡ',
          'Siêu âm nền sau đặt van: Vmax, chênh áp trung bình, DVI, EOA. Đây là mốc so sánh chính, không phải bảng van tự nhiên',
          'Huyết áp, nhịp tim, chiều cao, cân nặng trong ngày khám',
          'Triệu chứng mới, sốt, thuốc chống đông và INR gần nhất ở van cơ học',
        ] },
        { type: 'text', body: 'Van cơ học hai đĩa có dòng hở rửa van nhỏ, đối xứng, nằm trong vòng van: bình thường. Dòng hở nằm ngoài vòng khâu là hở cạnh van.' },
      ],
    },
    {
      id: 'pv-how', title: 'Van ĐMC: tìm nguyên nhân chênh áp cao', blocks: [
        { type: 'steps', items: [
          { title: 'Hình dạng phổ CW', view: 'a5c', body: 'Tam giác, đỉnh sớm: van mở tốt. Tròn, đỉnh giữa tâm thu, AT > 100 ms: gợi ý tắc nghẽn.' },
          { title: 'DVI', view: 'a5c', body: 'VTI LVOT / VTI van. Đặt cổng PW dưới van 0,5–1 cm, tránh vùng tăng tốc. DVI không cần đường kính LVOT nên bền hơn EOA.' },
          { title: 'EOA và EOAi', view: 'plax', body: 'Dùng đường kính LVOT đo thật ở PLAX, không thay bằng cỡ van in trên nhãn.' },
          { title: 'Hở trong van và cạnh van', view: 'plax', body: 'Quét hết chu vi vòng van ở PSAX. Ước lượng phần chu vi có dòng hở, đếm số dòng.' },
          { title: 'Nhìn lá van', view: 'a3c', body: 'Dày, giảm di động, khối cản âm. Không thấy rõ thì TEE; van cơ học dùng CT hoặc soi để đo góc mở đĩa.' },
        ] },
        { type: 'formula', name: 'EOAi', expr: 'EOA (phương trình liên tục) / BSA', note: 'Người BMI ≥ 30 dùng ngưỡng mismatch thấp hơn.', source: checked('ase-prosthetic-2024', 'Mục mismatch') },
      ],
    },
    {
      id: 'pv-mitral', title: 'Van hai lá nhân tạo', blocks: [
        { type: 'steps', items: [
          { title: 'Sóng E và chênh áp', view: 'a4c', body: 'CW qua van, ghi nhịp tim. E < 1,9 m/s và chênh áp trung bình ≤ 5 mmHg thường là bình thường.' },
          { title: 'DVI van hai lá', view: 'a4c', body: 'VTI qua van / VTI LVOT, ngược với van ĐMC: số càng lớn càng bất thường.' },
          { title: 'PHT', view: 'a4c', body: 'DVI cao mà PHT ngắn (< 130 ms): nghĩ tới hở. PHT > 200 ms: nghĩ tới tắc nghẽn. Không dùng 220/PHT để tính diện tích van nhân tạo.' },
          { title: 'Tìm hở bị che', view: 'plax', body: 'Bóng lưng che LA ở mọi cửa sổ thành ngực. Có nghi ngờ thì làm TEE.' },
        ] },
        { type: 'formula', name: 'DVI van hai lá', expr: 'VTI van hai lá / VTI LVOT', source: checked('ase-prosthetic-2024') },
      ],
    },
  ],
  cutoffs: [
    { id: 'pv-vmax', parameter: { vi: 'Van ĐMC: Vmax', en: 'Aortic prosthesis Vmax' }, unit: 'm/s', direction: 'high', strict: true, limits: { all: [3, 4] }, bands: [{ level: 'normal' }, { level: 'borderline', label: 'Có thể hẹp', text: '3–3,9' }, { level: 'severe', label: 'Gợi ý hẹp', text: '≥ 4' }], measurement: 'avVmax', only: 'prosthetic-av', source: checked('ase-prosthetic-2024', 'Bảng 5'), note: 'Dùng được cho mọi loại van khi SV 50–90 mL.' },
    { id: 'pv-mg', parameter: { vi: 'Van ĐMC mổ: chênh áp trung bình', en: 'Surgical aortic prosthesis mean gradient' }, unit: 'mmHg', direction: 'high', strict: true, limits: { all: [20, 35] }, bands: [{ level: 'normal' }, { level: 'borderline', label: 'Có thể hẹp', text: '20–34' }, { level: 'severe', label: 'Gợi ý hẹp', text: '≥ 35' }], measurement: 'avMg', only: 'surgical-av', source: checked('ase-prosthetic-2024', 'Bảng 5'), note: 'Van đặt qua da không dùng mốc này: so với siêu âm nền.' },
    { id: 'pv-dvi', parameter: { vi: 'Van ĐMC mổ: DVI', en: 'Surgical aortic prosthesis DVI' }, unit: '', direction: 'low', limits: { all: [0.355, 0.25] }, bands: [{ level: 'normal', text: '> 0,35' }, { level: 'borderline', label: 'Có thể hẹp', text: '0,25–0,35' }, { level: 'severe', label: 'Gợi ý hẹp', text: '< 0,25' }], measurement: 'dvi', only: 'surgical-av', source: checked('ase-prosthetic-2024', 'Bảng 5'), note: 'Lưu đồ hình 13 của cùng bản dùng 0,30 thay cho 0,35; máy tính theo lưu đồ. Van đặt qua da: so với siêu âm nền.' },
    { id: 'pv-at', parameter: { vi: 'Van ĐMC: thời gian tăng tốc', en: 'Acceleration time' }, unit: 'ms', direction: 'high', limits: { all: [79.9, 100] }, bands: [{ level: 'normal', text: '< 80' }, { level: 'borderline', label: 'Có thể hẹp', text: '80–100' }, { level: 'severe', label: 'Gợi ý hẹp', text: '> 100' }], measurement: 'avAt', only: 'prosthetic-av', source: checked('ase-prosthetic-2024', 'Bảng 5') },
    { id: 'pv-atet', parameter: { vi: 'Van ĐMC: AT/ET', en: 'AT/ET' }, unit: '', direction: 'high', limits: { all: [0.3199, 0.37] }, bands: [{ level: 'normal', text: '< 0,32' }, { level: 'borderline', label: 'Có thể hẹp', text: '0,32–0,37' }, { level: 'severe', label: 'Gợi ý hẹp', text: '> 0,37' }], measurement: 'atEt', only: 'prosthetic-av', source: checked('ase-prosthetic-2024', 'Bảng 5'), note: 'Bị ảnh hưởng bởi chức năng LV và nhịp tim.' },
    { id: 'pv-dmg', parameter: { vi: 'Van ĐMC: chênh áp tăng so với nền', en: 'Mean gradient change from baseline' }, unit: 'mmHg', direction: 'high', strict: true, limits: { all: [10, 20] }, bands: [{ level: 'normal' }, { level: 'borderline', label: 'Có thể hẹp', text: '10–19' }, { level: 'severe', label: 'Gợi ý hẹp', text: '≥ 20' }], measurement: 'avMgDelta', only: 'prosthetic-av', source: checked('ase-prosthetic-2024', 'Bảng 5'), note: 'Nền là siêu âm lúc huyết động ổn định, thường 1–3 tháng sau đặt van. Đọc cùng mức giảm DVI hoặc EOA.' },
    { id: 'pv-ddvi', parameter: { vi: 'Van ĐMC: DVI giảm so với nền', en: 'DVI decrease from baseline' }, unit: '', direction: 'high', strict: true, limits: { all: [0.1, 0.2] }, bands: [{ level: 'normal' }, { level: 'borderline', label: 'Có thể hẹp', text: '0,10–0,19' }, { level: 'severe', label: 'Gợi ý hẹp', text: '≥ 0,20' }], measurement: 'dviDrop', only: 'prosthetic-av', source: checked('ase-prosthetic-2024', 'Bảng 5'), note: 'Hoặc giảm tương đối từ 20% và từ 40%.' },
    { id: 'pv-ppm', parameter: { vi: 'Mismatch van ĐMC: EOAi', en: 'Aortic PPM, indexed EOA' }, unit: 'cm²/m²', direction: 'low', strict: true, indexed: true, limits: { all: [0.85, 0.65] }, bands: [{ level: 'normal', label: 'Không' }, { level: 'moderate', text: '0,66–0,85' }, { level: 'severe' }], measurement: 'avai', only: 'prosthetic-av', source: checked('ase-prosthetic-2024'), note: 'BMI ≥ 30: dùng 0,70 và 0,55; máy tính tự đổi theo BMI. Bản 2024 thêm điều kiện: không gọi là mismatch nặng khi EOA còn nằm trong 1 độ lệch chuẩn so với trị tham chiếu của đúng loại và cỡ van. Mốc 0,85 và 0,70 theo VARC-3.' },
    { id: 'pv-mv-e', parameter: { vi: 'Van hai lá: sóng E', en: 'Mitral prosthesis peak E' }, unit: 'm/s', direction: 'high', strict: true, limits: { all: [1.9, 2.5] }, bands: [{ level: 'normal' }, { level: 'borderline', label: 'Cần tìm nguyên nhân', text: '1,9–2,4' }, { level: 'severe', label: 'Bất thường' }], measurement: 'e', only: 'prosthetic-mv', source: checked('ase-prosthetic-2024', 'Bảng 10'), note: 'Hở van nhân tạo nặng cũng làm tăng. Vài loại van sinh học có mốc cao hơn một chút.' },
    { id: 'pv-mv-mg', parameter: { vi: 'Van hai lá: chênh áp trung bình', en: 'Mitral prosthesis gradient' }, unit: 'mmHg', direction: 'high', limits: { all: [5, 10] }, bands: [{ level: 'normal' }, { level: 'borderline', label: 'Có thể tắc' }, { level: 'severe', label: 'Gợi ý tắc' }], measurement: 'mvMg', only: 'prosthetic-mv', source: checked('ase-prosthetic-2024', 'Bảng 10'), note: 'Ghi kèm nhịp tim: nhịp nhanh và hở van nặng đều làm tăng.' },
    { id: 'pv-mv-dvi', parameter: { vi: 'Van hai lá: DVI', en: 'Mitral prosthesis DVI' }, unit: '', direction: 'high', strict: true, limits: { all: [2.2, 2.5] }, bands: [{ level: 'normal' }, { level: 'borderline', label: 'Cần tìm nguyên nhân', text: '2,2–2,4' }, { level: 'severe', label: 'Bất thường' }], measurement: 'mvDvi', only: 'prosthetic-mv', source: checked('ase-prosthetic-2024', 'Bảng 10'), note: 'Tăng cả khi tắc nghẽn lẫn khi hở: đọc cùng PHT. ESC/EACTS 2025 dùng DVI ≥ 2,2 cho van sinh học thoái hoá mức vừa và ≥ 2,7 cho mức nặng, khi đã tăng so với nền.' },
    { id: 'pv-mv-pht', parameter: { vi: 'Van hai lá: PHT', en: 'Mitral prosthesis PHT' }, unit: 'ms', direction: 'high', limits: { all: [129.9, 200] }, bands: [{ level: 'normal', text: '< 130' }, { level: 'borderline', label: 'Có thể tắc', text: '130–200' }, { level: 'severe', label: 'Gợi ý tắc' }], measurement: 'mvPht', only: 'prosthetic-mv', source: checked('ase-prosthetic-2024', 'Bảng 10'), note: 'PHT dài gợi ý hẹp; PHT ngắn kèm DVI cao gợi ý hở.' },
    { id: 'pv-mv-ppm', parameter: { vi: 'Mismatch van hai lá: EOAi', en: 'Mitral PPM, indexed EOA' }, unit: 'cm²/m²', direction: 'low', strict: true, indexed: true, limits: { all: [1.2, 0.9] }, bands: [{ level: 'normal', label: 'Không' }, { level: 'moderate', text: '0,91–1,20' }, { level: 'severe' }], measurement: 'mvEoai', only: 'prosthetic-mv', source: checked('ase-prosthetic-2024', 'Mục mismatch'), note: 'BMI ≥ 30: dùng 1,00 và 0,75. Tính EOA bằng phương trình liên tục, không dùng PHT. ESC/EACTS 2025 ghi rằng mismatch ở vị trí van hai lá chưa có định nghĩa thống nhất.' },
  ],
  calculators: ['prosthesis', 'prosthesis-mitral', 'bsa'],
  comparisons: [
    { id: 'pv-fu', topic: 'Lịch siêu âm sau thay van sinh học', verdict: 'partial', ase: { text: 'ACC/AHA: nền 6 tuần – 3 tháng, sau đó 5 năm, 10 năm rồi mỗi năm (van mổ); van qua da mỗi năm.', source: pending('acc-aha-vhd-2020') }, eacvi: { text: 'ESC/EACTS 2025: trong vòng 3 tháng sau đặt van, lúc 1 năm, rồi mỗi năm; sớm hơn khi có triệu chứng mới.', source: checked('esc-eacts-vhd-2025', 'mục 14.2') }, takeaway: 'Không có siêu âm nền thì lần này chính là nền: ghi đủ Vmax, chênh áp trung bình, DVI, EOAi, AT.' },
    { id: 'pv-at-et', topic: 'Thông số tìm tắc nghẽn van ĐMC', verdict: 'partial', ase: { text: 'ASE 2024 đơn giản hoá thuật toán theo hình dạng phổ và vận tốc đỉnh, thêm AT/ET.', source: checked('ase-prosthetic-2024') }, eacvi: { text: 'EACVI 2016 dùng bảng nhiều thông số: Vmax, chênh áp, DVI, EOA so với giá trị tham chiếu của loại van, AT.', source: pending('eacvi-prosthetic-2016') }, takeaway: 'Đo cả AT và ET: hai số này không cần đường kính LVOT.' },
    { id: 'pv-tee', topic: 'Khi nào cần TEE hoặc CT', verdict: 'same', ase: { text: 'TEE giữ vai trò chính khi nghi hở van hai lá nhân tạo, nhất là van cơ học. Góc mở đĩa van và huyết khối lá van: CT hoặc soi.', source: checked('ase-prosthetic-2024', 'Mục III.B và IV.B') }, eacvi: { text: 'ESC/EACTS 2025: TEE cho mọi ca nghi rối loạn van nhân tạo hoặc viêm nội tâm mạc; soi hoặc CT thêm khi nghi huyết khối hay pannus.', source: checked('esc-eacts-vhd-2025', 'mục 14.2') }, takeaway: 'Viết rõ trong báo cáo phần nào bị bóng lưng che. "Không thấy hở" và "không đánh giá được hở" là hai kết luận khác nhau.' },
  ],
  interventions: [
    { id: 'pv-obstruct', condition: 'Nghi huyết khối van cơ học có triệu chứng', accAha: { text: 'Hình ảnh khẩn bằng TEE/CT/soi; tiêu sợi huyết liều thấp truyền chậm hoặc phẫu thuật cấp cứu.', cls: 'I', source: pending('acc-aha-vhd-2020') }, esc: { text: 'TEE hoặc CT 4D để xác nhận. Suy tim cấp do huyết khối gây tắc: Heart Team chọn mổ lại hay tiêu sợi huyết liều thấp truyền chậm.', cls: 'I', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 17') }, followUp: 'INR thấp: khôi phục chống đông đủ liều ngay.', actionId: 'pv-highgrad' },
    { id: 'pv-svd', condition: 'Van sinh học thoái hoá, hẹp hoặc hở nặng, có triệu chứng', accAha: { text: 'Mổ lại; đặt van trong van qua da khi nguy cơ mổ cao và giải phẫu phù hợp.', source: pending('acc-aha-vhd-2020') }, esc: { text: 'Can thiệp lại khi có triệu chứng và không phải do huyết khối. Đặt van trong van qua da khi nguy cơ mổ trung bình hoặc cao và giải phẫu phù hợp: IIa.', cls: 'I', loe: 'C', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 17') }, followUp: 'Báo cỡ van và loại van chính xác: quyết định có đặt được van trong van không.', actionId: 'pv-highgrad' },
    { id: 'pv-leaflet', condition: 'Lá van sinh học dày, chênh áp tăng so với nền', accAha: { text: 'Nghi huyết khối lá van: CT hoặc TEE; thử chống đông kháng vitamin K khi huyết động ổn định.', source: pending('acc-aha-vhd-2020') }, esc: { text: 'Huyết khối van sinh học: kháng vitamin K trước khi xét can thiệp lại. Lá van dày, hạn chế vận động làm tăng chênh áp: chống đông tới khi hết, mức IIa.', cls: 'I', loe: 'B', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 17') }, followUp: 'Siêu âm lại sau khoảng 3 tháng chống đông.' },
    { id: 'pv-leak', condition: 'Hở cạnh van gây suy tim hoặc tan máu', accAha: { text: 'Phẫu thuật; bít qua da khi nguy cơ mổ cao và lỗ hở phù hợp.', source: pending('acc-aha-vhd-2020') }, esc: { text: 'Mổ lại khi do viêm nội tâm mạc, tan máu phải truyền máu nhiều lần hoặc gây triệu chứng suy tim. Bít qua da khi lỗ hở phù hợp: IIa.', cls: 'I', loe: 'C', source: checked('esc-eacts-vhd-2025', 'bảng khuyến cáo 17') }, followUp: 'Phải loại trừ viêm nội tâm mạc trước khi bít.' },
  ],
  actions: [{
    id: 'pv-highgrad', title: 'Van ĐMC nhân tạo có Vmax ≥ 3 m/s', source: checked('esc-eacts-vhd-2025', 'bảng 12'), intro: 'Phân biệt tắc nghẽn, mismatch và dòng cao. Hai mốc so với siêu âm nền lấy từ nguồn dưới đây; phần còn lại theo ASE 2024.',
    checklist: [{ text: 'Vmax', measurement: 'avVmax' }, { text: 'DVI', measurement: 'dvi' }, { text: 'Thời gian tăng tốc', measurement: 'avAt' }, { text: 'EOAi', measurement: 'avai' }, { text: 'So với chênh áp nền sau mổ' }, { text: 'Biên độ mở lá/đĩa van trên TEE, CT hoặc soi' }, { text: 'INR và sốt gần đây' }],
    flow: [
      { when: 'DVI < 0,25 và AT > 100 ms', then: 'Gợi ý tắc nghẽn: TEE hoặc CT sớm', tone: 'stop' },
      { when: 'So với siêu âm nền: chênh áp trung bình tăng ≥ 10 lên tới ≥ 20 mmHg, kèm EOA giảm ≥ 0,3 cm² hoặc DVI giảm ≥ 0,1', then: 'Thoái hoá huyết động mức vừa: CT hoặc TEE tìm huyết khối lá van, pannus, thoái hoá', tone: 'watch' },
      { when: 'So với siêu âm nền: chênh áp trung bình tăng ≥ 20 lên tới ≥ 30 mmHg, kèm EOA giảm ≥ 0,6 cm² hoặc DVI giảm ≥ 0,2', then: 'Thoái hoá huyết động mức nặng: chuyển trung tâm van tim', tone: 'stop' },
      { when: 'DVI bình thường, EOAi ≤ 0,85', then: 'Phù hợp mismatch, van hoạt động đúng', tone: 'info' },
      { when: 'DVI bình thường, EOAi > 0,85', then: 'Dòng cao, đo nhầm LVOT hoặc phục hồi áp lực', tone: 'watch' },
    ],
  }],
  pitfalls: [
    { id: 'pv-shadow', kind: 'pitfall', title: 'Bỏ sót hở cạnh van do bóng lưng', pairLabels: ['Van tự nhiên', 'Van cơ học'], why: 'Van hai lá cơ học che LA ở mọi cửa sổ thành ngực.', correct: { visual: { kind: 'sector', view: 'a4c' }, caption: 'Van tự nhiên: thấy hết LA.' }, wrong: { visual: { kind: 'sector', view: 'a4c', variant: { mechanicalMitral: true }, phase: 0.2 }, caption: 'Van cơ học: LA nằm trong bóng, "không thấy hở" không có nghĩa là không hở.' }, fix: ['Tìm dấu gián tiếp: E ≥ 1,9 m/s, PHT < 130 ms, DVI van hai lá ≥ 2,2', 'TEE là bắt buộc khi nghi hở cạnh van hai lá'] },
    { id: 'pv-contour', kind: 'pearl', title: 'Hình dạng phổ tách mismatch khỏi tắc nghẽn', pairLabels: ['Đỉnh sớm', 'Đỉnh muộn'], why: 'Van mở tốt cho dòng đạt đỉnh sớm dù chênh áp cao. Van tắc làm đỉnh dịch về giữa tâm thu.', correct: { visual: { kind: 'spectral', trace: 'cw-av', amps: { av: 3.6, avAt: 65 } }, caption: 'Vmax 3,6 m/s, phổ tam giác, AT khoảng 65 ms: nghĩ tới mismatch hoặc dòng cao.' }, wrong: { visual: { kind: 'spectral', trace: 'cw-av', amps: { av: 3.6, avAt: 125 } }, caption: 'Cùng Vmax 3,6 m/s nhưng phổ tròn, AT khoảng 125 ms: nghĩ tới tắc nghẽn.' }, fix: ['Đo AT từ đầu phổ tới đỉnh, tốc độ quét 100 mm/s', 'Đo cả ET để tính AT/ET khi nhịp nhanh hoặc chậm'] },
    { id: 'pv-pw', kind: 'pitfall', title: 'Đặt cổng PW quá sát van nhân tạo', why: 'Dòng tăng tốc ngay trước van. VTI LVOT lớn giả làm DVI và EOA cao giả, che mất tắc nghẽn.', correct: { visual: { kind: 'spectral', trace: 'pw-lvot' }, caption: 'Phổ mảnh, viền rõ: cổng nằm trong dòng tầng của LVOT.' }, wrong: { visual: { kind: 'spectral', trace: 'pw-lvot', flaw: 'aliasing' }, caption: 'Vận tốc vượt thang, phổ quấn: cổng đang ở vùng tăng tốc.' }, fix: ['Lùi cổng về mỏm 0,5–1 cm tới khi phổ mảnh lại', 'Van TAVI: đặt cổng ngay dưới bờ khung, đo đường kính LVOT cùng mức'], impact: 'VTI LVOT dư 20% làm DVI dư 20%: từ 0,24 thành 0,29.' },
  ],
  keywords: ['van nhân tạo', 'van cơ học', 'van sinh học', 'PPM', 'mismatch', 'bóng lưng', 'shadowing', 'DVI', 'EOA', 'AT', 'hở cạnh van', 'huyết khối van', 'van trong van', 'TAVI'],
};
