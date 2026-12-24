/* ============================================================================
   6. RENDERERS SVG (FEDE, NPCs PRESENTES Y ESCENARIOS)
   ============================================================================ */
function deriveBodyArchetype(phys) {
  if (!phys) return 'heavy';
  if (phys.muscleMass >= 52 && phys.strength >= 48) return 'muscular';
  if (phys.muscleMass >= 36 && phys.bodyFat <= 48) return 'athletic';
  if (phys.bodyFat <= 36 && phys.muscleMass < 34) return 'slender';
  if (phys.bodyFat <= 45 && phys.muscleMass >= 26) return 'lean_defined';
  if (phys.strength >= 42 && phys.bodyFat > 45) return 'stocky_strong';
  return 'heavy';
}

const FEDE_STAGE_META = {
  inicio: { prefix: 'inicio', W: 360, H: 700, nativeHair: 'long' },
  intermedio: { prefix: 'intermedio', W: 290, H: 700, nativeHair: 'fade' },
  glow_up: { prefix: 'glowup', W: 290, H: 700, nativeHair: 'quiff' }
};

const FEDE_FACE_SPECS = {
  inicio: {
    lx: 163.4, ly: 69.5, rx: 195.6, ry: 69.5,
    mx: 179.5, my: 97.0,
    chinY: 118.5, deepChinY: 122.0,
    jawL: 147, jawR: 211, cheekY: 84, jawY: 103,
    templeL: 141, templeR: 218,
    foreheadY: 43, browY: 50,
    lw: 11.5, lh: 7.8, strokeW: 2.1
  },
  intermedio: {
    lx: 131.0, ly: 64.6, rx: 160.2, ry: 64.6,
    mx: 145.5, my: 92.0,
    chinY: 111.0, deepChinY: 114.5,
    jawL: 119, jawR: 171, cheekY: 78, jawY: 96,
    templeL: 112, templeR: 178,
    foreheadY: 40, browY: 47,
    lw: 10.4, lh: 7.1, strokeW: 1.9
  },
  glow_up: {
    lx: 130.3, ly: 66.7, rx: 159.5, ry: 66.6,
    mx: 145.0, my: 94.0,
    chinY: 114.0, deepChinY: 117.5,
    jawL: 119, jawR: 170, cheekY: 79, jawY: 98,
    templeL: 112, templeR: 178,
    foreheadY: 42, browY: 47,
    lw: 10.4, lh: 7.1, strokeW: 1.9
  }
};

const FEDE_STAGE_LABELS = {
  inicio: 'Inicio',
  intermedio: 'En proceso',
  glow_up: 'Glow Up'
};

function getFedeBodyProgressScore(phys = INITIAL_PHYSIQUE, stats = null, app = null) {
  const p = phys || INITIAL_PHYSIQUE;
  const bodyFat = p.bodyFat ?? 95;

  const fatLossPts = clampVal(((95 - bodyFat) / 55) * 50, 0, 50);
  const strPts = clampVal((((p.strength ?? 28) - 28) / 35) * 11, 0, 11);
  const musPts = clampVal((((p.muscleMass ?? 30) - 30) / 30) * 11, 0, 11);
  const endPts = clampVal((((p.endurance ?? 14) - 14) / 35) * 8, 0, 8);
  const posPts = clampVal((((p.postureScore ?? 12) - 12) / 48) * 5, 0, 5);

  const st = stats || (typeof gameState !== 'undefined' && gameState && p === gameState.physique ? gameState.stats : null);
  let carePts = 0;
  if (st) {
    carePts += clampVal((((st.higiene ?? 18) - 18) / 55) * 5, 0, 5);
    carePts += clampVal((((st.constancia ?? 14) - 14) / 55) * 5, 0, 5);
    carePts += clampVal((((st.confianza ?? 16) - 16) / 55) * 5, 0, 5);
  } else if (app) {
    if (app.skinState === 'clean' || app.skinState === 'glow') carePts += 6;
    if (app.shoulderPosture === 'upright') carePts += 5;
  }

  return Math.round(fatLossPts + strPts + musPts + endPts + posPts + carePts);
}

function getFedeVisualStage(app = (typeof gameState !== 'undefined' ? gameState?.appearance : null), phys = (typeof gameState !== 'undefined' ? gameState?.physique : null)) {
  const p = phys || (typeof INITIAL_PHYSIQUE !== 'undefined' ? INITIAL_PHYSIQUE : { bodyFat: 95, muscleMass: 30, strength: 28, endurance: 14, postureScore: 12 });
  const a = app || (typeof INITIAL_APPEARANCE !== 'undefined' ? INITIAL_APPEARANCE : {});
  const bodyFat = p.bodyFat ?? 95;
  const score = getFedeBodyProgressScore(p, null, a);

  if (bodyFat <= 54 && score >= 65) return 'glow_up';
  if (bodyFat <= 78 && score >= 30) return 'intermedio';
  return 'inicio';
}

function resolveFedeClothingKey(app) {
  const c = app && app.clothingState ? String(app.clothingState) : 'stained_tee';
  if (c === 'reunion_outfit' || c === 'smart_jacket') return 'smart_jacket';
  if (c === 'casual_shirt') return 'casual_shirt';
  if (c === 'clean_tee') return 'clean_tee';
  return 'stained_tee';
}

function resolveFedeShoeKey(app) {
  const sh = app && app.shoeState ? String(app.shoeState) : 'worn_sneakers';
  if (sh === 'urban_boots') return 'urban_boots';
  if (sh === 'clean_sneakers') return 'clean_sneakers';
  return 'worn_sneakers';
}

function resolveFedeHairKey(app, stage) {
  const h = app && app.hairState ? String(app.hairState) : '';
  if (h === 'hippie_long' || h === 'messy_greasy') return 'long';
  if (h === 'fade') return 'fade';
  if (h === 'textured_crop') return 'textured_crop';
  if (h === 'quiff' || h === 'styled') return 'quiff';
  if (h === 'side_part') return 'side_part';
  if (h === 'curtains') return 'curtains';
  if (h === 'buzz') return 'buzz';
  if (h === 'slick_back') return 'slick_back';
  if (h === 'combed') return 'combed';
  return (FEDE_STAGE_META[stage] || FEDE_STAGE_META.inicio).nativeHair;
}

function renderFedeFaceOverlaySVG(stage, app) {
  const s = FEDE_FACE_SPECS[stage] || FEDE_FACE_SPECS.inicio;
  const meta = FEDE_STAGE_META[stage] || FEDE_STAGE_META.inicio;
  const hasGlasses = app && app.glasses !== undefined ? !!app.glasses : true;
  const beard = app && app.beardState ? String(app.beardState) : 'clean';
  const skinState = app && app.skinState ? String(app.skinState) : 'clean';
  const expr = app && app.expression ? String(app.expression) : 'neutral';

  const uid = 'fd_' + Math.random().toString(36).slice(2, 8);
  let defsSVG = '';
  let skinSVG = '';
  let exprSVG = '';
  let beardSVG = '';
  let glassesSVG = '';

  // 1) Skin state visual cues (greasy_acne / oily / glow)
  if (skinState === 'greasy_acne') {
    skinSVG = `
      <ellipse cx="${s.mx - 6}" cy="${s.foreheadY}" rx="5" ry="2.2" fill="#fff7ed" opacity="0.28"/>
      <ellipse cx="${s.mx}" cy="${s.my - 11}" rx="2.6" ry="2" fill="#fff7ed" opacity="0.32"/>
      <circle cx="${s.jawL + 7}" cy="${s.cheekY + 4}" r="1.35" fill="#b45349" opacity="0.72"/>
      <circle cx="${s.jawL + 10}" cy="${s.cheekY + 7.5}" r="1.05" fill="#991b1b" opacity="0.62"/>
      <circle cx="${s.jawR - 7.5}" cy="${s.cheekY + 5}" r="1.3" fill="#b45349" opacity="0.70"/>
      <circle cx="${s.mx + 8}" cy="${s.foreheadY + 2}" r="1.15" fill="#b45349" opacity="0.58"/>`;
  } else if (skinState === 'oily') {
    skinSVG = `
      <ellipse cx="${s.mx}" cy="${s.foreheadY}" rx="7" ry="2.4" fill="#fffbeb" opacity="0.26"/>
      <ellipse cx="${s.mx}" cy="${s.my - 11}" rx="2.4" ry="2" fill="#fffbeb" opacity="0.28"/>`;
  } else if (skinState === 'glow') {
    skinSVG = `
      <ellipse cx="${s.jawL + 9}" cy="${s.cheekY + 1}" rx="6.5" ry="3.2" fill="#fda4af" opacity="0.16"/>
      <ellipse cx="${s.jawR - 9}" cy="${s.cheekY + 1}" rx="6.5" ry="3.2" fill="#fda4af" opacity="0.16"/>
      <path d="M ${s.mx + 22} ${s.foreheadY - 4} L ${s.mx + 23.4} ${s.foreheadY - 1} L ${s.mx + 26.5} ${s.foreheadY + 0.4} L ${s.mx + 23.4} ${s.foreheadY + 1.8} L ${s.mx + 22} ${s.foreheadY + 4.8} L ${s.mx + 20.6} ${s.foreheadY + 1.8} L ${s.mx + 17.5} ${s.foreheadY + 0.4} L ${s.mx + 20.6} ${s.foreheadY - 1} Z"
            fill="#fef08a" opacity="0.88"/>`;
  }

  // 2) Subtle expression visual accents
  if (expr === 'tired') {
    exprSVG = `
      <path d="M ${s.lx - 8} ${s.ly + 6} Q ${s.lx} ${s.ly + 8.5} ${s.lx + 7} ${s.ly + 5.8}" fill="none" stroke="#7c4a46" stroke-width="1.2" opacity="0.48" stroke-linecap="round"/>
      <path d="M ${s.rx - 7} ${s.ry + 5.8} Q ${s.rx} ${s.ry + 8.5} ${s.rx + 8} ${s.ry + 6}" fill="none" stroke="#7c4a46" stroke-width="1.2" opacity="0.48" stroke-linecap="round"/>`;
  } else if (expr === 'confident') {
    exprSVG = `
      <path d="M ${s.lx - 9} ${s.browY - 2} Q ${s.lx} ${s.browY - 4.2} ${s.lx + 7} ${s.browY - 1.5}" fill="none" stroke="#291c15" stroke-width="1.35" opacity="0.52" stroke-linecap="round"/>`;
  } else if (expr === 'happy') {
    exprSVG = `
      <ellipse cx="${s.jawL + 8.5}" cy="${s.cheekY + 2}" rx="5.5" ry="2.6" fill="#fb7185" opacity="0.18"/>
      <ellipse cx="${s.jawR - 8.5}" cy="${s.cheekY + 2}" rx="5.5" ry="2.6" fill="#fb7185" opacity="0.18"/>`;
  }

  // 3) Cel-shaded comic beard styles aligned to symmetric face coordinates
  const bxL = s.jawL + 1;
  const bxR = s.jawR - 1;
  const hairStroke = '#17100c';
  if (beard !== 'clean' && beard !== 'none') {
    defsSVG = `<defs>
      <linearGradient id="${uid}_beard" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#442f24"/>
        <stop offset="55%" stop-color="#2e1f17"/>
        <stop offset="100%" stop-color="#1d130e"/>
      </linearGradient>
    </defs>`;
  }

  if (beard === 'scruffy') {
    beardSVG = `
      <path d="M ${bxL + 1.5} ${s.cheekY + 2} Q ${bxL + 2} ${s.jawY + 4} ${s.mx} ${s.chinY + 2} Q ${bxR - 2} ${s.jawY + 4} ${bxR - 1.5} ${s.cheekY + 2}
               L ${bxR - 4} ${s.jawY - 2} Q ${s.mx + 8} ${s.chinY - 6} ${s.mx} ${s.chinY - 6.5} Q ${s.mx - 8} ${s.chinY - 6} ${bxL + 4} ${s.jawY - 2} Z"
            fill="#34231b" opacity="0.34"/>
      <path d="M ${s.mx - 10} ${s.my - 4.2} Q ${s.mx} ${s.my - 7.4} ${s.mx + 10} ${s.my - 4.2} Q ${s.mx} ${s.my - 2.3} ${s.mx - 10} ${s.my - 4.2} Z"
            fill="#34231b" opacity="0.36"/>
      <ellipse cx="${s.mx}" cy="${s.my + 5.2}" rx="4.2" ry="2.2" fill="#34231b" opacity="0.32"/>`;
  } else if (beard === 'trimmed') {
    beardSVG = `
      <path d="M ${bxL + 0.5} ${s.cheekY - 1} Q ${bxL + 1.5} ${s.jawY + 5} ${s.mx} ${s.chinY + 2.5} Q ${bxR - 1.5} ${s.jawY + 5} ${bxR - 0.5} ${s.cheekY - 1}
               L ${bxR - 3.6} ${s.cheekY + 2.2} Q ${bxR - 5.5} ${s.jawY + 1} ${s.mx + 9} ${s.chinY - 4.8}
               Q ${s.mx} ${s.chinY - 6.2} ${s.mx - 9} ${s.chinY - 4.8} Q ${bxL + 5.5} ${s.jawY + 1} ${bxL + 3.6} ${s.cheekY + 2.2} Z"
            fill="url(#${uid}_beard)" stroke="${hairStroke}" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M ${s.mx - 10.5} ${s.my - 3.6} Q ${s.mx} ${s.my - 7.8} ${s.mx + 10.5} ${s.my - 3.6}
               Q ${s.mx + 5} ${s.my - 1.9} ${s.mx} ${s.my - 2.6} Q ${s.mx - 5} ${s.my - 1.9} ${s.mx - 10.5} ${s.my - 3.6} Z"
            fill="url(#${uid}_beard)" stroke="${hairStroke}" stroke-width="1.05" stroke-linejoin="round"/>
      <path d="M ${s.mx - 3.4} ${s.my + 3.8} L ${s.mx + 3.4} ${s.my + 3.8} L ${s.mx + 2.2} ${s.chinY - 2.2} L ${s.mx - 2.2} ${s.chinY - 2.2} Z"
            fill="url(#${uid}_beard)"/>`;
  } else if (beard === 'full') {
    const outer = `M ${bxL} ${s.cheekY - 2}
      C ${bxL - 2.5} ${s.jawY + 7}, ${s.mx - 17} ${s.deepChinY + 6.5}, ${s.mx} ${s.deepChinY + 7.5}
      C ${s.mx + 17} ${s.deepChinY + 6.5}, ${bxR + 2.5} ${s.jawY + 7}, ${bxR} ${s.cheekY - 2}
      L ${bxR - 4} ${s.cheekY + 3.5}
      Q ${s.mx + 13} ${s.my + 2} ${s.mx + 11} ${s.my - 4.4}
      Q ${s.mx} ${s.my - 8.2} ${s.mx - 11} ${s.my - 4.4}
      Q ${s.mx - 13} ${s.my + 2} ${bxL + 4} ${s.cheekY + 3.5} Z`;
    const mouthWindow = `M ${s.mx - 9.2} ${s.my - 1.4}
      Q ${s.mx} ${s.my - 3.6} ${s.mx + 9.2} ${s.my - 1.4}
      Q ${s.mx + 7.8} ${s.my + 3.6} ${s.mx} ${s.my + 3.8}
      Q ${s.mx - 7.8} ${s.my + 3.6} ${s.mx - 9.2} ${s.my - 1.4} Z`;
    beardSVG = `
      <path d="${outer} ${mouthWindow}" fill="url(#${uid}_beard)" fill-rule="evenodd" stroke="${hairStroke}" stroke-width="1.35" stroke-linejoin="round"/>
      <path d="M ${s.mx - 6} ${s.chinY + 1.5} Q ${s.mx} ${s.chinY + 4.5} ${s.mx + 6} ${s.chinY + 1.5}" fill="none" stroke="#5b4132" stroke-width="1.1" stroke-linecap="round"/>`;
  } else if (beard === 'goatee') {
    beardSVG = `
      <path d="M ${s.mx - 10.2} ${s.my - 3.4} Q ${s.mx} ${s.my - 7.8} ${s.mx + 10.2} ${s.my - 3.4}
               Q ${s.mx + 5} ${s.my - 1.9} ${s.mx} ${s.my - 2.5} Q ${s.mx - 5} ${s.my - 1.9} ${s.mx - 10.2} ${s.my - 3.4} Z"
            fill="url(#${uid}_beard)" stroke="${hairStroke}" stroke-width="1.05" stroke-linejoin="round"/>
      <path d="M ${s.mx - 8.2} ${s.my + 3.8} Q ${s.mx} ${s.my + 5.2} ${s.mx + 8.2} ${s.my + 3.8}
               Q ${s.mx + 9.2} ${s.chinY + 2.2} ${s.mx} ${s.chinY + 3.6}
               Q ${s.mx - 9.2} ${s.chinY + 2.2} ${s.mx - 8.2} ${s.my + 3.8} Z"
            fill="url(#${uid}_beard)" stroke="${hairStroke}" stroke-width="1.15" stroke-linejoin="round"/>`;
  } else if (beard === 'mustache') {
    beardSVG = `
      <path d="M ${s.mx - 12} ${s.my - 2.8} Q ${s.mx - 5.2} ${s.my - 8.2} ${s.mx} ${s.my - 5.2}
               Q ${s.mx + 5.2} ${s.my - 8.2} ${s.mx + 12} ${s.my - 2.8}
               Q ${s.mx + 6.2} ${s.my - 1.2} ${s.mx} ${s.my - 2.6} Q ${s.mx - 6.2} ${s.my - 1.2} ${s.mx - 12} ${s.my - 2.8} Z"
            fill="url(#${uid}_beard)" stroke="${hairStroke}" stroke-width="1.1" stroke-linejoin="round"/>`;
  }

  // 4) Calibrated acetate frames
  if (hasGlasses) {
    const lLeft = s.lx - s.lw, lTop = s.ly - s.lh, lW = s.lw * 2, lH = s.lh * 2;
    const rLeft = s.rx - s.lw, rTop = s.ry - s.lh, rW = s.lw * 2, rH = s.lh * 2;
    const bY = (s.ly + s.ry) / 2 - 1.2;
    glassesSVG = `
      <g stroke="#18181b" stroke-width="${s.strokeW}" stroke-linecap="round" stroke-linejoin="round">
        <line x1="${s.templeL}" y1="${s.ly - 1.2}" x2="${lLeft}" y2="${s.ly - 0.8}" />
        <line x1="${rLeft + rW}" y1="${s.ry - 0.8}" x2="${s.templeR}" y2="${s.ry - 1.2}" />
        <rect x="${lLeft}" y="${lTop}" width="${lW}" height="${lH}" rx="3.2" fill="rgba(224,242,254,0.22)" />
        <rect x="${rLeft}" y="${rTop}" width="${rW}" height="${rH}" rx="3.2" fill="rgba(224,242,254,0.22)" />
        <path d="M ${lLeft + lW} ${bY} Q ${(s.lx + s.rx) / 2} ${bY - 2.8} ${rLeft} ${bY}" fill="none" />
        <line x1="${lLeft + 2.4}" y1="${lTop + 2.2}" x2="${lLeft + 5.8}" y2="${lTop + 5.6}" stroke="#ffffff" stroke-width="1.15" opacity="0.68"/>
        <line x1="${rLeft + 2.4}" y1="${rTop + 2.2}" x2="${rLeft + 5.8}" y2="${rTop + 5.6}" stroke="#ffffff" stroke-width="1.15" opacity="0.68"/>
      </g>`;
  }

  if (!skinSVG && !exprSVG && !beardSVG && !glassesSVG) return '';
  return `<svg class="fede-layer-face" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${meta.W} ${meta.H}" aria-hidden="true">${defsSVG}${skinSVG}${exprSVG}${beardSVG}${glassesSVG}</svg>`;
}

function renderFedeSVG(app, pose = 'idle', phys = (typeof gameState !== 'undefined' && gameState ? gameState.physique : null)) {
  const stage = getFedeVisualStage(app, phys);
  const meta = FEDE_STAGE_META[stage] || FEDE_STAGE_META.inicio;
  const clothingKey = resolveFedeClothingKey(app);
  const shoeKey = resolveFedeShoeKey(app);
  const hairKey = resolveFedeHairKey(app, stage);
  const hasWatch = !!(app && app.accessory === 'watch');
  const shoeUrl = `/assets/images/fede_${meta.prefix}_shoes_${shoeKey}.webp`;
  const bodyUrl = `/assets/images/fede_${meta.prefix}_body_${clothingKey}.webp`;
  const headUrl = `/assets/images/fede_${meta.prefix}_head_${hairKey}.webp`;
  const watchUrl = `/assets/images/fede_${meta.prefix}_watch.webp`;
  const watchHTML = hasWatch
    ? `<img class="fede-layer-watch" src="${watchUrl}" alt="" aria-hidden="true" referrerpolicy="no-referrer" />`
    : '';
  const faceSvg = renderFedeFaceOverlaySVG(stage, app);

  const stageLabel = FEDE_STAGE_LABELS[stage] || 'Inicio';
  const safePose = String(pose || 'idle').replace(/[^a-z0-9_-]/gi, '').toLowerCase() || 'idle';
  const exprKey = app && app.expression ? String(app.expression).replace(/[^a-z0-9_-]/gi, '').toLowerCase() : 'neutral';
  const skinKey = app && app.skinState ? String(app.skinState).replace(/[^a-z0-9_-]/gi, '').toLowerCase() : 'clean';

  return `<div class="fede-sprite-wrap fede-stage-${stage} fede-pose-${safePose} fede-expr-${exprKey} fede-skin-${skinKey}" data-fede-stage="${stage}" data-fede-outfit="${clothingKey}" data-fede-shoes="${shoeKey}" data-fede-accessory="${hasWatch ? 'watch' : 'none'}" data-fede-hair="${hairKey}" data-fede-glasses="${app?.glasses ? '1' : '0'}" data-fede-beard="${app?.beardState || 'clean'}" data-fede-skin="${skinKey}"><div class="fede-sprite-canvas" style="aspect-ratio:${meta.W}/${meta.H};"><img class="fede-layer-shoes" src="${shoeUrl}" alt="" aria-hidden="true" referrerpolicy="no-referrer" /><img class="fede-layer-body" src="${bodyUrl}" alt="Fede (${stageLabel})" referrerpolicy="no-referrer" /><img class="fede-layer-head" src="${headUrl}" alt="" aria-hidden="true" referrerpolicy="no-referrer" />${watchHTML}${faceSvg}</div></div>`;
}


const NPC_FULLBODY_SPRITES = {
  cami: '/assets/images/sprite_cami.webp',
  gonza: '/assets/images/sprite_gonza.webp',
  lucas: '/assets/images/sprite_lucas.webp',
  marcos: '/assets/images/sprite_marcos.webp',
  barbero: '/assets/images/sprite_barbero.webp',
  coach: '/assets/images/sprite_coach.webp'
};

function renderNPCSVG(npcId) {
  const npc = (typeof NPCS_DB !== 'undefined' && NPCS_DB[npcId])
    ? NPCS_DB[npcId]
    : ((typeof NPCS_DB !== 'undefined' && NPCS_DB.gonza) || {});

  const id = String(npcId || 'gonza').toLowerCase();
  const spriteUrl = NPC_FULLBODY_SPRITES[id];
  if (spriteUrl) {
    const label = renderNPCEscapeLabel(npc.name || id);
    return `<img class="npc-fullbody-img npc-fullbody-${id}" src="${spriteUrl}" alt="${label}" referrerpolicy="no-referrer" />`;
  }
  const uid = 'npc_' + id.replace(/[^a-z0-9_-]/g, '') + '_' + Math.random().toString(36).slice(2, 8);

  // Cami tiene un diseño propio, más expresivo y detallado. Los demás NPCs
  // continúan usando el renderizador general de abajo.
  if (id === 'cami') return renderCamiNPCSVG(npc, uid);

  // Colores y siluetas individuales. npc.shirt / npc.hair siguen teniendo prioridad
  // para que los personajes que ya están definidos en NPCS_DB conserven su paleta.
  const profiles = {
    cami: {
      skin: '#D99B73', hair: '#382018', shirt: '#D94683', pants: '#35445C',
      shoes: '#F9F0F2', accent: '#FFE0EC', style: 'jacket', hairStyle: 'long',
      build: 'slim', earrings: true, smile: true
    },
    barbero: {
      skin: '#C98F69', hair: '#85878D', shirt: '#475569', pants: '#263244',
      shoes: '#202A39', accent: '#D7A83D', style: 'apron', hairStyle: 'elder',
      build: 'stocky', beard: true, moustache: true, smile: false
    },
    gonza: {
      skin: '#D79B76', hair: '#202B3A', shirt: '#1687B9', pants: '#26384B',
      shoes: '#F5F7FA', accent: '#BDEBFA', style: 'hoodie', hairStyle: 'messy',
      build: 'athletic', smile: true
    },
    lucas: {
      skin: '#C98B66', hair: '#3A241A', shirt: '#56856E', pants: '#35404A',
      shoes: '#E8E9E8', accent: '#D2E8D8', style: 'tee', hairStyle: 'short',
      build: 'average', smile: true
    },
    marcos: {
      skin: '#E0AD87', hair: '#30251F', shirt: '#C28A35', pants: '#394457',
      shoes: '#E9E4DA', accent: '#F5D899', style: 'jacket', hairStyle: 'wave',
      build: 'average', smile: true
    },
    coach: {
      skin: '#B97855', hair: '#292522', shirt: '#A9473F', pants: '#293747',
      shoes: '#E8E9E5', accent: '#F2D28A', style: 'sport', hairStyle: 'short',
      build: 'broad', moustache: true, smile: false
    }
  };

  const base = profiles[id] || {
    skin: '#D49A75', hair: '#35271F', shirt: '#68758A', pants: '#374151',
    shoes: '#E5E7EB', accent: '#D5DCE7', style: 'tee', hairStyle: 'short',
    build: 'average', smile: true
  };

  const p = {
    ...base,
    shirt: renderNPCSafeColor(npc.shirt, base.shirt),
    hair: renderNPCSafeColor(npc.hair, base.hair),
    skin: renderNPCSafeColor(npc.skin, base.skin),
    pants: renderNPCSafeColor(npc.pants, base.pants),
    shoes: renderNPCSafeColor(npc.shoes, base.shoes)
  };

  const broad = p.build === 'broad' || p.build === 'stocky';
  const slim = p.build === 'slim';
  const shoulderLeft = slim ? 76 : (broad ? 61 : 68);
  const shoulderRight = slim ? 144 : (broad ? 159 : 152);
  const waistLeft = slim ? 82 : (broad ? 69 : 76);
  const waistRight = slim ? 138 : (broad ? 151 : 144);
  const torsoPath = `M ${shoulderLeft} 158 Q 110 145 ${shoulderRight} 158
    L ${waistRight} 274 Q 110 286 ${waistLeft} 274 Z`;

  let backHair = '';
  if (p.hairStyle === 'long') {
    backHair = `
      <path d="M72 83 Q64 42 107 35 Q151 34 151 83
        C157 126 153 172 139 191 L126 185 L132 111
        Q111 130 87 111 L87 184 L72 191 C59 158 62 115 72 83Z"
        fill="url(#${uid}_hair)" stroke="#25212A" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M75 111 Q73 151 80 177 M145 108 Q147 150 139 177"
        fill="none" stroke="#765044" stroke-width="3" opacity=".65" stroke-linecap="round"/>`;
  } else if (p.hairStyle === 'elder') {
    backHair = `
      <path d="M72 83 Q67 43 109 39 Q151 40 149 85
        L144 105 Q137 89 137 76 Q110 64 84 78 L79 105Z"
        fill="url(#${uid}_hair)" stroke="#30333A" stroke-width="3.2"/>
      <path d="M73 74 Q66 93 75 112 L84 104 L84 76Z M147 73 Q155 93 145 112 L136 104 L137 76Z"
        fill="url(#${uid}_hair)" stroke="#30333A" stroke-width="2.5"/>`;
  } else {
    backHair = `
      <path d="M72 84 Q67 39 109 37 Q151 37 149 85
        L143 103 Q134 78 128 74 Q108 87 85 75 L77 104Z"
        fill="url(#${uid}_hair)" stroke="#25212A" stroke-width="3.2" stroke-linejoin="round"/>`;
  }

  let frontHair = '';
  if (p.hairStyle === 'long') {
    frontHair = `
      <path d="M73 76 Q76 38 109 38 Q145 37 149 77
        Q133 61 118 62 Q99 54 78 77 Q91 69 99 70
        Q86 83 74 88Z" fill="url(#${uid}_hair)" stroke="#25212A" stroke-width="3"/>
      <path d="M97 54 Q93 68 88 76" fill="none" stroke="#765044" stroke-width="3" stroke-linecap="round"/>`;
  } else if (p.hairStyle === 'messy') {
    frontHair = `
      <path d="M72 82 L69 65 L84 68 L82 49 L99 58 L109 43
        L119 57 L139 49 L137 68 L151 65 L146 89
        Q131 72 119 73 Q96 66 78 91Z"
        fill="url(#${uid}_hair)" stroke="#202733" stroke-width="3" stroke-linejoin="round"/>`;
  } else if (p.hairStyle === 'wave') {
    frontHair = `
      <path d="M72 82 Q68 47 99 40 Q133 31 148 62
        Q153 74 146 90 Q135 69 119 69
        Q101 58 82 86Z" fill="url(#${uid}_hair)"
        stroke="#25212A" stroke-width="3.2"/>
      <path d="M84 59 Q103 43 125 53" fill="none" stroke="#765044" stroke-width="3" opacity=".7" stroke-linecap="round"/>`;
  } else {
    frontHair = `
      <path d="M72 83 Q69 43 109 39 Q147 39 149 82
        Q133 66 117 67 Q95 62 78 86Z"
        fill="url(#${uid}_hair)" stroke="#25212A" stroke-width="3.2"/>`;
  }

  let shirtDetails = '';
  if (p.style === 'jacket') {
    shirtDetails = `
      <path d="M88 157 L103 177 L94 205 L79 174Z" fill="#FFFFFF" opacity=".86"/>
      <path d="M132 157 L117 177 L126 205 L141 174Z" fill="#FFFFFF" opacity=".86"/>
      <path d="M110 177 L110 270" stroke="#7B294E" stroke-width="2.4" opacity=".65"/>
      <path d="M89 219 L101 219 M119 219 L131 219" stroke="${p.accent}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="110" cy="194" r="2.4" fill="${p.accent}"/><circle cx="110" cy="212" r="2.4" fill="${p.accent}"/>`;
  } else if (p.style === 'hoodie') {
    shirtDetails = `
      <path d="M82 160 Q110 184 138 160" fill="none" stroke="#0D5F88" stroke-width="7"/>
      <path d="M101 179 L99 220 M119 179 L121 220" stroke="#D8F2FA" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M87 228 Q110 238 133 228 L131 251 Q110 261 89 251Z"
        fill="#0D6D98" stroke="#17465C" stroke-width="2"/>
      <circle cx="99" cy="221" r="2.5" fill="#E7F8FF"/><circle cx="121" cy="221" r="2.5" fill="#E7F8FF"/>`;
  } else if (p.style === 'apron') {
    shirtDetails = `
      <path d="M83 168 L82 157 Q110 143 138 157 L137 168"
        fill="none" stroke="#D4D9E0" stroke-width="4"/>
      <path d="M89 174 L131 174 L138 273 Q110 281 82 273Z"
        fill="#202936" stroke="#111827" stroke-width="2.8"/>
      <path d="M92 222 L128 222 L126 251 L94 251Z" fill="#354254" stroke="#111827" stroke-width="2"/>
      <path d="M110 181 L110 214" stroke="#596579" stroke-width="2"/>
      <circle cx="110" cy="193" r="7" fill="${p.accent}" stroke="#493A20" stroke-width="2"/>
      <path d="M107 190 L113 196 M113 190 L107 196" stroke="#5A4723" stroke-width="1.8"/>`;
  } else if (p.style === 'sport') {
    shirtDetails = `
      <path d="M110 165 L110 272" stroke="#F1D8A0" stroke-width="3"/>
      <path d="M76 184 L88 190 M144 184 L132 190" stroke="#F1D8A0" stroke-width="4" stroke-linecap="round"/>
      <path d="M94 164 L110 180 L126 164" fill="none" stroke="#F4E5C4" stroke-width="3"/>
      <path d="M102 178 L118 178 L117 194 L103 194Z" fill="#E5B94F" stroke="#553F21" stroke-width="1.8"/>`;
  } else {
    shirtDetails = `
      <path d="M94 158 Q110 170 126 158" fill="none" stroke="${p.accent}" stroke-width="3"/>
      <path d="M110 171 L110 270" stroke="#263244" stroke-width="2" opacity=".28"/>`;
  }

  const beard = p.beard ? `
    <path d="M77 111 Q78 145 110 153 Q142 145 143 111
      L139 137 Q129 161 110 163 Q91 161 81 137Z"
      fill="#9B9DA2" stroke="#4C5057" stroke-width="2.8"/>
    <path d="M91 139 Q110 147 129 139 M100 151 Q110 155 120 151"
      fill="none" stroke="#676B73" stroke-width="2" stroke-linecap="round"/>` : '';

  const moustache = p.moustache ? `
    <path d="M109 119 Q98 111 91 119 Q99 131 109 124
      Q121 131 129 119 Q121 111 111 119Z"
      fill="${p.beard ? '#777B82' : p.hair}" stroke="#45434A" stroke-width="1.8"/>` : '';

  const earrings = p.earrings ? `
    <circle cx="72" cy="119" r="3.8" fill="${p.accent}" stroke="#9A5A70" stroke-width="1.2"/>
    <circle cx="148" cy="119" r="3.8" fill="${p.accent}" stroke="#9A5A70" stroke-width="1.2"/>` : '';

  const mouth = p.smile
    ? `<path d="M98 132 Q110 142 122 132" fill="none" stroke="#8C4350" stroke-width="2.8" stroke-linecap="round"/>`
    : `<path d="M100 134 Q110 136 120 134" fill="none" stroke="#754C42" stroke-width="2.6" stroke-linecap="round"/>`;

  const hoodieHood = p.style === 'hoodie' ? `
    <path d="M79 164 Q76 143 91 145 L110 163 L129 145 Q144 143 141 164
      L132 183 Q110 194 88 183Z" fill="#0D6D98" stroke="#163D54" stroke-width="3"/>` : '';

  const legsAndShoes = `
    <!-- Pantalón: dos piernas separadas y articulación de rodillas -->
    <path d="M76 263 Q91 270 107 267 L105 365 Q99 374 83 371 L70 368Z"
      fill="url(#${uid}_pants)" stroke="#202A3A" stroke-width="3.1" stroke-linejoin="round"/>
    <path d="M113 267 Q129 270 144 263 L150 368 Q137 374 121 371 L115 365Z"
      fill="url(#${uid}_pants)" stroke="#202A3A" stroke-width="3.1" stroke-linejoin="round"/>
    <path d="M78 315 Q91 320 104 316 M116 316 Q130 320 143 315"
      fill="none" stroke="#8290A2" stroke-width="2" opacity=".38"/>
    <path d="M86 276 L83 353 M133 276 L137 353" fill="none" stroke="#111827" stroke-width="1.8" opacity=".28"/>
    <path d="M83 369 L83 378 Q71 379 65 387 Q62 392 68 395 L104 395 Q109 392 105 386 L102 371Z"
      fill="url(#${uid}_shoe)" stroke="#252A35" stroke-width="3" stroke-linejoin="round"/>
    <path d="M119 371 L116 386 Q111 392 116 395 L152 395 Q159 392 154 386 Q148 379 137 378 L137 369Z"
      fill="url(#${uid}_shoe)" stroke="#252A35" stroke-width="3" stroke-linejoin="round"/>
    <path d="M68 389 Q86 393 105 389 M116 389 Q135 393 153 389"
      fill="none" stroke="${p.accent}" stroke-width="3" stroke-linecap="round"/>
    <path d="M81 379 L91 386 M128 379 L138 386" stroke="#737D8B" stroke-width="2" stroke-linecap="round"/>`;

  return `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 420"
       width="150" height="286" role="img" aria-label="${renderNPCEscapeLabel(npc.name || npcId || 'Personaje')}"
       style="overflow:visible;display:block">
    <defs>
      <linearGradient id="${uid}_skin" x1="12%" y1="0%" x2="88%" y2="100%">
        <stop offset="0%" stop-color="#F5C7A5"/>
        <stop offset="52%" stop-color="${p.skin}"/>
        <stop offset="100%" stop-color="#A96F55"/>
      </linearGradient>
      <linearGradient id="${uid}_hair" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#5B4338"/>
        <stop offset="45%" stop-color="${p.hair}"/>
        <stop offset="100%" stop-color="#171B23"/>
      </linearGradient>
      <linearGradient id="${uid}_shirt" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${renderNPCLightenColor(p.shirt)}"/>
        <stop offset="100%" stop-color="${p.shirt}"/>
      </linearGradient>
      <linearGradient id="${uid}_pants" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${renderNPCLightenColor(p.pants)}"/>
        <stop offset="100%" stop-color="${p.pants}"/>
      </linearGradient>
      <linearGradient id="${uid}_shoe" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="100%" stop-color="${p.shoes}"/>
      </linearGradient>
    </defs>

    <!-- Sombra de apoyo -->
    <ellipse cx="110" cy="405" rx="49" ry="8" fill="#111827" opacity=".2"/>

    <g class="npc-hair-back-motion">
      ${backHair}
    </g>

    <!-- Piernas y calzado, detrás del torso -->
    ${legsAndShoes}

    <!-- Brazos: piel, mangas y manos visibles -->
    <g class="npc-arms-motion">
    <path d="M${shoulderLeft + 5} 165 Q${shoulderLeft - 13} 170 ${shoulderLeft - 19} 197
      L${shoulderLeft - 15} 246 Q${shoulderLeft - 14} 259 ${shoulderLeft - 5} 261
      Q${shoulderLeft + 5} 259 ${shoulderLeft + 2} 247 L${shoulderLeft + 7} 205
      Q${shoulderLeft + 15} 183 ${shoulderLeft + 22} 177Z"
      fill="url(#${uid}_skin)" stroke="#754E41" stroke-width="2.8" stroke-linejoin="round"/>
    <path d="M${shoulderRight - 5} 165 Q${shoulderRight + 13} 170 ${shoulderRight + 19} 197
      L${shoulderRight + 15} 246 Q${shoulderRight + 14} 259 ${shoulderRight + 5} 261
      Q${shoulderRight - 5} 259 ${shoulderRight - 2} 247 L${shoulderRight - 7} 205
      Q${shoulderRight - 15} 183 ${shoulderRight - 22} 177Z"
      fill="url(#${uid}_skin)" stroke="#754E41" stroke-width="2.8" stroke-linejoin="round"/>

    <!-- Mangas -->
    <path d="M${shoulderLeft + 3} 159 Q${shoulderLeft - 12} 160 ${shoulderLeft - 17} 182
      L${shoulderLeft - 7} 211 Q${shoulderLeft + 5} 213 ${shoulderLeft + 14} 204
      L${shoulderLeft + 20} 177Z" fill="url(#${uid}_shirt)" stroke="#252A35" stroke-width="3"/>
    <path d="M${shoulderRight - 3} 159 Q${shoulderRight + 12} 160 ${shoulderRight + 17} 182
      L${shoulderRight + 7} 211 Q${shoulderRight - 5} 213 ${shoulderRight - 14} 204
      L${shoulderRight - 20} 177Z" fill="url(#${uid}_shirt)" stroke="#252A35" stroke-width="3"/>
    <path d="M${shoulderLeft - 7} 212 L${shoulderLeft - 4} 221 M${shoulderRight + 7} 212 L${shoulderRight + 4} 221"
      stroke="${p.accent}" stroke-width="2.2" stroke-linecap="round"/>

    <!-- Manos y dedos -->
    <path d="M${shoulderLeft - 14} 247 Q${shoulderLeft - 19} 254 ${shoulderLeft - 14} 266
      Q${shoulderLeft - 10} 273 ${shoulderLeft - 5} 267 L${shoulderLeft + 1} 257
      Q${shoulderLeft + 2} 250 ${shoulderLeft - 3} 246Z"
      fill="url(#${uid}_skin)" stroke="#754E41" stroke-width="2.2"/>
    <path d="M${shoulderRight + 14} 247 Q${shoulderRight + 19} 254 ${shoulderRight + 14} 266
      Q${shoulderRight + 10} 273 ${shoulderRight + 5} 267 L${shoulderRight - 1} 257
      Q${shoulderRight - 2} 250 ${shoulderRight + 3} 246Z"
      fill="url(#${uid}_skin)" stroke="#754E41" stroke-width="2.2"/>
    </g>

    <!-- Torso con volumen -->
    ${hoodieHood}
    <path d="${torsoPath}" fill="url(#${uid}_shirt)" stroke="#252A35" stroke-width="3.4" stroke-linejoin="round"/>
    <path d="M${shoulderLeft + 8} 168 Q110 190 ${shoulderRight - 8} 168"
      fill="none" stroke="#FFFFFF" stroke-width="2" opacity=".16"/>
    ${shirtDetails}
    <path d="M${waistLeft + 3} 270 Q110 278 ${waistRight - 3} 270"
      fill="none" stroke="#1F2937" stroke-width="2" opacity=".3"/>

    <!-- Cuello -->
    <path d="M97 129 L96 160 Q110 171 124 160 L123 129Z"
      fill="url(#${uid}_skin)" stroke="#754E41" stroke-width="2.6"/>

    <!-- Cabeza y rostro con una oscilación mínima y natural -->
    <g class="npc-head-motion">
    <ellipse cx="70" cy="105" rx="9" ry="14" fill="url(#${uid}_skin)" stroke="#754E41" stroke-width="2.3"/>
    <ellipse cx="150" cy="105" rx="9" ry="14" fill="url(#${uid}_skin)" stroke="#754E41" stroke-width="2.3"/>
    <path d="M75 86 Q76 43 110 42 Q145 42 145 86
      L141 119 Q136 147 110 153 Q84 147 79 119Z"
      fill="url(#${uid}_skin)" stroke="#754E41" stroke-width="3.1" stroke-linejoin="round"/>
    <path d="M84 113 Q92 119 99 115 M121 115 Q129 119 136 113"
      fill="none" stroke="#B77B60" stroke-width="1.8" opacity=".55"/>

    <!-- Ojos, iris, cejas y pequeñas luces -->
    <path d="M88 96 Q99 87 106 96" fill="none" stroke="#382821" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M114 96 Q122 87 133 96" fill="none" stroke="#382821" stroke-width="3.2" stroke-linecap="round"/>
    <ellipse cx="98" cy="103" rx="7.2" ry="8" fill="#FFF9F1"/>
    <ellipse cx="122" cy="103" rx="7.2" ry="8" fill="#FFF9F1"/>
    <ellipse cx="99" cy="104" rx="3.8" ry="5.2" fill="#34271F"/>
    <ellipse cx="121" cy="104" rx="3.8" ry="5.2" fill="#34271F"/>
    <circle cx="100.5" cy="101.5" r="1.7" fill="#FFFFFF"/>
    <circle cx="122.5" cy="101.5" r="1.7" fill="#FFFFFF"/>

    <!-- Nariz con puente, punta y sombra -->
    <path d="M110 103 Q108 115 105 121 Q110 126 116 121"
      fill="none" stroke="#A96F55" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M108 122 Q110 124 113 122" fill="none" stroke="#F2C0A2" stroke-width="1.6" stroke-linecap="round"/>

    <!-- Mejillas y boca -->
    <ellipse cx="91" cy="121" rx="7" ry="3.2" fill="#E98E82" opacity=".25"/>
    <ellipse cx="129" cy="121" rx="7" ry="3.2" fill="#E98E82" opacity=".25"/>
    ${mouth}
    ${beard}
    ${moustache}
    ${frontHair}
    ${earrings}
    </g>

    <!-- Cuello de la prenda por delante -->
    <path d="M96 157 Q110 167 124 157" fill="none" stroke="${p.accent}" stroke-width="2.4" opacity=".85"/>
  </svg>`;
}



function renderCamiNPCSVG(npc, uid) {
  // Cami conserva los colores personalizados de NPCS_DB si ya estaban definidos.
  const skin = renderNPCSafeColor(npc.skin, '#D99B73');
  const hair = renderNPCSafeColor(npc.hair, '#382018');
  const jacket = renderNPCSafeColor(npc.shirt, '#D94683');
  const pants = renderNPCSafeColor(npc.pants, '#35445C');
  const shoes = renderNPCSafeColor(npc.shoes, '#F9F0F2');
  const accent = renderNPCSafeColor(npc.accent, '#FFE0EC');
  const label = renderNPCEscapeLabel(npc.name || 'Cami');

  return `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 420"
       width="150" height="286" role="img" aria-label="${label}"
       style="overflow:visible;display:block">
    <defs>
      <linearGradient id="${uid}_camiSkin" x1="10%" y1="0%" x2="90%" y2="100%">
        <stop offset="0%" stop-color="#F8D2B8"/>
        <stop offset="48%" stop-color="${skin}"/>
        <stop offset="100%" stop-color="#A96D55"/>
      </linearGradient>
      <linearGradient id="${uid}_camiHair" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#684638"/>
        <stop offset="35%" stop-color="${hair}"/>
        <stop offset="100%" stop-color="#211713"/>
      </linearGradient>
      <linearGradient id="${uid}_camiJacket" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${renderNPCLightenColor(jacket)}"/>
        <stop offset="100%" stop-color="${jacket}"/>
      </linearGradient>
      <linearGradient id="${uid}_camiPants" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${renderNPCLightenColor(pants)}"/>
        <stop offset="100%" stop-color="${pants}"/>
      </linearGradient>
      <linearGradient id="${uid}_camiShoes" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="100%" stop-color="${shoes}"/>
      </linearGradient>
      <linearGradient id="${uid}_camiBlouse" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFDFB"/>
        <stop offset="100%" stop-color="#E9DFE5"/>
      </linearGradient>
    </defs>

    <!-- Sombra suave -->
    <ellipse cx="110" cy="405" rx="48" ry="8" fill="#171421" opacity=".18"/>

    <!-- Cabello largo: mechones traseros con movimiento -->
    <g class="npc-hair-back-motion">
    <path d="M75 84 Q60 52 78 32 Q96 15 122 26 Q153 26 158 59
      Q166 93 157 144 L164 235 Q158 254 146 262
      Q137 240 139 207 L135 119 Q119 139 100 126
      Q86 142 83 211 L79 255 Q65 248 60 232 L65 144Z"
      fill="url(#${uid}_camiHair)" stroke="#281B18" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M73 115 Q68 164 71 222 M151 111 Q158 168 151 226
      M91 47 Q113 25 138 45 M144 78 Q151 113 147 150"
      fill="none" stroke="#98705D" stroke-width="3" opacity=".58" stroke-linecap="round"/>
    <path d="M83 126 Q82 182 84 223 M137 130 Q143 183 143 223"
      fill="none" stroke="#17110F" stroke-width="2.2" opacity=".32" stroke-linecap="round"/>
    </g>

    <!-- Piernas con pantalón de corte moderno -->
    <path d="M78 267 Q94 275 108 270 L104 367 Q96 375 80 371 L69 366Z"
      fill="url(#${uid}_camiPants)" stroke="#242C3A" stroke-width="3" stroke-linejoin="round"/>
    <path d="M113 270 Q128 275 144 267 L151 366 Q139 375 122 371 L116 367Z"
      fill="url(#${uid}_camiPants)" stroke="#242C3A" stroke-width="3" stroke-linejoin="round"/>
    <path d="M79 316 Q91 321 104 317 M117 317 Q131 321 143 316"
      fill="none" stroke="#A9B2C0" stroke-width="1.8" opacity=".35"/>
    <path d="M86 282 L83 355 M135 282 L138 355"
      fill="none" stroke="#172033" stroke-width="2" opacity=".28"/>
    <path d="M82 369 L81 380 Q69 382 65 389 Q63 394 69 396 L104 396 Q109 393 104 386 L102 371Z"
      fill="url(#${uid}_camiShoes)" stroke="#30303A" stroke-width="3" stroke-linejoin="round"/>
    <path d="M119 371 L117 386 Q111 393 117 396 L153 396 Q159 393 155 388 Q149 381 138 379 L137 369Z"
      fill="url(#${uid}_camiShoes)" stroke="#30303A" stroke-width="3" stroke-linejoin="round"/>
    <path d="M68 390 Q86 394 104 390 M117 390 Q136 394 154 390"
      fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>
    <path d="M82 379 L92 386 M130 379 L140 386"
      fill="none" stroke="#A7A3AB" stroke-width="2" stroke-linecap="round"/>

    <!-- Brazos y mangas: pose relajada y segura -->
    <g class="npc-arms-motion">
    <path d="M80 164 Q67 170 65 197 L68 238 Q69 250 77 251
      Q85 250 84 239 L85 205 Q89 185 96 177Z"
      fill="url(#${uid}_camiSkin)" stroke="#885B49" stroke-width="2.7" stroke-linejoin="round"/>
    <path d="M140 164 Q155 173 157 197 L148 222 Q143 233 133 230
      L126 223 Q136 209 139 193Z"
      fill="url(#${uid}_camiSkin)" stroke="#885B49" stroke-width="2.7" stroke-linejoin="round"/>

    <!-- Mano izquierda relajada -->
    <path d="M69 237 Q63 244 67 258 Q70 268 78 264 L84 254 Q86 247 80 241Z"
      fill="url(#${uid}_camiSkin)" stroke="#885B49" stroke-width="2.2"/>
    <path d="M70 255 Q74 259 79 255" fill="none" stroke="#A96D55" stroke-width="1.5" stroke-linecap="round"/>
    </g>

    <!-- Torso: chaqueta entallada sobre blusa clara -->
    <path d="M82 157 Q110 145 138 157 L151 270
      Q111 285 69 270Z"
      fill="url(#${uid}_camiJacket)" stroke="#322832" stroke-width="3.3" stroke-linejoin="round"/>
    <path d="M91 159 L110 183 L129 159 L128 225 Q110 237 92 225Z"
      fill="url(#${uid}_camiBlouse)" stroke="#8E6478" stroke-width="1.8"/>
    <!-- Solapas -->
    <path d="M82 159 L101 174 L94 205 L78 180Z"
      fill="#F8D9E6" stroke="#8F315D" stroke-width="2.1" stroke-linejoin="round"/>
    <path d="M138 159 L119 174 L126 205 L142 180Z"
      fill="#F8D9E6" stroke="#8F315D" stroke-width="2.1" stroke-linejoin="round"/>
    <path d="M110 183 L110 267" stroke="#8B2F59" stroke-width="2" opacity=".62"/>
    <path d="M78 226 Q87 231 96 228 M124 228 Q135 231 144 226"
      fill="none" stroke="#F6A9C8" stroke-width="2.2" opacity=".85"/>
    <path d="M80 254 Q110 264 140 254" fill="none" stroke="#A93669" stroke-width="2" opacity=".45"/>
    <circle cx="110" cy="210" r="2.5" fill="#FFF4F8"/>
    <circle cx="110" cy="229" r="2.5" fill="#FFF4F8"/>

    <!-- Mano derecha apoyada en la cintura -->
    <g class="npc-arm-right-motion">
    <path d="M131 221 Q126 228 127 237 Q131 247 139 243
      L148 230 Q151 223 145 219Z"
      fill="url(#${uid}_camiSkin)" stroke="#885B49" stroke-width="2.2"/>
    <path d="M133 235 Q139 239 144 232" fill="none" stroke="#A96D55" stroke-width="1.5" stroke-linecap="round"/>
    </g>

    <!-- Cuello, clavícula y collar -->
    <path d="M98 129 L97 159 Q110 170 123 159 L122 129Z"
      fill="url(#${uid}_camiSkin)" stroke="#885B49" stroke-width="2.5"/>
    <path d="M98 157 Q110 174 122 157" fill="none" stroke="#F4C6AE" stroke-width="2"/>
    <path d="M99 161 Q110 175 121 161" fill="none" stroke="#E8C58B" stroke-width="1.8"/>
    <path d="M110 169 L110 177" stroke="#E8C58B" stroke-width="1.8"/>
    <path d="M110 176 L114 181 L110 186 L106 181Z" fill="#F5D58D" stroke="#9A7540" stroke-width="1.2"/>

    <!-- Rostro, expresión y flequillo con un leve movimiento de cabeza -->
    <g class="npc-head-motion">
    <ellipse cx="74" cy="105" rx="8" ry="13" fill="url(#${uid}_camiSkin)" stroke="#885B49" stroke-width="2"/>
    <ellipse cx="146" cy="105" rx="8" ry="13" fill="url(#${uid}_camiSkin)" stroke="#885B49" stroke-width="2"/>
    <path d="M79 82 Q80 43 110 42 Q140 43 141 82
      L138 119 Q133 148 110 153 Q87 148 82 119Z"
      fill="url(#${uid}_camiSkin)" stroke="#885B49" stroke-width="3.1" stroke-linejoin="round"/>
    <!-- Orejas interiores -->
    <path d="M71 102 Q76 96 78 106 M142 106 Q145 96 150 102"
      fill="none" stroke="#B77C63" stroke-width="1.7" stroke-linecap="round"/>

    <!-- Cejas, delineado y ojos expresivos -->
    <path d="M87 94 Q97 86 106 94 M114 94 Q123 86 133 94"
      fill="none" stroke="#38251F" stroke-width="3.1" stroke-linecap="round"/>
    <path d="M87 102 Q96 95 106 102 M114 102 Q124 95 133 102"
      fill="none" stroke="#3A2822" stroke-width="2.2" stroke-linecap="round"/>
    <ellipse cx="97" cy="105" rx="7.1" ry="8.8" fill="#FFFDF9"/>
    <ellipse cx="123" cy="105" rx="7.1" ry="8.8" fill="#FFFDF9"/>
    <ellipse cx="98" cy="106" rx="4.2" ry="5.8" fill="#765039"/>
    <ellipse cx="122" cy="106" rx="4.2" ry="5.8" fill="#765039"/>
    <ellipse cx="98" cy="106" rx="2.1" ry="3.7" fill="#241B18"/>
    <ellipse cx="122" cy="106" rx="2.1" ry="3.7" fill="#241B18"/>
    <circle cx="99.6" cy="103.5" r="2" fill="#FFFFFF"/>
    <circle cx="123.6" cy="103.5" r="2" fill="#FFFFFF"/>
    <circle cx="95.5" cy="108.5" r=".9" fill="#FFFFFF" opacity=".8"/>
    <circle cx="119.5" cy="108.5" r=".9" fill="#FFFFFF" opacity=".8"/>

    <!-- Nariz delicada y rubor natural -->
    <path d="M110 106 Q108 116 105 122 Q110 126 115 122"
      fill="none" stroke="#A96D55" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M108 123 Q110 125 113 123" fill="none" stroke="#F4C6AE" stroke-width="1.5" stroke-linecap="round"/>
    <ellipse cx="91" cy="123" rx="8" ry="4" fill="#E9878E" opacity=".28"/>
    <ellipse cx="129" cy="123" rx="8" ry="4" fill="#E9878E" opacity=".28"/>

    <!-- Sonrisa cálida -->
    <path d="M99 134 Q110 143 121 134" fill="none" stroke="#9E4358" stroke-width="2.7" stroke-linecap="round"/>
    <path d="M103 136 Q110 140 117 136" fill="none" stroke="#FFF0EC" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>

    <!-- Flequillo lateral y mechones delanteros -->
    <path d="M77 85 Q76 48 103 40 Q132 31 145 59
      Q150 72 144 88 Q135 70 119 67
      Q105 62 94 71 Q85 78 79 93Z"
      fill="url(#${uid}_camiHair)" stroke="#281B18" stroke-width="3" stroke-linejoin="round"/>
    <path d="M80 88 Q93 73 107 70 Q120 66 135 77
      M91 51 Q111 39 130 51 M137 64 Q144 76 140 91"
      fill="none" stroke="#98705D" stroke-width="2.8" opacity=".65" stroke-linecap="round"/>
    <path d="M80 93 Q74 126 76 163 L80 194
      M144 91 Q151 127 151 167 L148 194"
      fill="none" stroke="#5F4034" stroke-width="3" opacity=".8" stroke-linecap="round"/>

    <!-- Aritos pequeños y brillantes -->
    <circle cx="74" cy="119" r="4.2" fill="none" stroke="#E9C47E" stroke-width="2.5"/>
    <circle cx="146" cy="119" r="4.2" fill="none" stroke="#E9C47E" stroke-width="2.5"/>
    <circle cx="74" cy="123" r="1.8" fill="#FFF0BF"/>
    <circle cx="146" cy="123" r="1.8" fill="#FFF0BF"/>
    </g>

    <!-- Costuras y puños de la chaqueta -->
    <path d="M77 183 Q72 204 76 222 M143 183 Q148 201 144 217"
      fill="none" stroke="#F7B8D0" stroke-width="2" opacity=".7" stroke-linecap="round"/>
    <path d="M72 269 Q110 281 148 269" fill="none" stroke="#F9C0D7" stroke-width="2.2" opacity=".8"/>
  </svg>`;
}


// Helpers locales al archivo. Si ya existen con estos nombres, puedes renombrarlos
// o incorporar su lógica dentro de renderNPCSVG.
function renderNPCSafeColor(value, fallback) {
  if (typeof value !== 'string') return fallback;
  const color = value.trim();
  // Acepta hex, nombres CSS y funciones rgb/hsl; evita inyectar markup en el SVG.
  return /^(#[0-9a-f]{3,8}|[a-z]{3,20}|(?:rgb|rgba|hsl|hsla)\([0-9.% ,+-]+\))$/i.test(color)
    ? color
    : fallback;
}

function renderNPCLightenColor(color) {
  const named = {
    '#D94683': '#F078A7', '#1687B9': '#45ABD2', '#475569': '#718096',
    '#56856E': '#82AA91', '#C28A35': '#E0B35F', '#A9473F': '#D27468'
  };
  if (named[color]) return named[color];
  if (!/^#[0-9a-f]{6}$/i.test(color)) return color;
  const n = parseInt(color.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * 0.78 + 255 * 0.22);
  const g = Math.round(((n >> 8) & 255) * 0.78 + 255 * 0.22);
  const b = Math.round((n & 255) * 0.78 + 255 * 0.22);
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}

function renderNPCEscapeLabel(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
  }[ch]));
}

function renderNPCsInStage() {
  const layer = document.getElementById('npc-layer');
  const ids = getPresentNPCs(gameState);
  if (!ids.length) {
    layer.innerHTML = '';
    return;
  }
  const canInteract = gameState.phase === 'FREE_TIME' && gameState.day < 30;
  const npcMotionClass = gameState.phase === 'ACTION' ? 'anim-action-bounce' : 'anim-idle';
  layer.innerHTML = ids.map((id, idx) => {
    const npc = NPCS_DB[id];
    const sideClass = idx === 0 ? 'left-npc' : 'right-npc';
    const lockClass = canInteract ? '' : 'npc-locked';
    const safeId = String(id).toLowerCase().replace(/[^a-z0-9_-]/g, '');
    // Desfasamos mínimamente cada personaje para que no respiren al unísono.
    const motionDelay = -((idx * 0.43) % 1.3).toFixed(2);
    const clickAttr = canInteract ? `onclick="openNPCInteraction('${id}')" title="Conversar con ${npc.name}"` : '';
    return `
      <div class="npc-slot ${sideClass} ${lockClass}" ${clickAttr}>
        <span class="npc-tag">${npc.name}</span>
        <div class="npc-motion npc-${safeId} ${npcMotionClass}" style="--npc-delay:${motionDelay}s">
          <div class="npc-sway">
            ${renderNPCSVG(id)}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderSkySVG(x, y, width, height, slot) {
  const palettes = {
    Mañana: { top: '#f59e0b', bottom: '#bfdbfe', sun: '#fff7ed' },
    Tarde: { top: '#38bdf8', bottom: '#dbeafe', sun: '#fde047' },
    Noche: { top: '#0f172a', bottom: '#1e3a8a', sun: '#fef3c7' }
  };
  const palette = palettes[slot] || palettes.Tarde;
  const gradientId = `sky_${Math.random().toString(36).slice(2, 9)}`;
  const radius = Math.max(4, Math.min(width, height) * 0.11);
  const sunX = x + width * 0.76;
  const sunY = y + height * 0.28;
  const skyFill = `url(#${gradientId})`;
  const nightElements = slot === 'Noche'
    ? `<g fill="#fff7cc" opacity=".92">
        ${[[0.17,0.2],[0.37,0.43],[0.58,0.15],[0.88,0.5],[0.28,0.76],[0.67,0.8]].map(([px, py]) =>
          `<circle cx="${x + width * px}" cy="${y + height * py}" r="${Math.max(0.8, Math.min(width, height) * 0.018)}"/>`
        ).join('')}
      </g>
      <circle cx="${sunX}" cy="${sunY}" r="${radius}" fill="${palette.sun}"/>
      `
    : `<circle cx="${sunX}" cy="${sunY}" r="${radius}" fill="${palette.sun}" stroke="#f59e0b" stroke-width="${Math.max(1, radius * 0.12)}"/>`;

  return `
    <defs>
      <linearGradient id="${gradientId}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${palette.top}"/>
        <stop offset="100%" stop-color="${palette.bottom}"/>
      </linearGradient>
    </defs>
    <rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${skyFill}"/>
    ${nightElements}
  `;
}

function renderScenarioSVG(sceneId, roomState) {
  const currentSlot = TIME_SLOTS[getTimeSlotIndex()] || 'Tarde';
  if (sceneId === 'bedroom') {
    const safeRoom = roomState || {};
    const decors = Array.isArray(safeRoom.decorations) ? safeRoom.decorations : [];
    const slots = (safeRoom.slots && typeof safeRoom.slots === 'object') ? safeRoom.slots : INITIAL_ROOM_SLOTS;
    const windowOpen = safeRoom.windowState === 'open';
    const hasWarmLamp = slots.ambient_lamp === 'warm_cozy' || safeRoom.lightingState === 'warm_cozy';
    const hasDeskLamp = slots.desk_lamp === 'desk_lamp';
    const isWarm = hasWarmLamp || hasDeskLamp;

    const flyCount = Math.max(0, Math.min(6, Number(safeRoom.fliesLevel ?? ((safeRoom.trashLevel || 0) * 2))));
    const flyPositions = [[72,246],[183,260],[226,240],[119,230],[286,251],[155,245]];
    const fliesSVG = flyPositions.slice(0, flyCount).map((pos, i) => `
      <g transform="translate(${pos[0]} ${pos[1]})"><g class="fly-loop fly-${['a','b','c','d','e','f'][i]}">
        <ellipse class="fly-wing" cx="-5" cy="-3" rx="5" ry="2.8" fill="#e2e8f0" stroke="#111827" stroke-width=".8"/>
        <ellipse class="fly-wing" cx="5" cy="-3" rx="5" ry="2.8" fill="#e2e8f0" stroke="#111827" stroke-width=".8"/>
        <ellipse cx="0" cy="0" rx="5" ry="3.5" fill="#111827"/><circle cx="4" cy="-1" r="1.3" fill="#ef4444"/>
      </g></g>`).join('');
    const odorSVG = Number(safeRoom.odorLevel || 0) > 0 ? `
      <g class="smell-wisp" fill="none" stroke="#a3a3a3" stroke-width="3" stroke-linecap="round"><path d="M48 246 Q38 235 49 225 Q59 215 49 205"/><path d="M61 244 Q53 233 63 222 Q72 212 64 203"/></g>
      ${safeRoom.odorLevel >= 4 ? `<g class="smell-wisp" fill="none" stroke="#a3a3a3" stroke-width="3" stroke-linecap="round"><path d="M204 250 Q194 239 204 228 Q214 217 205 207"/></g>` : ''}
    ` : '';

    const timeKey = currentSlot === 'Noche' ? 'night' : (currentSlot === 'Tarde' ? 'afternoon' : 'morning');
    const isTidy = Number(safeRoom.roomCleanliness || 0) >= 2 && safeRoom.bedState !== 'messy' && Number(safeRoom.trashLevel || 0) <= 0;
    let bedroomImg = '/assets/images/scene_bedroom_empty_cave.webp';
    let bedroomStateClass = 'scene-room-cave';
    let bedroomLabel = 'Habitación de Fede (modo cueva)';
    if (isTidy && !windowOpen) {
      bedroomImg = '/assets/images/scene_bedroom_empty_closed.webp';
      bedroomStateClass = 'scene-room-closed';
      bedroomLabel = 'Habitación ordenada (ventana cerrada)';
    } else if (isTidy && windowOpen) {
      bedroomImg = '/assets/images/scene_bedroom_empty_open.webp';
      bedroomStateClass = 'scene-room-open';
      bedroomLabel = 'Habitación ordenada (ventana abierta)';
    }

    const orderedSlots = [...ROOM_SLOTS].sort((a, b) => a.z - b.z);
    const slotLayersHTML = orderedSlots.map(slotMeta => {
      const val = slots[slotMeta.id];
      if (!val) return '';
      const item = getRoomItemByIdOrVal(val);
      if (!item || !item.sprite) return '';
      const isLitItem = val === 'warm_cozy' || val === 'desk_lamp';
      return `<img src="${item.sprite}" alt="${item.name}" class="scene-room-slot-img scene-slot-${slotMeta.id}${isLitItem ? ' is-lit-prop' : ''}" referrerpolicy="no-referrer" />`;
    }).join('');

    const warmOverlay = isWarm
      ? `<div class="scene-warm-glow ${hasWarmLamp ? 'has-ambient' : ''} ${hasDeskLamp ? 'has-desk' : ''}" aria-hidden="true"></div>`
      : '';

    return `
    <div class="scene-bg-photo scene-time-${timeKey} ${bedroomStateClass} ${hasWarmLamp ? 'scene-has-warm-lamp' : ''}" aria-label="${bedroomLabel}">
      <img src="${bedroomImg}" alt="${bedroomLabel}" class="scene-bg-img" referrerpolicy="no-referrer" />
      ${slotLayersHTML}
      <div class="scene-time-tint"></div>
      ${warmOverlay}
      <svg class="scene-bg-overlay-svg" viewBox="0 0 360 360" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        ${odorSVG}${fliesSVG}
      </svg>
    </div>`;
  }

  if (sceneId === 'bathroom') {
    const timeKey = currentSlot === 'Noche' ? 'night' : (currentSlot === 'Tarde' ? 'afternoon' : 'morning');
    return `
    <div class="scene-bg-photo scene-time-${timeKey}" aria-label="Baño de Fede">
      <img src="/assets/images/scene_bathroom.webp" alt="Baño de Fede" class="scene-bg-img" referrerpolicy="no-referrer" />
      <div class="scene-time-tint"></div>
    </div>`;
  }

  if (sceneId === 'barber') {
    const timeKey = currentSlot === 'Noche' ? 'night' : (currentSlot === 'Tarde' ? 'afternoon' : 'morning');
    return `
    <div class="scene-bg-photo scene-time-${timeKey}" aria-label="Barbería de Don Tito">
      <img src="/assets/images/scene_barber.webp" alt="Barbería de Don Tito" class="scene-bg-img" referrerpolicy="no-referrer" />
      <div class="scene-time-tint"></div>
    </div>`;
  }

  if (sceneId === 'gym' || sceneId === 'park') {
    const isGym = sceneId === 'gym';
    const timeKey = currentSlot === 'Noche' ? 'night' : (currentSlot === 'Tarde' ? 'afternoon' : 'morning');
    return `
    <div class="scene-bg-photo scene-time-${timeKey}" aria-label="${isGym ? 'Gimnasio Hierro & Pulmón' : 'Parque Central'}">
      <img src="/assets/images/${isGym ? 'scene_gym.webp' : 'scene_park.webp'}" alt="${isGym ? 'Gimnasio del barrio' : 'Parque central del barrio'}" class="scene-bg-img" referrerpolicy="no-referrer" />
      <div class="scene-time-tint"></div>
    </div>`;
  }

  if (sceneId === 'soccer_court') {
    const timeKey = currentSlot === 'Noche' ? 'night' : (currentSlot === 'Tarde' ? 'afternoon' : 'morning');
    return `
    <div class="scene-bg-photo scene-time-${timeKey}" aria-label="Canchita del Barrio">
      <img src="/assets/images/scene_soccer_court.webp" alt="Canchita del Barrio" class="scene-bg-img" referrerpolicy="no-referrer" />
      <div class="scene-time-tint"></div>
    </div>`;
  }

  if (sceneId === 'pharmacy') {
    const timeKey = currentSlot === 'Noche' ? 'night' : (currentSlot === 'Tarde' ? 'afternoon' : 'morning');
    return `
    <div class="scene-bg-photo scene-time-${timeKey}" aria-label="Farmacia & Cuidado">
      <img src="/assets/images/scene_pharmacy.webp" alt="Farmacia y cuidado personal" class="scene-bg-img" referrerpolicy="no-referrer" />
      <div class="scene-time-tint"></div>
    </div>`;
  }

  if (sceneId === 'supplements') {
    const timeKey = currentSlot === 'Noche' ? 'night' : (currentSlot === 'Tarde' ? 'afternoon' : 'morning');
    return `
    <div class="scene-bg-photo scene-time-${timeKey}" aria-label="Bazar y Suplementos">
      <img src="/assets/images/scene_supplements.webp" alt="Bazar y suplementos" class="scene-bg-img" referrerpolicy="no-referrer" />
      <div class="scene-time-tint"></div>
    </div>`;
  }

  if (sceneId === 'clothing') {
    const timeKey = currentSlot === 'Noche' ? 'night' : (currentSlot === 'Tarde' ? 'afternoon' : 'morning');
    return `
    <div class="scene-bg-photo scene-time-${timeKey}" aria-label="Tienda de Indumentaria">
      <img src="/assets/images/scene_clothing.webp" alt="Tienda de indumentaria" class="scene-bg-img" referrerpolicy="no-referrer" />
      <div class="scene-time-tint"></div>
    </div>`;
  }

  if (sceneId === 'mall') {
    const timeKey = currentSlot === 'Noche' ? 'night' : (currentSlot === 'Tarde' ? 'afternoon' : 'morning');
    return `
    <div class="scene-bg-photo scene-time-${timeKey}" aria-label="Centro Comercial">
      <img src="/assets/images/scene_mall.webp" alt="Centro comercial" class="scene-bg-img" referrerpolicy="no-referrer" />
      <div class="scene-time-tint"></div>
    </div>`;
  }

  if (sceneId === 'store') {
    const timeKey = currentSlot === 'Noche' ? 'night' : (currentSlot === 'Tarde' ? 'afternoon' : 'morning');
    return `
    <div class="scene-bg-photo scene-time-${timeKey}" aria-label="Supermercado del Barrio">
      <img src="/assets/images/scene_store.webp" alt="Supermercado del Barrio" class="scene-bg-img" referrerpolicy="no-referrer" />
      <div class="scene-time-tint"></div>
    </div>`;
  }

  if (sceneId === 'cafe' || sceneId === 'school_memory') {
    const isMem = sceneId === 'school_memory';
    if (!isMem) {
      const timeKey = currentSlot === 'Noche' ? 'night' : (currentSlot === 'Tarde' ? 'afternoon' : 'morning');
      return `
      <div class="scene-bg-photo scene-time-${timeKey}" aria-label="Cafetería del Barrio">
        <img src="/assets/images/scene_cafe.webp" alt="Cafetería del barrio" class="scene-bg-img" referrerpolicy="no-referrer" />
        <div class="scene-time-tint"></div>
      </div>`;
    }
    return `
    <svg viewBox="0 0 360 360" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
      <rect width="360" height="265" fill="#fde68a"/>
      <rect y="265" width="360" height="95" fill="#9a3412" stroke="#111827" stroke-width="3"/>
      <rect x="65" y="42" width="230" height="105" rx="8" fill="#065f46" stroke="#111827" stroke-width="3.5"/>
      <text x="180" y="98" text-anchor="middle" fill="#fef08a" font-family="Fredoka" font-size="20">PROMO 2016</text>
    </svg>`;
  }

  if (sceneId === 'reunion_balcony') {
    return `
    <div class="scene-bg-photo scene-night-native" aria-label="Terraza del reencuentro">
      <img src="/assets/images/scene_reunion_balcony.webp" alt="Terraza nocturna del reencuentro" class="scene-bg-img" referrerpolicy="no-referrer" />
    </div>`;
  }

  return `
  <div class="scene-bg-photo scene-night-native" aria-label="Reencuentro Promo 2016">
    <img src="/assets/images/scene_reunion.webp" alt="Patio del reencuentro Promo 2016" class="scene-bg-img" referrerpolicy="no-referrer" />
  </div>`;
}

function getChoiceIllustrationSVG(iconType) {
  const icons = {
    shower: `<svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#e0f2fe"/><path d="M18 45 L18 10 L42 10" stroke="#475569" stroke-width="4" fill="none"/><line x1="38" y1="20" x2="35" y2="38" stroke="#0284c7" stroke-width="2.5"/></svg>`,
    phone_bed: `<svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#1e293b"/><rect x="33" y="8" width="24" height="36" rx="4" fill="#38bdf8" stroke="#111827" stroke-width="2.5"/></svg>`,
    mirror_plan: `<svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#fef3c7"/><rect x="24" y="6" width="42" height="38" rx="6" fill="#ffffff" stroke="#111827" stroke-width="2.5"/><line x1="32" y1="18" x2="58" y2="18" stroke="#10b981" stroke-width="3"/><line x1="32" y1="28" x2="54" y2="28" stroke="#f59e0b" stroke-width="3"/></svg>`,
    clean_room: `<svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#dcfce7"/><rect x="28" y="16" width="34" height="28" rx="4" fill="#3b82f6" stroke="#111827" stroke-width="2.5"/><circle cx="72" cy="14" r="4" fill="#fef08a" stroke="#111827" stroke-width="1.5"/></svg>`,
    skincare: `<svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#cffafe"/><rect x="26" y="12" width="16" height="30" rx="3" fill="#34d399" stroke="#111827" stroke-width="2.5"/><rect x="48" y="18" width="16" height="24" rx="3" fill="#38bdf8" stroke="#111827" stroke-width="2.5"/></svg>`,
    barber_cut: `<svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#fef3c7"/><circle cx="32" cy="34" r="7" fill="none" stroke="#111827" stroke-width="2.5"/><circle cx="58" cy="34" r="7" fill="none" stroke="#111827" stroke-width="2.5"/><line x1="37" y1="29" x2="56" y2="10" stroke="#111827" stroke-width="3"/></svg>`,
    gym_weights: `<svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#e2e8f0"/><line x1="16" y1="25" x2="74" y2="25" stroke="#111827" stroke-width="4"/><rect x="20" y="13" width="8" height="24" rx="2" fill="#ef4444" stroke="#111827" stroke-width="2"/><rect x="62" y="13" width="8" height="24" rx="2" fill="#ef4444" stroke="#111827" stroke-width="2"/></svg>`,
    walk_park: `<svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#bae6fd"/><circle cx="26" cy="25" r="12" fill="#16a34a" stroke="#111827" stroke-width="2"/><circle cx="68" cy="14" r="7" fill="#fde047"/></svg>`,
    outfit_shirt: `<svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#fae8ff"/><path d="M28 14 L38 8 L52 8 L62 14 L56 24 L52 21 L52 42 L38 42 L38 21 L34 24 Z" fill="#1e293b" stroke="#111827" stroke-width="2.5"/></svg>`,
    sneakers: `<svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#f1f5f9"/><path d="M22 34 Q35 20 55 28 L68 34 L68 40 L22 40 Z" fill="#ffffff" stroke="#111827" stroke-width="2.5"/></svg>`,
    healthy_food: `<svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#dcfce7"/><ellipse cx="45" cy="32" rx="24" ry="10" fill="#ffffff" stroke="#111827" stroke-width="2.5"/><circle cx="38" cy="28" r="6" fill="#22c55e"/></svg>`,
    chat_cami: `<svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#fce7f3"/><rect x="20" y="10" width="50" height="26" rx="8" fill="#ffffff" stroke="#111827" stroke-width="2.5"/><circle cx="36" cy="23" r="3" fill="#ec4899"/><circle cx="45" cy="23" r="3" fill="#ec4899"/><circle cx="54" cy="23" r="3" fill="#ec4899"/></svg>`
  };
  return icons[iconType] || icons.mirror_plan;
}


function renderFedeHomeActionSVG(actionKey, app = gameState.appearance, phys = gameState.physique) {
  const actionScenes = {
    freelance: {
      motion: 'work', pose: 'typing',
      background: `<ellipse cx="180" cy="498" rx="120" ry="12" fill="#0f172a" opacity=".35"/>`,
      foreground: `<g stroke="#111827" stroke-width="4" stroke-linejoin="round">
        <path d="M58 343 H302 L288 364 H72 Z" fill="#78350f"/>
        <path d="M82 364 V432 M278 364 V432" fill="none" stroke="#5b341b" stroke-width="9"/>
        <path d="M126 340 L140 278 H220 L234 340 Z" fill="#334155"/>
        <rect x="145" y="286" width="70" height="46" rx="4" fill="#0f172a"/>
        <path d="M153 297 H195 M153 307 H204 M153 317 H185" fill="none" stroke="#38bdf8" stroke-width="3"/>
        <path d="M160 340 H207" fill="none" stroke="#94a3b8" stroke-width="5"/>
      </g>`
    },
    cook: {
      motion: 'work', pose: 'cooking',
      background: `<path d="M222 332 H352 V365 H222 Z" fill="#475569" stroke="#111827" stroke-width="4"/><path d="M235 365 V423 M339 365 V423" stroke="#111827" stroke-width="7"/>`,
      foreground: `<g stroke="#111827" stroke-width="4" stroke-linejoin="round">
        <ellipse cx="280" cy="278" rx="38" ry="12" fill="#1e293b"/>
        <path d="M246 278 Q250 315 280 315 Q310 315 314 278" fill="#334155"/>
        <path d="M311 279 L344 270" stroke="#64748b" stroke-width="8" stroke-linecap="round"/>
        <path class="fede-action-steam" d="M266 253 Q255 238 267 225 M286 251 Q277 236 288 222 M302 254 Q295 240 306 229" fill="none" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/>
        <circle cx="278" cy="273" r="7" fill="#fbbf24" stroke="none"/>
        <circle cx="294" cy="278" r="6" fill="#fb923c" stroke="none"/>
      </g>`
    },
    cleanRoom: {
      motion: 'work', pose: 'action',
      background: `<path d="M37 406 H323 M64 420 H302" stroke="#64748b" stroke-width="5"/><rect x="248" y="215" width="72" height="164" rx="8" fill="#334155" stroke="#111827" stroke-width="4"/><path d="M259 231 H307 M259 246 H300" stroke="#94a3b8" stroke-width="4"/>`,
      foreground: `<g stroke="#111827" stroke-width="4" stroke-linecap="round"><path d="M254 262 L176 425" stroke="#a16207" stroke-width="8"/><path d="M155 420 Q174 405 194 420 L204 444 H145 Z" fill="#f59e0b"/><path d="M60 442 Q95 426 128 442" fill="none" stroke="#38bdf8" stroke-width="5"/><path d="M67 454 H126" stroke="#22c55e" stroke-width="4"/></g>`
    },
    healthySnack: {
      motion: 'work', pose: 'cooking',
      background: `<path d="M222 332 H352 V365 H222 Z" fill="#475569" stroke="#111827" stroke-width="4"/><path d="M235 365 V423 M339 365 V423" stroke="#111827" stroke-width="7"/>`,
      foreground: `<g stroke="#111827" stroke-width="3"><path d="M250 271 Q280 297 310 271 L305 317 H255 Z" fill="#fef3c7"/><circle cx="274" cy="278" r="8" fill="#ef4444"/><circle cx="291" cy="284" r="8" fill="#22c55e"/><path d="M266 262 Q274 251 282 262" fill="none" stroke="#16a34a" stroke-width="3"/></g>`
    },
    proteinShake: {
      motion: 'work', pose: 'cooking',
      background: `<path d="M222 332 H352 V365 H222 Z" fill="#475569" stroke="#111827" stroke-width="4"/><path d="M235 365 V423 M339 365 V423" stroke="#111827" stroke-width="7"/>`,
      foreground: `<g stroke="#111827" stroke-width="3"><path d="M260 260 H300 L296 312 H264 Z" fill="#bae6fd"/><path d="M256 256 H304 V265 H256 Z" fill="#334155"/><path d="M270 284 Q280 277 290 284" fill="none" stroke="#fff" stroke-width="4"/><path d="M310 277 Q322 263 316 250" fill="none" stroke="#fef08a" stroke-width="4" stroke-linecap="round"/></g>`
    },
    homeWorkout: {
      motion: 'exercise', pose: 'action',
      background: `<ellipse cx="180" cy="490" rx="123" ry="12" fill="#0f172a" opacity=".35"/><rect x="56" y="474" width="248" height="15" rx="7" fill="#38bdf8" stroke="#111827" stroke-width="4"/>`,
      foreground: `<g stroke="#111827" stroke-width="4" stroke-linecap="round">
        <path d="M96 448 V464 M126 448 V464 M89 448 H133" stroke="#334155" stroke-width="9"/>
        <path d="M233 448 V464 M263 448 V464 M226 448 H270" stroke="#334155" stroke-width="9"/>
        <path d="M151 451 H209" stroke="#fef08a" stroke-width="5"/>
      </g>`
    },
    hobby: {
      motion: 'creative', pose: 'writing',
      background: `<path d="M62 337 H298 L285 355 H75 Z" fill="#78350f" stroke="#111827" stroke-width="4"/><path d="M84 355 V420 M276 355 V420" stroke="#5b341b" stroke-width="8"/>`,
      foreground: `<g stroke="#111827" stroke-width="3">
        <rect x="122" y="293" width="116" height="43" rx="5" fill="#bae6fd"/>
        <path d="M180 294 V335 M132 305 H168 M132 315 H163 M191 305 L199 300 L204 307 L214 299" fill="none" stroke="#0284c7"/>
        <path d="M214 285 L230 267" stroke="#ec4899" stroke-width="6" stroke-linecap="round"/>
      </g>`
    },
    study: {
      motion: 'focus', pose: 'writing',
      background: `<path d="M62 337 H298 L285 355 H75 Z" fill="#78350f" stroke="#111827" stroke-width="4"/><path d="M84 355 V420 M276 355 V420" stroke="#5b341b" stroke-width="8"/>`,
      foreground: `<g stroke="#111827" stroke-width="3">
        <path d="M120 293 Q150 286 180 296 Q210 286 240 293 V336 Q210 329 180 339 Q150 329 120 336 Z" fill="#fef08a"/>
        <path d="M180 296 V338 M130 304 H165 M130 314 H165 M194 304 H230 M194 314 H230" fill="none" stroke="#94a3b8"/>
        <path d="M218 283 L226 267" stroke="#ef4444" stroke-width="5" stroke-linecap="round"/>
      </g>`
    },
    nap: {
      motion: 'rest', pose: 'idle',
      background: `<rect x="22" y="347" width="316" height="105" rx="14" fill="#334155" stroke="#111827" stroke-width="5"/><rect x="34" y="326" width="72" height="39" rx="13" fill="#f8fafc" stroke="#111827" stroke-width="4"/><path d="M25 450 H340" stroke="#94a3b8" stroke-width="8"/>`,
      foreground: `<path d="M28 393 Q86 375 146 389 Q216 405 332 380 V450 H28 Z" fill="#6366f1" stroke="#111827" stroke-width="4"/><text x="281" y="317" font-size="23" font-family="Fredoka" font-weight="700" fill="#fef08a" class="fede-action-steam">Z</text><text x="307" y="292" font-size="29" font-family="Fredoka" font-weight="700" fill="#bae6fd" class="fede-action-steam">Z</text>`
    },
    gaming: {
      motion: 'play', pose: 'gaming',
      background: `<rect x="212" y="90" width="126" height="116" rx="10" fill="#334155" stroke="#111827" stroke-width="5"/><rect x="224" y="102" width="102" height="89" rx="4" fill="#0f172a"/><path d="M235 170 L255 143 L274 161 L292 127 L317 170" fill="none" stroke="#38bdf8" stroke-width="5"/>`,
      foreground: `<g stroke="#111827" stroke-width="4">
        <path d="M142 275 Q150 263 165 270 L180 280 L195 270 Q210 263 218 275 L224 296 Q224 306 215 306 H145 Q136 306 136 296 Z" fill="#1e293b"/>
        <path d="M153 285 H169 M161 277 V293" stroke="#38bdf8" stroke-width="4"/>
        <circle cx="197" cy="282" r="4" fill="#22c55e"/><circle cx="207" cy="291" r="4" fill="#ef4444"/>
      </g>`
    },
    laundry: {
      motion: 'work', pose: 'mirror',
      background: `<rect x="226" y="223" width="119" height="210" rx="15" fill="#e2e8f0" stroke="#111827" stroke-width="5"/><rect x="239" y="238" width="93" height="29" rx="5" fill="#cbd5e1" stroke="#111827" stroke-width="3"/><circle cx="286" cy="342" r="51" fill="#bae6fd" stroke="#111827" stroke-width="5"/><circle class="fede-action-spin" cx="286" cy="342" r="34" fill="none" stroke="#38bdf8" stroke-width="7" stroke-dasharray="34 22"/>`,
      foreground: `<path d="M30 408 Q82 380 139 405 L145 464 H30 Z" fill="#f8fafc" stroke="#111827" stroke-width="4"/><path d="M52 416 Q77 396 99 416 M83 416 Q106 394 127 416" fill="none" stroke="#38bdf8" stroke-width="5"/>`
    },
    mirrorPractice: {
      motion: 'focus', pose: 'mirror',
      background: `<rect x="236" y="93" width="104" height="250" rx="17" fill="#e0f2fe" stroke="#111827" stroke-width="5"/><path d="M251 115 L280 150 M258 161 L288 196 M303 118 L321 139" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M230 351 H346" stroke="#94a3b8" stroke-width="7"/>`,
      foreground: `<path d="M264 215 Q280 200 296 215 M274 235 Q280 241 286 235" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>`
    },
    music: {
      motion: 'play', pose: 'idle',
      background: `<path d="M132 118 C132 48 228 48 228 118" fill="none" stroke="#111827" stroke-width="11"/><rect x="124" y="104" width="20" height="42" rx="8" fill="#f59e0b" stroke="#111827" stroke-width="4"/><rect x="216" y="104" width="20" height="42" rx="8" fill="#f59e0b" stroke="#111827" stroke-width="4"/>`,
      foreground: `<text x="249" y="123" font-size="30" fill="#fef08a" class="fede-action-steam">♪</text><text x="104" y="192" font-size="25" fill="#bae6fd" class="fede-action-steam">♫</text>`
    },
    quickShower: {
      motion: 'wash', pose: 'face',
      background: `<path d="M62 456 V88 Q62 62 88 62 H165" fill="none" stroke="#64748b" stroke-width="11" stroke-linecap="round"/><path d="M149 62 H183 L197 78 H141 Z" fill="#94a3b8" stroke="#111827" stroke-width="4"/><path d="M55 465 H200" stroke="#38bdf8" stroke-width="5"/>`,
      foreground: `<g stroke="#38bdf8" stroke-width="4" stroke-linecap="round"><path class="fede-action-water" d="M145 91 L139 128"/><path class="fede-action-water" d="M166 91 L166 135"/><path class="fede-action-water" d="M187 91 L193 128"/><path class="fede-action-water" d="M151 145 L148 168"/><path class="fede-action-water" d="M178 145 L181 170"/></g>`
    },
    fullShower: {
      motion: 'wash', pose: 'face',
      background: `<path d="M62 456 V88 Q62 62 88 62 H165" fill="none" stroke="#64748b" stroke-width="11" stroke-linecap="round"/><path d="M149 62 H183 L197 78 H141 Z" fill="#94a3b8" stroke="#111827" stroke-width="4"/><path d="M55 465 H220" stroke="#38bdf8" stroke-width="5"/>`,
      foreground: `<g stroke="#38bdf8" stroke-width="4" stroke-linecap="round"><path class="fede-action-water" d="M145 91 L139 128"/><path class="fede-action-water" d="M166 91 L166 135"/><path class="fede-action-water" d="M187 91 L193 128"/><path class="fede-action-water" d="M151 145 L148 168"/><path class="fede-action-water" d="M178 145 L181 170"/><path class="fede-action-water" d="M202 172 L207 197"/></g><circle cx="112" cy="318" r="8" fill="#e0f2fe" stroke="#38bdf8" stroke-width="3"/>`
    },
    teeth: {
      motion: 'care', pose: 'face',
      background: `<path d="M44 380 H316 L300 404 H60 Z" fill="#e2e8f0" stroke="#111827" stroke-width="4"/><path d="M73 404 V448 M287 404 V448" stroke="#111827" stroke-width="7"/><path d="M124 381 Q180 412 236 381" fill="none" stroke="#94a3b8" stroke-width="6"/>`,
      foreground: `<g transform="rotate(-12 196 143)" stroke="#111827" stroke-width="3"><rect x="192" y="135" width="70" height="8" rx="4" fill="#38bdf8"/><rect x="188" y="130" width="15" height="11" rx="3" fill="#fff"/><path d="M199 130 V124 M204 130 V124 M209 130 V124" stroke="#fff" stroke-width="2"/></g><circle cx="156" cy="157" r="4" fill="#fff"/><circle cx="207" cy="164" r="4" fill="#fff"/>`
    },
    faceWash: {
      motion: 'care', pose: 'face',
      background: `<path d="M44 380 H316 L300 404 H60 Z" fill="#e2e8f0" stroke="#111827" stroke-width="4"/><path d="M73 404 V448 M287 404 V448" stroke="#111827" stroke-width="7"/><path d="M124 381 Q180 412 236 381" fill="none" stroke="#94a3b8" stroke-width="6"/>`,
      foreground: `<g fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"><path d="M132 147 Q121 135 132 123"/><path d="M225 147 Q236 135 225 123"/><path d="M143 177 Q180 189 217 177"/></g><circle class="fede-action-water" cx="127" cy="153" r="5" fill="#bae6fd"/><circle class="fede-action-water" cx="231" cy="162" r="5" fill="#bae6fd"/>`
    },
    skincare: {
      motion: 'care', pose: 'face',
      background: `<path d="M44 380 H316 L300 404 H60 Z" fill="#e2e8f0" stroke="#111827" stroke-width="4"/><path d="M73 404 V448 M287 404 V448" stroke="#111827" stroke-width="7"/><path d="M124 381 Q180 412 236 381" fill="none" stroke="#94a3b8" stroke-width="6"/>`,
      foreground: `<g stroke="#111827" stroke-width="3"><rect x="251" y="315" width="40" height="58" rx="8" fill="#bbf7d0"/><rect x="260" y="305" width="22" height="13" rx="4" fill="#f8fafc"/><path d="M260 344 H282" stroke="#fff" stroke-width="4"/></g><path d="M146 132 Q152 127 158 132 M202 132 Q208 127 214 132" fill="none" stroke="#bbf7d0" stroke-width="5" stroke-linecap="round"/><circle class="fede-action-steam" cx="140" cy="113" r="4" fill="#fef08a"/><circle class="fede-action-steam" cx="220" cy="112" r="4" fill="#fef08a"/>`
    },
    hair: {
      motion: 'care', pose: 'hair',
      background: `<rect x="230" y="110" width="105" height="218" rx="15" fill="#e0f2fe" stroke="#111827" stroke-width="5"/><path d="M245 133 L270 160 M284 132 L309 160" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
      foreground: `<g transform="rotate(-18 210 88)" stroke="#111827" stroke-width="3"><rect x="194" y="79" width="45" height="13" rx="5" fill="#f59e0b"/><path d="M200 92 V103 M208 92 V103 M216 92 V103 M224 92 V103 M232 92 V103" stroke-width="2"/></g><path class="fede-action-steam" d="M215 66 Q227 53 215 42" fill="none" stroke="#bae6fd" stroke-width="4"/>`
    },
    shave: {
      motion: 'care', pose: 'shave',
      background: `<rect x="230" y="115" width="102" height="210" rx="15" fill="#e0f2fe" stroke="#111827" stroke-width="5"/><path d="M245 139 L271 166 M284 139 L310 166" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
      foreground: `<g transform="rotate(-14 205 146)" stroke="#111827" stroke-width="3"><rect x="198" y="126" width="17" height="39" rx="6" fill="#334155"/><rect x="194" y="119" width="25" height="10" rx="3" fill="#cbd5e1"/></g><path class="fede-action-water" d="M216 136 Q228 145 216 154" fill="none" stroke="#38bdf8" stroke-width="3"/>`
    },
    perfume: {
      motion: 'care', pose: 'perfume',
      background: `<path d="M49 381 H311 L296 404 H64 Z" fill="#e2e8f0" stroke="#111827" stroke-width="4"/><path d="M76 404 V450 M284 404 V450" stroke="#111827" stroke-width="7"/>`,
      foreground: `<g stroke="#111827" stroke-width="3"><rect x="247" y="325" width="39" height="53" rx="8" fill="#f0abfc"/><rect x="257" y="315" width="19" height="12" rx="3" fill="#e2e8f0"/><path d="M266 315 V308 H282" fill="none" stroke-width="3"/></g><g class="fede-action-steam" fill="#fef08a"><circle cx="224" cy="145" r="3"/><circle cx="237" cy="137" r="4"/><circle cx="247" cy="148" r="3"/></g>`
    },
    nails: {
      motion: 'care', pose: 'nails',
      background: `<path d="M62 337 H298 L285 355 H75 Z" fill="#78350f" stroke="#111827" stroke-width="4"/><path d="M84 355 V420 M276 355 V420" stroke="#5b341b" stroke-width="8"/>`,
      foreground: `<g transform="rotate(-22 180 261)" stroke="#111827" stroke-width="3"><rect x="164" y="250" width="33" height="20" rx="5" fill="#cbd5e1"/><circle cx="174" cy="260" r="3" fill="#475569"/><circle cx="188" cy="260" r="3" fill="#475569"/><path d="M197 260 H210" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/></g>`
    }
  };
  const scene = actionScenes[actionKey] || actionScenes.mirrorPractice;
  const appearance = app || gameState.appearance;
  const physique = phys || gameState.physique;
  const pose = scene.pose || 'idle';

  return `<div class="fede-action-scene" data-motion="${scene.motion}">
    <div class="fede-action-artboard">
      <svg class="fede-action-backdrop" viewBox="0 0 360 520" aria-hidden="true">${scene.background || ''}</svg>
      <div class="fede-action-character">${renderFedeSVG(appearance, pose, physique)}</div>
      <svg class="fede-action-foreground" viewBox="0 0 360 520" aria-hidden="true">${scene.foreground || ''}</svg>
    </div>
  </div>`;
}
