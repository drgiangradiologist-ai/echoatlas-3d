import type { EchoModule } from '@/lib/types';
import { checked, pending } from './_helpers';

export const structuredReport: EchoModule = {
  slug: 'structured-report', group: 5, completeness: 'full',
  title: { vi: 'Chuẩn hoá báo cáo', en: 'Structured reporting' },
  summary: 'Báo cáo lấy số trực tiếp từ các máy tính. Mục chưa đo được ghi là chưa đo, không bao giờ tự điền "bình thường".',
  stage: { view: 'a4c' }, views: ['a4c'],
  sections: [{ id: 'sr-principles', title: 'Trước khi ký', blocks: [{ type: 'bullets', items: ['Đủ: mọi cấu trúc đã khảo sát đều có câu mô tả', 'Gọn: kết luận tối đa 5 ý, xếp theo mức quan trọng', 'Đúng: số đo và chữ không mâu thuẫn; ghi năm guideline đã dùng', 'Dùng được: trả lời câu hỏi của người chỉ định và so với lần trước'] }] }],
  cutoffs: [], calculators: ['bsa', 'lv', 'diastolic', 'rv', 'strain', 'aortic', 'ar', 'ms', 'mitral', 'tr', 'prosthesis', 'prosthesis-mitral', 'hcm', 'amyloid', 'constriction', 'tamponade', 'ph', 'pe', 'stress', 'reserve', 'lflg', 'exvalve', 'exdiastolic', 'vexus', 'pda', 'kawasaki'],
  comparisons: [
    { id: 'sr-scope', topic: 'Phạm vi báo cáo', verdict: 'partial', ase: { text: 'ASE 2025: số đo và câu mẫu cho TTE, TEE, gắng sức; quy trình từ kết quả sơ bộ tới bản ký; so sánh với lần trước.', source: checked('ase-report-2025') }, eacvi: { text: 'EACVI 2017: tập trung TTE, danh mục số đo tối thiểu.', source: pending('eacvi-report-2017') }, takeaway: 'Dùng khung ASE 2025, giữ danh mục tối thiểu EACVI làm bước rà cuối.' },
    { id: 'sr-critical', topic: 'Phát hiện nguy kịch', verdict: 'partial', ase: { text: 'Có ví dụ theo ba mức: nguy kịch, khẩn, quan trọng.', source: checked('ase-report-2025') }, eacvi: { text: 'Không phân tầng chi tiết trong tài liệu 2017.', source: pending('eacvi-report-2017') }, takeaway: 'Ghi thời điểm và người nhận thông báo ngay trong báo cáo.' },
  ],
  interventions: [{ id: 'sr-action', condition: 'Kết luận có kèm hành động', accAha: { text: 'Nêu phát hiện và ý nghĩa theo guideline; quyết định điều trị thuộc bác sĩ lâm sàng.', source: pending('ase-report-2025') }, esc: { text: 'Cùng nguyên tắc; bệnh van nặng nên ghi "đề nghị Heart Team".', source: pending('esc-eacts-vhd-2025') }, actionId: 'sr-sign' }],
  actions: [{ id: 'sr-sign', title: 'Rà soát trước khi ký', source: checked('ase-report-2025'), intro: 'Mục có số đo được tự đánh dấu.', checklist: [{ text: 'BSA', measurement: 'bsa' }, { text: 'LVEF', measurement: 'lvef' }, { text: 'Áp lực đổ đầy', measurement: 'eeAvg' }, { text: 'sPAP', measurement: 'spap' }, { text: 'Đã so sánh với lần trước' }, { text: 'Đã trả lời câu hỏi chỉ định' }], flow: [{ when: 'Còn phát hiện nguy kịch chưa báo', then: 'Gọi trước, ký sau', tone: 'stop' }, { when: 'Ảnh kém, thiếu số đo chính', then: 'Ghi rõ hạn chế, đề nghị cản âm hoặc phương thức khác', tone: 'watch' }] }],
  pitfalls: [
    { id: 'sr-normal', kind: 'pitfall', title: 'Câu mẫu "bình thường" cho thứ chưa khảo sát', why: 'Mẫu điền sẵn tạo ra kết luận âm tính không có thật.', fix: ['Để trống hoặc ghi "không khảo sát được"', 'Bản báo cáo ở đây không tự thêm câu bình thường'] },
    { id: 'sr-prior', kind: 'pearl', title: 'So sánh phải cùng phương pháp', why: 'LVEF 55% (3D) và 60% (nhìn ước lượng) không cho biết LVEF có giảm hay không.', fix: ['Ghi phương pháp cạnh con số', 'Mở lại clip cũ thay vì chỉ đọc chữ'] },
  ],
  keywords: ['báo cáo', 'report', 'mẫu', 'song ngữ', 'copy', 'kết luận'],
};
