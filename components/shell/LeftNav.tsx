'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { GUIDELINES, REGISTRY_REVIEWED_ON } from '@/data/guidelines';
import { GROUPS, MODULES } from '@/data/modules';
import { APPENDIX, to } from '@/lib/routes';

const active = GUIDELINES.filter((g) => g.status === 'active').length;
const old = GUIDELINES.filter((g) => g.status === 'superseded').length;
const [y, m, d] = REGISTRY_REVIEWED_ON.split('-');

export function LeftNav({ onNavigate }: { onNavigate?: () => void }) {
  const path = (usePathname() ?? '/').replace(/\/$/, '') || '/';
  const scroller = useRef<HTMLDivElement>(null);
  // chỉ cuộn chính mục lục; scrollIntoView kéo luôn cả trang
  useEffect(() => {
    const box = scroller.current, item = box?.querySelector('[aria-current=page]');
    if (box && item) box.scrollTop += item.getBoundingClientRect().top - box.getBoundingClientRect().top - (box.clientHeight - item.clientHeight) / 2;
  }, [path]);
  const isOn = (href: string) => path === href || (path === '/' && href === '/module/tte-protocol');
  const link = (href: string, label: string, indent = false) => (
    <Link
      key={href}
      href={href}
      onClick={onNavigate}
      aria-current={isOn(href) ? 'page' : undefined}
      className={`block rounded-md py-1.5 pr-2 text-sm leading-snug no-underline pointer-coarse:py-2.5 ${indent ? 'pl-4' : 'pl-2 font-medium'} ${isOn(href) ? 'bg-bone font-medium text-[#141a26]' : 'text-text/85 hover:bg-raised'}`}
    >
      {label}
    </Link>
  );
  return (
    <nav aria-label="Mục lục" className="flex h-full flex-col">
      <div ref={scroller} className="relative min-h-0 flex-1 overflow-y-auto px-2 py-3">
        {GROUPS.map((g) => {
          const items = MODULES.filter((x) => x.group === g.id);
          if (items.length === 1) return <div key={g.id} className="mt-1 first:mt-0">{link(to.module(items[0].slug), items[0].title.vi)}</div>;
          return (
            <details key={g.id} open className="group mt-2">
              <summary className="flex cursor-pointer list-none items-center justify-between rounded-md px-2 py-1.5 font-display text-[15px] font-semibold hover:bg-raised [&::-webkit-details-marker]:hidden">
                {g.title}
                <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className="text-muted transition-transform group-open:rotate-90"><path d="m3 1 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
              </summary>
              {items.map((x) => link(to.module(x.slug), x.title.vi, true))}
            </details>
          );
        })}
      </div>
      <div className="border-t border-line p-3">
        <p className="mb-2 font-display text-[15px] font-semibold">Phụ lục</p>
        <div className="grid grid-cols-2 gap-1.5">
          {APPENDIX.map((a) => (
            <Link key={a.id} href={to.appendix(a.id)} onClick={onNavigate} title={a.title} aria-current={isOn(to.appendix(a.id)) ? 'page' : undefined} className={`flex min-h-9 items-center justify-center rounded-md border px-2 text-sm no-underline pointer-coarse:min-h-11 last:odd:col-span-2 ${isOn(to.appendix(a.id)) ? 'border-bone bg-bone font-medium text-[#141a26]' : 'border-edge hover:border-muted'}`}>
              {a.short}
            </Link>
          ))}
        </div>
        <Link href={to.registry()} onClick={onNavigate} aria-current={isOn(to.registry()) ? 'page' : undefined} className={`mt-2 block rounded-md border px-2.5 py-2 text-[13px] leading-snug no-underline ${isOn(to.registry()) ? 'border-bone bg-bone text-[#141a26]' : 'border-edge hover:border-muted'}`}>
          <span className="block text-sm font-medium">Phiên bản guideline</span>
          <span className={isOn(to.registry()) ? '' : 'text-muted'}>{active} tài liệu còn hiệu lực, {old} đã bị thay. Rà soát {d}/{m}/{y}.</span>
          <span className="mt-0.5 block">Dữ liệu mẫu, chưa có bác sĩ ký duyệt.</span>
        </Link>
      </div>
    </nav>
  );
}
