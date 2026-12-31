/** Dựng và nhớ các khung B-mode. Chỉ giữ vài clip gần nhất để không tốn bộ nhớ trên máy tính bảng. */
import { FRAMES_PER_CYCLE } from './cycle';
import type { FlowScenario } from './flow';
import type { HeartVariant } from './heartModel';
import { resolvePlane, type PlaneSpec, type PlaneTweak, type ScanPlane } from './scanPlane';
import { renderSector, sectorGeometry, type SectorArtifacts, type SectorGeometry } from './sector';

export interface ClipSpec {
  plane: PlaneSpec;
  tweak?: PlaneTweak;
  variant?: HeartVariant;
  artifacts?: SectorArtifacts;
  color?: FlowScenario | null;
  nearField?: 'chest' | 'liver' | 'esophagus';
}

export interface Clip {
  key: string;
  plane: ScanPlane;
  geo: SectorGeometry;
  frames: (ImageData | undefined)[];
  sharp: boolean[];
  /** chiều sâu nhỏ → giới hạn Nyquist cao hơn, như máy thật */
  nyquist: number;
}

export const nyquistFor = (depth: number) => (depth > 14 ? 0.62 : 0.7);

const HEIGHT = 440;
const MAX_CLIPS = 3;
const clips: Clip[] = [];

export function getClip(spec: ClipSpec, height = HEIGHT): Clip {
  const key = JSON.stringify([spec, height]);
  const hit = clips.findIndex((c) => c.key === key);
  if (hit >= 0) {
    const [c] = clips.splice(hit, 1);
    clips.unshift(c);
    return c;
  }
  const plane = resolvePlane(spec.plane, spec.tweak);
  const clip: Clip = { key, plane, geo: sectorGeometry(plane, height), frames: new Array(FRAMES_PER_CYCLE), sharp: new Array(FRAMES_PER_CYCLE).fill(false), nyquist: nyquistFor(plane.depth) };
  clips.unshift(clip);
  clips.length = Math.min(clips.length, MAX_CLIPS);
  return clip;
}

export function renderFrame(clip: Clip, spec: ClipSpec, frame: number, sharp: boolean): ImageData {
  const have = clip.frames[frame];
  if (have && (clip.sharp[frame] || !sharp)) return have;
  const img = have ?? new ImageData(clip.geo.width, clip.geo.height);
  if (have) img.data.fill(0);
  renderSector(
    {
      phase: frame / FRAMES_PER_CYCLE, plane: clip.plane, variant: spec.variant, artifacts: spec.artifacts, nearField: spec.nearField,
      color: spec.color ? { scenario: spec.color, nyquist: clip.nyquist } : null,
      beams: sharp ? 168 : 96, samples: sharp ? 260 : 150,
    },
    clip.geo, img.data,
  );
  clip.frames[frame] = img;
  clip.sharp[frame] = sharp;
  return img;
}
