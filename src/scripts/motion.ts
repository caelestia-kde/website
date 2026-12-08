import Lenis from 'lenis';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

if (!reduceMotion) {
  const lenis = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 1 });

  // The mobile nav sheet locks the page while it is open.
  document.addEventListener('caelestia:nav-sheet', (event) => {
    const open = (event as CustomEvent<{ open: boolean }>).detail?.open;
    if (open) lenis.stop();
    else lenis.start();
  });

  const frame = (time: number) => {
    lenis.raf(time);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  document.addEventListener('click', (event) => {
    const anchor = (event.target as Element | null)?.closest?.('a[href^="#"]');
    if (!anchor) return;
    const id = anchor.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    event.preventDefault();
    lenis.scrollTo(target as HTMLElement, { offset: -80 });
  });
}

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
const hero = document.querySelector<HTMLElement>('.hero');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

if (nav || hero) {
  const update = () => {
    const y = window.scrollY;

    nav?.classList.toggle('is-condensed', y > 32);

    // The accent line under the bar doubles as reading position.
    const span = document.documentElement.scrollHeight - window.innerHeight;
    const progress = span > 0 ? Math.min(y / span, 1) : 0;
    nav?.style.setProperty('--nav-progress', progress.toFixed(4));

    /* Overview pulls the whole desktop into a rounded card; the hero does the
       same on the way out, so the fold is a surface that recedes rather than a
       wallpaper that just scrolls away. */
    if (hero && !reduced.matches) {
      const distance = Math.max(hero.offsetHeight * 0.6, 1);
      const p = Math.min(Math.max(y / distance, 0), 1);
      hero.style.setProperty('--hero-card', p.toFixed(3));
    }
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
}
