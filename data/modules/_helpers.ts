import type { SourceRef } from '@/lib/types';

/** Con số đã khớp ít nhất một nguồn tra cứu khi soạn (12/2026). */
export const checked = (id: string, locator?: string): SourceRef => ({ id, review: 'crosschecked', locator });
/** Soạn theo kiến thức chuyên môn, CHƯA mở nguyên bản để đối chiếu. */
export const pending = (id: string, locator?: string): SourceRef => ({ id, review: 'pending', locator });

/** Ba mức nhẹ/vừa/nặng (không có "bình thường") — cách chia quen dùng của bệnh van tim. */
export const mildModSev = (mild: string, moderate: string, severe: string) => [
  { level: 'mild' as const, text: mild },
  { level: 'moderate' as const, text: moderate },
  { level: 'severe' as const, text: severe },
];
