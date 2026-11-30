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

const RESET_MS = 1600;

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  const shell = button.closest('[data-cmd]');
  const feedback = shell?.querySelector<HTMLElement>('[data-copy-feedback]');
  const icon = button.querySelector<HTMLElement>('[data-copy-icon]');
  const label = button.querySelector<HTMLElement>('[data-copy-text]');
  const labelText = label?.textContent ?? '';
  let timer: number | undefined;

  button.addEventListener('click', async () => {
    try {
      await copy(button.dataset.copy ?? '');
      // The confirmation lands on the button itself. The live region still gets
      // the word so a screen reader hears it, without a second visible "Copied".
      if (feedback) {
        feedback.textContent = 'Copied';
        feedback.classList.remove('is-visible');
      }
      button.classList.add('is-copied');
      if (icon) icon.textContent = 'check';
      if (label) label.textContent = 'Copied';
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        button.classList.remove('is-copied');
        if (icon) icon.textContent = 'content_copy';
        if (label) label.textContent = labelText;
      }, RESET_MS);
    } catch {
      if (feedback) {
        feedback.textContent = 'Copy failed. Select the text.';
        feedback.classList.add('is-visible');
        window.clearTimeout(timer);
        timer = window.setTimeout(() => feedback.classList.remove('is-visible'), 2400);
      }
    }
  });
}
