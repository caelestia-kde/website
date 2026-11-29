async function copy(text: string) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      /* permission denied — fall through to selection */
    }
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.append(area);
  area.select();
  const copied = document.execCommand('copy');
  area.remove();
  if (!copied) throw new Error('Copy failed');
}

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  button.addEventListener('click', async () => {
    const value = button.dataset.copy ?? '';
    const shell = button.closest('[data-cmd]');
    const feedback = shell?.querySelector<HTMLElement>('[data-copy-feedback]');
    const icon = button.querySelector<HTMLElement>('[data-copy-icon]');
    try {
      await copy(value);
      if (feedback) {
        feedback.textContent = 'Copied';
        feedback.classList.add('is-visible');
        setTimeout(() => feedback.classList.remove('is-visible'), 1600);
      }
      if (icon) {
        icon.textContent = 'check';
        setTimeout(() => {
          icon.textContent = 'content_copy';
        }, 1600);
      }
    } catch {
      if (feedback) {
        feedback.textContent = 'Copy failed. Select the text.';
        feedback.classList.add('is-visible');
        setTimeout(() => feedback.classList.remove('is-visible'), 2400);
      }
    }
  });
}
