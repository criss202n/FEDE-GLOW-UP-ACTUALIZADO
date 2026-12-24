/* ============================================================================
   PRIVADOS V6.4 — MOTOR ÚNICO 100% LIVE (ARCOS ENFOCADOS + INICIATIVA REAL)
   - Enfoque directo en el Glow Up secreto rumbo al Día 30, la conexión con Cami
     y las reacciones reales de los amigos cuando notan el cambio de Fede.
   - Si un NPC te escribe primero: solo manda el saludo inicial en segundo plano
     y espera a que abras el chat para activar el LIVE real.
   - Actualización incremental del DOM (cero reloads / cero scroll desde arriba).
   ============================================================================ */

const PRIVATE_LIVE_ARCS = Object.assign({},
  PRIVADOS_ARCS_CAMI,
  PRIVADOS_ARCS_GONZA,
  PRIVADOS_ARCS_LUCAS,
  PRIVADOS_ARCS_MARCOS,
  PRIVADOS_ARCS_TITO,
  PRIVADOS_ARCS_COACH,
  typeof PRIVADOS_ARCS_MAMA !== 'undefined' ? PRIVADOS_ARCS_MAMA : {},
  typeof PRIVADOS_ARCS_PAPA !== 'undefined' ? PRIVADOS_ARCS_PAPA : {}
);

const VOICE_NOTE_TRANSCRIPTS = {
  ga01_v1: '“Che Fede, saliendo de la cancha te mando esto: en serio me alegra que hayas aparecido, boludo. Acá todos preguntaban por vos.”'
};

// Índice id → contenido
const PRIVATE_LIVE_BY_ID = {};
Object.values(PRIVATE_LIVE_ARCS).forEach(arc => {
  const idx = {};
  (arc.greeting || []).forEach(m => { idx[m.id] = { k: 'msg', m }; });
  (arc.context || []).forEach(m => { idx[m.id] = { k: 'msg', m }; });
  (arc.core || []).forEach(step => {
    if (step.type === 'intervention') idx[step.id] = { k: 'int', m: step };
    else if (step.type === 'reactions') {
      idx[`rx:${step.for}`] = { k: 'rx', m: step };
      Object.values(step).forEach(v => {
        if (Array.isArray(v)) v.forEach(m => { idx[m.id] = { k: 'msg', m }; });
      });
    } else {
      idx[step.id] = { k: 'msg', m: step };
    }
  });
  (arc.close || []).forEach(m => { idx[m.id] = { k: 'msg', m }; });
  (arc.closeAfterIgnore || []).forEach(m => { idx[m.id] = { k: 'msg', m }; });
  arc.__idx = idx;
  PRIVATE_LIVE_BY_ID[arc.id] = arc;
});

const NPC_PRIVATE_PARAMS = {
  cami: { patience: 0.62 }, gonza: { patience: 0.70 }, lucas: { patience: 0.90 },
  marcos: { patience: 0.60 }, barbero: { patience: 0.95 }, coach: { patience: 0.75 },
  mama: { patience: 0.88 }, papa: { patience: 0.60 }
};

const NPC_PRIVATE_SCHEDULES = {
  cami: [450, 1410], gonza: [540, 1500], lucas: [600, 1470],
  marcos: [390, 1350], barbero: [420, 1230], coach: [360, 1290],
  mama: [420, 1380], papa: [450, 1350]
};

const FEDE_BYE_BANK_PRIVATE = [
  'me voy a entrenar, después te escribo',
  'ahora vuelvo, quedé a mil',
  'me llama la vida, hablamos en un rato',
  'che, me tengo que ir. Después seguimos'
];
const NPC_BYE_REPLIES = {
  cami: 'dale, después hablamos.',
  gonza: 'vamo vamoo, rompete en el gym, después me contás 💪',
  lucas: 'tranqui, nos hablamos. un abrazo',
  marcos: 'bueno dale. cuando podás, lo que hablamos.',
  barbero: 'andá tranqui, m’hijo. después seguimos',
  coach: 'perfecto. descansá, mañana cuento con vos.',
  mama: 'andá tranquilo, hijo. acordate de comer bien.',
  papa: 'bien. cumplí y después hablamos.'
};
const PRIVATE_FOLLOWUP_LINES = {
  cami: 'che, colgaste la charla… bueno, cuando quieras.',
  gonza: 'fede... me dejaste en visto como en el 2015, NO PUEDE SER jajaja',
  lucas: 'tranquilo, cuando puedas me contestás. acá sigo',
  marcos: 'fede, cuando veas esto avisame, es corto.',
  barbero: 'pibe, quedamos en que hablábamos... ¿todo en orden?',
  coach: 'Fede. Me dejaste el mensaje visto. Mañana espero respuesta.',
  mama: 'Fede, no me dejes en visto que me preocupo.',
  papa: 'Te escribí, hijo. Cuando tengas tiempo respondeme.'
};

/* ============================================================================
   ESTADO Y SINCRONIZACIÓN
   ============================================================================ */
let privateDripTimers = {};
let privatePatienceTimers = {};

function ensurePrivateLiveState() {
  const st = gameState.whatsappState;
  if (!st.privateLive || typeof st.privateLive !== 'object') st.privateLive = {};
  if (!st.privateFedeLive || typeof st.privateFedeLive !== 'object') st.privateFedeLive = {};
  if (!st.queuedFedeReplies || typeof st.queuedFedeReplies !== 'object') st.queuedFedeReplies = {};
  if (!Array.isArray(st.usedPrivateArcs)) st.usedPrivateArcs = [];
  if (!Array.isArray(st.privateNudges)) st.privateNudges = [];
  if (!st.privateStartCooldown || typeof st.privateStartCooldown !== 'object') st.privateStartCooldown = { day: 0, minute: 0 };
  if (typeof st.soundOn !== 'boolean') st.soundOn = true;
  if (!st.privateClosedCooldown || typeof st.privateClosedCooldown !== 'object') st.privateClosedCooldown = {};
  if (!st.waPlans || typeof st.waPlans !== 'object') st.waPlans = {};
  if (!st.waBoosts || typeof st.waBoosts !== 'object') st.waBoosts = {};
  Object.keys(st.privateLive).forEach(npcId => {
    const live = st.privateLive[npcId];
    if (!live || !PRIVATE_LIVE_BY_ID[live.arcId]) { delete st.privateLive[npcId]; return; }
    if (!Array.isArray(live.queue)) live.queue = [];
    live.dripTimer = null;
  });
  // Si papa_arc_01 ya se vio antes de que existiera el registro de transferencias en Home Banking, permitir que salga una vez más con su comprobante
  if (!gameState.flags) gameState.flags = {};
  const hasPapaTransferTx = (gameState.transactions || []).some(t => t.type === 'transfer' && /Papá/i.test(String(t.description || '')));
  if (st.usedPrivateArcs.includes('papa_arc_01') && !hasPapaTransferTx && !gameState.flags.papaArc01ReplayGranted && !st.privateLive.papa) {
    gameState.flags.papaArc01ReplayGranted = true;
    st.usedPrivateArcs = st.usedPrivateArcs.filter(id => id !== 'papa_arc_01');
    setTimeout(() => {
      if (typeof beginPrivateLiveArc === 'function' && gameState?.whatsappState && !gameState.whatsappState.privateLive?.papa) {
        beginPrivateLiveArc('papa', 'papa_arc_01', { initiatedBy: 'npc', awaitingOpen: true });
      }
    }, 900);
  }
}

function applyWhatsAppConsequences(spec = {}, npcId = '') {
  ensurePrivateLiveState();
  const st = gameState.whatsappState;
  const parts = [];
  const STAT_LABELS = {
    confianza: 'Confianza',
    social: 'Social',
    estilo: 'Estilo',
    constancia: 'Constancia',
    intelecto: 'Intelecto',
    higiene: 'Higiene'
  };

  if (spec.stats) {
    Object.entries(spec.stats).forEach(([k, delta]) => {
      if (!delta || gameState.stats[k] === undefined) return;
      gameState.stats[k] = clampVal((gameState.stats[k] || 0) + delta, 0, 100);
      parts.push(`${delta > 0 ? '+' : ''}${delta} ${STAT_LABELS[k] || k}`);
    });
  }

  if (spec.energy) {
    const maxE = typeof getMaxEnergy === 'function' ? getMaxEnergy(gameState) : 100;
    gameState.energy = clampVal((gameState.energy || 0) + spec.energy, 0, maxE);
    parts.push(`${spec.energy > 0 ? '+' : ''}${spec.energy} Energía`);
  }

  if (spec.glowUp) {
    gameState.glowUp = clampVal((gameState.glowUp || 0) + spec.glowUp, 0, 100);
    parts.push(`${spec.glowUp > 0 ? '+' : ''}${spec.glowUp} Glow Up`);
  }

  if (spec.endurance && gameState.physique) {
    gameState.physique.endurance = clampVal((gameState.physique.endurance || 0) + spec.endurance, 0, 100);
    parts.push(`+${spec.endurance} Resistencia`);
  }

  if (spec.money) {
    gameState.money = Math.max(0, (gameState.money || 0) + spec.money);
    const senderLabel = (spec.npcId || npcId)
      ? (typeof getSocialNpcName === 'function' ? getSocialNpcName(spec.npcId || npcId) : (spec.npcId || npcId))
      : 'Contacto';
    const desc = spec.money > 0
      ? `Transferencia de: ${senderLabel}`
      : `Gasto (${senderLabel})`;
    if (typeof recordFinancialTransaction === 'function') {
      recordFinancialTransaction(desc, spec.money, spec.money > 0 ? 'transfer' : 'other');
    }
    if (spec.money > 0) {
      parts.push(`💸 Transferencia de: ${senderLabel} (+$${spec.money})`);
      if (typeof pushPhoneNotification === 'function') {
        pushPhoneNotification({
          app: 'bank',
          kind: 'bank',
          id: 'transfer',
          icon: '💸',
          title: `Transferencia de: ${senderLabel}`,
          body: `+$${spec.money} acreditados en tu Home Banking.`,
          time: typeof formatClock === 'function' ? formatClock() : ''
        });
      }
    } else {
      parts.push(`${spec.money}$`);
    }
  }

  if (spec.foodStock) {
    if (!gameState.foodStock) gameState.foodStock = { ingredients: 0, snacks: 0 };
    if (spec.foodStock.ingredients) {
      gameState.foodStock.ingredients = Math.max(0, (gameState.foodStock.ingredients || 0) + spec.foodStock.ingredients);
      parts.push(`+${spec.foodStock.ingredients} ingrediente${spec.foodStock.ingredients === 1 ? '' : 's'}`);
    }
    if (spec.foodStock.snacks) {
      gameState.foodStock.snacks = Math.max(0, (gameState.foodStock.snacks || 0) + spec.foodStock.snacks);
      parts.push(`+${spec.foodStock.snacks} snack${spec.foodStock.snacks === 1 ? '' : 's'}`);
    }
  }

  const targetNpc = spec.npcId || npcId;
  if (targetNpc && gameState.relationships?.[targetNpc]) {
    const rel = gameState.relationships[targetNpc];
    const npcName = typeof getSocialNpcName === 'function' ? getSocialNpcName(targetNpc) : targetNpc;
    if (spec.affinity) {
      rel.affinity = clampVal((rel.affinity || 0) + spec.affinity, -50, 100);
      parts.push(`${spec.affinity > 0 ? '+' : ''}${spec.affinity} Afinidad (${npcName})`);
    }
    if (spec.trust) {
      rel.trust = clampVal((rel.trust || 0) + spec.trust, 0, 100);
      parts.push(`${spec.trust > 0 ? '+' : ''}${spec.trust} Vínculo (${npcName})`);
    }
    if (spec.suspicion) {
      rel.suspicion = clampVal((rel.suspicion || 0) + spec.suspicion, 0, 20);
      if (spec.suspicion > 0) parts.push(`+${spec.suspicion} Sospecha`);
      else parts.push(`${spec.suspicion} Sospecha`);
    }
  }

  if (spec.camiAffinity) {
    gameState.relationshipState.camiAffinity = (gameState.relationshipState.camiAffinity || 0) + spec.camiAffinity;
    if (spec.camiAffinity > 0) parts.push(`+${spec.camiAffinity} Química Cami`);
  }

  if (spec.flags) {
    Object.assign(gameState.flags, spec.flags);
  }

  if (spec.plan) {
    st.waPlans[spec.plan.id] = {
      id: spec.plan.id,
      npcId: targetNpc,
      label: spec.plan.label,
      location: spec.plan.location || '',
      day: gameState.day
    };
    parts.push(spec.plan.tag || spec.plan.label);
  }

  if (spec.boost) {
    if (spec.boost.key === 'freelanceBonus') {
      st.waBoosts.freelanceBonus = Math.max(st.waBoosts.freelanceBonus || 0, spec.boost.val || 20);
    } else {
      st.waBoosts[spec.boost.key] = spec.boost.val !== undefined ? spec.boost.val : true;
    }
    if (spec.boost.tag) parts.push(spec.boost.tag);
  }

  if (spec.customTag) parts.push(spec.customTag);
  if (typeof checkAndApplyMilestones === 'function') checkAndApplyMilestones();
  return parts.join(' · ');
}

function getActiveWhatsAppPlansAndBoosts() {
  ensurePrivateLiveState();
  const st = gameState.whatsappState;
  const items = [];
  Object.values(st.waPlans || {}).forEach(plan => {
    if (plan && plan.label) items.push({ kind: 'plan', id: plan.id, label: plan.label });
  });
  if (st.waBoosts?.gymPower) items.push({ kind: 'boost', id: 'gymPower', label: '🏋️ Rutina de Nico activa (-3⚡ y +2 Fuerza/Músculo en Gym)' });
  if (st.waBoosts?.barberPromo) items.push({ kind: 'boost', id: 'barberPromo', label: '💈 Precio amigo de Don Tito ($20 tu próximo corte)' });
  if ((st.waBoosts?.freelanceBonus || 0) > 0) items.push({ kind: 'boost', id: 'freelanceBonus', label: `💻 Dato de Marcos (+$${st.waBoosts.freelanceBonus} en próximo trabajo PC)` });
  if (st.waBoosts?.freeCoffee) items.push({ kind: 'boost', id: 'freeCoffee', label: '☕ Café invitado por Gonza en la Cafetería' });
  return items;
}

function isPrivateChatInCooldown(npcId) {
  ensurePrivateLiveState();
  const cd = gameState.whatsappState.privateClosedCooldown?.[npcId];
  if (!cd) return null;
  const currentSlot = getTimeSlotIndex();
  if (cd.day !== gameState.day || cd.slot !== currentSlot) {
    delete gameState.whatsappState.privateClosedCooldown[npcId];
    return null;
  }
  return cd;
}

function sendFedeFinalBye(npcId) {
  ensurePrivateLiveState();
  const st = gameState.whatsappState;
  const thread = ensurePrivateThread(npcId);
  const minute = Math.max(getClockMinutes(), (thread.messages[thread.messages.length - 1]?.timestampMinutes || 0) + 1);
  const byeOptions = ['¡Dale, hablamos luego! 👋', '¡Nos vemos, un abrazo! 👋', 'Dale, ¡cuidate! Hablamos más tarde.'];
  const byeText = pickFreshBankText(byeOptions, `final-bye:${npcId}:${gameState.day}:${getTimeSlotIndex()}`);
  appendWhatsAppMessage(thread, {
    sender: 'Vos (Fede)', text: byeText, me: true, readByNpc: true, family: 'social', timestampMinutes: minute
  });
  registerUsedReply(byeText);
  waOutgoingSound();
  st.privateClosedCooldown[npcId] = { day: gameState.day, slot: getTimeSlotIndex(), awaitingFedeBye: false };
  saveGame();
  refreshPrivateUI(npcId, true);
}

function ensurePrivateThread(npcId) {
  ensureSocialState();
  ensurePrivateLiveState();
  let thread = gameState.whatsappState.privateChats[npcId];
  if (!thread) {
    thread = gameState.whatsappState.privateChats[npcId] = { messages: [], turnCount: 0, recentArcIds: [] };
  }
  if (!Array.isArray(thread.messages)) thread.messages = [];
  // Migrar hilos viejos congelados en v3
  if (thread.status === 'pending_followup') thread.status = 'idle';
  thread.messages.forEach(m => {
    if (m.requiresReply && !m.replied && !m.liveInterventionId && !m.storyChatDay) {
      m.replied = true;
      m.seen = true;
    }
  });
  return thread;
}

function waIncomingSound() {
  ensurePrivateLiveState();
  if (gameState.whatsappState.soundOn && typeof AudioFX !== 'undefined') AudioFX.whatsapp();
}
function waOutgoingSound() {
  ensurePrivateLiveState();
  if (gameState.whatsappState.soundOn && typeof AudioFX !== 'undefined' && AudioFX.send) AudioFX.send();
}
function toggleWaSound() {
  ensurePrivateLiveState();
  gameState.whatsappState.soundOn = !gameState.whatsappState.soundOn;
  saveGame();
  if (typeof updateHUD === 'function') updateHUD();
  renderPhoneApp('whatsapp');
}

function refreshPrivateUI(npcId, forceScroll = false) {
  if (typeof updateHUD === 'function') updateHUD();
  if (isWhatsAppConversationOpen('private', npcId) && typeof syncWhatsAppLiveView === 'function') {
    syncWhatsAppLiveView('private', npcId, forceScroll);
  } else if (activePhoneApp === 'whatsapp' && activeWhatsAppConversation?.kind === 'inbox') {
    renderPhoneApp('whatsapp');
  }
}

/* ============================================================================
   REQUISITOS, HORARIOS Y SELECCIÓN DE ARCOS
   ============================================================================ */
function parseHourToMinutes(hour) {
  const [h, m] = String(hour).split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function arcInTimeWindow(arc, minutes = getClockMinutes()) {
  if (!Array.isArray(arc.timeWindow) || arc.timeWindow.length !== 2) return true;
  const start = parseHourToMinutes(arc.timeWindow[0]);
  const end = parseHourToMinutes(arc.timeWindow[1]);
  if (start <= end) return minutes >= start && minutes <= end;
  return minutes >= start || minutes <= end;
}

function isNpcAwakeNow(npcId, minutes = getClockMinutes()) {
  const sched = NPC_PRIVATE_SCHEDULES[npcId];
  if (!sched) return true;
  const [wake, sleep] = sched;
  if (sleep > 1440) return minutes >= wake;
  return minutes >= wake && minutes <= sleep;
}

function getFedeLastPostCaption() {
  const posts = Array.isArray(gameState.socialPosts) ? gameState.socialPosts : [];
  const last = posts[posts.length - 1];
  if (!last || !last.caption) return 'tu post';
  const cap = String(last.caption);
  return cap.length > 42 ? `${cap.slice(0, 39).replace(/\s+\S*$/, '')}…` : cap;
}

function getFedeLastPostLead() {
  const posts = Array.isArray(gameState.socialPosts) ? gameState.socialPosts : [];
  const last = posts[posts.length - 1];
  if (last && last.type === 'selfie') {
    return 'no es solo la foto: tenés otra cara';
  }
  return 'me encantó leer esa frase: se te nota otra energía';
}

function arcRequirementsMet(arc) {
  if (!arc.requires) return true;
  const req = arc.requires;
  if (req.igPost && !(Array.isArray(gameState.socialPosts) && gameState.socialPosts.length)) return false;
  if (req.minTrust) {
    const rel = gameState.relationships?.[arc.contact];
    if (!rel || (rel.trust || 0) < req.minTrust) return false;
  }
  if (req.minGlowUp && (gameState.glowUp || 0) < req.minGlowUp) return false;
  if (req.maxGlowUp !== undefined && (gameState.glowUp || 0) > req.maxGlowUp) return false;
  if (req.minStyle && (gameState.stats?.estilo || 0) < req.minStyle) return false;
  if (req.minMuscle && (gameState.physique?.muscleMass || 0) < req.minMuscle) return false;
  if (req.haircutDone && !gameState.flags?.haircutStyle) return false;
  if (req.flag && !gameState.flags?.[req.flag]) return false;
  return true;
}

function findPrivateLiveArcFor(npcId, minutes = getClockMinutes()) {
  ensurePrivateLiveState();
  const st = gameState.whatsappState;
  const candidates = Object.values(PRIVATE_LIVE_ARCS).filter(arc =>
    !arc.isConvertedV3 &&
    arc.contact === npcId &&
    arc.fromDay <= gameState.day && gameState.day <= arc.untilDay &&
    !st.usedPrivateArcs.includes(arc.id) &&
    arcInTimeWindow(arc, minutes) &&
    arcRequirementsMet(arc)
  );
  if (!candidates.length) return null;
  candidates.sort((a, b) => (b.priority - a.priority) || (a.fromDay - b.fromDay));
  return candidates[0];
}

function getPrivateLive(npcId) {
  ensurePrivateLiveState();
  return gameState.whatsappState.privateLive[npcId] || null;
}

function getPendingPrivateLiveIntervention(npcId) {
  const live = getPrivateLive(npcId);
  if (!live || !live.waiting) return null;
  const thread = gameState.whatsappState.privateChats[npcId];
  if (!thread) return null;
  return thread.messages.find(m => m.liveInterventionId === live.waiting && m.requiresReply && !m.replied) || null;
}

/* ============================================================================
   INICIO DE UN ARCO AUTÓNOMO DEL NPC (COMPACTO Y DIRECTO AL PUNTO)
   ============================================================================ */
function buildPrivateLiveQueue(arc, skipGreeting = false) {
  const queue = [];
  if (!skipGreeting && arc.greeting?.length) {
    queue.push(arc.greeting[0].id);
  }
  (arc.context || []).forEach(m => queue.push(m.id));
  (arc.core || []).forEach(step => {
    if (step.type === 'intervention') queue.push(step.id);
    else if (step.type === 'reactions') queue.push(`rx:${step.for}`);
    else queue.push(step.id);
  });
  return queue;
}

function beginPrivateLiveArc(npcId, arcId, opts = {}) {
  const arc = PRIVATE_LIVE_BY_ID[arcId];
  if (!arc || arc.contact !== npcId) return false;
  ensurePrivateLiveState();
  delete gameState.whatsappState.privateClosedCooldown[npcId];
  const st = gameState.whatsappState;
  if (st.privateLive[npcId] || st.usedPrivateArcs.includes(arcId)) return false;
  const thread = ensurePrivateThread(npcId);

  thread.messages.forEach(m => {
    if (m.requiresReply && !m.replied && !m.storyChatDay) { m.replied = true; m.seen = true; }
  });

  const skipGreeting = !!opts.skipGreeting;
  st.privateLive[npcId] = {
    arcId,
    queue: buildPrivateLiveQueue(arc, skipGreeting),
    lastTone: null,
    waiting: null,
    waitingSince: 0,
    waitingMsgId: '',
    misses: 0,
    lastMinute: getClockMinutes(),
    closing: false,
    closingReason: '',
    awaitingOpen: !!opts.awaitingOpen
  };
  if (!st.usedPrivateArcs.includes(arcId)) st.usedPrivateArcs.push(arcId);
  thread.status = 'active';
  thread.lastTopic = arc.subject;
  if (!Array.isArray(thread.recentArcIds)) thread.recentArcIds = [];
  thread.recentArcIds.push(arcId);
  thread.recentArcIds = thread.recentArcIds.slice(-12);
  st.lastInteraction[npcId] = gameState.day;
  st.privateStartCooldown = { day: gameState.day, minute: getClockMinutes() };

  // Si arrancó en segundo plano: manda SOLO la primera burbuja de saludo para que te llegue el aviso y espere a que abras el chat
  if (opts.awaitingOpen && st.privateLive[npcId].queue.length) {
    deliverPrivateStep(npcId, { silent: !!opts.silent });
    if (typeof updateHUD === 'function') updateHUD();
  }
  saveGame();
  return true;
}

function startPendingPrivateLiveArcs() {
  ensurePrivateLiveState();
  const st = gameState.whatsappState;
  const now = getClockMinutes();
  const cooldownOk = st.privateStartCooldown.day !== gameState.day ||
    now - st.privateStartCooldown.minute >= 25;
  if (!cooldownOk) return;
  const candidates = [];
  ['cami', 'gonza', 'lucas', 'marcos', 'barbero', 'coach', 'mama', 'papa'].forEach(npcId => {
    if (st.privateLive[npcId] || st.privateFedeLive[npcId] || st.queuedFedeReplies[npcId]) return;
    if (npcId === 'cami' && typeof CAMI_PRIVATE_CHATS !== 'undefined' && CAMI_PRIVATE_CHATS[gameState.day]) return;
    const thread = st.privateChats[npcId];
    if (thread && (thread.messages || []).some(m => m.requiresReply && !m.replied)) return;
    const arc = findPrivateLiveArcFor(npcId, now);
    if (arc && isNpcAwakeNow(npcId, now)) candidates.push(arc);
  });
  if (!candidates.length) return;
  candidates.sort((a, b) => (b.priority - a.priority) || (a.fromDay - b.fromDay));
  const chosen = candidates[0];
  if (socialHash(`plive-start:${chosen.id}:${gameState.day}:${Math.floor(now / 30)}`) % 100 >= 58) return;
  beginPrivateLiveArc(chosen.contact, chosen.id, { initiatedBy: 'npc', awaitingOpen: true });
}

/* ============================================================================
   ENTREGA DE PASOS EN VIVO (SIN QUEMAR LA CHARLA SI NO ABRISTE EL CELU)
   ============================================================================ */
function clearPrivateDripTimers(npcId) {
  if (privateDripTimers[npcId]) { clearTimeout(privateDripTimers[npcId]); delete privateDripTimers[npcId]; }
  if (privatePatienceTimers[npcId]) { clearTimeout(privatePatienceTimers[npcId]); delete privatePatienceTimers[npcId]; }
  if (activeWhatsAppTyping?.kind === 'private' && activeWhatsAppTyping.id === npcId) {
    activeWhatsAppTyping = null;
  }
}

function clearAllPrivateDripTimers() {
  Object.keys(privateDripTimers).forEach(clearPrivateDripTimers);
}

function deliverPrivateStep(npcId, opts = {}) {
  const live = getPrivateLive(npcId);
  if (!live) return null;
  const arc = PRIVATE_LIVE_BY_ID[live.arcId];
  if (!arc) return null;
  const nextId = live.queue[0];
  if (!nextId) return null;
  const resolved = arc.__idx[nextId];
  if (!resolved) { live.queue.shift(); return null; }

  if (resolved.k === 'rx') {
    live.queue.shift();
    const tone = live.lastTone || 'sincero';
    const lines = resolved.m[tone] || resolved.m.sincero || [];
    live.queue = lines.map(l => l.id).concat(live.queue);
    return deliverPrivateStep(npcId, opts);
  }

  const voice = WHATSAPP_NPC_VOICES[npcId];
  const thread = ensurePrivateThread(npcId);
  let text = String(resolved.m.text || resolved.m.question || '');
  if (text.includes('{lastPost}')) text = text.replace('{lastPost}', getFedeLastPostCaption());
  if (text.includes('{lastPostLead}')) text = text.replace('{lastPostLead}', getFedeLastPostLead());
  const minute = Math.max(getClockMinutes(), (live.lastMinute || 0) + 1);
  const isInt = resolved.k === 'int';

  const entry = appendWhatsAppMessage(thread, {
    sender: voice.name,
    text,
    voiceNote: resolved.m.voiceNote || null,
    voiceMsgId: resolved.m.id || '',
    requiresReply: isInt,
    replied: false,
    liveArcId: arc.id,
    liveKind: resolved.k,
    liveInterventionId: isInt ? resolved.m.id : null,
    liveOptions: isInt ? resolved.m.replies : null,
    liveQuestion: isInt ? resolved.m.question : null,
    arcId: arc.id,
    family: 'social',
    timestampMinutes: minute,
    day: gameState.day
  }, npcId);

  live.queue.shift();
  live.lastMinute = minute;
  registerUsedReply(text);
  if (!opts.silent) waIncomingSound();

  if (isInt) {
    live.waiting = resolved.m.id;
    live.waitingSince = minute;
    live.waitingMsgId = entry.id;
    armPrivatePatience(npcId);
  }
  return entry;
}

function dripPrivateLive(npcId) {
  clearPrivateDripTimers(npcId);
  const live = getPrivateLive(npcId);
  if (live) live.awaitingOpen = false;
  stepPrivateDrip(npcId);
}

function stepPrivateDrip(npcId) {
  const live = getPrivateLive(npcId);
  if (!live) return;
  if (!isWhatsAppConversationOpen('private', npcId)) return;
  if (live.waiting) return; // Esperando respuesta de Fede
  const nextId = live.queue[0];
  if (!nextId) { maybeClosePrivateArc(npcId); return; }
  live.typing = true;
  activeWhatsAppTyping = { kind: 'private', id: npcId };
  refreshPrivateUI(npcId, true);
  const resolved = PRIVATE_LIVE_BY_ID[live.arcId]?.__idx[nextId];
  const len = (resolved?.m?.text || resolved?.m?.question || '').length;
  const typingMs = Math.min(900, 380 + len * 6);
  privateDripTimers[npcId] = setTimeout(() => {
    const stillLive = getPrivateLive(npcId);
    if (!stillLive || !isWhatsAppConversationOpen('private', npcId)) {
      clearPrivateDripTimers(npcId);
      return;
    }
    live.typing = false;
    activeWhatsAppTyping = null;
    const entry = deliverPrivateStep(npcId);
    refreshPrivateUI(npcId, true);
    if (entry && entry.requiresReply) {
      saveGame();
      return;
    }
    privateDripTimers[npcId] = setTimeout(() => stepPrivateDrip(npcId), 220 + (socialHash(`plgap:${nextId}`) % 240));
    saveGame();
  }, typingMs);
}

function armPrivatePatience(npcId) {
  if (privatePatienceTimers[npcId]) clearTimeout(privatePatienceTimers[npcId]);
  delete privatePatienceTimers[npcId];
  if (!isWhatsAppConversationOpen('private', npcId)) return;
  const live = getPrivateLive(npcId);
  if (!live || !live.waiting) return;
  const patience = (NPC_PRIVATE_PARAMS[npcId] || {}).patience ?? 0.8;
  const waitMs = 15000 + (1 - patience) * 9000;
  privatePatienceTimers[npcId] = setTimeout(() => fedeIgnoresPrivate(npcId, { fromTimer: true }), waitMs);
}

// Segundo plano: entrega respuestas diferidas cuando un NPC despierta y
// SOLO sigue arcos ya abiertos (nunca quema arcos sin abrir).
function pumpPrivateLive() {
  ensurePrivateLiveState();
  const st = gameState.whatsappState;

  // 1) Respuestas diferidas a mensajes que Fede mandó mientras el NPC dormía/trabajaba
  Object.keys(st.queuedFedeReplies || {}).forEach(npcId => {
    const q = st.queuedFedeReplies[npcId];
    if (!q || !isNpcAwakeNow(npcId)) return;
    if (isWhatsAppConversationOpen('private', npcId)) return; // si lo abrió, corre en vivo
    const thread = ensurePrivateThread(npcId);
    // Marcar el último mensaje de Fede como leído
    const lastMine = thread.messages.slice().reverse().find(m => m.me);
    if (lastMine) lastMine.readByNpc = true;
    const replyLines = buildFedeInitiativeNpcReply(npcId, q.category, q.text, true, q.optionId);
    replyLines.forEach((line, i) => {
      appendWhatsAppMessage(thread, {
        sender: getSocialNpcName(npcId),
        text: line,
        impactNote: i === replyLines.length - 1 ? (q.impactNote || '') : '',
        family: 'social',
        timestampMinutes: Math.max(getClockMinutes(), (q.sentMinute || getClockMinutes()) + 2 + i),
        day: gameState.day
      }, npcId);
    });
    delete st.queuedFedeReplies[npcId];
    st.privateFedeLive[npcId] = { step: 'awaiting_followup', category: q.category, optionId: q.optionId || '', lastText: q.text };
    waIncomingSound();
    if (typeof showInlineToast === 'function') {
      showInlineToast(`💬 ${getSocialNpcName(npcId)} respondió tu mensaje`);
    }
    saveGame();
  });

  // 2) Arcos LIVE: si todavía no abriste el chat (awaitingOpen), NO avanza ni te ignora
  Object.keys(st.privateLive).forEach(npcId => {
    const live = st.privateLive[npcId];
    if (!live || live.awaitingOpen) return;
    if (isWhatsAppConversationOpen('private', npcId)) return;
    if (live.waiting) return; // No castigar si Fede salió a hacer otra cosa; espera que vuelva
    if (!live.queue.length) { maybeClosePrivateArc(npcId, { background: true }); return; }
    if (getClockMinutes() - (live.lastMinute || 0) < 4) return;
    deliverPrivateStep(npcId);
    saveGame();
  });
}

/* ============================================================================
   FEDE RESPONDE / IGNORA / SE DESPIDE EN ARCO LIVE
   ============================================================================ */
function replyPrivateLive(npcId, tone) {
  const live = getPrivateLive(npcId);
  if (!live || !live.waiting) return;
  const thread = gameState.whatsappState.privateChats[npcId];
  const pending = getPendingPrivateLiveIntervention(npcId);
  if (!pending) return;
  const arc = PRIVATE_LIVE_BY_ID[live.arcId];
  const intervention = arc.__idx[pending.liveInterventionId]?.m;
  const reply = intervention?.replies?.[tone];
  if (!reply) return;

  if (privatePatienceTimers[npcId]) { clearTimeout(privatePatienceTimers[npcId]); delete privatePatienceTimers[npcId]; }
  pending.replied = true;
  pending.seen = true;

  // Impacto diferenciado según el tono y la personalidad del contacto
  let spec = {};
  if (tone === 'sincero') {
    spec = {
      trust: 3,
      affinity: 2,
      stats: { confianza: 2 },
      suspicion: npcId === 'cami' && (gameState.relationships.cami?.suspicion || 0) > 0 ? -1 : 0,
      camiAffinity: npcId === 'cami' ? 1 : 0
    };
  } else if (tone === 'humor') {
    spec = {
      affinity: npcId === 'gonza' ? 4 : 3,
      stats: { social: 2 },
      energy: 2
    };
  } else if (tone === 'directo') {
    spec = {
      trust: 2,
      stats: { constancia: 2, confianza: 1 },
      affinity: npcId === 'coach' || npcId === 'marcos' ? 2 : 1
    };
  } else {
    spec = {
      affinity: npcId === 'coach' ? 0 : 2,
      trust: 1,
      stats: { estilo: 2 },
      camiAffinity: npcId === 'cami' ? 1 : 0
    };
  }
  const impactNote = applyWhatsAppConsequences(spec, npcId);

  const minute = Math.max(getClockMinutes(), (live.lastMinute || 0) + 1);
  appendWhatsAppMessage(thread, {
    sender: 'Vos (Fede)', text: reply.text, me: true, readByNpc: true,
    replyTo: pending.id, replyToText: pending.text, replyStyle: tone,
    impactNote,
    liveArcId: live.arcId, family: 'social', timestampMinutes: minute
  });
  live.lastMinute = minute;
  live.lastTone = tone;
  live.waiting = null;
  thread.turnCount = (thread.turnCount || 0) + 1;
  registerUsedReply(reply.text);
  waOutgoingSound();

  const shouldDrip = isWhatsAppConversationOpen('private', npcId);
  saveGame();
  refreshPrivateUI(npcId, true);
  if (shouldDrip) privateDripTimers[npcId] = setTimeout(() => stepPrivateDrip(npcId), 550);
}

function fedeIgnoresPrivate(npcId) {
  const live = getPrivateLive(npcId);
  if (!live || !live.waiting) return;
  if (privatePatienceTimers[npcId]) { clearTimeout(privatePatienceTimers[npcId]); delete privatePatienceTimers[npcId]; }
  const thread = gameState.whatsappState.privateChats[npcId];
  const pending = thread?.messages.find(m => m.liveInterventionId === live.waiting && m.requiresReply && !m.replied);
  if (pending) { pending.replied = true; pending.seen = true; }
  live.waiting = null;
  live.misses += 1;

  const arc = PRIVATE_LIVE_BY_ID[live.arcId];
  const intStep = pending?.liveInterventionId ? arc.__idx[pending.liveInterventionId]?.m : null;
  const ignoreText = intStep?.ignored?.text || null;
  const impactNote = applyWhatsAppConsequences({
    affinity: -3,
    trust: -2,
    suspicion: npcId === 'cami' && live.misses >= 2 ? 1 : 0,
    customTag: '⚠️ Dejado en visto'
  }, npcId);

  if (live.queue[0] && String(live.queue[0]).startsWith('rx:')) live.queue.shift();

  const minute = Math.max(getClockMinutes(), (live.lastMinute || 0) + 1);
  if (ignoreText && live.misses < 2) {
    appendWhatsAppMessage(thread, {
      sender: getSocialNpcName(npcId), text: ignoreText,
      impactNote, impactWarn: true,
      liveArcId: live.arcId, family: 'social', timestampMinutes: minute
    }, npcId);
    registerUsedReply(ignoreText);
    waIncomingSound();
    live.lastMinute = minute;
  } else if (pending) {
    pending.impactNote = impactNote;
    pending.impactWarn = true;
  }
  if (live.misses >= 2) {
    live.queue = (arc.closeAfterIgnore || []).slice(0, 1).map(m => m.id);
    live.closing = true;
    live.closingReason = 'ignored';
  }
  if (isWhatsAppConversationOpen('private', npcId)) {
    refreshPrivateUI(npcId, true);
    privateDripTimers[npcId] = setTimeout(() => stepPrivateDrip(npcId), 650);
  }
  saveGame();
}

function seenPrivateLive(npcId) {
  fedeIgnoresPrivate(npcId);
}

function byePrivateLive(npcId) {
  const live = getPrivateLive(npcId);
  if (!live) return;
  if (privatePatienceTimers[npcId]) { clearTimeout(privatePatienceTimers[npcId]); delete privatePatienceTimers[npcId]; }
  const thread = gameState.whatsappState.privateChats[npcId];
  const minute = Math.max(getClockMinutes(), (live.lastMinute || 0) + 1);
  const bye = pickFreshBankText(FEDE_BYE_BANK_PRIVATE, `pl-bye:${npcId}:${gameState.day}:${(gameState.whatsappState.usedReplies || []).length}`);
  appendWhatsAppMessage(thread, {
    sender: 'Vos (Fede)', text: bye, me: true, readByNpc: true, family: 'social', timestampMinutes: minute
  });
  live.lastMinute = minute;
  registerUsedReply(bye);
  waOutgoingSound();
  const pending = getPendingPrivateLiveIntervention(npcId);
  if (pending) { pending.replied = true; pending.seen = true; }
  live.queue = [];
  endPrivateLiveArc(npcId, 'bye', minute);
  saveGame();
  refreshPrivateUI(npcId, true);
}

/* ============================================================================
   CIERRE DEL ARCO
   ============================================================================ */
function maybeClosePrivateArc(npcId) {
  const live = getPrivateLive(npcId);
  if (!live || live.waiting) return;
  const arc = PRIVATE_LIVE_BY_ID[live.arcId];
  if (!arc) { delete gameState.whatsappState.privateLive[npcId]; return; }
  if (live.queue.length) return;
  if (live.closing && !live.queue.length) {
    endPrivateLiveArc(npcId, live.closingReason || 'done');
    return;
  }
  const closes = live.misses >= 2 ? (arc.closeAfterIgnore || []) : (arc.close || []);
  live.queue = closes.slice(0, 1).map(m => m.id);
  live.closing = true;
  live.closingReason = live.misses >= 2 ? 'ignored' : 'done';
  if (isWhatsAppConversationOpen('private', npcId)) stepPrivateDrip(npcId);
}

function getArcCompletionImpactSpec(npcId, arc) {
  const base = {
    trust: arc?.effect?.trust || 2,
    affinity: arc?.effect?.affinity || 2
  };
  if (npcId === 'cami') {
    base.camiAffinity = 1;
    base.stats = { confianza: 2 };
    if (gameState.day >= 17 && !gameState.flags.camiCoffeeInvite) {
      base.flags = { camiCoffeeInvite: true };
      base.plan = { id: 'cami_cafe', label: '☕ Café pendiente con Cami (Cafetería · Tarde)', location: 'cafeteria', tag: '☕ Café con Cami desbloqueado' };
    }
  } else if (npcId === 'gonza') {
    base.affinity = (base.affinity || 2) + 2;
    base.stats = { social: 3 };
    base.plan = { id: 'gonza_canchita', label: '⚽ Picadito pendiente con Gonza (Canchita)', location: 'canchita', tag: '⚽ Plan en la Canchita' };
  } else if (npcId === 'lucas') {
    base.endurance = 2;
    base.stats = { constancia: 2 };
    base.plan = { id: 'lucas_park', label: '🏃 Trote/plaza con Lucas (Parque)', location: 'parque', tag: '🏃 Plan en el Parque' };
  } else if (npcId === 'marcos') {
    base.stats = { intelecto: 2 };
    base.boost = { key: 'freelanceBonus', val: 20, tag: '💻 +$20 en próximo freelance' };
  } else if (npcId === 'barbero') {
    base.stats = { estilo: 2 };
    base.boost = { key: 'barberPromo', val: true, tag: '💈 Corte amigo a $20 listo' };
  } else if (npcId === 'coach') {
    base.stats = { constancia: 2 };
    base.boost = { key: 'gymPower', val: true, tag: '🏋️ Bono de rutina Nico listo' };
  } else if (npcId === 'mama' || npcId === 'papa') {
    if (arc?.effect?.stats) base.stats = { ...arc.effect.stats };
    if (arc?.effect?.energy) base.energy = arc.effect.energy;
    if (arc?.effect?.money) base.money = arc.effect.money;
    if (arc?.effect?.foodStock) base.foodStock = { ...arc.effect.foodStock };
  }
  return base;
}

function endPrivateLiveArc(npcId, reason, minuteOverride = null) {
  const st = gameState.whatsappState;
  const live = st.privateLive[npcId];
  if (!live) return;
  const arc = PRIVATE_LIVE_BY_ID[live.arcId];
  const thread = st.privateChats[npcId] || ensurePrivateThread(npcId);
  clearPrivateDripTimers(npcId);

  if (arc) {
    const minute = minuteOverride ?? Math.max(getClockMinutes(), (live.lastMinute || 0) + 1);
    const closes = reason === 'dayEnd' ? (arc.close || []).slice(0, 1) : [];
    if (reason === 'bye') {
      const reply = NPC_BYE_REPLIES[npcId];
      if (reply) {
        appendWhatsAppMessage(thread, {
          sender: getSocialNpcName(npcId), text: reply,
          liveArcId: arc.id, family: 'social', timestampMinutes: minute
        }, npcId);
        registerUsedReply(reply);
        waIncomingSound();
      }
    } else if (reason === 'dayEnd') {
      closes.forEach(m => {
        appendWhatsAppMessage(thread, {
          sender: getSocialNpcName(npcId), text: m.text,
          liveArcId: arc.id, family: 'social', timestampMinutes: minute
        }, npcId);
        registerUsedReply(m.text);
      });
    }
    thread.lastTopic = arc.subject;
    thread.status = 'finished';

    let arcImpactNote = '';
    let isWarn = false;
    let arcTransferSpec = null;
    if (reason === 'ignored') {
      isWarn = true;
      arcImpactNote = applyWhatsAppConsequences({
        affinity: -3,
        trust: -2,
        stats: { social: -1 },
        customTag: '⚠️ Charla cortada en visto'
      }, npcId);
    } else if (reason === 'done' || reason === 'dayEnd') {
      arcTransferSpec = getArcCompletionImpactSpec(npcId, arc);
      arcImpactNote = applyWhatsAppConsequences(arcTransferSpec, npcId);
    }
    if ((arcImpactNote || arcTransferSpec?.money > 0) && thread.messages.length) {
      const lastNpcMsg = [...thread.messages].reverse().find(m => !m.me);
      if (lastNpcMsg) {
        if (arcImpactNote) lastNpcMsg.impactNote = arcImpactNote;
        lastNpcMsg.impactWarn = isWarn;
        if (arcTransferSpec?.money > 0) {
          lastNpcMsg.transferReceipt = {
            from: typeof getSocialNpcName === 'function' ? getSocialNpcName(npcId) : npcId,
            amount: arcTransferSpec.money
          };
        }
      }
    }
    if (typeof addNPCMemory === 'function') {
      addNPCMemory(npcId, reason === 'ignored'
        ? `Quedó colgado hablando de ${arc.subject}.`
        : `Cerraron una buena charla sobre ${arc.subject}.`);
    }
  }

  st.privateClosedCooldown[npcId] = {
    day: gameState.day,
    slot: getTimeSlotIndex(),
    awaitingFedeBye: reason === 'done' || reason === 'ignored'
  };

  delete st.privateLive[npcId];
  if (reason === 'ignored') {
    const nudge = PRIVATE_FOLLOWUP_LINES[npcId];
    if (nudge && !st.privateNudges.some(n => n.npcId === npcId)) {
      st.privateNudges.push({ npcId, text: nudge, dueDay: gameState.day + 1 });
    }
  }
  if (typeof checkAndApplyMilestones === 'function') checkAndApplyMilestones();
  saveGame();
  refreshPrivateUI(npcId, true);
}

function deliverPrivateNudges() {
  ensurePrivateLiveState();
  const st = gameState.whatsappState;
  const due = (st.privateNudges || []).filter(n => n.dueDay <= gameState.day && !st.privateLive[n.npcId]);
  due.forEach(n => {
    const thread = ensurePrivateThread(n.npcId);
    const minute = Math.max(getClockMinutes(), (thread.messages[thread.messages.length - 1]?.timestampMinutes || 0) + 1);
    appendWhatsAppMessage(thread, {
      sender: getSocialNpcName(n.npcId), text: n.text, family: 'social', timestampMinutes: minute
    }, n.npcId);
    registerUsedReply(n.text);
    waIncomingSound();
  });
  st.privateNudges = (st.privateNudges || []).filter(n => n.dueDay > gameState.day || st.privateLive[n.npcId]);
}

function finalizeDayPrivateLive() {
  ensurePrivateLiveState();
  const st = gameState.whatsappState;
  st.privateFedeLive = {};
  Object.keys(st.privateLive).forEach(npcId => {
    const live = st.privateLive[npcId];
    if (!live || live.awaitingOpen) return;
    if (live.waiting) {
      const thread = st.privateChats[npcId];
      const pending = thread?.messages.find(m => m.liveInterventionId === live.waiting && m.requiresReply && !m.replied);
      if (pending) { pending.replied = true; pending.seen = true; }
      if (live.queue[0] && String(live.queue[0]).startsWith('rx:')) live.queue.shift();
      live.misses += 1;
      live.waiting = null;
    }
    endPrivateLiveArc(npcId, live.misses >= 2 ? 'ignored' : 'dayEnd');
  });
}

/* ============================================================================
   INICIATIVA REAL DE FEDE (CUANDO NADIE LE ESCRIBIÓ TODAVÍA)
   ============================================================================ */
function getFedeInitiativeOptions(npcId) {
  ensurePrivateLiveState();
  const st = gameState.whatsappState;
  const boosts = st.waBoosts || {};
  const plans = st.waPlans || {};
  const fedeState = st.privateFedeLive[npcId];
  const used = st.usedReplies || [];

  // Seguimiento directo y útil después de la respuesta del NPC
  if (fedeState?.step === 'awaiting_followup') {
    const canBridgeArc = !!findPrivateLiveArcFor(npcId);
    const cat = fedeState.category || 'plan';
    const confirmByNpc = {
      cami: cat === 'cafe'
        ? 'Perfecto Cami, nos vemos a la tarde en la Cafetería ☕💛'
        : 'Gracias Cami, me hace bien hablar esto sin caretas. ¡Nos vemos pronto!',
      gonza: cat === 'canchita'
        ? 'Hecho hermano, llevo agua y nos vemos en la Canchita ⚽'
        : '¡De una hermano! Cualquier cosa me avisás y nos juntamos.',
      lucas: cat === 'park'
        ? 'Anotado Lucas, me paso por el Parque y metemos ese trote 🏃'
        : 'Gracias Lucas, posta me sirve bajar un cambio así. ¡Abrazo!',
      marcos: cat === 'freelance'
        ? 'Genial Marcos, ya mismo me pongo con eso en la PC cuando vuelva a casa 💻'
        : 'Gracias por la posta Marcos, lo tomo en cuenta para seguir ajustando.',
      barbero: cat === 'barber'
        ? '¡Buenísimo Don Tito! En cuanto pueda me acerco por la barbería 💈'
        : 'Anotado Don Tito, ¡gracias por la buena onda de siempre!',
      coach: cat === 'gym_buff' || cat === 'gym_challenge'
        ? 'Recibido Nico. En el próximo entreno aplico todo al pie de la letra 💪'
        : 'Gracias Nico, ya mismo aplico ese ajuste para recuperar mejor.'
    };
    const list = [
      {
        id: 'fu_confirm',
        tag: '✅ CERRAR PLAN',
        rewardHint: '+1 Afinidad · +1 Confianza',
        text: confirmByNpc[npcId] || '¡Listo, trato hecho! Nos vemos pronto.'
      }
    ];
    if (canBridgeArc) {
      list.push({
        id: 'fu_ask',
        tag: '📩 SEGUIR CON ALGO MÁS',
        rewardHint: 'Abre charla importante',
        text: 'Ah, ¿y vos en qué andabas con lo tuyo? Contame que tengo un minuto.'
      });
    }
    list.push({
      id: 'fu_bye',
      tag: '👋 LISTO POR AHORA',
      rewardHint: 'Cierra el chat',
      text: '¡Dale, sigo con mi día! Hablamos más tarde.'
    });
    return list;
  }

  const options = [];
  const npcPosts = Object.values(gameState.instagramState?.generatedPosts || {})
    .filter(p => p.profileId === npcId && p.day <= gameState.day)
    .sort((a, b) => b.day - a.day);

  if (npcId === 'cami') {
    if ((gameState.day >= 17 || gameState.flags?.camiCoffeeInvite) && !plans.cami_cafe) {
      options.push({
        id: 'init_cami_cafe',
        category: 'cafe',
        tag: '☕ INVITAR AL CAFÉ',
        rewardHint: 'Desbloquea cita en Cafetería · +3 Confianza · +3 Afinidad',
        text: 'Che Cami, ya falta menos para el 30... ¿y si nos vemos antes a la tarde en la cafetería del barrio?'
      });
    }
    if ((boosts.camiSincereDay || 0) <= gameState.day - 2) {
      options.push({
        id: 'init_cami_sincere',
        category: 'honest',
        tag: '💛 CONTARLE DE TU CAMBIO',
        rewardHint: '+3 Vínculo · +2 Confianza · -1 Sospecha',
        text: 'Cami, me estoy tomando este mes en serio para volver mejor y no esconderme más. Quería que lo sepas.'
      });
    }
    if (gameState.glowUp >= 28 && (boosts.camiGlowHintDay || 0) <= gameState.day - 2) {
      options.push({
        id: 'init_cami_glowhint',
        category: 'glow_hint',
        tag: '✨ ANTICIPAR EL DÍA 30',
        rewardHint: '+2 Confianza · +2 Química Cami · +2 Estilo',
        text: 'Te tiro una pista nomás: el Fede que vas a ver el Día 30 no tiene nada que ver con el que arrancó el mes 😏'
      });
    }
    if (npcPosts.length) {
      const latestPost = npcPosts[0];
      const snip = latestPost.caption.length > 30 ? `${latestPost.caption.slice(0, 28).replace(/\s+\S*$/, '')}…` : latestPost.caption;
      const instaText = `Vi tu post (“${snip}”), ¡me encantó la onda!`;
      if (!used.includes(instaText)) {
        options.push({
          id: 'init_cami_insta',
          category: 'insta',
          tag: '📸 REACCIONAR A INSTA',
          rewardHint: '+3 Social · +3 Afinidad',
          text: instaText
        });
      }
    }
    if ((boosts.camiPlanDay || 0) !== gameState.day) {
      options.push({
        id: 'init_cami_reunion',
        category: 'reunion',
        tag: '🔥 DÍA 30 JUNTOS',
        rewardHint: '+2 Confianza · +2 Química Cami',
        text: 'Cuando llegue el Día 30 quiero charlar con vos tranquila apenas lleguemos, sin excusas.'
      });
    }
  } else if (npcId === 'coach') {
    if (!boosts.gymPower) {
      options.push({
        id: 'init_coach_routine',
        category: 'gym_buff',
        tag: '🏋️ PEDIR AJUSTE DE CARGAS',
        rewardHint: 'Bono Gym (-3⚡, +2 Fuerza/Músculo) · +2 Vínculo',
        text: 'Nico, hoy quiero sacarle más jugo al gimnasio. ¿Me ajustás la rutina para rendir mejor hoy?'
      });
    }
    if ((boosts.coachRecoveryDay || 0) !== gameState.day) {
      options.push({
        id: 'init_coach_recovery',
        category: 'recovery',
        tag: '⚡ RESPIRACIÓN Y ENERGÍA',
        rewardHint: '+7 Energía · +2 Constancia',
        text: 'Nico, ando medio justo de energía hoy. ¿Qué me recomendás rápido para recuperar aire sin perder el día?'
      });
    }
    if (!plans.nico_gym) {
      options.push({
        id: 'init_coach_challenge',
        category: 'gym_challenge',
        tag: '🎯 RETO DE HOY',
        rewardHint: 'Misión Gym (+3 Glow Up al entrenar) · +2 Constancia',
        text: 'Poneme un objetivo concreto en el gimnasio hoy y te paso el resultado cuando salga.'
      });
    }
  } else if (npcId === 'barbero') {
    if (!boosts.barberPromo) {
      options.push({
        id: 'init_tito_turno',
        category: 'barber',
        tag: '💈 PEDIR TURNO AMIGO',
        rewardHint: 'Corte a $20 en Barbería · +3 Afinidad',
        text: 'Don Tito, quiero pasarme por la barbería esta semana para acomodar el corte y llegar prolijo al 30.'
      });
    }
    if ((boosts.titoStyleDay || 0) <= gameState.day - 2) {
      options.push({
        id: 'init_tito_style',
        category: 'style',
        tag: '🧔 CONSULTAR ESTILO',
        rewardHint: '+3 Estilo · +2 Confianza · +2 Afinidad',
        text: 'Don Tito, ¿qué corte y prolijidad de barba me aconseja para la cara que tengo ahora?'
      });
    }
    if ((boosts.titoBarrioDay || 0) !== gameState.day) {
      options.push({
        id: 'init_tito_barrio',
        category: 'gossip',
        tag: '🗣️ PULSO DEL BARRIO',
        rewardHint: '+3 Social · +2 Vínculo · Info de la Promo',
        text: '¿Pasó alguien de la Promo por el local estos días, Don Tito? ¿Qué andan comentando?'
      });
    }
  } else if (npcId === 'gonza') {
    if (!plans.gonza_canchita) {
      options.push({
        id: 'init_gonza_canchita',
        category: 'canchita',
        tag: '⚽ ARMAR CANCHITA',
        rewardHint: 'Misión Canchita (+5 Afinidad, +3 Social, +3 Confianza)',
        text: 'Gonza, basta de sillón: ¿nos juntamos un rato en la Canchita a patear la pelota y charlar?'
      });
    }
    if (!boosts.freeCoffee && (gameState.relationships.gonza?.affinity || 0) >= 35) {
      options.push({
        id: 'init_gonza_cafe',
        category: 'coffee',
        tag: '☕ CAFÉ DE AMIGOS',
        rewardHint: 'Café gratis (+16⚡) en Cafetería · +2 Afinidad',
        text: 'Che hermano, si andás por la cafetería del barrio pasame aviso que hace mil no charlamos mano a mano.'
      });
    }
    if ((boosts.gonzaPromoDay || 0) <= gameState.day - 2) {
      options.push({
        id: 'init_gonza_promo',
        category: 'promo_help',
        tag: '🤝 SUMAR MANO AL 30',
        rewardHint: '+3 Afinidad · +3 Social · +2 Confianza',
        text: 'Tirame la posta de qué falta resolver para el asado del 30 así doy una mano real.'
      });
    }
  } else if (npcId === 'lucas') {
    if (!plans.lucas_park) {
      options.push({
        id: 'init_lucas_run',
        category: 'park',
        tag: '🏃 SALIR A CORRER',
        rewardHint: 'Misión Parque (+3 Resistencia extra al correr)',
        text: 'Lucas, ¿coordinamos un trote tranquilo por el parque? Me sirve sumar aire sin presión.'
      });
    }
    if ((boosts.lucasPlaylistDay || 0) !== gameState.day) {
      options.push({
        id: 'init_lucas_playlist',
        category: 'playlist',
        tag: '🎧 PEDIR PLAYLIST DE FOCO',
        rewardHint: '+3 Intelecto · +2 Constancia · +2 Vínculo',
        text: 'Pasame esa playlist lo-fi que usás vos, Lucas. La necesito para concentrarme en casa.'
      });
    }
    if ((boosts.lucasCalmDay || 0) !== gameState.day) {
      options.push({
        id: 'init_lucas_calm',
        category: 'calm',
        tag: '🧠 MANEJAR EL RITMO',
        rewardHint: '+5 Energía · +3 Confianza · +2 Vínculo',
        text: 'A veces me acelero queriendo cambiar todo en una semana, Lucas. ¿Cómo hacés para sostener el ritmo sin quemarte?'
      });
    }
  } else if (npcId === 'marcos') {
    if (!(boosts.freelanceBonus > 0) && (boosts.marcosGigDay || 0) <= gameState.day - 2) {
      options.push({
        id: 'init_marcos_gig',
        category: 'freelance',
        tag: '💻 PEDIR DATO FREELANCE',
        rewardHint: '+$20 extra en tu próximo trabajo PC · +2 Intelecto',
        text: 'Marcos, si te sobra algún encargo chico o contacto de PC, avisame que estoy agarrando laburos.'
      });
    }
    if ((boosts.marcosStatusDay || 0) !== gameState.day) {
      options.push({
        id: 'init_marcos_status',
        category: 'honest_check',
        tag: '📊 PEDIR LA POSTA',
        rewardHint: '+3 Confianza · +3 Vínculo · Diagnóstico real',
        text: 'Decime sin filtro, Marcos: ¿cómo me ve la Promo hoy comparado con cuando arranqué?'
      });
    }
    if (!gameState.flags.preparedDay30Moment) {
      options.push({
        id: 'init_marcos_day30',
        category: 'day30',
        tag: '🎵 COORDINAR EL DÍA 30',
        rewardHint: '+3 Afinidad · +2 Social · Bonus Día 30',
        text: 'Che Marcos, contá conmigo para armar la música y el momento del reencuentro el Día 30.'
      });
    }
  } else if (npcId === 'mama') {
    if ((boosts.mamaFoodDay || 0) <= gameState.day - 2) {
      options.push({
        id: 'init_mama_food',
        category: 'family_food',
        tag: '🍲 PEDIR COMIDA CASERA',
        rewardHint: '+1 ingrediente · +1 snack · +10⚡',
        text: 'Ma, ¿tenés algún tupper o algo sano de sobra? Quiero cocinar en casa y dejar el delivery.'
      });
    }
    if ((boosts.mamaTipDay || 0) <= gameState.day - 2) {
      options.push({
        id: 'init_mama_style',
        category: 'family_style',
        tag: '👕 CONSEJO DE ROPA',
        rewardHint: '+2 Estilo · +2 Higiene · +2 Vínculo',
        text: 'Ma, ¿me tirás un tip rápido para dejar bien prolija la ropa antes de salir?'
      });
    }
    if ((boosts.mamaChatDay || 0) !== gameState.day) {
      options.push({
        id: 'init_mama_chat',
        category: 'family_chat',
        tag: '💛 CHARLAR UN RATO',
        rewardHint: '+3 Confianza · +4 Energía · +2 Afinidad',
        text: '¿Cómo andás ma? Solo te escribía para saber cómo va tu día.'
      });
    }
  } else if (npcId === 'papa') {
    if ((boosts.papaAdviceDay || 0) !== gameState.day) {
      options.push({
        id: 'init_papa_advice',
        category: 'family_money',
        tag: '💼 CONSEJO DE PLATA Y RUTINA',
        rewardHint: '+3 Constancia · +2 Intelecto · Apoyo si venís firme',
        text: 'Pa, ¿qué consejo me das para ordenar mejor la plata y sostener el ritmo sin aflojar?'
      });
    }
    if ((boosts.papaStatusDay || 0) !== gameState.day) {
      options.push({
        id: 'init_papa_status',
        category: 'family_status',
        tag: '🤝 CONTARLE CÓMO VAS',
        rewardHint: '+3 Confianza · +3 Vínculo · Mirada honesta',
        text: 'Te actualizo rápido: sigo metiéndole al cambio y tratando de hacer las cosas bien.'
      });
    }
    if ((boosts.papaChatDay || 0) !== gameState.day) {
      options.push({
        id: 'init_papa_chat',
        category: 'family_chat',
        tag: '⚽ CHARLAR DE FÚTBOL',
        rewardHint: '+2 Afinidad · +2 Social · +4 Energía',
        text: 'Che pa, ¿qué onda el partido de esta semana? Hacía falta desconectar un rato.'
      });
    }
  }

  // Fallback si ya usó todas las acciones específicas del día: ofrecer puente a arco o charla breve con impacto
  if (!options.length) {
    const canBridge = !!findPrivateLiveArcFor(npcId);
    if (canBridge) {
      options.push({
        id: 'init_bridge_arc',
        category: 'bridge',
        tag: '📩 CHARLA PENDIENTE',
        rewardHint: 'Activa evento por chat',
        text: '¿Tenés dos minutos? Quería preguntarte cómo venís con lo que hablamos la otra vez.'
      });
    } else {
      options.push({
        id: 'init_checkin_real',
        category: 'checkin',
        tag: '💬 PONERSE AL DÍA',
        rewardHint: '+2 Afinidad · +1 Social',
        text: 'Paso rápido para no colgarme: sigo firme con mis rutinas hoy, ¿todo en orden por allá?'
      });
    }
  }

  return options.slice(0, 4);
}

function getInitiativeImpactSpec(npcId, optionId) {
  const day = gameState.day;
  const map = {
    init_cami_cafe: {
      stats: { confianza: 3 }, affinity: 3, camiAffinity: 1,
      flags: { camiCoffeeInvite: true },
      plan: { id: 'cami_cafe', label: '☕ Café con Cami (Cafetería · Tarde)', location: 'cafeteria', tag: '☕ Cita café en Cafetería' }
    },
    init_cami_sincere: {
      trust: 3, affinity: 2, stats: { confianza: 2 },
      suspicion: (gameState.relationships.cami?.suspicion || 0) > 0 ? -1 : 0,
      boost: { key: 'camiSincereDay', val: day }
    },
    init_cami_glowhint: {
      stats: { confianza: 2, estilo: 2 }, affinity: 2, camiAffinity: 2,
      boost: { key: 'camiGlowHintDay', val: day }
    },
    init_cami_insta: { stats: { social: 3 }, affinity: 3 },
    init_cami_reunion: {
      stats: { confianza: 2 }, camiAffinity: 2, affinity: 2,
      flags: { messagedCamiEarly: true },
      boost: { key: 'camiPlanDay', val: day }
    },
    init_coach_routine: {
      trust: 2, stats: { constancia: 2 },
      boost: { key: 'gymPower', val: true, tag: '🏋️ Bono Gym (-3⚡, +2 Fuerza/Músculo)' }
    },
    init_coach_recovery: {
      energy: 7, stats: { constancia: 2 },
      boost: { key: 'coachRecoveryDay', val: day }
    },
    init_coach_challenge: {
      stats: { constancia: 2 }, trust: 2,
      plan: { id: 'nico_gym', label: '🎯 Desafío de Nico (Entrenar en Gimnasio)', location: 'gimnasio', tag: '🎯 Misión Gym activa' }
    },
    init_tito_turno: {
      affinity: 3, stats: { estilo: 1 },
      boost: { key: 'barberPromo', val: true, tag: '💈 Corte amigo a $20' },
      plan: { id: 'tito_barber', label: '💈 Corte pendiente con Don Tito (Barbería)', location: 'peluqueria' }
    },
    init_tito_style: {
      stats: { estilo: 3, confianza: 2 }, affinity: 2,
      boost: { key: 'titoStyleDay', val: day }
    },
    init_tito_barrio: {
      stats: { social: 3 }, trust: 2,
      boost: { key: 'titoBarrioDay', val: day }
    },
    init_gonza_canchita: {
      stats: { social: 2 }, affinity: 3,
      plan: { id: 'gonza_canchita', label: '⚽ Picadito con Gonza (Canchita)', location: 'canchita', tag: '⚽ Plan en la Canchita' }
    },
    init_gonza_cafe: {
      affinity: 2, stats: { social: 2 },
      boost: { key: 'freeCoffee', val: true, tag: '☕ Café invitado por Gonza' }
    },
    init_gonza_promo: {
      affinity: 3, stats: { social: 3, confianza: 2 },
      boost: { key: 'gonzaPromoDay', val: day }
    },
    init_lucas_run: {
      stats: { constancia: 2 }, affinity: 2,
      plan: { id: 'lucas_park', label: '🏃 Trote con Lucas (Parque)', location: 'parque', tag: '🏃 Plan en el Parque' }
    },
    init_lucas_playlist: {
      stats: { intelecto: 3, constancia: 2 }, trust: 2,
      boost: { key: 'lucasPlaylistDay', val: day }
    },
    init_lucas_calm: {
      energy: 5, stats: { confianza: 3 }, trust: 2,
      boost: { key: 'lucasCalmDay', val: day }
    },
    init_marcos_gig: {
      stats: { intelecto: 2 }, trust: 2,
      boost: { key: 'freelanceBonus', val: 20, tag: '💻 +$20 en próximo trabajo PC' },
      flags: { marcosGigLastDay: day }
    },
    init_marcos_status: {
      stats: { confianza: 3 }, trust: 3,
      boost: { key: 'marcosStatusDay', val: day }
    },
    init_marcos_day30: {
      affinity: 3, stats: { social: 2 },
      flags: { preparedDay30Moment: true },
      customTag: '🎵 Momento Día 30 coordinado'
    },
    init_mama_food: {
      affinity: 2, energy: 10,
      foodStock: { ingredients: 1, snacks: 1 },
      boost: { key: 'mamaFoodDay', val: day }
    },
    init_mama_style: {
      trust: 2, stats: { estilo: 2, higiene: 2 },
      boost: { key: 'mamaTipDay', val: day }
    },
    init_mama_chat: {
      affinity: 2, energy: 4, stats: { confianza: 3 },
      boost: { key: 'mamaChatDay', val: day }
    },
    init_papa_advice: {
      trust: 2, stats: { constancia: 3, intelecto: 2 },
      money: (gameState.money < 120 && (gameState.stats?.constancia || 0) >= 25 && ((gameState.whatsappState?.waBoosts?.papaBonusDay || 0) <= day - 3)) ? 30 : 0,
      boost: { key: 'papaAdviceDay', val: day }
    },
    init_papa_status: {
      trust: 3, stats: { confianza: 3 },
      boost: { key: 'papaStatusDay', val: day }
    },
    init_papa_chat: {
      affinity: 2, energy: 4, stats: { social: 2 },
      boost: { key: 'papaChatDay', val: day }
    },
    init_checkin_real: {
      affinity: 2, stats: { social: 1 }
    }
  };
  if (optionId === 'init_marcos_gig') {
    gameState.whatsappState.waBoosts.marcosGigDay = day;
  }
  if (optionId === 'init_papa_advice' && map.init_papa_advice.money > 0) {
    gameState.whatsappState.waBoosts.papaBonusDay = day;
  }
  return map[optionId] || { affinity: 1, stats: { social: 1 } };
}

function buildFedeInitiativeNpcReply(npcId, category, fedeText, wokeUp = false, optionId = '') {
  const prefix = wokeUp ? '¡Perdón Fede, recién agarro el celu! ' : '';

  if (optionId === 'init_cami_cafe' || category === 'cafe') {
    return [`${prefix}¡De una! Cuando vayas por la Cafetería a la tarde me sumo y nos ponemos al día cara a cara ☕💛`];
  }
  if (optionId === 'init_cami_sincere' || category === 'honest') {
    const camiNote = (gameState.glowUp || 0) >= 35
      ? `${prefix}Se te re nota el cambio de energía hasta por mensaje, Fede. Me alegra muchísimo verte así, en serio 💛`
      : `${prefix}Gracias por decírmelo así, Fede. Posta se nota cuando alguien lo intenta en serio, y acá no tenés que esconder nada 💛`;
    return [camiNote];
  }
  if (optionId === 'init_cami_glowhint' || category === 'glow_hint') {
    const hintMsg = (gameState.glowUp || 0) >= 55
      ? `${prefix}¡Ay Fede! Entre los comentarios del barrio y lo seguro que sonás, ya no aguanto al Día 30 para verte ✨💛`
      : `${prefix}Mmm qué misterio... bueno, me dejás re intrigada para ver ese cambio el Día 30 👀💛`;
    return [hintMsg];
  }
  if (optionId === 'init_cami_reunion') {
    return [`${prefix}Obvio que sí. Apenas llegues al patio te reservo lugar al lado nuestro 😊`];
  }
  if (optionId === 'init_cami_insta' || category === 'insta') {
    return [`${prefix}¡Ay gracias, Fede! Me alegra un montón que te gustara, la subí re dudando 😊`];
  }

  if (optionId === 'init_coach_routine') {
    const g = gameState.glowUp || 0;
    const obs = g >= 40
      ? 'Ya se te ve otra postura y más espalda, así que subimos la exigencia: '
      : '';
    return [`${prefix}${obs}bajá el tiempo de descanso entre series y enfocá la técnica lenta. Te dejo el ajuste cargado para tu próximo entreno 💪`];
  }
  if (optionId === 'init_coach_recovery') {
    return [`${prefix}Hacé 5 minutos de respiración nasal profunda, dos vasos de agua y estirá espalda alta. Te despeja la cabeza al toque.`];
  }
  if (optionId === 'init_coach_challenge') {
    return [`${prefix}Trato hecho: pasate hoy por el gimnasio y clavá una serie limpia en zona óptima. Quiero ver ese progreso 🔥`];
  }

  if (optionId === 'init_tito_turno') {
    return [`${prefix}¡Por supuesto, m’hijo! Para usted el corte queda a precio amigo ($20). Cuando pase por la barbería lo dejamos impecable 💈`];
  }
  if (optionId === 'init_tito_style') {
    const cleanFace = (gameState.appearance?.faceRoundness || 4) <= 2;
    const tip = cleanFace
      ? 'Ya se le marcó mejor la mandíbula, campeón. Un degradé prolijo o cropped corto con barba pareja le va a quedar pintado.'
      : 'Por ahora le conviene perfilar bien patillas y barba corta prolija para afinar el rostro; hace magia al instante.';
    return [`${prefix}${tip}`];
  }
  if (optionId === 'init_tito_barrio') {
    const gossip = gameState.glowUp >= 35
      ? 'Ayer pasó Gonza a cortarse y dijo que te notó re cambiado. Hasta Cami preguntó cómo andabas, m’hijo 😉'
      : 'Estuvo Lucas por acá preguntando por vos. Todos esperan verte aparecer más seguido por el barrio.';
    return [`${prefix}${gossip}`];
  }

  if (optionId === 'init_gonza_canchita') {
    return [`${prefix}¡VAMOOO!! Me pongo las zapas y nos vemos en la Canchita. Ahí charlamos como antes hermano ⚽🔥`];
  }
  if (optionId === 'init_gonza_cafe') {
    return [`${prefix}¡INVITO YO HERMANO! Pasate por la Cafetería y el próximo café va por mi cuenta, ni lo discutas ☕😎`];
  }
  if (optionId === 'init_gonza_promo') {
    const react = (gameState.glowUp || 0) >= 35
      ? '¡Crack total! Igual el otro día te vi re distinto de pinta y postura, en el 30 más de uno se queda helado 🔥'
      : '¡Crack total! Necesitamos que estés firme con el hielo y la buena onda, con vos metido el asado ya levantó un 100% 🔥';
    return [`${prefix}${react}`];
  }

  if (optionId === 'init_lucas_run') {
    return [`${prefix}Me re sirve, Fede. Cuando vayas al Parque metemos trote parejo y te paso unos trucos de respiración para sumar aire 🏃`];
  }
  if (optionId === 'init_lucas_playlist') {
    return [`${prefix}Ahí te la pasé por privado. Cero letra, puro ritmo tranquilo para ordenar el cuarto o meter estudio sin distraerte 🎧`];
  }
  if (optionId === 'init_lucas_calm') {
    return [`${prefix}Pensalo por bloques de 24 horas: cumplí hoy con una cosa bien hecha y soltá la culpa. Eso baja el ruido al toque.`];
  }

  if (optionId === 'init_marcos_gig') {
    return [`${prefix}Justo un conocido necesita ordenar unas planillas hoy. Si laburás desde tu PC te dejo un plus de $20 asegurado 💻`];
  }
  if (optionId === 'init_marcos_status') {
    const g = gameState.glowUp || 0;
    const msg = g >= 55
      ? 'La posta: nadie esperaba este cambio tuyo. Entre los chicos ya dicen que volvés irreconocible para bien, seguí así.'
      : (g >= 25
        ? 'La posta: se nota que saliste del pozo y empezaste a cuidarte, pero todavía podés pulir presencia antes del 30.'
        : 'Sin vueltas: todavía te ven medio apagado. Metele a la ropa, higiene y entrenos que tenés margen para dar vuelta todo.');
    return [`${prefix}${msg}`];
  }
  if (optionId === 'init_marcos_day30') {
    return [`${prefix}Anotado en la hoja oficial del Día 30. Me viene bárbaro tenerte cubriendo ese momento con la banda 🎵`];
  }

  if (optionId === 'init_mama_food') {
    return [`${prefix}Ay qué alegría que me pidas comida de verdad, hijo 💕 Ya te separé ingredientes y fruta para que comas bien hoy.`];
  }
  if (optionId === 'init_mama_style') {
    return [`${prefix}Agua fría para la remera oscura, buen colgado apenas sale y un toque de plancha en cuello y mangas. Cambia todo al instante!`];
  }
  if (optionId === 'init_mama_chat') {
    return [`${prefix}Todo tranquilo por acá, Fede. Qué lindo que me escribas así de la nada, cuidate y tomá agua 💕`];
  }

  if (optionId === 'init_papa_advice') {
    const gaveCash = gameState.whatsappState?.waBoosts?.papaBonusDay === gameState.day;
    return [`${prefix}Separá lo necesario antes de gastar en pavadas y no negocies tu horario. ${gaveCash ? 'Como te veo firme, te pasé $30 de refuerzo.' : 'Sostené eso dos semanas seguidas y vas a notar la diferencia.'}`];
  }
  if (optionId === 'init_papa_status') {
    const g = gameState.glowUp || 0;
    const msg = g >= 50
      ? 'Se nota sin que me lo cuentes. Seguí con los pies en la tierra y llegás entero al 30.'
      : (g >= 28
        ? 'Bien. Vas saliendo de la comodidad, pero no aflojes ahora que recién arranca lo bueno.'
        : 'Con buenas intenciones no alcanza todavía, hijo. Demostrame constancia con hechos.');
    return [`${prefix}${msg}`];
  }
  if (optionId === 'init_papa_chat') {
    return [`${prefix}Un desastre como siempre, pero el domingo lo miramos tranquilos. Despejá la cabeza un rato, pibe.`];
  }

  return [`${prefix}¡Bien ahí, Fede! Me alegra verte activo y metiéndole pila al día.`];
}

function sendFedePrivateInitiative(npcId, optionId) {
  ensurePrivateLiveState();
  const st = gameState.whatsappState;
  const thread = ensurePrivateThread(npcId);
  const options = getFedeInitiativeOptions(npcId);
  const chosen = options.find(o => o.id === optionId);
  if (!chosen) return;

  // Caso 1: cierre rápido
  if (optionId === 'fu_bye') {
    const minute = Math.max(getClockMinutes(), (thread.messages[thread.messages.length - 1]?.timestampMinutes || 0) + 1);
    appendWhatsAppMessage(thread, {
      sender: 'Vos (Fede)', text: chosen.text, me: true, readByNpc: isNpcAwakeNow(npcId),
      family: 'social', timestampMinutes: minute
    });
    registerUsedReply(chosen.text);
    waOutgoingSound();
    delete st.privateFedeLive[npcId];
    if (isNpcAwakeNow(npcId)) {
      activeWhatsAppTyping = { kind: 'private', id: npcId };
      refreshPrivateUI(npcId, true);
      privateDripTimers[npcId] = setTimeout(() => {
        activeWhatsAppTyping = null;
        const bye = NPC_BYE_REPLIES[npcId] || '¡Dale, hablamos después!';
        appendWhatsAppMessage(thread, { sender: getSocialNpcName(npcId), text: bye, family: 'social', timestampMinutes: minute + 1 }, npcId);
        waIncomingSound();
        st.privateClosedCooldown[npcId] = { day: gameState.day, slot: getTimeSlotIndex(), awaitingFedeBye: false };
        saveGame();
        refreshPrivateUI(npcId, true);
      }, 550);
    } else {
      saveGame();
      refreshPrivateUI(npcId, true);
    }
    return;
  }

  // Caso 2: Fede dispara una historia pendiente directamente (desde fu_ask o init_bridge_arc)
  if (optionId === 'fu_ask' || optionId === 'init_bridge_arc') {
    const arc = findPrivateLiveArcFor(npcId);
    const minute = Math.max(getClockMinutes(), (thread.messages[thread.messages.length - 1]?.timestampMinutes || 0) + 1);
    appendWhatsAppMessage(thread, {
      sender: 'Vos (Fede)', text: chosen.text, me: true, readByNpc: true,
      family: 'social', timestampMinutes: minute
    });
    registerUsedReply(chosen.text);
    waOutgoingSound();
    delete st.privateFedeLive[npcId];
    if (arc && beginPrivateLiveArc(npcId, arc.id, { initiatedBy: 'fede', skipGreeting: true })) {
      const live = getPrivateLive(npcId);
      if (live && !arc.context?.length && arc.greeting?.[1]) {
        live.queue.unshift(arc.greeting[1].id);
      }
      refreshPrivateUI(npcId, true);
      dripPrivateLive(npcId);
      return;
    }
  }

  // Caso 3: confirmar plan / cerrar con impacto
  if (optionId === 'fu_confirm') {
    const minute = Math.max(getClockMinutes(), (thread.messages[thread.messages.length - 1]?.timestampMinutes || 0) + 1);
    const impactNote = applyWhatsAppConsequences({ affinity: 1, stats: { confianza: 1 } }, npcId);
    appendWhatsAppMessage(thread, {
      sender: 'Vos (Fede)', text: chosen.text, me: true, readByNpc: true,
      impactNote,
      family: 'social', timestampMinutes: minute
    });
    registerUsedReply(chosen.text);
    waOutgoingSound();
    delete st.privateFedeLive[npcId];
    st.privateClosedCooldown[npcId] = { day: gameState.day, slot: getTimeSlotIndex(), awaitingFedeBye: false };
    saveGame();
    refreshPrivateUI(npcId, true);
    return;
  }

  // Caso 4: Acción principal iniciada por Fede con impacto real
  const impactSpec = getInitiativeImpactSpec(npcId, optionId);
  const impactNote = applyWhatsAppConsequences(impactSpec, npcId);
  const minute = Math.max(getClockMinutes(), (thread.messages[thread.messages.length - 1]?.timestampMinutes || 0) + 1);
  const awake = isNpcAwakeNow(npcId);
  const myMsg = appendWhatsAppMessage(thread, {
    sender: 'Vos (Fede)',
    text: chosen.text,
    me: true,
    readByNpc: false,
    impactNote,
    family: 'social',
    timestampMinutes: minute
  });
  registerUsedReply(chosen.text);
  waOutgoingSound();
  thread.turnCount = (thread.turnCount || 0) + 1;
  st.lastInteraction[npcId] = gameState.day;

  if (!awake) {
    st.queuedFedeReplies[npcId] = {
      npcId,
      category: chosen.category,
      optionId,
      text: chosen.text,
      sentDay: gameState.day,
      sentMinute: minute
    };
    saveGame();
    refreshPrivateUI(npcId, true);
    return;
  }

  saveGame();
  refreshPrivateUI(npcId, true);
  setTimeout(() => {
    myMsg.readByNpc = true;
    activeWhatsAppTyping = { kind: 'private', id: npcId };
    refreshPrivateUI(npcId, true);

    privateDripTimers[npcId] = setTimeout(() => {
      activeWhatsAppTyping = null;
      const lines = buildFedeInitiativeNpcReply(npcId, chosen.category, chosen.text, false, optionId);
      const gavePapaBonus = optionId === 'init_papa_advice' && gameState.whatsappState?.waBoosts?.papaBonusDay === gameState.day;
      lines.forEach((line, i) => appendWhatsAppMessage(thread, {
        sender: getSocialNpcName(npcId),
        text: line,
        family: 'social',
        timestampMinutes: minute + 1 + i,
        ...(gavePapaBonus && i === lines.length - 1 ? { transferReceipt: { from: 'Papá', amount: 30 } } : {})
      }, npcId));
      st.privateFedeLive[npcId] = { step: 'awaiting_followup', category: chosen.category, optionId, lastText: chosen.text };
      waIncomingSound();
      saveGame();
      refreshPrivateUI(npcId, true);
    }, 620);
  }, 260);
}

/* ============================================================================
   PRESENCIA Y GUARDIA DE CONTENIDO
   ============================================================================ */
function privatePresenceLabel(npcId) {
  ensurePrivateLiveState();
  const st = gameState.whatsappState;
  const live = getPrivateLive(npcId);
  const thread = st.privateChats[npcId];
  if (activeWhatsAppTyping?.kind === 'private' && activeWhatsAppTyping.id === npcId) {
    return 'está escribiendo…';
  }
  if (live) {
    if (live.typing) return 'está escribiendo…';
    if (isWhatsAppConversationOpen('private', npcId)) return 'en línea';
    return 'te escribió · esperando respuesta';
  }
  if (st.queuedFedeReplies?.[npcId]) {
    return 'desconectado · responderá al conectarse';
  }
  if (isNpcAwakeNow(npcId)) {
    return 'en línea';
  }
  const last = thread?.messages?.[thread.messages.length - 1];
  return last ? `última vez hoy a las ${last.time || ''}` : 'última vez recientemente';
}

function validatePrivateLiveArcs() {
  const badStart = /^(¿|cuando |cómo (está|va) (el|la)|ya |listo |urgente|necesito que)/i;
  const seenIds = new Set();
  let problems = 0;
  Object.values(PRIVATE_LIVE_ARCS).forEach(arc => {
    const first = (arc.greeting?.[0]?.text || '').trim();
    if (!arc.greeting?.length || badStart.test(first)) {
      console.warn(`[V6.3] ARCO MAL ARMADO (no arranca con saludo): ${arc.id} → "${first}"`);
      problems += 1;
    }
    (arc.greeting || []).concat(arc.context || [], arc.close || [], arc.closeAfterIgnore || []).forEach(m => checkDup(m.id));
    (arc.core || []).forEach(step => {
      if (step.type === 'intervention') {
        checkDup(step.id);
        checkDup(`rx:${step.id}`);
        Object.values(step.replies || {}).forEach(r => checkDup(r.id));
        if (step.ignored) checkDup(step.ignored.id);
      } else if (step.type === 'reactions') {
        Object.values(step).forEach(v => {
          if (Array.isArray(v)) v.forEach(m => checkDup(m.id));
        });
      } else checkDup(step.id);
    });
    function checkDup(id) {
      if (!id) return;
      if (seenIds.has(id)) { console.warn(`[V6.3] ID DUPLICADO: ${id} (arco ${arc.id})`); problems += 1; }
      seenIds.add(id);
    }
  });
  return problems;
}