// Screens and panels: the travel board (six waters as postcards), the catch
// log that shows what the day was worth, and the tackle shop where gear
// visibly changes the cast. Layout rects are exported so mouse and drawing
// can never disagree about where a button is.
import { W, H, SPOTS, SPECIES, TIMES, MODES, GEAR, GEAR_KINDS, QUESTS, RARITY_LABEL, speciesById } from './config.js';
import { chip, rr, text } from './render.js';
import { drawFish } from './fish.js';
import { dayValue, questProgress } from './engine.js';

export function selectRects() {
  const spots = SPOTS.map((_, i) => ({ x: 44 + (i % 3) * 408, y: 196 + Math.floor(i / 3) * 196, w: 384, h: 178 }));
  const times = TIMES.map((_, i) => ({ x: 44 + i * 196, y: 604, w: 180, h: 52 }));
  const modes = MODES.map((_, i) => ({ x: 692 + i * 184, y: 140, w: 172, h: 42 }));
  return { spots, times, modes, start: { x: 856, y: 604, w: 380, h: 52 } };
}

function postcard(ctx, spot, r, selected, t) {
  ctx.save();
  rr(ctx, r.x, r.y, r.w, r.h, 16);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, r.y, 0, r.y + r.h * 0.55);
  sky.addColorStop(0, spot.sky[1]);
  sky.addColorStop(1, spot.sky[0]);
  ctx.fillStyle = sky;
  ctx.fillRect(r.x, r.y, r.w, r.h * 0.55);
  const wat = ctx.createLinearGradient(0, r.y + r.h * 0.55, 0, r.y + r.h);
  wat.addColorStop(0, spot.water[0]);
  wat.addColorStop(1, spot.water[1]);
  ctx.fillStyle = wat;
  ctx.fillRect(r.x, r.y + r.h * 0.55, r.w, r.h * 0.45);
  ctx.fillStyle = spot.hill;
  ctx.beginPath();
  ctx.moveTo(r.x, r.y + r.h * 0.55);
  ctx.quadraticCurveTo(r.x + r.w * 0.3, r.y + r.h * 0.3, r.x + r.w * 0.62, r.y + r.h * 0.55);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = spot.kind === 'pier' ? '#f7f3d8' : '#ffdf6b';
  ctx.beginPath(); ctx.arc(r.x + r.w - 52, r.y + 40, 22, 0, Math.PI * 2); ctx.fill();
  const legend = SPECIES.find((s) => s.spot === spot.id && s.legend);
  drawFish(ctx, legend, r.x + r.w * 0.58, r.y + r.h * 0.78, 0.62, -1, t, {});
  ctx.restore();
  ctx.strokeStyle = selected ? '#ffb703' : 'rgba(20,40,60,0.3)';
  ctx.lineWidth = selected ? 6 : 2;
  rr(ctx, r.x, r.y, r.w, r.h, 16); ctx.stroke();
  // name plate
  ctx.fillStyle = 'rgba(255,248,236,0.95)';
  rr(ctx, r.x + 12, r.y + 12, 208, 58, 10); ctx.fill();
  text(ctx, spot.name, r.x + 26, r.y + 32, 23, '#16324a', 900);
  text(ctx, `★ ${legend.name.replace('The ', '')}`, r.x + 26, r.y + 56, 15, '#b8860b', 700);
  if (selected) {
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.arc(r.x + r.w - 26, r.y + r.h - 26, 17, 0, Math.PI * 2); ctx.fill();
    text(ctx, '✓', r.x + r.w - 26, r.y + r.h - 25, 22, '#7a3b12', 900, 'center');
  }
}

export function drawSelect(ctx, g) {
  const spot = SPOTS[g.selSpot];
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#ffe9c4');
  grad.addColorStop(0.55, '#bdefff');
  grad.addColorStop(1, '#4fd8e8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'SUNPOST', 44, 66, 64, '#e4572e', 900);
  text(ctx, '6 waters · 18 species · 6 legends · 3 modes', 46, 118, 24, '#16324a', 700);
  text(ctx, `🪙 ${g.coins}   Caught ${g.stats.caught}   Day worth ${dayValue(g)}`, 1236, 66, 22, '#16324a', 800, 'right');
  text(ctx, 'Read the bite, ride the surge.', 1236, 118, 19, '#3d5a73', 600, 'right');
  const rects = selectRects();
  SPOTS.forEach((s, i) => postcard(ctx, s, rects.spots[i], i === g.selSpot, g.t));
  // hour row
  TIMES.forEach((tm, i) => {
    const r = rects.times[i];
    chip(ctx, r.x, r.y, r.w, r.h, i === g.selTime ? 'rgba(255,223,107,0.97)' : 'rgba(255,248,236,0.92)');
    text(ctx, `${tm.id === 'night' ? '☾' : '☀'} ${tm.label}`, r.x + r.w / 2, r.y + 27, 22, '#16324a', 800, 'center');
  });
  MODES.forEach((m, i) => {
    const r = rects.modes[i];
    chip(ctx, r.x, r.y, r.w, r.h, i === g.selMode ? 'rgba(255,223,107,0.97)' : 'rgba(255,248,236,0.92)');
    text(ctx, m.name, r.x + r.w / 2, r.y + 22, 19, '#16324a', 800, 'center');
  });
  const start = rects.start;
  ctx.fillStyle = '#e4572e';
  rr(ctx, start.x, start.y, start.w, start.h, 16); ctx.fill();
  text(ctx, `CAST OFF — ${MODES[g.selMode].name} →`, start.x + start.w / 2, start.y + 27, 25, '#fff8ec', 900, 'center');
  text(ctx, spot.blurb, 44, 692, 20, '#16324a', 700);
  text(ctx, `Legend here: ${SPECIES.find((s) => s.spot === spot.id && s.legend).name} — ${spot.legendHour}, ${spot.legendDepth}.   Q/E mode · ←/→ water · ↑/↓ hour · Enter cast off`,
    44, 726, 18, '#3d5a73', 600);
  text(ctx, MODES[g.selMode].blurb, 44, 756, 18, '#3d5a73', 600);
}

// ---- catch log: what the day was worth, species by species -----------------
export function drawLog(ctx, g) {
  dim(ctx);
  const x = 150, y = 60, w = 980, h = 640;
  chip(ctx, x, y, w, h, 'rgba(255,248,236,0.98)');
  text(ctx, 'CATCH LOG', x + 36, y + 44, 36, '#e4572e', 900);
  text(ctx, `Day ${g.day} worth ${dayValue(g)} coins · ${g.stats.caught} landed · 🪙 ${g.coins} in pocket`,
    x + w - 36, y + 44, 21, '#1f7a6e', 800, 'right');
  // recent catches, newest first
  text(ctx, 'Latest catches', x + 36, y + 92, 20, '#16324a', 800);
  const recent = [...g.catches].slice(-8).reverse();
  if (recent.length === 0) text(ctx, 'Nothing yet — the water is waiting.', x + 36, y + 128, 19, '#5a7186', 600);
  recent.forEach((c, i) => {
    const sp = speciesById(c.speciesId);
    const ry = y + 128 + i * 40;
    drawFish(ctx, sp, x + 78, ry, 0.4 / Math.pow(sp.size, 0.7), 1, g.t, {});
    text(ctx, sp.name, x + 140, ry, 20, '#16324a', 700);
    text(ctx, `${RARITY_LABEL[sp.rarity]} ${c.kg}kg`, x + 322, ry, 16, '#5a7186', 600);
    text(ctx, `${c.value} 🪙`, x + 512, ry, 19, '#b8860b', 800, 'right');
  });
  // quests
  const qy = y + 128 + 8 * 40 + 18;
  text(ctx, 'Day quests', x + 36, qy, 20, '#16324a', 800);
  QUESTS.forEach((q, i) => {
    const done = g.questsDone.includes(q.id);
    text(ctx, `${done ? '✓' : '○'} ${q.label}  (${questProgress(g, q)}/${q.goal})  +${q.reward} 🪙`,
      x + 36, qy + 34 + i * 30, 18, done ? '#1f7a6e' : '#5a7186', 700);
  });
  // species album: silhouettes until caught, best weight once known
  const ax = x + 520;
  text(ctx, 'Species album', ax, y + 92, 20, '#16324a', 800);
  SPECIES.forEach((sp, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const cx = ax + col * 150, cy = y + 136 + row * 78;
    const known = g.best[sp.id];
    drawFish(ctx, sp, cx + 62, cy, 0.58 / Math.pow(sp.size, 0.7), 1, g.t, known ? {} : { silhouette: true });
    text(ctx, known ? sp.name.replace('The ', '') : '???', cx + 62, cy + 30, 14.5, known ? '#16324a' : '#8aa0b4', 700, 'center');
    if (known) text(ctx, `best ${known} kg`, cx + 62, cy + 48, 13, '#b8860b', 700, 'center');
  });
  text(ctx, 'L / Esc to close', x + w / 2, y + h - 26, 17, '#5a7186', 600, 'center');
}

// ---- tackle shop: gear that changes the cast, priced in landed fish --------
export function shopRects() {
  return GEAR_KINDS.map((kind, i) => ({ kind, x: 856, y: 190 + i * 112, w: 168, h: 52 }));
}
export function drawShop(ctx, g) {
  dim(ctx);
  const x = 150, y = 60, w = 980, h = 640;
  chip(ctx, x, y, w, h, 'rgba(255,248,236,0.98)');
  text(ctx, 'TACKLE SHOP', x + 36, y + 44, 36, '#e4572e', 900);
  text(ctx, `🪙 ${g.coins} · sell nothing, buy reach`, x + w - 36, y + 44, 21, '#b8860b', 800, 'right');
  const rects = shopRects();
  GEAR_KINDS.forEach((kind, i) => {
    const tiers = GEAR[kind];
    const eq = g.equipped[kind];
    const ry = y + 104 + i * 112;
    text(ctx, kind.toUpperCase(), x + 36, ry + 8, 17, '#5a7186', 800);
    text(ctx, tiers[eq].name, x + 36, ry + 40, 26, '#16324a', 900);
    text(ctx, tiers[eq].note, x + 36, ry + 70, 18, '#1f7a6e', 700);
    // tier pips
    tiers.forEach((tier, ti) => {
      const px = x + 400 + ti * 74;
      ctx.fillStyle = g.owned[kind][ti] ? (ti === eq ? '#ffb703' : '#7bd88a') : '#d8e2e8';
      rr(ctx, px, ry + 22, 62, 34, 9); ctx.fill();
      text(ctx, g.owned[kind][ti] ? (ti === eq ? 'EQUIP' : 'OWNED') : `${tier.price}🪙`,
        px + 31, ry + 40, 14.5, '#16324a', 800, 'center');
    });
    const next = tiers.findIndex((_, ti) => !g.owned[kind][ti]);
    const r = rects[i];
    if (next === -1) {
      chip(ctx, r.x, r.y, r.w, r.h, 'rgba(216,226,232,0.9)');
      text(ctx, 'BEST OWNED', r.x + r.w / 2, r.y + 27, 19, '#5a7186', 800, 'center');
    } else {
      const afford = g.coins >= tiers[next].price;
      ctx.fillStyle = afford ? '#e4572e' : '#b9c6d2';
      rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill();
      text(ctx, `BUY ${tiers[next].price} 🪙`, r.x + r.w / 2, r.y + 20, 20, '#fff8ec', 900, 'center');
      text(ctx, tiers[next].name, r.x + r.w / 2, r.y + 40, 14, '#fff8ec', 600, 'center');
    }
    text(ctx, `${i + 1}`, x + 372, ry + 40, 18, '#8aa0b4', 800, 'center');
  });
  text(ctx, 'Keys 1–4 or click BUY · better rods reach the deep, lines hold the surge, lures wake legends',
    x + w / 2, y + h - 52, 18, '#3d5a73', 600, 'center');
  text(ctx, 'B / Esc to close', x + w / 2, y + h - 24, 17, '#5a7186', 600, 'center');
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(18,38,58,0.45)';
  ctx.fillRect(0, 0, W, H);
}

export function drawDayEnd(ctx, g) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#2b3a6b');
  grad.addColorStop(0.6, '#57619e');
  grad.addColorStop(1, '#12294d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#f7f3d8';
  ctx.beginPath(); ctx.arc(1080, 110, 42, 0, Math.PI * 2); ctx.fill();
  chip(ctx, 290, 110, 700, 560, 'rgba(255,248,236,0.98)');
  text(ctx, g.modeId === 'derby' ? 'DERBY OVER' : `DAY ${g.day} DONE`, W / 2, 176, 44, '#e4572e', 900, 'center');
  text(ctx, `The day was worth ${dayValue(g)} coins`, W / 2, 232, 30, '#16324a', 900, 'center');
  text(ctx, `${g.stats.caught} fish landed · ${Object.keys(g.best).length}/18 species known · 🪙 ${g.coins} in pocket`,
    W / 2, 276, 21, '#3d5a73', 700, 'center');
  const top = [...g.catches].sort((a, b) => b.value - a.value).slice(0, 4);
  top.forEach((c, i) => {
    const sp = speciesById(c.speciesId);
    const ry = 336 + i * 62;
    drawFish(ctx, sp, 470, ry, 0.5, 1, g.t, {});
    text(ctx, `${sp.name} — ${c.kg} kg`, 560, ry, 23, '#16324a', 800);
    text(ctx, `${c.value} 🪙`, 900, ry, 23, '#b8860b', 800, 'right');
  });
  if (top.length === 0) text(ctx, 'An empty bucket and a good story about the one that got away.', W / 2, 360, 21, '#5a7186', 600, 'center');
  ctx.fillStyle = '#e4572e';
  rr(ctx, W / 2 - 190, 584, 380, 56, 16); ctx.fill();
  text(ctx, 'FISH ANOTHER DAY →', W / 2, 613, 25, '#fff8ec', 900, 'center');
}
export const dayEndRect = () => ({ x: W / 2 - 190, y: 584, w: 380, h: 56 });
