/** Đồng hồ chung của 2D, 3D, ECG và phổ Doppler: một nguồn thời gian nên mọi khung luôn khớp nhau. */
import { FRAMES_PER_CYCLE } from './cycle';

export class CineClock {
  frame = 0;
  playing = false;
  /** 1 = tốc độ thật */
  speed = 0.5;
  /** giây cho một chu chuyển ở tốc độ thật */
  cycle = 0.9;
  private subs = new Set<() => void>();
  private raf = 0;
  private last = 0;
  private acc = 0;

  get phase() { return this.frame / FRAMES_PER_CYCLE; }

  subscribe = (f: () => void) => {
    this.subs.add(f);
    return () => { this.subs.delete(f); };
  };
  private emit() { this.subs.forEach((f) => f()); }

  seek(frame: number) {
    const f = ((Math.round(frame) % FRAMES_PER_CYCLE) + FRAMES_PER_CYCLE) % FRAMES_PER_CYCLE;
    if (f === this.frame) return;
    this.frame = f;
    this.emit();
  }
  step(n: number) { this.pause(); this.seek(this.frame + n); }

  play() {
    if (this.playing) return;
    this.playing = true;
    this.last = performance.now();
    this.acc = 0;
    const tick = (t: number) => {
      if (!this.playing) return;
      this.acc += Math.min(120, t - this.last);
      this.last = t;
      const per = (this.cycle * 1000) / FRAMES_PER_CYCLE / this.speed;
      const n = Math.floor(this.acc / per);
      if (n > 0) {
        this.acc -= n * per;
        this.seek(this.frame + n);
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
    this.emit();
  }
  pause() {
    if (!this.playing) return;
    this.playing = false;
    cancelAnimationFrame(this.raf);
    this.emit();
  }
  setSpeed(s: number) { this.speed = s; this.emit(); }
}
