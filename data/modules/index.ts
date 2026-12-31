import type { EchoModule, ModuleSlug } from '@/lib/types';
import { tteProtocol } from './01-tte-protocol';
import { lvSystolic } from './02a-lv-systolic';
import { rvFunction } from './02b-rv-function';
import { diastolicFunction } from './02c-diastolic';
import { strainGls } from './02d-strain';
import { aorticStenosis } from './03a-aortic-stenosis';
import { aorticRegurgitation } from './03b-aortic-regurgitation';
import { mitralStenosis } from './03c-mitral-stenosis';
import { mitralRegurgitation } from './03d-mitral-regurgitation';
import { rightValves } from './03e-right-valves';
import { prostheticValves } from './03f-prosthetic-valves';
import { hcm } from './04a-hcm';
import { amyloidosis } from './04b-amyloidosis';
import { constrictivePericarditis } from './04c-constrictive-pericarditis';
import { pericardialEffusion } from './04d-pericardial-effusion';
import { pulmonaryHypertension } from './04e-pulmonary-hypertension';
import { pulmonaryEmbolism } from './04f-pulmonary-embolism';
import { structuredReport } from './05-structured-report';

/** Thứ tự ở đây là thứ tự trong cây mục lục. */
export const MODULES: EchoModule[] = [
  tteProtocol,
  lvSystolic, rvFunction, diastolicFunction, strainGls,
  aorticStenosis, aorticRegurgitation, mitralStenosis, mitralRegurgitation, rightValves, prostheticValves,
  hcm, amyloidosis, constrictivePericarditis, pericardialEffusion, pulmonaryHypertension, pulmonaryEmbolism,
  structuredReport,
];

export const MODULE_BY_SLUG = Object.fromEntries(MODULES.map((m) => [m.slug, m])) as Record<ModuleSlug, EchoModule>;

export const GROUPS: { id: 1 | 2 | 3 | 4 | 5; title: string }[] = [
  { id: 1, title: 'Quy trình TTE' },
  { id: 2, title: 'Định lượng buồng & chức năng' },
  { id: 3, title: 'Van tim & van nhân tạo' },
  { id: 4, title: 'Cơ tim & tình huống đặc biệt' },
  { id: 5, title: 'Báo cáo' },
];
