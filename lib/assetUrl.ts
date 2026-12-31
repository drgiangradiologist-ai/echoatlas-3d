/** Next chỉ tự thêm tiền tố cho <Link> và mã của nó; file trong /public (glb, mp4, ảnh) phải tự thêm khi trang nằm ở /tên-kho/. */
export const assetUrl = (path: string, base = process.env.NEXT_PUBLIC_BASE_PATH ?? '') => (path.startsWith('/') && !path.startsWith('//') ? base + path : path);
