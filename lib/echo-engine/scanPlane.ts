import { BODY_SUPERIOR } from './heartModel';
import { add, cross, dot, mul, norm, orthoTo, rotateAround, sub, type V3 } from './vec';

/** Mặt phẳng quét: đầu dò ở `probe`, chùm trung tâm theo `axis`, bên phải màn hình theo `right`. */
export interface ScanPlane {
  probe: V3;
  axis: V3;
  right: V3;
  /** pháp tuyến hướng về phía người xem ảnh */
  normal: V3;
  halfAngle: number;
  depth: number;
}

/** Khai báo mặt cắt dạng dữ liệu (đủ để lưu JSON). */
export interface PlaneSpec {
  probe: V3;
  target: V3;
  /** gợi ý hướng "bên phải màn hình"; sẽ được trực giao hoá với chùm tia */
  right: V3;
  sectorDeg: number;
  depth: number;
  /** TEE: góc omniplane mà tại đó `right` được định nghĩa */
  omniplane?: number;
}

/**
 * Mặt cắt TEE: đầu dò nằm sau tim. Ở 0° bên phải màn hình là bên trái bệnh nhân, ở 90° là phía đầu;
 * các góc khác xoay quanh chùm tia giữa hai hướng đó.
 */
export function teePlane(probe: V3, target: V3, omniplane: number, sectorDeg: number, depth: number): PlaneSpec {
  const axis = norm(sub(target, probe));
  // 0° là mặt phẳng ngang cơ thể, kể cả khi thân đầu dò xoay hẳn sang trái hoặc phải
  const right = rotateAround(norm(cross(BODY_SUPERIOR, axis)), axis, (omniplane * Math.PI) / 180);
  return { probe, target, right, sectorDeg, depth, omniplane };
}

export interface PlaneTweak {
  /** xoay quanh trục chùm tia (độ) — omniplane TEE */
  rotateDeg?: number;
  /** nghiêng khỏi mặt phẳng chuẩn (độ) */
  tiltDeg?: number;
  /** trượt đầu dò (cm) theo phải/pháp tuyến/chiều sâu */
  slide?: V3;
  depth?: number;
}

export function resolvePlane(spec: PlaneSpec, tweak: PlaneTweak = {}): ScanPlane {
  let axis = norm(sub(spec.target, spec.probe));
  let right = orthoTo(spec.right, axis);
  if (tweak.rotateDeg) right = rotateAround(right, axis, (tweak.rotateDeg * Math.PI) / 180);
  if (tweak.tiltDeg) axis = norm(rotateAround(axis, right, (tweak.tiltDeg * Math.PI) / 180));
  const normal = cross(right, mul(axis, -1));
  let probe = spec.probe;
  if (tweak.slide) {
    probe = add(probe, add(add(mul(right, tweak.slide[0]), mul(normal, tweak.slide[1])), mul(axis, tweak.slide[2])));
  }
  return {
    probe, axis, right, normal,
    halfAngle: ((spec.sectorDeg / 2) * Math.PI) / 180,
    depth: tweak.depth ?? spec.depth,
  };
}

/** Chiếu điểm 3D về toạ độ ảnh: x (cm, phải +), d (cm, sâu +), off (cm, khoảng cách tới mặt phẳng). */
export function projectToPlane(plane: ScanPlane, p: V3) {
  const q = sub(p, plane.probe);
  return { x: dot(q, plane.right), d: dot(q, plane.axis), off: dot(q, plane.normal) };
}

export const pointOnPlane = (plane: ScanPlane, x: number, d: number): V3 =>
  add(plane.probe, add(mul(plane.right, x), mul(plane.axis, d)));
