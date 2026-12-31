/**
 * MANIFEST TÀI NGUYÊN THẬT.
 * Để trống → ứng dụng tự dựng tim 3D và clip mô phỏng. Điền đường dẫn (file trong /public) → dùng file thật,
 * và tự quay về bản mô phỏng nếu file lỗi.
 */
import type { ViewId } from './views';

export type LayerId = 'myocardium' | 'chambers' | 'vessels' | 'valves' | 'coronaries';

export interface HeartModelAsset {
  /** ví dụ '/models/heart.glb' (đã nén Draco thì cần thêm decoder, xem README) */
  url: string;
  /** cm trên một đơn vị của file */
  unitScale: number;
  /** tâm vòng van hai lá trong hệ toạ độ của file */
  origin: [number, number, number];
  /** quaternion đưa trục file về hệ toạ độ tim (x: thành bên, y: thành trước, z: mỏm) */
  quaternion: [number, number, number, number];
  /** tên node (so khớp phần đầu, không phân biệt hoa thường) → lớp bật/tắt */
  layerMap: Record<string, LayerId>;
  /** tên morph target cho cuối tâm thu, nếu có */
  esMorph?: string;
}

export interface CineAsset {
  /** ví dụ '/cine/a4c.mp4' — chỉ dùng clip đã ẩn danh */
  src: string;
  fps: number;
  frames: number;
  edFrame: number;
  esFrame: number;
}

export const HEART_MODEL: HeartModelAsset | null = null;

export const CINE: Partial<Record<ViewId, CineAsset>> = {
  // a4c: { src: '/cine/a4c.mp4', fps: 50, frames: 48, edFrame: 0, esFrame: 17 },
};
