// ---------- The workshop: pull a pair into the wax and it comes up one coat thicker ----------

const Rack = (() => {
  const { ROWS, FULL, POT, INK, CREAM } = Wax;
  const section = $('.dip'), stage = $('.stage'), canvas = $('canvas', stage), pull = $('.pull'), ctx = canvas.getContext('2d');
  const count = $('#count'), says = $('#dip-says'), once = $('#once'), fresh = $('#fresh'), take = $('#take'), how = $('#dip-how');
  const cap = text => text[0].toUpperCase() + text.slice(1);
  const NUMBERS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

  let mode = 'today', wax = 'oxblood', offset = 0, raise = 0, frame = 0, held = null, g = null, touched = new Set(), deepest = 0;

  // Pair one: quick. It starts part made, so there are only a few dips left to enjoy.
  const starter = () => { const p = Wax.bare(); for (let i = 0; i < 29; i++) Wax.coat(p, 'beeswax'); Wax.coat(p, 'marigold', .5); Wax.coat(p, 'oxblood', .74); p.dips = 31; p.waxes = ['beeswax', 'marigold', 'oxblood']; return p; };
  let quick = starter();

  // Pair two: slow. One dip a day in whatever wax is in the pot that day. Missing a day never takes anything away.
  const readDiary = () => (Array.isArray(notebook.get('slow')) ? notebook.get('slow') : []).filter(e => Array.isArray(e) && e[1] in WAXES && e[2] >= 0 && e[2] < 1).slice(0, FULL);
  let diary = readDiary();
  const slowPair = () => { const p = Wax.bare(); diary.forEach(([, w, from]) => Wax.coat(p, w, from)); p.dips = diary.length; p.waxes = [...new Set(diary.map(e => e[1]))]; return p; };
  let slow = slowPair();

  const pair = () => mode === 'slow' ? slow : quick;
  const dippedToday = () => diary.length > 0 && diary.at(-1)[0] === TODAY;
  const canDip = () => pair().dips < FULL && !(mode === 'slow' && dippedToday());

  // ---------- Drawing ----------
  const twoTone = (a, b, from) => { const p = Wax.whole(a); Wax.coat(p, b, from); p.coats.fill(FULL); return p; };
  const others = [[-1, twoTone('bottle', 'beeswax', .8)], [1, Wax.whole('marigold')], [2, twoTone('powder', 'oxblood', .68)], [-2, Wax.whole('oxblood')]];

  function measure() {
    const w = stage.clientWidth, h = stage.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const surface = h - 8, length = Math.min((surface - 26) * .82, 640), width = length * 2.3 / 25, spread = Math.max(width * 1.9, 46);
    g = { w, h, surface, length, width, spread, loop: surface - 26 - length, cx: w * (w < 560 ? .5 : .45), step: spread * 2.7, gap: 26 };
    pull.style.left = g.cx + 'px';
    paint();
  }
  function hang(p, cx, dy) {
    const top = g.loop + dy, r = g.spread / 2, peg = Math.min(r, g.loop * .7);
    ctx.strokeStyle = ctx.fillStyle = section.closest('.out') ? '#8FA9CC' : '#6B3A10'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx - r, top + 4);
    ctx.bezierCurveTo(cx - r, top - peg * 1.15, cx - r * .55, dy + 11, cx, dy + 11); ctx.bezierCurveTo(cx + r * .55, dy + 11, cx + r, top - peg * 1.15, cx + r, top + 4); ctx.stroke();
    if (p.dips < 12 && p === slow) { ctx.beginPath(); for (const s of [-r, r]) { ctx.moveTo(cx + s, top); ctx.lineTo(cx + s, top + g.length + 4); } ctx.stroke(); }
    ctx.beginPath(); for (const s of [-r, r]) { ctx.moveTo(cx + s, top); ctx.lineTo(cx + s, top + g.length * .06); } ctx.stroke();
    Wax.draw(ctx, p, cx - r, top, g.length, g.width); Wax.draw(ctx, p, cx + r, top, g.length, g.width);
    ctx.fillStyle = '#A65C17'; ctx.beginPath(); ctx.arc(cx, dy + 17, 8, 0, 7); ctx.fill(); ctx.fillRect(cx - 4, dy - 2, 8, 18);
  }
  function paint() {
    frame = 0; if (!g) return;
    stage.classList.add('drawn');
    ctx.clearRect(0, 0, g.w, g.h); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, g.w, g.surface); ctx.clip();
    for (const [slot, p] of others) { const x = g.cx + slot * g.step; if (x > g.spread * .4 && x < g.w + g.spread) hang(p, x, 0); }
    if (offset > 0) { ctx.fillStyle = '#6B3A10'; ctx.fillRect(g.cx - 2, 0, 4, offset + 4); }
    hang(pair(), g.cx, offset); ctx.restore();
    if (depth() > 0) { ctx.fillStyle = Wax.css(Wax.mix(POT[wax], CREAM, .45)); for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(g.cx + s * g.spread / 2, g.surface + 3, g.width * .9, 5, 0, 0, 7); ctx.fill(); } }
  }
  const later = () => { frame ||= requestAnimationFrame(paint); };

  // ---------- Dipping ----------
  const depth = () => Math.max(0, offset - g.gap);
  function lower(to) {
    offset = Math.max(0, Math.min(to, g.gap + g.length * .97));
    if (canDip()) for (let i = ROWS - 1; i >= ROWS - Math.round(depth() / g.length * ROWS); i--) if (!touched.has(i)) { touched.add(i); Wax.coatRow(pair(), i, POT[wax]); deepest = Math.max(deepest, ROWS - i); }
    const cm = Math.round(depth() / g.length * 25);
    pull.setAttribute('aria-valuenow', cm); pull.setAttribute('aria-valuetext', cm ? cm + ' centimetres in the wax' : 'hanging above the wax');
    later();
  }
  function lift() {
    if (touched.size) {
      const p = pair(); p.dips++; if (!p.waxes.includes(wax)) p.waxes.push(wax);
      if (mode === 'slow') { diary.push([TODAY, wax, Math.min(.99, 1 - deepest / ROWS)]); notebook.set('slow', diary); document.dispatchEvent(new Event('slow')); }
      touched.clear(); deepest = 0; navigator.vibrate?.(8); tell();
    } else if (offset > g.gap && !canDip()) tell(true);
    cancelAnimationFrame(raise);
    if (STILL.matches) return lower(0);
    const from = offset, t0 = performance.now(), dur = 360 + from * .5;
    raise = requestAnimationFrame(function up(t) { const k = Math.min(1, (t - t0) / dur); offset = from * Math.pow(1 - k, 3); later(); if (k < 1) raise = requestAnimationFrame(up); else lower(0); });
  }
  function dipOnce() {
    if (!canDip()) return;
    cancelAnimationFrame(raise);
    const bottom = g.gap + g.length * .97, from = offset, t0 = performance.now();
    if (STILL.matches) { lower(bottom); return lift(); }
    raise = requestAnimationFrame(function down(t) { const k = Math.min(1, (t - t0) / 430); lower(from + (bottom - from) * k * k * (3 - 2 * k)); if (k < 1) raise = requestAnimationFrame(down); else lift(); });
  }

  // ---------- Words ----------
  function tell(nudged) {
    const p = pair(), left = FULL - p.dips, tomorrow = WAXES[potOn(TODAY + 1)];
    count.textContent = p.dips;
    take.hidden = mode === 'slow' && left > 0;
    once.disabled = !canDip();
    if (mode === 'today') {
      says.textContent = left ? `${NUMBERS[left] || left} to go. We’ll finish any you leave.` : 'Forty. That’s a finished pair.';
      return;
    }
    says.textContent = !left ? 'Forty days. The pair is finished, and it’s yours.' : dippedToday() ? `${nudged ? 'Still soft. ' : 'That’s today’s. '}Tomorrow’s pot is ${tomorrow}.` : p.dips ? `Ready for dip ${p.dips + 1}, in ${WAXES[wax]}.` : `Your first dip, in ${WAXES[wax]}.`;
  }
  function setMode(to) {
    mode = to; touched.clear();
    const isSlow = mode === 'slow';
    $('#m-' + mode).checked = true;
    $('#pots').hidden = fresh.hidden = isSlow;
    how.textContent = isSlow ? 'In the workshop the wax has to set between dips. So come by, dip once, and go. The pot changes colour every day, and after forty dips the pair is yours, no charge.' : 'Pull the middle pair into the wax. Go as deep as you like: that’s how far the colour climbs.';
    once.textContent = isSlow ? 'Dip today’s coat' : 'Dip once more';
    once.className = isSlow ? 'button' : 'quiet';
    take.textContent = isSlow ? 'Put it in my box' : 'Put the pair in my box, ₹520';
    setPot(isSlow ? potOn(TODAY) : ($('input[name=pot]:checked')?.value || 'oxblood'));
    if (g) lower(0); tell();
    document.documentElement.classList.remove('slowly');
  }
  function setPot(name) {
    wax = name;
    section.style.setProperty('--pot', `var(--${wax})`);
    section.style.setProperty('--on-pot', wax === 'oxblood' || wax === 'bottle' ? 'var(--cream)' : 'var(--ink)');
    later();
  }

  // ---------- Hands ----------
  pull.addEventListener('pointerdown', e => { cancelAnimationFrame(raise); held = e.clientY - offset; pull.setPointerCapture(e.pointerId); });
  pull.addEventListener('pointermove', e => { if (held !== null) lower(e.clientY - held); });
  for (const t of ['pointerup', 'pointercancel']) pull.addEventListener(t, () => { if (held !== null) { held = null; lift(); } });
  pull.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') lower(Math.max(offset, g.gap) + g.length / 12);
    else if (e.key === 'ArrowUp' || e.key === 'Escape') { if (offset) lift(); }
    else if (e.key === 'Enter' || e.key === ' ') dipOnce();
    else return;
    e.preventDefault();
  });
  pull.addEventListener('blur', () => { if (offset && held === null) lift(); });
  once.addEventListener('click', dipOnce);
  fresh.addEventListener('click', () => { cancelAnimationFrame(raise); touched.clear(); quick = starter(); lower(0); tell(); });
  $$('input[name=pot]').forEach(r => { r.checked = r.value === wax; r.addEventListener('change', () => setPot(r.value)); });
  $$('input[name=mode]').forEach(r => r.addEventListener('change', () => setMode(r.value)));
  document.addEventListener('synced', () => { diary = readDiary(); slow = slowPair(); setMode(mode); });
  document.addEventListener('light', later);

  setMode(diary.length && !(notebook.get('slowTaken') && slow.dips >= FULL) ? 'slow' : 'today');
  // Drawn only when it's nearly in view, so it never slows the first screen down.
  new IntersectionObserver((seen, io) => { if (seen[0].isIntersecting) { io.disconnect(); new ResizeObserver(measure).observe(stage); } }, { rootMargin: '600px' }).observe(section);

  return {
    get mode() { return mode; }, setMode,
    get slow() { return { dips: slow.dips, ready: !dippedToday() && slow.dips < FULL, done: slow.dips >= FULL }; },
    finished: () => ({ look: Wax.pack(pair()), waxes: pair().waxes }),
  };
})();
