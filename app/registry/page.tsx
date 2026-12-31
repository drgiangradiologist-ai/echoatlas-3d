import type { Metadata } from 'next';
import { GuidelineRegistry } from '@/components/registry/GuidelineRegistry';

export const metadata: Metadata = { title: 'Phiên bản guideline' };
export default function Page() {
  return <GuidelineRegistry />;
}
