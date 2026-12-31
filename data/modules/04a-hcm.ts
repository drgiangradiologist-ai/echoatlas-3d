import type { EchoModule } from '@/lib/types';
import { checked, pending } from './_helpers';

const OBSTRUCTED = { septalBulge: 0.9, sam: 1, laScale: 1.12 } as const;

export const hcm: EchoModule = {
  slug: 'hcm', group: 4, completeness: 'full',
  title: { vi: 'Bệnh cơ tim phì đại (HCM)', en: 'Hypertrophic cardiomyopathy' },
  summary: 'Đo bề dày tối đa đúng chỗ, tìm chênh áp LVOT cả lúc nghỉ lẫn khi kích thích, và phân biệt phổ LVOT với phổ hở hai lá.',
  stage: { view: 'a3c', variant: OBSTRUCTED, variantLabel: 'Phì đại vách, SAM chạm vách giữa tâm thu', color: 'lvoto', spectral: { a3c: ['cw-lvot-dyn', 'cw-mr'], a5c: ['cw-lvot-dyn'] }, amps: { lvotDyn: 4.2, mr: 6, eSeptal: 5, eLateral: 6.5 } },
  views: ['plax', 'psax-pm', 'a3c', 'a5c', 'a4c'],
  sections: [
    {
      id: 'hcm-how', title: 'Trình tự đo', blocks: [
        { type: 'steps', items: [
          { title: 'Bề dày tối đa', view: 'psax-pm', body: 'Quét PSAX từ đáy tới mỏm, đo cuối tâm trương ở đoạn dày nhất. Không tính thành RV, dải điều hoà, bè cơ và cơ nhú. Đo lại ở PLAX, mặt cắt vuông góc với vách.' },
          { title: 'Hình thái phì đại', view: 'a4c', body: 'Ghi vị trí: vách đáy, giữa thất, mỏm hay đồng tâm. Mỏm mờ thì dùng cản âm: HCM thể mỏm và phình mỏm dễ bị bỏ sót.' },
          { title: 'SAM', view: 'plax', body: 'M-mode qua đầu lá trước: có chạm vách không, chạm bao lâu. Chạm từ 30% tâm thu trở lên là SAM nặng.' },
          { title: 'Tìm chỗ hẹp', view: 'a3c', body: 'Doppler màu rồi PW dời dần từ mỏm tới LVOT để biết vận tốc tăng ở giữa thất, LVOT hay van ĐMC. CW không cho biết vị trí.' },
          { title: 'Chênh áp lúc nghỉ', view: 'a5c', body: 'CW song song LVOT. Phổ tăng chậm rồi vọt lên cuối tâm thu, hình dao găm. Chênh áp tối đa = 4V².' },
          { title: 'Chênh áp khi kích thích', view: 'a5c', body: 'Chênh áp nghỉ < 50 mmHg thì làm Valsalva, giữ gắng sức 10–15 giây, ghi cả lúc rặn và lúc vừa thả. Chưa đủ thì đo khi đứng. Còn triệu chứng mà vẫn < 50 mmHg thì siêu âm gắng sức.' },
          { title: 'Van hai lá', view: 'a3c', body: 'Hở do SAM lệch ra sau bên, chủ yếu giữa và cuối tâm thu. Dòng hở lệch trước hoặc trung tâm thì tìm bệnh van riêng: có thể phải sửa van cùng lúc.' },
          { title: 'Nhĩ trái và tâm trương', view: 'plax', body: 'Đường kính LA trước–sau (mm) để tính HCM Risk-SCD, thêm LAVI và E/e′.' },
        ] },
        { type: 'formula', name: 'Chênh áp LVOT', expr: '4 × V²', note: 'V lấy từ phổ LVOT, không lấy từ phổ hở hai lá. Ghi nhịp tim, huyết áp và tư thế lúc đo.', source: checked('ase-hcm-2022', 'Phần Doppler LVOT') },
      ],
    },
    {
      id: 'hcm-provoke', title: 'Chọn cách kích thích', blocks: [
        { type: 'bullets', items: [
          'Khoảng một phần ba người bệnh tắc nghẽn lúc nghỉ, một phần ba chỉ tắc nghẽn khi kích thích, một phần ba không tắc nghẽn',
          'ESC 2023: Valsalva tư thế ngồi và nửa nằm, rồi đo khi đứng nếu chưa thấy chênh áp',
          'Gắng sức: thảm chạy hoặc xe đạp, đo ở đỉnh và ngay sau khi dừng',
          'Không dùng dobutamine để tìm tắc nghẽn tiềm ẩn: chênh áp tạo ra không sinh lý',
        ] },
        { type: 'callout', body: 'Chênh áp LVOT đổi theo ngày, bữa ăn, thuốc và lượng dịch. Chênh áp thấp trong một lần đo lúc nghỉ không loại trừ tắc nghẽn.', source: pending('esc-cm-2023') },
      ],
    },
    {
      id: 'hcm-ddx', title: 'Thành dày không phải lúc nào cũng là HCM', blocks: [
        { type: 'bullets', items: [
          'Tăng huyết áp: thường đồng tâm, hiếm khi ≥ 15 mm nếu không kèm yếu tố khác',
          'Amyloid: thành RV và van cũng dày, e′ rất thấp, strain giữ mỏm',
          'Tim vận động viên: LV giãn, e′ bình thường hoặc cao, thành mỏng lại khi ngừng tập',
          'Bệnh Fabry: nghĩ tới khi suy thận, đau đầu chi hoặc dày đồng tâm ở người trẻ',
          'Hẹp van ĐMC hoặc hẹp dưới van: tìm trước khi kết luận HCM',
        ] },
      ],
    },
    {
      id: 'hcm-mavacamten', title: 'Theo dõi khi dùng thuốc ức chế myosin', blocks: [
        { type: 'steps', items: [
          { title: 'Trước khi bắt đầu', body: 'LVEF ≥ 55%, chênh áp LVOT nghỉ và Valsalva. Không dùng khi mang thai.' },
          { title: 'Giai đoạn đầu', body: 'Siêu âm ở tuần 4, 8, 12: LVEF và chênh áp Valsalva, cùng một phương pháp mỗi lần.' },
          { title: 'Duy trì', body: 'Theo nhãn FDA 2025: mỗi 6 tháng khi LVEF ≥ 55% và chênh áp Valsalva < 30 mmHg, hoặc ≥ 30 mmHg nhưng không định tăng liều.' },
          { title: 'Dừng thuốc', body: 'LVEF < 50% ở bất kỳ lần đo nào: ngừng thuốc và báo bác sĩ điều trị ngay.' },
        ] },
        { type: 'callout', body: 'Lịch này theo nhãn mavacamten của FDA. Thuốc khác hoặc nhãn trong nước có thể quy định khác.' },
      ],
    },
  ],
  cutoffs: [
    { id: 'hcm-wall', parameter: { vi: 'Bề dày thành tối đa', en: 'Maximal wall thickness' }, unit: 'mm', direction: 'high', strict: true, limits: { all: [13, 15, 30] }, bands: [{ level: 'normal', label: 'Chưa đạt mốc HCM' }, { level: 'borderline', label: 'Đủ nếu có gia đình hoặc gene (+)', text: '13–14' }, { level: 'moderate', label: 'Đạt mốc HCM', text: '15–29' }, { level: 'severe', label: 'Rất dày: yếu tố nguy cơ đột tử' }], measurement: 'maxWall', source: checked('acc-aha-hcm-2024'), note: 'Khi không có nguyên nhân khác giải thích được bề dày. Mốc 30 mm là yếu tố nguy cơ lớn của AHA/ACC.' },
    { id: 'hcm-lvot', parameter: { vi: 'Chênh áp LVOT tối đa (nghỉ hoặc kích thích)', en: 'Peak LVOT gradient' }, unit: 'mmHg', direction: 'high', strict: true, limits: { all: [30, 50] }, bands: [{ level: 'normal', label: 'Không tắc nghẽn' }, { level: 'moderate', label: 'Tắc nghẽn', text: '30–49' }, { level: 'severe', label: 'Mốc xem xét giảm tắc nghẽn' }], measurement: 'lvotMax', source: checked('esc-cm-2023') },
    { id: 'hcm-risk', parameter: { vi: 'HCM Risk-SCD 5 năm', en: '5-year HCM Risk-SCD' }, unit: '%', direction: 'high', strict: true, limits: { all: [4, 6] }, bands: [{ level: 'normal', label: 'Thấp' }, { level: 'borderline', label: 'Trung gian: có thể cân nhắc ICD', text: '4–5,9' }, { level: 'severe', label: 'Cao: nên cân nhắc ICD' }], measurement: 'hcmRisk', source: checked('esc-cm-2023'), note: 'Chỉ dùng từ 16 tuổi. Không dùng cho vận động viên, bệnh chuyển hoá, sau ngừng tim, hoặc sau giảm bề dày vách.' },
    { id: 'hcm-ef', parameter: { vi: 'LVEF trong HCM', en: 'LVEF in HCM' }, unit: '%', direction: 'low', limits: { all: [55, 50] }, bands: [{ level: 'normal', label: 'Đủ điều kiện bắt đầu thuốc ức chế myosin' }, { level: 'borderline', label: 'Chưa bắt đầu thuốc ức chế myosin', text: '50–54' }, { level: 'severe', label: 'Suy tâm thu: dừng thuốc, xét ICD' }], measurement: 'lvef', source: checked('acc-aha-hcm-2024') },
  ],
  calculators: ['hcm', 'lv', 'diastolic'],
  comparisons: [
    { id: 'hcm-dx', topic: 'Mốc chẩn đoán bề dày thành', verdict: 'same', ase: { text: '≥ 15 mm ở bất kỳ đoạn nào; 13–14 mm khi có người thân mắc HCM hoặc mang biến thể gây bệnh.', source: checked('acc-aha-hcm-2024') }, eacvi: { text: 'ESC 2023: cùng mốc 15 mm và 13 mm.', source: checked('esc-cm-2023') }, takeaway: 'Ghi bề dày bằng mm kèm đoạn thành. "Vách dày" không đủ để ai dùng được.' },
    { id: 'hcm-provoke-cmp', topic: 'Kích thích tìm chênh áp', verdict: 'partial', ase: { text: 'AHA/ACC 2024: chênh áp nghỉ < 50 mmHg thì kích thích (loại 1); còn triệu chứng mà chưa đạt 50 mmHg thì siêu âm gắng sức (loại 1).', source: checked('acc-aha-hcm-2024') }, eacvi: { text: 'ESC 2023: Valsalva ngồi và nửa nằm, rồi đứng, ngay lần đánh giá đầu tiên; gắng sức khi còn triệu chứng mà vẫn < 50 mmHg (loại I).', source: checked('esc-cm-2023') }, takeaway: 'Làm Valsalva cho mọi ca chênh áp nghỉ < 50 mmHg, không đợi được yêu cầu.' },
    { id: 'hcm-scd', topic: 'Phân tầng nguy cơ đột tử', verdict: 'differs', ase: { text: 'AHA/ACC 2024: có ít nhất một yếu tố lớn thì ICD là hợp lý (đột tử ở người thân ≤ 50 tuổi, thành ≥ 30 mm, ngất nghi do loạn nhịp, phình mỏm, LVEF < 50%).', source: checked('acc-aha-hcm-2024') }, eacvi: { text: 'ESC 2023: tính HCM Risk-SCD 5 năm; ≥ 6% nên cân nhắc ICD, 4–6% có thể cân nhắc.', source: checked('esc-cm-2023') }, takeaway: 'Báo cáo cần đủ cho cả hai: bề dày tối đa, đường kính LA (mm), chênh áp LVOT tối đa, LVEF và phình mỏm.' },
    { id: 'hcm-cmi-cmp', topic: 'Vị trí của thuốc ức chế myosin', verdict: 'differs', ase: { text: 'AHA/ACC 2024: loại 1, một trong ba lựa chọn khi còn triệu chứng (ức chế myosin, disopyramide, giảm bề dày vách).', source: checked('acc-aha-hcm-2024') }, eacvi: { text: 'ESC 2023: loại IIa, phối hợp với chẹn beta hoặc verapamil/diltiazem; đơn trị khi không dung nạp.', source: checked('esc-cm-2023') }, takeaway: 'Dù theo tài liệu nào cũng cần LVEF và chênh áp Valsalva trước khi bắt đầu.' },
  ],
  interventions: [
    { id: 'hcm-srt', condition: 'Chênh áp ≥ 50 mmHg, còn triệu chứng nặng dù điều trị tối ưu', accAha: { text: 'Giảm bề dày vách tại trung tâm có kinh nghiệm.', cls: 'I', loe: 'B-NR', source: checked('acc-aha-hcm-2024') }, esc: { text: 'Giảm bề dày vách khi NYHA III–IV dù đã điều trị nội tối đa.', cls: 'I', loe: 'B', source: checked('esc-cm-2023') }, followUp: 'Có bệnh khác cần mổ kèm: cả hai đều ưu tiên cắt cơ hơn đốt cồn.', actionId: 'hcm-check' },
    { id: 'hcm-syncope', condition: 'Chênh áp ≥ 50 mmHg, ngất khi gắng sức tái phát', esc: { text: 'Nên cân nhắc giảm bề dày vách khi đã điều trị nội tối đa.', cls: 'IIa', loe: 'C', source: checked('esc-cm-2023') }, accAha: { text: 'Coi ngất hoặc gần ngất do tắc nghẽn là triệu chứng nặng khi xét chỉ định.', source: pending('acc-aha-hcm-2024') }, actionId: 'hcm-check' },
    { id: 'hcm-cmi', condition: 'HCM tắc nghẽn còn triệu chứng dù dùng thuốc hàng đầu', accAha: { text: 'Thêm thuốc ức chế myosin, hoặc disopyramide, hoặc giảm bề dày vách.', cls: 'I', source: checked('acc-aha-hcm-2024') }, esc: { text: 'Nên cân nhắc thuốc ức chế myosin phối hợp với chẹn beta (hoặc verapamil/diltiazem).', cls: 'IIa', loe: 'A', source: checked('esc-cm-2023') }, followUp: 'LVEF < 50%: ngừng thuốc. Siêu âm tuần 4, 8, 12 rồi theo nhãn thuốc.', actionId: 'hcm-cmi-visit' },
    { id: 'hcm-icd', condition: 'Dự phòng đột tử tiên phát', accAha: { text: 'ICD là hợp lý khi có ít nhất một yếu tố nguy cơ lớn. NSVT hoặc ngấm thuốc muộn lan rộng: có thể cân nhắc (IIb).', cls: 'IIa', loe: 'B-NR', source: checked('acc-aha-hcm-2024') }, esc: { text: 'Nên cân nhắc ICD khi nguy cơ 5 năm ≥ 6%. Từ 4% tới dưới 6%: có thể cân nhắc (IIb).', cls: 'IIa', loe: 'B', source: checked('esc-cm-2023') }, followUp: 'Đánh giá lại nguy cơ mỗi 1–2 năm hoặc khi lâm sàng thay đổi.', actionId: 'hcm-check' },
    { id: 'hcm-family', condition: 'Người thân bậc một', accAha: { text: 'Sàng lọc bằng ECG và siêu âm tim, làm lại định kỳ theo tuổi.', cls: 'I', source: pending('acc-aha-hcm-2024') }, esc: { text: 'Sàng lọc lâm sàng và tư vấn gene.', cls: 'I', source: pending('esc-cm-2023') } },
  ],
  actions: [
    {
      id: 'hcm-check', title: 'HCM: bộ số đo bắt buộc', source: checked('acc-aha-hcm-2024'), intro: 'Thiếu một trong các mục này thì không phân tầng nguy cơ hoặc không quyết định can thiệp được.',
      checklist: [{ text: 'Bề dày thành tối đa và đoạn thành', measurement: 'maxWall' }, { text: 'LVEF', measurement: 'lvef' }, { text: 'Chênh áp LVOT lúc nghỉ', measurement: 'lvotGradRest' }, { text: 'Chênh áp LVOT khi Valsalva hoặc gắng sức', measurement: 'lvotGradProv' }, { text: 'Đường kính LA trước–sau', measurement: 'laDiam' }, { text: 'SAM và mức độ, hướng dòng hở hai lá' }, { text: 'Có hoặc không phình mỏm (cản âm nếu mỏm mờ)' }, { text: 'Đột tử trong gia đình, ngất, NSVT trên Holter' }, { text: 'CMR ở lần đánh giá đầu tiên' }],
      flow: [
        { when: 'Triệu chứng, chênh áp nghỉ < 50 mmHg', then: 'Valsalva, đo khi đứng, rồi gắng sức', tone: 'watch' },
        { when: 'Chênh áp ≥ 50 mmHg, còn triệu chứng dù đã dùng thuốc', then: 'Hội chẩn: ức chế myosin hoặc giảm bề dày vách', tone: 'go' },
        { when: 'Phình mỏm, thành ≥ 30 mm hoặc LVEF < 50%', then: 'Ghi rõ trong kết luận: yếu tố nguy cơ đột tử', tone: 'stop' },
        { when: 'Chênh áp < 30 mmHg sau mọi nghiệm pháp', then: 'HCM không tắc nghẽn: tìm nguyên nhân khác của triệu chứng', tone: 'info' },
      ],
    },
    {
      id: 'hcm-cmi-visit', title: 'Siêu âm theo dõi thuốc ức chế myosin', source: checked('acc-aha-hcm-2024'), intro: 'Mỗi lần khám trả lời hai câu: LVEF còn an toàn không, chênh áp đã giảm chưa.',
      checklist: [{ text: 'LVEF, cùng phương pháp với lần trước', measurement: 'lvef' }, { text: 'Chênh áp LVOT nghỉ', measurement: 'lvotGradRest' }, { text: 'Chênh áp LVOT khi Valsalva', measurement: 'lvotGradProv' }, { text: 'Triệu chứng và nhịp tim lúc đo', measurement: 'hr' }, { text: 'Thuốc mới có thể tương tác qua CYP2C19 hoặc CYP3A4' }],
      flow: [
        { when: 'LVEF < 50%', then: 'Ngừng thuốc, báo bác sĩ điều trị trong ngày', tone: 'stop' },
        { when: 'LVEF 50–54%', then: 'Không tăng liều, siêu âm lại sớm', tone: 'watch' },
        { when: 'LVEF ≥ 55%, chênh áp Valsalva ≥ 30 mmHg', then: 'Có thể xét tăng liều theo nhãn thuốc', tone: 'info' },
        { when: 'LVEF ≥ 55%, chênh áp Valsalva < 30 mmHg', then: 'Tiếp tục liều hiện tại', tone: 'go' },
      ],
    },
  ],
  pitfalls: [
    { id: 'hcm-mr', kind: 'pitfall', title: 'Đo nhầm phổ hở hai lá thành chênh áp LVOT', pairLabels: ['Phổ LVOT', 'Phổ hở hai lá'], why: 'Dòng hở do SAM nằm sát LVOT nên dễ lọt vào chùm CW. Vận tốc hở hai lá phản ánh chênh áp thất–nhĩ, luôn cao hơn chênh áp LVOT.', correct: { visual: { kind: 'spectral', trace: 'cw-lvot-dyn', amps: { lvotDyn: 4 } }, caption: 'Phổ LVOT: tăng chậm, đỉnh cuối tâm thu, kết thúc khi van ĐMC đóng. 4 m/s = 64 mmHg.' }, wrong: { visual: { kind: 'spectral', trace: 'cw-mr', amps: { mr: 6.4 } }, caption: 'Phổ hở hai lá: bắt đầu sớm, tròn đều, kéo dài quá lúc van ĐMC đóng. 6,4 m/s = 164 mmHg.' }, fix: ['So hình dạng: dao găm hay vòm đều', 'Dịch chùm ra trước cho tới khi mất dòng hở', 'Chênh áp > 100 mmHg lúc nghỉ: kiểm tra lại trước khi ghi'], impact: 'Có thể đẩy người bệnh vào nhóm chỉ định can thiệp không cần thiết.' },
    { id: 'hcm-rv', kind: 'pitfall', title: 'Gộp bè cơ RV vào bề dày vách', why: 'Dải điều hoà và bè cơ vách bên phải nằm sát vách. Tính cả chúng thì vách dày thêm vài mm, đủ để vượt mốc 15 mm.', correct: { visual: { kind: 'sector', view: 'psax-pm', variant: { septalBulge: 0.9 } }, caption: 'Trục ngắn: thấy rõ ranh giới vách với buồng RV, chỉ đo phần cơ vách.' }, wrong: { visual: { kind: 'sector', view: 'psax-pm', variant: { septalBulge: 0.9 }, tweak: { tiltDeg: 30, slide: [0, 0.5, 0] } }, caption: 'Cắt chếch: vách dày giả, ranh giới với bè cơ RV không rõ.' }, fix: ['Đo ở cuối tâm trương, vuông góc với vách', 'Xác nhận ở hai mặt cắt', 'Nghi ngờ: CMR'], impact: 'Gắn nhãn HCM sai kéo theo sàng lọc cả gia đình.' },
    { id: 'hcm-apex', kind: 'pitfall', title: 'Bỏ sót HCM thể mỏm', pairLabels: ['Tim bình thường', 'HCM thể mỏm'], why: 'PLAX chỉ thấy phần đáy và giữa. Mỏm cụt hoặc mờ thì chỗ dày nhất không lên hình; ECG có T âm sâu ở V3–V6 là manh mối.', correct: { visual: { kind: 'sector', view: 'a4c' }, caption: 'Mỏm bình thường: thành mỏng, lòng thất rộng tới tận mỏm.' }, wrong: { visual: { kind: 'sector', view: 'a4c', variant: { apicalExtra: 1.1, laScale: 1.1 } }, caption: 'Thể mỏm: lòng thất thu hẹp dần về mỏm, hình lá bài bích.' }, fix: ['Dùng cản âm khi hai đoạn mỏm liền kề không rõ', 'Tìm phình mỏm và huyết khối trong túi phình', 'CMR khi siêu âm không kết luận'] },
    { id: 'hcm-valsalva', kind: 'pearl', title: 'Valsalva hỏng nhiều hơn là âm tính', why: 'Người bệnh rặn yếu, hoặc LVOT trôi khỏi chùm khi ngực nâng lên. Kết quả "không tăng chênh áp" khi đó không có giá trị.', fix: ['Tập thử trước khi đo; đặt mục tiêu cụ thể, ví dụ thổi vào ống tiêm 10 mL', 'Dấu hiệu rặn đủ: sóng E giảm rõ', 'Ghi "Valsalva không đạt" thay vì "không tắc nghẽn"'] },
    { id: 'hcm-pisa', kind: 'pearl', title: 'PISA không đáng tin với hở do SAM', why: 'Dòng lệch tâm, lỗ hở thay đổi trong tâm thu và vùng hội tụ bị LVOT chen vào.', fix: ['Dựa vào vena contracta, dòng TM phổi và kích thước LA', 'Đánh giá lại sau khi chênh áp LVOT giảm: hở do SAM thường giảm theo'] },
  ],
  keywords: ['HCM', 'phì đại', 'SAM', 'LVOT', 'mavacamten', 'aficamten', 'đột tử', 'cắt cơ', 'Risk-SCD', 'Valsalva', 'dao găm', 'thể mỏm', 'ICD'],
};
