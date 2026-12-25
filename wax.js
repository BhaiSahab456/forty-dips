// ---------- Wax: what a dipped candle looks like ----------

const Wax = (() => {
  const ROWS = 100, FULL = 40;               // a candle is remembered as 100 slices, and finished at forty dips
  const style = getComputedStyle(document.documentElement);
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const POT = Object.fromEntries(Object.keys(WAXES).map(w => [w, hex(style.getPropertyValue('--' + w).trim())]));
  const INK = [46, 7, 17], CREAM = [255, 241, 208];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const css = c => `rgb(${c.join(' ')})`;

  const bare = () => ({ coats: Array(ROWS).fill(0), colour: Array(ROWS).fill(null), dips: 0, waxes: [] });
  const coatRow = (pair, i, c) => { pair.coats[i]++; pair.colour[i] = pair.colour[i] ? mix(pair.colour[i], c, .9) : c; };
  const coat = (pair, wax, from = 0) => { for (let i = Math.max(0, Math.round(from * ROWS)); i < ROWS; i++) coatRow(pair, i, POT[wax]); };
  const whole = wax => { const p = bare(); p.coats.fill(FULL); p.colour.fill(POT[wax]); return p; };

  // The first coats show the most, so even a young pair looks like something. Wax runs down, so the foot is fatter.
  const half = (pair, i) => Math.pow(Math.min(1.1, pair.coats[i] / FULL), .55) * (.5 + .5 * Math.pow(i / (ROWS - 1), .55));

  // Flat tones only: the wax, a lit edge and a shaded edge.
  function draw(ctx, pair, cx, top, length, width) {
    const h = length / ROWS, foot = width * .42, steps = Math.max(40, Math.round(length));
    const at = y => {
      const f = Math.min(ROWS - 1, Math.max(0, y / h - .5)), i = Math.floor(f), j = Math.min(ROWS - 1, i + 1);
      let w = (half(pair, i) + (half(pair, j) - half(pair, i)) * (f - i)) * width / 2;
      if (y < width * .3) w *= .35 + .65 * Math.sin(y / (width * .3) * Math.PI / 2);
      if (y > length - foot) w *= Math.sqrt(Math.max(0, 1 - Math.pow((y - length + foot) / foot, 2.4)));
      return w;
    };
    const strip = (from, to, tint, much) => {
      const path = new Path2D();
      for (let s = 0; s <= steps; s++) { const y = s / steps * length; path.lineTo(cx + at(y) * from, top + y); }
      for (let s = steps; s >= 0; s--) { const y = s / steps * length; path.lineTo(cx + at(y) * to, top + y); }
      ctx.save(); ctx.clip(path);
      pair.colour.forEach((c, i) => { if (c) { ctx.fillStyle = css(tint ? mix(c, tint, much) : c); ctx.fillRect(cx - width, top + i * h, width * 2, h + .7); } });
      ctx.restore();
    };
    strip(-1, 1); strip(.44, 1, INK, .28); strip(-.62, -.4, CREAM, .5);
  }

  // Swap a plain drawn candle for a properly dipped one.
  function portrait(stick, pair, px) {
    const at = getComputedStyle(stick), c = document.createElement('canvas');
    c.width = px; c.height = Math.round(px * at.getPropertyValue('--h') / at.getPropertyValue('--w'));
    draw(c.getContext('2d'), pair, px / 2, 0, c.height, px * .98);
    $('.wax', stick).replaceChildren(c);
  }
  // A pair boiled down to 25 slices of three hex digits, small enough to go in a link.
  const pack = pair => pair.colour.filter((_, i) => i % 4 === 0).map(c => (c || POT.beeswax).map(v => Math.round(v / 17).toString(16)).join('')).join('');
  const unpack = text => { const p = whole('beeswax'); p.colour = p.colour.map((_, i) => [0, 1, 2].map(k => parseInt(text[(i >> 2) * 3 + k], 16) * 17)); return p; };

  return { ROWS, FULL, POT, INK, CREAM, mix, css, bare, coat, coatRow, whole, draw, portrait, pack, unpack };
})();
