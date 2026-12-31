/** Giao thức TEE theo câu hỏi lâm sàng. Mặt cắt trỏ tới `TEE_STATIONS` trong data/views.ts qua trường `tee`. */
import type { SourceRef } from '@/lib/types';
import type { QuickProtocol } from './protocols';

const c = (id: string, locator?: string): SourceRef => ({ id, review: 'crosschecked', ...(locator ? { locator } : {}) });
const TEE = 'ase-tee-2013', EMB = 'ase-embolism-2016', IAS = 'ase-asd-pfo-2015', AOR = 'ase-aorta-2015', SURG = 'ase-surgical-tee-2020', STR = 'ase-structural-tee-2022';

export const TEE_PROTOCOLS: QuickProtocol[] = [
  {
    id: 'te-safe', area: 'tee', question: 'Bệnh nhân này làm TEE có an toàn không?', method: 'Hỏi về thực quản, dạ dày và cổ trước khi hỏi về tim',
    avoid: {
      absolute: ['Thủng tạng rỗng', 'Hẹp, u hoặc túi thừa thực quản', 'Rách hoặc thủng thực quản', 'Đang xuất huyết tiêu hoá trên'],
      relative: ['Đã xạ trị vùng cổ hoặc trung thất', 'Đã mổ đường tiêu hoá', 'Mới xuất huyết tiêu hoá trên', 'Thực quản Barrett', 'Từng nuốt khó', 'Cổ hạn chế vận động (viêm khớp cổ nặng, bệnh khớp đội–trục)', 'Thoát vị hoành có triệu chứng', 'Giãn tĩnh mạch thực quản', 'Rối loạn đông máu, giảm tiểu cầu', 'Viêm thực quản hoặc loét dạ dày đang hoạt động'],
      source: c(TEE, 'Bảng 6'),
    },
    steps: [
      { text: 'Nhịn ăn ít nhất 6 giờ (được uống nước trong), nhịn hoàn toàn 3 giờ cuối; lâu hơn nếu dạ dày chậm làm trống' },
      { text: 'Hỏi: nuốt khó, nuốt đau, nôn ra máu, đã mổ hoặc xạ trị; thuốc chống đông; dị ứng thuốc tê' },
      { text: 'Đặt ngáng miệng, kể cả khi bệnh nhân đã gây mê' },
      { text: 'Đẩy đầu dò khi bệnh nhân nuốt, gập nhẹ ra trước; vướng thì dừng, không đẩy mạnh' },
      { text: 'Trả lời câu hỏi chính trước, sau đó quét đủ 28 mặt cắt nếu bệnh nhân chịu được', tee: 'me-5c' },
      { text: 'Không tiến, lùi đầu dò khi đang gập nhiều' },
    ],
    table: {
      title: 'Biến chứng của TEE chẩn đoán', head: ['Biến chứng', 'Tần suất'], source: c(TEE, 'Bảng 7'),
      rows: [['Chung', '0,18–2,8%'], ['Tử vong', 'Dưới 0,01–0,02%'], ['Chảy máu nặng', 'Dưới 0,01%'], ['Thủng thực quản', 'Dưới 0,01%; TEE trong mổ: 0–0,3%'], ['Gãy răng', '0,1%'], ['Tổn thương môi', '13%'], ['Khàn tiếng', '12%'], ['Nuốt khó', '1,8%']],
    },
    answers: [
      { finding: 'Có chống chỉ định tuyệt đối', meaning: 'Không làm TEE, chọn phương pháp khác', tone: 'stop' },
      { finding: 'Có chống chỉ định tương đối nhưng vẫn cần TEE', meaning: 'Hỏi ý kiến tiêu hoá trước; chỉ quét ở giữa thực quản, ít thao tác nhất', tone: 'watch' },
      { finding: 'Tím và SpO₂ tụt sau khi xịt benzocaine', meaning: 'Nghĩ tới methemoglobin máu: thở oxy, xanh methylen; tránh xanh methylen khi đang dùng thuốc ức chế tái hấp thu serotonin', tone: 'stop' },
    ],
    sources: [c(TEE, 'Bảng 6, Bảng 7')],
  },
  {
    id: 'te-laa', area: 'tee', question: 'Rung nhĩ: tiểu nhĩ trái có huyết khối không?', method: 'Trước sốc điện, đốt điện hoặc đặt dụng cụ bít tiểu nhĩ',
    steps: [
      { text: 'Tìm tiểu nhĩ ở 90–110°, gập đầu dò, giảm độ sâu ảnh', tee: 'me-laa' },
      { text: 'Quét góc từ 0° tới 135°, dừng ở 0°, 45°, 90° và 135°; dùng hai mặt phẳng nếu máy có' },
      { text: 'Tăng gain để tìm máu quẩn, rồi giảm lại để tìm khối đặc' },
      { text: 'Doppler xung trong tiểu nhĩ: đo vận tốc đổ ra, lấy trung bình nhiều nhát bóp' },
      { text: 'Nếu bít tiểu nhĩ: ở mỗi góc đo bề rộng vùng đặt dụng cụ và độ sâu tiểu nhĩ' },
      { text: 'Xem cả buồng nhĩ trái, van hai lá và vách liên nhĩ', tee: 'me-2c' },
    ],
    visuals: [
      { label: 'Tiểu nhĩ bình thường', caption: 'Các gờ cơ lược nhỏ, đều, nằm sát thành và co bóp cùng thành.', visual: { kind: 'tee', station: 'me-laa' } },
      { label: 'Huyết khối', caption: 'Khối đặc, có bờ, lấp đáy tiểu nhĩ, còn thấy khi đổi góc.', visual: { kind: 'tee', station: 'me-laa', variant: { laaThrombus: true } } },
      { label: 'Cùng khối đó ở 45°', caption: 'Xác nhận ở góc thứ hai trước khi gọi là huyết khối.', visual: { kind: 'tee', station: 'me-laa', variant: { laaThrombus: true }, tweak: { rotateDeg: -55 } } },
    ],
    table: {
      title: 'Từ máu quẩn tới huyết khối', head: ['Mức', 'Hình ảnh'], source: c(EMB, 'Hình 10; ASE 2022, Hình 26'),
      rows: [['Máu quẩn (smoke)', 'Khói xoáy chậm, thay đổi theo nhát bóp'], ['Bùn (sludge)', 'Rất đặc, sánh hơn khói, chưa thành khối rõ bờ'], ['Huyết khối', 'Khối đặc, có bờ, khác với cơ lược']],
    },
    answers: [
      { finding: 'Có huyết khối', meaning: 'Hoãn sốc điện, đốt điện và đặt dụng cụ: chống đông rồi làm lại TEE', tone: 'stop' },
      { finding: 'Bùn', meaning: 'Gần với huyết khối: ghi rõ và bàn với nhóm điều trị trước khi làm thủ thuật', tone: 'stop' },
      { finding: 'Vận tốc đổ ra từ 27 cm/s trở xuống', meaning: 'Dòng chậm, nguy cơ tắc mạch cao hơn (nguy cơ tương đối 1,7)', tone: 'watch' },
      { finding: 'Không có huyết khối, đã chống đông đủ liều', meaning: 'Có thể sốc điện ngay; vẫn dùng chống đông sau đó', tone: 'go' },
    ],
    traps: ['Cơ lược, thuỳ phụ và gờ Coumadin (giữa tiểu nhĩ và tĩnh mạch phổi trái trên) dễ bị gọi nhầm là huyết khối.', 'Xoang ngang có dịch trông giống tiểu nhĩ có khối bên trong.', 'TEE âm tính không thay được thuốc chống đông: sau sốc điện, tiểu nhĩ có thể co bóp kém hơn trước (hình 12 của ASE 2016: 59 xuống 24 cm/s).'],
    calculator: 'laa', sources: [c(EMB, 'Mục huyết khối nhĩ trái'), c(STR, 'Bảng 7'), c(TEE, 'Mặt cắt 15')],
  },
  {
    id: 'te-ie', area: 'tee', question: 'Nghi viêm nội tâm mạc: có sùi, áp xe hay thủng lá van không?', method: 'TEE trước tiên khi có van nhân tạo, thiết bị trong tim, tụ cầu vàng trong máu, hoặc nghi biến chứng',
    steps: [
      { text: 'Van hai lá: quét 0–140°, nhìn mặt nhĩ của lá van', tee: 'me-lax' },
      { text: 'Van ĐMC: nhìn mặt thất, vòng van và vùng nối van ĐMC–hai lá', tee: 'me-avlax' },
      { text: 'Trục ngắn van ĐMC: thành gốc dày trên một khoảng thì nghĩ tới áp xe', tee: 'me-avsax' },
      { text: 'Van ba lá và dây điện cực', tee: 'me-tvbic' },
      { text: 'Doppler màu từng van: hở mới, dòng qua thân lá van, dòng vào khoang quanh van' },
      { text: 'Ghi chiều dài, chiều rộng, chỗ bám và mức di động của mỗi khối' },
    ],
    visuals: [
      { label: 'Sùi van hai lá', caption: 'Bám mặt nhĩ, chuyển động không theo lá van.', visual: { kind: 'tee', station: 'me-lax', variant: { vegetation: 'mitral' }, phase: 0.2 } },
      { label: 'Sùi van ĐMC', caption: 'Bám mặt thất, sa về LVOT trong tâm trương.', visual: { kind: 'tee', station: 'me-avlax', variant: { vegetation: 'aortic' }, phase: 0.6 } },
      { label: 'Van ĐMC bình thường', caption: 'Mép tự do mảnh, không có khối bám.', visual: { kind: 'tee', station: 'me-avlax', phase: 0.6 } },
    ],
    table: {
      title: 'Độ nhạy và độ đặc hiệu', head: ['Tìm gì', 'TTE', 'TEE'], source: c(EMB, 'Mục viêm nội tâm mạc'),
      rows: [['Áp xe', 'Nhạy 28%, đặc hiệu 98%', 'Nhạy 87%, đặc hiệu 95%'], ['Thủng lá van', 'Nhạy 45%, đặc hiệu 98%', 'Nhạy 95%, đặc hiệu 98%']],
    },
    answers: [
      { finding: 'Khối dạng xơ xù, di động độc lập, bám mặt nhĩ (hai lá, ba lá) hoặc mặt thất (van ĐMC)', meaning: 'Phù hợp sùi: đọc cùng cấy máu và lâm sàng', tone: 'stop' },
      { finding: 'Sùi trên 10–15 mm, rất di động, ở lá trước van hai lá, hoặc ở hai van', meaning: 'Nguy cơ tắc mạch cao hơn', tone: 'stop' },
      { finding: 'Khoảng trống hoặc vùng dày cạnh vòng van, có hoặc không có màu bên trong', meaning: 'Nghĩ tới áp xe, giả phình hoặc đường rò: báo phẫu thuật', tone: 'stop' },
      { finding: 'TEE âm tính nhưng vẫn nghi nhiều', meaning: 'Làm lại sau khoảng 7 ngày', tone: 'watch' },
    ],
    traps: ['Khối giống sùi: Lambl, u nhú, mảnh vôi vòng van di động, mảnh dưới van còn lại sau thay van, huyết khối van.', 'Sùi đã lành vẫn còn đó, thường đặc và vôi: so với lần trước.', 'Không tự gọi vi khuẩn từ hình ảnh: báo cáo nên nêu hai hoặc ba khả năng.'],
    related: 'prosthetic-valves', sources: [c(EMB, 'Bảng 4–7')],
  },
  {
    id: 'te-pfo', area: 'tee', question: 'Đột quỵ chưa rõ nguyên nhân: có PFO không?', method: 'Doppler màu ở thang vận tốc thấp, rồi tiêm nước muối lắc khi làm Valsalva',
    steps: [
      { text: 'Tìm PFO sát gốc ĐMC ở 30–50°', tee: 'me-avsax' },
      { text: 'Xoay từng 15° cho tới khi thấy trọn đường hầm; đo chiều dài hầm và bề dày vách thứ phát' },
      { text: 'Xem toàn bộ vách, gờ Eustachi và lưới Chiari', tee: 'me-bicaval' },
      { text: 'Tiêm nhanh nước muối lắc khi đang quay clip dài ít nhất 10 giây; làm lại với Valsalva' },
      { text: 'Valsalva đạt khi RA đầy bọt và vách lệch sang trái lúc thả hơi' },
      { text: 'Vách di động nhiều: đo biên độ bằng M-mode vuông góc với vách' },
    ],
    table: {
      title: 'Đọc nghiệm pháp bọt', head: ['Bọt vào nhĩ trái', 'Nghĩa là'], source: c(IAS, 'Mục nước muối lắc, Hình 29'),
      rows: [['Trong 3 nhịp đầu, thấy đi qua vách', 'Shunt trong tim: PFO hoặc thông liên nhĩ'], ['Nhịp 4–6', 'Vùng chồng lấn: xem bọt vào từ vách hay từ tĩnh mạch phổi'], ['Sau 6 nhịp, vào từ tĩnh mạch phổi', 'Shunt trong phổi']],
    },
    answers: [
      { finding: 'Bọt đi qua vách', meaning: 'PFO hoặc thông liên nhĩ: ghi lúc nghỉ hay chỉ khi Valsalva', tone: 'stop' },
      { finding: 'Vách lệch từ 10 mm về một bên, hoặc tổng hai bên từ 15 mm', meaning: 'Phình vách liên nhĩ: hay đi kèm PFO lớn và nhiều lỗ nhỏ', tone: 'watch' },
      { finding: 'Bọt chỉ vào từ tĩnh mạch phổi', meaning: 'Thông động–tĩnh mạch phổi: chụp CT', tone: 'stop' },
      { finding: 'Không có bọt, Valsalva đạt', meaning: 'Không thấy PFO', tone: 'go' },
    ],
    traps: ['An thần làm bệnh nhân không Valsalva được: ấn bụng, hoặc giữ thì thở vào rồi thả nếu đang gây mê.', 'Gờ Eustachi lớn đẩy máu không có bọt từ IVC vào vách: tiêm ở chân nếu vẫn nghi.', 'PFO có ở 20–25% dân số: tìm thấy PFO chưa đủ để coi là nguyên nhân đột quỵ.', 'Rối loạn chức năng tâm trương làm áp lực nhĩ trái luôn cao hơn: nghiệm pháp dễ âm tính giả.'],
    calculator: 'ias', sources: [c(IAS), c(EMB)],
  },
  {
    id: 'te-asd', area: 'tee', question: 'Thông liên nhĩ: có đóng được bằng dụng cụ không?', method: 'Chỉ lỗ thứ phát mới đóng qua da; đo lỗ và từng viền quanh lỗ',
    steps: [
      { text: 'Bắt đầu ở 0°, xoay từng 15° tới 120° để không bỏ sót lỗ thứ hai', tee: 'me-4c' },
      { text: 'Viền sau và viền van nhĩ–thất, đường kính lớn nhất ở 0–30°', tee: 'me-4c' },
      { text: 'Viền ĐMC và viền sau ở 30–75°', tee: 'me-avsax' },
      { text: 'Viền SVC và viền IVC ở 90–120°', tee: 'me-bicaval' },
      { text: 'Tìm đủ bốn tĩnh mạch phổi đổ vào nhĩ trái', tee: 'me-rpv' },
      { text: 'Đo Qp/Qs, kích thước RV và áp lực ĐMP; đo diện tích lỗ trên 3D ở cuối tâm thu và cuối tâm trương' },
    ],
    visuals: [
      { label: 'Lỗ thứ phát, hai tĩnh mạch chủ', caption: 'Khoảng hở ở giữa vách, còn viền hai phía.', visual: { kind: 'tee', station: 'me-bicaval', variant: { asd: 0.9 }, phase: 0.5 } },
      { label: 'Doppler màu', caption: 'Dòng từ nhĩ trái sang nhĩ phải.', visual: { kind: 'tee', station: 'me-bicaval', variant: { asd: 0.9 }, color: 'asd', phase: 0.5 } },
      { label: 'Trục ngắn van ĐMC', caption: 'Đánh giá viền ĐMC và viền sau.', visual: { kind: 'tee', station: 'me-avsax', variant: { asd: 0.9 }, phase: 0.5 } },
    ],
    table: {
      title: 'Các loại lỗ', head: ['Loại', 'Vị trí', 'Đóng qua da'], source: c(STR, 'Mục vách liên nhĩ'),
      rows: [['Thứ phát', 'Trong hố bầu dục', 'Thường được'], ['Tiên phát', 'Sát van nhĩ–thất, hai van cùng mức, hay kèm khe lá van hai lá', 'Không'], ['Xoang tĩnh mạch', 'Sát SVC hoặc IVC, hay kèm tĩnh mạch phổi phải về lạc chỗ', 'Không'], ['Xoang vành', 'Mất nóc xoang vành, xoang vành giãn', 'Không']],
    },
    answers: [
      { finding: 'Lỗ thứ phát, Qp/Qs từ 1,5, RV quá tải thể tích, các viền từ 5 mm', meaning: 'Hình thái phù hợp để đóng qua da', tone: 'go' },
      { finding: 'Thiếu một viền (dưới 5 mm), hoặc lỗ trên 38 mm', meaning: 'Có thể không đóng được: xem lại trên 3D, hội chẩn', tone: 'watch' },
      { finding: 'Lỗ không phải thứ phát, hoặc tĩnh mạch phổi về lạc chỗ', meaning: 'Phẫu thuật, không đóng qua da', tone: 'stop' },
      { finding: 'Shunt phải–trái hoặc hai chiều kèm tăng áp phổi nặng', meaning: 'Không đóng khi chưa đánh giá huyết động', tone: 'stop' },
    ],
    traps: ['Vách mỏng song song chùm tia trông như bị mất: xác nhận bằng màu và ở góc khác.', 'Không có viền ĐMC và chọn dụng cụ quá cỡ là hai yếu tố hay gặp khi dụng cụ bào mòn thành tim; phần lớn xảy ra trong 72 giờ đầu.'],
    calculator: 'asd', sources: [c(IAS, 'Bảng 4, 7 và 8'), c(STR, 'Mục vách liên nhĩ')],
  },
  {
    id: 'te-mr', area: 'tee', question: 'Hở hai lá: hỏng ở sa nào, sửa hay kẹp được không?', method: 'Đi hết bốn góc giữa thực quản, gọi tên từng sa, rồi mới định lượng',
    steps: [
      { text: '0°: A3–A2 và P2–P1', tee: 'me-4c' },
      { text: '60°: P3 – A2 – P1, thấy chỗ hở nằm phía mép trong hay mép ngoài', tee: 'me-comm' },
      { text: '90°: P3 và A3–A2–A1', tee: 'me-2c' },
      { text: '130°: P2–A2, đo bề hở giữa hai lá và độ dài lá sau', tee: 'me-lax' },
      { text: 'Xuyên dạ dày: vị trí lỗ hở nhìn từ dưới van', tee: 'tg-basal' },
      { text: 'Doppler xung tĩnh mạch phổi hai bên: sóng S đảo ngược ủng hộ hở nặng', tee: 'me-lpv' },
    ],
    visuals: [
      { label: 'P2 đứt dây chằng', caption: 'Đầu lá sau lật vào nhĩ trái trong tâm thu.', visual: { kind: 'tee', station: 'me-lax', variant: { flail: 1 }, phase: 0.2 } },
      { label: 'Dòng hở', caption: 'Hỏng lá sau: dòng hở lệch ra trước, bám thành.', visual: { kind: 'tee', station: 'me-lax', variant: { flail: 1 }, color: 'mr-ant', phase: 0.2 } },
      { label: 'Van bình thường', caption: 'Hai lá áp nhau dưới mặt phẳng vòng van.', visual: { kind: 'tee', station: 'me-lax', phase: 0.2 } },
    ],
    table: {
      title: 'Hình thái cho kẹp van qua da', head: ['Cơ chế', 'Thuận lợi', 'Phức tạp'], source: c('ase-mteer-2026', 'Hình 2 và 3'),
      rows: [['Nguyên phát', 'Đoạn đứt rộng dưới 15 mm, bề hở dưới 10 mm', 'Trên 15 mm hoặc trên 10 mm'], ['Thứ phát do thất', 'Phần áp nhau trên 3 mm, chiều cao lều dưới 11 mm', 'Dưới 3 mm hoặc từ 11 mm'], ['Thứ phát do nhĩ', 'Chỉ giãn vòng van, LAVI dưới 85 mL/m²', 'Lá sau hạn chế, LAVI trên 85 mL/m²'], ['Mọi cơ chế', 'MVA trên 4 cm², lá sau trên 10 mm', 'MVA dưới 3 cm² hoặc lá sau dưới 6 mm: khả năng cao là không kẹp được']],
    },
    answers: [
      { finding: 'Dòng hở ở A2–P2, lá van mềm, không vôi ở chỗ kẹp', meaning: 'Hình thái thuận lợi cho kẹp van', tone: 'go' },
      { finding: 'Huyết khối nhĩ trái, hoặc chênh áp trung bình trên 5 mmHg không do dòng hở', meaning: 'Chống chỉ định, tuyệt đối hoặc tương đối, của kẹp van', tone: 'stop' },
      { finding: 'Hở thứ phát nhẹ hơn hẳn khi đã gây mê', meaning: 'Gây mê làm giảm hở thứ phát: đối chiếu lần đo trước mổ, hoặc bù dịch, tăng co bóp và hậu tải rồi đo lại', tone: 'watch' },
    ],
    traps: ['Đứng nhầm chỗ: xoay đầu dò sang trái hoặc phải ở 60° làm đổi sa trên ảnh. Luôn xác nhận bằng 3D nhìn từ nhĩ.', 'Dòng bám thành trông nhỏ hơn thật trên màu.'],
    related: 'mitral-regurgitation', sources: [c(TEE, 'Hình 4'), c('ase-mteer-2026', 'Hình 2 và 3'), c(SURG, 'Bảng 2')],
  },
  {
    id: 'te-av', area: 'tee', question: 'Trước khi thay van ĐMC: vòng van, gốc và chênh áp ra sao?', method: 'Hình thái đo ở giữa thực quản, Doppler đo ở xuyên dạ dày',
    steps: [
      { text: 'Số lá, vôi, chỗ dính mép; đo trực tiếp diện tích van ở đầu lá van', tee: 'me-avsax' },
      { text: 'Vòng van: đầu tới giữa tâm thu, bờ trong tới bờ trong, từ chân lá vành phải tới gốc ĐMC phía sau', tee: 'me-avlax' },
      { text: 'Xoang Valsalva, chỗ nối xoang–ống, ĐMC lên: bờ trước tới bờ trước, cuối tâm trương', tee: 'me-aolax' },
      { text: 'VTI LVOT và chênh áp van', tee: 'tg-5c' },
      { text: 'Cửa sổ thứ hai nếu chùm tia chưa thẳng dòng', tee: 'tg-lax' },
      { text: 'Vách gồ và SAM: dự đoán tắc LVOT sau thay van', tee: 'me-lax' },
    ],
    answers: [
      { finding: 'Chênh áp trong mổ thấp hơn lần đo trước mổ', meaning: 'Thường do gây mê làm giảm dòng: đọc theo AVA và DVI', tone: 'watch' },
      { finding: 'Vòng van bầu dục', meaning: 'Đường kính trục dọc chỉ là chiều ngắn: chọn cỡ van theo chu vi hoặc diện tích trên 3D hoặc CT', tone: 'watch' },
      { finding: 'Vôi lan xuống LVOT hoặc vôi không đều', meaning: 'Dễ hở cạnh van sau TAVI', tone: 'watch' },
      { finding: 'Lá van khép ở trên mặt phẳng vòng van, phần áp nhau cao 1–2 mm', meaning: 'Hình thái khép bình thường', tone: 'go' },
    ],
    traps: ['LVOT đo dưới vòng van bị nhỏ đi khi vách gồ: AVA tính ra thấp giả. Đo ngay ở vòng van.', 'Đo diện tích van không đúng đầu lá sẽ ra số lớn hơn thật.'],
    related: 'aortic-stenosis', sources: [c(SURG, 'Bảng 4'), c(STR, 'Bảng 3')],
  },
  {
    id: 'te-diss', area: 'tee', question: 'Đau ngực dữ dội: có bóc tách ĐMC không?', method: 'CT là lựa chọn đầu. TEE khi bệnh nhân không ổn định, không chụp CT được, hoặc đang ở phòng mổ',
    steps: [
      { text: 'Van ĐMC, gốc và ĐMC lên', tee: 'me-avlax' },
      { text: 'ĐMC lên trục dọc rồi trục ngắn', tee: 'me-aolax' },
      { text: 'Lỗ động mạch vành: vạt có lấp vào không, vận động vùng có mới giảm không', tee: 'me-avsax' },
      { text: 'ĐMC xuống từ cơ hoành lên quai', tee: 'dao-sax' },
      { text: 'Quai ĐMC', tee: 'ue-lax' },
      { text: 'Màng ngoài tim, màng phổi trái, chức năng LV', tee: 'tg-sax' },
    ],
    visuals: [
      { label: 'Type A, ĐMC lên', caption: 'Vạt ngăn đôi lòng mạch ngay trên gốc.', visual: { kind: 'tee', station: 'me-aolax', variant: { dissection: 'A' } } },
      { label: 'Type A, trục ngắn', caption: 'Thấy lại vạt ở mặt cắt thứ hai: không phải ảnh giả.', visual: { kind: 'tee', station: 'me-aosax', variant: { dissection: 'A' } } },
      { label: 'Type B, ĐMC xuống', caption: 'Lòng giả thường lớn hơn lòng thật.', visual: { kind: 'tee', station: 'dao-sax', variant: { dissection: 'B' } } },
    ],
    table: {
      title: 'Lòng thật và lòng giả', head: ['', 'Lòng thật', 'Lòng giả'], source: c(AOR, 'Bảng 7'),
      rows: [['Kích thước theo chu kỳ', 'Nở ra ở tâm thu, xẹp ở tâm trương', 'Lớn lên ở tâm trương'], ['Dòng chảy', 'Xuôi dòng trong tâm thu', 'Chậm, ngược hoặc không có'], ['Máu quẩn, huyết khối', 'Không', 'Thường có'], ['Dòng qua chỗ rách', 'Phun ra khỏi lòng thật', 'Phun vào lòng giả']],
    },
    answers: [
      { finding: 'Vạt ở ĐMC lên', meaning: 'Type A: báo phẫu thuật ngay, không chờ hoàn tất khảo sát', tone: 'stop' },
      { finding: 'Dịch màng ngoài tim', meaning: 'Nghĩ tới vỡ vào màng ngoài tim, tiên lượng xấu', tone: 'stop' },
      { finding: 'Hở van ĐMC', meaning: 'Gặp ở khoảng một nửa type A: tả cơ chế (giãn gốc, sa lá van, vạt chui qua van) để chọn cách mổ', tone: 'watch' },
      { finding: 'Vạt chỉ ở ĐMC xuống', meaning: 'Type B: ghi chỗ rách, chiều dài, lòng giả còn thông hay đã đông', tone: 'watch' },
      { finding: 'TEE không thấy vạt', meaning: 'Chưa loại trừ: phần xa ĐMC lên và đầu quai bị khí quản che. Chụp CT', tone: 'watch' },
    ],
    traps: ['Ảnh dội lại trong ĐMC lên giống vạt: vạt thật có chuyển động riêng, dừng ở thành mạch và thấy ở hai mặt cắt.', 'Máu tụ trong thành và loét xuyên không có vạt: tìm thành dày hình liềm.'],
    sources: [c(AOR, 'Bảng 7 và 9')],
  },
  {
    id: 'te-pros', area: 'tee', question: 'Van nhân tạo có chênh áp cao hoặc hở mới: vì sao?', method: 'TTE định lượng, TEE tìm cơ chế',
    steps: [
      { text: 'Van hai lá nhân tạo: nhìn từ nhĩ, quét 0–180° quanh cả vòng khâu', tee: 'me-comm' },
      { text: 'Van ĐMC nhân tạo: trục ngắn và trục dọc; phần trước bị van che nên nhìn thêm từ dạ dày', tee: 'me-avsax' },
      { text: 'Đĩa van hoặc lá van mở, đóng hết chưa' },
      { text: 'Doppler màu: dòng rửa của van cơ học nhỏ, ngắn, nằm trong vòng khâu; dòng ngoài vòng khâu là bất thường' },
      { text: 'Hở cạnh van: ghi vị trí theo mặt đồng hồ và phần chu vi vòng khâu', tee: 'tg-basal' },
    ],
    table: {
      title: 'Tắc nghẽn: pannus hay huyết khối', head: ['', 'Nghiêng về pannus', 'Nghiêng về huyết khối'], source: c(EMB, 'Bảng 8'),
      rows: [['Vị trí', 'Van cơ học ở vị trí ĐMC', 'Van cơ học ở vị trí hai lá, ba lá'], ['Đĩa van', 'Chuyển động gần như bình thường', 'Kẹt hoặc hạn chế, khối dính vào đĩa'], ['Khối', 'Ít di động', 'Lớn, di động'], ['Chống đông', 'Đủ liều', 'Dưới liều']],
    },
    answers: [
      { finding: 'Đĩa van kẹt', meaning: 'Tắc nghẽn: hội chẩn ngay về tiêu sợi huyết hoặc mổ', tone: 'stop' },
      { finding: 'Van lắc lư, hở cạnh van mới', meaning: 'Bong van: tìm viêm nội tâm mạc', tone: 'stop' },
      { finding: 'Lá van sinh học rách hoặc sa', meaning: 'Thoái hoá cấu trúc; đầu rách có thể giống sùi', tone: 'stop' },
      { finding: 'Chênh áp cao, lá van chuyển động bình thường, không có khối', meaning: 'Xem mismatch, phục hồi áp lực, cung lượng cao', tone: 'watch' },
    ],
    traps: ['Bóng cản của van che buồng ở phía xa đầu dò: van hai lá nhân tạo che LV, van ĐMC nhân tạo che phần trước của gốc.', 'Pannus và huyết khối hay đi cùng nhau. So với phẫu thuật trên van ĐMC cơ học, TEE chỉ nhận đúng cơ chế ở 49%, TTE 10%.'],
    related: 'prosthetic-valves', sources: [c(EMB, 'Bảng 8'), c(SURG, 'Mục thay van'), c('ase-prosthetic-2024')],
  },
  {
    id: 'te-post', area: 'tee', question: 'Vừa cai máy tim phổi: kết quả sửa hoặc thay van đạt chưa?', method: 'Chỉ kết luận khi tiền tải, hậu tải và nhịp tim đã gần với lúc bình thường; ghi huyết áp cùng kết quả',
    steps: [
      { text: 'Hở tồn lưu và hở cạnh van bằng Doppler màu', tee: 'me-lax' },
      { text: 'SAM và dòng tăng tốc ở LVOT', tee: 'me-lax' },
      { text: 'Chênh áp trung bình qua van hai lá, diện tích van trên 3D', tee: 'me-4c' },
      { text: 'Vận động thành bên: động mạch mũ nằm sát vòng van hai lá', tee: 'tg-sax' },
      { text: 'Van ĐMC: hở mới sau khi khâu vòng van hai lá', tee: 'me-avlax' },
      { text: 'Chênh áp van ĐMC vừa thay', tee: 'tg-5c' },
      { text: 'Khí còn trong tim trái, ĐMC lên và ĐMC xuống sau khi rút ống', tee: 'me-2c' },
    ],
    answers: [
      { finding: 'Sửa van hai lá, còn hở không quá nhẹ', meaning: 'Đạt', tone: 'go' },
      { finding: 'Hở trên mức nhẹ', meaning: 'Tìm cơ chế và báo ngay: có thể phải sửa lại hoặc thay van', tone: 'stop' },
      { finding: 'Chênh áp trung bình trên 6 mmHg và MVA dưới 1,8 cm²', meaning: 'Hẹp hai lá do sửa van', tone: 'stop' },
      { finding: 'SAM, dòng hở lệch ra sau, phổ LVOT hình dao găm', meaning: 'Bù dịch, tăng hậu tải, giảm co bóp và nhịp tim trước; còn SAM khi đã tối ưu thì cân nhắc sửa lại', tone: 'stop' },
      { finding: 'Thành dưới bên, trước bên mới giảm động', meaning: 'Nghĩ tới tổn thương động mạch mũ hoặc khí trong mạch vành', tone: 'stop' },
      { finding: 'Lá van nhân tạo không mở khi tải đã đủ, hoặc hở cạnh van từ vừa', meaning: 'Can thiệp lại ngay trong cuộc mổ', tone: 'stop' },
    ],
    traps: ['Đo khi tim còn rỗng hoặc huyết áp thấp sẽ bỏ sót hở van.', 'Sau kẹp van không dùng 220/PHT; sau sửa van bằng phẫu thuật, độ tin cậy của công thức này còn tranh cãi.', 'Chênh áp phụ thuộc nhịp tim và cung lượng: sau máy tim phổi cả hai thường cao.'],
    calculator: 'mvrepair', related: 'mitral-regurgitation', sources: [c(SURG, 'Bảng 3 và 5'), c('ase-mteer-2026', 'Mục đánh giá trước khi thả kẹp')],
  },
  {
    id: 'te-athero', area: 'tee', question: 'ĐMC ngực có mảng xơ vữa nguy hiểm không?', method: 'Tìm nguồn tắc mạch, và chọn chỗ đặt ống trước mổ tim',
    steps: [
      { text: 'Rút từ cơ hoành lên, dừng ở chỗ thành dày nhất', tee: 'dao-sax' },
      { text: 'Đo bề dày vuông góc với thành, tránh chỗ cong', tee: 'dao-lax' },
      { text: 'Quai ĐMC', tee: 'ue-lax' },
      { text: 'ĐMC lên', tee: 'me-aolax' },
    ],
    table: {
      title: 'Phân độ xơ vữa ĐMC', head: ['Độ', 'Bề dày nội mạc'], source: c(AOR, 'Bảng 26'),
      rows: [['1, bình thường', 'Dưới 2 mm'], ['2, nhẹ', '2–3 mm, khu trú hoặc lan toả'], ['3, vừa', 'Trên 3 tới 5 mm, không di động, không loét'], ['4, nặng', 'Trên 5 mm, không di động, không loét'], ['5, phức tạp', 'Độ 2, 3 hoặc 4 kèm phần di động hoặc loét']],
    },
    answers: [
      { finding: 'Độ 4 hoặc độ 5', meaning: 'Nguồn tắc mạch: ghi vị trí, báo phẫu thuật viên trước khi đặt ống hoặc kẹp ĐMC', tone: 'stop' },
      { finding: 'Độ 2–3', meaning: 'Ghi độ và vị trí', tone: 'watch' },
      { finding: 'Độ 1 ở các đoạn thấy được', meaning: 'Không có mảng xơ vữa đáng kể', tone: 'go' },
    ],
    traps: ['Phần xa ĐMC lên là điểm mù của TEE: trước khi đặt ống, siêu âm trực tiếp trên ĐMC trong mổ nhìn rõ hơn.'],
    calculator: 'atheroma', sources: [c(AOR, 'Bảng 26'), c(EMB)],
  },
];
