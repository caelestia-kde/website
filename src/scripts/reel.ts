const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const root = document.querySelector<HTMLElement>('[data-reel]');
const viewport = root?.querySelector<HTMLElement>('[data-reel-viewport]');
const track = root?.querySelector<HTMLElement>('[data-reel-track]');
const live = root?.querySelector<HTMLElement>('[data-reel-live]');

if (root && viewport && track) {
  const slides = [...track.children] as HTMLElement[];
  const dots = [...root.querySelectorAll<HTMLButtonElement>('[data-reel-dot]')];
  const prev = root.querySelector<HTMLButtonElement>('[data-reel-prev]');
  const next = root.querySelector<HTMLButtonElement>('[data-reel-next]');

  if (slides.length) {
    let index = 0;
    let step = 0;
    let center = 0;

    // Scroll offset in px. `value` is the live presentation value, `target` the destination.
    const spring = { value: 0, velocity: 0, target: 0 };
    let frame = 0;

    const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
    const maxValue = () => Math.max(0, (slides.length - 1) * step);

    /* Apple's projection: where the gesture is heading, not where it stopped. */
    const project = (velocity: number, deceleration = 0.998) =>
      ((velocity / 1000) * deceleration) / (1 - deceleration);

    /* Progressive resistance past an edge instead of a hard stop. */
    const rubberband = (overshoot: number, dimension: number, constant = 0.55) =>
      (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));

    const apply = () => {
      track.style.transform = `translate3d(${center - spring.value}px, 0, 0)`;
    };

    const setUi = () => {
      const active = slides[index];
      const label = active?.dataset.label ?? '';
      if (live) live.textContent = `${index + 1} of ${slides.length}: ${label}`;
      dots.forEach((dot, i) => {
        dot.setAttribute('aria-current', String(i === index));
        dot.classList.toggle('is-active', i === index);
      });
      prev?.setAttribute('aria-disabled', String(index === 0));
      next?.setAttribute('aria-disabled', String(index === slides.length - 1));
    };

    /* Critically damped spring, stepped at frame rate so an incoming gesture can
       re-target it from the current value and velocity instead of restarting. */
    const animateTo = (value: number, velocity = 0) => {
      spring.target = clamp(value, 0, maxValue());
      spring.velocity = velocity;
      cancelAnimationFrame(frame);

      if (reduceMotion) {
        spring.value = spring.target;
        spring.velocity = 0;
        apply();
        return;
      }

      const omega = (2 * Math.PI) / 0.42;
      let last = performance.now();

      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        const accel = -omega * omega * (spring.value - spring.target) - 2 * omega * spring.velocity;
        spring.velocity += accel * dt;
        spring.value += spring.velocity * dt;
        apply();

        if (Math.abs(spring.value - spring.target) < 0.3 && Math.abs(spring.velocity) < 6) {
          spring.value = spring.target;
          apply();
          return;
        }
        frame = requestAnimationFrame(tick);
      };

      frame = requestAnimationFrame(tick);
    };

    const goTo = (target: number, velocity = 0) => {
      index = clamp(target, 0, slides.length - 1);
      setUi();
      animateTo(index * step, velocity);
    };

    const measure = () => {
      const first = slides[0];
      const styles = getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || '0') || 0;
      const width = first.getBoundingClientRect().width;
      step = width + gap;
      center = Math.max(0, (viewport.clientWidth - width) / 2);
      spring.value = index * step;
      spring.target = spring.value;
      spring.velocity = 0;
      apply();
    };

    /* Drag ------------------------------------------------------- */
    let dragging = false;
    let pointerId = -1;
    let startX = 0;
    let startValue = 0;
    let lastX = 0;
    let lastTime = 0;
    let velocity = 0;
    let travel = 0;

    viewport.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      pointerId = event.pointerId;
      viewport.setPointerCapture(pointerId);
      dragging = true;
      travel = 0;
      startX = event.clientX;
      startValue = spring.value;
      velocity = spring.velocity;
      lastX = event.clientX;
      lastTime = event.timeStamp;
      cancelAnimationFrame(frame);
      root.classList.add('is-dragging');
    });

    viewport.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const dx = event.clientX - startX;
      travel = Math.max(travel, Math.abs(dx));

      let value = startValue - dx;
      const max = maxValue();
      if (value < 0) value = -rubberband(-value, viewport.clientWidth);
      else if (value > max) value = max + rubberband(value - max, viewport.clientWidth);

      const dt = event.timeStamp - lastTime;
      // Sub-frame deltas produce unusable velocity spikes; drop them.
      if (dt >= 4) {
        const sample = ((lastX - event.clientX) / dt) * 1000;
        velocity = clamp(velocity * 0.35 + sample * 0.65, -8000, 8000);
      }
      lastX = event.clientX;
      lastTime = event.timeStamp;

      spring.value = value;
      apply();
    });

    const endDrag = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      root.classList.remove('is-dragging');
      try {
        viewport.releasePointerCapture(pointerId);
      } catch {
        /* pointer already gone */
      }

      if (travel < 10) {
        // Below the drag threshold this is a tap. Pointer capture retargets
        // `event.target`, so hit-test the point instead.
        const under = document
          .elementFromPoint(event.clientX, event.clientY)
          ?.closest<HTMLElement>('[data-index]');
        const tappedIndex = under ? Number(under.dataset.index) : index;
        goTo(Number.isFinite(tappedIndex) ? tappedIndex : index, 0);
        return;
      }

      const projected = spring.value + project(velocity);
      goTo(Math.round(projected / step), reduceMotion ? 0 : velocity);
    };

    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);

    viewport.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(index + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(index - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        goTo(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        goTo(slides.length - 1);
      }
    });

    /* Controls --------------------------------------------------- */
    prev?.addEventListener('click', () => goTo(index - 1));
    next?.addEventListener('click', () => goTo(index + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

    measure();
    setUi();

    const observer = new ResizeObserver(() => measure());
    observer.observe(viewport);
  }
}
