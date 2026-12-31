(function (M) {
  M.initNavigation = function () {
    const sidebar = M.$('#sidebar');
    const button = M.$('#menuButton');
    const set = open => {
      sidebar.classList.toggle('open', open);
      button.setAttribute('aria-expanded', String(open));
    };
    button.addEventListener('click', () => set(!sidebar.classList.contains('open')));
    document.addEventListener('click', event => {
      if (!sidebar.contains(event.target) && !event.target.closest('#menuButton')) set(false);
    });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') set(false); });
  };
})(window.Mirai);
