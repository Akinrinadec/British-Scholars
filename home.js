/* Homepage only: phone menu and the subject row's arrow buttons. */
(() => {
  const nav = document.querySelector('.header nav');
  const menu = document.querySelector('.menu-button');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });

  const shelf = document.querySelector('.shelf');
  document.querySelectorAll('.shelf-buttons button').forEach(button => {
    button.addEventListener('click', () => {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const step = Math.max(310, Math.floor(shelf.clientWidth / 620) * 310);
      shelf.scrollBy({ left: step * Number(button.dataset.move), behavior: calm ? 'auto' : 'smooth' });
    });
  });
})();
