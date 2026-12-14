const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
let reduceMotion = motionQuery.matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* Scrolling is the browser's. Nothing here reads the wheel or writes the
   scroll position: anchor jumps use the native `scroll-padding-top` that
   clears the bar, and trackpad momentum stays exactly as the OS sends it. */

/* Staggered ingress --------------------------------------------------- */
const revealTargets = document.querySelectorAll('[data-reveal]');

function revealAll() {
  revealTargets.forEach((element) => element.classList.add('is-in'));
}

if (reduceMotion) {
  revealAll();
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

/* Pointer specular and magnetic pull ---------------------------------- */
const magneticNodes = finePointer ? [...document.querySelectorAll('[data-magnetic]')] : [];

if (finePointer) {
  for (const node of document.querySelectorAll('[data-sheen]')) {
    let frame = 0;
    let px = 50;
    let py = 0;

    node.addEventListener('pointermove', (event) => {
      if (reduceMotion) return;
      const rect = node.getBoundingClientRect();
      px = ((event.clientX - rect.left) / rect.width) * 100;
      py = ((event.clientY - rect.top) / rect.height) * 100;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        node.style.setProperty('--mx', `${px}%`);
        node.style.setProperty('--my', `${py}%`);
      });
    });
  }

  for (const node of magneticNodes) {
    let frame = 0;
    let x = 0;
    let y = 0;

    node.addEventListener('pointermove', (event) => {
      if (reduceMotion) {
        node.style.transform = '';
        return;
      }
      const rect = node.getBoundingClientRect();
      x = ((event.clientX - rect.left) / rect.width - 0.5) * 7;
      y = ((event.clientY - rect.top) / rect.height - 0.5) * 7;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        node.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });
    });
    node.addEventListener('pointerleave', () => {
      node.style.transform = '';
    });
  }
}

motionQuery.addEventListener('change', (event) => {
  reduceMotion = event.matches;
  if (!reduceMotion) return;
  revealAll();
  for (const node of magneticNodes) node.style.transform = '';
});

/* Condensing nav ------------------------------------------------------ */
const nav = document.querySelector('[data-nav]');
const supportsScrollTimeline = CSS.supports('animation-timeline: scroll()');

if (nav) {
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;

    nav.classList.toggle('is-condensed', y > 32);

    // With scroll-driven animations the accent line is painted by CSS from
    // the scroll timeline; the custom property remains the fallback.
    if (supportsScrollTimeline && !reduceMotion) return;
    const span = document.documentElement.scrollHeight - window.innerHeight;
    const progress = span > 0 ? Math.min(y / span, 1) : 0;
    nav.style.setProperty('--nav-progress', progress.toFixed(4));
  };

  const requestUpdate = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  motionQuery.addEventListener('change', requestUpdate);
}
