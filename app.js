function render() {
  const name = location.hash.slice(1) in VIEWS ? location.hash.slice(1) : 'today';
  $('#view').innerHTML = VIEWS[name]();
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.hash === '#' + name));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (b) ACT[b.dataset.a](b.dataset);
});
addEventListener('hashchange', render);
finishConnect().then(render);
render();
