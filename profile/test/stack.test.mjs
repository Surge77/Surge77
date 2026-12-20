import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { stack } from '../lib/stack.mjs';
import { themes } from '../lib/theme.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const tools = JSON.parse(read('../config.json')).stack;
const variants = Object.entries(themes).flatMap(([mode, theme]) =>
  [false, true].map((narrow) => ({ file: `stack-${narrow ? 'narrow-' : ''}${mode}.svg`, markup: stack({ tools, theme, narrow }) })));

test('committed cards match config.json', () => {
  for (const { file, markup } of variants) assert.equal(read(`../cards/${file}`).replaceAll('\r\n', '\n'), markup, `${file} is stale, run npm run render`);
});
test('every tool is drawn, with no scripts or outside files', () => {
  for (const { markup } of variants) {
    assert.equal(markup.match(/<path/g).length, tools.length);
    assert.doesNotMatch(markup, /<script|href=|undefined|NaN/);
  }
});
test('the card loops, builds within 3 seconds and respects reduced motion', () => {
  for (const { markup } of variants) {
    const delays = [...markup.matchAll(/animation-delay:([\d.]+)s/g)].map((m) => Number(m[1]));
    assert.ok(Math.max(...delays) <= 2.6);
    assert.match(markup, /infinite/);
    assert.match(markup, /prefers-reduced-motion:reduce/);
  }
});
test('the README uses every card and its alt text names every tool', () => {
  const readme = read('../../README.md');
  for (const { file } of variants) assert.ok(readme.includes(`profile/cards/${file}`), file);
  assert.ok(readme.includes(`alt="${tools.map((t) => t.name).join(', ')}"`));
});
test('an unknown icon fails loudly', () => {
  assert.throws(() => stack({ tools: [{ name: 'Nope', icon: 'siNope' }], theme: themes.dark }), /siNope/);
});
