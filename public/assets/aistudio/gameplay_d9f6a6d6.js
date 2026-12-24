function getGymShiftMismatchMessage(slot, state = gameState) {
  const preferredShift = state.routines && TIME_SLOTS.includes(state.routines.gymShift)
    ? state.routines.gymShift
    : 'Tarde';
  if (slot === preferredShift) return '';

  const shiftDescription = {
    Mañana: 'por la mañana',
    Tarde: 'por la tarde',
    Noche: 'por la noche'
  }[preferredShift];
  return `Ese no es tu turno del gimnasio. Tu turno preferido es ${shiftDescription}. Si querés cambiarlo, hacelo desde Lugares → Horario preferido.`;
}

function getLocationStatus(locId, state = gameState) {
  const meta = LOCATION_CATALOG[locId];
  if (!meta) return { status: LOCATION_STATES.LOCKED, reason: 'Desconocido' };

  if (locId === 'colegio_reencuentro' && state.day < 30) {
    return { status: LOCATION_STATES.LOCKED, reason: 'Bloqueado hasta la noche del Día 30 (Reencuentro).' };
  }

  const isUnlocked = state.unlockedLocations.includes(locId) || state.day >= meta.unlockDay;
  if (!isUnlocked) {
    return { status: LOCATION_STATES.LOCKED, reason: meta.unlockReason };
  }

  if (meta.storyOnly && state.day !== meta.unlockDay) {
    return { status: LOCATION_STATES.STORY_ONLY, reason: 'Solo accesible por evento de historia.' };
  }

  if (state.location === locId) {
    return { status: LOCATION_STATES.CURRENT, reason: 'Estás aquí ahora.' };
  }

  const travelMinutes = getTravelDuration(state.location, locId);
  const arrivalMinutes = getClockMinutes(state) + travelMinutes;
  const arrivalSlot = TIME_SLOTS[getTimeSlotIndex(arrivalMinutes)] || 'Mañana';
  if (!meta.availableTimes.includes(arrivalSlot)) {
    return {
      status: LOCATION_STATES.UNAVAILABLE,
      reason: `Cerrado al llegar (llegarías durante ${arrivalSlot}). Abre: ${meta.availableTimes.join(', ')}. Pasá de turno para ir.`
    };
  }

  if (locId === 'gimnasio') {
    const shiftMismatch = getGymShiftMismatchMessage(arrivalSlot, state);
    if (shiftMismatch) {
      return { status: LOCATION_STATES.UNAVAILABLE, reason: shiftMismatch, reasonCode: 'GYM_SHIFT' };
    }
  }

  return { status: LOCATION_STATES.AVAILABLE, reason: 'Disponible al llegar.' };
}

/* ============================================================================
   3. NPC_SCHEDULES Y BENEFICIOS POR AMISTAD
   ============================================================================ */

function hasBarberFriendPerk(state = gameState) {
  const rel = state.relationships.barbero;
  return rel && (rel.affinity >= 30 || rel.trust >= 38);
}

function hasCoachFriendPerk(state = gameState) {
  const rel = state.relationships.coach;
  return rel && (rel.affinity >= 28 || rel.trust >= 35);
}

function hasLucasFriendPerk(state = gameState) {
  const rel = state.relationships.lucas;
  return rel && (rel.affinity >= 32 || rel.trust >= 38);
}

function hasGonzaFriendPerk(state = gameState) {
  const rel = state.relationships.gonza;
  return rel && (rel.affinity >= 48 || rel.trust >= 55);
}

function getWeekdayIndex(day) {
  return (day - 1) % 7;
}

function getPresentNPCs(state = gameState) {
  if (state.day === 30 || state.location === 'colegio_reencuentro') {
    const s = state.day30Step || 0;
    if (s === 0 || s === 8) return [];
    if (s === 1) return ['gonza', 'lucas'];
    if (s === 2) return ['gonza', 'marcos'];
    if (s === 3 || s === 4) return ['cami', 'gonza'];
    if (s === 5 || s === 6) return ['cami'];
    return ['gonza', 'cami'];
  }

  const loc = state.location;
  const slot = TIME_SLOTS[getTimeSlotIndex(getClockMinutes(state))] || 'Mañana';
  const wd = getWeekdayIndex(state.day);
  const present = [];

  if (loc === 'peluqueria' && (slot === 'Mañana' || slot === 'Tarde')) {
    present.push('barbero');
  }

  if (loc === 'gimnasio') {
    present.push('coach');
    // Cami entrena de Tarde: siempre en la primera visita (para el evento) o días habituales si ya te vio
    const camiGymDays = [0, 2, 4, 5];
    const firstGymVisitPending = !state.triggeredEvents.gym_cami_almost_spotted && state.day >= 7;
    if (slot === 'Tarde' && !state.flags.camiStoppedGoingSameGym && (firstGymVisitPending || camiGymDays.includes(wd))) {
      present.push('cami');
    }
    if (slot === 'Mañana' && [1, 3, 5].includes(wd)) {
      present.push('lucas');
    }
  }

  if (loc === 'cafeteria') {
    if ((slot === 'Tarde' || slot === 'Noche') && [1, 3, 4, 6].includes(wd)) {
      present.push('gonza');
    }
    const camiCafeScheduled = (slot === 'Noche' && wd === 4 && state.day >= 18) || (state.flags.camiCoffeeInvite && slot === 'Tarde');
    if (camiCafeScheduled) {
      present.push('cami');
    }
  }

  if (loc === 'parque' || loc === 'canchita') {
    if ((slot === 'Mañana' || slot === 'Tarde') && [0, 2, 5, 6].includes(wd)) {
      present.push('lucas');
    }
    if (slot === 'Tarde' && [5, 6].includes(wd)) {
      present.push('marcos');
    }
  }

  return Array.from(new Set(present));
}


/* ============================================================================
   5. AUDIO WEB AUDIO API
   ============================================================================ */
/* ============================================================================
   5. AUDIO WEB AUDIO API (CON DESBLOQUEO AUTOMÁTICO Y SONIDOS DÍA 30)
   ============================================================================ */
const AudioFX = (() => {
  let ctx = null;
  function getCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    return ctx;
  }
  function unlock() {
    const c = getCtx();
    if (c && c.state === 'suspended') {
      c.resume().catch(() => {});
    }
  }
  if (typeof document !== 'undefined') {
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(evt => {
      document.addEventListener(evt, unlock, { passive: true });
    });
  }

  function playTone(freq, type = 'triangle', duration = 0.16, vol = 0.22, delay = 0) {
    const c = getCtx();
    if (!c) return;
    const schedule = () => {
      try {
        const now = c.currentTime;
        const startAt = now + delay;
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, startAt);
        gain.gain.setValueAtTime(0.001, startAt);
        gain.gain.linearRampToValueAtTime(vol, startAt + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, startAt + duration);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(startAt);
        osc.stop(startAt + duration + 0.03);
      } catch (e) {}
    };
    if (c.state === 'suspended') {
      c.resume().then(schedule).catch(() => {});
    } else {
      schedule();
    }
  }

  return {
    unlock,
    click: () => playTone(560, 'triangle', 0.09, 0.18),
    send: () => playTone(1100, 'triangle', 0.09, 0.16),
    whatsapp: () => {
      playTone(880, 'sine', 0.11, 0.22, 0);
      playTone(1174, 'sine', 0.18, 0.22, 0.1);
    },
    impact: () => {
      playTone(155, 'sawtooth', 0.32, 0.24, 0);
      playTone(105, 'square', 0.38, 0.2, 0.06);
    },
    success: () => {
      playTone(523, 'triangle', 0.14, 0.2, 0);
      playTone(659, 'triangle', 0.14, 0.2, 0.1);
      playTone(784, 'triangle', 0.24, 0.24, 0.2);
    },
    sleep: () => {
      playTone(392, 'sine', 0.28, 0.18, 0);
      playTone(330, 'sine', 0.38, 0.18, 0.2);
    },
    whoosh: () => {
      playTone(280, 'sine', 0.12, 0.12, 0);
      playTone(420, 'sine', 0.16, 0.14, 0.07);
    },
    shutter: () => {
      playTone(1350, 'square', 0.05, 0.2, 0);
      playTone(820, 'triangle', 0.08, 0.18, 0.05);
    },
    romantic: () => {
      playTone(440, 'triangle', 0.28, 0.2, 0);
      playTone(554, 'triangle', 0.28, 0.2, 0.16);
      playTone(659, 'triangle', 0.32, 0.22, 0.32);
      playTone(880, 'sine', 0.48, 0.22, 0.48);
    }
  };
})();


function maybeTriggerCamiPrivateChat(day, onDone) {
  const chatDef = CAMI_PRIVATE_CHATS[day];
  if (!chatDef || gameState.flags.camiChatsDone[day]) {
    if (onDone) onDone();
    return;
  }
  gameState.flags.camiChatsDone[day] = true;
  ensureSocialState();
  const msgs = typeof chatDef.getInitialMessages === 'function'
    ? chatDef.getInitialMessages(gameState)
    : chatDef.initialMessages;
  let chat = gameState.whatsappState.privateChats.cami;
  if (!chat) {
    chat = gameState.whatsappState.privateChats.cami = { messages: [], turnCount: 0 };
  }
  if (!Array.isArray(chat.messages)) chat.messages = [];
  chat.status = 'active';
  chat.storyChatDay = day;
  chat.topicId = day === 11 ? 'photos' : (day === 17 ? 'reunion' : 'plans');
  chat.lastTopic = day === 11 ? 'fotos' : (day === 17 ? 'el reencuentro' : 'planes tranquilos');
  msgs.forEach((message, index) => appendWhatsAppMessage(chat, {
    id: `cami-story-${day}-${index}`,
    day,
    ...message,
    requiresReply: index === msgs.length - 1,
    storyChatDay: index === msgs.length - 1 ? day : null,
    topicId: chat.topicId
  }, 'cami'));
  saveGame();
  if (onDone) onDone();
}

function checkAndTriggerContextualEvent() {
  const candidates = DAILY_EVENTS.filter(ev => {
    if (ev.once && gameState.triggeredEvents[ev.id]) return false;
    return ev.canTrigger(gameState);
  }).sort((a, b) => b.priority - a.priority);

  if (!candidates.length) return false;

  const chosen = candidates[0];
  gameState.triggeredEvents[chosen.id] = true;
  saveGame();
  openContextualEventModal(chosen);
  return true;
}

function openContextualEventModal(ev) {
  AudioFX.whatsapp();
  document.getElementById('ev-badge').textContent = ev.badge || 'EVENTO';
  document.getElementById('ev-loc-tag').textContent = `📍 ${LOCATION_CATALOG[gameState.location]?.name || ''}`;
  document.getElementById('ev-title').textContent = ev.title;
  document.getElementById('ev-visual-box').innerHTML = ev.renderVisual ? ev.renderVisual() : '';
  document.getElementById('ev-story-text').innerText = ev.getStory();

  const choicesBox = document.getElementById('ev-choices-box');
  choicesBox.innerHTML = ev.choices.map((c, idx) => `
    <button class="choice-card ${c.styleClass || 'choice-a'}" style="width:100%; padding:8px;" onclick="resolveContextualEventChoice('${ev.id}', ${idx})">
      <div class="choice-label">${c.label}</div>
    </button>
  `).join('');

  document.getElementById('event-modal').classList.add('active');
}

function resolveContextualEventChoice(evId, choiceIdx) {
  const ev = DAILY_EVENTS.find(x => x.id === evId);
  if (!ev) return;
  const choice = ev.choices[choiceIdx];
  if (!choice) return;

  AudioFX.success();
  const outcome = choice.resolve(gameState);
  checkAndApplyMilestones();
  saveGame();
  renderGame();

  document.getElementById('ev-story-text').innerText = outcome.summary || outcome.speech;
  document.getElementById('ev-choices-box').innerHTML = `
    <button class="main-btn btn-continue" onclick="closeModal('event-modal'); renderGame();">CONTINUAR ▶</button>
  `;
}

/* ============================================================================
   9. RESOLUCIÓN DINÁMICA EN TIEMPO DE EJECUCIÓN
   ============================================================================ */
function getDynamicChoicePatch(ep, choice, state) {
  const dynApp = { ...(choice.appearancePatch || {}) };
  const dynPhys = { ...(choice.physiquePatch || {}) };
  const dynStats = { ...(choice.statsDelta || {}) };
  const dynRel = { ...(choice.relationshipPatch || {}) };
  let dynResultText = choice.resultText || '';

  if (ep.day === 6 && choice.dynamicKey === 'hair_style') {
    dynApp.hairState = state.flags.haircutStyle === 'fade' ? 'fade' : (state.flags.haircutStyle || 'combed');
  }
  if (ep.day === 8 && choice.dynamicKey === 'park_face_cap') {
    dynApp.faceRoundness = Math.min(state.appearance.faceRoundness, 3);
  }
  if (ep.day === 9 && choice.dynamicKey === 'sleep_skin') {
    dynApp.skinState = state.flags.skincareStarted ? 'clean' : 'oily';
    dynPhys.recovery = (dynPhys.recovery || 0) + 12;
    dynPhys.fatigue = (dynPhys.fatigue || 0) - 18;
  }
  if (ep.day === 14 && choice.dynamicKey === 'social_reaction') {
    dynResultText = state.flags.socialInitiative
      ? '¡Gracias a haber empezado a socializar el Día 7, Fede fluyó con naturalidad! Marcos quedó sorprendido de lo bien que se lo ve.'
      : 'Al principio le costó un poco romper el hielo, pero terminó la charla tranquilo y con buena onda.';
  }
  if (ep.day === 19 && choice.dynamicKey === 'cami_photo_context') {
    if (state.flags.camiRecognizedEarly) {
      dynResultText = 'Cami respondió enseguida: "¡Fede! Después de vernos en el gym qué alegría que me escribas. ¿Nos vemos en el café un día de estos?"';
      state.flags.camiCoffeeInvite = true;
    } else if (state.flags.camiAlmostRecognizedAtGym) {
      dynResultText = 'Cami respondió con curiosidad: "¡Hola Fede! Che, qué loco, el otro día en el gym vi a alguien igualito a vos. ¡Nos vemos en el reencuentro!"';
    } else if (state.flags.postedPhoto) {
      dynResultText = '¡Cami respondió rápido! "Fede, vi tu historia del otro día, estás súper cambiado. ¡Qué ganas de charlar en el reencuentro!"';
    } else {
      dynResultText = '¡Cami respondió con mucha calidez! "¡Fede! Qué alegría saber de vos, nos vemos sí o sí en el reencuentro."';
    }
  }
  if (ep.day === 25 && choice.dynamicKey === 'cami_early_bonus') {
    dynRel.camiAffinity = state.flags.messagedCamiEarly ? 4 : 3;
  }

  return { dynApp, dynPhys, dynStats, dynRel, dynResultText };
}


function getEpisodeActionDuration(ep, option, choice) {
  return Math.max(0, choice?.durationMinutes || EPISODE_ACTION_DURATIONS[ep?.day]?.[option] || 30);
}

/* ============================================================================
   11. HITOS Y EVOLUCIÓN REAL
   ============================================================================ */
function getStageInfo(glow) {
  if (glow < 15) return { num: 1, label: "ETAPA 1: MODO CUEVA" };
  if (glow < 30) return { num: 2, label: "ETAPA 2: PRIMER CAMBIO" };
  if (glow < 45) return { num: 3, label: "ETAPA 3: EN MARCHA" };
  if (glow < 60) return { num: 4, label: "ETAPA 4: TRANSFORMACIÓN VISIBLE" };
  if (glow < 75) return { num: 5, label: "ETAPA 5: NUEVA VERSIÓN" };
  if (glow < 90) return { num: 6, label: "ETAPA 6: VERSIÓN FINAL" };
  return { num: 7, label: "ETAPA MÁXIMA: LISTO PARA TODO" };
}

function deriveRelationshipStatus(npcId, affinity, trust) {
  const npc = NPCS_DB[npcId];
  if (affinity <= -15) return 'Conflicto';
  if (npc && npc.allowsRomance && affinity >= 55 && trust >= 45) return 'Relación sentimental';
  if (npc && npc.allowsRomance && affinity >= 38) return 'Interés romántico';
  if (affinity >= 50 && trust >= 45) return 'Amigos cercanos';
  if (affinity >= 25) return 'Amistad';
  if (affinity >= 8) return 'Conocidos';
  return 'Desconocidos';
}

function checkAndApplyMilestones() {
  const thresholds = [
    { pct: 15, id: "m15", text: "⭐ HITO 15%: ¡Primeros pasos consolidados!" },
    { pct: 30, id: "m30", text: "🔥 HITO 30%: ¡Presencia y constancia en alza!" },
    { pct: 45, id: "m45", text: "⚡ HITO 45%: ¡El cambio empieza a notarse!" },
    { pct: 60, id: "m60", text: "💎 HITO 60%: ¡Seguridad y estilo propios!" },
    { pct: 75, id: "m75", text: "🚀 HITO 75%: ¡Transformación destacada!" },
    { pct: 90, id: "m90", text: "👑 HITO 90%: ¡Versión plena alcanzada!" }
  ];

  let triggered = null;
  for (const t of thresholds) {
    if (gameState.glowUp >= t.pct && !gameState.milestones.includes(t.id)) {
      gameState.milestones.push(t.id);
      triggered = t.text;
    }
  }

  const p = gameState.physique;
  if (p.bodyFat <= 68 && gameState.appearance.bellyLevel > 3) gameState.appearance.bellyLevel = 3;
  if (p.bodyFat <= 56 && gameState.appearance.bellyLevel > 2) gameState.appearance.bellyLevel = 2;
  if (p.bodyFat <= 45 && gameState.appearance.bellyLevel > 1) gameState.appearance.bellyLevel = 1;
  if (p.bodyFat <= 36 && gameState.appearance.bellyLevel > 0) gameState.appearance.bellyLevel = 0;

  if (p.bodyFat <= 64 && gameState.appearance.faceRoundness > 3) gameState.appearance.faceRoundness = 3;
  if (p.bodyFat <= 50 && gameState.appearance.faceRoundness > 2) gameState.appearance.faceRoundness = 2;
  if (p.bodyFat <= 38 && gameState.appearance.faceRoundness > 0) gameState.appearance.faceRoundness = 0;

  if (p.postureScore >= 40 && gameState.appearance.shoulderPosture === 'slouched') {
    gameState.appearance.shoulderPosture = 'neutral';
  }
  if (p.postureScore >= 60) {
    gameState.appearance.shoulderPosture = 'upright';
  }
  gameState.appearance.bodyType = deriveBodyArchetype(p);
  gameState.energy = clampVal(gameState.energy, 0, getMaxEnergy(gameState));

  for (const [npcId, rel] of Object.entries(gameState.relationships)) {
    rel.status = deriveRelationshipStatus(npcId, rel.affinity, rel.trust);
  }

  if (triggered) {
    showInlineToast(triggered);
  }
}
/* ============================================================================
   12. RENDERIZADO PRINCIPAL, ECONOMÍA, TURNOS Y ENERGÍA POR RESISTENCIA
   ============================================================================ */
let actionLock = false;

function isWorldExplorationAllowed() {
  return gameState.phase === 'FREE_TIME' && gameState.day < 30;
}


function getEmergencyZeroChoice() {
  return {
    label: 'Ahorrar hoy sin gastar ($0)',
    icon: 'mirror_plan',
    actionScene: 'bedroom',
    actionText: '💡 Fede decide cuidar el bolsillo y ordenar sus cuentas...',
    fxType: 'none',
    glowDelta: 1,
    moneyDelta: 0,
    energyDelta: -2,
    statsDelta: { constancia: 2 },
    resultText: 'No gastó dinero que no tenía. Podés trabajar en tiempo libre (Casa, Parque, Cafetería o Centro Comercial) para juntar más plata.'
  };
}

function goHomeQuick() {
  if (!isWorldExplorationAllowed()) return;
  if (gameState.location === 'casa') {
    showInlineToast('🏠 Ya estás en casa.');
    return;
  }
  if (gameState.location === 'bano') {
    gameState.location = 'casa';
    saveGame();
    renderGame();
    showInlineToast('🏠 Volviste del baño a tu habitación.');
    return;
  }
  const duration = getTravelDuration(gameState.location, 'casa');
  AudioFX.click();
  if (duration > getTimeRemainingInDay()) {
    // Fallback de seguridad: si el día ya está terminando, Fede vuelve a casa
    // para no bloquear la partida. No habilita ninguna otra actividad.
    gameState.clockMinutes = DAY_END_MINUTES;
    syncClockState(gameState);
    gameState.location = 'casa';
    saveGame();
    renderGame();
    showInlineToast('🌙 Se hizo tardísimo. Fede tomó el regreso de emergencia y volvió a casa; ya no queda tiempo para más actividades.');
    return;
  }
  spendGameTime(duration, 'volver a casa');
  gameState.location = 'casa';
  saveGame();
  renderGame();
  showInlineToast(`🏠 Volviste a casa. El viaje llevó ${formatDuration(duration)}.`);
}

function advanceDaytimeSlot() {
  if (!isWorldExplorationAllowed()) return;
  syncClockState(gameState);
  const currentIndex = gameState.timeOfDayIndex;
  if (currentIndex >= 2) {
    showInlineToast('Ya es de noche. Volvé a Casa para dormir y pasar al día siguiente.');
    return;
  }
  const target = SLOT_START_MINUTES[currentIndex + 1];
  const skipped = Math.max(0, target - getClockMinutes());
  if (skipped <= 0) {
    syncClockState(gameState);
    renderGame();
    return;
  }
  AudioFX.click();
  gameState.clockMinutes = target;
  syncClockState(gameState);
  saveGame();
  renderGame();
  if (document.getElementById('world-modal').classList.contains('active')) {
    switchWorldTab(activeWorldTab);
  }
  showInlineToast(`⏭️ Pasaste a ${TIME_SLOTS[gameState.timeOfDayIndex]}. Se saltaron ${formatDuration(skipped)} que quedaban del turno anterior.`);
  checkAndTriggerContextualEvent();
}

function advanceToDecision() {
  AudioFX.click();
  gameState.phase = 'DECISION';
  saveGame();
  renderGame();
}

function selectOption(opt) {
  if (gameState.phase !== 'DECISION' || actionLock) return;
  const ep = EPISODES[gameState.day - 1];
  const choice = opt === 'A' ? ep.choiceA : (opt === 'B' ? ep.choiceB : getEmergencyZeroChoice());

  const cost = choice.moneyDelta < 0 ? Math.abs(choice.moneyDelta) : 0;
  if (gameState.money < cost) {
    showInlineToast(`Te faltan $${cost - gameState.money}. Trabajá en tiempo libre para pagarlo.`);
    return;
  }
  const actionMinutes = getEpisodeActionDuration(ep, opt, choice);
  if (!canSpendGameTime(actionMinutes, 'la misión de hoy')) return;

  actionLock = true;
  AudioFX.click();

  gameState.selectedOption = opt;
  gameState.phase = 'ACTION';
  renderGame();
  spawnActionFX(choice.fxType);

  setTimeout(() => {
    applyConsequences(ep, choice, opt);
    gameState.phase = 'RESULT';
    actionLock = false;
    AudioFX.success();
    saveGame();
    renderGame();
  }, 1500);
}

function spawnActionFX(type) {
  const fxLayer = document.getElementById('fx-layer');
  fxLayer.innerHTML = '';
  if (!type || type === 'none') return;
  for (let i = 0; i < 9; i++) {
    const el = document.createElement('div');
    el.style.left = `${22 + Math.random() * 56}%`;
    el.style.bottom = `${25 + Math.random() * 35}%`;
    el.style.animationDelay = `${i * 0.1}s`;
    if (type === 'bubbles') {
      el.className = 'fx-bubble';
      const sz = 11 + Math.random() * 13;
      el.style.width = `${sz}px`;
      el.style.height = `${sz}px`;
    } else {
      el.className = 'fx-sparkle';
      el.textContent = '✨';
    }
    fxLayer.appendChild(el);
  }
  setTimeout(() => { fxLayer.innerHTML = ''; }, 1700);
}

function applyConsequences(ep, choice, opt) {
  const { dynApp, dynPhys, dynStats, dynRel, dynResultText } = getDynamicChoicePatch(ep, choice, gameState);
  const actionMinutes = getEpisodeActionDuration(ep, opt, choice);
  spendGameTime(actionMinutes, 'la misión de hoy');

  gameState.glowUp = clampVal(gameState.glowUp + (choice.glowDelta || 0), 0, 100);
  const moneyDelta = choice.moneyDelta || 0;
  gameState.money = Math.max(0, gameState.money + moneyDelta);
  recordFinancialTransaction(`${ep.title}: ${moneyDelta > 0 ? 'recompensa' : 'gasto'}`, moneyDelta, 'story');
  gameState.energy = clampVal(gameState.energy + (choice.energyDelta || 0), 0, getMaxEnergy(gameState));

  for (const [statKey, delta] of Object.entries(dynStats)) {
    if (gameState.stats[statKey] !== undefined) {
      gameState.stats[statKey] = clampVal(gameState.stats[statKey] + delta, 0, 100);
    }
  }

  for (const [pKey, pDelta] of Object.entries(dynPhys)) {
    if (gameState.physique[pKey] !== undefined) {
      gameState.physique[pKey] = clampVal(gameState.physique[pKey] + pDelta, 0, 100);
    }
  }

  if (Object.keys(dynApp).length) {
    Object.assign(gameState.appearance, dynApp);
  }

  if (Array.isArray(choice.itemPatch)) {
    choice.itemPatch.forEach(itemId => {
      if (!gameState.inventory.includes(itemId)) gameState.inventory.push(itemId);
    });
  }

  if (choice.roomPatch) {
    Object.assign(gameState.roomState, choice.roomPatch);
  }

  if (choice.flagPatch) {
    Object.assign(gameState.flags, choice.flagPatch);
  }

  for (const [rk, rv] of Object.entries(dynRel)) {
    gameState.relationshipState[rk] = (gameState.relationshipState[rk] || 0) + rv;
    if (rk === 'camiAffinity') {
      gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + rv * 3, -50, 100);
    }
    if (rk === 'groupBond') {
      gameState.relationships.gonza.affinity = clampVal(gameState.relationships.gonza.affinity + rv * 2, -50, 100);
      gameState.relationships.lucas.affinity = clampVal(gameState.relationships.lucas.affinity + rv * 2, -50, 100);
    }
  }

  gameState.history.push({ day: ep.day, option: opt, glowDelta: choice.glowDelta, resolvedText: dynResultText });
  checkAndApplyMilestones();
}

function finishEpisodeResult() {
  AudioFX.click();
  const ep = EPISODES[gameState.day - 1];

  if (ep && ep.day === 3 && !gameState.roomState.windowDecisionDone) {
    gameState.phase = 'ROOM_WINDOW_DECISION';
    saveGame();
    renderGame();
    return;
  }

  const enterDayFree = () => {
    if (ep.day === 29) {
      gameState.clockMinutes = Math.max(getClockMinutes(), AFTERNOON_END_MINUTES);
    }
    syncClockState(gameState);
    gameState.phase = 'FREE_TIME';
    saveGame();
    renderGame();
    checkAndTriggerContextualEvent();
  };

  if (ep.cinematicPost === 'DAY15_COMPARE' && !gameState.seenCinematics.day15) {
    gameState.seenCinematics.day15 = true;
    openCompareCinematic(
      '⚡ MITAD DEL CAMINO (DÍA 15)',
      'DÍA 15 • HOY',
      'Mirá tu evolución real hasta hoy, producto de tus entrenamientos, descanso y hábitos.',
      enterDayFree
    );
    return;
  }

  if (ep.cinematicPost === 'DAY29_NIGHT' && !gameState.seenCinematics.day29) {
    gameState.seenCinematics.day29 = true;
    openCompareCinematic(
      '🌙 LA NOCHE ANTERIOR (DÍA 29)',
      'DÍA 29 • MAÑANA ES EL DÍA',
      'Mirá de dónde arrancaste el Día 1 y cómo llegás a las puertas del reencuentro.',
      enterDayFree
    );
    return;
  }

  enterDayFree();
}

function chooseRoomWindow(choice) {
  if (gameState.phase !== 'ROOM_WINDOW_DECISION' || gameState.roomState.windowDecisionDone) return;
  if (!['open', 'closed'].includes(choice)) return;
  if (!canSpendGameTime(10, 'resolver la ventilación del cuarto')) return;
  AudioFX.click();
  spendGameTime(10, 'abrir o mantener cerrada la ventana');
  const room = gameState.roomState;
  room.windowState = choice;
  room.windowDecisionDone = true;
  if (choice === 'open') {
    room.lightingState = 'daylight';
    if (room.cleaningApproach === 'deep') {
      room.fliesLevel = 0;
      room.odorLevel = 0;
    } else {
      room.fliesLevel = Math.max(1, room.fliesLevel - 2);
      room.odorLevel = Math.max(1, room.odorLevel - 3);
    }
  } else {
    room.lightingState = room.lightingState === 'warm_cozy' ? 'warm_cozy' : 'cave_blue';
    if (room.cleaningApproach === 'deep') {
      room.fliesLevel = Math.min(1, room.fliesLevel);
      room.odorLevel = Math.max(2, room.odorLevel);
    } else {
      room.fliesLevel = Math.max(3, room.fliesLevel);
      room.odorLevel = Math.max(4, room.odorLevel);
    }
  }
  gameState.phase = 'ROOM_WINDOW_RESULT';
  saveGame();
  renderGame();
  AudioFX.success();
}

function finishRoomWindowResult() {
  if (gameState.phase !== 'ROOM_WINDOW_RESULT') return;
  AudioFX.click();
  gameState.phase = 'FREE_TIME';
  saveGame();
  renderGame();
  showInlineToast(gameState.roomState.windowState === 'open' ? '🌬️ La habitación respira. ¡Se fueron las moscas!' : '🪟 La ventana sigue cerrada. Podés cambiar el ambiente con futuras mejoras.');
}

let sleepTransitionLock = false;

function sleepAndNextDay() {
  if (sleepTransitionLock || actionLock || gameState.day >= 30 || gameState.phase !== 'FREE_TIME') return;
  if (gameState.location !== 'casa') {
    AudioFX.impact();
    const locName = LOCATION_CATALOG[gameState.location]?.name || 'este lugar';
    const msg = gameState.location === 'bano'
      ? '¡Pará! No te vas a dormir en la bañera. ¡Andá a tu pieza en Casa, pa!'
      : `¡Pará! No podés dormir como los vagabundos en ${locName}. ¡Volvé a casa, pa!`;

    document.getElementById('speaker-name').textContent = 'FEDE';
    document.getElementById('speech-text').textContent = msg;
    showInlineToast(msg);
    return;
  }

  AudioFX.sleep();
  sleepTransitionLock = true;

  const overlay = document.getElementById('sleep-cinematic');
  document.getElementById('sleep-cinematic-fede').innerHTML = renderFedeSVG(gameState.appearance, 'idle', gameState.physique);
  document.getElementById('sleep-cinematic-title').textContent = 'LA NOCHE TERMINA';
  document.getElementById('sleep-cinematic-caption').textContent = 'Fede se acomoda para descansar.';
  overlay.classList.remove('sleep-visible', 'sleep-dawn', 'sleep-exit');
  overlay.classList.add('active');
  requestAnimationFrame(() => overlay.classList.add('sleep-visible'));

  setTimeout(() => {
    const nextDay = gameState.day + 1;
    overlay.classList.add('sleep-dawn');
    document.getElementById('sleep-cinematic-title').textContent = `AMANECER • DÍA ${nextDay}`;
    document.getElementById('sleep-cinematic-caption').textContent = 'Una nueva mañana llega. Fede está listo para seguir adelante.';

    const afterTransition = advanceToNextDayAfterSleep();
    setTimeout(() => {
      overlay.classList.add('sleep-exit');
      setTimeout(() => {
        overlay.classList.remove('active', 'sleep-visible', 'sleep-dawn', 'sleep-exit');
        sleepTransitionLock = false;
        if (afterTransition) afterTransition();
      }, 700);
    }, 1000);
  }, 1500);
}

function advanceToNextDayAfterSleep() {
  finalizeDayPrivateLive(); // los NPCs se despiden y duermen antes de cambiar el día
  gameState.day += 1;
  gameState.clockMinutes = DAY_START_MINUTES;
  gameState.timeOfDayIndex = 0;
  gameState.location = 'casa';
  gameState.phase = 'INTRO';
  gameState.selectedOption = null;
  gameState.chattedToday = {};
  gameState.contactedToday = {};
  gameState.coffeeTodayCount = 0;
  gameState.dailyAppearanceBonus = 0;
  gameState.dailyActivityUses = { home: {}, bathroom: {} };
  const arrivedDeliveries = processPendingDeliveries();

  syncUnlockedLocationsByDay(gameState);

  const maxE = getMaxEnergy(gameState);
  const roomBonus = (gameState.roomState.roomCleanliness >= 2 ? 10 : 3) + (gameState.roomState.decorations.includes('fresh_bedding') ? 5 : 0);
  const regen = Math.max(36, Math.round(maxE * 0.5) + roomBonus);
  gameState.energy = clampVal(gameState.energy + regen, 0, maxE);
  gameState.physique.fatigue = clampVal(gameState.physique.fatigue - (14 + roomBonus), 0, 100);
  gameState.physique.recovery = clampVal(gameState.physique.recovery + 8, 0, 100);

  saveGame();

  if (typeof processDailyParentsAndSanti === 'function') {
    processDailyParentsAndSanti(gameState.day);
  }

  if (CAMI_PRIVATE_CHATS[gameState.day] && !gameState.flags.camiChatsDone[gameState.day]) {
    return () => maybeTriggerCamiPrivateChat(gameState.day, () => {
      renderGame();
      if (arrivedDeliveries && arrivedDeliveries.length) showInlineToast(`📦 Llegó tu pedido: ${arrivedDeliveries.join(', ')}. Ya está disponible en casa.`);
    });
  }

  const nextEp = EPISODES[gameState.day - 1];
  if (nextEp && nextEp.cinematicIntro === 'DAY20_WHATSAPP' && !gameState.seenCinematics.day20) {
    gameState.seenCinematics.day20 = true;
    saveGame();
    return () => playWhatsAppCinematic([
      { sender: 'Gonza', text: '¡Faltan 10 días para el reencuentro gente! 🥩🔥' },
      { sender: 'Lucas', text: '¿Cómo andará Fede? Hace rato que no nos vemos.' },
      { sender: 'Cami', text: '¡Me dijo que va! Qué bueno que se sume Fede 😄', highlight: true }
    ], () => renderGame());
  }

  renderGame();
  return arrivedDeliveries && arrivedDeliveries.length
    ? () => showInlineToast(`📦 Llegó tu pedido: ${arrivedDeliveries.join(', ')}. Ya está disponible en casa.`)
    : null;
}

/* ============================================================================
   13. VIAJE, TRABAJOS, ACTIVIDADES Y MINIJUEGOS
   ============================================================================ */
function recordFinancialTransaction(description, amount, type = 'other') {
  const value = Number(amount);
  if (!Number.isFinite(value) || value === 0) return;
  if (!Array.isArray(gameState.transactions)) gameState.transactions = [];
  gameState.transactions.push({
    day: gameState.day,
    time: formatClock(),
    description,
    amount: Math.round(value),
    type
  });
  if (gameState.transactions.length > 100) {
    gameState.transactions.splice(0, gameState.transactions.length - 100);
  }
}

function travelToLocation(locId) {
  if (!isWorldExplorationAllowed()) return;
  const meta = LOCATION_CATALOG[locId];
  if (!meta) return;

  const check = getLocationStatus(locId, gameState);
  if (check.status !== LOCATION_STATES.AVAILABLE) {
    showInlineToast(check.reason);
    return;
  }

  const travelMinutes = getTravelDuration(gameState.location, locId);
  if (!canSpendGameTime(travelMinutes, `viajar a ${meta.name}`)) return;
  const arrivalTime = getClockMinutes() + travelMinutes;
  const arrivalSlot = TIME_SLOTS[getTimeSlotIndex(arrivalTime)];
  if (!meta.availableTimes.includes(arrivalSlot)) {
    showInlineToast(`${meta.name} cierra antes de que llegues. Llegarías a las ${formatClock(arrivalTime)}; probá en otro turno.`);
    return;
  }

  if (gameState.energy < meta.travelEnergyCost) {
    showInlineToast('No te alcanza la energía para ir hasta allá. Descansá o dormí en casa.');
    return;
  }

  if (gameState.money < meta.travelMoneyCost) {
    showInlineToast('No te alcanza el dinero para viajar.');
    return;
  }

  AudioFX.click();
  spendGameTime(travelMinutes, `viajar a ${meta.name}`);
  gameState.location = locId;
  gameState.energy = clampVal(gameState.energy - meta.travelEnergyCost, 0, getMaxEnergy(gameState));
  gameState.money = Math.max(0, gameState.money - meta.travelMoneyCost);
  recordFinancialTransaction(`Viaje a ${meta.name}`, -meta.travelMoneyCost, 'travel');

  closeModal('world-modal');
  saveGame();
  renderGame();
  if (travelMinutes > 0) showInlineToast(`Llegaste a ${meta.name}. Viaje: ${formatDuration(travelMinutes)}.`);
  checkAndTriggerContextualEvent();
}

function showInlineToast(msg) {
  const toast = document.getElementById('milestone-toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3100);
}

function setGymShift(newShift) {
  if (!TIME_SLOTS.includes(newShift)) return;
  if (newShift === 'Tarde' && gameState.flags?.camiStoppedGoingSameGym) {
    showInlineToast('Por ahora evitás el turno Tarde para no cruzarte a Cami. Se vuelve a liberar después de verla en la Cafetería.');
    return;
  }
  AudioFX.success();
  gameState.routines.gymShift = newShift;
  if (newShift === 'Mañana') {
    gameState.flags.changedGymShiftToMorning = true;
  }
  saveGame();
  renderGame();
  switchWorldTab('places');
}

let activeWorldTab = 'places';
function openWorldModal(tab = 'places') {
  if (!isWorldExplorationAllowed()) {
    showInlineToast('No podés abrir el mapa durante una escena narrativa.');
    return;
  }
  AudioFX.click();
  activeWorldTab = tab;
  switchWorldTab(tab);
  document.getElementById('world-modal').classList.add('active');
}


function hasAnyInventoryItem(ids) {
  return (ids || []).some(id => gameState.inventory.includes(id));
}


function playHomeActionAnimation(actionKey, bannerText, fxType, onDone) {
  if (actionLock) return;
  actionLock = true;
  closeModal('world-modal');

  const charLayer = document.getElementById('character-layer');
  const homeStage = document.getElementById('home-action-stage');
  const speechBubble = document.getElementById('speech-bubble');
  const actionBanner = document.getElementById('action-banner');

  speechBubble.style.display = 'none';
  actionBanner.style.display = 'block';
  actionBanner.textContent = bannerText;

  charLayer.style.display = 'none';
  homeStage.innerHTML = renderFedeHomeActionSVG(actionKey, gameState.appearance, gameState.physique);
  homeStage.classList.add('active');
  spawnActionFX(fxType || 'sparkles');

  setTimeout(() => {
    homeStage.classList.remove('active');
    homeStage.innerHTML = '';
    charLayer.style.display = 'flex';
    actionBanner.style.display = 'none';
    speechBubble.style.display = 'block';
    actionLock = false;
    if (typeof onDone === 'function') onDone();
  }, 1850);
}

const ACTION_FX_MAP = {
  quickShower: 'bubbles',
  fullShower: 'bubbles',
  teeth: 'bubbles',
  faceWash: 'bubbles',
  laundry: 'bubbles',
  gaming: 'none',
  nap: 'none'
};

function performDailyActivity(scope, id) {
  if (!isWorldExplorationAllowed() || actionLock) return;
  if ((scope === 'home' && gameState.location !== 'casa') || (scope === 'bathroom' && gameState.location !== 'bano')) return;
  const def = DAILY_ACTIVITY_DEFS[scope]?.[id];
  if (!def) return;
  if (!gameState.dailyActivityUses) gameState.dailyActivityUses = { home: {}, bathroom: {} };
  if (!gameState.dailyActivityUses[scope]) gameState.dailyActivityUses[scope] = {};
  const uses = gameState.dailyActivityUses[scope];
  const usedKey = def.limitKey || id;
  if ((uses[usedKey] || 0) >= (def.limit ?? 1)) { showInlineToast('Ya completaste esta actividad por hoy.'); return; }
  if (def.requiredItem && !gameState.inventory.includes(def.requiredItem)) { showInlineToast('Necesitás ese producto. Compralo presencialmente en una tienda.'); return; }
  if (def.requiredAny && !hasAnyInventoryItem(def.requiredAny)) { showInlineToast('Necesitás comprar un producto de cuidado capilar.'); return; }
  if (def.requiredFood && !(gameState.foodStock[def.requiredFood] > 0)) { showInlineToast(`No te queda ${def.requiredFood === 'ingredients' ? 'ingredientes' : 'snacks'}. Compralos en el supermercado.`); return; }
  if (gameState.money < (def.moneyCost || 0)) { showInlineToast('No tenés dinero suficiente.'); return; }
  if (gameState.energy < (def.energyCost || 0)) { showInlineToast('No tenés energía suficiente. Descansá o elegí una actividad más ligera.'); return; }
  if (!canSpendGameTime(def.duration, def.title)) return;

  AudioFX.click();
  playHomeActionAnimation(id, `${def.title}...`, ACTION_FX_MAP[id] || 'sparkles', () => {
    AudioFX.success();
    spendGameTime(def.duration, def.title);
    gameState.money -= (def.moneyCost || 0);
    recordFinancialTransaction(def.title.replace(/^[^ ]+ /, ''), -(def.moneyCost || 0), 'activity');
    if (def.consumeFood) gameState.foodStock[def.consumeFood] = Math.max(0, gameState.foodStock[def.consumeFood] - 1);
    gameState.energy = clampVal(gameState.energy - (def.energyCost || 0) + (def.energyGain || 0), 0, getMaxEnergy(gameState));
    uses[usedKey] = (uses[usedKey] || 0) + 1;
    if (typeof def.effect === 'function') def.effect(gameState);
    checkAndApplyMilestones();
    saveGame();
    renderGame();
    showInlineToast(`${def.message} ⏱️ ${formatDuration(def.duration)} • ${formatClock()}.`);
  });
}


function doWorkJob(jobType) {
  const waFreelanceBonus = jobType === 'freelance' ? (gameState.whatsappState?.waBoosts?.freelanceBonus || 0) : 0;
  const jobs = {
    freelance: { location: 'casa', pay: 45 + waFreelanceBonus, energy: gameState.roomState.decorations.includes('ergonomic_chair') ? 16 : 18, minutes: 120, msg: waFreelanceBonus > 0 ? `💻 Terminaste un encargo recomendado por Marcos (+$${45 + waFreelanceBonus}).` : '💻 Terminaste un trabajo desde la PC (+$45).', after(s) { s.stats.constancia = clampVal(s.stats.constancia + 2, 0, 100); if (waFreelanceBonus > 0 && s.whatsappState?.waBoosts) s.whatsappState.waBoosts.freelanceBonus = 0; } },
    delivery: { location: 'parque', pay: 40, energy: 22, minutes: 150, msg: '🚲 Reparto/paseo completado (+$40, +3 Resistencia).', after(s) { s.physique.endurance = clampVal(s.physique.endurance + 3, 0, 100); s.physique.bodyFat = clampVal(s.physique.bodyFat - 2, 0, 100); } },
    barista: { location: 'cafeteria', pay: 55, energy: 22, minutes: 240, msg: '☕ Turno en barra completado (+$55, +3 Social).', after(s) { s.stats.social = clampVal(s.stats.social + 3, 0, 100); } },
    promo: { location: 'centro_comercial', pay: 75, energy: 24, minutes: 180, msg: '🛍️ Encargo comercial completado (+$75, +2 Confianza).', after(s) { s.stats.confianza = clampVal(s.stats.confianza + 2, 0, 100); } }
  };

  const job = jobs[jobType];
  if (!job || actionLock) return;
  if (gameState.location !== job.location) {
    showInlineToast('Este trabajo solo puede realizarse presencialmente en su lugar correspondiente.');
    return;
  }
  if (gameState.energy < job.energy) {
    showInlineToast(`Necesitás ${job.energy} de energía para este trabajo.`);
    return;
  }
  if (!canSpendGameTime(job.minutes, 'completar este trabajo')) return;

  const finishJob = () => {
    AudioFX.success();
    spendGameTime(job.minutes, 'completar este trabajo');
    gameState.energy = clampVal(gameState.energy - job.energy, 0, getMaxEnergy(gameState));
    gameState.money += job.pay;
    recordFinancialTransaction(job.msg.replace(/\s*\([^)]*\)\.?$/, ''), job.pay, 'work');
    job.after(gameState);
    checkAndApplyMilestones();
    saveGame();
    renderGame();
    if (document.getElementById('world-modal').classList.contains('active')) {
      switchWorldTab('activities');
    }
    showInlineToast(`${job.msg} ⏱️ ${formatDuration(job.minutes)}. Ahora son las ${formatClock()}.`);
  };

  if (jobType === 'freelance') {
    AudioFX.click();
    playHomeActionAnimation('freelance', '💻 Trabajando desde la PC...', 'sparkles', finishJob);
  } else {
    finishJob();
  }
}

function doParkRun() {
  const duration = 60;
  if (gameState.energy < 10) {
    showInlineToast('Estás muy cansado para correr ahora.');
    return;
  }
  if (!canSpendGameTime(duration, 'salir a correr')) return;
  AudioFX.success();
  spendGameTime(duration, 'salir a correr');
  const lucasBonus = hasLucasFriendPerk(gameState) ? 2 : 0;
  const waPlans = gameState.whatsappState?.waPlans || {};
  const completedLucasPlan = !!waPlans.lucas_park;
  gameState.energy = clampVal(gameState.energy - 10, 0, getMaxEnergy(gameState));
  gameState.physique.endurance = clampVal(gameState.physique.endurance + 5 + lucasBonus + (completedLucasPlan ? 3 : 0), 0, 100);
  gameState.physique.bodyFat = clampVal(gameState.physique.bodyFat - 3, 0, 100);
  gameState.stats.constancia = clampVal(gameState.stats.constancia + 2 + (completedLucasPlan ? 2 : 0), 0, 100);
  if (completedLucasPlan) {
    delete waPlans.lucas_park;
    if (gameState.relationships?.lucas) {
      gameState.relationships.lucas.affinity = clampVal(gameState.relationships.lucas.affinity + 4, -50, 100);
      gameState.relationships.lucas.trust = clampVal(gameState.relationships.lucas.trust + 3, 0, 100);
    }
  }
  checkAndApplyMilestones();
  saveGame();
  closeModal('world-modal');
  renderGame();
  if (!checkAndTriggerContextualEvent()) {
    showInlineToast(completedLucasPlan
      ? `🏃‍♂️ ¡Cumpliste el trote acordado con Lucas! (+3 Resistencia, +4 Afinidad). Energía Máx: ${getMaxEnergy(gameState)}.`
      : `🏃‍♂️ ¡Gran trote! Tu Energía Máx ahora es ${getMaxEnergy(gameState)}.`);
  }
}

function doCafeRest(price = 15) {
  const duration = 45;
  if (gameState.coffeeTodayCount >= 2) {
    showInlineToast('Ya tomaste suficiente café por hoy.');
    return;
  }
  const waBoosts = gameState.whatsappState?.waBoosts || {};
  const waPlans = gameState.whatsappState?.waPlans || {};
  const usedWaCoffee = price === 0 && !!waBoosts.freeCoffee;
  const completedCamiPlan = !!waPlans.cami_cafe && getPresentNPCs(gameState).includes('cami');
  if (gameState.money < price) return;
  if (!canSpendGameTime(duration, 'tomar un café')) return;
  AudioFX.success();
  spendGameTime(duration, 'tomar un café');
  gameState.money -= price;
  recordFinancialTransaction('Café en la cafetería', -price, 'food');
  gameState.coffeeTodayCount += 1;
  gameState.energy = clampVal(gameState.energy + 12 + (usedWaCoffee ? 4 : 0), 0, getMaxEnergy(gameState));
  if (usedWaCoffee) waBoosts.freeCoffee = false;
  if (completedCamiPlan) {
    delete waPlans.cami_cafe;
    gameState.flags.camiStoppedGoingSameGym = false;
    if (gameState.relationships?.cami) {
      gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 4, -50, 100);
      gameState.relationships.cami.trust = clampVal(gameState.relationships.cami.trust + 3, 0, 100);
    }
    gameState.relationshipState.camiAffinity = (gameState.relationshipState.camiAffinity || 0) + 2;
    gameState.stats.confianza = clampVal(gameState.stats.confianza + 3, 0, 100);
  }
  saveGame();
  closeModal('world-modal');
  renderGame();
  if (!checkAndTriggerContextualEvent()) {
    if (completedCamiPlan) {
      showInlineToast('☕💛 ¡Cumpliste el café pendiente con Cami! Ya podés volver al turno Tarde del gym si querés (+4 Afinidad, +2 Química, +3 Confianza).');
    } else if (usedWaCoffee) {
      showInlineToast('☕ ¡Usaste la invitación de Gonza por WhatsApp! (+16 Energía).');
    } else if (price === 0) {
      showInlineToast('☕ Gonza te invitó el café por ser amigos cercanos.');
    }
  }
}

function doCanchitaActivity() {
  const duration = 60;
  if (gameState.location !== 'canchita') return;
  if (gameState.energy < 8) { showInlineToast('Necesitás 8 de energía para jugar.'); return; }
  if (!canSpendGameTime(duration, 'jugar en la canchita')) return;
  AudioFX.success();
  spendGameTime(duration, 'jugar en la canchita');
  const waPlans = gameState.whatsappState?.waPlans || {};
  const completedGonzaPlan = !!waPlans.gonza_canchita;
  gameState.energy = clampVal(gameState.energy - 8, 0, getMaxEnergy(gameState));
  gameState.stats.social = clampVal(gameState.stats.social + 4 + (completedGonzaPlan ? 3 : 0), 0, 100);
  gameState.stats.confianza = clampVal(gameState.stats.confianza + 2 + (completedGonzaPlan ? 3 : 0), 0, 100);
  gameState.relationships.gonza.affinity = clampVal(gameState.relationships.gonza.affinity + 2 + (completedGonzaPlan ? 5 : 0), -50, 100);
  gameState.relationships.lucas.affinity = clampVal(gameState.relationships.lucas.affinity + 2, -50, 100);
  if (completedGonzaPlan) {
    delete waPlans.gonza_canchita;
  }
  saveGame();
  renderGame();
  if (!checkAndTriggerContextualEvent()) {
    showInlineToast(completedGonzaPlan
      ? '⚽ ¡Cumpliste el picadito pendiente con Gonza! (+5 Afinidad, +3 Social, +3 Confianza).'
      : '⚽ Un rato de fútbol y charla le vino bien a Fede.');
  }
}

function grantPurchasedItem(item) {
  if (!item) return;
  if (item.slot === 'food_stock') {
    if (!gameState.foodStock) gameState.foodStock = { ingredients: 0, snacks: 0 };
    gameState.foodStock[item.val] = Math.max(0, Number(gameState.foodStock[item.val]) || 0) + (item.quantity || 1);
    return;
  }
  if (!gameState.inventory.includes(item.id)) gameState.inventory.push(item.id);
  if (item.slot === 'clothingState') {
    gameState.appearance.clothingState = item.val;
    gameState.equipped.top = item.val;
  } else if (item.slot === 'shoeState') {
    gameState.appearance.shoeState = item.val;
    gameState.equipped.shoes = item.val;
  } else if (item.slot === 'accessory') {
    gameState.appearance.accessory = item.val;
    gameState.equipped.accessory = item.val;
  } else if (item.slot === 'skin') {
    gameState.appearance.skinState = item.val;
    gameState.flags.skincareStarted = true;
  } else if (item.roomSlot) {
    if (!gameState.roomState.slots || typeof gameState.roomState.slots !== 'object') {
      gameState.roomState.slots = { ...INITIAL_ROOM_SLOTS };
    }
    gameState.roomState.slots[item.roomSlot] = item.val;
    syncRoomDecorationsFromSlots(gameState.roomState);
    if (item.val === 'lidded_bin') gameState.roomState.fliesLevel = Math.max(0, gameState.roomState.fliesLevel - 1);
  } else if (item.slot === 'bath_item') {
    if (!gameState.roomState.decorations.includes(item.val)) gameState.roomState.decorations.push(item.val);
  }
  if ((item.styleBonus || 0) > 0) {
    gameState.stats.estilo = clampVal(gameState.stats.estilo + item.styleBonus, 0, 100);
  }
}

function processPendingDeliveries() {
  const arrived = [];
  if (!Array.isArray(gameState.pendingDeliveries)) gameState.pendingDeliveries = [];
  const remaining = [];
  for (const delivery of gameState.pendingDeliveries) {
    if (delivery.arrivalDay <= gameState.day) {
      const item = SHOP_CATALOG.find(x => x.id === delivery.itemId);
      if (item) {
        grantPurchasedItem(item);
        arrived.push(item.name);
      }
    } else remaining.push(delivery);
  }
  gameState.pendingDeliveries = remaining;
  return arrived;
}

function buyShopItem(itemId) {
  const item = SHOP_CATALOG.find(x => x.id === itemId);
  if (!item) return;
  const store = LOCATION_CATALOG[gameState.location];
  if (!store?.hasPhysicalShop || !item.locations.includes(gameState.location)) {
    showInlineToast('Esta compra solo se puede hacer presencialmente en una tienda habilitada.');
    return;
  }
  const currentSlot = TIME_SLOTS[getTimeSlotIndex()];
  if (!store.availableTimes.includes(currentSlot)) {
    showInlineToast(`${store.name} está cerrado en este turno. Volvé por la mañana o por la tarde.`);
    return;
  }
  if (gameState.money < item.price) {
    showInlineToast(`Te faltan $${item.price - gameState.money} para comprarlo.`);
    return;
  }
  const pending = (gameState.pendingDeliveries || []).some(x => x.itemId === item.id);
  const owned = item.slot !== 'food_stock' && (gameState.inventory.includes(item.id) || (item.slot === 'bath_item' && gameState.roomState.decorations.includes(item.val)));
  if (pending || owned) { showInlineToast(pending ? 'Ese pedido ya está en camino.' : 'Ya tenés este artículo.'); return; }
  const duration = 25;
  if (!canSpendGameTime(duration, 'hacer esta compra')) return;
  AudioFX.success();
  spendGameTime(duration, 'hacer una compra presencial');
  gameState.money -= item.price;
  recordFinancialTransaction(`Compra: ${item.name}`, -item.price, 'shopping');
  grantPurchasedItem(item);
  checkAndApplyMilestones();
  saveGame();
  updateHUD();
  renderGame();
  if (document.getElementById('world-modal').classList.contains('active')) switchWorldTab('shop');
  if (item.roomSlot) {
    const slotMeta = getRoomSlotMeta(item.roomSlot);
    showInlineToast(`🛍️ Compraste ${item.name} ($${item.price}) y se colocó en "${slotMeta ? slotMeta.name : item.roomSlot}".`);
  } else {
    showInlineToast(`🛍️ Compraste ${item.name} por $${item.price}.`);
  }
}

function equipRoomSlotItem(slotId, valOrNull) {
  const slotMeta = getRoomSlotMeta(slotId);
  if (!slotMeta) return;
  if (!gameState.roomState.slots || typeof gameState.roomState.slots !== 'object') {
    gameState.roomState.slots = { ...INITIAL_ROOM_SLOTS };
  }
  if (valOrNull) {
    const item = getAllRoomSlotItems().find(it => it.roomSlot === slotId && it.val === valOrNull);
    if (!item || !gameState.inventory.includes(item.id)) return;
  }
  AudioFX.click();
  gameState.roomState.slots[slotId] = valOrNull || null;
  syncRoomDecorationsFromSlots(gameState.roomState);
  saveGame();
  renderGame();
  if (document.getElementById('wardrobe-modal')?.classList.contains('active')) {
    renderWardrobeRoomTab();
  }
}

function sellRoomItem(itemId) {
  const item = getAllRoomSlotItems().find(it => it.id === itemId);
  if (!item || !gameState.inventory.includes(item.id)) return;
  const sellPrice = Math.max(1, Number(item.sellPrice) || Math.round((Number(item.price) || 20) * 0.55));
  AudioFX.success();
  gameState.inventory = gameState.inventory.filter(id => id !== item.id);
  if (gameState.roomState?.slots && gameState.roomState.slots[item.roomSlot] === item.val) {
    gameState.roomState.slots[item.roomSlot] = null;
  }
  syncRoomDecorationsFromSlots(gameState.roomState);
  gameState.money += sellPrice;
  recordFinancialTransaction(`Venta de cuarto: ${item.name}`, sellPrice, 'shopping');
  saveGame();
  updateHUD();
  renderGame();
  if (document.getElementById('wardrobe-modal')?.classList.contains('active')) {
    renderWardrobeRoomTab();
  }
  showInlineToast(`💰 Vendiste ${item.name} por +$${sellPrice}.`);
}

function emptyAllRoomSlots() {
  AudioFX.click();
  if (!gameState.roomState.slots || typeof gameState.roomState.slots !== 'object') {
    gameState.roomState.slots = { ...INITIAL_ROOM_SLOTS };
  }
  for (const s of ROOM_SLOTS) {
    gameState.roomState.slots[s.id] = null;
  }
  syncRoomDecorationsFromSlots(gameState.roomState);
  saveGame();
  renderGame();
  if (document.getElementById('wardrobe-modal')?.classList.contains('active')) {
    renderWardrobeRoomTab();
  }
  showInlineToast('🧹 Vaciaste todos los sitios del cuarto (tus ítems siguen guardados).');
}

/* Minijuego de Gimnasio */
/* Minijuego de Gimnasio */
let gymRafId = null;
let gymLastTime = 0;
let gymCursorPos = 0;
let gymDir = 1;

function updateGymCursorVisual() {
  const cur = document.getElementById('gym-cursor');
  const track = cur ? cur.parentElement : null;
  if (!cur || !track) return;
  const maxTravel = Math.max(0, track.clientWidth - cur.offsetWidth);
  if (maxTravel > 0) {
    const px = (gymCursorPos / 92) * maxTravel;
    cur.style.transform = `translate3d(${px}px, 0, 0)`;
  } else {
    cur.style.left = `${gymCursorPos}%`;
  }
}

function openGymMinigame() {
  const currentSlot = TIME_SLOTS[getTimeSlotIndex()] || 'Tarde';
  const shiftMismatch = getGymShiftMismatchMessage(currentSlot);
  if (shiftMismatch) {
    showInlineToast(shiftMismatch);
    return;
  }

  const waGymBoost = !!gameState.whatsappState?.waBoosts?.gymPower;
  const cost = Math.max(5, (hasCoachFriendPerk(gameState) ? 9 : 12) - (waGymBoost ? 3 : 0));
  const duration = 90;
  if (gameState.energy < cost) {
    showInlineToast('Tenés poca energía para entrenar. Descansá o dormí en casa para recuperarte.');
    return;
  }
  if (!canSpendGameTime(duration, 'hacer la sesión de gimnasio')) return;
  AudioFX.click();
  document.getElementById('mg-title').textContent = `💪 GIMNASIO • ${currentSlot.toUpperCase()}`;
  document.getElementById('mg-body').innerHTML = `
    <p style="font-size:12px; font-weight:700;">Sesión de 90 minutos • Detené el cursor en la zona verde para lograr una serie limpia de fuerza y resistencia.</p>
    <div class="gym-meter-box">
      <div style="font-size:11px; font-weight:900; text-align:center;">ZONA ÓPTIMA</div>
      <div class="gym-track">
        <div class="gym-sweetspot"></div>
        <div class="gym-cursor" id="gym-cursor"></div>
      </div>
      <button class="main-btn" style="background:#10b981; color:#fff;" onclick="stopGymRep()">¡EJECUTAR SERIE!</button>
    </div>
  `;
  document.getElementById('minigame-modal').classList.add('active');

  gymCursorPos = 0;
  gymDir = 1;
  if (gymRafId) cancelAnimationFrame(gymRafId);
  gymLastTime = performance.now();

  const step = (now) => {
    // Limitamos dt a 0.05s para que no salte si el usuario minimiza la app
    const dt = Math.min(0.05, (now - gymLastTime) / 1000);
    gymLastTime = now;
    gymCursorPos += gymDir * 142 * dt;
    if (gymCursorPos >= 92) { gymCursorPos = 92; gymDir = -1; }
    if (gymCursorPos <= 0) { gymCursorPos = 0; gymDir = 1; }
    updateGymCursorVisual();
    gymRafId = requestAnimationFrame(step);
  };
  gymRafId = requestAnimationFrame(step);
}

function stopGymRep() {
  if (gymRafId) {
    cancelAnimationFrame(gymRafId);
    gymRafId = null;
  }
  if (!canSpendGameTime(90, 'terminar la sesión de gimnasio')) { closeMinigame(); return; }
  const hitGood = gymCursorPos >= 33 && gymCursorPos <= 65;
  AudioFX.success();

  const coachPerk = hasCoachFriendPerk(gameState);
  const waBoosts = gameState.whatsappState?.waBoosts || {};
  const waPlans = gameState.whatsappState?.waPlans || {};
  const waGymBoost = !!waBoosts.gymPower;
  const waGymPlan = !!waPlans.nico_gym;
  const cost = Math.max(5, (coachPerk ? 9 : 12) - (waGymBoost ? 3 : 0));
  const strBonus = (coachPerk ? 1 : 0) + (waGymBoost ? 2 : 0);
  const muscleBonus = waGymBoost ? 2 : 0;
  const supplementBonus = gameState.inventory.includes('creatine') ? 1 : 0;

  spendGameTime(90, 'entrenar en el gimnasio');
  gameState.energy = clampVal(gameState.energy - cost, 0, getMaxEnergy(gameState));
  gameState.physique.strength = clampVal(gameState.physique.strength + (hitGood ? 7 : 4) + strBonus + supplementBonus, 0, 100);
  gameState.physique.muscleMass = clampVal(gameState.physique.muscleMass + (hitGood ? 6 : 3) + muscleBonus, 0, 100);
  gameState.physique.shouldersDev = clampVal(gameState.physique.shouldersDev + (hitGood ? 6 : 3), 0, 100);
  gameState.physique.armsDev = clampVal(gameState.physique.armsDev + (hitGood ? 6 : 3), 0, 100);
  gameState.physique.endurance = clampVal(gameState.physique.endurance + (hitGood ? 5 : 2), 0, 100);
  gameState.physique.bodyFat = clampVal(gameState.physique.bodyFat - (hitGood ? 3 : 1), 0, 100);
  gameState.glowUp = clampVal(gameState.glowUp + (hitGood ? 2 : 1) + (waGymPlan ? 3 : 0), 0, 100);
  gameState.flags.workoutStarted = true;
  if (waGymBoost) waBoosts.gymPower = false;
  if (waGymPlan) {
    delete waPlans.nico_gym;
    if (gameState.relationships?.coach) {
      gameState.relationships.coach.trust = clampVal(gameState.relationships.coach.trust + 4, 0, 100);
      gameState.relationships.coach.affinity = clampVal(gameState.relationships.coach.affinity + 3, -50, 100);
    }
  }

  checkAndApplyMilestones();
  saveGame();
  renderGame();

  closeMinigame();
  const interrupted = checkAndTriggerContextualEvent();
  if (!interrupted) {
    const extras = [];
    if (waGymBoost) extras.push('rutina de Nico (+2 Fuerza/Músculo)');
    if (waGymPlan) extras.push('desafío de Nico cumplido (+3 Glow Up, +4 Vínculo)');
    showInlineToast(extras.length
      ? `💪 ¡Entrenaste con ${extras.join(' · ')}! Energía Máx: ${getMaxEnergy(gameState)}.`
      : (hitGood ? `🔥 ¡Serie limpia! Energía Máx actual: ${getMaxEnergy(gameState)}.` : '👍 Serie completada.'));
  }
}

/* Las tareas generales de limpieza se resolvieron en el evento narrativo del Día 3.
   El acceso antiguo se redirige a las actividades domésticas, sin repetir la limpieza. */
function openRoomMinigame() {
  openWorldModal('activities');
}

/* Minijuego de Barbería */
let barberPreviewApp = null;

const BARBER_HAIRCUTS = [
  { id: 'hippie_long', label: 'Largo hippie', note: 'Melena con raya al medio', icon: '🌿' },
  { id: 'fade', label: 'Degradé bajo', note: 'Laterales prolijos', icon: '✂️' },
  { id: 'textured_crop', label: 'Textured crop', note: 'Corto y con textura', icon: '⚡' },
  { id: 'quiff', label: 'Quiff moderno', note: 'Volumen hacia arriba', icon: '↗️' },
  { id: 'side_part', label: 'Raya lateral', note: 'Clásico y elegante', icon: '〽️' },
  { id: 'curtains', label: 'Cortinas', note: 'Raya al medio', icon: '〰️' },
  { id: 'buzz', label: 'Buzz cut', note: 'Muy corto', icon: '🪒' },
  { id: 'slick_back', label: 'Slick back', note: 'Peinado hacia atrás', icon: '💈' },
  { id: 'combed', label: 'Clásico', note: 'Peinado tradicional', icon: '🧴' }
];

const BARBER_BEARDS = [
  { id: 'clean', label: 'Afeitado' },
  { id: 'scruffy', label: 'Sombra' },
  { id: 'trimmed', label: 'Barba corta' },
  { id: 'full', label: 'Barba completa' },
  { id: 'goatee', label: 'Candado' },
  { id: 'mustache', label: 'Bigote' }
];

function getBarberCutPrice(hairState, state = gameState) {
  let base = 30;
  if (hasBarberFriendPerk(state)) base = 20;
  else if (state.day >= 26) base = (hairState === 'combed' || hairState === 'side_part' || hairState === 'buzz') ? 20 : 35;
  else if (hairState === 'fade') base = 45;
  else if (['hippie_long', 'textured_crop', 'quiff', 'curtains', 'slick_back'].includes(hairState)) base = 40;
  if (state.whatsappState?.waBoosts?.barberPromo) return Math.min(20, base);
  return base;
}

function openBarberMinigame() {
  if (!canSpendGameTime(60, 'hacerte el corte')) return;
  AudioFX.click();
  barberPreviewApp = {
    ...gameState.appearance,
    hairState: gameState.appearance.hairState || 'fade',
    beardState: gameState.appearance.beardState || 'clean'
  };
  renderBarberPreviewUI();
  document.getElementById('minigame-modal').classList.add('active');
}

function selectBarberHaircut(hairState) {
  if (!BARBER_HAIRCUTS.some(option => option.id === hairState)) return;
  barberPreviewApp.hairState = hairState;
  renderBarberPreviewUI();
}

function selectBarberBeard(beardState) {
  if (!BARBER_BEARDS.some(option => option.id === beardState)) return;
  barberPreviewApp.beardState = beardState;
  renderBarberPreviewUI();
}

function renderBarberPreviewUI() {
  const price = getBarberCutPrice(barberPreviewApp.hairState);
  const canAfford = gameState.money >= price;
  const haircutButtons = BARBER_HAIRCUTS.map(option => {
    const selected = barberPreviewApp.hairState === option.id;
    return `
      <button type="button" class="mini-action-btn" onclick="selectBarberHaircut('${option.id}')"
        style="white-space:normal; min-height:48px; flex:1 1 44%; text-align:left; background:${selected ? '#fef08a' : '#f8fafc'}; border-color:${selected ? '#ca8a04' : '#111827'}; box-shadow:${selected ? 'inset 0 0 0 1px #ca8a04' : '2px 2px 0 #111827'};">
        <strong>${option.icon} ${option.label}</strong><br><span style="font-size:9px;color:#64748b;">${option.note}</span>
      </button>`;
  }).join('');
  const beardButtons = BARBER_BEARDS.map(option => {
    const selected = barberPreviewApp.beardState === option.id;
    return `
      <button type="button" class="mini-action-btn" onclick="selectBarberBeard('${option.id}')"
        style="background:${selected ? '#fce7f3' : '#f8fafc'}; border-color:${selected ? '#db2777' : '#111827'}; box-shadow:${selected ? 'inset 0 0 0 1px #db2777' : '2px 2px 0 #111827'};">
        ${option.label}
      </button>`;
  }).join('');

  document.getElementById('mg-title').textContent = `✂️ BARBERÍA DE DON TITO ($${price})`;
  document.getElementById('mg-body').innerHTML = `
    <p style="font-size:11px;font-weight:800;">Probá los cortes y la barba antes de confirmar. Servicio: 60 minutos.</p>
    <div style="display:flex; justify-content:center; align-items:flex-end; background:linear-gradient(180deg,#fff7ed,#fef3c7); border:2.5px solid #111827; border-radius:12px; padding:5px; min-height:174px;">
      <div style="width:130px; height:166px;">${renderFedeSVG(barberPreviewApp, 'confident', gameState.physique)}</div>
    </div>
    <div style="font-size:11px;font-weight:900;">💇 CORTES DE PELO</div>
    <div style="display:flex; flex-wrap:wrap; gap:6px;">${haircutButtons}</div>
    <div style="font-size:11px;font-weight:900; margin-top:2px;">🧔 BARBA Y AFEITADO</div>
    <div style="display:flex; flex-wrap:wrap; gap:6px;">${beardButtons}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;background:#f1f5f9;border:2px solid #111827;border-radius:9px;padding:7px 9px;font-size:11px;font-weight:900;">
      <span>ESTILO SELECCIONADO</span><span>${BARBER_HAIRCUTS.find(x => x.id === barberPreviewApp.hairState)?.label || 'Personalizado'} + ${BARBER_BEARDS.find(x => x.id === barberPreviewApp.beardState)?.label || 'Barba'}</span>
    </div>
    <button class="main-btn btn-continue" ${canAfford ? '' : 'disabled'} onclick="confirmBarberCut()">${canAfford ? `CONFIRMAR CORTE Y BARBA ($${price})` : `TE FALTAN $${price - gameState.money}`}</button>
  `;
}

function confirmBarberCut() {
  const price = getBarberCutPrice(barberPreviewApp.hairState);
  if (gameState.money < price) return;
  if (!canSpendGameTime(60, 'confirmar el corte de pelo')) return;
  AudioFX.success();
  spendGameTime(60, 'hacerte el corte');
  gameState.money -= price;
  recordFinancialTransaction('Barbería de Don Tito', -price, 'grooming');
  const waBoosts = gameState.whatsappState?.waBoosts || {};
  const waPlans = gameState.whatsappState?.waPlans || {};
  const usedWaBarber = !!waBoosts.barberPromo;
  const completedTitoPlan = !!waPlans.tito_barber;
  if (usedWaBarber) waBoosts.barberPromo = false;
  if (completedTitoPlan) {
    delete waPlans.tito_barber;
    if (gameState.relationships?.barbero) {
      gameState.relationships.barbero.affinity = clampVal(gameState.relationships.barbero.affinity + 3, -50, 100);
    }
  }
  gameState.appearance.hairState = barberPreviewApp.hairState;
  gameState.appearance.beardState = barberPreviewApp.beardState;
  gameState.appearance.expression = 'happy';
  gameState.equipped.haircut = barberPreviewApp.hairState;
  gameState.equipped.beard = barberPreviewApp.beardState;
  gameState.flags.haircutStyle = barberPreviewApp.hairState;
  gameState.stats.estilo = clampVal(gameState.stats.estilo + 6 + (completedTitoPlan ? 2 : 0), 0, 100);
  gameState.stats.higiene = clampVal(gameState.stats.higiene + 4, 0, 100);
  gameState.glowUp = clampVal(gameState.glowUp + 2, 0, 100);
  saveGame();
  renderGame();
  closeMinigame();
  if (!checkAndTriggerContextualEvent() && (usedWaBarber || completedTitoPlan)) {
    showInlineToast('💈 ¡Corte listo con precio amigo de Don Tito (+2 Estilo, +3 Afinidad)!');
  }
}

function closeMinigame() {
  if (gymRafId) {
    cancelAnimationFrame(gymRafId);
    gymRafId = null;
  }
  AudioFX.click();
  document.getElementById('minigame-modal').classList.remove('active');
}

/* ============================================================================
   14. INTERACCIÓN CON NPCs (SOLO EN FREE_TIME) Y CONTACTO REMOTO
   ============================================================================ */
function openNPCInteraction(npcId) {
  if (gameState.phase !== 'FREE_TIME' || gameState.day >= 30) return;

  const present = getPresentNPCs(gameState);
  if (!present.includes(npcId)) {
    showInlineToast('Esa persona no está aquí ahora.');
    return;
  }

  const npc = NPCS_DB[npcId];
  const rel = gameState.relationships[npcId];
  if (!npc || !rel) return;
  if (!gameState.chattedToday[npcId] && !canSpendGameTime(30, `charlar con ${npc.name}`)) return;
  AudioFX.click();

  const alreadyChatted = !!gameState.chattedToday[npcId];

  let contextLine = rel.opinion;
  if (alreadyChatted) {
    if (npcId === 'barbero') contextLine = '“¡Ya charlamos por hoy, campeón! Metele pila que venís bárbaro.”';
    else if (npcId === 'coach') contextLine = '“Hoy ya hablamos, Fede. ¡Ahora a concentrarse en la técnica!”';
    else contextLine = `“¡Ya nos pusimos al día hoy, Fede! Seguimos hablando después.”`;
  } else if (npcId === 'cami') {
    if (gameState.flags.camiRecognizedEarly) {
      contextLine = '“Qué bueno cruzarme con vos otra vez, Fede. Se nota que venís con todo.”';
    } else if (rel.suspicion >= 1) {
      contextLine = '“Che Fede... qué loco, hace unos días juraría que te vi en el gym de tarde, pero no se dio vuelta.”';
    }
  } else if (npcId === 'coach' && gameState.routines.gymShift === 'Mañana') {
    contextLine = '“¿Cambiaste al turno mañana, Fede? Acá se entrena re tranquilo.”';
  }

  document.getElementById('mg-title').textContent = `💬 ${npc.name} (${rel.status})`;

  if (alreadyChatted) {
    document.getElementById('mg-body').innerHTML = `
      <div style="display:flex; gap:10px; align-items:center; background:#f8fafc; border:2px solid #111827; border-radius:12px; padding:8px;">
        <div class="mg-npc-ava">${renderNPCSVG(npc.id)}</div>
        <div style="font-size:11.5px; font-weight:800;">
          <div>${npc.role}</div>
          <div style="color:#1e293b; margin-top:3px;">${contextLine}</div>
        </div>
      </div>
      <p style="font-size:11px; color:#64748b; font-weight:800; text-align:center;">Ya charlaste con ${npc.name} hoy.</p>
      <button class="main-btn btn-continue" onclick="closeMinigame()">VOLVER</button>
    `;
  } else {
    document.getElementById('mg-body').innerHTML = `
      <div style="display:flex; gap:10px; align-items:center; background:#f8fafc; border:2px solid #111827; border-radius:12px; padding:8px;">
        <div class="mg-npc-ava">${renderNPCSVG(npc.id)}</div>
        <div style="font-size:11.5px; font-weight:800;">
          <div>${npc.role}</div>
          <div style="color:#1e293b; margin-top:3px;">${contextLine}</div>
          <div style="font-size:9.5px;color:#64748b;margin-top:3px;">Duración estimada: 30 min</div>
        </div>
      </div>
      <button class="choice-card choice-a" style="width:100%;" onclick="replyToNPC('${npcId}', 'sincere')">
        <div class="choice-label">Hablar con sinceridad sobre cómo venís cambiando (+Confianza y Vínculo)</div>
      </button>
      <button class="choice-card choice-b" style="width:100%;" onclick="replyToNPC('${npcId}', 'casual')">
        <div class="choice-label">Charla relajada sobre el día y el reencuentro (+Social)</div>
      </button>
    `;
  }
  document.getElementById('minigame-modal').classList.add('active');
}

function replyToNPC(npcId, mode) {
  if (gameState.chattedToday[npcId]) return;
  if (!canSpendGameTime(30, `charlar con ${NPCS_DB[npcId]?.name || 'esa persona'}`)) return;
  AudioFX.success();
  spendGameTime(30, 'charlar en persona');
  gameState.chattedToday[npcId] = true;

  const rel = gameState.relationships[npcId];
  const locName = LOCATION_CATALOG[gameState.location]?.name || gameState.location;

  if (mode === 'sincere') {
    rel.affinity = clampVal(rel.affinity + 5, -50, 100);
    rel.trust = clampVal(rel.trust + 7, 0, 100);
    rel.opinion = 'Valora tu sinceridad y tranquilidad.';
    gameState.stats.confianza = clampVal(gameState.stats.confianza + 3, 0, 100);
    addNPCMemory(npcId, `Tuvieron una charla sincera en ${locName}.`, gameState);
    if (npcId === 'cami') gameState.relationshipState.camiAffinity += 1;
  } else {
    rel.affinity = clampVal(rel.affinity + 4, -50, 100);
    rel.trust = clampVal(rel.trust + 3, 0, 100);
    rel.opinion = 'Le gustó la buena onda de la charla.';
    gameState.stats.social = clampVal(gameState.stats.social + 3, 0, 100);
    addNPCMemory(npcId, `Charlaron con buena onda en ${locName}.`, gameState);
  }
  if (npcId === 'cami' && gameState.location === 'cafeteria') {
    gameState.flags.camiStoppedGoingSameGym = false;
  }
  checkAndApplyMilestones();
  saveGame();
  renderGame();
  closeMinigame();
  showInlineToast(`💬 Charlaste con ${NPCS_DB[npcId].name}.`);
}

function openRemoteContact(npcId, mode) {
  if (mode === 'text') {
    if (!WHATSAPP_NPC_VOICES[npcId]) return;
    if (document.getElementById('world-modal')?.classList.contains('active')) closeModal('world-modal');
    openWhatsAppConversation('private', npcId);
    return;
  }
  if (mode !== 'call') return;
  if (gameState.contactedToday[npcId]) {
    showInlineToast('Ya te comunicaste con esa persona hoy.');
    return;
  }
  const npc = NPCS_DB[npcId];
  const rel = gameState.relationships[npcId];
  if (!npc || !rel) return;
  if (!canSpendGameTime(25, 'hacer la llamada')) return;
  AudioFX.click();
  spendGameTime(25, 'hacer la llamada');
  gameState.contactedToday[npcId] = true;
  saveGame();
  closeModal('world-modal');
  let callSpeech = `“¡Hola Fede! Qué sorpresa tu llamado. Me alegra escucharte bien.”`;
  if (npcId === 'cami') {
    callSpeech = `“¡Fede! Qué raro vos llamando jaja... ¡qué bueno escuchar tu voz! ¿Cuándo nos vemos sin excusas?”`;
  } else if (npcId === 'barbero') {
    callSpeech = `“¡Fede querido! Acá ando afilando las tijeras. Pasate cuando quieras por la barbería.”`;
  } else if (npcId === 'gonza') {
    callSpeech = `“¡Hermano!! Pensé que te había tragado la cueva jajaja. ¡Qué bien se te escucha!”`;
  }

  document.getElementById('mg-title').textContent = `📞 LLAMADA CON ${npc.name.toUpperCase()}`;
  document.getElementById('mg-body').innerHTML = `
    <div style="display:flex; gap:10px; align-items:center; background:#f8fafc; border:2px solid #111827; border-radius:12px; padding:8px;">
      <div class="mg-npc-ava">${typeof renderNpcAvatarHTML === 'function' ? renderNpcAvatarHTML(npc.id, '📞', 'is-call') : renderNPCSVG(npc.id)}</div>
      <div style="font-size:11.5px; font-weight:800;">
        <div>📞 Llamada en curso...</div>
        <div style="color:#1e293b; margin-top:4px;">${callSpeech}</div>
      </div>
    </div>
    <button class="main-btn btn-continue" onclick="finishRemoteCall('${npcId}')">CORTAR CON BUENA ONDA (+Vínculo)</button>
  `;
  document.getElementById('minigame-modal').classList.add('active');
}

function finishRemoteCall(npcId) {
  AudioFX.success();
  const rel = gameState.relationships[npcId];
  rel.affinity = clampVal(rel.affinity + 4, -50, 100);
  rel.trust = clampVal(rel.trust + 4, 0, 100);
  gameState.stats.social = clampVal(gameState.stats.social + 2, 0, 100);
  addNPCMemory(npcId, 'Lo llamó por teléfono para charlar un rato.', gameState);
  checkAndApplyMilestones();
  saveGame();
  closeMinigame();
  renderGame();
  showInlineToast(`📞 Gran llamada con ${NPCS_DB[npcId].name}.`);
}

/* ============================================================================
   SMARTPHONE: REDES, MENSAJES Y SERVICIOS DIGITALES
   ============================================================================ */

/* ============================================================================
   15. DÍA 30: MULTI-SECUENCIA CON TRANSICIONES, ANIMACIONES, BESO Y 8 FINALES
   ============================================================================ */
function getDay30CamiChemistry(state = gameState) {
  const rel = state.relationships.cami || { affinity: 10, trust: 25, suspicion: 0 };
  const s = state.stats;
  let score = 0;

  score += clampVal(rel.affinity, -20, 70) * 0.65;
  score += clampVal(rel.trust, 0, 100) * 0.28;
  score += state.glowUp * 0.24;
  score += s.confianza * 0.14 + s.social * 0.1 + s.higiene * 0.08 + s.estilo * 0.08;

  if (state.flags.camiRecognizedEarly) score += 8;
  if (state.flags.camiCoffeeInvite) score += 8;
  if (state.flags.messagedCamiEarly) score += 4;
  if (state.flags.confirmedAsadoInGroup) score += 3;
  if (state.flags.preparedDay30Moment) score += 4;
  if (state.flags.day30DramaOutcome === 'witty' || state.flags.day30DramaOutcome === 'sharp') score += 5;
  if (state.flags.day30CamiGreeting === 'honest' || state.flags.day30CamiGreeting === 'flirt') score += 6;
  if (state.flags.day30BalconyTalk === 'confess') score += 9;
  else if (state.flags.day30BalconyTalk === 'laugh') score += 6;

  if (state.appearance.clothingState === 'stained_tee') score -= 18;
  if (s.higiene < 25) score -= 12;
  if (rel.affinity < 12) score -= 10;
  if (state.glowUp < 45) score -= 10;
  if (s.confianza < 35) score -= 8;
  if (s.estilo < 30) score -= 6;
  if ((state.relationships?.santi?.affinity || 0) < -10 && state.glowUp < 55) score -= 4;

  return Math.round(score);
}

function processDailyParentsAndSanti(day) {
  if (!gameState.flags.parentCheckInDays) gameState.flags.parentCheckInDays = {};
  if (!gameState.flags.santiGroupDays) gameState.flags.santiGroupDays = {};
  if (typeof ensurePrivateThread !== 'function' || typeof appendWhatsAppMessage !== 'function') return;

  // Cami se enfría si Fede no se cuida ni limpia el cuarto
  if (day >= 6 && day % 4 === 0 && gameState.roomState.roomCleanliness === 0 && gameState.stats.higiene < 28) {
    gameState.relationships.cami.affinity = clampVal((gameState.relationships.cami.affinity || 0) - 2, -50, 100);
    gameState.relationships.cami.trust = clampVal((gameState.relationships.cami.trust || 0) - 1, 0, 100);
  }

  // Mamá: comida casera / apoyo si tenés el cuarto en orden y te cuidás
  if ([3, 8, 15, 22, 27].includes(day) && !gameState.flags.parentCheckInDays[`mama_${day}`]) {
    gameState.flags.parentCheckInDays[`mama_${day}`] = true;
    const thread = ensurePrivateThread('mama');
    const doingWell = gameState.roomState.roomCleanliness >= 2 && gameState.stats.higiene >= 35;
    if (doingWell) {
      gameState.foodStock.ingredients = (gameState.foodStock.ingredients || 0) + 1;
      gameState.foodStock.snacks = (gameState.foodStock.snacks || 0) + 1;
      gameState.energy = clampVal(gameState.energy + 12, 0, getMaxEnergy(gameState));
      gameState.stats.confianza = clampVal(gameState.stats.confianza + 2, 0, 100);
      gameState.relationships.mama.affinity = clampVal((gameState.relationships.mama.affinity || 0) + 2, -50, 100);
      appendWhatsAppMessage(thread, {
        sender: 'Mamá', day,
        text: 'Pasé a ver tu cuarto y qué lindo verlo ordenado, hijo. Te dejé un tupper de comida casera y algo para merendar (+1 ingrediente, +1 snack, +12 Energía, +2 Confianza). 💛'
      }, 'mama');
    } else {
      appendWhatsAppMessage(thread, {
        sender: 'Mamá', day,
        text: 'Fede, abrí la ventana y ordená un poco esa pieza… cuando te veo cuidándote te mando comida casera, pero así no, hijo.'
      }, 'mama');
    }
  }

  // Papá: apoyo económico / reconocimiento si sostenés disciplina; sermón si aflojás
  if ([5, 11, 19, 26].includes(day) && !gameState.flags.parentCheckInDays[`papa_${day}`]) {
    gameState.flags.parentCheckInDays[`papa_${day}`] = true;
    const thread = ensurePrivateThread('papa');
    const disciplined = gameState.money >= 130 || gameState.stats.constancia >= 30 || gameState.glowUp >= 35;
    if (disciplined) {
      gameState.money += 45;
      gameState.stats.confianza = clampVal(gameState.stats.confianza + 3, 0, 100);
      gameState.stats.constancia = clampVal(gameState.stats.constancia + 2, 0, 100);
      gameState.relationships.papa.affinity = clampVal((gameState.relationships.papa.affinity || 0) + 2, -50, 100);
      if (typeof recordFinancialTransaction === 'function') {
        recordFinancialTransaction('Transferencia de: Papá (apoyo rutina)', 45, 'transfer');
      }
      if (typeof pushPhoneNotification === 'function') {
        pushPhoneNotification({
          app: 'bank', kind: 'bank', id: 'transfer', icon: '💸',
          title: 'Transferencia de: Papá', body: '+$45 acreditados en tu Home Banking.',
          time: typeof formatClock === 'function' ? formatClock() : ''
        });
      }
      appendWhatsAppMessage(thread, {
        sender: 'Papá', day,
        text: 'Veo que te pusiste en serio con la rutina y las cuentas. Ahí te pasé $45 para que no aflojes (+3 Confianza, +2 Constancia).',
        transferReceipt: { from: 'Papá', amount: 45 }
      }, 'papa');
    } else {
      gameState.stats.confianza = clampVal(gameState.stats.confianza - 2, 0, 100);
      appendWhatsAppMessage(thread, {
        sender: 'Papá', day,
        text: 'Otro tramo del mes y no veo hechos, Fede. Con excusas no se sale de la pieza. Arreglá la rutina y después hablamos (-2 Confianza).'
      }, 'papa');
    }
  }

  // Santi antes del Día 30 en el grupo de la Promo 2016
  if ([7, 13, 21].includes(day) && !gameState.flags.santiGroupDays[day] && typeof getPromoGroupMessages === 'function') {
    gameState.flags.santiGroupDays[day] = true;
    const grpThread = gameState.whatsappState.groupChat;
    if (day === 7) {
      appendWhatsAppMessage(grpThread, { id: `santi-grp-7`, sender: 'Santi', day, text: 'Che, ¿al final Fede existe todavía o solo manda frases desde la cama? jajaja' });
    } else if (day === 13) {
      appendWhatsAppMessage(grpThread, { id: `santi-grp-13`, sender: 'Santi', day, text: 'Qué lindo cuando uno cae al café sin esconderse detrás de frases 😉 @cami.2016' });
      if (gameState.glowUp < 42) {
        appendWhatsAppMessage(grpThread, { id: `cami-grp-13`, sender: 'Cami', day, text: 'Jaja sí, estuvo lindo el café.' });
      }
    } else if (day === 21) {
      appendWhatsAppMessage(grpThread, { id: `santi-grp-21`, sender: 'Santi', day, text: 'Tranquilo Fede, el 30 si no llegás te mandamos foto igual.' });
    }
    gameState.whatsappState.unreadMessages.promo = (gameState.whatsappState.unreadMessages.promo || 0) + 1;
  }

  // Sorpresas ocultas del recorrido
  if (!gameState.flags.surpriseEvents) gameState.flags.surpriseEvents = {};
  const se = gameState.flags.surpriseEvents;

  if (day >= 10 && !se.mamaSawSelfie && (gameState.socialPosts || []).some(p => p.type === 'selfie')) {
    se.mamaSawSelfie = true;
    const mThread = ensurePrivateThread('mama');
    gameState.energy = clampVal(gameState.energy + 15, 0, getMaxEnergy(gameState));
    gameState.stats.confianza = clampVal((gameState.stats.confianza || 0) + 2, 0, 100);
    appendWhatsAppMessage(mThread, {
      sender: 'Mamá', day,
      text: 'Hijo, me apareció tu foto en Instagram 💕 Qué lindo saliste… igual abrigáte que está fresco y comé bien, eh. Te guardé postre en la heladera (+15 Energía, +2 Confianza).'
    }, 'mama');
  }

  if (day >= 16 && !se.camiMysteryDM && (gameState.stats.confianza || 0) >= 40) {
    const posts = gameState.socialPosts || [];
    const quoteCount = posts.filter(p => p.type === 'caption').length;
    const selfieCount = posts.filter(p => p.type === 'selfie').length;
    if (quoteCount >= 2 && selfieCount === 0) {
      se.camiMysteryDM = true;
      const cThread = ensurePrivateThread('cami');
      gameState.relationships.cami.trust = clampVal((gameState.relationships.cami.trust || 0) + 4, 0, 100);
      gameState.relationships.cami.affinity = clampVal((gameState.relationships.cami.affinity || 0) + 2, -50, 100);
      appendWhatsAppMessage(cThread, {
        sender: 'Cami', day,
        text: 'Che… medio raro lo tuyo. Todo el mundo sube fotos y vos tirás puras frases. Me dejaste con la intriga de verte el 30 👀'
      }, 'cami');
    }
  }

  if (day >= 18 && !se.papaProudSecret && (gameState.glowUp || 0) >= 58 && gameState.roomState.roomCleanliness >= 2 && (gameState.stats.constancia || 0) >= 40) {
    se.papaProudSecret = true;
    const pThread = ensurePrivateThread('papa');
    gameState.money += 80;
    gameState.stats.confianza = clampVal((gameState.stats.confianza || 0) + 5, 0, 100);
    gameState.relationships.papa.affinity = clampVal((gameState.relationships.papa.affinity || 0) + 5, -50, 100);
    if (typeof recordFinancialTransaction === 'function') {
      recordFinancialTransaction('Transferencia de: Papá (apoyo extra)', 80, 'transfer');
    }
    if (typeof pushPhoneNotification === 'function') {
      pushPhoneNotification({
        app: 'bank', kind: 'bank', id: 'transfer', icon: '💸',
        title: 'Transferencia de: Papá', body: '+$80 acreditados en tu Home Banking.',
        time: typeof formatClock === 'function' ? formatClock() : ''
      });
    }
    appendWhatsAppMessage(pThread, {
      sender: 'Papá', day,
      text: 'No soy de decir estas cosas seguido, Fede… pero te vi cambiar este mes sin andar presumiendo. Me hacés sentir orgulloso, pibe. Comprate algo bueno para el 30 (+5 Confianza).',
      transferReceipt: { from: 'Papá', amount: 80 }
    }, 'papa');
  }

  if (day >= 24 && !se.marcosSantiTea && (gameState.glowUp || 0) >= 55 && (gameState.stats.confianza || 0) >= 48 && gameState.whatsappState?.groupChat) {
    se.marcosSantiTea = true;
    const grpThread = gameState.whatsappState.groupChat;
    appendWhatsAppMessage(grpThread, {
      id: `marcos-tea-${day}`,
      sender: 'Marcos', day,
      text: 'Data no menor: ayer Santi preguntó tres veces por privado si Fede confirmó para el 30… está más pendiente que el contador 😂'
    });
    appendWhatsAppMessage(grpThread, {
      id: `gonza-tea-${day}`,
      sender: 'Gonza', day,
      text: 'Alguien tiene miedo de perder el trono del grupo 👀'
    });
    gameState.whatsappState.unreadMessages.promo = (gameState.whatsappState.unreadMessages.promo || 0) + 1;
  }

  saveGame();
}

function ensureDay30StageLayers() {
  const stage = document.getElementById('stage-area');
  if (!stage) return null;
  if (!document.getElementById('day30-curtain')) {
    const curtain = document.createElement('div');
    curtain.id = 'day30-curtain';
    stage.appendChild(curtain);
  }
  if (!document.getElementById('day30-flash')) {
    const flash = document.createElement('div');
    flash.id = 'day30-flash';
    stage.appendChild(flash);
  }
  return stage;
}

function spawnRomanticFX(symbols = ['💖', '✨', '💋']) {
  const fxLayer = document.getElementById('fx-layer');
  if (!fxLayer) return;
  fxLayer.innerHTML = '';
  for (let i = 0; i < 12; i++) {
    const el = document.createElement('div');
    el.className = 'fx-heart';
    el.textContent = symbols[i % symbols.length];
    el.style.left = `${20 + Math.random() * 60}%`;
    el.style.bottom = `${26 + Math.random() * 34}%`;
    el.style.animationDelay = `${i * 0.12}s`;
    fxLayer.appendChild(el);
  }
  setTimeout(() => { fxLayer.innerHTML = ''; }, 2400);
}

function triggerCameraFlash() {
  ensureDay30StageLayers();
  const flash = document.getElementById('day30-flash');
  if (!flash) return;
  flash.classList.remove('flash-go');
  void flash.offsetWidth;
  flash.classList.add('flash-go');
  setTimeout(() => flash.classList.remove('flash-go'), 800);
}

function playDay30Transition(tag, title, nextStep, soundName = 'whoosh', afterFn = null) {
  if (actionLock) return;
  actionLock = true;
  ensureDay30StageLayers();
  const curtain = document.getElementById('day30-curtain');
  curtain.innerHTML = `<div class="d30-curtain-tag">${tag}</div><div class="d30-curtain-title">${title}</div>`;
  curtain.classList.add('active');
  if (AudioFX[soundName]) AudioFX[soundName]();

  setTimeout(() => {
    gameState.day30Step = nextStep;
    saveGame();
    renderDay30Episode();
    if (typeof afterFn === 'function') afterFn();
    setTimeout(() => {
      curtain.classList.remove('active');
      actionLock = false;
    }, 340);
  }, 520);
}

function triggerDay30StageAnim(clsName, durationMs = 1200) {
  const stage = ensureDay30StageLayers();
  if (!stage) return;
  stage.classList.remove(
    'd30-walk-in', 'd30-drama-shake', 'd30-kiss-anim',
    'd30-near-kiss-anim', 'd30-hug-anim', 'd30-reject-anim'
  );
  void stage.offsetWidth;
  stage.classList.add(clsName);
  if (durationMs > 0) {
    setTimeout(() => stage.classList.remove(clsName), durationMs);
  }
}

function renderDay30Episode() {
  const stage = ensureDay30StageLayers();
  const step = gameState.day30Step || 0;
  const isEpilogueHome = step === 8;
  if (stage) {
    stage.classList.toggle('d30-balcony-pair', step === 5 || step === 6);
  }

  gameState.location = isEpilogueHome ? 'casa' : 'colegio_reencuentro';
  gameState.clockMinutes = Math.max(getClockMinutes(), AFTERNOON_END_MINUTES);
  syncClockState(gameState);
  updateHUD();

  if (gameState.flags.outfitChosen && ['casual_shirt', 'smart_jacket', 'reunion_outfit'].includes(gameState.appearance.clothingState)) {
    gameState.appearance.clothingState = 'reunion_outfit';
  }
  gameState.appearance.expression = gameState.stats.confianza >= 40 ? 'confident' : 'neutral';

  const sceneId = isEpilogueHome
    ? 'bedroom'
    : ((step === 5 || step === 6) ? 'reunion_balcony' : 'reunion');

  document.getElementById('scene-bg-layer').innerHTML = renderScenarioSVG(sceneId, gameState.roomState);
  renderNPCsInStage();

  const charLayer = document.getElementById('character-layer');
  const fedePose = (step === 6 && gameState.flags.day30KissOutcome === 'kiss')
    ? 'happy'
    : (gameState.stats.confianza >= 40 ? 'confident' : 'idle');
  charLayer.innerHTML = renderFedeSVG(gameState.appearance, fedePose, gameState.physique);
  charLayer.className = 'anim-idle';
  document.getElementById('action-banner').style.display = 'none';
  document.getElementById('speech-bubble').style.display = 'block';

  const phaseBadge = document.getElementById('ep-phase-badge');
  const narrativeBox = document.getElementById('ep-narrative');
  const controlsArea = document.getElementById('ep-controls-area');
  const speakerEl = document.getElementById('speaker-name');
  const speechEl = document.getElementById('speech-text');
  document.getElementById('ep-title').textContent = 'DÍA 30 — EL GRAN REENCUENTRO';

  const g = gameState.glowUp;
  const s = gameState.stats;
  const p = gameState.physique;
  const stained = gameState.appearance.clothingState === 'stained_tee';
  const wellDressed = ['casual_shirt', 'smart_jacket', 'reunion_outfit'].includes(gameState.appearance.clothingState);
  const haircutDone = !['hippie_long', 'messy_greasy'].includes(gameState.appearance.hairState);

  if (step === 0) {
    phaseBadge.textContent = 'ACTO 1 • LA PUERTA';
    speakerEl.textContent = 'FEDE';
    speechEl.textContent = g >= 60
      ? 'Treinta días atrás ni me animaba a mirarme al espejo. Hoy no me escondo más.'
      : 'Acá estamos... diez años después. Me tiemblan un poco las manos, pero vine igual.';
    narrativeBox.textContent = stained
      ? 'La música de 2016 retumba desde el salón. Fede mira su reflejo en el vidrio de un auto: sigue con la remera vieja y el pelo alborotado, pero al menos salió de la cueva.'
      : `La música de 2016 retumba desde el salón. Fede se acomoda ${wellDressed ? 'el conjunto elegido' : 'la ropa'} frente al vidrio de un auto${haircutDone ? ' y nota el corte prolijo de Don Tito' : ''}. Llegó el momento de entrar.`;
    controlsArea.innerHTML = `
      <div class="day30-choices-list">
        <button class="day30-choice-btn tone-a" onclick="day30ChooseEntrance('bold')">🔥 Abrir la puerta principal con paso firme y sonrisa</button>
        <button class="day30-choice-btn tone-b" onclick="day30ChooseEntrance('chill')">😎 Entrar tranquilo, agarrar algo de tomar y mirar el ambiente</button>
        <button class="day30-choice-btn tone-c" onclick="day30ChooseEntrance('quiet')">👀 Asomarme por el costado primero para ubicar a los pibes</button>
      </div>
    `;
  } else if (step === 1) {
    phaseBadge.textContent = 'ACTO 2 • EL SALÓN';
    speakerEl.textContent = 'GONZA Y LUCAS';
    let reactLine = '¡FEDE!! Mirá quién apareció al fin, ¡qué alegría verte, hermano!';
    if (g >= 72 || p.muscleMass >= 42) {
      reactLine = '¡PARÁ! ¿FEDE?! Hermano, literalmente no te reconocía... ¡estás hecho un toro, loco!';
    } else if (stained) {
      reactLine = '¡JAJAJA NO PODÉS CAER CON LA REMERA MANCHADA AL REENCUENTRO, FEDE! Igual te quiero, vení acá 😂';
    } else if (gameState.flags.day1GroupReply === 'forced_yes') {
      reactLine = '¡MIRÁ QUIÉN VINO! Y eso que el Día 1 jurabas que no salías de la cueva ni loco jajaja 🔥';
    }
    speechEl.textContent = reactLine;
    const hasAnyPost = Array.isArray(gameState.socialPosts) && gameState.socialPosts.length > 0;
    const extraNote = gameState.flags.postedPhoto
      ? 'Varios ya venían comentando tus fotos de Insta2016.'
      : (hasAnyPost
        ? 'Varios venían leyendo tus frases en Insta2016, pero verte en persona igual los sorprende.'
        : 'Los que no te veían desde el colegio se quedan mirando sorprendidos.');
    narrativeBox.textContent = `Apenas cruzás el salón, Gonza y Lucas te abrazan fuerte. ${extraNote} De fondo, Marcos te hace seña desde la mesa de la música.`;
    controlsArea.innerHTML = `<button class="main-btn" onclick="nextDay30Step(2)">IR A LA MESA CON LOS PIBES ▶</button>`;
  } else if (step === 2) {
    phaseBadge.textContent = 'ACTO 3 • DRAMA';
    speakerEl.textContent = 'SANTI (EX COMPAÑERO)';
    speechEl.textContent = g >= 62
      ? 'Che Fede... lindo disfraz de gym, ¿eh? Igual no me digas que te olvidaste de cuando no pasabas la puerta, jajaja.'
      : '¡Ey, Fede! Pensé que te había tragado el sillón de tu pieza con 20 kilos de más, jajaja.';
    narrativeBox.textContent = 'De golpe aparece Santi, el típico fanfarrón de quinto año, tirando un comentario sobrador frente a Gonza y Marcos. Para colmo, Cami viene caminando hacia la mesa y Santi ya intenta acapararle la atención.';
    controlsArea.innerHTML = `
      <div class="day30-choices-list">
        <button class="day30-choice-btn tone-a" onclick="day30ChooseDrama('sharp')">🧠 Frenarlo con altura y calma ${s.confianza >= 36 || s.intelecto >= 30 ? '(✨ Alta Confianza/Intelecto)' : ''}</button>
        <button class="day30-choice-btn tone-b" onclick="day30ChooseDrama('witty')">😂 Darle vuelta la broma haciéndolos reír a todos ${s.social >= 34 ? '(✨ Alto Social)' : ''}</button>
        <button class="day30-choice-btn tone-c" onclick="day30ChooseDrama('ignore')">🧊 Ni gastarte: brindar con Gonza y darle la espalda</button>
      </div>
    `;
  } else if (step === 3) {
    phaseBadge.textContent = 'ACTO 4 • CAMI';
    speakerEl.textContent = 'CAMI';
    const dramaReact = gameState.flags.day30DramaSuccess
      ? 'Cami vio cómo dejaste pintado a Santi y se acerca con una sonrisa cómplice: '
      : 'Santi se va a buscar hielo refunfuñando y Cami aprovecha para acercarse: ';

    let camiLine = '“¡Hola Fede! Diez años sin vernos... no sabés las ganas que tenía de charlar con vos.”';
    if (gameState.flags.camiRecognizedEarly) {
      camiLine = '“¡Fede! Desde que te crucé en el gym sabía que venías con todo... pero en persona estás increíble.”';
    } else if (gameState.relationships.cami.suspicion >= 2) {
      camiLine = '“¡FEDE! Vení para acá... ¡NO ME MIENTAS! ¡El del gimnasio que salió rajando eras VOS, caradura! 👀”';
    } else if (gameState.flags.camiCoffeeInvite) {
      camiLine = '“¡Al fin, Fede! Me alegra tanto verte acá... se nota a kilómetros todo lo que cambiaste.”';
    }
    speechEl.textContent = camiLine;
    narrativeBox.textContent = `${dramaReact}Te mira de arriba abajo con una mezcla de sorpresa y cariño genuino. Gonza te guiña un ojo y se corre un poco para dejarte espacio.`;
    controlsArea.innerHTML = `
      <div class="day30-choices-list">
        <button class="day30-choice-btn tone-a" onclick="day30ChooseCamiGreeting('honest')">💛 "Tenía que ordenar mi vida antes de aparecer. Valió la pena esperar."</button>
        <button class="day30-choice-btn tone-b" onclick="day30ChooseCamiGreeting('flirt')">😏 "Quería darte una sorpresa de 10 años... aunque casi me descubrís antes."</button>
        <button class="day30-choice-btn tone-c" onclick="day30ChooseCamiGreeting('friendly')">🍻 "Qué lindo verte, Cami. Hacía falta volver a juntarnos todos."</button>
      </div>
    `;
  } else if (step === 4) {
    phaseBadge.textContent = 'ACTO 5 • GIRO';
    speakerEl.textContent = 'CAMI';
    speechEl.textContent = gameState.relationships.cami.affinity >= 25
      ? 'Me están llamando para ir a otro bar después, pero la verdad... no tengo muchas ganas de irme todavía.'
      : 'Bueno, en un rato capaz me voy con las chicas... aunque recién llegamos y ni pudimos hablar bien.';
    narrativeBox.textContent = 'Suena un clásico lento de 2016 que puso Marcos. Dos amigas llaman a Cami desde la puerta y Santi también le hace seña. Cami te mira esperando ver si te quedás callado como antes o movés ficha.';
    controlsArea.innerHTML = `
      <div class="day30-choices-list">
        <button class="day30-choice-btn tone-a" onclick="day30ChooseClimax('balcony')">🌙 "Cami, salgamos cinco minutos al patio/terraza. Quiero hablar con vos sin todo este ruido."</button>
        <button class="day30-choice-btn tone-b" onclick="day30ChooseClimax('group')">📸 "Antes de que se vayan, ¡juntémonos todos para la foto de la Promo!"</button>
        <button class="day30-choice-btn tone-c" onclick="day30ChooseClimax('freeze')">😶 "Bueno... si te tenés que ir, andá tranqui. Después nos escribimos."</button>
      </div>
    `;
  } else if (step === 5) {
    phaseBadge.textContent = 'ACTO 6 • TERRAZA';
    speakerEl.textContent = 'CAMI';
    const aff = gameState.relationships.cami.affinity;
    if (aff >= 32 || gameState.flags.camiCoffeeInvite) {
      speechEl.textContent = '¿Sabés qué es lo más loco, Fede? En 2016 siempre sentí que nos quedó algo pendiente... y este mes me volviste a mover el piso.';
    } else if (aff >= 16) {
      speechEl.textContent = 'Se nota mucho que no solo cambiaste por fuera este mes. Me gusta hablar con este Fede que dice lo que piensa.';
    } else {
      speechEl.textContent = 'Estuviste medio distante este mes, Fede... igual me alegra que hayas pedido salir acá a hablar de frente.';
    }
    narrativeBox.textContent = 'Afuera en la terraza corre viento fresco y las luces cálidas iluminan la noche. Adentro quedó el ruido de la fiesta; acá están solos vos y Cami apoyados en la baranda.';
    controlsArea.innerHTML = `
      <div class="day30-choices-list">
        <button class="day30-choice-btn tone-a" onclick="day30ChooseBalconyTalk('confess')">💛 "Me propuse cambiar en 30 días, pero la verdad es que una de las razones por las que vine eras vos."</button>
        <button class="day30-choice-btn tone-b" onclick="day30ChooseBalconyTalk('laugh')">😊 Acercarte un paso y decirle con humor: "Tardé diez años, pero acá estoy para cobrar esa charla."</button>
        <button class="day30-choice-btn tone-c" onclick="day30ChooseBalconyTalk('respect')">🤝 "Solo quería agradecerte de frente por no dejar que me bajara del grupo."</button>
      </div>
    `;
  } else if (step === 6) {
    phaseBadge.textContent = 'ACTO 7 • EL MOMENTO';
    speakerEl.textContent = 'CAMI';
    const talk = gameState.flags.day30BalconyTalk;
    if (talk === 'respect') {
      speechEl.textContent = 'Siempre voy a estar para vos, Fede. Qué lindo saber que volvimos a tener esta amistad tan genuina.';
      narrativeBox.textContent = 'Cami te da un abrazo cálido y sincero. Se respira tranquilidad y respeto mutuo bajo las estrellas.';
      controlsArea.innerHTML = `<button class="main-btn btn-continue" onclick="day30ChooseKissMoment('hug')">🤗 DEVOLVER EL ABRAZO Y VOLVER ADENTRO ▶</button>`;
    } else {
      speechEl.textContent = 'Fede... —se queda callada mirándote a los ojos, a dos pasos de vos—. No me mires así si no vas a hacer nada...';
      narrativeBox.textContent = 'El silencio de la terraza pesa más que toda la música de adentro. Cami está justo frente a vos, sonriendo nerviosa. Todo lo que construiste estos 30 días se juega en este segundo.';
      controlsArea.innerHTML = `
        <div class="day30-choices-list">
          <button class="day30-choice-btn tone-a" onclick="day30ChooseKissMoment('kiss')">💋 Acercarte despacio, correrle un mechón de pelo y besarla</button>
          <button class="day30-choice-btn tone-b" onclick="day30ChooseKissMoment('tease')">😉 Acercarte al oído: "Me guardo el resto para nuestra cita de esta semana"</button>
          <button class="day30-choice-btn tone-c" onclick="day30ChooseKissMoment('hug')">🤗 Darle un abrazo largo y decirle "Me alegra tanto haberte visto"</button>
        </div>
      `;
    }
  } else if (step === 7) {
    phaseBadge.textContent = 'ACTO 8 • EL BRINDIS';
    speakerEl.textContent = 'GONZA Y CAMI';
    let toastSpeech = '¡POR LOS DIEZ AÑOS DE LA PROMO 2016 Y PORQUE VOLVIERON TODOS! 🍻🔥';
    if (gameState.flags.day30KissOutcome === 'kiss') {
      toastSpeech = '¡POR LA PROMO 2016! —grita Gonza, mientras Cami te agarra la mano por debajo de la mesa y te sonríe cómplice—.';
    } else if (gameState.flags.day30KissOutcome === 'near_kiss') {
      toastSpeech = '¡POR EL REGRESO DE FEDE! —brindan todos, y Cami te susurra: "El sábado no te escapás" 😉.';
    } else if (gameState.flags.day30KissOutcome === 'rejected') {
      toastSpeech = '¡POR LA PROMO! —Cami choca su vaso con el tuyo con buena onda: "Paso a paso, Fede, sin apuro".';
    }
    speechEl.textContent = toastSpeech;
    narrativeBox.textContent = 'Todos levantan los vasos y alguien saca la foto del reencuentro. Antes de irse, Gonza avisa que el grupo de WhatsApp no se vuelve a morir nunca más.';
    controlsArea.innerHTML = `<button class="main-btn" onclick="day30FinishToast()">VOLVER A CASA (EPÍLOGO) ▶</button>`;
  } else {
    phaseBadge.textContent = 'ACTO 9 • EPÍLOGO';
    speakerEl.textContent = 'FEDE';
    const cleanRoom = gameState.roomState.roomCleanliness >= 2 && gameState.roomState.windowState === 'open';
    const kiss = gameState.flags.day30KissOutcome === 'kiss';
    const dateSet = ['kiss', 'near_kiss', 'tease'].includes(gameState.flags.day30KissOutcome);

    speechEl.textContent = kiss
      ? '📱 Cami: "Llegué a casa. Todavía me estoy riendo sola... ¿nos vemos esta semana? 💛"'
      : (cleanRoom
        ? 'Entro a mi cuarto ordenado, con aire limpio... qué locura pensar cómo estaba esto hace 30 días.'
        : 'Bueno... sobreviví al reencuentro. Mañana sin falta liquido estas cajas de pizza y ordeno esta cueva jajaja.');

    narrativeBox.textContent = `${cleanRoom ? 'Tu habitación está ordenada y ventilada, irreconocible frente al Día 1.' : 'Tu cuarto sigue recordándote que todavía quedan hábitos por pulir.'} ${dateSet ? 'Además, cerraste la noche con cita pendiente con Cami.' : 'El capítulo del reencuentro llega a su gran cierre.'}`;
    controlsArea.innerHTML = `<button class="main-btn btn-continue" onclick="showFinalResolution()">VER TU FINAL Y EVOLUCIÓN ★</button>`;
  }
}

function nextDay30Step(s) {
  if (actionLock) return;
  if (s === 2) {
    playDay30Transition('ACTO 3 • LA MESA', 'APARECE ALGUIEN DE QUINTO...', 2, 'impact', () => {
      triggerDay30StageAnim('d30-drama-shake', 650);
    });
  } else {
    playDay30Transition('REENCUENTRO 2016', 'SIGUIENTE ESCENA', s, 'whoosh');
  }
}

function day30ChooseEntrance(mode) {
  if (actionLock) return;
  gameState.flags.day30EntranceMode = mode;
  if (mode === 'bold' && (gameState.stats.confianza >= 38 || gameState.glowUp >= 55)) {
    gameState.stats.confianza = clampVal(gameState.stats.confianza + 3, 0, 100);
  } else if (mode === 'chill') {
    gameState.stats.social = clampVal(gameState.stats.social + 2, 0, 100);
  }
  const title = mode === 'bold' ? 'ENTRADA TRIUNFAL' : (mode === 'chill' ? 'ENTRANDO AL SALÓN' : 'POR EL COSTADO...');
  playDay30Transition('ACTO 2 • EL SALÓN', title, 1, mode === 'bold' ? 'success' : 'whoosh', () => {
    triggerDay30StageAnim('d30-walk-in', 1150);
    spawnActionFX('sparkles');
  });
}

function day30ChooseDrama(mode) {
  if (actionLock) return;
  gameState.flags.day30DramaOutcome = mode;
  let success = false;
  if (mode === 'sharp' && (gameState.stats.confianza >= 36 || gameState.stats.intelecto >= 30)) {
    success = true;
    gameState.stats.confianza = clampVal(gameState.stats.confianza + 4, 0, 100);
    gameState.relationships.marcos.affinity = clampVal(gameState.relationships.marcos.affinity + 6, -50, 100);
    gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 4, -50, 100);
    showInlineToast('🧠 Lo dejaste mudo con clase. Hasta Marcos asintió admirado.');
  } else if (mode === 'witty' && gameState.stats.social >= 34) {
    success = true;
    gameState.stats.social = clampVal(gameState.stats.social + 4, 0, 100);
    gameState.relationships.gonza.affinity = clampVal(gameState.relationships.gonza.affinity + 6, -50, 100);
    gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 4, -50, 100);
    showInlineToast('😂 Toda la mesa se estalló de risa y Santi quedó pintado.');
  } else if (mode === 'ignore') {
    success = true;
    gameState.stats.constancia = clampVal(gameState.stats.constancia + 3, 0, 100);
    showInlineToast('🧊 Cero drama. Seguiste en la tuya con tranquilidad.');
  } else {
    gameState.relationships.gonza.affinity = clampVal(gameState.relationships.gonza.affinity + 2, -50, 100);
    showInlineToast('😅 Te costó un poco el cruce, pero Gonza te respaldó al toque.');
  }
  gameState.flags.day30DramaSuccess = success;
  playDay30Transition(
    'ACTO 4 • CAMI',
    success ? 'RESPUESTA FIRME ✨' : 'ALGUIEN SE ACERCA...',
    3,
    success ? 'success' : 'whoosh',
    () => {
      if (!success) triggerDay30StageAnim('d30-drama-shake', 650);
    }
  );
}

function day30ChooseCamiGreeting(mode) {
  if (actionLock) return;
  gameState.flags.day30CamiGreeting = mode;
  if (mode === 'honest') {
    gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 6, -50, 100);
    gameState.relationships.cami.trust = clampVal(gameState.relationships.cami.trust + 6, 0, 100);
  } else if (mode === 'flirt') {
    gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 5, -50, 100);
    gameState.stats.confianza = clampVal(gameState.stats.confianza + 2, 0, 100);
  } else {
    gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 2, -50, 100);
    gameState.stats.social = clampVal(gameState.stats.social + 3, 0, 100);
  }
  playDay30Transition('ACTO 5 • EL GIRO', 'SUENA UNA LENTA DE 2016', 4, 'romantic');
}

function day30ChooseClimax(mode) {
  if (actionLock) return;
  gameState.flags.day30ClimaxChoice = mode;
  if (mode === 'balcony') {
    gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 4, -50, 100);
    playDay30Transition('ACTO 6 • TERRAZA', 'BAJO LAS LUCES DE LA NOCHE', 5, 'romantic', () => {
      triggerDay30StageAnim('d30-walk-in', 950);
    });
  } else if (mode === 'group') {
    gameState.flags.day30KissOutcome = 'group_night';
    gameState.relationships.gonza.affinity = clampVal(gameState.relationships.gonza.affinity + 6, -50, 100);
    gameState.relationships.lucas.affinity = clampVal(gameState.relationships.lucas.affinity + 6, -50, 100);
    gameState.stats.social = clampVal(gameState.stats.social + 4, 0, 100);
    playDay30Transition('ACTO 8 • EL BRINDIS', '¡FOTO DE LA PROMO 2016!', 7, 'shutter', () => {
      triggerCameraFlash();
      spawnActionFX('sparkles');
    });
  } else {
    gameState.flags.day30KissOutcome = 'missed_chance';
    playDay30Transition('ACTO 8 • EL BRINDIS', 'LA NOCHE SIGUE ADENTRO', 7, 'whoosh');
  }
}

function day30ChooseBalconyTalk(mode) {
  if (actionLock) return;
  gameState.flags.day30BalconyTalk = mode;
  if (mode === 'confess') {
    gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 6, -50, 100);
    gameState.relationships.cami.trust = clampVal(gameState.relationships.cami.trust + 5, 0, 100);
  } else if (mode === 'laugh') {
    gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 4, -50, 100);
  } else {
    gameState.relationships.cami.trust = clampVal(gameState.relationships.cami.trust + 6, 0, 100);
  }
  playDay30Transition(
    'ACTO 7 • EL MOMENTO',
    mode === 'respect' ? 'CARIÑO SINCERO' : 'A UN PASO DE DISTANCIA...',
    6,
    mode === 'respect' ? 'whoosh' : 'romantic'
  );
}

function day30ChooseKissMoment(choice) {
  if (actionLock) return;
  actionLock = true;
  const chem = getDay30CamiChemistry(gameState);
  const speakerEl = document.getElementById('speaker-name');
  const speechEl = document.getElementById('speech-text');
  const controlsArea = document.getElementById('ep-controls-area');
  let outcomeTag = 'VOLVIENDO ADENTRO';

  if (choice === 'kiss') {
    if (chem >= 64) {
      gameState.flags.day30KissOutcome = 'kiss';
      gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 12, -50, 100);
      gameState.relationships.cami.trust = clampVal(gameState.relationships.cami.trust + 8, 0, 100);
      gameState.stats.confianza = clampVal(gameState.stats.confianza + 6, 0, 100);
      AudioFX.romantic();
      triggerDay30StageAnim('d30-kiss-anim', 2250);
      spawnRomanticFX(['💋', '💖', '✨']);
      speakerEl.textContent = 'CAMI';
      speechEl.textContent = '“Diez años tarde, Fede... pero valió cada día.” 💋';
      outcomeTag = '💋 PRIMER BESO';
      showInlineToast('💋 ¡BESO LOGRADO! Cami te correspondió bajo las luces de la terraza.');
    } else if (chem >= 48) {
      gameState.flags.day30KissOutcome = 'near_kiss';
      gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 6, -50, 100);
      AudioFX.whatsapp();
      triggerDay30StageAnim('d30-near-kiss-anim', 2150);
      spawnRomanticFX(['⚡', '💛', '✨']);
      speakerEl.textContent = 'CAMI';
      speechEl.textContent = '“Pará, caradura jajaja... el sábado salimos solos y seguimos ahí.” 😉';
      outcomeTag = '⚡ CASI BESO';
      showInlineToast('⚡ ¡Casi beso! Cami se rió nerviosa y te confirmó cita para esta semana.');
    } else {
      gameState.flags.day30KissOutcome = 'rejected';
      gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity - 2, -50, 100);
      AudioFX.impact();
      triggerDay30StageAnim('d30-reject-anim', 1950);
      speakerEl.textContent = 'CAMI';
      speechEl.textContent = '“Fede, pará... me alegra un montón verte, pero vamos más despacio, ¿sí?”';
      outcomeTag = '😅 PASO A PASO';
      showInlineToast('😬 Cami te frenó con cariño: faltó química o cuidado personal previo.');
    }
  } else if (choice === 'tease') {
    if (chem >= 46) {
      gameState.flags.day30KissOutcome = 'tease';
      gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 8, -50, 100);
      AudioFX.romantic();
      triggerDay30StageAnim('d30-near-kiss-anim', 2150);
      spawnRomanticFX(['😉', '💖', '✨']);
      speakerEl.textContent = 'CAMI';
      speechEl.textContent = '“Qué seguro estás ahora, eh... trato hecho.” 😉';
      outcomeTag = '😉 CITA CONFIRMADA';
      showInlineToast('😉 Cami sonrió mordiendo el anzuelo: ¡cita confirmada!');
    } else {
      gameState.flags.day30KissOutcome = 'hug';
      gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 3, -50, 100);
      AudioFX.success();
      triggerDay30StageAnim('d30-hug-anim', 2050);
      spawnRomanticFX(['🤗', '💛']);
      speakerEl.textContent = 'CAMI';
      speechEl.textContent = '“Sos un personaje, Fede... vení acá.”';
    }
  } else {
    gameState.flags.day30KissOutcome = 'hug';
    gameState.relationships.cami.affinity = clampVal(gameState.relationships.cami.affinity + 4, -50, 100);
    gameState.relationships.cami.trust = clampVal(gameState.relationships.cami.trust + 6, 0, 100);
    AudioFX.success();
    triggerDay30StageAnim('d30-hug-anim', 2050);
    spawnRomanticFX(['🤗', '💛', '✨']);
    speakerEl.textContent = 'CAMI';
    speechEl.textContent = '“Qué bien me hace verte así, Fede. Gracias por venir.”';
  }

  controlsArea.innerHTML = `<div style="text-align:center; font-weight:900; font-size:12px; color:#be185d; padding:12px;">✨ Viviendo el momento...</div>`;
  saveGame();

  setTimeout(() => {
    actionLock = false;
    playDay30Transition('ACTO 8 • EL BRINDIS', outcomeTag, 7, 'shutter', () => {
      triggerCameraFlash();
      spawnActionFX('sparkles');
    });
  }, 2250);
}

function day30FinishToast() {
  if (actionLock) return;
  const kiss = gameState.flags.day30KissOutcome === 'kiss';
  playDay30Transition('ACTO 9 • EPÍLOGO', 'DE VUELTA EN CASA', 8, kiss ? 'whatsapp' : 'whoosh');
}

function showFinalResolution() {
  AudioFX.success();
  const g = gameState.glowUp;
  const s = gameState.stats;
  const p = gameState.physique;
  const camiAff = gameState.relationships.cami.affinity;
  const archetype = deriveBodyArchetype(p);
  const kissOutcome = gameState.flags.day30KissOutcome || 'group_night';
  const cleanRoom = gameState.roomState.roomCleanliness >= 2 && gameState.roomState.windowState === 'open';
  const stained = gameState.appearance.clothingState === 'stained_tee';

  let badge = '';
  let title = '';
  let story = '';
  let endingId = '';

  if (kissOutcome === 'kiss' && g >= 74 && s.confianza >= 45) {
    endingId = 'legend_romance';
    badge = '👑 FINAL DORADO • LEYENDA Y BESO';
    title = 'EL REGRESO DEL REY DE LA PROMO';
    story = `Entraste por la puerta como alguien completamente distinto al Fede del Día 1 (${g}% Glow Up, físico ${archetype.toUpperCase()}).\n\nFrente a la banda dejaste claro quién sos hoy, y allá afuera en la terraza, bajo las luces de la noche, Cami y vos cerraron diez años de espera con un beso inolvidable. Ya quedaron en salir esta semana.`;
  } else if (kissOutcome === 'kiss') {
    endingId = 'romance_kiss';
    badge = '💋 FINAL ROMANCE • BESO EN LA TERRAZA';
    title = 'DIEZ AÑOS DESPUÉS, ERA HOY';
    story = `Capaz no obsesionaste cada número, pero hiciste lo más difícil: fuiste auténtico, te animaste a salir de tu encierro y no te achicaste cuando importaba.\n\nEse beso en la terraza con Cami cambió por completo el tono de lo que viene después del Día 30.`;
  } else if (stained || (g < 35 && gameState.roomState.fliesLevel >= 3)) {
    endingId = 'comedy_chaos';
    badge = '🍕 FINAL CÓMICO • CAOS AUTÉNTICO';
    title = 'CAÍ CON LA REMERA MANCHADA';
    story = `Llegaste al reencuentro con ${g}% de Glow Up${stained ? ' y la mismísima remera manchada del Día 1' : ''}. Lejos de ocultarte, te reíste de vos mismo y Gonza te abrazó como si nada hubiera cambiado.\n\nNo fue la transformación de película... ¡pero saliste de la cueva y ahora empieza tu revancha!`;
  } else if (p.muscleMass >= 44 && p.strength >= 46 && (hasCoachFriendPerk(gameState) || hasLucasFriendPerk(gameState))) {
    endingId = 'titan_gym';
    badge = '💪 FINAL TITAN • HIERRO Y PULMÓN';
    title = 'MEMORIA MUSCULAR ACTIVADA';
    story = `Con ${p.muscleMass} de músculo, ${p.strength} de fuerza y ${p.endurance} de resistencia, el impacto físico al cruzar el salón fue inmediato. Lucas, Nico y Gonza ya te están armando desafío nuevo para el mes que viene.`;
  } else if (s.intelecto >= 32 && gameState.money >= 220 && s.constancia >= 36) {
    endingId = 'strategist';
    badge = '🧠 FINAL ESTRATEGA • PROYECTO PROPIO';
    title = 'DE LA CUEVA AL MUNDO REAL';
    story = `Sin hacer ruido, ordenaste tus finanzas ($${gameState.money} en el bolsillo), estudiaste, trabajaste y fuiste constante. Llegaste sereno, con proyectos reales que contar y el respeto silencioso de toda la Promo.`;
  } else if (gameState.relationships.cami.suspicion >= 2 && !gameState.flags.camiRecognizedEarly && !gameState.flags.postedPhoto && g >= 52) {
    endingId = 'ghost_mystery';
    badge = '🕵️ FINAL MISTERIOSO • MODO NINJA';
    title = 'EL FANTASMA DE LA PROMO';
    story = `Escapaste del gimnasio, esquivaste selfies durante treinta días y apareciste irreconocible la noche del reencuentro. Cami y los chicos todavía no pueden creer el nivel de suspenso que mantuviste todo el mes.`;
  } else if (g >= 60 && (hasBarberFriendPerk(gameState) || s.estilo >= 45)) {
    endingId = 'style_king';
    badge = '💈 FINAL BARRIO & ESTILO • FACHÓN';
    title = 'PURO ESTILO Y PRESENCIA';
    story = `Entre los consejos de Don Tito, la ropa limpia y tu nueva postura, pasaste de estar apagado a ser de los más prolijos de la noche. ${kissOutcome === 'near_kiss' || kissOutcome === 'tease' ? 'Además dejaste una cita pendiente con Cami para esta semana.' : ''}`;
  } else {
    endingId = 'honest_start';
    badge = '🌱 FINAL HUMANO • KILÓMETRO CERO';
    title = 'EL PRIMER PASO REAL';
    story = `Con ${g}% de Glow Up, quizá esta no sea todavía tu versión definitiva... pero ya no sos el Fede encerrado a oscuras del Día 1. Hiciste amigos, diste la cara y dejaste la base lista para todo lo que viene.`;
  }

  gameState.flags.endingId = endingId;
  saveGame();

  const camiStatusMap = {
    kiss: '💋 Primer beso con Cami + cita esta semana',
    near_kiss: '⚡ Casi beso en la terraza + cita el sábado',
    tease: '😉 Cita pendiente con Cami esta semana',
    hug: '🤗 Vínculo cálido y sincero con Cami',
    rejected: '😅 Cami pidió ir más despacio',
    group_night: '🍻 Noche centrada en los amigos',
    missed_chance: '😶 Te quedaste con ganas de hablarle más'
  };

  const stamps = [];
  if (kissOutcome === 'kiss') stamps.push('💋 Beso en la terraza');
  if (cleanRoom) stamps.push('🏠 Cuarto sin moscas');
  if (hasBarberFriendPerk(gameState)) stamps.push('✂️ VIP de Don Tito');
  if (hasCoachFriendPerk(gameState)) stamps.push('🏋️ Socio de Nico');
  if (hasLucasFriendPerk(gameState)) stamps.push('🏃 Compañero de Lucas');
  if (hasGonzaFriendPerk(gameState)) stamps.push('☕ Café con Gonza');
  if (gameState.flags.postedPhoto) stamps.push('📸 Activo en Insta2016');
  else if ((gameState.socialPosts || []).length >= 1) stamps.push('✍️ Frases en Insta2016');
  if (!gameState.flags.postedPhoto && !gameState.flags.camiRecognizedEarly) stamps.push('🕶️ Misterioso');
  if (gameState.relationships.cami.suspicion >= 2 && !gameState.flags.camiRecognizedEarly) stamps.push('🕵️ Ninja del Gym');
  if (gameState.money >= 250) stamps.push('💼 Ahorrista');
  if (stained) stamps.push('👕 Remera legendaria');
  if (!stamps.length) stamps.push('🌱 Sobreviviente del Mes');

  document.getElementById('ending-badge').textContent = badge;
  document.getElementById('ending-title').textContent = title;
  document.getElementById('ending-cami-badge').textContent = camiStatusMap[kissOutcome] || '🎓 Noche de Promo 2016';
  document.getElementById('ending-story').textContent = story;
  document.getElementById('end-glow').textContent = `${g}%`;
  document.getElementById('end-mus').textContent = p.muscleMass;
  document.getElementById('end-cami').textContent = camiAff;
  document.getElementById('ending-before-svg').innerHTML = renderFedeSVG(INITIAL_APPEARANCE, 'idle', INITIAL_PHYSIQUE);
  document.getElementById('ending-fede-svg').innerHTML = renderFedeSVG(gameState.appearance, kissOutcome === 'kiss' ? 'happy' : 'confident', gameState.physique);
  document.getElementById('ending-badges-row').innerHTML = stamps.map(st => `<span class="ending-stamp-pill">${st}</span>`).join('');
  document.getElementById('ending-screen').classList.add('active');
}


function playDay1IntroSequence() {
  playInteractiveWhatsApp({
    title: 'PROMO 2016 🔥🍻',
    sub: 'Gonza, Lucas, Cami y 14 más',
    initialMessages: [
      { sender: 'Gonza', text: '¡GENTE! ¡Confirmado el asado y reencuentro de la Promo 2016! 🍻🔥' },
      { sender: 'Lucas', text: '¿En serio?! ¿Cuándo es?' },
      { sender: 'Gonza', text: 'En 30 DÍAS EXACTOS. ¡Nadie puede faltar!' },
      { sender: 'Lucas', text: '¿Se acuerdan cuando Fede nos armaba las rutinas y no faltaba nunca al gym?' },
      { sender: 'Gonza', text: 'Sí, esa disciplina no se borra, hermano. La memoria muscular sigue ahí 💪' },
      { sender: 'Cami', text: '¡Qué emoción! Yo voy seguro 😍 ¿Alguien sabe si va Fede?', highlight: true }
    ],
    options: [
      {
        label: '😂 Humor: "Si hay asado gratis y no hay que correr maratón, capaz aparezco..."',
        onSelect(appendMsg, showContinue) {
          gameState.flags.day1GroupReply = 'humor';
          gameState.stats.social = clampVal(gameState.stats.social + 3, 0, 100);
          appendMsg({ sender: 'Vos (Fede)', text: 'Si hay asado gratis y no hay que correr una maratón, capaz aparezco...', me: true });
          setTimeout(() => appendMsg({ sender: 'Gonza', text: 'Jajaja este hdp, ¡obvio que vas! Ya te anoté en la lista 🔥' }), 550);
          setTimeout(() => {
            appendMsg({ sender: 'Cami', text: '¡Genial Fede! Nos vemos en 30 días 😄' });
            addNPCMemory('cami', 'Confirmó entre chistes en el grupo que va al reencuentro.', gameState);
            saveGame();
            showContinue();
          }, 1150);
        }
      },
      {
        label: '😎 Serio: "Voy. Nos vemos en 30 días, gente."',
        onSelect(appendMsg, showContinue) {
          gameState.flags.day1GroupReply = 'serious';
          gameState.stats.confianza = clampVal(gameState.stats.confianza + 3, 0, 100);
          appendMsg({ sender: 'Vos (Fede)', text: 'Voy. Nos vemos en 30 días, gente.', me: true });
          setTimeout(() => appendMsg({ sender: 'Gonza', text: '¡ASÍ SE HABLA, HERMANO! Sin vueltas 💪' }), 550);
          setTimeout(() => {
            appendMsg({ sender: 'Cami', text: '¡Qué bueno saber de vos, Fede! Allá te vemos 🙌' });
            addNPCMemory('cami', 'Confirmó serio y directo en el chat grupal.', gameState);
            saveGame();
            showContinue();
          }, 1150);
        }
      },
      {
        label: '🙅 Negarse (NO ir): "Paso chicos, ando tapado y cero ganas de salir..."',
        onSelect(appendMsg, showContinue, renderOptions) {
          gameState.flags.day1GroupReply = 'forced_yes';
          appendMsg({ sender: 'Vos (Fede)', text: 'Paso chicos, ando re tapado y la verdad cero ganas de salir...', me: true });
          setTimeout(() => appendMsg({ sender: 'Gonza', text: 'NI EN PEDO. Tenés 30 días para acomodarte, no acepto un no 😤' }), 550);
          setTimeout(() => appendMsg({ sender: 'Lucas', text: 'Dale Fede, no seas cueva, hace años no nos juntamos todos.' }), 1100);
          setTimeout(() => {
            appendMsg({ sender: 'Cami', text: 'Dale Fede porfa 🥺 no es lo mismo si faltás vos.', highlight: true });
            renderOptions([
              {
                label: '🙃 Rendirse: "Bueno, está bien... ¡VOY! Me obligaron jajaja"',
                onSelect(appendMsg2, showContinue2) {
                  appendMsg2({ sender: 'Vos (Fede)', text: 'Bueno, está bien... ¡VOY! Qué pesados que son jajaja', me: true });
                  addNPCMemory('gonza', 'Quiso bajarse del asado pero lo obligaron entre todos a ir.', gameState);
                  addNPCMemory('cami', 'Lo convencieron entre todos de ir al reencuentro.', gameState);
                  saveGame();
                  setTimeout(() => {
                    appendMsg2({ sender: 'Gonza', text: '¡ESO!! Anotado en la lista oficial 🔥🍻' });
                    showContinue2();
                  }, 550);
                }
              }
            ]);
          }, 1700);
        }
      },
      {
        label: '👀 Misterioso: "Capaz caigo de sorpresa... o mando a mi doble."',
        onSelect(appendMsg, showContinue) {
          gameState.flags.day1GroupReply = 'mystery';
          gameState.relationships.cami.suspicion += 1;
          appendMsg({ sender: 'Vos (Fede)', text: 'Capaz caigo de sorpresa... o mando a mi doble 👀', me: true });
          setTimeout(() => appendMsg({ sender: 'Lucas', text: 'Jajaja misterioso como siempre. ¡Te esperamos igual!' }), 550);
          setTimeout(() => {
            appendMsg({ sender: 'Cami', text: '¡Más te vale ir vos en persona, Fede! 😄' });
            addNPCMemory('cami', 'Dejó una respuesta misteriosa sobre ir al asado.', gameState);
            saveGame();
            showContinue();
          }, 1150);
        }
      }
    ]
  }, () => {
    const black = document.getElementById('blackout-cinematic');
    document.getElementById('blackout-text').textContent = 'NO PUEDE SER.';
    document.getElementById('blackout-sub').textContent = '30 días para el reencuentro. Y Cami preguntó por vos.';
    black.classList.add('active');
    AudioFX.impact();

    setTimeout(() => {
      black.classList.remove('active');
      const stage = document.getElementById('stage-area');
      stage.classList.add('cam-zoom-face');
      setTimeout(() => {
        stage.classList.remove('cam-zoom-face');
        gameState.seenCinematics.day1 = true;
        saveGame();
        renderGame();
      }, 950);
    }, 1500);
  });
}
