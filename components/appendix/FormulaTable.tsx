'use client';
import { useRouter } from 'next/navigation';
import { FORMULAS, type FormulaDef } from '@/data/formulas';
import { searchIndex } from '@/lib/search';
import { useApp } from '@/lib/store';
import { SourceBadge } from '../ui/SourceBadge';
import { useFocusTarget } from '../ui/useFocusTarget';

/** "x^0,5" → số mũ thật. */
const Expr = ({ s }: { s: string }) => <>{s.split(/\^([\d,]+)/).map((p, i) => (i % 2 ? <sup key={i} className="text-[0.65em]">{p}</sup> : p))}</>;

export function FormulaTable() {
  useFocusTarget();
  const router = useRouter();
  const patch = useApp((s) => s.patch);
  const groups = [...new Set(FORMULAS.map((f) => f.group))];
  const open = (f: FormulaDef) => {
    const it = searchIndex().find((i) => i.key === `k:${f.calculator}`);
    if (!it) return;
    patch({ focus: it.focus ?? null });
    router.push(it.href);
  };
  return (
    <main className="relative h-full lg:overflow-y-auto">
      <div className="mx-auto max-w-[1000px] px-4 pt-5 pb-16">
        <h1 className="text-[28px]">Bảng công thức</h1>
        <p className="mt-2 max-w-[70ch]">Kiểm tra đơn vị trước khi thay số: phần lớn lỗi tính tay đến từ mm và cm, hoặc m/s và cm/s.</p>
        {groups.map((g) => (
          <section key={g} className="mt-8">
            <h2 className="mb-3 text-xl">{g}</h2>
            <div className="divide-y divide-line rounded-lg border border-line bg-panel">
              {FORMULAS.filter((f) => f.group === g).map((f) => (
                <div key={f.id} id={f.id} className="grid gap-x-6 gap-y-2 p-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
                  <div>
                    <p className="font-medium">{f.name}{f.unit && <span className="font-normal text-muted"> ({f.unit})</span>}</p>
                    <p className="num mt-1 text-xl leading-snug"><Expr s={f.expr} /></p>
                    <p className="mt-1 text-[13px] text-muted">Đầu vào: {f.inputs}</p>
                  </div>
                  <div className="text-sm">
                    <p className="text-text/85">{f.limits}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3"><SourceBadge source={f.source} />{f.calculator && <button type="button" className="min-h-8 text-focus underline underline-offset-2 pointer-coarse:min-h-11" onClick={() => open(f)}>Mở máy tính</button>}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
