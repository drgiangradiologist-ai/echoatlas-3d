'use client';
import { useMemo, useState } from 'react';
import { bandIndex, bandsOf, fmt, limitsFor, rowApplies } from '@/lib/bands';
import { OUTPUTS, type OutputId } from '@/lib/calc/derive';
import { useApp, useDerived } from '@/lib/store';
import type { CutoffRow, Sex } from '@/lib/types';
import { LEVEL_COLOR } from '../ui/level';
import { Segmented } from '../ui/Segmented';
import { SourceBadge } from '../ui/SourceBadge';

type Scope = 'all' | 'indexed' | 'measured';

/** Bảng ngưỡng lọc theo giới tính của ca và theo BSA; ô chứa giá trị của ca hiện tại được làm nổi. */
export function CutoffTable({ rows }: { rows: CutoffRow[] }) {
  const sex = useApp((s) => s.sex);
  const setSex = useApp((s) => s.setSex);
  const [both, setBoth] = useState(false);
  const [scope, setScope] = useState<Scope>('all');
  const { get: raw } = useDerived();
  const prosthesis = useApp((s) => s.report.prosthesis);
  const hasIndexed = rows.some((r) => r.indexed);
  const valueOf = useMemo(() => (r: CutoffRow) => (r.measurement && rowApplies(r, prosthesis) ? raw(r.measurement) : undefined), [raw, prosthesis]);
  const measured = rows.filter((r) => valueOf(r) !== undefined).length;
  const shown = useMemo(
    () => rows.filter((r) => scope === 'all' || (scope === 'indexed' ? r.indexed : valueOf(r) !== undefined)),
    [rows, scope, valueOf],
  );
  const sexed = (r: CutoffRow) => !!r.limits.male || !!r.limits.female;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {rows.some(sexed) && <Segmented label="Giới tính áp dụng" size="sm" value={both ? 'both' : sex} onChange={(v) => { if (v === 'both') setBoth(true); else { setBoth(false); setSex(v as Sex); } }}
          options={[{ value: 'male', label: 'Nam' }, { value: 'female', label: 'Nữ' }, { value: 'both', label: 'Cả hai' }]} />}
        <Segmented label="Lọc thông số" size="sm" value={scope} onChange={(v) => setScope(v as Scope)}
          options={[{ value: 'all', label: `Tất cả (${rows.length})` }, ...(hasIndexed ? [{ value: 'indexed' as const, label: 'Chia theo BSA' }] : []), { value: 'measured', label: `Đã đo (${measured})` }]} />
      </div>
      {shown.length === 0 && <p className="rounded-md border border-line px-4 py-6 text-center text-muted">Chưa có số đo nào của bảng này. Nhập ở máy tính bên dưới để thấy ca hiện tại nằm ở mức nào.</p>}
      <div className="divide-y divide-line rounded-lg border border-line bg-panel">
        {shown.map((r) => (
          <div key={r.id} id={`cutoff-${r.id}`} className="grid gap-x-4 gap-y-2 p-3 sm:grid-cols-[minmax(150px,1fr)_minmax(0,2.4fr)]">
            <div className="min-w-0">
              <p className="font-medium">{r.parameter.vi}{r.unit && <span className="text-[13px] font-normal text-muted"> {r.unit}</span>}</p>
              <p className="text-[13px] text-muted">{r.parameter.en !== r.parameter.vi && r.parameter.en}</p>
              <div className="mt-1.5"><SourceBadge source={r.source} /></div>
            </div>
            <div className="min-w-0">
              {(both && sexed(r) ? (['male', 'female'] as const) : [sex]).map((s) => (
                <BandRow key={s} row={r} sex={s} tag={both && sexed(r) ? (s === 'male' ? 'Nam' : 'Nữ') : undefined} value={s === sex ? valueOf(r) : undefined} />
              ))}
              {r.indexed && raw('bsa') === undefined && <p className="mt-1.5 text-[13px] text-moderate">Cần chiều cao và cân nặng để chia theo BSA.</p>}
              {r.measurement && raw(r.measurement) !== undefined && !rowApplies(r, prosthesis) && <p className="mt-1.5 text-[13px] text-moderate">{r.only === 'surgical-av' && prosthesis.av === 'transcatheter' ? 'Không đánh dấu ca này: van đặt qua da so với siêu âm nền, không dùng mốc tuyệt đối.' : !r.only!.startsWith('native') ? 'Chưa đánh dấu ca này: ca đang ghi van tự nhiên. Chọn loại van ở máy tính bên dưới.' : 'Không đánh dấu ca này: ca đang ghi van nhân tạo, đọc theo bảng van nhân tạo.'}</p>}
              {r.note && <p className="mt-1.5 text-[13px] text-muted">{r.note}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BandRow({ row, sex, tag, value }: { row: CutoffRow; sex: Sex; tag?: string; value?: number }) {
  const bands = bandsOf(row, sex);
  if (!limitsFor(row, sex)) return <p className="py-2 text-[13px] text-muted">{tag ?? (sex === 'male' ? 'Nam' : 'Nữ')}: tài liệu không nêu ngưỡng riêng.</p>;
  const hit = value === undefined ? -1 : bandIndex(row, sex, value);
  const digits = row.measurement && row.measurement in OUTPUTS ? OUTPUTS[row.measurement as OutputId].digits : undefined;
  return (
    <div className="flex items-stretch gap-2 not-first:mt-1.5">
      {tag && <span className="w-8 shrink-0 self-center text-[13px] text-muted">{tag}</span>}
      <ul className="grid min-w-0 flex-1 auto-cols-fr grid-flow-col gap-px overflow-hidden rounded">
        {bands.map((b, i) => {
          const on = i === hit;
          const c = LEVEL_COLOR[b.level];
          return (
            <li key={i} className="flex min-w-0 flex-col px-2 pt-1.5 pb-2" style={{ borderTop: `3px solid ${c}`, background: on ? `color-mix(in srgb, ${c} 26%, var(--color-raised))` : 'var(--color-raised)' }}>
              <span className="text-[13px] leading-tight text-muted">{b.label}</span>
              <span className="num text-[15px] leading-snug break-words">{b.text}</span>
              {on && <span className="num mt-1 self-start rounded bg-bone px-1.5 text-[13px] font-semibold text-[#141a26]">Ca này {fmt(value!, digits)}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
