'use client';
import { useMemo, useState } from 'react';
import { LANDMARK_NAMES, type MovingLandmark } from '@/lib/echo-engine/landmarks';

const shuffle = <T,>(xs: T[]) => {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/** Trạng thái đố nhãn cho một mặt cắt; tạo lại khi đổi mặt cắt (đặt `key` theo mặt cắt). */
export function useQuiz(all: MovingLandmark[], active: boolean) {
  // nhãn chỉ hiện một phần chu chuyển thì không đố: dấu ? sẽ biến mất khi dừng hình
  const landmarks = all.filter((l) => !l.show);
  const [round, setRound] = useState(0);
  const key = landmarks.map((l) => l.id).join();
  const questions = useMemo(() => {
    if (!active) return [];
    void round;
    return shuffle(landmarks).slice(0, 6).map((l) => {
      // phương án nhiễu ưu tiên cấu trúc đang có trên ảnh
      const others = shuffle(landmarks.filter((x) => x.id !== l.id)).map((x) => x.id);
      const pool = [...others, ...shuffle(Object.keys(LANDMARK_NAMES).filter((k) => k !== l.id && !others.includes(k)))];
      return { id: l.id, options: shuffle([l.id, ...pool.slice(0, 3)]) };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, active, round]);
  const [state, setState] = useState<{ q: typeof questions; i: number; picks: string[] }>({ q: questions, i: 0, picks: [] });
  const s = state.q === questions ? state : { q: questions, i: 0, picks: [] as string[] };
  return {
    questions, index: s.i, picks: s.picks,
    current: questions[s.i] as (typeof questions)[number] | undefined,
    pick: (id: string) => setState({ q: questions, i: s.i, picks: [...s.picks.slice(0, s.i), id] }),
    next: () => setState({ q: questions, i: s.i + 1, picks: s.picks }),
    restart: () => setRound((r) => r + 1),
  };
}

export function QuizPanel({ quiz }: { quiz: ReturnType<typeof useQuiz> }) {
  const { questions, index, picks, current } = quiz;
  const right = picks.filter((p, i) => p === questions[i]?.id).length;
  if (!questions.length) return <p className="text-sm text-muted">Mặt cắt này chưa đủ cấu trúc để đố.</p>;
  if (!current)
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>Đúng {right}/{questions.length} cấu trúc.</p>
        <button type="button" className="btn btn-main" onClick={quiz.restart}>Làm lại</button>
      </div>
    );
  const picked = picks[index];
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3 text-sm">
        <p className="font-medium">Cấu trúc tại dấu ? là gì?</p>
        <p className="num text-muted">{index + 1}/{questions.length}</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {current.options.map((o) => {
          const ok = o === current.id;
          const tone = !picked ? 'border-edge hover:border-muted' : ok ? 'border-normal text-normal' : o === picked ? 'border-severe text-severe' : 'border-line text-muted';
          return (
            <button key={o} type="button" disabled={!!picked} onClick={() => quiz.pick(o)} className={`min-h-11 rounded-md border bg-well px-2 py-1.5 text-sm ${tone}`}>
              {LANDMARK_NAMES[o][0]}{picked && ok ? ' (đúng)' : ''}
            </button>
          );
        })}
      </div>
      {picked && (
        <div className="mt-2 flex items-center justify-between gap-3 text-sm">
          <p aria-live="polite">{picked === current.id ? 'Đúng.' : `Chưa đúng. Đây là ${LANDMARK_NAMES[current.id][0]}.`}</p>
          <button type="button" className="btn btn-main" onClick={quiz.next}>{index + 1 < questions.length ? 'Câu tiếp' : 'Xem điểm'}</button>
        </div>
      )}
    </div>
  );
}
