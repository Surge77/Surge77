const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ENTITIES[c]);
const n = (value) => +value.toFixed(2);

export const square = (x, y, size, fill, motion = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(size)}" height="${n(size)}" rx="${n(size / 5)}" fill="${fill}"${motion}/>`;

export const label = (x, y, size, fill, text, extra = '') =>
  `<text x="${n(x)}" y="${n(y)}" font-size="${size}" fill="${fill}"${extra}>${esc(text)}</text>`;

export const svg = ({ width, height, title, css, font, body }) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${n(width)}" height="${n(height)}" viewBox="0 0 ${n(width)} ${n(height)}" role="img">` +
  `<title>${esc(title)}</title><style>${css}</style><g font-family="${font}">${body}</g></svg>\n`;
