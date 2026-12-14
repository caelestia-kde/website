const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const supportsDetailsContent = CSS.supports('selector(::details-content)');

const items = Array.from(document.querySelectorAll('[data-faq-item]'));
const groups = Array.from(document.querySelectorAll('[data-faq-group]'));
const filter = document.querySelector('[data-faq-filter]');
const toolbar = document.querySelector('[data-faq-toolbar]');
const status = document.querySelector('[data-faq-status]');
const expandButton = document.querySelector('[data-faq-expand]');
const empty = document.querySelector('[data-faq-empty]');
const emptyQuery = document.querySelector('[data-faq-empty-query]');
const clearButtons = Array.from(document.querySelectorAll('[data-faq-clear]'));
const topicLinks = Array.from(document.querySelectorAll('[data-faq-topic]'));

function normalize(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Fallback disclosure animation for browsers without ::details-content.
if (!supportsDetailsContent) {
  for (const item of items) {
    const summary = item.querySelector('summary');
    const answer = item.querySelector('.faq-answer');
    if (!summary || !answer) continue;

    let expanded = item.open;
    let animation = null;

    summary.addEventListener('click', (event) => {
      event.preventDefault();
      expanded = !expanded;

      const height = item.open ? answer.getBoundingClientRect().height : 0;
      const opacity = height ? Number.parseFloat(getComputedStyle(answer).opacity) : 0;
      animation?.cancel();
      item.classList.toggle('is-closing', !expanded);

      if (reducedMotion.matches) {
        item.open = expanded;
        item.classList.remove('is-closing');
        return;
      }

      if (expanded) item.open = true;
      animation = answer.animate(
        [
          { height: `${height}px`, opacity },
          { height: `${expanded ? answer.scrollHeight : 0}px`, opacity: expanded ? 1 : 0 },
        ],
        { duration: expanded ? 260 : 200, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' },
      );
      animation.onfinish = () => {
        item.open = expanded;
        item.classList.remove('is-closing');
        animation.cancel();
        animation = null;
      };
    });
  }
}

function openFromHash() {
  const id = decodeURIComponent(location.hash.slice(1));
  const target = id ? document.getElementById(id) : null;
  if (!target?.matches('[data-faq-item]')) return;
  if (filter?.value) {
    filter.value = '';
    filter.dispatchEvent(new Event('input'));
  }
  target.open = true;
  requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
}

if (filter && toolbar) {
  toolbar.hidden = false;

  const total = items.length;

  function visibleItems() {
    return items.filter((item) => !item.hidden);
  }

  function syncExpand() {
    if (!expandButton) return;
    const shown = visibleItems();
    expandButton.hidden = shown.length === 0;
    const allOpen = shown.length > 0 && shown.every((item) => item.open);
    expandButton.textContent = allOpen ? 'Collapse all' : 'Expand all';
  }

  function setStatus(visible, filtered) {
    if (!status) return;
    const label = visible === 1 ? '1 question' : `${visible} questions`;
    status.textContent = filtered ? `${label} of ${total}` : label;
  }

  function clearFilter(focus = true) {
    if (!filter.value) return;
    filter.value = '';
    applyFilter();
    if (focus) filter.focus();
  }

  function applyFilter() {
    const raw = filter.value;
    const query = normalize(raw);
    const terms = query ? query.split(' ') : [];
    const filtered = query.length > 0;
    let visible = 0;

    for (const item of items) {
      const match = terms.every((term) => item.dataset.faqSearch.includes(term));
      item.hidden = !match;
      if (match) visible += 1;
    }

    for (const group of groups) {
      const hasVisible = Array.from(group.querySelectorAll('[data-faq-item]')).some((item) => !item.hidden);
      group.hidden = !hasVisible;
      const link = topicLinks.find((candidate) => candidate.hash === `#${group.id}`);
      const topicItem = link?.closest('li');
      if (topicItem) topicItem.hidden = !hasVisible;
      if (!hasVisible) link?.removeAttribute('aria-current');
    }

    clearButtons.forEach((button) => {
      button.hidden = raw.length === 0;
    });

    if (empty) {
      empty.hidden = !filtered || visible > 0;
      if (emptyQuery) emptyQuery.textContent = raw.trim();
    }

    setStatus(visible, filtered);
    syncExpand();
    updateActive();
  }

  filter.addEventListener('input', applyFilter);

  for (const button of clearButtons) {
    button.addEventListener('click', () => clearFilter());
  }

  filter.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && filter.value) {
      event.preventDefault();
      clearFilter();
    }
  });

  expandButton?.addEventListener('click', () => {
    const shown = visibleItems();
    const allOpen = shown.length > 0 && shown.every((item) => item.open);
    for (const item of shown) item.open = !allOpen;
    syncExpand();
  });

  for (const item of items) {
    item.addEventListener('toggle', syncExpand);
  }

  document.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    event.preventDefault();
    filter.focus();
    filter.select();
  });

  function updateActive() {
    let current = groups.find((group) => !group.hidden) ?? null;
    const threshold = Math.max(120, Math.min(220, window.innerHeight * 0.28));
    for (const group of groups) {
      if (group.hidden) continue;
      if (group.getBoundingClientRect().top <= threshold) current = group;
    }
    for (const link of topicLinks) {
      if (current && link.hash === `#${current.id}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  let activeFrame = 0;
  const requestActive = () => {
    if (activeFrame) return;
    activeFrame = requestAnimationFrame(() => {
      activeFrame = 0;
      updateActive();
    });
  };
  window.addEventListener('scroll', requestActive, { passive: true });
  window.addEventListener('resize', requestActive);

  applyFilter();
  requestActive();
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
} else {
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
}
