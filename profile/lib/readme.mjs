import { esc } from './svg.mjs';
import { statRows } from './stats.mjs';
import { streakFacts } from './streak.mjs';

export function picture(card, alt) {
  const file = (variant) => `profile/cards/${card}-${variant}.svg`;
  return `<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="${file('narrow-dark')}">
  <source media="(max-width: 600px)" srcset="${file('narrow-light')}">
  <source media="(prefers-color-scheme: dark)" srcset="${file('dark')}">
  <img src="${file('light')}" width="100%" alt="${esc(alt)}">
</picture>`;
}

export function altTexts({ log, data }) {
  const { total, currentText, longestText, range } = streakFacts(data.calendar);
  return {
    about: log.map((e) => `${e.date}: ${e.repo}, ${e.message}`).join('. '),
    stats: statRows(data.stats).map(([name, value]) => `${name}: ${value.toLocaleString('en-US')}`).join(', '),
    streak: `${total} contributions in the last year. Current streak: ${currentText}. Longest streak: ${longestText}${range && `, ${range}`}.`,
  };
}

// Replaces only the text between <!-- card:name --> and <!-- /card:name -->.
export function fillCards(readme, alts) {
  const eol = readme.includes('\r\n') ? '\r\n' : '\n';
  return Object.entries(alts).reduce((text, [card, alt]) => {
    const [open, close] = [`<!-- card:${card} -->`, `<!-- /card:${card} -->`];
    const [start, end] = [text.indexOf(open), text.indexOf(close)];
    if (start < 0 || end < start) throw new Error(`README.md has no ${open} block`);
    return text.slice(0, start + open.length) + eol + picture(card, alt).replaceAll('\n', eol) + eol + text.slice(end);
  }, readme);
}
