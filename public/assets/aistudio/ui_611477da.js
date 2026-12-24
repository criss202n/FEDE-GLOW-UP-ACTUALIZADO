function updateHUD() {
  syncClockState(gameState);
  const dayStr = String(gameState.day).padStart(2, '0');
  const currentMinutes = getClockMinutes();
  const slotIndex = getTimeSlotIndex(currentMinutes);
  const slotName = TIME_SLOTS[slotIndex] || 'Mañana';
  const slotIcon = slotIndex === 0 ? '☀️' : (slotIndex === 1 ? '🌤️' : '🌙');
  const maxE = getMaxEnergy(gameState);
  const slotLength = SLOT_END_MINUTES[slotIndex] - SLOT_START_MINUTES[slotIndex];
  const slotRemaining = getTimeRemainingInSlot();

  document.getElementById('hud-day-text').textContent = `DÍA ${dayStr}/30`;
  document.getElementById('hud-time-pill').textContent = `${slotIcon} ${slotName.toUpperCase()} • ${formatClock(currentMinutes)}`;
  document.getElementById('hud-money-pill').textContent = `$${gameState.money}`;
  document.getElementById('hud-energy-val').textContent = `${gameState.energy}/${maxE}`;
  document.getElementById('hud-energy-bar').style.width = `${clampVal((gameState.energy / maxE) * 100, 0, 100)}%`;
  document.getElementById('hud-muscle-val').textContent = gameState.physique.muscleMass;
  document.getElementById('hud-muscle-bar').style.width = `${gameState.physique.muscleMass}%`;
  const timeLeftEl = document.getElementById('hud-time-left');
  const timeBarEl = document.getElementById('hud-time-bar');
  if (timeLeftEl) timeLeftEl.textContent = formatDurationCompact(slotRemaining);
  if (timeBarEl) timeBarEl.style.width = `${clampVal((slotRemaining / slotLength) * 100, 0, 100)}%`;
  document.getElementById('hud-glow-pct').textContent = `${gameState.glowUp}%`;
  document.getElementById('hud-glow-bar').style.width = `${gameState.glowUp}%`;
  document.getElementById('hud-stage-label').textContent = getStageInfo(gameState.glowUp).label;

  const locMeta = LOCATION_CATALOG[gameState.location] || LOCATION_CATALOG.casa;
  const weekday = WEEKDAYS[getWeekdayIndex(gameState.day)];
  document.getElementById('ctx-location-name').textContent = `${locMeta.name} (${weekday})`;

  const modePill = document.getElementById('ctx-mode-pill');
  const exploreBtn = document.getElementById('btn-open-world');
  const phoneBtn = document.getElementById('btn-open-phone');
  const allowed = isWorldExplorationAllowed();

  exploreBtn.disabled = !allowed;
  phoneBtn.disabled = !allowed;

  const unreadTotal = typeof getTotalUnreadPhoneCount === 'function' ? getTotalUnreadPhoneCount() : 0;
  const prevUnread = Number(phoneBtn.dataset.unreadCount || 0);
  phoneBtn.dataset.unreadCount = String(unreadTotal);
  phoneBtn.innerHTML = unreadTotal > 0
    ? `📱<span class="hud-phone-badge${unreadTotal > prevUnread ? ' badge-pulse' : ''}">${unreadTotal > 9 ? '9+' : unreadTotal}</span>`
    : '📱';

  if (allowed) {
    modePill.textContent = 'LIBRE • ADMINISTRÁ TU DÍA';
    modePill.className = 'ctx-status-pill ctx-status-free';
  } else {
    modePill.textContent = 'EN ESCENA';
    modePill.className = 'ctx-status-pill ctx-status-story';
  }
}

function renderGame() {
  syncUnlockedLocationsByDay(gameState);
  syncClockState(gameState);
  if (isWorldExplorationAllowed() && typeof processSocialBackground === 'function') {
    processSocialBackground();
  }
  pumpGroupThread();
  pumpPrivateLive(); // chat vivo privado: segundo plano por reloj del juego
  if (typeof pumpInstagramLive === 'function') pumpInstagramLive();
  updateHUD();
  const ep = EPISODES[gameState.day - 1];
  if (!ep) return;

  if (ep.isFinaleEpisode) {
    renderDay30Episode();
    return;
  }

  const activeChoice = gameState.selectedOption === 'A'
    ? ep.choiceA
    : (gameState.selectedOption === 'B' ? ep.choiceB : (gameState.selectedOption === 'C' ? getEmergencyZeroChoice() : null));

  const locMeta = LOCATION_CATALOG[gameState.location] || LOCATION_CATALOG.casa;
  const currentScene = (gameState.phase === 'ACTION' && activeChoice)
    ? activeChoice.actionScene
    : (gameState.phase === 'INTRO' ? ep.scene : locMeta.scene);

  document.getElementById('scene-bg-layer').innerHTML = renderScenarioSVG(currentScene, gameState.roomState);
  renderNPCsInStage();

  const charLayer = document.getElementById('character-layer');
  const pose = gameState.phase === 'ACTION' ? 'action' : (gameState.glowUp >= 60 ? 'confident' : 'idle');
  charLayer.innerHTML = renderFedeSVG(gameState.appearance, pose, gameState.physique);
  charLayer.className = gameState.phase === 'ACTION' ? 'anim-action-bounce' : 'anim-idle';

  document.getElementById('ep-title').textContent = ep.title;
  const phaseBadge = document.getElementById('ep-phase-badge');
  const narrativeBox = document.getElementById('ep-narrative');
  const controlsArea = document.getElementById('ep-controls-area');
  const speechBubble = document.getElementById('speech-bubble');
  const actionBanner = document.getElementById('action-banner');

  actionBanner.style.display = 'none';
  speechBubble.style.display = 'block';

  if (gameState.phase === 'INTRO') {
    phaseBadge.textContent = 'ESCENA';
    phaseBadge.style.background = '#e0f2fe';
    document.getElementById('speaker-name').textContent = ep.speaker;
    document.getElementById('speech-text').textContent = ep.speech;
    narrativeBox.textContent = ep.narrative;
    controlsArea.innerHTML = `
      <button class="main-btn" onclick="advanceToDecision()">CONTINUAR ESCENA ▶</button>
    `;
  } else if (gameState.phase === 'DECISION') {
    phaseBadge.textContent = 'DECISIÓN';
    phaseBadge.style.background = '#fef08a';
    document.getElementById('speaker-name').textContent = 'TU TURNO';
    document.getElementById('speech-text').textContent = 'Elegí cómo actúa Fede hoy:';
    narrativeBox.textContent = ep.narrative;

    const costA = ep.choiceA.moneyDelta < 0 ? Math.abs(ep.choiceA.moneyDelta) : 0;
    const costB = ep.choiceB.moneyDelta < 0 ? Math.abs(ep.choiceB.moneyDelta) : 0;
    const durationA = getEpisodeActionDuration(ep, 'A', ep.choiceA);
    const durationB = getEpisodeActionDuration(ep, 'B', ep.choiceB);
    const moneyA = gameState.money >= costA;
    const moneyB = gameState.money >= costB;
    const timeAAvailable = canSpendGameTime(durationA, 'esta decisión', false);
    const timeBAvailable = canSpendGameTime(durationB, 'esta decisión', false);
    const canA = moneyA && timeAAvailable;
    const canB = moneyB && timeBAvailable;
    const timeA = `<div style="font-size:9.5px; font-weight:900; color:#475569; margin-top:4px;">⏱ ${formatDuration(durationA)} • ⚡ ${ep.choiceA.energyDelta > 0 ? '+' : ''}${ep.choiceA.energyDelta || 0}</div>`;
    const timeB = `<div style="font-size:9.5px; font-weight:900; color:#475569; margin-top:4px;">⏱ ${formatDuration(durationB)} • ⚡ ${ep.choiceB.energyDelta > 0 ? '+' : ''}${ep.choiceB.energyDelta || 0}</div>`;

    const lockA = canA ? '' : (!moneyA ? `<div class="choice-lock-tag">🔒 Faltan $${costA - gameState.money}</div>` : `<div class="choice-lock-tag">⏰ No queda tiempo suficiente</div>`);
    const lockB = canB ? '' : (!moneyB ? `<div class="choice-lock-tag">🔒 Faltan $${costB - gameState.money}</div>` : `<div class="choice-lock-tag">⏰ No queda tiempo suficiente</div>`);

    const emergencyBtn = (!moneyA && !moneyB)
      ? `<button class="main-btn" style="margin-top:6px; background:#fce7f3; font-size:11.5px;" onclick="selectOption('C')">💸 Sin saldo suficiente: Ahorrar hoy sin gastar ($0)</button>`
      : '';

    controlsArea.innerHTML = `
      <div class="decision-grid">
        <div class="vs-badge">VS</div>
        <div class="choice-card choice-a ${canA ? '' : 'choice-disabled'}" onclick="${canA ? "selectOption('A')" : `showInlineToast('No te alcanza el dinero ($${costA}). Trabajá en tiempo libre para juntar plata.')`}">
          <div class="choice-svg-box">${getChoiceIllustrationSVG(ep.choiceA.icon)}</div>
          <div class="choice-label">${ep.choiceA.label}</div>
          ${timeA}
          ${lockA}
        </div>
        <div class="choice-card choice-b ${canB ? '' : 'choice-disabled'}" onclick="${canB ? "selectOption('B')" : `showInlineToast('No te alcanza el dinero ($${costB}). Trabajá en tiempo libre para juntar plata.')`}">
          <div class="choice-svg-box">${getChoiceIllustrationSVG(ep.choiceB.icon)}</div>
          <div class="choice-label">${ep.choiceB.label}</div>
          ${timeB}
          ${lockB}
        </div>
      </div>
      ${emergencyBtn}
    `;
  } else if (gameState.phase === 'ACTION') {
    phaseBadge.textContent = 'ACCIÓN';
    phaseBadge.style.background = '#fed7aa';
    speechBubble.style.display = 'none';
    actionBanner.style.display = 'block';
    actionBanner.textContent = activeChoice.actionText;
    narrativeBox.textContent = activeChoice.actionText;
    controlsArea.innerHTML = `<div style="text-align:center; font-weight:900; font-size:12.5px; color:#64748b; padding:12px;">⏳ Ejecutando acción...</div>`;
  } else if (gameState.phase === 'RESULT') {
    phaseBadge.textContent = 'RESULTADO';
    phaseBadge.style.background = '#bbf7d0';
    const lastHist = gameState.history[gameState.history.length - 1];
    const rText = (lastHist && lastHist.resolvedText) ? lastHist.resolvedText : activeChoice.resultText;

    document.getElementById('speaker-name').textContent = 'FEDE';
    document.getElementById('speech-text').textContent = gameState.glowUp >= 45 ? '¡Vamos que se nota el progreso!' : 'Paso a paso, pero firme.';
    narrativeBox.textContent = rText;

    let pillsHTML = '';
    const gDelta = activeChoice.glowDelta || 0;
    pillsHTML += `<span class="delta-pill delta-glow">GLOW UP ${gDelta >= 0 ? '+' : ''}${gDelta}%</span>`;
    if (activeChoice.moneyDelta) {
      pillsHTML += `<span class="delta-pill ${activeChoice.moneyDelta > 0 ? 'delta-pos' : 'delta-neg'}">${activeChoice.moneyDelta > 0 ? '+' : ''}$${activeChoice.moneyDelta}</span>`;
    }
    for (const [k, v] of Object.entries(activeChoice.statsDelta || {})) {
      if (v !== 0) {
        pillsHTML += `<span class="delta-pill ${v > 0 ? 'delta-pos' : 'delta-neg'}">${k.toUpperCase()} ${v > 0 ? '+' : ''}${v}</span>`;
      }
    }

    controlsArea.innerHTML = `
      <div class="deltas-row" style="margin-bottom:6px;">${pillsHTML}</div>
      <button class="main-btn btn-continue" onclick="finishEpisodeResult()">SEGUIR CON EL DÍA ▶</button>
    `;
  } else if (gameState.phase === 'ROOM_WINDOW_DECISION') {
    phaseBadge.textContent = 'DECISIÓN AMBIENTAL';
    phaseBadge.style.background = '#bae6fd';
    document.getElementById('speaker-name').textContent = 'FEDE';
    document.getElementById('speech-text').textContent = 'Bueno... ahora que sacamos parte del desastre, ¿abrimos esta ventana o seguimos en modo cueva?';
    narrativeBox.textContent = 'Elige cómo queda el ambiente. Abrirla deja entrar luz y aire; mantenerla cerrada conserva el cuarto más oscuro y cargado. Esta decisión modifica el escenario de forma permanente.';
    const canOpen = canSpendGameTime(10, 'abrir la ventana y ventilar', false);
    const timeMeta = '<div style="font-size:9.5px;font-weight:900;color:#475569;margin-top:4px;">⏱ 10 min • ⚡ 0</div>';
    controlsArea.innerHTML = `
      <div class="decision-grid">
        <div class="vs-badge">VS</div>
        <div class="choice-card choice-a" onclick="${canOpen ? "chooseRoomWindow('open')" : "showInlineToast('No queda tiempo para completar esta decisión hoy.')"}">
          <div class="choice-svg-box"><svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#bae6fd"/><rect x="29" y="5" width="32" height="39" fill="#7dd3fc" stroke="#111827" stroke-width="3"/><path d="M29 5 L12 0 L12 42 L29 44 Z M61 5 L78 0 L78 42 L61 44 Z" fill="#f9a8d4" stroke="#111827" stroke-width="2"/><path d="M8 13 L22 18 M70 18 L84 12" stroke="#f59e0b" stroke-width="3"/></svg></div>
          <div class="choice-label">🌬️ ABRIR VENTANA</div>${timeMeta}
          <div class="home-activity-note">Entra aire y luz; baja el olor y se van las moscas.</div>
        </div>
        <div class="choice-card choice-b" onclick="chooseRoomWindow('closed')">
          <div class="choice-svg-box"><svg viewBox="0 0 90 50" width="80" height="42"><rect width="90" height="50" fill="#334155"/><rect x="28" y="4" width="34" height="40" fill="#0f172a" stroke="#111827" stroke-width="3"/><path d="M28 4 L62 44 M62 4 L28 44" stroke="#64748b" stroke-width="3"/><path d="M18 18 Q10 12 18 6 M74 39 Q83 30 75 23" stroke="#a3a3a3" stroke-width="2" fill="none"/></svg></div>
          <div class="choice-label">🪟 DEJARLA CERRADA</div>${timeMeta}
          <div class="home-activity-note">Se conserva la penumbra y el aire sigue cargado.</div>
        </div>
      </div>
    `;
  } else if (gameState.phase === 'ROOM_WINDOW_RESULT') {
    phaseBadge.textContent = 'RESULTADO';
    phaseBadge.style.background = '#bbf7d0';
    document.getElementById('speaker-name').textContent = 'FEDE';
    const opened = gameState.roomState.windowState === 'open';
    document.getElementById('speech-text').textContent = opened ? '¡AIRE FRESCO! Esto ya parece una habitación de alguien que vive en 2026.' : 'Bueno... por lo menos ya no hay cajas de pizza por todos lados. La ventana sigue clausurada emocionalmente.';
    narrativeBox.textContent = opened
      ? `La ventana quedó abierta. Nivel de moscas: ${gameState.roomState.fliesLevel}/6. Olor residual: ${gameState.roomState.odorLevel}/5. La escena se actualizará de forma permanente.`
      : `La ventana quedó cerrada. Nivel de moscas: ${gameState.roomState.fliesLevel}/6. Olor residual: ${gameState.roomState.odorLevel}/5. La habitación está más ordenada, pero el aire no se renovó.`;
    controlsArea.innerHTML = `<button class="main-btn btn-continue" onclick="finishRoomWindowResult()">CONTINUAR AL TIEMPO LIBRE ▶</button>`;
  } else if (gameState.phase === 'FREE_TIME') {
    const slotName = TIME_SLOTS[gameState.timeOfDayIndex] || 'Mañana';
    const isNight = gameState.timeOfDayIndex === 2;
    phaseBadge.textContent = isNight ? 'NOCHE' : slotName.toUpperCase();
    phaseBadge.style.background = isNight ? '#ddd6fe' : '#bbf7d0';

    const maxE = getMaxEnergy(gameState);
    const presentHere = getPresentNPCs(gameState).map(id => NPCS_DB[id]?.name).filter(Boolean);
    const presentText = presentHere.length ? `Aquí ahora: ${presentHere.join(', ')} (tocalos para hablar).` : 'No hay conocidos cerca ahora.';

    document.getElementById('speaker-name').textContent = 'FEDE';
    const timeLeftSlot = getTimeRemainingInSlot();
    const timeLeftDay = getTimeRemainingInDay();
    document.getElementById('speech-text').textContent = `Son las ${formatClock()} (${slotName}). Tengo ${gameState.energy}/${maxE} de energía y ${formatDuration(timeLeftSlot)} antes del próximo turno.`;
    narrativeBox.textContent = `Estás en ${locMeta.name}. ${presentText} Te quedan ${formatDuration(timeLeftDay)} del día. Cada actividad y traslado consume tiempo además de energía; elegí cómo aprovecharlo.`;

    const nextSlotIndex = gameState.timeOfDayIndex + 1;
    const nextSlotLabel = gameState.timeOfDayIndex === 0 ? 'TARDE' : (gameState.timeOfDayIndex === 1 ? 'NOCHE' : '');
    const minutesToSkip = nextSlotLabel ? Math.max(0, SLOT_START_MINUTES[nextSlotIndex] - getClockMinutes()) : 0;
    const slotBtn = nextSlotLabel
      ? `<button class="main-btn" style="flex:1; font-size:10.5px; background:#bae6fd;" onclick="advanceDaytimeSlot()">⏭️ ${nextSlotLabel} (-${formatDurationCompact(minutesToSkip)})</button>`
      : '';
    const homeBtn = gameState.location !== 'casa'
      ? `<button class="main-btn" style="flex:1; font-size:11px; background:#fef08a;" onclick="goHomeQuick()">🏠 CASA</button>`
      : '';

    controlsArea.innerHTML = `
      <div style="display:flex; gap:5px;">
        <button class="main-btn btn-secondary" style="flex:1.4; font-size:11.5px;" onclick="openWorldModal('places')">🧭 IR / HACER</button>
        ${slotBtn}
        ${homeBtn}
        <button class="main-btn btn-sleep" style="flex:1; font-size:11px;" onclick="sleepAndNextDay()">🌙 DORMIR</button>
      </div>
    `;
  }
}


function renderDailyActivityCard(scope, id) {
  const def = DAILY_ACTIVITY_DEFS[scope]?.[id];
  if (!def) return '';
  if (!gameState.dailyActivityUses) gameState.dailyActivityUses = { home: {}, bathroom: {} };
  const uses = gameState.dailyActivityUses[scope] || {};
  const usedKey = def.limitKey || id;
  const used = uses[usedKey] || 0;
  const capped = Number.isFinite(def.limit) && used >= def.limit;
  const hasReq = (!def.requiredItem || gameState.inventory.includes(def.requiredItem)) && (!def.requiredAny || hasAnyInventoryItem(def.requiredAny)) && (!def.requiredFood || (gameState.foodStock[def.requiredFood] || 0) > 0);
  const timeOK = canSpendGameTime(def.duration, def.title, false);
  const energyOK = gameState.energy >= (def.energyCost || 0);
  const moneyOK = gameState.money >= (def.moneyCost || 0);
  const disabled = capped || !hasReq || !timeOK || !energyOK || !moneyOK;
  let reason = capped ? 'Límite diario alcanzado' : (!hasReq ? (def.requiredFood ? `Sin stock: comprá ${def.requiredFood === 'ingredients' ? 'ingredientes' : 'snacks'} en el supermercado` : 'Falta un producto: compralo en una tienda física') : (!timeOK ? 'No queda tiempo suficiente' : (!energyOK ? 'Energía insuficiente' : (!moneyOK ? `Faltan $${(def.moneyCost || 0)-gameState.money}` : ''))));
  return `<div class="shop-item-card ${disabled ? 'locked-card' : ''}">
    <div style="flex:1;min-width:0;"><div style="font-size:11.5px;font-weight:900;">${def.title}</div><div style="font-size:10px;color:#475569;">${def.desc}</div>${reason ? `<div style="font-size:9px;color:#b91c1c;font-weight:900;margin-top:2px;">${reason}</div>` : ''}</div>
    <button class="mini-action-btn" ${disabled ? 'disabled' : ''} onclick="performDailyActivity('${scope}','${id}')">${capped ? 'HECHO' : 'HACER'}</button>
  </div>`;
}

/* ============================================================================
   ANIMACIONES ESPECÍFICAS PARA ACCIONES DE FEDE EN CASA Y BAÑO
   ============================================================================ */

function switchWorldTab(tab) {
  const loc = LOCATION_CATALOG[gameState.location] || LOCATION_CATALOG.casa;
  const shopTabButton = document.getElementById('tab-loc-shop');
  shopTabButton.style.display = loc.hasPhysicalShop ? '' : 'none';
  if (tab === 'shop' && !loc.hasPhysicalShop) tab = 'activities';
  activeWorldTab = tab;
  document.getElementById('tab-loc-places').classList.toggle('active', tab === 'places');
  document.getElementById('tab-loc-activities').classList.toggle('active', tab === 'activities');
  document.getElementById('tab-loc-shop').classList.toggle('active', tab === 'shop');
  document.getElementById('tab-loc-npcs').classList.toggle('active', tab === 'npcs');

  syncClockState(gameState);
  const slotIndex = gameState.timeOfDayIndex;
  const slotName = TIME_SLOTS[slotIndex] || 'Mañana';
  const slotIcon = slotIndex === 0 ? '☀️' : (slotIndex === 1 ? '🌤️' : '🌙');
  const maxE = getMaxEnergy(gameState);

  document.getElementById('world-modal-title').textContent = `🧭 ${loc.name}`;
  document.getElementById('free-time-banner-text').textContent = `${slotIcon} ${slotName} • ${formatClock()} • Quedan ${formatDuration(getTimeRemainingInSlot())} del turno • ⚡ ${gameState.energy}/${maxE}`;

  const advBtn = document.getElementById('btn-advance-slot-modal');
  if (slotIndex >= 2) {
    advBtn.disabled = true;
    advBtn.textContent = '🌙 Ya es noche';
  } else {
    const skipMinutes = Math.max(0, SLOT_START_MINUTES[slotIndex + 1] - getClockMinutes());
    advBtn.disabled = skipMinutes <= 0;
    advBtn.textContent = `⏭️ Pasar a ${TIME_SLOTS[slotIndex + 1]} (-${formatDuration(skipMinutes)})`;
  }

  const container = document.getElementById('world-tab-content');

  if (tab === 'places') {
    const allLocs = Object.values(LOCATION_CATALOG);
    container.innerHTML = allLocs.map(item => {
      const st = getLocationStatus(item.id, gameState);
      const travelMins = getTravelDuration(gameState.location, item.id);
      const hasTravelTime = canSpendGameTime(travelMins, `viajar a ${item.name}`, false);
      const isAvailable = st.status === LOCATION_STATES.AVAILABLE && hasTravelTime;
      const isCurrent = st.status === LOCATION_STATES.CURRENT;

      let statusLabel = '';
      if (isCurrent) statusLabel = 'ESTÁS AQUÍ';
      else if (st.status === LOCATION_STATES.LOCKED) statusLabel = 'BLOQUEADO';
      else if (st.status === LOCATION_STATES.UNAVAILABLE) statusLabel = st.reasonCode === 'GYM_SHIFT' ? 'NO ES TU TURNO' : 'CERRADO AHORA';
      else if (st.status === LOCATION_STATES.STORY_ONLY) statusLabel = 'SOLO HISTORIA';
      else {
        const travelMins = getTravelDuration(gameState.location, item.id);
        statusLabel = hasTravelTime ? `IR (${formatDuration(travelMins)}${item.travelEnergyCost ? ` • -${item.travelEnergyCost}⚡` : ''}${item.travelMoneyCost ? ` • -$${item.travelMoneyCost}` : ''})` : 'SIN TIEMPO';
      }

      let presentHint = '';
      if (st.status !== LOCATION_STATES.LOCKED) {
        const tempState = { ...gameState, location: item.id };
        const who = getPresentNPCs(tempState).map(id => NPCS_DB[id]?.name).filter(Boolean);
        if (who.length) {
          presentHint = `<div style="font-size:10px; color:#0284c7; font-weight:900;">👤 Allí ahora: ${who.join(', ')}</div>`;
        }
      }

      let gymShiftControls = '';
      if (item.id === 'gimnasio' && st.status !== LOCATION_STATES.LOCKED) {
        const tardeLocked = !!gameState.flags?.camiStoppedGoingSameGym;
        gymShiftControls = `
          <div style="margin-top:4px; display:flex; gap:4px; align-items:center; flex-wrap:wrap;">
            <span style="font-size:10px; font-weight:900;">Horario preferido (${gameState.routines.gymShift}):</span>
            ${TIME_SLOTS.map(sh => {
              const isLocked = sh === 'Tarde' && tardeLocked;
              return `<button class="mini-action-btn" style="padding:2px 5px; font-size:9.5px; ${gameState.routines.gymShift === sh ? 'background:#34d399;' : ''} ${isLocked ? 'opacity:0.5;cursor:not-allowed;' : ''}" ${isLocked ? 'disabled title="Se libera después de ver a Cami en la Cafetería"' : ''} onclick="setGymShift('${sh}')">${isLocked ? '🔒 ' : ''}${sh}</button>`;
            }).join('')}
            ${tardeLocked ? '<span style="font-size:9px;color:#b45309;font-weight:800;width:100%;">Turno Tarde pausado hasta ver a Cami en la Cafetería.</span>' : ''}
          </div>
        `;
      }

      return `
        <div class="shop-item-card ${!isAvailable && !isCurrent ? 'locked-card' : ''}">
          <div style="flex:1;">
            <div style="font-size:12px; font-weight:900;">${item.name}</div>
            <div style="font-size:10.5px; color:#475569;">${st.status === LOCATION_STATES.LOCKED ? st.reason : item.desc}</div>
            ${st.status === LOCATION_STATES.UNAVAILABLE ? `<div style="font-size:10px; color:#dc2626; font-weight:800;">${st.reason}</div>` : ''}
            ${presentHint}
            ${gymShiftControls}
          </div>
          <button class="mini-action-btn" ${!isAvailable ? 'disabled' : ''} onclick="travelToLocation('${item.id}')">
            ${statusLabel}
          </button>
        </div>
      `;
    }).join('');
  } else if (tab === 'activities') {
    const here = gameState.location;
    const waBoosts = gameState.whatsappState?.waBoosts || {};
    const waPlans = gameState.whatsappState?.waPlans || {};
    const barberServicePrices = gameState.day >= 26
      ? `Completo $${getBarberCutPrice('fade')} / bordes $${getBarberCutPrice('combed')}`
      : `Degradé $${getBarberCutPrice('fade')} / clásico $${getBarberCutPrice('styled')}`;
    const gymEnergyCost = Math.max(5, (hasCoachFriendPerk(gameState) ? 9 : 12) - (waBoosts.gymPower ? 3 : 0));
    const freelancePay = 45 + (waBoosts.freelanceBonus || 0);
    let html = `<p style="font-size:11.5px; font-weight:700; color:#475569;">Actividades y trabajos en <strong>${loc.name}</strong>:</p>`;

    if (here === 'gimnasio') {
      const currentGymSlot = TIME_SLOTS[getTimeSlotIndex()] || 'Tarde';
      const gymShiftWarning = getGymShiftMismatchMessage(currentGymSlot);
      html += `
        <div class="shop-item-card">
          <div>
            <div style="font-size:12px; font-weight:900;">💪 Entrenar Fuerza y Resistencia</div>
            <div style="font-size:10.5px; color:#475569;">90 min • -${gymEnergyCost} ⚡ ${hasCoachFriendPerk(gameState) ? '(Bono Coach Nico)' : ''}${waBoosts.gymPower ? ' • Rutina WhatsApp (+2 Fuerza/Músculo)' : ''}${waPlans.nico_gym ? ' • 🎯 Desafío de Nico pendiente' : ''}${gameState.inventory.includes('creatine') ? ' • Creatina: +1 Fuerza' : ''} • Sube músculo, fuerza y energía máxima</div>
            ${gymShiftWarning ? `<div style="margin-top:5px; color:#b91c1c; font-size:10px; font-weight:900;">⚠️ ${gymShiftWarning}${(currentGymSlot === 'Tarde' && gameState.flags?.camiStoppedGoingSameGym) ? ' (Tarde pausado hasta ver a Cami en la Cafetería; podés pasarte a Noche o volver a Casa.)' : ` <button type="button" class="mini-action-btn" style="padding:1px 6px;font-size:9px;margin-left:3px;background:#fef08a;" onclick="setGymShift('${currentGymSlot}'); switchWorldTab('activities');">Cambiar a ${currentGymSlot}</button>`}</div>` : ''}
          </div>
          <button class="mini-action-btn" ${!canSpendGameTime(90, 'entrenar en el gimnasio', false) ? 'disabled' : ''} onclick="closeModal('world-modal'); openGymMinigame();">ENTRENAR</button>
        </div>
      `;
    } else if (here === 'casa') {
      const currentSlots = gameState.roomState?.slots || INITIAL_ROOM_SLOTS;
      const usedSlotsCount = ROOM_SLOTS.filter(s => Boolean(currentSlots[s.id])).length;
      html += `
        <div style="background:#fef3c7;border:2px solid #111827;border-radius:10px;padding:7px;font-size:10.5px;font-weight:800;">🏠 En casa podés trabajar o estudiar en la PC, cocinar con provisiones, ordenar el cuarto y descansar. Stock: 🥕 ${gameState.foodStock.ingredients} ingredientes • 🍎 ${gameState.foodStock.snacks} snacks.</div>
        <div class="shop-item-card">
          <div><div style="font-size:12px;font-weight:900;">🪑 Slots del Cuarto (${usedSlotsCount}/${ROOM_SLOTS.length} sitios ocupados)</div><div style="font-size:10.5px;color:#475569;">Colocá, guardá o vendé muebles y objetos del Bazar por sitio.</div></div>
          <button class="mini-action-btn" style="background:#bae6fd;" onclick="closeModal('world-modal'); openWardrobeModal('room');">ORGANIZAR</button>
        </div>
        <div class="shop-item-card">
          <div><div style="font-size:12px;font-weight:900;">💻 Trabajo desde la PC (+$${freelancePay})</div><div style="font-size:10.5px;color:#475569;">2 h • -${gameState.roomState.decorations.includes('ergonomic_chair') ? 16 : 18} ⚡ • +2 Constancia${waBoosts.freelanceBonus ? ` • 📱 Dato de Marcos (+$${waBoosts.freelanceBonus})` : ''}</div></div>
          <button class="mini-action-btn" ${gameState.energy < (gameState.roomState.decorations.includes('ergonomic_chair') ? 16 : 18) || !canSpendGameTime(120, 'trabajar desde la PC', false) ? 'disabled' : ''} onclick="doWorkJob('freelance')">TRABAJAR</button>
        </div>
        ${renderDailyActivityCard('home','cook')}
        ${renderDailyActivityCard('home','cleanRoom')}
        ${renderDailyActivityCard('home','homeWorkout')}
        ${renderDailyActivityCard('home','hobby')}
        ${renderDailyActivityCard('home','study')}
        ${renderDailyActivityCard('home','healthySnack')}
        ${renderDailyActivityCard('home','proteinShake')}
        ${renderDailyActivityCard('home','nap')}
        ${renderDailyActivityCard('home','gaming')}
        ${renderDailyActivityCard('home','laundry')}
        ${renderDailyActivityCard('home','mirrorPractice')}
        ${renderDailyActivityCard('home','music')}
        <div style="background:#e0f2fe;border:2px solid #111827;border-radius:10px;padding:7px;font-size:10.5px;font-weight:800;">🛍️ Las compras se hacen en locales. Guardá productos empaquetados en la lista de Amazon para acordarte; usá Delivery para comida lista.${(gameState.pendingDeliveries || []).length ? `<br>📦 Paquetes en camino: ${gameState.pendingDeliveries.length}` : ''}</div>
      `;
    } else if (here === 'bano') {
      html += `
        <div style="background:#cffafe;border:2px solid #111827;border-radius:10px;padding:7px;font-size:10.5px;font-weight:800;">🚿 El baño es tu espacio de cuidado personal. Comprá los productos de higiene en Farmacia &amp; Cuidado; Amazon solo sirve para guardarlos en tu lista.</div>
        ${renderDailyActivityCard('bathroom','quickShower')}
        ${renderDailyActivityCard('bathroom','fullShower')}
        ${renderDailyActivityCard('bathroom','teeth')}
        ${renderDailyActivityCard('bathroom','faceWash')}
        ${renderDailyActivityCard('bathroom','skincare')}
        ${renderDailyActivityCard('bathroom','hair')}
        ${renderDailyActivityCard('bathroom','shave')}
        ${renderDailyActivityCard('bathroom','perfume')}
        ${renderDailyActivityCard('bathroom','nails')}
      `;
    } else if (here === 'peluqueria') {
      html += `
        <div class="shop-item-card">
          <div>
            <div style="font-size:12px; font-weight:900;">✂️ Corte y Perfilado con Don Tito (${barberServicePrices})</div>
            <div style="font-size:10.5px; color:#475569;">60 min • ${(hasBarberFriendPerk(gameState) || waBoosts.barberPromo) ? '🏷️ ¡Precio Amigo aplicado!' : 'Precio según el estilo elegido. Vista previa antes de confirmar.'}${waPlans.tito_barber ? ' • 🎯 Turno de WhatsApp (+2 Estilo)' : ''}</div>
          </div>
          <button class="mini-action-btn" ${!canSpendGameTime(60, 'hacerte el corte', false) ? 'disabled' : ''} onclick="closeModal('world-modal'); openBarberMinigame();">CORTAR</button>
        </div>
      `;
    } else if (here === 'parque') {
      html += `
        <div class="shop-item-card">
          <div>
            <div style="font-size:12px; font-weight:900;">🏃‍♂️ Trote Activo al Aire Libre</div>
            <div style="font-size:10.5px; color:#475569;">60 min • -10 ⚡ • +5 Resistencia (sube tu Energía Máx) y -3 Grasa ${hasLucasFriendPerk(gameState) ? '(+Bono Lucas)' : ''}${waPlans.lucas_park ? ' • 🎯 Plan con Lucas (+3 Resistencia, +4 Afinidad)' : ''}</div>
          </div>
          <button class="mini-action-btn" ${gameState.energy < 10 || !canSpendGameTime(60, 'salir a correr', false) ? 'disabled' : ''} onclick="doParkRun()">CORRER</button>
        </div>
        <div class="shop-item-card">
          <div>
            <div style="font-size:12px; font-weight:900;">🚲 Reparto / Pasear Perros (+$40)</div>
            <div style="font-size:10.5px; color:#475569;">2 h 30 min • Consume 22 ⚡ • +3 Resistencia y -2 Grasa</div>
          </div>
          <button class="mini-action-btn" ${gameState.energy < 22 || !canSpendGameTime(150, 'hacer un reparto', false) ? 'disabled' : ''} onclick="doWorkJob('delivery')">TRABAJAR</button>
        </div>
      `;
    } else if (here === 'canchita') {
      html += `
        <div class="shop-item-card">
          <div><div style="font-size:12px;font-weight:900;">⚽ Jugar un rato con los chicos</div><div style="font-size:10.5px;color:#475569;">60 min • -8 ⚡ • +4 Social y +2 Confianza${waPlans.gonza_canchita ? ' • 🎯 Plan con Gonza (+5 Afinidad, +3 Social, +3 Confianza)' : ''}</div></div>
          <button class="mini-action-btn" ${gameState.energy < 8 || !canSpendGameTime(60, 'jugar en la canchita', false) ? 'disabled' : ''} onclick="doCanchitaActivity()">JUGAR</button>
        </div>
      `;
    } else if (here === 'cafeteria') {
      const gonzaPresentPerk = hasGonzaFriendPerk(gameState) && getPresentNPCs(gameState).includes('gonza');
      const cafePrice = (gonzaPresentPerk || waBoosts.freeCoffee) ? 0 : 15;
      const coffeeCapped = gameState.coffeeTodayCount >= 2;
      const camiHere = getPresentNPCs(gameState).includes('cami');
      html += `
        <div class="shop-item-card">
          <div>
            <div style="font-size:12px; font-weight:900;">☕ Tomar un Café (${cafePrice === 0 ? 'INVITA GONZA' : '$15'})</div>
            <div style="font-size:10.5px; color:#475569;">${coffeeCapped ? 'Ya tomaste 2 cafés hoy (máx. diario)' : `45 min • Recupera +${waBoosts.freeCoffee ? 16 : 12} ⚡ (máx. 2 cafés/día)${waPlans.cami_cafe ? (camiHere ? ' • 💛 ¡Cami está acá: cumple el café pendiente!' : ' • 🎯 Café pendiente con Cami (vení cuando esté)') : ''}`}</div>
          </div>
          <button class="mini-action-btn" ${coffeeCapped || gameState.money < cafePrice || !canSpendGameTime(45, 'tomar un café', false) ? 'disabled' : ''} onclick="doCafeRest(${cafePrice})">PEDIR</button>
        </div>
        <div class="shop-item-card">
          <div>
            <div style="font-size:12px; font-weight:900;">☕ Ayudante de Barra (+$55)</div>
            <div style="font-size:10.5px; color:#475569;">4 h • Consume 22 ⚡ • +3 Social</div>
          </div>
          <button class="mini-action-btn" ${gameState.energy < 22 || !canSpendGameTime(240, 'trabajar en la cafetería', false) ? 'disabled' : ''} onclick="doWorkJob('barista')">TRABAJAR</button>
        </div>
      `;
    } else if (here === 'centro_comercial') {
      const meetsReq = gameState.stats.estilo >= 28 || gameState.stats.confianza >= 28;
      html += `
        <div class="shop-item-card">
          <div>
            <div style="font-size:12px; font-weight:900;">🛍️ Promotor / Encargo Comercial (+$75)</div>
            <div style="font-size:10.5px; color:#475569;">${meetsReq ? '3 h • Consume 24 ⚡ • +2 Confianza' : 'Requiere Estilo 28+ o Confianza 28+ para el puesto'}</div>
          </div>
          <button class="mini-action-btn" ${!meetsReq || gameState.energy < 24 || !canSpendGameTime(180, 'hacer un encargo comercial', false) ? 'disabled' : ''} onclick="doWorkJob('promo')">TRABAJAR</button>
        </div>
      `;
    } else {
      html += `<p style="font-size:11.5px; font-weight:800; color:#0284c7;">Revisá la pestaña Tienda para comprar artículos en este lugar.</p>`;
    }

    html += `
      <div style="background:#f1f5f9; border:2px solid #cbd5e1; border-radius:9px; padding:7px; font-size:10.5px; font-weight:800; color:#334155;">
        💼 <strong>Trabajos disponibles por zona:</strong><br>
        • Casa: Trabajo en PC (+$45 / -18⚡ / 2 h)<br>
        • Parque (Día 8+): Reparto/Perros (+$40 / -22⚡ / 2 h 30 min)<br>
        • Cafetería (Día 13+): Barra (+$55 / -22⚡ / 4 h)<br>
        • Centro Comercial (Día 16+): Promotor (+$75 / -24⚡ / 3 h)
      </div>
    `;

    container.innerHTML = html;
  } else if (tab === 'shop') {
    const here = gameState.location;
    if (!loc.availableTimes.includes(slotName)) {
      container.innerHTML = `<p style="font-size:12px;font-weight:800;color:#b91c1c;">${loc.name} está cerrado en este turno. Los locales comerciales abren por la mañana o por la tarde.</p>`;
      return;
    }
    const localItems = SHOP_CATALOG.filter(it => it.locations.includes(here));
    if (!localItems.length) {
      container.innerHTML = `<p style="font-size:12px;font-weight:700;color:#475569;">No hay productos disponibles en <strong>${loc.name}</strong>.</p>`;
      return;
    }

    container.innerHTML = `
      <div style="background:#dcfce7;border:2px solid #111827;border-radius:9px;padding:7px;font-size:10.5px;font-weight:900;">🛍️ COMPRA PRESENCIAL • Estás en ${loc.name}. Elegí un artículo del local.</div>
      <div style="font-size:12px; font-weight:900;">Saldo disponible: <span style="color:#059669;">$${gameState.money}</span></div>
      ${localItems.map(item => {
        const isFoodStock = item.slot === 'food_stock';
        const isOwned = !isFoodStock && (gameState.inventory.includes(item.id) || (item.slot === 'bath_item' && gameState.roomState.decorations.includes(item.val)));
        const isPending = (gameState.pendingDeliveries || []).some(x => x.itemId === item.id);
        const duration = 25;
        const canBuy = !isOwned && !isPending && gameState.money >= item.price && canSpendGameTime(duration, 'hacer esta compra', false);
        const slotMeta = item.roomSlot ? getRoomSlotMeta(item.roomSlot) : null;
        const currentOccupantVal = item.roomSlot ? gameState.roomState?.slots?.[item.roomSlot] : null;
        const occupantItem = currentOccupantVal ? getRoomItemByIdOrVal(currentOccupantVal) : null;
        const slotLine = slotMeta
          ? ` • Sitio: ${slotMeta.name}${occupantItem && occupantItem.id !== item.id ? ` (reemplaza: ${occupantItem.name})` : ''}`
          : '';
        return `
          <div class="shop-item-card ${isOwned || isPending ? 'locked-card' : ''}">
            <div style="flex:1;min-width:0;">
              <div style="font-size:12px; font-weight:900;">${item.name} ($${item.price})</div>
              <div style="font-size:10.5px; color:#475569;">${item.desc}</div>
              <div style="font-size:9.5px;font-weight:900;color:#64748b;">${isFoodStock ? `En casa: ${gameState.foodStock[item.val] || 0}` : (isOwned ? 'Ya lo tenés' : 'Disponible en este local')}${slotLine} • ${duration} min</div>
            </div>
            <button class="mini-action-btn" ${!canBuy ? 'disabled' : ''} onclick="buyShopItem('${item.id}')">
              ${isOwned ? 'ADQUIRIDO' : (isPending ? 'EN CAMINO' : `COMPRAR (${duration} min)`)}
            </button>
          </div>
        `;
      }).join('')}
    `;
  } else {
    const presentIds = getPresentNPCs(gameState);
    container.innerHTML = Object.values(NPCS_DB).map(npc => {
      const rel = gameState.relationships[npc.id] || { affinity: 0, trust: 20, suspicion: 0, status: 'Conocidos', opinion: '', memories: [] };
      const isHere = presentIds.includes(npc.id);
      const contacted = !!gameState.contactedToday[npc.id];
      const chatted = !!gameState.chattedToday[npc.id];
      const whatsappThread = gameState.whatsappState?.privateChats?.[npc.id];
      const canContinueWhatsApp = !!whatsappThread && whatsappThread.status !== 'finished';

      let perkBadge = '';
      if (npc.id === 'barbero' && hasBarberFriendPerk(gameState)) perkBadge = '<span class="perk-chip">🏷️ Amigo: Corte a $20</span>';
      if (npc.id === 'coach' && hasCoachFriendPerk(gameState)) perkBadge = '<span class="perk-chip">💪 Amigo: -Energía y +Fuerza</span>';
      if (npc.id === 'lucas' && hasLucasFriendPerk(gameState)) perkBadge = '<span class="perk-chip">🏃 Amigo: +Resistencia al trotar</span>';
      if (npc.id === 'gonza' && hasGonzaFriendPerk(gameState)) perkBadge = '<span class="perk-chip">☕ Amigo: Te invita el café</span>';

      const memHTML = (rel.memories && rel.memories.length)
        ? rel.memories.slice(-2).map(m => `<div class="memory-chip">🧠 ${m}</div>`).join(' ')
        : '';

      const actionButtons = isHere
        ? `<button class="mini-action-btn" style="background:#bbf7d0;" ${!chatted && !canSpendGameTime(30, `charlar con ${npc.name}`, false) ? 'disabled' : ''} onclick="closeModal('world-modal'); openNPCInteraction('${npc.id}')">
             💬 ${chatted ? 'Saludarlo otra vez' : 'Hablar en persona'}
           </button>`
        : `<div style="display:flex; gap:5px; width:100%; margin-top:4px;">
             <button class="mini-action-btn" style="flex:1;" ${contacted || !canSpendGameTime(25, 'hacer la llamada', false) ? 'disabled' : ''} onclick="openRemoteContact('${npc.id}', 'call')">
               📞 ${contacted ? 'Contactado hoy' : 'Llamar (25 min)'}
             </button>
             <button class="mini-action-btn" style="flex:1; background:#bae6fd;" ${(contacted && !canContinueWhatsApp) || (!canContinueWhatsApp && !canSpendGameTime(12, 'iniciar una conversación', false)) ? 'disabled' : ''} onclick="openRemoteContact('${npc.id}', 'text')">
               💬 ${canContinueWhatsApp ? 'Continuar chat' : (contacted ? 'Contactado hoy' : 'Escribir (12 min)')}
             </button>
           </div>`;

      return `
        <div class="shop-item-card" style="flex-direction:column; align-items:flex-start;">
          <div style="width:100%; display:flex; justify-content:space-between; align-items:center; gap:6px;">
            <div style="font-size:12px; font-weight:900;">${npc.name} — <span style="color:#be185d;">${rel.status}</span></div>
            <span style="font-size:10px; font-weight:900; color:${isHere ? '#059669' : '#64748b'};">
              ${isHere ? `📍 Estás con ${npc.name} ahora mismo` : 'No está aquí'}
            </span>
          </div>
          <div style="font-size:10.5px; color:#475569;">Afinidad: ${rel.affinity} • Confianza: ${rel.trust}${npc.id === 'cami' && rel.suspicion > 0 ? ` • Sospecha: ${rel.suspicion}` : ''}</div>
          <div style="font-size:10.5px; color:#1e293b; font-style:italic;">"${rel.opinion}"</div>
          ${perkBadge}
          ${memHTML}
          <div style="width:100%; margin-top:4px;">${actionButtons}</div>
        </div>
      `;
    }).join('');
  }
}


let activePhoneApp = 'home';
let activeInstagramProfileId = null;
let activeWhatsAppConversation = { kind: 'inbox', id: '' };
let activeWhatsAppTyping = null;

function escapePhoneText(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
}

function openPhone() {
  if (!isWorldExplorationAllowed() || actionLock) {
    showInlineToast('El teléfono queda disponible durante el tiempo libre.');
    return;
  }
  AudioFX.click();
  document.getElementById('phone-modal').classList.add('active');
  renderPhoneApp('home');
}

function closePhone() {
  clearLiveChatTimer();
  clearAllPrivateDripTimers();
  closeModal('phone-modal');
}

function renderPhoneApp(appId = activePhoneApp) {
  const allowedApps = ['home', 'insta', 'whatsapp', 'bank', 'delivery', 'amazon'];
  activePhoneApp = allowedApps.includes(appId) ? appId : 'home';
  document.getElementById('phone-status-bar').innerHTML =
    `<span>📶 DÍA ${gameState.day} • ${formatClock()}</span><span>⚡ ${gameState.energy}/${getMaxEnergy(gameState)}</span>`;
  const content = document.getElementById('phone-app-content');
  if (activePhoneApp === 'home') {
    const notifTray = typeof renderPhoneNotifTrayHTML === 'function' ? renderPhoneNotifTrayHTML() : '';
    content.innerHTML = `
      <div style="text-align:center;padding:4px;font-size:10px;font-weight:900;color:#334155;">Conectado • Apps sociales y servicios digitales</div>
      ${notifTray}
      <div class="phone-app-grid">
        <button class="phone-app-icon" onclick="renderPhoneApp('insta')">${(typeof getUnreadInstaCount === 'function' && getUnreadInstaCount() > 0) ? `<span class="phone-app-badge">${getUnreadInstaCount() > 9 ? '9+' : getUnreadInstaCount()}</span>` : ''}<span>📸</span>Insta2016</button>
        <button class="phone-app-icon" onclick="renderPhoneApp('whatsapp')">${(typeof getUnreadWhatsAppCount === 'function' && getUnreadWhatsAppCount() > 0) ? `<span class="phone-app-badge">${getUnreadWhatsAppCount() > 9 ? '9+' : getUnreadWhatsAppCount()}</span>` : ''}<span>💬</span>WhatsApp</button>
        <button class="phone-app-icon" onclick="renderPhoneApp('bank')"><span>💳</span>Home Banking</button>
        <button class="phone-app-icon" onclick="renderPhoneApp('delivery')"><span>🍔</span>Delivery</button>
        <button class="phone-app-icon" onclick="renderPhoneApp('amazon')"><span>📦</span>Amazon</button>
      </div>
      <div style="margin-top:auto;text-align:center;padding:7px;font-size:9px;color:#64748b;font-weight:800;">Compras en locales. Amazon: solo lista de deseos. Comida lista: Delivery.</div>
    `;
    return;
  }
  const back = `<button class="mini-action-btn" style="align-self:flex-start;" onclick="renderPhoneApp('home')">← Inicio</button>`;
  if (activePhoneApp === 'insta') content.innerHTML = `${back}${renderInstaApp()}`;
  else if (activePhoneApp === 'whatsapp') {
    content.innerHTML = `${back}${renderWhatsAppApp()}`;
    if (activeWhatsAppConversation.kind !== 'inbox') scrollSocialChatLog(true);
  }
  else if (activePhoneApp === 'bank') content.innerHTML = `${back}${renderBankApp()}`;
  else if (activePhoneApp === 'delivery') content.innerHTML = `${back}${renderDeliveryApp()}`;
  else content.innerHTML = `${back}${renderAmazonApp()}`;
}

/* ============================================================================
   INSTA2016 VIVO (V6.4) — REACCIONES EN TIEMPO REAL, POSTALES Y PERFILES ÚTILES
   ============================================================================ */
let activeInstaTab = 'feed'; // 'feed' | 'compose' | 'activity' | 'profile'
let activeComposeType = 'caption';
let activeComposeFilter = 'clarendon';
let activeComposePose = 'confident';
let activeComposeCaptionIdx = 0;
let activeCommentPickerPostId = '';
let activeCommentReplyTarget = '';
let activeGridSelectedPostKey = '';
let instaLiveTimer = null;

const INSTA_FILTERS = [
  { id: 'normal', label: 'Original' },
  { id: 'clarendon', label: 'Clarendon' },
  { id: 'valencia', label: 'Valencia' },
  { id: 'bw', label: 'B&N 2016' }
];

const INSTA_NPC_PROFILE_META = {
  cami: {
    scheduleHint: 'Gimnasio (Tarde, primeros días) y Cafetería (Tarde/Noche cuando hay plan).',
    valuesHint: 'Valora la sinceridad, que no desaparezcas y cuidarte sin poses.',
    defaultFollowing: true
  },
  gonza: {
    scheduleHint: 'Cafetería (Tarde/Noche varios días) y Canchita del barrio.',
    valuesHint: 'Valora el humor, salir de la cueva y confirmar presencia al reencuentro.',
    defaultFollowing: true
  },
  lucas: {
    scheduleHint: 'Gimnasio (Mañana) y Parque/Canchita (Mañana o Tarde).',
    valuesHint: 'Valora el trote, entrenar constante y las charlas tranquilas.',
    defaultFollowing: true
  },
  marcos: {
    scheduleHint: 'Parque / Canchita por la tarde los fines de semana.',
    valuesHint: 'Valora que cumplas tu palabra, música buena y cero humo.',
    defaultFollowing: false
  },
  barbero: {
    scheduleHint: 'Barbería de Don Tito (Mañana y Tarde).',
    valuesHint: 'Valora cuidar tu pelo/barba y charlar con respeto. ¡Amigo: corte a $20!',
    defaultFollowing: false
  },
  coach: {
    scheduleHint: 'Gimnasio Hierro & Pulmón (todos los turnos).',
    valuesHint: 'Valora respetar tu turno elegido y la constancia. ¡Amigo: -energía en gym!',
    defaultFollowing: false
  },
  promo: {
    scheduleHint: 'Activa todo el mes rumbo al asado del Día 30.',
    valuesHint: 'Mantenete conectado con la banda participando en el grupo y compartiendo avances rumbo al Día 30.',
    defaultFollowing: true
  },
  santi: {
    scheduleHint: 'Aparece en redes, indirectas del grupo y el Día 30.',
    valuesHint: 'Le gusta provocar y medirse. Respondé con altura, humor negro o dejalo hablando solo.',
    defaultFollowing: false
  },
  javi: {
    scheduleHint: 'Parte del círculo de Santi en redes sociales.',
    valuesHint: 'Tira chicanas rápidas en Insta2016.',
    defaultFollowing: false
  },
  rami: {
    scheduleHint: 'Amigo de Santi en Insta2016.',
    valuesHint: 'Se suma a las cargadas cuando te ve dudando.',
    defaultFollowing: false
  },
  tomi: {
    scheduleHint: 'Cuenta externa del barrio en Insta2016.',
    valuesHint: 'No tiene filtro: si no ve acción, opina igual.',
    defaultFollowing: false
  },
  valen: {
    scheduleHint: 'Cuenta externa en Insta2016.',
    valuesHint: 'Observa de afuera y tira comentarios filosos.',
    defaultFollowing: false
  },
  fran: {
    scheduleHint: 'Entrena por su cuenta y comenta posts de gym.',
    valuesHint: 'Crítico con los principiantes, pero reconoce el esfuerzo real.',
    defaultFollowing: false
  }
};

const SPICY_INSTA_COMMENTS = [
  // A. Frases
  {
    id: 'sp_a1', group: 'quote', actorId: 'santi',
    text: 'Che Fede, linda frase de taza. ¿Y salir del sillón para cuándo?',
    replies: {
      humor: 'No sé amigo, ¿no te has preguntado por qué lo tengo así desgastado? Preguntale a tu mami.',
      engage: 'Cuando dejés de usar mi sofá como excusa para no hablar de tu vida.',
      calm: 'Hoy tocó pensar, mañana vemos.'
    },
    clapback: {
      humor: 'Santi: Uh, te toqué el nervio eh… seguí escribiendo frases campeón 😂',
      engage: 'Santi: Dale, te espero en el 30 a ver cuánto durás.',
      calm: 'Gonza: Respuesta de manual, hermano 🔥'
    }
  },
  {
    id: 'sp_a2', group: 'quote', actorId: 'javi',
    text: 'Otro poeta de madrugada 😂 igual no lo lee nadie.',
    replies: {
      humor: 'Igual que el obituario de tu dignidad, pero vos igual te quedaste a leerlo.',
      engage: 'Y acá estás vos, haciéndome el check-in a las tres de la mañana.',
      calm: 'Con que le sirva a uno alcanza.'
    },
    clapback: {
      humor: 'Javi: Jajaja qué ácido saliste, andá a dormir.',
      engage: 'Javi: Me saltó en el inicio nomás, relajá.',
      calm: 'Lucas: Buena respuesta, sin darle rosca.'
    }
  },
  {
    id: 'sp_a3', group: 'quote', actorId: 'tomi',
    text: 'Mucho texto hermano, metele acción y listo.',
    replies: {
      humor: 'Acción es lo que le faltó a tu vieja antes de no ponerte límite.',
      engage: 'Anotado, maestro de la nada.',
      calm: 'En eso estoy.'
    },
    clapback: {
      humor: 'Tomi: Paraste la mano con la familia, igual sos un personaje jaja.',
      engage: 'Tomi: Suerte con eso, genio.',
      calm: 'Cami: Me gustó que le contestaras así de tranqui.'
    }
  },
  // B. Selfie temprana
  {
    id: 'sp_b1', group: 'early_selfie', actorId: 'santi',
    text: 'Uf, volvió el filtro de cueva. Diez años y seguís igual, eh.',
    replies: {
      humor: 'Y vos seguís con la misma cara de error de cálculo desde el kinder.',
      engage: 'Qué memoria tenés para mí cuando no tenés nada propio que mostrar.',
      calm: 'Clásico que no falla.'
    },
    clapback: {
      humor: 'Santi: Uff, cómo te picó la verdad eh 😂',
      engage: 'Santi: Tranqui, el 30 nos vemos la cara.',
      calm: 'Gonza: Jajaja ni te despeinaste hermano.'
    }
  },
  {
    id: 'sp_b2', group: 'early_selfie', actorId: 'rami',
    text: '¿Eso es una selfie o una prueba de vida? jajaja',
    replies: {
      humor: 'Prueba de vida. Si querés la de tu neurona, avisá que mando a buscarla.',
      engage: 'Sigo respirando, que ya es más de lo que hace tu gracia.',
      calm: 'Todavía late.'
    },
    clapback: {
      humor: 'Rami: JAJAJA te la re banco esta vez, te saliste de guion.',
      engage: 'Rami: Bueno, bajá un cambio, chiste nomás.',
      calm: 'Marcos: Buena forma de cerrarlo.'
    }
  },
  {
    id: 'sp_b3', group: 'early_selfie', actorId: 'valen',
    text: 'Bue, se nota que hace rato no salís de tu casa.',
    replies: {
      humor: 'Y a vos se te nota que salís demasiado sin que nadie te haya invitado.',
      engage: 'Sí, día de encierro; tampoco me perdí gran cosa.',
      calm: 'Tranqui, hoy no tocó calle.'
    },
    clapback: {
      humor: 'Valen: Ay qué sensible el chico de las selfies 🙄',
      engage: 'Valen: Qué carácter che.',
      calm: 'Cami: Bien manejado, Fede.'
    }
  },
  {
    id: 'sp_b4', group: 'early_selfie', actorId: 'fran',
    text: 'Te falta mil de gym hermano, pero al menos subiste algo.',
    replies: {
      humor: 'A vos te faltan mil de cerebro y ahí andás levantando pesas igual.',
      engage: 'Gracias por el parte médico, campeón.',
      calm: 'De a poco se suma.'
    },
    clapback: {
      humor: 'Fran: Jajaja bueno, primero levantá la barra y después tirá chistes.',
      engage: 'Fran: Solo digo la posta, no te calentes.',
      calm: 'Nico: Así se responde, constancia primero.'
    }
  },
  // C. Selfie mejorando
  {
    id: 'sp_c1', group: 'good_selfie', actorId: 'santi',
    text: 'Qué casualidad que ahora te acordaste del gym… igual te falta bastante para el 30.',
    replies: {
      humor: 'Tranquilo, el 30 llego; vos fijate si llegás sin que te tiemble la pera.',
      engage: 'Te tiene re manija mi calendario, ¿no?',
      calm: 'Veremos cómo llegamos.'
    },
    clapback: {
      humor: 'Santi: Jaja qué seguro te pusiste, mirá que allá no hay filtros.',
      engage: 'Santi: Me chupa, solo comento lo que veo.',
      calm: 'Gonza: Lo dejaste hablando solo hermano 🔥'
    }
  },
  {
    id: 'sp_c2', group: 'good_selfie', actorId: 'javi',
    text: 'Ah bueno, se quiso hacer el fachero de golpe 👀',
    replies: {
      humor: 'No me cuesta nada; el problema es que al lado tuyo parezco modelo.',
      engage: 'Tampoco había que subir mucho la vara.',
      calm: 'Un buen día y ya.'
    },
    clapback: {
      humor: 'Javi: Uf, agrandado el pibe eh 😂',
      engage: 'Javi: Buena suerte con eso.',
      calm: 'Cami: Me encanta que no te enganches.'
    }
  },
  {
    id: 'sp_c3', group: 'good_selfie', actorId: 'fran',
    text: 'Banco el cambio, pero cuidado con inflar el pecho con dos semanas de fierros.',
    replies: {
      humor: 'Tranqui, no me inflo; si me inflo tanto termino pareciendo un globo pinchado como vos.',
      engage: 'Se toma el consejo, igual.',
      calm: 'Con los pies en la tierra.'
    },
    clapback: {
      humor: 'Fran: Jajaja qué picante, seguí metiéndole igual.',
      engage: 'Fran: Dale, en unos meses te digo si mantuviste.',
      calm: 'Lucas: Buena cabeza, hermano.'
    }
  },
  // D. Indirectas de Santi sobre Cami
  {
    id: 'sp_d1', group: 'cami_bait', actorId: 'santi',
    text: 'Qué lindo cuando uno cae al café sin esconderse detrás de frases 😉 @cami.2016',
    replies: {
      humor: 'Qué lindo cuando uno no necesita llevar de mascota a la mina para que le den bola.',
      engage: 'Bajá un cambio, vocero.',
      calm: 'Disfruten el café.'
    },
    clapback: {
      humor: 'Cami: Che Fede, te pasaste un poco hablando así…',
      engage: 'Santi: Uy, saltó el fan.',
      calm: 'Cami: Gracias por la buena onda, Fede.'
    },
    harshCamiPenalty: { humor: true }
  },
  {
    id: 'sp_d2', group: 'cami_bait', actorId: 'santi',
    text: 'Tranquilo Fede, el 30 si no llegás te mandamos foto igual.',
    replies: {
      humor: 'Dale, pero que no salga tu cara que me arruina el café.',
      engage: 'Guardate la foto, no la pedí.',
      calm: 'Si puedo, caigo.'
    },
    clapback: {
      humor: 'Gonza: JAJAJAJA lo liquidaste hermano 💀',
      engage: 'Santi: Ok misterioso, después no faltes.',
      calm: 'Cami: Te quiero ver ahí el 30, Fede.'
    }
  },
  // Sorpresas ocultas (se desbloquean con el avance)
  {
    id: 'sp_s1', group: 'surprise', actorId: 'valen',
    text: 'Che, retiro lo que dije hace unas semanas… algo cambió en serio 👀',
    replies: {
      humor: 'Tranqui, yo también retiraría mi dignidad de tus historias pero no hace falta.',
      engage: 'Lindo acordarse tarde, pero se agradece el update.',
      calm: 'Gracias, se le viene metiendo.'
    },
    clapback: {
      humor: 'Valen: Uy qué imposible sos, ni un cumplido se te puede tirar jaja.',
      engage: 'Valen: Bueno bueno, menos mal que no me odiás tanto.',
      calm: 'Cami: Qué bueno leerte así, Fede.'
    }
  },
  {
    id: 'sp_s2', group: 'surprise', actorId: 'tomi',
    text: 'Listo hermano, te cerraste mi boca. Al final sí había acción.',
    replies: {
      humor: 'Te la cerré yo porque se ve que vos solo la abrías para tirar humo.',
      engage: 'Mirá vos, el maestro de la nada repartiendo diplomas.',
      calm: 'Todo suma cuando se hace en silencio.'
    },
    clapback: {
      humor: 'Tomi: JAJA te juro que me caés mejor ahora, personaje total.',
      engage: 'Tomi: Dale, ahora no te duermas en los laureles eh.',
      calm: 'Lucas: Respect total hermano 🔥'
    }
  },
  {
    id: 'sp_s3', group: 'surprise', actorId: 'rami',
    text: 'Pará un segundo… ¿Santi está mirando tu perfil o me parece a mí? jajaja',
    replies: {
      humor: 'Decile que si va a stalkear que al menos tire like, no sea rata.',
      engage: 'Si tiene algo para decir que no mande intermediarios.',
      calm: 'Cada uno en la suya.'
    },
    clapback: {
      humor: 'Gonza: JAJAAJAJA lo dejaste pegado en vivo hermano 💀',
      engage: 'Rami: Yo no me meto, solo informo el chisme del barrio.',
      calm: 'Marcos: Qué nivel de paz mental, capo.'
    }
  }
];

function findSpicyCommentDef(commentText) {
  const txt = String(commentText || '').trim();
  const splitIdx = txt.indexOf(':');
  const body = (splitIdx >= 0 ? txt.slice(splitIdx + 1) : txt).trim();
  return SPICY_INSTA_COMMENTS.find(c => c.text === body) || null;
}

function ensureSocialState() {
  if (!gameState.instagramState) gameState.instagramState = createDefaultState().instagramState;
  if (!gameState.whatsappState) gameState.whatsappState = createDefaultState().whatsappState;
  if (!gameState.whatsappState.unreadMessages) gameState.whatsappState.unreadMessages = {};
  if (!gameState.whatsappState.processedDays) gameState.whatsappState.processedDays = {};
  if (!gameState.whatsappState.processedSocialPostIds) gameState.whatsappState.processedSocialPostIds = [];
  if (!gameState.whatsappState.openTopics) gameState.whatsappState.openTopics = {};
  if (!gameState.whatsappState.lastInteraction) gameState.whatsappState.lastInteraction = {};
  if (!gameState.whatsappState.privateChats) gameState.whatsappState.privateChats = {};
  if (!gameState.whatsappState.groupChat) gameState.whatsappState.groupChat = { messages: [], lastProcessedDay: 0 };
  if (!Array.isArray(gameState.whatsappState.groupChat.messages)) gameState.whatsappState.groupChat.messages = [];
  if (!Array.isArray(gameState.whatsappState.pendingFollowUps)) gameState.whatsappState.pendingFollowUps = [];
  if (!Array.isArray(gameState.whatsappState.usedReplies)) gameState.whatsappState.usedReplies = [];
  if (!Array.isArray(gameState.whatsappState.usedGroupThreads)) gameState.whatsappState.usedGroupThreads = [];
  if (typeof gameState.whatsappState.currentThreadId !== 'string') gameState.whatsappState.currentThreadId = '';
  if (!Number.isFinite(gameState.whatsappState.threadDay)) gameState.whatsappState.threadDay = 0;
  if (!Number.isFinite(gameState.whatsappState.threadMessageIndex)) gameState.whatsappState.threadMessageIndex = 0;
  if (typeof gameState.whatsappState.lastSeenGroupMessageId !== 'string') gameState.whatsappState.lastSeenGroupMessageId = '';
  if (!Number.isFinite(gameState.whatsappState.fedeAwayDay)) gameState.whatsappState.fedeAwayDay = 0;
  if (!gameState.whatsappState.privateLive || typeof gameState.whatsappState.privateLive !== 'object') gameState.whatsappState.privateLive = {};
  if (!Array.isArray(gameState.whatsappState.usedPrivateArcs)) gameState.whatsappState.usedPrivateArcs = [];
  if (!Array.isArray(gameState.whatsappState.privateNudges)) gameState.whatsappState.privateNudges = [];
  if (!gameState.whatsappState.privateStartCooldown || typeof gameState.whatsappState.privateStartCooldown !== 'object') gameState.whatsappState.privateStartCooldown = { day: 0, minute: 0 };
  if (typeof gameState.whatsappState.soundOn !== 'boolean') gameState.whatsappState.soundOn = true;
  if (!Array.isArray(gameState.socialThoughts)) gameState.socialThoughts = [];
  ensureInstagramLiveState();
}

function socialHash(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function closeInstagramProfile() {
  switchInstaTab('feed');
}

function ensureInstagramLiveState() {
  if (!gameState.instagramState) gameState.instagramState = {};
  const ig = gameState.instagramState;
  if (!Array.isArray(ig.viewedPosts)) ig.viewedPosts = [];
  if (!ig.viewedProfiles || typeof ig.viewedProfiles !== 'object') ig.viewedProfiles = {};
  if (!ig.dailyFeed || typeof ig.dailyFeed !== 'object') ig.dailyFeed = {};
  if (!ig.stalkHistory) ig.stalkHistory = [];
  if (!ig.generatedPosts || typeof ig.generatedPosts !== 'object') ig.generatedPosts = {};
  if (!Array.isArray(ig.usedPostIds)) ig.usedPostIds = [];
  if (!Array.isArray(ig.likedPostIds)) ig.likedPostIds = [];
  if (!ig.commentedPosts || typeof ig.commentedPosts !== 'object') ig.commentedPosts = {};
  if (!Array.isArray(ig.followingIds)) ig.followingIds = ['promo', 'gonza', 'cami', 'lucas'];
  if (!Array.isArray(ig.activityLog)) ig.activityLog = [];
  if (!Number.isFinite(ig.unreadNotifs)) ig.unreadNotifs = 0;
  if (!Array.isArray(ig.pendingOwnReactions)) ig.pendingOwnReactions = [];
  if (!Array.isArray(ig.pendingNpcCommentReplies)) ig.pendingNpcCommentReplies = [];
  if (!Array.isArray(ig.likedCommentKeys)) ig.likedCommentKeys = [];
  if (!ig.repliedOwnComments || typeof ig.repliedOwnComments !== 'object') ig.repliedOwnComments = {};
  if (!ig.fedeBioMode) ig.fedeBioMode = 'auto';
  return ig;
}

function addInstaActivity(icon, text, postKey = '') {
  const ig = ensureInstagramLiveState();
  ig.activityLog.unshift({
    id: `iga-${gameState.day}-${Date.now()}-${ig.activityLog.length}`,
    day: gameState.day,
    time: formatClock(),
    icon,
    text,
    postKey
  });
  if (ig.activityLog.length > 40) ig.activityLog.length = 40;
  const viewingActivity = activePhoneApp === 'insta' && activeInstaTab === 'activity' && document.getElementById('phone-modal')?.classList.contains('active');
  if (!viewingActivity) {
    ig.unreadNotifs = (ig.unreadNotifs || 0) + 1;
    if (typeof pushPhoneNotification === 'function') {
      pushPhoneNotification({
        app: 'ig',
        kind: 'activity',
        id: 'ig-activity',
        icon: icon || '📸',
        title: 'Instagram',
        body: text,
        time: formatClock(),
        npcId: resolveNpcIdFromText(text)
      });
    }
    if (typeof updateHUD === 'function') updateHUD();
  }
}

/* ============================================================================
   RETRATOS ILUSTRADOS DE NPCs (WEBP) Y GESTOR UNIFICADO DE NOTIFICACIONES
   ============================================================================ */
const NPC_PORTRAIT_URLS = {
  cami: '/assets/images/npc_cami.webp',
  gonza: '/assets/images/npc_gonza.webp',
  lucas: '/assets/images/npc_lucas.webp',
  marcos: '/assets/images/npc_marcos.webp',
  barbero: '/assets/images/npc_barbero.webp',
  coach: '/assets/images/npc_coach.webp'
};

function resolveNpcId(idOrName = '') {
  const raw = String(idOrName || '').trim().toLowerCase();
  if (!raw) return '';
  if (NPC_PORTRAIT_URLS[raw]) return raw;
  if (raw.includes('cami')) return 'cami';
  if (raw.includes('gonza')) return 'gonza';
  if (raw.includes('lucas')) return 'lucas';
  if (raw.includes('marcos')) return 'marcos';
  if (raw.includes('tito') || raw.includes('barbero')) return 'barbero';
  if (raw.includes('nico') || raw.includes('coach')) return 'coach';
  return '';
}

function resolveNpcIdFromText(text = '') {
  const t = String(text || '');
  return resolveNpcId(t);
}

function getNpcPortraitUrl(idOrName = '') {
  const id = resolveNpcId(idOrName);
  return id ? NPC_PORTRAIT_URLS[id] : '';
}

function renderNpcAvatarHTML(idOrName, fallbackEmoji = '💬', extraClass = '') {
  const url = getNpcPortraitUrl(idOrName);
  const safeFallback = escapePhoneText(fallbackEmoji || '💬');
  if (!url) return safeFallback;
  const label = escapePhoneText(String(idOrName || 'NPC'));
  return `<img class="npc-ava-img ${escapePhoneText(extraClass)}" src="${url}" alt="${label}" referrerpolicy="no-referrer" onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.style.display='inline';" /><span class="npc-ava-fallback" style="display:none;">${safeFallback}</span>`;
}

function renderPromoGroupAvatarHTML(extraClass = '') {
  const ids = ['cami', 'gonza', 'lucas', 'marcos'];
  return `<span class="promo-group-collage ${escapePhoneText(extraClass)}" aria-hidden="true">${ids.map(id => `<img src="${NPC_PORTRAIT_URLS[id]}" alt="" referrerpolicy="no-referrer" />`).join('')}</span>`;
}

let phoneNotifBannerTimer = null;
let lastPhoneNotifTarget = null;
let pendingBannerPayload = null;

function ensurePhoneNotifState() {
  if (!gameState) return [];
  if (!Array.isArray(gameState.phoneNotifs)) gameState.phoneNotifs = [];
  return gameState.phoneNotifs;
}

function buildNotifKey(app, kind, id) {
  return `${app}:${kind}:${id}`;
}

function pushPhoneNotification({ app = 'wa', kind = '', id = '', npcId = '', senderName = '', icon = '💬', title = 'Nuevo mensaje', body = '', time = '', countDelta = 1, showBanner = true } = {}) {
  const list = ensurePhoneNotifState();
  const key = buildNotifKey(app, kind, id);
  const nowTime = time || (typeof formatClock === 'function' ? formatClock() : 'ahora');
  const resolvedNpc = resolveNpcId(npcId || id || senderName);
  const cleanBody = String(body || '').trim();
  const existingIdx = list.findIndex(n => n.key === key);

  let entry;
  if (existingIdx >= 0) {
    entry = list.splice(existingIdx, 1)[0];
    entry.count = (entry.count || 1) + Math.max(0, Number(countDelta) || 1);
    entry.body = cleanBody || entry.body;
    entry.time = nowTime;
    entry.day = gameState.day;
    entry.npcId = resolvedNpc || entry.npcId;
    entry.icon = icon || entry.icon;
  } else {
    entry = {
      key,
      app,
      kind,
      id,
      npcId: resolvedNpc,
      icon,
      count: Math.max(1, Number(countDelta) || 1),
      body: cleanBody,
      time: nowTime,
      day: gameState.day
    };
  }

  if (app === 'wa' && kind === 'group') {
    entry.title = entry.count > 1
      ? `Grupo de la Promo 2016 · ${entry.count} nuevos`
      : 'Grupo de la Promo 2016';
  } else if (app === 'wa' && kind === 'private') {
    const who = senderName || getSocialNpcName(id || resolvedNpc) || title;
    entry.title = entry.count > 1
      ? `Nuevo mensaje de ${who} (${entry.count})`
      : `Nuevo mensaje de ${who}`;
  } else if (app === 'ig') {
    entry.title = entry.count > 1
      ? `Instagram · ${entry.count} novedades`
      : 'Instagram · Nueva actividad';
  } else {
    entry.title = title;
  }

  list.unshift(entry);
  if (list.length > 10) list.length = 10;

  if (showBanner) {
    showPhoneNotificationBanner({
      app: entry.app,
      kind: entry.kind,
      id: entry.id,
      npcId: entry.npcId,
      icon: entry.icon,
      title: entry.title,
      body: entry.body,
      time: entry.time
    });
  }
  return entry;
}

function clearPhoneNotification(app, kind = '', id = '') {
  const list = ensurePhoneNotifState();
  const key = buildNotifKey(app, kind, id);
  const next = list.filter(n => n.key !== key);
  gameState.phoneNotifs = next;
  if (lastPhoneNotifTarget && buildNotifKey(lastPhoneNotifTarget.app, lastPhoneNotifTarget.kind, lastPhoneNotifTarget.id) === key) {
    const banner = document.getElementById('phone-notif-banner');
    if (banner) banner.classList.remove('show');
    clearTimeout(phoneNotifBannerTimer);
    lastPhoneNotifTarget = null;
  }
}

function syncPhoneNotifSummary() {
  const list = ensurePhoneNotifState();
  const wa = gameState?.whatsappState;
  const ig = gameState?.instagramState;
  const next = list.filter(n => {
    if (n.app === 'ig') return (Number(ig?.unreadNotifs) || 0) > 0;
    if (n.app === 'wa' && n.kind === 'group') return (Number(wa?.unreadMessages?.promo) || 0) > 0;
    if (n.app === 'wa' && n.kind === 'private') return (Number(wa?.unreadMessages?.[n.id]) || 0) > 0;
    return false;
  });

  if (wa?.unreadMessages) {
    const groupUnread = Number(wa.unreadMessages.promo) || 0;
    if (groupUnread > 0 && !next.some(n => n.key === 'wa:group:promo')) {
      const msgs = wa.groupChat?.messages || [];
      const last = msgs[msgs.length - 1];
      next.unshift({
        key: 'wa:group:promo',
        app: 'wa',
        kind: 'group',
        id: 'promo',
        npcId: resolveNpcId(last?.sender || ''),
        icon: '👥',
        count: groupUnread,
        title: groupUnread > 1 ? `Grupo de la Promo 2016 · ${groupUnread} nuevos` : 'Grupo de la Promo 2016',
        body: last ? `${last.sender}: ${last.text}` : 'Mensajes nuevos en el grupo',
        time: last?.time || formatClock(),
        day: last?.day || gameState.day
      });
    }
    Object.entries(wa.unreadMessages).forEach(([npcId, countRaw]) => {
      const count = Number(countRaw) || 0;
      if (npcId === 'promo' || count <= 0) return;
      const key = `wa:private:${npcId}`;
      if (!next.some(n => n.key === key)) {
        const msgs = wa.privateChats?.[npcId]?.messages || [];
        const last = msgs.slice().reverse().find(m => !m.me) || msgs[msgs.length - 1];
        const who = getSocialNpcName(npcId);
        next.push({
          key,
          app: 'wa',
          kind: 'private',
          id: npcId,
          npcId,
          icon: INSTAGRAM_PROFILES[npcId]?.icon || '💬',
          count,
          title: count > 1 ? `Nuevo mensaje de ${who} (${count})` : `Nuevo mensaje de ${who}`,
          body: last?.text || 'Te envió un mensaje',
          time: last?.time || formatClock(),
          day: last?.day || gameState.day
        });
      }
    });
  }

  const igUnread = Number(ig?.unreadNotifs) || 0;
  if (igUnread > 0 && !next.some(n => n.key === 'ig:activity:ig-activity')) {
    const lastEv = ig?.activityLog?.[0];
    next.push({
      key: 'ig:activity:ig-activity',
      app: 'ig',
      kind: 'activity',
      id: 'ig-activity',
      npcId: resolveNpcIdFromText(lastEv?.text || ''),
      icon: lastEv?.icon || '📸',
      count: igUnread,
      title: igUnread > 1 ? `Instagram · ${igUnread} novedades` : 'Instagram · Nueva actividad',
      body: lastEv?.text || 'Tenés interacciones nuevas',
      time: lastEv?.time || formatClock(),
      day: lastEv?.day || gameState.day
    });
  }

  gameState.phoneNotifs = next.slice(0, 10);
  return gameState.phoneNotifs;
}

function renderPhoneNotifTrayHTML() {
  const notifs = syncPhoneNotifSummary();
  if (!notifs.length) return '';
  const items = notifs.slice(0, 4).map(n => {
    const ava = n.app === 'wa' && n.kind === 'group'
      ? renderPromoGroupAvatarHTML('is-tray')
      : renderNpcAvatarHTML(n.npcId || n.id, n.icon || '💬', 'is-tray');
    const safeKind = escapePhoneText(n.kind || '');
    const safeId = escapePhoneText(n.id || '');
    const safeApp = escapePhoneText(n.app || 'wa');
    return `<button type="button" class="phone-notif-row ${n.app === 'ig' ? 'is-ig' : 'is-wa'}" onclick="openPhoneFromNotifItem('${safeApp}','${safeKind}','${safeId}')">
      <span class="pnr-ava">${ava}</span>
      <span class="pnr-copy">
        <strong>${escapePhoneText(n.title)}</strong>
        <small>${escapePhoneText(n.body)}</small>
      </span>
      <span class="pnr-time">${escapePhoneText(n.time || '')}</span>
    </button>`;
  }).join('');
  return `<div class="phone-notif-tray"><div class="phone-notif-tray-head"><span>Avisos recientes</span><span>${notifs.length}</span></div>${items}</div>`;
}

function openPhoneFromNotifItem(app, kind, id) {
  if (app === 'ig') {
    activeInstaTab = 'activity';
    clearPhoneNotification('ig', 'activity', 'ig-activity');
    renderPhoneApp('insta');
  } else if (app === 'bank') {
    clearPhoneNotification('bank', 'bank', 'transfer');
    renderPhoneApp('bank');
  } else if (kind === 'group') {
    openWhatsAppConversation('group', 'promo');
  } else if (kind === 'private' && id) {
    openWhatsAppConversation('private', id);
  } else {
    renderPhoneApp('whatsapp');
  }
}

function showPhoneNotificationBanner({ app = 'wa', icon = '💬', title = 'Nuevo mensaje', body = '', time = '', kind = '', id = '', npcId = '' } = {}) {
  const payload = { app, icon, title, body, time, kind, id, npcId };
  const titleScreen = document.getElementById('title-screen');
  if (titleScreen && titleScreen.classList.contains('active')) {
    pendingBannerPayload = payload;
    return;
  }
  const banner = document.getElementById('phone-notif-banner');
  if (!banner) return;
  pendingBannerPayload = null;
  lastPhoneNotifTarget = { app, kind, id };
  const avaEl = document.getElementById('pnb-avatar');
  const appEl = document.getElementById('pnb-app');
  const titleEl = document.getElementById('pnb-title');
  const bodyEl = document.getElementById('pnb-body');
  const timeEl = document.getElementById('pnb-time');
  if (avaEl) {
    if (app === 'wa' && kind === 'group') {
      avaEl.innerHTML = renderPromoGroupAvatarHTML('is-banner');
    } else {
      avaEl.innerHTML = renderNpcAvatarHTML(npcId || id, icon || (app === 'ig' ? '📸' : '💬'), 'is-banner');
    }
  }
  if (appEl) appEl.textContent = app === 'ig' ? 'Instagram' : 'WhatsApp';
  if (titleEl) titleEl.textContent = title;
  if (bodyEl) bodyEl.textContent = body;
  if (timeEl) timeEl.textContent = time || (typeof formatClock === 'function' ? formatClock() : 'ahora');
  banner.classList.remove('pnb-wa', 'pnb-ig', 'show');
  banner.classList.add(app === 'ig' ? 'pnb-ig' : 'pnb-wa');
  void banner.offsetWidth;
  banner.classList.add('show');
  clearTimeout(phoneNotifBannerTimer);
  phoneNotifBannerTimer = setTimeout(() => {
    banner.classList.remove('show');
  }, 5600);
}

function flushPendingPhoneNotifications() {
  const titleScreen = document.getElementById('title-screen');
  if (titleScreen && titleScreen.classList.contains('active')) return;
  if (pendingBannerPayload) {
    const next = pendingBannerPayload;
    pendingBannerPayload = null;
    showPhoneNotificationBanner(next);
    return;
  }
  const notifs = syncPhoneNotifSummary();
  if (notifs.length) {
    const top = notifs[0];
    showPhoneNotificationBanner({
      app: top.app,
      kind: top.kind,
      id: top.id,
      npcId: top.npcId,
      icon: top.icon,
      title: top.title,
      body: top.body,
      time: top.time
    });
  }
}

function dismissPhoneNotifBanner(event) {
  if (event) event.stopPropagation();
  const banner = document.getElementById('phone-notif-banner');
  if (banner) banner.classList.remove('show');
  clearTimeout(phoneNotifBannerTimer);
}

function openPhoneFromNotificationBanner() {
  const banner = document.getElementById('phone-notif-banner');
  if (banner) banner.classList.remove('show');
  clearTimeout(phoneNotifBannerTimer);
  if (typeof isWorldExplorationAllowed === 'function' && !isWorldExplorationAllowed()) return;
  if (typeof openPhone === 'function') openPhone();
  if (!lastPhoneNotifTarget) return;
  openPhoneFromNotifItem(lastPhoneNotifTarget.app, lastPhoneNotifTarget.kind, lastPhoneNotifTarget.id);
}

function calculateInstagramPhotoScore(state = gameState) {
  const room = state.roomState;
  const app = state.appearance;
  const phys = state.physique;
  let score = 54;
  if (state.location === 'casa') {
    score += room.roomCleanliness * 4 - room.trashLevel * 4 - room.fliesLevel * 2 - room.odorLevel - room.dustLevel;
  }
  score += state.stats.higiene * 0.08 + state.stats.estilo * 0.08 + state.stats.confianza * 0.08;
  score += phys.muscleMass * 0.1 + phys.strength * 0.05 + (100 - phys.bodyFat) * 0.09;
  const hairScores = { hippie_long: -7, fade: 7, textured_crop: 7, quiff: 6, side_part: 7, curtains: 5, buzz: 5, slick_back: 7, combed: 4 };
  const clothingScores = { stained_tee: -6, clean_tee: 5, casual_shirt: 8, smart_jacket: 10 };
  const shoeScores = { worn_sneakers: -4, clean_sneakers: 4, urban_boots: 4 };
  score += hairScores[app.hairState] || 0;
  score += clothingScores[app.clothingState] || 0;
  score += shoeScores[app.shoeState] || 0;
  score += app.skinState === 'clean' ? 3 : (app.skinState === 'greasy_acne' ? -4 : 0);
  score += app.beardState === 'clean' || app.beardState === 'trimmed' ? 2 : 0;
  score += state.dailyAppearanceBonus || 0;
  if (app.accessory && app.accessory !== 'none') score += 2;
  if (state.location === 'gimnasio') score += 4;
  return clampVal(Math.round(score), 0, 100);
}

function buildDynamicInstaReactions(type, score, state) {
  const isDirtyRoom = state.location === 'casa' && (state.roomState.roomCleanliness < 2 || state.roomState.fliesLevel >= 3);
  const isStained = state.appearance.clothingState === 'stained_tee';
  const isGym = state.location === 'gimnasio';
  const isBarber = state.location === 'peluqueria';
  const pool = [];

  if (type === 'caption') {
    const qLikes = getFedeQuoteLikesTotal(state);
    if (qLikes >= 25) {
      pool.push({ actorId: 'gonza', text: '¡Ya sos el poeta de la Promo, hermano! Se re nota otra energía 🔥' });
      pool.push({ actorId: 'lucas', text: 'Constancia de verdad. ¡Qué buena frase!' });
      if ((state.stats?.confianza || 0) >= 38) {
        pool.push({ actorId: 'cami', text: 'Me gusta cómo venís escribiendo últimamente, Fede.' });
      }
    } else if (score >= 62) {
      pool.push({ actorId: 'gonza', text: '¡Banco a mil ese mensaje, hermano! El día 30 venís con otra cabeza 🔥' });
      pool.push({ actorId: 'lucas', text: 'Tal cual, constancia pura. ¡Buena frase!' });
    } else if (score >= 48) {
      pool.push({ actorId: 'lucas', text: 'Paso a paso, pero firme. ¡Qué buena frase!' });
      pool.push({ actorId: 'marcos', text: 'Buena reflexión, loco. Se nota que estás ordenando la cabeza.' });
    } else {
      pool.push({ actorId: 'gonza', text: 'Bien ahí animándote a escribir, hermano. Te banco 🤝' });
    }
    // Inyectar comentario picante (Grupo A o D) para que no todo sea aplausos
    const useBait = state.day >= 5 && (state.day % 2 === 1);
    const spicyPool = useBait
      ? SPICY_INSTA_COMMENTS.filter(c => c.group === 'cami_bait')
      : SPICY_INSTA_COMMENTS.filter(c => c.group === 'quote');
    const pick = spicyPool[(state.day + (state.socialPosts?.length || 0)) % spicyPool.length];
    if (pick) pool.unshift({ actorId: pick.actorId, text: pick.text });
  } else {
    if (isDirtyRoom) {
      pool.push({ actorId: 'gonza', text: 'Hermano qué buena onda verte, pero abrí esa ventana aunque sea 😂' });
      pool.push({ actorId: 'marcos', text: 'Iluminación azul de cueva 2016, estética pura 😅' });
    } else if (isStained) {
      pool.push({ actorId: 'gonza', text: 'Esa remera tiene más historias que el grupo 😂 igual banco que te animes!' });
    }

    if (isGym && score >= 58) {
      pool.push({ actorId: 'coach', text: 'Buena sesión hoy, Fede. La constancia ya se nota en la postura 💪' });
      pool.push({ actorId: 'lucas', text: 'Se nota ese ritmo en el gym, ¡seguí así!' });
    } else if (isBarber && score >= 55) {
      pool.push({ actorId: 'barbero', text: '¡Quedó pintado ese corte, campeón! Se nota la diferencia 💈' });
    }

    const confNow = state.stats?.confianza || 0;
    const isEarlySelfie = confNow < 42 || (state.glowUp || 0) < 40 || isStained || isDirtyRoom;
    const useSurprise = state.day >= 14 && (state.glowUp || 0) >= 48 && ((state.socialPosts?.length || 0) % 2 === 1);
    const spicyGroup = useSurprise
      ? 'surprise'
      : ((state.day >= 12 && (state.socialPosts?.length || 0) % 3 === 0)
        ? 'cami_bait'
        : (isEarlySelfie ? 'early_selfie' : 'good_selfie'));
    const spicyPool = SPICY_INSTA_COMMENTS.filter(c => c.group === spicyGroup);
    const pick = spicyPool[(state.day + (state.socialPosts?.length || 0)) % spicyPool.length];
    if (pick) pool.unshift({ actorId: pick.actorId, text: pick.text });

    if (confNow < 35) {
      pool.push({ actorId: 'gonza', text: '¡Bien ahí animándote aunque te cueste, hermano! Te banco mil 🤝' });
    } else if (score >= 70 && confNow >= 45) {
      pool.push({ actorId: 'cami', text: '¡Fede! Qué bien se te ve con esa seguridad ✨' });
      pool.push({ actorId: 'gonza', text: '¡FACHAAA! El día 30 no te va a reconocer nadie hermano 🔥' });
    } else if (score >= 54 && confNow >= 38) {
      pool.push({ actorId: 'lucas', text: 'Paso a paso, pero firme. ¡Buena foto!' });
    } else {
      pool.push({ actorId: 'gonza', text: 'Bien ahí saliendo de la cueva de a poco, loco 🤝' });
    }
  }

  // Deduplicar por autor
  const usedActors = new Set();
  return pool.filter(c => {
    if (usedActors.has(c.actorId)) return false;
    usedActors.add(c.actorId);
    return true;
  }).slice(0, 3);
}

function createInstagramPost(type, caption, source = 'phone', extra = {}) {
  const ig = ensureInstagramLiveState();
  const photoScore = type === 'selfie'
    ? calculateInstagramPhotoScore()
    : clampVal(38 + gameState.stats.confianza * 0.45 + gameState.stats.social * 0.12, 0, 100);
  const targetLikes = Math.max(3, Math.round(photoScore * 0.42 + gameState.stats.social * 0.22));
  const plannedComments = buildDynamicInstaReactions(type, photoScore, gameState);

  const post = {
    id: `own-${gameState.day}-${Date.now()}`,
    day: gameState.day,
    postedMinute: getClockMinutes(),
    type,
    caption,
    filter: extra.filter || 'normal',
    pose: extra.pose || 'confident',
    score: photoScore,
    likes: 0,
    targetLikes,
    likedBy: [],
    comments: [],
    location: LOCATION_CATALOG[gameState.location]?.name || gameState.location,
    source,
    snapshot: {
      appearance: { ...gameState.appearance },
      physique: { ...gameState.physique },
      locationId: gameState.location,
      roomState: { ...gameState.roomState, decorations: [...gameState.roomState.decorations] }
    }
  };

  if (!Array.isArray(gameState.socialPosts)) gameState.socialPosts = [];
  const postIdx = gameState.socialPosts.length;
  gameState.socialPosts.push(post);
  if (gameState.socialPosts.length > 30) gameState.socialPosts.splice(0, gameState.socialPosts.length - 30);

  // Programar oleadas orgánicas de likes y comentarios según el reloj del juego
  const baseMin = getClockMinutes();
  const actors = ['gonza', 'cami', 'lucas', 'marcos', 'coach', 'barbero'];
  const waveOffsets = [2, 8, 18, 35, 60];
  waveOffsets.forEach((off, wi) => {
    const chunk = Math.max(1, Math.round(targetLikes / waveOffsets.length));
    const actorId = actors[(postIdx + wi) % actors.length];
    ig.pendingOwnReactions.push({
      postId: post.id,
      kind: 'like',
      actorId,
      amount: chunk,
      dueDay: gameState.day,
      dueMinute: baseMin + off
    });
  });

  plannedComments.forEach((c, ci) => {
    ig.pendingOwnReactions.push({
      postId: post.id,
      kind: 'comment',
      actorId: c.actorId,
      text: c.text,
      dueDay: gameState.day,
      dueMinute: baseMin + 5 + ci * 14
    });
  });

  gameState.flags.socialMediaUsed = true;
  if (type === 'selfie') gameState.flags.postedPhoto = true;
  gameState.stats.social = clampVal(gameState.stats.social + (photoScore >= 42 ? 2 : 1), 0, 100);
  if (photoScore >= 68) {
    gameState.stats.confianza = clampVal(gameState.stats.confianza + 2, 0, 100);
    gameState.stats.social = clampVal(gameState.stats.social + 1, 0, 100);
  }
  return post;
}

function pumpInstagramLive() {
  const ig = ensureInstagramLiveState();
  const nowMin = getClockMinutes();
  let changed = false;

  // 1) Likes y comentarios orgánicos hacia los posts de Fede
  const stillPendingOwn = [];
  ig.pendingOwnReactions.forEach(item => {
    const duePassed = item.dueDay < gameState.day || (item.dueDay === gameState.day && nowMin >= item.dueMinute);
    if (!duePassed) {
      stillPendingOwn.push(item);
      return;
    }
    const post = (gameState.socialPosts || []).find(p => p.id === item.postId);
    if (!post) return;
    changed = true;
    const actorName = getSocialNpcName(item.actorId);
    if (item.kind === 'like') {
      post.likes = Math.min(post.targetLikes || 50, (post.likes || 0) + (item.amount || 1));
      if (!Array.isArray(post.likedBy)) post.likedBy = [];
      if (!post.likedBy.includes(actorName)) {
        post.likedBy.push(actorName);
        addInstaActivity('❤️', `A ${actorName} le gustó tu publicación.`, post.id);
      }
    } else if (item.kind === 'comment') {
      if (!Array.isArray(post.comments)) post.comments = [];
      const line = `${actorName}: ${item.text}`;
      if (!post.comments.includes(line)) {
        post.comments.push(line);
        post.likes = (post.likes || 0) + 1;
        const postLabel = post.type === 'selfie' ? 'foto' : 'frase';
        addInstaActivity('💬', `${actorName} comentó tu ${postLabel}: "${item.text}"`, post.id);
        const rel = gameState.relationships[item.actorId];
        if (rel) rel.affinity = clampVal((rel.affinity || 0) + 1, -50, 100);
      }
    }
  });
  ig.pendingOwnReactions = stillPendingOwn;

  // 2) Respuestas de NPCs a comentarios que hizo Fede en sus posts
  const stillPendingReplies = [];
  ig.pendingNpcCommentReplies.forEach(item => {
    const duePassed = item.dueDay < gameState.day || (item.dueDay === gameState.day && nowMin >= item.dueMinute);
    if (!duePassed) {
      stillPendingReplies.push(item);
      return;
    }
    const post = ig.generatedPosts?.[item.postId];
    if (!post) return;
    changed = true;
    const actorName = getSocialNpcName(item.actorId);
    if (!Array.isArray(post.comments)) post.comments = [];
    post.comments.push(`${actorName}: ${item.text}`);
    addInstaActivity('❤️', `A ${actorName} le gustó tu comentario y respondió: "${item.text}"`, post.id);
  });
  ig.pendingNpcCommentReplies = stillPendingReplies;

  if (changed) {
    applyQuoteLikesProgression();
    saveGame();
    if (activePhoneApp === 'insta' && document.getElementById('phone-modal')?.classList.contains('active')) {
      renderPhoneApp('insta');
    }
  }
}

function getFedeQuoteLikesTotal(state = gameState) {
  return (state.socialPosts || []).reduce((sum, p) => {
    if (p && p.type !== 'selfie') return sum + (Number(p.likes) || 0);
    return sum;
  }, 0);
}

function areSelfiesUnlocked(state = gameState) {
  return Boolean(state?.flags?.selfiesUnlocked || state?.flags?.postedPhoto);
}

function applyQuoteLikesProgression(state = gameState) {
  if (!state?.flags) return false;
  const totalLikes = getFedeQuoteLikesTotal(state);
  const earnedTier = Math.min(4, Math.floor(totalLikes / 15));
  const claimed = Number(state.flags.quoteLikesBonusClaimed || 0);
  if (earnedTier <= claimed) return false;

  const newTiers = earnedTier - claimed;
  state.flags.quoteLikesBonusClaimed = earnedTier;
  state.stats.confianza = clampVal(state.stats.confianza + newTiers * 2, 0, 100);
  state.stats.social = clampVal(state.stats.social + newTiers * 2, 0, 100);
  if (state.relationships?.cami) {
    state.relationships.cami.affinity = clampVal((state.relationships.cami.affinity || 0) + newTiers, -50, 100);
  }
  addInstaActivity('🔥', `Tus frases ya suman ${totalLikes} Me gusta: el apoyo te dio +${newTiers * 2} Confianza y +${newTiers * 2} Social.`);
  return true;
}

function getComposeCaptions(type, locId) {
  if (type === 'caption') {
    return [
      'Volviendo a creer en mí. Un paso a la vez.',
      'No es perfección, es constancia todos los días.',
      'Menos excusas, más calma y seguir adelante.'
    ];
  }
  const byLoc = {
    gimnasio: ['Otro entrenamiento adentro. Costó pero se cumplió 💪', 'Volviendo a encontrar el ritmo de a poco 🏋️', 'Dejando la fiaca atrás en el gym.'],
    peluqueria: ['Pasando por lo de Don Tito. Corte nuevo, cara nueva 💈', 'Emprolijando un poco antes del reencuentro ✂️', 'Los detalles también cuentan.'],
    parque: ['Un poco de aire libre para despejar la cabeza 🌿', 'Caminata y sol de tarde. Hacía falta.', 'Paso firme por el parque.'],
    canchita: ['Volviendo a pisar la canchita del barrio ⚽', 'Un rato de pelota y buena onda.', 'Acá siempre hay recuerdos buenos.'],
    cafeteria: ['Un café tranqui para bajar un cambio ☕', 'Buen rato en el café del barrio.', 'Recargando energía.'],
    casa: ['Un paso más en el proceso 📸', 'Ordenando el espacio y ordenando la cabeza.', 'Día a día rumbo al 30.']
  };
  return byLoc[locId] || byLoc.casa;
}

function submitInstagramPostFromComposer() {
  if (!isWorldExplorationAllowed() || actionLock) {
    showInlineToast('Podés publicar durante el tiempo libre.');
    return;
  }
  if (activeComposeType === 'selfie' && !areSelfiesUnlocked()) {
    showInlineToast('Las selfies se desbloquean el Día 9. Mientras tanto usá frases para sumar confianza.');
    return;
  }
  const selfieLocs = ['casa', 'gimnasio', 'peluqueria', 'parque', 'canchita', 'cafeteria'];
  if (activeComposeType === 'selfie' && !selfieLocs.includes(gameState.location)) {
    showInlineToast('Movete a Casa, Gym, Barbería, Parque, Canchita o Cafetería para sacarte una selfie.');
    return;
  }
  if ((gameState.socialPosts || []).some(post => post.day === gameState.day)) {
    showInlineToast('Ya publicaste hoy. Guardá la próxima publicación para mañana.');
    return;
  }
  if (!canSpendGameTime(15, 'preparar y publicar')) return;

  const captions = getComposeCaptions(activeComposeType, gameState.location);
  const chosenCaption = captions[activeComposeCaptionIdx % captions.length];
  spendGameTime(15, 'preparar y publicar');

  const post = createInstagramPost(activeComposeType, chosenCaption, 'phone', {
    filter: activeComposeFilter,
    pose: activeComposePose
  });
  checkAndApplyMilestones();
  activeInstaTab = 'feed';
  saveGame();
  renderGame();
  renderPhoneApp('insta');
  showInlineToast(activeComposeType === 'selfie'
    ? '📸 ¡Foto subida! En unos minutos empiezan a llegar los likes y comentarios.'
    : '💬 ¡Frase publicada! En unos minutos empiezan a llegar las reacciones.');

  // Burst orgánico en vivo a los 2.5s si el jugador se queda mirando el feed
  clearTimeout(instaLiveTimer);
  instaLiveTimer = setTimeout(() => {
    const ig = ensureInstagramLiveState();
    const firstLike = ig.pendingOwnReactions.find(r => r.postId === post.id && r.kind === 'like');
    if (firstLike) {
      firstLike.dueMinute = getClockMinutes();
      pumpInstagramLive();
      if (typeof updateHUD === 'function') updateHUD();
    }
  }, 2400);
}

function toggleInstaLike(postId) {
  const ig = ensureInstagramLiveState();
  const post = ig.generatedPosts?.[postId];
  if (!post) return;
  const idx = ig.likedPostIds.indexOf(postId);
  if (idx >= 0) {
    ig.likedPostIds.splice(idx, 1);
    post.likes = Math.max(0, (post.likes || 1) - 1);
  } else {
    ig.likedPostIds.push(postId);
    post.likes = (post.likes || 0) + 1;
    if (typeof AudioFX !== 'undefined') AudioFX.click();
    const rel = gameState.relationships[post.profileId];
    if (rel && !ig.viewedPosts.includes(postId)) {
      ig.viewedPosts.push(postId);
      rel.affinity = clampVal((rel.affinity || 0) + 1, -50, 100);
      // Si likea 2+ fotos de un mismo NPC en su perfil, suma pensamiento extra
      const likesToSame = ig.likedPostIds.filter(id => ig.generatedPosts[id]?.profileId === post.profileId).length;
      if (likesToSame === 2) {
        addInstaActivity('✨', `A ${post.author} le llamó la atención que miraras sus fotos.`, postId);
      }
    }
  }
  saveGame();
  if (typeof updateHUD === 'function') updateHUD();
  renderPhoneApp('insta');
}

function openInstaCommentPicker(postId) {
  activeCommentPickerPostId = activeCommentPickerPostId === postId ? '' : postId;
  renderPhoneApp('insta');
}

function getNpcPostCommentChoices(post) {
  const author = post.author || 'che';
  const isCaption = post.postKind === 'caption';
  const topic = classifyInstagramPostTopic(post);

  if (post.profileId === 'cami') {
    if (isCaption) {
      return [
        { tone: 'warm', text: 'Re bancando esa frase, Cami 😊', reply: '¡Gracias Fede!! Qué lindo leerte por acá 💛' },
        { tone: 'humor', text: 'Me re sentí identificado con eso jaja', reply: 'Jajaja somos varios entonces 😂' },
        { tone: 'chill', text: 'Totalmente, hace falta recordárselo ✨', reply: 'Tal cual, un poco de calma nunca sobra!' }
      ];
    }
    if (topic === 'cafe') {
      return [
        { tone: 'warm', text: 'Qué buen plan ese café, Cami 😊', reply: '¡Gracias Fede!! Cuando quieras nos tomamos uno 💛' },
        { tone: 'humor', text: 'El mejor plan de la tarde sin discusión jaja', reply: 'Jajaja cero dudas 😂' },
        { tone: 'chill', text: 'Muy buena foto y gran mood ☕✨', reply: 'Qué bueno que te haya gustado!' }
      ];
    }
    return [
      { tone: 'warm', text: '¡Qué linda foto, Cami! Se te ve re bien 😊', reply: '¡Gracias Fede!! Qué lindo leerte por acá 💛' },
      { tone: 'humor', text: 'Muy buen ojo para la foto jaja ✨', reply: 'Jajaja hago lo que puedo 😂' },
      { tone: 'chill', text: 'Banco fuerte ese plan ✨', reply: 'Cuando quieras nos sumamos a uno!' }
    ];
  }
  if (post.profileId === 'gonza') {
    if (topic === 'asado' || topic === 'reunion') {
      return [
        { tone: 'warm', text: '¡Qué grande hermano, banco fuerte! 🤝', reply: '¡SIEMPRE FIRME HERMANO 🔥!' },
        { tone: 'humor', text: 'El 30 no te escapás de llevar la carne eh 😂', reply: 'JAJAJA ya está anotada hermano 😂' },
        { tone: 'chill', text: 'Ya se siente la manija de la Promo 🔥', reply: 'Totalmente loco, va a estar tremendo 🙌' }
      ];
    }
    return isCaption ? [
      { tone: 'warm', text: 'Tiraste la posta, hermano 🤝', reply: '¡Viste cómo es loco, siempre firme!' },
      { tone: 'humor', text: 'Te voy a cobrar esa promesa eh 😂', reply: 'JAJAJA anotado hermano 😂' },
      { tone: 'chill', text: 'Banco ese mood 🔥', reply: 'Se agradece loco 🙌' }
    ] : [
      { tone: 'warm', text: '¡Qué buena foto, hermano! 🤝', reply: '¡SIEMPRE FIRME HERMANO 🔥!' },
      { tone: 'humor', text: 'Alta energía en esa foto 😂', reply: 'JAJAJA como debe ser hermano 😂' },
      { tone: 'chill', text: 'Qué buenos momentos tira esto 🔥', reply: 'Totalmente loco, la promo sigue intacta 🙌' }
    ];
  }
  if (topic === 'gym') {
    return [
      { tone: 'warm', text: `¡Bien ahí la constancia, ${author}! 💪`, reply: '¡Gracias Fede! Paso a paso se nota 💪' },
      { tone: 'humor', text: 'Me duele solo de verlo jaja igual banco 😂', reply: 'Jajaja al principio cuesta, después se disfruta!' },
      { tone: 'chill', text: 'Buen ritmo, a seguir sumando 👏', reply: 'Así es, ¡nos vemos en el turno!' }
    ];
  }
  if (topic === 'barber') {
    return [
      { tone: 'warm', text: '¡Un lujo el laburo de siempre, Don Tito! 💈', reply: '¡Gracias campeón! Cuando quieras pasá a saludar.' },
      { tone: 'humor', text: 'Ese sillón sabe más secretos que la Promo 😂', reply: 'Jajaja lo que se habla en la barbería queda ahí!' },
      { tone: 'chill', text: 'El clásico nunca falla ✂️', reply: 'Así es, detalle y prolijidad siempre.' }
    ];
  }
  if (topic === 'music') {
    return [
      { tone: 'warm', text: `¡Temazos siempre, ${author}! 🎧`, reply: '¡Gracias Fede! Después te paso la lista completa.' },
      { tone: 'humor', text: 'Si no suena en el reencuentro me voy 😂', reply: 'Jajaja ya la estoy guardando para el 30!' },
      { tone: 'chill', text: 'Qué buen clima arma eso 👏', reply: 'Totalmente, acompaña cualquier tarde.' }
    ];
  }
  if (isCaption) {
    return [
      { tone: 'warm', text: `¡Muy buena esa reflexión, ${author}! 🙌`, reply: '¡Gracias Fede! Me alegra verte activo por acá.' },
      { tone: 'humor', text: 'Me lo voy a anotar en la heladera 😂', reply: 'Jajaja sirve para acordarse!' },
      { tone: 'chill', text: 'Tal cual, banco ese mood 👏', reply: 'Así es, ¡nos vemos pronto!' }
    ];
  }
  return [
    { tone: 'warm', text: `¡Muy buena esa, ${author}! 🙌`, reply: '¡Gracias Fede! Me alegra verte activo por acá 💪' },
    { tone: 'humor', text: '¡Alta postal metiste! 😂', reply: 'Jajaja salió de casualidad, gracias che!' },
    { tone: 'chill', text: 'Paso a paso, banco ese mood 👏', reply: 'Así es, nos vemos pronto!' }
  ];
}

function submitNpcPostComment(postId, choiceIdx) {
  const ig = ensureInstagramLiveState();
  const post = ig.generatedPosts?.[postId];
  if (!post || ig.commentedPosts[postId]) return;
  const choices = getNpcPostCommentChoices(post);
  const chosen = choices[choiceIdx] || choices[0];
  if (!Array.isArray(post.comments)) post.comments = [];
  post.comments.push(`Fede: ${chosen.text}`);
  ig.commentedPosts[postId] = { text: chosen.text, day: gameState.day };
  if (!ig.likedPostIds.includes(postId)) {
    ig.likedPostIds.push(postId);
    post.likes = (post.likes || 0) + 1;
  }
  if (!ig.viewedPosts.includes(postId)) ig.viewedPosts.push(postId);
  const rel = gameState.relationships[post.profileId];
  if (rel) {
    rel.affinity = clampVal((rel.affinity || 0) + 2, -50, 100);
    rel.trust = clampVal((rel.trust || 0) + 1, 0, 100);
  }
  gameState.stats.social = clampVal((gameState.stats.social || 0) + 1, 0, 100);
  if (post.profileId !== 'promo') {
    ig.pendingNpcCommentReplies.push({
      postId,
      actorId: post.profileId,
      text: chosen.reply,
      dueDay: gameState.day,
      dueMinute: getClockMinutes() + 3
    });
  }
  activeCommentPickerPostId = '';
  if (typeof AudioFX !== 'undefined') AudioFX.success();
  saveGame();
  renderPhoneApp('insta');
  showInlineToast(`💬 Comentaste la publicación de ${post.author} (+Vínculo).`);
}

function toggleOwnCommentHeart(postId, commentIdx) {
  const ig = ensureInstagramLiveState();
  const key = `${postId}:${commentIdx}`;
  const idx = ig.likedCommentKeys.indexOf(key);
  if (idx >= 0) ig.likedCommentKeys.splice(idx, 1);
  else {
    ig.likedCommentKeys.push(key);
    if (typeof AudioFX !== 'undefined') AudioFX.click();
  }
  saveGame();
  renderPhoneApp('insta');
}

function replyToOwnPostComment(postId, commentIdx) {
  const ig = ensureInstagramLiveState();
  const post = (gameState.socialPosts || []).find(p => p.id === postId);
  const key = `${postId}:${commentIdx}`;
  if (!post || ig.repliedOwnComments[key]) return;
  const rawComment = post.comments[commentIdx] || '';
  const spicy = findSpicyCommentDef(rawComment);
  if (spicy) {
    activeCommentReplyTarget = activeCommentReplyTarget === key ? '' : key;
    renderPhoneApp('insta');
    return;
  }
  const splitIdx = rawComment.indexOf(':');
  const authorName = (splitIdx >= 0 ? rawComment.slice(0, splitIdx) : 'che').trim();
  const commentBody = (splitIdx >= 0 ? rawComment.slice(splitIdx + 1) : rawComment).trim();

  let replyBody = '';
  if (/ventana|cueva|remera|historias/i.test(commentBody)) {
    replyBody = authorName === 'Gonza'
      ? 'Jajaja pegó duro pero justo eh 😅 ya estoy ordenando todo!'
      : 'Jajaja estética retro, dame unos días y vas a ver el cambio 😂';
  } else if (/corte|barber|pintado/i.test(commentBody)) {
    replyBody = '¡Un fenómeno Don Tito! Se re nota la diferencia 💈';
  } else if (/gym|sesión|postura|ritmo|constancia/i.test(commentBody)) {
    replyBody = '¡Gracias! Cuesta arrancar pero ya se está haciendo costumbre 💪';
  } else if (/facha|energía|reconocer|bien se te ve|seguridad/i.test(commentBody)) {
    replyBody = authorName === 'Cami'
      ? '¡Gracias Cami! Qué lindo leerte, nos vemos pronto 😊'
      : `¡Gracias ${authorName}! De a poco vamos llegando al 30 🔥`;
  } else if (/saliendo de la cueva|paso a paso|compartiendo/i.test(commentBody)) {
    replyBody = authorName === 'Cami'
      ? '¡Gracias por bancar, Cami! Se siente bien compartir un poco 😊'
      : `¡Gracias ${authorName}! Costó pero acá estamos 🤝`;
  } else {
    replyBody = `¡Gracias ${authorName}! Seguimos firme con todo 🙌`;
  }

  const replyText = `Fede (@${authorName}): ${replyBody}`;
  post.comments.push(replyText);
  ig.repliedOwnComments[key] = true;
  gameState.stats.social = clampVal((gameState.stats.social || 0) + 1, 0, 100);
  const nameToId = { Gonza: 'gonza', Cami: 'cami', Lucas: 'lucas', Marcos: 'marcos', 'Don Tito': 'barbero', Nico: 'coach' };
  const targetId = nameToId[authorName];
  if (targetId && gameState.relationships[targetId]) {
    gameState.relationships[targetId].affinity = clampVal((gameState.relationships[targetId].affinity || 0) + 1, -50, 100);
  }
  if (typeof AudioFX !== 'undefined') AudioFX.success();
  saveGame();
  renderPhoneApp('insta');
}

function submitSpicyCommentReply(postId, commentIdx, mode) {
  const ig = ensureInstagramLiveState();
  const post = (gameState.socialPosts || []).find(p => p.id === postId);
  const key = `${postId}:${commentIdx}`;
  if (!post || ig.repliedOwnComments[key]) return;
  const rawComment = post.comments[commentIdx] || '';
  const spicy = findSpicyCommentDef(rawComment);
  if (!spicy) return;
  const authorName = getSocialNpcName(spicy.actorId);
  ig.repliedOwnComments[key] = true;
  activeCommentReplyTarget = '';

  if (mode === 'ignore') {
    gameState.stats.constancia = clampVal((gameState.stats.constancia || 0) + 1, 0, 100);
    showInlineToast('Lo dejaste hablando solo. (+1 Constancia)');
    saveGame();
    renderPhoneApp('insta');
    return;
  }

  const chosen = spicy.replies[mode];
  if (!chosen) return;
  post.comments.push(`Fede (@${authorName}): ${chosen}`);

  if (mode === 'humor') {
    gameState.stats.confianza = clampVal((gameState.stats.confianza || 0) + 3, 0, 100);
    gameState.stats.social = clampVal((gameState.stats.social || 0) + 2, 0, 100);
    if (gameState.relationships?.gonza) {
      gameState.relationships.gonza.affinity = clampVal((gameState.relationships.gonza.affinity || 0) + 2, -50, 100);
    }
    if (spicy.harshCamiPenalty?.humor && gameState.relationships?.cami) {
      gameState.relationships.cami.affinity = clampVal((gameState.relationships.cami.affinity || 0) - 3, -50, 100);
      gameState.relationships.cami.trust = clampVal((gameState.relationships.cami.trust || 0) - 2, 0, 100);
      showInlineToast('🔥 Humor negro picante: +3 Confianza, +2 Social, pero a Cami no le cayó bien (-3 Afinidad).');
    } else {
      showInlineToast('🔥 La clavaste al ángulo con humor negro (+3 Confianza, +2 Social).');
    }
  } else if (mode === 'engage') {
    gameState.stats.confianza = clampVal((gameState.stats.confianza || 0) + 2, 0, 100);
    gameState.stats.social = clampVal((gameState.stats.social || 0) + 1, 0, 100);
    gameState.energy = clampVal((gameState.energy || 0) - 2, 0, getMaxEnergy(gameState));
    if (gameState.relationships?.santi && spicy.actorId === 'santi') {
      gameState.relationships.santi.affinity = clampVal((gameState.relationships.santi.affinity || 0) - 3, -50, 100);
    }
    showInlineToast('⚡ Te plantaste directo (+2 Confianza, +1 Social, -2 Energía).');
  } else if (mode === 'calm') {
    gameState.stats.confianza = clampVal((gameState.stats.confianza || 0) + 2, 0, 100);
    gameState.stats.constancia = clampVal((gameState.stats.constancia || 0) + 2, 0, 100);
    if (gameState.relationships?.cami) {
      gameState.relationships.cami.trust = clampVal((gameState.relationships.cami.trust || 0) + 2, 0, 100);
      gameState.relationships.cami.affinity = clampVal((gameState.relationships.cami.affinity || 0) + 1, -50, 100);
    }
    showInlineToast('🧊 Respuesta con altura (+2 Confianza, +2 Constancia, +2 Respeto de Cami).');
  }

  const clap = spicy.clapback?.[mode];
  if (clap) post.comments.push(clap);

  // Sorpresas ocultas según cómo venís contestando
  if (!gameState.flags) gameState.flags = {};
  if (!gameState.flags.surpriseEvents) gameState.flags.surpriseEvents = {};
  if (mode === 'humor') {
    gameState.flags.spicyHumorStreak = (gameState.flags.spicyHumorStreak || 0) + 1;
    if (gameState.flags.spicyHumorStreak >= 3 && !gameState.flags.surpriseEvents.gonzaHumorDM && typeof ensurePrivateThread === 'function' && typeof appendWhatsAppMessage === 'function') {
      gameState.flags.surpriseEvents.gonzaHumorDM = true;
      const gThread = ensurePrivateThread('gonza');
      gameState.stats.confianza = clampVal((gameState.stats.confianza || 0) + 2, 0, 100);
      gameState.stats.social = clampVal((gameState.stats.social || 0) + 2, 0, 100);
      if (gameState.relationships?.gonza) {
        gameState.relationships.gonza.affinity = clampVal((gameState.relationships.gonza.affinity || 0) + 3, -50, 100);
      }
      appendWhatsAppMessage(gThread, {
        sender: 'Gonza',
        day: gameState.day,
        text: 'HERMANO estoy llorando de risa con cómo venís contestando en Insta 😂💀 Te convertiste en un peligro público, seguí así (+2 Confianza, +2 Social).'
      }, 'gonza');
    }
  } else if (mode === 'engage' && spicy.actorId === 'santi') {
    gameState.flags.santiEngageStreak = (gameState.flags.santiEngageStreak || 0) + 1;
    if (gameState.flags.santiEngageStreak >= 2 && !gameState.flags.surpriseEvents.santiRattled && typeof appendWhatsAppMessage === 'function' && gameState.whatsappState?.groupChat) {
      gameState.flags.surpriseEvents.santiRattled = true;
      appendWhatsAppMessage(gameState.whatsappState.groupChat, {
        id: `santi-rattled-${gameState.day}`,
        sender: 'Santi',
        day: gameState.day,
        text: 'Ah bueno, se agrandó Fede en los comentarios jajaja… ojalá en persona tenga la misma lengua 😉'
      });
      appendWhatsAppMessage(gameState.whatsappState.groupChat, {
        id: `lucas-rattled-${gameState.day}`,
        sender: 'Lucas',
        day: gameState.day,
        text: 'Uy, Santi sintió el golpe desde acá 😂'
      });
      gameState.whatsappState.unreadMessages.promo = (gameState.whatsappState.unreadMessages.promo || 0) + 1;
    }
  }

  if (typeof AudioFX !== 'undefined') AudioFX.click();
  saveGame();
  renderGame();
  renderPhoneApp('insta');
}

function toggleFollowNpc(profileId) {
  const ig = ensureInstagramLiveState();
  const idx = ig.followingIds.indexOf(profileId);
  if (idx >= 0) ig.followingIds.splice(idx, 1);
  else {
    ig.followingIds.push(profileId);
    const rel = gameState.relationships[profileId];
    if (rel) rel.affinity = clampVal((rel.affinity || 0) + 1, -50, 100);
    if (typeof AudioFX !== 'undefined') AudioFX.click();
  }
  saveGame();
  renderPhoneApp('insta');
}

function getFedeFollowerCount() {
  const ig = ensureInstagramLiveState();
  const base = 18;
  const fromGlow = Math.round((gameState.glowUp || 0) * 0.45);
  const fromSocial = Math.round((gameState.stats?.social || 0) * 0.25);
  const fromPosts = (gameState.socialPosts || []).length * 2;
  const fromQuoteLikes = Math.min(20, Math.floor(getFedeQuoteLikesTotal() / 8));
  const fromLikes = Math.min(20, ig.likedPostIds.length);
  return base + fromGlow + fromSocial + fromPosts + fromQuoteLikes + fromLikes;
}

function getFedeBioText() {
  const g = gameState.glowUp || 0;
  if (g < 20) return 'En modo avión hace rato. Intentando volver a empezar.';
  if (g < 50) return 'Un paso a la vez. Entrenando, ordenando y recuperando ritmo.';
  return 'Día a día. Mejorando hábitos y listo para el reencuentro 2016 🔥';
}

function getNPCInstagramFeed() {
  ensureSocialState();
  ensureInstagramLiveState();
  const instagram = gameState.instagramState;
  for (let day = 1; day <= gameState.day; day++) {
    if (Array.isArray(instagram.dailyFeed[day])) continue;
    const dailyIds = [];
    Object.entries(INSTAGRAM_PROFILES).forEach(([profileId, profile]) => {
      const dailyRoll = socialHash(`${profileId}:post:${day}`) % 1000 / 1000;
      if (dailyRoll >= profile.frequency) return;
      const templates = INSTAGRAM_POST_LIBRARY[profileId] || [];
      if (!templates.length) return;
      const start = socialHash(`${profileId}:template:${day}`) % templates.length;
      let templateIndex = -1;
      for (let offset = 0; offset < templates.length; offset++) {
        const candidate = (start + offset) % templates.length;
        if (!instagram.usedPostIds.includes(`${profileId}:${candidate}`)) {
          templateIndex = candidate;
          break;
        }
      }
      if (templateIndex < 0) return;
      const templateId = `${profileId}:${templateIndex}`;
      const postId = `${profileId}-${day}`;
      const metaList = typeof INSTAGRAM_NPC_POST_META !== 'undefined' ? INSTAGRAM_NPC_POST_META[profileId] : null;
      const meta = (metaList && metaList[templateIndex]) || { kind: 'photo', scene: 'street_stroll', pose: 'pose-medium', loc: 'El Barrio', filter: 'normal' };
      const post = {
        id: postId,
        profileId,
        author: profile.name,
        handle: profile.handle,
        day,
        caption: meta.kind === 'caption' ? (meta.sub || templates[templateIndex]) : templates[templateIndex],
        quoteText: meta.kind === 'caption' ? (meta.quote || templates[templateIndex]) : '',
        postKind: meta.kind || 'photo',
        sceneKey: meta.scene || 'street_stroll',
        poseKey: meta.pose || 'pose-medium',
        location: meta.loc || '',
        filter: meta.filter || 'normal',
        theme: meta.theme || 'warm',
        likes: 4 + (socialHash(`${postId}:likes`) % 38),
        comments: [],
        type: 'npc',
        templateId
      };

      if (day === gameState.day) {
        if (profileId === 'promo' && day >= 20 && day < 30) {
          post.caption += ` Quedan ${30 - day} días para vernos; confirmen asistencia 🔥`;
        } else if (profileId === 'promo' && day >= 30) {
          post.caption = '¡Llegó el día! Nos vemos esta noche, Promo 2016 🎓🍻';
        } else if (profileId === 'cami' && gameState.flags.camiRecognizedEarly) {
          post.caption += ' Todavía me alegra ese cruce inesperado de esta semana ✨';
        } else if (profileId === 'cami' && gameState.flags.camiCoffeeInvite) {
          post.caption += ' Tengo un café pendiente y ojalá se concrete pronto ☕';
        } else if (profileId === 'gonza' && gameState.promoGroupReplies?.[day - 1]) {
          post.caption += ' El grupo está más activo y me encanta 🤝';
        } else if (profileId === 'lucas' && gameState.physique.muscleMass >= 30) {
          post.caption += ' Se nota cuando alguien vuelve a encontrar su ritmo 💪';
        }
      }
      const firstId = chooseSmartInstaCommenter(profileId, classifyInstagramPostTopic(post), postId);
      if (firstId) {
        post.comments.push(`${INSTAGRAM_PROFILES[firstId].name}: ${getInstagramNPCComment(firstId, profileId, day, post)}`);
      }
      instagram.generatedPosts[postId] = post;
      instagram.usedPostIds.push(templateId);
      dailyIds.push(postId);
    });
    instagram.dailyFeed[day] = dailyIds;
  }
  return Object.values(instagram.generatedPosts)
    .filter(post => post && post.day <= gameState.day)
    .sort((a, b) => b.day - a.day || a.id.localeCompare(b.id));
}

function classifyInstagramPostTopic(post) {
  const text = `${post?.quoteText || ''} ${post?.caption || ''}`.toLowerCase();
  const scene = post?.sceneKey || '';
  if (scene === 'gym_weights' || scene === 'gym_stretch' || /entren|rutina|barra|espalda|técnica|múscul|récord|serie|movilidad/.test(text)) return 'gym';
  if (scene === 'barber_chair' || scene === 'barber_mirror' || /barber|corte|tijera|sillón|pelo|barba/.test(text)) return 'barber';
  if (scene === 'promo_playlist' || scene === 'music_chill' || /disco|canción|playlist|tema|banda|música|auricular/.test(text)) return 'music';
  if (scene === 'soccer_field' || scene === 'mate_soccer' || /partido|cancha|fútbol|pelota|revancha|torneo/.test(text)) return 'soccer';
  if (scene === 'asado_grill' || /asado|carbón|parrilla|hielo|picar|postre/.test(text)) return 'asado';
  if (scene === 'old_memories' || scene === 'promo_album' || /recuerdo|foto vieja|álbum|colegio|secundaria|quinto|entradas viejas|egresados|profe|diecisiete|nostalgia|antes/.test(text)) return 'memories';
  if (scene === 'reunion_toast' || scene === 'promo_countdown' || /reencuentro|día 30|cuenta regresiva|juntada|confirm|llegó el día|última semana|cerramos la lista|nos vemos esta noche/.test(text)) return 'reunion';
  if (scene === 'cafe_table' || scene === 'cafe_notebook' || /café|cafecito|merendar|mate/.test(text)) return 'cafe';
  if (post?.postKind === 'caption') return 'reflection';
  return 'life';
}

function chooseSmartInstaCommenter(authorId, topic, postId) {
  const preferredByTopic = {
    gym: ['coach', 'lucas', 'gonza'],
    barber: ['gonza', 'marcos', 'lucas'],
    music: ['marcos', 'cami', 'gonza'],
    soccer: ['gonza', 'lucas', 'promo'],
    asado: ['gonza', 'marcos', 'cami', 'promo'],
    memories: ['cami', 'gonza', 'marcos', 'promo'],
    reunion: ['cami', 'gonza', 'marcos', 'lucas', 'promo'],
    cafe: ['cami', 'marcos', 'gonza'],
    reflection: ['cami', 'lucas', 'marcos', 'gonza'],
    life: ['cami', 'gonza', 'lucas', 'marcos']
  };
  let pool = (preferredByTopic[topic] || ['cami', 'gonza', 'lucas', 'marcos']).filter(id => id !== authorId);
  // Don Tito no responde a frases sueltas de texto de los chicos; sí a temas de barrio, cortes o reencuentro
  if (authorId !== 'barbero' && (topic === 'barber' || topic === 'reunion' || topic === 'memories')) {
    pool.push('barbero');
  }
  // Promo 2016 solo comenta temas colectivos de los excompañeros, nunca trabajo individual del barbero/coach
  if (authorId === 'barbero' || authorId === 'coach') {
    pool = pool.filter(id => id !== 'promo');
  }
  pool = [...new Set(pool)].filter(id => INSTAGRAM_PROFILES[id] && id !== authorId);
  if (!pool.length) {
    pool = Object.keys(INSTAGRAM_PROFILES).filter(id => id !== authorId && id !== 'promo');
  }
  return pool[socialHash(`${postId}:comment1:${topic}`) % pool.length] || null;
}

function getInstagramNPCComment(commenterId, authorId, day, post = null) {
  const topic = post ? classifyInstagramPostTopic(post) : 'life';
  const toFemale = authorId === 'cami';
  const isPromoPost = authorId === 'promo';

  const byTopicAndVoice = {
    gym: {
      coach: ['Buen laburo hoy. Técnica y constancia 💪', 'Esa es la actitud, paso firme.', 'Clave cuidarse así, eso también suma 💪'],
      lucas: ['Sumando prolijo, crack 💪', 'Clave sostener ese ritmo.', 'La constancia paga siempre.'],
      gonza: ['Qué máquina, loco 💪', 'Dejen algo de energía para el fútbol eh 😂', 'Banco fuerte esa disciplina.'],
      cami: ['Qué bueno verte tan constante con esto ✨', 'Se nota el esfuerzo!'],
      marcos: ['Un ejemplo de constancia, che.', 'Después pasá la playlist de entreno 🎧']
    },
    barber: {
      gonza: ['Un fenómeno Don Tito 💈', 'En cualquier momento caigo antes del 30 😂', 'El clásico del barrio no falla.'],
      marcos: ['Siempre prolijo ese local 💈', 'La charla del sillón es patrimonio del barrio.'],
      lucas: ['Buen laburo, Don Tito! 🙌', 'Voy a tener que pedir turno pronto.'],
      barbero: ['Abrazo grande, muchachos 💈', 'Siempre a las órdenes.']
    },
    music: {
      marcos: ['Tremenda selección 🎧', 'Esa tiene que sonar sí o sí el 30.', 'Buen gusto musical intacto.'],
      cami: ['Me encanta ese tema, qué buena onda 🎶', 'Sumala a la lista del reencuentro ✨'],
      gonza: ['Temazo absoluto 🔥', 'Si no la ponemos en el asado me quejo 😂']
    },
    soccer: {
      gonza: ['La revancha ya está anotada ⚽', 'Hay que armar picadito antes del 30!', 'Cero excusas en el próximo partido 😂'],
      lucas: ['Buen plan para moverse un poco 💪', 'Me sumo a la próxima.'],
      promo: ['¿Sale torneo de la Promo o qué? ⚽', 'Los mismos equipos de quinto 😂']
    },
    asado: {
      gonza: ['Yo ya tengo el carbón listo 🔥', 'Eso sí es hablar en serio 😎', 'Nadie se baja ahora eh!'],
      marcos: ['Yo llevo la música para el asado 🎧', 'Cuenten conmigo.'],
      cami: ['Ya me dio hambre de leer esto 😂', 'Qué lindo que salga al fin ✨'],
      promo: ['¡Anotadísimo para el asado! 🔥', 'El que lleva el hielo es héroe nacional 🧊']
    },
    memories: {
      cami: ['Qué lindo recuerdo 😊', 'Me hiciste reír acordándome de esa época ✨', 'Cómo pasa el tiempo, che 💛'],
      gonza: ['Qué épocas gloriosas 😂', 'Imposible olvidar esa, la cuento siempre.'],
      marcos: ['Viaje directo a 2016 🎧', 'Esas anécdotas envejecen bien.'],
      barbero: ['Qué lindo que sigan conservando esa amistad, muchachos.', 'Esas historias no se olvidan 💈'],
      promo: ['Esto va directo al álbum del reencuentro 📸', '¿Quién más se acuerda de esto? 😂', 'La Promo sigue intacta 🔥']
    },
    reunion: {
      cami: ['Qué emoción volver a vernos todos ✨', 'Ya no queda nada, qué lindo 💛', 'Va a ser una noche hermosa.'],
      gonza: ['¡Ya falta menos, banda! 🔥', 'El 30 no falta nadie 🤝', 'Va a ser épico esto.'],
      marcos: ['Qué bueno que al fin se dé 🙌', 'Ya voy preparando la música.'],
      lucas: ['Ahí vamos a estar, firme 💪', 'Buen plan para ponerse al día.'],
      barbero: ['¡Que la pasen excelente, muchachos! 💈', 'Qué lindo verlos reunidos otra vez.'],
      promo: ['¡Cuenta regresiva activada! 🎓', '10 años después, presente 🔥']
    },
    cafe: {
      cami: ['Me sumo a un cafecito así ☕', 'Planazo tranqui ✨', 'Qué buena onda ese rato.'],
      marcos: ['Un café y buena calma, no hace falta más.', 'Plan perfecto para bajar un cambio.'],
      gonza: toFemale ? ['Buen plan ese café, Cami ☕', 'Banco fuerte los planes tranqui!'] : ['Buen plan, loco ☕', 'Invitá la próxima 😂']
    },
    reflection: {
      cami: ['Tal cual, qué lindo leer esto ✨', 'Re necesaria esa pausa a veces 💛', 'Me re gustó esa frase.'],
      lucas: ['Muy buena forma de verlo 👏', 'Coincido totalmente, paso a paso.'],
      marcos: ['Totalmente, che. Buena nota mental.', 'Lindo mensaje para cerrar el día.'],
      gonza: toFemale ? ['Tiraste la posta, Cami 🙌', 'Totalmente de acuerdo!'] : ['Tiraste la posta, hermano 🙌', 'Tal cual loco!']
    },
    life: {
      cami: ['Qué linda vibra ✨', 'Me alegra verte bien por acá 😊', 'Buen plan!'],
      gonza: toFemale ? ['¡Qué bien ahí, Cami! 🙌', 'Banco un montón ese plan!'] : ['Banco fuerte, hermano 🤝', 'Buenísima esa, loco!'],
      lucas: ['Buen plan, a seguir sumando.', 'Qué bueno verte compartiendo esto.'],
      marcos: ['Buena postal del día.', 'Qué buen clima se siente ahí.'],
      barbero: isPromoPost ? ['¡Qué lindo verlos juntos, muchachos!', 'Abrazo grande para toda la Promo 💈'] : ['Qué bueno verlo bien, che 💈', 'Un abrazo grande!'],
      coach: ['Buen momento para recargar energía.', 'El equilibrio también suma.', 'Gran actitud 💪']
    }
  };

  const topicMap = byTopicAndVoice[topic] || byTopicAndVoice.life;
  const options = topicMap[commenterId] || byTopicAndVoice.life[commenterId] || ['¡Muy buena! 🙌'];
  return options[socialHash(`${commenterId}:${authorId}:${day}:${topic}`) % options.length];
}

function resolveNpcPostVisual(post) {
  if (!post) return { postKind: 'photo', sceneKey: 'street_stroll', poseKey: 'pose-medium', location: '', filter: 'normal', theme: 'warm', quoteText: '' };
  if (post.postKind && (post.sceneKey || post.quoteText)) return post;
  // Compatibilidad con partidas guardadas antes de esta actualización: deduce desde templateId
  const [tidProfile, tidIdxStr] = String(post.templateId || '').split(':');
  const pId = tidProfile || post.profileId || 'promo';
  const idx = Number(tidIdxStr);
  const metaList = typeof INSTAGRAM_NPC_POST_META !== 'undefined' ? INSTAGRAM_NPC_POST_META[pId] : null;
  const meta = (metaList && Number.isFinite(idx) && metaList[idx]) || null;
  if (meta) {
    return {
      ...post,
      postKind: meta.kind || 'photo',
      quoteText: meta.kind === 'caption' ? (meta.quote || post.caption) : '',
      caption: meta.kind === 'caption' && meta.sub ? meta.sub : post.caption,
      sceneKey: meta.scene || 'street_stroll',
      poseKey: meta.pose || 'pose-medium',
      location: meta.loc || '',
      filter: meta.filter || 'normal',
      theme: meta.theme || 'warm'
    };
  }
  const fallbackMap = {
    cami: 'cafe_table', gonza: 'asado_grill', lucas: 'gym_weights',
    marcos: 'music_chill', barbero: 'barber_chair', coach: 'gym_stretch', promo: 'reunion_toast'
  };
  return {
    ...post,
    postKind: 'photo',
    sceneKey: fallbackMap[pId] || 'street_stroll',
    poseKey: pId === 'promo' ? 'group-trio' : 'pose-medium',
    location: '',
    filter: 'normal',
    theme: 'warm'
  };
}

function renderNpcPhotoSceneBg(sceneKey) {
  const scenes = {
    promo_album: `<rect width="320" height="160" fill="#fef3c7"/><rect x="26" y="20" width="96" height="114" rx="5" transform="rotate(-6 26 20)" fill="#ffffff" stroke="#111827" stroke-width="2.5"/><rect x="36" y="30" width="76" height="72" fill="#bae6fd" stroke="#111827" stroke-width="2"/><text x="74" y="72" text-anchor="middle" font-size="26">🎓</text><text x="74" y="122" text-anchor="middle" fill="#111827" font-family="Fredoka" font-size="11">PROMO 2016</text><rect x="172" y="26" width="112" height="108" rx="6" transform="rotate(5 172 26)" fill="#ffffff" stroke="#111827" stroke-width="2.5"/><rect x="184" y="36" width="88" height="66" fill="#fbcfe8" stroke="#111827" stroke-width="2"/><text x="228" y="76" text-anchor="middle" font-size="24">📸✨</text><text x="228" y="122" text-anchor="middle" fill="#111827" font-family="Fredoka" font-size="10">10 AÑOS</text>`,
    promo_playlist: `<rect width="320" height="160" fill="#ede9fe"/><rect x="64" y="24" width="192" height="112" rx="12" fill="#1e1b4b" stroke="#111827" stroke-width="3"/><rect x="86" y="42" width="148" height="44" rx="6" fill="#fef08a" stroke="#111827" stroke-width="2"/><text x="160" y="69" text-anchor="middle" fill="#111827" font-family="Fredoka" font-size="14">MIX PROMO 2016</text><circle cx="112" cy="108" r="14" fill="#e2e8f0" stroke="#111827" stroke-width="2.5"/><circle cx="208" cy="108" r="14" fill="#e2e8f0" stroke="#111827" stroke-width="2.5"/><rect x="134" y="100" width="52" height="16" rx="3" fill="#334155"/>`,
    promo_countdown: `<rect width="320" height="160" fill="#0f172a"/><rect x="28" y="20" width="264" height="120" rx="12" fill="#1e293b" stroke="#fef08a" stroke-width="3"/><text x="160" y="56" text-anchor="middle" fill="#fef08a" font-family="Fredoka" font-size="16">REENCUENTRO 2016</text><text x="160" y="88" text-anchor="middle" fill="#38bdf8" font-family="Fredoka" font-size="22">10 AÑOS • ASADO 🍻</text><text x="160" y="118" text-anchor="middle" fill="#cbd5e1" font-family="Nunito" font-size="11" font-weight="800">¡Confirmá asistencia en el grupo!</text>`,
    cafe_table: `<rect width="320" height="160" fill="#fef3c7"/><rect x="18" y="14" width="94" height="58" rx="6" fill="#bae6fd" stroke="#111827" stroke-width="2.5"/><path d="M26 24 L52 54 M44 20 L66 44" stroke="#fff" stroke-width="3" opacity=".6"/><rect x="214" y="16" width="84" height="44" rx="5" fill="#1e293b" stroke="#111827" stroke-width="2.5"/><text x="256" y="42" text-anchor="middle" fill="#fef08a" font-family="Fredoka" font-size="13">CAFÉ</text><rect y="114" width="320" height="46" fill="#d97706" stroke="#111827" stroke-width="2.5"/>`,
    cafe_notebook: `<rect width="320" height="160" fill="#ffedd5"/><circle cx="52" cy="40" r="24" fill="#fde68a" opacity=".7"/><rect x="208" y="18" width="92" height="52" rx="6" fill="#fff7ed" stroke="#111827" stroke-width="2.5"/><path d="M222 34 H284 M222 46 H274 M222 58 H262" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/><rect y="114" width="320" height="46" fill="#b45309" stroke="#111827" stroke-width="2.5"/>`,
    cafe_friends: `<rect width="320" height="160" fill="#fde68a"/><circle cx="70" cy="30" r="10" fill="#fef08a"/><circle cx="160" cy="24" r="10" fill="#fef08a"/><circle cx="250" cy="30" r="10" fill="#fef08a"/><path d="M0 20 Q80 42 160 22 T320 20" fill="none" stroke="#111827" stroke-width="2"/><rect y="112" width="320" height="48" fill="#9a3412" stroke="#111827" stroke-width="2.5"/>`,
    park_walk: `<rect width="320" height="160" fill="#bae6fd"/><circle cx="268" cy="34" r="20" fill="#fde047" stroke="#f59e0b" stroke-width="2.5"/><circle cx="56" cy="96" r="42" fill="#16a34a" stroke="#111827" stroke-width="2.5"/><circle cx="288" cy="102" r="36" fill="#15803d" stroke="#111827" stroke-width="2.5"/><rect y="116" width="320" height="44" fill="#4ade80" stroke="#111827" stroke-width="2.5"/><path d="M74 160 Q150 132 238 160" fill="#fef3c7" stroke="#111827" stroke-width="2"/>`,
    street_stroll: `<rect width="320" height="160" fill="#e0f2fe"/><rect x="14" y="34" width="66" height="86" fill="#fbcfe8" stroke="#111827" stroke-width="2.5"/><rect x="236" y="26" width="70" height="94" fill="#fde68a" stroke="#111827" stroke-width="2.5"/><rect x="28" y="52" width="16" height="22" fill="#fff" stroke="#111827" stroke-width="2"/><rect x="252" y="46" width="18" height="24" fill="#bae6fd" stroke="#111827" stroke-width="2"/><rect y="118" width="320" height="42" fill="#cbd5e1" stroke="#111827" stroke-width="2.5"/>`,
    sunset_balcony: `<rect width="320" height="160" fill="#fb7185"/><rect y="54" width="320" height="64" fill="#fdba74"/><circle cx="78" cy="64" r="28" fill="#fef08a"/><rect y="114" width="320" height="46" fill="#475569" stroke="#111827" stroke-width="2.5"/>`,
    old_memories: `<rect width="320" height="160" fill="#fef3c7"/><rect x="18" y="18" width="54" height="64" rx="4" transform="rotate(-8 18 18)" fill="#ffffff" stroke="#111827" stroke-width="2.5"/><rect x="24" y="24" width="42" height="36" fill="#bae6fd" stroke="#111827" stroke-width="1.5"/><rect x="238" y="20" width="56" height="66" rx="4" transform="rotate(7 238 20)" fill="#ffffff" stroke="#111827" stroke-width="2.5"/><rect x="244" y="26" width="44" height="38" fill="#fbcfe8" stroke="#111827" stroke-width="1.5"/><text x="266" y="50" text-anchor="middle" font-size="16">🎓</text><rect y="118" width="320" height="42" fill="#a16207" stroke="#111827" stroke-width="2.5"/>`,
    music_chill: `<rect width="320" height="160" fill="#1e1b4b"/><circle cx="52" cy="54" r="30" fill="#312e81" stroke="#818cf8" stroke-width="2.5"/><circle cx="52" cy="54" r="10" fill="#f59e0b" stroke="#111827" stroke-width="2"/><rect x="228" y="26" width="68" height="72" rx="6" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/><path d="M238 82 V60 M249 82 V48 M260 82 V66 M271 82 V42 M282 82 V56" stroke="#ec4899" stroke-width="5" stroke-linecap="round"/><rect y="118" width="320" height="42" fill="#334155" stroke="#111827" stroke-width="2.5"/>`,
    sofa_chill: `<rect width="320" height="160" fill="#dbeafe"/><rect x="26" y="22" width="62" height="48" rx="5" fill="#fef08a" stroke="#111827" stroke-width="2.5"/><rect x="34" y="68" width="252" height="58" rx="14" fill="#6366f1" stroke="#111827" stroke-width="2.5"/><rect y="122" width="320" height="38" fill="#e2e8f0" stroke="#111827" stroke-width="2.5"/>`,
    kitchen_bake: `<rect width="320" height="160" fill="#fff7ed"/><rect x="18" y="24" width="84" height="12" rx="3" fill="#92400e" stroke="#111827" stroke-width="2"/><rect x="28" y="8" width="14" height="16" rx="2" fill="#34d399" stroke="#111827" stroke-width="2"/><rect x="48" y="10" width="16" height="14" rx="2" fill="#f472b6" stroke="#111827" stroke-width="2"/><rect x="224" y="34" width="74" height="62" rx="6" fill="#e2e8f0" stroke="#111827" stroke-width="2.5"/><rect x="234" y="44" width="54" height="34" fill="#fdba74" stroke="#111827" stroke-width="2"/><rect y="116" width="320" height="44" fill="#fed7aa" stroke="#111827" stroke-width="2.5"/>`,
    rainy_window: `<rect width="320" height="160" fill="#334155"/><rect x="22" y="16" width="96" height="92" rx="6" fill="#0f172a" stroke="#111827" stroke-width="3"/><path d="M40 34 l-6 14 M64 44 l-6 14 M88 30 l-6 14 M52 72 l-6 14 M94 68 l-6 14" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round"/><rect y="118" width="320" height="42" fill="#1e293b" stroke="#111827" stroke-width="2.5"/>`,
    gym_weights: `<rect width="320" height="160" fill="#dbeafe"/><rect x="20" y="18" width="90" height="82" rx="6" fill="#e0f2fe" stroke="#111827" stroke-width="2.5"/><rect x="220" y="22" width="76" height="36" rx="6" fill="#0f172a" stroke="#111827" stroke-width="2.5"/><text x="258" y="44" text-anchor="middle" fill="#fef08a" font-family="Fredoka" font-size="11">GYM</text><rect y="116" width="320" height="44" fill="#334155" stroke="#111827" stroke-width="2.5"/>`,
    gym_stretch: `<rect width="320" height="160" fill="#ecfeff"/><rect x="20" y="18" width="84" height="68" rx="6" fill="#bae6fd" stroke="#111827" stroke-width="2.5"/><circle cx="268" cy="40" r="20" fill="#fef08a" opacity=".7"/><rect y="118" width="320" height="42" fill="#64748b" stroke="#111827" stroke-width="2.5"/><rect x="52" y="128" width="216" height="14" rx="6" fill="#10b981" stroke="#111827" stroke-width="2.5"/>`,
    gym_friends: `<rect width="320" height="160" fill="#e2e8f0"/><rect x="94" y="16" width="132" height="28" rx="6" fill="#0f172a" stroke="#111827" stroke-width="2.5"/><text x="160" y="34" text-anchor="middle" fill="#34d399" font-family="Fredoka" font-size="11">HIERRO &amp; PULMÓN</text><rect y="116" width="320" height="44" fill="#475569" stroke="#111827" stroke-width="2.5"/>`,
    hydration_post: `<rect width="320" height="160" fill="#cffafe"/><circle cx="62" cy="40" r="22" fill="#fde047" stroke="#f59e0b" stroke-width="2"/><path d="M0 118 Q90 88 180 112 T320 100 L320 160 L0 160 Z" fill="#22c55e" stroke="#111827" stroke-width="2.5"/>`,
    barber_chair: `<rect width="320" height="160" fill="#fef3c7"/><rect x="20" y="22" width="24" height="90" rx="12" fill="#ffffff" stroke="#111827" stroke-width="2.5"/><path d="M20 42 L44 54 M20 66 L44 78 M20 90 L44 102" stroke="#ef4444" stroke-width="5"/><rect x="220" y="18" width="80" height="86" rx="8" fill="#e0f2fe" stroke="#111827" stroke-width="3"/><rect y="118" width="320" height="42" fill="#78350f" stroke="#111827" stroke-width="2.5"/>`,
    barber_mirror: `<rect width="320" height="160" fill="#ffedd5"/><rect x="64" y="10" width="192" height="114" rx="14" fill="#e0f2fe" stroke="#111827" stroke-width="3.5"/><path d="M84 26 L112 58 M96 24 L118 48" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/><rect y="118" width="320" height="42" fill="#92400e" stroke="#111827" stroke-width="2.5"/>`,
    soccer_field: `<rect width="320" height="160" fill="#bae6fd"/><circle cx="272" cy="34" r="18" fill="#fde047" stroke="#f59e0b" stroke-width="2"/><rect x="24" y="64" width="76" height="48" fill="none" stroke="#ffffff" stroke-width="3"/><rect y="112" width="320" height="48" fill="#22c55e" stroke="#111827" stroke-width="2.5"/><line x1="0" y1="136" x2="320" y2="136" stroke="#ffffff" stroke-width="2.5" opacity=".8"/>`,
    mate_soccer: `<rect width="320" height="160" fill="#bbf7d0"/><circle cx="58" cy="38" r="22" fill="#fef08a"/><rect y="112" width="320" height="48" fill="#16a34a" stroke="#111827" stroke-width="2.5"/>`,
    asado_grill: `<rect width="320" height="160" fill="#ffedd5"/><rect x="206" y="48" width="96" height="68" rx="6" fill="#7c2d12" stroke="#111827" stroke-width="2.5"/><rect x="216" y="76" width="76" height="24" fill="#1e293b" stroke="#111827" stroke-width="2"/><path d="M226 68 Q232 54 226 42 M248 66 Q256 50 248 38 M270 68 Q276 54 270 42" fill="none" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/><rect y="116" width="320" height="44" fill="#b45309" stroke="#111827" stroke-width="2.5"/>`,
    reunion_toast: `<rect width="320" height="160" fill="#312e81"/><circle cx="48" cy="34" r="6" fill="#fef08a"/><circle cx="96" cy="22" r="5" fill="#f472b6"/><circle cx="228" cy="26" r="6" fill="#38bdf8"/><circle cx="276" cy="38" r="5" fill="#fef08a"/><rect x="76" y="14" width="168" height="28" rx="7" fill="#fef08a" stroke="#111827" stroke-width="2.5"/><text x="160" y="33" text-anchor="middle" fill="#111827" font-family="Fredoka" font-size="13">PROMO 2016 🎓</text><rect y="118" width="320" height="42" fill="#1e293b" stroke="#111827" stroke-width="2.5"/>`
  };
  return scenes[sceneKey] || scenes.street_stroll;
}

function renderNpcPhotoSceneFg(sceneKey) {
  const fgs = {
    cafe_table: `<rect y="118" width="320" height="42" fill="#92400e" stroke="#111827" stroke-width="2.5"/><rect x="196" y="96" width="34" height="26" rx="5" fill="#ffffff" stroke="#111827" stroke-width="2.5"/><path d="M230 102 Q240 102 240 110 Q240 116 230 116" fill="none" stroke="#111827" stroke-width="2.5"/><path d="M206 90 Q202 80 208 72 M218 88 Q214 78 220 70" fill="none" stroke="#e2e8f0" stroke-width="2.5" stroke-linecap="round"/>`,
    cafe_notebook: `<rect y="118" width="320" height="42" fill="#92400e" stroke="#111827" stroke-width="2.5"/><rect x="64" y="106" width="52" height="28" rx="4" fill="#fbcfe8" stroke="#111827" stroke-width="2.5"/><line x1="72" y1="115" x2="108" y2="115" stroke="#111827" stroke-width="2"/><line x1="72" y1="123" x2="100" y2="123" stroke="#111827" stroke-width="2"/><rect x="210" y="98" width="30" height="24" rx="4" fill="#ffffff" stroke="#111827" stroke-width="2.5"/>`,
    old_memories: `<rect y="122" width="320" height="38" fill="#78350f" stroke="#111827" stroke-width="2.5"/><rect x="184" y="102" width="44" height="34" rx="4" transform="rotate(-6 184 102)" fill="#ffffff" stroke="#111827" stroke-width="2.5"/><rect x="190" y="107" width="32" height="20" fill="#fde68a" stroke="#111827" stroke-width="1.5"/><rect x="234" y="106" width="42" height="32" rx="4" transform="rotate(8 234 106)" fill="#ffffff" stroke="#111827" stroke-width="2.5"/><rect x="240" y="111" width="30" height="18" fill="#bae6fd" stroke="#111827" stroke-width="1.5"/>`,
    music_chill: `<rect y="122" width="320" height="38" fill="#1e293b" stroke="#111827" stroke-width="2.5"/><ellipse cx="104" cy="134" rx="34" ry="12" fill="#0f172a" stroke="#f59e0b" stroke-width="2"/><circle cx="104" cy="134" r="6" fill="#f59e0b"/><text x="242" y="104" font-size="22">🎵</text><text x="64" y="88" font-size="18">🎶</text>`,
    kitchen_bake: `<rect y="118" width="320" height="42" fill="#f59e0b" stroke="#111827" stroke-width="2.5"/><path d="M188 104 H244 L236 128 H196 Z" fill="#ec4899" stroke="#111827" stroke-width="2.5"/><line x1="224" y1="86" x2="212" y2="108" stroke="#78350f" stroke-width="4" stroke-linecap="round"/>`,
    gym_weights: `<line x1="56" y1="112" x2="264" y2="112" stroke="#111827" stroke-width="6" stroke-linecap="round"/><rect x="64" y="88" width="14" height="48" rx="3" fill="#ef4444" stroke="#111827" stroke-width="2.5"/><rect x="82" y="94" width="10" height="36" rx="2" fill="#f59e0b" stroke="#111827" stroke-width="2.5"/><rect x="242" y="88" width="14" height="48" rx="3" fill="#ef4444" stroke="#111827" stroke-width="2.5"/><rect x="228" y="94" width="10" height="36" rx="2" fill="#f59e0b" stroke="#111827" stroke-width="2.5"/>`,
    hydration_post: `<rect x="218" y="92" width="24" height="48" rx="6" fill="#38bdf8" stroke="#111827" stroke-width="2.5"/><rect x="223" y="84" width="14" height="8" rx="2" fill="#111827"/>`,
    barber_chair: `<rect y="122" width="320" height="38" fill="#78350f" stroke="#111827" stroke-width="2.5"/><path d="M214 96 L246 132 M246 96 L214 132" stroke="#475569" stroke-width="4" stroke-linecap="round"/><circle cx="212" cy="134" r="6" fill="none" stroke="#111827" stroke-width="2.5"/><circle cx="248" cy="134" r="6" fill="none" stroke="#111827" stroke-width="2.5"/>`,
    soccer_field: `<circle cx="222" cy="128" r="18" fill="#ffffff" stroke="#111827" stroke-width="2.5"/><polygon points="222,118 230,124 227,134 217,134 214,124" fill="#111827"/>`,
    mate_soccer: `<rect y="124" width="320" height="36" fill="#15803d" stroke="#111827" stroke-width="2.5"/><circle cx="218" cy="124" r="16" fill="#ffffff" stroke="#111827" stroke-width="2.5"/><path d="M84 108 H108 L104 132 H88 Z" fill="#92400e" stroke="#111827" stroke-width="2.5"/><line x1="98" y1="88" x2="96" y2="108" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>`,
    asado_grill: `<rect y="120" width="320" height="40" fill="#78350f" stroke="#111827" stroke-width="2.5"/><rect x="52" y="106" width="64" height="22" rx="4" fill="#fde68a" stroke="#111827" stroke-width="2.5"/><circle cx="74" cy="116" r="6" fill="#b91c1c"/><circle cx="94" cy="116" r="6" fill="#991b1b"/>`,
    reunion_toast: `<rect x="44" y="108" width="22" height="32" rx="4" fill="#fde047" stroke="#111827" stroke-width="2.5"/><rect x="254" y="108" width="22" height="32" rx="4" fill="#fde047" stroke="#111827" stroke-width="2.5"/><text x="55" y="100" text-anchor="middle" font-size="14">✨</text><text x="265" y="100" text-anchor="middle" font-size="14">🍻</text>`
  };
  return fgs[sceneKey] || '';
}

const INSTA_SCENE_WEBP_MAP = {
  cafe_table: '/assets/images/scene_cafe.webp',
  cafe_notebook: '/assets/images/scene_cafe.webp',
  gym_weights: '/assets/images/scene_gym.webp',
  hydration_post: '/assets/images/scene_gym.webp',
  barber_chair: '/assets/images/scene_barber.webp',
  barber_mirror: '/assets/images/scene_barber.webp',
  soccer_field: '/assets/images/scene_soccer_court.webp',
  mate_soccer: '/assets/images/scene_soccer_court.webp',
  street_stroll: '/assets/images/scene_park.webp',
  asado_grill: '/assets/images/scene_reunion.webp',
  reunion_toast: '/assets/images/scene_reunion_balcony.webp',
  promo_countdown: '/assets/images/scene_reunion_balcony.webp',
  promo_album: '/assets/images/scene_reunion_balcony.webp',
  promo_playlist: '/assets/images/scene_cafe.webp',
  old_memories: '/assets/images/scene_reunion.webp',
  music_chill: '/assets/images/scene_cafe.webp',
  kitchen_bake: '/assets/images/scene_cafe.webp'
};

function renderNpcPhotoSubjects(post, isThumb = false) {
  const fullSprites = typeof NPC_FULLBODY_SPRITES !== 'undefined' ? NPC_FULLBODY_SPRITES : {};
  if (['promo_album', 'promo_playlist', 'promo_countdown'].includes(post.sceneKey)) {
    const groupIds = ['cami', 'gonza', 'lucas', 'marcos'].filter(id => fullSprites[id]);
    if (groupIds.length >= 2) {
      return `<div class="insta-npc-group-scene ${isThumb ? 'is-thumb' : ''}">${groupIds.map((id, idx) => `<img class="insta-group-stand pos-${idx}" src="${fullSprites[id]}" alt="${escapePhoneText(getSocialNpcName(id))}" referrerpolicy="no-referrer" />`).join('')}</div>`;
    }
  }
  const pose = post.poseKey || 'pose-medium';
  const actorId = post.profileId === 'promo' ? 'gonza' : (post.profileId || 'gonza');
  const spriteUrl = fullSprites[actorId];
  if (spriteUrl) {
    const sideClass = pose.includes('pos-left') ? 'pos-left' : (pose.includes('pos-right') ? 'pos-right' : '');
    const selfieClass = pose.includes('pose-selfie') ? 'is-selfie' : (pose.includes('pose-wide') ? 'is-wide' : '');
    return `<div class="insta-npc-stand-wrap ${sideClass} ${selfieClass} ${isThumb ? 'is-thumb' : ''}"><img class="insta-npc-stand-img" src="${spriteUrl}" alt="${escapePhoneText(getSocialNpcName(actorId))}" referrerpolicy="no-referrer" /></div>`;
  }
  const portraitUrl = getNpcPortraitUrl(actorId);
  if (portraitUrl) {
    const sideClass = pose.includes('pos-left') ? 'pos-left' : (pose.includes('pos-right') ? 'pos-right' : '');
    const selfieClass = pose.includes('pose-selfie') ? 'is-selfie' : (pose.includes('pose-wide') ? 'is-wide' : '');
    return `<div class="insta-npc-portrait-wrap ${sideClass} ${selfieClass} ${isThumb ? 'is-thumb' : ''}"><img class="insta-npc-portrait-card" src="${portraitUrl}" alt="${escapePhoneText(getSocialNpcName(actorId))}" referrerpolicy="no-referrer" /></div>`;
  }
  return `<div class="insta-npc-subject ${escapePhoneText(pose)}">${renderNPCSVG(actorId)}</div>`;
}

function renderNpcPostVisual(rawPost, isThumb = false) {
  const post = resolveNpcPostVisual(rawPost);
  if (post.postKind === 'caption') {
    const quote = post.quoteText || post.caption || '';
    const themeClass = `theme-${post.theme || 'warm'}`;
    return `<div class="insta-caption-art ${themeClass} ${isThumb ? 'is-thumb' : ''}">“${escapePhoneText(quote)}”</div>`;
  }
  const webpBg = INSTA_SCENE_WEBP_MAP[post.sceneKey] || '';
  const bgMarkup = webpBg
    ? `<img class="insta-npc-bg-photo" src="${webpBg}" alt="" referrerpolicy="no-referrer" />`
    : `<svg class="insta-npc-bg" viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${renderNpcPhotoSceneBg(post.sceneKey)}</svg>`;
  return `
    <div class="insta-npc-scene ${isThumb ? 'is-thumb' : ''} ${webpBg ? 'has-photo-bg' : ''}">
      ${bgMarkup}
      <div class="insta-npc-scrim" aria-hidden="true"></div>
      ${renderNpcPhotoSubjects(post, isThumb)}
      ${webpBg ? '' : `<svg class="insta-npc-fg" viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${renderNpcPhotoSceneFg(post.sceneKey)}</svg>`}
    </div>
  `;
}

function renderNpcInstagramPhotoSVG(post) {
  return renderNpcPostVisual(post, false);
}

function recordInstagramThought(profileId, postId = '') {
  ensureSocialState();
  const instagram = gameState.instagramState;
  const key = `${profileId}:${postId || 'profile'}:${gameState.day}`;
  if (instagram.stalkHistory.includes(key)) return;
  instagram.stalkHistory.push(key);
  const profile = INSTAGRAM_PROFILES[profileId];
  if (!profile) return;
  instagram.viewedProfiles[profileId] = gameState.day;
  if (postId && !instagram.viewedPosts.includes(postId)) instagram.viewedPosts.push(postId);
  const recentChat = gameState.whatsappState.privateChats[profileId];
  const chatNote = recentChat?.lastTopic ? ` Me acordé de nuestra charla sobre ${recentChat.lastTopic}.` : '';
  const thoughts = {
    cami: ['Cami siempre encuentra algo lindo en las cosas simples.', 'Ver su perfil me recuerda que valora la charla sincera por encima de las apariencias.'],
    gonza: ['Gonza logra que cualquier plan parezca fácil de organizar.', 'Hace bien ver que el grupo conserva esa energía.'],
    lucas: ['Lucas sigue con su ritmo tranquilo; cada uno tiene el suyo.', 'Su constancia me recuerda que no hace falta apurarse.'],
    marcos: ['Marcos siempre aparece con alguna canción para el momento.', 'Es reservado, pero si le cumplís lo que decís se nota que respeta.'],
    barbero: ['Don Tito conoce a medio barrio y siempre se acuerda de todos.', 'Si paso seguido por la barbería me termina haciendo precio amigo.'],
    coach: ['Nico suele explicar las cosas sin hacerlas parecer una competencia.', 'Respetar mi turno del gym y ser constante le cae re bien.'],
    promo: ['La Promo empieza a sonar más cercana a medida que se acerca el asado.', 'Hay recuerdos de grupo que vuelven con una sola foto.']
  };
  const lines = thoughts[profileId] || thoughts.promo;
  const thought = { day: gameState.day, profileId, text: `${lines[socialHash(key) % lines.length]}${chatNote}` };
  gameState.socialThoughts.push(thought);
  if (gameState.socialThoughts.length > 80) gameState.socialThoughts.splice(0, gameState.socialThoughts.length - 80);
  saveGame();
}

function openInstagramProfile(profileId, postId = '') {
  if (!INSTAGRAM_PROFILES[profileId]) return;
  activeInstagramProfileId = profileId;
  activeInstaTab = 'profile';
  activeGridSelectedPostKey = '';
  recordInstagramThought(profileId, postId);
  renderPhoneApp('insta');
}

function openOwnInstagramProfile() {
  activeInstagramProfileId = 'fede';
  activeInstaTab = 'profile';
  activeGridSelectedPostKey = '';
  renderPhoneApp('insta');
}

function switchInstaTab(tab) {
  const ig = ensureInstagramLiveState();
  activeInstaTab = tab;
  if (tab === 'compose' && (!areSelfiesUnlocked() || gameState.stats.confianza < 40)) {
    activeComposeType = 'caption';
    activeComposeCaptionIdx = 0;
  }
  if (tab === 'profile') {
    activeInstagramProfileId = 'fede';
    activeGridSelectedPostKey = '';
  } else {
    activeInstagramProfileId = null;
  }
  if (tab === 'activity') {
    ig.unreadNotifs = 0;
    if (typeof clearPhoneNotification === 'function') clearPhoneNotification('ig', 'activity', 'ig-activity');
    saveGame();
    if (typeof updateHUD === 'function') updateHUD();
  }
  renderPhoneApp('insta');
}

function renderInstagramPostCard(post, own = false) {
  const ig = ensureInstagramLiveState();
  const npcVisual = !own ? resolveNpcPostVisual(post) : null;
  const author = own ? 'Fede' : post.author;
  const handle = own ? '@fede.en.proceso' : post.handle;
  const icon = own ? '😎' : (INSTAGRAM_PROFILES[post.profileId]?.icon || '📸');

  const isOwnSelfie = own && post.type === 'selfie';
  const activeFilter = own
    ? (isOwnSelfie ? (post.filter || 'normal') : 'normal')
    : (npcVisual.postKind === 'photo' ? (npcVisual.filter || 'normal') : 'normal');
  const filterClass = `filter-${activeFilter}`;
  const filterLabel = activeFilter !== 'normal'
    ? (INSTA_FILTERS.find(f => f.id === activeFilter)?.label || '')
    : '';
  const activeLocation = own
    ? (isOwnSelfie ? post.location : '')
    : (npcVisual.postKind === 'photo' ? npcVisual.location : '');

  const postKey = own ? (post.id || `own-${post.day}`) : post.id;
  const isLikedByFede = !own && ig.likedPostIds.includes(post.id);
  const alreadyCommented = !own && !!ig.commentedPosts[post.id];
  const comments = Array.isArray(post.comments) ? post.comments : [];

  let photoContent = '';
  if (own && post.type === 'selfie') {
    const locId = post.snapshot?.locationId || 'casa';
    const sceneId = LOCATION_CATALOG[locId]?.scene || 'bedroom';
    photoContent = `
      ${renderScenarioSVG(sceneId, post.snapshot?.roomState || gameState.roomState)}
      <div class="insta-selfie-fede">${renderFedeSVG(post.snapshot?.appearance || gameState.appearance, post.pose || 'confident', post.snapshot?.physique || gameState.physique)}</div>
    `;
  } else if (own) {
    photoContent = `<div class="insta-caption-art">“${escapePhoneText(post.caption)}”</div>`;
  } else {
    photoContent = renderNpcInstagramPhotoSVG(npcVisual);
  }

  const headerAva = own
    ? icon
    : (post.profileId === 'promo'
      ? renderPromoGroupAvatarHTML('is-mini')
      : renderNpcAvatarHTML(post.profileId || author, icon, 'is-mini'));
  const headerHTML = `<div class="insta-post-header">
    <button class="insta-author-btn" onclick="${own ? 'openOwnInstagramProfile()' : `openInstagramProfile('${escapePhoneText(post.profileId || '')}','${escapePhoneText(post.id || '')}')`}">
      <span class="insta-mini-ava">${headerAva}</span>
      <div>
        <strong style="font-size:10.5px;display:block;line-height:1.1;">${escapePhoneText(author)}</strong>
        <span style="font-size:8.5px;color:#64748b;font-weight:700;">${escapePhoneText(handle)}</span>
      </div>
    </button>
    <span style="font-size:8.5px;color:#64748b;font-weight:900;">Día ${post.day}</span>
  </div>`;

  const photoHTML = `<div class="insta-photo-frame ${filterClass}">
    ${photoContent}
    ${activeLocation ? `<span class="insta-loc-tag">📍 ${escapePhoneText(activeLocation)}</span>` : ''}
    ${filterLabel ? `<span class="insta-filter-pill">${escapePhoneText(filterLabel)}</span>` : ''}
  </div>`;

  const actionsHTML = own
    ? `<div class="insta-actions-row">
         <span style="font-size:10px;font-weight:900;color:#be185d;">❤️ ${post.likes || 0} Me gusta</span>
         <span style="font-size:9px;color:#64748b;font-weight:800;">• Calidad ${post.score}/100</span>
       </div>`
    : `<div class="insta-actions-row">
         <button class="insta-action-btn ${isLikedByFede ? 'is-liked' : ''}" onclick="toggleInstaLike('${escapePhoneText(post.id)}')">${isLikedByFede ? '❤️' : '🤍'} ${post.likes || 0}</button>
         <button class="insta-action-btn" ${alreadyCommented ? 'disabled' : ''} onclick="openInstaCommentPicker('${escapePhoneText(post.id)}')">💬 ${alreadyCommented ? 'Comentado' : 'Comentar'}</button>
       </div>`;

  const pickerHTML = (!own && activeCommentPickerPostId === post.id && !alreadyCommented)
    ? `<div class="insta-comment-picker">
         <strong style="font-size:9px;color:#9d174d;">Elegí tu comentario:</strong>
         ${getNpcPostCommentChoices(post).map((c, idx) => `<button class="insta-comment-opt" onclick="submitNpcPostComment('${escapePhoneText(post.id)}', ${idx})">${escapePhoneText(c.text)}</button>`).join('')}
       </div>`
    : '';

  const commentsHTML = comments.length
    ? `<div class="insta-comments-box">
         ${comments.map((comment, cIdx) => {
           const cKey = `${postKey}:${cIdx}`;
           const cLiked = ig.likedCommentKeys.includes(cKey);
           const canReplyOwn = own && !comment.startsWith('Fede') && !ig.repliedOwnComments[cKey];
           const spicyDef = canReplyOwn ? findSpicyCommentDef(comment) : null;
           const isSpicyOpen = !!(spicyDef && activeCommentReplyTarget === cKey);
           const spicyPickerHTML = isSpicyOpen
             ? `<div class="insta-comment-picker" style="margin:3px 0 5px;">
                  <strong style="font-size:9px;color:#9d174d;">¿Cómo le respondés?</strong>
                  <button class="insta-comment-opt" style="border-color:#dc2626;background:#fef2f2;" onclick="submitSpicyCommentReply('${escapePhoneText(postKey)}', ${cIdx}, 'humor')"><strong>💀 Humor negro:</strong> ${escapePhoneText(spicyDef.replies.humor)}</button>
                  <button class="insta-comment-opt" style="border-color:#d97706;background:#fffbeb;" onclick="submitSpicyCommentReply('${escapePhoneText(postKey)}', ${cIdx}, 'engage')"><strong>⚡ Engancharse:</strong> ${escapePhoneText(spicyDef.replies.engage)}</button>
                  <button class="insta-comment-opt" style="border-color:#0284c7;background:#f0f9ff;" onclick="submitSpicyCommentReply('${escapePhoneText(postKey)}', ${cIdx}, 'calm')"><strong>🧊 Tranqui:</strong> ${escapePhoneText(spicyDef.replies.calm)}</button>
                  <button class="insta-comment-opt" style="border-color:#94a3b8;background:#f8fafc;color:#475569;" onclick="submitSpicyCommentReply('${escapePhoneText(postKey)}', ${cIdx}, 'ignore')"><strong>🙊 Ignorar</strong> (dejarlo hablando solo)</button>
                </div>`
             : '';
           return `<div class="insta-comment-row">
             <span>${escapePhoneText(comment)}</span>
             ${own && !comment.startsWith('Fede') ? `<span style="display:flex;gap:2px;flex:0 0 auto;">
               <button class="insta-comment-mini-btn" onclick="toggleOwnCommentHeart('${escapePhoneText(postKey)}', ${cIdx})" title="Me gusta">${cLiked ? '❤️' : '🤍'}</button>
               ${canReplyOwn ? `<button class="insta-comment-mini-btn" onclick="replyToOwnPostComment('${escapePhoneText(postKey)}', ${cIdx})" title="${spicyDef ? 'Elegir respuesta picante' : 'Responder'}">${spicyDef ? '🔥↩' : '↩'}</button>` : ''}
             </span>` : ''}
           </div>${spicyPickerHTML}`;
         }).join('')}
       </div>`
    : (own ? '<div style="font-size:9px;color:#64748b;font-style:italic;">Esperando reacciones… van llegando durante el día.</div>' : '');

  return `<div class="insta-post-card">
    ${headerHTML}
    ${photoHTML}
    <div class="insta-post-body">
      ${actionsHTML}
      <div style="font-size:10px;color:#1e293b;"><strong>${escapePhoneText(author)}</strong> ${escapePhoneText(post.caption)}</div>
      ${pickerHTML}
      ${commentsHTML}
    </div>
  </div>`;
}

function renderInstaComposeView() {
  const selfiesUnlocked = areSelfiesUnlocked();
  const selfieLocs = ['casa', 'gimnasio', 'peluqueria', 'parque', 'canchita', 'cafeteria'];
  const canSelfieHere = selfiesUnlocked && selfieLocs.includes(gameState.location);
  const alreadyPosted = (gameState.socialPosts || []).some(post => post.day === gameState.day);
  if ((!selfiesUnlocked || !canSelfieHere) && activeComposeType === 'selfie') activeComposeType = 'caption';
  const captions = getComposeCaptions(activeComposeType, gameState.location);
  const chosenCaption = captions[activeComposeCaptionIdx % captions.length];
  const sceneId = LOCATION_CATALOG[gameState.location]?.scene || 'bedroom';
  const locName = LOCATION_CATALOG[gameState.location]?.name || 'Barrio';
  const quoteLikes = getFedeQuoteLikesTotal();
  const confNow = Math.round(gameState.stats?.confianza || 0);

  return `
    <div class="insta-post-card">
      <div style="padding:8px 9px;background:#fdf2f8;border-bottom:2px solid var(--border-ink);font-size:11px;font-weight:900;">＋ Nueva publicación${activeComposeType === 'selfie' ? ` • 📍 ${escapePhoneText(locName)}` : ''}</div>
      <div class="insta-photo-frame ${activeComposeType === 'selfie' ? `filter-${activeComposeFilter}` : ''}">
        ${activeComposeType === 'selfie'
          ? `${renderScenarioSVG(sceneId, gameState.roomState)}<div class="insta-selfie-fede">${renderFedeSVG(gameState.appearance, activeComposePose, gameState.physique)}</div>`
          : `<div class="insta-caption-art">“${escapePhoneText(chosenCaption)}”</div>`}
        ${activeComposeType === 'selfie' ? `<span class="insta-loc-tag">📍 ${escapePhoneText(locName)}</span>` : ''}
      </div>
      <div class="insta-post-body">
        <div class="insta-chip-row">
          <button class="insta-chip ${activeComposeType === 'caption' ? 'active' : ''}" onclick="activeComposeType='caption';activeComposeCaptionIdx=0;renderPhoneApp('insta')">💬 Frase</button>
          <button class="insta-chip ${activeComposeType === 'selfie' ? 'active' : ''}" ${!canSelfieHere ? 'disabled' : ''} onclick="activeComposeType='selfie';activeComposeCaptionIdx=0;renderPhoneApp('insta')">${selfiesUnlocked ? '📷 Selfie acá' : '🔒 Selfie'}</button>
        </div>
        ${!selfiesUnlocked ? `
          <div style="font-size:9px;background:#fff7ed;border:1.5px solid #fb923c;border-radius:8px;padding:6px 8px;color:#9a3412;line-height:1.35;">
            <strong>Selfies bloqueadas hasta el Día 9.</strong><br>
            Usá frases como puente para llegar con más confianza (cada 15 likes suma <strong>+2 Confianza y +2 Social</strong>).<br>
            <span>Día <strong>${Math.min(gameState.day, 9)}/9</strong> • Confianza: <strong>${confNow}</strong> • Likes en frases: <strong>${quoteLikes}</strong></span>
          </div>
        ` : (!gameState.flags.postedPhoto ? `
          <div style="font-size:9px;background:#ecfdf5;border:1.5px solid #34d399;border-radius:8px;padding:5px 8px;color:#065f46;line-height:1.3;">
            ✨ <strong>Selfies desbloqueadas:</strong> ya podés subir una foto cuando quieras — o seguir solo con frases para ganar el logro <strong>🕶️ Misterioso</strong> el Día 30.
          </div>
        ` : '')}
        ${activeComposeType === 'selfie' ? `
          <div style="font-size:9px;font-weight:900;color:#475569;">Filtro 2016:</div>
          <div class="insta-chip-row">${INSTA_FILTERS.map(f => `<button class="insta-chip ${activeComposeFilter === f.id ? 'active' : ''}" onclick="activeComposeFilter='${f.id}';renderPhoneApp('insta')">${f.label}</button>`).join('')}</div>
          <div style="font-size:9px;font-weight:900;color:#475569;">Pose:</div>
          <div class="insta-chip-row">
            <button class="insta-chip ${activeComposePose === 'idle' ? 'active' : ''}" onclick="activeComposePose='idle';renderPhoneApp('insta')">Natural</button>
            <button class="insta-chip ${activeComposePose === 'confident' ? 'active' : ''}" onclick="activeComposePose='confident';renderPhoneApp('insta')">Confiado</button>
            ${gameState.location === 'gimnasio' ? `<button class="insta-chip ${activeComposePose === 'flex' ? 'active' : ''}" onclick="activeComposePose='flex';renderPhoneApp('insta')">💪 Gym</button>` : ''}
          </div>
        ` : ''}
        <div style="font-size:9px;font-weight:900;color:#475569;">${activeComposeType === 'selfie' ? 'Pie de foto:' : 'Elegí tu frase:'}</div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          ${captions.map((c, idx) => `<button class="insta-comment-opt" style="background:${(activeComposeCaptionIdx % captions.length) === idx ? '#fef08a' : '#fff'};" onclick="activeComposeCaptionIdx=${idx};renderPhoneApp('insta')">${escapePhoneText(c)}</button>`).join('')}
        </div>
        <button class="main-btn" style="margin-top:4px;font-size:12px;" ${alreadyPosted || !canSpendGameTime(15, 'publicar en Insta2016', false) ? 'disabled' : ''} onclick="submitInstagramPostFromComposer()">
          ${alreadyPosted ? 'YA PUBLICASTE HOY' : 'PUBLICAR AHORA (15 min)'}
        </button>
      </div>
    </div>
  `;
}

function renderInstaProfileView(profileId, npcFeed) {
  const ig = ensureInstagramLiveState();
  const isOwn = profileId === 'fede';

  if (isOwn) {
    const ownPosts = [...(gameState.socialPosts || [])].reverse();
    const selected = ownPosts.find(p => p.id === activeGridSelectedPostKey);
    return `
      <div class="insta-profile-header">
        <div class="insta-profile-top">
          <div style="width:54px;height:66px;border:2px solid #111827;border-radius:10px;overflow:hidden;background:#e0f2fe;flex-shrink:0;">${renderFedeSVG(gameState.appearance, 'confident', gameState.physique)}</div>
          <div style="flex:1;min-width:0;">
            <strong style="font-size:13px;">Fede</strong>
            <div style="font-size:9px;color:#64748b;font-weight:800;">@fede.en.proceso • Glow Up ${gameState.glowUp}%</div>
            <div style="font-size:9.5px;color:#1e293b;margin-top:3px;">${escapePhoneText(getFedeBioText())}</div>
          </div>
        </div>
        <div class="insta-stats-trio">
          <div><strong>${ownPosts.length}</strong><span>Publicaciones</span></div>
          <div><strong>${getFedeFollowerCount()}</strong><span>Seguidores</span></div>
          <div><strong>${ig.followingIds.length}</strong><span>Siguiendo</span></div>
        </div>
      </div>
      ${selected ? `<div style="display:flex;flex-direction:column;gap:5px;"><button class="mini-action-btn" style="align-self:flex-start;" onclick="activeGridSelectedPostKey='';renderPhoneApp('insta')">✕ Cerrar publicación</button>${renderInstagramPostCard(selected, true)}</div>` : ''}
      ${ownPosts.length ? `
        <strong style="font-size:10.5px;">📸 Tu grilla de proceso (tocá una publicación)</strong>
        <div class="insta-grid-3x3">
          ${ownPosts.map(p => {
            const scId = LOCATION_CATALOG[p.snapshot?.locationId || 'casa']?.scene || 'bedroom';
            const cellFilter = p.type === 'selfie' ? `filter-${p.filter || 'normal'}` : '';
            return `<button class="insta-grid-cell ${cellFilter}" onclick="activeGridSelectedPostKey='${escapePhoneText(p.id || '')}';renderPhoneApp('insta')">
              ${p.type === 'selfie' ? renderScenarioSVG(scId, p.snapshot?.roomState || gameState.roomState) : `<div class="insta-caption-art" style="font-size:8px;padding:4px;">${escapePhoneText(p.caption)}</div>`}
              <div class="insta-grid-overlay">❤️ ${p.likes || 0} • ${p.score}</div>
            </button>`;
          }).join('')}
        </div>
      ` : '<div class="phone-post-card">Todavía no publicaste nada. ¡Usá la pestaña ➕ Subir para arrancar tu perfil!</div>'}
    `;
  }

  const profile = INSTAGRAM_PROFILES[profileId];
  const meta = INSTA_NPC_PROFILE_META[profileId] || {};
  const rel = gameState.relationships?.[profileId];
  const isFollowing = ig.followingIds.includes(profileId);
  const followsYouBack = meta.defaultFollowing || (rel && (rel.affinity >= 22 || rel.trust >= 30)) || gameState.glowUp >= 35;
  const profilePosts = npcFeed.filter(p => p.profileId === profileId);
  const selectedNpcPost = profilePosts.find(p => p.id === activeGridSelectedPostKey);
  const baseFollowers = 90 + (socialHash(profileId) % 140);

  return `
    <button class="mini-action-btn" style="align-self:flex-start;" onclick="switchInstaTab('feed')">← Volver al feed</button>
    <div class="insta-profile-header">
      <div class="insta-profile-top">
        <div class="social-profile-avatar">${profileId === 'promo' ? renderPromoGroupAvatarHTML('is-profile') : renderNpcAvatarHTML(profileId, profile.icon, 'is-profile')}</div>
        <div style="flex:1;min-width:0;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong style="font-size:13px;">${escapePhoneText(profile.name)}</strong>
            ${followsYouBack ? '<span style="font-size:8px;background:#dcfce7;border:1px solid #16a34a;color:#166534;padding:1px 5px;border-radius:99px;font-weight:900;">Te sigue</span>' : ''}
          </div>
          <div class="social-profile-handle">${escapePhoneText(profile.handle)}</div>
          <div style="font-size:9.5px;">${escapePhoneText(profile.bio)}</div>
        </div>
      </div>
      <div class="insta-stats-trio">
        <div><strong>${profilePosts.length}</strong><span>Posts</span></div>
        <div><strong>${baseFollowers}</strong><span>Seguidores</span></div>
        <div><strong>${rel ? rel.status : 'Promo'}</strong><span>Vínculo</span></div>
      </div>
      <div style="display:flex;gap:6px;">
        <button class="mini-action-btn" style="flex:1;background:${isFollowing ? '#e2e8f0' : '#fef08a'};" onclick="toggleFollowNpc('${profileId}')">${isFollowing ? '✓ Siguiendo' : '+ Seguir'}</button>
        ${WHATSAPP_NPC_VOICES[profileId] ? `<button class="mini-action-btn" style="flex:1;background:#dcfce7;" onclick="openWhatsAppConversation('private','${profileId}')">💬 WhatsApp</button>` : ''}
      </div>
    </div>
    <div class="insta-useful-box">
      <strong>🧭 Info útil para el juego:</strong><br>
      • <strong>Dónde encontrarlo:</strong> ${escapePhoneText(meta.scheduleHint || 'En el barrio.')}<br>
      • <strong>Qué valora:</strong> ${escapePhoneText(meta.valuesHint || 'La buena onda.')}
      ${rel ? `<br>• <strong>Afinidad:</strong> ${rel.affinity} • <strong>Confianza:</strong> ${rel.trust}` : ''}
    </div>
    <div class="social-thought-card">💭 ${escapePhoneText(gameState.socialThoughts.slice().reverse().find(item => item.profileId === profileId)?.text || 'Ver su perfil te ayuda a entender en qué anda.')}</div>
    ${selectedNpcPost ? `<div style="display:flex;flex-direction:column;gap:5px;"><button class="mini-action-btn" style="align-self:flex-start;" onclick="activeGridSelectedPostKey='';renderPhoneApp('insta')">✕ Cerrar post</button>${renderInstagramPostCard(selectedNpcPost, false)}</div>` : ''}
    ${profilePosts.length ? `
      <strong style="font-size:10.5px;">📸 Publicaciones de ${escapePhoneText(profile.name)} (tocá para interactuar)</strong>
      <div class="insta-grid-3x3">
        ${profilePosts.map(p => {
          const vis = resolveNpcPostVisual(p);
          const cellFilter = vis.postKind === 'photo' ? `filter-${vis.filter || 'normal'}` : '';
          return `<button class="insta-grid-cell ${cellFilter}" onclick="activeGridSelectedPostKey='${escapePhoneText(p.id)}';renderPhoneApp('insta')">
            ${renderNpcPostVisual(vis, true)}
            <div class="insta-grid-overlay">❤️ ${p.likes || 0} • Día ${p.day}</div>
          </button>`;
        }).join('')}
      </div>
    ` : '<div class="phone-post-card">Todavía no subió fotos.</div>'}
  `;
}

function renderInstaApp() {
  ensureSocialState();
  ensureInstagramLiveState();
  pumpInstagramLive();
  const ig = gameState.instagramState;
  const npcFeed = getNPCInstagramFeed();

  const navHTML = `
    <div class="insta-topbar">
      <span class="insta-brand">📸 Insta2016</span>
      <span style="font-size:9px;font-weight:900;color:#64748b;">@${activeInstagramProfileId === 'fede' ? 'fede.en.proceso' : `día ${gameState.day}`}</span>
    </div>
    <div class="insta-nav-bar">
      <button class="insta-nav-btn ${activeInstaTab === 'feed' ? 'active' : ''}" onclick="switchInstaTab('feed')">🏠 Feed</button>
      <button class="insta-nav-btn ${activeInstaTab === 'compose' ? 'active' : ''}" onclick="switchInstaTab('compose')">➕ Subir</button>
      <button class="insta-nav-btn ${activeInstaTab === 'activity' ? 'active' : ''}" onclick="switchInstaTab('activity')">${ig.unreadNotifs > 0 ? `<span class="insta-nav-badge">${ig.unreadNotifs}</span>` : ''}❤️ Act.</button>
      <button class="insta-nav-btn ${activeInstaTab === 'profile' && activeInstagramProfileId === 'fede' ? 'active' : ''}" onclick="openOwnInstagramProfile()">👤 Perfil</button>
    </div>
  `;

  let bodyHTML = '';
  if (activeInstaTab === 'profile' && activeInstagramProfileId) {
    bodyHTML = renderInstaProfileView(activeInstagramProfileId, npcFeed);
  } else if (activeInstaTab === 'compose') {
    bodyHTML = renderInstaComposeView();
  } else if (activeInstaTab === 'activity') {
    bodyHTML = ig.activityLog.length
      ? ig.activityLog.map(ev => {
          const evNpc = resolveNpcIdFromText(ev.text || '');
          const avaHTML = evNpc ? `<span class="insta-act-ava">${renderNpcAvatarHTML(evNpc, ev.icon, 'is-mini')}</span>` : `<span style="font-size:15px;">${ev.icon}</span>`;
          return `<div class="phone-post-card" style="display:flex;gap:8px;align-items:center;">${avaHTML}<div><div style="font-size:10px;font-weight:800;">${escapePhoneText(ev.text)}</div><div style="font-size:8.5px;color:#64748b;">Día ${ev.day} • ${escapePhoneText(ev.time)}</div></div></div>`;
        }).join('')
      : '<div class="phone-post-card">Todavía no hay notificaciones. ¡Subí tu primera foto o interactuá en el feed!</div>';
  } else {
    const posts = [
      ...(gameState.socialPosts || []).map(post => ({ post, own: true })),
      ...npcFeed.map(post => ({ post, own: false }))
    ].sort((a, b) => b.post.day - a.post.day || (b.own ? 1 : 0) - (a.own ? 1 : 0));

    bodyHTML = posts.length
      ? posts.map(entry => renderInstagramPostCard(entry.post, entry.own)).join('')
      : '<div class="phone-post-card">Todavía no hay publicaciones en el feed.</div>';
  }

  return `<div class="insta-shell">${navHTML}${bodyHTML}</div>`;
}

function getPromoGroupMessages() {
  ensureSocialState();
  return gameState.whatsappState.groupChat.messages;
}

function getSocialNpcName(npcId) {
  return WHATSAPP_NPC_VOICES[npcId]?.name || INSTAGRAM_PROFILES[npcId]?.name || NPCS_DB[npcId]?.name || npcId;
}

function isWhatsAppConversationOpen(kind, id = '') {
  const modal = document.getElementById('phone-modal');
  return activePhoneApp === 'whatsapp' &&
    !!modal?.classList.contains('active') &&
    activeWhatsAppConversation.kind === kind &&
    activeWhatsAppConversation.id === id;
}

function getUnreadWhatsAppCount() {
  if (!gameState?.whatsappState) return 0;
  const unread = gameState.whatsappState.unreadMessages || {};
  return Object.values(unread).reduce((acc, n) => acc + (Number(n) || 0), 0);
}

function getUnreadInstaCount() {
  return Number(gameState?.instagramState?.unreadNotifs) || 0;
}

function getTotalUnreadPhoneCount() {
  return getUnreadWhatsAppCount() + getUnreadInstaCount();
}

function renderWhatsAppInbox() {
  const contacts = ['cami', 'gonza', 'lucas', 'marcos', 'barbero', 'coach', 'mama', 'papa'];
  const groupMessages = getPromoGroupMessages();
  const lastGroup = groupMessages[groupMessages.length - 1];
  const groupUnread = gameState.whatsappState.unreadMessages.promo || 0;
  const activePerks = typeof getActiveWhatsAppPlansAndBoosts === 'function' ? getActiveWhatsAppPlansAndBoosts() : [];
  return `
    <strong style="font-size:14px;">💬 WhatsApp</strong>
    ${activePerks.length ? `<div class="phone-post-card wa-plans-card"><strong>📌 Compromisos y ventajas activas</strong>${activePerks.map(item => `<div class="wa-plan-row">${escapePhoneText(item.label)}</div>`).join('')}</div>` : ''}
    <div class="phone-post-card"><strong>Conversaciones</strong><div class="social-contact-list">
      <button class="social-contact" onclick="openWhatsAppConversation('group','promo')"><span class="social-contact-icon">${renderPromoGroupAvatarHTML('is-contact')}</span><span><strong>Grupo de la Promo 2016</strong><small>${escapePhoneText(lastGroup ? `${lastGroup.sender}: ${lastGroup.text}` : 'El grupo sigue hablando…')}</small></span>${groupUnread ? `<b>${groupUnread}</b>` : ''}</button>
      ${contacts.map(id => {
        const chat = gameState.whatsappState.privateChats[id];
        const last = chat?.messages?.[chat.messages.length - 1];
        const unread = gameState.whatsappState.unreadMessages[id] || 0;
        const live = getPrivateLive(id);
        const sub = last
          ? `${last.me ? 'Vos: ' : ''}${last.text}`
          : (live ? 'Te escribió recién' : `${WHATSAPP_NPC_VOICES[id].tone} · Tocá para escribir`);
        return `<button class="social-contact" onclick="openWhatsAppConversation('private','${id}')"><span class="social-contact-icon">${renderNpcAvatarHTML(id, INSTAGRAM_PROFILES[id]?.icon || '💬', 'is-contact')}</span><span><strong>${escapePhoneText(getSocialNpcName(id))}</strong><small>${escapePhoneText(sub)}</small></span>${unread ? `<b>${unread}</b>` : ''}</button>`;
      }).join('')}
    </div></div>
    <div style="display:flex;justify-content:flex-start;margin-top:4px;">
      <button class="social-utility-btn" onclick="toggleWaSound()">${gameState.whatsappState.soundOn ? '🔊 Sonido de mensajes: ON' : '🔇 Sonido de mensajes: OFF'}</button>
    </div>
  `;
}

function getCamiStoryOption(day, style) {
  const options = CAMI_PRIVATE_CHATS[day]?.options || [];
  if (!options.length) return null;
  const byDayAndStyle = {
    4: { curt: 0, humor: 1, mysterious: 2, sincere: 3 },
    11: { curt: 0, humor: 1, mysterious: 2, sincere: 3 },
    17: { curt: 0, humor: 1, sincere: 2, mysterious: 3 },
    24: { curt: 0, humor: 1, sincere: 2, mysterious: 3 }
  };
  const explicitIdx = byDayAndStyle[day]?.[style];
  if (Number.isInteger(explicitIdx) && options[explicitIdx]) return options[explicitIdx];
  const patterns = {
    sincere: /sincer|agrade|abrir puerta|promesa/i,
    humor: /humor|jaj|excusa/i,
    curt: /seco|no puedo|no me saco|cort/i,
    mysterious: /mister|evas|ocupad|seguro/i
  };
  const fallbackIndex = { sincere: options.length - 1, humor: 1, curt: 0, mysterious: options.length - 1 }[style] || 0;
  return options.find(option => patterns[style]?.test(option.label)) || options[fallbackIndex] || options[0] || null;
}

function renderBankApp() {
  const transactions = Array.isArray(gameState.transactions) ? [...gameState.transactions].reverse() : [];
  const income = transactions.reduce((sum, item) => sum + Math.max(0, item.amount || 0), 0);
  const expenses = transactions.reduce((sum, item) => sum + Math.max(0, -(item.amount || 0)), 0);
  return `
    <strong style="font-size:14px;">💳 Home Banking / Billetera</strong>
    <div style="background:#0f766e;color:#fff;border:2px solid #111827;border-radius:11px;padding:10px;">
      <div style="font-size:9px;font-weight:800;">SALDO DISPONIBLE</div><div style="font-size:22px;font-weight:900;">$${gameState.money}</div>
      <div style="font-size:9px;margin-top:4px;">Ingresos registrados: +$${income} • Gastos: -$${expenses}</div>
    </div>
    <strong style="font-size:11px;">Movimientos recientes</strong>
    ${transactions.length ? transactions.slice(0, 15).map(item => {
      const isTransfer = item.type === 'transfer';
      const cardStyle = isTransfer
        ? 'display:flex;justify-content:space-between;gap:5px;align-items:center;background:#ecfdf5;border-color:#059669;'
        : 'display:flex;justify-content:space-between;gap:5px;align-items:center;';
      const badge = isTransfer
        ? '<div style="font-size:8.5px;font-weight:900;color:#047857;text-transform:uppercase;letter-spacing:0.3px;">💸 Transferencia recibida</div>'
        : '';
      return `<div class="phone-post-card" style="${cardStyle}"><div>${badge}<strong>${escapePhoneText(item.description)}</strong><div style="font-size:9px;color:#64748b;">Día ${item.day} • ${escapePhoneText(item.time || '')}</div></div><strong style="color:${item.amount >= 0 ? '#15803d' : '#b91c1c'};">${item.amount >= 0 ? '+' : '-'}$${Math.abs(item.amount)}</strong></div>`;
    }).join('') : '<div class="phone-post-card" style="font-size:9.5px;">Sin movimientos registrados todavía. Los movimientos de esta versión aparecerán aquí.</div>'}
  `;
}

function getTodayDeliveryCount() {
  return (gameState.transactions || []).filter(item => item.day === gameState.day && item.type === 'delivery').length;
}

function renderDeliveryApp() {
  const atHome = gameState.location === 'casa';
  const alreadyOrdered = getTodayDeliveryCount() > 0;
  const meals = [
    { id: 'burger', title: '🍔 Combo de hamburguesa', price: 48, energy: 22 },
    { id: 'pizza', title: '🍕 Pizza individual', price: 55, energy: 26 }
  ];
  return `
    <strong style="font-size:14px;">🍔 Delivery</strong>
    <div class="phone-post-card" style="background:#fff7ed;">La opción para pedir comida desde casa. Llega enseguida y recupera energía, pero cuesta más que cocinar y afecta un poco la forma física.</div>
    ${!atHome ? '<div class="phone-post-card" style="color:#b91c1c;font-weight:900;">El delivery solo se puede pedir desde Casa.</div>' : ''}
    ${alreadyOrdered ? '<div class="phone-post-card">Ya pediste delivery hoy. Podés volver a pedir mañana.</div>' : ''}
    ${meals.map(meal => `<div class="phone-post-card"><strong>${meal.title}</strong><div style="font-size:9px;margin:4px 0;">$${meal.price} • +${meal.energy} ⚡ • 10 min de espera</div><button class="mini-action-btn" style="width:100%;" ${!atHome || alreadyOrdered || gameState.money < meal.price || !canSpendGameTime(10, 'esperar el delivery', false) || !isWorldExplorationAllowed() ? 'disabled' : ''} onclick="orderDelivery('${meal.id}')">PEDIR POR $${meal.price}</button></div>`).join('')}
  `;
}

function orderDelivery(mealId) {
  if (!isWorldExplorationAllowed() || gameState.location !== 'casa') {
    showInlineToast('El delivery solo está disponible durante el tiempo libre y desde Casa.');
    return;
  }
  if (getTodayDeliveryCount() > 0) { showInlineToast('Ya pediste delivery hoy.'); return; }
  const meals = {
    burger: { title: 'Combo de hamburguesa', price: 48, energy: 22 },
    pizza: { title: 'Pizza individual', price: 55, energy: 26 }
  };
  const meal = meals[mealId];
  if (!meal) return;
  if (gameState.money < meal.price) { showInlineToast(`Te faltan $${meal.price - gameState.money} para pedirlo.`); return; }
  if (!canSpendGameTime(10, 'esperar el delivery')) return;
  AudioFX.success();
  spendGameTime(10, 'esperar el delivery');
  gameState.money -= meal.price;
  gameState.energy = clampVal(gameState.energy + meal.energy, 0, getMaxEnergy(gameState));
  gameState.physique.bodyFat = clampVal(gameState.physique.bodyFat + 1, 0, 100);
  gameState.physique.recovery = clampVal(gameState.physique.recovery - 1, 0, 100);
  recordFinancialTransaction(`Delivery: ${meal.title}`, -meal.price, 'delivery');
  saveGame();
  renderGame();
  renderPhoneApp('delivery');
  showInlineToast(`🛵 Llegó tu pedido. +${meal.energy} energía • la forma física empeoró ligeramente.`);
}

const AMAZON_CATEGORIES = [
  { id: 'accessories', label: 'Accesorios', icon: '⌚', itemCats: ['accessory'] },
  { id: 'personal-care', label: 'Cuidado personal', icon: '🧴', itemCats: ['hygiene', 'grooming', 'bathroom'] },
  { id: 'bedroom', label: 'Decoración y habitación', icon: '🛏️', itemCats: ['room'] },
  { id: 'supplements', label: 'Suplementos', icon: '💪', itemCats: ['supplement'] },
  { id: 'misc', label: 'Miscelánea', icon: '🧰', itemCats: ['misc'] },
  { id: 'physical', label: 'Solo en locales', icon: '🏬', itemCats: ['top', 'shoes', 'food'] }
];
let activeAmazonCategory = 'all';

function getAmazonCategoryId(item) {
  return AMAZON_CATEGORIES.find(category => category.itemCats.includes(item.cat))?.id || 'physical';
}

function setAmazonCategory(categoryId) {
  if (categoryId !== 'all' && !AMAZON_CATEGORIES.some(category => category.id === categoryId)) return;
  activeAmazonCategory = categoryId;
  renderPhoneApp('amazon');
}

function toggleAmazonWishlist(itemId) {
  const item = SHOP_CATALOG.find(product => product.id === itemId);
  if (!item) return;
  if (!Array.isArray(gameState.amazonWishlist)) gameState.amazonWishlist = [];
  const index = gameState.amazonWishlist.indexOf(itemId);
  if (index >= 0) gameState.amazonWishlist.splice(index, 1);
  else gameState.amazonWishlist.push(itemId);
  saveGame();
  renderPhoneApp('amazon');
}

function renderAmazonProduct(item, saved) {
  const storeNames = item.locations.map(id => LOCATION_CATALOG[id]?.name).filter(Boolean).join(' / ');
  return `<div class="phone-post-card">
    <strong>${escapePhoneText(item.name)} • referencia en locales: $${item.price}</strong>
    <div style="font-size:9px;margin:4px 0;">${escapePhoneText(item.desc)}</div>
    <div style="font-size:9px;color:#64748b;margin:4px 0;">${storeNames ? `Se compra presencialmente en: ${escapePhoneText(storeNames)}` : 'Se compra presencialmente en el local correspondiente.'}</div>
    <button class="mini-action-btn" style="width:100%;background:#fff7ed;" onclick="toggleAmazonWishlist('${item.id}')">${saved ? '★ Guardado • quitar de la lista' : '☆ Guardar para comprar en el local'}</button>
  </div>`;
}

function renderAmazonApp() {
  const savedIds = gameState.amazonWishlist || [];
  const wishlisted = savedIds.map(id => SHOP_CATALOG.find(item => item.id === id)).filter(Boolean);
  const catalog = SHOP_CATALOG.filter(item => item.amazonAvailable);
  const filterProducts = products => activeAmazonCategory === 'all'
    ? products
    : products.filter(item => getAmazonCategoryId(item) === activeAmazonCategory);
  const filteredWishlist = filterProducts(wishlisted);
  const filteredCatalog = filterProducts(catalog);
  const visibleCategories = activeAmazonCategory === 'all'
    ? AMAZON_CATEGORIES
    : AMAZON_CATEGORIES.filter(category => category.id === activeAmazonCategory);
  const hasSavedPhysicalItems = wishlisted.some(item => getAmazonCategoryId(item) === 'physical');
  const productCategories = AMAZON_CATEGORIES.filter(category => category.id !== 'physical' || hasSavedPhysicalItems);
  const categoryButtons = [
    { id: 'all', label: 'Todo', icon: '🗂️', count: catalog.length },
    ...productCategories.map(category => ({
      ...category,
      count: category.id === 'physical'
        ? wishlisted.filter(item => getAmazonCategoryId(item) === category.id).length
        : catalog.filter(item => getAmazonCategoryId(item) === category.id).length
    }))
  ].map(category => `<button class="mini-action-btn" style="white-space:nowrap;background:${activeAmazonCategory === category.id ? '#fde68a' : '#fff'};" onclick="setAmazonCategory('${category.id}')">${category.icon} ${escapePhoneText(category.label)} (${category.count})</button>`).join('');
  const catalogGroups = activeAmazonCategory === 'all'
    ? visibleCategories.filter(category => category.id !== 'physical').map(category => {
      const items = filteredCatalog.filter(item => getAmazonCategoryId(item) === category.id);
      if (!items.length) return '';
      return `<div><strong style="font-size:10px;">${category.icon} ${escapePhoneText(category.label)}</strong>${items.map(item => renderAmazonProduct(item, savedIds.includes(item.id))).join('')}</div>`;
    }).join('')
    : filteredCatalog.map(item => renderAmazonProduct(item, savedIds.includes(item.id))).join('');

  return `
    <strong style="font-size:14px;">📦 Amazon</strong>
    <div class="phone-post-card" style="background:#fffbeb;">Amazon es solo un catálogo y lista de deseos: guardá aquí productos empaquetados para acordarte de comprarlos en persona. No hay pedidos ni entregas desde esta app. Los snacks se compran en el supermercado y la comida lista se pide por Delivery.</div>
    <div style="display:flex;gap:5px;overflow-x:auto;padding:2px 2px 6px;">${categoryButtons}</div>
    <strong style="font-size:11px;">📋 Productos para guardar (${catalog.length})</strong>
    ${filteredCatalog.length ? catalogGroups : '<div class="phone-post-card" style="font-size:9.5px;">No hay productos empaquetados en esta categoría. Tus artículos guardados en locales aparecen abajo.</div>'}
    <strong style="font-size:11px;">⭐ Mi lista de deseos (${wishlisted.length})</strong>
    ${filteredWishlist.length ? visibleCategories.map(category => {
      const items = filteredWishlist.filter(item => getAmazonCategoryId(item) === category.id);
      if (!items.length) return '';
      return `<div class="phone-post-card"><strong>${category.icon} ${escapePhoneText(category.label)} (${items.length})</strong>${items.map(item => `<div style="display:flex;justify-content:space-between;align-items:center;gap:5px;margin-top:5px;"><span style="font-size:9px;">${escapePhoneText(item.name)} • $${item.price}</span><button class="mini-action-btn" onclick="toggleAmazonWishlist('${item.id}')">Quitar</button></div>`).join('')}</div>`;
    }).join('') : '<div class="phone-post-card" style="font-size:9.5px;">No hay productos guardados en esta categoría todavía.</div>'}
  `;
}

/* Vestidor, Inventario y Slots del Cuarto */
let activeWardrobeTab = 'style';

function switchWardrobeTab(tab = 'style') {
  activeWardrobeTab = tab === 'room' ? 'room' : 'style';
  const styleBtn = document.getElementById('tab-wardrobe-style');
  const roomBtn = document.getElementById('tab-wardrobe-room');
  const stylePanel = document.getElementById('wardrobe-style-panel');
  const roomPanel = document.getElementById('wardrobe-room-panel');
  if (styleBtn) styleBtn.classList.toggle('active', activeWardrobeTab === 'style');
  if (roomBtn) roomBtn.classList.toggle('active', activeWardrobeTab === 'room');
  if (stylePanel) stylePanel.style.display = activeWardrobeTab === 'style' ? 'flex' : 'none';
  if (roomPanel) roomPanel.style.display = activeWardrobeTab === 'room' ? 'flex' : 'none';
  if (activeWardrobeTab === 'room') {
    renderWardrobeRoomTab();
  }
}

function renderWardrobeRoomTab() {
  const panel = document.getElementById('wardrobe-room-panel');
  if (!panel) return;
  const slots = (gameState.roomState?.slots && typeof gameState.roomState.slots === 'object')
    ? gameState.roomState.slots
    : INITIAL_ROOM_SLOTS;
  const allRoomItems = getAllRoomSlotItems();
  const occupiedCount = ROOM_SLOTS.filter(s => Boolean(slots[s.id])).length;

  const slotCardsHTML = ROOM_SLOTS.map(slotMeta => {
    const activeVal = slots[slotMeta.id] || null;
    const activeItem = activeVal ? getRoomItemByIdOrVal(activeVal) : null;
    const ownedForSlot = allRoomItems.filter(it => it.roomSlot === slotMeta.id && gameState.inventory.includes(it.id));

    const rowsHTML = ownedForSlot.length
      ? ownedForSlot.map(it => {
          const isEquipped = activeVal === it.val;
          const sellVal = Math.max(1, Number(it.sellPrice) || Math.round((Number(it.price) || 20) * 0.55));
          return `
            <div class="room-slot-item-row ${isEquipped ? 'is-active' : ''}">
              <div style="flex:1;min-width:0;">
                <div style="font-size:11px;font-weight:900;color:#0f172a;">${it.name}${it.isStarter ? ' <span style="font-weight:700;color:#64748b;">(Inicial)</span>' : ''}</div>
                <div style="font-size:9.5px;color:#475569;">${it.desc}</div>
              </div>
              <div style="display:flex;gap:4px;flex-shrink:0;">
                ${isEquipped
                  ? `<button class="mini-action-btn" style="background:#e2e8f0;" onclick="equipRoomSlotItem('${slotMeta.id}', null)">Quitar</button>`
                  : `<button class="mini-action-btn" style="background:#bbf7d0;" onclick="equipRoomSlotItem('${slotMeta.id}', '${it.val}')">Colocar</button>`
                }
                <button class="mini-action-btn" style="background:#fef08a;" onclick="sellRoomItem('${it.id}')">Vender +$${sellVal}</button>
              </div>
            </div>
          `;
        }).join('')
      : `<div style="font-size:10px;color:#64748b;font-weight:700;">Sitio vacío · Conseguí opciones en Bazar Hogar &amp; Suplementos.</div>`;

    const extraNote = slotMeta.id === 'shelf_supps' && ownedForSlot.length > 1
      ? `<div style="font-size:9.5px;color:#0284c7;font-weight:800;">Podés elegir cuál exhibir en la repisa; ambos siguen activos en tus rutinas mientras los tengas.</div>`
      : '';

    return `
      <div class="room-slot-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
          <div style="font-size:11.5px;font-weight:900;color:#0f172a;">${slotMeta.name} <span style="font-weight:700;color:#64748b;">· ${slotMeta.zone}</span></div>
          <span style="font-size:10px;font-weight:900;color:${activeItem ? '#059669' : '#64748b'};">${activeItem ? activeItem.name : 'Vacío'}</span>
        </div>
        ${extraNote}
        ${rowsHTML}
      </div>
    `;
  }).join('');

  panel.innerHTML = `
    <div class="room-slots-preview-box">${renderScenarioSVG('bedroom', gameState.roomState)}</div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;background:#f8fafc;border:2px solid var(--border-ink);border-radius:10px;padding:7px 9px;">
      <div style="font-size:11px;font-weight:900;color:#0f172a;">${occupiedCount}/${ROOM_SLOTS.length} sitios ocupados · Saldo: <span style="color:#059669;">$${gameState.money}</span></div>
      <button class="mini-action-btn" style="background:#fee2e2;" ${occupiedCount === 0 ? 'disabled' : ''} onclick="emptyAllRoomSlots()">Vaciar todo</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:7px;">${slotCardsHTML}</div>
  `;
}

function openWardrobeModal(initialTab = null) {
  AudioFX.click();
  document.getElementById('wardrobe-fede-preview').innerHTML = renderFedeSVG(gameState.appearance, 'confident', gameState.physique);
  document.getElementById('w-style-label').textContent = deriveBodyArchetype(gameState.physique).toUpperCase();
  document.getElementById('w-room-label').textContent = `Ambiente ${gameState.roomState.roomCleanliness}/3 • ${gameState.roomState.windowState === 'open' ? 'ventana abierta' : 'ventana cerrada'}`;
  document.getElementById('w-gym-shift').textContent = gameState.routines.gymShift;

  const starterItems = [
    { id: 'stained_tee_item', name: 'Remera Gastada Inicial', slot: 'clothingState', val: 'stained_tee' },
    { id: 'worn_sneakers_item', name: 'Zapatillas Usadas Iniciales', slot: 'shoeState', val: 'worn_sneakers' }
  ].filter(x => gameState.inventory.includes(x.id));
  const catalogItems = SHOP_CATALOG.filter(x => gameState.inventory.includes(x.id) && (x.slot === 'clothingState' || x.slot === 'shoeState' || x.slot === 'accessory'));
  const ownedItems = [...starterItems, ...catalogItems];
  const list = document.getElementById('wardrobe-items-list');
  list.innerHTML = ownedItems.length ? ownedItems.map(it => {
    const equippedNow = gameState.appearance[it.slot] === it.val;
    const canToggleOff = it.slot === 'accessory' && equippedNow;
    const nextVal = canToggleOff ? 'none' : it.val;
    const btnLabel = canToggleOff ? 'QUITAR' : (equippedNow ? 'PUESTO' : 'EQUIPAR');
    return `
      <div class="shop-item-card">
        <div style="font-size:11.5px; font-weight:900;">${it.name}</div>
        <button class="mini-action-btn" ${equippedNow && !canToggleOff ? 'disabled' : ''} onclick="equipOwnedItem('${it.slot}','${nextVal}')">
          ${btnLabel}
        </button>
      </div>
    `;
  }).join('') : '<p style="font-size:11.5px; font-weight:700;">Visitá la tienda cuando esté abierta para sumar más prendas y accesorios.</p>';

  document.getElementById('wardrobe-modal').classList.add('active');
  const targetTab = typeof initialTab === 'string' ? initialTab : 'style';
  switchWardrobeTab(targetTab);
}

function equipOwnedItem(slot, val) {
  AudioFX.click();
  gameState.appearance[slot] = val;
  if (!gameState.equipped || typeof gameState.equipped !== 'object') gameState.equipped = {};
  if (slot === 'clothingState') gameState.equipped.top = val;
  else if (slot === 'shoeState') gameState.equipped.shoes = val;
  else if (slot === 'accessory') gameState.equipped.accessory = val;
  saveGame();
  renderGame();
  openWardrobeModal('style');
}

function toggleGlasses() {
  AudioFX.click();
  gameState.appearance.glasses = !gameState.appearance.glasses;
  saveGame();
  renderGame();
  openWardrobeModal('style');
}


/* ============================================================================
   16. WHATSAPP INTERACTIVO, COMPARATIVA, STATS E INICIALIZACIÓN
   ============================================================================ */
function playInteractiveWhatsApp(config, onComplete) {
  const overlay = document.getElementById('whatsapp-cinematic');
  const box = document.getElementById('wa-messages-box');
  const replyBox = document.getElementById('wa-reply-box');
  const nextBtn = document.getElementById('wa-next-btn');

  document.getElementById('wa-group-title').textContent = config.title || 'PROMO 2016 🔥🍻';
  document.getElementById('wa-group-sub').textContent = config.sub || 'En línea';
  box.innerHTML = '';
  replyBox.innerHTML = '';
  replyBox.style.display = 'none';
  nextBtn.style.display = 'none';
  overlay.classList.add('active');

  const appendMsg = (m) => {
    AudioFX.whatsapp();
    const div = document.createElement('div');
    div.className = `wa-msg ${m.me ? 'me' : ''} ${m.highlight ? 'highlight' : ''}`;
    div.innerHTML = `<div class="wa-sender">${m.sender}</div><div>${m.text}</div>`;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  };

  const showContinue = () => {
    replyBox.style.display = 'none';
    nextBtn.style.display = 'block';
  };

  const renderOptions = (opts) => {
    replyBox.innerHTML = '';
    replyBox.style.display = 'flex';
    opts.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'wa-opt-btn';
      btn.textContent = opt.label;
      btn.onclick = () => {
        AudioFX.click();
        replyBox.style.display = 'none';
        opt.onSelect(appendMsg, showContinue, renderOptions);
      };
      replyBox.appendChild(btn);
    });
  };

  config.initialMessages.forEach((m, idx) => {
    setTimeout(() => {
      appendMsg(m);
      if (idx === config.initialMessages.length - 1) {
        if (config.options && config.options.length) {
          renderOptions(config.options);
        } else {
          showContinue();
        }
      }
    }, idx * 550);
  });

  nextBtn.onclick = () => {
    AudioFX.click();
    overlay.classList.remove('active');
    if (onComplete) onComplete();
  };
}

function playWhatsAppCinematic(messages, onComplete) {
  playInteractiveWhatsApp({
    title: 'PROMO 2016 🔥🍻',
    sub: 'Mensajes entrantes',
    initialMessages: messages,
    options: null
  }, onComplete);
}


function openCompareCinematic(title, afterLabel, summary, onDone) {
  document.getElementById('compare-title').textContent = title;
  document.getElementById('compare-after-label').textContent = afterLabel;
  document.getElementById('compare-summary').textContent = summary;
  document.getElementById('compare-before-svg').innerHTML = renderFedeSVG(INITIAL_APPEARANCE, 'idle', INITIAL_PHYSIQUE);
  document.getElementById('compare-after-svg').innerHTML = renderFedeSVG(gameState.appearance, 'confident', gameState.physique);

  const modal = document.getElementById('compare-cinematic');
  modal.classList.add('active');
  document.getElementById('compare-close-btn').onclick = () => {
    AudioFX.click();
    modal.classList.remove('active');
    if (onDone) onDone();
  };
}

function openStatsModal() {
  AudioFX.click();
  const s = gameState.stats;
  const p = gameState.physique;
  const maxE = getMaxEnergy(gameState);
  const items = [
    { label: '🧼 Higiene', val: s.higiene, color: '#06b6d4' },
    { label: '👕 Estilo', val: s.estilo, color: '#8b5cf6' },
    { label: '😎 Confianza', val: s.confianza, color: '#f59e0b' },
    { label: '🗣️ Social', val: s.social, color: '#ec4899' },
    { label: '📅 Constancia', val: s.constancia, color: '#3b82f6' },
    { label: '🧠 Intelecto', val: s.intelecto, color: '#6366f1' },
    { label: '🏃 Resistencia (sube Energía Máx)', val: p.endurance, color: '#22c55e' }
  ];
  document.getElementById('stats-list').innerHTML = items.map(it => `
    <div class="stat-row">
      <div class="stat-row-top"><span>${it.label}</span><span>${it.val}/100</span></div>
      <div class="stat-track"><div class="stat-fill" style="width:${it.val}%; background:${it.color};"></div></div>
    </div>
  `).join('');

  document.getElementById('physique-summary').innerHTML = `
    <strong>CUERPO Y ENERGÍA ACTUAL:</strong><br>
    Energía actual: ${gameState.energy} / <strong>${maxE} Máx</strong><br>
    Atractivo temporal por autocuidado: +${gameState.dailyAppearanceBonus}/20 (se reinicia al dormir)<br>
    Arquetipo: ${deriveBodyArchetype(p).toUpperCase()} • Grasa corporal: ${p.bodyFat}%<br>
    Fuerza: ${p.strength} • Músculo: ${p.muscleMass} • Resistencia: ${p.endurance}<br>
    Hombros: ${p.shouldersDev} • Brazos: ${p.armsDev} • Espalda: ${p.backDev}<br>
    Postura: ${p.postureScore}/100 • Horario Gym: <strong>${gameState.routines.gymShift}</strong>
  `;
  document.getElementById('stats-modal').classList.add('active');
}

function closeModal(id) {
  AudioFX.click();
  document.getElementById(id).classList.remove('active');
}

function openResetConfirmModal() {
  AudioFX.click();
  document.getElementById('confirm-reset-modal').classList.add('active');
}
function formatSocialMessageTime(minute) {
  const hours = Math.floor(minute / 60) % 24;
  const minutes = minute % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function appendWhatsAppMessage(thread, message, npcId = '') {
  if (!Array.isArray(thread.messages)) thread.messages = [];
  const day = Number.isFinite(message.day) ? message.day : gameState.day;
  const previous = thread.messages[thread.messages.length - 1];
  const explicitMinute = Number.isFinite(message.timestampMinutes)
    ? message.timestampMinutes
    : (message.time && /^\d{1,2}:\d{2}$/.test(message.time)
      ? Number(message.time.split(':')[0]) * 60 + Number(message.time.split(':')[1])
      : (day === gameState.day ? getClockMinutes() : DAY_START_MINUTES));
  const previousMinute = previous && previous.day === day && Number.isFinite(previous.timestampMinutes)
    ? previous.timestampMinutes + 1
    : explicitMinute;
  const timestampMinutes = Math.max(explicitMinute, previousMinute);
  const entry = {
    id: message.id || `wa-${npcId || 'group'}-${day}-${Date.now()}-${thread.messages.length}`,
    day,
    time: formatSocialMessageTime(timestampMinutes),
    timestampMinutes,
    ...message
  };
  thread.messages.push(entry);
  thread.lastMessageTimestamp = { day, timestampMinutes };
  if (thread.messages.length > 250) thread.messages.splice(0, thread.messages.length - 250);
  if (npcId) {
    gameState.whatsappState.unreadMessages[npcId] = (gameState.whatsappState.unreadMessages[npcId] || 0) + 1;
    if (isWhatsAppConversationOpen('private', npcId)) {
      gameState.whatsappState.unreadMessages[npcId] = 0;
      if (typeof clearPhoneNotification === 'function') clearPhoneNotification('wa', 'private', npcId);
    } else if (!entry.me && day === gameState.day && !message.silentNotif) {
      const npcIcon = (typeof INSTAGRAM_PROFILES !== 'undefined' && INSTAGRAM_PROFILES[npcId]?.icon) || '💬';
      const senderDisplay = entry.sender || getSocialNpcName(npcId);
      pushPhoneNotification({
        app: 'wa',
        kind: 'private',
        id: npcId,
        npcId,
        senderName: senderDisplay,
        icon: npcIcon,
        title: `Nuevo mensaje de ${senderDisplay}`,
        body: entry.text || '',
        time: entry.time
      });
    }
    if (typeof updateHUD === 'function') updateHUD();
  }
  return entry;
}

function getWhatsAppPendingMessage(thread, isGroup = false) {
  const messages = thread.messages || [];
  if (isGroup && thread.pendingReplyTo && thread.pendingReplyTo !== 'manual') {
    const selected = messages.find(message =>
      message.id === thread.pendingReplyTo &&
      message.requiresReply &&
      !message.replied
    );
    if (selected) return selected;
  }
  return messages.slice().reverse().find(message => message.requiresReply && !message.replied) || null;
}

function formatChatDayLabel(day) {
  if (day === gameState.day) return 'HOY';
  if (day === gameState.day - 1) return 'AYER';
  return `DÍA ${String(day).padStart(2, '0')}`;
}

function getGroupSenderColor(senderName) {
  const map = {
    Gonza: '#ea580c', Cami: '#db2777', Lucas: '#059669',
    Marcos: '#7c3aed', 'Don Tito': '#b45309', Nico: '#dc2626',
    Santi: '#be123c'
  };
  return map[senderName] || '#0f766e';
}

/* Reproductor interactivo de notas de voz */
let activeVoiceTimer = null;
let activeVoiceMsgId = '';

function toggleVoiceNote(msgId, durationSec = 8) {
  const prog = document.getElementById(`vp-${msgId}`);
  const timeEl = document.getElementById(`vt-${msgId}`);
  const btn = document.querySelector(`.wa-voice-box[data-voice-id="${msgId}"] .wa-voice-play`);
  if (!prog || !timeEl || !btn) return;

  if (activeVoiceMsgId === msgId && activeVoiceTimer) {
    clearInterval(activeVoiceTimer);
    activeVoiceTimer = null;
    activeVoiceMsgId = '';
    btn.textContent = '▶';
    return;
  }
  if (activeVoiceTimer) {
    clearInterval(activeVoiceTimer);
    const prevBtn = document.querySelector(`.wa-voice-box[data-voice-id="${activeVoiceMsgId}"] .wa-voice-play`);
    if (prevBtn) prevBtn.textContent = '▶';
  }
  activeVoiceMsgId = msgId;
  btn.textContent = '⏸';
  let elapsed = 0;
  const total = Math.max(3, Number(durationSec) || 8);
  if (typeof AudioFX !== 'undefined') AudioFX.click();
  activeVoiceTimer = setInterval(() => {
    elapsed += 0.2;
    const pct = Math.min(100, (elapsed / total) * 100);
    prog.style.width = `${pct}%`;
    const rem = Math.max(0, Math.ceil(total - elapsed));
    timeEl.textContent = `0:${String(rem).padStart(2, '0')}`;
    if (elapsed >= total) {
      clearInterval(activeVoiceTimer);
      activeVoiceTimer = null;
      activeVoiceMsgId = '';
      btn.textContent = '▶';
      prog.style.width = '0%';
      timeEl.textContent = `0:${String(total).padStart(2, '0')}`;
      const tr = document.getElementById(`vtr-${msgId}`);
      if (tr) tr.style.display = 'block';
    }
  }, 200);
}

function toggleVoiceTranscript(msgId) {
  const el = document.getElementById(`vtr-${msgId}`);
  if (!el) return;
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

function renderWhatsAppMessage(message, isGroup = false, animateIn = false) {
  const sender = message.me ? 'Vos (Fede)' : message.sender;
  const nameColor = message.me ? '#166534' : (isGroup ? getGroupSenderColor(sender) : '#0f766e');
  const quotedSource = String(message.replyToText || '');
  const quotedShort = quotedSource.length > 64
    ? quotedSource.slice(0, 61).replace(/\s+\S*$/, '') + '…'
    : quotedSource;
  const quoted = quotedSource
    ? `<div class="social-quote-mini">↩ ${escapePhoneText(quotedShort)}</div>`
    : '';
  const ticks = message.me
    ? `<span class="wa-ticks ${message.readByNpc !== false ? 'is-read' : ''}">✓✓</span>`
    : '';
  const transcriptText = (typeof VOICE_NOTE_TRANSCRIPTS !== 'undefined' && VOICE_NOTE_TRANSCRIPTS[message.voiceMsgId]) || message.text;
  const voiceBlock = message.voiceNote
    ? `<div class="wa-voice-box" data-voice-id="${escapePhoneText(message.id)}">
         <button type="button" class="wa-voice-play" onclick="toggleVoiceNote('${escapePhoneText(message.id)}', ${Number(message.voiceNote) || 8})">▶</button>
         <div class="wa-voice-track"><div class="wa-voice-bars"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div><div class="wa-voice-progress" id="vp-${escapePhoneText(message.id)}"></div></div>
         <span class="wa-voice-time" id="vt-${escapePhoneText(message.id)}">0:${String(message.voiceNote).padStart(2, '0')}</span>
       </div>
       <button type="button" class="wa-voice-transcript-btn" onclick="toggleVoiceTranscript('${escapePhoneText(message.id)}')">📝 Ver transcripción</button>
       <div class="wa-voice-transcript" id="vtr-${escapePhoneText(message.id)}" style="display:none;">${escapePhoneText(transcriptText)}</div>`
    : '';

  const groupSenderAva = isGroup && !message.me && getNpcPortraitUrl(sender)
    ? `<span class="wa-sender-ava">${renderNpcAvatarHTML(sender, '💬', 'is-bubble')}</span>`
    : '';
  const transferBlock = message.transferReceipt && Number(message.transferReceipt.amount) > 0
    ? `<div style="margin-top:5px;background:#ecfdf5;border:2px solid #059669;border-radius:9px;padding:6px 8px;display:flex;flex-direction:column;gap:3px;">
         <div style="font-size:9px;font-weight:900;color:#047857;letter-spacing:0.3px;">💸 TRANSFERENCIA RECIBIDA</div>
         <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
           <span style="font-size:10px;font-weight:800;color:#064e3b;">Transferencia de: ${escapePhoneText(message.transferReceipt.from || sender)}</span>
           <strong style="font-size:11px;color:#15803d;">+$${Number(message.transferReceipt.amount)}</strong>
         </div>
         <button type="button" onclick="renderPhoneApp('bank')" style="align-self:flex-start;margin-top:2px;background:#059669;color:#fff;border:1.5px solid #064e3b;border-radius:6px;padding:2px 7px;font-size:9px;font-weight:900;cursor:pointer;">💳 Ver en Home Banking →</button>
       </div>`
    : '';
  const impactBlock = message.impactNote
    ? `<div class="wa-impact-chip ${message.impactWarn ? 'is-warn' : ''}">${message.impactWarn ? '' : '⚡ '}${escapePhoneText(message.impactNote)}</div>`
    : '';
  return `<div class="social-chat-message ${message.me ? 'is-mine' : ''} ${message.requiresReply && !message.replied ? 'needs-reply' : ''} ${animateIn ? 'wa-msg-enter' : ''}" data-msg-id="${escapePhoneText(message.id)}" data-day="${message.day}">
    <div class="wa-sender-row">${groupSenderAva}<strong style="color:${nameColor};">${escapePhoneText(sender)}</strong></div>${quoted}${voiceBlock}<div>${escapePhoneText(message.text)}</div>${transferBlock}${impactBlock}
    ${message.seen && !message.skippedByGroup && !message.impactNote ? '<small class="social-read-receipt">Visto · sin respuesta</small>' : ''}
    ${message.skippedByGroup ? '<small class="social-read-receipt">El grupo siguió sin Fede</small>' : ''}
    <div class="wa-meta-row"><span>${escapePhoneText(message.time || '')}</span>${ticks}</div>
    ${isGroup && !message.me && message.requiresReply && !message.replied && message.day === gameState.day && !activeWhatsAppTyping && (gameState.whatsappState.fedeAwayDay || 0) !== gameState.day ? `<button class="social-bubble-reply" onclick="selectWhatsAppGroupPrompt('${escapePhoneText(message.id)}')">↩ Responder a esto</button>` : ''}
  </div>`;
}

function getWhatsAppReplyChoices(npcId, thread, isGroup = false) {
  const styles = ['sincere', 'humor', 'curt', 'mysterious'];
  const latest = getWhatsAppPendingMessage(thread, isGroup);
  if (!latest && !isGroup) return [];
  const storyDay = !isGroup && thread.storyChatDay;
  const family = latest?.family || 'social';
  return styles.map(style => {
    if (storyDay && npcId === 'cami') {
      const option = getCamiStoryOption(storyDay, style);
      if (option) return { style, text: option.meText, id: `story-${style}` };
    }
    if (isGroup && latest?.options) {
      return { style, text: latest.options[style] || latest.options.sincere, id: style };
    }
    const bank = WHATSAPP_GROUP_FEDE_BANK[family] || WHATSAPP_GROUP_FEDE_BANK.social;
    const options = bank[style] || bank.sincere || ['Sumado.'];
    const fresh = options.filter(t => !isReplyUsed(t));
    const pool = fresh.length ? fresh : options;
    let index = socialHash(`${thread.pendingReplyTo || 'manual'}:${family}:${style}:${gameState.day}`) % pool.length;
    if (pool[index] === thread.lastReplyText && pool.length > 1) index = (index + 1) % pool.length;
    return { style, text: pool[index], id: style };
  });
}

function pickBankVariant(variants, key, thread) {
  const list = Array.isArray(variants) ? variants : [variants];
  if (!list.length) return '';
  const fresh = list.filter(t => !isReplyUsed(t));
  const pool = fresh.length ? fresh : list;
  let index = socialHash(key) % pool.length;
  if (pool[index] === thread?.lastReactionText && pool.length > 1) index = (index + 1) % pool.length;
  return pool[index];
}

function getGroupReplierId(latest, replyText) {
  const nameToId = { Gonza: 'gonza', Cami: 'cami', Lucas: 'lucas', Marcos: 'marcos', 'Don Tito': 'barbero', Nico: 'coach' };
  if (latest && nameToId[latest.sender]) return nameToId[latest.sender];
  const pool = ['gonza', 'cami', 'lucas', 'marcos', 'barbero'];
  return pool[socialHash(`${replyText}:${gameState.day}:groupwho`) % pool.length];
}

function buildWhatsAppThreadViewData(kind, id) {
  const isGroup = kind === 'group';
  const thread = isGroup ? gameState.whatsappState.groupChat : gameState.whatsappState.privateChats[id];
  if (!thread) return null;

  const liveRunning = !isGroup && !!getPrivateLive(id);
  let unreadBefore = 0;
  if (!isGroup) {
    unreadBefore = gameState.whatsappState.unreadMessages[id] || 0;
    gameState.whatsappState.unreadMessages[id] = 0;
    if (typeof clearPhoneNotification === 'function') clearPhoneNotification('wa', 'private', id);
  }

  const title = isGroup ? 'Grupo de la Promo 2016' : getSocialNpcName(id);
  const messages = thread.messages || [];
  const waiting = activeWhatsAppTyping?.kind === kind && activeWhatsAppTyping.id === id;
  const pendingQuestion = getWhatsAppPendingMessage(thread, isGroup);

  let visibleMessages = messages;
  let unreadStartIdx = -1;
  let typingWho = '';
  let presenceLine = '';

  if (isGroup) {
    syncGroupDisplayCount();
    const shownTotal = Math.min(groupDisplayCount, messages.length);
    visibleMessages = messages.slice(0, shownTotal);
    const seenIdx = messages.findIndex(m => m.id === gameState.whatsappState.lastSeenGroupMessageId);
    unreadStartIdx = ((gameState.whatsappState.unreadMessages.promo || 0) > 0 && seenIdx >= 0) ? seenIdx + 1 : -1;
    if (groupDisplayCount < messages.length) {
      typingWho = messages[groupDisplayCount]?.sender || '';
    } else {
      const liveThread = getCurrentGroupThread();
      if (liveThread && gameState.whatsappState.threadMessageIndex < liveThread.messages.length && (gameState.whatsappState.fedeAwayDay || 0) !== gameState.day) {
        typingWho = liveThread.messages[gameState.whatsappState.threadMessageIndex]?.sender || '';
      }
    }
    const liveThreadNow = getCurrentGroupThread();
    presenceLine = getGroupPresence(liveThreadNow)
      ? `<span class="social-presence">En línea: ${escapePhoneText(getGroupPresence(liveThreadNow))}</span>`
      : '<span>El grupo está en silencio…</span>';
    const allShown = shownTotal >= messages.length;
    const liveThread = getCurrentGroupThread();
    const liveDone = !liveThread || gameState.whatsappState.threadMessageIndex >= liveThread.messages.length;
    if (allShown && liveDone) {
      gameState.whatsappState.unreadMessages.promo = 0;
      if (typeof clearPhoneNotification === 'function') clearPhoneNotification('wa', 'group', 'promo');
    }
  } else {
    unreadStartIdx = unreadBefore > 0 ? Math.max(0, messages.length - unreadBefore) : -1;
    const privatePresence = privatePresenceLabel(id);
    presenceLine = `<span class="social-presence">${escapePhoneText(privatePresence)}</span>`;
    if (waiting || getPrivateLive(id)?.typing) typingWho = title;
  }

  const choices = getWhatsAppReplyChoices(id, thread, isGroup);
  const optionsHTML = `
    <div class="social-reply-options" aria-label="Respuestas de Fede">
      ${choices.map(choice => `<button onclick="replyWhatsApp('${choice.style}')"><span class="social-reply-text">${escapePhoneText(choice.text)}</span><small class="social-reply-style">${choice.style === 'sincere' ? 'SINCERO' : choice.style === 'humor' ? 'HUMOR' : choice.style === 'curt' ? 'DIRECTO' : 'RESERVADO'}</small></button>`).join('')}
      <button onclick="replyWhatsApp('seen')"><strong>👁️ Silencio</strong><span>Dejar el mensaje en visto y responder más adelante.</span></button>
    </div>`;

  let actionHTML = '';
  let actionSig = '';

  if (waiting) {
    actionHTML = `<div class="social-action-caption">${escapePhoneText(title)} está escribiendo…</div>`;
    actionSig = `wait:${title}`;
  } else if (!isGroup && liveRunning) {
    const livePend = getPendingPrivateLiveIntervention(id);
    const liveState = getPrivateLive(id);
    const liveChoices = livePend
      ? ['sincero', 'humor', 'directo', 'misterioso'].map(tone => ({ tone, text: livePend.liveOptions?.[tone]?.text || '' })).filter(c => c.text)
      : [];
    const liveOptions = `<div class="social-reply-options" aria-label="Respuestas de Fede">
      ${liveChoices.map(c => `<button onclick="replyPrivateLive('${id}','${c.tone}')"><span class="social-reply-text">${escapePhoneText(c.text)}</span><small class="social-reply-style">${c.tone === 'sincero' ? 'SINCERO' : c.tone === 'humor' ? 'HUMOR' : c.tone === 'directo' ? 'DIRECTO' : 'RESERVADO'}</small></button>`).join('')}
      ${livePend ? `<button onclick="seenPrivateLive('${id}')"><strong>👁️ Silencio</strong><span>Dejar en visto y seguir la charla.</span></button>` : ''}
    </div>`;
    actionHTML = `
      ${livePend ? `<div class="social-action-caption">Elegí el mensaje EXACTO que Fede enviaría:</div>${liveOptions}` : `<div class="social-action-caption">${liveState?.closing ? 'La charla se está despidiendo…' : 'Charla en vivo… los mensajes llegan de a uno.'}</div>`}
      <div class="social-chat-toolbar">
        <button class="social-utility-btn" onclick="byePrivateLive('${id}')">👋 Me voy un rato</button>
        <button class="social-utility-btn" onclick="closeWhatsAppThread()">Salir del chat</button>
      </div>`;
    actionSig = `plive:${liveState?.arcId}:${livePend?.id || 'flow'}:${liveState?.closing ? 1 : 0}`;
  } else if (!isGroup && thread.storyChatDay && pendingQuestion) {
    actionHTML = `
      <div class="social-action-caption">Elegí la respuesta de Fede:</div>${optionsHTML}
      <div class="social-chat-toolbar"><button class="social-utility-btn" onclick="closeWhatsAppThread()">Salir del chat</button></div>`;
    actionSig = `story:${thread.storyChatDay}:${pendingQuestion.id}`;
  } else if (isGroup) {
    const liveThread = getCurrentGroupThread();
    const liveDone = !liveThread || gameState.whatsappState.threadMessageIndex >= liveThread.messages.length;
    const away = (gameState.whatsappState.fedeAwayDay || 0) === gameState.day;
    const quotedId = thread.pendingReplyTo && thread.pendingReplyTo !== 'manual' ? thread.pendingReplyTo : '';
    const quoted = quotedId ? messages.find(m => m.id === quotedId) : null;
    const quoteBox = quoted ? `<div class="social-quote-box"><strong>${escapePhoneText(quoted.sender)}</strong><span>${escapePhoneText(quoted.text)}</span></div>` : '';
    const dripActive = groupDisplayCount < messages.length || !liveDone;
    const repliedToday = !!gameState.promoGroupReplies?.[gameState.day];
    const canManualReply = dripActive && !away && !pendingQuestion && !repliedToday;
    const canLeave = (dripActive || !!pendingQuestion) && !away;

    const caption = away
      ? 'Te despediste del grupo por ahora.'
      : (pendingQuestion
        ? 'El grupo espera tu respuesta. Elegí el mensaje exacto que Fede enviaría:'
        : (dripActive
          ? 'El grupo sigue hablando… los mensajes van llegando de a uno.'
          : `El tema de hoy (${escapePhoneText(liveThread?.subject || 'la charla')}) quedó contado. Mañana abre un tema nuevo.`));

    const skipBtn = pendingQuestion && !away
      ? '<button class="social-utility-btn" onclick="skipGroupTurn()">👀 Dejar pasar</button>'
      : '';
    const manualBtn = canManualReply
      ? '<button class="social-utility-btn" onclick="selectWhatsAppGroupPrompt(\'manual\')">Responder al grupo</button>'
      : '';
    const leaveBtn = canLeave
      ? '<button class="social-utility-btn" onclick="farewellGroup()">👋 Me voy un rato</button>'
      : '';

    actionHTML = `${quoteBox}<div class="social-action-caption">${caption}</div>${pendingQuestion && !away ? optionsHTML : ''}${thread.pendingReplyTo === 'manual' && !away ? optionsHTML : ''}<div class="social-chat-toolbar">${manualBtn}${skipBtn}${leaveBtn}<button class="social-utility-btn" onclick="closeWhatsAppThread()">Salir del chat</button></div>`;
    actionSig = `grp:${pendingQuestion?.id || ''}:${thread.pendingReplyTo || ''}:${dripActive}:${away}:${repliedToday}`;
  } else {
    const queued = gameState.whatsappState.queuedFedeReplies?.[id];
    const cooldown = typeof isPrivateChatInCooldown === 'function' ? isPrivateChatInCooldown(id) : null;
    if (queued) {
      actionHTML = `<div class="social-action-caption">${escapePhoneText(title)} no está conectado ahora. Responderá cuando vuelva a agarrar el teléfono.</div>
        <div class="social-chat-toolbar"><button class="social-utility-btn" onclick="closeWhatsAppThread()">Salir del chat</button></div>`;
      actionSig = `queued:${id}:${queued.sentMinute}`;
    } else if (cooldown && cooldown.awaitingFedeBye) {
      actionHTML = `<div class="social-action-caption">${escapePhoneText(title)} se despidió. Despedite para cerrar la charla:</div>
        <div class="wa-init-list">
          <button class="wa-init-btn" onclick="sendFedeFinalBye('${id}')"><span class="wa-init-tag">👋 DESPEDIRSE</span><span class="wa-init-text">¡Dale, hablamos luego! 👋</span></button>
        </div>
        <div class="social-chat-toolbar"><button class="social-utility-btn" onclick="closeWhatsAppThread()">Salir del chat</button></div>`;
      actionSig = `cdbye:${id}:${cooldown.day}:${cooldown.slot}`;
    } else if (cooldown) {
      const nextSlotHint = getTimeSlotIndex() === 0 ? 'la tarde' : (getTimeSlotIndex() === 1 ? 'la noche' : 'mañana');
      actionHTML = `<div class="social-action-caption">Se despidieron por ahora. Podés volver a escribirle a ${escapePhoneText(nextSlotHint)} o esperar a que te escriba.</div>
        <div class="social-chat-toolbar"><button class="social-utility-btn" onclick="closeWhatsAppThread()">Salir del chat</button></div>`;
      actionSig = `cdwait:${id}:${cooldown.day}:${cooldown.slot}`;
    } else {
      const initOpts = getFedeInitiativeOptions(id);
      const cap = gameState.whatsappState.privateFedeLive?.[id]?.step === 'awaiting_followup'
        ? `Respondé a ${escapePhoneText(title)}:`
        : `Elegí una acción concreta para hablar con ${escapePhoneText(title)}:`;
      actionHTML = `<div class="social-action-caption">${cap}</div>
        <div class="wa-init-list">
          ${initOpts.map(o => `<button class="wa-init-btn" onclick="sendFedePrivateInitiative('${id}','${o.id}')"><div class="wa-init-top"><span class="wa-init-tag">${escapePhoneText(o.tag)}</span>${o.rewardHint ? `<span class="wa-init-reward">${escapePhoneText(o.rewardHint)}</span>` : ''}</div><span class="wa-init-text">${escapePhoneText(o.text)}</span></button>`).join('')}
        </div>
        <div class="social-chat-toolbar"><button class="social-utility-btn" onclick="closeWhatsAppThread()">Salir del chat</button></div>`;
      actionSig = `fedeinit:${id}:${initOpts.map(o => o.id).join(',')}:${messages.length}`;
    }
  }

  return { isGroup, title, presenceLine, visibleMessages, unreadStartIdx, typingWho, actionHTML, actionSig };
}

function renderWhatsAppThread(kind, id) {
  const data = buildWhatsAppThreadViewData(kind, id);
  if (!data) return renderWhatsAppInbox();

  let lastDay = null;
  const renderedMessages = data.visibleMessages.map((message, idx) => {
    let prefix = '';
    if (message.day !== lastDay) {
      lastDay = message.day;
      prefix += `<div class="social-date-divider" data-date-day="${message.day}">${escapePhoneText(formatChatDayLabel(message.day))}</div>`;
    }
    if (idx === data.unreadStartIdx && data.unreadStartIdx > 0) {
      prefix += '<div class="social-unread-divider" id="wa-unread-divider"><span>Mensajes no leídos</span></div>';
    }
    return prefix + renderWhatsAppMessage(message, data.isGroup, false);
  }).join('');

  const typingRow = data.typingWho
    ? `<div class="social-typing" id="wa-typing-row">${escapePhoneText(`${data.typingWho} está escribiendo…`)}</div>`
    : '';

  const key = `${kind}:${id}`;
  const headerAva = data.isGroup
    ? `<span class="wa-header-ava">${renderPromoGroupAvatarHTML('is-header')}</span>`
    : `<span class="wa-header-ava">${renderNpcAvatarHTML(id, INSTAGRAM_PROFILES[id]?.icon || '💬', 'is-header')}</span>`;
  const header = `<div class="social-chat-header" id="wa-live-header" data-chat-key="${key}"><button class="mini-action-btn" onclick="closeWhatsAppThread()">←</button>${headerAva}<div><strong>${escapePhoneText(data.title)}</strong><div id="wa-header-sub">${data.presenceLine}</div></div></div>`;
  const threadMessages = `<div class="social-chat-log" id="social-chat-log" data-chat-key="${key}">${renderedMessages || `<div class="social-date-divider" data-date-day="${gameState.day}">HOY</div>`}${typingRow}</div>`;
  const actionPanel = `<div class="social-chat-actions" id="wa-action-panel" data-action-sig="${escapePhoneText(data.actionSig)}">${data.actionHTML}</div>`;

  return `${header}${threadMessages}${actionPanel}`;
}

function syncWhatsAppLiveView(kind, id, forceScroll = false) {
  const key = `${kind}:${id}`;
  const log = document.getElementById('social-chat-log');
  if (!log || log.dataset.chatKey !== key) {
    renderPhoneApp('whatsapp');
    scrollSocialChatLog(true);
    return;
  }

  const data = buildWhatsAppThreadViewData(kind, id);
  if (!data) {
    renderPhoneApp('whatsapp');
    return;
  }

  const nearBottom = forceScroll || (log.scrollHeight - log.scrollTop - log.clientHeight < 95);

  const headerSub = document.getElementById('wa-header-sub');
  if (headerSub && headerSub.innerHTML !== data.presenceLine) {
    headerSub.innerHTML = data.presenceLine;
  }

  const existingTyping = document.getElementById('wa-typing-row');
  if (existingTyping) existingTyping.remove();

  const renderedNodes = log.querySelectorAll('.social-chat-message[data-msg-id]');
  const renderedIds = new Set(Array.from(renderedNodes).map(n => n.dataset.msgId));
  let lastRenderedDay = renderedNodes.length ? Number(renderedNodes[renderedNodes.length - 1].dataset.day) : null;

  data.visibleMessages.forEach(msg => {
    if (!renderedIds.has(msg.id)) {
      if (msg.day !== lastRenderedDay) {
        lastRenderedDay = msg.day;
        log.insertAdjacentHTML('beforeend', `<div class="social-date-divider" data-date-day="${msg.day}">${escapePhoneText(formatChatDayLabel(msg.day))}</div>`);
      }
      log.insertAdjacentHTML('beforeend', renderWhatsAppMessage(msg, data.isGroup, true));
    } else {
      const node = Array.from(renderedNodes).find(n => n.dataset.msgId === msg.id);
      if (node) {
        if (msg.replied && node.classList.contains('needs-reply')) node.classList.remove('needs-reply');
        const replyBtn = node.querySelector('.social-bubble-reply');
        if (replyBtn && (msg.replied || (gameState.whatsappState.fedeAwayDay || 0) === gameState.day)) {
          replyBtn.remove();
        }
        if (msg.me) {
          const tick = node.querySelector('.wa-ticks');
          if (tick && msg.readByNpc !== false) tick.classList.add('is-read');
        }
      }
    }
  });

  if (data.typingWho) {
    log.insertAdjacentHTML('beforeend', `<div class="social-typing" id="wa-typing-row">${escapePhoneText(`${data.typingWho} está escribiendo…`)}</div>`);
  }

  const actionPanel = document.getElementById('wa-action-panel');
  if (actionPanel && actionPanel.dataset.actionSig !== data.actionSig) {
    actionPanel.dataset.actionSig = data.actionSig;
    actionPanel.innerHTML = data.actionHTML;
  }

  if (nearBottom) {
    log.scrollTop = log.scrollHeight;
  }
  if (typeof updateHUD === 'function') updateHUD();
}

function startWhatsAppPrivateContact(npcId) {
  if (!WHATSAPP_NPC_VOICES[npcId]) return;
  if (!isWorldExplorationAllowed() || actionLock) {
    showInlineToast('Podés escribir durante el tiempo libre.');
    return;
  }
  ensureSocialState();
  ensurePrivateThread(npcId);
  activeWhatsAppConversation = { kind: 'private', id: npcId };
  gameState.whatsappState.activeConversation = activeWhatsAppConversation;
  renderPhoneApp('whatsapp');
  scrollSocialChatLog(true);
  if (getPrivateLive(npcId)) dripPrivateLive(npcId);
}

function openWhatsAppConversation(kind, id) {
  if (!isWorldExplorationAllowed() || actionLock) {
    showInlineToast('WhatsApp está disponible durante el tiempo libre.');
    return;
  }
  ensureSocialState();
  if (!document.getElementById('phone-modal').classList.contains('active')) openPhone();
  if (kind === 'private') ensurePrivateThread(id);
  activeWhatsAppConversation = { kind, id };
  gameState.whatsappState.activeConversation = activeWhatsAppConversation;
  if (kind === 'group') {
    syncGroupDisplayCount();
    processSocialBackground();
    renderPhoneApp('whatsapp');
    scrollSocialChatLog(true);
    startGroupLiveDrip();
  } else {
    clearLiveChatTimer();
    renderPhoneApp('whatsapp');
    scrollSocialChatLog(true);
    if (getPrivateLive(id)) dripPrivateLive(id);
  }
  if (typeof updateHUD === 'function') updateHUD();
}

function replyWhatsApp(style) {
  const active = activeWhatsAppConversation;
  if (!active || active.kind === 'inbox') return;
  const isGroup = active.kind === 'group';
  const thread = isGroup ? gameState.whatsappState.groupChat : gameState.whatsappState.privateChats[active.id];
  if (!thread) return;
  const latest = getWhatsAppPendingMessage(thread, isGroup);
  if (isGroup && !latest && thread.pendingReplyTo !== 'manual') return;
  if (!isGroup && !latest) return;

  if (style === 'seen') {
    if (latest) {
      latest.seen = true;
      latest.replied = true;
      gameState.whatsappState.seenMessages = gameState.whatsappState.seenMessages || [];
      gameState.whatsappState.seenMessages.push(latest.id);
    }
    if (isGroup) {
      thread.pendingReplyTo = null;
      const senderNpcId = latest ? resolveNpcId(latest.sender) : '';
      if (latest && typeof applyWhatsAppConsequences === 'function') {
        latest.impactNote = applyWhatsAppConsequences({
          stats: { social: -1 },
          affinity: senderNpcId ? -1 : 0,
          customTag: '⚠️ Dejaste el grupo en visto'
        }, senderNpcId);
        latest.impactWarn = true;
      }
      if (latest && socialHash(`promo-seen:${latest.id}`) % 100 < 55) {
        const silentSender = getSocialNpcName(['gonza', 'cami', 'lucas', 'marcos'][socialHash(`promo-seen-who:${latest.id}`) % 4]);
        const silentText = pickBankVariant(WHATSAPP_GROUP_SILENT_FOLLOWUP, `promo-seen-text:${latest.id}`, thread);
        appendWhatsAppMessage(thread, {
          sender: silentSender,
          text: silentText,
          replyTo: latest.id,
          family: latest.family || 'social'
        });
        registerUsedReply(silentText);
      }
      saveGame();
      syncWhatsAppLiveView('group', 'promo', true);
      if (isWhatsAppConversationOpen('group', 'promo')) startGroupLiveDrip();
    } else {
      if (latest && typeof applyWhatsAppConsequences === 'function') {
        latest.impactNote = applyWhatsAppConsequences({
          affinity: -2,
          trust: -2,
          customTag: '⚠️ Visto sin respuesta'
        }, active.id);
        latest.impactWarn = true;
      }
      thread.storyChatDay = null;
      thread.lastSeenDay = gameState.day;
      saveGame();
      syncWhatsAppLiveView('private', active.id, true);
    }
    return;
  }

  const choices = getWhatsAppReplyChoices(active.id, thread, isGroup);
  const choice = choices.find(item => item.style === style);
  if (!choice) return;
  if (latest) latest.replied = true;

  let replyImpactNote = '';
  if (thread.storyChatDay && active.id === 'cami') {
    const storyDay = thread.storyChatDay;
    const option = getCamiStoryOption(storyDay, style);
    if (option) option.effect(gameState);
    replyImpactNote = style === 'sincere'
      ? '+Confianza · +Química con Cami'
      : (style === 'humor' ? '+Social · +Afinidad con Cami' : (style === 'mysterious' ? '+Estilo · +Intriga' : '+Constancia'));
    const replyMessage = appendWhatsAppMessage(thread, {
      sender: 'Vos (Fede)',
      text: choice.text,
      me: true,
      readByNpc: true,
      replyStyle: style,
      replyTo: latest?.id || '',
      impactNote: replyImpactNote,
      family: latest?.family || 'social'
    });
    thread.lastReplyText = choice.text;
    thread.turnCount = (thread.turnCount || 0) + 1;
    waOutgoingSound();
    thread.storyChatDay = null;
    checkAndApplyMilestones();
    saveGame();
    syncWhatsAppLiveView('private', 'cami', true);
    activeWhatsAppTyping = { kind: 'private', id: 'cami' };
    syncWhatsAppLiveView('private', 'cami', true);
    setTimeout(() => {
      activeWhatsAppTyping = null;
      (option?.replies || []).forEach(message => appendWhatsAppMessage(thread, { ...message, replyTo: replyMessage.id }, 'cami'));
      waIncomingSound();
      saveGame();
      syncWhatsAppLiveView('private', 'cami', true);
    }, 620);
    return;
  }

  if (isGroup) {
    const targetNpc = latest ? (resolveNpcId(latest.reactBy || latest.sender) || '') : '';
    const threadId = latest?.threadId || gameState.whatsappState.currentThreadId || '';
    let groupSpec = {};
    if (style === 'sincere') {
      groupSpec = { stats: { social: 3, confianza: 2 }, affinity: 2 };
    } else if (style === 'humor') {
      groupSpec = { stats: { social: 4 }, affinity: 2 };
    } else if (style === 'curt') {
      groupSpec = { stats: { social: 1, constancia: 1 } };
    } else {
      groupSpec = { stats: { estilo: 2, social: 2 } };
    }
    if (threadId === 'g1-planilla') {
      groupSpec.flags = { ...(groupSpec.flags || {}), confirmedAsadoInGroup: true };
      groupSpec.affinity = (groupSpec.affinity || 0) + 2;
    } else if (threadId === 'g1-gym') {
      groupSpec.boost = { key: 'gymPower', val: true, tag: '🏋️ Bono Gym activo' };
    } else if (threadId === 'g2-local') {
      groupSpec.npcId = 'barbero';
      groupSpec.affinity = 3;
    } else if (['g1-musica', 'g2-bebida', 'g3-logistica', 'g3-sorpresas'].includes(threadId)) {
      groupSpec.flags = { ...(groupSpec.flags || {}), preparedDay30Moment: true };
      groupSpec.affinity = (groupSpec.affinity || 0) + 1;
    }
    replyImpactNote = typeof applyWhatsAppConsequences === 'function'
      ? applyWhatsAppConsequences(groupSpec, targetNpc)
      : '';
  }

  const replyMessage = appendWhatsAppMessage(thread, {
    sender: 'Vos (Fede)',
    text: choice.text,
    me: true,
    readByNpc: true,
    replyStyle: style,
    replyTo: latest?.id || '',
    impactNote: replyImpactNote,
    family: latest?.family || 'social'
  });
  thread.lastReplyText = choice.text;
  thread.turnCount = (thread.turnCount || 0) + 1;
  waOutgoingSound();

  if (isGroup) {
    thread.pendingReplyTo = null;
    gameState.promoGroupReplies[gameState.day] = { text: choice.text, replyTo: latest?.id || '', style };
    if (latest) latest.replyToText = choice.text;
    registerUsedReply(choice.text);
    if (latest && latest.reactions) {
      const reactName = latest.reactBy || latest.sender;
      const reactionText = latest.reactions[style] || latest.reactions.sincere;
      appendWhatsAppMessage(thread, {
        sender: reactName,
        text: reactionText,
        replyTo: replyMessage.id,
        replyToText: choice.text,
        replyStyle: style,
        family: 'social'
      });
      registerUsedReply(reactionText);
      waIncomingSound();
    } else {
      const replierId = getGroupReplierId(latest, choice.text);
      const sender = getSocialNpcName(replierId);
      const reactionBank = WHATSAPP_GROUP_REACTION_BANK[replierId] || WHATSAPP_GROUP_REACTION_BANK.lucas;
      const responseText = pickBankVariant(reactionBank[style] || reactionBank.sincere, `${replyMessage.id}:${replierId}:${style}`, thread);
      registerUsedReply(responseText);
      thread.lastReactionText = responseText;
      const reaction = appendWhatsAppMessage(thread, {
        sender,
        text: responseText,
        replyTo: replyMessage.id,
        replyToText: choice.text,
        replyStyle: style,
        family: latest?.family || 'social'
      });
      if (socialHash(`${replyMessage.id}:group-followon`) % 100 < 52) {
        const followIds = ['gonza', 'cami', 'lucas', 'marcos', 'barbero'].filter(id => id !== replierId);
        const followId = followIds[socialHash(`${replyMessage.id}:follow`) % followIds.length];
        const followBank = WHATSAPP_GROUP_FOLLOWON_BANK[followId] || WHATSAPP_GROUP_FOLLOWON_BANK.lucas;
        const followText = pickBankVariant(followBank, `${replyMessage.id}:followtext:${followId}`, thread).replace(/\{name\}/g, sender);
        registerUsedReply(followText);
        appendWhatsAppMessage(thread, {
          sender: getSocialNpcName(followId),
          text: followText,
          replyTo: reaction.id,
          family: latest?.family || 'social'
        });
      }
      waIncomingSound();
    }
    groupDisplayCount = gameState.whatsappState.groupChat.messages.length;
    gameState.whatsappState.lastSeenGroupMessageId = gameState.whatsappState.groupChat.messages[groupDisplayCount - 1]?.id || '';
    saveGame();
    syncWhatsAppLiveView('group', 'promo', true);
    if (isWhatsAppConversationOpen('group', 'promo')) startGroupLiveDrip();
  }
}

let liveChatTimer = null;
let groupDisplayCount = -1;

function getGroupThreads() {
  return typeof WHATSAPP_GROUP_THREADS === 'undefined' ? [] : WHATSAPP_GROUP_THREADS;
}

function pickGroupThread(day) {
  const state = gameState.whatsappState;
  const stage = day <= 10 ? 1 : (day <= 20 ? 2 : 3);
  let candidates = getGroupThreads().filter(t => t.stage === stage);
  if (!candidates.length) candidates = getGroupThreads();
  const fresh = candidates.filter(t => !state.usedGroupThreads.includes(t.id));
  const pool = fresh.length ? fresh : candidates;
  if (!pool.length) return null;
  return pool[socialHash(`thread:${day}:${pool.length}:${state.usedGroupThreads.length}`) % pool.length];
}

function startGroupThread(thread, day) {
  const state = gameState.whatsappState;
  state.currentThreadId = thread.id;
  state.threadDay = day;
  state.threadMessageIndex = 0;
  if (!state.usedGroupThreads.includes(thread.id)) state.usedGroupThreads.push(thread.id);
}

function getCurrentGroupThread() {
  const state = gameState.whatsappState;
  if (!state.currentThreadId) return null;
  return getGroupThreads().find(t => t.id === state.currentThreadId) || null;
}

function registerUsedReply(text) {
  const state = gameState.whatsappState;
  if (!text) return;
  if (!Array.isArray(state.usedReplies)) state.usedReplies = [];
  if (!state.usedReplies.includes(text)) state.usedReplies.push(text);
  if (state.usedReplies.length > 500) state.usedReplies.splice(0, state.usedReplies.length - 500);
}

function isReplyUsed(text) {
  return Array.isArray(gameState.whatsappState.usedReplies) && gameState.whatsappState.usedReplies.includes(text);
}

function pickFreshBankText(bank, key) {
  const list = Array.isArray(bank) ? bank : [bank];
  if (!list.length) return '';
  const fresh = list.filter(t => !isReplyUsed(t));
  const pool = fresh.length ? fresh : list;
  return pool[socialHash(key) % pool.length];
}

function lastGroupMessageMinute() {
  const messages = gameState.whatsappState.groupChat.messages;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (Number.isFinite(messages[i].timestampMinutes)) return messages[i].timestampMinutes;
  }
  return -60;
}

function pickTakeoverMember(excludeName, key) {
  const members = ['gonza', 'cami', 'lucas', 'marcos', 'barbero', 'coach'];
  const pool = members.filter(id => getSocialNpcName(id) !== excludeName);
  const chosenId = pool[socialHash(key) % pool.length] || 'lucas';
  return { id: chosenId, name: getSocialNpcName(chosenId) };
}

function deliverGroupMessage(thread, message, opts = {}) {
  const state = gameState.whatsappState;
  const minute = Math.max(getClockMinutes(), lastGroupMessageMinute() + 1);
  const entry = appendWhatsAppMessage(state.groupChat, {
    sender: message.sender,
    text: message.text,
    family: 'social',
    requiresReply: !!message.requiresReply,
    threadId: thread.id,
    threadIndex: state.threadMessageIndex,
    options: message.requiresReply ? message.options : null,
    reactions: message.requiresReply ? message.reactions : null,
    reactBy: message.reactBy || message.sender,
    leaves: !!message.leaves,
    timestampMinutes: minute,
    day: gameState.day
  });
  state.threadMessageIndex += 1;
  if (!opts.silent) waIncomingSound();
  if (!isWhatsAppConversationOpen('group', 'promo') || opts.background) {
    state.unreadMessages.promo = (state.unreadMessages.promo || 0) + 1;
    if (!opts.silent || opts.background) {
      pushPhoneNotification({
        app: 'wa',
        kind: 'group',
        id: 'promo',
        npcId: resolveNpcId(message.sender),
        senderName: message.sender,
        icon: '👥',
        title: 'Grupo de la Promo 2016',
        body: `${message.sender}: ${message.text}`,
        time: entry.time
      });
    }
    if (typeof updateHUD === 'function') updateHUD();
  }
  return entry;
}

function groupTakeoverAfter(entry) {
  const state = gameState.whatsappState;
  const replier = pickTakeoverMember(entry.sender, `${entry.id}:takeover`);
  const bank = WHATSAPP_GROUP_TAKEOVER_BANK[replier.id] || WHATSAPP_GROUP_TAKEOVER_BANK.lucas;
  const text = pickFreshBankText(bank, `${entry.id}:takeovertext:${replier.id}`);
  const minute = Math.max(getClockMinutes(), lastGroupMessageMinute() + 1);
  const takeoverEntry = appendWhatsAppMessage(state.groupChat, {
    sender: replier.name,
    text,
    family: 'social',
    replyTo: entry.id,
    timestampMinutes: minute,
    day: gameState.day
  });
  registerUsedReply(text);
  entry.replied = true;
  entry.seen = true;
  entry.skippedByGroup = true;
  if (!isWhatsAppConversationOpen('group', 'promo')) {
    state.unreadMessages.promo = (state.unreadMessages.promo || 0) + 1;
    pushPhoneNotification({
      app: 'wa',
      kind: 'group',
      id: 'promo',
      npcId: replier.id,
      senderName: replier.name,
      icon: '👥',
      title: 'Grupo de la Promo 2016',
      body: `${replier.name}: ${text}`,
      time: takeoverEntry.time
    });
    if (typeof updateHUD === 'function') updateHUD();
  }
  waIncomingSound();
}

function pumpGroupThread() {
  const state = gameState.whatsappState;
  ensureSocialState();
  const thread = getCurrentGroupThread();
  if (!thread) return;
  if (isWhatsAppConversationOpen('group', 'promo')) return;
  if (state.threadMessageIndex >= thread.messages.length) return;
  if (getClockMinutes() - lastGroupMessageMinute() < 3) return;
  const next = thread.messages[state.threadMessageIndex];
  const entry = deliverGroupMessage(thread, next, { background: true, silent: true });
  if (next.requiresReply) groupTakeoverAfter(entry);
  saveGame();
}

function clearLiveChatTimer() {
  if (liveChatTimer) {
    clearTimeout(liveChatTimer);
    liveChatTimer = null;
  }
}

function syncGroupDisplayCount() {
  if (groupDisplayCount >= 0) return;
  const state = gameState.whatsappState;
  const messages = state.groupChat.messages;
  const idx = messages.findIndex(m => m.id === state.lastSeenGroupMessageId);
  groupDisplayCount = idx >= 0 ? idx + 1 : messages.length;
}

function startGroupLiveDrip() {
  clearLiveChatTimer();
  dripStepGroup();
}

function dripStepGroup() {
  const state = gameState.whatsappState;
  if (!isWhatsAppConversationOpen('group', 'promo')) {
    liveChatTimer = null;
    return;
  }
  syncGroupDisplayCount();
  const total = state.groupChat.messages.length;
  if (groupDisplayCount < total) {
    liveChatTimer = setTimeout(() => {
      if (!isWhatsAppConversationOpen('group', 'promo')) { liveChatTimer = null; return; }
      groupDisplayCount += 1;
      const shown = state.groupChat.messages[groupDisplayCount - 1];
      if (shown) {
        state.unreadMessages.promo = Math.max(0, (state.unreadMessages.promo || 0) - 1);
        state.lastSeenGroupMessageId = shown.id;
      }
      syncWhatsAppLiveView('group', 'promo', true);
      startGroupLiveDrip();
    }, 480 + socialHash(`drip:${groupDisplayCount}`) % 260);
    return;
  }
  const thread = getCurrentGroupThread();
  if (!thread || state.threadMessageIndex >= thread.messages.length) {
    liveChatTimer = null;
    return;
  }
  const next = thread.messages[state.threadMessageIndex];
  const fedeAway = (state.fedeAwayDay || 0) === gameState.day;
  liveChatTimer = setTimeout(() => {
    if (!isWhatsAppConversationOpen('group', 'promo')) { liveChatTimer = null; return; }
    const entry = deliverGroupMessage(thread, next);
    if (next.requiresReply && fedeAway) groupTakeoverAfter(entry);
    groupDisplayCount = state.groupChat.messages.length;
    state.lastSeenGroupMessageId = state.groupChat.messages[state.groupChat.messages.length - 1].id;
    state.unreadMessages.promo = 0;
    if (typeof clearPhoneNotification === 'function') clearPhoneNotification('wa', 'group', 'promo');
    syncWhatsAppLiveView('group', 'promo', true);
    if (!next.requiresReply || fedeAway) {
      startGroupLiveDrip();
    } else {
      liveChatTimer = null;
    }
    saveGame();
  }, 560 + socialHash(`live:${thread.id}:${state.threadMessageIndex}`) % 340);
}

function scrollSocialChatLog(instant = false) {
  const log = document.getElementById('social-chat-log');
  if (!log) return;
  if (instant) {
    log.scrollTop = log.scrollHeight;
  } else {
    requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
  }
}

function getGroupPresence(thread) {
  if (!thread) return '';
  const delivered = gameState.whatsappState.groupChat.messages.filter(m => m.threadId === thread.id);
  const left = new Set(delivered.filter(m => m.leaves).map(m => m.sender));
  const involved = [];
  thread.messages.forEach(m => {
    if (!involved.includes(m.sender) && !left.has(m.sender)) involved.push(m.sender);
  });
  const shown = involved.slice(0, 4);
  const extra = involved.length - shown.length;
  const label = shown.join(', ');
  return extra > 0 ? `${label} y ${extra} más` : label;
}

function skipGroupTurn() {
  const state = gameState.whatsappState;
  const pending = getWhatsAppPendingMessage(state.groupChat, true);
  clearLiveChatTimer();
  if (pending && pending.requiresReply && !pending.replied && pending.options) {
    groupTakeoverAfter(pending);
  }
  groupDisplayCount = state.groupChat.messages.length;
  saveGame();
  syncWhatsAppLiveView('group', 'promo', true);
  startGroupLiveDrip();
}

function farewellGroup() {
  const state = gameState.whatsappState;
  const pending = getWhatsAppPendingMessage(state.groupChat, true);
  clearLiveChatTimer();
  const text = pickFreshBankText(WHATSAPP_FEDE_FAREWELL_BANK, `fede-farewell:${gameState.day}:${state.usedReplies.length}`);
  appendWhatsAppMessage(state.groupChat, {
    sender: 'Vos (Fede)', text, me: true, readByNpc: true, family: 'social',
    timestampMinutes: Math.max(getClockMinutes(), lastGroupMessageMinute() + 1)
  });
  registerUsedReply(text);
  state.fedeAwayDay = gameState.day;
  state.groupChat.pendingReplyTo = null;
  if (pending && pending.requiresReply && !pending.replied && pending.options) {
    groupTakeoverAfter(pending);
  }
  groupDisplayCount = state.groupChat.messages.length;
  state.lastSeenGroupMessageId = state.groupChat.messages[state.groupChat.messages.length - 1].id;
  waOutgoingSound();
  saveGame();
  syncWhatsAppLiveView('group', 'promo', true);
  startGroupLiveDrip();
}

function returnToGroup() {
  const state = gameState.whatsappState;
  const text = pickFreshBankText(WHATSAPP_FEDE_RETURN_BANK, `fede-return:${gameState.day}:${state.usedReplies.length}`);
  appendWhatsAppMessage(state.groupChat, {
    sender: 'Vos (Fede)', text, me: true, readByNpc: true, family: 'social',
    timestampMinutes: Math.max(getClockMinutes(), lastGroupMessageMinute() + 1)
  });
  registerUsedReply(text);
  state.fedeAwayDay = 0;
  groupDisplayCount = state.groupChat.messages.length;
  waOutgoingSound();
  saveGame();
  syncWhatsAppLiveView('group', 'promo', true);
  startGroupLiveDrip();
}

function processSocialBackground() {
  ensureSocialState();
  startPendingPrivateLiveArcs();
  deliverPrivateNudges();
  const state = gameState.whatsappState;
  const group = state.groupChat;
  const firstDay = Math.max(1, (group.lastProcessedDay || 0) + 1);
  let pastGroupAdded = 0;
  let lastPastGroupMsg = null;
  for (let day = firstDay; day <= gameState.day; day++) {
    const thread = pickGroupThread(day);
    if (thread) {
      startGroupThread(thread, day);
      if (day < gameState.day) {
        const pastStartMinute = (9 + socialHash(`promo-hora:${day}`) % 10) * 60 + socialHash(`promo-min:${day}`) % 50;
        const gap = 2 + socialHash(`promo-gap:${day}`) % 3;
        thread.messages.forEach((item, index) => {
          const minute = pastStartMinute + index * gap;
          const entry = appendWhatsAppMessage(group, {
            sender: item.sender,
            text: item.text,
            family: 'social',
            requiresReply: !!item.requiresReply,
            threadId: thread.id,
            threadIndex: index,
            options: item.requiresReply ? item.options : null,
            reactions: item.requiresReply ? item.reactions : null,
            reactBy: item.reactBy || item.sender,
            leaves: !!item.leaves,
            day,
            timestampMinutes: minute
          });
          lastPastGroupMsg = entry;
          if (item.requiresReply) {
            const replier = pickTakeoverMember(item.sender, `${entry.id}:past-takeover`);
            const bank = WHATSAPP_GROUP_TAKEOVER_BANK[replier.id] || WHATSAPP_GROUP_TAKEOVER_BANK.lucas;
            const text = pickFreshBankText(bank, `${entry.id}:past-takeover-text`);
            lastPastGroupMsg = appendWhatsAppMessage(group, {
              sender: replier.name,
              text,
              family: 'social',
              replyTo: entry.id,
              day,
              timestampMinutes: minute + 1
            });
            entry.replied = true;
            entry.seen = true;
            registerUsedReply(text);
          }
          if (!isWhatsAppConversationOpen('group', 'promo')) {
            state.unreadMessages.promo = (state.unreadMessages.promo || 0) + 1;
            pastGroupAdded += 1;
          }
        });
        state.currentThreadId = '';
      }
    }
    state.processedDays[day] = true;
    group.lastProcessedDay = day;
  }
  if (pastGroupAdded > 0 && lastPastGroupMsg && !isWhatsAppConversationOpen('group', 'promo')) {
    pushPhoneNotification({
      app: 'wa',
      kind: 'group',
      id: 'promo',
      npcId: resolveNpcId(lastPastGroupMsg.sender),
      senderName: lastPastGroupMsg.sender,
      icon: '👥',
      title: 'Grupo de la Promo 2016',
      body: `${lastPastGroupMsg.sender}: ${lastPastGroupMsg.text}`,
      time: lastPastGroupMsg.time,
      countDelta: pastGroupAdded
    });
    if (typeof updateHUD === 'function') updateHUD();
  }

  (gameState.socialPosts || []).forEach((post, index) => {
    const postId = `fede-${post.day}-${index}`;
    if (state.processedSocialPostIds.includes(postId) || post.day >= gameState.day) return;
    state.processedSocialPostIds.push(postId);
    if (socialHash(`${postId}:reaction`) % 100 >= 68) return;
    const npcIds = ['cami', 'gonza', 'lucas'];
    const npcId = npcIds[socialHash(`${postId}:who`) % npcIds.length];
    if (getPrivateLive(npcId)) return;
    const arc = findPrivateLiveArcFor(npcId);
    if (arc) {
      beginPrivateLiveArc(npcId, arc.id, { initiatedBy: 'npc', awaitingOpen: true, silent: true });
    }
  });

  group.messages = group.messages.slice(-500);
}

function closeWhatsAppThread() {
  if (activeWhatsAppConversation.kind === 'inbox') return;
  clearLiveChatTimer();
  if (activeWhatsAppConversation.kind === 'group') {
    gameState.whatsappState.groupChat.pendingReplyTo = null;
    activeWhatsAppConversation = { kind: 'inbox', id: '' };
    saveGame();
    if (typeof updateHUD === 'function') updateHUD();
    renderPhoneApp('whatsapp');
    return;
  }
  const npcId = activeWhatsAppConversation.id;
  if (getPrivateLive(npcId)) {
    clearPrivateDripTimers(npcId);
  }
  if (gameState.whatsappState.privateClosedCooldown?.[npcId]) {
    gameState.whatsappState.privateClosedCooldown[npcId].awaitingFedeBye = false;
  }
  activeWhatsAppConversation = { kind: 'inbox', id: '' };
  saveGame();
  if (typeof updateHUD === 'function') updateHUD();
  renderPhoneApp('whatsapp');
}

function selectWhatsAppGroupPrompt(messageId) {
  const group = gameState.whatsappState.groupChat;
  group.pendingReplyTo = messageId;
  activeWhatsAppConversation = { kind: 'group', id: 'promo' };
  syncWhatsAppLiveView('group', 'promo', true);
}

function replyToPromoGroup(mode) {
  const styles = { confident: 'sincere', humor: 'humor', quiet: 'seen' };
  if (!isWorldExplorationAllowed()) {
    showInlineToast('El grupo está disponible durante el tiempo libre.');
    return;
  }
  activeWhatsAppConversation = { kind: 'group', id: 'promo' };
  if (!gameState.whatsappState.groupChat.messages.length) processSocialBackground();
  selectWhatsAppGroupPrompt('manual');
  if (styles[mode]) replyWhatsApp(styles[mode]);
}

function renderWhatsAppApp() {
  ensureSocialState();
  processSocialBackground();
  const content = activeWhatsAppConversation.kind === 'inbox'
    ? renderWhatsAppInbox()
    : renderWhatsAppThread(activeWhatsAppConversation.kind, activeWhatsAppConversation.id);
  saveGame();
  if (typeof updateHUD === 'function') updateHUD();
  return content;
}