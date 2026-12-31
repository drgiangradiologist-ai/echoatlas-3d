'use client';
import { useState } from 'react';
import { AUTHOR } from '@/data/author';
import { Dialog } from '../ui/Dialog';

const Cup = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
    <path d="M4 10h13v5.5A4.5 4.5 0 0 1 12.5 20h-4A4.5 4.5 0 0 1 4 15.5ZM17 11.5h1.3a2.7 2.7 0 0 1 0 5.4H17" />
    <path d="M8 7c-1-1.2 1-2 0-3.5M12.5 7c-1-1.2 1-2 0-3.5" />
  </svg>
);

/** Góc trên phải: tác giả, web miễn phí, và mã QR để mời cà phê. Mã chỉ mở khi bấm, vì ở cỡ thanh đầu trang thì không quét được. */
export function AuthorCard() {
  const [open, setOpen] = useState(false);
  const show = () => setOpen(true);
  // tải sẵn khi trỏ vào hoặc chạm nút, để mở ra là thấy mã ngay
  const warm = () => { new Image().src = AUTHOR.qr; };
  return (
    <>
      <div className="hidden items-center gap-2.5 md:flex">
        <div className="leading-tight whitespace-nowrap">
          <p className="flex items-center gap-2 text-sm font-semibold">
            {AUTHOR.name}
            <span className="rounded-full border border-edge px-1.5 text-xs font-medium text-muted">Web miễn phí</span>
          </p>
          <p className="mt-0.5 text-xs text-muted">{AUTHOR.role}, {AUTHOR.place}</p>
        </div>
        <button type="button" onClick={show} onPointerEnter={warm} onFocus={warm} aria-haspopup="dialog" className="flex min-h-11 flex-col items-center justify-center rounded-md border border-edge bg-raised px-2 text-xs leading-tight font-medium whitespace-nowrap hover:border-muted">
          <Cup size={20} />
          Mời cà phê
        </button>
      </div>
      <button type="button" onClick={show} onPointerEnter={warm} onFocus={warm} aria-haspopup="dialog" className="flex min-h-11 min-w-0 items-center gap-1 text-left leading-tight md:hidden">
        <Cup size={18} />
        <span className="min-w-0">
          <span className="block truncate text-[13px] font-semibold">{AUTHOR.name}</span>
          <span className="block truncate text-xs text-muted">Mời cà phê</span>
        </span>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={AUTHOR.name} className="w-[min(380px,calc(100vw-24px))]! md:mt-15! md:mr-3!">
        <p>{AUTHOR.role}, {AUTHOR.place}</p>
        <p className="mt-2 text-sm text-muted">Web miễn phí cho mọi người dùng. Nếu thấy hữu ích, bạn có thể mời tác giả một ly cà phê.</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={AUTHOR.qr} width={785} height={909} alt={`Mã VietQR chuyển khoản cho ${AUTHOR.name}`} className="mx-auto mt-4 h-auto w-full max-w-[290px] rounded-lg bg-white" />
        <p className="mt-3 text-sm">Quét bằng ứng dụng ngân hàng rồi nhập số tiền. Xem lại tên người nhận trước khi chuyển.</p>
        <a href={AUTHOR.qr} download="VietQR-moi-ca-phe.jpg" className="btn mt-3 w-full no-underline">Lưu ảnh mã QR</a>
        <p className="mt-2 text-sm text-muted">Đang xem trên điện thoại: lưu ảnh, rồi chọn ảnh đó trong mục quét QR của ứng dụng ngân hàng.</p>
      </Dialog>
    </>
  );
}
