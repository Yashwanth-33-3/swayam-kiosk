(function (global) {
  'use strict';

  const { ORIGIN_STATION, STATIONS, TOP_DESTINATIONS, LANG_META, PROMPTS } = global.SWAYAM_DATA;
  const NLP = global.SWAYAM_NLP;
  const QR = global.SWAYAM_QR;
  const AudioEngine = global.SwayamAudioEngine;

  // DOM Elements
  const el = {
    clockTime: document.getElementById('clockTime'),
    clockDate: document.getElementById('clockDate'),
    noiseToggle: document.getElementById('noiseToggle'),
    langOverride: document.getElementById('langOverride'),
    simulatorPills: document.getElementById('simulatorPills'),
    stepPills: Array.from(document.querySelectorAll('.step-pill')),

    audioStatePill: document.getElementById('audioStatePill'),
    audioStateText: document.getElementById('audioStateText'),
    langLockBadge: document.getElementById('langLockBadge'),
    ttsRateBadge: document.getElementById('ttsRateBadge'),
    noiseWarnBadge: document.getElementById('noiseWarnBadge'),
    waveformCanvas: document.getElementById('waveformCanvas'),

    kioskSaysPrimary: document.getElementById('kioskSaysPrimary'),
    kioskSaysSubtitle: document.getElementById('kioskSaysSubtitle'),
    youSaidText: document.getElementById('youSaidText'),

    destBox: document.getElementById('destBox'),
    summaryDestCode: document.getElementById('summaryDestCode'),
    summaryDestName: document.getElementById('summaryDestName'),
    summaryTrain: document.getElementById('summaryTrain'),
    summaryPlatform: document.getElementById('summaryPlatform'),
    summaryCount: document.getElementById('summaryCount'),
    summaryFare: document.getElementById('summaryFare'),

    panelAssist: document.getElementById('panelAssist'),
    assistHeading: document.getElementById('assistHeading'),
    assistHint: document.getElementById('assistHint'),
    assistList: document.getElementById('assistList'),

    panelPayment: document.getElementById('panelPayment'),
    paymentDuePill: document.getElementById('paymentDuePill'),
    upiQrContainer: document.getElementById('upiQrContainer'),
    paymentAmountText: document.getElementById('paymentAmountText'),
    payUpiBtn: document.getElementById('payUpiBtn'),
    payCashBtn: document.getElementById('payCashBtn'),
    payCashBtnLabel: document.getElementById('payCashBtnLabel'),

    panelTicket: document.getElementById('panelTicket'),
    utsTicketNo: document.getElementById('utsTicketNo'),
    utsDestCode: document.getElementById('utsDestCode'),
    utsDestName: document.getElementById('utsDestName'),
    utsTrain: document.getElementById('utsTrain'),
    utsPlatform: document.getElementById('utsPlatform'),
    utsAdults: document.getElementById('utsAdults'),
    utsFarePaid: document.getElementById('utsFarePaid'),
    utsPayMode: document.getElementById('utsPayMode'),
    utsChange: document.getElementById('utsChange'),
    utsTicketQr: document.getElementById('utsTicketQr'),
    utsBarcode: document.getElementById('utsBarcode'),
    utsTimestamp: document.getElementById('utsTimestamp'),
    resetSeconds: document.getElementById('resetSeconds'),
    resetProgressBar: document.getElementById('resetProgressBar'),
    resetNowBtn: document.getElementById('resetNowBtn'),

    btnMic: document.getElementById('btnMic'),
    btnMicLabel: document.getElementById('btnMicLabel'),
    btnMicSub: document.getElementById('btnMicSub'),
    btnYes: document.getElementById('btnYes'),
    btnNo: document.getElementById('btnNo'),

    btnTerminate: document.getElementById('btnTerminate'),
    fallbackExitModal: document.getElementById('fallbackExitModal'),
    fallbackSpeakNowBtn: document.getElementById('fallbackSpeakNowBtn'),
    fallbackCountdownText: document.getElementById('fallbackCountdownText'),
    terminateConfirmModal: document.getElementById('terminateConfirmModal'),
    terminatedOverlay: document.getElementById('terminatedOverlay'),
    terminateProgressBar: document.getElementById('terminateProgressBar'),
    terminateCountdownSeconds: document.getElementById('terminateCountdownSeconds'),
    terminateReturnNowBtn: document.getElementById('terminateReturnNowBtn'),

    demoSidePanel: document.getElementById('demoSidePanel'),
    demoToggleBtn: document.getElementById('demoToggleBtn'),
    demoToggleIcon: document.getElementById('demoToggleIcon')
  };

  // Kiosk State Machine
  const state = {
    step: 'IDLE', // IDLE | LANGUAGE_LOCK | INTENT_CAPTURE | AWAITING_COUNT | TRAIN_SELECTION | CONFIRMATION | REPAIR_MENU | GUIDED_FALLBACK | FALLBACK_MODAL | PAYMENT | TICKET_ISSUED | TERMINATE_CONFIRM | SESSION_TERMINATED
    stepBeforeTerminate: null,
    langOverride: 'auto',
    lockedLang: null, // 'en' | 'te' | 'hi' | 'ta' | null
    destination: null,
    train: null,
    ticketCount: null,
    nextTrainIntent: false,
    simulateNoise: false,
    consecutiveFailures: 0,
    guidedIndex: 0,
    ttsRate: 1.0,
    resetInterval: null,
    resetRemaining: 10,
    fallbackTimer: null,
    fallbackInterval: null,
    terminateInterval: null
  };

  const audio = new AudioEngine(el.waveformCanvas, handleAudioStateChange);

  function getActiveLang() {
    if (state.langOverride !== 'auto') return state.langOverride;
    return state.lockedLang || 'en';
  }

  function getBcp47ForRecognition() {
    const lang = getActiveLang();
    if (!state.lockedLang && state.langOverride === 'auto') return 'en-IN';
    return (LANG_META[lang] && LANG_META[lang].bcp47) || 'en-IN';
  }

  function handleAudioStateChange(audioState) {
    el.audioStateText.textContent = audioState;
    el.audioStatePill.className = 'status-pill status-' + audioState.toLowerCase();

    const isListening = audioState === 'LISTENING';
    el.btnMic.classList.toggle('mic-active', isListening);
    el.btnMic.setAttribute('aria-pressed', String(isListening));
    el.btnMicLabel.textContent = isListening ? 'LISTENING...' : 'MIC ON / OFF';
    el.btnMicSub.textContent = isListening ? 'Tap to Pause Mic' : 'Tap to Speak';
  }

  // Live Clock
  function updateClock() {
    const now = new Date();
    el.clockTime.textContent = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).toUpperCase();
    el.clockDate.textContent = now.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short'
    }).toUpperCase();
  }
  updateClock();
  setInterval(updateClock, 1000);

  // Prompt Rendering + Speech
  function deliverPrompt(promptObj, listenAfter) {
    el.kioskSaysPrimary.textContent = promptObj.primary;
    el.kioskSaysSubtitle.textContent = promptObj.subtitle || '';
    audio.setTtsRate(state.ttsRate);
    el.ttsRateBadge.classList.toggle('hidden', state.ttsRate >= 1.0);

    audio.speak(promptObj, () => {
      if (
        listenAfter &&
        state.step !== 'IDLE' &&
        state.step !== 'PAYMENT' &&
        state.step !== 'TICKET_ISSUED' &&
        state.step !== 'FALLBACK_MODAL' &&
        state.step !== 'SESSION_TERMINATED'
      ) {
        beginListening();
      }
    });
  }

  function beginListening() {
    audio.startRecognition(getBcp47ForRecognition(), {
      onInterim: (text) => {
        el.youSaidText.textContent = text + ' ...';
      },
      onFinal: (text, confidence) => {
        el.youSaidText.textContent = text;
        handleVoiceInput(text, confidence);
      },
      onError: (errCode) => {
        if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
          el.youSaidText.textContent = 'Microphone permission blocked — use Demo Controls on the right.';
        } else if (errCode === 'no-speech') {
          el.youSaidText.textContent = 'No speech detected. Tap MIC or use Demo Controls.';
        }
      },
      onUnsupported: () => {
        el.youSaidText.textContent = 'Browser SpeechRecognition unavailable — use Demo Controls on the right.';
      }
    });
  }

  // UI Sync
  function getStepNumber(stepOverride) {
    const targetStep = stepOverride || (state.step === 'TERMINATE_CONFIRM' ? state.stepBeforeTerminate : state.step);
    switch (targetStep) {
      case 'IDLE':
      case 'LANGUAGE_LOCK':
      case 'SESSION_TERMINATED':
        return 1;
      case 'INTENT_CAPTURE':
      case 'AWAITING_COUNT':
      case 'GUIDED_FALLBACK':
      case 'FALLBACK_MODAL':
        return 2;
      case 'TRAIN_SELECTION':
        return 3;
      case 'CONFIRMATION':
      case 'REPAIR_MENU':
        return 4;
      case 'PAYMENT':
        return 5;
      case 'TICKET_ISSUED':
        return 6;
      default:
        return 1;
    }
  }

  function getNextCashNote(fare) {
    const notes = [10, 20, 50, 100, 200, 500, 1000, 2000];
    for (const n of notes) {
      if (n >= fare) return n;
    }
    return Math.ceil(fare / 500) * 500;
  }

  function renderUI() {
    // Step Progress Strip
    const currentNum = getStepNumber();
    el.stepPills.forEach((pill) => {
      const n = parseInt(pill.dataset.step, 10);
      pill.classList.toggle('active', n === currentNum && state.step !== 'IDLE');
      pill.classList.toggle('done', n < currentNum || (state.step === 'TICKET_ISSUED' && n <= 6));
    });

    // Language Lock Badge
    const displayLang = state.langOverride !== 'auto'
      ? state.langOverride
      : (state.lockedLang || 'auto');
    el.langLockBadge.textContent = 'LANG: ' + (LANG_META[displayLang] ? LANG_META[displayLang].label : 'AUTO');

    // Noise Badge
    el.noiseWarnBadge.classList.toggle('hidden', !state.simulateNoise);

    // Persistent Terminate Session Button (visible across Steps 1-5 active stages)
    const showTerminate =
      state.step !== 'IDLE' &&
      state.step !== 'TICKET_ISSUED' &&
      state.step !== 'TERMINATE_CONFIRM' &&
      state.step !== 'SESSION_TERMINATED';
    el.btnTerminate.classList.toggle('hidden', !showTerminate);

    // Overlays
    el.fallbackExitModal.classList.toggle('hidden', state.step !== 'FALLBACK_MODAL');
    el.terminateConfirmModal.classList.toggle('hidden', state.step !== 'TERMINATE_CONFIRM');
    el.terminatedOverlay.classList.toggle('hidden', state.step !== 'SESSION_TERMINATED');

    // Journey Summary Card
    if (state.destination) {
      el.destBox.classList.add('populated');
      el.summaryDestCode.textContent = state.destination.code;
      el.summaryDestName.textContent = state.destination.name;
    } else {
      el.destBox.classList.remove('populated');
      el.summaryDestCode.textContent = '---';
      el.summaryDestName.textContent = 'Speak Destination';
    }

    if (state.train) {
      el.summaryTrain.textContent = `${state.train.name} (${state.train.time})`;
      el.summaryPlatform.textContent = `PF ${state.train.platform}`;
    } else {
      el.summaryTrain.textContent = state.destination ? 'Select Upcoming Train' : 'Not Selected';
      el.summaryPlatform.textContent = '--';
    }

    el.summaryCount.textContent = state.ticketCount
      ? `${state.ticketCount} ${state.ticketCount === 1 ? 'Adult' : 'Adults'}`
      : '--';

    const totalFare = (state.destination && state.ticketCount)
      ? state.destination.fare * state.ticketCount
      : 0;
    el.summaryFare.textContent = `₹${totalFare}`;

    // Right Context Panel Mode
    el.panelAssist.classList.toggle('hidden', state.step === 'PAYMENT' || state.step === 'TICKET_ISSUED');
    el.panelPayment.classList.toggle('hidden', state.step !== 'PAYMENT');
    el.panelTicket.classList.toggle('hidden', state.step !== 'TICKET_ISSUED');

    if (state.step === 'PAYMENT') {
      renderPaymentPanel(totalFare);
    } else if (state.step !== 'TICKET_ISSUED') {
      renderAssistPanel();
    }
  }

  function renderAssistPanel() {
    el.assistList.innerHTML = '';

    if (state.step === 'GUIDED_FALLBACK') {
      el.assistHeading.textContent = 'GUIDED SELECTION (SLOW 0.8x)';
      el.assistHint.textContent = '[YES] SELECT • [NO] NEXT';

      TOP_DESTINATIONS.forEach((code, idx) => {
        const st = STATIONS.find((s) => s.code === code);
        if (!st) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'assist-item' + (idx === state.guidedIndex ? ' highlighted' : '');
        btn.innerHTML = `
          <div class="assist-main">
            <span class="assist-title">${idx + 1}. ${st.name} (${st.code})</span>
            <span class="assist-sub">Next: ${st.trains[0].name} • ${st.trains[0].time} • PF ${st.trains[0].platform}</span>
          </div>
          <span class="assist-badge">₹${st.fare}</span>
        `;
        btn.addEventListener('click', () => {
          state.guidedIndex = idx;
          confirmGuidedStation();
        });
        el.assistList.appendChild(btn);
      });
      return;
    }

    if (state.step === 'TRAIN_SELECTION' && state.destination) {
      el.assistHeading.textContent = `TRAINS TO ${state.destination.name.toUpperCase()}`;
      el.assistHint.textContent = 'SAY NAME OR TAP';

      state.destination.trains.forEach((tr, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'assist-item' + (idx === 0 ? ' highlighted' : '');
        btn.innerHTML = `
          <div class="assist-main">
            <span class="assist-title">${tr.name} (#${tr.number})</span>
            <span class="assist-sub">Departs ${tr.time} • Platform ${tr.platform}</span>
          </div>
          <span class="assist-badge">PF ${tr.platform}</span>
        `;
        btn.addEventListener('click', () => {
          selectTrainAndConfirm(tr);
        });
        el.assistList.appendChild(btn);
      });
      return;
    }

    if (state.step === 'REPAIR_MENU') {
      el.assistHeading.textContent = 'WHAT SHOULD WE CHANGE?';
      el.assistHint.textContent = 'SPEAK OR TAP';
      const repairs = [
        { key: 'station', title: 'Change Destination Station', sub: state.destination ? `Current: ${state.destination.name}` : 'None', badge: 'STATION' },
        { key: 'train', title: 'Change Train', sub: state.train ? `Current: ${state.train.name} (${state.train.time})` : 'None', badge: 'TRAIN' },
        { key: 'count', title: 'Change Ticket Count', sub: state.ticketCount ? `Current: ${state.ticketCount}` : 'None', badge: 'TICKETS' }
      ];
      repairs.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'assist-item';
        btn.innerHTML = `
          <div class="assist-main">
            <span class="assist-title">${item.title}</span>
            <span class="assist-sub">${item.sub}</span>
          </div>
          <span class="assist-badge">${item.badge}</span>
        `;
        btn.addEventListener('click', () => applyRepairChoice(item.key));
        el.assistList.appendChild(btn);
      });
      return;
    }

    // Default: Popular Routes preview
    el.assistHeading.textContent = 'POPULAR ROUTES FROM SECUNDERABAD';
    el.assistHint.textContent = '15 STATIONS READY';
    const previewCodes = ['BZA', 'WL', 'TPTY', 'VSKP', 'HYB'];
    previewCodes.forEach((code) => {
      const st = STATIONS.find((s) => s.code === code);
      if (!st) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'assist-item' + (state.destination && state.destination.code === st.code ? ' highlighted' : '');
      btn.innerHTML = `
        <div class="assist-main">
          <span class="assist-title">${st.name} (${st.code})</span>
          <span class="assist-sub">${st.trains[0].name} • ${st.trains[0].time} • PF ${st.trains[0].platform}</span>
        </div>
        <span class="assist-badge">₹${st.fare}</span>
      `;
      btn.addEventListener('click', () => {
        simulateUtterance(`Next ${st.name} train one ticket`);
      });
      el.assistList.appendChild(btn);
    });
  }

  function renderPaymentPanel(totalFare) {
    const nextNote = getNextCashNote(totalFare);
    el.paymentDuePill.textContent = `₹${totalFare} DUE`;
    el.paymentAmountText.textContent = `₹${totalFare}`;
    el.payCashBtnLabel.textContent = `Insert ₹${nextNote} Cash`;

    const destCode = state.destination ? state.destination.code : 'DEST';
    const upiUri = `upi://pay?pa=indianrailways@sbi&pn=SWAYAM%20UTS&am=${totalFare}&cu=INR&tn=SC-${destCode}`;
    el.upiQrContainer.innerHTML = QR.renderQrSvg(upiUri, 156);
  }

  function clearAllTimers() {
    clearResetCountdown();
    if (state.fallbackTimer) {
      clearTimeout(state.fallbackTimer);
      state.fallbackTimer = null;
    }
    if (state.fallbackInterval) {
      clearInterval(state.fallbackInterval);
      state.fallbackInterval = null;
    }
    if (state.terminateInterval) {
      clearInterval(state.terminateInterval);
      state.terminateInterval = null;
    }
  }

  // Flow Transitions
  function startSession() {
    clearAllTimers();
    audio.ensureAudioContext();
    audio.playTwoToneChime();

    state.destination = null;
    state.train = null;
    state.ticketCount = null;
    state.nextTrainIntent = false;
    state.consecutiveFailures = 0;
    state.guidedIndex = 0;
    state.ttsRate = 1.0;

    if (state.langOverride !== 'auto') {
      state.lockedLang = state.langOverride;
      state.step = 'INTENT_CAPTURE';
      renderUI();
      deliverPrompt(PROMPTS.askDestinationAndCount(state.lockedLang), true);
    } else {
      state.lockedLang = null;
      state.step = 'LANGUAGE_LOCK';
      renderUI();
      deliverPrompt(PROMPTS.trilingualGreeting(), true);
    }
  }

  function resetToIdle(clearLangOverride) {
    clearAllTimers();
    audio.stopRecognition();
    audio.stopSpeaking();

    if (clearLangOverride) {
      state.langOverride = 'auto';
      el.langOverride.value = 'auto';
    }

    state.step = 'IDLE';
    state.stepBeforeTerminate = null;
    state.lockedLang = (!clearLangOverride && state.langOverride !== 'auto') ? state.langOverride : null;
    state.destination = null;
    state.train = null;
    state.ticketCount = null;
    state.nextTrainIntent = false;
    state.consecutiveFailures = 0;
    state.guidedIndex = 0;
    state.ttsRate = 1.0;

    el.upiQrContainer.innerHTML = '';
    el.utsTicketQr.innerHTML = '';
    el.utsBarcode.innerHTML = '';
    el.youSaidText.textContent = 'Waiting for voice input...';
    el.kioskSaysPrimary.textContent = 'Press the Microphone button and speak in Telugu, Hindi, Tamil, or English.';
    el.kioskSaysSubtitle.textContent = 'Tap the blue MIC button below to start buying your unreserved ticket.';
    el.ttsRateBadge.classList.add('hidden');
    renderUI();
  }

  function requestTerminateSession() {
    if (
      state.step === 'IDLE' ||
      state.step === 'TICKET_ISSUED' ||
      state.step === 'TERMINATE_CONFIRM' ||
      state.step === 'SESSION_TERMINATED'
    ) {
      return;
    }

    state.stepBeforeTerminate = state.step === 'FALLBACK_MODAL' ? 'INTENT_CAPTURE' : state.step;
    clearAllTimers();
    audio.stopRecognition();
    audio.stopSpeaking();
    audio.playTwoToneChime();

    audio.setTtsRate(1.0);
    state.step = 'TERMINATE_CONFIRM';
    renderUI();
    deliverPrompt(PROMPTS.confirmTerminate(), true);
  }

  function cancelTerminateSession() {
    if (state.step !== 'TERMINATE_CONFIRM') return;

    audio.stopRecognition();
    audio.stopSpeaking();
    audio.playTwoToneChime();

    const restoredStep = state.stepBeforeTerminate || 'INTENT_CAPTURE';
    state.stepBeforeTerminate = null;
    state.step = restoredStep;
    audio.setTtsRate(state.ttsRate);
    renderUI();

    const lang = getActiveLang();
    if (restoredStep === 'LANGUAGE_LOCK') {
      deliverPrompt(PROMPTS.trilingualGreeting(), true);
    } else if (restoredStep === 'INTENT_CAPTURE') {
      deliverPrompt(PROMPTS.askDestinationAndCount(lang), true);
    } else if (restoredStep === 'AWAITING_COUNT' && state.destination) {
      deliverPrompt(PROMPTS.askTicketCount(lang, state.destination.name), true);
    } else if (restoredStep === 'TRAIN_SELECTION' && state.destination) {
      deliverPrompt(PROMPTS.askTrainSelection(lang, state.destination), true);
    } else if (restoredStep === 'CONFIRMATION' && state.destination && state.train && state.ticketCount) {
      deliverPrompt(PROMPTS.confirmSummary(lang, state.destination, state.train, state.ticketCount, state.destination.fare * state.ticketCount), true);
    } else if (restoredStep === 'REPAIR_MENU') {
      deliverPrompt(PROMPTS.repairPrompt(lang), true);
    } else if (restoredStep === 'GUIDED_FALLBACK') {
      speakCurrentGuidedOption();
    } else if (restoredStep === 'PAYMENT' && state.destination && state.ticketCount) {
      deliverPrompt(PROMPTS.askPayment(lang, state.destination.fare * state.ticketCount), false);
    }
  }

  function executeTerminateSession() {
    if (state.step === 'IDLE' || state.step === 'SESSION_TERMINATED') return;

    clearAllTimers();
    audio.stopRecognition();
    audio.stopSpeaking();
    audio.playTwoToneChime();

    state.stepBeforeTerminate = null;
    state.ttsRate = 1.0;
    audio.setTtsRate(1.0);
    state.step = 'SESSION_TERMINATED';
    renderUI();

    deliverPrompt(PROMPTS.sessionTerminated(), false);

    let remainingMs = 2500;
    el.terminateCountdownSeconds.textContent = '2.5';
    el.terminateProgressBar.style.width = '100%';

    state.terminateInterval = setInterval(() => {
      remainingMs -= 100;
      const clamped = Math.max(0, remainingMs);
      el.terminateCountdownSeconds.textContent = (clamped / 1000).toFixed(1);
      el.terminateProgressBar.style.width = ((clamped / 2500) * 100) + '%';
      if (remainingMs <= 0) {
        completeTerminationReset();
      }
    }, 100);
  }

  function completeTerminationReset() {
    resetToIdle(true);
  }

  function handleVoiceFailure(reasonPrompt) {
    audio.playErrorTone();
    state.consecutiveFailures += 1;

    if (state.consecutiveFailures >= 2) {
      enterGuidedFallback();
      return;
    }

    renderUI();
    deliverPrompt(reasonPrompt, true);
  }

  function enterGuidedFallback() {
    state.step = 'GUIDED_FALLBACK';
    state.guidedIndex = 0;
    state.ttsRate = 0.8; // 20% slower TTS clarity mode
    renderUI();
    speakCurrentGuidedOption();
  }

  function speakCurrentGuidedOption() {
    const code = TOP_DESTINATIONS[state.guidedIndex];
    const station = STATIONS.find((s) => s.code === code);
    const lang = getActiveLang();
    renderUI();
    deliverPrompt(PROMPTS.guidedOption(lang, station, state.guidedIndex, TOP_DESTINATIONS.length), false);
  }

  function confirmGuidedStation() {
    const code = TOP_DESTINATIONS[state.guidedIndex];
    const station = STATIONS.find((s) => s.code === code);
    if (!station) return;

    audio.playConfirmChime();
    state.consecutiveFailures = 0;
    state.ttsRate = 1.0;
    audio.setTtsRate(1.0);
    state.destination = station;
    if (!state.ticketCount) state.ticketCount = 1;
    state.train = station.trains[0];
    moveToConfirmation();
  }

  function advanceGuidedStation() {
    // Track index 0..2 without wrapping around; exit on rejecting the 3rd option (Tirupati)
    if (state.guidedIndex >= TOP_DESTINATIONS.length - 1) {
      exitGuidedFallbackWithModal();
      return;
    }
    state.guidedIndex += 1;
    speakCurrentGuidedOption();
  }

  function exitGuidedFallbackWithModal() {
    clearAllTimers();
    audio.stopRecognition();
    audio.stopSpeaking();
    audio.playErrorTone();

    state.consecutiveFailures = 0;
    state.guidedIndex = 0;
    state.ttsRate = 1.0; // Restore normal speech speed
    audio.setTtsRate(1.0);
    state.step = 'FALLBACK_MODAL';
    renderUI();

    deliverPrompt(PROMPTS.fallbackExited(), false);

    let remainingMs = 3500;
    el.fallbackCountdownText.textContent = '3.5';
    state.fallbackInterval = setInterval(() => {
      remainingMs -= 100;
      el.fallbackCountdownText.textContent = (Math.max(0, remainingMs) / 1000).toFixed(1);
    }, 100);

    state.fallbackTimer = setTimeout(() => {
      closeFallbackModalAndReturnToStep2(false);
    }, 3500);
  }

  function closeFallbackModalAndReturnToStep2(fromButtonClick) {
    if (state.step !== 'FALLBACK_MODAL') return;

    if (state.fallbackTimer) {
      clearTimeout(state.fallbackTimer);
      state.fallbackTimer = null;
    }
    if (state.fallbackInterval) {
      clearInterval(state.fallbackInterval);
      state.fallbackInterval = null;
    }

    state.consecutiveFailures = 0;
    state.ttsRate = 1.0;
    audio.setTtsRate(1.0);
    state.step = 'INTENT_CAPTURE';
    renderUI();

    const lang = getActiveLang();
    const step2Prompt = PROMPTS.askDestinationAndCount(lang);
    el.kioskSaysPrimary.textContent = step2Prompt.primary;
    el.kioskSaysSubtitle.textContent = step2Prompt.subtitle || '';

    if (fromButtonClick) {
      audio.stopSpeaking();
      audio.playTwoToneChime();
      beginListening();
    } else {
      deliverPrompt(step2Prompt, true);
    }
  }

  function moveToTrainSelectionOrConfirm() {
    const lang = getActiveLang();
    if (!state.destination) {
      state.step = 'INTENT_CAPTURE';
      renderUI();
      deliverPrompt(PROMPTS.askDestinationAndCount(lang), true);
      return;
    }
    if (!state.ticketCount) {
      state.step = 'AWAITING_COUNT';
      renderUI();
      deliverPrompt(PROMPTS.askTicketCount(lang, state.destination.name), true);
      return;
    }

    if (state.nextTrainIntent && !state.train) {
      state.train = state.destination.trains[0];
      moveToConfirmation();
      return;
    }

    if (!state.train) {
      state.step = 'TRAIN_SELECTION';
      renderUI();
      deliverPrompt(PROMPTS.askTrainSelection(lang, state.destination), true);
      return;
    }

    moveToConfirmation();
  }

  function selectTrainAndConfirm(train) {
    state.train = train;
    state.consecutiveFailures = 0;
    moveToConfirmation();
  }

  function moveToConfirmation() {
    const lang = getActiveLang();
    state.step = 'CONFIRMATION';
    const totalFare = state.destination.fare * state.ticketCount;
    renderUI();
    deliverPrompt(PROMPTS.confirmSummary(lang, state.destination, state.train, state.ticketCount, totalFare), true);
  }

  function moveToPayment() {
    const lang = getActiveLang();
    audio.stopRecognition();
    audio.playConfirmChime();
    state.step = 'PAYMENT';
    const totalFare = state.destination.fare * state.ticketCount;
    renderUI();
    deliverPrompt(PROMPTS.askPayment(lang, totalFare), false);
  }

  function completePayment(method, paidAmount) {
    const lang = getActiveLang();
    const totalFare = state.destination.fare * state.ticketCount;
    const change = Math.max(0, paidAmount - totalFare);

    audio.stopRecognition();
    audio.playConfirmChime();
    state.step = 'TICKET_ISSUED';

    // Populate UTS Ticket
    const ticketNum = 'UTS-' + String(Math.floor(100000 + Math.random() * 900000));
    el.utsTicketNo.textContent = ticketNum;
    el.utsDestCode.textContent = state.destination.code;
    el.utsDestName.textContent = state.destination.name.toUpperCase();
    el.utsTrain.textContent = `${state.train.name} (${state.train.time})`;
    el.utsPlatform.textContent = `PF ${state.train.platform}`;
    el.utsAdults.textContent = `${state.ticketCount} ${state.ticketCount === 1 ? 'ADULT' : 'ADULTS'}`;
    el.utsFarePaid.textContent = `₹${totalFare}`;
    el.utsPayMode.textContent = method === 'UPI' ? 'UPI QR' : `CASH ₹${paidAmount}`;
    el.utsChange.textContent = `₹${change}`;

    const qrPayload = `${ticketNum}|SC-${state.destination.code}|${state.train.number}|QTY:${state.ticketCount}|RS:${totalFare}`;
    el.utsTicketQr.innerHTML = QR.renderQrSvg(qrPayload, 54);
    renderUtsBarcode(ticketNum + state.destination.code);

    const now = new Date();
    el.utsTimestamp.textContent = `ISSUED ${now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })} • VALID TODAY`;

    renderUI();
    deliverPrompt(PROMPTS.ticketIssued(lang, change), false);
    startResetCountdown();
  }

  function renderUtsBarcode(seedStr) {
    el.utsBarcode.innerHTML = '';
    let h = 17;
    for (let i = 0; i < 34; i++) {
      const ch = seedStr.charCodeAt(i % seedStr.length);
      h = (h * 31 + ch + i) % 97;
      const bar = document.createElement('div');
      bar.className = 'uts-bar';
      bar.style.width = ((h % 3) + 1) + 'px';
      bar.style.opacity = h % 5 === 0 ? '0.2' : '1';
      el.utsBarcode.appendChild(bar);
    }
  }

  function startResetCountdown() {
    clearResetCountdown();
    state.resetRemaining = 10;
    el.resetSeconds.textContent = '10';
    el.resetProgressBar.style.width = '100%';

    state.resetInterval = setInterval(() => {
      state.resetRemaining -= 1;
      el.resetSeconds.textContent = String(Math.max(0, state.resetRemaining));
      el.resetProgressBar.style.width = (Math.max(0, state.resetRemaining) * 10) + '%';
      if (state.resetRemaining <= 0) {
        resetToIdle();
      }
    }, 1000);
  }

  function clearResetCountdown() {
    if (state.resetInterval) {
      clearInterval(state.resetInterval);
      state.resetInterval = null;
    }
  }

  function applyRepairChoice(target) {
    const lang = getActiveLang();
    state.consecutiveFailures = 0;
    if (target === 'station') {
      state.destination = null;
      state.train = null;
      state.step = 'INTENT_CAPTURE';
      renderUI();
      deliverPrompt(PROMPTS.askDestinationAndCount(lang), true);
    } else if (target === 'train') {
      state.train = null;
      state.nextTrainIntent = false;
      state.step = 'TRAIN_SELECTION';
      renderUI();
      deliverPrompt(PROMPTS.askTrainSelection(lang, state.destination), true);
    } else if (target === 'count') {
      state.ticketCount = null;
      state.step = 'AWAITING_COUNT';
      renderUI();
      deliverPrompt(PROMPTS.askTicketCount(lang, state.destination ? state.destination.name : 'your destination'), true);
    }
  }

  // Main Voice Input Handler
  function handleVoiceInput(rawText, confidence) {
    const text = (rawText || '').trim();
    if (!text) return;

    if (state.step === 'SESSION_TERMINATED') return;

    // Handle active termination confirmation first
    if (state.step === 'TERMINATE_CONFIRM') {
      const yn = NLP.parseYesNo(text);
      if (yn === 'yes') {
        executeTerminateSession();
      } else if (yn === 'no') {
        cancelTerminateSession();
      } else {
        deliverPrompt(PROMPTS.confirmTerminate(), true);
      }
      return;
    }

    // 0. Global voice termination ("Terminate session" / "Cancel booking") -> ask for confirmation
    if (NLP.isTerminateCommand(text)) {
      requestTerminateSession();
      return;
    }

    if (state.step === 'FALLBACK_MODAL') {
      closeFallbackModalAndReturnToStep2(false);
    }

    const conf = typeof confidence === 'number' ? confidence : 0.9;
    const lang = getActiveLang();

    // 1. Noise / Low Confidence Gate (never guess a station)
    if (state.simulateNoise || conf < 0.60) {
      handleVoiceFailure(PROMPTS.noisePrompt(lang));
      return;
    }

    // Auto-detect & lock language if not yet locked (or if override is auto)
    const detected = NLP.detectLanguage(text);
    if (state.langOverride === 'auto' && detected && !state.lockedLang) {
      state.lockedLang = detected;
    }

    // 2. Step 1: LANGUAGE_LOCK
    if (state.step === 'LANGUAGE_LOCK') {
      const explicitLang = NLP.detectExplicitLanguage(text);
      const destMatch = NLP.extractDestination(text, STATIONS);
      const countMatch = NLP.extractTicketCount(text);

      // Smart shortcut: user immediately spoke a destination/request
      if (destMatch || countMatch) {
        if (!state.lockedLang) state.lockedLang = detected || 'en';
        state.step = 'INTENT_CAPTURE';
        // Fall through to INTENT_CAPTURE below!
      } else if (explicitLang) {
        state.lockedLang = explicitLang;
        state.consecutiveFailures = 0;
        state.step = 'INTENT_CAPTURE';
        renderUI();
        deliverPrompt(PROMPTS.askDestinationAndCount(state.lockedLang), true);
        return;
      } else {
        handleVoiceFailure(PROMPTS.trilingualGreeting());
        return;
      }
    }

    const activeLang = getActiveLang();

    // 3. GUIDED_FALLBACK voice handling
    if (state.step === 'GUIDED_FALLBACK') {
      const yn = NLP.parseYesNo(text);
      if (yn === 'yes') {
        confirmGuidedStation();
        return;
      }
      if (yn === 'no') {
        advanceGuidedStation();
        return;
      }
      const destMatch = NLP.extractDestination(text, STATIONS);
      if (destMatch) {
        state.consecutiveFailures = 0;
        state.destination = destMatch.station;
        if (!state.ticketCount) state.ticketCount = 1;
        state.train = state.destination.trains[0];
        moveToConfirmation();
        return;
      }
      speakCurrentGuidedOption();
      return;
    }

    // 4. REPAIR_MENU voice handling
    if (state.step === 'REPAIR_MENU') {
      const target = NLP.parseRepairTarget(text);
      if (target) {
        applyRepairChoice(target);
        return;
      }
      // Smart direct replacement if user says e.g. "Warangal" or "3 tickets"
      const destMatch = NLP.extractDestination(text, STATIONS);
      const countMatch = NLP.extractTicketCount(text, { expectCount: true });
      const trainMatch = state.destination ? NLP.parseTrainChoice(text, state.destination) : null;
      if (destMatch || countMatch || trainMatch) {
        state.consecutiveFailures = 0;
        if (destMatch) {
          state.destination = destMatch.station;
          state.train = state.nextTrainIntent ? destMatch.station.trains[0] : null;
        }
        if (countMatch) state.ticketCount = countMatch;
        if (trainMatch && !destMatch) state.train = trainMatch;
        moveToTrainSelectionOrConfirm();
        return;
      }
      handleVoiceFailure(PROMPTS.repairPrompt(activeLang));
      return;
    }

    // 5. CONFIRMATION voice handling
    if (state.step === 'CONFIRMATION') {
      const yn = NLP.parseYesNo(text);
      if (yn === 'yes') {
        state.consecutiveFailures = 0;
        moveToPayment();
        return;
      }
      if (yn === 'no') {
        state.consecutiveFailures = 0;
        state.step = 'REPAIR_MENU';
        renderUI();
        deliverPrompt(PROMPTS.repairPrompt(activeLang), true);
        return;
      }
      handleVoiceFailure(PROMPTS.confirmSummary(activeLang, state.destination, state.train, state.ticketCount, state.destination.fare * state.ticketCount));
      return;
    }

    // 6. TRAIN_SELECTION voice handling
    if (state.step === 'TRAIN_SELECTION') {
      const yn = NLP.parseYesNo(text);
      if (yn === 'no') {
        state.step = 'REPAIR_MENU';
        renderUI();
        deliverPrompt(PROMPTS.repairPrompt(activeLang), true);
        return;
      }
      const chosen = NLP.parseTrainChoice(text, state.destination);
      if (chosen) {
        selectTrainAndConfirm(chosen);
        return;
      }
      if (yn === 'yes') {
        selectTrainAndConfirm(state.destination.trains[0]);
        return;
      }
      handleVoiceFailure(PROMPTS.askTrainSelection(activeLang, state.destination));
      return;
    }

    // 7. AWAITING_COUNT voice handling
    if (state.step === 'AWAITING_COUNT') {
      const countMatch = NLP.extractTicketCount(text, { expectCount: true });
      const yn = NLP.parseYesNo(text);
      const destMatch = NLP.extractDestination(text, STATIONS);

      if (destMatch) {
        state.destination = destMatch.station;
        state.train = null;
      }
      if (NLP.hasNextTrainIntent(text)) {
        state.nextTrainIntent = true;
      }

      if (countMatch) {
        state.consecutiveFailures = 0;
        state.ticketCount = countMatch;
        moveToTrainSelectionOrConfirm();
        return;
      }
      if (yn === 'yes') {
        state.consecutiveFailures = 0;
        state.ticketCount = 1;
        moveToTrainSelectionOrConfirm();
        return;
      }
      if (yn === 'no') {
        state.step = 'REPAIR_MENU';
        renderUI();
        deliverPrompt(PROMPTS.repairPrompt(activeLang), true);
        return;
      }
      handleVoiceFailure(PROMPTS.askTicketCount(activeLang, state.destination.name));
      return;
    }

    // 8. INTENT_CAPTURE (Step 2)
    if (state.step === 'INTENT_CAPTURE') {
      const destMatch = NLP.extractDestination(text, STATIONS);
      const countMatch = NLP.extractTicketCount(text);
      const nextIntent = NLP.hasNextTrainIntent(text);

      if (nextIntent) state.nextTrainIntent = true;
      if (countMatch) state.ticketCount = countMatch;

      if (destMatch) {
        state.consecutiveFailures = 0;
        state.destination = destMatch.station;
        state.train = null;
        moveToTrainSelectionOrConfirm();
        return;
      }

      if (countMatch && state.destination) {
        state.consecutiveFailures = 0;
        moveToTrainSelectionOrConfirm();
        return;
      }

      handleVoiceFailure(PROMPTS.askDestinationAndCount(activeLang));
    }
  }

  // Physical Button Handlers
  function handleYesButton() {
    audio.ensureAudioContext();
    audio.stopRecognition();
    const lang = getActiveLang();

    if (state.step === 'SESSION_TERMINATED') {
      return;
    }
    if (state.step === 'TERMINATE_CONFIRM') {
      executeTerminateSession();
      return;
    }
    if (state.step === 'FALLBACK_MODAL') {
      closeFallbackModalAndReturnToStep2(true);
      return;
    }
    if (state.step === 'IDLE') {
      startSession();
      return;
    }
    if (state.step === 'GUIDED_FALLBACK') {
      confirmGuidedStation();
      return;
    }
    if (state.step === 'AWAITING_COUNT') {
      audio.playConfirmChime();
      state.consecutiveFailures = 0;
      state.ticketCount = 1;
      moveToTrainSelectionOrConfirm();
      return;
    }
    if (state.step === 'TRAIN_SELECTION' && state.destination) {
      audio.playConfirmChime();
      selectTrainAndConfirm(state.destination.trains[0]);
      return;
    }
    if (state.step === 'CONFIRMATION') {
      moveToPayment();
      return;
    }
    if (state.step === 'PAYMENT') {
      // Pressing YES during payment triggers UPI confirmation
      const totalFare = state.destination.fare * state.ticketCount;
      completePayment('UPI', totalFare);
      return;
    }
    if (state.step === 'TICKET_ISSUED') {
      resetToIdle(false);
      return;
    }

    // Fallback if pressed in INTENT_CAPTURE
    deliverPrompt(PROMPTS.askDestinationAndCount(lang), true);
  }

  function handleNoButton() {
    audio.ensureAudioContext();
    audio.stopRecognition();
    const lang = getActiveLang();

    if (state.step === 'IDLE' || state.step === 'SESSION_TERMINATED') {
      return;
    }
    if (state.step === 'TERMINATE_CONFIRM') {
      cancelTerminateSession();
      return;
    }
    if (state.step === 'FALLBACK_MODAL') {
      closeFallbackModalAndReturnToStep2(true);
      return;
    }
    if (state.step === 'GUIDED_FALLBACK') {
      audio.playTwoToneChime();
      advanceGuidedStation();
      return;
    }
    if (state.step === 'TICKET_ISSUED') {
      resetToIdle(false);
      return;
    }
    if (state.step === 'LANGUAGE_LOCK' || (state.step === 'INTENT_CAPTURE' && !state.destination)) {
      resetToIdle(false);
      return;
    }

    // Targeted repair — never wipe the entire session
    audio.playTwoToneChime();
    state.consecutiveFailures = 0;
    state.step = 'REPAIR_MENU';
    renderUI();
    deliverPrompt(PROMPTS.repairPrompt(lang), true);
  }

  function handleMicButton() {
    audio.ensureAudioContext();
    if (state.step === 'SESSION_TERMINATED') {
      return;
    }
    if (state.step === 'TERMINATE_CONFIRM') {
      executeTerminateSession();
      return;
    }
    if (state.step === 'FALLBACK_MODAL') {
      closeFallbackModalAndReturnToStep2(true);
      return;
    }
    if (state.step === 'IDLE' || state.step === 'TICKET_ISSUED') {
      startSession();
      return;
    }
    if (audio.isListening) {
      audio.stopRecognition();
      return;
    }
    audio.stopSpeaking();
    audio.playTwoToneChime();
    beginListening();
  }

  function simulateUtterance(utterance) {
    audio.ensureAudioContext();
    audio.stopRecognition();

    if (state.step === 'SESSION_TERMINATED') return;

    if (state.step !== 'TERMINATE_CONFIRM' && NLP.isTerminateCommand(utterance)) {
      if (state.step !== 'IDLE' && state.step !== 'TICKET_ISSUED') {
        el.youSaidText.textContent = utterance;
        requestTerminateSession();
      }
      return;
    }

    if (state.step === 'IDLE' || state.step === 'TICKET_ISSUED') {
      clearAllTimers();
      audio.playTwoToneChime();
      state.destination = null;
      state.train = null;
      state.ticketCount = null;
      state.nextTrainIntent = false;
      state.consecutiveFailures = 0;
      state.guidedIndex = 0;
      state.ttsRate = 1.0;
      state.lockedLang = state.langOverride !== 'auto' ? state.langOverride : null;
      state.step = state.lockedLang ? 'INTENT_CAPTURE' : 'LANGUAGE_LOCK';
      renderUI();
    }

    el.youSaidText.textContent = utterance;
    const simulatedConfidence = state.simulateNoise ? 0.42 : 0.94;
    handleVoiceInput(utterance, simulatedConfidence);
  }

  // Event Listeners
  el.btnMic.addEventListener('click', handleMicButton);
  el.btnYes.addEventListener('click', handleYesButton);
  el.btnNo.addEventListener('click', handleNoButton);
  el.btnTerminate.addEventListener('click', requestTerminateSession);

  el.fallbackSpeakNowBtn.addEventListener('click', () => {
    closeFallbackModalAndReturnToStep2(true);
  });

  el.terminateReturnNowBtn.addEventListener('click', completeTerminationReset);

  el.demoToggleBtn.addEventListener('click', () => {
    const collapsed = el.demoSidePanel.classList.toggle('collapsed');
    el.demoToggleBtn.setAttribute('aria-expanded', String(!collapsed));
    el.demoToggleIcon.textContent = collapsed ? '◀' : '▶';
  });

  el.noiseToggle.addEventListener('change', (e) => {
    state.simulateNoise = e.target.checked;
    audio.setStationAmbience(state.simulateNoise);
    renderUI();
  });

  el.langOverride.addEventListener('change', (e) => {
    state.langOverride = e.target.value;
    if (state.langOverride !== 'auto') {
      state.lockedLang = state.langOverride;
      if (state.step === 'LANGUAGE_LOCK') {
        state.step = 'INTENT_CAPTURE';
        renderUI();
        deliverPrompt(PROMPTS.askDestinationAndCount(state.lockedLang), true);
        return;
      }
    }
    renderUI();
  });

  el.simulatorPills.addEventListener('click', (e) => {
    const pill = e.target.closest('.sim-pill');
    if (!pill) return;
    const utterance = pill.dataset.utterance;
    if (utterance) simulateUtterance(utterance);
  });

  el.payUpiBtn.addEventListener('click', () => {
    if (state.step !== 'PAYMENT') return;
    const totalFare = state.destination.fare * state.ticketCount;
    completePayment('UPI', totalFare);
  });

  el.payCashBtn.addEventListener('click', () => {
    if (state.step !== 'PAYMENT') return;
    const totalFare = state.destination.fare * state.ticketCount;
    const note = getNextCashNote(totalFare);
    completePayment('CASH', note);
  });

  el.resetNowBtn.addEventListener('click', () => resetToIdle(false));

  // Initialize UI
  renderUI();
})(window);
