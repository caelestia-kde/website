const hourNode = document.querySelector<HTMLElement>('[data-clock-hour]');
const minuteNode = document.querySelector<HTMLElement>('[data-clock-minute]');
const meridiemNode = document.querySelector<HTMLElement>('[data-clock-meridiem]');
const monthNode = document.querySelector<HTMLElement>('[data-clock-month]');
const dayNode = document.querySelector<HTMLElement>('[data-clock-day]');
const weekdayNode = document.querySelector<HTMLElement>('[data-clock-weekday]');

const pad = (value: number) => String(value).padStart(2, '0');

function tick() {
  const now = new Date();
  const hours = now.getHours() % 12 || 12;

  if (hourNode) hourNode.textContent = pad(hours);
  if (minuteNode) minuteNode.textContent = pad(now.getMinutes());
  if (meridiemNode) meridiemNode.textContent = now.getHours() >= 12 ? 'PM' : 'AM';
  if (monthNode) {
    monthNode.textContent = new Intl.DateTimeFormat('en', { month: 'long' }).format(now);
  }
  if (dayNode) dayNode.textContent = pad(now.getDate());
  if (weekdayNode) {
    weekdayNode.textContent = new Intl.DateTimeFormat('en', { weekday: 'long' }).format(now);
  }
}

tick();
setInterval(tick, 1000 * 10);
