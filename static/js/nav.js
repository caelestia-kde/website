const toggle = document.querySelector('.menu-toggle');
const toggleIcon = toggle?.querySelector('.icon');
const toggleLabel = toggle?.querySelector('.sr-only');
const sheet = document.querySelector('#nav-sheet');
const nav = document.querySelector('[data-nav]');

function setSheet(open) {
  if (!toggle || !sheet) return;
  toggle.setAttribute('aria-expanded', String(open));
  if (toggleIcon) toggleIcon.textContent = open ? 'close' : 'menu';
  if (toggleLabel) toggleLabel.textContent = open ? 'Close menu' : 'Menu';
  sheet.classList.toggle('is-open', open);
  sheet.inert = !open;
  nav?.classList.toggle('is-open', open);
  document.documentElement.classList.toggle('nav-sheet-open', open);
  if (open) sheet.querySelector('a')?.focus();
}

// The sheet is display:none from 880px up; leaving it open would keep the
// page scroll-locked with no way to close it.
window.addEventListener('resize', () => {
  if (window.innerWidth >= 880 && toggle?.getAttribute('aria-expanded') === 'true') {
    setSheet(false);
  }
});

toggle?.addEventListener('click', () => {
  setSheet(toggle.getAttribute('aria-expanded') !== 'true');
});

sheet?.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return;
  setSheet(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (toggle?.getAttribute('aria-expanded') !== 'true') return;
  setSheet(false);
  toggle.focus();
});

// The sheet is a non-modal disclosure with the page locked behind it, so
// clicking anywhere outside its panel and trigger has to dismiss it.
document.addEventListener('pointerdown', (event) => {
  if (toggle?.getAttribute('aria-expanded') !== 'true') return;
  if (event.target.closest('#nav-sheet') || event.target.closest('.menu-toggle')) return;
  setSheet(false);
});
