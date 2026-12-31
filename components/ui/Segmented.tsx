'use client';

interface Props<T extends string> {
  label: string;
  value: T | undefined;
  options: readonly { value: T; label: string; title?: string }[];
  onChange: (v: T) => void;
  size?: 'sm' | 'md';
  /** bấm lại lựa chọn đang bật để bỏ chọn */
  onClear?: () => void;
}

export function Segmented<T extends string>({ label, value, options, onChange, size = 'md', onClear }: Props<T>) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full overflow-x-auto rounded-md border border-edge bg-well p-0.5">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            title={o.title}
            aria-pressed={on}
            onClick={() => (on && onClear ? onClear() : onChange(o.value))}
            className={`shrink-0 rounded px-2.5 font-medium whitespace-nowrap ${size === 'sm' ? 'min-h-7 text-[13px] pointer-coarse:min-h-10' : 'min-h-8 text-sm pointer-coarse:min-h-10'} ${on ? 'bg-bone text-[#141a26]' : 'text-muted hover:text-text'}`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
