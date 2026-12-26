(() => {
  const card = document.getElementById('ny27');
  if (!card) return;
  const { now, start, target, dayMs, days, index } =
    JSON.parse(document.getElementById('ny-calendar').textContent);
  const clock = card.querySelector('[role="timer"]');
  const digits = clock ? [...clock.querySelectorAll('b')] : [];
  const thumbnail = card.querySelector('.ny-thumb');
  // Tie the countdown to the server, even if the visitor has set the clock incorrectly.
  const nav = window.performance?.getEntriesByType?.("navigation")?.[0];
  const loading = nav?.responseStart ? performance.now() - nav.responseStart : 0;
  const offset = now + Math.round(loading) - Date.now();
  let shown = index;
  let pending;
  let done = false;

  function renderDay(day) {
    card.querySelector('#ny-label').textContent = day.label;
    card.querySelector('p').textContent = day.message;
    thumbnail.dataset.art = day.art;
    thumbnail.querySelector('img').src = '/assets/2027/' + day.art + '-720.webp';
  }

  function sync() {
    clearTimeout(pending);
    if (done || document.hidden) return;
    const time = Date.now() + offset;
    const current = Math.floor((time - start) / dayMs);
    if (time >= target && clock?.isConnected) {
      clock.remove();
      const year = document.querySelector('[data-clinic-year]');
      if (year) year.textContent = '2027';
    }
    if (current !== shown) {
      if (!days[current]) {
        done = true;
        document.removeEventListener('visibilitychange', sync);
        window.removeEventListener('pageshow', sync);
        card.remove();
        return;
      }
      renderDay(days[current]);
      shown = current;
    }
    if (time < target && clock) {
      const s = Math.ceil((target - time) / 1000);
      const values = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
      digits.forEach((el, i) => {
        const value = String(values[i]).padStart(2, '0');
        if (el.textContent !== value) el.textContent = value;
      });
      clock.hidden = false;
    }
    const delay = time < target ? 1000 - (time % 1000) : start + (current + 1) * dayMs - time;
    pending = setTimeout(sync, Math.max(20, delay));
  }
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  sync();
})();
