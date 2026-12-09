const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* Scrolling is the browser's. Nothing here reads the wheel or writes the
   scroll position: anchor jumps use the native `scroll-padding-top` that
   clears the bar, and trackpad momentum stays exactly as the OS sends it. */

/* Staggered ingress --------------------------------------------------- */
const revealTargets = document.querySelectorAll<HTMLElement>('[data-reveal]');

if (reduceMotion) {
  revealTargets.forEach((element) => element.classList.add('is-in'));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.08 },
  );
  revealTargets.forEach((element) => observer.observe(element));
}

/* Pointer specular ---------------------------------------------------- */
if (finePointer) {
  for (const node of document.querySelectorAll<HTMLElement>('[data-sheen]')) {
    node.addEventListener('pointermove', (event) => {
      const rect = node.getBoundingClientRect();
      node.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
      node.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`);
    });
  }

  for (const node of document.querySelectorAll<HTMLElement>('[data-magnetic]')) {
    let queued = false;
    node.addEventListener('pointermove', (event) => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        const rect = node.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        node.style.transform = `translate3d(${x * 7}px, ${y * 7}px, 0)`;
        queued = false;
      });
    });
    node.addEventListener('pointerleave', () => {
      node.style.transform = '';
    });
  }
}

/* Condensing nav ------------------------------------------------------ */
const nav = document.querySelector<HTMLElement>('[data-nav]');

if (nav) {
  const update = () => {
    const y = window.scrollY;

    nav.classList.toggle('is-condensed', y > 32);

    // The accent line under the bar doubles as reading position.
    const span = document.documentElement.scrollHeight - window.innerHeight;
    const progress = span > 0 ? Math.min(y / span, 1) : 0;
    nav.style.setProperty('--nav-progress', progress.toFixed(4));
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
}
