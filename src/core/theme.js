(function (M) {
  const KEY = 'mirai-theme';
  const THEMES = { dark: 'Hikari Dark', light: 'Hikari Light', bloom: 'Night Bloom', sakura: 'Soft Sakura' };
  const PAIR = { dark: 'light', light: 'dark', bloom: 'sakura', sakura: 'bloom' };
  // 0.1.0 stored "dark"/"light" for what are now Night Bloom / Soft Sakura.
  const LEGACY = { dark: 'bloom', light: 'sakura' };

  M.initTheme = function () {
    const root = document.documentElement;
    const select = document.querySelector('#themeSelect');
    const set = theme => {
      root.dataset.theme = theme;
      select.value = theme;
      M.store.set(KEY + '-v2', theme);
      document.querySelector('meta[name="theme-color"]').content =
        getComputedStyle(root).getPropertyValue('--bg').trim();
    };
    for (const [value, label] of Object.entries(THEMES)) select.add(new Option(label, value));
    const saved = M.store.get(KEY + '-v2') || LEGACY[M.store.get(KEY)];
    set(THEMES[saved] ? saved : 'dark');
    select.addEventListener('change', () => set(select.value));
    document.querySelector('#themeButton').addEventListener('click', () => set(PAIR[root.dataset.theme]));
  };
})(window.Mirai);
