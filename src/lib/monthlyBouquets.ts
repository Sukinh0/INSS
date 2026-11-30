import type { CozyProgress } from './cozy';
import { dayKey, shiftDay } from './streak';

export type MonthlyBouquet = {
  key: string;
  label: string;
  studiedDays: number;
  totalDays: number;
  complete: boolean;
};

function monthLabel(key: string) {
  const [year, month] = key.split('-').map(Number);
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(year, month - 1, 1)));
}

/** Um buquê é conquistado ao concluir ao menos uma microaula em cada dia do mês. */
export function monthlyBouquets(progress: CozyProgress, now = new Date()): MonthlyBouquet[] {
  const today = dayKey(now)!;
  const currentMonth = today.slice(0, 7);
  const lessonDays = new Map<string, Set<string>>();
  for (const event of progress.events) {
    if (event.kind !== 'petal') continue;
    const date = dayKey(event.at);
    if (!date || date > today) continue;
    const key = date.slice(0, 7);
    if (!lessonDays.has(key)) lessonDays.set(key, new Set());
    lessonDays.get(key)!.add(date);
  }

  const firstMonth = [...lessonDays.keys()].sort()[0] ?? currentMonth;
  const entries: MonthlyBouquet[] = [];
  let cursor = `${firstMonth}-01`;
  while (cursor.slice(0, 7) <= currentMonth) {
    const key = cursor.slice(0, 7);
    const [year, month] = key.split('-').map(Number);
    const totalDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const studiedDays = lessonDays.get(key)?.size ?? 0;
    entries.push({
      key,
      label: monthLabel(key),
      studiedDays,
      totalDays,
      complete: key < currentMonth ? studiedDays === totalDays : studiedDays === totalDays && today.endsWith(`-${String(totalDays).padStart(2, '0')}`)
    });
    cursor = shiftDay(cursor, totalDays);
  }
  return entries.reverse();
}
