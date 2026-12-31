import { CALCULATORS, INPUTS } from '@/data/calculators';
import { FORMULAS } from '@/data/formulas';
import { GUIDELINES } from '@/data/guidelines';
import { MODULES } from '@/data/modules';
import { PROTOCOLS, PROTOCOL_AREAS } from '@/data/protocols';
import { TIER3, tier3HostOf, type Tier3Id } from '@/data/tier3';
import { TEE_STATIONS, VIEW_BY_ID } from '@/data/views';
import { bandsOf } from './bands';
import { APPENDIX, to } from './routes';
import type { PanelTab } from './store';

export type SearchKind = 'Chủ đề' | 'Thông số' | 'Máy tính' | 'Công thức' | 'Bẫy kỹ thuật' | 'Can thiệp' | 'Mặt cắt' | 'Phụ lục' | 'Guideline';

export interface SearchItem {
  key: string;
  kind: SearchKind;
  title: string;
  detail: string;
  href: string;
  tab?: PanelTab;
  /** id phần tử cần cuộn tới */
  focus?: string;
  hay: string;
  titleNorm: string;
  weight: number;
}

/** Bỏ dấu tiếng Việt, đưa ′ và ' về cùng dạng để gõ "tam truong" hay "E/e'" đều ra. */
export const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[′’`]/g, "'").replace(/\s+/g, ' ').trim();

let cache: SearchItem[] | null = null;

export function searchIndex(): SearchItem[] {
  if (cache) return cache;
  const items: SearchItem[] = [];
  const add = (i: Omit<SearchItem, 'hay' | 'titleNorm'> & { extra?: string }) => {
    const { extra = '', ...rest } = i;
    items.push({ ...rest, hay: normalize(`${i.title} ${i.detail} ${extra}`), titleNorm: normalize(i.title) });
  };
  for (const m of MODULES) {
    const href = to.module(m.slug);
    add({ key: `m:${m.slug}`, kind: 'Chủ đề', title: m.title.vi, detail: m.title.en, href, weight: 5, extra: m.keywords.join(' ') });
    for (const c of m.cutoffs) {
      add({
        key: `c:${m.slug}:${c.id}`, kind: 'Thông số', title: c.parameter.vi, weight: 4, href, focus: `cutoff-${c.id}`,
        detail: `${bandsOf(c, c.limits.male ? 'male' : 'female').map((b) => b.text).join(' | ')}${c.unit ? ` ${c.unit}` : ''} · ${m.title.vi}`,
        extra: `${c.parameter.en} ${c.id}`,
      });
    }
    for (const p of m.pitfalls) add({ key: `p:${m.slug}:${p.id}`, kind: 'Bẫy kỹ thuật', title: p.title, detail: m.title.vi, href, tab: 'pitfalls', focus: `pitfall-${p.id}`, weight: 3, extra: `${p.why} ${p.fix.join(' ')}` });
    for (const i of m.interventions) add({ key: `i:${m.slug}:${i.id}`, kind: 'Can thiệp', title: i.condition, detail: m.title.vi, href, tab: 'intervention', focus: `intervention-${i.id}`, weight: 3, extra: `${i.accAha?.text ?? ''} ${i.esc?.text ?? ''}` });
  }
  for (const id of Object.keys(TIER3) as Tier3Id[]) for (const c of TIER3[id].cutoffs) {
    add({ key: `c:${id}:${c.id}`, kind: 'Thông số', title: c.parameter.vi, weight: 3, href: to.appendix(id), focus: `cutoff-${c.id}`, detail: `${bandsOf(c, 'male').map((b) => b.text).join(' | ')}${c.unit ? ` ${c.unit}` : ''} · ${PROTOCOL_AREAS[id].title}`, extra: c.parameter.en });
  }
  add({ key: 'k:wall-motion', kind: 'Máy tính', title: 'WMSI: chấm điểm vận động vùng', detail: 'Wall motion score index, 16 hoặc 17 vùng', href: to.appendix('stress'), focus: 'wall-motion', weight: 4, extra: 'mắt bò bull eye vô động giảm động loạn động thiếu máu LAD RCA LCx' });
  const label = Object.fromEntries(INPUTS.map((i) => [i.id, `${i.label.vi} ${i.label.en}`]));
  for (const c of CALCULATORS) {
    const own = MODULES.filter((m) => m.slug !== 'structured-report' && m.calculators.includes(c.id));
    const host = own.find((m) => m.calculators[0] === c.id) ?? own[0];
    const t3 = tier3HostOf(c.id);
    add({ key: `k:${c.id}`, kind: 'Máy tính', title: c.title.vi, detail: c.title.en, href: host ? to.module(host.slug) : t3 ? to.appendix(t3) : to.report(), focus: `calc-${c.id}`, weight: 4, extra: [...c.inputs, ...(c.optional ?? [])].map((i) => label[i]).join(' ') });
  }
  for (const f of FORMULAS) add({ key: `f:${f.id}`, kind: 'Công thức', title: f.name, detail: f.expr, href: to.appendix('formulas'), focus: f.id, weight: 3, extra: f.group });
  for (const v of Object.values(VIEW_BY_ID)) {
    const host = MODULES.find((m) => m.stage.view === v.id) ?? MODULES[0];
    add({ key: `v:${v.id}`, kind: 'Mặt cắt', title: `${v.abbr} – ${v.name.vi}`, detail: v.name.en, href: to.module(host.slug), focus: `view:${v.id}`, weight: 3, extra: v.measures.join(' ') });
  }
  for (const t of TEE_STATIONS) add({ key: `t:${t.id}`, kind: 'Mặt cắt', title: `${t.abbr} ${t.angle}° – ${t.name.vi}`, detail: 'TEE', href: to.appendix('tee'), focus: `tee:${t.id}`, weight: 2, extra: `${t.name.en} ${t.shows}` });
  for (const p of PROTOCOLS) add({ key: `q:${p.id}`, kind: 'Phụ lục', title: p.question, detail: PROTOCOL_AREAS[p.area].title, href: to.appendix(p.area), focus: p.id, weight: 2, extra: p.method });
  for (const a of APPENDIX) add({ key: `a:${a.id}`, kind: 'Phụ lục', title: a.title, detail: 'Tầng 3', href: to.appendix(a.id), weight: 4 });
  add({ key: 'a:registry', kind: 'Phụ lục', title: 'Phiên bản guideline', detail: 'Registry và nhật ký thay đổi', href: to.registry(), weight: 4, extra: 'registry changelog hiệu lực' });
  for (const g of GUIDELINES) add({ key: `g:${g.id}`, kind: 'Guideline', title: g.short, detail: g.title, href: to.registry(), focus: g.id, weight: 1, extra: `${g.citation} ${g.partners?.join(' ') ?? ''}` });
  return (cache = items);
}

export function search(query: string, limit = 40): SearchItem[] {
  const q = normalize(query);
  if (!q) return [];
  const tokens = q.split(' ');
  const scored: [number, SearchItem][] = [];
  for (const it of searchIndex()) {
    let score = it.weight;
    let ok = true;
    for (const t of tokens) {
      const inTitle = it.titleNorm.indexOf(t);
      if (inTitle === 0) score += 14;
      else if (inTitle > 0 && /[\s(/–-]/.test(it.titleNorm[inTitle - 1])) score += 10;
      else if (inTitle > 0) score += 5;
      else {
        const k = it.hay.indexOf(t);
        if (k < 0) { ok = false; break; }
        score += k === 0 || /[\s(/–|-]/.test(it.hay[k - 1]) ? 4 : 1;
      }
    }
    if (!ok) continue;
    // cụm liền nhau được ưu tiên: "co that" (co thắt) không lẫn với "khối cơ … thất"
    if (tokens.length > 1 && it.hay.includes(q)) score += 18;
    if (it.titleNorm === q) score += 25;
    else if (it.titleNorm.startsWith(q)) score += 8;
    scored.push([score, it]);
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map((x) => x[1]);
}
