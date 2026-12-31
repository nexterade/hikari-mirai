const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../src/modules/learn/engine.js');
const { lessons } = require('../src/data/n5.js');

const items = lessons.flatMap(l => [...l.vocab, ...l.grammar]);

test('content is complete with unique ids', () => {
  assert.equal(new Set(items.map(i => i.id)).size, items.length);
  for (const v of lessons.flatMap(l => l.vocab)) assert.ok(v.term && v.reading && v.meaning && v.example && v.translation, v.id);
  for (const g of lessons.flatMap(l => l.grammar)) {
    assert.equal(g.quiz.sentence.split('＿').length, 2, g.id);
    assert.equal(new Set([g.quiz.answer, ...g.quiz.wrong]).size, 4, g.id);
  }
});

test('every question has four distinct options including the answer', () => {
  for (let run = 0; run < 200; run++) {
    for (const q of E.buildQuiz(lessons)) {
      assert.equal(new Set(q.options).size, 4, q.id);
      assert.ok(q.options.includes(q.answer), q.id);
    }
  }
});

test('mistake practice only asks the missed items', () => {
  const ids = ['n5-01-v01', 'n5-02-g1'];
  assert.deepEqual(E.buildQuiz(lessons, ids).map(q => q.id).sort(), ids);
});

test('record tracks best score and clears fixed mistakes', () => {
  let p = E.record(E.emptyProgress(), 'n5-01', [{ id: 'a', ok: true }, { id: 'b', ok: false }]);
  assert.deepEqual([p.lessons['n5-01'].best, p.missed], [50, ['b']]);
  p = E.record(p, null, [{ id: 'b', ok: true }]);
  assert.deepEqual([p.missed, p.answered, p.correct, p.lessons['n5-01'].attempts], [[], 3, 2, 1]);
});

test('backup validation', () => {
  assert.ok(E.parseProgress(JSON.stringify(E.emptyProgress())));
  for (const bad of ['', 'null', '{}', '[1]', '{"schemaVersion":1,"answered":1,"correct":2,"missed":[],"lessons":{}}']) {
    assert.equal(E.parseProgress(bad), null, bad);
  }
});
