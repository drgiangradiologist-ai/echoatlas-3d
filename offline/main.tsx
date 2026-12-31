import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/app/fonts';
import '@/app/globals.css';
import { AppendixView } from '@/components/appendix/AppendixView';
import { EchoModuleView } from '@/components/module/EchoModuleView';
import { GuidelineRegistry } from '@/components/registry/GuidelineRegistry';
import { StructuredReportGenerator } from '@/components/report/StructuredReportGenerator';
import { AtlasShell } from '@/components/shell/AtlasShell';
import { MODULE_BY_SLUG } from '@/data/modules';
import { APPENDIX, type AppendixId } from '@/lib/routes';
import type { ModuleSlug } from '@/lib/types';
import { snapshotCase, useApp } from '@/lib/store';
import { usePath } from './router';

/** Cùng các component như bản Next.js, chỉ thay bộ định tuyến. */
function App() {
  const path = usePath();
  const [, kind, id] = path.split('/');
  let page = <EchoModuleView key="tte-protocol" slug="tte-protocol" />;
  if (kind === 'registry') page = <GuidelineRegistry />;
  else if (kind === 'report') page = <StructuredReportGenerator />;
  else if (kind === 'module' && id in MODULE_BY_SLUG) page = <EchoModuleView key={id} slug={id as ModuleSlug} />;
  else if (kind === 'appendix' && APPENDIX.some((a) => a.id === id)) page = <AppendixView key={id} id={id as AppendixId} />;
  return <AtlasShell>{page}</AtlasShell>;
}

/** Khi xem dưới dạng trang xuất bản, phiên bản mới sẽ nạp lại trang: giữ nguyên ca đang nhập. */
type Hot = { snapshot(f: () => unknown): void; ready?(f: (data: unknown) => void): void; data?: unknown };
const hot = (window as unknown as { claude?: { hot?: Hot } }).claude?.hot;
hot?.snapshot(snapshotCase);
const restore = (d: unknown) => { if (d && typeof d === 'object' && 'values' in d) useApp.setState(d as ReturnType<typeof snapshotCase>); };
if (hot?.ready) hot.ready(restore); else restore(hot?.data);

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
