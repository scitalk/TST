/* Post grid paging: loads the next cards from the static /news/page/N/ pages. Without JavaScript the links open those pages. */
document.addEventListener('click', async function (e) {
  const link = e.target.closest('.x-post-grid .x-post-pagination-wrap a');
  if (!link || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const grid = link.closest('.x-post-grid');
  const block = [...grid.classList].find(c => c.startsWith('x-block-'));
  try {
    const res = await fetch(link.href);
    if (!res.ok) throw new Error(res.status);
    const next = new DOMParser().parseFromString(await res.text(), 'text/html').querySelector('.x-post-grid.' + block);
    if (!next || !next.querySelector('article')) throw new Error('no cards');
    grid.innerHTML = next.innerHTML;
    grid.tabIndex = -1;
    grid.focus({ preventScroll: true });
    grid.scrollIntoView({ block: 'start' });
  } catch (err) {
    location.href = link.href;
  }
});