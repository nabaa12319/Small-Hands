# Small Hands

Child labour by country, drawn in p5.js. M.Des – Design using Algorithm.

**Child view.** One child, ten seconds of their time. Play moves freely (noise): the head lifts, the hand waves, the toy is held up. Work repeats one small movement (oscillator): the head bows, the hand scrubs, the toy is put down and loses its colour. The share of the loop spent working is the share of children (5–17) in child labour in that country.

**Map view.** One hundred pieces of childhood on the country. Where children work, the piece lifts off and only an empty cut-out stays. The camera angle drifts slowly.

- **Girls** – bows, a shoe, a doll's face (from the visual language of *Untold stories*)
- **Boys** – cars of different kinds
- **Boy ⇄ Girl** – one child who turns from boy to girl every loop; only the paper symbol changes

Move the mouse to bring up the numbers. ← → for the next country.

## Files

| File | |
|---|---|
| `index.html` | page, layout, fonts (Josefin Sans), p5.js 1.11.1 |
| `sketch.js` | the drawing; parameters at the top (`LOOP`, `WORK_HZ`, `BOIL`, `WOBBLE`, `REVEAL_PX`) |
| `data.json` | UNICEF child labour figures, 203 countries |
| `geo.json` | country outlines, Natural Earth 1:50m, simplified |

Open `index.html` through a local server (or upload all four files to the p5.js editor).

## Data

UNICEF global databases, June 2026 (DHS, MICS, LFS and other national surveys). Borders: Natural Earth (public domain).
