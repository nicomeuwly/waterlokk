// Streak maths over the daily totals.
//
// The repository (getWeekStats) groups by date, so a day with no intake has
// no row at all — it is absent, not zero. Walking the rows directly makes a
// completely missed day invisible: 2 500 / — / 2 500 reads as an unbroken
// two-day streak. Every function here works on calendar days, filling the
// gaps back in, so a missed day breaks the streak the way a user expects.

export interface DayTotal {
  /** Local calendar day, `YYYY-MM-DD`. */
  date: string;
  total: number;
}

/** Local calendar date as `YYYY-MM-DD` (never UTC — `toISOString` shifts the
 *  day for anyone east of Greenwich late at night). */
export function toLocalDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function shiftDays(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  date.setDate(date.getDate() + delta);
  return toLocalDateStr(date);
}

/**
 * Current streak: consecutive calendar days meeting the goal, counting back
 * from yesterday. Today is excluded — it is still in progress, so a partial
 * day must not read as a broken streak.
 */
export function calculerSerieEnCours(
  stats: DayTotal[],
  goalMl: number,
  today: Date,
): number {
  const byDate = new Map(stats.map((s) => [s.date, s.total]));
  let streak = 0;
  let cursor = shiftDays(toLocalDateStr(today), -1);

  // Bounded by the data window: nothing older than the oldest row can count.
  const oldest = stats.length > 0 ? stats.map((s) => s.date).sort()[0]! : null;
  while (oldest !== null && cursor >= oldest) {
    if ((byDate.get(cursor) ?? 0) >= goalMl) {
      streak++;
      cursor = shiftDays(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

/** Days meeting the goal within the window, today excluded (still in progress). */
export function compterJoursAtteints(
  stats: DayTotal[],
  goalMl: number,
  today: Date,
): number {
  const todayStr = toLocalDateStr(today);
  return stats.filter((s) => s.date !== todayStr && s.total >= goalMl).length;
}

/**
 * Longest run of consecutive goal-meeting days in the window, today excluded.
 * Gaps break the run, so absent days must be treated as zeroes.
 */
export function calculerMeilleureSerie(
  stats: DayTotal[],
  goalMl: number,
  today: Date,
): number {
  const todayStr = toLocalDateStr(today);
  const hits = stats
    .filter((s) => s.date !== todayStr && s.total >= goalMl)
    .map((s) => s.date)
    .sort();

  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const date of hits) {
    run = prev !== null && shiftDays(prev, 1) === date ? run + 1 : 1;
    best = Math.max(best, run);
    prev = date;
  }
  return best;
}
