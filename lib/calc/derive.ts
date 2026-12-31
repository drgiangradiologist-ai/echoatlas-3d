import { INPUT_BY_ID, type InputId } from '@/data/calculators';
import type { SignId } from '@/data/signs';
import type { Sex } from '@/lib/types';
import { aorticPpm, diastolic2016, diastolic2025, diastolicAf, eOverE, gradeAorticStenosis, lvGeometry, rapFromIvc, type Verdict } from './algorithms';
import * as F from './formulas';
import { FLOW_RISE_MIN, flowRate, maxHr, projectedAva, readExDiastolic, readHeartRate, readKawasaki, readLflg, readPda, readVexus } from './tier3';
import { readAsd, readAtheroma, readBubble, readLaa, readMvRepair, type MvRepair } from './tee';
import { hcmRiskIssue, hcmRiskScd, iwtScore, readAmyloid, readConstriction, readHcm, readPe, readPh, readTamponade } from './myocardium';
import { gradeMitralStenosis, gradeRegurgitation, readAorticProsthesis, readMitralProsthesis } from './valves';

export type Values = Partial<Record<InputId, number>>;
export type BsaMethod = 'mosteller' | 'dubois';

interface OutputDef {
  label: { vi: string; en: string };
  unit: string;
  digits: number;
  needs: InputId[];
  /** trả NaN khi các số nhập mâu thuẫn nhau; giao diện sẽ báo "không hợp lý" thay vì in số sai */
  compute: (v: Required<Values>, ctx: { bsa: (h: number, w: number) => number; signs: ReadonlySet<SignId> }) => number;
  /** lý do không ra kết quả dù đã đủ ô nhập; bỏ trống thì giao diện báo "số nhập mâu thuẫn" */
  issue?: (v: Required<Values>) => string | null;
}

/** % thay đổi của sóng E theo hô hấp, mẫu số là lúc thở ra; chiều ngược lại (thở máy, đo nhầm nhịp) thì không trả số. */
const respChange = (from: number, to: number) => (to >= 0 && from > 0 ? (to / from) * 100 : NaN);
const REVERSED = 'Chiều thay đổi ngược với hô hấp bình thường: kiểm tra lại nhịp nào là hít vào, hoặc bệnh nhân đang thở máy.';

const def = <T extends Record<string, OutputDef>>(x: T) => x;

/** Mọi chỉ số suy ra. `needs` vừa là điều kiện tính, vừa là nội dung cảnh báo thiếu biến số. */
export const OUTPUTS = def({
  bsa: { label: { vi: 'BSA', en: 'BSA' }, unit: 'm²', digits: 2, needs: ['height', 'weight'], compute: (v, c) => c.bsa(v.height, v.weight) },
  bmi: { label: { vi: 'BMI', en: 'BMI' }, unit: 'kg/m²', digits: 1, needs: ['height', 'weight'], compute: (v) => F.bmi(v.height, v.weight) },
  lvef: { label: { vi: 'LVEF', en: 'LVEF' }, unit: '%', digits: 0, needs: ['edv', 'esv'], compute: (v) => F.ejectionFraction(v.edv, v.esv) },
  lvedvi: { label: { vi: 'LVEDVi', en: 'LVEDVi' }, unit: 'mL/m²', digits: 0, needs: ['edv', 'height', 'weight'], compute: (v, c) => v.edv / c.bsa(v.height, v.weight) },
  lvesvi: { label: { vi: 'LVESVi', en: 'LVESVi' }, unit: 'mL/m²', digits: 0, needs: ['esv', 'height', 'weight'], compute: (v, c) => v.esv / c.bsa(v.height, v.weight) },
  lvmi: { label: { vi: 'LVMI', en: 'LV mass index' }, unit: 'g/m²', digits: 0, needs: ['ivsd', 'lvidd', 'pwd', 'height', 'weight'], compute: (v, c) => F.lvMassCube(v.ivsd, v.lvidd, v.pwd) / c.bsa(v.height, v.weight) },
  rwt: { label: { vi: 'RWT', en: 'RWT' }, unit: '', digits: 2, needs: ['pwd', 'lvidd'], compute: (v) => F.relativeWallThickness(v.pwd, v.lvidd) },
  lvesdi: { label: { vi: 'LVESDi', en: 'LVESDi' }, unit: 'mm/m²', digits: 0, needs: ['lvids', 'height', 'weight'], compute: (v, c) => v.lvids / c.bsa(v.height, v.weight) },
  ea: { label: { vi: 'E/A', en: 'E/A' }, unit: '', digits: 2, needs: ['e', 'a'], compute: (v) => v.e / v.a },
  eeSeptal: { label: { vi: 'E/e′ vách', en: 'Septal E/e′' }, unit: '', digits: 1, needs: ['e', 'eSeptal'], compute: (v) => (v.e * 100) / v.eSeptal },
  eeLateral: { label: { vi: 'E/e′ bên', en: 'Lateral E/e′' }, unit: '', digits: 1, needs: ['e', 'eLateral'], compute: (v) => (v.e * 100) / v.eLateral },
  eeAvg: { label: { vi: 'E/e′ trung bình', en: 'Average E/e′' }, unit: '', digits: 1, needs: ['e', 'eSeptal', 'eLateral'], compute: (v) => eOverE(v).average! },
  eAvg: { label: { vi: 'e′ trung bình', en: 'Average e′' }, unit: 'cm/s', digits: 1, needs: ['eSeptal', 'eLateral'], compute: (v) => (v.eSeptal + v.eLateral) / 2 },
  lavi: { label: { vi: 'LAVI', en: 'LAVI' }, unit: 'mL/m²', digits: 0, needs: ['laVol', 'height', 'weight'], compute: (v, c) => v.laVol / c.bsa(v.height, v.weight) },
  rap: { label: { vi: 'RAP ước tính', en: 'Estimated RAP' }, unit: 'mmHg', digits: 0, needs: ['ivcD', 'ivcCollapse'], compute: (v) => rapFromIvc(v.ivcD, v.ivcCollapse)!.value },
  trGrad: { label: { vi: 'Chênh áp TR', en: 'TR gradient' }, unit: 'mmHg', digits: 0, needs: ['trVmax'], compute: (v) => F.bernoulli(v.trVmax) },
  spap: { label: { vi: 'sPAP ước tính', en: 'Estimated sPAP' }, unit: 'mmHg', digits: 0, needs: ['trVmax', 'ivcD', 'ivcCollapse'], compute: (v) => F.rvsp(v.trVmax, rapFromIvc(v.ivcD, v.ivcCollapse)!.value) },
  fac: { label: { vi: 'RV FAC', en: 'RV FAC' }, unit: '%', digits: 0, needs: ['rvEda', 'rvEsa'], compute: (v) => F.fractionalAreaChange(v.rvEda, v.rvEsa) },
  tapsePasp: { label: { vi: 'TAPSE/sPAP', en: 'TAPSE/PASP' }, unit: 'mm/mmHg', digits: 2, needs: ['tapse', 'trVmax', 'ivcD', 'ivcCollapse'], compute: (v) => v.tapse / F.rvsp(v.trVmax, rapFromIvc(v.ivcD, v.ivcCollapse)!.value) },
  glsDecline: { label: { vi: 'GLS giảm so với nền', en: 'Relative GLS decline' }, unit: '%', digits: 0, needs: ['gls', 'glsBase'], compute: (v) => F.glsRelativeDecline(v.glsBase, v.gls) },
  apicalRatio: { label: { vi: 'Tỉ số giữ mỏm', en: 'Relative apical sparing' }, unit: '', digits: 2, needs: ['glsApical', 'glsMid', 'glsBasal'], compute: (v) => F.apicalSparingRatio(v.glsApical, v.glsMid, v.glsBasal) },
  sv: { label: { vi: 'Thể tích nhát bóp (LVOT)', en: 'Stroke volume' }, unit: 'mL', digits: 0, needs: ['lvotD', 'lvotVti'], compute: (v) => F.strokeVolume(v.lvotD, v.lvotVti) },
  svi: { label: { vi: 'SVi', en: 'SVi' }, unit: 'mL/m²', digits: 0, needs: ['lvotD', 'lvotVti', 'height', 'weight'], compute: (v, c) => F.strokeVolume(v.lvotD, v.lvotVti) / c.bsa(v.height, v.weight) },
  co: { label: { vi: 'Cung lượng tim', en: 'Cardiac output' }, unit: 'L/ph', digits: 1, needs: ['lvotD', 'lvotVti', 'hr'], compute: (v) => (F.strokeVolume(v.lvotD, v.lvotVti) * v.hr) / 1000 },
  ava: { label: { vi: 'AVA (phương trình liên tục)', en: 'AVA (continuity)' }, unit: 'cm²', digits: 2, needs: ['lvotD', 'lvotVti', 'avVti'], compute: (v) => F.avaContinuity(v.lvotD, v.lvotVti, v.avVti) },
  avai: { label: { vi: 'AVAi / EOAi', en: 'Indexed AVA/EOA' }, unit: 'cm²/m²', digits: 2, needs: ['lvotD', 'lvotVti', 'avVti', 'height', 'weight'], compute: (v, c) => F.avaContinuity(v.lvotD, v.lvotVti, v.avVti) / c.bsa(v.height, v.weight) },
  dvi: { label: { vi: 'DVI (VTI)', en: 'DVI' }, unit: '', digits: 2, needs: ['lvotVti', 'avVti'], compute: (v) => F.dvi(v.lvotVti, v.avVti) },
  avPeak: { label: { vi: 'Chênh áp tối đa van ĐMC', en: 'AV peak gradient' }, unit: 'mmHg', digits: 0, needs: ['avVmax'], compute: (v) => F.bernoulli(v.avVmax) },
  mva: { label: { vi: 'MVA (220/PHT)', en: 'MVA by PHT' }, unit: 'cm²', digits: 1, needs: ['mvPht'], compute: (v) => F.mvaPht(v.mvPht) },
  eroa: { label: { vi: 'EROA hở hai lá (PISA)', en: 'MR EROA (PISA)' }, unit: 'cm²', digits: 2, needs: ['pisaR', 'pisaVa', 'mrVmax'], compute: (v) => F.eroaPisa(v.pisaR, v.pisaVa, v.mrVmax) },
  rvol: { label: { vi: 'Thể tích hở hai lá', en: 'MR regurgitant volume' }, unit: 'mL', digits: 0, needs: ['pisaR', 'pisaVa', 'mrVmax', 'mrVti'], compute: (v) => F.regurgitantVolume(F.eroaPisa(v.pisaR, v.pisaVa, v.mrVmax), v.mrVti) },
  mrRf: { label: { vi: 'Phân suất hở hai lá', en: 'MR regurgitant fraction' }, unit: '%', digits: 0, needs: ['pisaR', 'pisaVa', 'mrVmax', 'mrVti', 'lvotD', 'lvotVti'], compute: (v) => F.mitralRf(F.regurgitantVolume(F.eroaPisa(v.pisaR, v.pisaVa, v.mrVmax), v.mrVti), F.strokeVolume(v.lvotD, v.lvotVti)) },
  arEroa: { label: { vi: 'EROA hở van ĐMC (PISA)', en: 'AR EROA (PISA)' }, unit: 'cm²', digits: 2, needs: ['arPisaR', 'arPisaVa', 'arVmax'], compute: (v) => F.eroaPisa(v.arPisaR, v.arPisaVa, v.arVmax) },
  arRvol: { label: { vi: 'Thể tích hở van ĐMC', en: 'AR regurgitant volume' }, unit: 'mL', digits: 0, needs: ['arPisaR', 'arPisaVa', 'arVmax', 'arVti'], compute: (v) => F.regurgitantVolume(F.eroaPisa(v.arPisaR, v.arPisaVa, v.arVmax), v.arVti) },
  arRf: { label: { vi: 'Phân suất hở van ĐMC', en: 'AR regurgitant fraction' }, unit: '%', digits: 0, needs: ['arPisaR', 'arPisaVa', 'arVmax', 'arVti', 'lvotD', 'lvotVti'], compute: (v) => F.aorticRf(F.regurgitantVolume(F.eroaPisa(v.arPisaR, v.arPisaVa, v.arVmax), v.arVti), F.strokeVolume(v.lvotD, v.lvotVti)) },
  trEroa: { label: { vi: 'EROA hở ba lá (PISA)', en: 'TR EROA (PISA)' }, unit: 'cm²', digits: 2, needs: ['trPisaR', 'trPisaVa', 'trVmax'], compute: (v) => F.eroaPisa(v.trPisaR, v.trPisaVa, v.trVmax) },
  trRvol: { label: { vi: 'Thể tích hở ba lá', en: 'TR regurgitant volume' }, unit: 'mL', digits: 0, needs: ['trPisaR', 'trPisaVa', 'trVmax', 'trVti'], compute: (v) => F.regurgitantVolume(F.eroaPisa(v.trPisaR, v.trPisaVa, v.trVmax), v.trVti) },
  tvAnnI: { label: { vi: 'Vòng van ba lá theo BSA', en: 'Indexed tricuspid annulus' }, unit: 'mm/m²', digits: 0, needs: ['tvAnn', 'height', 'weight'], compute: (v, c) => v.tvAnn / c.bsa(v.height, v.weight) },
  avMgDelta: { label: { vi: 'Chênh áp trung bình tăng so với nền', en: 'Mean gradient change from baseline' }, unit: 'mmHg', digits: 0, needs: ['avMg', 'avMgBase'], compute: (v) => v.avMg - v.avMgBase },
  dviDrop: { label: { vi: 'DVI giảm so với nền', en: 'DVI decrease from baseline' }, unit: '', digits: 2, needs: ['lvotVti', 'avVti', 'dviBase'], compute: (v) => v.dviBase - v.lvotVti / v.avVti },
  atEt: { label: { vi: 'AT/ET', en: 'AT/ET' }, unit: '', digits: 2, needs: ['avAt', 'avEt'], compute: (v) => (v.avAt < v.avEt ? v.avAt / v.avEt : NaN) },
  mvDvi: { label: { vi: 'DVI van hai lá (VTI van / VTI LVOT)', en: 'Mitral prosthesis DVI' }, unit: '', digits: 1, needs: ['mvProsVti', 'lvotVti'], compute: (v) => v.mvProsVti / v.lvotVti },
  mvEoa: { label: { vi: 'EOA van hai lá (liên tục)', en: 'Mitral prosthesis EOA' }, unit: 'cm²', digits: 1, needs: ['mvProsVti', 'lvotD', 'lvotVti'], compute: (v) => F.avaContinuity(v.lvotD, v.lvotVti, v.mvProsVti) },
  mvEoai: { label: { vi: 'EOAi van hai lá', en: 'Mitral prosthesis indexed EOA' }, unit: 'cm²/m²', digits: 2, needs: ['mvProsVti', 'lvotD', 'lvotVti', 'height', 'weight'], compute: (v, c) => F.avaContinuity(v.lvotD, v.lvotVti, v.mvProsVti) / c.bsa(v.height, v.weight) },
  lvotMax: { label: { vi: 'Chênh áp LVOT lớn nhất', en: 'Highest LVOT gradient' }, unit: 'mmHg', digits: 0, needs: ['lvotGradRest'], compute: (v) => Math.max(v.lvotGradRest, v.lvotGradProv ?? 0, v.lvotGradEx ?? 0) },
  hcmRisk: {
    label: { vi: 'HCM Risk-SCD 5 năm', en: '5-year HCM Risk-SCD' }, unit: '%', digits: 1, needs: ['maxWall', 'laDiam', 'lvotGradRest', 'age'],
    compute: (v, c) => (hcmRiskIssue(v) ? NaN : hcmRiskScd({ wall: v.maxWall, la: v.laDiam, grad: Math.max(v.lvotGradRest, v.lvotGradProv ?? 0), age: v.age, fh: c.signs.has('fhScd'), nsvt: c.signs.has('nsvt'), syncope: c.signs.has('syncope') })),
    issue: hcmRiskIssue,
  },
  wallMax: { label: { vi: 'Thành dày nhất (vách, thành sau)', en: 'Thicker of septum and posterior wall' }, unit: 'mm', digits: 0, needs: ['ivsd', 'pwd'], compute: (v) => Math.max(v.ivsd, v.pwd) },
  rwtAmy: { label: { vi: 'RWT theo (IVSd + PWd) / LVIDd', en: 'RWT by (IVSd + PWd)/LVIDd' }, unit: '', digits: 2, needs: ['ivsd', 'pwd', 'lvidd'], compute: (v) => (v.ivsd + v.pwd) / v.lvidd },
  sab: { label: { vi: 'Strain vách: mỏm / đáy', en: 'Septal apex-to-base strain ratio' }, unit: '', digits: 1, needs: ['sepApical', 'sepBasal'], compute: (v) => v.sepApical / v.sepBasal },
  iwt: { label: { vi: 'Điểm IWT (trên 10)', en: 'IWT score (out of 10)' }, unit: '', digits: 0, needs: ['ivsd', 'pwd', 'lvidd', 'e', 'eSeptal', 'eLateral', 'tapse', 'gls', 'sepApical', 'sepBasal'], compute: (v) => iwtScore({ rwt: (v.ivsd + v.pwd) / v.lvidd, ee: eOverE(v).average!, tapse: v.tapse, gls: v.gls, sab: v.sepApical / v.sepBasal }) },
  mvResp: { label: { vi: 'E hai lá giảm khi hít vào', en: 'Mitral E inspiratory fall' }, unit: '%', digits: 0, needs: ['mvEExp', 'mvEInsp'], compute: (v) => respChange(v.mvEExp, v.mvEExp - v.mvEInsp), issue: () => REVERSED },
  tvResp: { label: { vi: 'E ba lá tăng khi hít vào', en: 'Tricuspid E inspiratory rise' }, unit: '%', digits: 0, needs: ['tvEExp', 'tvEInsp'], compute: (v) => respChange(v.tvEExp, v.tvEInsp - v.tvEExp), issue: () => REVERSED },
  hvRatio: { label: { vi: 'TM gan: đảo ngược / sóng D', en: 'Hepatic vein expiratory reversal ratio' }, unit: '', digits: 2, needs: ['hvRev', 'hvD'], compute: (v) => v.hvRev / v.hvD },
  annRatio: { label: { vi: 'e′ vách / e′ bên', en: 'Medial/lateral e′ ratio' }, unit: '', digits: 2, needs: ['eSeptal', 'eLateral'], compute: (v) => v.eSeptal / v.eLateral },
  rvlv: { label: { vi: 'RV/LV đáy', en: 'RV/LV basal ratio' }, unit: '', digits: 2, needs: ['rvBasal', 'lvBasal'], compute: (v) => v.rvBasal / v.lvBasal },
  // --- Gắng sức
  hrTarget: { label: { vi: 'Nhịp đích (85% của 220 − tuổi)', en: 'Target heart rate (85% of 220 − age)' }, unit: 'l/ph', digits: 0, needs: ['age'], compute: (v) => 0.85 * maxHr(v.age) },
  hrPct: { label: { vi: 'Nhịp đỉnh so với nhịp tối đa theo tuổi', en: 'Percentage of age-predicted maximal heart rate' }, unit: '%', digits: 0, needs: ['hrPeak', 'age'], compute: (v) => (v.hrPeak / maxHr(v.age)) * 100 },
  hrr: { label: { vi: 'Nhịp đỉnh / nhịp nghỉ', en: 'Peak/rest heart rate ratio' }, unit: '', digits: 2, needs: ['hrPeak', 'hr'], compute: (v) => v.hrPeak / v.hr },
  sbpRise: { label: { vi: 'Huyết áp tâm thu thay đổi', en: 'Change in systolic BP' }, unit: 'mmHg', digits: 0, needs: ['sbpPeak', 'sbpRest'], compute: (v) => v.sbpPeak - v.sbpRest },
  lvefPeak: { label: { vi: 'LVEF lúc đỉnh', en: 'Peak LVEF' }, unit: '%', digits: 0, needs: ['edvPeak', 'esvPeak'], compute: (v) => (v.esvPeak < v.edvPeak ? F.ejectionFraction(v.edvPeak, v.esvPeak) : NaN) },
  lvefRise: { label: { vi: 'LVEF thay đổi khi gắng sức', en: 'Change in LVEF with stress' }, unit: '%', digits: 0, needs: ['edv', 'esv', 'edvPeak', 'esvPeak'], compute: (v) => (v.esvPeak < v.edvPeak ? F.ejectionFraction(v.edvPeak, v.esvPeak) - F.ejectionFraction(v.edv, v.esv) : NaN) },
  lvcr: { label: { vi: 'Dự trữ co bóp LV (tỉ số HATT/ESV đỉnh : nghỉ)', en: 'LV contractile reserve (SBP/ESV stress-to-rest ratio)' }, unit: '', digits: 2, needs: ['sbpRest', 'sbpPeak', 'esv', 'esvPeak'], compute: (v) => v.sbpPeak / v.esvPeak / (v.sbpRest / v.esv) },
  cfr: { label: { vi: 'Dự trữ vận tốc mạch vành (LAD)', en: 'Coronary flow velocity reserve (LAD)' }, unit: '', digits: 2, needs: ['cfvRest', 'cfvPeak'], compute: (v) => v.cfvPeak / v.cfvRest },
  svDse: { label: { vi: 'SV khi dobutamine', en: 'Stroke volume on dobutamine' }, unit: 'mL', digits: 0, needs: ['lvotD', 'dseLvotVti'], compute: (v) => F.strokeVolume(v.lvotD, v.dseLvotVti) },
  svRise: { label: { vi: 'SV tăng so với lúc nghỉ', en: 'Increase in stroke volume' }, unit: '%', digits: 0, needs: ['lvotVti', 'dseLvotVti'], compute: (v) => (v.dseLvotVti / v.lvotVti - 1) * 100 },
  dseAva: { label: { vi: 'AVA khi dobutamine', en: 'AVA on dobutamine' }, unit: 'cm²', digits: 2, needs: ['lvotD', 'dseLvotVti', 'dseAvVti'], compute: (v) => F.avaContinuity(v.lvotD, v.dseLvotVti, v.dseAvVti) },
  qRest: { label: { vi: 'Lưu lượng qua van lúc nghỉ', en: 'Resting transvalvular flow rate' }, unit: 'mL/s', digits: 0, needs: ['lvotD', 'lvotVti', 'avEt'], compute: (v) => flowRate(F.strokeVolume(v.lvotD, v.lvotVti), v.avEt) },
  qDse: { label: { vi: 'Lưu lượng qua van khi dobutamine', en: 'Transvalvular flow rate on dobutamine' }, unit: 'mL/s', digits: 0, needs: ['lvotD', 'dseLvotVti', 'dseEt'], compute: (v) => flowRate(F.strokeVolume(v.lvotD, v.dseLvotVti), v.dseEt) },
  avaProj: {
    label: { vi: 'AVA quy đổi về 250 mL/s', en: 'Projected AVA at 250 mL/s' }, unit: 'cm²', digits: 2, needs: ['lvotD', 'lvotVti', 'avVti', 'dseLvotVti', 'dseAvVti', 'avEt', 'dseEt'],
    compute: (v) => projectedAva(F.avaContinuity(v.lvotD, v.lvotVti, v.avVti), F.avaContinuity(v.lvotD, v.dseLvotVti, v.dseAvVti), flowRate(F.strokeVolume(v.lvotD, v.lvotVti), v.avEt), flowRate(F.strokeVolume(v.lvotD, v.dseLvotVti), v.dseEt)),
    issue: () => `Lưu lượng tăng dưới ${FLOW_RISE_MIN}%: không đủ để quy đổi.`,
  },
  exEe: { label: { vi: 'E/e′ trung bình khi gắng sức', en: 'Exercise average E/e′' }, unit: '', digits: 1, needs: ['exE', 'exESeptal', 'exELateral'], compute: (v) => (v.exE * 200) / (v.exESeptal + v.exELateral) },
  exEeSeptal: { label: { vi: 'E/e′ vách khi gắng sức', en: 'Exercise septal E/e′' }, unit: '', digits: 1, needs: ['exE', 'exESeptal'], compute: (v) => (v.exE * 100) / v.exESeptal },
  exSpap: { label: { vi: 'sPAP khi gắng sức', en: 'Exercise sPAP' }, unit: 'mmHg', digits: 0, needs: ['exTr', 'ivcD', 'ivcCollapse'], compute: (v) => F.rvsp(v.exTr, rapFromIvc(v.ivcD, v.ivcCollapse)!.value) },
  avMgRise: { label: { vi: 'Chênh áp trung bình van ĐMC tăng thêm', en: 'Increase in AV mean gradient' }, unit: 'mmHg', digits: 0, needs: ['avMg', 'exAvMg'], compute: (v) => v.exAvMg - v.avMg },
  // --- TEE
  laaMax: { label: { vi: 'Bề rộng lớn nhất của vùng đặt dụng cụ', en: 'Maximal landing zone width' }, unit: 'mm', digits: 0, needs: ['laaW0', 'laaW45', 'laaW90', 'laaW135'], compute: (v) => Math.max(v.laaW0, v.laaW45, v.laaW90, v.laaW135) },
  qpqs: { label: { vi: 'Qp/Qs', en: 'Qp/Qs' }, unit: '', digits: 1, needs: ['rvotD', 'rvotVti', 'lvotD', 'lvotVti'], compute: (v) => F.strokeVolume(v.rvotD, v.rvotVti) / F.strokeVolume(v.lvotD, v.lvotVti) },
  // --- Sung huyết tĩnh mạch
  portalPf: { label: { vi: 'Mức dao động tĩnh mạch cửa', en: 'Portal vein pulsatility fraction' }, unit: '%', digits: 0, needs: ['portalMax', 'portalMin'], compute: (v) => (v.portalMin <= v.portalMax ? ((v.portalMax - v.portalMin) / v.portalMax) * 100 : NaN) },
});

export type OutputId = keyof typeof OUTPUTS;

/** Kết quả nào hiện ở máy tính nào. */
export const CALC_OUTPUTS: Record<string, OutputId[]> = {
  bsa: ['bsa', 'bmi'],
  lv: ['lvef', 'lvedvi', 'lvesvi', 'lvmi', 'rwt', 'lvesdi'],
  diastolic: ['ea', 'eAvg', 'eeSeptal', 'eeLateral', 'eeAvg', 'spap', 'lavi'],
  rv: ['trGrad', 'rap', 'spap', 'tapsePasp', 'fac'],
  strain: ['glsDecline', 'apicalRatio'],
  aortic: ['sv', 'svi', 'co', 'ava', 'avai', 'dvi', 'avPeak'],
  ar: ['arEroa', 'arRvol', 'arRf'],
  ms: ['mva'],
  mitral: ['eroa', 'rvol', 'mrRf'],
  tr: ['trEroa', 'trRvol', 'tvAnnI'],
  prosthesis: ['dvi', 'ava', 'avai', 'avPeak', 'atEt', 'avMgDelta', 'dviDrop'],
  'prosthesis-mitral': ['mvDvi', 'mvEoa', 'mvEoai'],
  hcm: ['lvotMax', 'hcmRisk'],
  amyloid: ['wallMax', 'rwtAmy', 'eAvg', 'eeAvg', 'apicalRatio', 'sab', 'iwt'],
  constriction: ['hvRatio', 'annRatio', 'mvResp'],
  tamponade: ['mvResp', 'tvResp', 'rap'],
  ph: ['rvlv', 'tapsePasp', 'trGrad', 'rap', 'spap'],
  pe: ['rvlv', 'trGrad'],
  stress: ['hrTarget', 'hrPct', 'hrr', 'sbpRise'],
  reserve: ['lvef', 'lvefPeak', 'lvefRise', 'lvcr', 'cfr'],
  lflg: ['ava', 'svDse', 'svRise', 'dseAva', 'qRest', 'qDse', 'avaProj'],
  exdiastolic: ['exEe', 'exEeSeptal', 'exSpap'],
  exvalve: ['avMgRise', 'exSpap'],
  vexus: ['portalPf'],
  pda: [],
  kawasaki: [],
  laa: ['laaMax'],
  ias: [],
  asd: ['qpqs'],
  mvrepair: [],
  atheroma: [],
};

export interface Derived {
  get: (id: string) => number | undefined;
  missing: (id: OutputId) => InputId[];
  /** vì sao một kết quả đủ ô nhập mà vẫn không tính được */
  issue: (id: OutputId) => string | null;
  verdicts: {
    diastolic: Verdict;
    aortic: Verdict;
    geometry: Verdict | null;
    ph: Verdict;
    ppm: Verdict | null;
    ar: Verdict;
    ms: Verdict;
    mr: Verdict;
    tr: Verdict;
    diastolicAf: Verdict;
    prosAv: Verdict;
    prosMv: Verdict;
    hcm: Verdict;
    amyloid: Verdict;
    constriction: Verdict;
    tamponade: Verdict;
    pe: Verdict;
    stress: Verdict;
    lflg: Verdict;
    exdiastolic: Verdict;
    vexus: Verdict;
    pda: Verdict;
    kawasaki: Verdict;
    laa: Verdict;
    ias: Verdict;
    asd: Verdict;
    mvrepair: Verdict;
    atheroma: Verdict;
  };
}

/** Giá trị nằm ngoài khoảng chấp nhận bị loại khỏi phép tính (xem như chưa nhập). */
export function inputIssue(id: InputId, value: number | undefined): { level: 'error' | 'warn'; vi: string } | null {
  if (value === undefined) return null;
  const d = INPUT_BY_ID[id];
  const u = d.unit ? ` ${d.unit}` : '';
  if (!Number.isFinite(value) || value < d.min || value > d.max)
    return { level: 'error', vi: `Ngoài khoảng ${d.min}–${d.max}${u}. Kiểm tra số hoặc đơn vị; giá trị này không được đưa vào phép tính.` };
  if (d.usual && (value < d.usual[0] || value > d.usual[1])) return { level: 'warn', vi: `Ít gặp (thường ${d.usual[0]}–${d.usual[1]}${u}). Đo lại nếu nghi ngờ.` };
  return null;
}

export function derive(raw: Values, sex: Sex, opts: { bsa: BsaMethod; diastolic: '2025' | '2016'; signs: readonly SignId[]; prosthesisAv?: string; mvRepair?: MvRepair }): Derived {
  const v: Values = {};
  for (const k of Object.keys(raw) as InputId[]) if (raw[k] !== undefined && inputIssue(k, raw[k])?.level !== 'error') v[k] = raw[k];
  if (v.edv !== undefined && v.esv !== undefined && v.esv >= v.edv) delete v.esv;
  if (v.edvPeak !== undefined && v.esvPeak !== undefined && v.esvPeak >= v.edvPeak) delete v.esvPeak;
  if (v.rvEda !== undefined && v.rvEsa !== undefined && v.rvEsa >= v.rvEda) delete v.rvEsa;
  const signs: ReadonlySet<SignId> = new Set(opts.signs);
  const ctx = { bsa: opts.bsa === 'dubois' ? F.bsaDuBois : F.bsaMosteller, signs };
  const missing = (id: OutputId) => OUTPUTS[id].needs.filter((n) => v[n] === undefined);
  const cache = new Map<string, number | undefined>();
  const get = (id: string): number | undefined => {
    if (id in OUTPUTS) {
      if (!cache.has(id)) {
        const o: OutputDef = OUTPUTS[id as OutputId];
        const r = missing(id as OutputId).length ? NaN : o.compute(v as Required<Values>, ctx);
        cache.set(id, Number.isFinite(r) ? r : undefined);
      }
      return cache.get(id);
    }
    return v[id as InputId];
  };
  const dInput = {
    e: v.e, a: v.a, eSeptal: v.eSeptal, eLateral: v.eLateral, trVmax: v.trVmax, lavi: get('lavi'), laStrain: v.laStrain, pvSD: v.pvSD, ivrt: v.ivrt, lvef: get('lvef'), pasp: get('spap'),
  };
  const ef = get('lvef');
  return {
    get, missing,
    issue: (id) => (missing(id).length ? null : (OUTPUTS[id] as OutputDef).issue?.(v as Required<Values>) ?? null),
    verdicts: {
      diastolic: opts.diastolic === '2025' ? diastolic2025(dInput) : diastolic2016(dInput, ef !== undefined && ef < 50),
      diastolicAf: diastolicAf({ e: v.e, eSeptal: v.eSeptal, trVmax: v.trVmax, pasp: get('spap'), dt: v.eDt, laStrain: v.laStrain, pvSD: v.pvSD, bmi: get('bmi') }),
      aortic: gradeAorticStenosis({ vmax: v.avVmax, meanGrad: v.avMg, ava: get('ava'), bsa: get('bsa'), svi: get('svi'), lvef: ef }),
      geometry: lvGeometry(get('lvmi'), get('rwt'), sex),
      ph: readPh(get, signs),
      ppm: aorticPpm(get('avai'), get('bmi')),
      ar: gradeRegurgitation('ar', get),
      mr: gradeRegurgitation('mr', get),
      tr: gradeRegurgitation('tr', get),
      ms: gradeMitralStenosis({ planimetry: v.mvaPlan, pht: get('mva'), meanGrad: v.mvMg, hr: v.hr }),
      prosAv: readAorticProsthesis({ vmax: v.avVmax, dvi: get('dvi'), at: v.avAt, atEt: get('atEt'), iEoa: get('avai'), bmi: get('bmi'), mg: v.avMg, mgBase: v.avMgBase, dviBase: v.dviBase, transcatheter: opts.prosthesisAv === 'transcatheter' }),
      prosMv: readMitralProsthesis({ e: v.e, meanGrad: v.mvMg, dvi: get('mvDvi'), pht: v.mvPht }),
      hcm: readHcm(get, signs),
      amyloid: readAmyloid(get, signs),
      constriction: readConstriction(get, signs),
      tamponade: readTamponade(get, signs),
      pe: readPe(get, signs),
      stress: readHeartRate(get),
      lflg: readLflg(get),
      exdiastolic: readExDiastolic(get),
      vexus: readVexus(get, signs),
      pda: readPda(get, signs),
      kawasaki: readKawasaki(get),
      laa: readLaa(get),
      ias: readBubble(get, signs),
      asd: readAsd(get, signs),
      mvrepair: readMvRepair(get, opts.mvRepair),
      atheroma: readAtheroma(get, signs),
    },
  };
}
