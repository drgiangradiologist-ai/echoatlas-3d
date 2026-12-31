/**
 * REGISTRY GUIDELINE — nguồn sự thật duy nhất về phiên bản.
 * Khi có guideline mới: thêm một phần tử, đổi `status` của bản cũ thành 'superseded' và điền `supersededBy`.
 * Mọi badge, cảnh báo "đã bị thay thế" và bộ lọc sẽ tự cập nhật; test dữ liệu sẽ báo chỗ còn trích bản cũ.
 */
import type { GuidelineVersion } from '@/lib/types';

/** Ngày rà soát trạng thái hiệu lực gần nhất của toàn bộ registry. */
export const REGISTRY_REVIEWED_ON = '2026-12-31';

export const GUIDELINES: GuidelineVersion[] = [
  {
    id: 'ase-tte-2019', organization: ['ASE'], short: 'ASE 2019', year: 2019, status: 'active',
    title: 'Guidelines for Performing a Comprehensive Transthoracic Echocardiographic Examination in Adults',
    citation: 'Mitchell C, et al. J Am Soc Echocardiogr 2019;32:1–64', doi: '10.1016/j.echo.2018.06.004',
    notes: 'Quy trình, danh mục mặt cắt và số đo bắt buộc của TTE người lớn.',
    affectedModules: ['tte-protocol', 'structured-report'],
  },
  {
    id: 'ase-eacvi-chamber-2015', organization: ['ASE', 'EACVI'], short: 'ASE/EACVI 2015', year: 2015, status: 'active',
    title: 'Recommendations for Cardiac Chamber Quantification by Echocardiography in Adults',
    citation: 'Lang RM, et al. J Am Soc Echocardiogr 2015;28:1–39', doi: '10.1016/j.echo.2014.10.003',
    notes: 'Vẫn là chuẩn cho kích thước/thể tích LV, LA và khối cơ. Phần tim phải nay đọc theo ASE 2025.',
    affectedModules: ['lv-systolic', 'diastolic-function', 'rv-function', 'structured-report', 'tte-protocol', 'strain-gls'],
  },
  {
    id: 'ase-diastolic-2025', organization: ['ASE'], short: 'ASE 2025', year: 2025, status: 'active',
    title: 'Recommendations for the Evaluation of LV Diastolic Function by Echocardiography and for HFpEF Diagnosis',
    citation: 'Nagueh SF, et al. J Am Soc Echocardiogr 2025;38:537–569',
    notes: 'Thay bản 2016: ngưỡng e′ mới, thêm LA strain, bỏ nhóm "không xác định" trong đa số trường hợp, có mục HFpEF riêng.',
    affectedModules: ['diastolic-function', 'strain-gls', 'structured-report'],
  },
  {
    id: 'ase-eacvi-diastolic-2016', organization: ['ASE', 'EACVI'], short: 'ASE/EACVI 2016', year: 2016, status: 'superseded', supersededBy: 'ase-diastolic-2025',
    title: 'Recommendations for the Evaluation of Left Ventricular Diastolic Function by Echocardiography',
    citation: 'Nagueh SF, et al. J Am Soc Echocardiogr 2016;29:277–314', doi: '10.1016/j.echo.2016.01.011',
    notes: 'ASE đã thay bằng bản 2025. Bản 2025 do ASE ban hành; nhiều labo châu Âu vẫn đọc theo bản đồng thuận 2016 nên ứng dụng giữ cả hai thuật toán.',
    affectedModules: ['diastolic-function'],
  },
  {
    id: 'ase-right-heart-2025', organization: ['ASE'], short: 'ASE 2025 (tim phải)', shortEn: 'ASE 2025 (right heart)', year: 2025, status: 'active',
    title: 'Guidelines for the Echocardiographic Assessment of the Right Heart in Adults and Special Considerations in Pulmonary Hypertension',
    citation: 'Mukherjee M, et al. J Am Soc Echocardiogr 2025;38:141–186', doi: '10.1016/j.echo.2025.01.006',
    notes: 'Thay bản 2010; thêm phân độ nặng của giảm chức năng RV, chỉ số ghép TAPSE/PASP, định nghĩa PH mới (mPAP > 20 mmHg).',
    affectedModules: ['rv-function', 'pulmonary-hypertension', 'pulmonary-embolism', 'right-valves', 'tte-protocol'],
  },
  {
    id: 'ase-right-heart-2010', organization: ['ASE'], partners: ['EAE', 'CSE'], short: 'ASE 2010 (tim phải)', shortEn: 'ASE 2010 (right heart)', year: 2010, status: 'superseded', supersededBy: 'ase-right-heart-2025',
    title: 'Guidelines for the Echocardiographic Assessment of the Right Heart in Adults',
    citation: 'Rudski LG, et al. J Am Soc Echocardiogr 2010;23:685–713', doi: '10.1016/j.echo.2010.05.010',
    notes: 'Giữ để đọc báo cáo cũ.', affectedModules: ['rv-function'],
  },
  {
    id: 'ase-eacvi-strain-2025', organization: ['ASE', 'EACVI'], short: 'ASE/EACVI 2025', year: 2025, status: 'active',
    title: 'Clinical Applications of Strain Echocardiography: A Clinical Consensus Statement',
    citation: 'Thomas JD, Edvardsen T, et al. J Am Soc Echocardiogr 2025;38:985–1020', doi: '10.1016/j.echo.2025.07.007',
    notes: 'Đồng thuận chung hai bờ Đại Tây Dương: GLS bình thường khi âm hơn −18%, bất thường khi kém âm hơn −16%, giữa là vùng xám.',
    affectedModules: ['strain-gls', 'amyloidosis', 'hcm', 'rv-function'],
  },
  {
    id: 'eacvi-strain-2018', organization: ['EACVI'], partners: ['ASE', 'Industry Task Force'], short: 'EACVI 2018', year: 2018, status: 'active',
    title: 'Standardization of left atrial, right ventricular, and right atrial deformation imaging using 2D speckle tracking',
    citation: 'Badano LP, et al. Eur Heart J Cardiovasc Imaging 2018;19:591–600',
    notes: 'Chuẩn kỹ thuật cho strain LA/RV: mặt cắt, ROI, mốc quy chiếu.', affectedModules: ['strain-gls', 'rv-function'],
  },
  {
    id: 'ase-report-2025', organization: ['ASE'], short: 'ASE 2025 (báo cáo)', shortEn: 'ASE 2025 (reporting)', year: 2025, status: 'active',
    title: 'Guidelines for the Standardization of Adult Echocardiography Reporting',
    citation: 'Taub CC, Stainback RF, et al. J Am Soc Echocardiogr 2025;38:735–774',
    notes: 'Thay khuyến cáo 2002. Bốn nguyên tắc: đầy đủ, súc tích, chính xác, hữu ích lâm sàng; quy định so sánh với lần siêu âm trước.',
    affectedModules: ['structured-report', 'tte-protocol'],
  },
  {
    id: 'eacvi-report-2017', organization: ['EACVI'], short: 'EACVI 2017', year: 2017, status: 'active',
    title: 'Standardization of adult transthoracic echocardiography reporting in agreement with recent chamber quantification, diastolic function, and heart valve disease recommendations',
    citation: 'Galderisi M, et al. Eur Heart J Cardiovasc Imaging 2017;18:1301–1310', doi: '10.1093/ehjci/jex244',
    notes: 'Danh mục số đo tối thiểu cho báo cáo TTE theo EACVI.', affectedModules: ['tte-protocol', 'structured-report'],
  },
  {
    id: 'eacvi-ase-as-2017', organization: ['EACVI', 'ASE'], short: 'EACVI/ASE 2017', year: 2017, status: 'active',
    title: 'Recommendations on the Echocardiographic Assessment of Aortic Valve Stenosis: A Focused Update',
    citation: 'Baumgartner H, et al. J Am Soc Echocardiogr 2017;30:372–392', doi: '10.1016/j.echo.2017.02.009',
    notes: 'Phân nhóm dòng/chênh áp và quy trình đo LVOT, VTI, Vmax.', affectedModules: ['aortic-stenosis'],
  },
  {
    id: 'ase-eae-stenosis-2009', organization: ['ASE', 'EACVI'], short: 'EAE/ASE 2009', year: 2009, status: 'active',
    title: 'Echocardiographic Assessment of Valve Stenosis: EAE/ASE Recommendations for Clinical Practice',
    citation: 'Baumgartner H, et al. J Am Soc Echocardiogr 2009;22:1–23',
    notes: 'Phần van ĐMC đã được cập nhật năm 2017; phần van hai lá, ba lá, ĐMP vẫn dùng.', affectedModules: ['mitral-stenosis', 'right-valves'],
  },
  {
    id: 'ase-regurg-2017', organization: ['ASE'], partners: ['SCMR'], short: 'ASE 2017', year: 2017, status: 'active',
    title: 'Recommendations for Noninvasive Evaluation of Native Valvular Regurgitation',
    citation: 'Zoghbi WA, et al. J Am Soc Echocardiogr 2017;30:303–371', doi: '10.1016/j.echo.2017.01.007',
    notes: 'Khung đa thông số cho hở van tự nhiên.', affectedModules: ['aortic-regurgitation', 'mitral-regurgitation', 'right-valves'],
  },
  {
    id: 'eacvi-regurg-2022', organization: ['EACVI'], short: 'EACVI 2022', year: 2022, status: 'active',
    title: 'Multi-modality imaging assessment of native valvular regurgitation: an EACVI and ESC council of valvular heart disease position paper',
    citation: 'Lancellotti P, et al. Eur Heart J Cardiovasc Imaging 2022;23:e171–e232', doi: '10.1093/ehjci/jeab253',
    notes: 'Thêm mức rất nặng (massive/torrential) cho hở ba lá.', affectedModules: ['aortic-regurgitation', 'mitral-regurgitation', 'right-valves'],
  },
  {
    id: 'ase-prosthetic-2024', organization: ['ASE'], partners: ['SCMR', 'SCCT'], short: 'ASE 2024', year: 2024, status: 'active',
    title: 'Guidelines for the Evaluation of Prosthetic Valve Function With Cardiovascular Imaging',
    citation: 'Zoghbi WA, et al. J Am Soc Echocardiogr 2024;37:2–63',
    notes: 'Cập nhật bản 2009; bao gồm van đặt qua da, CT và CMR.', affectedModules: ['prosthetic-valves'],
  },
  {
    id: 'eacvi-prosthetic-2016', organization: ['EACVI'], short: 'EACVI 2016', year: 2016, status: 'active',
    title: 'Recommendations for the imaging assessment of prosthetic heart valves',
    citation: 'Lancellotti P, et al. Eur Heart J Cardiovasc Imaging 2016;17:589–590',
    notes: 'Đánh giá van nhân tạo đa phương thức theo châu Âu.', affectedModules: ['prosthetic-valves'],
  },
  {
    id: 'acc-aha-vhd-2020', organization: ['ACC/AHA'], short: 'ACC/AHA 2020', year: 2020, status: 'active',
    title: '2020 ACC/AHA Guideline for the Management of Patients With Valvular Heart Disease',
    citation: 'Otto CM, et al. Circulation 2021;143:e72–e227', doi: '10.1161/CIR.0000000000000923',
    notes: 'Tại ngày rà soát chưa thấy bản thay thế được công bố.',
    affectedModules: ['aortic-stenosis', 'aortic-regurgitation', 'mitral-stenosis', 'mitral-regurgitation', 'right-valves', 'prosthetic-valves', 'tte-protocol', 'strain-gls'],
  },
  {
    id: 'esc-eacts-vhd-2025', organization: ['ESC'], partners: ['EACTS'], short: 'ESC/EACTS 2025', year: 2025, status: 'active',
    title: '2025 ESC/EACTS Guidelines for the Management of Valvular Heart Disease',
    citation: 'Praz F, et al. Eur Heart J 2025;46:4635–4736', doi: '10.1093/eurheartj/ehaf194',
    notes: 'Hạ mốc tuổi TAVI xuống ≥ 70; thêm IIa can thiệp sớm hẹp khít van ĐMC không triệu chứng; TEER hở hai lá thứ phát lên mức I.',
    affectedModules: ['aortic-stenosis', 'aortic-regurgitation', 'mitral-stenosis', 'mitral-regurgitation', 'right-valves', 'prosthetic-valves', 'tte-protocol', 'strain-gls', 'structured-report'],
  },
  {
    id: 'esc-eacts-vhd-2021', organization: ['ESC'], partners: ['EACTS'], short: 'ESC/EACTS 2021', year: 2021, status: 'superseded', supersededBy: 'esc-eacts-vhd-2025',
    title: '2021 ESC/EACTS Guidelines for the Management of Valvular Heart Disease',
    citation: 'Vahanian A, et al. Eur Heart J 2022;43:561–632', doi: '10.1093/eurheartj/ehab395',
    notes: 'Mốc tuổi TAVI cũ là ≥ 75.', affectedModules: ['aortic-stenosis', 'mitral-regurgitation'],
  },
  {
    id: 'esc-hf-2026', organization: ['ESC'], short: 'ESC 2026', year: 2026, status: 'active',
    title: '2026 ESC Guidelines for the Management of Heart Failure',
    citation: 'Eur Heart J 2026;47:5346', doi: '10.1093/eurheartj/ehag100',
    notes: 'Bỏ nhóm HFmrEF: HFrEF khi LVEF < 50%, HFpEF khi LVEF ≥ 50% và chưa từng < 50%. Ảnh hưởng trực tiếp cách viết kết luận LVEF.',
    affectedModules: ['lv-systolic', 'diastolic-function', 'structured-report', 'amyloidosis'],
  },
  {
    id: 'esc-hf-2021', organization: ['ESC'], short: 'ESC 2021', year: 2021, status: 'superseded', supersededBy: 'esc-hf-2026',
    title: '2021 ESC Guidelines for the Diagnosis and Treatment of Acute and Chronic Heart Failure',
    citation: 'McDonagh TA, et al. Eur Heart J 2021;42:3599–3726', doi: '10.1093/eurheartj/ehab368',
    notes: 'Ba nhóm HFrEF ≤ 40%, HFmrEF 41–49%, HFpEF ≥ 50%.', affectedModules: ['lv-systolic'],
  },
  {
    id: 'acc-aha-hf-2022', organization: ['ACC/AHA'], partners: ['HFSA'], short: 'AHA/ACC 2022', year: 2022, status: 'active',
    title: '2022 AHA/ACC/HFSA Guideline for the Management of Heart Failure',
    citation: 'Heidenreich PA, et al. Circulation 2022;145:e895–e1032', doi: '10.1161/CIR.0000000000001063',
    notes: 'Còn giữ HFmrEF (41–49%) và HFimpEF.', affectedModules: ['pulmonary-hypertension', 'lv-systolic', 'diastolic-function', 'strain-gls', 'amyloidosis'],
  },
  {
    id: 'esc-cardio-onc-2022', organization: ['ESC'], partners: ['EHA', 'ESTRO', 'IC-OS'], short: 'ESC 2022', year: 2022, status: 'active',
    title: '2022 ESC Guidelines on Cardio-Oncology',
    citation: 'Lyon AR, et al. Eur Heart J 2022;43:4229–4361', doi: '10.1093/eurheartj/ehac244',
    notes: 'Định nghĩa CTRCD theo LVEF, GLS và chỉ dấu sinh học.', affectedModules: ['strain-gls'],
  },
  {
    id: 'acc-aha-hcm-2024', organization: ['ACC/AHA'], partners: ['AMSSM', 'HRS', 'PACES', 'SCMR'], short: 'AHA/ACC 2024', year: 2024, status: 'active',
    title: '2024 AHA/ACC/AMSSM/HRS/PACES/SCMR Guideline for the Management of Hypertrophic Cardiomyopathy',
    citation: 'Ommen SR, et al. Circulation 2024;149:e1239–e1311', doi: '10.1161/CIR.0000000000001250',
    notes: 'Thêm vai trò thuốc ức chế myosin tim và theo dõi LVEF khi dùng.', affectedModules: ['hcm'],
  },
  {
    id: 'ase-hcm-2022', organization: ['ASE'], partners: ['ASNC', 'SCMR', 'SCCT'], short: 'ASE 2022', year: 2022, status: 'active',
    title: 'Recommendations for Multimodality Cardiovascular Imaging of Patients with Hypertrophic Cardiomyopathy',
    citation: 'Nagueh SF, et al. J Am Soc Echocardiogr 2022;35:533–569',
    notes: 'Kỹ thuật đo bề dày, chênh áp gắng sức, SAM.', affectedModules: ['hcm'],
  },
  {
    id: 'ase-genetic-cm-2026', organization: ['ASE'], short: 'ASE 2026', year: 2026, status: 'active',
    title: 'Multimodality Imaging of Adults with Genetic Cardiomyopathies',
    citation: 'J Am Soc Echocardiogr, số 12/2026',
    notes: 'Mới công bố — chưa đưa nội dung vào chuyên đề. Cần rà soát HCM và amyloid theo tài liệu này.', affectedModules: ['hcm', 'amyloidosis'],
  },
  {
    id: 'esc-cm-2023', organization: ['ESC'], short: 'ESC 2023', year: 2023, status: 'active',
    title: '2023 ESC Guidelines for the Management of Cardiomyopathies',
    citation: 'Arbelo E, et al. Eur Heart J 2023;44:3503–3626', doi: '10.1093/eurheartj/ehad194',
    notes: 'Cách tiếp cận theo kiểu hình; công cụ HCM Risk-SCD.', affectedModules: ['hcm', 'amyloidosis'],
  },
  {
    id: 'ase-amyloid-2019', organization: ['ASE', 'ACC/AHA'], partners: ['ASNC', 'HFSA', 'SCMR'], short: 'ASNC/AHA/ASE 2019', year: 2019, status: 'active',
    title: 'Expert Consensus Recommendations for Multimodality Imaging in Cardiac Amyloidosis',
    citation: 'Dorbala S, et al. J Nucl Cardiol 2019;26:2065–2123',
    notes: 'Kết hợp siêu âm, CMR và xạ hình xương.', affectedModules: ['amyloidosis', 'strain-gls'],
  },
  {
    id: 'esc-amyloid-2021', organization: ['ESC'], short: 'ESC 2021 (amyloid)', year: 2021, status: 'active',
    title: 'Diagnosis and Treatment of Cardiac Amyloidosis: Position Statement of the ESC Working Group on Myocardial and Pericardial Diseases',
    citation: 'Garcia-Pavia P, et al. Eur Heart J 2021;42:1554–1568', doi: '10.1093/eurheartj/ehab072',
    notes: 'Tuyên bố của nhóm công tác, không phải guideline đầy đủ. Đường chẩn đoán ATTR không cần sinh thiết và tiêu chuẩn siêu âm.', affectedModules: ['amyloidosis'],
  },
  {
    id: 'bse-amyloid-2023', organization: ['BSE'], short: 'BSE 2023 (amyloid)', year: 2023, status: 'active',
    title: 'British Society of Echocardiography Guideline for the Transthoracic Echocardiographic Assessment of Cardiac Amyloidosis',
    citation: 'Echo Res Pract 2023;10:13', doi: '10.1186/s44156-023-00028-7',
    notes: 'Truy cập mở. Ba cách ghi kết luận: không gợi ý, chưa rõ, gợi ý. Tài liệu tham khảo thêm ngoài trục ASE/EACVI.', affectedModules: ['amyloidosis'],
  },
  {
    id: 'acc-pericarditis-2025', organization: ['ACC/AHA'], short: 'ACC 2025', year: 2025, status: 'active',
    title: '2025 Concise Clinical Guidance: ACC Expert Consensus Statement on the Diagnosis and Management of Pericarditis',
    citation: 'Wang TKM, et al. J Am Coll Cardiol 2025;86:2691–2719', doi: '10.1016/j.jacc.2025.05.023',
    notes: 'Đồng thuận chuyên gia của ACC. CMR để tìm viêm; kháng viêm trước mổ khi co thắt thoáng qua.', affectedModules: ['constrictive-pericarditis', 'pericardial-effusion'],
  },
  {
    id: 'esc-tamponade-triage-2014', organization: ['ESC'], short: 'ESC 2014 (phân loại chèn ép tim)', shortEn: 'ESC 2014 (tamponade triage)', year: 2014, status: 'active',
    title: 'Triage Strategy for Urgent Management of Cardiac Tamponade: Position Statement of the ESC Working Group on Myocardial and Pericardial Diseases',
    citation: 'Ristić AD, et al. Eur Heart J 2014;35:2279–2284',
    notes: 'Thang điểm quyết định chọc dịch ngay hay chờ.', affectedModules: ['pericardial-effusion'],
  },
  {
    id: 'ase-pericardial-2013', organization: ['ASE'], partners: ['SCMR', 'SCCT'], short: 'ASE 2013', year: 2013, status: 'active',
    title: 'Clinical Recommendations for Multimodality Cardiovascular Imaging of Patients with Pericardial Disease',
    citation: 'Klein AL, et al. J Am Soc Echocardiogr 2013;26:965–1012', doi: '10.1016/j.echo.2013.06.023',
    notes: 'Tiêu chuẩn siêu âm của chèn ép tim và co thắt.', affectedModules: ['constrictive-pericarditis', 'pericardial-effusion'],
  },
  {
    id: 'mayo-constriction-2014', organization: ['Nghiên cứu'], short: 'Mayo 2014', year: 2014, status: 'active',
    title: 'Echocardiographic Diagnosis of Constrictive Pericarditis: Mayo Clinic Criteria',
    citation: 'Welch TD, et al. Circ Cardiovasc Imaging 2014;7:526–534',
    notes: 'Nghiên cứu gốc, không phải guideline. Vách dịch chuyển theo hô hấp kèm e′ vách ≥ 9 cm/s hoặc tỉ số đảo ngược tĩnh mạch gan ≥ 0,79.', affectedModules: ['constrictive-pericarditis'],
  },
  {
    id: 'esc-pericardial-2025', organization: ['ESC'], short: 'ESC 2025', year: 2025, status: 'active',
    title: '2025 ESC Guidelines for the Management of Myocarditis and Pericarditis',
    citation: 'Schulz-Menger J, et al. Eur Heart J 2025;46:3952–4041', doi: '10.1093/eurheartj/ehaf192',
    notes: 'Gộp viêm cơ tim và viêm màng ngoài tim; nhấn mạnh thể co thắt thoáng qua có thể hồi phục.', affectedModules: ['constrictive-pericarditis', 'pericardial-effusion', 'tte-protocol'],
  },
  {
    id: 'esc-ph-2022', organization: ['ESC'], partners: ['ERS'], short: 'ESC/ERS 2022', year: 2022, status: 'active',
    title: '2022 ESC/ERS Guidelines for the Diagnosis and Treatment of Pulmonary Hypertension',
    citation: 'Humbert M, et al. Eur Heart J 2022;43:3618–3731', doi: '10.1093/eurheartj/ehac237',
    notes: 'Khả năng PH theo TR Vmax và dấu hiệu nhóm A/B/C.', affectedModules: ['pulmonary-hypertension', 'rv-function'],
  },
  {
    id: 'acc-aha-pe-2026', organization: ['ACC/AHA'], partners: ['CHEST', 'SCAI', 'SHM', 'SIR'], short: 'AHA/ACC 2026', year: 2026, status: 'active',
    title: '2026 AHA/ACC Guideline for the Evaluation and Management of Acute Pulmonary Embolism in Adults',
    citation: 'Circulation 2026;153:e977–e1051', doi: '10.1161/CIR.0000000000001415',
    notes: 'Guideline PE đầu tiên của AHA/ACC; phân loại lâm sàng A–E.', affectedModules: ['pulmonary-embolism', 'pulmonary-hypertension'],
  },
  {
    id: 'esc-pe-2019', organization: ['ESC'], partners: ['ERS'], short: 'ESC 2019', year: 2019, status: 'active',
    title: '2019 ESC Guidelines for the Diagnosis and Management of Acute Pulmonary Embolism',
    citation: 'Konstantinides SV, et al. Eur Heart J 2020;41:543–603', doi: '10.1093/eurheartj/ehz405',
    notes: 'Phân tầng nguy cơ cao / trung bình / thấp.', affectedModules: ['pulmonary-embolism'],
  },
  {
    id: 'ase-artifacts-2026', organization: ['ASE'], short: 'ASE 2026 (ảnh giả)', shortEn: 'ASE 2026 (artifacts)', year: 2026, status: 'active',
    title: 'ASE Guideline on Cardiac Ultrasound Artifacts',
    citation: 'J Am Soc Echocardiogr, 05/2026',
    notes: 'Tài liệu ASE đầu tiên dành riêng cho ảnh giả. Nên dùng để ký duyệt toàn bộ tab Bẫy kỹ thuật.', affectedModules: ['tte-protocol', 'prosthetic-valves'],
  },
  {
    id: 'ase-mteer-2026', organization: ['ASE'], short: 'ASE 2026 (M-TEER)', year: 2026, status: 'active',
    title: 'Guidelines for the Intraprocedural Imaging for Mitral Valve Transcatheter Edge-to-Edge Repair (M-TEER)',
    citation: 'Little SH, et al. J Am Soc Echocardiogr 2026;39:529–550',
    notes: 'Hình thái van phù hợp để kẹp, các bước thả kẹp trên 3D và mục tiêu sau kẹp. Dùng cho chủ đề hở hai lá và phụ lục TEE.', affectedModules: ['mitral-regurgitation'],
  },
  {
    id: 'ase-tee-2013', organization: ['ASE'], partners: ['SCA'], short: 'ASE/SCA 2013', year: 2013, status: 'active',
    title: 'Guidelines for Performing a Comprehensive Transesophageal Echocardiographic Examination',
    citation: 'Hahn RT, et al. J Am Soc Echocardiogr 2013;26:921–964', doi: '10.1016/j.echo.2013.07.009',
    notes: '28 mặt cắt TEE, chống chỉ định và biến chứng. Dùng cho phụ lục TEE.', affectedModules: [],
  },
  {
    id: 'ase-structural-tee-2022', organization: ['ASE'], short: 'ASE 2022 (TEE can thiệp)', shortEn: 'ASE 2022 (structural TEE)', year: 2022, status: 'active',
    title: 'Recommended Standards for the Performance of Transesophageal Echocardiographic Screening for Structural Heart Intervention',
    citation: 'Hahn RT, et al. J Am Soc Echocardiogr 2022;35:1–76', doi: '10.1016/j.echo.2021.07.006',
    notes: 'Quy trình TEE trước can thiệp từng van, tiểu nhĩ trái và vách liên nhĩ. Dùng cho phụ lục TEE.', affectedModules: [],
  },
  {
    id: 'ase-surgical-tee-2020', organization: ['ASE'], partners: ['SCA', 'STS'], short: 'ASE 2020 (TEE trong mổ)', shortEn: 'ASE 2020 (surgical TEE)', year: 2020, status: 'active',
    title: 'Guidelines for the Use of Transesophageal Echocardiography to Assist with Surgical Decision-Making in the Operating Room',
    citation: 'Nicoara A, et al. J Am Soc Echocardiogr 2020;33:692–734', doi: '10.1016/j.echo.2020.03.002',
    notes: 'Đánh giá trước và ngay sau mổ van tim. Dùng cho phụ lục TEE.', affectedModules: [],
  },
  {
    id: 'ase-embolism-2016', organization: ['ASE'], short: 'ASE 2016 (nguồn tắc mạch)', shortEn: 'ASE 2016 (source of embolism)', year: 2016, status: 'active',
    title: 'Guidelines for the Use of Echocardiography in the Evaluation of a Cardiac Source of Embolism',
    citation: 'Saric M, et al. J Am Soc Echocardiogr 2016;29:1–42', doi: '10.1016/j.echo.2015.09.011',
    notes: 'Tiểu nhĩ trái, viêm nội tâm mạc, huyết khối van nhân tạo, PFO. Dùng cho phụ lục TEE.', affectedModules: [],
  },
  {
    id: 'ase-asd-pfo-2015', organization: ['ASE'], partners: ['SCAI'], short: 'ASE/SCAI 2015', year: 2015, status: 'active',
    title: 'Guidelines for the Echocardiographic Assessment of Atrial Septal Defect and Patent Foramen Ovale',
    citation: 'Silvestry FE, et al. J Am Soc Echocardiogr 2015;28:910–958', doi: '10.1016/j.echo.2015.05.015',
    notes: 'Nghiệm pháp bọt, phình vách liên nhĩ, viền của thông liên nhĩ. Dùng cho phụ lục TEE.', affectedModules: [],
  },
  {
    id: 'ase-aorta-2015', organization: ['ASE', 'EACVI'], partners: ['SCCT', 'SCMR'], short: 'ASE/EACVI 2015 (ĐMC)', shortEn: 'ASE/EACVI 2015 (aorta)', year: 2015, status: 'active',
    title: 'Multimodality Imaging of Diseases of the Thoracic Aorta in Adults',
    citation: 'Goldstein SA, et al. J Am Soc Echocardiogr 2015;28:119–182', doi: '10.1016/j.echo.2014.11.015',
    notes: 'Bóc tách ĐMC và phân độ xơ vữa. Dùng cho phụ lục TEE.', affectedModules: [],
  },
  {
    id: 'ase-stress-2020', organization: ['ASE'], short: 'ASE 2020', year: 2020, status: 'active',
    title: 'Guidelines for Performance, Interpretation, and Application of Stress Echocardiography in Ischemic Heart Disease',
    citation: 'Pellikka PA, et al. J Am Soc Echocardiogr 2020;33:1–41', doi: '10.1016/j.echo.2019.07.001',
    notes: 'Dùng cho phụ lục siêu âm gắng sức.', affectedModules: [],
  },
  {
    id: 'ase-focus-2013', organization: ['ASE'], short: 'ASE 2013 (FoCUS)', year: 2013, status: 'active',
    title: 'Focused Cardiac Ultrasound: Recommendations from the American Society of Echocardiography',
    citation: 'Spencer KT, et al. J Am Soc Echocardiogr 2013;26:567–581',
    notes: 'Phạm vi và giới hạn của siêu âm tim trọng điểm.', affectedModules: [],
  },
  {
    id: 'eacvi-ase-stress-2017', organization: ['EACVI', 'ASE'], short: 'EACVI/ASE 2017 (gắng sức)', shortEn: 'EACVI/ASE 2017 (stress)', year: 2017, status: 'active',
    title: 'The Clinical Use of Stress Echocardiography in Non-Ischaemic Heart Disease',
    citation: 'Lancellotti P, et al. J Am Soc Echocardiogr 2017;30:101–138',
    notes: 'Gắng sức cho bệnh van, cơ tim, tâm trương, tăng áp phổi.', affectedModules: ['aortic-stenosis', 'hcm', 'diastolic-function'],
  },
  {
    id: 'ase-ped-2024', organization: ['ASE'], partners: ['SOPE'], short: 'ASE 2024 (nhi)', year: 2024, status: 'active',
    title: 'Guidelines for Performing a Comprehensive Pediatric Transthoracic Echocardiogram',
    citation: 'Lopez L, et al. J Am Soc Echocardiogr 2024;37:119–170', doi: '10.1016/j.echo.2023.11.015',
    notes: 'Thay hai tài liệu nhi 2006 và 2010. Dùng cho phụ lục siêu âm tim nhi.', affectedModules: [],
  },
  {
    id: 'sbc-stress-2026', organization: ['Hội khác'], partners: ['Hội Tim mạch Brazil (SBC)'], short: 'SBC 2026 (gắng sức)', shortEn: 'SBC 2026 (stress)', year: 2026, status: 'active',
    title: 'Guideline on Stress Echocardiography',
    citation: 'Camarozano AC, et al. Arq Bras Cardiol 2026;123(4):e20260223', doi: '10.36660/abc.20260223',
    notes: 'Đọc toàn văn. Tổng hợp cả thiếu máu, van, tâm trương, HCM và nhi; là nguồn chính của phần gắng sức, đối chiếu thêm với ASE 2020 và EACVI/ASE 2017.', affectedModules: ['aortic-stenosis', 'diastolic-function'],
  },
  {
    id: 'bse-stress-2018', organization: ['BSE'], short: 'BSE 2019 (gắng sức)', shortEn: 'BSE 2019 (stress)', year: 2019, status: 'active',
    title: 'Stress echocardiography in coronary artery disease: a practical guideline from the British Society of Echocardiography',
    citation: 'Steeds RP, et al. Echo Res Pract 2019;6(2):G17', doi: '10.1530/ERP-18-0068',
    notes: 'Đọc toàn văn. Quy trình, chống chỉ định, tiêu chuẩn dừng và bảng diễn giải từng vùng.', affectedModules: [],
  },
  {
    id: 'abcde-stress-2021', organization: ['Nghiên cứu'], short: 'ABCDE 2021', year: 2021, status: 'active',
    title: 'Prognostic value of stress echocardiography assessed by the ABCDE protocol',
    citation: 'Ciampi Q, et al. Eur Heart J 2021;42(37):3869', doi: '10.1093/eurheartj/ehab493',
    notes: 'Nghiên cứu đa trung tâm, không phải guideline. Năm bước A–E để phân tầng nguy cơ.', affectedModules: [],
  },
  {
    id: 'sccm-ccus-2024', organization: ['Hội khác'], partners: ['SCCM'], short: 'SCCM 2024 (CCUS)', year: 2024, status: 'active',
    title: 'Guidelines on Adult Critical Care Ultrasonography: Focused Update 2024',
    citation: 'Society of Critical Care Medicine. Crit Care Med, 02/2025',
    notes: 'Mới đọc phần khuyến cáo trên trang của hội: gợi ý dùng siêu âm trong sốc nhiễm khuẩn, khó thở cấp và sốc tim.', affectedModules: [],
  },
  {
    id: 'erc-als-2021', organization: ['Hội khác'], partners: ['ERC'], short: 'ERC 2021 (ALS)', year: 2021, status: 'active',
    title: 'European Resuscitation Council Guidelines 2021: Adult advanced life support',
    citation: 'Soar J, et al. Resuscitation 2021',
    notes: 'Đối chiếu qua bài tổng quan 2025 (Life 2025;15:646). Đã có bản ERC 2025, chưa mở được để cập nhật.', affectedModules: [],
  },
  {
    id: 'aha-als-2025', organization: ['ACC/AHA'], short: 'AHA 2025 (ALS)', year: 2025, status: 'active',
    title: '2025 American Heart Association Guidelines for CPR and ECC: Adult Advanced Life Support',
    citation: 'Circulation 2025', doi: '10.1161/CIR.0000000000001376',
    notes: 'Mới đọc bản tóm tắt. Chưa đọc mức khuyến cáo của phần siêu âm.', affectedModules: [],
  },
  {
    id: 'pocus-arrest-review-2025', organization: ['Nghiên cứu'], short: 'Tổng quan POCUS 2025', shortEn: 'POCUS review 2025', year: 2025, status: 'active',
    title: 'Emergency Ultrasound in the Context of Cardiac Arrest and Circulatory Shock: “How to Avoid Cardiac Arrest”',
    citation: 'Life 2025;15(4):646', doi: '10.3390/life15040646',
    notes: 'Bài tổng quan, không phải guideline. Dấu hiệu tim, phổi, tĩnh mạch trong sốc và ngừng tuần hoàn.', affectedModules: [],
  },
  {
    id: 'pocus-hf-review-2024', organization: ['Nghiên cứu'], short: 'Tổng quan POCUS suy tim 2024', shortEn: 'POCUS in heart failure review 2024', year: 2024, status: 'active',
    title: 'Point of Care Ultrasound (POCUS) in the Management of Heart Failure: A Narrative Review',
    citation: 'Naddaf N, et al. J Pers Med 2024;14(7):766', doi: '10.3390/jpm14070766',
    notes: 'Bài tổng quan. Dùng cho A-lines, B-lines và khảo sát phổi 8 vùng.', affectedModules: [],
  },
  {
    id: 'vexus-review-2025', organization: ['Nghiên cứu'], short: 'Tổng quan VExUS 2025', shortEn: 'VExUS review 2025', year: 2025, status: 'active',
    title: 'Assessing Venous Congestion in Acute and Chronic Heart Failure: A Review of Splanchnic, Cardiac and Pulmonary Ultrasound: Part 1',
    citation: 'Giangregorio F, et al. J Clin Med 2025;14(22):8147', doi: '10.3390/jcm14228147',
    notes: 'Bài tổng quan, không phải guideline. Thang VExUS 0–3.', affectedModules: [],
  },
  {
    id: 'ase-neonatal-2024', organization: ['ASE'], short: 'ASE 2024 (sơ sinh)', shortEn: 'ASE 2024 (neonatal)', year: 2024, status: 'active',
    title: 'Guidelines and Recommendations for Targeted Neonatal Echocardiography and Cardiac Point-of-Care Ultrasound in the Neonatal Intensive Care Unit',
    citation: 'McNamara PJ, et al. J Am Soc Echocardiogr 2024;37:171–215',
    notes: 'Mới đọc bản tóm tắt. Dùng cho phần ống động mạch và sơ sinh.', affectedModules: [],
  },
  {
    id: 'hspda-review-2017', organization: ['Nghiên cứu'], short: 'Tổng quan ống ĐM 2017', shortEn: 'PDA review 2017', year: 2017, status: 'active',
    title: 'Echocardiographic Evaluation of Patent Ductus Arteriosus in Preterm Infants',
    citation: 'Arlettaz R. Front Pediatr 2017;5:147', doi: '10.3389/fped.2017.00147',
    notes: 'Bài tổng quan, không phải guideline. Các ngưỡng của ống động mạch có ý nghĩa huyết động.', affectedModules: [],
  },
  {
    id: 'aha-kawasaki-2017', organization: ['ACC/AHA'], short: 'AHA 2017 (Kawasaki)', year: 2017, status: 'active',
    title: 'Diagnosis, Treatment, and Long-Term Management of Kawasaki Disease',
    citation: 'McCrindle BW, et al. Circulation 2017;135:e927–e999', doi: '10.1161/CIR.0000000000000484',
    notes: 'Đối chiếu qua bài tổng quan Clin Exp Pediatr 2022;65(9):430. Phân loại phình động mạch vành theo z-score.', affectedModules: [],
  },
  {
    id: 'aha-kawasaki-2024', organization: ['ACC/AHA'], short: 'AHA 2024 (Kawasaki)', year: 2024, status: 'active',
    title: 'Update on Diagnosis and Management of Kawasaki Disease',
    citation: 'Jone PN, et al. Circulation 2024;150:e481–e500', doi: '10.1161/CIR.0000000000001295',
    notes: 'Bản cập nhật của tuyên bố 2017, không thay toàn bộ. Mới đọc bản tóm tắt.', affectedModules: [],
  },
];

export const GUIDELINE_BY_ID: Record<string, GuidelineVersion> = Object.fromEntries(GUIDELINES.map((g) => [g.id, g]));

/** Nhật ký thay đổi nội dung ứng dụng (không phải của guideline). */
export const CHANGELOG: { version: string; date: string; items: string[] }[] = [
  {
    version: '0.3.0', date: '2026-12-31',
    items: [
      'TEE: đủ 28 mặt cắt theo ASE/SCA 2013, mười một câu hỏi lâm sàng, năm máy tính và mục báo cáo riêng.',
      'Mô hình tim có tiểu nhĩ trái, sùi, đứt dây chằng P2 và bóc tách ĐMC.',
      'Đối chiếu lại các ngưỡng từ nguồn ASE với bản gốc; mỗi ngưỡng ghi bảng hoặc hình tương ứng.',
      'Rung nhĩ: đọc áp lực nhĩ trái theo lưu đồ riêng của ASE 2025, thay cho việc không đọc.',
      'Van ĐMC nhân tạo: so với lần đo nền, DVI 0,25 và 0,30, AT trên 100 ms hoặc AT/ET trên 0,37.',
      'Tâm trương khi gắng sức: TR Vmax từ 3,2 m/s là dương tính, trên 2,8 là có khả năng (ASE 2025).',
      'Vùng tưới máu mạch vành theo ASE/EACVI 2015: các vùng có thể thuộc hai nhánh được ghi cả hai.',
    ],
  },
  {
    version: '0.2.0', date: '2026-12-31',
    items: [
      'Van tim: sáu chuyên đề đầy đủ, có hở và hẹp hai lá, van phải, van nhân tạo.',
      'Cơ tim, màng tim, tăng áp phổi: sáu chuyên đề đầy đủ, thêm sáu máy tính.',
      'Gắng sức, POCUS, nhi: giao thức theo câu hỏi lâm sàng, chống chỉ định, ngưỡng và tám máy tính.',
      'Bảng chấm điểm vận động 16 hoặc 17 vùng, tính WMSI và đọc từng vùng giữa nghỉ và đỉnh.',
      'Sửa điểm IWT: TAPSE dưới 19 mm và GLS dưới 13% mới được tính điểm, trước đây tính cả đúng 19 và 13.',
    ],
  },
  {
    version: '0.1.0', date: '2026-12-30',
    items: [
      'Khởi tạo bộ dữ liệu mẫu 18 chuyên đề, 6 chuyên đề ở mức đầy đủ.',
      'Chức năng tâm trương: mặc định ASE 2025, giữ ASE/EACVI 2016 để đọc lại báo cáo cũ.',
      'Tim phải: chuyển từ ASE 2010 sang ASE 2025.',
      'Van tim: chuyển từ ESC/EACTS 2021 sang 2025.',
      'Suy tim: cập nhật phân loại LVEF theo ESC 2026.',
    ],
  },
];
