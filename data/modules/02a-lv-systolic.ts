import type { EchoModule } from '@/lib/types';
import { checked, pending } from './_helpers';

export const lvSystolic: EchoModule = {
  slug: 'lv-systolic', group: 2, completeness: 'full',
  title: { vi: 'Thất trái: thể tích, LVEF, khối cơ', en: 'LV size, systolic function and mass' },
  summary: 'LVEF lấy từ Simpson biplane trên hai mặt cắt không cụt mỏm, luôn chuẩn hoá theo giới và BSA.',
  stage: { view: 'a4c' }, views: ['a4c', 'a2c', 'a3c', 'plax', 'psax-pm'],
  sections: [
    {
      id: 'biplane', title: 'Đo LVEF Simpson biplane',
      blocks: [
        {
          type: 'steps', items: [
            { title: 'Lấy A4C không cụt mỏm', view: 'a4c', body: 'Giảm độ sâu để LV chiếm gần hết quạt. Lưu ít nhất 3 nhịp.' },
            { title: 'Lấy A2C cùng độ sâu', view: 'a2c', body: 'Chiều dài LV ở hai mặt cắt chênh nhau dưới 10%.' },
            { title: 'Chọn khung ED và ES', view: 'a4c', body: 'ED: khung đầu tiên sau khi van hai lá đóng (hoặc LV lớn nhất). ES: khung ngay sau khi van ĐMC đóng (hoặc LV nhỏ nhất). Bấm nút ED/ES trên thanh cine để xem.' },
            { title: 'Vẽ viền', view: 'a4c', body: 'Vẽ tại mặt phân cách cơ đặc và bè cơ. Để cơ nhú và bè cơ nằm trong lòng thất. Nối thẳng hai mép vòng van.' },
          ],
        },
        { type: 'formula', name: 'LVEF', expr: '(LVEDV − LVESV) / LVEDV × 100', source: checked('ase-eacvi-chamber-2015', 'Mục 2.2') },
      ],
    },
    {
      id: 'mass', title: 'Khối cơ và hình thái',
      blocks: [
        { type: 'formula', name: 'Khối cơ LV (g)', expr: '0,8 × 1,04 × [(IVSd + LVIDd + PWd)³ − LVIDd³] + 0,6', note: 'Tính bằng cm. Sai 1 mm được luỹ thừa ba: đo cẩn thận.', source: checked('ase-eacvi-chamber-2015', 'Bảng 5') },
        { type: 'formula', name: 'Bề dày thành tương đối', expr: 'RWT = 2 × PWd / LVIDd', note: '> 0,42 là đồng tâm.', source: checked('ase-eacvi-chamber-2015', 'Hình 6') },
        { type: 'bullets', items: ['LVMI tăng + RWT > 0,42 → phì đại đồng tâm', 'LVMI tăng + RWT ≤ 0,42 → phì đại lệch tâm', 'LVMI bình thường + RWT > 0,42 → tái cấu trúc đồng tâm'] },
      ],
    },
  ],
  cutoffs: [
    { id: 'lvef', parameter: { vi: 'LVEF (biplane)', en: 'LVEF' }, unit: '%', direction: 'low', limits: { male: [52, 41, 30], female: [54, 41, 30] }, otherEnd: { male: 72, female: 74 }, measurement: 'lvef', source: checked('ase-eacvi-chamber-2015', 'Bảng 4'), note: 'Trung bình quần thể 63 ± 5%.' },
    { id: 'lvedvi', parameter: { vi: 'LVEDVi', en: 'Indexed LVEDV' }, unit: 'mL/m²', direction: 'high', indexed: true, limits: { male: [74, 89, 100], female: [61, 70, 80] }, otherEnd: { male: 34, female: 29 }, measurement: 'lvedvi', source: checked('ase-eacvi-chamber-2015') },
    { id: 'lvesvi', parameter: { vi: 'LVESVi', en: 'Indexed LVESV' }, unit: 'mL/m²', direction: 'high', indexed: true, limits: { male: [31, 38, 45], female: [24, 32, 40] }, otherEnd: { male: 11, female: 8 }, measurement: 'lvesvi', source: checked('ase-eacvi-chamber-2015') },
    { id: 'lvedv', parameter: { vi: 'LVEDV', en: 'LVEDV' }, unit: 'mL', direction: 'high', limits: { male: [150, 174, 200], female: [106, 120, 130] }, otherEnd: { male: 62, female: 46 }, measurement: 'edv', source: checked('ase-eacvi-chamber-2015', 'Phụ lục, bảng 3') },
    { id: 'lvesv', parameter: { vi: 'LVESV', en: 'LVESV' }, unit: 'mL', direction: 'high', limits: { male: [61, 73, 85], female: [42, 55, 67] }, otherEnd: { male: 21, female: 14 }, measurement: 'esv', source: checked('ase-eacvi-chamber-2015', 'Phụ lục, bảng 3') },
    { id: 'lvmi', parameter: { vi: 'LVMI (đo tuyến tính)', en: 'LV mass index, linear' }, unit: 'g/m²', direction: 'high', indexed: true, limits: { male: [115, 131, 148], female: [95, 108, 121] }, otherEnd: { male: 49, female: 43 }, measurement: 'lvmi', source: checked('ase-eacvi-chamber-2015'), note: 'Ngưỡng 2D khác: nam 102, nữ 88 g/m².' },
    { id: 'rwt', parameter: { vi: 'RWT', en: 'Relative wall thickness' }, unit: '', direction: 'high', limits: { all: [0.42] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Đồng tâm' }], measurement: 'rwt', source: checked('ase-eacvi-chamber-2015', 'Bảng 6') },
  ],
  calculators: ['bsa', 'lv'],
  comparisons: [
    { id: 'lv-ref', topic: 'Khoảng tham chiếu LVEF và thể tích', verdict: 'same', ase: { text: 'LVEF bình thường: nam 52–72%, nữ 54–74%. LVEDVi tối đa 74 / 61 mL/m².', source: checked('ase-eacvi-chamber-2015') }, eacvi: { text: 'Cùng một văn bản đồng tác giả, cùng ngưỡng.', source: checked('ase-eacvi-chamber-2015') }, takeaway: 'Ghi "LVEF giảm" theo ngưỡng riêng cho nữ; 53% ở nữ đã là dưới bình thường.' },
    { id: 'lv-hf', topic: 'Phân nhóm suy tim theo LVEF', verdict: 'differs', ase: { text: 'AHA/ACC 2022: HFrEF ≤ 40%, HFmrEF 41–49%, HFpEF ≥ 50%, có nhóm HFimpEF.', source: checked('acc-aha-hf-2022') }, eacvi: { text: 'ESC 2026: bỏ HFmrEF. HFrEF khi < 50%; HFpEF khi ≥ 50% và chưa từng < 50%.', source: checked('esc-hf-2026') }, takeaway: 'Luôn ghi LVEF bằng số và nêu LVEF thấp nhất từng có. LVEF 45% là HFmrEF theo AHA nhưng là HFrEF theo ESC 2026.' },
    { id: 'lv-3d', topic: 'LVEF 3D', verdict: 'same', ase: { text: 'Ưu tiên 3D khi ảnh tốt vì không giả định hình học và lặp lại tốt hơn.', source: checked('ase-eacvi-chamber-2015', 'Mục 1.2 và 2.2') }, eacvi: { text: 'Cùng khuyến cáo; nhấn mạnh thể tích 3D lớn hơn 2D nên không so chéo hai phương pháp.', source: checked('ase-eacvi-chamber-2015', 'Mục 1.2') }, takeaway: 'Ghi rõ phương pháp cạnh con số.' },
  ],
  interventions: [
    { id: 'lv-icd', condition: 'LVEF ≤ 35%: ICD dự phòng tiên phát', accAha: { text: 'NYHA II–III sau ≥ 3 tháng điều trị tối ưu và ≥ 40 ngày sau nhồi máu.', cls: 'I', source: pending('acc-aha-hf-2022') }, esc: { text: 'Mốc của bản 2026 chưa được nhập vào bộ dữ liệu mẫu; bản 2021 dùng cùng mốc LVEF ≤ 35%. Đối chiếu nguyên bản trước khi dùng.', source: pending('esc-hf-2026') }, followUp: 'Đo lại LVEF sau 3 tháng điều trị tối ưu, cùng phương pháp.', actionId: 'low-ef' },
    { id: 'lv-crt', condition: 'LVEF ≤ 35%, blốc nhánh trái, QRS ≥ 150 ms: CRT', accAha: { text: 'NYHA II–IV còn triệu chứng dù điều trị tối ưu.', cls: 'I', source: pending('acc-aha-hf-2022') }, esc: { text: 'Cần nhập lại từ bản 2026.', source: pending('esc-hf-2026') } },
  ],
  actions: [
    {
      id: 'low-ef', title: 'LVEF dưới 50%: việc cần làm trước khi ký', source: pending('acc-aha-hf-2022'),
      intro: 'Mục tiêu là con số LVEF mà người đọc có thể dùng để ra quyết định thiết bị hoặc thuốc.',
      checklist: [
        { text: 'Có đủ LVEDV và LVESV biplane', measurement: 'lvef' },
        { text: 'Có BSA để chuẩn hoá thể tích', measurement: 'bsa' },
        { text: 'Không cụt mỏm: chiều dài A4C và A2C chênh < 10%' },
        { text: 'Đã so với lần siêu âm trước, cùng phương pháp' },
        { text: 'Đã loại huyết khối mỏm (thêm cản âm nếu mỏm mờ)' },
        { text: 'Đã mô tả vận động vùng theo 17 vùng' },
      ],
      flow: [
        { when: 'LVEF ≤ 35%', then: 'Nêu rõ trong kết luận; đo lại sau ≥ 3 tháng điều trị tối ưu để xét ICD/CRT', tone: 'go' },
        { when: 'LVEF 36–49%', then: 'Ghi cả hai cách gọi (HFmrEF theo AHA, HFrEF theo ESC 2026)', tone: 'watch' },
        { when: 'LVEF ≥ 50% nhưng từng < 50%', then: 'Nêu LVEF thấp nhất từng có; không gọi là HFpEF', tone: 'info' },
      ],
    },
  ],
  pitfalls: [
    {
      id: 'lv-foreshort', kind: 'pitfall', title: 'Cụt mỏm ở một trong hai mặt cắt', why: 'Biplane ghép hai mặt cắt; chỉ cần một mặt cắt bị cụt là thể tích sai.',
      correct: { visual: { kind: 'sector', view: 'a2c' }, caption: 'A2C đủ dài, mỏm mỏng.' },
      wrong: { visual: { kind: 'sector', view: 'a2c', tweak: { slide: [0.5, 2.4, 1.8], tiltDeg: 16 } }, caption: 'A2C cụt: LV ngắn và tròn.' },
      fix: ['Đo chiều dài LV ở cả hai mặt cắt trước khi vẽ', 'Chênh ≥ 10% thì lấy lại hình, không "sửa" bằng cách vẽ'], impact: 'LVEF cao giả, thường 5–10 điểm.',
    },
    {
      id: 'lv-plax-oblique', kind: 'pitfall', title: 'Đo LV trên PLAX bị xiên', why: 'Khi trục LV không vuông góc đường đo, LVIDd và bề dày thành đều dài giả. Sai số được luỹ thừa ba khi tính khối cơ.',
      correct: { visual: { kind: 'sector', view: 'plax' }, caption: 'Vách và thành dưới bên song song, nằm ngang.' },
      wrong: { visual: { kind: 'sector', view: 'plax', tweak: { rotateDeg: 32, slide: [-0.6, 0.8, 0] } }, caption: 'Xoay lệch: thành dày lên và lòng thất bầu dục.' },
      fix: ['Đo trực tiếp trên ảnh 2D thay vì M-mode khi không vuông góc được', 'Đường đo đi ngay dưới bờ tự do lá van hai lá'], impact: 'LVMI cao giả → chẩn đoán nhầm phì đại.',
    },
    { id: 'lv-pearl', kind: 'pearl', title: 'Nhìn vòng van trước khi đo', why: 'Vòng van hai lá dịch về mỏm dưới 8 mm gợi ý chức năng dọc giảm dù LVEF còn bình thường.', fix: ['Đo thêm GLS khi MAPSE thấp', 'Nghĩ tới amyloid, đái tháo đường, hẹp van ĐMC'] },
  ],
  keywords: ['LVEF', 'EF', 'Simpson', 'biplane', 'thể tích', 'khối cơ', 'phì đại', 'LVH', 'RWT', 'HFrEF'],
};
