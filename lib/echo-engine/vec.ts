/** Vector 3 chiều tối giản, đơn vị cm trong hệ toạ độ tim. */
export type V3 = readonly [number, number, number];

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
/** Bỏ thành phần của `a` dọc theo vector đơn vị `n`, rồi chuẩn hoá. */
export const orthoTo = (a: V3, n: V3): V3 => norm(sub(a, mul(n, dot(a, n))));
/** Quay `a` quanh trục đơn vị `k` một góc `rad` (Rodrigues). */
export const rotateAround = (a: V3, k: V3, rad: number): V3 => {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return add(add(mul(a, c), mul(cross(k, a), s)), mul(k, dot(k, a) * (1 - c)));
};
