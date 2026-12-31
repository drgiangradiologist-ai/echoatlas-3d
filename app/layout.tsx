import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { AtlasShell } from '@/components/shell/AtlasShell';
import './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'EchoAtlas 3D', template: '%s – EchoAtlas 3D' },
  description: 'Hướng dẫn, tra cứu, tính toán và chuẩn hoá báo cáo siêu âm tim theo ASE, đối chiếu EACVI, ACC/AHA và ESC.',
};
export const viewport: Viewport = { themeColor: '#0b1120', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <AtlasShell>{children}</AtlasShell>
      </body>
    </html>
  );
}
