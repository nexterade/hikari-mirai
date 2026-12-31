(function (M) {
  const { $, el } = M;
  const KEY = 'mirai-progress';

  M.initLearn = function () {
    const E = M.engine;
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
    const listen = text => el('button', { type: 'button', className: 'listen', textContent: '♪', onclick: () => speak(text), ariaLabel: `Listen to ${text}` });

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
        if (progress.answered && !confirm('Replace the progress on this device with the backup?')) return;
        save(data);
        route();
        M.toast('Progress restored');
      };
      view.replaceChildren(
        el('div', { className: 'stats' }, stat(`${done}/${lessons.length}`, 'N5 lessons passed'),
          stat(accuracy, 'Quiz accuracy'), stat(progress.missed.length, 'To practise')),
        el('div', { className: 'actions' },
          ...(progress.missed.length ? [button(`Practise mistakes (${progress.missed.length})`, () => { location.hash = 'learn/mistakes'; }, 'primary')] : []),
          button('Back up progress', () => M.download('mirai-progress.json', JSON.stringify(progress, null, 2), 'application/json')),
          button('Restore backup', () => file.click()), file),
        el('h2', { textContent: 'N5 lessons' }),
        el('div', { className: 'lesson-grid' }, ...lessons.map((l, i) => {
          const p = progress.lessons[l.id];
          const state = !p ? 'Not started' : p.best >= E.PASS ? `✓ Passed · best ${p.best}%` : `Best ${p.best}%`;
          return el('a', { href: `#learn/${l.id}`, className: 'lesson-card' },
            el('span', { className: 'mono', textContent: `LESSON ${String(i + 1).padStart(2, '0')}` }),
            el('strong', { textContent: l.title }),
            el('small', { textContent: `${l.vocab.length} words · ${l.grammar.length} grammar points` }),
            el('em', { textContent: state }));
        })),
        el('p', { className: 'hint', textContent: `Draft lessons, not yet checked by a fluent reviewer. Not an official JLPT list. N4–N1 are not available yet. Pass mark: ${E.PASS}%.` }));
    }

    const back = () => el('a', { href: '#learn', className: 'back', textContent: '← All lessons' });

    function lessonView(l) {
      view.replaceChildren(back(), el('h2', { textContent: l.title }),
        el('div', { className: 'actions' }, button('Start quiz', () => quiz(l.title, l.id, E.buildQuiz([l])), 'primary')),
        el('h3', { textContent: 'Vocabulary' }),
        el('div', { className: 'vocab-list' }, ...l.vocab.map(v => el('article', {},
          el('div', { className: 'word' }, ja('b', v.term), ja('span', v.reading === v.term ? '' : v.reading), listen(v.reading)),
          el('strong', { textContent: v.meaning }),
          ja('p', v.example), el('small', { textContent: v.translation })))),
        el('h3', { textContent: 'Grammar' }),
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
        const next = button(results.length + 1 === questions.length ? 'See result' : 'Next', step, 'primary');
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
            feedback.textContent = ok ? 'Correct' : `Not quite. Answer: ${q.answer}`;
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
          el('p', { textContent: `${right} of ${results.length} correct. ${score >= E.PASS ? 'Passed.' : `${E.PASS}% is needed to pass.`}` })),
          el('div', { className: 'actions' }, button('Back to lessons', () => { location.hash = 'learn'; }, 'primary'),
            ...(lessonId ? [button('Try again', () => quiz(title, lessonId, E.buildQuiz(lessons.filter(l => l.id === lessonId))))] : [])));
      };
      step();
    }

    function route() {
      const [page, sub] = location.hash.slice(1).split('/');
      if (page !== 'learn') return;
      const lesson = lessons.find(l => l.id === sub);
      if (lesson) lessonView(lesson);
      else if (sub === 'mistakes' && progress.missed.length) quiz('Mistake practice', null, E.buildQuiz(lessons, progress.missed));
      else overview();
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', route);
    route();
  };
})(window.Mirai);
