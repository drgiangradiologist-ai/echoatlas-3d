import { fmt } from '@/lib/bands';
import { measuredVelocity } from '@/lib/calc/formulas';

/** Hình góc giữa chùm tia và dòng máu, kèm vận tốc thật và vận tốc đo được. */
export function DopplerAngle({ angleDeg, trueVelocity, unit }: { angleDeg: number; trueVelocity: number; unit: 'm/s' | 'cm/s' }) {
  const rad = (angleDeg * Math.PI) / 180;
  const m = measuredVelocity(trueVelocity, angleDeg);
  const L = 74, cx = 78, cy = 112;
  const bx = cx + Math.sin(rad) * L * 1.28, by = cy - Math.cos(rad) * L * 1.28;
  const r = 40;
  const bad = angleDeg > 20;
  return (
    <svg viewBox="0 0 220 130" className="h-full w-full" role="img" aria-label={`Góc ${angleDeg} độ: vận tốc thật ${fmt(trueVelocity)}, đo được ${fmt(m, 1)} ${unit}`}>
      <path d={`M${cx - 15} 126V8M${cx + 15} 126V8`} stroke="var(--color-edge)" strokeWidth="2" />
      <path d={`M${cx} ${cy}V${cy - L}m-6 10 6-10 6 10`} fill="none" stroke="var(--color-toward)" strokeWidth="3" />
      <path d={`M${cx} ${cy}L${bx} ${by}`} stroke={bad ? 'var(--color-severe)' : 'var(--color-caliper)'} strokeWidth="2" strokeDasharray="5 4" />
      {angleDeg > 3 && <path d={`M${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx + Math.sin(rad) * r} ${cy - Math.cos(rad) * r}`} fill="none" stroke="var(--color-bone)" strokeWidth="1.5" />}
      <g fontSize="14" fill="var(--color-text)" className="font-display">
        <text x="126" y="78" fontSize="20" fontWeight="600" fill={bad ? 'var(--color-severe)' : 'var(--color-text)'}>{angleDeg}°</text>
        <text x="126" y="98" fill="var(--color-muted)">Thật {fmt(trueVelocity)}</text>
        <text x="126" y="116">Đo {fmt(m, 1)} {unit}</text>
      </g>
    </svg>
  );
}
