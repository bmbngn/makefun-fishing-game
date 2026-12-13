// SUNPOST engine: the whole game as pure state + step functions, no DOM and
// no canvas, so a node test can play thousands of casts and prove the fight
// is winnable by reading and losable by mashing. Rendering reads this state;
// input only ever calls press()/release()/update().
//
// The catch needs reading, in three tells:
//   1. the bobber nibbles (small dips) before the real bite (a plunge) —
//      hooking a nibble scares the fish;
//   2. the hooked fish telegraphs a SURGE (it turns and flashes) — reeling
//      through a surge spikes tension toward a snap, letting go rides it out;
//   3. tension has a sweet band: too slack and the fish wins line back,
//      too tight and the line parts. Gear widens every one of those margins.
import { SPOTS, SPECIES, GEAR, GEAR_KINDS, MODES, QUESTS, TIMES, spotById, speciesById, timeOfHour, depthOf } from './config.js';
import { makeRng, clamp } from './rng.js';

export const RARITY_WEIGHT = [0, 60, 24, 9, 3, 1.4];

export function createGame(seed = 7) {
  return {
    rng: makeRng(seed),
    screen: 'select', // select | play | dayend
    selSpot: 2, selTime: 1, selMode: 0,
    spotId: 'reef', modeId: 'free', hour: 12,
    coins: 40, spent: 0,
    owned: { rod: [true, false, false, false], reel: [true, false, false, false], line: [true, false, false, false], lure: [true, false, false, false] },
    equipped: { rod: 0, reel: 0, line: 0, lure: 0 },
    catches: [], // {speciesId, kg, value, spotId, hour}
    best: {}, // speciesId -> best kg
    questsDone: [],
    stats: { caught: 0, rareCaught: 0, earned: 0, waters: [] },
    phase: 'idle', // idle | charging | flying | waiting | bite | fight | landed
    aim: 0.62, // 0..1 across the water
    power: 0, powerDir: 1,
    lure: null, // {x, y, vx, vy, frac, depthId}
    wait: null, // {t, biteAt, nibbleAt[], candidate, approach}
    biteWindow: 0,
    fight: null,
    landed: null, // last catch card
    toast: '', toastT: 0,
    banner: '', bannerT: 0,
    panel: null, // log | shop | help
    paused: false,
    derbyLeft: 300,
    day: 1,
    t: 0,
    events: [],
    frozen: false,
  };
}

export const gearOf = (g, kind) => GEAR[kind][g.equipped[kind]];
export const spotOf = (g) => spotById(g.spotId);
export const timeOf = (g) => timeOfHour(g.hour);
export const dayValue = (g) => g.catches.reduce((s, c) => s + c.value, 0);

// Which fish can take a lure here, now, at this depth. Wrong hour or wrong
// depth does not empty the water, it thins it — except legends, which keep
// strict appointments: right water, right hour, right depth, or no legend.
export function speciesPool(g, spotId, timeId, depthId) {
  const charm = gearOf(g, 'lure').charm;
  const out = [];
  for (const sp of SPECIES) {
    if (sp.spot !== spotId) continue;
    const timeOk = sp.times.includes(timeId);
    const depthOk = sp.depth === depthId;
    if (sp.legend && (!timeOk || !depthOk)) continue;
    let w = RARITY_WEIGHT[sp.rarity];
    w *= timeOk ? 2.2 : 0.3;
    w *= depthOk ? 2.2 : 0.35;
    if (sp.rarity >= 3) w *= charm;
    if (sp.legend && g.modeId === 'boss') w *= 9;
    out.push({ item: sp, weight: w });
  }
  return out;
}
export function rollSpecies(g, depthId) {
  const pool = speciesPool(g, g.spotId, timeOf(g).id, depthId);
  return g.rng.weighted(pool);
}
export function rollKg(g, sp) {
  const [lo, hi] = sp.kg;
  const skew = Math.pow(g.rng.next(), 1.6); // most fish modest, few are monsters
  return Math.round((lo + (hi - lo) * skew) * 10) / 10;
}
export const catchValue = (sp, kg) => Math.max(2, Math.round(sp.value * (0.55 + kg / sp.kg[1])));

function toast(g, text, secs = 2.6) { g.toast = text; g.toastT = secs; }
function banner(g, text, secs = 2.2) { g.banner = text; g.bannerT = secs; }

export function startDay(g) {
  g.spotId = SPOTS[g.selSpot].id;
  g.modeId = MODES[g.selMode].id;
  g.hour = TIMES[g.selTime].hour;
  g.derbyLeft = 300;
  g.screen = 'play';
  g.phase = 'idle';
  g.panel = null;
  g.paused = false;
  toast(g, `${spotOf(g).name} · ${timeOf(g).label} · ${MODES[g.selMode].name}`, 3);
}

// ---- casting -------------------------------------------------------------
// Hold to charge: the power needle sweeps and the landing band is painted on
// the water, so a cast is a chosen depth, not a dice roll. Rod tier stretches
// how far full power reaches, which is how the deep band opens up.
export function press(g) {
  if (g.screen !== 'play' || g.paused || g.panel) return;
  if (g.phase === 'idle') {
    g.phase = 'charging';
    g.power = 0;
    g.powerDir = 1;
  } else if (g.phase === 'waiting') {
    hookAttempt(g);
  } else if (g.phase === 'bite') {
    hookFish(g);
  } else if (g.phase === 'landed') {
    g.phase = 'idle';
    g.landed = null;
  }
}
export function release(g) {
  if (g.screen !== 'play' || g.paused || g.panel) return;
  if (g.phase === 'charging') launchCast(g);
}
export function castFrac(g) {
  // where the lure lands, 0 at the dock edge .. 1 at the far water
  return clamp(0.08 + g.power * 0.62 * gearOf(g, 'rod').power * (0.55 + g.aim * 0.6), 0.05, 0.99);
}
function launchCast(g) {
  const frac = castFrac(g);
  g.lure = { frac, depthId: depthOf(frac).id, t: 0, dur: 0.55 + frac * 0.5 };
  g.phase = 'flying';
  g.events.push('cast');
}
function landLure(g) {
  const spot = spotOf(g);
  const charm = gearOf(g, 'lure').charm;
  g.hour += 0.45; // every cast costs a slice of the day
  if (g.rng.chance(spot.snag)) {
    g.phase = 'idle';
    g.lure = null;
    toast(g, 'Snagged on weed! The lure comes back wearing a wig.');
    g.events.push('snap');
    return;
  }
  const candidate = rollSpecies(g, g.lure.depthId);
  const biteAt = g.rng.range(2.2, 5.2) / (spot.calm * Math.sqrt(charm));
  const nibbles = [];
  const nCount = g.rng.int(1, 3);
  for (let i = 0; i < nCount; i++) nibbles.push(biteAt * g.rng.range(0.25, 0.85));
  nibbles.sort((a, b) => a - b);
  g.wait = { t: 0, biteAt, nibbles, candidate, nibbleFlash: 0 };
  g.phase = 'waiting';
  g.events.push('plop');
  toast(g, `${depthOf(g.lure.frac).label}. Watch the bobber — nibbles lie, plunges don't.`, 2.2);
}

// Hooking while waiting: a press inside a nibble dip scares the fish off;
// a press in open water just reels the lure back in for a fresh cast.
function hookAttempt(g) {
  const w = g.wait;
  const inNibble = w.nibbles.some((n) => Math.abs(w.t - n) < 0.28) || w.nibbleFlash > 0;
  if (inNibble) {
    g.phase = 'idle';
    g.lure = null;
    g.wait = null;
    toast(g, 'Too eager! That was a nibble — the fish is gone.');
    g.events.push('splash');
  } else {
    g.phase = 'idle';
    g.lure = null;
    g.wait = null;
    toast(g, 'Reeled back in. Cast again when ready.', 1.6);
  }
}
function hookFish(g) {
  const sp = g.wait.candidate;
  const kg = rollKg(g, sp);
  g.fight = {
    speciesId: sp.id, kg,
    distance: 0.45 + g.lure.frac * 0.5, // 0 at the dock, 1 at full stretch
    tension: 32, stamina: 1,
    surgeIn: g.rng.range(1.6, 3.2), surgeState: 'calm', surgeT: 0,
    dir: g.rng.chance(0.5) ? -1 : 1, dirIn: g.rng.range(1, 2.4),
    leapIn: g.rng.range(1.2, 2.6), leapT: 0, overT: 0, t: 0,
  };
  g.phase = 'fight';
  g.wait = null;
  banner(g, `${sp.legend ? 'LEGEND — ' : ''}${sp.name} on the line!`, 2.4);
  g.events.push('hook');
}

// ---- the fight ------------------------------------------------------------
// Hold to reel: line comes in, tension climbs. Let go: tension bleeds off,
// the fish wins a little line back. A telegraphed surge multiplies the pull,
// so the winning rhythm is reel / release / reel, timed to the fish —
// holding through everything snaps, never holding lets it reach the deep.
export function stepFight(g, dt, reeling) {
  const f = g.fight;
  const sp = speciesById(f.speciesId);
  const reel = gearOf(g, 'reel').speed;
  const hold = gearOf(g, 'line').hold;
  f.t += dt;

  // surge cycle: calm -> telegraph (turn + flash) -> surge -> calm
  f.surgeIn -= dt;
  if (f.surgeState === 'calm' && f.surgeIn <= 0) {
    f.surgeState = 'telegraph';
    f.surgeT = 0.65;
    f.dir = g.rng.chance(0.5) ? -1 : 1;
    g.events.push('surgeWarn');
  } else if (f.surgeState === 'telegraph') {
    f.surgeT -= dt;
    if (f.surgeT <= 0) { f.surgeState = 'surge'; f.surgeT = 0.85 + sp.fight * 0.5; g.events.push('surge'); }
  } else if (f.surgeState === 'surge') {
    f.surgeT -= dt;
    if (f.surgeT <= 0) { f.surgeState = 'calm'; f.surgeIn = g.rng.range(1.8, 3.4) / (0.6 + sp.fight); }
  }
  const surging = f.surgeState === 'surge';
  const stylePull = sp.style === 'dasher' ? 1.25 : sp.style === 'diver' ? 1.12 : 1;
  const pull = sp.fight * stylePull * (surging ? 2.3 : 1) * (0.3 + f.stamina * 0.9);

  if (reeling) {
    f.tension += dt * (17 + pull * 34);
    f.distance -= dt * 0.21 * reel * (1.15 - sp.fight * 0.5) * (surging ? 0.2 : 1);
    if (f.tension > 28 && f.tension < 88) f.stamina -= dt * 0.09 * reel;
    if (Math.floor(f.t * 9) !== Math.floor((f.t - dt) * 9)) g.events.push('reelClick');
  } else {
    f.tension -= dt * 62;
    f.distance += dt * (0.014 + pull * 0.032) * (surging ? 2.4 : 1);
  }
  f.tension = clamp(f.tension, 0, 220);
  f.stamina = clamp(f.stamina, 0.12, 1);
  f.distance = clamp(f.distance, 0, 1.2);

  // jumper species leave the water; reeling mid-leap jerks the hook
  f.leapIn -= dt;
  if (sp.style === 'jumper' && f.leapIn <= 0 && f.leapT <= 0) {
    f.leapT = 0.7;
    f.leapIn = g.rng.range(2.2, 4);
    g.events.push('splash');
    if (reeling) f.tension += 14;
  }
  if (f.leapT > 0) f.leapT -= dt;

  // reeling through a surge also works the hook loose: top-tier line stops
  // snaps, but no gear lets a masher keep a legend that is shaking its head
  f.slip = clamp((f.slip || 0) + dt * (reeling && surging ? 0.95 * sp.fight : -0.3), 0, 1.2);
  if (f.slip >= 1) return endFight(g, 'shook');
  if (f.tension > 100 * hold) {
    f.overT += dt;
    if (f.overT > 0.35) return endFight(g, 'snap');
  } else f.overT = Math.max(0, f.overT - dt * 2);
  if (f.distance >= 1.14) return endFight(g, 'escaped');
  if (f.distance <= 0.04) return endFight(g, 'landed');
  return null;
}

function endFight(g, how) {
  const f = g.fight;
  const sp = speciesById(f.speciesId);
  g.fight = null;
  g.lure = null;
  if (how === 'snap') {
    g.phase = 'idle';
    toast(g, `SNAP! The ${sp.name} keeps the lure and the story.`, 3);
    g.events.push('snap');
    return 'snap';
  }
  if (how === 'escaped') {
    g.phase = 'idle';
    toast(g, `The ${sp.name} reached the deep and shook the hook.`, 3);
    g.events.push('splash');
    return 'escaped';
  }
  if (how === 'shook') {
    g.phase = 'idle';
    toast(g, `You reeled through its surge and the ${sp.name} shook the hook free.`, 3);
    g.events.push('splash');
    return 'shook';
  }
  const value = catchValue(sp, f.kg);
  const entry = { speciesId: sp.id, kg: f.kg, value, spotId: g.spotId, hour: Math.floor(g.hour) };
  g.catches.push(entry);
  g.coins += value;
  g.stats.caught += 1;
  g.stats.earned += value;
  if (sp.rarity >= 3) g.stats.rareCaught += 1;
  if (!g.stats.waters.includes(g.spotId)) g.stats.waters.push(g.spotId);
  const isBest = !g.best[sp.id] || f.kg > g.best[sp.id];
  if (isBest) g.best[sp.id] = f.kg;
  g.landed = { ...entry, isBest, legend: !!sp.legend };
  g.phase = 'landed';
  banner(g, sp.legend ? `LEGEND LANDED — ${sp.name}!` : `${sp.name} landed!`, 2.6);
  g.events.push(sp.legend ? 'landedLegend' : 'landed');
  checkQuests(g);
  return 'landed';
}

function checkQuests(g) {
  for (const q of QUESTS) {
    if (g.questsDone.includes(q.id)) continue;
    const have = q.track === 'waters' ? g.stats.waters.length : g.stats[q.track];
    if (have >= q.goal) {
      g.questsDone.push(q.id);
      g.coins += q.reward;
      toast(g, `Quest done: ${q.label} (+${q.reward} coins)`, 3.4);
      g.events.push('quest');
    }
  }
}
export function questProgress(g, q) {
  const have = q.track === 'waters' ? g.stats.waters.length : g.stats[q.track];
  return Math.min(have, q.goal);
}

// ---- shop, clock, main step ------------------------------------------------
export function buyNext(g, kind) {
  const tiers = GEAR[kind];
  const next = tiers.findIndex((_, i) => !g.owned[kind][i]);
  if (next === -1) { toast(g, `${kind} is already the best money buys.`); return false; }
  const item = tiers[next];
  if (g.coins < item.price) { toast(g, `${item.name} costs ${item.price} — you hold ${g.coins}.`); return false; }
  g.coins -= item.price;
  g.spent += item.price;
  g.owned[kind][next] = true;
  g.equipped[kind] = next;
  toast(g, `Bought & equipped: ${item.name} (${item.note})`, 3);
  g.events.push('coin');
  return true;
}
export function equipTier(g, kind, tier) {
  if (!g.owned[kind][tier]) return false;
  g.equipped[kind] = tier;
  g.events.push('ui');
  return true;
}
export function waitAnHour(g) {
  if (g.screen !== 'play' || g.phase === 'fight') return;
  g.hour += 1;
  if (g.hour >= 22) g.hour = 6; // doze on the dock, wake at dawn
  toast(g, `You wait. It is now ${timeOf(g).label.toLowerCase()} (${Math.floor(g.hour)}:00).`, 2.2);
  g.events.push('ui');
}

export function update(g, dt, held) {
  if (g.frozen) return;
  g.t += dt;
  if (g.toastT > 0) g.toastT -= dt;
  if (g.bannerT > 0) g.bannerT -= dt;
  if (g.screen !== 'play' || g.paused || g.panel) return;

  if (g.modeId === 'derby') {
    g.derbyLeft -= dt;
    if (g.derbyLeft <= 0) { g.derbyLeft = 0; g.screen = 'dayend'; return; }
  } else if (g.hour >= 22 && g.phase === 'idle') {
    g.screen = 'dayend';
    return;
  }

  if (g.phase === 'charging') {
    g.power += g.powerDir * dt * 0.85;
    if (g.power >= 1) { g.power = 1; g.powerDir = -1; }
    if (g.power <= 0) { g.power = 0; g.powerDir = 1; }
  } else if (g.phase === 'flying') {
    g.lure.t += dt;
    if (g.lure.t >= g.lure.dur) landLure(g);
  } else if (g.phase === 'waiting') {
    const w = g.wait;
    w.t += dt;
    w.nibbleFlash = Math.max(0, w.nibbleFlash - dt);
    for (const n of w.nibbles) {
      if (w.t >= n && w.t - dt < n) { w.nibbleFlash = 0.3; g.events.push('nibble'); }
    }
    if (w.t >= w.biteAt) {
      g.phase = 'bite';
      g.biteWindow = 0.95;
      g.events.push('bite');
    }
  } else if (g.phase === 'bite') {
    g.biteWindow -= dt;
    if (g.biteWindow <= 0) {
      g.phase = 'idle';
      g.lure = null;
      g.wait = null;
      toast(g, 'It spat the lure. The plunge was the moment — hook on it!');
      g.events.push('splash');
    }
  } else if (g.phase === 'fight') {
    stepFight(g, dt, held);
  }
}
export { GEAR_KINDS };
