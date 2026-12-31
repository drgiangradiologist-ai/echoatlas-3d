'use client';
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { SpectralId } from '@/data/views';
import type { CineClock } from '@/lib/echo-engine/cineClock';
import { DEFAULT_AMPS, drawSpectral, isRespiratory, SPECTRAL, type SpectralAmps } from '@/lib/echo-engine/spectral';
import { fmt } from '@/lib/bands';
import { useDerived } from '@/lib/store';
import { Segmented } from '../ui/Segmented';

const W = 900, H = 170;

/** Số đo của ca điều khiển từng phổ. */
const SOURCE: Partial<Record<SpectralId, string[]>> = {
  'cw-lvot-dyn': ['lvotMax'], 'pw-rvot': ['rvotAt'], 'cw-pr': ['prVel'], 'pw-tricuspid': ['tvEExp', 'tvResp'], 'pw-hv': ['hvRatio'],
  'pw-mitral': ['e', 'mvEExp', 'mvResp'], 'tdi-septal': ['eSeptal'], 'tdi-lateral': ['eLateral'], 'cw-av': ['avVmax', 'avAt'], 'cw-tr': ['trVmax'], 'tdi-rv': ['sPrime'],
  'cw-ar': ['arVmax', 'arPht'], 'cw-mitral': ['mvPht'], 'cw-mr': ['mrVmax'], 'pw-dao': ['aoEdv'],
};
/** Thứ tự ưu tiên: số đo của ca, rồi hình dạng phổ của bệnh đang minh hoạ, rồi giá trị bình thường. */
const ampsOf = (get: (id: string) => number | undefined, stage?: Partial<SpectralAmps>): SpectralAmps => {
  const b = { ...DEFAULT_AMPS, ...stage };
  const g = get('lvotMax');
  return {
    ...b,
    e: get('mvEExp') ?? get('e') ?? b.e, a: get('a') ?? b.a, eSeptal: get('eSeptal') ?? b.eSeptal, eLateral: get('eLateral') ?? b.eLateral,
    av: get('avVmax') ?? b.av, tr: get('trVmax') ?? b.tr, rvS: get('sPrime') ?? b.rvS,
    ar: get('arVmax') ?? b.ar, arPht: get('arPht') ?? b.arPht, msPht: get('mvPht') ?? b.msPht, mr: get('mrVmax') ?? b.mr,
    daoRev: get('aoEdv') ?? b.daoRev, avAt: get('avAt') ?? b.avAt,
    lvotDyn: g ? Math.sqrt(g / 4) : b.lvotDyn, rvotAt: get('rvotAt') ?? b.rvotAt, prEarly: get('prVel') ?? b.prEarly,
    prEnd: get('prVel') !== undefined ? get('prVel')! * 0.58 : b.prEnd,
    respMv: get('mvResp') ?? b.respMv, respTv: get('tvResp') ?? b.respTv, tvE: get('tvEExp') ?? b.tvE, hvRev: get('hvRatio') ?? b.hvRev,
  };
};

/** Phổ Doppler của mặt cắt đang xem. Nhập TR Vmax, E, AV Vmax… ở máy tính thì phổ đổi theo. */
export function SpectralStrip({ ids, clock, stageAmps }: { ids: readonly SpectralId[]; clock: CineClock; stageAmps?: Partial<SpectralAmps> }) {
  const [pick, setPick] = useState<SpectralId>(ids[0]);
  const id = ids.includes(pick) ? pick : ids[0];
  const { get } = useDerived();
  const amps = useMemo(() => ampsOf(get, stageAmps), [get, stageAmps]);
  const breathing = isRespiratory(id, amps);
  const fromCase = (SOURCE[id] ?? []).some((k) => get(k) !== undefined);
  const ref = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState({ up: 1, down: 1, y0: H / 2 });
  const phase = useSyncExternalStore(clock.subscribe, () => clock.phase, () => 0);
  useEffect(() => {
    const r = drawSpectral(ref.current!.getContext('2d', { willReadFrequently: true })!, W, H, { id, amps, showEcg: true });
    setScale({ up: r.up, down: r.down, y0: r.y0 });
  }, [id, amps]);
  return (
    <div className="border-t border-line p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <Segmented label="Phổ Doppler" size="sm" value={id} onChange={setPick} options={ids.map((s) => ({ value: s, label: SPECTRAL[s].label }))} />
        <span className="text-[13px] text-muted">{fromCase ? 'Biên độ theo số đo của ca hiện tại' : 'Biên độ minh hoạ, tự đổi khi nhập số đo'}</span>
      </div>
      <div className="relative">
        <canvas ref={ref} width={W} height={H} role="img" aria-label={`Phổ ${SPECTRAL[id].label} mô phỏng`} className="block h-[130px] w-full rounded bg-well" />
        <span className="num absolute top-4 right-1 text-[13px] text-muted">{fmt(scale.up)}</span>
        <span className="num absolute right-1 bottom-0 text-[13px] text-muted">−{fmt(scale.down)} {SPECTRAL[id].unit}</span>
        <div className="pointer-events-none absolute inset-y-0 w-px bg-bone" style={{ left: `${phase * 50}%` }} />
      </div>
      {breathing && <p className="mt-1 grid grid-cols-2 text-[13px] text-muted"><span>Nhịp thở ra</span><span>Nhịp hít vào</span></p>}
    </div>
  );
}
