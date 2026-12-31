'use client';
import { useEffect, useRef } from 'react';
import type { LayerId } from '@/data/assets';
import type { CineClock } from '@/lib/echo-engine/cineClock';
import { contraction } from '@/lib/echo-engine/cycle';
import type { HeartVariant, StructureId } from '@/lib/echo-engine/heartModel';
import { buildStructure, STRUCTURES, type MorphMesh } from '@/lib/echo-engine/mesher';
import type { Clip } from '@/lib/echo-engine/frames';

const COLOR: Record<StructureId, [LayerId, number, number, number]> = {
  lvOuter: ['myocardium', 176, 96, 86], rvOuter: ['myocardium', 160, 100, 96], lvInner: ['chambers', 200, 72, 62], la: ['chambers', 194, 92, 79],
  rvInner: ['chambers', 77, 111, 176], ra: ['chambers', 90, 121, 180], aorta: ['vessels', 201, 84, 74], pa: ['vessels', 91, 128, 196], veins: ['vessels', 68, 89, 140],
};

interface Props { clock: CineClock; variant: HeartVariant; layers: Record<LayerId, boolean>; clipOn: boolean; clip: Clip | null; image: HTMLCanvasElement | null }

/** Không có WebGL: vẽ tim bằng Canvas 2D (lưới thưa, sắp theo chiều sâu). Vẫn xoay được và vẫn đập. */
export function HeartFallback({ clock, variant, layers, clipOn, clip, image }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ layers, clipOn, clip, image });
  live.current = { layers, clipOn, clip, image };
  const redraw = useRef<() => void>(() => {});
  const vkey = JSON.stringify(variant);

  useEffect(() => {
    const c = ref.current!;
    const ctx = c.getContext('2d')!;
    const meshes: MorphMesh[] = [];
    let yaw = 0.42, pitch = -0.18, queued = 0, alive = true;
    const draw = () => {
      queued = 0;
      const { layers: L, clipOn: cut, clip: k, image: img } = live.current;
      if (!k) return;
      const W = c.width, H = c.height, P = k.plane;
      ctx.clearRect(0, 0, W, H);
      const scale = Math.min(W, H) / 19;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const ctr = [-1.1, -0.7, 0.4];
      const proj = (x: number, y: number, z: number, o: Float32Array, i: number) => {
        x -= ctr[0]; y -= ctr[1]; z -= ctr[2];
        const a = x * P.right[0] + y * P.right[1] + z * P.right[2], b = -(x * P.axis[0] + y * P.axis[1] + z * P.axis[2]), n = x * P.normal[0] + y * P.normal[1] + z * P.normal[2];
        const u = a * cy - n * sy, w = a * sy + n * cy;
        o[i] = W / 2 + u * scale; o[i + 1] = H / 2 - (b * cp + w * sp) * scale; o[i + 2] = w * cp - b * sp;
      };
      const m = contraction(clock.phase);
      const tris: { z: number; p: number[]; c: string }[] = [];
      for (const s of meshes) {
        const [layer, r, g, bl] = COLOR[s.id];
        if (!L[layer]) continue;
        const n = s.positions.length / 3;
        const q = new Float32Array(n * 3), off = new Float32Array(n);
        for (let i = 0; i < n; i++) {
          const j = i * 3;
          const x = s.positions[j] + (s.positionsES[j] - s.positions[j]) * m, y = s.positions[j + 1] + (s.positionsES[j + 1] - s.positions[j + 1]) * m, z = s.positions[j + 2] + (s.positionsES[j + 2] - s.positions[j + 2]) * m;
          off[i] = (x - P.probe[0]) * P.normal[0] + (y - P.probe[1]) * P.normal[1] + (z - P.probe[2]) * P.normal[2];
          proj(x, y, z, q, j);
        }
        for (let t = 0; t < s.indices.length; t += 3) {
          const a = s.indices[t], b = s.indices[t + 1], d = s.indices[t + 2];
          if (cut && (off[a] > 0 || off[b] > 0 || off[d] > 0)) continue;
          const ax = q[a * 3], ay = q[a * 3 + 1], az = q[a * 3 + 2];
          const ux = q[b * 3] - ax, uy = q[b * 3 + 1] - ay, uz = (q[b * 3 + 2] - az) * scale, vx = q[d * 3] - ax, vy = q[d * 3 + 1] - ay, vz = (q[d * 3 + 2] - az) * scale;
          const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
          const l = Math.hypot(nx, ny, nz) || 1;
          const sh = 0.3 + 0.7 * Math.abs((nz * 0.8 - ny * 0.45 - nx * 0.25) / l);
          tris.push({ z: az + q[b * 3 + 2] + q[d * 3 + 2], p: [ax, ay, q[b * 3], q[b * 3 + 1], q[d * 3], q[d * 3 + 1]], c: `rgb(${(r * sh) | 0},${(g * sh) | 0},${(bl * sh) | 0})` });
        }
      }
      tris.sort((a, b) => a.z - b.z);
      const paint = (t: (typeof tris)[number]) => {
        ctx.fillStyle = t.c; ctx.strokeStyle = t.c;
        ctx.beginPath(); ctx.moveTo(t.p[0], t.p[1]); ctx.lineTo(t.p[2], t.p[3]); ctx.lineTo(t.p[4], t.p[5]); ctx.closePath(); ctx.fill(); ctx.stroke();
      };
      for (const t of tris) paint(t);
      // ảnh B-mode trải lên mặt cắt bằng phép biến đổi affine
      if (img) {
        const o = new Float32Array(9), at = (x: number, d: number, i: number) => proj(P.probe[0] + P.right[0] * x + P.axis[0] * d, P.probe[1] + P.right[1] * x + P.axis[1] * d, P.probe[2] + P.right[2] * x + P.axis[2] * d, o, i);
        at(0, 0, 0); at(1, 0, 3); at(0, 1, 6);
        const G = k.geo, f = 1 / G.pxPerCm;
        const a = (o[3] - o[0]) * f, b = (o[4] - o[1]) * f, e = (o[6] - o[0]) * f, g = (o[7] - o[1]) * f;
        ctx.save();
        ctx.setTransform(a, b, e, g, o[0] - G.apexX * a - G.apexY * e, o[1] - G.apexX * b - G.apexY * g);
        ctx.globalAlpha = cut ? 0.88 : 0.35;
        ctx.drawImage(img, 0, 0);
        ctx.restore();
      }
    };
    const ask = () => { if (alive && !queued) queued = requestAnimationFrame(draw); };
    redraw.current = ask;
    const resize = () => { const r = Math.min(1.5, devicePixelRatio); c.width = c.clientWidth * r; c.height = c.clientHeight * r; ask(); };
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    resize();
    void (async () => {
      const v: HeartVariant = JSON.parse(vkey);
      for (const id of STRUCTURES) {
        if (!alive) return;
        meshes.push(buildStructure(id, v, 2));
        ask();
        await new Promise((r) => setTimeout(r, 0));
      }
    })();
    const off = clock.subscribe(ask);
    let grab: [number, number] | null = null;
    const down = (e: PointerEvent) => { grab = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!grab) return;
      yaw += (e.clientX - grab[0]) * 0.01; pitch = Math.max(-1.4, Math.min(1.4, pitch - (e.clientY - grab[1]) * 0.01));
      grab = [e.clientX, e.clientY]; ask();
    };
    const up = () => { grab = null; };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    return () => { alive = false; cancelAnimationFrame(queued); off(); ro.disconnect(); };
  }, [vkey, clock]);

  useEffect(() => redraw.current(), [layers, clipOn, clip, image]);
  return <canvas ref={ref} role="img" aria-label="Mô hình tim 3D (chế độ không WebGL), kéo để xoay" className="absolute inset-0 h-full w-full cursor-grab touch-none" />;
}
