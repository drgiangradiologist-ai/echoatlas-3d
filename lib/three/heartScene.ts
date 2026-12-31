/**
 * Cảnh Three.js của tim: lưới có morph ED→ES, mặt phẳng cắt kèm chính ảnh B-mode đang hiển thị, lớp bật/tắt.
 * Không phụ thuộc React để dùng lại được ở khung khác.
 */
import type { BufferGeometry, Material, Mesh, Object3D } from 'three';
import { assetUrl } from '@/lib/assetUrl';
import { HEART_MODEL, type LayerId } from '@/data/assets';
import { contraction, heartStateAt } from '@/lib/echo-engine/cycle';
import { BODY_ANTERIOR, BODY_LEFT, BODY_SUPERIOR, makeHeart, type HeartVariant, type StructureId } from '@/lib/echo-engine/heartModel';
import { buildStructure, extraWave, STRUCTURES } from '@/lib/echo-engine/mesher';
import type { ScanPlane } from '@/lib/echo-engine/scanPlane';
import type { SectorGeometry } from '@/lib/echo-engine/sector';
import { buildCoronaries } from './coronaries';
import { fillValve, VALVE_SPECS, valveIndices, valveVertexCount } from './valves';

export type Orientation = 'image' | 'body';
export type Layers = Record<LayerId, boolean>;

const STYLE: Record<StructureId, { layer: LayerId; color: number }> = {
  lvOuter: { layer: 'myocardium', color: 0xa9564c }, rvOuter: { layer: 'myocardium', color: 0x9a5a56 },
  lvInner: { layer: 'chambers', color: 0xc8483e }, la: { layer: 'chambers', color: 0xc25c4f },
  rvInner: { layer: 'chambers', color: 0x4d6fb0 }, ra: { layer: 'chambers', color: 0x5a79b4 },
  aorta: { layer: 'vessels', color: 0xc9544a }, pa: { layer: 'vessels', color: 0x5b80c4 }, veins: { layer: 'vessels', color: 0x44598c },
};

export interface HeartScene {
  setPhase(phase: number): void;
  setSlice(plane: ScanPlane, geo: SectorGeometry, image: HTMLCanvasElement): void;
  refreshSlice(): void;
  setLayers(l: Layers): void;
  setClip(on: boolean): void;
  setOrientation(o: Orientation): void;
  resetCamera(): void;
  dispose(): void;
}

export interface SceneOptions {
  variant: HeartVariant;
  onProgress?: (done: number, total: number) => void;
  /** hướng trái / đầu / trước của bệnh nhân trên màn hình, cho la bàn nhỏ */
  onCompass?: (axes: { left: [number, number]; up: [number, number]; front: [number, number] }) => void;
  onNotice?: (msg: string) => void;
}

export async function createHeartScene(host: HTMLElement, opts: SceneOptions, signal: AbortSignal): Promise<HeartScene> {
  const T = await import('three');
  const { OrbitControls } = await import('three/examples/jsm/controls/OrbitControls.js');
  if (signal.aborted) throw new DOMException('aborted', 'AbortError');

  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.localClippingEnabled = true;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
  host.appendChild(renderer.domElement);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, 0.5, 200);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.12;
  controls.minDistance = 14;
  controls.maxDistance = 70;
  controls.enablePan = false;
  scene.add(new T.HemisphereLight(0xdfe8ff, 0x2a1d1d, 1.5));
  const key = new T.DirectionalLight(0xffffff, 2.4);
  key.position.set(6, 9, 14);
  const rim = new T.DirectionalLight(0x8fb4ff, 1.1);
  rim.position.set(-10, 4, -8);
  scene.add(key, rim);

  const heart = new T.Group();
  const pivot = new T.Group();
  pivot.add(heart);
  scene.add(pivot);
  // tâm quay: giữa quạt ảnh khi nhìn theo ảnh 2D, giữa khối tim khi nhìn theo cơ thể
  const centre = new T.Vector3(1.1, 0.7, -0.4);
  heart.position.copy(centre);

  const clipLocal = new T.Plane();
  const clipWorld = new T.Plane();
  let clipOn = true;
  let layers: Layers = { myocardium: true, chambers: true, vessels: true, valves: true, coronaries: true };
  let phase = 0;
  const extra = extraWave(opts.variant);
  let disposed = false;
  let dirty = true;
  const byLayer: Record<LayerId, Object3D[]> = { myocardium: [], chambers: [], vessels: [], valves: [], coronaries: [] };
  const beating: Mesh[] = [];
  const clippable: Material[] = [];

  const add = (layer: LayerId, m: Mesh) => {
    m.visible = layers[layer];
    byLayer[layer].push(m);
    heart.add(m);
    dirty = true;
  };
  const material = (color: number, rough = 0.62) => {
    const m = new T.MeshStandardMaterial({ color, roughness: rough, metalness: 0.02, side: T.DoubleSide, clippingPlanes: clipOn ? [clipWorld] : [] });
    clippable.push(m);
    return m;
  };
  const morphMesh = (d: { positions: Float32Array; normals: Float32Array; positionsES: Float32Array; normalsES: Float32Array; indices: Uint32Array; positionsX?: Float32Array; normalsX?: Float32Array }, color: number, rough?: number) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(d.positions, 3));
    g.setAttribute('normal', new T.BufferAttribute(d.normals, 3));
    g.setIndex(new T.BufferAttribute(d.indices, 1));
    g.morphAttributes.position = [new T.BufferAttribute(d.positionsES, 3)];
    g.morphAttributes.normal = [new T.BufferAttribute(d.normalsES, 3)];
    if (d.positionsX && d.normalsX) {
      g.morphAttributes.position.push(new T.BufferAttribute(d.positionsX, 3));
      g.morphAttributes.normal.push(new T.BufferAttribute(d.normalsX, 3));
    }
    const m = new T.Mesh(g, material(color, rough));
    m.frustumCulled = false;
    m.morphTargetInfluences = d.positionsX ? [contraction(phase), extra?.(phase) ?? 0] : [contraction(phase)];
    beating.push(m);
    return m;
  };

  // --- lá van
  const valves = VALVE_SPECS.map((s) => {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(valveVertexCount(s) * 3), 3));
    g.setIndex(valveIndices(s));
    const m = new T.Mesh(g, material(s.key === 'aortic' && opts.variant.avCalcified ? 0xf5f1e4 : 0xe8d9b8, 0.45));
    m.frustumCulled = false;
    return { s, g, m };
  });
  const updateValves = () => {
    const h = makeHeart(heartStateAt(phase), opts.variant);
    for (const { s, g } of valves) {
      const a = g.getAttribute('position');
      fillValve(s, h.leaflets[s.key], a.array as Float32Array);
      a.needsUpdate = true;
      g.computeVertexNormals();
    }
  };

  // --- lát cắt mang ảnh B-mode
  let slice: Mesh | null = null;
  let outline: Object3D | null = null;
  let texture: InstanceType<typeof T.CanvasTexture> | null = null;
  const v3 = new T.Vector3();
  const target = new T.Quaternion();
  let orientation: Orientation = 'image';
  let plane: ScanPlane | null = null;

  const orient = (animate = true) => {
    const m = new T.Matrix4();
    if (orientation === 'body') m.set(...BODY_LEFT, 0, ...BODY_SUPERIOR, 0, ...BODY_ANTERIOR, 0, 0, 0, 0, 1);
    else if (plane) m.set(...plane.right, 0, -plane.axis[0], -plane.axis[1], -plane.axis[2], 0, ...plane.normal, 0, 0, 0, 0, 1);
    target.setFromRotationMatrix(m);
    if (orientation === 'body' || !plane) centre.set(0.9, 0.9, 1.6);
    else centre.set(...plane.probe).addScaledVector(v3.set(...plane.axis), plane.depth * 0.47).negate();
    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) { pivot.quaternion.copy(target); heart.position.copy(centre); }
    dirty = true;
  };
  const home = () => {
    camera.position.set(13.5, 6.5, 33);
    controls.target.set(0, 0, 0);
    controls.update();
    dirty = true;
  };

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // khung hẹp: lùi góc nhìn để tim không bị cắt hai bên
    camera.fov = Math.min(58, 32 * Math.max(1, 1.18 / (w / h)));
    camera.updateProjectionMatrix();
    dirty = true;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  home();
  controls.addEventListener('change', () => { dirty = true; });

  let raf = 0;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    controls.update();
    if (pivot.quaternion.angleTo(target) > 0.002 || heart.position.distanceToSquared(centre) > 1e-4) {
      pivot.quaternion.slerp(target, 0.14);
      heart.position.lerp(centre, 0.14);
      dirty = true;
    }
    if (!dirty) return;
    dirty = false;
    scene.updateMatrixWorld();
    clipWorld.copy(clipLocal).applyMatrix4(heart.matrixWorld);
    renderer.render(scene, camera);
    if (opts.onCompass) {
      const proj = (a: readonly [number, number, number]): [number, number] => {
        v3.set(...a).applyQuaternion(pivot.quaternion).applyQuaternion(camera.quaternion.clone().invert());
        return [v3.x, -v3.y];
      };
      opts.onCompass({ left: proj(BODY_LEFT), up: proj(BODY_SUPERIOR), front: proj(BODY_ANTERIOR) });
    }
  };
  loop();

  // --- nạp hình: ưu tiên .glb, lỗi thì dựng từ mô hình
  const loadGlb = async () => {
    const a = HEART_MODEL!;
    const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
    const gltf = await new GLTFLoader().loadAsync(assetUrl(a.url));
    const root = gltf.scene;
    root.quaternion.set(...a.quaternion);
    root.scale.setScalar(a.unitScale);
    root.position.set(-a.origin[0], -a.origin[1], -a.origin[2]).multiplyScalar(a.unitScale).applyQuaternion(root.quaternion);
    const names = Object.entries(a.layerMap).map(([k, v]) => [k.toLowerCase(), v] as const);
    root.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      const hit = names.find(([k]) => m.name.toLowerCase().startsWith(k));
      byLayer[hit?.[1] ?? 'myocardium'].push(m);
      m.visible = layers[hit?.[1] ?? 'myocardium'];
      for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
        mat.clippingPlanes = clipOn ? [clipWorld] : [];
        mat.side = T.DoubleSide;
        clippable.push(mat);
      }
      const es = a.esMorph ? m.morphTargetDictionary?.[a.esMorph] : undefined;
      if (es === 0 && m.morphTargetInfluences) beating.push(m);
    });
    heart.add(root);
    dirty = true;
  };
  const buildProcedural = async () => {
    const total = STRUCTURES.length + 1;
    let done = 0;
    for (const id of STRUCTURES) {
      const d = buildStructure(id, opts.variant);
      if (disposed) return;
      add(STYLE[id].layer, morphMesh(d, STYLE[id].color));
      opts.onProgress?.(++done, total);
      await new Promise((r) => setTimeout(r, 0));
    }
    if (disposed) return;
    for (const c of buildCoronaries(opts.variant)) add('coronaries', morphMesh(c, 0xe3b04b, 0.4));
    opts.onProgress?.(total, total);
  };
  void (async () => {
    if (HEART_MODEL) {
      try { await loadGlb(); opts.onProgress?.(1, 1); return; }
      catch { opts.onNotice?.('Không tải được mô hình .glb, đang dùng tim mô phỏng.'); }
    }
    for (const v of valves) add('valves', v.m);
    updateValves();
    await buildProcedural();
  })();

  return {
    setPhase(p) {
      phase = p;
      const k = contraction(p);
      const kx = extra?.(p) ?? 0;
      for (const m of beating) if (m.morphTargetInfluences) {
        m.morphTargetInfluences[0] = k;
        if (m.morphTargetInfluences.length > 1 && m.geometry.morphAttributes.position?.length === 2) m.morphTargetInfluences[1] = kx;
      }
      if (layers.valves) updateValves();
      dirty = true;
    },
    setSlice(pl, geo, image) {
      plane = pl;
      const nrm = new T.Vector3(...pl.normal);
      // giữ nửa phía sau mặt cắt, bỏ nửa phía người xem; chừa 1 mm để ảnh không bị cắt lẹm
      clipLocal.setFromNormalAndCoplanarPoint(nrm.clone().negate(), new T.Vector3(...pl.probe).addScaledVector(nrm, -0.05));
      if (slice) { heart.remove(slice); slice.geometry.dispose(); (slice.material as Material).dispose(); texture?.dispose(); }
      if (outline) { heart.remove(outline); outline.traverse((o) => { const m = o as Mesh; m.geometry?.dispose(); (m.material as Material | undefined)?.dispose?.(); }); }
      const N = 28, pos: number[] = [], uv: number[] = [], idx: number[] = [];
      const put = (x: number, d: number) => {
        pos.push(pl.probe[0] + pl.right[0] * x + pl.axis[0] * d, pl.probe[1] + pl.right[1] * x + pl.axis[1] * d, pl.probe[2] + pl.right[2] * x + pl.axis[2] * d);
        uv.push((geo.apexX + x * geo.pxPerCm) / geo.width, 1 - (geo.apexY + d * geo.pxPerCm) / geo.height);
      };
      put(0, 0);
      const edge = [new T.Vector3(pos[0], pos[1], pos[2])];
      for (let i = 0; i <= N; i++) {
        const th = ((i / N) * 2 - 1) * pl.halfAngle;
        put(Math.sin(th) * pl.depth, Math.cos(th) * pl.depth);
        edge.push(new T.Vector3(...(pos.slice(-3) as [number, number, number])));
        if (i) idx.push(0, i, i + 1);
      }
      edge.push(edge[0]);
      const g: BufferGeometry = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      texture = new T.CanvasTexture(image);
      texture.colorSpace = T.NoColorSpace;
      texture.minFilter = T.LinearFilter;
      texture.generateMipmaps = false;
      // vùng máu tối trong suốt một phần để thấy lòng buồng tim phía sau
      slice = new T.Mesh(g, new T.ShaderMaterial({
        uniforms: { map: { value: texture } }, transparent: true, depthWrite: false, side: T.DoubleSide,
        vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform sampler2D map; varying vec2 u; void main(){ vec3 c = texture2D(map, u).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c, mix(0.42, 0.97, smoothstep(0.04, 0.3, l))); }',
      }));
      slice.renderOrder = 2;
      const grp = new T.Group();
      grp.add(new T.Line(new T.BufferGeometry().setFromPoints(edge), new T.LineBasicMaterial({ color: 0xa8dfe6 })));
      // đầu dò: khối nhỏ, vạch chỉ điểm ở phía phải ảnh
      const probe = new T.Mesh(new T.BoxGeometry(1.5, 1.5, 0.75), new T.MeshStandardMaterial({ color: 0xcfd6e2, roughness: 0.5 }));
      const basis = new T.Matrix4().makeBasis(new T.Vector3(...pl.right), new T.Vector3(...pl.axis).negate(), nrm);
      probe.quaternion.setFromRotationMatrix(basis);
      probe.position.set(...pl.probe).addScaledVector(new T.Vector3(...pl.axis), -0.85);
      const mark = new T.Mesh(new T.BoxGeometry(0.16, 0.9, 0.3), new T.MeshBasicMaterial({ color: 0xa8dfe6 }));
      mark.position.set(0.8, 0, 0);
      probe.add(mark);
      grp.add(probe);
      outline = grp;
      heart.add(slice, grp);
      orient(true);
    },
    refreshSlice() { if (texture) { texture.needsUpdate = true; dirty = true; } },
    setLayers(l) {
      layers = l;
      for (const k of Object.keys(byLayer) as LayerId[]) for (const o of byLayer[k]) o.visible = l[k];
      if (l.valves) updateValves();
      dirty = true;
    },
    setClip(on) {
      clipOn = on;
      for (const m of clippable) { m.clippingPlanes = on ? [clipWorld] : []; m.needsUpdate = true; }
      dirty = true;
    },
    setOrientation(o) { orientation = o; orient(); },
    resetCamera: home,
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      texture?.dispose();
      scene.traverse((o) => { const m = o as Mesh; m.geometry?.dispose(); for (const x of m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : []) x.dispose(); });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
