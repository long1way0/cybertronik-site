// Адрес обработчика формы. Пусто: форма никуда не отправляет данные.
const ENDPOINT = '';

const menu = document.querySelector('.menu'), burger = document.querySelector('.burger');
const setMenu = o => {
  menu.classList.toggle('open', o);
  document.documentElement.classList.toggle('mopen', o);
  burger.setAttribute('aria-expanded', o);
  burger.setAttribute('aria-label', o ? 'Закрыть меню' : 'Меню');
  if (o) menu.scrollTop = 0;
};
burger.onclick = () => setMenu(!menu.classList.contains('open'));
menu.addEventListener('click', e => { if (menu.classList.contains('open') && e.target.closest('a, button')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });
matchMedia('(min-width:1221px)').addEventListener('change', () => setMenu(false));
// Возврат по кнопке «Назад»: страница не должна открыться с раскрытым меню
addEventListener('pagehide', () => setMenu(false));

document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => {
  const d = document.getElementById(b.dataset.open);
  if (b.dataset.course) d.querySelectorAll('[type=checkbox]').forEach(c => { c.checked = c.value === b.dataset.course; c.onchange(); });
  d.showModal();
});

// Подбор программы по возрасту
const ages = document.querySelectorAll('[data-a]'), agd = document.querySelector('.agd');
const agePick = v => agd.querySelectorAll('li').forEach(o => {
  o.setAttribute('aria-selected', o.dataset.v === v);
  if (o.dataset.v === v) { const b = agd.querySelector('.agb'); b.textContent = o.textContent; b.setAttribute('aria-label', 'Возраст ребёнка: ' + o.textContent.toLowerCase()); }
});
// Выпадающий список возраста на телефоне
if (agd) {
  const b = agd.querySelector('.agb'), li = [...agd.querySelectorAll('li')];
  const open = (o, back) => { agd.classList.toggle('open', o); b.setAttribute('aria-expanded', o); if (o) (li.find(x => x.getAttribute('aria-selected') === 'true') || li[0]).focus({ preventScroll: true }); else if (back) b.focus({ preventScroll: true }); if (o) { const bar = document.querySelector('.bar'), d = agd.querySelector('.agl').getBoundingClientRect().bottom + 12 - innerHeight + (bar ? bar.offsetHeight : 0); if (d > 0) scrollBy({ top: d, behavior: 'smooth' }); } };
  const take = o => { document.querySelector(`[data-a="${o.dataset.v}"]`).click(); document.querySelector('#programs .swp').scrollLeft = 0; open(false, true); };
  b.onclick = () => open(!agd.classList.contains('open'), true);
  li.forEach((o, n) => {
    o.onclick = () => take(o);
    o.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); take(o); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); li[(n + (e.key === 'ArrowDown' ? 1 : -1) + li.length) % li.length].focus(); }
      else if (e.key === 'Escape') open(false, true);
      else if (e.key === 'Tab') open(false);
    };
  });
  document.addEventListener('pointerdown', e => { if (agd.classList.contains('open') && !agd.contains(e.target)) open(false); });
}
ages.forEach(b => b.onclick = () => {
  ages.forEach(x => x.setAttribute('aria-pressed', x === b));
  if (agd) agePick(b.dataset.a);
  document.querySelectorAll('#programs [data-age]').forEach(c => c.hidden = b.dataset.a !== '99' && !c.dataset.age.split(' ').includes(b.dataset.a));
});
// Ссылка на программы сразу с выбранным возрастом
document.querySelectorAll('[data-age-go]').forEach(l => l.addEventListener('click', () => document.querySelector(`[data-a="${l.dataset.ageGo}"]`).click()));
document.querySelectorAll('dialog').forEach(d => {
  d.querySelector('.x').onclick = () => d.close();
  d.onclick = e => { if (e.target === d) d.close(); };
});

document.querySelectorAll('form').forEach(f => {
  const boxes = [...f.querySelectorAll('[type=checkbox]')];
  const check = () => boxes.length && boxes[0].setCustomValidity(boxes.some(b => b.checked) ? '' : 'Выберите курс');
  // «Пока не знаю» и конкретные курсы взаимно снимают друг друга
  boxes.forEach(b => b.onchange = () => {
    if (b.checked) boxes.forEach(o => { if (o !== b && (b.matches('[data-any]') || o.matches('[data-any]'))) o.checked = false; });
    check();
  });
  check();
  f.onsubmit = async e => {
    e.preventDefault();
    const data = new FormData(f);
    if (!ENDPOINT) { alert('Форма пока не подключена'); return; }
    const btn = f.querySelector('.btn'); btn.disabled = true;
    try {
      const r = await fetch(ENDPOINT, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!r.ok) throw 0;
      f.reset(); check(); alert('Сообщение отправлено');
    } catch { alert('Не удалось отправить. Позвоните нам: (342) 210-30-10'); }
    btn.disabled = false;
  };
});


// Виджет группы ВК, грузится только при подходе к блоку
const vk = document.getElementById('vk_groups');
if (vk) new IntersectionObserver((e, o) => {
  if (!e[0].isIntersecting) return;
  o.disconnect();
  const s = document.createElement('script');
  s.src = 'https://vk.com/js/api/openapi.js?169';
  s.onload = () => VK.Widgets.Group('vk_groups', { mode: 0, width: 'auto', height: '250' }, 117758009);
  document.head.append(s);
}, { rootMargin: '400px' }).observe(vk);

// Анонсы на первом экране: сами листаются раз в 5 секунд, замирают под курсором и после ручного переключения
const track = document.querySelector('.track');
if (track) {
  const dots = [...document.querySelectorAll('.dots button')], ads = track.parentNode;
  const cur = () => Math.round(track.scrollLeft / track.clientWidth);
  let goal = null;
  // На телефоне баннеры листаются по кругу: по краям стоят копии последнего и первого
  const small = matchMedia('(max-width:760px)'), real = [...track.children];
  const copy = (a, put) => { const c = a.cloneNode(true); c.classList.add('cl'); c.tabIndex = -1; c.setAttribute('aria-hidden', 'true'); c.onclick = e => { e.preventDefault(); a.click(); }; track[put](c); };
  copy(real[real.length - 1], 'prepend'); copy(real[0], 'append');
  const at = () => Math.round(track.scrollLeft / (real[1].offsetLeft - real[0].offsetLeft));
  const jump = n => { track.style.scrollSnapType = 'none'; track.scrollTo({ left: track.scrollLeft + real[n].getBoundingClientRect().left - track.getBoundingClientRect().left - (track.clientWidth - real[n].offsetWidth) / 2, behavior: 'instant' }); track.style.scrollSnapType = ''; };
  const start = () => { if (small.matches) jump(0); else track.scrollLeft = 0; };
  start(); small.addEventListener('change', start);
  let wait;
  track.addEventListener('scroll', () => {
    if (!small.matches) return;
    clearTimeout(wait);
    wait = setTimeout(() => { if (track.classList.contains('drag')) return; const n = at(); if (n <= 0) jump(real.length - 1); else if (n > real.length) jump(0); }, 140);
  });
  const go = n => { goal = n; mark(n); track.scrollTo({ left: n * track.clientWidth, behavior: calm ? 'auto' : 'smooth' }); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stop = calm;
  const mark = k => dots.forEach((d, n) => n === k ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
  const sync = () => { if (small.matches) return; if (goal !== null && cur() !== goal) return; goal = null; mark(cur()); };
  track.addEventListener('scroll', sync);
  dots.forEach((d, n) => d.onclick = () => { stop = true; go(n); });
  const step = d => { stop = true; go(((goal ?? cur()) + d + dots.length) % dots.length); };
  ads.querySelector('.pv').onclick = () => step(-1);
  ads.querySelector('.nx').onclick = () => step(1);
  ['touchstart', 'wheel'].forEach(e => track.addEventListener(e, () => { stop = true; goal = null; }, { passive: true }));
  setInterval(() => {
    if (!stop && !small.matches && !document.hidden && !ads.matches(':hover, :focus-within') && !document.querySelector('dialog[open]')) go((cur() + 1) % dots.length);
  }, 5000);
}

// Кролик на первом экране следит за курсором (только мышь)
const bunny = document.getElementById('bunny');
if (bunny) {
  const eyes = [...bunny.querySelectorAll('.eye')].map(e => ({ white: e.firstElementChild, pup: e.lastElementChild }));
  const look = (p, x, y) => { p.style.transform = `translate(${x}px,${y}px)`; };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || bunny.getBoundingClientRect().bottom < 0) return;
    // одно направление на оба глаза, иначе вблизи они косят
    const b = eyes.map(({ white }) => white.getBoundingClientRect());
    const mid = k => b.reduce((sum, r) => sum + r[k], 0) / b.length;
    const w = mid('width'), dx = e.clientX - mid('left') - w / 2, dy = e.clientY - mid('top') - mid('height') / 2;
    const d = Math.hypot(dx, dy) || 1, k = 14 * Math.min(1, d / (w * 2)) / d;
    eyes.forEach(({ pup }) => look(pup, dx * k, dy * k));
  });
  document.documentElement.addEventListener('mouseleave', () =>
    eyes.forEach(({ pup }) => look(pup, ...pup.dataset.r.split(','))));
}

// Переход с другой страницы сразу к нужному разделу (например, к ценам)
if (location.hash.length > 1) {
  const go = () => { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView({ behavior: 'instant' }); };
  go(); addEventListener('load', go, { once: true });
}

// Частые вопросы: открыт только один, раскрытая плашка плавно встаёт по центру экрана
document.querySelectorAll('.fq summary').forEach(s => s.addEventListener('click', e => {
  e.preventDefault();
  const d = s.parentElement, y = s.getBoundingClientRect().top;
  if (d.open) { d.open = false; return; }
  s.closest('.fq').querySelectorAll('details[open]').forEach(o => { o.open = false; });
  d.open = true;
  // закрытие предыдущего ответа не должно сдвигать нажатую строку
  scrollBy({ top: s.getBoundingClientRect().top - y, behavior: 'instant' });
  const bar = document.querySelector('.bar'), r = d.getBoundingClientRect();
  const top = document.querySelector('.head').offsetHeight + 12, bottom = innerHeight - (bar ? bar.offsetHeight : 0) - 12;
  const goal = Math.max(top, (top + bottom - r.height) / 2);
  scrollBy({ top: r.top - goal, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}));

// «Показать больше» и «Показать меньше» в мобильной версии
document.querySelectorAll('.tgl').forEach(b => b.onclick = () => {
  const o = b.closest('.fold').classList.toggle('open');
  b.textContent = o ? 'Показать меньше' : 'Показать больше';
  b.setAttribute('aria-expanded', o);
  if (!o) b.scrollIntoView({ block: 'center' });
});

// Ленты карточек на телефоне: пальцем листаются сами, здесь перетаскивание мышью
document.querySelectorAll('.swp, .track, .jump').forEach(t => {
  const on = () => t.scrollWidth > t.clientWidth && matchMedia('(max-width:760px)').matches;
  let x = null, from = 0, moved = false;
  t.addEventListener('dragstart', e => { if (on()) e.preventDefault(); });
  t.addEventListener('pointerdown', e => {
    moved = false;
    if (e.pointerType === 'mouse' && e.button === 0 && on()) { x = e.clientX; from = t.scrollLeft; }
  });
  addEventListener('pointermove', e => {
    if (x === null) return;
    if (!moved && Math.abs(e.clientX - x) < 6) return;
    moved = true; t.classList.add('drag'); t.scrollLeft = from + x - e.clientX;
  });
  addEventListener('pointerup', () => {
    if (x === null) return;
    x = null;
    if (!moved) return;
    if (t.classList.contains('jump')) { t.classList.remove('drag'); return; }
    const mid = t.classList.contains('track'), pad = parseFloat(getComputedStyle(t).paddingLeft), r = t.getBoundingClientRect();
    const p = [...t.children].filter(k => !k.hidden).map(k => { const q = k.getBoundingClientRect(); return t.scrollLeft + q.left - r.left - (mid ? (r.width - q.width) / 2 : pad); });
    const near = v => p.reduce((m, q, i) => Math.abs(q - v) < Math.abs(p[m] - v) ? i : m, 0), d = t.scrollLeft - from, a = near(from);
    let n = near(t.scrollLeft); if (n === a && Math.abs(d) > 40) n += Math.sign(d);
    t.scrollTo({ left: p[Math.max(0, Math.min(p.length - 1, n))], behavior: 'smooth' });
    setTimeout(() => { t.classList.remove('drag'); t.dispatchEvent(new Event('scroll')); }, 450);
  });
  t.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
});

// Нижняя плашка на главной: появляется, когда кнопки первого экрана ушли под шапку
const heroBtns = document.querySelector('.hero .txt .btns'), bar = document.querySelector('.bar');
if (heroBtns && bar) new IntersectionObserver(([e]) =>
  bar.classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 100), { rootMargin: '-68px 0px 0px 0px' }).observe(heroBtns);
