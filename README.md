# Forty Dips

A made-up candle shop, lit by one candle. **[Open the shop](https://bhaisahab456.github.io/forty-dips/)**

HTML, CSS and JavaScript. No frameworks, no build step, no tracking.

[![A candle on a green table throws a paper peacock's shadow on a red wall](preview.jpg)](https://bhaisahab456.github.io/forty-dips/)

## What you can do in it

- **Move the candle.** A paper animal's shadow grows and flickers on the wall. Cover the chalk shape to keep the animal.
- **Say how long your evening is.** The candles on the shelf burn down to match, so you can see which ones last.
- **Fill a box.** It adds up the price and the hours of light, and you can send it to a friend as a link.
- **Dip your own pair.** How deep you pull decides how far the colour climbs.
- **Come back tomorrow.** Each weekday has its own animal and the wax changes colour daily, so no day repeats for 35
  days. One dip a day finishes a pair in forty visits. Missing a day costs nothing.
- **Blow it out before you go to bed.** The whole page goes dark.

## Run it

Double-click `index.html`.

To try the offline copy as well, serve the folder and open http://127.0.0.1:8000. It is switched off on `localhost`,
so that changes show up straight away while you work.

```sh
python -m http.server 8000
```

## How it works

- **The shadow** is the paper animal drawn a second time, moved away from the flame and made bigger as the candle gets
  closer. It is a simplified version of the real geometry. The chalk shape always marks a shadow the candle can
  really throw.
- **A dipped candle** is stored as 100 slices, each with its own colour and number of coats. A dip adds one coat to
  every slice that went under. For a link, the pair is boiled down to 75 characters.
- **It starts in the dark on purpose.** On a slow connection you see an unlit room with every space already kept, and
  the candle is lit once the scripts arrive. If they never do, a plain readable page appears.
- **It opens without internet** after the first visit, from a copy kept on the device.
- **Everything has another way in.** Dragging also works by tapping or with the arrow keys, and people who ask their
  device for less motion get none.

| File | What it does |
|---|---|
| `index.html` | the page, its styles and the facts about each candle |
| `room.js` | the candle, the shadow and the lights |
| `wax.js`, `dip.js` | what a dipped candle looks like, and the dipping |
| `shop.js` | the shelf, the box and the close-ups |
| `days.js` | what changes each day, and what the page remembers |
| `sw.js` | the offline copy |

## Size and speed

A first visit is about 55 KB. On an emulated slow phone (1.6 Mbit/s, 150 ms delay, processor slowed 4 times) the words
appear in about 0.6 seconds and everything has loaded in about 1.2.

## Limits to know about

- The shop is invented. Nothing can be bought, and the box says so.
- Your box, animals and candles are kept in your browser only. Clearing its data loses them.
- It has been checked in Chrome. It has not been tested in Safari or Firefox.

## How it was made

I set the goals, turned down the first version and decided what shipped. The code was written with
[Claude Code](https://claude.com/claude-code).

The lettering is [Shrikhand](https://fonts.google.com/specimen/Shrikhand) and
[Hind](https://fonts.google.com/specimen/Hind), both under the [Open Font License](fonts/LICENSE.txt). The safety
distances follow the [National Candle Association](https://candles.org/fire-safety-candles/).
