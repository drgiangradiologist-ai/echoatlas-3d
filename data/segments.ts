import type { SourceRef } from '@/lib/types';
import type { ViewId } from './views';

export type Territory = 'LAD' | 'RCA' | 'LCx';
export interface Segment {
  /** số thứ tự AHA 1–17 */
  n: number;
  vi: string;
  en: string;
  level: 'basal' | 'mid' | 'apical' | 'apex';
  /** nhánh hay gặp nhất, cũng là nhánh dùng cho hình mô phỏng */
  territory: Territory;
  /** nhánh còn lại ở vùng có cấp máu thay đổi theo từng người */
  alt?: Territory;
  /** mặt cắt nhìn thấy vùng này */
  views: ViewId[];
}

const row = (level: Segment['level'], start: number, xs: [string, string, Territory, ViewId[], Territory?][]): Segment[] =>
  xs.map(([vi, en, territory, views, alt], i) => ({ n: start + i, vi, en, level, territory, views, ...(alt ? { alt } : {}) }));

/** 17 vùng LV theo thứ tự AHA. Vùng cấp máu là quy ước hay gặp, không thay được chụp mạch vành. */
export const SEGMENTS: Segment[] = [
  ...row('basal', 1, [
    ['trước, đáy', 'basal anterior', 'LAD', ['a2c', 'psax-mv']],
    ['trước vách, đáy', 'basal anteroseptal', 'LAD', ['a3c', 'psax-mv']],
    ['dưới vách, đáy', 'basal inferoseptal', 'RCA', ['a4c', 'psax-mv']],
    ['dưới, đáy', 'basal inferior', 'RCA', ['a2c', 'psax-mv']],
    ['dưới bên, đáy', 'basal inferolateral', 'LCx', ['a3c', 'psax-mv'], 'RCA'],
    ['trước bên, đáy', 'basal anterolateral', 'LCx', ['a4c', 'psax-mv'], 'LAD'],
  ]),
  ...row('mid', 7, [
    ['trước, giữa', 'mid anterior', 'LAD', ['a2c', 'psax-pm']],
    ['trước vách, giữa', 'mid anteroseptal', 'LAD', ['a3c', 'psax-pm']],
    ['dưới vách, giữa', 'mid inferoseptal', 'RCA', ['a4c', 'psax-pm'], 'LAD'],
    ['dưới, giữa', 'mid inferior', 'RCA', ['a2c', 'psax-pm']],
    ['dưới bên, giữa', 'mid inferolateral', 'LCx', ['a3c', 'psax-pm'], 'RCA'],
    ['trước bên, giữa', 'mid anterolateral', 'LCx', ['a4c', 'psax-pm'], 'LAD'],
  ]),
  ...row('apical', 13, [
    ['trước, mỏm', 'apical anterior', 'LAD', ['a2c']],
    ['vách, mỏm', 'apical septal', 'LAD', ['a4c']],
    ['dưới, mỏm', 'apical inferior', 'LAD', ['a2c']],
    ['bên, mỏm', 'apical lateral', 'LCx', ['a4c'], 'LAD'],
  ]),
  ...row('apex', 17, [['đỉnh mỏm', 'apical cap', 'LAD', ['a4c', 'a2c']]]),
];

export const TERRITORY: Record<Territory, { vi: string; en: string; color: string }> = {
  LAD: { vi: 'ĐM liên thất trước (LAD)', en: 'left anterior descending (LAD)', color: 'var(--color-toward)' },
  RCA: { vi: 'ĐM vành phải (RCA)', en: 'right coronary (RCA)', color: 'var(--color-away)' },
  LCx: { vi: 'ĐM mũ (LCx)', en: 'left circumflex (LCx)', color: 'var(--color-normal)' },
};
export const arteriesOf = (s: Segment): Territory[] => (s.alt ? [s.territory, s.alt] : [s.territory]);
export const TERRITORY_SOURCE: SourceRef = { id: 'ase-eacvi-chamber-2015', review: 'crosschecked', locator: 'Hình 5' };
export const SCORE_SOURCE: SourceRef = { id: 'sbc-stress-2026', review: 'crosschecked', locator: 'Thang điểm vận động vùng và WMSI' };
export const READ_SOURCE: SourceRef = { id: 'bse-stress-2018', review: 'crosschecked', locator: 'Bảng 6' };
