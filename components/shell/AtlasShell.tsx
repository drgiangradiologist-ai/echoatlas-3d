'use client';
import { useEffect, type ReactNode } from 'react';
import { useApp } from '@/lib/store';
import { CommandPalette } from './CommandPalette';
import { LeftNav } from './LeftNav';
import { TopBar } from './TopBar';

/** Khung 3 cột: mục lục (Tầng 1 + 3) | nội dung | Tầng 2. Cột phải do từng trang quyết định có hay không. */
export function AtlasShell({ children }: { children: ReactNode }) {
  const navOpen = useApp((s) => s.navOpen);
  const patch = useApp((s) => s.patch);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        patch({ paletteOpen: !useApp.getState().paletteOpen });
      } else if (e.key === 'Escape' && useApp.getState().navOpen) patch({ navOpen: false });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [patch]);

  // clip chứ không hidden: khung này không bao giờ được cuộn, kể cả khi mã gọi scrollIntoView ở bên trong
  return (
    <div className="relative flex min-h-dvh flex-col lg:h-dvh lg:overflow-clip">
      <TopBar />
      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-[clamp(232px,19vw,300px)] shrink-0 border-r border-line bg-panel xl:block">
          <LeftNav />
        </aside>
        {navOpen && (
          <div className="fixed inset-0 z-40 xl:hidden">
            <button type="button" aria-label="Đóng mục lục" className="absolute inset-0 bg-black/60" onClick={() => patch({ navOpen: false })} />
            <aside className="relative h-full w-[min(320px,86vw)] border-r border-line bg-panel">
              <LeftNav onNavigate={() => patch({ navOpen: false })} />
            </aside>
          </div>
        )}
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      <CommandPalette />
    </div>
  );
}
