import type { ViewId, SpectralId } from '@/data/views';
import type { HeartVariant } from '@/lib/echo-engine/heartModel';
import type { FlowScenario } from '@/lib/echo-engine/flow';
import type { SectorArtifacts } from '@/lib/echo-engine/sector';
import type { SpectralAmps } from '@/lib/echo-engine/spectral';
import type { LungPattern } from '@/lib/echo-engine/lung';

export interface Bilingual { vi: string; en: string }

/* ------------------------------------------------------------------ *
 *  NGUỒN & PHIÊN BẢN
 * ------------------------------------------------------------------ */
export type GuidelineOrg = 'ASE' | 'EACVI' | 'ACC/AHA' | 'ESC' | 'BSE' | 'Hội khác' | 'Nghiên cứu';
export type GuidelineStatus = 'active' | 'superseded' | 'draft';

export interface GuidelineVersion {
  id: string;
  organization: GuidelineOrg[];
  /** hội đồng ban hành khác (EACTS, ERS, SCMR…) */
  partners?: string[];
  title: string;
  /** nhãn trên badge, ví dụ "ASE 2025" */
  short: string;
  /** nhãn dùng trong báo cáo tiếng Anh, khi `short` có chữ tiếng Việt */
  shortEn?: string;
  year: number;
  status: GuidelineStatus;
  supersededBy?: string;
  citation: string;
  doi?: string;
  notes: string;
  affectedModules: ModuleSlug[];
}

/**
 * Mức kiểm chứng của MỘT con số trong bộ dữ liệu mẫu:
 *  - 'crosschecked': đã khớp với ít nhất một nguồn tra cứu trong lúc soạn (12/2026)
 *  - 'pending'     : soạn theo kiến thức chuyên môn, CHƯA mở nguyên bản để đối chiếu
 *  - 'signed-off'  : bác sĩ phụ trách đã đối chiếu nguyên bản và ký duyệt
 */
export type ReviewState = 'pending' | 'crosschecked' | 'signed-off';

export interface SourceRef {
  id: string;
  review: ReviewState;
  /** bảng/hình/trang trong tài liệu gốc */
  locator?: string;
}

/* ------------------------------------------------------------------ *
 *  NGƯỠNG CẮT
 * ------------------------------------------------------------------ */
export type Sex = 'male' | 'female';
export type Severity = 'normal' | 'mild' | 'moderate' | 'severe';
/** 'abnormal' khi tài liệu chỉ cho một mốc; 'borderline' cho vùng xám; 'mild-moderate' khi mốc giữa không được nêu */
export type BandLevel = Severity | 'borderline' | 'mild-moderate' | 'abnormal';

/**
 * Bảng ngưỡng. `limits` có n mốc → n + 1 khoảng, xếp từ nhẹ tới nặng.
 *  - direction 'high': số càng lớn càng bất thường; 'low': càng nhỏ càng bất thường.
 *  - Giá trị đúng bằng mốc thuộc về khoảng NHẸ hơn; đặt `strict: true` nếu tài liệu xếp nó vào khoảng nặng hơn.
 *  - Mặc định 1 mốc → bình thường/bất thường; 2 mốc → bình thường/nhẹ–vừa/nặng; 3 mốc → đủ 4 mức.
 *    Ghi đè bằng `bands` khi tài liệu dùng cách chia khác.
 */
export interface CutoffRow {
  id: string;
  parameter: Bilingual;
  unit: string;
  direction: 'high' | 'low';
  /** cận còn lại của khoảng tham chiếu, chỉ để hiển thị */
  otherEnd?: Partial<Record<Sex | 'all', number>>;
  limits: Partial<Record<Sex | 'all', readonly number[]>>;
  strict?: boolean;
  bands?: { level: BandLevel; label?: string; text?: string }[];
  /** giá trị đã chia cho BSA */
  indexed?: boolean;
  /** nối với số đo/chỉ số trong máy tính để đánh dấu vị trí của ca hiện tại */
  measurement?: string;
  /** chỉ đánh dấu ca hiện tại khi van đang ghi đúng loại này (van tự nhiên và van nhân tạo dùng chung số đo) */
  only?: 'native-av' | 'prosthetic-av' | 'surgical-av' | 'native-mv' | 'prosthetic-mv';
  note?: string;
  source: SourceRef;
}

/* ------------------------------------------------------------------ *
 *  TẦNG 2
 * ------------------------------------------------------------------ */
export interface ComparisonItem {
  id: string;
  topic: string;
  ase: { text: string; source: SourceRef };
  eacvi: { text: string; source: SourceRef };
  verdict: 'same' | 'partial' | 'differs';
  /** nên làm gì tại phòng siêu âm */
  takeaway: string;
}

export type RecClass = 'I' | 'IIa' | 'IIb' | 'III';

export interface Recommendation {
  text: string;
  cls?: RecClass;
  loe?: string;
  source: SourceRef;
}

export interface InterventionItem {
  id: string;
  condition: string;
  accAha?: Recommendation;
  esc?: Recommendation;
  followUp?: string;
  actionId?: string;
}

/** Lưu đồ/checklist mở bằng nút Clinical Action. */
export interface ClinicalAction {
  id: string;
  title: string;
  intro: string;
  checklist: { text: string; measurement?: string }[];
  flow: { when: string; then: string; tone: 'go' | 'watch' | 'stop' | 'info' }[];
  source: SourceRef;
}

export type VisualSpec =
  | {
      kind: 'sector';
      view: ViewId;
      variant?: HeartVariant;
      artifacts?: SectorArtifacts;
      /** lệch khỏi mặt cắt chuẩn */
      tweak?: { rotateDeg?: number; tiltDeg?: number; slide?: [number, number, number]; depth?: number };
      color?: FlowScenario;
      phase?: number;
    }
  | { kind: 'doppler-angle'; angleDeg: number; trueVelocity: number; unit: 'm/s' | 'cm/s' }
  | { kind: 'spectral'; trace: SpectralId; flaw?: 'low-gain' | 'over-gain' | 'aliasing' | 'incomplete'; amps?: Partial<SpectralAmps>; /** số nhịp vẽ; mặc định 2 */ beats?: number }
  /** ảnh TEE: `station` là id trong TEE_STATIONS (data/views.ts) */
  | { kind: 'tee'; station: string; variant?: HeartVariant; tweak?: { rotateDeg?: number; tiltDeg?: number }; color?: FlowScenario; phase?: number }
  /** ảnh phổi minh hoạ (ảnh giả, không lấy từ mô hình tim) */
  | { kind: 'lung'; pattern: LungPattern }
  | { kind: 'image'; src: string; alt: string }
  | { kind: 'video'; src: string; alt: string };

export interface PitfallItem {
  id: string;
  kind: 'pitfall' | 'pearl';
  title: string;
  why: string;
  correct?: { visual: VisualSpec; caption: string };
  wrong?: { visual: VisualSpec; caption: string };
  /** cặp hình để so sánh hai tình huống, không phải đúng/sai kỹ thuật: thay cho nhãn "Ảnh chuẩn" / "Ảnh lỗi" */
  pairLabels?: [string, string];
  fix: string[];
  /** sai lệch gây ra trên kết quả */
  impact?: string;
}

/* ------------------------------------------------------------------ *
 *  MÁY TÍNH
 * ------------------------------------------------------------------ */
export type CalculatorId = 'bsa' | 'lv' | 'diastolic' | 'rv' | 'strain' | 'aortic' | 'ar' | 'ms' | 'mitral' | 'tr' | 'prosthesis' | 'prosthesis-mitral'
  | 'hcm' | 'amyloid' | 'constriction' | 'tamponade' | 'ph' | 'pe'
  | 'stress' | 'lflg' | 'exdiastolic' | 'exvalve' | 'reserve' | 'vexus' | 'pda' | 'kawasaki'
  | 'laa' | 'ias' | 'asd' | 'mvrepair' | 'atheroma';

export interface CalculatorInput {
  id: string;
  label: Bilingual;
  unit: string;
  step: number;
  /** khoảng chấp nhận; ngoài khoảng này coi là gõ nhầm */
  min: number;
  max: number;
  /** khoảng thường gặp; ngoài khoảng → nhắc kiểm tra lại */
  usual?: [number, number];
  hint?: string;
  /** mặt cắt để đo */
  view?: ViewId;
}

export interface CalculatorDef {
  id: CalculatorId;
  title: Bilingual;
  inputs: string[];
  /** nhập được khi cần nhưng không bắt buộc */
  optional?: string[];
  source: SourceRef;
}

/* ------------------------------------------------------------------ *
 *  CHUYÊN ĐỀ
 * ------------------------------------------------------------------ */
export type ModuleSlug =
  | 'tte-protocol'
  | 'lv-systolic' | 'rv-function' | 'diastolic-function' | 'strain-gls'
  | 'aortic-stenosis' | 'aortic-regurgitation' | 'mitral-stenosis' | 'mitral-regurgitation' | 'right-valves' | 'prosthetic-valves'
  | 'hcm' | 'amyloidosis' | 'constrictive-pericarditis' | 'pericardial-effusion' | 'pulmonary-hypertension' | 'pulmonary-embolism'
  | 'structured-report';

export type Block =
  | { type: 'text'; body: string }
  | { type: 'steps'; items: { title: string; body: string; view?: ViewId }[] }
  | { type: 'bullets'; items: string[] }
  | { type: 'settings'; items: { control: string; aim: string; error: string }[] }
  | { type: 'formula'; name: string; expr: string; note?: string; source: SourceRef }
  | { type: 'table'; head: string[]; rows: string[][]; source?: SourceRef }
  | { type: 'callout'; body: string; source?: SourceRef };

export interface ContentSection { id: string; title: string; blocks: Block[] }

export interface StageDefaults {
  view: ViewId;
  variant?: HeartVariant;
  /** tên biến thể hiển thị trên ảnh */
  variantLabel?: string;
  color?: FlowScenario;
  mode?: 'bmode' | 'color';
  /** phổ Doppler riêng của bệnh, chỉ hiện khi đang xem chế độ bệnh lý ở mặt cắt đó */
  spectral?: Partial<Record<ViewId, SpectralId[]>>;
  /** hình dạng phổ mặc định của bệnh; số đo của ca (nếu đã nhập) vẫn được ưu tiên */
  amps?: Partial<SpectralAmps>;
}

export interface EchoModule {
  slug: ModuleSlug;
  group: 1 | 2 | 3 | 4 | 5;
  title: Bilingual;
  summary: string;
  /** 'full': đủ quy trình + ngưỡng + 3 tab; 'core': bản rút gọn, chờ mở rộng */
  completeness: 'full' | 'core';
  stage: StageDefaults;
  views: ViewId[];
  sections: ContentSection[];
  cutoffs: CutoffRow[];
  calculators: CalculatorId[];
  comparisons: ComparisonItem[];
  interventions: InterventionItem[];
  actions: ClinicalAction[];
  pitfalls: PitfallItem[];
  keywords: string[];
}
