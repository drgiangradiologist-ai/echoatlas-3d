import type { ModuleSlug } from './types';

export const APPENDIX = [
  { id: 'tee', title: 'Siêu âm qua thực quản (TEE)', short: 'TEE' },
  { id: 'stress', title: 'Siêu âm gắng sức', short: 'Gắng sức' },
  { id: 'pocus', title: 'POCUS tim, phổi, tĩnh mạch', short: 'POCUS' },
  { id: 'paed', title: 'Siêu âm tim nhi', short: 'Nhi' },
  { id: 'formulas', title: 'Bảng công thức', short: 'Công thức' },
] as const;
export type AppendixId = (typeof APPENDIX)[number]['id'];

export const to = {
  module: (slug: ModuleSlug) => (slug === 'structured-report' ? '/report' : `/module/${slug}`),
  registry: () => '/registry',
  report: () => '/report',
  appendix: (id: AppendixId) => `/appendix/${id}`,
};
