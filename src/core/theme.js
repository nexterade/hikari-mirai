export function initTheme() {
  const root = document.documentElement;
  const saved = localStorage.getItem('mirai-theme');
  if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  const toggle = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('mirai-theme', root.dataset.theme);
  };
  document.querySelector('#themeButton').addEventListener('click', toggle);
  document.querySelector('#settingsTheme').addEventListener('click', toggle);
}
