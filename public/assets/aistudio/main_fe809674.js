function resetGameDirect() {
  AudioFX.click();
  localStorage.removeItem(SAVE_KEY);
  for (const k of LEGACY_KEYS) localStorage.removeItem(k);
  gameState = createDefaultState();
  saveGame();
  document.querySelectorAll('.overlay-screen').forEach(el => el.classList.remove('active'));
  renderGame();
  playDay1IntroSequence();
  if (typeof flushPendingPhoneNotifications === 'function') {
    setTimeout(() => flushPendingPhoneNotifications(), 1200);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('title-fede-preview').innerHTML = renderFedeSVG(INITIAL_APPEARANCE, 'idle', INITIAL_PHYSIQUE);

  const debugSlot = document.getElementById('debug-tools-slot');
  if (DEBUG_MODE && debugSlot) {
    debugSlot.innerHTML = `<button class="main-btn btn-secondary" onclick="closeModal('menu-modal'); checkAndTriggerContextualEvent();">⚡ EVENTO CONTEXTUAL AHORA</button>`;
  }

  const hasSave = loadGame();
  const continueBtn = document.getElementById('btn-continue-save');
  if (hasSave && (gameState.day > 1 || gameState.phase !== 'INTRO' || gameState.seenCinematics.day1)) {
    continueBtn.style.display = 'block';
    continueBtn.textContent = `↻ CONTINUAR (DÍA ${gameState.day}/30 • ${gameState.glowUp}%)`;
  }

  document.getElementById('btn-start-new').onclick = () => {
    if (hasSave) {
      openResetConfirmModal();
      return;
    }
    AudioFX.click();
    gameState = createDefaultState();
    saveGame();
    document.getElementById('title-screen').classList.remove('active');
    renderGame();
    playDay1IntroSequence();
    if (typeof flushPendingPhoneNotifications === 'function') {
      setTimeout(() => flushPendingPhoneNotifications(), 1200);
    }
  };

  continueBtn.onclick = () => {
    AudioFX.click();
    document.getElementById('title-screen').classList.remove('active');
    renderGame();
    if (typeof flushPendingPhoneNotifications === 'function') {
      setTimeout(() => flushPendingPhoneNotifications(), 500);
    }
  };

  document.getElementById('btn-open-world').onclick = () => openWorldModal('places');
  document.getElementById('btn-open-phone').onclick = openPhone;
  document.getElementById('btn-open-wardrobe').onclick = openWardrobeModal;
  document.getElementById('btn-open-stats').onclick = openStatsModal;
  document.getElementById('btn-open-menu').onclick = () => {
    AudioFX.click();
    document.getElementById('menu-modal').classList.add('active');
  };
});

/* ============================================================================
   CICLO DE VIDA MÓVIL Y BOTÓN ATRÁS DE ANDROID (CAPACITOR / CORDOVA)
   ============================================================================ */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    if (typeof saveGame === 'function' && typeof gameState !== 'undefined') saveGame();
    if (typeof AudioFX !== 'undefined' && AudioFX.suspend) AudioFX.suspend();
  } else {
    if (typeof AudioFX !== 'undefined' && AudioFX.resume) AudioFX.resume();
  }
});

function handleAndroidBackButton() {
  if (document.getElementById('confirm-reset-modal')?.classList.contains('active')) {
    closeModal('confirm-reset-modal');
    return true;
  }
  if (document.getElementById('minigame-modal')?.classList.contains('active')) {
    closeMinigame();
    return true;
  }
  if (document.getElementById('phone-modal')?.classList.contains('active')) {
    closePhone();
    return true;
  }
  const closableModals = ['world-modal', 'wardrobe-modal', 'stats-modal', 'menu-modal'];
  for (const id of closableModals) {
    if (document.getElementById(id)?.classList.contains('active')) {
      closeModal(id);
      return true;
    }
  }
  return false;
}

// Soporte automático para Cordova
document.addEventListener('backbutton', (e) => {
  if (handleAndroidBackButton()) {
    e.preventDefault();
  }
}, false);

// Soporte automático para Capacitor (@capacitor/app)
window.addEventListener('DOMContentLoaded', () => {
  const capApp = window.Capacitor?.Plugins?.App;
  if (capApp && typeof capApp.addListener === 'function') {
    capApp.addListener('backButton', ({ canGoBack }) => {
      if (handleAndroidBackButton()) return;
      if (!canGoBack && typeof capApp.minimizeApp === 'function') {
        capApp.minimizeApp();
      }
    });
  }
});