(function (M) {
  const { $, el } = M;
  const KEY = 'mirai-progress';
  const NEW_PER_DAY = 10;

  M.initLearn = function () {
    const E = M.engine;
    const S = M.srs;
    const t = M.t;
    const build = (list, ids) => E.buildQuiz(list, ids, Math.random, t);
    const lessons = M.n5.lessons;
    const view = $('#learnView');
    let progress = E.parseProgress(M.store.get(KEY) || '') || E.emptyProgress();

    const save = next => { progress = next; M.store.set(KEY, JSON.stringify(progress)); };
    const button = (text, onclick, style = 'secondary') =>
      el('button', { type: 'button', className: `button ${style}`, textContent: text, onclick });
    const ja = (tag, text, className = '') => el(tag, { textContent: text, lang: 'ja', className });

    const speak = text => {
      const synth = window.speechSynthesis;
      const voice = synth?.getVoices().find(v => v.lang.replace('_', '-').startsWith('ja'));
      if (!voice) return M.toast('No Japanese voice on this device');
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = 0.85;
      synth.speak(u);
    };
    window.speechSynthesis?.getVoices(); // voices load lazily in some browsers
    const listen = text => el('button', { type: 'button', className: 'listen', textContent: '♪', onclick: () => speak(text), ariaLabel: t('Listen to {0}', text) });

    function overview() {
      const done = lessons.filter(l => progress.lessons[l.id]?.best >= E.PASS).length;
      const accuracy = progress.answered ? `${Math.round(100 * progress.correct / progress.answered)}%` : '—';
      const stat = (value, label) => el('div', {}, el('b', { textContent: value }), el('span', { textContent: label }));
      const file = el('input', { type: 'file', accept: '.json,application/json', hidden: true, id: 'progressFile' });
      file.onchange = async () => {
        const picked = file.files[0];
        if (!picked) return;
        const data = picked.size < 1e6 ? E.parseProgress(await picked.text()) : null;
        if (!data) return M.toast('Not a valid MIRAI backup');
        if (progress.answered && !confirm(t('Replace the progress on this device with the backup?'))) return;
        save(data);
        route();
        M.toast('Progress restored');
      };
      view.replaceChildren(
        el('div', { className: 'stats' }, stat(`${done}/${lessons.length}`, t('N5 lessons passed')),
          stat(accuracy, t('Quiz accuracy')), stat(progress.missed.length, t('To practise'))),
        el('div', { className: 'actions' },
          button(t('Review ({0} due)', S.queue(progress, lessons, NEW_PER_DAY).length), () => { location.hash = 'learn/review'; }, 'primary'),
          ...(progress.missed.length ? [button(t('Practise mistakes ({0})', progress.missed.length), () => { location.hash = 'learn/mistakes'; })] : []),
          button(t('Back up progress'), () => M.download('mirai-progress.json', JSON.stringify(progress, null, 2), 'application/json')),
          button(t('Restore backup'), () => file.click()), file),
        el('h2', { textContent: t('N5 lessons') }),
        el('div', { className: 'lesson-grid' }, ...lessons.map((l, i) => {
          const p = progress.lessons[l.id];
          const state = !p ? t('Not started') : t(p.best >= E.PASS ? '✓ Passed · best {0}%' : 'Best {0}%', p.best);
          return el('a', { href: `#learn/${l.id}`, className: 'lesson-card' },
            el('span', { className: 'mono', textContent: t('LESSON {0}', String(i + 1).padStart(2, '0')) }),
            el('strong', { textContent: l.title }),
            el('small', { textContent: t('{0} words · {1} grammar points', l.vocab.length, l.grammar.length) }),
            el('em', { textContent: state }));
        })),
        el('p', { className: 'hint', textContent: t('Draft lessons, not yet checked by a fluent reviewer. Not an official JLPT list. N4–N1 are not available yet. Pass mark: {0}%.', E.PASS) }));
    }

    function deckButton(l) {
      const inDeck = () => (progress.deck || []).includes(l.id);
      const node = button('', () => {
        const deck = (progress.deck || []).filter(id => id !== l.id);
        if (!inDeck()) deck.push(l.id);
        save({ ...progress, deck });
        node.textContent = t(inDeck() ? '✓ In review · remove' : 'Add to review');
        M.toast(inDeck() ? 'Added to review' : 'Removed from review');
      });
      node.textContent = t(inDeck() ? '✓ In review · remove' : 'Add to review');
      return node;
    }

    const bars = (title, values, labels) => {
      const max = Math.max(1, ...values);
      return el('section', { className: 'panel' }, el('h3', { textContent: title }),
        el('div', { className: 'bars' }, ...values.map((v, i) => {
          const fill = el('i');
          fill.style.height = `${Math.round(70 * v / max)}px`;
          return el('div', {}, el('small', { textContent: v }), fill, el('span', { textContent: labels[i] }));
        })));
    };

    let keys = null; // keyboard handler of the card on screen

    function review() {
      const session = S.queue(progress, lessons, NEW_PER_DAY);
      let shownAt;

      const summary = () => {
        keys = null;
        const s = S.stats(progress);
        const stat = (value, label) => el('div', {}, el('b', { textContent: value }), el('span', { textContent: t(label) }));
        const day = offset => new Date(Date.now() + offset * 864e5).toLocaleDateString(M.lang === 'id' ? 'id-ID' : 'en-US', { weekday: 'short' });
        view.replaceChildren(back(), el('h2', { textContent: t('Flashcards') }),
          el('p', { className: 'hint', textContent: t((progress.deck || []).length ? 'All done for now. Come back later.' : 'No cards yet. Open a lesson and choose “Add to review”.') }),
          el('div', { className: 'stats' }, stat(s.today, 'Reviewed today'), stat(s.streak, 'Day streak'),
            stat(s.minutes, 'Minutes today'), stat(s.learned, 'Cards learned')),
          el('div', { className: 'charts' },
            bars(t('Last 7 days'), s.past, s.past.map((_, i) => day(i - 6))),
            bars(t('Due in the next 7 days'), s.forecast, s.forecast.map((_, i) => (i ? day(i) : t('Today'))))));
      };

      const show = () => {
        const card = session[0];
        if (!card) return summary();
        shownAt = Date.now();
        const answer = el('div', { className: 'card-back', hidden: true },
          ja('div', card.item.reading, 'card-reading'), el('strong', { textContent: card.item.meaning }),
          ja('p', card.item.example), el('small', { textContent: card.item.translation }), listen(card.item.reading));
        const rate = grade => {
          const spent = Math.min(Date.now() - shownAt, 60000);
          save(S.review(progress, card.item.id, grade, spent));
          session.shift();
          if (grade === 'again') session.push(card);
          show();
        };
        const grades = el('div', { className: 'grades', hidden: true }, ...S.GRADES.map(([grade, label]) => {
          const days = S.schedule(progress.cards?.[card.item.id], grade).interval;
          return el('button', { type: 'button', className: 'option', onclick: () => rate(grade) },
            el('b', { textContent: t(label) }), el('small', { textContent: days ? t('{0} d', days) : t('under 10 min') }));
        }));
        const reveal = () => {
          answer.hidden = grades.hidden = false;
          flip.hidden = true;
          grades.children[2].focus();
        };
        const flip = button(t('Show answer'), reveal, 'primary');
        keys = event => {
          if (flip.hidden) {
            const pick = S.GRADES[Number(event.key) - 1];
            if (pick) rate(pick[0]);
          } else if (event.key === ' ' && !event.target.closest('button, a, input, select')) {
            event.preventDefault();
            reveal();
          }
        };
        view.replaceChildren(back(),
          el('p', { className: 'mono', textContent: t('{0} cards left', session.length) }),
          el('div', { className: 'flashcard' }, ja('div', card.item.term, 'card-front'), answer),
          el('div', { className: 'actions' }, flip), grades,
          el('p', { className: 'hint', textContent: t('Up to {0} new cards a day. Keys: space shows the answer, 1–4 rate it.', NEW_PER_DAY) }));
      };
      show();
    }

    document.addEventListener('keydown', event => {
      if (keys && location.hash === '#learn/review' && !event.ctrlKey && !event.metaKey && !event.altKey && !event.repeat) keys(event);
    });

    const back = () => el('a', { href: '#learn', className: 'back', textContent: t('← All lessons') });

    function lessonView(l) {
      view.replaceChildren(back(), el('h2', { textContent: l.title }),
        el('div', { className: 'actions' }, button(t('Start quiz'), () => quiz(l.title, l.id, build([l])), 'primary'), deckButton(l)),
        el('h3', { textContent: t('Vocabulary') }),
        el('div', { className: 'vocab-list' }, ...l.vocab.map(v => el('article', {},
          el('div', { className: 'word' }, ja('b', v.term), ja('span', v.reading === v.term ? '' : v.reading), listen(v.reading)),
          el('strong', { textContent: v.meaning }),
          ja('p', v.example), el('small', { textContent: v.translation })))),
        el('h3', { textContent: t('Grammar') }),
        ...l.grammar.map(g => el('article', { className: 'grammar' },
          ja('b', g.pattern), el('strong', { textContent: g.meaning }), el('p', { textContent: g.note }),
          ...g.examples.map(([jp, en]) => el('div', { className: 'example' }, ja('span', jp), listen(jp), el('small', { textContent: en }))))));
    }

    function quiz(title, lessonId, questions) {
      const results = [];
      const step = () => {
        const q = questions[results.length];
        if (!q) return finish();
        const feedback = el('p', { className: 'feedback', role: 'status' });
        const next = button(t(results.length + 1 === questions.length ? 'See result' : 'Next'), step, 'primary');
        next.hidden = true;
        const options = q.options.map(o => el('button', { type: 'button', className: 'option', textContent: o, lang: /[\u3040-\u9fff]/.test(o) ? 'ja' : 'en' }));
        options.forEach(o => {
          o.onclick = () => {
            const ok = o.textContent === q.answer;
            results.push({ id: q.id, ok });
            options.forEach(x => {
              x.disabled = true;
              if (x.textContent === q.answer) { x.classList.add('right'); x.textContent = `✓ ${x.textContent}`; }
            });
            if (!ok) { o.classList.add('wrong'); o.textContent = `✗ ${o.textContent}`; }
            feedback.textContent = ok ? t('Correct') : t('Not quite. Answer: {0}', q.answer);
            // Saved per answer so leaving mid-quiz keeps the mistakes.
            save(E.record(progress, null, [results.at(-1)]));
            next.hidden = false;
            next.focus();
          };
        });
        view.replaceChildren(back(),
          el('p', { className: 'mono', textContent: `${title} · ${results.length + 1} / ${questions.length}` }),
          el('p', { className: 'ask', textContent: q.ask }), ja('div', q.prompt, 'prompt'),
          el('div', { className: 'options' }, ...options), feedback, next);
      };
      const finish = () => {
        const right = results.filter(r => r.ok).length;
        const score = E.percent(results);
        if (lessonId) {
          const next = structuredClone(progress);
          E.scoreLesson(next, lessonId, score);
          save(next);
        }
        view.replaceChildren(back(), el('div', { className: 'result' },
          el('b', { textContent: `${score}%` }),
          el('p', { textContent: `${t('{0} of {1} correct.', right, results.length)} ${score >= E.PASS ? t('Passed.') : t('{0}% is needed to pass.', E.PASS)}` })),
          el('div', { className: 'actions' }, button(t('Back to lessons'), () => { location.hash = 'learn'; }, 'primary'),
            ...(lessonId ? [button(t('Try again'), () => quiz(title, lessonId, build(lessons.filter(l => l.id === lessonId))))] : [])));
      };
      step();
    }

    function route() {
      const [page, sub] = location.hash.slice(1).split('/');
      if (page !== 'learn') return;
      const lesson = lessons.find(l => l.id === sub);
      if (lesson) lessonView(lesson);
      else if (sub === 'mistakes' && progress.missed.length) quiz(t('Mistake practice'), null, build(lessons, progress.missed));
      else if (sub === 'review') review();
      else overview();
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', route);
    route();
  };
})(window.Mirai);
