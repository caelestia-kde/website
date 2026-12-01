type Entry = { tokens: Record<string, string>; accent: string; hero: string };
type Payload = Record<string, Entry>;

// Ids and token names come from generated data, but they travel through
// localStorage and DOM attributes, so both are checked before they reach CSS.
const SAFE_KEY = /^[a-z0-9-]{1,32}$/;

function entryFor(payload: Payload, id: string | null | undefined): Entry | null {
  if (!id || !SAFE_KEY.test(id) || !Object.hasOwn(payload, id)) return null;
  const entry = payload[id];
  return entry && typeof entry === 'object' ? entry : null;
}

const dataNode = document.getElementById('palette-data');
if (dataNode?.textContent) {
  const payload = JSON.parse(dataNode.textContent) as Payload;
  const root = document.documentElement;
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-wallpaper-id]')];
  const tokenNodes = [...document.querySelectorAll<HTMLElement>('[data-token]')];
  const layers = [...document.querySelectorAll<HTMLElement>('[data-wall-layer]')];
  const meta = document.querySelector('meta[name="theme-color"]');
  let front = 0;

  function paintWallpaper(hero: string) {
    const next = layers[(front + 1) % layers.length];
    if (!next) return;
    next.style.backgroundImage = `url(${hero})`;
    next.style.opacity = '1';
    const previous = layers[front];
    if (previous) previous.style.opacity = '0';
    front = (front + 1) % layers.length;
  }

  function markActive(id: string) {
    for (const button of buttons) {
      const active = button.dataset.wallpaperId === id;
      button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('is-active', active);
    }
  }

  function apply(id: string, remember = true) {
    const entry = entryFor(payload, id);
    if (!entry) return;

    for (const [key, value] of Object.entries(entry.tokens)) {
      if (!SAFE_KEY.test(key) || typeof value !== 'string') continue;
      root.style.setProperty(`--${key}`, value);
    }
    root.style.setProperty('--hero-wallpaper', `url(${entry.hero})`);
    root.dataset.wallpaper = id;
    meta?.setAttribute('content', entry.tokens['surface-lowest']);

    markActive(id);

    for (const node of tokenNodes) {
      const key = node.dataset.token ?? '';
      if (entry.tokens[key]) node.textContent = entry.tokens[key].toUpperCase();
    }

    paintWallpaper(entry.hero);

    if (remember) {
      try {
        localStorage.setItem('caelestia:wallpaper', id);
      } catch {
        /* storage unavailable — the choice just won't persist */
      }
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => apply(button.dataset.wallpaperId ?? ''));

    button.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const index = buttons.indexOf(button);
      const next = buttons[(index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length];
      next.focus();
      apply(next.dataset.wallpaperId ?? '');
    });
  }

  /* Initial paint of the hero layer and token values. */
  const currentId = root.dataset.wallpaper ?? '';
  const current = entryFor(payload, currentId);
  if (current) {
    markActive(currentId);
    const first = layers[0];
    if (first) {
      first.style.backgroundImage = `url(${current.hero})`;
      first.style.opacity = '1';
    }
    for (const node of tokenNodes) {
      const key = node.dataset.token ?? '';
      if (current.tokens[key]) node.textContent = current.tokens[key].toUpperCase();
    }
  }
}
