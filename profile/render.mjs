// Draws the Stats and Streak cards (light and dark, desktop and phone) and links them in README.md.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { altTexts, fillCards } from './lib/readme.mjs';
import { stats } from './lib/stats.mjs';
import { streak } from './lib/streak.mjs';
import { themes } from './lib/theme.mjs';

const at = (path) => new URL(path, import.meta.url);
const data = JSON.parse(await readFile(at('data/github.json'), 'utf8'));

await mkdir(at('cards/'), { recursive: true });
for (const [mode, theme] of Object.entries(themes)) {
  for (const narrow of [false, true]) {
    const name = `${narrow ? 'narrow-' : ''}${mode}.svg`;
    await writeFile(at(`cards/stats-${name}`), stats({ stats: data.stats, theme, narrow }));
    await writeFile(at(`cards/streak-${name}`), streak({ calendar: data.calendar, theme, narrow }));
  }
}
const readme = await readFile(at('../README.md'), 'utf8');
await writeFile(at('../README.md'), fillCards(readme, altTexts(data)));
