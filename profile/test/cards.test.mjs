import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { about } from '../lib/about.mjs';
import { currentStreak, dateRange, longestStreak } from '../lib/calendar.mjs';
import { altTexts, fillCards } from '../lib/readme.mjs';
import { stats, towerSquares } from '../lib/stats.mjs';
import { monthLabels, streak } from '../lib/streak.mjs';
import { themes } from '../lib/theme.mjs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const { log } = JSON.parse(read('../config.json'));
const date = (i) => new Date(Date.UTC(2026, 0, 4 + i)).toISOString().slice(0, 10);
const make = (counts) => counts.map((c, i) => ({ date: date(i), contributionCount: c, contributionLevel: c ? 'SECOND_QUARTILE' : 'NONE' }));
const year = make(Array.from({ length: 367 }, (_, i) => (i % 10 === 0 ? 0 : 3)));
const calendar = { totalContributions: 1234, weeks: Array.from({ length: 53 }, (_, w) => ({ contributionDays: year.slice(w * 7, w * 7 + 7) })) };
const numbers = { commits: 2664, pullRequests: 325, issues: 20, stars: 0, repositories: 90 };

const variants = Object.entries(themes).flatMap(([mode, theme]) => [false, true].map((narrow) => ({ mode, theme, narrow })));
const draw = (v) => ({ about: about({ log, ...v }), stats: stats({ stats: numbers, ...v }), streak: streak({ calendar, ...v }) });

test('longest streak returns its days, and the first of equal runs wins', () => {
  assert.deepEqual(longestStreak(make([1, 1, 0, 2, 3, 0])), [date(0), date(1)]);
  assert.deepEqual(longestStreak(make([0, 0])), []);
});
test('current streak survives an empty today but not an empty yesterday', () => {
  assert.equal(currentStreak(make([0, 1, 1])), 2);
  assert.equal(currentStreak(make([0, 1, 1, 0])), 2);
  assert.equal(currentStreak(make([1, 1, 0, 0])), 0);
  assert.equal(currentStreak([]), 0);
});
test('date ranges stay short', () => {
  assert.equal(dateRange(['2026-10-16', '2026-10-29']), '16 to 29 October');
  assert.equal(dateRange(['2026-10-30', '2026-11-02']), '30 October to 2 November');
  assert.equal(dateRange(['2026-10-30']), '30 October');
});
test('towers keep order, show small numbers and leave zero empty', () => {
  assert.equal(towerSquares(0, 2664, 56), 0);
  assert.ok(towerSquares(1, 2664, 56) >= 1);
  assert.ok(towerSquares(8, 2664, 56) < towerSquares(90, 2664, 56));
  assert.equal(towerSquares(2664, 2664, 56), 56);
});
test('month labels never touch each other', () => {
  const spots = monthLabels(calendar.weeks).map((l) => l.x);
  spots.slice(1).forEach((x, i) => assert.ok(x - spots[i] >= 3));
});
test('cards hold no scripts, outside files or broken numbers', () => {
  for (const v of variants) for (const [name, markup] of Object.entries(draw(v))) assert.doesNotMatch(markup, /<script|href=|undefined|NaN/, name);
});
test('cards loop, build within 3 seconds and respect reduced motion', () => {
  for (const v of variants) for (const [name, markup] of Object.entries(draw(v))) {
    const delays = [...markup.matchAll(/animation-delay:([\d.]+)s/g)].map((m) => Number(m[1]));
    assert.ok(Math.max(...delays) <= 2.6, `${name} ${Math.max(...delays)}`);
    assert.match(markup, /infinite/);
    assert.match(markup, /prefers-reduced-motion:reduce/);
  }
});
test('the streak card draws every day and marks each day of the longest streak', () => {
  for (const v of variants) {
    const markup = draw(v).streak;
    assert.equal(markup.split(`fill="${v.theme.gold}"`).length - 1, 9);
    assert.equal(markup.match(/<rect/g).length, year.length + 9);
  }
});
test('an empty year still renders', () => {
  const empty = { totalContributions: 0, weeks: [{ contributionDays: make([0, 0, 0, 0, 0, 0, 0]) }] };
  for (const v of variants) assert.doesNotMatch(streak({ calendar: empty, ...v }), /NaN|undefined|Infinity/);
});
test('filling cards changes only the marked blocks, in either line ending', () => {
  const alts = altTexts({ log, data: { stats: numbers, calendar } });
  for (const eol of ['\n', '\r\n']) {
    const before = ['# Mine', ...Object.keys(alts).flatMap((c) => [`<!-- card:${c} -->`, 'old', `<!-- /card:${c} -->`, `after ${c}`])].join(eol);
    const after = fillCards(before, alts);
    assert.ok(after.startsWith(`# Mine${eol}`) && after.includes('after about') && after.endsWith('after streak') && !after.includes('old'));
    assert.equal(after.includes('\r\n'), eol === '\r\n');
    assert.equal(fillCards(after, alts), after);
  }
  assert.throws(() => fillCards('# Nothing here', alts), /card:about/);
});
test('the README has a block for every card', () => {
  for (const card of ['about', 'stats', 'streak']) assert.ok(read('../../README.md').includes(`<!-- card:${card} -->`), card);
});
