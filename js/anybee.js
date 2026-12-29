// Anybee, the lady of the help center, sometimes crosses the window. Nobody knows why. She says one thing and goes on.
// About every third visit of a page, not before half a minute, at most every five minutes, and never for people who
// switched off motion. To try it: ?anybee at the end of the address. Words: src/data/anybee.json, drawings: src/art/anybee-scenes.ts.
(() => {
  const now = new URLSearchParams(location.search).has('anybee');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) return;
  const store = { get: (k) => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch {} } };
  if (!now && (Date.now() - (store.get('anybee') || 0) < 300e3 || Math.random() > 0.34)) return;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const lang = location.pathname.match(/^\/(pt-br|es|fr|de|tr|sheng)(\/|$)/)?.[1] ?? 'en';
  const busy = () => document.hidden || document.querySelector('dialog[open], .is-menu-open, .drop.is-open, .ab-walk') || document.activeElement?.matches('input, textarea') || [...document.querySelectorAll('.cookies')].some((b) => getComputedStyle(b).display !== 'none');
  const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });

  async function come() {
    if (busy()) { setTimeout(come, 15e3); return; }
    const answer = await fetch('/anybee.json').catch(() => null);
    if (!answer?.ok) return;
    const { walks, lines } = await answer.json();
    store.set('anybee', Date.now());
    const way = pick(Object.keys(walks)), up = !/bag|broom/.test(way);
    const last = store.get('anybee-line'), line = pick(lines[lang].filter((x) => x !== last));
    store.set('anybee-line', line);

    const box = document.createElement('aside');
    box.className = 'ab ab-edge ab-left ab-walk';
    box.setAttribute('aria-label', 'Anybee');
    box.innerHTML = `<svg class="ab-she" viewBox="0 0 260 200" aria-hidden="true">${walks[way]}</svg><a class="ab-says" href="${lang === 'en' ? '' : `/${lang}`}/faq"><b class="ab-name">Anybee</b> </a>`;
    const says = box.querySelector('.ab-says');
    says.append(line);
    const faq = [...document.querySelectorAll('.foot a')].find((a) => /\/faq$/.test(a.pathname));
    if (faq) says.href = faq.href;
    const off = document.createElement('button');
    off.type = 'button'; off.className = 'ab-off'; off.textContent = '×'; off.setAttribute('aria-label', '× Anybee');
    document.body.append(box);
    box.append(off);

    const she = box.firstChild.getBoundingClientRect().width, all = box.getBoundingClientRect().width, room = innerWidth - all - 16;
    const stop = Math.max(8, room * (0.25 + Math.random() * 0.5)), speed = 0.14; // pixels in a millisecond
    let going = false;
    const move = (from, to, ms) => box.animate([{ translate: from }, { translate: to }], { duration: ms, easing: up ? 'cubic-bezier(0.3, 1.3, 0.5, 1)' : 'linear', fill: 'forwards' }).finished;
    const leave = async () => {
      if (going) return;
      going = true;
      box.classList.remove('is-talking');
      off.hidden = true;
      await (up ? move(`${stop}px 0`, `${stop}px 110%`, 420) : move(`${stop}px 0`, `${innerWidth + 40}px 0`, (innerWidth + 40 - stop) / speed));
      box.remove();
    };
    off.addEventListener('click', leave);
    box.firstChild.addEventListener('click', leave);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') leave(); });
    await (up ? move(`${stop}px 110%`, `${stop}px 0`, 560) : move(`${-she - 40}px 0`, `${stop}px 0`, (stop + she + 40) / speed));
    box.classList.add('is-talking');
    await wait(9000);
    while (box.matches(':hover, :focus-within')) await wait(1500);
    leave();
  }
  setTimeout(come, now ? 1200 : 30e3 + Math.random() * 50e3);
})();
