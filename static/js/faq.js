const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

for (const item of document.querySelectorAll('.faq-item')) {
  const summary = item.querySelector('summary');
  const answer = item.querySelector('.faq-answer');
  let expanded = item.open;
  let animation = null;

  summary.addEventListener('click', (event) => {
    event.preventDefault();
    expanded = !expanded;

    const height = item.open ? answer.getBoundingClientRect().height : 0;
    const opacity = height ? Number.parseFloat(getComputedStyle(answer).opacity) : 0;
    animation?.cancel();
    item.classList.toggle('is-closing', !expanded);

    if (reducedMotion.matches) {
      item.open = expanded;
      item.classList.remove('is-closing');
      return;
    }

    if (expanded) item.open = true;
    animation = answer.animate(
      [
        { height: `${height}px`, opacity },
        { height: `${expanded ? answer.scrollHeight : 0}px`, opacity: expanded ? 1 : 0 },
      ],
      { duration: expanded ? 260 : 200, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' },
    );
    animation.onfinish = () => {
      item.open = expanded;
      item.classList.remove('is-closing');
      animation.cancel();
      animation = null;
    };
  });
}
