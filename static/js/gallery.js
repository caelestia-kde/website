const dialog = document.getElementById('lightbox');
const fullLink = dialog?.querySelector('.lightbox-full');
let opener = null;

// The preview image is created on first open rather than sitting in the
// markup with no src: nothing downloads until someone asks for it.
function preview() {
  if (!dialog) return null;
  let img = dialog.querySelector('img');
  if (!img) {
    img = document.createElement('img');
    img.alt = '';
    dialog.prepend(img);
  }
  return img;
}

const warmed = new Set();
function warm(url) {
  if (warmed.has(url)) return;
  warmed.add(url);
  // Assigning src starts the download; the element itself is throwaway.
  new Image().src = url;
}

for (const trigger of document.querySelectorAll('[data-zoom]')) {
  const zoom = trigger.dataset.zoom;
  if (!zoom) continue;

  // Warm the file on intent so opening it is not a cold fetch into a dialog
  // that is already on screen.
  trigger.addEventListener('pointerenter', () => warm(zoom));
  trigger.addEventListener('focus', () => warm(zoom));

  trigger.addEventListener('click', () => {
    const img = preview();
    if (!dialog || !img || !fullLink) return;
    const inline = trigger.querySelector('img');
    opener = trigger;
    img.src = zoom;
    img.alt = inline?.alt || 'Caelestia screenshot';
    img.width = inline?.naturalWidth || 1920;
    img.height = inline?.naturalHeight || 1080;
    fullLink.href = zoom;
    dialog.showModal();
  });
}

dialog?.querySelector('.lightbox-close')?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('click', (event) => {
  if (event.target === dialog || event.target === dialog.querySelector('img')) dialog.close();
});
dialog?.addEventListener('close', () => {
  opener?.focus();
  opener = null;
});

// Native dialog cancel is not reliable in every host window, so close it here.
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !dialog?.open) return;
  event.preventDefault();
  dialog.close();
});
