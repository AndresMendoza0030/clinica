(() => {
  const card = document.getElementById('ny27');
  if (!card) return;
  const hero = card.closest('.th-home-hero');
  const { now, start, target, dayMs, days, descriptions, index } =
    JSON.parse(document.getElementById('ny-calendar').textContent);
  const clock = card.querySelector('[role="timer"]');
  const digits = clock ? [...clock.querySelectorAll('b')] : [];
  const image = hero.querySelector('.hc-festive img');
  const preload = document.querySelector('link[rel="preload"][href^="/assets/2027/"]');
  // Tie the countdown to the server, even if the visitor has set the clock incorrectly.
  const nav = window.performance?.getEntriesByType?.("navigation")?.[0];
  const loading = nav?.responseStart ? performance.now() - nav.responseStart : 0;
  const offset = now + Math.round(loading) - Date.now();
  let shown = index;
  let pending;
  let done = false;
  // Show the full assistant label again once the hero has scrolled off screen.
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('ny-compact', !done && entry.isIntersecting);
  }) : null;
  observer?.observe(hero);

  function renderDay(day) {
    hero.dataset.nyArt = day.art;
    card.querySelector('[data-ny-date]').textContent = day.date;
    card.querySelector('#hero-title span').textContent = day.first;
    card.querySelector('#hero-title em').textContent = day.second;
    card.querySelector('p').textContent = day.message;
    const base = '/assets/2027/' + day.art;
    image.alt = descriptions[day.art];
    image.srcset = base + '-720.webp 720w, ' + base + '.webp 1254w';
    image.src = base + '.webp';
  }

  function sync() {
    clearTimeout(pending);
    if (done || document.hidden) return;
    const time = Date.now() + offset;
    const current = Math.floor((time - start) / dayMs);
    if (time >= target && clock?.isConnected) {
      clock.remove();
      card.querySelector('[data-ny-label]').textContent = 'Año nuevo 2027';
      const year = document.querySelector('[data-clinic-year]');
      if (year) year.textContent = '2027';
    }
    if (current !== shown) {
      preload?.remove();
      if (!days[current]) {
        done = true;
        observer?.disconnect();
        document.body?.classList.remove("ny-compact");
        const original = hero.querySelector('#ny-original');
        card.replaceWith(original.content);
        original.remove();
        delete hero.dataset.nyArt;
        hero.querySelector('.hc-carousel').dispatchEvent(new Event('clinic:season-end'));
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
