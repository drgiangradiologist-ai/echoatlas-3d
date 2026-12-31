'use client';
/**
 * Trạng thái ca hiện tại + giao diện. CỐ Ý không ghi vào localStorage: số đo bệnh nhân không được lưu lại trên máy dùng chung.
 */
import { useMemo } from 'react';
import { create } from 'zustand';
import { DEMO_CASE, type InputId } from '@/data/calculators';
import { rivalSigns, type SignId } from '@/data/signs';
import type { StressModality } from '@/data/tier3';
import { derive, type BsaMethod, type Derived, type Values } from './calc/derive';
import type { MvRepair } from './calc/tee';
import { EMPTY_WALL_MOTION, type WallMotion } from './calc/wallMotion';
import type { Sex } from './types';

export type PanelTab = 'compare' | 'intervention' | 'pitfalls';
export type ValveGrade = 'none' | 'mild' | 'moderate' | 'severe';
export type ValveKey = 'as' | 'ar' | 'ms' | 'mr' | 'ts' | 'tr' | 'ps' | 'pr';

/** Loại van đang có ở vị trí van ĐMC và van hai lá. Bỏ trống = chưa ghi, đọc như van tự nhiên. */
export type ProsthesisKind = 'bio' | 'mech' | 'transcatheter';
export interface Prostheses { av?: ProsthesisKind; mv?: ProsthesisKind }

/** Nghiệm pháp gắng sức. Để trống = chưa ghi. */
export interface StressFields {
  modality?: StressModality;
  symptoms?: 'none' | 'typical' | 'atypical';
  ecg?: 'normal' | 'ischaemic' | 'nondiagnostic';
  stopped?: 'target' | 'symptoms' | 'wallMotion' | 'bp' | 'arrhythmia' | 'protocol';
}

/** Phần chỉ có ở TEE. Để trống = chưa ghi. */
export interface TeeFields {
  scope?: 'tee' | 'both';
  laa?: 'clear' | 'smoke' | 'sludge' | 'thrombus';
  vegetation?: 'none' | 'aortic' | 'mitral' | 'other';
  dissection?: 'none' | 'A' | 'B';
  mvRepair?: MvRepair;
  complication?: 'none' | 'minor' | 'major';
}

/** Phần mô tả định tính; `undefined` nghĩa là CHƯA mô tả và báo cáo sẽ không tự điền "bình thường". */
export interface ReportFields {
  indication: string;
  quality?: 'good' | 'fair' | 'poor';
  rhythm?: 'sinus' | 'af' | 'paced' | 'other';
  wallMotion?: 'normal' | 'abnormal';
  wallMotionText: string;
  valves: Partial<Record<ValveKey, ValveGrade>>;
  prosthesis: Prostheses;
  pericardium?: 'none' | 'small' | 'moderate' | 'large';
  thrombus?: 'none' | 'present';
  stress: StressFields;
  tee: TeeFields;
  comparison: string;
  extraConclusion: string;
}

export const EMPTY_REPORT: ReportFields = { indication: '', wallMotionText: '', valves: {}, prosthesis: {}, stress: {}, tee: {}, comparison: '', extraConclusion: '' };

interface CaseState {
  sex: Sex;
  values: Values;
  bsaMethod: BsaMethod;
  diastolicVersion: '2025' | '2016';
  /** dấu hiệu định tính đã đánh dấu; vắng mặt nghĩa là chưa ghi nhận */
  signs: SignId[];
  wallMotion: WallMotion;
  report: ReportFields;
  isDemo: boolean;
}

interface UiState {
  navOpen: boolean;
  rightOpen: boolean;
  /** ngăn kéo Tầng 2 trên màn hẹp */
  sheetOpen: boolean;
  tab: PanelTab;
  paletteOpen: boolean;
  /** mục cần cuộn tới sau khi điều hướng từ Command Palette */
  focus: string | null;
}

interface Actions {
  setSex: (s: Sex) => void;
  setValue: (id: InputId, v: number | undefined) => void;
  patch: (p: Partial<CaseState & UiState>) => void;
  setReport: (p: Partial<ReportFields>) => void;
  toggleSign: (id: SignId) => void;
  newCase: () => void;
  loadDemo: () => void;
}

const EMPTY_CASE: CaseState = {
  sex: 'male', values: {}, bsaMethod: 'mosteller', diastolicVersion: '2025', signs: [], wallMotion: EMPTY_WALL_MOTION, report: EMPTY_REPORT, isDemo: false,
};

export const useApp = create<CaseState & UiState & Actions>()((set) => ({
  ...EMPTY_CASE,
  navOpen: false, rightOpen: true, sheetOpen: false, tab: 'compare', paletteOpen: false, focus: null,
  setSex: (sex) => set({ sex }),
  setValue: (id, v) =>
    set((s) => {
      const values = { ...s.values };
      if (v === undefined || Number.isNaN(v)) delete values[id];
      else values[id] = v;
      return { values };
    }),
  patch: (p) => set(p),
  setReport: (p) => set((s) => ({ report: { ...s.report, ...p } })),
  toggleSign: (id) => set((s) => ({ signs: s.signs.includes(id) ? s.signs.filter((x) => x !== id) : [...s.signs.filter((x) => !rivalSigns(id).includes(x)), id] })),
  newCase: () => set((s) => ({ ...EMPTY_CASE, bsaMethod: s.bsaMethod, diastolicVersion: s.diastolicVersion })),
  loadDemo: () =>
    set({
      sex: DEMO_CASE.sex, values: { ...DEMO_CASE.values }, signs: [], wallMotion: EMPTY_WALL_MOTION, isDemo: true,
      report: {
        ...EMPTY_REPORT, indication: 'Khó thở khi gắng sức, tiếng thổi tâm thu ở đáy tim', quality: 'good', rhythm: 'sinus', wallMotion: 'normal',
        valves: { as: 'severe', ar: 'mild', mr: 'mild', tr: 'mild' }, pericardium: 'none',
      },
    }),
}));

export function useDerived(): Derived {
  const values = useApp((s) => s.values);
  const sex = useApp((s) => s.sex);
  const bsa = useApp((s) => s.bsaMethod);
  const diastolic = useApp((s) => s.diastolicVersion);
  const signs = useApp((s) => s.signs);
  const prosthesisAv = useApp((s) => s.report.prosthesis.av);
  const mvRepair = useApp((s) => s.report.tee.mvRepair);
  return useMemo(() => derive(values, sex, { bsa, diastolic, signs, prosthesisAv, mvRepair }), [values, sex, bsa, diastolic, signs, prosthesisAv, mvRepair]);
}

/** Phần trạng thái cần giữ khi trang tự nạp lại phiên bản mới. */
export const snapshotCase = () => {
  const { sex, values, bsaMethod, diastolicVersion, signs, wallMotion, report, isDemo } = useApp.getState();
  return { sex, values, bsaMethod, diastolicVersion, signs, wallMotion, report, isDemo };
};
