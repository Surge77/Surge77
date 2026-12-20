const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const utc = (iso) => new Date(`${iso}T00:00:00Z`);

export const levelOf = (day) => LEVELS[day.contributionLevel] ?? 0;
export const weekday = (day) => utc(day.date).getUTCDay();
export const monthName = (iso) => utc(iso).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
export const longDate = (iso) => utc(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });

export function longestStreak(days) {
  let best = [];
  let run = [];
  for (const day of days) {
    run = day.contributionCount > 0 ? [...run, day.date] : [];
    if (run.length > best.length) best = run;
  }
  return best;
}

// Today may still be empty without breaking the streak.
export function currentStreak(days) {
  let i = days.length - 1;
  if (i >= 0 && days[i].contributionCount === 0) i -= 1;
  let length = 0;
  while (i >= 0 && days[i].contributionCount > 0) { length += 1; i -= 1; }
  return length;
}

export function dateRange(dates) {
  const [start, end] = [longDate(dates[0]), longDate(dates.at(-1))];
  if (start === end) return start;
  const sameMonth = start.split(' ')[1] === end.split(' ')[1];
  return `${sameMonth ? start.split(' ')[0] : start} to ${end}`;
}
