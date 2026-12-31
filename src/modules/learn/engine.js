(function (root) {
  const PASS = 80;

  function shuffle(list, random = Math.random) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function vocabQuestion(item, pool, kind, random, t) {
    const field = { meaning: 'meaning', reading: 'reading', term: 'term' }[kind];
    const others = [...new Set(shuffle(pool, random).map(v => v[field]))].filter(x => x !== item[field]).slice(0, 3);
    const prompt = kind === 'term' ? item.meaning : item.term;
    const ask = { meaning: 'What does it mean?', reading: 'How is it read?', term: 'Which is the Japanese word?' }[kind];
    return { id: item.id, ask: t(ask), prompt, answer: item[field], options: shuffle([item[field], ...others], random) };
  }

  const grammarQuestion = (g, random, t) => ({
    id: g.id, ask: t('Fill the blank: {0}', g.quiz.translation), prompt: g.quiz.sentence,
    answer: g.quiz.answer, options: shuffle([g.quiz.answer, ...g.quiz.wrong], random)
  });

  const english = (text, value) => text.replace('{0}', value);

  // ids limits the quiz to those items (used to practise mistakes).
  function buildQuiz(lessons, ids, random = Math.random, t = english) {
    const pool = lessons.flatMap(l => l.vocab);
    const wanted = ids && new Set(ids);
    const questions = [];
    for (const lesson of lessons) {
      for (const item of lesson.vocab) {
        if (wanted && !wanted.has(item.id)) continue;
        const kinds = item.term === item.reading ? ['meaning', 'term'] : ['meaning', 'term', 'reading'];
        questions.push(vocabQuestion(item, pool, kinds[Math.floor(random() * kinds.length)], random, t));
      }
      for (const g of lesson.grammar) if (!wanted || wanted.has(g.id)) questions.push(grammarQuestion(g, random, t));
    }
    return shuffle(questions, random);
  }

  const emptyProgress = () => ({ schemaVersion: 1, lessons: {}, missed: [], answered: 0, correct: 0, updatedAt: null });

  const percent = results => Math.round(100 * results.filter(r => r.ok).length / results.length);

  function scoreLesson(progress, lessonId, score, now = new Date().toISOString()) {
    const old = progress.lessons[lessonId] || { best: 0, attempts: 0 };
    progress.lessons[lessonId] = { best: Math.max(old.best, score), attempts: old.attempts + 1, updatedAt: now };
    progress.updatedAt = now;
  }

  // lessonId is null for mistake practice, which never changes lesson scores.
  function record(progress, lessonId, results, now = new Date().toISOString()) {
    const next = structuredClone(progress);
    const missed = new Set(next.missed);
    for (const r of results) {
      if (r.ok) missed.delete(r.id); else missed.add(r.id);
      next.answered += 1;
      next.correct += r.ok ? 1 : 0;
    }
    next.missed = [...missed];
    if (lessonId && results.length) scoreLesson(next, lessonId, percent(results), now);
    next.updatedAt = now;
    return next;
  }

  // Flashcard fields are optional so 0.3.0 backups still load.
  function validReview(d) {
    const map = x => x === undefined || (x !== null && typeof x === 'object' && !Array.isArray(x));
    const finite = (o, keys) => o && keys.every(k => Number.isFinite(o[k]) && o[k] >= 0);
    return map(d.cards) && map(d.days) && (d.deck === undefined || (Array.isArray(d.deck) && d.deck.every(x => typeof x === 'string'))) &&
      Object.values(d.cards || {}).every(c => finite(c, ['interval', 'ease', 'reps', 'due', 'lapses'])) &&
      Object.values(d.days || {}).every(x => finite(x, ['reviews', 'ms', 'fresh']));
  }

  // Returns a clean progress object, or null when the input is not a valid backup.
  function parseProgress(text) {
    try {
      const d = JSON.parse(text);
      const num = n => Number.isInteger(n) && n >= 0;
      if (d.schemaVersion !== 1 || !num(d.answered) || !num(d.correct) || d.correct > d.answered) return null;
      if (!Array.isArray(d.missed) || !d.missed.every(x => typeof x === 'string')) return null;
      if (!d.lessons || typeof d.lessons !== 'object' || Array.isArray(d.lessons)) return null;
      const ok = Object.values(d.lessons).every(l => l && num(l.best) && l.best <= 100 && num(l.attempts));
      return ok && validReview(d) ? d : null;
    } catch { return null; }
  }

  const api = { PASS, shuffle, buildQuiz, emptyProgress, record, percent, scoreLesson, parseProgress };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Mirai.engine = api;
})(this);
