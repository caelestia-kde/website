// Restores the wallpaper picked in the picker, before first paint.
//
// Tokens already arrive on <html style> for the default wallpaper, so this
// only has to run when a different one was saved. The stored key is treated
// as untrusted: it has to be one of the generated ids, and a token name has
// to be one the payload actually declares.
(() => {
  try {
    const node = document.getElementById('palette-data');
    const payload = node ? JSON.parse(node.textContent || '{}') : {};
    const saved = localStorage.getItem('caelestia:wallpaper');
    if (!saved || saved.length > 32 || !/^[a-z0-9-]+$/i.test(saved)) return;
    if (!Object.hasOwn(payload, saved)) return;
    const entry = payload[saved];
    if (!entry || typeof entry !== 'object') return;

    const root = document.documentElement;
    root.classList.add('palette-restoring');
    for (const [key, value] of Object.entries(entry.tokens || {})) {
      if (!/^[a-z0-9-]+$/.test(key) || typeof value !== 'string') continue;
      root.style.setProperty(`--${key}`, value);
    }
    if (typeof entry.hero === 'string' && /^(?:https?:\/\/|\/)/.test(entry.hero)) {
      root.style.setProperty('--hero-wallpaper', `url(${entry.hero})`);
    }
    root.dataset.wallpaper = saved;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', entry.tokens['surface-lowest']);
    // Release the no-transition guard after the first frame has painted.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => root.classList.remove('palette-restoring'));
    });
  } catch {
    /* storage blocked — the server-rendered palette stands */
  }
})();
