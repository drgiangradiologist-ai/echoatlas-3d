import type { BandLevel } from '@/lib/types';

/** Màu theo mức độ; luôn đi kèm chữ, không dùng màu làm tín hiệu duy nhất. */
export const LEVEL_COLOR: Record<BandLevel | 'indeterminate' | 'info', string> = {
  normal: 'var(--color-normal)', mild: 'var(--color-mild)', 'mild-moderate': 'var(--color-moderate)', moderate: 'var(--color-moderate)', severe: 'var(--color-severe)',
  borderline: 'var(--color-grey-zone)', abnormal: 'var(--color-severe)', indeterminate: 'var(--color-muted)', info: 'var(--color-muted)',
};
export const TONE = {
  go: { color: 'var(--color-normal)', label: 'Tiến hành' }, watch: { color: 'var(--color-moderate)', label: 'Theo dõi, thận trọng' }, stop: { color: 'var(--color-severe)', label: 'Khẩn hoặc dừng' }, info: { color: 'var(--color-muted)', label: 'Lưu ý' },
} as const;
