'use client';
import { useRouter } from 'next/navigation';
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from 'react';
import { search, searchIndex, type SearchItem } from '@/lib/search';
import { useApp } from '@/lib/store';
import { Dialog } from '../ui/Dialog';

const SUGGEST = ['m:aortic-stenosis', 'm:diastolic-function', 'k:aortic', 'k:rv', 'a:tee', 'p:tte-protocol:foreshortening', 'c:lv-systolic:lvef'];

export function CommandPalette() {
  const open = useApp((s) => s.paletteOpen);
  const patch = useApp((s) => s.patch);
  return (
    <Dialog open={open} onClose={() => patch({ paletteOpen: false })} title="Tìm kiếm" bare className="mt-[8dvh]">
      <PaletteBody />
    </Dialog>
  );
}

function PaletteBody() {
  const router = useRouter();
  const patch = useApp((s) => s.patch);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const dq = useDeferredValue(q);
  const listId = useId();
  const list = useRef<HTMLUListElement>(null);
  const results = useMemo(() => {
    if (dq.trim()) return search(dq);
    const all = searchIndex();
    return SUGGEST.map((k) => all.find((i) => i.key === k)).filter((x): x is SearchItem => !!x);
  }, [dq]);
  useEffect(() => setSel(0), [dq]);
  useEffect(() => { list.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }); }, [sel]);

  const go = (it: SearchItem | undefined) => {
    if (!it) return;
    patch({ paletteOpen: false, navOpen: false, focus: it.focus ?? null, ...(it.tab ? { tab: it.tab, rightOpen: true, sheetOpen: true } : {}) });
    router.push(it.href);
  };

  return (
    <div className="flex max-h-[76dvh] flex-col">
      <input
        autoFocus
        role="combobox"
        aria-expanded
        aria-controls={listId}
        aria-activedescendant={results[sel] ? `${listId}-${sel}` : undefined}
        aria-label="Tìm chủ đề, thông số, công thức, bẫy kỹ thuật"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(results.length - 1, s + 1)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
          else if (e.key === 'Enter') { e.preventDefault(); go(results[sel]); }
        }}
        placeholder="Ví dụ: tapse, hẹp van, cụt mỏm, e/e'"
        className="w-full shrink-0 border-b border-line bg-transparent px-5 py-4 text-lg outline-none placeholder:text-muted"
      />
      <ul ref={list} id={listId} role="listbox" aria-label="Kết quả" className="overflow-y-auto p-2">
        {results.map((it, i) => (
          <li
            key={it.key}
            id={`${listId}-${i}`}
            role="option"
            aria-selected={i === sel}
            onPointerMove={() => setSel(i)}
            onClick={() => go(it)}
            className={`flex cursor-pointer items-baseline gap-3 rounded-md px-3 py-2 ${i === sel ? 'bg-raised' : ''}`}
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{it.title}</span>
              <span className="block truncate text-[13px] text-muted">{it.detail}</span>
            </span>
            <span className="shrink-0 text-[13px] text-muted">{it.kind}</span>
          </li>
        ))}
        {!results.length && <li className="px-3 py-6 text-center text-muted">Không có kết quả cho “{q}”. Thử tên viết tắt tiếng Anh, ví dụ LVEF hoặc PISA.</li>}
      </ul>
      <p className="border-t border-line px-5 py-2 text-[13px] text-muted pointer-coarse:hidden">↑ ↓ để chọn, Enter để mở, Esc để đóng. Gõ không dấu cũng được.</p>
    </div>
  );
}
