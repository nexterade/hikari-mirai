// Spaced repetition: a simplified SM-2 schedule with four grades.
(function (root) {
  const GRADES = [['again', 'Again'], ['hard', 'Hard'], ['good', 'Good'], ['easy', 'Easy']];
  const AGAIN_MS = 10 * 60 * 1000;

  const startOfDay = (time, offset = 0) => {
    const d = new Date(time);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset).getTime();
  };
  const dayKey = time => {
    const d = new Date(time);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  function schedule(card, grade, now = Date.now()) {
    const c = card || { interval: 0, ease: 2.5, reps: 0, due: 0, lapses: 0 };
    if (grade === 'again') {
      return { interval: 0, ease: Math.max(1.3, c.ease - 0.2), reps: 0, due: now + AGAIN_MS, lapses: c.lapses + (card ? 1 : 0) };
    }
    let interval;
    let ease = c.ease;
    if (grade === 'hard') {
      interval = Math.max(1, Math.round(c.interval * 1.2));
      ease = Math.max(1.3, ease - 0.15);
    } else if (grade === 'good') {
      interval = c.reps === 0 ? 1 : c.reps === 1 ? 3 : Math.max(c.interval + 1, Math.round(c.interval * ease));
    } else {
      interval = c.reps === 0 ? 4 : Math.max(c.interval + 2, Math.round(c.interval * ease * 1.3));
      ease += 0.15;
    }
    interval = Math.min(interval, 3650);
    return { interval, ease, reps: c.reps + 1, due: startOfDay(now, interval), lapses: c.lapses };
  }

  const deckItems = (progress, lessons) =>
    lessons.filter(l => (progress.deck || []).includes(l.id)).flatMap(l => l.vocab);

  // Due cards first (oldest first), then new cards up to the daily limit.
  function queue(progress, lessons, limit, now = Date.now()) {
    const items = deckItems(progress, lessons);
    const cards = progress.cards || {};
    const due = items.filter(i => cards[i.id] && cards[i.id].due <= now).sort((a, b) => cards[a.id].due - cards[b.id].due);
    const room = Math.max(0, limit - (progress.days?.[dayKey(now)]?.fresh || 0));
    return [...due, ...items.filter(i => !cards[i.id]).slice(0, room)].map(item => ({ item }));
  }

  function review(progress, id, grade, ms, now = Date.now()) {
    const next = structuredClone(progress);
    next.cards ||= {};
    next.days ||= {};
    const day = (next.days[dayKey(now)] ||= { reviews: 0, ms: 0, fresh: 0 });
    day.reviews += 1;
    day.ms += ms;
    if (!next.cards[id]) day.fresh += 1;
    next.cards[id] = schedule(next.cards[id], grade, now);
    next.updatedAt = new Date(now).toISOString();
    return next;
  }

  function stats(progress, now = Date.now()) {
    const days = progress.days || {};
    const at = offset => days[dayKey(startOfDay(now, offset))];
    let streak = 0;
    // A streak is still alive if today has no review yet.
    for (let i = at(0) ? 0 : -1; at(i); i--) streak++;
    const cards = Object.values(progress.cards || {});
    return {
      today: at(0)?.reviews || 0,
      minutes: Math.round((at(0)?.ms || 0) / 60000),
      streak,
      learned: cards.filter(c => c.reps > 0).length,
      past: Array.from({ length: 7 }, (_, i) => at(i - 6)?.reviews || 0),
      forecast: Array.from({ length: 7 }, (_, i) =>
        cards.filter(c => c.due < startOfDay(now, i + 1) && (i === 0 || c.due >= startOfDay(now, i))).length)
    };
  }

  const api = { GRADES, dayKey, schedule, queue, review, stats };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Mirai.srs = api;
})(this);
