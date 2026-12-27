// ---------- ZG Telemetry Deck v4.1.1: Shared Exact-Class Original SVG Vehicle Registry ----------
// 100% original geometric top-down schematic vectors (zero ripped CIG/manufacturer assets).
// First batch (6 exact classes): Anvil Liberator, Tumbril Cyclone, RSI Ursa, Argo MOLE,
// Drake Vulture, Aegis Gladius — plus honest generic fallbacks for other hulls.
(function (global) {
  'use strict';

  const STROKE = 'var(--accent, #5eead4)';
  const STROKE_DIM = 'rgba(180, 235, 225, 0.35)';
  const FILL = 'rgba(94, 234, 212, 0.08)';
  const FILL_HI = 'rgba(94, 234, 212, 0.16)';

  // Each silhouette is drawn in 160x160 centered at (80,80), fitting cleanly within r<=46.
  const REGISTRY = [
    {
      key: 'liberator',
      token: 'LIBERATOR',
      label: 'Anvil Liberator',
      kind: 'ship',
      // Twin-deck flat carrier hull, forward docking prongs, wide mid landing pads, aft offset bridge & dual engines
      svg:
        '<g stroke="' + STROKE + '" stroke-linejoin="round" stroke-linecap="round">' +
          // Main flat carrier hull with twin forward prongs & sloped bow
          '<path d="M62 34 L70 34 L72 42 L88 42 L90 34 L98 34 L106 46 L108 112 L100 124 L60 124 L52 112 L54 46 Z" fill="' + FILL + '" stroke-width="1.8"/>' +
          // Upper forward landing pad + mid-deck pad markings
          '<rect x="61" y="47" width="38" height="22" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
          '<rect x="61" y="73" width="38" height="24" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
          '<line x1="66" y1="58" x2="94" y2="58" stroke="' + STROKE_DIM + '" stroke-width="0.9" stroke-dasharray="3 3"/>' +
          '<line x1="66" y1="85" x2="94" y2="85" stroke="' + STROKE_DIM + '" stroke-width="0.9" stroke-dasharray="3 3"/>' +
          // Side sponsons / armor chines
          '<path d="M54 54 L49 62 L49 106 L53 111" fill="none" stroke-width="1.3"/>' +
          '<path d="M106 54 L111 62 L111 106 L107 111" fill="none" stroke-width="1.3"/>' +
          // Aft bridge superstructure & twin engine nacelles
          '<rect x="68" y="101" width="24" height="14" rx="2" fill="' + FILL_HI + '" stroke-width="1.3"/>' +
          '<rect x="62" y="121" width="12" height="5" rx="1" fill="' + FILL_HI + '" stroke-width="1.2"/>' +
          '<rect x="86" y="121" width="12" height="5" rx="1" fill="' + FILL_HI + '" stroke-width="1.2"/>' +
        '</g>'
    },
    {
      key: 'cyclone',
      token: 'CYCLONE',
      label: 'Tumbril Cyclone',
      kind: 'ground',
      // Rugged 4-wheel buggy: 4 chunky corner wheels, roll-cage cockpit, stubby front bumper, rear cargo/turret bay
      svg:
        '<g stroke="' + STROKE + '" stroke-linejoin="round" stroke-linecap="round">' +
          // Four chunky wheel pods
          '<rect x="48" y="44" width="13" height="25" rx="3" fill="' + FILL_HI + '" stroke-width="1.7"/>' +
          '<rect x="99" y="44" width="13" height="25" rx="3" fill="' + FILL_HI + '" stroke-width="1.7"/>' +
          '<rect x="48" y="92" width="13" height="26" rx="3" fill="' + FILL_HI + '" stroke-width="1.7"/>' +
          '<rect x="99" y="92" width="13" height="26" rx="3" fill="' + FILL_HI + '" stroke-width="1.7"/>' +
          // Suspension struts
          '<line x1="61" y1="56" x2="66" y2="56" stroke-width="1.4"/>' +
          '<line x1="94" y1="56" x2="99" y2="56" stroke-width="1.4"/>' +
          '<line x1="61" y1="105" x2="66" y2="105" stroke-width="1.4"/>' +
          '<line x1="94" y1="105" x2="99" y2="105" stroke-width="1.4"/>' +
          // Central armored chassis + front nose guard
          '<path d="M68 38 L92 38 L96 48 L96 116 L90 122 L70 122 L64 116 L64 48 Z" fill="' + FILL + '" stroke-width="1.8"/>' +
          // Front hood & windshield frame
          '<path d="M69 52 L91 52 L93 64 L67 64 Z" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
          // Open roll-cage cab
          '<rect x="68" y="67" width="24" height="23" rx="2" fill="none" stroke-width="1.2"/>' +
          '<line x1="80" y1="67" x2="80" y2="90" stroke="' + STROKE_DIM + '" stroke-width="0.9"/>' +
          // Rear bed / turret bay
          '<rect x="69" y="94" width="22" height="21" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
        '</g>'
    },
    {
      key: 'ursa',
      token: 'URSA',
      aliases: ['NURSA'],
      label: 'RSI Ursa',
      kind: 'ground',
      // 6-wheel armored rover: 3 wheel pods per side, angled RSI cockpit nose, long boxed bay, dorsal turret ring
      svg:
        '<g stroke="' + STROKE + '" stroke-linejoin="round" stroke-linecap="round">' +
          // 6 wheel pods (3 per side)
          '<rect x="50" y="45" width="10" height="19" rx="2.5" fill="' + FILL_HI + '" stroke-width="1.5"/>' +
          '<rect x="100" y="45" width="10" height="19" rx="2.5" fill="' + FILL_HI + '" stroke-width="1.5"/>' +
          '<rect x="50" y="72" width="10" height="19" rx="2.5" fill="' + FILL_HI + '" stroke-width="1.5"/>' +
          '<rect x="100" y="72" width="10" height="19" rx="2.5" fill="' + FILL_HI + '" stroke-width="1.5"/>' +
          '<rect x="50" y="99" width="10" height="19" rx="2.5" fill="' + FILL_HI + '" stroke-width="1.5"/>' +
          '<rect x="100" y="99" width="10" height="19" rx="2.5" fill="' + FILL_HI + '" stroke-width="1.5"/>' +
          // Armored rover body
          '<path d="M70 35 L90 35 L99 47 L99 119 L92 125 L68 125 L61 119 L61 47 Z" fill="' + FILL + '" stroke-width="1.8"/>' +
          // Angled RSI forward canopy
          '<path d="M68 42 L92 42 L95 57 L65 57 Z" fill="' + FILL_HI + '" stroke-width="1.2"/>' +
          // Dorsal remote turret ring
          '<circle cx="80" cy="72" r="7" fill="' + FILL_HI + '" stroke-width="1.2"/>' +
          '<line x1="80" y1="65" x2="80" y2="59" stroke-width="1.4"/>' +
          // Rear cabin / medbay hatch lines
          '<rect x="67" y="84" width="26" height="33" rx="1.5" fill="none" stroke="' + STROKE_DIM + '" stroke-width="1"/>' +
          '<line x1="67" y1="100" x2="93" y2="100" stroke="' + STROKE_DIM + '" stroke-width="0.9"/>' +
        '</g>'
    },
    {
      key: 'mole',
      token: 'MOLE',
      label: 'Argo MOLE',
      kind: 'ship',
      // Industrial mining rig: central cockpit + twin side laser pods, wide saddle ore-bag racks, 4 chunky VTOL nacelles
      svg:
        '<g stroke="' + STROKE + '" stroke-linejoin="round" stroke-linecap="round">' +
          // Twin forward outrigger mining laser pods + center nose pod
          '<rect x="74" y="34" width="12" height="14" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.4"/>' +
          '<rect x="52" y="45" width="11" height="16" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.4"/>' +
          '<rect x="97" y="45" width="11" height="16" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.4"/>' +
          // Central boxy industrial fuselage
          '<path d="M66 44 L94 44 L98 58 L98 114 L92 122 L68 122 L62 114 L62 58 Z" fill="' + FILL + '" stroke-width="1.8"/>' +
          // Lateral ore-bag saddle pods (3 per side)
          '<rect x="51" y="68" width="9" height="10" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
          '<rect x="51" y="81" width="9" height="10" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
          '<rect x="51" y="94" width="9" height="10" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
          '<rect x="100" y="68" width="9" height="10" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
          '<rect x="100" y="81" width="9" height="10" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
          '<rect x="100" y="94" width="9" height="10" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
          // Aft heavy VTOL thruster nacelles
          '<rect x="44" y="106" width="14" height="16" rx="2" fill="' + FILL_HI + '" stroke-width="1.5"/>' +
          '<rect x="102" y="106" width="14" height="16" rx="2" fill="' + FILL_HI + '" stroke-width="1.5"/>' +
          // Bridge canopy & dorsal spine
          '<rect x="70" y="54" width="20" height="16" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
          '<line x1="80" y1="70" x2="80" y2="116" stroke="' + STROKE_DIM + '" stroke-width="1"/>' +
        '</g>'
    },
    {
      key: 'vulture',
      token: 'VULTURE',
      label: 'Drake Vulture',
      kind: 'ship',
      // Iconic twin long parallel forward salvage prongs, compact cockpit, boxy rear salvage hopper & dual engines
      svg:
        '<g stroke="' + STROKE + '" stroke-linejoin="round" stroke-linecap="round">' +
          // Twin parallel forward salvage arms + main boxy rear hull
          '<path d="M56 34 L67 34 L69 78 L91 78 L93 34 L104 34 L106 86 L108 116 L100 123 L60 123 L52 116 L54 86 Z" fill="' + FILL + '" stroke-width="1.8"/>' +
          // Scraper emitter tips
          '<line x1="58" y1="40" x2="65" y2="40" stroke-width="1.5"/>' +
          '<line x1="95" y1="40" x2="102" y2="40" stroke-width="1.5"/>' +
          // Compact central cockpit pod
          '<rect x="71" y="75" width="18" height="16" rx="2" fill="' + FILL_HI + '" stroke-width="1.3"/>' +
          // Rear salvage processing bay
          '<rect x="61" y="95" width="38" height="20" rx="1.5" fill="' + FILL_HI + '" stroke-width="1.1"/>' +
          '<line x1="61" y1="105" x2="99" y2="105" stroke="' + STROKE_DIM + '" stroke-width="0.9"/>' +
          // Dual rear thrusters
          '<rect x="62" y="121" width="11" height="5" rx="1" fill="' + FILL_HI + '" stroke-width="1.2"/>' +
          '<rect x="87" y="121" width="11" height="5" rx="1" fill="' + FILL_HI + '" stroke-width="1.2"/>' +
        '</g>'
    },
    {
      key: 'gladius',
      token: 'GLADIUS',
      label: 'Aegis Gladius',
      kind: 'ship',
      // Sleek light fighter: needle nose, central canopy, cranked swept delta wings, twin tail fins, single main thruster
      svg:
        '<g stroke="' + STROKE + '" stroke-linejoin="round" stroke-linecap="round">' +
          // Swept fighter silhouette
          '<path d="M80 30 L85 48 L88 70 L118 96 L118 103 L91 96 L94 114 L103 121 L91 121 L86 116 L84 124 L76 124 L74 116 L69 121 L57 121 L66 114 L69 96 L42 103 L42 96 L72 70 L75 48 Z" fill="' + FILL + '" stroke-width="1.8"/>' +
          // Bubble canopy
          '<path d="M80 48 L84 58 L83 74 L77 74 L76 58 Z" fill="' + FILL_HI + '" stroke-width="1.2"/>' +
          // Wing gun pods / hardpoints
          '<line x1="60" y1="81" x2="60" y2="96" stroke="' + STROKE_DIM + '" stroke-width="1.2"/>' +
          '<line x1="100" y1="81" x2="100" y2="96" stroke="' + STROKE_DIM + '" stroke-width="1.2"/>' +
          // Spine line
          '<line x1="80" y1="74" x2="80" y2="119" stroke="' + STROKE_DIM + '" stroke-width="1"/>' +
        '</g>'
    }
  ];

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

  // ---------- v4.1.1: class-ID-first silhouette matching ----------
  // Star Citizen class IDs are underscore-separated (ANVL_Liberator, RSI_Ursa_Medivac,
  // TMBL_Cyclone_MT, ...). A present class ID is authoritative: a Carrack renamed
  // "Liberator" (class ANVL_Carrack, display name "Liberator") must NOT get the
  // Liberator outline. Display names / seat identities are only consulted when no
  // trustworthy class ID was reported.
  function zgTokens(str) {
    return String(str || '').toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  }

  function entryForTokens(toks) {
    for (let i = 0; i < REGISTRY.length; i++) {
      const e = REGISTRY[i];
      if (toks.indexOf(e.token) !== -1) return e;
      const al = e.aliases || [];
      for (let j = 0; j < al.length; j++) {
        if (toks.indexOf(al[j]) !== -1) return e;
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

  function hit(e, isGround) {
    if (e) {
      return { key: e.key, label: e.label, matched: true, kind: e.kind, svg: e.svg };
    }
    return {
      key: isGround ? 'generic_ground' : 'generic_ship',
      label: isGround ? 'Ground Vehicle' : 'Spacecraft',
      matched: false,
      kind: isGround ? 'ground' : 'ship',
      svg: isGround ? GENERIC_GROUND_SVG : GENERIC_SHIP_SVG
    };
  }

  function resolveVehicleSilhouette(vehicle, fallbackName, isGround) {
    const cls = vehicle && vehicle.className ? String(vehicle.className).trim() : '';
    if (cls && isClassId(cls)) {
      // Class ID present: match it only, never the (possibly custom) display name.
      return hit(entryForTokens(zgTokens(cls)), isGround);
    }
    // No trustworthy class ID: fall back to explicit class-like names, then
    // display name, then seat-derived identity.
    const candidates = [cls, vehicle && vehicle.name, fallbackName];
    for (let i = 0; i < candidates.length; i++) {
      if (!candidates[i]) continue;
      const e = entryForTokens(zgTokens(candidates[i]));
      if (e) return hit(e, isGround);
    }
    return hit(null, isGround);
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
    const sil = resolveVehicleSilhouette(opts.vehicle, opts.fallbackName, opts.isGround);
    const faces = Array.isArray(opts.faces) ? opts.faces : [];
    const level = isValidFace(opts.level) ? opts.level : null;
    const seatOnly = Boolean(opts.seatOnly);
    const compact = Boolean(opts.compact);

    if (seatOnly) {
      return {
        matched: sil.matched,
        html:
          '<div class="vc-svg-stage seat-only">' +
            '<svg class="vc-svg" viewBox="36 28 88 104" aria-label="' + sil.label + '">' + sil.svg + '</svg>' +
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
    resolve: resolveVehicleSilhouette,
    renderConditionSVG: renderVehicleConditionSVG,
    renderMobiAnatomySVG: renderMobiAnatomySVG,
    isValidFace: isValidFace,
    faceColor: faceColor,
    facePctText: facePctText
  };
})(window);
