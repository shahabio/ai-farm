/* Deck engine: one map, a camera, and pages that switch .on when the camera arrives or leaves. */
(() => {
  const $ = s => document.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const POS = [[0, 0], [2250, -250], [4500, 0], [6750, -250], [9000, 0], [9000, 1800], [6750, 1550], [4500, 1800], [2250, 1550], [0, 1800], [0, 3600], [2250, 3350], [4500, 3600], [6750, 3350], [9000, 3600], [9000, 5400], [6750, 5150]], ALL = [5300, 3291, .113];
  const world = $('#world');

  const els = PAGES.map((p, i) => {
    const s = document.createElement('section');
    s.className = 'page'; s.id = p.id; s.style.left = POS[i][0] + 'px'; s.style.top = POS[i][1] + 'px';
    s.setAttribute('aria-label', p.name);
    s.innerHTML = `<div class="tag">${p.name}</div>` + (p.html || `<svg viewBox="0 0 1600 900"><rect class="plot" x="80" y="80" width="1440" height="690" rx="24"/><text class="h mid" x="800" y="460" style="font-size:96px">${p.name}</text></svg>`);
    world.append(s); p.init?.(s); return s;
  });

  $('#cables').innerHTML = POS.slice(1).map((b, i) => {
    const a = POS[i], dx = b[0] - a[0], ay = a[1] + 450, by = b[1] + 450;
    if (Math.abs(dx) < 500) return `M${a[0] + 800},${a[1] + 950} V${b[1] - 220}`;
    const s = Math.sign(dx), x1 = a[0] + 800 + s * 850, x2 = b[0] + 800 - s * 850, m = (x1 + x2) / 2;
    return `M${x1},${ay} C${m},${ay} ${m},${by} ${x2},${by}`;
  }).map(d => `<path d="${d}" class="la" style="stroke-width:9"/>`).join('');

  /* theme button: opens a list, and the choice is remembered on this computer */
  const GROUPS = {
    Purple: { ink: 'Ink and orchid', violet: 'Violet night', cold: 'Cold aisle', aubergine: 'Aubergine', slack: 'Slack dark' },
    Yellow: { 'ink-yellow': 'Ink and yellow', 'cold-yellow': 'Cold aisle yellow', midnight: 'Midnight', graphite: 'Graphite', sea: 'Deep sea', espresso: 'Espresso' },
    'More colors': { coral: 'Coral and teal', green: 'Green and blue', blue: 'Blue and mint', pink: 'Pink and cyan', red: 'Red and steel blue', orange: 'Orange and blue' }
  };
  const THEMES = Object.assign({}, ...Object.values(GROUPS)), themeBtn = $('#theme'), themes = $('#themes'), root = document.documentElement;
  themes.innerHTML = Object.entries(GROUPS).map(([g, t]) => `<div><h3>${g}</h3>${Object.entries(t).map(([id, n]) => `<button data-id="${id}"><i data-theme="${id}"></i>${n}</button>`).join('')}</div>`).join('');
  const swatches = [...themes.querySelectorAll('button')];
  function theme(id, save) {
    if (!Object.hasOwn(THEMES, id)) id = 'cold';
    root.dataset.theme = id; themeBtn.title = `Theme: ${THEMES[id]}`; themeBtn.setAttribute('aria-label', themeBtn.title + '. Change theme');
    swatches.forEach(b => b.dataset.id === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
    if (save) try { localStorage.setItem('fartech-theme', id); } catch {}
  }
  const listOpen = () => !themes.inert;
  function list(open) {
    if (open === listOpen()) return;
    if (open) toggle(false);
    themes.inert = !open; themeBtn.setAttribute('aria-expanded', open);
    /* closing gives Space back to "next page" */
    open ? swatches.find(b => b.hasAttribute('aria-current')).focus({ preventScroll: true }) : themeBtn.blur();
  }
  let saved; try { saved = localStorage.getItem('fartech-theme'); } catch {}
  theme(saved);
  themeBtn.onclick = () => list(!listOpen());
  swatches.forEach(b => b.onclick = () => { theme(b.dataset.id, true); list(false); });
  addEventListener('pointerdown', e => { if (!e.target.closest('#themes,#theme')) list(false); });

  /* menu: a new column starts at each of these pages */
  const SECTIONS = { who: 'FarTech', zitel: 'Telecom', 'bonanza-needs': 'Bonanza', 'proposal-hardware': 'Our proposal', questions: 'Cost' };
  const menu = $('#menu'), menuBtn = $('#menu-btn');
  let col;
  const items = PAGES.map((p, i) => {
    if (SECTIONS[p.id] || !col) { col = document.createElement('div'); col.innerHTML = `<h3>${SECTIONS[p.id] || ''}</h3>`; menu.append(col); }
    const b = document.createElement('button'), n = p.name.split(': ').pop();
    b.textContent = n[0].toUpperCase() + n.slice(1);
    b.onclick = () => { toggle(false); go(i); };
    col.append(b); return b;
  });
  const isOpen = () => !menu.inert;
  function toggle(open) {
    if (open === isOpen()) return;
    if (open) list(false);
    menu.inert = !open; menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? 'Close' : 'Menu';
    items.forEach((b, i) => i === cur ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    open ? items[cur].focus({ preventScroll: true }) : menuBtn.blur();
  }

  let cur = 0, over = false, tok = 0, cam = ALL;
  const T = (x, y, s) => `translate(800px,450px) scale(${s}) translate(${-x}px,${-y}px)`;
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
  function fly(to, dip) {
    const from = cam; cam = to;
    world.getAnimations().forEach(a => a.cancel()); world.style.transform = T(...to);
    if (calm) return;
    const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, dip || (from[2] + to[2]) / 2];
    world.animate([{ transform: T(...from), easing: 'cubic-bezier(.5,0,.6,1)' }, { transform: T(...mid), easing: 'cubic-bezier(.3,0,.2,1)' }, { transform: T(...to) }], { duration: 2000 });
  }
  function chrome() {
    document.body.dataset.page = over ? 'map' : PAGES[cur].id;
    $('#prev').disabled = !over && cur === 0; $('#next').disabled = !over && cur === PAGES.length - 1;
    $('#count').textContent = `${cur + 1} / ${PAGES.length}`;
    try { history.replaceState(null, '', '#' + PAGES[cur].id); } catch {}
  }
  async function go(i, first) {
    if (i < 0 || i >= PAGES.length || (i === cur && !over && !first)) return;
    const t = ++tok, old = cur, was = over; cur = i; over = false; chrome();
    if (old !== i && !was) { PAGES[old].leave?.(); els[old].classList.remove('on'); await wait(300); if (t !== tok) return; }
    fly([POS[i][0] + 800, POS[i][1] + 450, 1], was || first ? 0 : .42);
    await wait(1100); if (t !== tok) return;
    els.forEach((e, j) => e.classList.toggle('on', j === i)); PAGES[i].enter?.();
  }
  /* "o" shows the whole map; o, Previous or Next returns to the page */
  function overview() {
    if (over) return go(cur);
    tok++; over = true; PAGES[cur].leave?.(); chrome(); els.forEach(e => e.classList.add('on')); fly(ALL);
  }
  const step = d => { toggle(false); list(false); go(over ? cur : cur + d); };

  menuBtn.onclick = () => toggle(!isOpen()); menu.onclick = e => { if (!e.target.closest('button')) toggle(false); };
  $('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1);
  addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest?.('button') && (e.key === 'Enter' || e.key === ' ')) return;
    if (e.key === 't') return list(!listOpen());
    if (e.key === 'm') return toggle(!isOpen());
    if (isOpen() || listOpen()) {
      const set = isOpen() ? items : swatches;
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (e.key === 'Escape') { toggle(false); list(false); }
      if (d) { e.preventDefault(); set[(set.indexOf(document.activeElement) + d + set.length) % set.length].focus(); }
      return;
    }
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); step(1); }
    else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
    else if (e.key === 'o') overview();
    else if (e.key === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  });
  function fit() { const s = Math.min(innerWidth / 1600, innerHeight / 900); $('#stage').style.transform = `translate(${(innerWidth - 1600 * s) / 2}px,${(innerHeight - 900 * s) / 2}px) scale(${s})`; }
  addEventListener('resize', fit); fit();
  world.style.transform = T(...ALL);
  go(Math.max(0, PAGES.findIndex(p => '#' + p.id === location.hash)), true);
})();
