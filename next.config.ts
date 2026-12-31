import type { NextConfig } from 'next';

/**
 * Xuất tĩnh: chạy được trên máy chủ nội bộ của bệnh viện, không cần Node khi triển khai.
 * GitHub Pages đặt trang ở /tên-kho/: quy trình .github/workflows/pages.yml điền NEXT_PUBLIC_BASE_PATH. Để trống khi đặt ở gốc tên miền.
 * trailingSlash: mỗi trang là thư mục có index.html, máy chủ tĩnh nào cũng mở được.
 */
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  images: { unoptimized: true },
};
export default config;
