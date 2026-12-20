import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { altTexts, fillCards } from '../lib/readme.mjs';
import { stats, towerSquares } from '../lib/stats.mjs';
import { themes } from '../lib/theme.mjs';

const numbers = { commits: 2664, pullRequests: 325, issues: 20, stars: 0, repositories: 90 };
const draw = (data) => Object.values(themes).flatMap((theme) => [false, true].map((narrow) => stats({ stats: data, theme, narrow })));

test('towers keep order, show small numbers and leave zero empty', () => {
  assert.equal(towerSquares(0, 2664, 56), 0);
  assert.ok(towerSquares(1, 2664, 56) >= 1);
  assert.ok(towerSquares(8, 2664, 56) < towerSquares(90, 2664, 56));
  assert.equal(towerSquares(2664, 2664, 56), 56);
});
test('cards hold no scripts, outside files or broken numbers, even with no activity', () => {
  const none = { commits: 0, pullRequests: 0, issues: 0, stars: 0, repositories: 0 };
  for (const markup of [...draw(numbers), ...draw(none)]) assert.doesNotMatch(markup, /<script|href=|undefined|NaN|Infinity/);
});
test('cards loop, build within 3 seconds and respect reduced motion', () => {
  for (const markup of draw(numbers)) {
    const delays = [...markup.matchAll(/animation-delay:([\d.]+)s/g)].map((m) => Number(m[1]));
    assert.ok(Math.max(...delays) <= 2.6);
    assert.match(markup, /infinite/);
    assert.match(markup, /prefers-reduced-motion:reduce/);
  }
});
test('filling cards changes only the marked block, in either line ending', () => {
  const alts = altTexts({ stats: numbers });
  for (const eol of ['\n', '\r\n']) {
    const after = fillCards(['# Mine', '<!-- card:stats -->', 'old', '<!-- /card:stats -->', 'after'].join(eol), alts);
    assert.ok(after.startsWith(`# Mine${eol}`) && after.endsWith(`${eol}after`) && !after.includes('old'));
    assert.equal(after.includes('\r\n'), eol === '\r\n');
    assert.equal(fillCards(after, alts), after);
  }
  assert.throws(() => fillCards('# Nothing here', alts), /card:stats/);
});
test('the README has a block for the stats card', () => {
  assert.ok(readFileSync(new URL('../../README.md', import.meta.url), 'utf8').includes('<!-- card:stats -->'));
});
