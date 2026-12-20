import { currentStreak, dateRange, levelOf, longestStreak, monthName, weekday } from './calendar.mjs';
import { motionCss, move } from './motion.mjs';
import { label, square, svg } from './svg.mjs';
import { SANS } from './theme.mjs';

const days = (n) => `${n} ${n === 1 ? 'day' : 'days'}`;

export function streakFacts(calendar) {
  const all = calendar.weeks.flatMap((w) => w.contributionDays);
  const longest = longestStreak(all);
  return {
    longest, range: longest.length ? dateRange(longest) : '',
    total: calendar.totalContributions.toLocaleString('en-US'),
    currentText: days(currentStreak(all)), longestText: days(longest.length),
  };
}

// Month labels, skipping any that would touch the next one or the right edge.
export function monthLabels(weeks) {
  const starts = weeks.map((w, x) => ({ x, month: monthName(w.contributionDays[0].date) }))
    .filter(({ month }, x, list) => x === 0 || month !== list[x - 1].month);
  return starts.filter(({ x }, i) => (starts[i + 1]?.x ?? weeks.length) - x >= 3);
}

// The year's contribution graph, then the longest streak lights up day by day.
export function streak({ calendar, theme: t, narrow }) {
  const facts = streakFacts(calendar);
  const width = narrow ? 400 : 846;
  const perBand = narrow ? Math.ceil(calendar.weeks.length / 2) : calendar.weeks.length;
  const pitch = width / (perBand - 0.22);
  const size = pitch * 0.78;
  const top = narrow ? 80 : 88;
  const bandHeight = 7 * pitch + 30;
  const order = new Map(facts.longest.map((date, i) => [date, i]));
  const gap = Math.min(0.07, 1 / Math.max(1, facts.longest.length));

  let body = '';
  const figures = [
    [facts.total, narrow ? 'in the last year' : 'contributions in the last year', t.text],
    [facts.currentText, 'current streak', t.text],
    [facts.longestText, narrow ? 'longest streak' : `longest streak, ${facts.range}`, t.goldText],
  ];
  figures.forEach(([value, caption, fill], i) => {
    const x = (i * width) / 3;
    body += label(x, narrow ? 20 : 25, narrow ? 21 : 26, fill, value, ' font-weight="600"');
    body += label(x, narrow ? 38 : 46, narrow ? 12 : 14, t.muted, caption);
  });

  let gold = '';
  for (let band = 0; band * perBand < calendar.weeks.length; band++) {
    const weeks = calendar.weeks.slice(band * perBand, (band + 1) * perBand);
    const y0 = top + band * bandHeight;
    for (const { x, month } of monthLabels(weeks)) body += label(x * pitch, y0 - 7, 12, t.muted, month);
    weeks.forEach((week, x) => week.contributionDays.forEach((day) => {
      const spot = [x * pitch, y0 + weekday(day) * pitch, size];
      body += square(...spot, t.levels[levelOf(day)], move('pop', (band * perBand + x) * 0.02));
      if (order.has(day.date)) gold += square(...spot, t.gold, move('pop', 1.5 + order.get(day.date) * gap));
    }));
  }
  const bands = Math.ceil(calendar.weeks.length / perBand);
  return svg({ width, height: top + bands * bandHeight - 30, title: 'Contribution streak', css: motionCss('pop'), font: SANS, body: body + gold });
}
