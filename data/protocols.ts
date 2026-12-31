import { SEGMENTS, type Territory } from './segments';
import type { HeartVariant } from '@/lib/echo-engine/heartModel';
import type { CalculatorId, ModuleSlug, SourceRef, VisualSpec } from '@/lib/types';
import { TEE_PROTOCOLS } from './protocols-tee';
import type { ViewId } from './views';

export interface QuickProtocol {
  id: string;
  area: 'tee' | 'stress' | 'pocus' | 'paed';
  /** câu hỏi lâm sàng, viết như người chỉ định sẽ hỏi */
  question: string;
  method: string;
  /** không được làm, hoặc phải cân nhắc */
  avoid?: { absolute: string[]; relative?: string[]; source: SourceRef };
  /** `tee`: id trong TEE_STATIONS */
  steps: { text: string; view?: ViewId; tee?: string }[];
  table?: { title: string; head: string[]; rows: string[][]; source: SourceRef };
  visuals?: { label: string; caption: string; visual: VisualSpec }[];
  answers: { finding: string; meaning: string; tone: 'go' | 'watch' | 'stop' | 'info' }[];
  stop?: string;
  /** bẫy khi làm hoặc khi đọc */
  traps?: string[];
  /** máy tính cùng trang trả lời câu hỏi này */
  calculator?: CalculatorId;
  /** mở bảng chấm điểm vận động vùng */
  scoring?: boolean;
  related?: ModuleSlug;
  sources: SourceRef[];
}

const c = (id: string, locator?: string): SourceRef => ({ id, review: 'crosschecked', ...(locator ? { locator } : {}) });
const SBC = c('sbc-stress-2026'), BSE = c('bse-stress-2018');

/** Vận động LV khi một nhánh vành thiếu máu: vùng của nhánh đó có hệ số `weak`, phần còn lại là `rest`. */
const territory = (t: Territory, weak: number, rest: number): HeartVariant => ({ segments: SEGMENTS.map((s) => (s.territory === t ? weak : rest)) });
const HYPER: HeartVariant = { segments: new Array(17).fill(1.2) };
const ES = 0.36;

export const PROTOCOLS: QuickProtocol[] = [
  ...TEE_PROTOCOLS,
  /* ================= GẮNG SỨC ================= */
  {
    id: 'st-ischemia', area: 'stress', question: 'Đau ngực: có thiếu máu cục bộ không?', method: 'Gắng sức thể lực là lựa chọn đầu nếu bệnh nhân chạy hoặc đạp được',
    avoid: {
      absolute: ['Nhồi máu cơ tim mới, đau thắt ngực không ổn định', 'Loạn nhịp có triệu chứng chưa kiểm soát', 'Hẹp van ĐMC khít có triệu chứng', 'Suy tim mất bù', 'Viêm cơ tim, viêm màng ngoài tim cấp', 'Huyết áp trên 200/110 mmHg'],
      source: BSE,
    },
    steps: [
      { text: 'Ngừng thuốc làm chậm nhịp 48 giờ nếu mục đích là chẩn đoán' },
      { text: 'Ghi A4C, A2C, A3C và PSAX lúc nghỉ; dùng chất cản âm nếu từ hai vùng liền nhau không thấy rõ', view: 'a4c' },
      { text: 'Thảm chạy theo Bruce, hoặc xe đạp tăng 25 W mỗi 2–3 phút ở 60 vòng/phút' },
      { text: 'Đạt ít nhất 85% của (220 − tuổi)' },
      { text: 'Sau thảm chạy, ghi đủ hình trong 60–90 giây' },
      { text: 'Đặt hình nghỉ và hình đỉnh cạnh nhau, chấm từng vùng' },
    ],
    visuals: [
      { label: 'Đỉnh gắng sức, bình thường', caption: 'Mọi vùng dày lên nhiều, buồng LV nhỏ hơn lúc nghỉ.', visual: { kind: 'sector', view: 'a2c', phase: ES, variant: HYPER } },
      { label: 'Thiếu máu LAD', caption: 'Thành trước và mỏm không dày lên, thành dưới tăng động.', visual: { kind: 'sector', view: 'a2c', phase: ES, variant: territory('LAD', 0, 1.2) } },
      { label: 'Thiếu máu RCA', caption: 'Thành dưới không dày lên, thành trước tăng động.', visual: { kind: 'sector', view: 'a2c', phase: ES, variant: territory('RCA', 0, 1.2) } },
    ],
    table: {
      title: 'Đọc từng vùng: nghỉ so với đỉnh', head: ['Lúc nghỉ', 'Lúc đỉnh', 'Nghĩa là'], source: c('bse-stress-2018', 'Bảng 6'),
      rows: [['Bình thường', 'Tăng động', 'Bình thường'], ['Bình thường', 'Giảm, vô hoặc loạn động', 'Thiếu máu cục bộ'], ['Giảm động', 'Giảm động như cũ', 'Hoại tử không xuyên thành'], ['Vô động', 'Vô hoặc loạn động', 'Sẹo']],
    },
    answers: [
      { finding: 'Mọi vùng tăng động, LVESV nhỏ lại, đã đạt nhịp đích', meaning: 'Âm tính', tone: 'go' },
      { finding: 'Rối loạn vận động mới ở từ hai vùng', meaning: 'Dương tính: ghi vùng, nhánh nghi ngờ và nhịp tim lúc xuất hiện', tone: 'stop' },
      { finding: 'LV giãn ra hoặc LVEF giảm', meaning: 'Gợi ý bệnh nhiều nhánh', tone: 'stop' },
      { finding: 'Không có rối loạn vận động nhưng chưa đạt nhịp đích', meaning: 'Không kết luận được: ghi rõ nhịp đã đạt', tone: 'watch' },
      { finding: 'Dưới 7 METs ở nam, dưới 5 METs ở nữ', meaning: 'Tiên lượng xấu hơn, kể cả khi hình âm tính', tone: 'watch' },
    ],
    stop: 'Dừng khi đạt nhịp đích, xuất hiện rối loạn vận động ở từ hai vùng, triệu chứng không chịu được, loạn nhịp phức tạp, tụt huyết áp, hoặc huyết áp tâm thu từ 220 mmHg (tâm trương từ 120 mmHg).',
    traps: ['Chấm độ dày lên của thành, không chấm hướng di chuyển: vùng yếu vẫn bị vùng lành kéo theo.', 'Nghi một vùng bất thường thì xác nhận ở mặt cắt thứ hai trước khi gọi dương tính.'],
    calculator: 'stress', scoring: true, related: 'lv-systolic', sources: [SBC, BSE, c('ase-stress-2020')],
  },
  {
    id: 'st-dobutamine', area: 'stress', question: 'Không chạy, không đạp được: tìm thiếu máu bằng dobutamine', method: 'Liều cao, có atropine nếu chưa đạt nhịp đích. Hai người làm, một người thành thạo hồi sinh nâng cao',
    avoid: {
      absolute: ['Nhồi máu cơ tim trong 3–5 ngày, đau thắt ngực không ổn định', 'Suy tim cấp', 'Huyết khối LV mới hoặc di động', 'Loạn nhịp thất chưa kiểm soát, block nhĩ–thất độ cao', 'Hẹp van ĐMC khít có triệu chứng, HCM tắc nghẽn', 'Viêm nội tâm mạc, viêm cơ tim, viêm màng ngoài tim cấp', 'Thuyên tắc phổi cấp', 'Huyết áp trên 200/110 mmHg'],
      relative: ['Phình ĐMC ngực hoặc mạch não', 'Đột quỵ mới', 'Hẹp van ĐMC vừa', 'Chênh áp LVOT lúc nghỉ trên 30 mmHg', 'Nhịp nhanh trên thất từng cơn', 'Cường giáp, thiếu máu nặng'],
      source: SBC,
    },
    steps: [
      { text: 'Nhịn ăn 4–6 giờ; ngừng chẹn beta 3–4 ngày nếu mục đích là chẩn đoán' },
      { text: 'Ghi bốn mặt cắt lúc nghỉ', view: 'a4c' },
      { text: 'Tăng liều theo bảng; ghi hình ở liều thấp, liều đỉnh và lúc hồi phục' },
      { text: 'Chưa đạt nhịp đích ở 40 µg/kg/phút: thêm atropine' },
      { text: 'Luôn có sẵn metoprolol tĩnh mạch để đảo tác dụng' },
    ],
    table: {
      title: 'Liều', head: ['Thuốc', 'Cách dùng'], source: c('sbc-stress-2026'),
      rows: [['Dobutamine', '5 → 10 → 20 → 30 → 40 µg/kg/phút, mỗi bậc 3 phút'], ['Atropine', '0,25–0,5 mg mỗi 30–60 giây, tổng tối đa 2 mg; người già hoặc nhỏ con dùng 0,25 mg. BSE giới hạn 1,2 mg'], ['Metoprolol', '1–10 mg tĩnh mạch khi cần đảo tác dụng']],
    },
    answers: [
      { finding: 'Rối loạn vận động mới hoặc nặng thêm', meaning: 'Dương tính: ghi liều và nhịp tim lúc xuất hiện', tone: 'stop' },
      { finding: 'Vùng yếu lúc nghỉ, khá lên ở liều thấp rồi xấu đi', meaning: 'Hai pha: cơ còn sống và thiếu máu', tone: 'stop' },
      { finding: 'Mọi vùng tăng động tới liều đỉnh, đạt nhịp đích', meaning: 'Âm tính', tone: 'go' },
    ],
    stop: 'Dừng ngay khi huyết áp tâm thu giảm trên 10 mmHg kèm triệu chứng, nhịp nhanh thất kéo dài, ST chênh lên trên 1 mm kèm triệu chứng, hoặc có triệu chứng thần kinh.',
    traps: ['Tụt huyết áp với LV nhỏ, tăng động: đo LVOT trước khi kết luận thiếu máu, dobutamine có thể gây tắc nghẽn động.', 'Còn dùng chẹn beta làm giảm độ nhạy: ghi rõ trong báo cáo.'],
    calculator: 'stress', scoring: true, related: 'lv-systolic', sources: [SBC, BSE, c('ase-stress-2020')],
  },
  {
    id: 'st-vaso', area: 'stress', question: 'Dobutamine không phù hợp: dùng thuốc giãn mạch thế nào?', method: 'Dipyridamole, adenosine hoặc regadenoson; đo được cả dự trữ mạch vành ở LAD',
    avoid: { absolute: ['Co thắt phế quản đang hoạt động, tắc nghẽn đường thở nặng', 'Block nhĩ–thất độ 2–3 chưa có máy tạo nhịp', 'Huyết áp tâm thu dưới 90 mmHg', 'Đau thắt ngực không ổn định, huyết động không ổn'], source: SBC },
    steps: [
      { text: 'Không cà phê, trà, sô-cô-la, nước ngọt có caffeine trong 24 giờ' },
      { text: 'Đo vận tốc tâm trương ở LAD đoạn giữa – xa lúc nghỉ' },
      { text: 'Truyền thuốc theo bảng, theo dõi điện tim, huyết áp, SpO₂ liên tục' },
      { text: 'Đo lại LAD lúc giãn mạch tối đa, cùng góc Doppler; ghi vận động vùng', view: 'a4c' },
      { text: 'Dipyridamole: có sẵn aminophylline, dùng cả khi kết thúc bình thường' },
    ],
    table: {
      title: 'Liều', head: ['Thuốc', 'Cách dùng'], source: c('sbc-stress-2026'),
      rows: [['Dipyridamole', '0,84 mg/kg trong 6 phút, rồi theo dõi 4 phút'], ['Adenosine', '140 µg/kg/phút trong 6 phút'], ['Regadenoson', '0,4 mg tiêm trong 10 giây, không chỉnh theo cân nặng']],
    },
    answers: [
      { finding: 'Dự trữ mạch vành từ 2,0 và không có rối loạn vận động', meaning: 'Bình thường', tone: 'go' },
      { finding: 'Dự trữ dưới 2,0, vận động vùng bình thường', meaning: 'Hẹp nhánh LAD hoặc rối loạn vi mạch', tone: 'watch' },
      { finding: 'Rối loạn vận động mới', meaning: 'Dương tính', tone: 'stop' },
    ],
    calculator: 'reserve', scoring: true, sources: [SBC],
  },
  {
    id: 'st-viability', area: 'stress', question: 'Vùng vô động sau nhồi máu: cơ còn sống không?', method: 'Dobutamine liều thấp, tăng chậm, rồi lên liều cao nếu an toàn. Có thể làm khi còn dùng chẹn beta',
    steps: [
      { text: 'Chấm điểm 16 hoặc 17 vùng lúc nghỉ', view: 'a4c' },
      { text: 'Truyền 2,5 hoặc 5 → 7,5 → 10 → 20 µg/kg/phút, mỗi bậc 3–5 phút' },
      { text: 'Ghi hình từng bậc; tìm vùng dày lên được ở liều thấp' },
      { text: 'Lên liều cao để tìm pha thứ hai (xấu lại)' },
    ],
    visuals: [
      { label: 'Lúc nghỉ', caption: 'Vùng LAD vô động.', visual: { kind: 'sector', view: 'psax-pm', phase: ES, variant: territory('LAD', 0, 1) } },
      { label: 'Liều thấp', caption: 'Vùng LAD dày lên được: cơ còn sống.', visual: { kind: 'sector', view: 'psax-pm', phase: ES, variant: territory('LAD', 0.7, 1.1) } },
      { label: 'Liều cao', caption: 'Vùng LAD lại vô động: còn sống và đang thiếu máu.', visual: { kind: 'sector', view: 'psax-pm', phase: ES, variant: territory('LAD', 0, 1.2) } },
    ],
    answers: [
      { finding: 'Khá lên ở liều thấp, xấu đi ở liều cao (hai pha)', meaning: 'Dấu hiệu dự báo hồi phục sau tái thông tốt nhất', tone: 'go' },
      { finding: 'Khá lên và giữ được', meaning: 'Còn sống, không thấy thiếu máu', tone: 'go' },
      { finding: 'Vô động ở mọi liều', meaning: 'Sẹo: ít khả năng hồi phục', tone: 'watch' },
    ],
    traps: ['Đếm số vùng hai pha: từ bốn vùng vô động trở lên có giá trị dự báo cao nhất.'],
    scoring: true, related: 'lv-systolic', sources: [SBC, BSE],
  },
  {
    id: 'st-lflg', area: 'stress', question: 'AVA từ 1,0 cm² trở xuống nhưng chênh áp thấp, LVEF dưới 50%: hẹp thật hay giả?', method: 'Dobutamine liều thấp, tối đa 20 µg/kg/phút. Không dùng cho thể dòng thấp nghịch lý (LVEF bảo tồn)',
    steps: [
      { text: 'Đo đường kính LVOT một lần, dùng cho mọi bậc', view: 'plax' },
      { text: 'Mỗi bậc: VTI LVOT, VTI van ĐMC, chênh áp trung bình, thời gian tống máu', view: 'a5c' },
      { text: 'SV tăng ít nhất 20% không?' },
      { text: 'Không tăng đủ: tính AVA quy đổi về 250 mL/s, hoặc chụp CT đo điểm vôi' },
    ],
    visuals: [
      { label: 'Hẹp khít thật', caption: 'SV tăng, vận tốc và chênh áp tăng mạnh, AVA không đổi.', visual: { kind: 'spectral', trace: 'cw-av', amps: { av: 4.3, avAt: 115 } } },
      { label: 'Hẹp giả khít', caption: 'SV tăng, vận tốc tăng ít, đỉnh sớm: van mở thêm được.', visual: { kind: 'spectral', trace: 'cw-av', amps: { av: 2.9, avAt: 70 } } },
    ],
    answers: [
      { finding: 'AVA còn ≤ 1,0 cm² và chênh áp trung bình từ 40 mmHg', meaning: 'Hẹp khít thật', tone: 'stop' },
      { finding: 'AVA tăng trên 1,0 cm²', meaning: 'Hẹp giả khít: điều trị suy tim, theo dõi', tone: 'go' },
      { finding: 'SV tăng dưới 20%', meaning: 'Không có dự trữ dòng: AVA quy đổi hoặc điểm vôi CT', tone: 'watch' },
    ],
    stop: 'Dừng khi nhịp tim tăng trên 20 nhịp/phút, có loạn nhịp hoặc tụt huyết áp.',
    calculator: 'lflg', related: 'aortic-stenosis', sources: [SBC, c('eacvi-ase-stress-2017')],
  },
  {
    id: 'st-as', area: 'stress', question: 'Hẹp khít van ĐMC nhưng nói không có triệu chứng', method: 'Gắng sức thể lực có giám sát. Không làm khi đã có triệu chứng rõ',
    avoid: { absolute: ['Hẹp khít có triệu chứng: đã đủ chỉ định can thiệp, gắng sức chỉ thêm nguy cơ'], source: SBC },
    steps: [
      { text: 'Đo chênh áp trung bình, TR Vmax, LVEF lúc nghỉ', view: 'a5c' },
      { text: 'Gắng sức tăng dần, hỏi triệu chứng và đo huyết áp ở mỗi bậc' },
      { text: 'Đo lại chênh áp trung bình và TR Vmax lúc đỉnh', view: 'a5c' },
    ],
    answers: [
      { finding: 'Xuất hiện triệu chứng hoặc tụt huyết áp', meaning: 'Không còn là hẹp không triệu chứng', tone: 'stop' },
      { finding: 'Chênh áp trung bình tăng trên 20 mmHg', meaning: 'Nguy cơ biến cố cao hơn', tone: 'watch' },
      { finding: 'sPAP vượt 60 mmHg', meaning: 'Nguy cơ biến cố cao hơn', tone: 'watch' },
      { finding: 'Không triệu chứng, huyết áp tăng, chênh áp ít đổi', meaning: 'Theo dõi định kỳ', tone: 'go' },
    ],
    calculator: 'exvalve', related: 'aortic-stenosis', sources: [SBC, c('eacvi-ase-stress-2017')],
  },
  {
    id: 'st-mitral', area: 'stress', question: 'Bệnh van hai lá: triệu chứng không khớp mức độ lúc nghỉ', method: 'Gắng sức thể lực, tốt nhất là xe đạp nằm nghiêng để đo được trong lúc đạp',
    steps: [
      { text: 'Đo chênh áp trung bình, EROA, TR Vmax, LVEF, GLS, TAPSE lúc nghỉ', view: 'a4c' },
      { text: 'Lặp lại ở tải thấp và lúc đỉnh', view: 'a4c' },
      { text: 'Ghi nhịp tim cùng mỗi lần đo chênh áp' },
    ],
    table: {
      title: 'Dấu hiệu bất thường lúc đỉnh', head: ['Bệnh van', 'Mốc'], source: SBC,
      rows: [['Hẹp hai lá', 'Chênh áp trung bình > 15 mmHg, hoặc sPAP > 60 mmHg'], ['Hở hai lá tiên phát', 'EROA tăng thêm > 10 mm²; sPAP > 60 mmHg; TAPSE < 19 mm'], ['Hở hai lá tiên phát: mất dự trữ cơ tim', 'LVEF tăng không quá 5% hoặc GLS tăng không quá 2%']],
    },
    answers: [
      { finding: 'Vượt mốc kèm triệu chứng', meaning: 'Bệnh van giải thích được triệu chứng: hội chẩn can thiệp', tone: 'stop' },
      { finding: 'Không vượt mốc ở mức gắng sức đủ', meaning: 'Tìm nguyên nhân khác', tone: 'go' },
    ],
    calculator: 'exvalve', related: 'mitral-regurgitation', sources: [SBC, c('eacvi-ase-stress-2017')],
  },
  {
    id: 'st-diastolic', area: 'stress', question: 'Khó thở khi gắng sức, siêu âm lúc nghỉ gần bình thường', method: 'Xe đạp nằm nghiêng, bắt đầu 25 W, tăng 25 W mỗi 2–3 phút, 60 vòng/phút',
    steps: [
      { text: 'Đo E, e′ vách và bên, TR Vmax lúc nghỉ', view: 'a4c' },
      { text: 'Đo lại ở tải thấp và tải đỉnh' },
      { text: 'Với thảm chạy: ghi vận động vùng trong 60–90 giây đầu, chờ nhịp xuống dưới 100–110 để E và A tách ra rồi đo Doppler' },
    ],
    answers: [
      { finding: 'E/e′ trung bình từ 14 (hoặc vách từ 15) và TR Vmax từ 3,2 m/s', meaning: 'Áp lực đổ đầy tăng khi gắng sức: ủng hộ HFpEF', tone: 'stop' },
      { finding: 'E/e′ như trên, TR Vmax trên 2,8 nhưng dưới 3,2 m/s', meaning: 'Có khả năng HFpEF: cân nhắc đo huyết động xâm lấn', tone: 'watch' },
      { finding: 'E/e′ dưới 10 và TR Vmax dưới 2,8 m/s', meaning: 'Bình thường: tìm nguyên nhân khác', tone: 'go' },
      { finding: 'Chỉ TR Vmax tăng', meaning: 'Không đủ kết luận: người khoẻ gắng sức mạnh cũng có thể vượt mốc', tone: 'info' },
    ],
    traps: ['Mốc TR Vmax khác nhau giữa các tài liệu: SBC 2026 dùng 2,8, ASE 2025 dùng 3,2, HFA/ESC dùng 3,4 m/s. Ghi rõ đang đọc theo tài liệu nào.'],
    calculator: 'exdiastolic', related: 'diastolic-function', sources: [c('ase-diastolic-2025', 'Mục 13'), SBC, c('eacvi-ase-stress-2017')],
  },
  {
    id: 'st-hcm', area: 'stress', question: 'HCM còn triệu chứng, chênh áp lúc nghỉ dưới 50 mmHg', method: 'Gắng sức thể lực là cách được khuyên dùng nhất. Khác các chỉ định khác: không ngừng chẹn beta',
    steps: [
      { text: 'CW LVOT lúc nghỉ, Valsalva và đứng', view: 'a5c' },
      { text: 'Đo lúc đỉnh và ngay sau khi dừng, ở tư thế đứng', view: 'a3c' },
      { text: 'Tách phổ LVOT khỏi phổ hở hai lá' },
      { text: 'Ghi huyết áp ở mỗi bậc' },
    ],
    visuals: [
      { label: 'Phổ LVOT động', caption: 'Tăng chậm rồi vọt lên cuối tâm thu, hình dao găm.', visual: { kind: 'spectral', trace: 'cw-lvot-dyn', amps: { lvotDyn: 4.2 } } },
      { label: 'Phổ hở hai lá', caption: 'Bắt đầu ngay đầu tâm thu, kéo dài qua lúc van ĐMC đóng, vận tốc cao hơn.', visual: { kind: 'spectral', trace: 'cw-mr', amps: { mr: 5.8 } } },
    ],
    answers: [
      { finding: 'Chênh áp từ 50 mmHg', meaning: 'Tắc nghẽn có ý nghĩa', tone: 'stop' },
      { finding: 'Chưa tới 50 mmHg ở mọi tư thế và nghiệm pháp', meaning: 'Tìm nguyên nhân khác của triệu chứng: hở hai lá, tâm trương, mạch vành', tone: 'info' },
      { finding: 'Huyết áp không tăng hoặc giảm khi gắng sức', meaning: 'Đáp ứng bất thường: ghi vào báo cáo', tone: 'watch' },
    ],
    stop: 'Dừng khi huyết áp tâm thu giảm trên 10 mmHg, choáng, đau ngực hoặc loạn nhịp.',
    related: 'hcm', sources: [SBC, c('ase-hcm-2022')],
  },
  {
    id: 'st-abcde', area: 'stress', question: 'Không có rối loạn vận động vùng: có yên tâm được chưa?', method: 'Đọc thêm bốn bước cùng một lần gắng sức (ABCDE)',
    steps: [
      { text: 'A: vận động vùng', view: 'a4c' },
      { text: 'B: đếm B-lines ở phổi lúc nghỉ và sau gắng sức' },
      { text: 'C: dự trữ co bóp, tỉ số huyết áp tâm thu / LVESV' },
      { text: 'D: dự trữ vận tốc ở LAD' },
      { text: 'E: dự trữ nhịp tim trên điện tim' },
    ],
    table: {
      title: 'Mốc bình thường', head: ['Bước', 'Gắng sức hoặc dobutamine', 'Thuốc giãn mạch'], source: c('abcde-stress-2021'),
      rows: [['A', 'Không có rối loạn mới', 'Không có rối loạn mới'], ['C', '> 2,0', '> 1,1'], ['D', '> 2,0', '> 2,0'], ['E', '≥ 1,80', '≥ 1,22']],
    },
    answers: [
      { finding: 'Cả năm bước bình thường', meaning: 'Nhóm nguy cơ thấp nhất', tone: 'go' },
      { finding: 'Càng nhiều bước bất thường', meaning: 'Nguy cơ càng cao, dù bước A âm tính', tone: 'watch' },
    ],
    calculator: 'reserve', sources: [c('abcde-stress-2021')],
  },

  /* ================= POCUS ================= */
  {
    id: 'po-shock', area: 'pocus', question: 'Sốc không rõ nguyên nhân', method: 'Dưới sườn trước, rồi cạnh ức và mỏm. Trả lời bốn câu có hoặc không',
    steps: [{ text: 'Có dịch quanh tim không?', view: 'sc-4c' }, { text: 'LV co bóp thế nào khi nhìn ước lượng?', view: 'psax-pm' }, { text: 'RV có bằng hoặc lớn hơn LV không?', view: 'a4c' }, { text: 'IVC nhỏ và xẹp, hay giãn và cố định?', view: 'sc-ivc' }],
    visuals: [
      { label: 'Chèn ép tim', caption: 'Dịch quanh tim, thành tự do RV lõm đầu tâm trương.', visual: { kind: 'sector', view: 'sc-4c', phase: 0.47, variant: { effusion: 1.5, rvCollapse: 0.9, raCollapse: 0.8, ivcScale: 1.35 } } },
      { label: 'Quá tải RV', caption: 'RV lớn hơn LV, vách bị đẩy sang trái.', visual: { kind: 'sector', view: 'a4c', phase: 0, variant: { rvScale: 1.32, septalFlatten: 0.7, rvAkinesis: 0.95, raScale: 1.15 } } },
      { label: 'LV giảm co nặng', caption: 'Cuối tâm thu mà buồng LV vẫn lớn, thành gần như không dày lên.', visual: { kind: 'sector', view: 'a4c', phase: ES, variant: { contractility: 0.22, lvDilate: 0.45, laScale: 1.15 } } },
    ],
    answers: [
      { finding: 'Dịch, IVC giãn cố định, buồng phải lõm', meaning: 'Chèn ép tim', tone: 'stop' },
      { finding: 'RV bằng hoặc lớn hơn LV, vách dẹt', meaning: 'Thuyên tắc phổi, hoặc nhồi máu RV', tone: 'stop' },
      { finding: 'LV giảm co nặng', meaning: 'Sốc tim', tone: 'stop' },
      { finding: 'LV tăng động, buồng tim nhỏ, IVC dưới 1 cm hoặc xẹp', meaning: 'Giảm thể tích hoặc sốc phân bố: tìm chảy máu', tone: 'watch' },
    ],
    traps: ['RV giãn từ trước do tăng áp phổi mạn trông giống thuyên tắc cấp: xem thêm bề dày thành RV và hồ sơ cũ.', 'Dịch máu cục có thể sáng như mô: đừng loại trừ chèn ép chỉ vì không thấy vùng đen.'],
    calculator: 'tamponade', related: 'pericardial-effusion', sources: [c('pocus-arrest-review-2025'), c('sccm-ccus-2024'), c('ase-focus-2013')],
  },
  {
    id: 'po-dyspnea', area: 'pocus', question: 'Khó thở cấp: do tim hay do phổi?', method: 'Tim, phổi tám vùng, rồi ép tĩnh mạch đùi và khoeo',
    steps: [{ text: 'Mỗi bên bốn vùng phổi: đếm B-lines trong một khoang liên sườn' }, { text: 'Tràn dịch màng phổi? Màng phổi có trượt không?' }, { text: 'LV co bóp thế nào khi nhìn ước lượng?', view: 'plax' }, { text: 'Kích thước RV', view: 'a4c' }, { text: 'Ép tĩnh mạch đùi, khoeo' }],
    visuals: [
      { label: 'A-lines', caption: 'Vạch ngang lặp lại đều nhau: phổi đầy khí, ít khả năng phù phổi.', visual: { kind: 'lung', pattern: 'a-lines' } },
      { label: 'B-lines', caption: 'Vạch dọc sáng từ màng phổi đi hết màn hình và xoá A-lines. Từ ba vạch là vùng dương tính.', visual: { kind: 'lung', pattern: 'b-lines' } },
    ],
    answers: [
      { finding: 'Từ hai vùng dương tính ở mỗi bên, màng phổi mịn', meaning: 'Phù phổi do tim: đối chiếu lâm sàng và LV', tone: 'stop' },
      { finding: 'RV giãn, tĩnh mạch không ép xẹp', meaning: 'Thuyên tắc phổi', tone: 'stop' },
      { finding: 'B-lines một bên hoặc phân bố không đều', meaning: 'Không điển hình cho phù phổi do tim: tìm nguyên nhân ở phổi', tone: 'watch' },
      { finding: 'A-lines hai bên, tim bình thường', meaning: 'Ít khả năng phù phổi: tìm nguyên nhân khác, kể cả thuyên tắc phổi', tone: 'info' },
    ],
    traps: ['Tắt hài hoà mô và các bộ lọc làm mịn: chúng xoá mất B-lines.'],
    related: 'pulmonary-embolism', sources: [c('pocus-hf-review-2024'), c('pocus-arrest-review-2025'), c('sccm-ccus-2024')],
  },
  {
    id: 'po-lung', area: 'pocus', question: 'Phổi: tràn khí hay tràn dịch?', method: 'Đầu dò dọc, lấy hai xương sườn và màng phổi ở giữa làm mốc',
    steps: [{ text: 'Tìm đường màng phổi giữa hai bóng xương sườn' }, { text: 'Tràn khí: nhìn trượt màng phổi ở vùng cao nhất của ngực, bệnh nhân nằm ngửa; lưu clip hoặc M-mode' }, { text: 'Tràn dịch: tìm vòm hoành ở góc sườn hoành hai bên' }, { text: 'Đặt một điểm hội tụ đúng mức màng phổi' }],
    visuals: [
      { label: 'Màng phổi trượt', caption: 'M-mode: trên màng phổi là sọc ngang, dưới là hạt như bãi cát.', visual: { kind: 'lung', pattern: 'mmode-sliding' } },
      { label: 'Không trượt', caption: 'M-mode: sọc ngang cả trên lẫn dưới. Nghi tràn khí tại chỗ đặt đầu dò.', visual: { kind: 'lung', pattern: 'mmode-still' } },
      { label: 'Tràn dịch màng phổi', caption: 'Vùng trống âm trên vòm hoành, phổi xẹp nằm trong dịch.', visual: { kind: 'lung', pattern: 'effusion' } },
    ],
    answers: [
      { finding: 'Có trượt, hoặc có B-lines, hoặc phổi đập theo tim', meaning: 'Loại trừ tràn khí ngay tại vùng đang đặt đầu dò', tone: 'go' },
      { finding: 'Không trượt, không B-lines, không phổi đập', meaning: 'Nghi tràn khí. Bệnh nhân đang sốc thì xử trí ngay, không chờ thêm hình', tone: 'stop' },
      { finding: 'Thấy cột sống phía trên vòm hoành', meaning: 'Có dịch màng phổi', tone: 'watch' },
    ],
    traps: ['Mất trượt riêng lẻ chưa đủ để kết luận tràn khí: tìm tiếp B-lines và dấu phổi đập theo tim.', 'Tắt các bộ lọc làm mịn hình: chúng xoá mất dấu hiệu.'],
    sources: [c('pocus-arrest-review-2025')],
  },
  {
    id: 'po-arrest', area: 'pocus', question: 'Ngừng tuần hoàn: có nguyên nhân đảo ngược được không?', method: 'Đặt sẵn đầu dò trong lúc ép tim, chỉ ghi clip trong khoảng dừng kiểm tra mạch, tối đa 10 giây',
    steps: [{ text: 'Người có kinh nghiệm làm, không phải người đang ép tim' }, { text: 'Dưới sườn, một người đếm giây thành tiếng', view: 'sc-4c' }, { text: 'Ghi clip rồi ép tim lại ngay' }, { text: 'Đọc clip khi đã tiếp tục ép tim' }],
    answers: [
      { finding: 'Dịch quanh tim', meaning: 'Chèn ép tim: chọc hoặc mở dẫn lưu', tone: 'stop' },
      { finding: 'Không trượt màng phổi', meaning: 'Tràn khí áp lực: giải áp', tone: 'stop' },
      { finding: 'RV giãn lớn', meaning: 'Có thể thuyên tắc phổi. RV cũng giãn sau vài phút ngừng tim: cần thêm bằng chứng', tone: 'watch' },
      { finding: 'Tim còn co', meaning: 'Có hoạt động cơ học: tiếp tục hồi sức, tìm nguyên nhân', tone: 'watch' },
    ],
    stop: 'Không kéo dài khoảng dừng ép tim để lấy hình đẹp. Không dùng riêng hình siêu âm để quyết định ngừng hồi sức.',
    traps: ['Mức khuyến cáo khác nhau: SCCM 2024 cho phép dùng hoặc không dùng (bằng chứng rất thấp); AHA 2025 chỉ nêu có thể cân nhắc nếu không làm gián đoạn ép tim.'],
    sources: [c('erc-als-2021', 'Đối chiếu qua Life 2025;15:646'), c('aha-als-2025', 'Bản tóm tắt'), c('sccm-ccus-2024')],
  },
  {
    id: 'po-congestion', area: 'pocus', question: 'Suy tim hoặc suy thận: còn sung huyết tĩnh mạch không?', method: 'VExUS: IVC là cửa vào, sau đó đo tĩnh mạch gan, cửa và trong thận',
    steps: [{ text: 'Đo IVC; dưới 2 cm thì dừng, ghi VExUS 0', view: 'sc-ivc' }, { text: 'PW tĩnh mạch gan: so sóng S với D, cần điện tim', view: 'sc-ivc' }, { text: 'PW tĩnh mạch cửa: (Vmax − Vmin) / Vmax' }, { text: 'PW tĩnh mạch trong thận: liên tục, hai pha hay một pha' }],
    visuals: [
      { label: 'Tĩnh mạch gan: S đảo', caption: 'Sóng S vọt lên trên đường nền, chỉ còn D về tim.', visual: { kind: 'spectral', trace: 'pw-hv', amps: { hvS: 0.25 }, beats: 3 } },
      { label: 'Tĩnh mạch cửa: dao động mạnh', caption: 'Bình thường gần như phẳng. Dao động trên 50% là bất thường nặng.', visual: { kind: 'spectral', trace: 'pw-portal', amps: { portalPf: 0.75 }, beats: 3 } },
      { label: 'Tĩnh mạch thận: một pha', caption: 'Chỉ còn dòng tâm trương, mất dòng tâm thu.', visual: { kind: 'spectral', trace: 'pw-renal', amps: { renal: 2 }, beats: 3 } },
    ],
    table: {
      title: 'Ba mức của từng tĩnh mạch', head: ['Tĩnh mạch', 'Bình thường', 'Nhẹ', 'Nặng'], source: c('vexus-review-2025'),
      rows: [['Gan', 'S lớn hơn D', 'S nhỏ hơn D', 'S đảo ngược'], ['Cửa', 'Dao động tới 30%', '30–50%', 'Trên 50%'], ['Trong thận', 'Liên tục', 'Hai pha', 'Một pha']],
    },
    answers: [
      { finding: 'IVC giãn, không tĩnh mạch nào bất thường nặng', meaning: 'VExUS 1', tone: 'info' },
      { finding: 'Một tĩnh mạch bất thường nặng', meaning: 'VExUS 2', tone: 'watch' },
      { finding: 'Từ hai tĩnh mạch bất thường nặng', meaning: 'VExUS 3: sung huyết nặng, liên quan tổn thương thận cấp', tone: 'stop' },
    ],
    traps: ['Hở ba lá và thông động–tĩnh mạch trong xơ gan cũng làm tĩnh mạch cửa dao động: ghi kèm hai tình trạng này.', 'Mốc IVC 2 cm cần chỉnh ở vận động viên, người rất nhỏ hoặc rất to, và khi áp lực ổ bụng cao.'],
    calculator: 'vexus', sources: [c('vexus-review-2025'), c('pocus-hf-review-2024')],
  },
  {
    id: 'po-limits', area: 'pocus', question: 'Khi nào POCUS chưa đủ?', method: 'POCUS trả lời câu hỏi có hoặc không. Các tình huống sau cần siêu âm tim đầy đủ',
    steps: [{ text: 'Ghi câu hỏi, cửa sổ đã xem và chất lượng hình' }, { text: 'Lưu clip, không chỉ lưu ảnh tĩnh' }, { text: 'Ghi điều KHÔNG đánh giá được' }],
    answers: [
      { finding: 'Nghi bệnh van, viêm nội tâm mạc, bóc tách ĐMC', meaning: 'Siêu âm đầy đủ hoặc TEE, CT', tone: 'stop' },
      { finding: 'Hình không trả lời được câu hỏi', meaning: 'Không ghi “bình thường”: ghi không đánh giá được', tone: 'watch' },
      { finding: 'Phát hiện ngoài phạm vi câu hỏi', meaning: 'Chỉ định siêu âm đầy đủ', tone: 'watch' },
    ],
    related: 'tte-protocol', sources: [c('ase-focus-2013')],
  },

  /* ================= NHI ================= */
  {
    id: 'pd-first', area: 'paed', question: 'Lần siêu âm đầu của trẻ: đi theo từng đoạn', method: 'Bắt đầu dưới sườn; hiển thị theo quy ước giải phẫu của labo nhi',
    steps: [{ text: 'Situs, IVC và ĐMC so với cột sống', view: 'sc-ivc' }, { text: 'Tĩnh mạch hệ thống và tĩnh mạch phổi đổ về đâu', view: 'sc-4c' }, { text: 'Nối nhĩ–thất, nối thất–đại động mạch', view: 'sc-4c' }, { text: 'Vách liên nhĩ và liên thất: quét liên tục, có màu', view: 'psax-pm' }, { text: 'Hai đường ra, van bán nguyệt, gốc động mạch vành', view: 'psax-av' }, { text: 'Quai ĐMC, eo ĐMC, ống động mạch', view: 'ssn' }],
    answers: [
      { finding: 'Mọi số đo', meaning: 'Báo cáo kèm z-score theo BSA, ghi rõ bộ tham chiếu', tone: 'info' },
      { finding: 'Lần theo dõi sau', meaning: 'Dùng lại đúng bộ tham chiếu của lần trước', tone: 'info' },
    ],
    traps: ['Không dùng ngưỡng người lớn của các chủ đề Tầng 1 cho trẻ em.'],
    calculator: 'bsa', sources: [c('ase-ped-2024', 'Tiếp cận theo đoạn và z-score')],
  },
  {
    id: 'pd-murmur', area: 'paed', question: 'Trẻ khoẻ, có tiếng thổi', method: 'Khảo sát đủ các đoạn, chú ý shunt trái–phải và đường ra',
    steps: [{ text: 'Vách liên thất phần quanh màng và phần cơ', view: 'plax' }, { text: 'Đường ra RV, van ĐMP', view: 'psax-av' }, { text: 'Vách liên nhĩ: dưới sườn để chùm tia vuông góc với vách', view: 'sc-4c' }, { text: 'Ống động mạch và eo ĐMC', view: 'ductal' }],
    visuals: [
      { label: 'Thông liên thất quanh màng', caption: 'Dòng nhiễu xuyên vách sang RV trong tâm thu.', visual: { kind: 'sector', view: 'plax', phase: 0.12, variant: { vsd: 0.8 }, color: 'vsd' } },
      { label: 'Thông liên nhĩ lỗ thứ phát', caption: 'Dòng tầng, vận tốc thấp từ LA sang RA; RV giãn.', visual: { kind: 'sector', view: 'sc-4c', phase: 0.25, variant: { asd: 1.7, rvScale: 1.12 }, color: 'asd' } },
      { label: 'Còn ống động mạch', caption: 'Dòng từ ĐMC xuống về thân ĐMP, kéo dài cả chu chuyển tim.', visual: { kind: 'sector', view: 'ductal', phase: 0.6, variant: { pda: 0.6 }, color: 'pda' } },
    ],
    answers: [
      { finding: 'Shunt trái–phải, buồng tim trái giãn', meaning: 'Thông liên thất hoặc ống động mạch có ý nghĩa', tone: 'watch' },
      { finding: 'RV giãn, không thấy lỗ thông', meaning: 'Tìm thông liên nhĩ xoang tĩnh mạch, tĩnh mạch phổi về bất thường', tone: 'watch' },
      { finding: 'Cấu trúc và dòng chảy bình thường', meaning: 'Thổi cơ năng', tone: 'go' },
    ],
    traps: ['Vách liên nhĩ nhìn từ mỏm hay bị mất hồi âm giả: chỉ kết luận khi thấy ở dưới sườn và có dòng màu.'],
    sources: [c('ase-ped-2024', 'Phần tâm nhĩ và vách liên nhĩ')],
  },
  {
    id: 'pd-cyanosis', area: 'paed', question: 'Sơ sinh tím hoặc sốc', method: 'Khẩn. Không chờ khảo sát đủ mới báo tim mạch nhi',
    steps: [{ text: 'Quan hệ hai đại động mạch', view: 'plax' }, { text: 'Ống động mạch còn mở không? Chiều shunt?', view: 'ductal' }, { text: 'LV và quai ĐMC có thiểu sản không', view: 'a4c' }, { text: 'Tĩnh mạch phổi về LA? LA nhỏ kèm shunt phải–trái qua vách liên nhĩ suốt chu chuyển: nghĩ tới về bất thường hoàn toàn', view: 'sc-4c' }],
    answers: [
      { finding: 'Tuần hoàn phụ thuộc ống động mạch', meaning: 'Prostaglandin E1 và chuyển trung tâm ngay', tone: 'stop' },
      { finding: 'Cấu trúc bình thường, shunt phải–trái qua ống', meaning: 'Tăng áp phổi dai dẳng ở sơ sinh', tone: 'stop' },
    ],
    traps: ['Prostaglandin E1 theo phác đồ nhi của đơn vị: ứng dụng chưa gắn guideline điều trị cho dòng này.'],
    sources: [c('ase-ped-2024', 'Phần tĩnh mạch hệ thống và tĩnh mạch phổi'), c('ase-neonatal-2024', 'Bảng 1 và bảng 3')],
  },
  {
    id: 'pd-pda', area: 'paed', question: 'Trẻ non tháng: ống động mạch có ý nghĩa huyết động không?', method: 'Chỉ làm khảo sát trọng điểm sau khi đã có một lần siêu âm đầy đủ loại trừ tim bẩm sinh',
    steps: [{ text: 'Đo đường kính chỗ hẹp nhất trên 2D', view: 'ductal' }, { text: 'Doppler qua ống: chiều dòng, vận tốc đỉnh và cuối tâm trương', view: 'ductal' }, { text: 'LA/Ao ở trục dọc', view: 'plax' }, { text: 'PW ĐMC xuống sau ống: dòng tâm trương xuôi, mất hay đảo', view: 'ssn' }],
    visuals: [
      { label: 'Dòng bị hạn chế', caption: 'Vận tốc cao suốt chu chuyển, cuối tâm trương trên 2 m/s: ống nhỏ.', visual: { kind: 'spectral', trace: 'cw-pda', amps: { pdaSys: 3.2, pdaEnd: 2.4 }, beats: 3 } },
      { label: 'Dòng mạch đập', caption: 'Vận tốc cuối tâm trương tụt dưới 1 m/s: ống lớn.', visual: { kind: 'spectral', trace: 'cw-pda', amps: { pdaSys: 2.4, pdaEnd: 0.6 }, beats: 3 } },
      { label: 'ĐMC xuống: đảo dòng', caption: 'Dòng tâm trương chảy ngược về phía ống.', visual: { kind: 'spectral', trace: 'pw-dao', amps: { daoRev: 35 }, beats: 3 } },
    ],
    answers: [
      { finding: 'Đường kính từ 1,5 mm, LA/Ao từ 1,5, dòng mạch đập, đảo dòng ĐMC xuống', meaning: 'Các dấu hiệu ống có ý nghĩa huyết động', tone: 'watch' },
      { finding: 'Ống dưới 1,5 mm, dòng bị hạn chế', meaning: 'Ít khả năng có ý nghĩa', tone: 'go' },
      { finding: 'Shunt phải–trái hoặc hai chiều', meaning: 'Áp lực ĐMP bằng hoặc cao hơn áp lực hệ thống: không đọc theo bảng này, hội chẩn trước khi tính tới đóng ống', tone: 'stop' },
    ],
    traps: ['Không đo ống ở trục ngắn: dễ nhầm với nhánh trái ĐMP.', 'Không có định nghĩa thống nhất: quyết định điều trị dựa trên cả lâm sàng và tuổi sau sinh.'],
    calculator: 'pda', sources: [c('hspda-review-2017'), c('ase-neonatal-2024', 'Bảng 3 và mục 3')],
  },
  {
    id: 'pd-kawasaki', area: 'paed', question: 'Kawasaki: động mạch vành có giãn không?', method: 'Đo đường kính trong LMCA, LAD, RCA rồi đổi sang z-score bằng cùng một bộ tham chiếu',
    steps: [{ text: 'LMCA, LAD đoạn gần, RCA đoạn gần ở trục ngắn gốc ĐMC, thu nhỏ trường quét', view: 'psax-av' }, { text: 'Đo từ bờ trong tới bờ trong, tránh chỗ chia nhánh' }, { text: 'Đổi sang z-score theo BSA, ghi tên bộ tham chiếu' }, { text: 'LVEF, hở van hai lá, dịch màng ngoài tim', view: 'a4c' }],
    table: {
      title: 'Phân loại theo AHA 2017', head: ['z-score', 'Tên gọi'], source: c('aha-kawasaki-2017', 'Đối chiếu qua Clin Exp Pediatr 2022;65:430'),
      rows: [['Dưới 2', 'Không giãn'], ['2 đến dưới 2,5', 'Chỉ giãn'], ['2,5 đến dưới 5', 'Phình nhỏ'], ['5 đến dưới 10, và dưới 8 mm', 'Phình vừa'], ['Từ 10, hoặc từ 8 mm', 'Phình khổng lồ']],
    },
    answers: [
      { finding: 'z từ 2,5 ở lần đầu, hoặc trẻ dưới 6 tháng', meaning: 'Nhóm được cân nhắc điều trị tăng cường (AHA 2024)', tone: 'stop' },
      { finding: 'z giảm từ 1 trở lên khi theo dõi', meaning: 'Tính là đã từng giãn', tone: 'info' },
      { finding: 'Lần đầu bình thường', meaning: 'Không loại trừ bệnh: siêu âm lại theo lịch', tone: 'watch' },
    ],
    traps: ['Các bộ z-score cho kết quả rất khác nhau: cùng LAD 2,5 mm ở một trẻ 2 tuổi có thể ra z từ 1,9 đến 3,9. Vì vậy ứng dụng không tự tính z, chỉ phân loại số bạn nhập.'],
    calculator: 'kawasaki', sources: [c('aha-kawasaki-2017', 'Đối chiếu qua Clin Exp Pediatr 2022;65:430'), c('aha-kawasaki-2024', 'Bản tóm tắt')],
  },
  {
    id: 'pd-stress', area: 'paed', question: 'Gắng sức ở trẻ em: khác người lớn chỗ nào?', method: 'Thể lực từ khoảng 6–7 tuổi; dobutamine khi trẻ không hợp tác được',
    steps: [{ text: 'Chỉ định hay gặp: sau Kawasaki, sau chuyển vị động mạch, động mạch vành xuất phát bất thường, sau ghép tim, HCM' }, { text: 'Thảm chạy hoặc xe đạp theo Bruce cải biên' }, { text: 'Dobutamine 5 → 10 → 20 → 30 → 40, có thể tới 50 µg/kg/phút, mỗi bậc 3 phút' }, { text: 'Dưới 8 tuổi thường cần an thần sâu hoặc gây mê khi dùng dobutamine' }],
    answers: [
      { finding: 'Rối loạn vận động vùng mới', meaning: 'Thiếu máu: đọc như người lớn', tone: 'stop' },
      { finding: 'Chênh áp qua hẹp van ĐMC, van ĐMP tăng khi gắng sức', meaning: 'Chưa đủ dữ liệu tiên lượng ở trẻ em', tone: 'info' },
    ],
    scoring: true, sources: [SBC],
  },
];

export const PROTOCOL_AREAS: Record<QuickProtocol['area'], { title: string; intro: string }> = {
  tee: { title: 'Siêu âm qua thực quản (TEE)', intro: '28 mặt cắt theo ASE/SCA 2013, mười một câu hỏi lâm sàng và các số đo đi kèm. Ảnh là ảnh mô phỏng để học.' },
  stress: { title: 'Siêu âm gắng sức', intro: 'Chọn theo câu hỏi cần trả lời, không theo loại gắng sức. Hình minh hoạ là ảnh mô phỏng.' },
  pocus: { title: 'POCUS tim, phổi, tĩnh mạch', intro: 'Câu trả lời có hoặc không, đọc tại giường. Không thay cho siêu âm tim đầy đủ.' },
  paed: { title: 'Siêu âm tim nhi', intro: 'Khung rút gọn cho lần tiếp cận đầu. Cần người đọc có kinh nghiệm tim bẩm sinh.' },
};
