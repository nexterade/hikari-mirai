export function initRouter() {
  const routes = ['home', 'explore', 'learn', 'create', 'settings'];
  const render = () => {
    const route = location.hash.replace('#', '') || 'home';
    const active = routes.includes(route) ? route : 'home';
    document.querySelectorAll('.page').forEach(el => el.classList.toggle('active', el.id === `page-${active}`));
    document.querySelectorAll('[data-route]').forEach(el => el.classList.toggle('active', el.dataset.route === active));
    const names = {home:'Overview', explore:'Explore', learn:'Learn', create:'Create', settings:'Settings'};
    document.querySelector('#pageName').textContent = names[active];
    document.querySelector('#sidebar').classList.remove('open');
  };
  window.addEventListener('hashchange', render);
  render();
}
