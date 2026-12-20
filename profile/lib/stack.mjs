import * as icons from 'simple-icons';
import { motionCss, move } from './motion.mjs';
import { esc, svg } from './svg.mjs';
import { SANS } from './theme.mjs';

// Tool logos with names: four columns on desktop, two on phones.
export function stack({ tools, theme: t, narrow }) {
  const columns = narrow ? 2 : 4;
  const width = narrow ? 400 : 846;
  const cell = width / columns;
  let body = '';
  tools.forEach(({ name, icon }, i) => {
    const logo = icons[icon];
    if (!logo) throw new Error(`simple-icons has no "${icon}"`);
    const x = (i % columns) * cell;
    const y = Math.floor(i / columns) * 42;
    body += `<g transform="translate(${x} ${y + 2})"><path${move('flip', i * 0.11)} d="${logo.path}"/><text x="36" y="17.5"${move('slide', i * 0.11 + 0.1)}>${esc(name)}</text></g>`;
  });
  const height = Math.ceil(tools.length / columns) * 42 - 14;
  return svg({ width, height, title: 'Tools I use', css: motionCss('flip', 'slide'), body: `<g font-family="${SANS}" font-size="16" fill="${t.text}">${body}</g>` });
}
