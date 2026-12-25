// ---------- The shelf, the box and a closer look at each candle ----------
// What each candle is and costs is written once, on its <li> in index.html.

(() => {
  let forgot = false; document.addEventListener('forgetful', () => { forgot = true; });
  const MOST = 9;                            // of any one thing
  const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const cap = text => text[0].toUpperCase() + text.slice(1);
  const shelf = $$('.candle').map(li => ({ ...li.dataset, li, name: $('h3', li).textContent, price: +li.dataset.price, burn: +li.dataset.burn, pieces: +li.dataset.pieces, dyed: 'dyes' in li.dataset }));
  const find = id => shelf.find(c => c.id === id);
  const SPECIAL = {
    pair: { one: 'pair you dipped yourself', many: 'pairs you dipped yourself', price: 520, hours: 18 },
    slow: { one: 'pair that took you forty days', many: '', price: 0, hours: 18 },
    animals: { one: 'full set of paper animals', many: '', price: 0, hours: 0 },
  };
  const about = t => { const c = find(t.id); return c ? { one: c.one, many: c.many, price: c.price, hours: c.burn * c.pieces } : SPECIAL[t.id]; };

  // ---------- How long is your evening ----------
  const evening = $('#evening'), row = $('.row');
  function burn() {
    const hours = +evening.value; let alight = 0;
    row.style.setProperty('--evening', hours);
    $('#evening-says').textContent = hours + (hours === 1 ? ' hour' : ' hours');
    for (const c of shelf) {
      const left = c.burn - hours; if (left > 0) alight++;
      c.li.classList.toggle('gone', left <= 0);
      $('.left', c.li).textContent = left > 0 ? left + (left === 1 ? ' hour left' : ' hours left') : 'Gone by hour ' + c.burn;
    }
    $('#verdict').textContent = alight === 8 ? 'All eight will see it out.' : `${cap(WORDS[alight])} of the eight will see it out.`;
  }
  evening.addEventListener('input', () => { burn(); notebook.set('evening', +evening.value); });
  if (notebook.get('evening') >= 1 && notebook.get('evening') <= 14) evening.value = notebook.get('evening');
  burn();

  // ---------- The box ----------
  const good = t => t && about(t) && Number.isInteger(t.n) && t.n > 0 && t.n <= MOST && (!t.wax || t.wax in WAXES) && (t.id !== 'pair' && t.id !== 'slow' || /^[0-9a-f]{75}$/.test(t.look));
  const same = (a, b) => a.id === b.id && a.wax === b.wax && a.look === b.look;
  const readBox = () => (Array.isArray(notebook.get('box')) ? notebook.get('box') : []).filter(good);
  let box = readBox(), guess = false, before = null;
  const things = $('#things'), bar = $('#box-bar');

  function stick(t) {
    const c = find(t.id), one = document.createElement('span');
    if (t.id === 'animals') { one.innerHTML = '<svg viewBox="0 0 200 200"><use href="#moth"/></svg>'; return [one.firstChild]; }
    const kind = c ? c.li.classList[1] : 'taper', w = c ? +c.w : 2.2, h = c ? +c.h : 25, wax = t.wax || c?.wax;
    if (kind === 'tea' || kind === 'jar') { one.className = 'disc'; one.style.cssText = `--w:${w};--wax:var(--${wax});--rim:${kind === 'jar' ? '#CFE6EC' : '#A9B4BD'}`; return Array.from({ length: kind === 'tea' ? 2 : 1 }, () => one.cloneNode(true)); }
    one.className = `stick ${kind}`; one.style.cssText = `--h:${h};--w:${w};--wax:var(--${wax || 'beeswax'})`; one.innerHTML = '<b class="wax"></b>';
    return Array.from({ length: kind === 'taper' ? 2 : 1 }, () => { const s = one.cloneNode(true); s.dip = kind === 'taper' && (t.look ? Wax.unpack(t.look) : Wax.whole(wax)); return s; });
  }
  function lay(added) {
    things.replaceChildren();
    const laid = box.flatMap(t => Array.from({ length: t.n }, () => stick(t).map(s => (s.of = t, s))).flat());
    const wide = laid.reduce((n, s) => n + (parseFloat(s.style?.getPropertyValue('--w')) || 6) + 1, 0);
    const tall = Math.max(9, ...laid.map(s => parseFloat(s.style?.getPropertyValue('--h')) || 8));
    things.style.setProperty('--cm', Math.min(things.clientHeight / (tall + 1), (things.clientWidth - 8) / Math.max(wide, 1), 13) + 'px');
    things.append(...laid);
    for (const s of laid) { if (s.dip) { Wax.portrait(s, s.dip, 36); if (s.of.wax === undefined || s.dip) s.classList.add('taper'); } if (added && same(s.of, added)) s.classList.add('landing'); }
  }
  const phrase = t => { const a = about(t); return t.n === 1 ? `${/^[aeiou]/.test(a.one) ? 'an' : 'a'} ${a.one}` : `${WORDS[t.n]} ${a.many}`; };

  function show(added) {
    const some = box.length > 0, sum = box.reduce((n, t) => n + about(t).price * t.n, 0), hours = box.reduce((n, t) => n + about(t).hours * t.n, 0), number = box.reduce((n, t) => n + t.n, 0);
    for (const c of shelf) {
      const n = box.filter(t => t.id === c.id).reduce((k, t) => k + t.n, 0), had = document.activeElement === c.less;
      c.less.hidden = c.shown.hidden = !n; c.shown.textContent = n; c.more.disabled = n >= MOST;
      if (had && !n) c.more.focus();
    }
    const parts = box.map(phrase), last = parts.pop(), evenings = Math.round(hours / evening.value);
    $('.drawer').classList.toggle('full', some);
    $('#undo').hidden = some || !before;
    $('#say-box').textContent = some ? `${cap(parts.length ? parts.join(', ') + ' and ' + last : last)}.${hours ? ` That’s ${hours} hours of light${evenings > 1 ? `, or about ${evenings} evenings` : ''}.` : ''}` : before ? 'Emptied. Changed your mind?' : 'Nothing in it yet. Tap a plus on the shelf, or let us choose something for your evening.';
    $('#sum').textContent = rupees(sum); $('#sum').hidden = $('#send').hidden = $('#empty').hidden = !some;
    $('#pick').hidden = some && !guess; $('#pick').textContent = some ? 'Pick again' : 'Pick for me';
    $('#pick').classList.toggle('plain', some); $('#send').textContent = 'Send it to a friend';
    bar.textContent = `Your box: ${number} ${number === 1 ? 'thing' : 'things'}, ${rupees(sum)}`;
    notebook.set('box', box); lay(added); showBar();
  }
  function put(t) {
    guess = false; before = null;
    const had = box.find(b => same(b, t));
    if (had) { if (had.n >= MOST) return; had.n++; } else box.push({ ...t, n: 1 });
    show(t);
  }
  function takeOut(id) { guess = false; const i = box.findLastIndex(t => t.id === id); if (i < 0) return; if (--box[i].n < 1) box.splice(i, 1); show(); }

  for (const c of shelf) {
    const b = (cls, text, label, act) => { const e = document.createElement('button'); e.type = 'button'; e.className = cls; e.textContent = text; e.setAttribute('aria-label', label); e.addEventListener('click', act); return e; };
    const picker = $('.picker', c.li);
    c.less = b('less', '−', `Take one ${c.one} out of the box`, () => takeOut(c.id));
    c.shown = document.createElement('span');
    c.more = b('more', '+', `Add ${c.name.toLowerCase()} to your box`, () => put(c.dyed ? { id: c.id, wax: c.wax } : { id: c.id }));
    picker.replaceChildren(c.less, c.shown, c.more);
  }

  // A little reminder of the box, whenever the box itself is out of sight.
  let boxSeen = false, shelfSeen = false;
  const showBar = () => { bar.hidden = !box.length || boxSeen || !shelfSeen; };
  new IntersectionObserver(([e]) => { boxSeen = e.isIntersecting; showBar(); }).observe($('.matchbox'));
  new IntersectionObserver(([e]) => { shelfSeen = e.isIntersecting || e.boundingClientRect.top < 0; showBar(); }).observe($('.row'));
  bar.addEventListener('click', e => { e.preventDefault(); $('#box').scrollIntoView({ block: 'center' }); $('#box').focus({ preventScroll: true }); });

  // No "are you sure?": it empties at once, and one tap puts everything back.
  $('#empty').addEventListener('click', () => { before = box; box = []; guess = false; show(); $('#undo').focus({ preventScroll: true }); });
  $('#undo').addEventListener('click', () => { box = before; before = null; show(); $('#box').focus({ preventScroll: true }); });

  // Something that lasts the evening on the slider, and something small to go with it.
  $('#pick').addEventListener('click', () => {
    const any = list => list[Math.floor(Math.random() * list.length)], hours = +evening.value;
    const main = any(shelf.filter(c => c.burn > hours && c.burn < Math.max(hours * 8, 41))), extra = any(shelf.filter(c => c !== main && c.price < 500));
    box = [main, extra].map(c => c.dyed ? { id: c.id, wax: any(Object.keys(WAXES)), n: 1 } : { id: c.id, n: 1 });
    guess = true; before = null; show(box[0]);
  });

  // ---------- A box in a link ----------
  const write = list => list.map(t => [t.id, t.wax || t.look || '', t.n].join('.')).join('_');
  const read = text => text.split('_').map(s => { const [id, how, n] = s.split('.'), t = { id, n: +n }; if (how in WAXES) t.wax = how; else if (how) t.look = how; return t; }).filter(t => good(t) && t.id !== 'slow' && t.id !== 'animals').slice(0, 12);
  $('#send').addEventListener('click', async () => {
    const url = `${location.href.split('#')[0]}#box=${write(box.filter(t => t.id !== 'slow' && t.id !== 'animals'))}`, words = { title: 'Forty Dips', text: 'I packed you a box of candles.', url };
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share(words); } catch { /* changed their mind */ } return; }
    // Say it's done straight away, and take it back if it wasn't.
    $('#send').textContent = 'Link copied';
    try { await navigator.clipboard.writeText(url); } catch { $('#send').textContent = 'Send it to a friend'; prompt('Copy this link', url); }
  });
  let theirs = [];
  function visit() {
    const sent = location.hash.match(/^#box=(.+)$/); if (!sent) return false;
    theirs = read(sent[1]); history.replaceState(null, '', location.href.split('#')[0]);
    $('#use-theirs').hidden = false; $('#keep-mine').textContent = 'Keep mine';
    if (!theirs.length) {
      $('#friend').hidden = false; $('#friend span').textContent = 'That link has lost its box. Ask your friend to send it again.';
      $('#use-theirs').hidden = true; $('#keep-mine').textContent = 'Never mind';
    } else if (box.length) $('#friend span').textContent = 'A friend packed a box for you.';
    if (!theirs.length) { $('#box').scrollIntoView({ block: 'center' }); return true; }
    if (box.length) $('#friend').hidden = false;
    else { box = theirs; show(); $('#friend').hidden = false; $('#friend span').textContent = 'A friend packed this box for you. Change anything you like.'; $('#use-theirs').hidden = true; $('#keep-mine').textContent = 'Lovely'; }
    $('#box').scrollIntoView({ block: 'center' });
    return true;
  }
  $('#use-theirs').addEventListener('click', () => { box = theirs; $('#friend').hidden = true; show(); $('#box').focus({ preventScroll: true }); });
  $('#keep-mine').addEventListener('click', () => { $('#friend').hidden = true; $('#box').focus({ preventScroll: true }); });

  // ---------- A closer look ----------
  const sheet = $('#sheet'); let near = null, dye = null, opener = null, coming = null;
  function dress(wax) {
    dye = wax; const d = $('.candle', sheet); if (!d) return;
    d.style.setProperty('--wax', `var(--${wax})`);
    if (near.li.classList.contains('taper')) $$('.stick', d).forEach(s => Wax.portrait(s, Wax.whole(wax), 130));
  }
  function look() {
    const c = find((location.hash.match(/^#candle\/([\w-]+)$/) || [])[1]);
    if (!c) { if (sheet.open) shut(); if (/^#candle\//.test(location.hash)) { shut(); $('#candles').scrollIntoView(); } return; }
    const first = !sheet.open, from = $('.drawing', c.li);
    near = c;
    if (first) { opener = $('a', c.li); from.style.viewTransitionName = 'candle'; }
    coming = c;
    glide(() => {
      from.style.viewTransitionName = '';
      if (coming !== c) return;                // closed again, or changed, before it had opened
      coming = null;
    const big = document.createElement('div'), room = innerWidth > 896 ? 440 : 190;
    big.className = c.li.className.replace('gone', ''); big.style.cssText = `--h:${c.h};--w:${c.w};--burn:1;--evening:0;--cm:${room / Math.max(+c.h, 13)}px`;
    big.append($('.drawing', c.li).cloneNode(true)); $('.drawing', big).style.height = 'auto'; $('.drawing', big).style.viewTransitionName = 'candle'; $('.drawing', big).style.clipPath = 'none';
    $('#close-up').replaceChildren(big);
    $('#sheet-title').textContent = c.name; $('#sheet-line').textContent = c.line; $('#sheet-scent').textContent = c.scent;
    $('#sheet-size').textContent = `${c.h} cm tall, ${c.w} cm across`; $('#sheet-burn').textContent = `${c.burn} hours${c.pieces > 1 ? ' each' : ''}`;
    $('#dyes').hidden = !c.dyed; $$('input[name=dye]').forEach(r => { r.checked = r.value === c.wax; });
    $('#sheet-add').textContent = `Put ${c.pieces === 1 ? 'one' : c.pieces === 2 ? 'a pair' : WORDS[c.pieces] || 'ten'} in my box, ${rupees(c.price)}`;
    const next = shelf[(shelf.indexOf(c) + 1) % shelf.length]; $('#sheet-next').textContent = 'Next: ' + next.name.toLowerCase(); $('#sheet-next').href = '#candle/' + next.id;
    dress(c.wax);
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0; $('#sheet-title').focus({ preventScroll: true });
    });
  }
  $$('input[name=dye]').forEach(r => r.addEventListener('change', () => dress(r.value)));
  function shut() {
    coming = null;
    const shown = $('.drawing', sheet); if (shown) shown.style.viewTransitionName = '';
    if (/^#candle\//.test(location.hash)) history.replaceState(null, '', location.href.split('#')[0]);
    if (sheet.open) sheet.close();
    opener?.focus({ preventScroll: true });
  }
  $('#sheet-close').addEventListener('click', shut);
  sheet.addEventListener('click', e => { if (e.target === sheet) shut(); });
  sheet.addEventListener('cancel', e => { e.preventDefault(); shut(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && (coming || sheet.open)) { e.preventDefault(); shut(); } });
  // Some browsers shut it themselves, without asking first. Tidy up after them.
  sheet.addEventListener('close', () => { if (!sheet.open && !coming && near && location.hash === '#candle/' + near.id) shut(); });
  $('#sheet-add').addEventListener('click', () => { put(near.dyed ? { id: near.id, wax: dye } : { id: near.id }); opener = null; shut(); $('#box').scrollIntoView({ block: 'center' }); $('#box').focus({ preventScroll: true }); });
  addEventListener('hashchange', () => { if (!visit()) look(); });

  // ---------- Things you earn ----------
  $('#take').addEventListener('click', () => {
    if (Rack.mode === 'slow') { if (!Rack.slow.done || notebook.get('slowTaken')) return; notebook.set('slowTaken', true); put({ id: 'slow', look: Rack.finished().look }); }
    else put({ id: 'pair', look: Rack.finished().look });
    $('#box').scrollIntoView({ block: 'center' }); $('#box').focus({ preventScroll: true });
  });
  document.addEventListener('all-seven', () => { if (notebook.get('setTaken')) return; notebook.set('setTaken', true); put({ id: 'animals' }); });

  // ---------- Hello again, and goodnight ----------
  function hello() {
    const { dips, ready } = Rack.slow, link = $('#to-dip');
    link.textContent = dips && ready ? `Dip ${dips + 1} is ready` : 'Dip your own';
  }
  hello(); document.addEventListener('slow', hello);
  const open = shopStatus(new Date()); $('#status').textContent = open.text; $('#open-now').textContent = open.text + '.';
  const bed = $('#bedtime');
  bed.addEventListener('click', () => room.light(!room.lit));
  const night = () => { bed.textContent = room.lit ? 'Blow it out' : 'Light it again'; $('#night-says').textContent = room.lit ? '' : `Goodnight. Tomorrow’s pot is ${WAXES[potOn(TODAY + 1)]}, and there’s ${ANIMALS[(WEEKDAY + 1) % 7].a} in the matchbox.`; };
  document.addEventListener('light', night);

  // The drawings can wait until the first screen is up.
  requestAnimationFrame(() => setTimeout(() => {
    for (const c of shelf) if (c.li.classList.contains('taper')) $$('.stick', c.li).forEach(s => Wax.portrait(s, Wax.whole(c.wax), 56));
    show(); if (!visit()) look();
    new ResizeObserver(() => lay()).observe($('.drawer'));
  }));
  // Keep a copy of the shop on this device, so it opens at once and without internet.
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && location.hostname !== 'localhost') {
    addEventListener('load', () => setTimeout(async () => {
      try { await navigator.serviceWorker.register('sw.js'); (await navigator.serviceWorker.ready).active.postMessage('restock'); } catch { /* it still works online */ }
    }, 1200));
  }
  // If another tab changes the box, follow it.
  addEventListener('storage', e => {
    if (e.key !== 'forty-dips') return;
    notebook.read(); box = readBox(); before = null; guess = false;
    if (notebook.get('evening') >= 1 && notebook.get('evening') <= 14) { evening.value = notebook.get('evening'); burn(); }
    show(); document.dispatchEvent(new Event('synced')); hello();
  });
  // Everything still works when a browser refuses to remember. It only needs saying.
  document.addEventListener('forgetful', () => { $('#box-note').textContent = 'This browser won’t let us remember things, so your box will be empty next time.'; }, { once: true });
  if (forgot) document.dispatchEvent(new Event('forgetful'));
})();
