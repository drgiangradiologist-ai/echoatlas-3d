import type { Metadata } from 'next';
import { EchoModuleView } from '@/components/module/EchoModuleView';
import { MODULE_BY_SLUG, MODULES } from '@/data/modules';
import type { ModuleSlug } from '@/lib/types';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => MODULES.map((m) => ({ slug: m.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: MODULE_BY_SLUG[slug as ModuleSlug].title.vi };
}

export default async function ModulePage({ params }: Props) {
  const { slug } = await params;
  return <EchoModuleView key={slug} slug={slug as ModuleSlug} />;
}
