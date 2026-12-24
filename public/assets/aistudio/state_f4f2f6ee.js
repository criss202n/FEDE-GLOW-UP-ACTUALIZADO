/* ============================================================================
   0. CONFIGURACIÓN GLOBAL DE DEBUG
   ============================================================================ */
const DEBUG_MODE = false;

/* ============================================================================
   1. ESTADO ÚNICO, ENERGÍA POR RESISTENCIA Y MIGRACIÓN (V6.0)
   ============================================================================ */
const SAVE_KEY = 'fede_glowup_v5_save';
const LEGACY_KEYS = ['fede_glowup_v4_save', 'fede_glowup_v3_save'];
const SCHEMA_VERSION = 12;

const TIME_SLOTS = ['Mañana', 'Tarde', 'Noche'];
const CLOCK_LABELS = ['10:30', '13:30', '19:30']; // Compatibilidad con versiones anteriores
const WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

// Reloj del mundo: el jugador administra horas reales dentro del día del juego.
const DAY_START_MINUTES = 10 * 60 + 30; // 10:30
const MORNING_END_MINUTES = 13 * 60 + 30; // 13:30
const AFTERNOON_END_MINUTES = 19 * 60 + 30; // 19:30
const DAY_END_MINUTES = 24 * 60; // 24:00
const SLOT_START_MINUTES = [DAY_START_MINUTES, MORNING_END_MINUTES, AFTERNOON_END_MINUTES];
const SLOT_END_MINUTES = [MORNING_END_MINUTES, AFTERNOON_END_MINUTES, DAY_END_MINUTES];

const TRAVEL_DURATION_MINUTES = {
  casa: 0, bano: 0, tienda_personal: 10, peluqueria: 15,
  gimnasio: 20, parque: 15, tienda_ropa: 25, cafeteria: 15,
  centro_comercial: 30, colegio_reencuentro: 0
};

function getClockMinutes(state = gameState) {
  if (state && Number.isFinite(state.clockMinutes)) {
    return Math.max(DAY_START_MINUTES, Math.min(DAY_END_MINUTES, Math.floor(state.clockMinutes)));
  }
  const oldIndex = state && Number.isFinite(state.timeOfDayIndex) ? state.timeOfDayIndex : 0;
  return SLOT_START_MINUTES[Math.max(0, Math.min(2, oldIndex))];
}

function getTimeSlotIndex(minutes = getClockMinutes()) {
  if (minutes < MORNING_END_MINUTES) return 0;
  if (minutes < AFTERNOON_END_MINUTES) return 1;
  return 2;
}

function syncClockState(state = gameState) {
  if (!state) return;
  state.clockMinutes = getClockMinutes(state);
  state.timeOfDayIndex = getTimeSlotIndex(state.clockMinutes);
}

function formatClock(minutes = getClockMinutes()) {
  const safe = Math.max(0, Math.min(DAY_END_MINUTES, Math.floor(minutes)));
  if (safe === DAY_END_MINUTES) return '00:00';
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function formatDuration(minutes) {
  const m = Math.max(0, Math.round(minutes || 0));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (h && rest) return `${h} h ${rest} min`;
  if (h) return `${h} h`;
  return `${rest} min`;
}

function formatDurationCompact(minutes) {
  const m = Math.max(0, Math.round(minutes || 0));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return h ? `${h}h${rest ? ` ${rest}m` : ''}` : `${rest}m`;
}

function getTimeRemainingInSlot(state = gameState) {
  const now = getClockMinutes(state);
  return Math.max(0, SLOT_END_MINUTES[getTimeSlotIndex(now)] - now);
}

function getTimeRemainingInDay(state = gameState) {
  return Math.max(0, DAY_END_MINUTES - getClockMinutes(state));
}

function canSpendGameTime(minutes, actionLabel = 'esa actividad', notify = true) {
  const cost = Math.max(0, Math.ceil(minutes || 0));
  const remaining = getTimeRemainingInDay();
  if (cost > remaining) {
    if (notify) showInlineToast(`⏰ No alcanza el tiempo para ${actionLabel}. Quedan ${formatDuration(remaining)} del día. Podés pasar de turno o volver mañana.`);
    return false;
  }
  return true;
}

function spendGameTime(minutes, actionLabel = 'actividad') {
  const cost = Math.max(0, Math.ceil(minutes || 0));
  if (!canSpendGameTime(cost, actionLabel, true)) return false;
  const oldSlot = getTimeSlotIndex();
  gameState.clockMinutes = Math.min(DAY_END_MINUTES, getClockMinutes() + cost);
  syncClockState(gameState);
  return { minutes: cost, oldSlot, newSlot: gameState.timeOfDayIndex, crossedSlot: gameState.timeOfDayIndex !== oldSlot };
}

function getTravelDuration(from, to) {
  if (!from || !to || from === to) return 0;
  if ((from === 'casa' || from === 'bano') && (to === 'casa' || to === 'bano')) return 0;
  if (to === 'casa' || to === 'bano') return TRAVEL_DURATION_MINUTES[from] || 15;
  return TRAVEL_DURATION_MINUTES[to] || 15;
}

function getMaxEnergy(state = gameState) {
  const end = state && state.physique ? state.physique.endurance : 14;
  return clampVal(70 + Math.floor(end * 0.7), 75, 160);
}


function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    day: 1,
    timeOfDayIndex: 0,
    clockMinutes: DAY_START_MINUTES,
    location: 'casa',
    unlockedLocations: ['casa', 'bano'],
    money: 180,
    energy: 65,
    phase: 'INTRO',
    selectedOption: null,
    day30Step: 0,
    glowUp: 2,
    chattedToday: {},
    contactedToday: {},
    coffeeTodayCount: 0,
    dailyAppearanceBonus: 0,
    routines: {
      gymShift: 'Tarde'
    },
    stats: {
      higiene: 18,
      estilo: 15,
      confianza: 16,
      social: 20,
      constancia: 14,
      intelecto: 18
    },
    physique: JSON.parse(JSON.stringify(INITIAL_PHYSIQUE)),
    appearance: JSON.parse(JSON.stringify(INITIAL_APPEARANCE)),
    roomState: JSON.parse(JSON.stringify(INITIAL_ROOM_STATE)),
    pendingDeliveries: [],
    transactions: [],
    socialPosts: [],
    instagramState: {
      viewedPosts: [],
      viewedProfiles: {},
      dailyFeed: {},
      stalkHistory: [],
      generatedPosts: {},
      usedPostIds: []
    },
    whatsappState: {
      privateChats: {},
      groupChat: { messages: [], lastProcessedDay: 0 },
      conversationContexts: {},
      openTopics: {},
      pendingFollowUps: [],
      unreadMessages: {},
      lastInteraction: {},
      seenMessages: [],
      activeConversation: null,
      processedDays: {},
      processedSocialPostIds: [],
      waPlans: {},
      waBoosts: {}
    },
    socialThoughts: [],
    amazonWishlist: [],
    promoGroupReplies: {},
    foodStock: { ingredients: 0, snacks: 0 },
    dailyActivityUses: { home: {}, bathroom: {} },
    inventory: [
      'stained_tee_item',
      'worn_sneakers_item',
      'starter_bedding_item',
      'starter_curtains_item',
      'starter_posters_item',
      'starter_wood_chair_item',
      'starter_desk_lamp_item',
      'starter_small_rug_item',
      'starter_plants_item'
    ],
    equipped: {
      top: 'stained_tee',
      bottom: 'worn_pants',
      shoes: 'worn_sneakers',
      accessory: 'none',
      haircut: 'hippie_long',
      beard: 'full'
    },
    relationships: {
      cami: {
        affinity: 2,
        trust: 18,
        suspicion: 0,
        status: 'Conocidos',
        lastInteractionDay: null,
        lastLocation: null,
        opinion: 'Te recuerda del colegio, pero espera hechos antes de volver a engancharse.',
        memories: []
      },
      gonza: {
        affinity: 35,
        trust: 45,
        suspicion: 0,
        status: 'Amistad',
        lastInteractionDay: null,
        lastLocation: null,
        opinion: 'Quiere verte bien y le gustaría que vuelvas a salir.',
        memories: []
      },
      lucas: {
        affinity: 22,
        trust: 30,
        suspicion: 0,
        status: 'Conocidos',
        lastInteractionDay: null,
        lastLocation: null,
        opinion: 'Tranquilo, espera charlar sin presiones.',
        memories: []
      },
      marcos: {
        affinity: 12,
        trust: 20,
        suspicion: 0,
        status: 'Conocidos',
        lastInteractionDay: null,
        lastLocation: null,
        opinion: 'Observa si seguís igual que antes.',
        memories: []
      },
      barbero: {
        affinity: 18,
        trust: 25,
        suspicion: 0,
        status: 'Conocidos',
        lastInteractionDay: null,
        lastLocation: null,
        opinion: 'Sabe que podés dar un giro enorme con buen corte.',
        memories: []
      },
      coach: {
        affinity: 15,
        trust: 20,
        suspicion: 0,
        status: 'Conocidos',
        lastInteractionDay: null,
        lastLocation: null,
        opinion: 'Valora la constancia por encima del peso inicial.',
        memories: []
      },
      mama: {
        affinity: 45,
        trust: 65,
        suspicion: 0,
        status: 'Familia',
        lastInteractionDay: null,
        lastLocation: null,
        opinion: 'Te quiere ver sano, descansado y con el cuarto en orden.',
        memories: []
      },
      papa: {
        affinity: 35,
        trust: 50,
        suspicion: 0,
        status: 'Familia',
        lastInteractionDay: null,
        lastLocation: null,
        opinion: 'Valora la disciplina, el trabajo y que cumplas lo que prometés.',
        memories: []
      },
      santi: {
        affinity: -10,
        trust: 10,
        suspicion: 0,
        status: 'Rival',
        lastInteractionDay: null,
        lastLocation: null,
        opinion: 'Le encanta hacerse notar y te mira por encima del hombro.',
        memories: []
      }
    },
    triggeredEvents: {},
    momentsLog: [],
    flags: {
      day1GroupReply: null,
      camiChatsDone: {},
      goalFocus: null,
      roomCleaned: false,
      skincareStarted: false,
      haircutStyle: null,
      contactsAdopted: false,
      workoutStarted: false,
      socialInitiative: false,
      sleepRoutine: false,
      closetPurged: false,
      nutritionImproved: false,
      postedPhoto: false,
      selfiesUnlocked: false,
      selfieBreakthroughSeen: false,
      quoteLikesBonusClaimed: 0,
      postureTrained: false,
      messagedCamiEarly: false,
      camiRepliedWarm: false,
      camiAlmostRecognizedAtGym: false,
      camiStoppedGoingSameGym: false,
      camiRecognizedEarly: false,
      camiCoffeeInvite: false,
      changedGymShiftToMorning: false,
      preparedStories: false,
      outfitChosen: null,
      reunionEntrance: null,
      camiTalkChoice: null,
      socialPostEventSeen: false,
      socialMediaUsed: false,
      parentCheckInDays: {},
      santiGroupDays: {}
    },
    history: [],
    seenCinematics: {},
    relationshipState: {
      camiAffinity: 0,
      friendsRespect: 0
    },
    milestones: []
  };
}

let gameState;

function migrateSaveObject(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  const merged = {
    ...base,
    ...raw,
    schemaVersion: SCHEMA_VERSION,
    day: typeof raw.day === 'number' && raw.day >= 1 && raw.day <= 30 ? raw.day : 1,
    clockMinutes: Number.isFinite(raw.clockMinutes)
      ? Math.max(DAY_START_MINUTES, Math.min(DAY_END_MINUTES, Math.floor(raw.clockMinutes)))
      : SLOT_START_MINUTES[Math.max(0, Math.min(2, Number.isFinite(raw.timeOfDayIndex) ? raw.timeOfDayIndex : 0))],
    timeOfDayIndex: getTimeSlotIndex(Number.isFinite(raw.clockMinutes)
      ? Math.max(DAY_START_MINUTES, Math.min(DAY_END_MINUTES, Math.floor(raw.clockMinutes)))
      : SLOT_START_MINUTES[Math.max(0, Math.min(2, Number.isFinite(raw.timeOfDayIndex) ? raw.timeOfDayIndex : 0))]),
    unlockedLocations: Array.isArray(raw.unlockedLocations) ? raw.unlockedLocations : base.unlockedLocations,
    money: typeof raw.money === 'number' ? raw.money : base.money,
    coffeeTodayCount: typeof raw.coffeeTodayCount === 'number' ? raw.coffeeTodayCount : 0,
    dailyAppearanceBonus: Number.isFinite(raw.dailyAppearanceBonus) ? clampVal(raw.dailyAppearanceBonus, 0, 20) : 0,
    chattedToday: raw.chattedToday && typeof raw.chattedToday === 'object' ? raw.chattedToday : {},
    contactedToday: raw.contactedToday && typeof raw.contactedToday === 'object' ? raw.contactedToday : {},
    routines: { ...base.routines, ...(raw.routines || {}) },
    stats: { ...base.stats, ...(raw.stats || {}) },
    physique: { ...base.physique, ...(raw.physique || {}) },
    appearance: { ...base.appearance, ...(raw.appearance || {}) },
    roomState: {
      ...base.roomState,
      ...(raw.roomState || {}),
      fliesLevel: Number.isFinite(raw.roomState?.fliesLevel) ? clampVal(raw.roomState.fliesLevel, 0, 8) : Math.max(0, (raw.roomState?.trashLevel ?? base.roomState.trashLevel) * 2),
      odorLevel: Number.isFinite(raw.roomState?.odorLevel) ? clampVal(raw.roomState.odorLevel, 0, 8) : Math.max(0, (raw.roomState?.trashLevel ?? base.roomState.trashLevel) + 2),
      dustLevel: Number.isFinite(raw.roomState?.dustLevel) ? clampVal(raw.roomState.dustLevel, 0, 5) : 4,
      laundryLevel: Number.isFinite(raw.roomState?.laundryLevel) ? clampVal(raw.roomState.laundryLevel, 0, 5) : 4,
      decorations: Array.isArray(raw.roomState?.decorations) ? raw.roomState.decorations : [],
      slots: raw.roomState?.slots && typeof raw.roomState.slots === 'object'
        ? { ...INITIAL_ROOM_SLOTS, ...raw.roomState.slots }
        : { ...INITIAL_ROOM_SLOTS }
    },
    pendingDeliveries: Array.isArray(raw.pendingDeliveries) ? raw.pendingDeliveries : [],
    transactions: Array.isArray(raw.transactions) ? raw.transactions.slice(-100) : [],
    socialPosts: Array.isArray(raw.socialPosts) ? raw.socialPosts.slice(-30) : [],
    instagramState: {
      ...base.instagramState,
      ...(raw.instagramState || {}),
      viewedPosts: Array.isArray(raw.instagramState?.viewedPosts) ? raw.instagramState.viewedPosts.slice(-200) : [],
      viewedProfiles: raw.instagramState?.viewedProfiles && typeof raw.instagramState.viewedProfiles === 'object' ? raw.instagramState.viewedProfiles : {},
      dailyFeed: raw.instagramState?.dailyFeed && typeof raw.instagramState.dailyFeed === 'object' ? raw.instagramState.dailyFeed : {},
      stalkHistory: Array.isArray(raw.instagramState?.stalkHistory) ? raw.instagramState.stalkHistory.slice(-100) : [],
      generatedPosts: raw.instagramState?.generatedPosts && typeof raw.instagramState.generatedPosts === 'object' ? raw.instagramState.generatedPosts : {},
      usedPostIds: Array.isArray(raw.instagramState?.usedPostIds) ? Array.from(new Set(raw.instagramState.usedPostIds)).slice(-300) : []
    },
    whatsappState: {
      ...base.whatsappState,
      ...(raw.whatsappState || {}),
      privateChats: raw.whatsappState?.privateChats && typeof raw.whatsappState.privateChats === 'object' ? raw.whatsappState.privateChats : {},
      groupChat: {
        ...base.whatsappState.groupChat,
        ...(raw.whatsappState?.groupChat || {}),
        messages: Array.isArray(raw.whatsappState?.groupChat?.messages) ? raw.whatsappState.groupChat.messages.slice(-500) : []
      },
      conversationContexts: raw.whatsappState?.conversationContexts && typeof raw.whatsappState.conversationContexts === 'object' ? raw.whatsappState.conversationContexts : {},
      openTopics: raw.whatsappState?.openTopics && typeof raw.whatsappState.openTopics === 'object' ? raw.whatsappState.openTopics : {},
      pendingFollowUps: Array.isArray(raw.whatsappState?.pendingFollowUps) ? raw.whatsappState.pendingFollowUps.slice(-60) : [],
      unreadMessages: raw.whatsappState?.unreadMessages && typeof raw.whatsappState.unreadMessages === 'object' ? raw.whatsappState.unreadMessages : {},
      lastInteraction: raw.whatsappState?.lastInteraction && typeof raw.whatsappState.lastInteraction === 'object' ? raw.whatsappState.lastInteraction : {},
      seenMessages: Array.isArray(raw.whatsappState?.seenMessages) ? Array.from(new Set(raw.whatsappState.seenMessages)).slice(-300) : [],
      processedDays: raw.whatsappState?.processedDays && typeof raw.whatsappState.processedDays === 'object' ? raw.whatsappState.processedDays : {},
      processedSocialPostIds: Array.isArray(raw.whatsappState?.processedSocialPostIds) ? Array.from(new Set(raw.whatsappState.processedSocialPostIds)).slice(-100) : [],
      waPlans: raw.whatsappState?.waPlans && typeof raw.whatsappState.waPlans === 'object' ? raw.whatsappState.waPlans : {},
      waBoosts: raw.whatsappState?.waBoosts && typeof raw.whatsappState.waBoosts === 'object' ? raw.whatsappState.waBoosts : {}
    },
    socialThoughts: Array.isArray(raw.socialThoughts) ? raw.socialThoughts.slice(-80) : [],
    amazonWishlist: Array.isArray(raw.amazonWishlist) ? Array.from(new Set(raw.amazonWishlist)) : [],
    promoGroupReplies: raw.promoGroupReplies && typeof raw.promoGroupReplies === 'object' ? raw.promoGroupReplies : {},
    foodStock: {
      ingredients: Number.isFinite(raw.foodStock?.ingredients) ? Math.max(0, Math.floor(raw.foodStock.ingredients)) : 0,
      snacks: Number.isFinite(raw.foodStock?.snacks) ? Math.max(0, Math.floor(raw.foodStock.snacks)) : 0
    },
    dailyActivityUses: raw.dailyActivityUses && typeof raw.dailyActivityUses === 'object'
      ? { home: { ...(raw.dailyActivityUses.home || {}) }, bathroom: { ...(raw.dailyActivityUses.bathroom || {}) } }
      : { home: {}, bathroom: {} },
    inventory: Array.isArray(raw.inventory)
      ? Array.from(new Set([
          'stained_tee_item',
          'worn_sneakers_item',
          ...(raw.roomState?.slots ? [] : STARTER_ROOM_ITEMS.map(x => x.id)),
          ...raw.inventory
        ]))
      : base.inventory,
    equipped: {
      ...base.equipped,
      ...(raw.equipped || {}),
      top: raw.equipped?.top || raw.appearance?.clothingState || base.equipped.top,
      shoes: raw.equipped?.shoes || raw.appearance?.shoeState || base.equipped.shoes,
      accessory: raw.equipped?.accessory || raw.appearance?.accessory || base.equipped.accessory,
      haircut: raw.equipped?.haircut || raw.appearance?.hairState || base.equipped.haircut,
      beard: raw.equipped?.beard || raw.appearance?.beardState || base.equipped.beard
    },
    relationships: {
      cami: { ...base.relationships.cami, ...(raw.relationships?.cami || {}), memories: Array.isArray(raw.relationships?.cami?.memories) ? raw.relationships.cami.memories : [] },
      gonza: { ...base.relationships.gonza, ...(raw.relationships?.gonza || {}), memories: Array.isArray(raw.relationships?.gonza?.memories) ? raw.relationships.gonza.memories : [] },
      lucas: { ...base.relationships.lucas, ...(raw.relationships?.lucas || {}), memories: Array.isArray(raw.relationships?.lucas?.memories) ? raw.relationships.lucas.memories : [] },
      marcos: { ...base.relationships.marcos, ...(raw.relationships?.marcos || {}), memories: Array.isArray(raw.relationships?.marcos?.memories) ? raw.relationships.marcos.memories : [] },
      barbero: { ...base.relationships.barbero, ...(raw.relationships?.barbero || {}), memories: Array.isArray(raw.relationships?.barbero?.memories) ? raw.relationships.barbero.memories : [] },
      coach: { ...base.relationships.coach, ...(raw.relationships?.coach || {}), memories: Array.isArray(raw.relationships?.coach?.memories) ? raw.relationships.coach.memories : [] },
      mama: { ...base.relationships.mama, ...(raw.relationships?.mama || {}), memories: Array.isArray(raw.relationships?.mama?.memories) ? raw.relationships.mama.memories : [] },
      papa: { ...base.relationships.papa, ...(raw.relationships?.papa || {}), memories: Array.isArray(raw.relationships?.papa?.memories) ? raw.relationships.papa.memories : [] },
      santi: { ...base.relationships.santi, ...(raw.relationships?.santi || {}), memories: Array.isArray(raw.relationships?.santi?.memories) ? raw.relationships.santi.memories : [] }
    },
    triggeredEvents: raw.triggeredEvents && typeof raw.triggeredEvents === 'object' ? raw.triggeredEvents : {},
    momentsLog: Array.isArray(raw.momentsLog) ? raw.momentsLog : [],
    flags: {
      ...base.flags,
      ...(raw.flags || {}),
      selfiesUnlocked: Boolean(raw.flags?.selfiesUnlocked || raw.flags?.postedPhoto),
      selfieBreakthroughSeen: Boolean(raw.flags?.selfieBreakthroughSeen || raw.flags?.postedPhoto),
      quoteLikesBonusClaimed: Number.isFinite(raw.flags?.quoteLikesBonusClaimed) ? Math.max(0, Math.floor(raw.flags.quoteLikesBonusClaimed)) : 0,
      parentCheckInDays: raw.flags?.parentCheckInDays && typeof raw.flags.parentCheckInDays === 'object' ? raw.flags.parentCheckInDays : {},
      santiGroupDays: raw.flags?.santiGroupDays && typeof raw.flags.santiGroupDays === 'object' ? raw.flags.santiGroupDays : {},
      camiChatsDone: raw.flags?.camiChatsDone && typeof raw.flags.camiChatsDone === 'object' ? raw.flags.camiChatsDone : {}
    },
    relationshipState: { ...base.relationshipState, ...(raw.relationshipState || {}) },
    milestones: Array.isArray(raw.milestones) ? raw.milestones : [],
    history: Array.isArray(raw.history) ? raw.history : [],
    seenCinematics: raw.seenCinematics && typeof raw.seenCinematics === 'object' ? raw.seenCinematics : {}
  };

  if (!raw.roomState?.slots) {
    for (const decVal of merged.roomState.decorations) {
      const it = getRoomItemByIdOrVal(decVal);
      if (it && it.roomSlot) merged.roomState.slots[it.roomSlot] = it.val;
    }
    for (const invId of merged.inventory) {
      const it = getRoomItemByIdOrVal(invId);
      if (it && it.roomSlot && !it.isStarter) merged.roomState.slots[it.roomSlot] = it.val;
    }
  }
  syncRoomDecorationsFromSlots(merged.roomState);

  if (merged.phase === 'END_DAY') merged.phase = 'FREE_TIME';
  merged.energy = clampVal(typeof raw.energy === 'number' ? raw.energy : base.energy, 0, getMaxEnergy(merged));

  if (merged.day < 30 && merged.location === 'colegio_reencuentro') {
    merged.location = 'casa';
  }
  syncUnlockedLocationsByDay(merged);
  return merged;
}

function syncRoomDecorationsFromSlots(roomState = gameState?.roomState) {
  if (!roomState) return;
  if (!roomState.slots || typeof roomState.slots !== 'object') {
    roomState.slots = { ...INITIAL_ROOM_SLOTS };
  }
  const roomSlotVals = new Set(getAllRoomSlotItems().map(it => it.val));
  const preservedOther = (Array.isArray(roomState.decorations) ? roomState.decorations : []).filter(v => !roomSlotVals.has(v));
  const activeVals = ROOM_SLOTS.map(s => roomState.slots[s.id]).filter(Boolean);
  roomState.decorations = Array.from(new Set([...preservedOther, ...activeVals]));
  roomState.bedUpgrade = roomState.slots.bedding === 'fresh_bedding';
  if (roomState.slots.ambient_lamp === 'warm_cozy') {
    roomState.lightingState = 'warm_cozy';
  } else if (roomState.lightingState === 'warm_cozy') {
    roomState.lightingState = roomState.windowState === 'open' ? 'daylight' : 'cave_blue';
  }
}

function syncUnlockedLocationsByDay(state = gameState) {
  for (const [locId, meta] of Object.entries(LOCATION_CATALOG)) {
    if (locId === 'colegio_reencuentro') {
      if (state.day >= 30 && !state.unlockedLocations.includes(locId)) {
        state.unlockedLocations.push(locId);
      }
      continue;
    }
    if (state.day >= meta.unlockDay && !state.unlockedLocations.includes(locId)) {
      state.unlockedLocations.push(locId);
    }
  }
}

function addNPCMemory(npcId, text, state = gameState) {
  const rel = state.relationships[npcId];
  if (!rel) return;
  if (!Array.isArray(rel.memories)) rel.memories = [];
  const entry = `Día ${state.day}: ${text}`;
  if (!rel.memories.includes(entry)) {
    rel.memories.push(entry);
  }
  rel.lastInteractionDay = state.day;
  rel.lastLocation = LOCATION_CATALOG[state.location]?.name || state.location;
}

function saveGame() {
  try {
    gameState.schemaVersion = SCHEMA_VERSION;
    localStorage.setItem(SAVE_KEY, JSON.stringify(gameState));
  } catch (e) {
    console.warn('No se pudo guardar en localStorage', e);
  }
}

function loadGame() {
  try {
    let rawStr = localStorage.getItem(SAVE_KEY);
    if (!rawStr) {
      for (const k of LEGACY_KEYS) {
        const old = localStorage.getItem(k);
        if (old) {
          rawStr = old;
          break;
        }
      }
    }
    if (!rawStr) return false;
    const parsed = JSON.parse(rawStr);
    gameState = migrateSaveObject(parsed);
    saveGame();
    return true;
  } catch (e) {
    return false;
  }
}

function clampVal(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(v)));
}
