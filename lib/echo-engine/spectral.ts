/** Vẽ dải phổ Doppler đồng bộ với chu chuyển tim. Biên độ lấy từ số đo của ca nếu đã nhập. */
import type { SpectralId } from '@/data/views';
import { ecg, tissueA, tissueE, tissueS, waveA, waveDagger, waveE, waveEjection, waveHoloSystolic } from './cycle';

export interface SpectralDef {
  label: string;
  unit: string;
  /** thang đo dương / âm */
  up: number;
  down: number;
  /** đặc: CW; rỗng: PW dòng tầng */
  filled: boolean;
}

export type SpectralFlaw = 'low-gain' | 'over-gain' | 'aliasing' | 'incomplete';

export interface SpectralAmps {
  e: number; a: number; eSeptal: number; eLateral: number; lvot: number; av: number; tr: number; rvS: number;
  /** hở van ĐMC: Vmax (m/s) và thời gian nửa áp lực (ms) */
  ar: number; arPht: number;
  /** dòng qua van hai lá hẹp: đỉnh sóng E (m/s) và PHT (ms) */
  ms: number; msPht: number;
  mr: number;
  /** 1 = chỉ hở nửa sau tâm thu (sa van) */
  mrLate: number;
  /** sóng S tĩnh mạch phổi (m/s); âm = đảo ngược tâm thu */
  pvS: number;
  /** ĐMC xuống: vận tốc dòng đảo cuối tâm trương (cm/s); 0 = chỉ đảo ngắn đầu tâm trương */
  daoRev: number;
  /** sóng S tĩnh mạch gan (m/s); âm = về tim (bình thường), dương = đảo ngược */
  hvS: number;
  /** 1 = phổ hở ba lá hình tam giác, đạt đỉnh sớm */
  trEarly: number;
  /** thời gian tăng tốc của phổ van ĐMC (ms); 0 = hình dạng mặc định */
  avAt: number;
  /** LVOT bị cản động: vận tốc đỉnh cuối tâm thu (m/s) */
  lvotDyn: number;
  /** RVOT: vận tốc đỉnh (m/s), thời gian tăng tốc (ms), khuyết giữa tâm thu (0/1) */
  rvotV: number; rvotAt: number; rvotNotch: number;
  /** hở van ĐMP: vận tốc đầu và cuối tâm trương (m/s) */
  prEarly: number; prEnd: number;
  /** % sóng E hai lá giảm khi hít vào; % sóng E ba lá tăng khi hít vào */
  respMv: number; respTv: number;
  /** sóng E ba lá lúc thở ra (m/s) */
  tvE: number;
  /** TM gan: vận tốc đảo ngược cuối tâm trương lúc thở ra, chia cho sóng D xuôi dòng */
  hvRev: number;
  /** hệ số cho s′ và a′ vòng van hai lá (1 = bình thường); amyloid làm cả ba sóng đều thấp */
  annulus: number;
  /** tĩnh mạch cửa: mức dao động (Vmax − Vmin)/Vmax, 0–1; trên 1 = có lúc đảo chiều */
  portalPf: number;
  /** tĩnh mạch trong thận: 0 liên tục, 1 hai pha, 2 một pha (chỉ còn sóng D) */
  renal: number;
  /** ống động mạch: vận tốc đỉnh tâm thu và cuối tâm trương (m/s); dương = trái sang phải */
  pdaSys: number; pdaEnd: number;
}
export const DEFAULT_AMPS: SpectralAmps = {
  e: 0.85, a: 0.6, eSeptal: 9, eLateral: 12, lvot: 1.0, av: 1.3, tr: 2.4, rvS: 13,
  ar: 4.2, arPht: 300, ms: 2.1, msPht: 200, mr: 5, mrLate: 0, pvS: 0.55, daoRev: 24, hvS: -0.45, trEarly: 0, avAt: 0,
  lvotDyn: 4, rvotV: 0.8, rvotAt: 130, rvotNotch: 0, prEarly: 1.4, prEnd: 0.8, respMv: 0, respTv: 0, tvE: 0.5, hvRev: 0, annulus: 1, portalPf: 0.12, renal: 0, pdaSys: 3.2, pdaEnd: 2.4,
};

/** Chu kỳ dùng để đổi ms sang phase khi vẽ (70 lần/phút). */
const CYCLE_MS = 860;
const AVC = 0.37, MVO = 0.42;
/** Dốc tâm trương tuyến tính theo PHT: vận tốc còn 70,7% đỉnh sau đúng một PHT. */
const phtSlope = (phase: number, start: number, pht: number) => {
  if (phase < start - 0.05) return 0;
  if (phase < start) return (phase - start + 0.05) / 0.05;
  return Math.max(0, 1 - (0.2929 * (phase - start) * CYCLE_MS) / pht);
};
/** Phổ tống máu có thời gian tăng tốc cho trước. */
const ejectionWithAt = (phase: number, atMs: number, t1 = 0.36) => {
  const t0 = 0.055, peak = t0 + Math.min(atMs / CYCLE_MS, 0.2);
  if (phase <= t0 || phase >= t1) return 0;
  return phase < peak ? Math.sin(((phase - t0) / (peak - t0)) * (Math.PI / 2)) ** 1.2 : Math.cos(((phase - peak) / (t1 - peak)) * (Math.PI / 2)) ** 0.8;
};

export const SPECTRAL: Record<SpectralId, SpectralDef> = {
  'pw-mitral': { label: 'PW hai lá', unit: 'm/s', up: 1.4, down: 0.4, filled: false },
  'tdi-septal': { label: 'TDI vách', unit: 'cm/s', up: 12, down: 16, filled: false },
  'tdi-lateral': { label: 'TDI bên', unit: 'cm/s', up: 12, down: 18, filled: false },
  'pw-lvot': { label: 'PW LVOT', unit: 'm/s', up: 0.4, down: 1.6, filled: false },
  'cw-av': { label: 'CW van ĐMC', unit: 'm/s', up: 0.6, down: 2.4, filled: true },
  'cw-tr': { label: 'CW hở ba lá', unit: 'm/s', up: 0.6, down: 3.4, filled: true },
  'tdi-rv': { label: 'TDI vòng van ba lá', unit: 'cm/s', up: 18, down: 20, filled: false },
  'cw-ar': { label: 'CW hở van ĐMC', unit: 'm/s', up: 5, down: 1.6, filled: true },
  'cw-mitral': { label: 'CW qua van hai lá', unit: 'm/s', up: 2.6, down: 0.6, filled: true },
  'cw-mr': { label: 'CW hở hai lá', unit: 'm/s', up: 1.4, down: 6, filled: true },
  'pw-pv': { label: 'PW tĩnh mạch phổi', unit: 'm/s', up: 0.9, down: 0.6, filled: false },
  'pw-dao': { label: 'PW ĐMC xuống', unit: 'm/s', up: 0.7, down: 1.4, filled: false },
  'pw-hv': { label: 'PW tĩnh mạch gan', unit: 'm/s', up: 0.6, down: 0.8, filled: false },
  'cw-lvot-dyn': { label: 'CW LVOT', unit: 'm/s', up: 0.8, down: 4.5, filled: true },
  'pw-rvot': { label: 'PW RVOT', unit: 'm/s', up: 0.3, down: 1.2, filled: false },
  'cw-pr': { label: 'CW hở van ĐMP', unit: 'm/s', up: 2.6, down: 1.2, filled: true },
  'pw-tricuspid': { label: 'PW ba lá', unit: 'm/s', up: 1.2, down: 0.4, filled: false },
  'pw-portal': { label: 'PW tĩnh mạch cửa', unit: 'cm/s', up: 30, down: 14, filled: false },
  'pw-renal': { label: 'PW tĩnh mạch trong thận', unit: 'cm/s', up: 8, down: 24, filled: false },
  'cw-pda': { label: 'Doppler ống động mạch', unit: 'm/s', up: 3.6, down: 1.2, filled: true },
};

/** Phổ nào đổi theo hô hấp: vẽ cả nhịp thở ra lẫn nhịp hít vào. */
export const isRespiratory = (id: SpectralId, a: SpectralAmps) =>
  (id === 'pw-mitral' && a.respMv > 0) || (id === 'pw-tricuspid' && a.respTv > 0) || (id === 'pw-hv' && a.hvRev > 0);
/** Mức hít vào (0–1) của từng nhịp: 2 nhịp = thở ra rồi hít vào; nhiều nhịp hơn = chu kỳ thở 4 nhịp. */
export const inspiration = (beat: number, beats: number) => (beats <= 2 ? beat % 2 : (1 - Math.cos((beat * Math.PI) / 2)) / 2);

/** Vận tốc có dấu tại một phase (dương = về phía đầu dò). `insp`: 0 = thở ra, 1 = hít vào. */
export function spectralValue(id: SpectralId, phase: number, a: SpectralAmps, insp = 0): number {
  switch (id) {
    case 'pw-mitral': return (waveE(phase) * a.e + waveA(phase) * a.a) * (1 - (a.respMv / 100) * insp);
    case 'pw-tricuspid': return (waveE(phase) * a.tvE + waveA(phase) * a.tvE * 0.7) * (1 + (a.respTv / 100) * insp);
    case 'cw-lvot-dyn': return -waveDagger(phase) * a.lvotDyn;
    case 'pw-rvot': {
      const base = ejectionWithAt(phase, a.rvotAt, 0.38);
      const notch = a.rvotNotch > 0 ? 1 - 0.62 * a.rvotNotch * Math.exp(-(((phase - 0.24) / 0.022) ** 2)) : 1;
      return -base * notch * a.rvotV;
    }
    case 'cw-pr': {
      if (phase < 0.4) return -waveEjection(phase) * 0.9;
      const u = (phase - 0.4) / 0.6;
      return Math.min(1, u / 0.05) * (a.prEarly + (a.prEnd - a.prEarly) * Math.min(1, u * 1.15)) * Math.min(1, (1 - u) / 0.03);
    }
    case 'tdi-septal': return tissueS(phase) * 7 * a.annulus - tissueE(phase) * a.eSeptal - tissueA(phase) * 9 * a.annulus;
    case 'tdi-lateral': return tissueS(phase) * 8.5 * a.annulus - tissueE(phase) * a.eLateral - tissueA(phase) * 9.5 * a.annulus;
    case 'tdi-rv': return tissueS(phase) * a.rvS - tissueE(phase) * 12 - tissueA(phase) * 13;
    case 'pw-lvot': return -waveEjection(phase) * a.lvot;
    case 'cw-av': return -(a.avAt > 0 ? ejectionWithAt(phase, a.avAt) : waveEjection(phase)) * a.av;
    case 'cw-tr': {
      if (a.trEarly <= 0) return -waveHoloSystolic(phase) * a.tr;
      const t = phase < 0.02 || phase > 0.4 ? 0 : phase < 0.1 ? (phase - 0.02) / 0.08 : ((0.4 - phase) / 0.3) ** 1.35;
      return -t * a.tr;
    }
    // hở van ĐMC nhìn từ mỏm: dòng hướng về đầu dò; kèm dòng tống máu bình thường ở phía dưới đường nền
    case 'cw-ar': return phase < 0.02 ? Math.max(0, phtSlope(0.99, MVO, a.arPht)) * a.ar * (1 - phase / 0.02) : phase >= AVC ? phtSlope(phase, MVO, a.arPht) * a.ar : -waveEjection(phase) * 1.3;
    case 'cw-mitral': return phase < 0.4 || phase > 0.985 ? 0 : (phtSlope(phase, 0.46, a.msPht) + waveA(phase) * 0.45 * Math.min(1, 220 / a.msPht + 0.25)) * a.ms * Math.min(1, (0.985 - phase) / 0.04);
    case 'cw-mr': return phase >= 0.41 && phase < 0.985 ? waveE(phase) * 1.1 : -waveHoloSystolic(phase) * a.mr * (a.mrLate > 0 ? Math.min(1, Math.max(0, (phase < 0.41 ? phase - 0.19 : 0) / 0.05)) : 1);
    case 'pw-pv': return tissueS(phase * 0.85) * a.pvS + waveE(phase - 0.02) * 0.5 - waveA(phase) * 0.25;
    case 'pw-dao': {
      if (phase < 0.37) return -waveEjection(phase) * 1.1;
      const u = (phase - 0.37) / 0.63, edv = a.daoRev / 100;
      const early = 0.35 * Math.min(1, u / 0.06) * Math.exp(-u / 0.12);
      return early + edv * Math.min(1, u / 0.08) * (1.5 - 0.5 * u);
    }
    case 'pw-hv': return tissueS(phase * 0.85) * a.hvS - waveE(phase - 0.02) * 0.38 + waveA(phase) * 0.18
      + (a.hvRev > 0 ? a.hvRev * 0.38 * (1 - insp) * Math.exp(-(((phase - 0.72) / 0.055) ** 2)) : 0);
    // áp lực nhĩ phải cao nhất cuối tâm thu nên dòng cửa thấp nhất lúc đó
    case 'pw-portal': return 21 * (1 - a.portalPf * (0.5 - 0.5 * Math.cos(2 * Math.PI * (phase - 0.86))));
    case 'pw-renal': {
      const s = Math.exp(-(((phase - 0.2) / 0.11) ** 2)), d = Math.exp(-(((phase - 0.62) / 0.13) ** 2));
      const flat = Math.max(0, 1 - a.renal);
      return -(flat * 13 + (1 - flat) * (Math.max(0, 2 - a.renal) * 15 * s + 16 * d));
    }
    case 'cw-pda': {
      const e = waveEjection(phase), decay = phase < 0.36 ? 1 : 1 - (phase - 0.36) / 0.64;
      return a.pdaEnd + (a.pdaSys - a.pdaEnd) * Math.max(e, 0.55 * decay * decay * (phase > 0.16 ? 1 : phase / 0.16));
    }
  }
}

const niceScale = (peak: number, base: number) => (peak <= base * 0.92 ? base : Math.ceil((peak * 1.18) * 2) / 2);

export function spectralScale(id: SpectralId, amps: SpectralAmps) {
  const d = SPECTRAL[id];
  let hi = 0, lo = 0;
  for (let i = 0; i < (isRespiratory(id, amps) ? 192 : 96); i++) {
    const v = spectralValue(id, (i % 96) / 96, amps, i < 96 ? 0 : 1);
    hi = Math.max(hi, v); lo = Math.min(lo, v);
  }
  return { up: niceScale(hi, d.up), down: niceScale(-lo, d.down) };
}

export function drawSpectral(
  ctx: CanvasRenderingContext2D, w: number, h: number,
  o: { id: SpectralId; amps: SpectralAmps; flaw?: SpectralFlaw; beats?: number; showEcg?: boolean },
) {
  const { id, amps, flaw, beats = 2 } = o;
  const def = SPECTRAL[id];
  const { up, down } = flaw === 'aliasing' ? { up: 0.45, down: 0.45 } : spectralScale(id, amps);
  const top = o.showEcg ? 16 : 4;
  const H = h - top - 2;
  const y0 = top + (H * up) / (up + down);
  const k = H / (up + down);
  ctx.fillStyle = '#04070d';
  ctx.fillRect(0, 0, w, h);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const gain = flaw === 'low-gain' ? 0.3 : flaw === 'over-gain' ? 1.7 : 1;
  const noise = flaw === 'over-gain' ? 0.3 : 0.05;
  const img = ctx.getImageData(0, 0, w, h);
  const col = Math.max(1, Math.round(w / 420));
  for (let x = 0; x < w; x += col) {
    const phase = (x / w) * beats;
    let v = spectralValue(id, phase % 1, amps, inspiration(Math.floor(phase), beats));
    if (flaw === 'incomplete' && Math.abs(v) > 0) {
      const t = phase % 1;
      if (t > 0.13 && t < 0.24) v *= 0.55 + rnd() * 0.1; // đỉnh phổ không thấy
    }
    for (let y = top; y < h - 1; y++) {
      const u = (y0 - y) / k;
      // aliasing: vận tốc vượt thang quấn sang phía đối diện
      let amp = 0;
      const span = up + down;
      for (const shift of flaw === 'aliasing' ? [0, span, -span, 2 * span] : [0]) {
        const vv = u + shift;
        if (v !== 0 && Math.sign(vv) === Math.sign(v) && Math.abs(vv) <= Math.abs(v) * (flaw === 'over-gain' ? 1.1 : 1)) {
          const q = Math.abs(vv) / Math.abs(v);
          const edge = Math.exp(-(((q - 0.93) / (def.filled ? 0.2 : 0.09)) ** 2));
          amp = Math.max(amp, def.filled || flaw === 'over-gain' ? 0.42 + 0.5 * edge : 0.08 + 0.9 * edge);
        }
      }
      amp *= 0.62 + 0.55 * rnd();
      if (rnd() < noise) amp += (flaw === 'over-gain' ? 0.5 : 0.12) * rnd();
      const g = Math.min(255, amp * gain * 255);
      if (g < 6) continue;
      for (let c = 0; c < col && x + c < w; c++) {
        const i = (y * w + x + c) * 4;
        img.data[i] = g; img.data[i + 1] = g; img.data[i + 2] = g * 0.96;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  ctx.strokeStyle = 'rgba(154,168,191,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, Math.round(y0) + 0.5); ctx.lineTo(w, Math.round(y0) + 0.5); ctx.stroke();
  if (o.showEcg) {
    ctx.strokeStyle = '#7ce38b';
    ctx.beginPath();
    for (let x = 0; x <= w; x++) {
      const y = 13 - ecg(((x / w) * beats) % 1) * 10;
      if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  return { y0, k, up, down };
}
