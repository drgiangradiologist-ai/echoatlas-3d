'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useApp } from '@/lib/store';
import { AuthorCard } from './AuthorCard';
import { Logo } from './Logo';
import { PatientBar } from './PatientBar';

/** Logo ở góc trái, tác giả ở góc phải. Từ 1360px mọi thứ nằm trên một hàng; hẹp hơn thì thanh số đo xuống hàng hai. */
export function TopBar() {
  const patch = useApp((s) => s.patch);
  const [mac, setMac] = useState(false);
  useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), []);
  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center gap-x-3 border-b border-line bg-panel px-3 max-md:gap-x-2 lg:static min-[1360px]:flex-nowrap">
      <button type="button" className="btn btn-quiet order-1 -ml-1 px-2 xl:hidden" onClick={() => patch({ navOpen: true })}>
        <svg width="18" height="14" viewBox="0 0 18 14" aria-hidden><path d="M0 1h18M0 7h18M0 13h18" stroke="currentColor" strokeWidth="1.6" /></svg>
        <span className="max-lg:sr-only">Mục lục</span>
      </button>
      <Link href="/" aria-label="EchoAtlas 3D, về trang đầu" className="order-2 my-1 no-underline max-md:-ml-1"><Logo /></Link>
      <button
        type="button"
        onClick={() => patch({ paletteOpen: true })}
        aria-label="Tìm kiếm"
        className="order-3 my-2 flex min-h-10 min-w-0 items-center gap-2 rounded-md border border-edge bg-well px-3 text-left text-sm text-muted hover:border-muted max-md:order-6 pointer-coarse:min-h-11 md:flex-1 min-[1360px]:max-w-md"
      >
        <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden className="shrink-0"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="m11 11 4 4" stroke="currentColor" strokeWidth="1.6" /></svg>
        <span className="md:hidden">Tìm</span>
        <span className="truncate max-md:hidden min-[1360px]:max-2xl:hidden">Tìm chủ đề, thông số, công thức</span>
        <span className="hidden min-[1360px]:max-2xl:inline">Tìm kiếm</span>
        <kbd className="num ml-auto shrink-0 text-[13px] pointer-coarse:hidden max-md:hidden min-[1360px]:max-[1440px]:hidden">{mac ? '⌘K' : 'Ctrl K'}</kbd>
      </button>
      {/* ngắt hàng */}
      <div aria-hidden className="order-5 -mx-3 w-[calc(100%+24px)] border-t border-line min-[1360px]:hidden" />
      <div className="order-6 min-w-0 flex-1 overflow-x-auto min-[1360px]:order-3 min-[1360px]:ml-auto min-[1360px]:flex-none">
        <PatientBar />
      </div>
      <div className="order-4 flex min-w-0 justify-end max-md:flex-1 min-[1360px]:border-l min-[1360px]:border-line min-[1360px]:pl-3"><AuthorCard /></div>
    </header>
  );
}
