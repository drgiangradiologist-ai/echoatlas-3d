'use client';
import { useEffect } from 'react';
import { useApp } from '@/lib/store';

/** Cuộn tới mục được chọn trong Command Palette rồi nháy viền. `handle` trả về true nếu trang tự xử lý (ví dụ đổi mặt cắt). */
export function useFocusTarget(handle?: (focus: string) => boolean) {
  const focus = useApp((s) => s.focus);
  const patch = useApp((s) => s.patch);
  useEffect(() => {
    if (!focus) return;
    if (handle?.(focus)) { patch({ focus: null }); return; }
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const seek = () => {
      const el = document.getElementById(focus);
      if (!el) { if (tries++ < 12) timer = setTimeout(seek, 80); else patch({ focus: null }); return; }
      if (el instanceof HTMLDetailsElement) el.open = true;
      el.scrollIntoView({ block: el.offsetHeight > innerHeight * 0.7 ? 'start' : 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      el.classList.remove('flash');
      void el.offsetWidth;
      el.classList.add('flash');
      patch({ focus: null });
    };
    timer = setTimeout(seek, 60);
    return () => clearTimeout(timer);
  }, [focus, handle, patch]);
}
