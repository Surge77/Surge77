import { motionCss, move } from './motion.mjs';
import { label, square, svg } from './svg.mjs';
import { SANS } from './theme.mjs';

const ROWS = 8;

export const statRows = (stats) => [
  ['Commits', stats.commits], ['Pull requests', stats.pullRequests], ['Issues', stats.issues],
  ['Stars', stats.stars], ['Repositories', stats.repositories],
];

// Log scale, so single digits still show next to thousands.
export function towerSquares(value, max, capacity) {
  if (value <= 0) return 0;
  return Math.max(1, Math.round((Math.log10(value + 1) / Math.log10(max + 1)) * capacity));
}

export function stats({ stats: data, theme: t, narrow }) {
  const rows = statRows(data);
  const max = Math.max(...rows.map(([, value]) => value));
  const width = narrow ? 400 : 846;
  const pitch = narrow ? 14 : 16;
  const perRow = narrow ? 4 : 7;
  const size = pitch * 0.78;
  const base = ROWS * pitch;
  // Columns spread so the last tower ends at the right edge.
  const step = (width - (perRow * pitch - (pitch - size))) / (rows.length - 1);
  let body = '';
  rows.forEach(([name, value], i) => {
    const left = i * step;
    const count = towerSquares(value, max, ROWS * perRow);
    const height = Math.ceil(count / perRow);
    for (let s = 0; s < count; s++) {
      const row = Math.floor(s / perRow);
      const shade = 2 + Math.min(2, Math.floor(((row + 0.5) / height) * 3));
      body += square(left + (s % perRow) * pitch, base - (row + 1) * pitch, size, t.levels[shade], move('drop', i * 0.18 + row * 0.13 + (s % perRow) * 0.03));
    }
    body += label(left, base + (narrow ? 22 : 28), narrow ? 20 : 26, t.text, value.toLocaleString('en-US'), ' font-weight="600"');
    body += label(left, base + (narrow ? 39 : 49), narrow ? 12 : 14, t.muted, narrow ? { 'Pull requests': 'PRs', Repositories: 'Repos' }[name] ?? name : name);
  });
  if (!narrow) body += label(width, 11, 12, t.muted, 'Log scale', ' text-anchor="end"');
  return svg({ width, height: base + (narrow ? 44 : 55), title: 'GitHub stats', css: motionCss('drop'), font: SANS, body });
}
