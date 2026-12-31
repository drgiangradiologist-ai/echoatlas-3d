'use client';
import { useEffect, useState } from 'react';
import { INPUT_BY_ID, type InputId } from '@/data/calculators';
import { useApp } from '@/lib/store';

/** Ô số nối thẳng vào ca hiện tại. Nhận cả dấu phẩy và dấu chấm thập phân. */
export function NumberInput({ id, className, describedBy, invalid }: { id: InputId; className?: string; describedBy?: string; invalid?: boolean }) {
  const value = useApp((s) => s.values[id]);
  const setValue = useApp((s) => s.setValue);
  const [text, setText] = useState('');
  const shown = value === undefined ? '' : String(value).replace('.', ',').replace('-', '−');
  const parse = (t: string) => {
    const n = Number(t.trim().replace(',', '.').replace('−', '-'));
    return t.trim() === '' || Number.isNaN(n) ? undefined : n;
  };
  // đồng bộ khi giá trị đổi từ nơi khác (ca mới, ca minh hoạ, cùng thông số ở máy tính khác)
  useEffect(() => { setText((t) => (parse(t) === value ? t : shown)); }, [value, shown]);
  const def = INPUT_BY_ID[id];
  return (
    <input
      type="text"
      inputMode={def.min < 0 ? 'text' : 'decimal'}
      autoComplete="off"
      value={text}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      className={className}
      onChange={(e) => {
        const t = e.target.value.replace(/[^\d.,−-]/g, '');
        setText(t);
        setValue(id, parse(t));
      }}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        e.preventDefault();
        const base = parse(text) ?? def.usual?.[0] ?? def.min;
        const next = Math.round((base + (e.key === 'ArrowUp' ? def.step : -def.step)) * 1000) / 1000;
        setValue(id, Math.min(def.max, Math.max(def.min, next)));
      }}
      onBlur={() => setText(shown)}
    />
  );
}
