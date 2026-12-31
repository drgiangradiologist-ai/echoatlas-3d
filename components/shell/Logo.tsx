import { useId } from 'react';

const HEART = 'M24 42C17.5 37 10 31.6 10 24.4 10 20 13.2 17 16.9 17c3 0 5.6 1.6 7.1 4.4C25.5 18.6 28.1 17 31.1 17 34.8 17 38 20 38 24.4 38 31.6 30.5 37 24 42Z';
const ECG = 'M6.5 29.5H16l2-2.6 2 2.6h1.6l2.6-9 2.9 14 1.8-5h2.2l2-2.2 2 2.2h6.4';

/**
 * Dấu hiệu: hình quạt siêu âm quét qua trái tim, tim phải xanh ở bên trái màn hình và tim trái đỏ ở bên phải như mặt cắt bốn buồng.
 * Tim co bóp đúng lúc điện tâm đồ chạy qua sóng R; người dùng tắt chuyển động trong máy thì logo đứng yên.
 */
export function LogoMark() {
  const id = useId();
  return (
    <svg viewBox="0 0 48 48" aria-hidden className="logo size-[42px] shrink-0 sm:size-[48px]">
      <defs>
        <radialGradient id={`${id}l`} cx="0.42" cy="0.22" r="0.85"><stop offset="0" stopColor="#a9c8ff" /><stop offset="0.35" stopColor="#5b8def" /><stop offset="1" stopColor="#203f8f" /></radialGradient>
        <radialGradient id={`${id}r`} cx="0.5" cy="0.2" r="0.9"><stop offset="0" stopColor="#ffc2b3" /><stop offset="0.35" stopColor="#f0604d" /><stop offset="1" stopColor="#8a1f2b" /></radialGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a8dfe6" stopOpacity="0.5" /><stop offset="1" stopColor="#a8dfe6" stopOpacity="0.06" /></linearGradient>
        <clipPath id={`${id}a`}><path d="M0 0H24V21.4C21.8 28 22 35.6 24 42V48H0Z" /></clipPath>
        <clipPath id={`${id}b`}><path d="M48 0H24V21.4C21.8 28 22 35.6 24 42V48H48Z" /></clipPath>
      </defs>
      <path d="M24 2 3.5 35.5A39.3 39.3 0 0 0 44.5 35.5Z" fill={`url(#${id}f)`} stroke="#a8dfe6" strokeWidth="1.3" strokeLinejoin="round" />
      <g fill="none" stroke="#a8dfe6" strokeWidth="1.2" strokeLinecap="round">
        <path className="logo-wave" d="M20.2 9.4A8.5 8.5 0 0 0 27.8 9.4" />
        <path className="logo-wave" style={{ animationDelay: '0.12s' }} d="M17.4 14.2A14 14 0 0 0 30.6 14.2" />
      </g>
      <g className="logo-heart">
        <path d={HEART} fill={`url(#${id}l)`} clipPath={`url(#${id}a)`} />
        <path d={HEART} fill={`url(#${id}r)`} clipPath={`url(#${id}b)`} />
      </g>
      <path d={ECG} fill="none" stroke="#0b1120" strokeOpacity="0.6" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
      <path d={ECG} fill="none" stroke="#fff" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" className="logo-ecg" />
      <path d={ECG} pathLength={100} fill="none" stroke="#7ce38b" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="logo-sweep" />
    </svg>
  );
}

export const Logo = () => (
  <span className="flex items-center gap-1.5 sm:gap-2">
    <LogoMark />
    <span className="font-display text-[17px] leading-none font-semibold whitespace-nowrap sm:text-xl">
      EchoAtlas <span className="logo-3d">3D</span>
    </span>
  </span>
);
