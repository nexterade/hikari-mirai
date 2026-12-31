(function (M) {
  const NAMES = { home: 'Overview', explore: 'Explore', learn: 'Learn', create: 'Create', settings: 'Settings' };
  const TOOLS = ['kana', 'kanji', 'romaji', 'furigana', 'typography', 'text', 'symbols'];

  M.initRouter = function () {
    let last;
    const render = () => {
      const [route, sub] = location.hash.slice(1).split('/');
      const page = NAMES[route] ? route : 'home';
      document.querySelectorAll('.page').forEach(el => el.classList.toggle('active', el.id === `page-${page}`));
      document.querySelectorAll('[data-route]').forEach(el => el.classList.toggle('active', el.dataset.route === page));
      const tool = TOOLS.includes(sub) ? sub : 'kana';
      document.querySelectorAll('.tool').forEach(el => el.classList.toggle('active', el.id === `tool-${tool}`));
      document.querySelectorAll('[data-tool]').forEach(el => {
        const on = el.dataset.tool === tool;
        el.classList.toggle('active', on);
        if (on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current');
      });
      M.$('#pageName').textContent = M.t(NAMES[page]);
      M.$('#sidebar').classList.remove('open');
      if (last !== page) window.scrollTo(0, 0);
      last = page;
    };
    M.$('.settings-link').addEventListener('click', () => { location.hash = 'settings'; });
    window.addEventListener('hashchange', render);
    render();
  };
})(window.Mirai);
