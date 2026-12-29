// ---------- ZG Telemetry Deck: Shared Exact-Class Original SVG Vehicle Registry ----------
// 100% original reference-informed geometric top-down schematic vectors (zero ripped CIG/manufacturer assets).
// Data lives in web/vehicles_data.js (159 distinct vehicle outlines, 167 poses) + honest generic fallbacks.
(function (global) {
  'use strict';

  const STROKE = 'var(--accent, #5eead4)';
  const STROKE_DIM = 'rgba(180, 235, 225, 0.35)';
  const FILL = 'rgba(94, 234, 212, 0.08)';
  const FILL_HI = 'rgba(94, 234, 212, 0.16)';

  const REGISTRY = Array.isArray(global.ZG_VEHICLES_DATA) ? global.ZG_VEHICLES_DATA : [];

  // Verified live vehicle.transformation -> pose map.
  // Intentionally empty until each ship's exact Star Citizen 5.0 telemetry transformation
  // enum polarity is verified in-game (never guessed from landing gear or VTOL).
  // Example once verified: VERIFIED_TRANSFORMATION_MAP.corsair = { DEPLOYED: 'extended', RETRACTED: 'folded' };
  const VERIFIED_TRANSFORMATION_MAP = Object.create(null);

  const GENERIC_SHIP_SVG =
    '<g stroke="' + STROKE + '" stroke-linejoin="round" stroke-linecap="round">' +
      '<path d="M80 34 L90 54 L94 74 L115 96 L115 104 L94 98 L90 120 L70 120 L66 98 L45 104 L45 96 L66 74 L70 54 Z" fill="' + FILL + '" stroke-width="1.7"/>' +
      '<path d="M80 49 L85 68 L75 68 Z" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
      '<line x1="80" y1="68" x2="80" y2="115" stroke="' + STROKE_DIM + '" stroke-width="1"/>' +
    '</g>';

  const GENERIC_GROUND_SVG =
    '<g stroke="' + STROKE + '" stroke-linejoin="round" stroke-linecap="round">' +
      '<rect x="52" y="48" width="10" height="22" rx="2.5" fill="' + FILL_HI + '" stroke-width="1.4"/>' +
      '<rect x="98" y="48" width="10" height="22" rx="2.5" fill="' + FILL_HI + '" stroke-width="1.4"/>' +
      '<rect x="52" y="92" width="10" height="22" rx="2.5" fill="' + FILL_HI + '" stroke-width="1.4"/>' +
      '<rect x="98" y="92" width="10" height="22" rx="2.5" fill="' + FILL_HI + '" stroke-width="1.4"/>' +
      '<rect x="64" y="42" width="32" height="78" rx="6" fill="' + FILL + '" stroke-width="1.7"/>' +
      '<rect x="69" y="54" width="22" height="18" rx="2" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
    '</g>';

  // Manufacturer display-name prefixes stripped when generating display-name token patterns.
  const MFR_PREFIXES = [
    ['CONSOLIDATED', 'OUTLAND'],
    ['ROBERTS', 'SPACE', 'INDUSTRIES'],
    ['CRUSADER', 'INDUSTRIES'],
    ['AEGIS', 'DYNAMICS'],
    ['ANVIL', 'AEROSPACE'],
    ['DRAKE', 'INTERPLANETARY'],
    ['ORIGIN', 'JUMPWORKS'],
    ['ARGO', 'ASTRONAUTICS'],
    ['TUMBRIL', 'LAND', 'SYSTEMS'],
    ['GREYCAT', 'INDUSTRIAL'],
    ['AEGIS'], ['ANVIL'], ['ARGO'], ['AOPOA'], ['BANU'], ['CRUSADER'],
    ['DRAKE'], ['ESPERIA'], ['GATAC'], ['GREYCAT'], ['KRUGER'],
    ['MIRAI'], ['MISC'], ['ORIGIN'], ['RSI'], ['TUMBRIL'], ['VANDUUL']
  ];

  function zgTokens(str) {
    return String(str || '').toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  }

  function normClassId(str) {
    return zgTokens(str).join('_');
  }

  function stripMfrPrefix(toks) {
    for (let i = 0; i < MFR_PREFIXES.length; i++) {
      const p = MFR_PREFIXES[i];
      if (toks.length > p.length) {
        let ok = true;
        for (let j = 0; j < p.length; j++) {
          if (toks[j] !== p[j]) { ok = false; break; }
        }
        if (ok) return toks.slice(p.length);
      }
    }
    return toks;
  }

  // Build exact class-ID map, longest-first prefix list, and longest-first token patterns.
  const EXACT_CLASS_MAP = Object.create(null);
  const PREFIX_LIST = [];
  const TOKEN_PATTERNS = [];
  const SEEN_TOKEN_KEYS = Object.create(null);

  function addTokenPattern(toks, entry) {
    if (!toks || !toks.length) return;
    const key = toks.join('_');
    if (SEEN_TOKEN_KEYS[key]) return;
    SEEN_TOKEN_KEYS[key] = true;
    TOKEN_PATTERNS.push({
      tokens: toks,
      len: toks.length,
      chars: key.length,
      entry: entry
    });
  }

  for (let i = 0; i < REGISTRY.length; i++) {
    const e = REGISTRY[i];
    const cids = Array.isArray(e.classIds) ? e.classIds : [];
    for (let j = 0; j < cids.length; j++) {
      const cid = normClassId(cids[j]);
      if (!cid) continue;
      if (!EXACT_CLASS_MAP[cid]) {
        EXACT_CLASS_MAP[cid] = e;
        PREFIX_LIST.push({ cid: cid, prefix: cid + '_', entry: e });
      }
      // Class ID without manufacturer prefix (e.g. MISC_HULL_C -> ['HULL', 'C'])
      const parts = cid.split('_');
      if (parts.length >= 2) {
        addTokenPattern(parts.slice(1), e);
      }
    }
    // Entry key tokens (e.g. 'c2_hercules' -> ['C2', 'HERCULES'])
    addTokenPattern(zgTokens(e.key), e);
    // Label tokens without manufacturer prefix (e.g. 'Greycat ROC-DS' -> ['ROC', 'DS'])
    addTokenPattern(stripMfrPrefix(zgTokens(e.label)), e);
    // Explicit aliases (e.g. 'NURSA' -> ursa)
    const al = Array.isArray(e.aliases) ? e.aliases : [];
    for (let j = 0; j < al.length; j++) {
      addTokenPattern(zgTokens(al[j]), e);
    }
  }

  PREFIX_LIST.sort(function (a, b) {
    return b.cid.length - a.cid.length;
  });

  TOKEN_PATTERNS.sort(function (a, b) {
    if (b.len !== a.len) return b.len - a.len;
    return b.chars - a.chars;
  });

  function hasContiguousTokens(hay, needle) {
    const nLen = needle.length;
    if (nLen === 0 || hay.length < nLen) return false;
    for (let i = 0; i <= hay.length - nLen; i++) {
      let ok = true;
      for (let j = 0; j < nLen; j++) {
        if (hay[i + j] !== needle[j]) { ok = false; break; }
      }
      if (ok) return true;
    }
    return false;
  }

  function hasAllTokens(hay, needle) {
    if (needle.length < 2 || hay.length < needle.length) return false;
    for (let j = 0; j < needle.length; j++) {
      if (hay.indexOf(needle[j]) === -1) return false;
    }
    return true;
  }

  function entryForString(str) {
    const norm = normClassId(str);
    if (!norm) return null;
    // Tier 1a: exact normalized class ID match
    if (EXACT_CLASS_MAP[norm]) return EXACT_CLASS_MAP[norm];
    // Tier 1b: longest underscore-bounded class ID prefix match (e.g. TMBL_CYCLONE_RC_PU, TMBL_CYCLONE_SCITEM_SEAT_...)
    for (let i = 0; i < PREFIX_LIST.length; i++) {
      if (norm.startsWith(PREFIX_LIST[i].prefix)) return PREFIX_LIST[i].entry;
    }
    // Tier 2a: longest contiguous multi-token / token match
    const toks = norm.split('_');
    for (let i = 0; i < TOKEN_PATTERNS.length; i++) {
      if (hasContiguousTokens(toks, TOKEN_PATTERNS[i].tokens)) {
        return TOKEN_PATTERNS[i].entry;
      }
    }
    // Tier 2b: longest unordered multi-token match (2+ tokens, e.g. 'F7C Hornet' vs 'Hornet F7C')
    for (let i = 0; i < TOKEN_PATTERNS.length; i++) {
      if (TOKEN_PATTERNS[i].len >= 2 && hasAllTokens(toks, TOKEN_PATTERNS[i].tokens)) {
        return TOKEN_PATTERNS[i].entry;
      }
    }
    return null;
  }

  // A trustworthy class ID carries a manufacturer prefix and an underscore
  // (e.g. ANVL_Carrack). Plain words are treated as display names.
  function isClassId(str) {
    const t = String(str || '').trim();
    if (!t || t.indexOf('_') === -1) return false;
    const first = t.split('_')[0].toUpperCase();
    return /^[A-Z]{3,5}$/.test(first);
  }

  function selectPose(entry, vehicle, poseOverride) {
    const poses = entry.poses || {};
    if (poseOverride && poses[poseOverride]) return poseOverride;
    const vmap = VERIFIED_TRANSFORMATION_MAP[entry.key];
    if (vmap && vehicle && vehicle.transformation) {
      const state = String(vehicle.transformation).toUpperCase().trim();
      if (vmap[state] && poses[vmap[state]]) return vmap[state];
    }
    if (entry.defaultPose && poses[entry.defaultPose]) return entry.defaultPose;
    const keys = Object.keys(poses);
    return keys.length ? keys[0] : 'standard';
  }

  function hit(e, isGround, vehicle, poseOverride) {
    if (e) {
      const poseName = selectPose(e, vehicle, poseOverride);
      const inner = (e.poses && e.poses[poseName]) || '';
      return {
        key: e.key,
        label: e.label,
        matched: true,
        kind: e.kind,
        activePose: poseName,
        availablePoses: Object.keys(e.poses || {}),
        svg: '<g style="color:' + STROKE + '">' + inner + '</g>'
      };
    }
    return {
      key: isGround ? 'generic_ground' : 'generic_ship',
      label: isGround ? 'Ground Vehicle' : 'Spacecraft',
      matched: false,
      kind: isGround ? 'ground' : 'ship',
      activePose: 'standard',
      availablePoses: ['standard'],
      svg: isGround ? GENERIC_GROUND_SVG : GENERIC_SHIP_SVG
    };
  }

  // ---------- Class-ID-first silhouette matching ----------
  // A present class ID is authoritative: a Carrack renamed "Liberator"
  // (class ANVL_Carrack, display name "Liberator") must NOT get the Liberator outline.
  // Display names / seat identities are only consulted when no trustworthy class ID was reported.
  function resolveVehicleSilhouette(vehicle, fallbackName, isGround, poseOverride) {
    const cls = vehicle && vehicle.className ? String(vehicle.className).trim() : '';
    if (cls && isClassId(cls)) {
      return hit(entryForString(cls), isGround, vehicle, poseOverride);
    }
    const candidates = [cls, vehicle && vehicle.name, fallbackName];
    for (let i = 0; i < candidates.length; i++) {
      if (!candidates[i]) continue;
      const e = entryForString(candidates[i]);
      if (e) return hit(e, isGround, vehicle, poseOverride);
    }
    return hit(null, isGround, vehicle, poseOverride);
  }

  function isValidFace(v) {
    return v != null && typeof v === 'number' && !isNaN(v) && isFinite(v) && v >= 0;
  }

  function faceColor(v) {
    if (!isValidFace(v)) return 'rgba(180, 210, 205, 0.25)';
    if (v <= 0.25) return 'var(--crit, #ef4444)';
    if (v <= 0.58) return 'var(--warn, #f59e0b)';
    return 'var(--accent, #5eead4)';
  }

  function facePctText(v) {
    if (!isValidFace(v)) return '—';
    return Math.round(Math.max(0, Math.min(1, v)) * 100) + '%';
  }

  // Shared Vehicle Condition SVG with exact-class silhouette + real shield arcs (1/2/4 faces).
  // Prints each face value ONCE around the ring (never duplicates sector readouts).
  function renderVehicleConditionSVG(opts) {
    opts = opts || {};
    const sil = resolveVehicleSilhouette(opts.vehicle, opts.fallbackName, opts.isGround, opts.pose);
    const faces = Array.isArray(opts.faces) ? opts.faces : [];
    const level = isValidFace(opts.level) ? opts.level : null;
    const seatOnly = Boolean(opts.seatOnly);
    const compact = Boolean(opts.compact);

    if (seatOnly) {
      return {
        matched: sil.matched,
        html:
          '<div class="vc-svg-stage seat-only">' +
            '<svg class="vc-svg" viewBox="24 24 112 112" aria-label="' + sil.label + '">' + sil.svg + '</svg>' +
          '</div>'
      };
    }

    let arcs = '';
    let labels = '';
    const has4 = faces.length >= 4;
    const has2 = faces.length === 2;
    const has1 = faces.length === 1;

    if (has4) {
      // Standard 4-quadrant arcs at r=58 around (80,80): Front (top), Aft (bottom), Port (left), Stbd (right)
      arcs =
        '<path d="M 45 34 A 58 58 0 0 1 115 34" stroke="' + faceColor(faces[0]) + '" stroke-width="6.5" stroke-linecap="round" fill="none"/>' +
        '<path d="M 115 126 A 58 58 0 0 1 45 126" stroke="' + faceColor(faces[1]) + '" stroke-width="6.5" stroke-linecap="round" fill="none"/>' +
        '<path d="M 34 115 A 58 58 0 0 1 34 45" stroke="' + faceColor(faces[2]) + '" stroke-width="6.5" stroke-linecap="round" fill="none"/>' +
        '<path d="M 126 45 A 58 58 0 0 1 126 115" stroke="' + faceColor(faces[3]) + '" stroke-width="6.5" stroke-linecap="round" fill="none"/>';
      if (!compact) {
        labels =
          '<div class="vc-fl vc-fl-top" style="color:' + faceColor(faces[0]) + '">FRONT <b>' + facePctText(faces[0]) + '</b></div>' +
          '<div class="vc-fl vc-fl-bot" style="color:' + faceColor(faces[1]) + '">AFT <b>' + facePctText(faces[1]) + '</b></div>' +
          '<div class="vc-fl vc-fl-left" style="color:' + faceColor(faces[2]) + '">PORT <b>' + facePctText(faces[2]) + '</b></div>' +
          '<div class="vc-fl vc-fl-right" style="color:' + faceColor(faces[3]) + '"><b>' + facePctText(faces[3]) + '</b> STBD</div>';
      }
    } else if (has2) {
      arcs =
        '<path d="M 27 72 A 58 58 0 0 1 133 72" stroke="' + faceColor(faces[0]) + '" stroke-width="6.5" stroke-linecap="round" fill="none"/>' +
        '<path d="M 133 88 A 58 58 0 0 1 27 88" stroke="' + faceColor(faces[1]) + '" stroke-width="6.5" stroke-linecap="round" fill="none"/>';
      if (!compact) {
        labels =
          '<div class="vc-fl vc-fl-top" style="color:' + faceColor(faces[0]) + '">FRONT <b>' + facePctText(faces[0]) + '</b></div>' +
          '<div class="vc-fl vc-fl-bot" style="color:' + faceColor(faces[1]) + '">AFT <b>' + facePctText(faces[1]) + '</b></div>';
      }
    } else if (has1) {
      // BUBBLE SHIELD is reserved for exactly one reported shield face.
      const val = faces[0];
      arcs = '<circle cx="80" cy="80" r="58" stroke="' + faceColor(val) + '" stroke-width="6" fill="none" stroke-dasharray="14 5"/>';
      if (!compact) {
        labels =
          '<div class="vc-fl vc-fl-top" style="color:' + faceColor(val) + '">BUBBLE SHIELD <b>' + facePctText(val) + '</b></div>';
      }
    } else if (level != null) {
      // Only aggregate shield health reported: neutral ring, layout unknown.
      arcs = '<circle cx="80" cy="80" r="58" stroke="rgba(180,210,205,0.45)" stroke-width="5" fill="none"/>';
      if (!compact) {
        labels =
          '<div class="vc-fl vc-fl-top" style="color:var(--muted)">SHIELDS <b>' + facePctText(level) + '</b> · LAYOUT NOT REPORTED</div>';
      }
    } else {
      arcs = '<circle cx="80" cy="80" r="58" stroke="rgba(180,210,205,0.16)" stroke-width="5" fill="none" stroke-dasharray="6 6"/>';
      if (!compact) {
        labels = '<div class="vc-fl vc-fl-top" style="color:var(--muted)">SHIELDS NOT REPORTED</div>';
      }
    }

    return {
      matched: sil.matched,
      html:
        '<div class="vc-svg-stage' + (compact ? ' compact' : '') + '">' +
          labels +
          '<svg class="vc-svg" viewBox="0 0 160 160" aria-label="' + sil.label + '">' +
            '<circle cx="80" cy="80" r="58" stroke="rgba(255,255,255,0.06)" stroke-width="6.5" fill="none"/>' +
            arcs +
            sil.svg +
          '</svg>' +
        '</div>'
    };
  }

  // Original stylized anatomical wireframe silhouette for the On-Foot mobiGlas Health panel.
  // Tinted cleanly by overall health/downed state ONLY (zero faked per-limb injuries).
  function renderMobiAnatomySVG(healthRatio, downed) {
    let tone = '#9ad8ff';
    let glow = 'rgba(154, 216, 255, 0.28)';
    if (downed || (healthRatio != null && healthRatio <= 0.25)) {
      tone = '#ff5a5f';
      glow = 'rgba(255, 90, 95, 0.32)';
    } else if (healthRatio != null && healthRatio <= 0.6) {
      tone = '#f59e0b';
      glow = 'rgba(245, 158, 11, 0.28)';
    } else if (healthRatio == null) {
      tone = '#94a3b8';
      glow = 'rgba(148, 163, 184, 0.18)';
    }

    return (
      '<svg class="mg-anatomy-svg" viewBox="0 0 140 270" aria-label="Overall Suit Biometrics Silhouette">' +
        '<defs>' +
          '<radialGradient id="mgBodyGlow" cx="50%" cy="42%" r="52%">' +
            '<stop offset="0%" stop-color="' + glow + '"/>' +
            '<stop offset="100%" stop-color="rgba(0,0,0,0)"/>' +
          '</radialGradient>' +
        '</defs>' +
        '<ellipse cx="70" cy="128" rx="52" ry="118" fill="url(#mgBodyGlow)"/>' +
        // Subtle biometric grid ticks
        '<g stroke="rgba(200,235,255,0.10)" stroke-width="0.7">' +
          '<line x1="16" y1="54" x2="124" y2="54"/>' +
          '<line x1="16" y1="110" x2="124" y2="110"/>' +
          '<line x1="16" y1="166" x2="124" y2="166"/>' +
          '<line x1="16" y1="222" x2="124" y2="222"/>' +
        '</g>' +
        // Stylized human outline + clean internal skeletal/suit telemetry lines
        '<g stroke="' + tone + '" fill="rgba(180,230,255,0.06)" stroke-linecap="round" stroke-linejoin="round">' +
          // Head & neck
          '<ellipse cx="70" cy="27" rx="12" ry="15" stroke-width="1.7"/>' +
          '<path d="M64 41 L64 49 L76 49 L76 41" fill="none" stroke-width="1.4"/>' +
          // Shoulders & torso
          '<path d="M44 56 Q56 48 70 49 Q84 48 96 56 L92 98 L88 128 L52 128 L48 98 Z" stroke-width="1.8"/>' +
          // Ribcage schematic arcs
          '<path d="M55 64 Q70 60 85 64 M56 73 Q70 69 84 73 M58 82 Q70 79 82 82 M60 91 Q70 88 80 91" fill="none" stroke-width="1.1" opacity="0.7"/>' +
          '<line x1="70" y1="51" x2="70" y2="124" fill="none" stroke-width="1.2" opacity="0.75"/>' +
          // Pelvis
          '<path d="M52 128 L88 128 L91 143 L76 149 L64 149 L49 143 Z" stroke-width="1.6"/>' +
          // Left arm
          '<path d="M44 56 L33 96 L24 134 L28 142 L34 136 L42 100 L48 72" stroke-width="1.6"/>' +
          // Right arm
          '<path d="M96 56 L107 96 L116 134 L112 142 L106 136 L98 100 L92 72" stroke-width="1.6"/>' +
          // Left leg
          '<path d="M51 144 L55 198 L53 248 L47 256 L61 256 L63 246 L66 196 L68 149" stroke-width="1.7"/>' +
          // Right leg
          '<path d="M89 144 L85 198 L87 248 L93 256 L79 256 L77 246 L74 196 L72 149" stroke-width="1.7"/>' +
          // Joint telemetry nodes
          '<circle cx="44" cy="58" r="2.2" fill="' + tone + '"/>' +
          '<circle cx="96" cy="58" r="2.2" fill="' + tone + '"/>' +
          '<circle cx="70" cy="74" r="2.5" fill="' + tone + '"/>' +
          '<circle cx="59" cy="198" r="2" fill="' + tone + '"/>' +
          '<circle cx="81" cy="198" r="2" fill="' + tone + '"/>' +
        '</g>' +
      '</svg>'
    );
  }

  global.ZG_VEHICLES = {
    registry: REGISTRY,
    verifiedTransformationMap: VERIFIED_TRANSFORMATION_MAP,
    resolve: resolveVehicleSilhouette,
    renderConditionSVG: renderVehicleConditionSVG,
    renderMobiAnatomySVG: renderMobiAnatomySVG,
    isValidFace: isValidFace,
    faceColor: faceColor,
    facePctText: facePctText
  };
})(window);
