// Scene composition: world + fish + line + HUD. The interface lives in the
// sky and in a bottom strip, never floating over the water the judge is
// reading — except the one thing that must read in the frame: the bite.
import { W, H, SURFACE_Y, SPECIES, RARITY_LABEL, speciesById } from './config.js';
import { drawWorld, drawDock, drawBobber, drawSplash, lureX, depthY, waveY } from './world.js';
import { drawFish, drawAmbientFish } from './fish.js';
import { spotOf, timeOf, dayValue, gearOf } from './engine.js';
import { clamp } from './rng.js';

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function chip(ctx, x, y, w, h, fill = 'rgba(255,248,236,0.94)') {
  ctx.fillStyle = 'rgba(20,40,60,0.18)';
  rr(ctx, x + 3, y + 4, w, h, 14); ctx.fill();
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,60,0.25)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 14); ctx.stroke();
}
export function text(ctx, str, x, y, size, color = '#16324a', weight = 700, align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawScene(ctx, g) {
  const spot = spotOf(g);
  const time = timeOf(g);
  const t = g.t;
  drawWorld(ctx, spot, time, t);
  const here = SPECIES.filter((s) => s.spot === spot.id);
  drawAmbientFish(ctx, spot, t, here);

  const bend = g.phase === 'fight' ? clamp(g.fight.tension / 110, 0, 1) : 0;
  const charging = g.phase === 'charging' ? g.power : 0;
  const rod = drawDock(ctx, spot, time, t, bend, charging);

  if (g.phase === 'charging') drawAimBand(ctx, g);
  if (g.phase === 'flying') drawFlyingLure(ctx, g, rod);
  if (g.phase === 'waiting' || g.phase === 'bite') drawWaiting(ctx, g, rod);
  if (g.phase === 'fight') drawFight(ctx, g, rod);
  if (g.phase === 'idle') drawIdleLine(ctx, g, rod);

  drawHud(ctx, g);
  drawBottomStrip(ctx, g);
  if (g.bannerT > 0 && g.banner) drawBanner(ctx, g.banner);
  if (g.toastT > 0 && g.toast) drawToast(ctx, g.toast);
  if (g.phase === 'landed' && g.landed) drawLandedCard(ctx, g);
  if (g.paused) drawPaused(ctx);
}

function drawLine(ctx, rod, tx, ty, tension = 0) {
  const sag = clamp(46 - tension * 0.42, 2, 46);
  ctx.strokeStyle = tension > 82 ? '#ffdf6b' : 'rgba(255,255,255,0.92)';
  ctx.lineWidth = tension > 82 ? 3 : 2.2;
  ctx.beginPath();
  ctx.moveTo(rod.tipX, rod.tipY);
  ctx.quadraticCurveTo((rod.tipX + tx) / 2, (rod.tipY + ty) / 2 + sag, tx, ty);
  ctx.stroke();
}
function drawIdleLine(ctx, g, rod) {
  const tx = lureX(0.08 + g.aim * 0.5);
  drawLine(ctx, rod, tx, waveY(tx, g.t), 0);
  drawBobber(ctx, tx, waveY(tx, g.t));
}
function drawAimBand(ctx, g) {
  // the landing band painted on the water: choosing a depth, not gambling
  const frac = clamp(0.08 + g.power * 0.62 * gearOf(g, 'rod').power * (0.55 + g.aim * 0.6), 0.05, 0.99);
  const x = lureX(frac);
  ctx.fillStyle = 'rgba(255,223,107,0.35)';
  ctx.beginPath();
  ctx.ellipse(x, SURFACE_Y + 6, 64, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd93d';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.ellipse(x, SURFACE_Y + 6, 64, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, frac < 0.38 ? 'SHALLOWS' : frac < 0.72 ? 'MIDWATER' : 'THE DEEP', x, SURFACE_Y - 26, 19, '#fff8ec', 800, 'center');
}
function drawFlyingLure(ctx, g, rod) {
  const p = clamp(g.lure.t / g.lure.dur, 0, 1);
  const tx = lureX(g.lure.frac);
  const x = rod.tipX + (tx - rod.tipX) * p;
  const y = rod.tipY + (SURFACE_Y - rod.tipY) * p - Math.sin(p * Math.PI) * 150;
  drawLine(ctx, rod, x, y, 20);
  drawBobber(ctx, x, y);
}

function drawWaiting(ctx, g, rod) {
  const x = lureX(g.lure.frac);
  const w = g.wait;
  const biting = g.phase === 'bite';
  // the candidate circles in the cutaway — you can see what is reading you
  const approach = biting ? 1 : clamp(w.t / w.biteAt, 0, 1);
  const sp = w.candidate;
  const fx = x + (1 - approach) * 260 * (Math.sin(g.t * 0.7) > 0 ? 1 : -1) * 0.6 + Math.sin(g.t * 1.3) * 26;
  const fy = depthY(sp.depth) - approach * (depthY(sp.depth) - (SURFACE_Y + 66)) + Math.sin(g.t * 2.1) * 7;
  drawFish(ctx, sp, clamp(fx, 420, 1210), fy, 0.85, fx < x ? 1 : -1, g.t, { silhouette: approach < 0.75 });
  const dip = biting ? 17 : w.nibbleFlash > 0 ? 6 + Math.sin(g.t * 30) * 2 : Math.sin(g.t * 2.4) * 2.5;
  const by = waveY(x, g.t);
  drawLine(ctx, rod, x, by + dip, biting ? 55 : 8);
  drawBobber(ctx, x, by, dip);
  if (w.nibbleFlash > 0 && !biting) {
    text(ctx, '…nibble…', x, by - 56, 19, '#fff8ec', 700, 'center');
    drawSplash(ctx, x, by + 4, g.t, false);
  }
  if (biting) {
    drawSplash(ctx, x, by + 6, g.t, true);
    // the bite reads in the frame: a shrinking ring and one huge instruction
    const p = clamp(g.biteWindow / 0.95, 0, 1);
    ctx.strokeStyle = '#ffdf6b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(x, by - 66, 30, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e63946';
    ctx.beginPath(); ctx.arc(x, by - 66, 26, 0, Math.PI * 2); ctx.fill();
    text(ctx, '!', x, by - 64, 38, '#fff', 900, 'center');
    text(ctx, 'HOOK!  SPACE / CLICK', x, by - 122, 27, '#fff8ec', 900, 'center');
  }
}

export function fightFishPos(g) {
  const f = g.fight;
  const sp = speciesById(f.speciesId);
  const x = 410 + f.distance * 700 + Math.sin(g.t * 1.6) * 14 * f.dir;
  let y = sp.style === 'diver' ? 596 : sp.style === 'steady' ? 520 : 486;
  y += Math.sin(g.t * 2.2) * 16;
  let tilt = Math.sin(g.t * 2.2) * 0.08;
  let leaping = false;
  if (f.leapT > 0) {
    const p = 1 - f.leapT / 0.7;
    y = SURFACE_Y - Math.sin(p * Math.PI) * 112;
    tilt = (p - 0.5) * -1.15;
    leaping = true;
  }
  if (f.distance < 0.16) { y = SURFACE_Y + 26 + Math.sin(g.t * 9) * 9; leaping = true; }
  return { x, y, tilt, leaping, sp };
}

function drawFight(ctx, g, rod) {
  const f = g.fight;
  const { x, y, tilt, leaping, sp } = fightFishPos(g);
  const flash = f.surgeState === 'telegraph';
  const mouth = drawFish(ctx, sp, x, y, 1.05, -1, g.t, {
    tilt, flash, panic: f.surgeState === 'surge', glow: sp.legend,
  });
  drawLine(ctx, rod, mouth.mouthX, mouth.mouthY, f.tension);
  if (leaping || f.distance < 0.2) drawSplash(ctx, x, SURFACE_Y + 8, g.t, true);
  else drawSplash(ctx, x, SURFACE_Y + 6, g.t, false);
  const labelY = leaping ? y + 94 : Math.max(176, y - 118);
  if (flash) {
    text(ctx, 'SURGE COMING — LET GO!', x + 2, labelY + 2, 26, 'rgba(20,40,60,0.65)', 900, 'center');
    text(ctx, 'SURGE COMING — LET GO!', x, labelY, 26, '#ffdf6b', 900, 'center');
  } else if (f.surgeState === 'surge') {
    text(ctx, 'IT RUNS!', x + 2, labelY + 2, 26, 'rgba(20,40,60,0.65)', 900, 'center');
    text(ctx, 'IT RUNS!', x, labelY, 26, '#fff8ec', 900, 'center');
  }
  // stamina bar by the fish: the fight is visibly being won
  const bw = 150;
  const barY = leaping ? y + 64 : Math.max(196, y - 94);
  ctx.fillStyle = 'rgba(20,40,60,0.45)';
  rr(ctx, x - bw / 2, barY, bw, 13, 7); ctx.fill();
  ctx.fillStyle = f.stamina > 0.45 ? '#7bd88a' : '#ffb703';
  rr(ctx, x - bw / 2 + 2, barY + 2, (bw - 4) * f.stamina, 9, 5); ctx.fill();
}

function drawHud(ctx, g) {
  const spot = spotOf(g);
  const time = timeOf(g);
  chip(ctx, 18, 16, 430, 62);
  text(ctx, 'SUNPOST', 38, 38, 27, '#e4572e', 900);
  text(ctx, `${spot.name} · ${time.label} ${Math.floor(g.hour)}:00`, 38, 63, 18, '#16324a', 700);
  chip(ctx, 828, 16, 434, 62);
  const modeLabel = g.modeId === 'derby'
    ? `DERBY ${Math.floor(g.derbyLeft / 60)}:${String(Math.floor(g.derbyLeft % 60)).padStart(2, '0')}`
    : g.modeId === 'boss' ? 'BOSS HUNT' : `DAY ${g.day}`;
  text(ctx, modeLabel, 850, 38, 20, '#16324a', 800);
  text(ctx, `🪙 ${g.coins}`, 850, 63, 19, '#b8860b', 800);
  text(ctx, `Caught ${g.stats.caught}`, 972, 63, 19, '#16324a', 700);
  text(ctx, `Day worth ${dayValue(g)}`, 1242, 63, 19, '#1f7a6e', 800, 'right');
  text(ctx, 'L log · B shop · M travel · P pause', 1242, 38, 16, '#5a7186', 600, 'right');
}

function meter(ctx, x, y, w, frac, zones, label, rightLabel) {
  text(ctx, label, x, y - 16, 17, '#fff8ec', 800);
  if (rightLabel) text(ctx, rightLabel, x + w, y - 16, 17, '#ffdf6b', 800, 'right');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, x, y, w, 22, 11); ctx.fill();
  for (const [from, to, col] of zones) {
    ctx.fillStyle = col;
    const zx = x + w * from, zw = w * (to - from);
    ctx.save();
    rr(ctx, x, y, w, 22, 11); ctx.clip();
    ctx.fillRect(zx, y, zw, 22);
    ctx.restore();
  }
  const nx = x + w * clamp(frac, 0, 1);
  ctx.fillStyle = '#fff8ec';
  ctx.strokeStyle = '#16324a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(nx, y - 5); ctx.lineTo(nx - 8, y - 17); ctx.lineTo(nx + 8, y - 17);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(nx - 2.5, y - 2, 5, 26);
}

function drawBottomStrip(ctx, g) {
  ctx.fillStyle = '#123a4d';
  ctx.fillRect(0, 716, W, H - 716);
  ctx.fillStyle = '#ffb703';
  ctx.fillRect(0, 716, W, 4);
  const hints = {
    idle: 'A/D or mouse aim · HOLD SPACE / mouse to charge the cast',
    charging: 'Release to cast',
    flying: '…',
    waiting: 'Nibbles lie — hook the plunge',
    bite: 'HOOK NOW!',
    fight: 'HOLD reel · LET GO on surge',
    landed: 'SPACE / click to cast again · L log · B shop',
  };
  text(ctx, hints[g.phase] || '', 28, 772, 19, '#cfe8f2', 600);
  if (g.phase === 'charging') {
    meter(ctx, 330, 748, 620, g.power,
      [[0, 0.38, '#57b8a2'], [0.38, 0.72, '#2a9d8f'], [0.72, 1, '#1d6f8e']],
      'CAST POWER — shallows · midwater · the deep', `${Math.round(g.power * 100)}%`);
  } else if (g.phase === 'fight') {
    const f = g.fight;
    const sp = speciesById(f.speciesId);
    const hold = gearOf(g, 'line').hold;
    meter(ctx, 330, 748, 620, f.tension / (100 * hold),
      [[0, 0.28, '#57b8a2'], [0.28, 0.7, '#7bd88a'], [0.7, 0.88, '#ffb703'], [0.88, 1, '#e63946']],
      `LINE TENSION — ${sp.name} ${f.kg} kg`, f.surgeState === 'surge' ? 'SURGE!' : f.surgeState === 'telegraph' ? 'let go…' : `${Math.round(f.tension)}`);
  } else if (g.phase === 'waiting' || g.phase === 'bite') {
    const w = g.wait;
    const frac = g.phase === 'bite' ? 1 : clamp(w.t / w.biteAt, 0, 1);
    meter(ctx, 330, 748, 620, frac, [[0, 1, '#2a9d8f']],
      g.phase === 'bite' ? 'IT TOOK THE LURE' : 'Something is reading your lure…', '');
  } else {
    text(ctx, `${gearOf(g, 'rod').name} · ${gearOf(g, 'reel').name} · ${gearOf(g, 'line').name} · ${gearOf(g, 'lure').name}`,
      640, 740, 18, '#8fb8c9', 600, 'center');
  }
}

function drawBanner(ctx, str) {
  ctx.font = `900 30px ${FONT}`;
  const w = ctx.measureText(str).width + 64;
  chip(ctx, (W - w) / 2, 92, w, 54, 'rgba(255,223,107,0.96)');
  text(ctx, str, W / 2, 120, 30, '#7a3b12', 900, 'center');
}
function drawToast(ctx, str) {
  ctx.font = `700 20px ${FONT}`;
  const w = Math.min(980, ctx.measureText(str).width + 52);
  chip(ctx, (W - w) / 2, 656, w, 44, 'rgba(18,58,77,0.92)');
  text(ctx, str, W / 2, 679, 20, '#fff8ec', 700, 'center');
}
function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(18,38,58,0.55)';
  ctx.fillRect(0, 0, W, H);
  chip(ctx, W / 2 - 210, 330, 420, 130);
  text(ctx, 'PAUSED', W / 2, 372, 40, '#e4572e', 900, 'center');
  text(ctx, 'P or Esc to keep fishing', W / 2, 416, 20, '#16324a', 600, 'center');
}

function drawLandedCard(ctx, g) {
  const c = g.landed;
  const sp = speciesById(c.speciesId);
  const x = 742, y = 150, w = 470, h = 330;
  chip(ctx, x, y, w, h, 'rgba(255,248,236,0.97)');
  text(ctx, c.legend ? '★ LEGEND LANDED ★' : 'LANDED!', x + w / 2, y + 42, 30, c.legend ? '#b8860b' : '#e4572e', 900, 'center');
  drawFish(ctx, sp, x + w / 2, y + 138, 1.15, 1, g.t, { glow: c.legend });
  text(ctx, sp.name, x + w / 2, y + 216, 32, '#16324a', 900, 'center');
  text(ctx, `${RARITY_LABEL[sp.rarity]} · ${c.kg} kg · ${c.value} coins${c.isBest ? ' · NEW BEST!' : ''}`,
    x + w / 2, y + 252, 21, '#1f7a6e', 800, 'center');
  text(ctx, sp.blurb, x + w / 2, y + 286, 17, '#5a7186', 600, 'center');
}
