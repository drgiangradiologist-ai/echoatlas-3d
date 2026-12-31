/** Chấm điểm vận động vùng và WMSI. Vùng không thấy rõ (0) không được tính vào mẫu số. */
import { arteriesOf, SEGMENTS, TERRITORY, type Territory } from '@/data/segments';
import type { Verdict } from './algorithms';

/** 1 bình thường/tăng động · 2 giảm động · 3 vô động · 4 loạn động hoặc phình · 0 không thấy rõ */
export type Score = 0 | 1 | 2 | 3 | 4;
export type Stage = 'rest' | 'low' | 'peak';
/** khoá = số thứ tự vùng AHA */
export type Scores = Partial<Record<number, Score>>;
export interface WallMotion { model: 16 | 17; rest: Scores; low: Scores; peak: Scores }
export const EMPTY_WALL_MOTION: WallMotion = { model: 16, rest: {}, low: {}, peak: {} };

export const STAGE_LABEL: Record<Stage, { vi: string; en: string }> = {
  rest: { vi: 'Lúc nghỉ', en: 'Rest' }, low: { vi: 'Liều thấp', en: 'Low dose' }, peak: { vi: 'Đỉnh gắng sức', en: 'Peak stress' },
};
export const SCORE_LABEL: Record<Score, { vi: string; en: string; rule: string }> = {
  1: { vi: 'Bình thường hoặc tăng động', en: 'normal or hyperkinetic', rule: 'thành dày lên > 50%' },
  2: { vi: 'Giảm động', en: 'hypokinetic', rule: 'thành dày lên 10–50%' },
  3: { vi: 'Vô động', en: 'akinetic', rule: 'thành dày lên < 10%' },
  4: { vi: 'Loạn động hoặc phình', en: 'dyskinetic or aneurysmal', rule: 'thành bị đẩy ra ngoài trong tâm thu' },
  0: { vi: 'Không thấy rõ', en: 'not visualised', rule: 'không tính vào WMSI' },
};

export const segmentsOf = (w: Pick<WallMotion, 'model'>) => SEGMENTS.filter((s) => s.n <= w.model);

export interface StageSummary { scored: number; unseen: number; blank: number; sum: number; wmsi?: number; abnormal: number[] }
export function summarize(w: WallMotion, stage: Stage): StageSummary {
  const r: StageSummary = { scored: 0, unseen: 0, blank: 0, sum: 0, abnormal: [] };
  for (const { n } of segmentsOf(w)) {
    const s = w[stage][n];
    if (s === undefined) r.blank++;
    else if (s === 0) r.unseen++;
    else { r.scored++; r.sum += s; if (s > 1) r.abnormal.push(n); }
  }
  // chỉ có nghĩa khi đã chấm hết: chấm dở thì trung bình bị lệch về các vùng đã chọn trước
  if (r.scored > 0 && r.blank === 0) r.wmsi = r.sum / r.scored;
  return r;
}

export type SegmentReading = 'normal' | 'ischaemia' | 'biphasic' | 'viable' | 'unchanged' | 'scar' | 'pending';
export const READING: Record<SegmentReading, { vi: string; en: string; level: Verdict['level'] }> = {
  normal: { vi: 'Bình thường', en: 'normal', level: 'normal' },
  ischaemia: { vi: 'Thiếu máu cục bộ', en: 'ischaemic', level: 'severe' },
  biphasic: { vi: 'Hai pha: còn sống và thiếu máu', en: 'biphasic (viable and ischaemic)', level: 'severe' },
  viable: { vi: 'Còn sống', en: 'viable', level: 'moderate' },
  unchanged: { vi: 'Giảm động không đổi: hoại tử không xuyên thành', en: 'fixed hypokinesis (partial-thickness infarction)', level: 'moderate' },
  scar: { vi: 'Sẹo', en: 'scar', level: 'mild' },
  pending: { vi: 'Chưa đủ dữ liệu', en: 'incomplete', level: 'indeterminate' },
};

/** Đọc một vùng qua các giai đoạn, theo bảng diễn giải của BSE 2018 và SBC 2026. */
export function readSegment(rest?: Score, low?: Score, peak?: Score): SegmentReading {
  if (!rest || !peak) return 'pending';
  if (rest === 1) return peak === 1 ? 'normal' : 'ischaemia';
  if (low && low < rest && peak > low) return 'biphasic';
  if (peak < rest) return peak <= 2 ? 'viable' : 'scar';
  if (rest === 2) return peak === 2 ? 'unchanged' : 'ischaemia';
  return 'scar';
}

export interface StressReading {
  byReading: Record<SegmentReading, number[]>;
  /** nhánh nghi ngờ, xếp theo số vùng thiếu máu; hai id nghĩa là các vùng này có thể thuộc nhánh nào trong hai */
  territories: { ids: Territory[]; count: number }[];
  complete: boolean;
}
/**
 * Quy vùng thiếu máu về nhánh vành. Bản đồ của ASE/EACVI 2015 để ngỏ sáu vùng cho hai nhánh; cách giải là của ứng dụng:
 * một nhánh giải thích được hết thì chọn nhánh đó, nếu không thì vùng để ngỏ theo nhánh đã chắc chắn có mặt.
 */
export function attribute(ns: number[]): StressReading['territories'] {
  if (!ns.length) return [];
  const segs = ns.map((n) => SEGMENTS[n - 1]);
  const all = Object.keys(TERRITORY) as Territory[];
  const cover = all.filter((a) => segs.every((s) => arteriesOf(s).includes(a)));
  if (cover.length) return [{ ids: cover, count: segs.length }];
  const sure = new Set(segs.filter((s) => !s.alt).map((s) => s.territory));
  const out = new Map<string, { ids: Territory[]; count: number }>();
  for (const s of segs) {
    const hit = arteriesOf(s).filter((a) => sure.has(a));
    const ids = s.alt && hit.length === 1 ? hit : arteriesOf(s), key = ids.join();
    out.set(key, { ids, count: (out.get(key)?.count ?? 0) + 1 });
  }
  return [...out.values()].sort((a, b) => b.count - a.count);
}
export const arteryNames = (t: { ids: Territory[] }) => ({ vi: t.ids.map((i) => TERRITORY[i].vi).join(' hoặc '), en: t.ids.map((i) => TERRITORY[i].en).join(' or '), short: t.ids.join(' hoặc ') });

export function readStress(w: WallMotion): StressReading {
  const by = Object.fromEntries(Object.keys(READING).map((k) => [k, [] as number[]])) as StressReading['byReading'];
  for (const s of segmentsOf(w)) {
    const r = readSegment(w.rest[s.n], w.low[s.n], w.peak[s.n]);
    by[r].push(s.n);
  }
  const unseen = segmentsOf(w).filter((s) => w.rest[s.n] === 0 || w.peak[s.n] === 0).length;
  return {
    byReading: by, complete: by.pending.length === unseen && by.pending.length < segmentsOf(w).length,
    territories: attribute([...by.ischaemia, ...by.biphasic]),
  };
}

/** Tử vong/biến cố hằng năm theo WMSI đỉnh, số liệu theo dõi mà SBC 2026 dẫn lại (3.121 bệnh nhân). */
export const wmsiRisk = (peak: number) => (peak <= 1 ? { band: '1,0', rate: '0,8%' } : peak <= 1.7 ? { band: '1,1–1,7', rate: '2,6%' } : { band: '> 1,7', rate: '5,5%' });

/** Hệ số vận động cho mô hình tim: lúc gắng sức vùng lành tăng động. */
export function motionOf(w: WallMotion, stage: Stage): number[] {
  const ok = stage === 'rest' ? 1 : stage === 'low' ? 1.1 : 1.2;
  return SEGMENTS.map(({ n }) => {
    // mô hình 16 vùng không chấm đỉnh mỏm: lấy theo vùng yếu nhất trong bốn vùng mỏm
    const s = n > w.model ? (Math.max(...[13, 14, 15, 16].map((k) => w[stage][k] ?? 1)) as Score) : w[stage][n];
    return s === 2 ? 0.35 : s === 3 ? 0 : s === 4 ? -0.35 : ok;
  });
}

const join = (ns: number[], l: 'vi' | 'en') => ns.map((n) => SEGMENTS[n - 1][l]).join(l === 'vi' ? '; ' : ', ');
export const segmentNames = (ns: number[]) => ({ vi: join(ns, 'vi'), en: join(ns, 'en') });
