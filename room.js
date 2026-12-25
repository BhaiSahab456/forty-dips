// ---------- The room: a candle you can move, and the shadow it throws ----------

const room = (() => {
  const page = document.documentElement;
  const el = $('.room'), wall = $('.wall'), scene = $('.scene'), glow = $('.glow'), lamplight = $('.lamplight');
  const candle = $('.candlestick'), puppet = $('.puppet'), shadow = $('.shadow'), chalk = $('.chalk');
  const says = $('#animal-says'), title = $('#animal-title'), match = $('#match'), boxes = $$('.week button');

  let who = ANIMALS[WEEKDAY], x = 0.74, d = 0.24, lit = false, goal = null, g = {}, jitter = { x: 0, k: 0 }, beat = 0;
  const words = document.createRange();
  const mix = (a, b, t) => a + (b - a) * t;
  const mine = () => (Array.isArray(notebook.get('animals')) ? notebook.get('animals') : []).filter(id => ANIMALS.some(a => a.id === id));

  function measure() {
    const r = el.getBoundingClientRect(), s = scene.getBoundingClientRect(), w = wall.getBoundingClientRect();
    const size = Math.min(1.25, s.width / 600, (w.bottom - s.top) / 420);
    g = {
      left: s.left - r.left, width: s.width, floor: w.bottom - r.top, deep: s.bottom - w.bottom, head: w.bottom - s.top,
      size, paper: 128 * size, sceneTop: s.top - r.top, px: s.left - r.left + s.width * 0.5, edge: 70 * size,
    };
    // The bright part of the glow stays off the words, or nobody could read them.
    words.selectNodeContents($('.say h1'));
    const beside = s.top < words.getBoundingClientRect().bottom;
    g.lo = Math.max(g.left + g.edge, beside ? words.getBoundingClientRect().right - r.left + 318 * size : 0);
    g.hi = Math.max(g.lo + 60, g.left + g.width - g.edge);
    puppet.style.transform = `translate(${g.px - g.left}px, ${g.floor - g.sceneTop + 14 * size}px) scale(${size})`;
    if (goal) setGoal();
    place();
  }

  // Where the shadow falls when the candle stands at (x, d). d is 0 at the wall side of the table and 1 at yours.
  function cast(x, d) {
    const cx = mix(g.lo, g.hi, x), base = g.floor + mix(0.3, 0.86, d) * g.deep;
    const s = mix(0.86, 1.1, d) * g.size;
    const most = Math.min(4.3, g.head * 0.94 / g.paper);
    const k = mix(most, 1.55, Math.pow(d, 0.8));             // closer to the paper, bigger on the wall
    return { cx, base, s, tall: g.paper * k, sx: g.px + (g.px - cx) * (k - 1) * 0.42 };
  }

  const put = (node, sx, tall) => { node.style.transform = `translate(${sx - tall / 2}px, ${g.floor - tall * 0.97}px) scale(${tall / 200})`; };

  function place() {
    const c = cast(x, d);
    candle.style.transform = `translate(${c.cx - g.left}px, ${c.base - g.sceneTop}px) scale(${c.s})`;
    glow.style.transform = `translate(${c.cx}px, ${c.base - 158 * c.s}px) scale(${Math.max(0.55, g.size)})`;
    lamplight.style.transform = `translate(${c.cx}px, ${c.base - g.floor - 12}px) scale(${Math.max(0.55, g.size)})`;
    put(shadow, c.sx + jitter.x, c.tall * (1 + jitter.k));
    return c;
  }

  // The chalk marks a spot today's shadow can really reach. It moves every day.
  function setGoal() {
    let n = TODAY * 7 + ANIMALS.indexOf(who);
    const roll = () => { n = (n * 9301 + 49297) % 233280; return n / 233280; };
    let best = null;
    for (let i = 0; i < 60; i++) {
      const t = { x: mix(0.08, 0.92, roll()), d: mix(0.08, 0.8, roll()) }, c = cast(t.x, t.d);
      const fits = c.sx - c.tall / 2 > g.left - 10 && c.sx + c.tall / 2 < g.left + g.width + 10;
      if (fits && Math.abs(c.cx - g.px) > g.width * 0.1) { best = c; if (Math.abs(t.x - x) + Math.abs(t.d - d) > 0.45) break; }
    }
    goal = best || cast(0.3, 0.3);
    put(chalk, goal.sx, goal.tall);
    chalk.removeAttribute('hidden');
  }

  function feel() {
    if (!goal || !lit) return;
    const c = cast(x, d), off = Math.hypot((c.sx - goal.sx) / goal.tall * 2, (c.tall - goal.tall) / goal.tall * 1.6);
    if (off < 0.085) return won();
    say(off < 0.3 ? 'Hot. Nearly there.' : off < 0.75 ? 'Warm. Nearer the paper makes it bigger.' : 'Cold. Slide the candle the other way.');
  }

  function won() {
    goal = null; chalk.setAttribute('hidden', '');
    const had = mine().includes(who.id), all = [...new Set([...mine(), who.id])];
    notebook.set('animals', all);
    el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop');
    navigator.vibrate?.(15);
    const left = 7 - all.length, next = ANIMALS[(WEEKDAY + 1) % 7];
    say(left ? `That’s it. The ${who.id} is yours. Tomorrow’s is ${next.a}.` : had ? `That’s it. You have all seven.` : 'That’s all seven. The set is in your box, no charge.');
    week();
    if (!left) document.dispatchEvent(new Event('all-seven'));
  }

  const say = text => { if (says.textContent !== text) says.textContent = text; };

  function week() {
    const have = mine();
    boxes.forEach((b, i) => {
      const a = ANIMALS[i], got = have.includes(a.id), today = i === WEEKDAY;
      b.disabled = !got && !today;
      b.classList.toggle('got', got);
      b.setAttribute('aria-pressed', a === who);
      b.setAttribute('aria-label', got ? `${a.day}: ${a.id}, yours` : today ? `Today: ${a.id}` : `${a.day}: not open yet`);
    });
  }

  function show(animal, play) {
    who = animal;
    for (const use of $$('[data-animal]')) use.setAttribute('href', '#' + who.id);
    title.textContent = (who === ANIMALS[WEEKDAY] ? 'Today’s paper animal: ' : 'From your set: ') + who.a;
    goal = null; chalk.setAttribute('hidden', '');
    week();
    if (play) { setGoal(); say('Move the candle until the shadow covers the chalk.'); }
  }

  // ---------- Fire ----------
  function light(on) {
    lit = on;
    page.classList.toggle('out', !on);
    match.textContent = on ? 'Blow it out' : 'Strike a match';
    $('meta[name=theme-color]').content = on ? '#5C0F1E' : '#182B50';
    document.dispatchEvent(new CustomEvent('light', { detail: on }));
    breathe();
  }

  // A flame is never still, so neither is the shadow. It rests when nobody is looking.
  let seen = true, last = 0;
  function breathe() {
    if (beat || !lit || !seen || STILL.matches || document.hidden) return;
    beat = requestAnimationFrame(function wave(t) {
      beat = 0;
      if (t - last > 32) {
        last = t;
        jitter.x = (Math.sin(t / 190) + Math.sin(t / 73)) * 1.5 * g.size;
        jitter.k = (Math.sin(t / 260) + Math.sin(t / 97)) * 0.0045;
        const c = cast(x, d); put(shadow, c.sx + jitter.x, c.tall * (1 + jitter.k));
      }
      if (lit && seen && !document.hidden) beat = requestAnimationFrame(wave);
    });
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; el.classList.toggle('away', !seen); breathe(); }).observe(scene);
  document.addEventListener('visibilitychange', breathe);

  // ---------- Hands ----------
  let grab = null;
  const to = (px, py) => {
    const r = el.getBoundingClientRect();
    x = Math.max(0, Math.min(1, (px - r.left - g.lo) / (g.hi - g.lo)));
    d = Math.max(0, Math.min(1, ((py - r.top - g.floor) / g.deep - 0.3) / 0.56));
    place();
  };
  candle.addEventListener('pointerdown', e => {
    const c = cast(x, d), r = el.getBoundingClientRect();
    grab = { dx: e.clientX - r.left - c.cx, dy: e.clientY - r.top - c.base, moved: false, x: e.clientX, y: e.clientY };
    candle.setPointerCapture(e.pointerId); e.preventDefault(); candle.focus({ preventScroll: true });
  });
  candle.addEventListener('pointermove', e => {
    if (!grab) return;
    if (!grab.moved && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 5) return;
    grab.moved = true; candle.classList.add('held');
    to(e.clientX - grab.dx, e.clientY - grab.dy); feel();
  });
  const drop = () => { if (grab && !grab.moved) light(!lit); grab = null; candle.classList.remove('held'); };
  candle.addEventListener('pointerup', drop);
  candle.addEventListener('pointercancel', () => { grab = null; candle.classList.remove('held'); });

  // No dragging needed: tap the table and the candle goes there. Arrow keys work too.
  scene.addEventListener('click', e => { if (e.target.closest('.candlestick, button')) return; to(e.clientX, e.clientY); feel(); });
  candle.addEventListener('keydown', e => {
    const step = e.shiftKey ? 0.1 : 0.03, move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (move) { x = Math.max(0, Math.min(1, x + move[0])); d = Math.max(0, Math.min(1, d + move[1])); place(); feel(); }
    else if (e.key === 'Enter' || e.key === ' ') light(!lit);
    else return;
    e.preventDefault();
  });
  match.addEventListener('click', () => light(!lit));
  boxes.forEach((b, i) => b.addEventListener('click', () => { show(ANIMALS[i], true); if (!lit) light(true); }));

  // ---------- Good evening ----------
  measure();
  show(who, !mine().includes(who.id));
  if (mine().includes(who.id)) say(`Yours already. Tomorrow’s is ${ANIMALS[(WEEKDAY + 1) % 7].a}.`);
  new ResizeObserver(measure).observe(el);
  document.fonts?.ready.then(measure);
  // The room is dark for a moment, then somebody finds the matches.
  page.classList.add('js', 'ready');
  if (STILL.matches) light(true); else { light(false); setTimeout(() => light(true), 450); }
  document.addEventListener('synced', week);

  return { light, get lit() { return lit; } };
})();
