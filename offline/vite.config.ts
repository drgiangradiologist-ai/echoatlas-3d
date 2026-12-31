import tailwind from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));

/** `npm run build:offline` → dist-offline/index.html: một file, mở bằng trình duyệt, không cần mạng. */
export default defineConfig({
  root: at('.'),
  define: { 'process.env.NEXT_PUBLIC_BASE_PATH': '""' },
  plugins: [react(), tailwind(), viteSingleFile()],
  resolve: { alias: [{ find: 'next/link', replacement: at('./next-link.tsx') }, { find: 'next/navigation', replacement: at('./next-navigation.ts') }, { find: /^@\//, replacement: at('../') }] },
  build: { outDir: at('../dist-offline'), emptyOutDir: true, assetsInlineLimit: 100_000_000 },
});
