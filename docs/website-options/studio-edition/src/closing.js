// Keep every quotation visible without JavaScript. Advance only on request.
(() => {
  const group = document.querySelector('#reviews .quotes');
  const quotes = [...(group?.querySelectorAll('blockquote') || [])];
  if (quotes.length < 2 || group.classList.contains('is-paged')) return;

  const es = document.documentElement.lang.startsWith('es');
  const controls = document.createElement('div');
  controls.className = 'review-nav';
  controls.innerHTML = `
    <button type="button" aria-label="${es ? 'Reseña anterior' : 'Previous review'}"></button>
    <span aria-hidden="true"></span>
    <button type="button" aria-label="${es ? 'Reseña siguiente' : 'Next review'}"></button>
    <span class="sr-only" role="status" aria-atomic="true"></span>`;
  const [previous, next] = controls.querySelectorAll('button');
  const counter = controls.querySelector('span');
  const status = controls.querySelector('[role="status"]');
  const number = n => String(n).padStart(2, '0');
  let current = 0;

  function show(step) {
    current = (current + step + quotes.length) % quotes.length;
    group.style.setProperty('--review-offset', step < 0 ? '-16px' : '16px');
    quotes.forEach((quote, i) => quote.setAttribute('aria-hidden', String(i !== current)));
    counter.textContent = number(current + 1) + '  /  ' + number(quotes.length);
    if (!step) return;
    const active = quotes[current];
    const text = active.querySelector('.quote-translation')?.lastChild.textContent || active.querySelector('p').textContent;
    const position = es ? `Reseña ${current + 1} de ${quotes.length}` : `Review ${current + 1} of ${quotes.length}`;
    status.textContent = position + '. ' + active.querySelector('cite').textContent + ' ' + text;
  }
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', es ? 'Reseñas de familias' : 'Family reviews');
  group.append(controls);
  group.classList.add('is-paged');
  show(0);
  previous.addEventListener('click', () => show(-1));
  next.addEventListener('click', () => show(1));
  controls.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(event.key === 'ArrowLeft' ? -1 : 1);
  });
})();
