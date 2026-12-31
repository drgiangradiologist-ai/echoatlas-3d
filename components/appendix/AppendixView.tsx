'use client';
import type { AppendixId } from '@/lib/routes';
import { ClinicalAppendix } from './ClinicalAppendix';
import { FormulaTable } from './FormulaTable';

/** Tầng 3 tách khỏi Tầng 1: thêm phụ lục = thêm một nhánh ở đây và một mục trong lib/routes.ts. */
export function AppendixView({ id }: { id: AppendixId }) {
  switch (id) {
    case 'tee':
    case 'stress':
    case 'pocus':
    case 'paed': return <ClinicalAppendix area={id} />;
    case 'formulas': return <FormulaTable />;
  }
}
