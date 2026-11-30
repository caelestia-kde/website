const hourNode = document.querySelector<HTMLElement>('[data-clock-hour]');
const minuteNode = document.querySelector<HTMLElement>('[data-clock-minute]');
const meridiemNode = document.querySelector<HTMLElement>('[data-clock-meridiem]');

const pad = (value: number) => String(value).padStart(2, '0');

function tick() {
  const now = new Date();
  const hours = now.getHours() % 12 || 12;

  if (hourNode) hourNode.textContent = pad(hours);
  if (minuteNode) minuteNode.textContent = pad(now.getMinutes());
  if (meridiemNode) meridiemNode.textContent = now.getHours() >= 12 ? 'PM' : 'AM';
}

tick();
setInterval(tick, 1000 * 10);
