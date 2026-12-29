// ZG Telemetry Deck frontend regression tests (Node.js, no browser needed).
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
for (const f of ['common.js', 'vehicles_data.js', 'vehicles.js', 'glance.js']) {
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

console.log('vehicle silhouette fleet integrity');
check('registry has 159 vehicle outlines', V.registry.length === 159, 'got ' + V.registry.length);
const forbiddenRe = /<\s*(script|image|defs|style|filter|foreignObject|use)\b|https?:\/\/|javascript:|data:|#[0-9a-fA-F]{3,8}\b/i;
let totalPoses = 0;
let badSvgs = [];
let badClassLookups = [];
for (const entry of V.registry) {
  const poseNames = Object.keys(entry.poses || {});
  if (!poseNames.length) badSvgs.push(entry.key + ':no-poses');
  for (const pname of poseNames) {
    totalPoses++;
    const svg = entry.poses[pname];
    if (!svg || typeof svg !== 'string' || svg.length < 20 || forbiddenRe.test(svg)) {
      badSvgs.push(entry.key + '/' + pname);
    }
  }
  for (const cid of (entry.classIds || [])) {
    const res = V.resolve({ className: cid }, '', entry.kind === 'ground');
    if (res.key !== entry.key) {
      badClassLookups.push(cid + ' -> ' + res.key + ' (want ' + entry.key + ')');
    }
  }
}
check('registry has 167 total SVG poses', totalPoses === 167, 'got ' + totalPoses);
check('all 167 poses are valid, non-empty, and free of forbidden tags/URLs/hex colors', badSvgs.length === 0, badSvgs.slice(0, 5).join(', '));
check('all candidate class IDs resolve cleanly to their own outline', badClassLookups.length === 0, badClassLookups.slice(0, 5).join(', '));

console.log('vehicle silhouette registry matching');
const cases = [
  ['Anvil Liberator class', { className: 'ANVL_Liberator', name: 'Anvil Liberator' }, '', 'liberator', false],
  ['Tumbril Cyclone class', { className: 'TMBL_Cyclone', name: 'Tumbril Cyclone' }, '', 'cyclone', true],
  ['Cyclone variant MT', { className: 'TMBL_Cyclone_MT', name: 'Cyclone-MT' }, '', 'cyclone', true],
  ['Cyclone RC distinct', { className: 'TMBL_Cyclone_RC', name: 'Cyclone RC' }, '', 'cyclone_rc', true],
  ['Cyclone RN distinct', { className: 'TMBL_Cyclone_RN_PU', name: 'Cyclone RN' }, '', 'cyclone_rn', true],
  ['RSI Ursa class', { className: 'RSI_Ursa', name: 'Ursa' }, '', 'ursa', true],
  ['RSI Ursa display', { className: 'RSI Ursa' }, '', 'ursa', true],
  ['Ursa Medivac', { className: 'RSI_Ursa_Medivac', name: 'Ursa Medivac' }, '', 'ursa', true],
  ['Ursa Rover', { className: 'RSI_Ursa_Rover', name: 'Ursa Rover' }, '', 'ursa', true],
  ['Nursa alias', { name: 'Nursa' }, '', 'ursa', true],
  ['Argo MOLE', { className: 'ARGO_MOLE', name: 'MOLE' }, '', 'mole', false],
  ['Drake Vulture', { className: 'DRAK_Vulture', name: 'Vulture' }, '', 'vulture', false],
  ['Aegis Gladius', { className: 'AEGS_Gladius', name: 'Gladius' }, '', 'gladius', false],
  ['Gladius variant', { className: 'AEGS_Gladius_Valiant', name: 'Gladius Valiant' }, '', 'gladius', false],
  ['MISC Hull A', { className: 'MISC_Hull_A', name: 'Hull A' }, '', 'hull_a', false],
  ['MISC Hull B', { className: 'MISC_Hull_B', name: 'Hull B' }, '', 'hull_b', false],
  ['MISC Hull C', { className: 'MISC_Hull_C', name: 'Hull C' }, '', 'hull_c', false],
  ['MISC Hull D (not in pack -> generic)', { className: 'MISC_Hull_D', name: 'Hull D' }, '', 'generic_ship', false],
  ['Drake Corsair', { className: 'DRAK_Corsair', name: 'Corsair' }, '', 'corsair', false],
  ['RSI Scorpius', { className: 'RSI_Scorpius', name: 'Scorpius' }, '', 'scorpius', false],
  ['MISC Reliant Kore', { className: 'MISC_Reliant_Kore', name: 'Reliant Kore' }, '', 'reliant_kore', false],
  ['Drake Cutlass Black', { className: 'DRAK_Cutlass_Black', name: 'Cutlass Black' }, '', 'cutlass_black', false],
  ['Drake Cutlass Red', { className: 'DRAK_Cutlass_Red', name: 'Cutlass Red' }, '', 'cutlass_red', false],
  ['Drake Cutlass Blue', { className: 'DRAK_Cutlass_Blue', name: 'Cutlass Blue' }, '', 'cutlass_blue', false],
  ['Constellation Andromeda', { className: 'RSI_Constellation_Andromeda' }, '', 'constellation_andromeda', false],
  ['Constellation Taurus', { className: 'RSI_Constellation_Taurus' }, '', 'taurus', false],
  ['Hornet F7C Mk I', { className: 'ANVL_Hornet_F7C' }, '', 'f7c_mk1', false],
  ['Hornet F7C Mk II', { className: 'ANVL_Hornet_F7C_Mk2' }, '', 'hornet_f7c_mk2', false],
  ['Super Hornet Mk II', { className: 'ANVL_Hornet_F7CM_Mk2' }, '', 'super_hornet_mk2', false],
  ['Freelancer MAX', { className: 'MISC_Freelancer_MAX', name: 'Freelancer MAX' }, '', 'freelancer_max', false],
  ['Greycat ROC', { className: 'GRIN_ROC', name: 'ROC' }, '', 'roc', true],
  ['Greycat ROC-DS', { className: 'GRIN_ROC_DS', name: 'ROC-DS' }, '', 'roc_ds', true],
  ['Argo ATLS', { className: 'ARGO_ATLS' }, '', 'atls', true],
  ['Argo ATLS GEO', { className: 'ARGO_ATLS_GEO' }, '', 'atls_geo', true],
  ['Argo ATLS IKTI', { className: 'ARGO_ATLS_IKTI' }, '', 'atls_ikti', true],
  ['name-only Liberator', { name: 'Anvil Liberator' }, '', 'liberator', false],
  ['name-only Ursa', { name: 'RSI Ursa' }, '', 'ursa', true],
  ['seat-only Cyclone', null, 'Tumbril Cyclone', 'cyclone', true],
  ['seat-only Cyclone seat ID', null, 'TMBL_Cyclone_SCItem_Seat_Driver_01', 'cyclone', true],
  ['seat-only Ursa', null, 'RSI Ursa', 'ursa', true],
  ['Carrack custom-named Liberator uses class ID', { className: 'ANVL_Carrack', name: 'Liberator' }, '', 'carrack', false],
  ['Unknown class custom-named Liberator stays generic', { className: 'ANVL_Unannounced_Concept', name: 'Liberator' }, 'RSI Ursa', 'generic_ship', false],
  ['unknown ship class', { className: 'ORIG_Unknown_Experimental_999', name: 'Mystery Ship' }, '', 'generic_ship', false],
  ['unknown ground class', { className: 'TMBL_Unknown_Crawler_999', name: 'Mystery Buggy' }, '', 'generic_ground', true],
];
for (const [label, veh, fb, want, ground] of cases) {
  const got = V.resolve(veh, fb, ground).key;
  check(label + ' -> ' + want, got === want, 'got ' + got);
}

console.log('dual-pose & seat-only crop');
const corsairDef = V.resolve({ className: 'DRAK_Corsair', transformation: 'RETRACTED' }, '', false);
check('unverified transformation stays on default flight pose (extended)', corsairDef.activePose === 'extended', 'got ' + corsairDef.activePose);
const corsairFolded = V.resolve({ className: 'DRAK_Corsair' }, '', false, 'folded');
check('explicit pose override selects folded pose', corsairFolded.activePose === 'folded' && corsairFolded.svg !== corsairDef.svg);
const reliantDef = V.resolve({ className: 'MISC_Reliant_Kore' }, '', false);
check('Reliant Kore defaults to horizontal pose', reliantDef.activePose === 'horizontal');
const seatSvg = V.renderConditionSVG({ vehicle: { className: 'MISC_Reliant_Kore' }, seatOnly: true }).html;
check('seat-only viewBox widened to 24 24 112 112', /viewBox="24 24 112 112"/.test(seatSvg));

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
