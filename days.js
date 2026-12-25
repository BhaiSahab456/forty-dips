// ---------- What day it is, what changes with it, and what the shop remembers ----------
// Nothing here needs updating by hand. Each list goes round and round.

const $ = (what, where = document) => where.querySelector(what);
const $$ = (what, where = document) => [...where.querySelectorAll(what)];
const STILL = matchMedia('(prefers-reduced-motion: reduce)');
const rupees = n => '₹' + n.toLocaleString('en-IN');

// Days are counted on the visitor's own calendar, so everything changes at their midnight.
const now = new Date();
const TODAY = Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
const WEEKDAY = (now.getDay() + 6) % 7;      // Monday is 0

const ANIMALS = [
  { id: 'elephant', a: 'an elephant', day: 'Monday' },
  { id: 'owl', a: 'an owl', day: 'Tuesday' },
  { id: 'fish', a: 'a fish', day: 'Wednesday' },
  { id: 'rabbit', a: 'a rabbit', day: 'Thursday' },
  { id: 'peacock', a: 'a peacock', day: 'Friday' },
  { id: 'tortoise', a: 'a tortoise', day: 'Saturday' },
  { id: 'moth', a: 'a moth', day: 'Sunday' },
];

const WAXES = { oxblood: 'oxblood', marigold: 'marigold', bottle: 'bottle green', powder: 'powder blue', beeswax: 'beeswax' };
const potOn = day => Object.keys(WAXES)[(day * 2) % 5];

// The shop's memory. It lives in this browser only and is never sent anywhere.
const notebook = (() => {
  let page = {};
  const read = () => {
    try { page = JSON.parse(localStorage.getItem('forty-dips')) || {}; } catch { page = {}; /* first visit, or storage is off */ }
    if (typeof page !== 'object' || Array.isArray(page)) page = {};
  };
  read();
  return {
    read,
    get: name => page[name],
    set(name, value) {
      page[name] = value;
      try { localStorage.setItem('forty-dips', JSON.stringify(page)); } catch { document.dispatchEvent(new Event('forgetful')); }
    },
  };
})();

// Change something with a short, smooth hand-over, where the browser can. Everywhere else it simply changes.
function glide(change) {
  if (!document.startViewTransition || STILL.matches || document.hidden) return change();
  document.documentElement.classList.add('gliding');
  const move = document.startViewTransition(change);
  move.ready.catch(() => { /* a newer change took over */ });
  move.finished.catch(() => {}).then(() => document.documentElement.classList.remove('gliding'));
}

// Open or closed, by the clock on Peg Lane.
const HOURS = { days: [4, 5, 6, 0], opens: 10, closes: 18, zone: 'Asia/Kolkata' };   // 0 is Sunday
function shopStatus(date) {
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], part = {};
  new Intl.DateTimeFormat('en-US', { timeZone: HOURS.zone, weekday: 'long', hour: 'numeric', hourCycle: 'h23' }).formatToParts(date).forEach(p => { part[p.type] = p.value; });
  const day = names.indexOf(part.weekday), hour = Number(part.hour);
  if (HOURS.days.includes(day) && hour >= HOURS.opens && hour < HOURS.closes) return { open: true, text: 'Open now, until 6 pm' };
  for (let i = hour < HOURS.opens ? 0 : 1; i < 8; i++) {
    if (HOURS.days.includes((day + i) % 7)) return { open: false, text: `Closed. Opens ${i === 0 ? 'today' : i === 1 ? 'tomorrow' : names[(day + i) % 7]} at 10 am` };
  }
}
