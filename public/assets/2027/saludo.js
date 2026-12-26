(() => {
  const calendar = document.getElementById('ny-calendar');
  if (!calendar) return;
  const { now, start, target, dayMs, days, index } = JSON.parse(calendar.textContent);
  const root = document.documentElement;
  const card = document.getElementById('ny27');
  const clock = card?.querySelector('[role="timer"]');
  const digits = clock ? [...clock.querySelectorAll('b')] : [];
  const thumbnail = card?.querySelector('.ny-thumb');
  const toggle = document.querySelector('.ny-switch button');
  const facades = document.querySelectorAll('[data-ny-facade]');
  const locations = document.getElementById('sedes');
  let observer;
  if (locations && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(([entry]) => {
      root.toggleAttribute('data-ny-contacts', entry.isIntersecting);
    });
    observer.observe(locations);
  }
  if (toggle && facades.length) {
    toggle.parentElement.hidden = false;
    toggle.addEventListener('click', () => {
      const on = toggle.getAttribute('aria-pressed') !== 'true';
      toggle.setAttribute('aria-pressed', String(on));
      root.toggleAttribute('data-ny-daylight', !on);
      facades.forEach(source => source.media = on ? 'all' : 'not all');
    });
  }

  // Base the countdown on server time even when the visitor's clock is incorrect.
  const nav = window.performance?.getEntriesByType?.('navigation')?.[0];
  const loading = nav?.responseStart ? performance.now() - nav.responseStart : 0;
  const offset = now + Math.round(loading) - Date.now();
  let shown = index;
  let pending;
  let done = false;

  function renderDay(day) {
    if (!card) return;
    card.querySelector('#ny-label').textContent = day.label;
    card.querySelector('p').textContent = day.message;
    thumbnail.href = '#sede-' + day.art;
    thumbnail.setAttribute('aria-label', 'Ver contacto de ' + day.name);
    thumbnail.querySelector('span').textContent = day.name;
    thumbnail.querySelector('img').src = '/assets/2027/' + day.art + '-720.webp';
  }

  function finish() {
    done = true;
    document.removeEventListener('visibilitychange', sync);
    window.removeEventListener('pageshow', sync);
    observer?.disconnect();
    root.removeAttribute('data-ny-contacts');
    root.removeAttribute('data-clinic-ny');
    root.removeAttribute('data-ny-daylight');
    facades.forEach(source => source.remove());
    document.querySelectorAll('.clinic-seasonal-mark img').forEach(img => img.removeAttribute('srcset'));
    toggle?.parentElement.remove();
    card?.remove();
    calendar.remove();
  }

  function sync() {
    clearTimeout(pending);
    if (done || document.hidden) return;
    const time = Date.now() + offset;
    const current = Math.floor((time - start) / dayMs);
    if (time >= target && start + shown * dayMs < target) {
      clock?.remove();
      const year = document.querySelector('[data-clinic-year]');
      if (year) year.textContent = '2027';
    }
    if (!days[current]) return finish();
    if (current !== shown) {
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
    const delay = time < target && clock ? 1000 - (time % 1000) : start + (current + 1) * dayMs - time;
    pending = setTimeout(sync, Math.max(20, delay));
  }
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pageshow', sync);
  sync();
})();
