'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApp } from '@/lib/store';
import { PatientBar } from './PatientBar';

export function TopBar() {
  const patch = useApp((s) => s.patch);
  const [mac, setMac] = useState(false);
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), []);
  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-x-3 border-b border-line bg-panel px-3 lg:static lg:flex-nowrap">
      <button type="button" className="btn btn-quiet -ml-1 px-2 xl:hidden" onClick={() => patch({ navOpen: true })}>
        <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden><path d="M0 1h18M0 7h18M0 13h18" stroke="currentColor" strokeWidth="1.6" /></svg>
        <span className="max-sm:sr-only">Mục lục</span>
      </button>
      <Link href="/" className="font-display text-lg font-semibold whitespace-nowrap no-underline">EchoAtlas 3D</Link>
      <button
        type="button"
        onClick={() => patch({ paletteOpen: true })}
        aria-label="Tìm kiếm"
        className="my-2 ml-auto flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-md border border-edge bg-well px-3 text-left text-sm text-muted hover:border-muted lg:ml-2 lg:max-w-md"
      >
        <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden className="shrink-0"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="m11 11 4 4" stroke="currentColor" strokeWidth="1.6" /></svg>
        <span className="truncate">Tìm chủ đề, thông số, công thức</span>
        <kbd className="num ml-auto shrink-0 text-[13px] pointer-coarse:hidden max-sm:hidden">{mac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>
      <div className="-mx-3 w-[calc(100%+24px)] overflow-x-auto border-t border-line px-3 lg:mx-0 lg:ml-auto lg:w-auto lg:border-0 lg:px-0">
        <PatientBar />
      </div>
    </header>
  );
}
