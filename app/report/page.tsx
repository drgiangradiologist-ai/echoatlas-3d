import type { Metadata } from 'next';
import { StructuredReportGenerator } from '@/components/report/StructuredReportGenerator';

export const metadata: Metadata = { title: 'Báo cáo chuẩn hoá' };
export default function Page() {
  return <StructuredReportGenerator />;
}
