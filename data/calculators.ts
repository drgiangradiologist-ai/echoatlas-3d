import type { CalculatorDef, CalculatorInput } from '@/lib/types';

export const INPUTS = [
  // Bệnh nhân
  { id: 'height', label: { vi: 'Chiều cao', en: 'Height' }, unit: 'cm', step: 1, min: 40, max: 230, usual: [140, 195] },
  { id: 'weight', label: { vi: 'Cân nặng', en: 'Weight' }, unit: 'kg', step: 1, min: 2, max: 300, usual: [35, 130] },
  { id: 'hr', label: { vi: 'Nhịp tim', en: 'Heart rate' }, unit: 'l/ph', step: 1, min: 20, max: 250, usual: [45, 120] },
  // LV
  { id: 'ivsd', label: { vi: 'IVSd', en: 'IVSd' }, unit: 'mm', step: 1, min: 3, max: 50, usual: [6, 20], view: 'plax' },
  { id: 'lvidd', label: { vi: 'LVIDd', en: 'LVIDd' }, unit: 'mm', step: 1, min: 15, max: 110, usual: [35, 75], view: 'plax' },
  { id: 'pwd', label: { vi: 'PWd', en: 'PWd' }, unit: 'mm', step: 1, min: 3, max: 40, usual: [6, 18], view: 'plax' },
  { id: 'lvids', label: { vi: 'LVIDs', en: 'LVIDs' }, unit: 'mm', step: 1, min: 8, max: 100, usual: [20, 60], view: 'plax' },
  { id: 'edv', label: { vi: 'LVEDV biplane', en: 'LVEDV biplane' }, unit: 'mL', step: 1, min: 10, max: 600, usual: [45, 300], view: 'a4c' },
  { id: 'esv', label: { vi: 'LVESV biplane', en: 'LVESV biplane' }, unit: 'mL', step: 1, min: 3, max: 550, usual: [12, 230], view: 'a2c' },
  // Tâm trương
  { id: 'e', label: { vi: 'Sóng E', en: 'E velocity' }, unit: 'm/s', step: 0.05, min: 0.1, max: 3.5, usual: [0.3, 1.6], view: 'a4c' },
  { id: 'a', label: { vi: 'Sóng A', en: 'A velocity' }, unit: 'm/s', step: 0.05, min: 0.05, max: 3, usual: [0.2, 1.4], view: 'a4c' },
  { id: 'eSeptal', label: { vi: 'e′ vách', en: 'Septal e′' }, unit: 'cm/s', step: 0.5, min: 1, max: 30, usual: [3, 16], view: 'a4c' },
  { id: 'eLateral', label: { vi: 'e′ bên', en: 'Lateral e′' }, unit: 'cm/s', step: 0.5, min: 1, max: 35, usual: [3, 22], view: 'a4c' },
  { id: 'laVol', label: { vi: 'Thể tích LA (biplane)', en: 'LA volume' }, unit: 'mL', step: 1, min: 5, max: 500, usual: [20, 180], view: 'a2c' },
  { id: 'laStrain', label: { vi: 'LASr (strain chứa LA)', en: 'LA reservoir strain' }, unit: '%', step: 1, min: 1, max: 80, usual: [5, 60], hint: 'Nhập trị tuyệt đối' },
  { id: 'pvSD', label: { vi: 'S/D tĩnh mạch phổi', en: 'Pulmonary vein S/D' }, unit: '', step: 0.05, min: 0.1, max: 5, usual: [0.3, 2.5] },
  { id: 'ivrt', label: { vi: 'IVRT', en: 'IVRT' }, unit: 'ms', step: 5, min: 20, max: 250, usual: [40, 130], view: 'a5c' },
  { id: 'eDt', label: { vi: 'Thời gian giảm tốc sóng E (DT)', en: 'E deceleration time' }, unit: 'ms', step: 5, min: 50, max: 500, usual: [100, 320], view: 'a4c', hint: 'Chỉ dùng khi rung nhĩ' },
  // RV
  { id: 'trVmax', label: { vi: 'TR Vmax', en: 'TR Vmax' }, unit: 'm/s', step: 0.1, min: 0.5, max: 7, usual: [1.5, 5.5], view: 'a4c' },
  { id: 'ivcD', label: { vi: 'Đường kính IVC', en: 'IVC diameter' }, unit: 'mm', step: 1, min: 2, max: 60, usual: [8, 35], view: 'sc-ivc' },
  { id: 'ivcCollapse', label: { vi: 'IVC xẹp khi hít', en: 'IVC collapse' }, unit: '%', step: 5, min: 0, max: 100, view: 'sc-ivc' },
  { id: 'tapse', label: { vi: 'TAPSE', en: 'TAPSE' }, unit: 'mm', step: 1, min: 2, max: 45, usual: [7, 32], view: 'a4c' },
  { id: 'sPrime', label: { vi: 'S′ thành tự do RV', en: 'RV S′' }, unit: 'cm/s', step: 0.5, min: 1, max: 35, usual: [4, 20], view: 'a4c' },
  { id: 'rvEda', label: { vi: 'Diện tích RV cuối tâm trương', en: 'RV EDA' }, unit: 'cm²', step: 1, min: 3, max: 90, usual: [8, 50], view: 'a4c' },
  { id: 'rvEsa', label: { vi: 'Diện tích RV cuối tâm thu', en: 'RV ESA' }, unit: 'cm²', step: 1, min: 1, max: 85, usual: [3, 42], view: 'a4c' },
  { id: 'rvfws', label: { vi: 'Strain thành tự do RV', en: 'RV free-wall strain' }, unit: '%', step: 1, min: -45, max: -1, usual: [-35, -8], hint: 'Nhập số âm' },
  // Strain
  { id: 'gls', label: { vi: 'GLS hiện tại', en: 'GLS' }, unit: '%', step: 0.5, min: -35, max: -1, usual: [-26, -5], hint: 'Nhập số âm', view: 'a3c' },
  { id: 'glsBase', label: { vi: 'GLS nền (trước điều trị)', en: 'Baseline GLS' }, unit: '%', step: 0.5, min: -35, max: -1, usual: [-26, -8], hint: 'Cùng máy, cùng phần mềm' },
  { id: 'glsApical', label: { vi: 'LS vùng mỏm', en: 'Apical LS' }, unit: '%', step: 0.5, min: -45, max: -1 },
  { id: 'glsMid', label: { vi: 'LS vùng giữa', en: 'Mid LS' }, unit: '%', step: 0.5, min: -40, max: -1 },
  { id: 'glsBasal', label: { vi: 'LS vùng đáy', en: 'Basal LS' }, unit: '%', step: 0.5, min: -40, max: -1 },
  // Van ĐMC
  { id: 'lvotD', label: { vi: 'Đường kính LVOT', en: 'LVOT diameter' }, unit: 'mm', step: 0.5, min: 8, max: 40, usual: [16, 26], view: 'plax', hint: 'Giữa tâm thu, PLAX zoom' },
  { id: 'lvotVti', label: { vi: 'VTI LVOT', en: 'LVOT VTI' }, unit: 'cm', step: 0.5, min: 3, max: 60, usual: [10, 32], view: 'a5c' },
  { id: 'avVti', label: { vi: 'VTI van ĐMC', en: 'AV VTI' }, unit: 'cm', step: 1, min: 5, max: 220, usual: [15, 160], view: 'a5c' },
  { id: 'avVmax', label: { vi: 'AV Vmax', en: 'AV Vmax' }, unit: 'm/s', step: 0.1, min: 0.4, max: 8, usual: [0.8, 6], view: 'a5c' },
  { id: 'avMg', label: { vi: 'Chênh áp trung bình', en: 'AV mean gradient' }, unit: 'mmHg', step: 1, min: 1, max: 150, usual: [2, 100], view: 'a5c' },
  { id: 'avMgBase', label: { vi: 'Chênh áp trung bình lúc nền', en: 'Baseline AV mean gradient' }, unit: 'mmHg', step: 1, min: 1, max: 100, usual: [2, 40], hint: 'Siêu âm 1–3 tháng sau đặt van' },
  { id: 'dviBase', label: { vi: 'DVI lúc nền', en: 'Baseline DVI' }, unit: '', step: 0.05, min: 0.1, max: 1.2, usual: [0.25, 0.9] },
  { id: 'angle', label: { vi: 'Góc chùm Doppler–dòng máu', en: 'Doppler angle' }, unit: '°', step: 5, min: 0, max: 80, hint: 'Ước lượng; lý tưởng 0°' },
  // Hở van ĐMC
  { id: 'arVc', label: { vi: 'Vena contracta hở van ĐMC', en: 'AR vena contracta' }, unit: 'cm', step: 0.05, min: 0.05, max: 2, usual: [0.1, 1.1], view: 'plax', hint: 'PLAX phóng to, ngay dưới lá van' },
  { id: 'arPht', label: { vi: 'PHT dòng hở van ĐMC', en: 'AR pressure half-time' }, unit: 'ms', step: 10, min: 40, max: 1500, usual: [100, 900], view: 'a5c' },
  { id: 'arPisaR', label: { vi: 'Bán kính PISA (hở van ĐMC)', en: 'AR PISA radius' }, unit: 'cm', step: 0.05, min: 0.1, max: 2.5, usual: [0.2, 1.3], view: 'a5c' },
  { id: 'arPisaVa', label: { vi: 'Vận tốc aliasing (hở van ĐMC)', en: 'AR aliasing velocity' }, unit: 'cm/s', step: 1, min: 10, max: 90, usual: [20, 50] },
  { id: 'arVmax', label: { vi: 'AR Vmax', en: 'AR Vmax' }, unit: 'm/s', step: 0.1, min: 1.5, max: 7, usual: [3, 5.5], view: 'a5c' },
  { id: 'arVti', label: { vi: 'VTI hở van ĐMC', en: 'AR VTI' }, unit: 'cm', step: 5, min: 30, max: 450, usual: [100, 300], view: 'a5c' },
  { id: 'aoEdv', label: { vi: 'Dòng đảo cuối tâm trương ở ĐMC xuống', en: 'Descending aorta end-diastolic reversal velocity' }, unit: 'cm/s', step: 1, min: 0, max: 100, usual: [0, 45], view: 'ssn', hint: 'Nhập 0 nếu dòng đảo không kéo dài hết tâm trương' },
  // Van hai lá
  { id: 'mvaPlan', label: { vi: 'MVA planimetry (2D/3D)', en: 'MVA by planimetry' }, unit: 'cm²', step: 0.1, min: 0.2, max: 7, usual: [0.5, 5.5], view: 'psax-mv' },
  { id: 'mrVc', label: { vi: 'Vena contracta hở hai lá', en: 'MR vena contracta' }, unit: 'cm', step: 0.05, min: 0.05, max: 2.5, usual: [0.1, 1.3], view: 'plax' },
  { id: 'mvPht', label: { vi: 'PHT qua van hai lá', en: 'Mitral PHT' }, unit: 'ms', step: 5, min: 20, max: 700, usual: [40, 400], view: 'a4c' },
  { id: 'mvMg', label: { vi: 'Chênh áp trung bình qua van hai lá', en: 'Mitral mean gradient' }, unit: 'mmHg', step: 1, min: 0.5, max: 40, usual: [1, 22], view: 'a4c' },
  { id: 'pisaR', label: { vi: 'Bán kính PISA', en: 'PISA radius' }, unit: 'cm', step: 0.05, min: 0.1, max: 3, usual: [0.2, 1.6], view: 'a4c' },
  { id: 'pisaVa', label: { vi: 'Vận tốc aliasing', en: 'Aliasing velocity' }, unit: 'cm/s', step: 1, min: 10, max: 90, usual: [20, 50] },
  { id: 'mrVmax', label: { vi: 'MR Vmax', en: 'MR Vmax' }, unit: 'm/s', step: 0.1, min: 1, max: 8, usual: [3.5, 6.5], view: 'a4c' },
  { id: 'mrVti', label: { vi: 'VTI hở hai lá', en: 'MR VTI' }, unit: 'cm', step: 5, min: 20, max: 300, usual: [80, 220], view: 'a4c' },
  // Van ba lá
  { id: 'trVc', label: { vi: 'Vena contracta hở ba lá', en: 'TR vena contracta' }, unit: 'cm', step: 0.05, min: 0.05, max: 5, usual: [0.1, 2.5], view: 'a4c', hint: 'Trung bình hai mặt cắt vuông góc nếu có' },
  { id: 'trPisaR', label: { vi: 'Bán kính PISA (hở ba lá)', en: 'TR PISA radius' }, unit: 'cm', step: 0.05, min: 0.1, max: 3, usual: [0.2, 1.6], view: 'a4c' },
  { id: 'trPisaVa', label: { vi: 'Vận tốc aliasing (hở ba lá)', en: 'TR aliasing velocity' }, unit: 'cm/s', step: 1, min: 10, max: 90, usual: [20, 50], hint: 'Thường hạ về khoảng 28 cm/s' },
  { id: 'trVti', label: { vi: 'VTI hở ba lá', en: 'TR VTI' }, unit: 'cm', step: 5, min: 10, max: 300, usual: [40, 160], view: 'a4c' },
  { id: 'tvAnn', label: { vi: 'Vòng van ba lá', en: 'Tricuspid annulus' }, unit: 'mm', step: 1, min: 12, max: 90, usual: [22, 65], view: 'a4c', hint: 'A4C hướng RV, cuối tâm trương' },
  // Van nhân tạo
  { id: 'avEt', label: { vi: 'Thời gian tống máu (ET)', en: 'Ejection time' }, unit: 'ms', step: 5, min: 100, max: 550, usual: [200, 400], view: 'a5c' },
  { id: 'mvProsVti', label: { vi: 'VTI qua van hai lá nhân tạo (CW)', en: 'Mitral prosthesis VTI' }, unit: 'cm', step: 1, min: 8, max: 200, usual: [20, 90], view: 'a4c' },
  { id: 'avAt', label: { vi: 'Thời gian tăng tốc (AT)', en: 'Acceleration time' }, unit: 'ms', step: 5, min: 20, max: 250, usual: [40, 160], view: 'a5c' },
  // Bệnh cơ tim phì đại
  { id: 'age', label: { vi: 'Tuổi', en: 'Age' }, unit: 'tuổi', step: 1, min: 0, max: 120, usual: [16, 95] },
  { id: 'maxWall', label: { vi: 'Bề dày thành tối đa', en: 'Maximal wall thickness' }, unit: 'mm', step: 1, min: 5, max: 60, usual: [8, 40], view: 'psax-pm', hint: 'Đoạn dày nhất của LV, cuối tâm trương' },
  { id: 'lvotGradRest', label: { vi: 'Chênh áp LVOT nghỉ', en: 'Resting LVOT gradient' }, unit: 'mmHg', step: 5, min: 0, max: 250, usual: [0, 150], view: 'a5c' },
  { id: 'lvotGradProv', label: { vi: 'Chênh áp LVOT khi Valsalva', en: 'Valsalva LVOT gradient' }, unit: 'mmHg', step: 5, min: 0, max: 250, usual: [0, 170], view: 'a5c', hint: 'Lấy số lớn nhất giữa Valsalva và lúc đứng' },
  { id: 'lvotGradEx', label: { vi: 'Chênh áp LVOT khi gắng sức', en: 'Exercise LVOT gradient' }, unit: 'mmHg', step: 5, min: 0, max: 300, usual: [0, 200], view: 'a5c', hint: 'Không dùng cho HCM Risk-SCD' },
  { id: 'laDiam', label: { vi: 'Đường kính LA trước–sau', en: 'LA anteroposterior diameter' }, unit: 'mm', step: 1, min: 15, max: 110, usual: [25, 70], view: 'plax' },
  // Amyloid
  { id: 'sepApical', label: { vi: 'Strain vách, đoạn mỏm', en: 'Apical septal strain' }, unit: '%', step: 1, min: -50, max: -1, usual: [-40, -5], hint: 'Nhập số âm' },
  { id: 'sepBasal', label: { vi: 'Strain vách, đoạn đáy', en: 'Basal septal strain' }, unit: '%', step: 1, min: -40, max: -1, usual: [-26, -2], hint: 'Nhập số âm' },
  // Màng ngoài tim
  { id: 'effDepth', label: { vi: 'Bề dày lớp dịch màng tim', en: 'Pericardial effusion depth' }, unit: 'mm', step: 1, min: 0, max: 90, usual: [0, 50], view: 'plax', hint: 'Chỗ dày nhất, cuối tâm trương' },
  { id: 'mvEExp', label: { vi: 'E hai lá, thở ra', en: 'Mitral E, expiration' }, unit: 'm/s', step: 0.05, min: 0.1, max: 3.5, usual: [0.3, 1.8], view: 'a4c', hint: 'Nhịp đầu tiên sau thở ra' },
  { id: 'mvEInsp', label: { vi: 'E hai lá, hít vào', en: 'Mitral E, inspiration' }, unit: 'm/s', step: 0.05, min: 0.1, max: 3.5, usual: [0.2, 1.7], view: 'a4c', hint: 'Nhịp đầu tiên sau hít vào' },
  { id: 'tvEExp', label: { vi: 'E ba lá, thở ra', en: 'Tricuspid E, expiration' }, unit: 'm/s', step: 0.05, min: 0.1, max: 2.5, usual: [0.2, 1.1], view: 'a4c' },
  { id: 'tvEInsp', label: { vi: 'E ba lá, hít vào', en: 'Tricuspid E, inspiration' }, unit: 'm/s', step: 0.05, min: 0.1, max: 2.5, usual: [0.3, 1.4], view: 'a4c' },
  { id: 'hvRev', label: { vi: 'TM gan: đảo ngược cuối tâm trương, thở ra', en: 'Hepatic vein expiratory end-diastolic reversal' }, unit: 'cm/s', step: 1, min: 0, max: 150, usual: [0, 70], view: 'sc-ivc' },
  { id: 'hvD', label: { vi: 'TM gan: sóng D xuôi dòng, thở ra', en: 'Hepatic vein expiratory diastolic forward velocity' }, unit: 'cm/s', step: 1, min: 3, max: 150, usual: [8, 80], view: 'sc-ivc', hint: 'Cùng nhịp với sóng đảo ngược' },
  // Quá tải thất phải
  { id: 'rvBasal', label: { vi: 'Đường kính đáy RV', en: 'RV basal diameter' }, unit: 'mm', step: 1, min: 15, max: 90, usual: [22, 70], view: 'a4c', hint: 'Mặt cắt tập trung vào RV, cuối tâm trương' },
  { id: 'lvBasal', label: { vi: 'Đường kính đáy LV', en: 'LV basal diameter' }, unit: 'mm', step: 1, min: 15, max: 100, usual: [25, 65], view: 'a4c', hint: 'Cùng khung hình với RV' },
  { id: 'lvEi', label: { vi: 'Chỉ số lệch tâm LV', en: 'LV eccentricity index' }, unit: '', step: 0.1, min: 0.6, max: 4, usual: [0.9, 2.2], view: 'psax-pm', hint: 'Lấy số lớn hơn giữa tâm thu và tâm trương' },
  { id: 'rvotAt', label: { vi: 'RVOT AT', en: 'RVOT acceleration time' }, unit: 'ms', step: 5, min: 20, max: 260, usual: [40, 190], view: 'psax-av' },
  { id: 'prVel', label: { vi: 'PR đầu tâm trương', en: 'Early diastolic PR velocity' }, unit: 'm/s', step: 0.1, min: 0.3, max: 5, usual: [0.8, 4], view: 'psax-av' },
  { id: 'paD', label: { vi: 'Đường kính thân ĐMP', en: 'Main PA diameter' }, unit: 'mm', step: 1, min: 10, max: 80, usual: [15, 50], view: 'psax-av' },
  { id: 'raArea', label: { vi: 'Diện tích RA cuối tâm thu', en: 'RA end-systolic area' }, unit: 'cm²', step: 1, min: 4, max: 90, usual: [8, 45], view: 'a4c' },
  { id: 'rvWall', label: { vi: 'Bề dày thành tự do RV', en: 'RV free-wall thickness' }, unit: 'mm', step: 1, min: 1, max: 20, usual: [2, 12], view: 'sc-4c', hint: 'Dưới sườn, cuối tâm trương' },
  // Gắng sức
  { id: 'hrPeak', label: { vi: 'Nhịp tim đỉnh', en: 'Peak heart rate' }, unit: 'l/ph', step: 1, min: 40, max: 260, usual: [90, 200] },
  { id: 'sbpRest', label: { vi: 'Huyết áp tâm thu lúc nghỉ', en: 'Resting systolic BP' }, unit: 'mmHg', step: 5, min: 50, max: 280, usual: [90, 180] },
  { id: 'sbpPeak', label: { vi: 'Huyết áp tâm thu đỉnh', en: 'Peak systolic BP' }, unit: 'mmHg', step: 5, min: 40, max: 320, usual: [100, 240] },
  { id: 'dobuMax', label: { vi: 'Liều dobutamine cao nhất', en: 'Maximum dobutamine dose' }, unit: 'µg/kg/ph', step: 5, min: 2.5, max: 50, usual: [5, 40] },
  { id: 'mets', label: { vi: 'Mức gắng sức', en: 'Workload' }, unit: 'METs', step: 0.5, min: 1, max: 25, usual: [3, 18] },
  { id: 'esvPeak', label: { vi: 'LVESV lúc đỉnh', en: 'Peak LVESV' }, unit: 'mL', step: 1, min: 3, max: 550, usual: [8, 230], view: 'a4c' },
  { id: 'edvPeak', label: { vi: 'LVEDV lúc đỉnh', en: 'Peak LVEDV' }, unit: 'mL', step: 1, min: 10, max: 600, usual: [35, 300], view: 'a4c' },
  { id: 'cfvRest', label: { vi: 'Vận tốc tâm trương LAD lúc nghỉ', en: 'Resting LAD diastolic velocity' }, unit: 'cm/s', step: 1, min: 5, max: 150, usual: [15, 45], hint: 'LAD đoạn giữa – xa, cùng góc Doppler' },
  { id: 'cfvPeak', label: { vi: 'Vận tốc tâm trương LAD lúc giãn mạch', en: 'Hyperaemic LAD diastolic velocity' }, unit: 'cm/s', step: 1, min: 5, max: 250, usual: [25, 120] },
  { id: 'dseLvotVti', label: { vi: 'VTI LVOT khi dobutamine', en: 'LVOT VTI on dobutamine' }, unit: 'cm', step: 0.5, min: 3, max: 60, usual: [8, 32], view: 'a5c' },
  { id: 'dseAvVti', label: { vi: 'VTI van ĐMC khi dobutamine', en: 'AV VTI on dobutamine' }, unit: 'cm', step: 1, min: 5, max: 220, usual: [30, 160], view: 'a5c' },
  { id: 'dseMg', label: { vi: 'Chênh áp trung bình khi dobutamine', en: 'Mean gradient on dobutamine' }, unit: 'mmHg', step: 1, min: 1, max: 150, usual: [8, 90], view: 'a5c' },
  { id: 'dseEt', label: { vi: 'ET khi dobutamine', en: 'Ejection time on dobutamine' }, unit: 'ms', step: 5, min: 100, max: 500, usual: [180, 380], view: 'a5c' },
  { id: 'exE', label: { vi: 'Sóng E khi gắng sức', en: 'Exercise E velocity' }, unit: 'm/s', step: 0.05, min: 0.2, max: 4, usual: [0.5, 2.2], view: 'a4c' },
  { id: 'exESeptal', label: { vi: 'e′ vách khi gắng sức', en: 'Exercise septal e′' }, unit: 'cm/s', step: 0.5, min: 1, max: 35, usual: [4, 20], view: 'a4c' },
  { id: 'exELateral', label: { vi: 'e′ bên khi gắng sức', en: 'Exercise lateral e′' }, unit: 'cm/s', step: 0.5, min: 1, max: 40, usual: [4, 26], view: 'a4c' },
  { id: 'exTr', label: { vi: 'TR Vmax khi gắng sức', en: 'Exercise TR Vmax' }, unit: 'm/s', step: 0.1, min: 0.8, max: 7, usual: [2, 5], view: 'a4c' },
  { id: 'exAvMg', label: { vi: 'Chênh áp trung bình van ĐMC khi gắng sức', en: 'Exercise AV mean gradient' }, unit: 'mmHg', step: 1, min: 1, max: 200, usual: [10, 120], view: 'a5c' },
  { id: 'exMvMg', label: { vi: 'Chênh áp trung bình van hai lá khi gắng sức', en: 'Exercise mitral mean gradient' }, unit: 'mmHg', step: 1, min: 1, max: 60, usual: [3, 35], view: 'a4c' },
  // Sung huyết tĩnh mạch
  { id: 'portalMax', label: { vi: 'Tĩnh mạch cửa, vận tốc lớn nhất', en: 'Portal vein maximum velocity' }, unit: 'cm/s', step: 1, min: 3, max: 100, usual: [10, 45] },
  { id: 'portalMin', label: { vi: 'Tĩnh mạch cửa, vận tốc nhỏ nhất', en: 'Portal vein minimum velocity' }, unit: 'cm/s', step: 1, min: -60, max: 100, usual: [-15, 40], hint: 'Nhập số âm nếu dòng đảo chiều' },
  // Nhi
  { id: 'pdaD', label: { vi: 'Đường kính ống động mạch, chỗ hẹp nhất', en: 'Ductal diameter at the narrowest point' }, unit: 'mm', step: 0.1, min: 0.2, max: 12, usual: [0.5, 5], view: 'ductal', hint: 'Đo trên 2D, không đo trên màu' },
  { id: 'laAo', label: { vi: 'LA/Ao', en: 'LA:Ao ratio' }, unit: '', step: 0.1, min: 0.5, max: 4, usual: [0.8, 2.4], view: 'plax' },
  { id: 'pdaEndV', label: { vi: 'Vận tốc cuối tâm trương qua ống', en: 'Ductal end-diastolic velocity' }, unit: 'm/s', step: 0.1, min: 0, max: 5, usual: [0.2, 3.5], view: 'ductal' },
  { id: 'corZ', label: { vi: 'z-score động mạch vành lớn nhất', en: 'Largest coronary z-score' }, unit: '', step: 0.1, min: -4, max: 60, usual: [-2, 20], hint: 'Ghi rõ bộ tham chiếu trong báo cáo' },
  { id: 'corD', label: { vi: 'Đường kính trong lớn nhất', en: 'Largest coronary internal diameter' }, unit: 'mm', step: 0.1, min: 0.5, max: 30, usual: [1, 10] },
  // TEE
  { id: 'laaVel', label: { vi: 'Vận tốc đổ ra của tiểu nhĩ trái', en: 'Left atrial appendage emptying velocity' }, unit: 'cm/s', step: 1, min: 3, max: 200, usual: [15, 110], hint: 'Rung nhĩ: trung bình nhiều nhát bóp' },
  { id: 'laaW0', label: { vi: 'Bề rộng vùng đặt dụng cụ ở 0°', en: 'Appendage landing zone at 0°' }, unit: 'mm', step: 1, min: 5, max: 60, usual: [12, 36] },
  { id: 'laaW45', label: { vi: 'Bề rộng ở 45°', en: 'Appendage landing zone at 45°' }, unit: 'mm', step: 1, min: 5, max: 60, usual: [12, 36] },
  { id: 'laaW90', label: { vi: 'Bề rộng ở 90°', en: 'Appendage landing zone at 90°' }, unit: 'mm', step: 1, min: 5, max: 60, usual: [12, 36] },
  { id: 'laaW135', label: { vi: 'Bề rộng ở 135°', en: 'Appendage landing zone at 135°' }, unit: 'mm', step: 1, min: 5, max: 60, usual: [12, 36] },
  { id: 'laaDepth', label: { vi: 'Độ sâu tiểu nhĩ', en: 'Appendage depth' }, unit: 'mm', step: 1, min: 5, max: 90, usual: [15, 50] },
  { id: 'bubbleBeat', label: { vi: 'Nhịp mà bọt đầu tiên vào nhĩ trái', en: 'Beat at which bubbles first reach the left atrium' }, unit: '', step: 1, min: 1, max: 30, usual: [1, 12], hint: 'Đếm từ lúc nhĩ phải đầy bọt' },
  { id: 'asaOne', label: { vi: 'Vách liên nhĩ lệch nhiều nhất về một bên', en: 'Maximal septal excursion to one side' }, unit: 'mm', step: 1, min: 0, max: 50, usual: [0, 25] },
  { id: 'asaTotal', label: { vi: 'Tổng biên độ hai bên', en: 'Total septal excursion' }, unit: 'mm', step: 1, min: 0, max: 60, usual: [0, 35] },
  { id: 'asdMax', label: { vi: 'Đường kính lớn nhất của lỗ thông liên nhĩ', en: 'Maximal atrial septal defect diameter' }, unit: 'mm', step: 1, min: 1, max: 70, usual: [4, 40] },
  { id: 'rimAo', label: { vi: 'Viền ĐMC', en: 'Aortic rim' }, unit: 'mm', step: 1, min: 0, max: 50, usual: [0, 25] },
  { id: 'rimAv', label: { vi: 'Viền van nhĩ–thất', en: 'Atrioventricular rim' }, unit: 'mm', step: 1, min: 0, max: 50, usual: [0, 25] },
  { id: 'rimSup', label: { vi: 'Viền SVC', en: 'Superior rim' }, unit: 'mm', step: 1, min: 0, max: 50, usual: [0, 25] },
  { id: 'rimInf', label: { vi: 'Viền IVC', en: 'Inferior rim' }, unit: 'mm', step: 1, min: 0, max: 50, usual: [0, 25] },
  { id: 'rimPost', label: { vi: 'Viền sau', en: 'Posterior rim' }, unit: 'mm', step: 1, min: 0, max: 50, usual: [0, 25] },
  { id: 'rimRupv', label: { vi: 'Viền tĩnh mạch phổi phải trên', en: 'Right upper pulmonary vein rim' }, unit: 'mm', step: 1, min: 0, max: 50, usual: [0, 25] },
  { id: 'rvotD', label: { vi: 'Đường kính RVOT ngang van ĐMP', en: 'RVOT diameter' }, unit: 'mm', step: 0.5, min: 8, max: 55, usual: [16, 34], hint: 'Đo ở đúng chỗ đặt Doppler xung' },
  { id: 'rvotVti', label: { vi: 'VTI RVOT', en: 'RVOT VTI' }, unit: 'cm', step: 0.5, min: 3, max: 70, usual: [8, 40] },
  { id: 'postMvMg', label: { vi: 'Chênh áp trung bình qua van hai lá sau sửa', en: 'Mitral mean gradient after repair' }, unit: 'mmHg', step: 0.5, min: 0.5, max: 40, usual: [1, 12], hint: 'Ghi nhịp tim cùng lúc' },
  { id: 'postMva', label: { vi: 'Diện tích van hai lá sau sửa (3D)', en: 'Mitral valve area after repair (3D)' }, unit: 'cm²', step: 0.1, min: 0.3, max: 7, usual: [1.2, 4.5], hint: 'Sau kẹp van: cộng diện tích các lỗ' },
  { id: 'plaque', label: { vi: 'Bề dày nội mạc ĐMC, chỗ dày nhất', en: 'Maximal aortic intimal thickness' }, unit: 'mm', step: 0.1, min: 0.2, max: 40, usual: [0.5, 12] },
] as const satisfies readonly CalculatorInput[];

export type InputId = (typeof INPUTS)[number]['id'];
export const INPUT_BY_ID = Object.fromEntries(INPUTS.map((i) => [i.id, i])) as unknown as Record<InputId, CalculatorInput>;

export const CALCULATORS: (Omit<CalculatorDef, 'inputs' | 'optional'> & { inputs: InputId[]; optional?: InputId[] })[] = [
  {
    id: 'bsa', title: { vi: 'Thể trạng & BSA', en: 'Body size' }, inputs: ['height', 'weight'], optional: ['hr'],
    source: { id: 'ase-eacvi-chamber-2015', review: 'crosschecked', locator: 'Phụ lục, phần phương pháp' },
  },
  {
    id: 'lv', title: { vi: 'Thất trái: EF, khối cơ', en: 'LV volumes & mass' }, inputs: ['edv', 'esv', 'ivsd', 'lvidd', 'pwd'], optional: ['lvids'],
    source: { id: 'ase-eacvi-chamber-2015', review: 'crosschecked' },
  },
  {
    id: 'diastolic', title: { vi: 'Áp lực đổ đầy & tâm trương', en: 'Diastolic function' }, inputs: ['e', 'a', 'eSeptal', 'eLateral', 'trVmax'], optional: ['ivcD', 'ivcCollapse', 'laVol', 'laStrain', 'pvSD', 'ivrt', 'eDt'],
    source: { id: 'ase-diastolic-2025', review: 'crosschecked', locator: 'Hình 3 và 8' },
  },
  {
    id: 'rv', title: { vi: 'Thất phải & sPAP', en: 'RV function & sPAP' }, inputs: ['trVmax', 'ivcD', 'ivcCollapse', 'tapse', 'sPrime'], optional: ['rvEda', 'rvEsa', 'rvfws'],
    source: { id: 'ase-right-heart-2025', review: 'crosschecked' },
  },
  {
    id: 'strain', title: { vi: 'Strain dọc toàn bộ', en: 'Longitudinal strain' }, inputs: ['gls'], optional: ['glsBase', 'glsApical', 'glsMid', 'glsBasal'],
    source: { id: 'ase-eacvi-strain-2025', review: 'crosschecked' },
  },
  {
    id: 'aortic', title: { vi: 'Van ĐMC: SV, AVA', en: 'Stroke volume & AVA' }, inputs: ['lvotD', 'lvotVti', 'avVti', 'avVmax', 'avMg'], optional: ['angle'],
    source: { id: 'eacvi-ase-as-2017', review: 'crosschecked', locator: 'Bảng 3' },
  },
  {
    id: 'ar', title: { vi: 'Hở van ĐMC', en: 'Aortic regurgitation' }, inputs: ['arVc', 'arPht', 'arPisaR', 'arPisaVa', 'arVmax', 'arVti'], optional: ['aoEdv', 'lvotD', 'lvotVti'],
    source: { id: 'ase-regurg-2017', review: 'crosschecked' },
  },
  {
    id: 'ms', title: { vi: 'Hẹp van hai lá', en: 'Mitral stenosis' }, inputs: ['mvaPlan', 'mvPht', 'mvMg', 'hr'],
    source: { id: 'ase-eae-stenosis-2009', review: 'crosschecked' },
  },
  {
    id: 'mitral', title: { vi: 'Hở van hai lá', en: 'Mitral regurgitation' }, inputs: ['mrVc', 'pisaR', 'pisaVa', 'mrVmax', 'mrVti'], optional: ['e', 'lvotD', 'lvotVti'],
    source: { id: 'ase-regurg-2017', review: 'crosschecked' },
  },
  {
    id: 'tr', title: { vi: 'Hở van ba lá', en: 'Tricuspid regurgitation' }, inputs: ['trVc', 'trPisaR', 'trPisaVa', 'trVmax'], optional: ['trVti', 'tvAnn'],
    source: { id: 'eacvi-regurg-2022', review: 'crosschecked' },
  },
  {
    id: 'prosthesis', title: { vi: 'Van ĐMC nhân tạo', en: 'Aortic prosthesis' }, inputs: ['avVmax', 'avMg', 'lvotD', 'lvotVti', 'avVti', 'avAt'], optional: ['avEt', 'avMgBase', 'dviBase'],
    source: { id: 'ase-prosthetic-2024', review: 'crosschecked', locator: 'Bảng 5, 6 và hình 13' },
  },
  {
    id: 'prosthesis-mitral', title: { vi: 'Van hai lá nhân tạo', en: 'Mitral prosthesis' }, inputs: ['e', 'mvMg', 'mvPht', 'mvProsVti', 'lvotVti', 'hr'], optional: ['lvotD'],
    source: { id: 'ase-prosthetic-2024', review: 'crosschecked', locator: 'Bảng 10 và 11' },
  },
  {
    id: 'hcm', title: { vi: 'HCM: tắc nghẽn và nguy cơ đột tử', en: 'HCM: obstruction & SCD risk' }, inputs: ['maxWall', 'lvotGradRest', 'lvotGradProv', 'laDiam', 'age'], optional: ['lvotGradEx'],
    source: { id: 'esc-cm-2023', review: 'crosschecked' },
  },
  {
    id: 'amyloid', title: { vi: 'Dấu hiệu gợi ý amyloid tim', en: 'Features of cardiac amyloidosis' }, inputs: ['ivsd', 'pwd', 'lvidd', 'e', 'eSeptal', 'eLateral'], optional: ['a', 'glsApical', 'glsMid', 'glsBasal', 'gls', 'sepApical', 'sepBasal', 'tapse'],
    source: { id: 'ase-amyloid-2019', review: 'crosschecked' },
  },
  {
    id: 'constriction', title: { vi: 'Co thắt màng ngoài tim', en: 'Constrictive pericarditis' }, inputs: ['eSeptal', 'eLateral', 'hvRev', 'hvD', 'mvEExp', 'mvEInsp'],
    source: { id: 'mayo-constriction-2014', review: 'crosschecked' },
  },
  {
    id: 'tamponade', title: { vi: 'Dấu hiệu ép tim', en: 'Tamponade physiology' }, inputs: ['effDepth', 'mvEExp', 'mvEInsp', 'tvEExp', 'tvEInsp', 'ivcD', 'ivcCollapse'],
    source: { id: 'ase-pericardial-2013', review: 'crosschecked' },
  },
  {
    id: 'ph', title: { vi: 'Khả năng tăng áp phổi', en: 'Probability of pulmonary hypertension' }, inputs: ['trVmax', 'rvBasal', 'lvBasal', 'rvotAt', 'raArea', 'ivcD', 'ivcCollapse', 'tapse'], optional: ['lvEi', 'prVel', 'paD'],
    source: { id: 'esc-ph-2022', review: 'crosschecked' },
  },
  {
    id: 'pe', title: { vi: 'Quá tải thất phải cấp', en: 'Acute RV strain' }, inputs: ['rvBasal', 'lvBasal', 'tapse', 'rvotAt', 'trVmax', 'rvWall'],
    source: { id: 'esc-pe-2019', review: 'crosschecked' },
  },
  {
    id: 'stress', title: { vi: 'Mức gắng sức đạt được', en: 'Stress adequacy' }, inputs: ['age', 'hr', 'hrPeak', 'sbpRest', 'sbpPeak'], optional: ['dobuMax', 'mets'],
    source: { id: 'sbc-stress-2026', review: 'crosschecked' },
  },
  {
    id: 'reserve', title: { vi: 'Dự trữ co bóp và dự trữ mạch vành', en: 'Contractile and coronary flow reserve' }, inputs: ['edv', 'esv', 'edvPeak', 'esvPeak', 'sbpRest', 'sbpPeak'], optional: ['cfvRest', 'cfvPeak'],
    source: { id: 'abcde-stress-2021', review: 'crosschecked' },
  },
  {
    id: 'lflg', title: { vi: 'Hẹp van ĐMC dòng thấp: dobutamine', en: 'Low-flow aortic stenosis: dobutamine' }, inputs: ['lvotD', 'lvotVti', 'avVti', 'dseLvotVti', 'dseAvVti', 'dseMg'], optional: ['avEt', 'dseEt'],
    source: { id: 'sbc-stress-2026', review: 'crosschecked' },
  },
  {
    id: 'exdiastolic', title: { vi: 'Tâm trương khi gắng sức', en: 'Exercise diastolic function' }, inputs: ['exE', 'exESeptal', 'exELateral', 'exTr'], optional: ['ivcD', 'ivcCollapse'],
    source: { id: 'sbc-stress-2026', review: 'crosschecked' },
  },
  {
    id: 'exvalve', title: { vi: 'Bệnh van khi gắng sức', en: 'Exercise valve haemodynamics' }, inputs: ['avMg', 'exAvMg', 'exMvMg', 'exTr'], optional: ['ivcD', 'ivcCollapse'],
    source: { id: 'sbc-stress-2026', review: 'crosschecked' },
  },
  {
    id: 'vexus', title: { vi: 'Sung huyết tĩnh mạch (VExUS)', en: 'Venous excess ultrasound (VExUS)' }, inputs: ['ivcD', 'portalMax', 'portalMin'],
    source: { id: 'vexus-review-2025', review: 'crosschecked' },
  },
  {
    id: 'pda', title: { vi: 'Ống động mạch ở trẻ non tháng', en: 'Patent ductus arteriosus in preterm infants' }, inputs: ['pdaD', 'laAo', 'pdaEndV'],
    source: { id: 'hspda-review-2017', review: 'crosschecked' },
  },
  {
    id: 'kawasaki', title: { vi: 'Động mạch vành trong bệnh Kawasaki', en: 'Coronary arteries in Kawasaki disease' }, inputs: ['corZ', 'corD'],
    source: { id: 'aha-kawasaki-2017', review: 'crosschecked' },
  },
  {
    id: 'laa', title: { vi: 'Tiểu nhĩ trái', en: 'Left atrial appendage' }, inputs: ['laaVel'], optional: ['laaW0', 'laaW45', 'laaW90', 'laaW135', 'laaDepth'],
    source: { id: 'ase-embolism-2016', review: 'crosschecked', locator: 'Mục huyết khối nhĩ trái; ASE 2022, Bảng 7' },
  },
  {
    id: 'ias', title: { vi: 'PFO và phình vách liên nhĩ', en: 'Patent foramen ovale and septal aneurysm' }, inputs: ['bubbleBeat', 'asaOne', 'asaTotal'],
    source: { id: 'ase-asd-pfo-2015', review: 'crosschecked', locator: 'Mục nước muối lắc và phình vách liên nhĩ' },
  },
  {
    id: 'asd', title: { vi: 'Thông liên nhĩ: viền và Qp/Qs', en: 'Atrial septal defect: rims and Qp/Qs' }, inputs: ['asdMax', 'rimAo', 'rimAv', 'rimSup', 'rimInf', 'rimPost', 'rimRupv'], optional: ['rvotD', 'rvotVti', 'lvotD', 'lvotVti'],
    source: { id: 'ase-asd-pfo-2015', review: 'crosschecked', locator: 'Bảng 7 và 8' },
  },
  {
    id: 'mvrepair', title: { vi: 'Van hai lá sau sửa hoặc sau kẹp', en: 'Mitral valve after repair or TEER' }, inputs: ['postMvMg', 'postMva'],
    source: { id: 'ase-surgical-tee-2020', review: 'crosschecked', locator: 'Mục 3.1.5; ASE 2026 (M-TEER)' },
  },
  {
    id: 'atheroma', title: { vi: 'Mảng xơ vữa ĐMC ngực', en: 'Thoracic aortic atherosclerosis' }, inputs: ['plaque'],
    source: { id: 'ase-aorta-2015', review: 'crosschecked', locator: 'Bảng 26' },
  },
];

/** Ca minh hoạ: nam 68 tuổi, hẹp khít van ĐMC, tăng áp lực đổ đầy. */
export const DEMO_CASE: { sex: 'male' | 'female'; values: Partial<Record<InputId, number>> } = {
  sex: 'male',
  values: {
    height: 165, weight: 62, hr: 68, ivsd: 13, lvidd: 48, pwd: 12, lvids: 31, edv: 108, esv: 45,
    e: 0.95, a: 0.7, eSeptal: 5, eLateral: 6.5, laVol: 72, trVmax: 2.9, ivcD: 18, ivcCollapse: 60, tapse: 20, sPrime: 11,
    gls: -15.5, lvotD: 20, lvotVti: 21, avVti: 96, avVmax: 4.3, avMg: 46, angle: 0,
  },
};
