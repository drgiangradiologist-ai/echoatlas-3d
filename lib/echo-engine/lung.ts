/**
 * Ảnh phổi minh hoạ. Không lấy từ mô hình tim: dưới màng phổi là ảnh giả (artifact), nên vẽ thẳng theo quy luật tạo ảnh giả
 * (A-line lặp lại mỗi khoảng cách da – màng phổi, B-line đi hết màn hình và xoá A-line).
 */
export type LungPattern = 'a-lines' | 'b-lines' | 'effusion' | 'consolidation' | 'mmode-sliding' | 'mmode-still';

const clamp = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const bump = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));

export function drawLung(ctx: CanvasRenderingContext2D, w: number, h: number, pattern: LungPattern) {
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const img = ctx.createImageData(w, h);
  // nhiễu đốm kéo dài theo chiều ngang như ảnh thật
  const grain = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    let a = rnd();
    for (let x = 0; x < w; x++) { a = a * 0.72 + rnd() * 0.28; grain[y * w + x] = clamp((a - 0.2) * 1.65); }
  }
  const PL = 0.27; // độ sâu màng phổi, tỉ lệ theo chiều cao ảnh
  const mmode = pattern === 'mmode-sliding' || pattern === 'mmode-still';
  const blines = [[0.33, 0.026], [0.46, 0.034], [0.6, 0.022], [0.7, 0.03]];
  for (let yi = 0; yi < h; yi++) {
    const y = yi / h;
    const wobble = rnd() * 0.5 + 0.5; // cường độ từng dòng, dùng cho M-mode
    for (let xi = 0; xi < w; xi++) {
      const x = xi / w, n = grain[yi * w + xi];
      let g: number;
      const bow = 0.012 * Math.cos((x - 0.5) * 5);
      const pl = PL + (mmode ? 0 : 0.012 - bow);
      if (y < pl - 0.008) {
        // da, cơ gian sườn: các lớp song song
        g = 0.16 + 0.34 * n + 0.22 * (bump(y, 0.03, 0.012) + bump(y, 0.11, 0.008) + bump(y, 0.17, 0.007));
        if (mmode) g = 0.12 + 0.5 * wobble * (0.7 + 0.3 * n);
      } else if (mmode) {
        g = bump(y, pl, 0.01) * 1.05 + (pattern === 'mmode-sliding' ? 0.12 + 0.55 * rnd() : 0.08 + 0.5 * wobble * (0.75 + 0.25 * n));
        g *= y > pl + 0.02 ? 1 - 0.45 * (y - pl) : 1;
      } else {
        g = 1.15 * bump(y, pl, 0.0085);
        const depth = (y - pl) / (1 - pl);
        const back = 0.1 + 0.16 * n;
        if (pattern === 'a-lines') {
          g += back * (1 - 0.7 * depth);
          for (let k = 2; k <= 3; k++) g += (k === 2 ? 0.62 : 0.34) * bump(y, pl * k, 0.0085) * (0.75 + 0.25 * n);
        } else if (pattern === 'b-lines') {
          g += back * 0.7;
          for (const [c, s] of blines) g += (0.78 - 0.16 * depth) * bump(x, c + (c - 0.5) * 0.12 * depth, s * (0.55 + 0.75 * depth)) * (0.6 + 0.4 * n) * (y > pl ? 1 : 0);
        } else if (pattern === 'effusion') {
          // dịch trống âm, phổi xẹp trôi bên trong, vòm hoành và gan/lách phía phải ảnh
          const dome = Math.hypot((x - 1.12) / 0.62, (y - 0.86) / 0.52);
          const lung = Math.hypot((x - 0.39) / 0.135, (y - 0.47) / 0.17);
          if (dome < 0.97) g += 0.22 + 0.3 * n;
          else if (dome < 1.03) g = 1.05;
          else if (lung < 1) g += 0.32 + 0.4 * n + (lung > 0.9 ? 0.25 : 0);
          else g += 0.015 + 0.03 * n + (y > 0.93 ? 0.55 : 0);
        } else {
          // đông đặc: hồi âm như gan, có chấm khí sáng
          const edge = 0.62 + 0.05 * Math.sin(x * 21) + 0.03 * Math.sin(x * 47);
          g += y < edge ? 0.2 + 0.34 * n : y < edge + 0.02 ? 0.9 : back + 0.16 * n;
          for (const [cx, cy] of [[0.36, 0.42], [0.42, 0.47], [0.5, 0.44], [0.57, 0.5], [0.46, 0.54], [0.63, 0.43]]) g += 0.85 * Math.exp(-(((x - cx) / 0.018) ** 2 + ((y - cy) / 0.011) ** 2));
        }
      }
      if (!mmode) {
        // hai xương sườn: bờ sáng, bóng lưng phía sau
        for (const c of [0.1, 0.9]) {
          const r = Math.hypot((x - c) / 0.115, (y - 0.225) / 0.06);
          if (r < 1.12 && y < 0.225) g = r > 0.86 ? 0.85 : 0.12;
          else if (Math.abs(x - c) < 0.115 && y >= 0.225) g *= 0.13;
        }
        g *= 1 - 0.25 * Math.abs(x - 0.5);
      }
      const p = Math.min(255, clamp(g) * (0.8 + 0.2 * n) * 262), i = (yi * w + xi) * 4;
      img.data[i] = p; img.data[i + 1] = p; img.data[i + 2] = p * 0.97; img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}
