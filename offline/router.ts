/** Định tuyến bằng hash cho bản một-file: /module/hcm ↔ #module-hcm. */
import { useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
export const toHash = (path: string) => `#${path.replace(/^\//, '').replace('/', '-') || 'home'}`;
export const currentPath = () => {
  const h = location.hash.slice(1);
  const m = /^(module|appendix)-(.+)$/.exec(h);
  return m ? `/${m[1]}/${m[2]}` : h === 'registry' || h === 'report' ? `/${h}` : '/';
};
const emit = () => listeners.forEach((f) => f());
window.addEventListener('hashchange', emit);
export const navigate = (path: string) => { if (toHash(path) !== location.hash) location.hash = toHash(path); };
export const usePath = () => useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, currentPath);
