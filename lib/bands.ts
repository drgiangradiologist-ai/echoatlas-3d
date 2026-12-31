import type { BandLevel, CutoffRow, Sex } from './types';

export interface Band { level: BandLevel; label: string; text: string }

export const LEVEL_LABEL: Record<BandLevel, string> = {
  normal: 'Bình thường', mild: 'Nhẹ', moderate: 'Vừa', severe: 'Nặng', borderline: 'Vùng xám', 'mild-moderate': 'Nhẹ–vừa', abnormal: 'Bất thường',
};

const DEFAULT_LEVELS: Record<number, BandLevel[]> = {
  1: ['normal', 'abnormal'],
  2: ['normal', 'mild-moderate', 'severe'],
  3: ['normal', 'mild', 'moderate', 'severe'],
};

export const fmt = (n: number, digits?: number) =>
  (digits === undefined ? String(Math.round(n * 100) / 100) : n.toFixed(digits)).replace('.', ',').replace('-', '−');

export const limitsFor = (row: CutoffRow, sex: Sex) => row.limits[sex] ?? row.limits.all;

/** Sinh các khoảng hiển thị từ chính mốc cắt, để bảng không bao giờ lệch với phép phân loại. */
export function bandsOf(row: CutoffRow, sex: Sex): Band[] {
  const L = limitsFor(row, sex);
  if (!L) return [];
  const hi = row.direction === 'high';
  const other = row.otherEnd?.[sex] ?? row.otherEnd?.all;
  const inOp = hi ? (row.strict ? '<' : '≤') : row.strict ? '>' : '≥';
  const outOp = hi ? (row.strict ? '≥' : '>') : row.strict ? '≤' : '<';
  const levels = row.bands?.map((b) => b.level) ?? DEFAULT_LEVELS[L.length];
  return levels.map((level, i) => {
    let text: string;
    if (i === 0) {
      text = other !== undefined ? (hi ? `${fmt(other)}–${fmt(L[0])}` : `${fmt(L[0])}–${fmt(other)}`) : `${inOp} ${fmt(L[0])}`;
    } else if (i === L.length) {
      text = `${outOp} ${fmt(L[L.length - 1])}`;
    } else {
      text = `${outOp} ${fmt(L[i - 1])} đến ${fmt(L[i])}`;
    }
    const o = row.bands?.[i];
    return { level, label: o?.label ?? LEVEL_LABEL[level], text: o?.text ?? text };
  });
}

/** Chỉ số khoảng mà giá trị rơi vào, hoặc −1 nếu không có mốc cho giới tính này. */
export function bandIndex(row: CutoffRow, sex: Sex, value: number): number {
  const L = limitsFor(row, sex);
  if (!L || !Number.isFinite(value)) return -1;
  const within = (lim: number) =>
    row.direction === 'high' ? (row.strict ? value < lim : value <= lim) : row.strict ? value > lim : value >= lim;
  const i = L.findIndex(within);
  return i === -1 ? L.length : i;
}

export function classify(row: CutoffRow, sex: Sex, value: number): Band | null {
  const i = bandIndex(row, sex, value);
  return i < 0 ? null : bandsOf(row, sex)[i];
}

/** Van tự nhiên và van nhân tạo dùng chung số đo nhưng khác bảng: hàng không dành cho loại van của ca thì không đánh dấu. */
export const rowApplies = (row: CutoffRow, p: { av?: string; mv?: string }) => {
  if (!row.only) return true;
  const kind = row.only.endsWith('av') ? p.av : p.mv;
  if (row.only.startsWith('surgical')) return !!kind && kind !== 'transcatheter';
  return !!kind === row.only.startsWith('prosthetic');
};
