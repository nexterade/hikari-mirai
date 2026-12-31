const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../src/modules/learn/srs.js');
const E = require('../src/modules/learn/engine.js');
const i18n = require('../src/core/i18n.js');
const id = require('../src/data/id.js');
const n5 = require('../src/data/n5.js');
const KANJI = require('../src/data/kanji.js');

const NOW = new Date(2026, 11, 31, 20, 0).getTime();

test('intervals grow and Again resets', () => {
  let c = S.schedule(undefined, 'good', NOW);
  assert.equal(c.interval, 1);
  assert.equal(c.due, new Date(2027, 0, 1).getTime());
  c = S.schedule(c, 'good', NOW);
  assert.equal(c.interval, 3);
  c = S.schedule(c, 'good', NOW);
  assert.equal(c.interval, 8);
  const lapsed = S.schedule(c, 'again', NOW);
  assert.deepEqual([lapsed.interval, lapsed.reps, lapsed.lapses, lapsed.due - NOW], [0, 0, 1, 600000]);
  assert.ok(S.schedule(c, 'hard', NOW).interval < S.schedule(c, 'good', NOW).interval);
  assert.ok(S.schedule(c, 'good', NOW).interval < S.schedule(c, 'easy', NOW).interval);
});

test('queue honours the daily new-card limit', () => {
  let p = { ...E.emptyProgress(), deck: ['n5-01', 'n5-02'] };
  assert.equal(S.queue(p, n5.lessons, 10, NOW).length, 10);
  for (const { item } of S.queue(p, n5.lessons, 10, NOW)) p = S.review(p, item.id, 'good', 1000, NOW);
  assert.equal(S.queue(p, n5.lessons, 10, NOW).length, 0);
  const tomorrow = new Date(2027, 0, 1, 9).getTime();
  assert.equal(S.queue(p, n5.lessons, 10, tomorrow).length, 20);
  const s = S.stats(p, NOW);
  assert.deepEqual([s.today, s.streak, s.learned, s.forecast[1]], [10, 1, 10, 10]);
  assert.equal(S.stats(p, tomorrow).streak, 1);
});

test('backups keep flashcards and reject damaged ones', () => {
  const p = S.review({ ...E.emptyProgress(), deck: ['n5-01'] }, 'n5-01-v01', 'good', 500, NOW);
  assert.deepEqual(E.parseProgress(JSON.stringify(p)), p);
  for (const bad of [{ cards: { a: null } }, { deck: 'n5-01' }, { days: [] }]) {
    assert.equal(E.parseProgress(JSON.stringify({ ...p, ...bad })), null);
  }
});

test('Indonesian content is complete and quizzes stay unambiguous', () => {
  const data = structuredClone(n5);
  const kanji = structuredClone(KANJI);
  for (const l of data.lessons) {
    const t = id.lessons[l.id];
    assert.equal(t.vocab.length, l.vocab.length, l.id);
    assert.ok(t.vocab.every(v => v.length === 2), l.id);
    l.grammar.forEach((g, i) => assert.equal(t.grammar[i].examples.length, g.examples.length));
  }
  i18n.localize(data, kanji, id);
  const meanings = data.lessons.flatMap(l => l.vocab.map(v => v.meaning));
  assert.equal(new Set(meanings).size, meanings.length);
  assert.ok(kanji.every(k => k.meaning && k.en));
  for (const q of E.buildQuiz(data.lessons, null, Math.random, (s, v) => i18n.translate('id', s, v))) {
    assert.equal(new Set(q.options).size, 4, q.id);
    assert.ok(!/What|How|Which|Fill/.test(q.ask), q.ask);
  }
});
