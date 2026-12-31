export function initNavigation() {
  document.querySelector('#menuButton').addEventListener('click', () => {
    document.querySelector('#sidebar').classList.toggle('open');
  });
  document.addEventListener('click', event => {
    const sidebar = document.querySelector('#sidebar');
    if (sidebar.classList.contains('open') && !sidebar.contains(event.target) && !event.target.closest('#menuButton')) {
      sidebar.classList.remove('open');
    }
  });
}
