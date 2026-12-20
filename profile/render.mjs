// Draws the profile README cards from config.json, in light and dark, for desktop and phone.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { stack } from './lib/stack.mjs';
import { themes } from './lib/theme.mjs';

const at = (path) => new URL(path, import.meta.url);
const config = JSON.parse(await readFile(at('config.json'), 'utf8'));

await mkdir(at('cards/'), { recursive: true });
for (const [mode, theme] of Object.entries(themes)) {
  await writeFile(at(`cards/stack-${mode}.svg`), stack({ tools: config.stack, theme }));
  await writeFile(at(`cards/stack-narrow-${mode}.svg`), stack({ tools: config.stack, theme, narrow: true }));
}
