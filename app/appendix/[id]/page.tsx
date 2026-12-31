import type { Metadata } from 'next';
import { AppendixView } from '@/components/appendix/AppendixView';
import { APPENDIX, type AppendixId } from '@/lib/routes';

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => APPENDIX.map((a) => ({ id: a.id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: APPENDIX.find((a) => a.id === id)?.title };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <AppendixView key={id} id={id as AppendixId} />;
}
