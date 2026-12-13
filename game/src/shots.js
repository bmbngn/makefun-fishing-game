// Screenshot states (?shot=cover|select|logshop|legend&seed=N): real game
// states, frozen mid-action, so the four dossier images are renders of the
// game's own code at its most complete — never a mock-up. app.frozen stops
// the clock so nothing drifts between load and shutter.
import { startDay } from './engine.js';
import { speciesById } from './config.js';

function seedCatches(g, rows) {
  for (const [speciesId, kg, value, spotId] of rows) {
    g.catches.push({ speciesId, kg, value, spotId, hour: 12 });
    if (!g.best[speciesId] || kg > g.best[speciesId]) g.best[speciesId] = kg;
  }
  g.stats.caught = g.catches.length;
  g.stats.earned = g.catches.reduce((s, c) => s + c.value, 0);
  g.stats.rareCaught = 3;
  g.stats.waters = [...new Set(g.catches.map((c) => c.spotId))];
  g.questsDone = ['q-catch3', 'q-rare'];
}

export function applyShot(g, name) {
  g.t = 12.4;
  if (name === 'select') {
    g.screen = 'select';
    g.selSpot = 2; g.selTime = 1; g.selMode = 2;
    g.coins = 186;
    seedCatches(g, [
      ['parrotfish', 0.8, 12, 'reef'], ['trevally', 4.6, 24, 'reef'],
      ['sunperch', 0.6, 8, 'dawn-lake'], ['root-snapper', 1.2, 13, 'mangrove'],
    ]);
  } else if (name === 'logshop') {
    g.selSpot = 1; g.selTime = 2; g.selMode = 0;
    startDay(g);
    g.coins = 214;
    g.equipped = { rod: 1, reel: 1, line: 1, lure: 2 };
    g.owned.rod[1] = g.owned.reel[1] = g.owned.line[1] = true;
    g.owned.lure[1] = g.owned.lure[2] = true;
    seedCatches(g, [
      ['root-snapper', 1.4, 15, 'mangrove'], ['jade-catfish', 4.8, 31, 'mangrove'],
      ['parrotfish', 0.9, 13, 'reef'], ['trevally', 5.9, 29, 'reef'],
      ['sunperch', 0.7, 9, 'dawn-lake'], ['mistcarp', 3.4, 21, 'dawn-lake'],
      ['rainbow-trout', 1.1, 14, 'rapids'],
    ]);
    g.panel = 'log';
    g.toast = ''; g.toastT = 0;
  } else if (name === 'legend') {
    g.selSpot = 4; g.selTime = 3; g.selMode = 2;
    startDay(g);
    g.coins = 342;
    g.equipped = { rod: 2, reel: 2, line: 2, lure: 3 };
    for (const k of Object.keys(g.owned)) { g.owned[k][1] = g.owned[k][2] = true; }
    g.owned.lure[3] = true;
    seedCatches(g, [
      ['lantern-mullet', 0.6, 10, 'pier'], ['ink-squidfish', 3.8, 30, 'pier'],
      ['trevally', 6.4, 31, 'reef'], ['breaker-cod', 7.2, 34, 'storm'],
      ['jade-catfish', 5.5, 34, 'mangrove'], ['stone-sturgeon', 6.8, 33, 'rapids'],
    ]);
    g.phase = 'fight';
    g.fight = {
      speciesId: 'moon-eel', kg: 13.6, distance: 0.62, tension: 74, stamina: 0.58,
      surgeIn: 2, surgeState: 'telegraph', surgeT: 0.5, dir: 1, dirIn: 1,
      leapIn: 3, leapT: 0, overT: 0, t: 21,
    };
    g.banner = 'LEGEND — The Moon Eel on the line!';
    g.bannerT = 9;
    g.toast = ''; g.toastT = 0;
  } else {
    // cover: reef at noon, a golden trevally mid-leap on a singing line
    g.selSpot = 2; g.selTime = 1; g.selMode = 0;
    startDay(g);
    g.coins = 168;
    g.equipped = { rod: 1, reel: 1, line: 1, lure: 1 };
    g.owned.rod[1] = g.owned.reel[1] = g.owned.line[1] = g.owned.lure[1] = true;
    seedCatches(g, [
      ['parrotfish', 0.8, 12, 'reef'], ['trevally', 4.2, 23, 'reef'],
      ['parrotfish', 1.0, 14, 'reef'], ['sunperch', 0.6, 8, 'dawn-lake'],
      ['root-snapper', 1.3, 14, 'mangrove'], ['rainbow-trout', 1.2, 15, 'rapids'],
      ['gale-mackerel', 1.5, 16, 'storm'],
    ]);
    g.phase = 'fight';
    g.fight = {
      speciesId: 'trevally', kg: 6.8, distance: 0.55, tension: 71, stamina: 0.62,
      surgeIn: 2, surgeState: 'telegraph', surgeT: 0.5, dir: 1, dirIn: 1,
      leapIn: 3, leapT: 0.34, overT: 0, t: 14,
    };
    g.banner = 'Golden Trevally on the line!';
    g.bannerT = 9;
    g.toast = ''; g.toastT = 0;
  }
  // extra states for local QC renders (not dossier screenshots)
  if (name === 'shop') { g.panel = 'shop'; }
  if (name === 'bite' || name === 'landed' || name === 'charging') {
    g.selSpot = 0; g.selTime = 0; g.selMode = 0;
    startDay(g);
    g.coins = 96;
    seedCatches(g, [['sunperch', 0.6, 8, 'dawn-lake'], ['mistcarp', 3.1, 19, 'dawn-lake']]);
    g.toast = ''; g.toastT = 0; g.banner = ''; g.bannerT = 0;
    if (name === 'charging') { g.phase = 'charging'; g.power = 0.78; g.aim = 0.7; }
    if (name === 'bite') {
      g.phase = 'bite'; g.biteWindow = 0.62;
      g.lure = { frac: 0.55, depthId: 'midwater', t: 1, dur: 1 };
      g.wait = { t: 4, biteAt: 4, nibbles: [], candidate: speciesById('mistcarp'), nibbleFlash: 0 };
    }
    if (name === 'landed') {
      g.phase = 'landed';
      g.landed = { speciesId: 'mistcarp', kg: 4.2, value: 24, spotId: 'dawn-lake', hour: 7, isBest: true, legend: false };
      g.banner = 'Mist Carp landed!'; g.bannerT = 9;
    }
  }
  g.frozen = true;
  return g;
}
