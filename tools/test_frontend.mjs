// ZG Telemetry Deck v4.1.1 frontend regression tests (Node.js, no browser needed).
//   node tools/test_frontend.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.join(here, '..', 'web');
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['common.js', 'vehicles.js', 'glance.js']) {
  vm.runInContext(fs.readFileSync(path.join(web, f), 'utf8'), ctx, { filename: f });
}
const V = ctx.ZG_VEHICLES;
const G = ctx.ZG_GLANCE;

let pass = 0, fail = 0;
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ok   ' + name); }
  else { fail++; console.log('  FAIL ' + name + (detail ? ' :: ' + detail : '')); }
}

function renderGlance(s, opts) {
  const c = { innerHTML: '' };
  G.render(c, s, ctx.zgResolveContext(s), opts || {});
  return c.innerHTML;
}

console.log('vehicle silhouette registry');
const cases = [
  ['Anvil Liberator class', { className: 'ANVL_Liberator', name: 'Anvil Liberator' }, '', 'liberator'],
  ['Tumbril Cyclone class', { className: 'TMBL_Cyclone', name: 'Tumbril Cyclone' }, '', 'cyclone'],
  ['Cyclone variant', { className: 'TMBL_Cyclone_MT', name: 'Cyclone-MT' }, '', 'cyclone'],
  ['RSI Ursa class', { className: 'RSI_Ursa', name: 'Ursa' }, '', 'ursa'],
  ['RSI Ursa display', { className: 'RSI Ursa' }, '', 'ursa'],
  ['Ursa Medivac', { className: 'RSI_Ursa_Medivac', name: 'Ursa Medivac' }, '', 'ursa'],
  ['Ursa Rover', { className: 'RSI_Ursa_Rover', name: 'Ursa Rover' }, '', 'ursa'],
  ['Argo MOLE', { className: 'ARGO_MOLE', name: 'MOLE' }, '', 'mole'],
  ['Drake Vulture', { className: 'DRAK_Vulture', name: 'Vulture' }, '', 'vulture'],
  ['Aegis Gladius', { className: 'AEGS_Gladius', name: 'Gladius' }, '', 'gladius'],
  ['Gladius variant', { className: 'AEGS_Gladius_Valiant', name: 'Gladius Valiant' }, '', 'gladius'],
  ['name-only Liberator', { name: 'Anvil Liberator' }, '', 'liberator'],
  ['name-only Ursa', { name: 'RSI Ursa' }, '', 'ursa'],
  ['seat-only Cyclone', null, 'Tumbril Cyclone', 'cyclone'],
  ['seat-only Ursa', null, 'RSI Ursa', 'ursa'],
  ['Carrack custom-named Liberator', { className: 'ANVL_Carrack', name: 'Liberator' }, '', 'generic_ship'],
  ['Carrack custom-named Ursa', { className: 'ANVL_Carrack', name: 'RSI Ursa' }, 'Liberator', 'generic_ship'],
  ['unknown ship', { className: 'MISC_Freelancer_MAX', name: 'Freelancer MAX' }, '', 'generic_ship'],
  ['unknown ground', { className: 'GRIN_ROC', name: 'ROC' }, '', 'generic_ground'],
];
for (const [label, veh, fb, want] of cases) {
  const ground = /unknown ground|seat-only|Cyclone class|Cyclone variant|RSI Ursa|Ursa Medivac|Ursa Rover|name-only Ursa/.test(label);
  const got = V.resolve(veh, fb, ground).key;
  check(label + ' -> ' + want, got === want, 'got ' + got);
}

console.log('control bytes');
for (const f of fs.readdirSync(web).filter(f => /\.(js|html|css)$/.test(f))) {
  const b = fs.readFileSync(path.join(web, f));
  const bad = [...b].filter(c => c < 32 && c !== 9 && c !== 10 && c !== 13);
  check(f + ' has no stray control bytes', bad.length === 0, bad.length + ' found');
}

console.log('shield layout');
const ship = { className: 'ANVL_Liberator', name: 'Anvil Liberator' };
let h = V.renderConditionSVG({ vehicle: ship, faces: [], level: 0.8 }).html;
check('aggregate only -> Layout not reported', /LAYOUT NOT REPORTED/.test(h) && !/BUBBLE/.test(h));
h = V.renderConditionSVG({ vehicle: ship, faces: null, level: 0.8 }).html;
check('null faces + level -> Layout not reported', /LAYOUT NOT REPORTED/.test(h) && !/BUBBLE/.test(h));
h = V.renderConditionSVG({ vehicle: ship, faces: [0.9], level: 0.9 }).html;
check('1 face -> BUBBLE SHIELD', /BUBBLE SHIELD/.test(h));
h = V.renderConditionSVG({ vehicle: ship, faces: [0.9, 0.8, 0.7, 0.6], level: 0.75 }).html;
check('4 faces -> 4 arcs', (h.match(/<path d="M /g) || []).length === 4 && !/BUBBLE/.test(h));
h = V.renderConditionSVG({ vehicle: ship, faces: [], level: null }).html;
check('nothing reported -> SHIELDS NOT REPORTED', /SHIELDS NOT REPORTED/.test(h) && !/BUBBLE/.test(h));

console.log('glance quantum TRAVELING');
const qt = {
  status: 'live', source: 'live',
  game: { state: 'IN_GAME' },
  actor: { locomotion: 'SEATED', seat: 'ANVL_Liberator_SCItem_Seat_Pilot' },
  vehicle: { name: 'Anvil Liberator', className: 'ANVL_Liberator', speed: 200000, heading: 90,
    quantum: { state: 'TRAVELING', dest: 'microTech', remainKm: 12000, eta: 95 } }
};
h = renderGlance(qt);
check('TRAVELING renders QUANTUM TRANSIT zone', /QUANTUM TRANSIT/.test(h) && /microTech/.test(h));
check('TRAVELING state line says Quantum transit', /Quantum transit/.test(h));

console.log('on-foot formatting');
const foot = {
  status: 'live', source: 'live',
  game: { state: 'IN_GAME' },
  actor: {
    player: 'Bear_ZG', locomotion: 'ON_FOOT', seat: '', jurisdiction: '', armistice: false,
    location: ['Stanton System', 'Stanton', 'ArcCorp', 'Area18'],
    vitals: { health: { cur: 100, max: 100 }, oxygen: { cur: 1, max: 1 }, hunger: { cur: 90, max: 100 }, thirst: { cur: 90, max: 100 }, tempC: 36.5, heartRate: 60, gravity: 1, pressure: 1, intoxication: 1 },
    environment: { extTempC: 21, radiation: 0.02, breathable: true }
  },
  vehicle: null
};
h = renderGlance(foot);
check('BDL level 1 is ordinal (BDL 1)', /BDL 1</.test(h), h.match(/BDL[^<]*/g));
check('BDL level 1 is not 33%', !/33%/.test(h));
check('breathable atmosphere not SAFE', /BREATHABLE/.test(h) && !/>SAFE</.test(h));
check('radiation has no R/s unit', !/R\/s/.test(h));
check('outside armistice not OPEN SPACE', !/OPEN SPACE/.test(h) && /OUTSIDE ARMISTICE/.test(h));
check('unknown jurisdiction not Unmonitored', !/Unmonitored/i.test(h) && /NONE REPORTED/.test(h));

console.log('alerts');
const multi = JSON.parse(JSON.stringify(qt));
multi.vehicle.quantum.state = 'IDLE';
multi.vehicle.hull = 0.2;
multi.vehicle.annunciators = [{ name: 'MISL', state: 'major' }, { name: 'COOL', state: 'minor' }];
multi.forceFeedback = { stickShaker: 0.5 };
multi.actor.vitals = { health: { cur: 4, max: 100 } };
h = renderGlance(multi);
check('multi-alert pill is a toggle button', /data-act="alerts"/.test(h) && /aria-expanded="false"/.test(h));
check('drawer present but collapsed', /id="glAlertDrawer" hidden/.test(h));
check('stick shaker not labelled STALL', /STICK SHAKER/.test(h) && !/STALL/.test(h));
check('health 4% labelled LOW HEALTH', /LOW HEALTH 4%/.test(h));
check('health 4% never INCAPACITATED', !/INCAPACITATED/i.test(h));
G.toggleAlertDrawer();
h = renderGlance(multi);
check('expanded drawer lists every alert', !/id="glAlertDrawer" hidden/.test(h) && /aria-expanded="true"/.test(h));
const items = (h.match(/class="gl-alert-item /g) || []).length;
check('expanded drawer has 4+ alerts', items >= 4, 'items ' + items);
check('drawer separates game vs app sources', /GAME REPORTED/.test(h) && /APP THRESHOLD/.test(h));
G.toggleAlertDrawer();

const lowFoot = JSON.parse(JSON.stringify(foot));
lowFoot.actor.vitals.health = { cur: 3, max: 100 };
h = renderGlance(lowFoot);
check('on-foot health 3% shows LOW HEALTH', /LOW HEALTH/.test(h));
check('on-foot health 3% never INCAPACITATED', !/INCAPACITATED/i.test(h));

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
