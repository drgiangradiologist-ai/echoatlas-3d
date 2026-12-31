'use client';
import Link from 'next/link';
import { INPUT_BY_ID, type InputId } from '@/data/calculators';
import { fmt } from '@/lib/bands';
import { inputIssue } from '@/lib/calc/derive';
import { to } from '@/lib/routes';
import { useApp, useDerived } from '@/lib/store';
import { NumberInput } from '../calculators/NumberInput';
import { Segmented } from '../ui/Segmented';

/** Ca đang làm: giới tính và BSA ở đây điều khiển mọi bảng ngưỡng và mọi máy tính. */
export function PatientBar() {
  const { sex, setSex, values, newCase, loadDemo, isDemo } = useApp();
  const bsa = useDerived().get('bsa');
  const count = Object.keys(values).length;
  const small = (id: InputId, name: string) => (
    <label className="flex items-center gap-1.5 text-sm text-muted">
      {name}
      <NumberInput id={id} className={`num h-8 w-14 rounded border bg-well px-1.5 text-right text-text pointer-coarse:h-10 ${inputIssue(id, values[id])?.level === 'error' ? 'border-severe' : 'border-edge'}`} />
      {INPUT_BY_ID[id].unit}
    </label>
  );
  return (
    <div className="flex w-max items-center gap-3 py-2">
      <Segmented label="Giới tính" size="sm" value={sex} onChange={setSex} options={[{ value: 'male', label: 'Nam' }, { value: 'female', label: 'Nữ' }]} />
      {small('height', 'Cao')}
      {small('weight', 'Nặng')}
      <span className="num text-sm whitespace-nowrap"><span className="text-muted">BSA </span>{bsa === undefined ? '—' : `${fmt(bsa, 2)} m²`}</span>
      {count === 0
        ? <button type="button" className="btn" onClick={loadDemo}>Nạp ca minh hoạ</button>
        : <button type="button" className="btn" onClick={newCase} title="Xoá mọi số đo đang có">{isDemo ? 'Xoá ca minh hoạ' : 'Ca mới'}</button>}
      <Link href={to.report()} className="btn btn-main no-underline">Báo cáo</Link>
    </div>
  );
}
