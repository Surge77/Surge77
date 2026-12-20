import { motionCss, move } from './motion.mjs';
import { esc, square, svg } from './svg.mjs';
import { MONO } from './theme.mjs';

const span = (fill, text, bold) => `<tspan fill="${fill}"${bold ? ' font-weight="600"' : ''}>${esc(text)}</tspan>`;

function refs({ head, tag }, t) {
  if (head) return span(t.hash, ' (') + span(t.head, 'HEAD -> ', true) + span(t.branch, 'main', true) + span(t.hash, ')');
  return tag ? span(t.hash, ` (tag: ${tag})`) : '';
}

// Milestones drawn as `git log --graph`. The hashes are real commits in each repo.
export function about({ log, theme: t, narrow }) {
  const step = narrow ? 52 : 34;
  const width = narrow ? 400 : 846;
  let body = `<rect x="6" y="12" width="2" height="${(log.length - 1) * step}" fill="${t.levels[2]}"${move('draw')}/>`;
  log.forEach((entry, i) => {
    const y = i * step + 17;
    const text = (x, dy, fill, content, extra = '') => `<text x="${x}" y="${y + dy}" fill="${fill}" xml:space="preserve"${extra}>${content}</text>`;
    const title = span(t.hash, entry.hash) + (narrow ? '' : refs(entry, t)) + span(t.text, ` ${entry.repo}`, true);
    body += square(1, y - 11, 12, t.levels[entry.head ? 4 : 3], move('pop', i * 0.28));
    body += `<g${move('slide', i * 0.28 + 0.12)}>`;
    body += narrow
      ? text(28, 0, t.text, title) + text(28, 19, t.muted, esc(entry.message))
      : text(28, 0, t.text, `${title} ${esc(entry.message)}`);
    body += `${text(width, 0, t.muted, esc(entry.date), ' text-anchor="end"')}</g>`;
  });
  return svg({
    width, height: log.length * step - (narrow ? 6 : 8), title: 'About me, as a git log',
    css: `${motionCss('draw', 'pop', 'slide')}text{font-size:${narrow ? 12.5 : 14}px}`, font: MONO, body,
  });
}
