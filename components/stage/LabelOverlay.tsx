'use client';
import { useMemo, useSyncExternalStore } from 'react';
import type { CineClock } from '@/lib/echo-engine/cineClock';
import { landmarkPosition, landmarkVisible, type MovingLandmark } from '@/lib/echo-engine/landmarks';
import type { OverlayGeometry } from './CineLoop2D';

/** Tên ngắn trên ảnh; tên đầy đủ hai thứ tiếng hiện khi chạm. */
const SHORT: Record<string, string> = {
  lv: 'LV', rv: 'RV', la: 'LA', ra: 'RA', rvot: 'RVOT', root: 'Gốc ĐMC', asc: 'ĐMC lên', arch: 'Quai ĐMC', desc: 'ĐMC xuống', pa: 'ĐMP', ivc: 'IVC', svc: 'SVC', hv: 'TM gan', pv: 'TM phổi', effusion: 'Dịch', pleural: 'Dịch MP', clot: 'Huyết khối',
  mv: 'MV', tv: 'TV', av: 'AV', pvv: 'PV',
  antsept: 'Vách trước', infsept: 'Vách dưới', inf: 'Dưới', inflat: 'Dưới bên', antlat: 'Trước bên', ant: 'Trước', rvfw: 'Thành RV', pap: 'Cơ nhú',
};

interface Props {
  geo: OverlayGeometry;
  clock: CineClock;
  landmarks: MovingLandmark[];
  mode: 'study' | 'quiz';
  selected: string | null;
  onSelect: (id: string | null) => void;
  /** quiz: cấu trúc đang hỏi */
  target?: string;
}

export function LabelOverlay({ geo, clock, landmarks, mode, selected, onSelect, target }: Props) {
  const frame = useSyncExternalStore(clock.subscribe, () => clock.frame, () => 0);
  const pts = useMemo(
    () => landmarks.filter((l) => landmarkVisible(l, frame / 48)).map((l) => {
      const [x, d] = landmarkPosition(l, frame / 48);
      return { l, x: geo.apexX + x * geo.pxPerCm, y: geo.apexY + d * geo.pxPerCm };
    }),
    [landmarks, frame, geo],
  );
  return (
    <svg className="absolute inset-0 h-full w-full overflow-hidden" viewBox={`0 0 ${geo.width} ${geo.height}`} role="group" aria-label={mode === 'study' ? 'Nhãn giải phẫu' : 'Điểm cần nhận diện'}>
      {mode === 'study'
        ? pts.map(({ l, x, y }) => {
            const on = selected === l.id;
            const text = SHORT[l.id] ?? l.vi;
            const w = text.length * 7.2 + 14;
            const cx = Math.max(w / 2 + 2, Math.min(geo.width - w / 2 - 2, x));
            return (
              <g key={l.id} transform={`translate(${cx} ${y})`} role="button" tabIndex={0} aria-label={`${l.vi}, ${l.en}`} aria-pressed={on} className="cursor-pointer outline-offset-4"
                onClick={() => onSelect(on ? null : l.id)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(on ? null : l.id); } }}>
                <rect x={-Math.max(22, w / 2)} y={-18} width={Math.max(44, w)} height={36} fill="transparent" />
                <rect x={-w / 2} y={-11} width={w} height={22} rx={4} fill={on ? '#e9e4d8' : 'rgb(6 10 19 / 0.62)'} />
                <text textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight={600} fill={on ? '#141a26' : '#e6ebf4'} className="font-display select-none">{text}</text>
              </g>
            );
          })
        : pts.filter((p) => p.l.id === target).map(({ l, x, y }) => (
            <g key={l.id} transform={`translate(${x} ${y})`}>
              <circle r={15} fill="rgb(6 10 19 / 0.45)" stroke="#e9e4d8" strokeWidth={2} />
              <text textAnchor="middle" dominantBaseline="central" fontSize={16} fontWeight={600} fill="#e9e4d8" className="font-display">?</text>
            </g>
          ))}
    </svg>
  );
}
