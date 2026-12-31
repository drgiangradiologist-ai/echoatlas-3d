import type { EchoModule } from '@/lib/types';
import { checked, pending } from './_helpers';

export const strainGls: EchoModule = {
  slug: 'strain-gls', group: 2, completeness: 'full',
  title: { vi: 'Strain: GLS, nhĩ trái, thất phải', en: 'Speckle-tracking strain' },
  summary: 'GLS phát hiện giảm chức năng khi LVEF còn bình thường. Giá trị nằm ở xu hướng trên cùng một máy.',
  stage: { view: 'a3c' }, views: ['a3c', 'a4c', 'a2c'],
  sections: [
    {
      id: 'gls-how', title: 'Lấy hình và phân tích GLS',
      blocks: [
        {
          type: 'steps', items: [
            { title: 'A3C trước tiên', view: 'a3c', body: 'Xác định thời điểm đóng van ĐMC (AVC) làm mốc cuối tâm thu cho cả ba mặt cắt.' },
            { title: 'A4C', view: 'a4c', body: 'Cùng nhịp tim (chênh < 10%), frame rate 40–80 khung/giây, nín thở nhẹ.' },
            { title: 'A2C', view: 'a2c', body: 'Không cụt mỏm. ROI phủ hết bề dày cơ tim, không lấn màng ngoài tim.' },
            { title: 'Kiểm tra bám vết', view: 'a4c', body: 'Xem từng vùng có di chuyển theo cơ tim không trước khi nhìn con số. Loại vùng bám kém; mất từ 2 vùng liền nhau trên một mặt cắt thì không báo GLS.' },
          ],
        },
        { type: 'callout', body: 'Ghi kèm GLS: hãng máy, phần mềm, phiên bản và huyết áp lúc đo. Trị số khác nhau giữa các hãng, có thể lệch nhẹ giữa các phiên bản phần mềm, và giảm khi hậu tải tăng.', source: checked('ase-eacvi-strain-2025', 'Phần khác biệt giữa các hãng') },
      ],
    },
    {
      id: 'patterns', title: 'Đọc hình thái mắt bò',
      blocks: [
        { type: 'bullets', items: ['Giữ mỏm, giảm mạnh ở đáy: nghĩ tới amyloid (tỉ số mỏm / [đáy + giữa] > 1,0)', 'Giảm khu trú ở vách phì đại: HCM', 'Giảm theo vùng tưới máu: bệnh mạch vành', 'Giảm mỏm chiếm ưu thế: HCM thể mỏm, Takotsubo'] },
        { type: 'formula', name: 'Tỉ số giữ mỏm tương đối', expr: 'LS mỏm / (LS đáy + LS giữa)', note: 'Trên 1 tương đương mỏm gấp hơn hai lần trung bình phần còn lại.', source: checked('ase-eacvi-strain-2025', 'Đồng thuận về suy tim giai đoạn B') },
      ],
    },
  ],
  cutoffs: [
    { id: 'gls', parameter: { vi: 'GLS thất trái', en: 'LV GLS' }, unit: '%', direction: 'high', limits: { all: [-18, -16] }, bands: [{ level: 'normal', text: 'âm hơn −18' }, { level: 'borderline', text: '−18 đến −16' }, { level: 'abnormal', text: 'kém âm hơn −16' }], measurement: 'gls', source: checked('ase-eacvi-strain-2025'), note: 'GLS xấu dần liên tục, không có một mốc duy nhất.' },
    { id: 'gls-decline', parameter: { vi: 'GLS giảm tương đối so với nền', en: 'Relative GLS decline' }, unit: '%', direction: 'high', limits: { all: [15] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Nghi độc tính tim' }], measurement: 'glsDecline', source: checked('esc-cardio-onc-2022') },
    { id: 'apical-ratio', parameter: { vi: 'Tỉ số giữ mỏm', en: 'Relative apical sparing' }, unit: '', direction: 'high', limits: { all: [1] }, bands: [{ level: 'normal' }, { level: 'abnormal', label: 'Gợi ý amyloid' }], measurement: 'apicalRatio', source: checked('ase-eacvi-strain-2025', 'Đồng thuận về suy tim giai đoạn B') },
    { id: 'st-lasr', parameter: { vi: 'LASr (trị tuyệt đối)', en: 'LA reservoir strain' }, unit: '%', direction: 'low', strict: true, limits: { all: [18] }, measurement: 'laStrain', source: checked('ase-diastolic-2025'), note: 'Mốc gợi ý tăng áp lực đổ đầy, không phải giới hạn dưới của người khoẻ.' },
    { id: 'st-rvfws', parameter: { vi: 'Strain thành tự do RV', en: 'RV free-wall strain' }, unit: '%', direction: 'high', limits: { male: [-20], female: [-21] }, measurement: 'rvfws', source: checked('ase-eacvi-strain-2025') },
  ],
  calculators: ['strain'],
  comparisons: [
    { id: 'gls-cut', topic: 'Ngưỡng GLS', verdict: 'same', ase: { text: 'Đồng thuận 2025: bình thường khi âm hơn −18%, bất thường khi kém âm hơn −16%.', source: checked('ase-eacvi-strain-2025') }, eacvi: { text: 'Cùng văn bản. Bản 2015 chỉ nêu "khoảng −20%" và không chốt giới hạn dưới vì khác biệt giữa các hãng.', source: checked('ase-eacvi-chamber-2015') }, takeaway: 'Từ −16% đến −18%: ghi "giới hạn", đề nghị theo dõi, không ghi "giảm".' },
    { id: 'gls-onc', topic: 'Theo dõi hoá trị', verdict: 'partial', ase: { text: 'Đo GLS trước và trong điều trị, cùng máy. Giảm tương đối từ 15% là rối loạn tiền lâm sàng; mốc 10–15% dùng để báo trước.', source: checked('ase-eacvi-strain-2025', 'Phần độc tính tim') }, eacvi: { text: 'ESC 2022: GLS giảm tương đối > 15% với LVEF ≥ 50% là CTRCD nhẹ không triệu chứng.', source: checked('esc-cardio-onc-2022') }, takeaway: 'Dùng % giảm tương đối, không dùng hiệu số tuyệt đối.' },
    { id: 'gls-layer', topic: 'Strain nhĩ trái', verdict: 'same', ase: { text: 'Đo ở A4C, mốc quy chiếu R–R; báo cáo LASr. Giới hạn dưới bình thường khoảng 23%.', source: checked('ase-eacvi-strain-2025', 'Đồng thuận về LA strain') }, eacvi: { text: 'Cùng kỹ thuật, theo chuẩn hoá EACVI 2018.', source: checked('eacvi-strain-2018') }, takeaway: 'Ghi rõ mốc quy chiếu (R–R hay P–P) vì con số khác nhau.' },
  ],
  interventions: [
    { id: 'gls-ctrcd', condition: 'Độc tính tim do điều trị ung thư (CTRCD) không triệu chứng', esc: { text: 'Nhẹ: LVEF ≥ 50% kèm GLS giảm > 15% và/hoặc tăng chỉ dấu. Vừa: LVEF giảm ≥ 10 điểm xuống 40–49%, hoặc giảm < 10 điểm xuống 40–49% kèm GLS giảm > 15% hoặc tăng chỉ dấu. Nặng: LVEF mới < 40%.', source: checked('esc-cardio-onc-2022') }, accAha: { text: 'Coi là giai đoạn B: xét ức chế hệ renin–angiotensin và chẹn beta khi LVEF giảm.', source: pending('acc-aha-hf-2022') }, actionId: 'ctrcd' },
    { id: 'gls-as', condition: 'Hẹp khít van ĐMC không triệu chứng, LVEF bảo tồn', accAha: { text: 'GLS không phải tiêu chí chỉ định; dùng làm thông tin nguy cơ bổ sung.', source: pending('acc-aha-vhd-2020') }, esc: { text: 'GLS giảm ủng hộ thảo luận can thiệp sớm trong Heart Team.', source: pending('esc-eacts-vhd-2025') } },
  ],
  actions: [
    {
      id: 'ctrcd', title: 'GLS giảm khi đang hoá trị', source: checked('esc-cardio-onc-2022'),
      intro: 'Xác nhận con số là thật trước khi gọi bác sĩ ung thư.',
      checklist: [
        { text: 'Có GLS nền cùng máy, cùng phần mềm', measurement: 'glsBase' },
        { text: 'Có GLS hiện tại', measurement: 'gls' },
        { text: 'Có LVEF cùng phương pháp với lần trước', measurement: 'lvef' },
        { text: 'Huyết áp và nhịp tim hai lần đo tương đương' },
        { text: 'Đã có troponin và NT-proBNP' },
      ],
      flow: [
        { when: 'LVEF ≥ 50%, GLS giảm > 15%', then: 'CTRCD nhẹ: tiếp tục điều trị ung thư, xét thuốc bảo vệ tim, siêu âm lại sớm', tone: 'watch' },
        { when: 'LVEF 40–49%', then: 'CTRCD vừa: hội chẩn tim mạch – ung thư trước liều kế tiếp', tone: 'stop' },
        { when: 'LVEF < 40%', then: 'CTRCD nặng: tạm ngưng thuốc gây độc và điều trị suy tim', tone: 'stop' },
      ],
    },
  ],
  pitfalls: [
    {
      id: 'gls-foreshort', kind: 'pitfall', title: 'Cụt mỏm làm GLS "đẹp" giả', why: 'Vùng gọi là mỏm thực ra là vùng giữa co mạnh; tỉ số giữ mỏm cũng tăng giả.',
      correct: { visual: { kind: 'sector', view: 'a3c' }, caption: 'Mỏm thật ở đỉnh quạt.' },
      wrong: { visual: { kind: 'sector', view: 'a3c', tweak: { slide: [-0.7, 2.4, 1.9], tiltDeg: 17 } }, caption: 'Mỏm bị cắt mất, buồng thất ngắn.' },
      fix: ['Lấy lại hình, không chỉnh ROI để "cứu"', 'Kiểm tra chiều dài LV ở cả ba mặt cắt'], impact: 'Có thể chẩn đoán nhầm amyloid do giữ mỏm giả.',
    },
    {
      id: 'gls-noise', kind: 'pitfall', title: 'Phân tích trên ảnh nhiễu', why: 'Phần mềm luôn trả về một con số, kể cả khi đang bám theo nhiễu.',
      correct: { visual: { kind: 'sector', view: 'a2c' }, caption: 'Đốm cơ tim rõ, bám được.' },
      wrong: { visual: { kind: 'sector', view: 'a2c', artifacts: { noise: 1.6, gain: 0.8, reverb: 0.7 } }, caption: 'Nhiễu và đa phản xạ che thành trước.' },
      fix: ['Nhìn chuyển động ROI trước khi nhìn số', 'Bật hoà âm, thu hẹp quạt, giảm độ sâu'],
    },
    { id: 'gls-pearl', kind: 'pearl', title: 'Huyết áp kéo GLS', why: 'Hậu tải tăng làm GLS giảm dù cơ tim không đổi.', fix: ['Ghi huyết áp vào báo cáo', 'Huyết áp chênh nhiều giữa hai lần đo thì đo lại sau khi kiểm soát'] },
  ],
  keywords: ['GLS', 'strain', 'speckle', 'LASr', 'CTRCD', 'hoá trị', 'bull eye', 'mắt bò', 'giữ mỏm', 'apical sparing'],
};
