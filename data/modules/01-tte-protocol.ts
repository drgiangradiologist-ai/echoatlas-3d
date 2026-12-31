import type { EchoModule } from '@/lib/types';
import { checked, pending } from './_helpers';

export const tteProtocol: EchoModule = {
  slug: 'tte-protocol', group: 1, completeness: 'full',
  title: { vi: 'Quy trình siêu âm tim qua thành ngực', en: 'Comprehensive TTE protocol' },
  summary: 'Đi hết bốn cửa sổ theo một thứ tự cố định, tối ưu máy trước khi đo, và chỉ đo trên mặt cắt đạt chuẩn.',
  stage: { view: 'plax' },
  views: ['plax', 'psax-av', 'psax-mv', 'psax-pm', 'a4c', 'a5c', 'a2c', 'a3c', 'sc-4c', 'sc-ivc', 'ssn'],
  sections: [
    {
      id: 'sequence', title: 'Trình tự khảo sát',
      blocks: [
        { type: 'text', body: 'Nối điện cực ECG trước khi đặt đầu dò. Chọn một bước để xem mặt phẳng cắt tương ứng trên mô hình.' },
        {
          type: 'steps', items: [
            { title: 'PLAX', view: 'plax', body: 'Nằm nghiêng trái, tay trái gối đầu. Khảo sát ở độ sâu lớn một lần để tìm dịch màng ngoài tim và màng phổi, rồi giảm độ sâu. Đo LV vuông góc trục dọc, ngay dưới bờ lá van hai lá; đo LVOT ở giữa tâm thu.' },
            { title: 'PSAX ngang van ĐMC', view: 'psax-av', body: 'Đếm lá van trong tâm thu (không đếm lúc đóng). Doppler màu qua TV, PV; CW dòng TR nếu song song.' },
            { title: 'PSAX ngang van hai lá', view: 'psax-mv', body: 'Hai lá van mở đều. Khi nghi hẹp, quét xuống tới đúng bờ tự do rồi mới planimetry.' },
            { title: 'PSAX ngang cơ nhú', view: 'psax-pm', body: 'LV phải tròn. Đánh giá sáu thành ở cùng một mức; nhìn hình dạng vách ở cả tâm thu lẫn tâm trương.' },
            { title: 'A4C', view: 'a4c', body: 'Tìm mỏm thật trước, chỉnh trục sau. Lấy PW van hai lá tại đầu lá van, TDI vòng van vách và bên, CW dòng TR, M-mode TAPSE.' },
            { title: 'A5C', view: 'a5c', body: 'PW LVOT cách van ĐMC 0,5–1 cm về phía mỏm, có tiếng đóng van nhưng không có tiếng mở. CW qua van ĐMC.' },
            { title: 'A2C', view: 'a2c', body: 'Xoay tới khi RV biến mất. Lưu clip cùng độ sâu với A4C để tính Simpson biplane.' },
            { title: 'A3C', view: 'a3c', body: 'Thấy đồng thời MV và AV. Lấy mốc đóng van ĐMC để tính GLS.' },
            { title: 'Dưới sườn 4 buồng', view: 'sc-4c', body: 'Cửa sổ tốt nhất để đo thành RV, tìm dịch quanh tim và khảo sát vách liên nhĩ bằng Doppler màu.' },
            { title: 'Dưới sườn – IVC', view: 'sc-ivc', body: 'Đo cuối thì thở ra, 0,5–3,0 cm từ lỗ đổ vào RA, vuông góc trục IVC. Ghi nhịp sniff.' },
            { title: 'Hõm trên ức', view: 'ssn', body: 'Quai và đoạn đầu ĐMC xuống; PW tìm dòng đảo ngược toàn tâm trương khi có hở van ĐMC.' },
          ],
        },
      ],
    },
    {
      id: 'optimize', title: 'Tối ưu máy',
      blocks: [
        {
          type: 'settings', items: [
            { control: 'Độ sâu (depth)', aim: 'Cấu trúc cần xem chiếm khoảng hai phần ba màn hình; LA vừa đủ thấy trần ở mặt cắt mỏm.', error: 'Quá sâu làm giảm frame rate và khiến LV trông nhỏ.' },
            { control: 'Tiêu điểm (focus)', aim: 'Ngang hoặc ngay dưới cấu trúc quan tâm.', error: 'Đặt sai chỗ làm nhoè theo chiều ngang, bờ nội mạc dày giả.' },
            { control: 'Gain & TGC', aim: 'Máu đen, cơ tim xám đều từ gần tới xa.', error: 'Thừa gain lấp buồng tim và làm thành dày giả; thiếu gain làm mất nội mạc, thể tích lớn giả.' },
            { control: 'Độ rộng quạt & frame rate', aim: '2D thường quy trên 30 khung/giây; strain 40–80 khung/giây ở nhịp bình thường.', error: 'Quạt rộng + độ sâu lớn → bỏ lỡ đỉnh co bóp.' },
            { control: 'Doppler màu', aim: 'Nyquist 50–70 cm/s; hộp màu chỉ vừa vùng cần xem.', error: 'Hạ Nyquist làm dòng hở phồng to giả.' },
            { control: 'Doppler phổ', aim: 'Chùm tia song song dòng máu, tốc độ quét 100 mm/s, gain vừa đủ thấy bờ phổ.', error: 'Lệch góc > 20° đánh giá thấp vận tốc; thừa gain đánh giá cao.' },
          ],
        },
        { type: 'callout', body: 'Trung bình 3 nhịp khi nhịp xoang và ít nhất 5 nhịp khi rung nhĩ. Chọn các nhịp có RR gần bằng nhau, tránh nhịp sau ngoại tâm thu.', source: checked('ase-eacvi-chamber-2015', 'Mục 1, nguyên tắc đo') },
      ],
    },
  ],
  cutoffs: [
    { id: 'tte-lvidd', parameter: { vi: 'LVIDd', en: 'LV end-diastolic diameter' }, unit: 'mm', direction: 'high', limits: { male: [58.4], female: [52.2] }, otherEnd: { male: 42, female: 37.8 }, measurement: 'lvidd', source: checked('ase-eacvi-chamber-2015', 'Bảng 2') },
    { id: 'tte-ivsd', parameter: { vi: 'Bề dày vách liên thất (IVSd)', en: 'Septal wall thickness' }, unit: 'mm', direction: 'high', limits: { male: [10, 13, 16], female: [9, 12, 15] }, otherEnd: { all: 6 }, measurement: 'ivsd', source: checked('ase-eacvi-chamber-2015', 'Phụ lục, bảng 3') },
    { id: 'tte-la-ap', parameter: { vi: 'LA trước–sau (PLAX)', en: 'LA anteroposterior diameter' }, unit: 'mm', direction: 'high', limits: { male: [40], female: [38] }, otherEnd: { male: 30, female: 27 }, note: 'Bản 2015 không còn chia độ nặng theo đường kính này: dùng LAVI để kết luận LA giãn.', source: checked('ase-eacvi-chamber-2015', 'Phụ lục, bảng 9') },
    { id: 'tte-sinus', parameter: { vi: 'ĐMC ngang xoang Valsalva', en: 'Aortic sinus diameter' }, unit: 'mm', direction: 'high', limits: { male: [40], female: [36] }, note: 'Trung bình + 2 SD (nam 34 ± 3, nữ 30 ± 3). Đối chiếu theo tuổi và BSA trước khi kết luận.', source: checked('ase-eacvi-chamber-2015', 'Bảng 14') },
    { id: 'tte-ivc', parameter: { vi: 'Đường kính IVC', en: 'IVC diameter' }, unit: 'mm', direction: 'high', limits: { all: [21] }, measurement: 'ivcD', note: 'Phải đọc cùng độ xẹp > 50%.', source: checked('ase-right-heart-2025') },
  ],
  calculators: ['bsa'],
  comparisons: [
    { id: 'tte-dataset', topic: 'Bộ hình tối thiểu', verdict: 'partial', ase: { text: 'Liệt kê từng mặt cắt, từng clip và số đo cho TTE toàn diện; khuyến khích thêm mặt cắt khi có bệnh lý.', source: checked('ase-tte-2019', 'Các bảng mặt cắt và số đo') }, eacvi: { text: 'Tập trung vào danh mục số đo và nội dung phải có trong báo cáo, ít quy định thứ tự quét.', source: pending('eacvi-report-2017') }, takeaway: 'Quét theo danh mục ASE; khi ký báo cáo, rà thêm danh mục số đo tối thiểu của EACVI.' },
    { id: 'tte-3d', topic: '3D và strain trong khảo sát thường quy', verdict: 'same', ase: { text: 'Dùng 3D cho thể tích và LVEF khi chất lượng ảnh và kinh nghiệm cho phép; GLS khi có chỉ định.', source: checked('ase-eacvi-chamber-2015', 'Mục 2.2, 2.3') }, eacvi: { text: 'Cùng tài liệu nền 2015; nhiều labo châu Âu đưa GLS vào bộ số đo thường quy.', source: pending('eacvi-report-2017') }, takeaway: 'Nếu theo dõi dọc, chọn một phương pháp (2D biplane hoặc 3D) và giữ nguyên qua các lần.' },
    { id: 'tte-orientation', topic: 'Hướng hiển thị mặt cắt mỏm', verdict: 'partial', ase: { text: 'Mỏm ở trên, LV bên phải màn hình.', source: pending('ase-tte-2019') }, eacvi: { text: 'Cùng quy ước chính; một số trung tâm hiển thị lật trái–phải theo truyền thống riêng.', source: pending('eacvi-report-2017') }, takeaway: 'Kiểm tra dấu chỉ điểm trên màn hình trước khi gọi tên thành tim.' },
  ],
  interventions: [
    { id: 'tte-critical', condition: 'Phát hiện phải báo ngay trong lúc làm siêu âm', accAha: { text: 'Báo cáo chuẩn hoá ASE phân tầng phát hiện nguy kịch, khẩn và quan trọng, kèm cách thông báo cho bác sĩ điều trị.', source: checked('ase-report-2025') }, esc: { text: 'Chèn ép tim, bóc tách ĐMC, huyết khối di động, van nhân tạo kẹt: chuyển thẳng đường xử trí cấp cứu theo từng bệnh.', source: pending('esc-pericardial-2025') }, followUp: 'Ghi rõ trong báo cáo: báo cho ai, lúc mấy giờ.', actionId: 'critical-findings' },
    { id: 'tte-valve-fu', condition: 'Khoảng cách siêu âm lại: hẹp van ĐMC', accAha: { text: 'Nhẹ 3–5 năm, vừa 1–2 năm, khít 6–12 tháng.', source: pending('acc-aha-vhd-2020') }, esc: { text: 'Hẹp khít không triệu chứng: ít nhất mỗi 6 tháng, chú ý thay đổi LVEF.', source: checked('esc-eacts-vhd-2025') } },
  ],
  actions: [
    {
      id: 'critical-findings', title: 'Phát hiện nguy kịch tại phòng siêu âm', source: checked('ase-report-2025', 'Bảng 14'),
      intro: 'Dùng khi thấy một trong các hình ảnh dưới đây. Không để bệnh nhân rời phòng trước khi đã liên hệ được bác sĩ điều trị.',
      checklist: [
        { text: 'Nghi chèn ép tim' },
        { text: 'Nghi bóc tách hoặc hội chứng ĐMC cấp' },
        { text: 'Rối loạn chức năng RV cấp, nghi thuyên tắc phổi' },
        { text: 'Huyết khối đang trôi trong buồng tim' },
        { text: 'Hẹp hoặc tắc nặng van tự nhiên hay nhân tạo, nhất là khi mới xuất hiện' },
        { text: 'Biến chứng nhồi máu: thủng vách, đứt cơ nhú, vỡ thành, giả phình' },
        { text: 'Biến chứng của LVAD hoặc ECMO' },
      ],
      flow: [
        { when: 'Huyết động không ổn định', then: 'Gọi hỗ trợ cấp cứu tại chỗ, lưu clip tối thiểu rồi dừng khảo sát', tone: 'stop' },
        { when: 'Ổn định nhưng có phát hiện nguy kịch', then: 'Báo bằng lời cho bác sĩ điều trị trong vài phút, ghi giờ và tên người nhận', tone: 'stop' },
        { when: 'Khẩn: dịch màng ngoài tim nhiều mới xuất hiện, LV hoặc RV mới giảm nặng, nghi sùi hay khối mới, tắc LVOT mới trên 30 mmHg', then: 'Báo trực tiếp trong vài giờ', tone: 'watch' },
        { when: 'Phát hiện quan trọng, không khẩn', then: 'Ghi vào phần kết luận, hẹn thời điểm khám lại', tone: 'info' },
      ],
    },
  ],
  pitfalls: [
    {
      id: 'foreshortening', kind: 'pitfall', title: 'Cắt cụt mỏm (foreshortening)',
      why: 'Đầu dò đặt cao hơn mỏm thật nên mặt phẳng cắt xiên qua thành trước. LV trông ngắn, tròn và "co bóp rất tốt" ở mỏm giả.',
      correct: { visual: { kind: 'sector', view: 'a4c' }, caption: 'Mỏm mỏng, gần như đứng yên; LV hình viên đạn.' },
      wrong: { visual: { kind: 'sector', view: 'a4c', tweak: { slide: [0.9, -2.6, 1.9], tiltDeg: -17 } }, caption: 'LV ngắn và tròn; "mỏm" dày lên trong tâm thu.' },
      fix: ['Dịch đầu dò ra ngoài và xuống một khoang liên sườn', 'So chiều dài LV giữa A4C và A2C, chênh phải < 10%', 'Dùng giường khoét lỗ hoặc xoay bệnh nhân nghiêng trái nhiều hơn'],
      impact: 'Thể tích thấp giả, LVEF và GLS vùng mỏm cao giả.',
    },
    {
      id: 'over-gain', kind: 'pitfall', title: 'Thừa gain toàn màn hình',
      why: 'Nhiễu nền lấp vào buồng tim, bờ nội mạc dày và lấn vào trong.',
      correct: { visual: { kind: 'sector', view: 'plax' }, caption: 'Buồng tim đen, bờ nội mạc sắc.' },
      wrong: { visual: { kind: 'sector', view: 'plax', artifacts: { gain: 2.1, noise: 0.9 } }, caption: 'Buồng tim xám, vách trông dày hơn thật.' },
      fix: ['Chỉnh TGC từng tầng trước, gain tổng sau', 'Giảm gain tới khi máu vừa đen hẳn', 'Hạ ánh sáng phòng thay vì tăng gain'],
      impact: 'Bề dày thành cao giả, thể tích LV thấp giả, bỏ sót huyết khối mới.',
    },
    {
      id: 'rib', kind: 'pitfall', title: 'Bóng sườn che thành tim',
      why: 'Một phần quạt nằm sau xương sườn hoặc phổi nên không có tín hiệu; dễ bị đọc nhầm thành "thành không vận động".',
      correct: { visual: { kind: 'sector', view: 'a4c' }, caption: 'Thấy đủ thành bên từ đáy tới mỏm.' },
      wrong: { visual: { kind: 'sector', view: 'a4c', artifacts: { ribShadow: { at: 0.44, width: 0.16 } } }, caption: 'Dải đen chạy thẳng từ đầu dò xuống, xoá thành bên.' },
      fix: ['Nhờ bệnh nhân thở ra và nín', 'Trượt đầu dò 0,5–1 cm dọc khoang liên sườn', 'Dùng thuốc cản âm khi không thấy rõ từ 2 vùng cơ tim liền nhau'],
    },
    { id: 'pearl-sc', kind: 'pearl', title: 'Cửa sổ kém ở bệnh nhân COPD', why: 'Phổi căng đẩy tim xuống thấp, cửa sổ dưới sườn thường là cửa sổ tốt nhất.', fix: ['Bắt đầu bằng SC 4C rồi xoay lấy trục ngắn dưới sườn', 'PSAX dưới sườn thay được PSAX cạnh ức để nhìn vận động vùng'] },
  ],
  keywords: ['quy trình', 'mặt cắt', 'cửa sổ', 'gain', 'depth', 'focus', 'frame rate', 'nyquist', 'protocol'],
};
