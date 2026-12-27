// ---------- ZG Telemetry Deck v4.1.1: Player-First Glance View & On-Foot mobiGlas ----------
// Clean 3-zone Cockpit Glance, Ground/Seat-Only Glance, Crew Seated Glance, and
// smoked-glass On-Foot mobiGlas screen. Zero faked telemetry; missing fields stay distinct.
(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function validNum(x) {
    return x != null && typeof x === 'number' && !isNaN(x) && isFinite(x);
  }

  function num(x, d) {
    if (!validNum(x)) return '—';
    return Number(x).toFixed(d == null ? 0 : d);
  }

  function gRatio(g) {
    if (!g || !validNum(g.cur) || !validNum(g.max) || g.max <= 0) return null;
    return Math.max(0, Math.min(1, g.cur / g.max));
  }

  function pctText(r) {
    if (!validNum(r) || r < 0) return '—';
    return Math.round(Math.max(0, Math.min(1, r)) * 100) + '%';
  }

  function levelTone(r) {
    if (!validNum(r) || r < 0) return 'muted';
    if (r <= 0.25) return 'crit';
    if (r <= 0.40) return 'warn';
    return 'good';
  }

  function cardinal(deg) {
    if (!validNum(deg)) return '';
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const norm = ((deg % 360) + 360) % 360;
    return dirs[Math.round(norm / 45) % 8];
  }

  function fmtDistM(m) {
    if (!validNum(m)) return { v: '—', u: '' };
    if (Math.abs(m) >= 10000) return { v: (m / 1000).toFixed(1), u: 'km' };
    return { v: Math.round(m).toLocaleString('en-US'), u: 'm' };
  }

  function fmtSpeed(ms) {
    if (!validNum(ms)) return { v: '—', u: '' };
    if (Math.abs(ms) >= 10000) return { v: (ms / 1000).toFixed(1), u: 'km/s' };
    return { v: Math.round(ms).toLocaleString('en-US'), u: 'm/s' };
  }

  function fmtETA(sec) {
    if (!validNum(sec) || sec < 0) return '—';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m > 0 ? (m + 'm ' + (s < 10 ? '0' : '') + s + 's') : (s + 's');
  }

  function fmtPressureHPa(atm) {
    if (!validNum(atm)) return '—';
    return Math.round(atm * 1013.25) + ' HPA';
  }

  function glBar(label, ratio, toneOverride) {
    const has = validNum(ratio) && ratio >= 0;
    const w = has ? Math.round(Math.max(0, Math.min(1, ratio)) * 100) : 0;
    const tone = toneOverride || levelTone(ratio);
    return (
      '<div class="gl-bar-row">' +
        '<div class="gl-bar-head">' +
          '<span class="gl-bar-lbl">' + esc(label) + '</span>' +
          '<span class="gl-bar-val ' + tone + '">' + pctText(ratio) + '</span>' +
        '</div>' +
        '<div class="gl-bar-track"><div class="gl-bar-fill ' + tone + '" style="width:' + w + '%"></div></div>' +
      '</div>'
    );
  }

  // Exception-first alert computation (includes steady minor warnings!)
  // Each alert records its source so game-reported warnings stay distinct from
  // app-defined thresholds. The drawer open state survives SSE re-renders.
  let alertDrawerOpen = false;

  function collectAlerts(s, ctx) {
    const v = s.vehicle || null;
    const a = s.actor || null;
    const vit = (a && a.vitals) || {};
    const env = (a && a.environment) || {};
    const ffb = s.forceFeedback || {};
    const crits = [];
    const warns = [];
    const GAME = 'game';
    const APP = 'app';

    if (ffb.stickShaker != null && ffb.stickShaker > 0.05) {
      crits.push({ text: zgStickShakerText(), src: GAME });
    }

    const labelMap = {
      MISL: 'MISSILE WARNING', HIT: 'HULL HIT', PROX: 'PROXIMITY',
      SHLD: 'SHIELDS WARNING', COOL: 'COOLING WARNING', PWR: 'POWER WARNING',
      THR: 'THRUSTER WARNING', WPN: 'WEAPONS WARNING', QDRV: 'Q-DRIVE WARNING', RADR: 'RADAR WARNING'
    };
    const anns = (v && Array.isArray(v.annunciators)) ? v.annunciators : [];
    anns.forEach(function (x) {
      if (!x || !x.state) return;
      if (x.state === 'major' || x.state === 'major-flash') {
        crits.push({ text: labelMap[x.name] || (x.name + ' WARNING'), src: GAME });
      } else if (x.state === 'minor' || x.state === 'minor-flash') {
        warns.push({ text: labelMap[x.name] || (x.name + ' CAUTION'), src: GAME });
      }
    });

    if (v && validNum(v.hull) && v.hull <= 0.30) crits.push({ text: 'LOW HULL ' + pctText(v.hull), src: APP });
    if (v && validNum(v.h2) && v.h2 <= 0.15) warns.push({ text: 'LOW HYDROGEN ' + pctText(v.h2), src: APP });

    const hp = gRatio(vit.health);
    const o2 = gRatio(vit.oxygen);
    const th = gRatio(vit.thirst);
    const hu = gRatio(vit.hunger);
    // Health percentage is an app threshold only; it never implies incapacitation.
    if (hp != null && hp <= 0.35) crits.push({ text: 'LOW HEALTH ' + pctText(hp), src: APP });
    else if (hp != null && hp <= 0.60) warns.push({ text: 'HEALTH ' + pctText(hp), src: APP });
    if (o2 != null && o2 <= 0.35) crits.push({ text: 'LOW OXYGEN ' + pctText(o2), src: APP });
    if (th != null && th <= 0.35) warns.push({ text: 'LOW HYDRATION ' + pctText(th), src: APP });
    if (hu != null && hu <= 0.25) warns.push({ text: 'LOW NUTRITION ' + pctText(hu), src: APP });
    if (vit.intoxication && vit.intoxication > 0) warns.push({ text: 'BLOOD DRUG LEVEL ' + zgBdlText(vit.intoxication), src: APP });
    if (ctx.mode === 'ON_FOOT' || ctx.mode === 'GROUND' || ctx.mode === 'EVA') {
      if (env.breathable === false) warns.push({ text: 'UNBREATHABLE ATMOSPHERE', src: GAME });
      if (validNum(env.radiation) && env.radiation > 0.15) warns.push({ text: 'ELEVATED RADIATION ' + zgRadiationText(env.radiation), src: APP });
    }
    return crits.map(function (c) { c.sev = 'crit'; return c; })
      .concat(warns.map(function (w) { w.sev = 'warn'; return w; }));
  }

  function alertShell(tone, main, metaHtml, list) {
    const multi = list && list.length > 1;
    if (!multi) alertDrawerOpen = false;
    const open = multi && alertDrawerOpen;
    let drawer = '';
    if (multi) {
      drawer =
        '<div class="gl-alert-drawer ' + tone + '" id="glAlertDrawer"' + (open ? '' : ' hidden') + ' role="region" aria-label="All active alerts">' +
          '<div class="gl-alert-drawer-hdr">ALL ACTIVE ALERTS · ' + list.length + '</div>' +
          '<ul class="gl-alert-list">' +
            list.map(function (al) {
              return '<li class="gl-alert-item ' + al.sev + '">' +
                '<span class="gl-alert-item-txt">' + esc(al.text) + '</span>' +
                '<span class="gl-alert-src ' + al.src + '">' + (al.src === 'game' ? 'GAME REPORTED' : 'APP THRESHOLD') + '</span>' +
              '</li>';
            }).join('') +
          '</ul>' +
        '</div>';
    }
    return (
      '<div class="gl-alert-wrap">' +
        '<div class="gl-alert ' + tone + '">' +
          '<span class="gl-alert-main">' + main + '</span>' +
          metaHtml +
        '</div>' +
        drawer +
      '</div>'
    );
  }

  function buildAlertBanner(s, ctx, opts) {
    if (opts && opts.bridgeConnected === false) {
      return alertShell('crit', '! CONNECTION LOST — STALE DATA', '<span class="gl-alert-meta">Reconnecting to local bridge…</span>', null);
    }
    if (s && s.status === 'stale') {
      return alertShell('warn', '! TELEMETRY STALLED', '<span class="gl-alert-meta">Waiting for fresh frames from Star Citizen</span>', null);
    }
    const list = collectAlerts(s || {}, ctx || {});
    if (!list.length) { alertDrawerOpen = false; return ''; }
    const total = list.length;
    const tone = list[0].sev;
    const noun = tone === 'crit' ? 'alert' : 'caution';
    let meta;
    if (total > 1) {
      meta =
        '<button type="button" class="gl-alert-meta gl-alert-more" data-act="alerts" aria-expanded="' + (alertDrawerOpen ? 'true' : 'false') + '" aria-controls="glAlertDrawer">' +
          total + ' active ' + noun + 's · ' + (alertDrawerOpen ? 'hide' : '+' + (total - 1) + ' more') +
        '</button>';
    } else {
      meta = '<span class="gl-alert-meta">1 active ' + noun + ' · ' + (list[0].src === 'game' ? 'game reported' : 'app threshold') + '</span>';
    }
    return alertShell(tone, '! ' + esc(list[0].text), meta, list);
  }

  function toggleAlertDrawer() {
    alertDrawerOpen = !alertDrawerOpen;
    return alertDrawerOpen;
  }

  function buildObjectiveCard(a, compactLabel) {
    const c = a && a.contract;
    const hdr = compactLabel || 'CURRENT OBJECTIVE';
    if (!c || (!c.title && !c.objective)) {
      return (
        '<section class="gl-card gl-obj-card">' +
          '<div class="gl-obj-left">' +
            '<div class="gl-sec-lbl">' + esc(hdr) + '</div>' +
            '<div class="gl-obj-title muted">No mission tracked</div>' +
            '<div class="gl-obj-sub">Objectives are tracked via the Contract Manager app</div>' +
          '</div>' +
        '</section>'
      );
    }
    const prog = (c.total && c.total > 0) ? (c.done + ' / ' + c.total) : '';
    return (
      '<section class="gl-card gl-obj-card">' +
        '<div class="gl-obj-left">' +
          '<div class="gl-sec-lbl">' + esc(hdr) + '</div>' +
          '<div class="gl-obj-title">' + esc(c.objective || c.title) + '</div>' +
          '<div class="gl-obj-sub">' + esc(c.objective && c.title ? c.title : 'Tracked contract') + '</div>' +
        '</div>' +
        (prog ? '<div class="gl-obj-prog">' + esc(prog) + '</div>' : '') +
      '</section>'
    );
  }

  function buildFooter() {
    return (
      '<footer class="gl-footer">' +
        '<div class="gl-footer-links">' +
          '<button type="button" class="gl-foot-btn" data-act="diag">Diagnostics</button>' +
          '<span class="gl-dot-sep">·</span>' +
          '<button type="button" class="gl-foot-btn" data-act="session">Session</button>' +
          '<span class="gl-dot-sep">·</span>' +
          '<button type="button" class="gl-foot-btn" data-act="expanded">Expanded</button>' +
        '</div>' +
        '<div class="gl-footer-tag">SC 5.0 / ZG</div>' +
      '</footer>'
    );
  }

  function doorStateText(v) {
    if (!v || !v.doors || !v.doors.open || v.doors.open === 'UNSPECIFIED') return 'Doors not reported';
    const o = v.doors.open.toUpperCase();
    const l = v.doors.lock && v.doors.lock !== 'UNSPECIFIED' ? v.doors.lock.toUpperCase() : '';
    if (o === 'CLOSED') return l === 'LOCKED' ? 'Doors closed & locked' : 'Doors closed';
    if (o === 'OPEN') return 'Doors open';
    return 'Doors ' + o.toLowerCase();
  }

  function gearStateText(v) {
    if (!v) return 'Landing gear not reported';
    if (v.landed === true) return 'Landed · gear down';
    const g = (v.gear || '').toUpperCase();
    if (!g || g === 'UNSPECIFIED') return 'Landing gear not reported';
    if (g === 'RETRACTED') return 'Landing gear up';
    if (g === 'DEPLOYED') return 'Landing gear down';
    if (g === 'DEPLOYING' || g === 'RETRACTING') return 'Landing gear ' + g.toLowerCase();
    return 'Landing gear ' + g.toLowerCase();
  }

  function qtStateText(v) {
    if (!v || !v.quantum || !v.quantum.state) return 'No quantum travel';
    const st = v.quantum.state.toUpperCase();
    if (st === 'IDLE' || st === 'OFF' || st === 'UNSPECIFIED') return 'No quantum travel';
    if (st === 'TRAVELING') return 'Quantum transit' + (v.quantum.dest ? ' · ' + v.quantum.dest : '');
    if (st === 'SPOOLING') return 'Quantum spooling';
    if (st === 'CALIBRATING') return 'Calibrating' + (v.quantum.dest ? ' · ' + v.quantum.dest : '');
    if (st === 'READY') return 'Quantum drive ready';
    return 'Quantum ' + st.toLowerCase();
  }

  // ---------- 1. COCKPIT GLANCE (Spaceship / Mining / Salvage / Turret / Quantum) ----------
  function renderCockpitGlance(s, ctx, opts) {
    const v = s.vehicle || {};
    const a = s.actor || {};
    const sp = fmtSpeed(v.speed);
    const hasRadarAlt = validNum(v.radarAlt);
    const altObj = hasRadarAlt ? fmtDistM(v.radarAlt) : fmtDistM(v.altitude);
    const altLabel = hasRadarAlt ? 'HEIGHT ABOVE TERRAIN' : 'ALTITUDE';
    const vsi = validNum(v.vsi) ? v.vsi : null;
    const vsiCls = vsi != null ? (vsi < -25 ? 'crit' : vsi < -6 ? 'warn' : '') : 'muted';
    const hdgText = validNum(v.heading) ? (Math.round(((v.heading % 360) + 360) % 360) + '° ' + cardinal(v.heading)) : '—';

    const gearShort = v.landed === true ? 'LANDED' : (v.gear === 'DEPLOYED' ? 'GEAR DOWN' : v.gear === 'RETRACTED' ? 'GEAR UP' : (v.gear && v.gear !== 'UNSPECIFIED' ? v.gear : ''));
    const coupShort = v.coupled === true ? 'COUPLED' : (v.coupled === false ? 'DECOUPLED' : '');
    const flightFoot = [gearShort, coupShort].filter(Boolean).join(' · ') || 'FLIGHT STATE NOT REPORTED';

    // Zone 1: Role-aware Flight / Turret / Quantum / Industrial
    let zone1Title = 'FLIGHT';
    let zone1Body = '';

    if (ctx.mode === 'TURRET' && s.turret) {
      zone1Title = 'TURRET';
      const t = s.turret;
      zone1Body =
        '<div class="gl-metric">' +
          '<div class="gl-m-lbl">SHIP SPEED</div>' +
          '<div class="gl-m-val">' + esc(sp.v) + '<span class="gl-m-u">' + esc(sp.u) + '</span></div>' +
        '</div>' +
        '<div class="gl-metric">' +
          '<div class="gl-m-lbl">TURRET MODE</div>' +
          '<div class="gl-m-val sm">' + esc(t.gyro ? 'GYRO STABILIZED' : 'MANUAL') + '</div>' +
        '</div>' +
        '<div class="gl-metric">' +
          '<div class="gl-m-lbl">AIM / MOTION</div>' +
          '<div class="gl-m-val sm">' + esc(t.aimMode || 'STANDARD') + '</div>' +
        '</div>' +
        '<div class="gl-hdg-row">' +
          '<div class="gl-hdg">' + esc(hdgText) + '</div>' +
          '<div class="gl-sub-chips">' + esc(t.esp ? 'ESP ON' : 'ESP OFF') + '</div>' +
        '</div>';
    } else if (v.quantum && v.quantum.state === 'TRAVELING') {
      zone1Title = 'QUANTUM TRANSIT';
      const q = v.quantum;
      zone1Body =
        '<div class="gl-metric">' +
          '<div class="gl-m-lbl">DESTINATION</div>' +
          '<div class="gl-m-val sm accent">' + esc(q.dest || 'UNKNOWN') + '</div>' +
        '</div>' +
        '<div class="gl-metric">' +
          '<div class="gl-m-lbl">REMAINING</div>' +
          '<div class="gl-m-val">' + (validNum(q.remainKm) ? Math.round(q.remainKm).toLocaleString('en-US') : '—') + '<span class="gl-m-u">' + (validNum(q.remainKm) ? 'km' : '') + '</span></div>' +
        '</div>' +
        '<div class="gl-metric">' +
          '<div class="gl-m-lbl">ESTIMATED TIME</div>' +
          '<div class="gl-m-val">' + esc(fmtETA(q.eta)) + '</div>' +
        '</div>' +
        '<div class="gl-hdg-row">' +
          '<div class="gl-hdg">' + esc(hdgText) + '</div>' +
          '<div class="gl-sub-chips">QUANTUM LOCKED</div>' +
        '</div>';
    } else {
      if (ctx.mode === 'MINING') zone1Title = 'MINING FLIGHT';
      else if (ctx.mode === 'SALVAGE') zone1Title = 'SALVAGE FLIGHT';
      zone1Body =
        '<div class="gl-metric">' +
          '<div class="gl-m-lbl">SPEED</div>' +
          '<div class="gl-m-val">' + esc(sp.v) + '<span class="gl-m-u">' + esc(sp.u) + '</span></div>' +
        '</div>' +
        '<div class="gl-metric">' +
          '<div class="gl-m-lbl">' + esc(altLabel) + '</div>' +
          '<div class="gl-m-val">' + esc(altObj.v) + '<span class="gl-m-u">' + esc(altObj.u) + '</span></div>' +
        '</div>' +
        '<div class="gl-metric">' +
          '<div class="gl-m-lbl">VERTICAL SPEED</div>' +
          '<div class="gl-m-val ' + vsiCls + '">' + (vsi != null ? (vsi > 0 ? '+' : '') + num(vsi, 1) : '—') + '<span class="gl-m-u">' + (vsi != null ? 'm/s' : '') + '</span></div>' +
        '</div>' +
        '<div class="gl-hdg-row">' +
          '<div class="gl-hdg">' + esc(hdgText) + '</div>' +
          '<div class="gl-sub-chips">' + esc(flightFoot) + '</div>' +
        '</div>';
    }

    // Zone 2: Vehicle Condition (exact-class SVG + real shield arcs)
    const condSvg = global.ZG_VEHICLES.renderConditionSVG({
      vehicle: v,
      fallbackName: ctx.vehicleName,
      faces: v.shieldFaces,
      level: v.shieldLevel,
      isGround: ctx.ground,
      seatOnly: false
    });
    const hullText = pctText(v.hull);
    const shText = pctText(v.shieldLevel);
    const condNote = condSvg.matched
      ? 'Illustrative outline / not component damage'
      : 'Generic schematic · not an exact class outline';

    // Zone 3: Range & Status
    const rangeBars =
      glBar('HYDROGEN', v.h2) +
      (!ctx.ground || v.qtFuel != null ? glBar('QUANTUM', v.qtFuel) : '') +
      glBar('BOOST', v.boostReserve);

    const stateLines = [
      doorStateText(v),
      gearStateText(v),
      qtStateText(v)
    ];

    return (
      '<div class="gl-shell gl-cockpit">' +
        buildAlertBanner(s, ctx, opts) +
        '<div class="gl-zones-3">' +
          '<section class="gl-card gl-zone-flight">' +
            '<div class="gl-sec-lbl">' + esc(zone1Title) + '</div>' +
            '<div class="gl-flight-stack">' + zone1Body + '</div>' +
          '</section>' +
          '<section class="gl-card gl-zone-cond">' +
            '<div class="gl-sec-lbl">VEHICLE CONDITION</div>' +
            condSvg.html +
            '<div class="gl-cond-summary">' +
              '<span>HULL <b class="' + levelTone(v.hull) + '">' + esc(hullText) + '</b></span>' +
              '<span class="gl-dot-sep">·</span>' +
              '<span>SHIELDS <b class="' + levelTone(v.shieldLevel) + '">' + esc(shText) + '</b></span>' +
            '</div>' +
            '<div class="gl-cond-note">' + esc(condNote) + '</div>' +
          '</section>' +
          '<section class="gl-card gl-zone-range">' +
            '<div class="gl-sec-lbl">RANGE &amp; STATUS</div>' +
            '<div class="gl-bars-wrap">' + rangeBars + '</div>' +
            '<div class="gl-state-block">' +
              '<div class="gl-state-hdr">Current state</div>' +
              stateLines.map(function (l) { return '<div class="gl-state-line">' + esc(l) + '</div>'; }).join('') +
            '</div>' +
            '<button type="button" class="gl-sys-link" data-act="expanded">SYSTEMS ›</button>' +
          '</section>' +
        '</div>' +
        buildObjectiveCard(a, 'CURRENT OBJECTIVE') +
        buildFooter() +
      '</div>'
    );
  }

  // ---------- 2. GROUND / SEAT-ONLY / SEATED CREW GLANCE ----------
  function renderSurfaceOrSeatedGlance(s, ctx, opts) {
    const v = s.vehicle || null;
    const a = s.actor || {};
    const vit = a.vitals || {};
    const env = a.environment || {};
    const isCrew = ctx.mode === 'SEATED';
    const seatOnly = !ctx.hasVehicleTelemetry;

    const condSvg = global.ZG_VEHICLES.renderConditionSVG({
      vehicle: v,
      fallbackName: ctx.vehicleName,
      faces: v ? v.shieldFaces : [],
      level: v ? v.shieldLevel : null,
      isGround: ctx.ground || !isCrew,
      seatOnly: seatOnly
    });

    let condDetails = '';
    if (seatOnly) {
      condDetails =
        '<div class="gl-seat-only-t">Seat identity only</div>' +
        '<div class="gl-seat-only-s">Vehicle instruments not reported</div>';
    } else {
      const sp = fmtSpeed(v.speed);
      condDetails =
        '<div class="gl-cond-summary">' +
          '<span>HULL <b class="' + levelTone(v.hull) + '">' + esc(pctText(v.hull)) + '</b></span>' +
          '<span class="gl-dot-sep">·</span>' +
          '<span>SPEED <b>' + esc(sp.v) + (sp.u ? ' ' + esc(sp.u) : '') + '</b></span>' +
          (v.h2 != null ? '<span class="gl-dot-sep">·</span><span>FUEL <b class="' + levelTone(v.h2) + '">' + esc(pctText(v.h2)) + '</b></span>' : '') +
        '</div>' +
        '<div class="gl-cond-note">' + esc(condSvg.matched ? 'Illustrative outline / not component damage' : 'Generic schematic · not an exact class outline') + '</div>';
    }

    const hp = gRatio(vit.health);
    const th = gRatio(vit.thirst);
    const o2 = gRatio(vit.oxygen);
    const hu = gRatio(vit.hunger);

    let breathText = 'NOT REPORTED';
    let breathCls = 'muted';
    if (env.breathable === true) { breathText = 'BREATHABLE'; breathCls = 'good'; }
    else if (env.breathable === false) { breathText = 'UNBREATHABLE'; breathCls = 'crit'; }

    const envMeta = [];
    if (validNum(env.extTempC)) envMeta.push('Outside temperature ' + num(env.extTempC, 1) + '°C');
    if (validNum(vit.gravity)) envMeta.push(num(vit.gravity, 2) + ' G');
    if (validNum(vit.pressure)) envMeta.push(fmtPressureHPa(vit.pressure));
    if (validNum(env.radiation)) envMeta.push('Rads ' + zgRadiationText(env.radiation));
    const envSub = envMeta.length ? envMeta.join(' · ') : 'Environment telemetry not reported';
    const envSubCls = (validNum(env.extTempC) && (env.extTempC < -20 || env.extTempC > 50)) || (validNum(env.radiation) && env.radiation > 0.15) ? 'warn' : 'muted';

    return (
      '<div class="gl-shell gl-surface">' +
        buildAlertBanner(s, ctx, opts) +
        '<div class="gl-surface-grid">' +
          '<section class="gl-card gl-surf-cond">' +
            '<div class="gl-sec-lbl">' + (isCrew ? 'CREW SEAT' : 'VEHICLE CONDITION') + '</div>' +
            condSvg.html +
            condDetails +
          '</section>' +
          '<div class="gl-surf-side">' +
            '<section class="gl-card gl-surf-vitals">' +
              '<div class="gl-sec-lbl">' + (isCrew ? 'CREW VITALS' : 'DRIVER STATUS') + '</div>' +
              glBar('HEALTH', hp) +
              glBar('HYDRATION', th) +
              '<div class="gl-vit-foot">' +
                'OXYGEN <b>' + esc(pctText(o2)) + '</b> · Nutrition <b>' + esc(pctText(hu)) + '</b>' +
                (validNum(vit.heartRate) ? ' · HR <b>' + num(vit.heartRate, 0) + ' bpm</b>' : '') +
              '</div>' +
            '</section>' +
            '<section class="gl-card gl-surf-env">' +
              '<div class="gl-sec-lbl">ENVIRONMENT</div>' +
              '<div class="gl-env-big ' + breathCls + '">' + esc(breathText) + '</div>' +
              '<div class="gl-env-sub ' + envSubCls + '">' + esc(envSub) + '</div>' +
            '</section>' +
          '</div>' +
        '</div>' +
        buildObjectiveCard(a, 'NEXT OBJECTIVE') +
        buildFooter() +
      '</div>'
    );
  }

  // ---------- 3. ON-FOOT MOBIGLAS REDESIGN (Smoked-Glass Aesthetic) ----------
  function mobiArcGauge(opts) {
    // 260-degree open arc gauge matching Aaron's mobiGlas reference
    const r = 24;
    const circ = 2 * Math.PI * r;
    const arcLen = circ * 0.75; // 270 deg
    const frac = validNum(opts.ratio) ? Math.max(0, Math.min(1, opts.ratio)) : 0;
    const fillLen = opts.ratio == null ? 0 : arcLen * frac;
    const color = opts.color || '#7dd3fc';
    return (
      '<div class="mg-gauge-tile">' +
        '<svg class="mg-arc-svg" viewBox="0 0 64 64">' +
          '<circle cx="32" cy="32" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="4.5" stroke-dasharray="' + arcLen.toFixed(1) + ' ' + circ.toFixed(1) + '" stroke-linecap="round" transform="rotate(135 32 32)"/>' +
          (opts.ratio != null
            ? '<circle cx="32" cy="32" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="4.5" stroke-dasharray="' + fillLen.toFixed(1) + ' ' + circ.toFixed(1) + '" stroke-linecap="round" transform="rotate(135 32 32)"/>'
            : '') +
          '<text x="32" y="36" text-anchor="middle" class="mg-arc-ic" fill="' + (opts.ratio != null ? '#e2f1ff' : '#64748b') + '">' + esc(opts.icon) + '</text>' +
        '</svg>' +
        '<div class="mg-gauge-val">' + esc(opts.value) + '</div>' +
        '<div class="mg-gauge-lbl">' + esc(opts.label) + '</div>' +
      '</div>'
    );
  }

  function renderOnFootMobiGlas(s, ctx, opts) {
    const a = s.actor || {};
    const vit = a.vitals || {};
    const env = a.environment || {};
    const hp = gRatio(vit.health);
    const o2 = gRatio(vit.oxygen);
    const hu = gRatio(vit.hunger);
    const th = gRatio(vit.thirst);
    // Overall health is never treated as a downed/incapacitated state; only an
    // actual reported downed state could do that, and the SDK has none.
    const lowHealth = hp != null && hp <= 0.05;

    // Body temp normalized cleanly across 30..44 C for arc fill
    const tempRatio = validNum(vit.tempC) ? Math.max(0, Math.min(1, (vit.tempC - 30) / 14)) : null;
    const hrRatio = validNum(vit.heartRate) ? Math.max(0, Math.min(1, (vit.heartRate - 40) / 140)) : null;
    const bdlVal = validNum(vit.intoxication) ? vit.intoxication : null;
    const bdlRatio = bdlVal != null ? Math.max(0, Math.min(1, bdlVal / 3)) : null;

    const hpColor = hp == null ? '#64748b' : (hp <= 0.25 ? '#ff5a5f' : hp <= 0.60 ? '#f59e0b' : '#f87171');
    const o2Color = o2 == null ? '#64748b' : (o2 <= 0.30 ? '#ff5a5f' : '#60a5fa');
    const bdlColor = bdlVal != null && bdlVal > 0 ? '#fb923c' : '#94a3b8';

    const gauges =
      mobiArcGauge({ icon: '+', value: pctText(hp), label: 'HEALTH', ratio: hp, color: hpColor }) +
      mobiArcGauge({ icon: '°C', value: validNum(vit.tempC) ? num(vit.tempC, 1) + '°C' : '—', label: 'TEMP', ratio: tempRatio, color: '#38bdf8' }) +
      mobiArcGauge({ icon: '♥', value: validNum(vit.heartRate) ? num(vit.heartRate, 0) + ' bpm' : '—', label: 'HEART', ratio: hrRatio, color: '#e2f1ff' }) +
      mobiArcGauge({ icon: 'O₂', value: pctText(o2), label: 'OXYGEN', ratio: o2, color: o2Color }) +
      mobiArcGauge({ icon: 'Rx', value: zgBdlText(bdlVal), label: 'BDL', ratio: bdlRatio, color: bdlColor });

    // 5-Gauge Environment Strip (Gravity, Atmosphere, Pressure, Ext Temp, Radiation)
    let atmoVal = '—';
    let atmoCls = 'muted';
    atmoVal = zgAtmosphereText(env.breathable);
    if (env.breathable === true) atmoCls = 'good';
    else if (env.breathable === false) atmoCls = 'crit';

    const envStrip =
      '<div class="mg-env-item">' +
        '<div class="mg-env-ic">G</div>' +
        '<div class="mg-env-v">' + (validNum(vit.gravity) ? num(vit.gravity, 2) + ' G' : '—') + '</div>' +
        '<div class="mg-env-k">GRAVITY</div>' +
      '</div>' +
      '<div class="mg-env-item">' +
        '<div class="mg-env-ic">O₂</div>' +
        '<div class="mg-env-v ' + atmoCls + '">' + esc(atmoVal) + '</div>' +
        '<div class="mg-env-k">ATMO</div>' +
      '</div>' +
      '<div class="mg-env-item">' +
        '<div class="mg-env-ic">P</div>' +
        '<div class="mg-env-v">' + esc(fmtPressureHPa(vit.pressure)) + '</div>' +
        '<div class="mg-env-k">PRESSURE</div>' +
      '</div>' +
      '<div class="mg-env-item">' +
        '<div class="mg-env-ic">°C</div>' +
        '<div class="mg-env-v">' + (validNum(env.extTempC) ? num(env.extTempC, 0) + '°C' : '—') + '</div>' +
        '<div class="mg-env-k">EXT TEMP</div>' +
      '</div>' +
      '<div class="mg-env-item">' +
        '<div class="mg-env-ic">☢</div>' +
        '<div class="mg-env-v">' + zgRadiationText(env.radiation) + '</div>' +
        '<div class="mg-env-k">RADIATION</div>' +
      '</div>';

    // Location & Law
    const locArr = Array.isArray(a.location) ? a.location.filter(Boolean) : [];
    const locMain = locArr.length ? locArr[locArr.length - 1] : 'Unknown Location';
    const jur = zgJurisdictionText(a.jurisdiction);
    const cs = a.crimeStat || 0;
    const arm = zgArmisticeText(a.armistice).toUpperCase();

    // Notifications (recent live events or jurisdiction summary)
    const evList = Array.isArray(s.events) ? s.events.slice(-3).reverse() : [];
    const builtNotifs = evList.map(function (ev) {
      const msg = ev.msg || ev.message || ev.text || ev.title || ev.detail || ev.kind || ev.type || '';
      return msg ? '<div class="mg-notif-row"><span class="mg-notif-bar"></span><span>' + esc(msg) + '</span></div>' : '';
    }).filter(Boolean);
    const notifRows = builtNotifs.length
      ? builtNotifs.join('')
      : '<div class="mg-notif-row"><span class="mg-notif-bar"></span><span>Jurisdiction: ' + esc(jur) + '</span></div>' +
        '<div class="mg-notif-row"><span class="mg-notif-bar"></span><span>Status: ' + esc(arm) + '</span></div>';

    // Contracts
    const c = a.contract;
    const contractHtml = (c && (c.title || c.objective))
      ? '<div class="mg-ct-title">' + esc(c.title || 'Tracked Mission') + '</div>' +
        '<div class="mg-ct-obj">' + esc(c.objective || 'In progress') + '</div>' +
        (c.total > 0 ? '<div class="mg-ct-prog">' + c.done + ' / ' + c.total + ' OBJECTIVES</div>' : '')
      : '<div class="mg-ct-empty">NO MISSION TRACKED</div>' +
        '<div class="mg-ct-sub">Objectives are tracked via the Contract Manager app.</div>';

    return (
      '<div class="gl-shell gl-mobiglas">' +
        buildAlertBanner(s, ctx, opts) +
        '<div class="mg-grid">' +
          // Left column (landscape) / bottom-half (portrait): Contracts, Notifications, Law
          '<div class="mg-col-left">' +
            '<section class="mg-card mg-contracts">' +
              '<div class="mg-card-head"><span>CONTRACTS</span><span class="mg-chip">MOBIGLAS</span></div>' +
              '<div class="mg-card-body">' + contractHtml + '</div>' +
            '</section>' +
            '<section class="mg-card mg-notifs">' +
              '<div class="mg-card-head"><span>NOTIFICATIONS</span><span class="mg-chip">LIVE</span></div>' +
              '<div class="mg-card-body">' + notifRows + '</div>' +
            '</section>' +
            '<section class="mg-card mg-law">' +
              '<div class="mg-card-head"><span>LAW &amp; LOCATION</span><span class="mg-chip">' + esc(arm) + '</span></div>' +
              '<div class="mg-law-row">' +
                '<div class="mg-law-box"><div class="mg-law-v">' + esc(jur.toUpperCase()) + '</div><div class="mg-law-k">' + esc(locMain) + '</div></div>' +
                '<div class="mg-law-box ' + (cs > 0 ? 'crit' : 'good') + '"><div class="mg-law-v">CS ' + cs + '</div><div class="mg-law-k">' + (cs > 0 ? 'CRIMESTAT' : 'CLEAN') + '</div></div>' +
              '</div>' +
            '</section>' +
          '</div>' +

          // Center/Main column: Health Panel (silhouette + 5 arc gauges + sustenance) + 5-Gauge Environment Strip
          '<div class="mg-col-main">' +
            '<section class="mg-card mg-health">' +
              '<div class="mg-card-head"><span>HEALTH · OVERALL BIOMETRICS</span><span>' + (lowHealth ? '<span class="mg-chip mg-chip-low" title="App threshold: overall health at or below 5%">LOW HEALTH · APP THRESHOLD</span> ' : '') + '<span class="mg-chip">' + esc(ctx.mode === 'EVA' ? 'EVA SUIT' : 'ON FOOT') + '</span></span></div>' +
              '<div class="mg-health-body">' +
                '<div class="mg-anat-wrap">' +
                  global.ZG_VEHICLES.renderMobiAnatomySVG(hp, false) +
                  '<div class="mg-anat-note">Overall status only · no limb injury feed</div>' +
                '</div>' +
                '<div class="mg-gauges-col">' + gauges + '</div>' +
              '</div>' +
              '<div class="mg-sust-row">' +
                glBar('NUTRITION', hu) +
                glBar('HYDRATION', th) +
              '</div>' +
            '</section>' +
            '<section class="mg-card mg-env">' +
              '<div class="mg-card-head"><span>ENVIRONMENT</span><span class="mg-chip">SUIT SENSORS</span></div>' +
              '<div class="mg-env-strip">' + envStrip + '</div>' +
            '</section>' +
          '</div>' +
        '</div>' +
        buildFooter() +
      '</div>'
    );
  }

  function render(container, s, ctx, opts) {
    if (!container) return;
    let html = '';
    if (ctx.mode === 'ON_FOOT' || ctx.mode === 'EVA') {
      html = renderOnFootMobiGlas(s, ctx, opts);
    } else if (ctx.mode === 'GROUND' || ctx.mode === 'SEATED' || (!ctx.hasVehicleTelemetry && (ctx.mode === 'MINING' || ctx.mode === 'SALVAGE'))) {
      html = renderSurfaceOrSeatedGlance(s, ctx, opts);
    } else {
      html = renderCockpitGlance(s, ctx, opts);
    }
    container.innerHTML = html;
  }

  global.ZG_GLANCE = {
    render: render,
    toggleAlertDrawer: toggleAlertDrawer,
    isAlertDrawerOpen: function () { return alertDrawerOpen; }
  };
})(window);
