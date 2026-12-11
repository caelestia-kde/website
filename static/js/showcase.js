const reel = document.querySelector('[data-demo]');
const video = reel?.querySelector('video');
const toggle = reel?.querySelector('[data-demo-toggle]');
const icon = toggle?.querySelector('[data-demo-icon]');

function setState(playing) {
  if (!video || !toggle) return;
  // The label names the next action, so no pressed state is needed.
  toggle.setAttribute('aria-label', playing ? 'Pause the demo' : 'Play the demo');
  if (icon) icon.textContent = playing ? 'pause' : 'play_arrow';
  reel?.classList.toggle('is-playing', playing);
}

if (video && toggle) {
  /* The button mirrors the element's own events, so it can never claim a
     state the playback engine is not in. Nothing plays until the visitor
     asks, so the decoder and the file transfer wait for the click. */
  const start = () => {
    void video.play().catch(() => setState(false));
  };

  toggle.addEventListener('click', () => {
    if (video.paused) start();
    else video.pause();
  });

  video.addEventListener('click', () => {
    if (video.paused) start();
    else video.pause();
  });

  video.addEventListener('play', () => setState(true));
  video.addEventListener('playing', () => setState(true));
  video.addEventListener('pause', () => setState(false));
  video.addEventListener('ended', () => setState(false));

  setState(false);

  // Leaving the section pauses playback and frees the decoder; coming back
  // does not restart it.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) video.pause();
      }
    },
    { threshold: 0.35 },
  );
  observer.observe(video);
}
