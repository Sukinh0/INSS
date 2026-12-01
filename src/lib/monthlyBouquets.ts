import type { CozyProgress } from './cozy';
import { dayKey, shiftDay } from './streak';
import type { Attempt } from '../types';

const FIRST_BOUQUET_MONTH = '2026-11';

export type MonthlyBouquet = {
  key: string;
  label: string;
  studiedDays: number;
  totalDays: number;
  complete: boolean;
  retroactive?: boolean;
};

function monthLabel(key: string) {
  const [year, month] = key.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(year, month - 1, 1)));
}

/** Um buquê é conquistado ao concluir ao menos uma microaula em cada dia do mês. */
export function monthlyBouquets(progress: CozyProgress, attempts: Attempt[] = [], now = new Date()): MonthlyBouquet[] {
  const today = dayKey(now)!;
  const currentMonth = today.slice(0, 7);
  const lessonDays = new Map<string, Set<string>>();
  const historicalStudyDays = new Map<string, Set<string>>();
  const addHistoricalDay = (value: string) => {
    const timestamp = Date.parse(value);
    if (!Number.isFinite(timestamp) || timestamp > now.getTime() + 60_000) return;
    const date = dayKey(timestamp);
    if (!date || date > today) return;
    const key = date.slice(0, 7);
    if (!historicalStudyDays.has(key)) historicalStudyDays.set(key, new Set());
    historicalStudyDays.get(key)!.add(date);
  };

  for (const attempt of attempts) {
    if (attempt.finishedAt && Array.isArray(attempt.snapshots) && attempt.snapshots.length) addHistoricalDay(attempt.finishedAt);
  }
  for (const event of progress.events) {
    if (event.kind !== 'petal' && event.kind !== 'session' && !(event.kind === 'card' && (event.rating === 'known' || event.rating === 'review'))) continue;
    addHistoricalDay(event.at);
    if (event.kind !== 'petal') continue;
    const date = dayKey(event.at);
    if (!date || date > today) continue;
    const key = date.slice(0, 7);
    if (!lessonDays.has(key)) lessonDays.set(key, new Set());
    lessonDays.get(key)!.add(date);
  }

  const lifetimeStudyDays = [...historicalStudyDays.values()].reduce((total, dates) => total + dates.size, 0);
  const visibleMonths = new Set([
    ...lessonDays.keys(),
    ...(historicalStudyDays.has(FIRST_BOUQUET_MONTH) || lifetimeStudyDays > 30 ? [FIRST_BOUQUET_MONTH] : []),
    currentMonth
  ]);
  const firstMonth = [...visibleMonths].sort()[0];
  const entries: MonthlyBouquet[] = [];
  let cursor = `${firstMonth}-01`;
  while (cursor.slice(0, 7) <= currentMonth) {
    const key = cursor.slice(0, 7);
    const [year, month] = key.split('-').map(Number);
    const totalDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const studiedDays = key === FIRST_BOUQUET_MONTH
      ? historicalStudyDays.get(key)?.size ?? 0
      : lessonDays.get(key)?.size ?? 0;
    const monthClosed = key < currentMonth || (key === currentMonth && today.endsWith(`-${String(totalDays).padStart(2, '0')}`));
    const retroactive = key === FIRST_BOUQUET_MONTH && monthClosed && lifetimeStudyDays > 30 && studiedDays < totalDays;
    entries.push({
      key,
      label: monthLabel(key),
      studiedDays,
      totalDays,
      retroactive,
      complete: monthClosed && (key === FIRST_BOUQUET_MONTH ? studiedDays === totalDays || lifetimeStudyDays > 30 : studiedDays === totalDays)
    });
    cursor = shiftDay(cursor, totalDays);
  }
  return entries.reverse();
}
