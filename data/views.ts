/**
 * Khai báo mặt cắt. Thêm một mặt cắt = thêm một phần tử; 3D, 2D, nhãn và Command Palette tự cập nhật.
 * Toạ độ: xem đầu file lib/echo-engine/heartModel.ts.
 */
import type { FlowScenario } from '@/lib/echo-engine/flow';
import type { HeartVariant } from '@/lib/echo-engine/heartModel';
import { teePlane, type PlaneSpec } from '@/lib/echo-engine/scanPlane';

export type ViewWindow = 'parasternal' | 'apical' | 'subcostal' | 'suprasternal' | 'tee';

export interface ViewDef {
  id: string;
  abbr: string;
  name: { vi: string; en: string };
  window: ViewWindow;
  plane: PlaneSpec;
  nearField?: 'chest' | 'liver' | 'esophagus';
  /** cách lấy mặt cắt */
  probe: string;
  /** cấu trúc phải thấy — tiêu chí "đạt" */
  mustSee: string[];
  /** dùng để đo gì */
  measures: string[];
  /** phổ Doppler thường lấy ở mặt cắt này */
  spectral?: SpectralId[];
}

export type SpectralId = 'pw-mitral' | 'tdi-septal' | 'tdi-lateral' | 'pw-lvot' | 'cw-av' | 'cw-tr' | 'tdi-rv'
  | 'cw-ar' | 'cw-mitral' | 'cw-mr' | 'pw-pv' | 'pw-dao' | 'pw-hv'
  | 'cw-lvot-dyn' | 'pw-rvot' | 'cw-pr' | 'pw-tricuspid'
  | 'pw-portal' | 'pw-renal' | 'cw-pda';

export const VIEWS = [
  {
    id: 'plax', abbr: 'PLAX', name: { vi: 'Cạnh ức trục dọc', en: 'Parasternal long axis' }, window: 'parasternal',
    plane: { probe: [-5.55, 3.2, 1.0], target: [0, 0, 0.7], right: [0, 0, -1], sectorDeg: 84, depth: 14 },
    probe: 'Khoang liên sườn 3–4 bờ trái xương ức, chỉ điểm hướng vai phải (≈ 10–11 giờ). Chỉnh để trục LV nằm ngang.',
    mustSee: ['Van hai lá và van ĐMC cùng mở–đóng', 'Vách và thành dưới bên song song', 'Không thấy mỏm thật'],
    measures: ['IVSd, LVIDd, PWd, LVIDs', 'Đường kính LVOT, gốc ĐMC', 'LA trước–sau'],
  },
  {
    id: 'psax-av', abbr: 'PSAX – AV', name: { vi: 'Cạnh ức trục ngắn ngang van ĐMC', en: 'Parasternal short axis, aortic level' }, window: 'parasternal',
    plane: { probe: [-3.1, 6.1, -1.1], target: [-1.3, 0.6, -1.25], right: [0.94, 0.3, -0.46], sectorDeg: 88, depth: 13 },
    probe: 'Từ PLAX xoay 90° theo chiều kim đồng hồ (chỉ điểm về vai trái), ngửa đầu dò về phía đáy tim.',
    mustSee: ['Ba lá van ĐMC (dấu chữ Y khi đóng)', 'Van ba lá, RVOT, van ĐMP ôm quanh gốc ĐMC'],
    measures: ['Hình thái van ĐMC', 'TR Vmax, PR', 'RVOT AT'],
    spectral: ['cw-tr'],
  },
  {
    id: 'psax-mv', abbr: 'PSAX – MV', name: { vi: 'Cạnh ức trục ngắn ngang van hai lá', en: 'Parasternal short axis, mitral level' }, window: 'parasternal',
    plane: { probe: [-2.1, 5.8, 1.6], target: [0, 0, 1.6], right: [1, 0, 0], sectorDeg: 84, depth: 13 },
    probe: 'Từ mức van ĐMC, ngả đầu dò dần về phía mỏm tới khi thấy hai lá van mở kiểu "miệng cá".',
    mustSee: ['Hai lá van cắt ngang, cân đối', 'LV tròn'],
    measures: ['MVA planimetry (hẹp hai lá)', 'Vận động vùng đáy'],
  },
  {
    id: 'psax-pm', abbr: 'PSAX – PM', name: { vi: 'Cạnh ức trục ngắn ngang cơ nhú', en: 'Parasternal short axis, papillary level' }, window: 'parasternal',
    plane: { probe: [-2.1, 5.8, 4.3], target: [0, 0, 4.3], right: [1, 0, 0], sectorDeg: 84, depth: 12.5 },
    probe: 'Tiếp tục ngả về mỏm; giữ LV tròn đều, hai cơ nhú ở khoảng 4 giờ và 8 giờ.',
    mustSee: ['LV tròn, không bầu dục', 'Hai cơ nhú cân đối', 'RV hình liềm'],
    measures: ['Vận động vùng giữa', 'Chỉ số lệch tâm (dấu chữ D)'],
  },
  {
    id: 'a4c', abbr: 'A4C', name: { vi: 'Mỏm 4 buồng', en: 'Apical four-chamber' }, window: 'apical',
    plane: { probe: [-0.35, -0.15, 10.1], target: [-0.35, -0.95, -1.5], right: [0.87, 0.5, 0], sectorDeg: 80, depth: 16.5 },
    probe: 'Ngay mỏm tim, chỉ điểm về bên trái bệnh nhân (≈ 3 giờ). Dịch ra ngoài/xuống một khoang liên sườn nếu mỏm tròn và co bóp quá mạnh.',
    mustSee: ['Mỏm thật (mỏng, gần như bất động)', 'Vách thẳng đứng giữa màn hình', 'Hai van nhĩ–thất cùng mở'],
    measures: ['LVEF Simpson', 'E/A, e′ vách & bên', 'TAPSE, S′, FAC, TR Vmax'],
    spectral: ['pw-mitral', 'tdi-septal', 'tdi-lateral', 'cw-tr', 'tdi-rv'],
  },
  {
    id: 'a5c', abbr: 'A5C', name: { vi: 'Mỏm 5 buồng', en: 'Apical five-chamber' }, window: 'apical',
    plane: { probe: [0, 0, 9.7], target: [-0.3, 0.62, -0.75], right: [1, -0.12, 0], sectorDeg: 78, depth: 16 },
    probe: 'Từ A4C ngửa nhẹ đầu dò ra trước cho tới khi LVOT và van ĐMC xuất hiện ở giữa.',
    mustSee: ['LVOT và van ĐMC', 'Chùm Doppler song song dòng tống máu'],
    measures: ['VTI LVOT', 'AV Vmax, chênh áp trung bình, VTI AV'],
    spectral: ['pw-lvot', 'cw-av'],
  },
  {
    id: 'a2c', abbr: 'A2C', name: { vi: 'Mỏm 2 buồng', en: 'Apical two-chamber' }, window: 'apical',
    plane: { probe: [0.1, 0, 9.9], target: [0.85, 0, 0], right: [0.3, 0.95, 0], sectorDeg: 74, depth: 16 },
    probe: 'Từ A4C xoay ngược chiều kim đồng hồ ≈ 60°. Không được thấy RV.',
    mustSee: ['Chỉ LV và LA', 'Thành trước (phải màn hình) và thành dưới (trái)', 'Chiều dài LV chênh A4C < 10%'],
    measures: ['LVEF Simpson biplane', 'LAVI biplane', 'GLS'],
    spectral: ['pw-mitral'],
  },
  {
    id: 'a3c', abbr: 'A3C / APLAX', name: { vi: 'Mỏm 3 buồng (trục dọc mỏm)', en: 'Apical long axis' }, window: 'apical',
    plane: { probe: [0, 0, 9.7], target: [-0.1, 0.05, 0], right: [-0.87, 0.5, 0], sectorDeg: 74, depth: 16 },
    probe: 'Từ A2C xoay tiếp ngược chiều kim đồng hồ ≈ 60° tới khi LVOT và van ĐMC xuất hiện bên phải màn hình.',
    mustSee: ['Van hai lá, LVOT và van ĐMC cùng lúc', 'Thành dưới bên và vách trước'],
    measures: ['Mốc đóng van ĐMC (AVC) cho GLS', 'VTI LVOT, AV Vmax', 'Chênh áp LVOT (HCM)'],
    spectral: ['pw-lvot', 'cw-av'],
  },
  {
    id: 'sc-4c', abbr: 'SC 4C', name: { vi: 'Dưới sườn 4 buồng', en: 'Subcostal four-chamber' }, window: 'subcostal', nearField: 'liver',
    plane: { probe: [-7.0, -5.1, 6.4], target: [0.5, -0.85, 0.4], right: [0.4, 0.2, 1], sectorDeg: 80, depth: 16.5 },
    probe: 'Dưới mũi ức, đầu dò gần như áp sát bụng, chỉ điểm 3 giờ; nhờ bệnh nhân co gối và hít vào giữ hơi.',
    mustSee: ['Gan ở trường gần', 'Thành tự do RV vuông góc chùm tia', 'Vách liên nhĩ'],
    measures: ['Bề dày thành RV', 'Tràn dịch màng ngoài tim', 'Lỗ thông liên nhĩ'],
  },
  {
    id: 'sc-ivc', abbr: 'SC IVC', name: { vi: 'Dưới sườn – tĩnh mạch chủ dưới', en: 'Subcostal IVC' }, window: 'subcostal', nearField: 'liver',
    plane: { probe: [-4.5, -7.4, 6.6], target: [-4.35, -5.6, -1.5], right: [0, 1, -0.2], sectorDeg: 84, depth: 14.5 },
    probe: 'Từ SC 4C xoay ngược chiều kim đồng hồ 90° (chỉ điểm 12 giờ), bám theo RA xuống IVC.',
    mustSee: ['IVC đổ vào RA', 'Thành IVC sắc nét, song song'],
    measures: ['Đường kính IVC cuối thì thở ra, 0,5–3,0 cm từ lỗ RA', '% xẹp khi hít nhanh (sniff)'],
  },
  {
    id: 'ductal', abbr: 'Trục ống ĐM', name: { vi: 'Cạnh ức trái cao, trục ống động mạch', en: 'High left parasternal ductal view' }, window: 'parasternal',
    plane: { probe: [-2.1, 5.2, -0.75], target: [1.6, 0.35, -6.3], right: [0.72, 0.1, 0.55], sectorDeg: 84, depth: 12.5 },
    probe: 'Cạnh ức trái cao dưới xương đòn, mặt phẳng gần đứng dọc; xoay nhẹ ngược chiều kim đồng hồ tới khi thấy thân ĐMP nối với ĐMC xuống.',
    mustSee: ['Van và thân ĐMP', 'ĐMC xuống phía sau', 'Ống động mạch giữa hai mạch, tách khỏi LPA'],
    measures: ['Đường kính nhỏ nhất của ống trên 2D', 'Chiều và hình dạng phổ qua ống'],
  },
  {
    id: 'ssn', abbr: 'SSN', name: { vi: 'Hõm ức – quai ĐMC', en: 'Suprasternal notch' }, window: 'suprasternal',
    plane: { probe: [0.3, 1.2, -14.9], target: [1.0, -0.2, -6], right: [0.76, -0.62, 0.1], sectorDeg: 88, depth: 12 },
    probe: 'Hõm trên ức, cổ ngửa, chỉ điểm ≈ 1 giờ hướng tai trái.',
    mustSee: ['Quai ĐMC và 3 nhánh', 'ĐMC xuống', 'RPA cắt ngang dưới quai'],
    measures: ['Đảo ngược dòng tâm trương ĐMC xuống (AR)', 'Hẹp eo ĐMC'],
  },
] as const satisfies readonly ViewDef[];

export type ViewId = (typeof VIEWS)[number]['id'];

export const VIEW_BY_ID = Object.fromEntries(VIEWS.map((x) => [x.id, x])) as unknown as Record<ViewId, ViewDef>;

/** TEE: đầu dò đặt trong thực quản/dạ dày; thanh trượt omniplane xoay mặt phẳng quanh chùm tia trung tâm. */
export interface TeeStation {
  id: string;
  abbr: string;
  name: { vi: string; en: string };
  /** góc của ảnh minh hoạ và khoảng góc theo ASE/SCA 2013 */
  angle: number;
  range: [number, number];
  plane: PlaneSpec;
  level: 'ME' | 'TG' | 'UE';
  /** đi tới mặt cắt này từ mặt cắt trước */
  how: string;
  shows: string;
  /** tình huống bệnh xem được ở đúng mặt cắt này */
  cases?: { label: string; variant: HeartVariant; color?: FlowScenario }[];
}

const VEG_MV = { label: 'Sùi van hai lá', variant: { vegetation: 'mitral' } } as const;
const FLAIL = { label: 'P2 đứt dây chằng', variant: { flail: 1 }, color: 'mr-ant' } as const;
const DISS_A = { label: 'Bóc tách type A', variant: { dissection: 'A' } } as const;
const DISS_B = { label: 'Bóc tách type B', variant: { dissection: 'B' } } as const;
const LAA_CLOT = { label: 'Huyết khối tiểu nhĩ', variant: { laaThrombus: true } } as const;

/** Thứ tự là thứ tự quét của ASE/SCA 2013: mỗi mặt cắt đi tiếp từ mặt cắt đứng trước. */
export const TEE_STATIONS: TeeStation[] = [
  {
    id: 'me-5c', abbr: 'ME 5C', name: { vi: 'Giữa thực quản 5 buồng', en: 'Mid-esophageal five-chamber' }, angle: 0, range: [0, 10], level: 'ME',
    plane: { probe: [0.3, -1.9, -4.9], target: [-0.72, 0.41, 2.98], right: [0.58, -0.76, 0.3], sectorDeg: 90, depth: 15, omniplane: 0 },
    how: 'Đưa đầu dò vào khoảng 30 cm, tới khi thấy van ĐMC và LVOT.',
    shows: 'LVOT, van ĐMC, A2–A1 và P1–P2. Mỏm tim thường không phải mỏm thật.',
  },
  {
    id: 'me-4c', abbr: 'ME 4C', name: { vi: 'Giữa thực quản 4 buồng', en: 'Mid-esophageal four-chamber' }, angle: 0, range: [0, 10], level: 'ME',
    plane: { probe: [0.2, -1.9, -5], target: [-1.48, -0.36, 3.01], right: [0.94, 0.33, 0.13], sectorDeg: 90, depth: 15, omniplane: 0 },
    how: 'Đưa sâu thêm tới 30–35 cm, ngửa đầu dò nhẹ; xoay 10–20° nếu còn thấy LVOT.',
    shows: 'Bốn buồng, A3–A2 và P2–P1, van ba lá, thành dưới vách và trước bên.',
    cases: [VEG_MV, { label: FLAIL.label, variant: FLAIL.variant }],
  },
  {
    id: 'me-comm', abbr: 'ME MC', name: { vi: 'Giữa thực quản mép van hai lá', en: 'Mid-esophageal mitral commissural' }, angle: 60, range: [50, 70], level: 'ME',
    plane: { probe: [1, -2.6, -4.4], target: [0.37, -0.08, 2.98], right: [0.19, 0.93, -0.3], sectorDeg: 86, depth: 14, omniplane: 60 },
    how: 'Giữ nguyên độ sâu, xoay góc tới 50–70°.',
    shows: 'P3 – A2 – P1 từ trái sang phải. Quay đầu dò sang trái để theo lá sau, sang phải để theo lá trước.',
    cases: [VEG_MV],
  },
  {
    id: 'me-2c', abbr: 'ME 2C', name: { vi: 'Giữa thực quản 2 buồng', en: 'Mid-esophageal two-chamber' }, angle: 90, range: [80, 100], level: 'ME',
    plane: teePlane([1.8, -2.7, -3.6], [0, 0.3, 4], 90, 88, 15),
    how: 'Xoay tiếp tới 80–100°.',
    shows: 'Thành trước và thành dưới, P3 và A3–A2–A1, xoang vành cắt ngang.',
  },
  {
    id: 'me-lax', abbr: 'ME LAX', name: { vi: 'Giữa thực quản trục dọc', en: 'Mid-esophageal long axis' }, angle: 130, range: [120, 140], level: 'ME',
    plane: { probe: [2.5, -2, -4.1], target: [0.2, 0.15, 2.38], right: [-0.78, 0.45, -0.43], sectorDeg: 88, depth: 14, omniplane: 130 },
    how: 'Xoay tiếp tới 120–140°.',
    shows: 'P2–A2, LVOT, van ĐMC, thành dưới bên và trước vách. Mặt cắt chính để đọc cơ chế hở hai lá và SAM.',
    cases: [FLAIL, VEG_MV],
  },
  {
    id: 'me-avlax', abbr: 'ME AV LAX', name: { vi: 'Giữa thực quản trục dọc van ĐMC', en: 'Mid-esophageal AV long axis' }, angle: 130, range: [120, 140], level: 'ME',
    plane: teePlane([1.4, -3.3, -3.4], [-1.2, 0.9, -1.4], 130, 84, 9),
    how: 'Rút nhẹ đầu dò, giữ góc, giảm độ sâu ảnh.',
    shows: 'Vòng van, xoang Valsalva, chỗ nối xoang–ống; dòng hở van ĐMC.',
    cases: [{ label: 'Sùi van ĐMC', variant: { vegetation: 'aortic' }, color: 'ar' }, DISS_A],
  },
  {
    id: 'me-aolax', abbr: 'ME Asc Ao LAX', name: { vi: 'Giữa thực quản trục dọc ĐMC lên', en: 'Mid-esophageal ascending aorta long axis' }, angle: 100, range: [90, 110], level: 'ME',
    plane: teePlane([0.7, -2.4, -6.4], [-1.6, 2.1, -5.6], 100, 84, 9),
    how: 'Rút tiếp đầu dò, xoay lùi về 90–110°.',
    shows: 'ĐMC lên đoạn gần, nhánh phải ĐMP cắt ngang ở phía sau.',
    cases: [DISS_A],
  },
  {
    id: 'me-aosax', abbr: 'ME Asc Ao SAX', name: { vi: 'Giữa thực quản trục ngắn ĐMC lên', en: 'Mid-esophageal ascending aorta short axis' }, angle: 10, range: [0, 30], level: 'ME',
    plane: teePlane([0.7, -2.4, -6.6], [-0.9, 1.6, -5.4], 10, 88, 9),
    how: 'Xoay lùi về 0–30°.',
    shows: 'ĐMC lên và SVC cắt ngang, thân và nhánh phải ĐMP. Nhánh trái thường bị phế quản che.',
    cases: [DISS_A],
  },
  {
    id: 'me-rpv', abbr: 'ME RPV', name: { vi: 'Giữa thực quản tĩnh mạch phổi phải', en: 'Mid-esophageal right pulmonary vein' }, angle: 10, range: [0, 30], level: 'ME',
    plane: teePlane([1.0, -3.0, -4.0], [-2.0, -3.0, -4.5], 10, 88, 8),
    how: 'Đưa đầu dò sâu lại một chút, quay sang phải.',
    shows: 'Tĩnh mạch phổi phải trên thường song song với chùm tia: đo được Doppler. Mô hình chỉ vẽ một tĩnh mạch mỗi bên.',
  },
  {
    id: 'me-avsax', abbr: 'ME AV SAX', name: { vi: 'Giữa thực quản trục ngắn van ĐMC', en: 'Mid-esophageal AV short axis' }, angle: 45, range: [25, 45], level: 'ME',
    plane: { probe: [0.6, -3.6, -2.3], target: [-1.35, 0.9, -1.2], right: [0.9, 0.4, 0], sectorDeg: 86, depth: 10, omniplane: 45 },
    how: 'Quay về giữa ĐMC, đưa sâu hơn, xoay tới 25–45°.',
    shows: 'Ba lá van ĐMC: số lá, vôi, diện tích đo trực tiếp. Phần cao của vách liên nhĩ, nơi hay thấy PFO.',
  },
  {
    id: 'me-rvio', abbr: 'ME RV in-out', name: { vi: 'Giữa thực quản đường vào–ra thất phải', en: 'Mid-esophageal RV inflow-outflow' }, angle: 60, range: [50, 70], level: 'ME',
    plane: { probe: [-0.8, -3.4, -3.6], target: [-2, 1.4, -0.4], right: [0.72, 0.5, -0.49], sectorDeg: 96, depth: 11, omniplane: 60 },
    how: 'Đưa sâu nhẹ, xoay tới 50–70° cho tới khi thấy RVOT và van ĐMP.',
    shows: 'Van ba lá bên trái, RVOT và van ĐMP bên phải, thành tự do RV.',
  },
  {
    id: 'me-tvbic', abbr: 'ME mod bicaval TV', name: { vi: 'Hai tĩnh mạch chủ cải biên, nhìn van ba lá', en: 'Mid-esophageal modified bicaval tricuspid' }, angle: 60, range: [50, 70], level: 'ME',
    plane: teePlane([1.6, -2.9, -3.2], [-4.25, -1.9, 0.4], 60, 88, 12),
    how: 'Giữ góc 50–70°, quay đầu dò sang phải tới khi van ba lá ở giữa ảnh.',
    shows: 'Dòng hở ba lá lệch về vách, thường song song với chùm tia: đo TR Vmax ở đây.',
  },
  {
    id: 'me-bicaval', abbr: 'ME bicaval', name: { vi: 'Giữa thực quản hai tĩnh mạch chủ', en: 'Mid-esophageal bicaval' }, angle: 100, range: [90, 110], level: 'ME',
    plane: { probe: [2.9, -2.4, -2.5], target: [-4.1, -1.6, -2.4], right: [0, 0.35, -1], sectorDeg: 88, depth: 11, omniplane: 100 },
    how: 'Xoay tới 90–110°, quay đầu dò sang phải.',
    shows: 'Vách liên nhĩ, SVC, IVC: tìm PFO và thông liên nhĩ, chọc vách, đặt ống thông.',
    cases: [{ label: 'Thông liên nhĩ', variant: { asd: 0.9 }, color: 'asd' }],
  },
  {
    id: 'me-lpv', abbr: 'ME LPV', name: { vi: 'Giữa thực quản tĩnh mạch phổi trái', en: 'Mid-esophageal left pulmonary vein' }, angle: 95, range: [90, 110], level: 'ME',
    plane: teePlane([0.2, -2.3, -3.0], [4.4, -0.3, -4.55], 95, 88, 8),
    how: 'Giữ góc 90–110°, quay đầu dò sang trái qua hết nhĩ trái. Quay sang phải thì gặp tĩnh mạch phổi phải.',
    shows: 'Tĩnh mạch phổi trái trên song song với chùm tia: đo S, D và tìm đảo ngược tâm thu. Mô hình chỉ vẽ một tĩnh mạch mỗi bên.',
  },
  {
    id: 'me-laa', abbr: 'ME LAA', name: { vi: 'Giữa thực quản tiểu nhĩ trái', en: 'Mid-esophageal left atrial appendage' }, angle: 100, range: [90, 110], level: 'ME',
    plane: teePlane([0.6, -3.2, -3.6], [2.7, 1.1, -2.8], 100, 88, 8),
    how: 'Từ tĩnh mạch phổi trái quay nhẹ sang phải, gập đầu dò ra trước. Sau đó quét góc lùi từ 90° về 0°.',
    shows: 'Tiểu nhĩ trái và các thuỳ. Đo vận tốc đổ ra bằng Doppler xung.',
    cases: [LAA_CLOT],
  },
  {
    id: 'tg-basal', abbr: 'TG basal SAX', name: { vi: 'Xuyên dạ dày trục ngắn đáy', en: 'Transgastric basal short axis' }, angle: 10, range: [0, 20], level: 'TG',
    plane: teePlane([-0.4, -5.0, 1.7], [0.1, 0, 1.0], 10, 88, 11),
    how: 'Thả thẳng đầu dò, đưa vào dạ dày, gập ra trước.',
    shows: 'Van hai lá hình miệng cá: lá trước bên trái ảnh, lá sau bên phải, mép trong ở gần đầu dò.',
  },
  {
    id: 'tg-sax', abbr: 'TG mid SAX', name: { vi: 'Xuyên dạ dày trục ngắn giữa thất', en: 'Transgastric midpapillary short axis' }, angle: 0, range: [0, 20], level: 'TG',
    plane: { probe: [-0.4, -4.9, 4.2], target: [-0.3, 0, 4.2], right: [1, 0, 0], sectorDeg: 88, depth: 11, omniplane: 0 },
    how: 'Bớt gập, hoặc đưa sâu thêm một chút.',
    shows: 'Vận động vùng của cả ba nhánh vành trong một ảnh: mặt cắt theo dõi chính trong mổ.',
  },
  {
    id: 'tg-apical', abbr: 'TG apical SAX', name: { vi: 'Xuyên dạ dày trục ngắn mỏm', en: 'Transgastric apical short axis' }, angle: 0, range: [0, 20], level: 'TG',
    plane: teePlane([-0.4, -4.8, 6.2], [-0.2, 0, 6.4], 0, 88, 10),
    how: 'Đưa sâu thêm, vẫn áp vào thành dạ dày.',
    shows: 'Bốn vùng mỏm, mỏm thất phải.',
  },
  {
    id: 'tg-rvb', abbr: 'TG RV basal', name: { vi: 'Xuyên dạ dày đáy thất phải', en: 'Transgastric RV basal' }, angle: 0, range: [0, 20], level: 'TG',
    plane: teePlane([-1.6, -5.4, 1.8], [-3.6, 0.2, 1.1], 0, 88, 11),
    how: 'Từ trục ngắn đáy, quay đầu dò sang phải.',
    shows: 'Van ba lá cắt ngang, RVOT.',
  },
  {
    id: 'tg-rvio', abbr: 'TG RV in-out', name: { vi: 'Xuyên dạ dày đường vào–ra thất phải', en: 'Transgastric RV inflow-outflow' }, angle: 10, range: [0, 20], level: 'TG',
    plane: teePlane([-2.0, -5.4, 4.0], [-2.4, 1.6, -0.2], 10, 88, 13),
    how: 'Giữ đầu dò quay sang phải, đưa sâu thêm, gập và nghiêng phải.',
    shows: 'Van ba lá, RVOT và van ĐMP; đo Doppler van ĐMP.',
  },
  {
    id: 'tg-5c', abbr: 'Deep TG 5C', name: { vi: 'Xuyên dạ dày sâu 5 buồng', en: 'Deep transgastric five-chamber' }, angle: 0, range: [0, 20], level: 'TG',
    plane: teePlane([0.4, -3.8, 8.6], [-0.9, 0.3, 0.6], 0, 84, 15),
    how: 'Đưa đầu dò sâu tới mỏm tim, gập ra trước, thường nghiêng trái.',
    shows: 'LVOT và van ĐMC song song với chùm tia: đo VTI LVOT và chênh áp van ĐMC ở đây.',
  },
  {
    id: 'tg-2c', abbr: 'TG 2C', name: { vi: 'Xuyên dạ dày 2 buồng', en: 'Transgastric two-chamber' }, angle: 100, range: [90, 110], level: 'TG',
    plane: teePlane([-0.4, -4.9, 4.2], [0.1, 0, 2.6], 100, 88, 12),
    how: 'Quay về trục ngắn giữa thất, xoay tới 90–110°.',
    shows: 'Thành dưới gần đầu dò, thành trước ở xa; bộ máy dưới van hai lá.',
  },
  {
    id: 'tg-rvi', abbr: 'TG RV inflow', name: { vi: 'Xuyên dạ dày đường vào thất phải', en: 'Transgastric RV inflow' }, angle: 100, range: [90, 110], level: 'TG',
    plane: teePlane([-1.8, -5.2, 3.0], [-4.0, -0.8, 1.8], 100, 88, 12),
    how: 'Giữ góc, quay đầu dò sang phải.',
    shows: 'RA, van ba lá và bộ máy dưới van, thành dưới RV.',
  },
  {
    id: 'tg-lax', abbr: 'TG LAX', name: { vi: 'Xuyên dạ dày trục dọc', en: 'Transgastric long axis' }, angle: 130, range: [120, 140], level: 'TG',
    plane: teePlane([-0.4, -4.9, 4.2], [-0.2, 0.3, 1.6], 130, 88, 13),
    how: 'Quay về hai buồng, xoay tới 120–140°.',
    shows: 'LVOT và van ĐMC: cửa sổ Doppler thứ hai khi mặt cắt sâu không thẳng dòng.',
  },
  {
    id: 'dao-sax', abbr: 'Desc Ao SAX', name: { vi: 'ĐMC xuống trục ngắn', en: 'Descending aorta short axis' }, angle: 0, range: [0, 10], level: 'ME',
    plane: teePlane([1.8, -3.6, -3.6], [4.0, -3.0, -3.4], 0, 88, 6),
    how: 'Về 0°, quay đầu dò sang trái ra sau, giảm độ sâu ảnh; rồi rút dần từ cơ hoành lên quai.',
    shows: 'Thành và lòng ĐMC xuống: vạt bóc tách, mảng xơ vữa. Ghi khoảng cách từ cung răng.',
    cases: [DISS_B],
  },
  {
    id: 'dao-lax', abbr: 'Desc Ao LAX', name: { vi: 'ĐMC xuống trục dọc', en: 'Descending aorta long axis' }, angle: 95, range: [90, 100], level: 'ME',
    plane: teePlane([1.8, -3.6, -3.6], [4.0, -3.0, -3.4], 95, 88, 6),
    how: 'Giữ đầu dò, xoay tới 90–100°.',
    shows: 'Chiều dài vạt bóc tách; dòng tâm trương đảo ngược khi hở van ĐMC nặng.',
    cases: [DISS_B],
  },
  {
    id: 'ue-lax', abbr: 'UE arch LAX', name: { vi: 'Thực quản trên, quai ĐMC trục dọc', en: 'Upper esophageal aortic arch long axis' }, angle: 0, range: [0, 10], level: 'UE',
    plane: teePlane([0.3, -1.6, -9.9], [1.5, 0, -9.7], 0, 90, 7),
    how: 'Rút theo ĐMC xuống tới khi lòng mạch kéo dài ra, quay nhẹ sang phải.',
    shows: 'Quai ĐMC đoạn giữa và xa: mảng xơ vữa, vạt bóc tách.',
    cases: [DISS_B],
  },
  {
    id: 'ue-sax', abbr: 'UE arch SAX', name: { vi: 'Thực quản trên, quai ĐMC trục ngắn', en: 'Upper esophageal aortic arch short axis' }, angle: 80, range: [70, 90], level: 'UE',
    plane: teePlane([0.3, -1.6, -9.9], [1.5, 0.1, -8.9], 80, 90, 8),
    how: 'Giữ đầu dò, xoay tới 70–90°.',
    shows: 'Quai ĐMC cắt ngang; thân ĐMP và van ĐMP ở bên trái ảnh, thường thẳng dòng để đo Doppler.',
  },
];

/** Tên của mặt cắt, để dữ liệu giao thức gõ sai thì báo lỗi ngay khi kiểm tra. */
export const TEE_BY_ID: Record<string, TeeStation> = Object.fromEntries(TEE_STATIONS.map((s) => [s.id, s]));
