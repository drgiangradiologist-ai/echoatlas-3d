import qr from '@/assets/author-qr.jpg';

/** Thông tin tác giả ở góc trên trái. Đổi mã QR: thay file assets/author-qr.jpg. */
export const AUTHOR = {
  name: 'Dr. Trần Văn Giang',
  role: 'Radiologist',
  place: 'Trung tâm Y tế Phú Quốc',
  // Next trả về { src }, Vite (bản một file) trả về chuỗi
  qr: typeof qr === 'string' ? (qr as string) : qr.src,
};
