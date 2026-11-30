(function (global) {
  'use strict';

  class SwayamAudioEngine {
    constructor(canvasEl, onStateChange) {
      this.canvas = canvasEl;
      this.ctx2d = canvasEl ? canvasEl.getContext('2d') : null;
      this.onStateChange = onStateChange || function () {};

      this.audioCtx = null;
      this.ambienceNodes = null;
      this.ambienceInterval = null;
      this.micStream = null;
      this.analyser = null;
      this.freqData = null;

      this.audioState = 'IDLE'; // IDLE | LISTENING | SPEAKING | PROCESSING
      this.recognition = null;
      this.isListening = false;
      this.ttsRate = 1.0;
      this.speakTimer = null;
      this.animFrame = null;
      this.phase = 0;

      this.voices = [];
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        this.loadVoices();
        window.speechSynthesis.onvoiceschanged = () => this.loadVoices();
      }

      this.startVisualizerLoop();
    }

    loadVoices() {
      try {
        this.voices = window.speechSynthesis.getVoices() || [];
      } catch (e) {
        this.voices = [];
      }
    }

    ensureAudioContext() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume().catch(() => {});
      }
      return this.audioCtx;
    }

    setState(nextState) {
      this.audioState = nextState;
      this.onStateChange(nextState);
    }

    setTtsRate(rate) {
      this.ttsRate = rate;
    }

    playTwoToneChime() {
      const ctx = this.ensureAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const playNote = (freq, start, dur) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      };

      playNote(587.33, now, 0.16);       // D5
      playNote(880.00, now + 0.14, 0.28); // A5
    }

    playConfirmChime() {
      const ctx = this.ensureAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + idx * 0.09;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.16, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }

    playErrorTone() {
      const ctx = this.ensureAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      [330, 247].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + idx * 0.14;
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.17);
      });
    }

    setStationAmbience(enabled) {
      if (!enabled) {
        if (this.ambienceInterval) {
          clearInterval(this.ambienceInterval);
          this.ambienceInterval = null;
        }
        if (this.ambienceNodes) {
          try { this.ambienceNodes.source.stop(); } catch (e) {}
          try { this.ambienceNodes.gain.disconnect(); } catch (e) {}
          this.ambienceNodes = null;
        }
        return;
      }

      const ctx = this.ensureAudioContext();
      if (!ctx || this.ambienceNodes) return;

      // Subtle crowd murmur (filtered brown-ish noise)
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = data[i];
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.7;

      const gain = ctx.createGain();
      gain.gain.value = 0.18;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      this.ambienceNodes = { source, filter, gain };

      // Occasional distant railway platform chime
      this.ambienceInterval = setInterval(() => {
        if (!this.audioCtx || !this.ambienceNodes) return;
        const t = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const g = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(740, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.exponentialRampToValueAtTime(0.025, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
        osc.connect(g);
        g.connect(this.audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.42);
      }, 4500);
    }

    findVoice(bcp47) {
      if (!this.voices || this.voices.length === 0) return null;
      const exact = this.voices.find((v) => v.lang && v.lang.toLowerCase() === bcp47.toLowerCase());
      if (exact) return exact;
      const prefix = bcp47.split('-')[0].toLowerCase();
      return this.voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix)) || null;
    }

    stopSpeaking() {
      if (this.speakTimer) {
        clearTimeout(this.speakTimer);
        this.speakTimer = null;
      }
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
    }

    speak(promptObj, onFinished) {
      this.stopSpeaking();
      const cb = onFinished || function () {};
      this.setState('SPEAKING');

      if (!('speechSynthesis' in window)) {
        this.speakTimer = setTimeout(() => {
          this.setState(this.isListening ? 'LISTENING' : 'IDLE');
          cb();
        }, 900);
        return;
      }

      const targetLang = promptObj.bcp47 || 'en-IN';
      const nativeVoice = this.findVoice(targetLang);
      const useNative = Boolean(nativeVoice) || targetLang.startsWith('en');
      const textToSpeak = useNative ? (promptObj.ttsNative || promptObj.primary) : (promptObj.ttsRoman || promptObj.subtitle);

      const utter = new SpeechSynthesisUtterance(textToSpeak);
      if (nativeVoice) {
        utter.voice = nativeVoice;
        utter.lang = nativeVoice.lang;
      } else {
        const enFallback = this.findVoice('en-IN') || this.findVoice('en-US') || this.findVoice('en');
        if (enFallback) utter.voice = enFallback;
        utter.lang = 'en-IN';
      }
      utter.rate = this.ttsRate;
      utter.pitch = 1.0;

      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        if (this.speakTimer) {
          clearTimeout(this.speakTimer);
          this.speakTimer = null;
        }
        this.setState(this.isListening ? 'LISTENING' : 'IDLE');
        cb();
      };

      utter.onend = finish;
      utter.onerror = finish;

      // Safety fallback timeout in case browser TTS doesn't fire onend
      const estMs = Math.min(11000, Math.max(1600, (textToSpeak.length * 62) / this.ttsRate));
      this.speakTimer = setTimeout(finish, estMs + 1200);

      try {
        window.speechSynthesis.speak(utter);
      } catch (e) {
        finish();
      }
    }

    async attachMicAnalyser() {
      if (this.analyser || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
      try {
        const ctx = this.ensureAudioContext();
        if (!ctx) return;
        this.micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const source = ctx.createMediaStreamSource(this.micStream);
        this.analyser = ctx.createAnalyser();
        this.analyser.fftSize = 64;
        this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
        source.connect(this.analyser);
      } catch (e) {
        // Permission denied or unavailable; waveform falls back to smooth animated bars
      }
    }

    startRecognition(langBcp47, callbacks) {
      const cbs = callbacks || {};
      const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

      this.stopRecognition();
      this.isListening = true;
      this.setState('LISTENING');
      this.attachMicAnalyser();

      if (!SpeechRec) {
        if (cbs.onUnsupported) cbs.onUnsupported();
        return false;
      }

      const rec = new SpeechRec();
      rec.lang = langBcp47 || 'en-IN';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      rec.onresult = (event) => {
        let interim = '';
        let finalText = '';
        let confidence = 0.88;

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const res = event.results[i];
          const alt = res[0];
          if (res.isFinal) {
            finalText += alt.transcript;
            if (typeof alt.confidence === 'number' && alt.confidence > 0) {
              confidence = alt.confidence;
            }
          } else {
            interim += alt.transcript;
          }
        }

        if (interim && cbs.onInterim) {
          cbs.onInterim(interim.trim());
        }
        if (finalText && cbs.onFinal) {
          this.isListening = false;
          this.setState('PROCESSING');
          cbs.onFinal(finalText.trim(), confidence);
        }
      };

      rec.onerror = (err) => {
        this.isListening = false;
        this.setState('IDLE');
        if (cbs.onError) cbs.onError(err.error || 'recognition-error');
      };

      rec.onend = () => {
        if (this.isListening) {
          this.isListening = false;
          if (this.audioState === 'LISTENING') {
            this.setState('IDLE');
          }
          if (cbs.onEnd) cbs.onEnd();
        }
      };

      this.recognition = rec;
      try {
        rec.start();
        return true;
      } catch (e) {
        this.isListening = false;
        this.setState('IDLE');
        if (cbs.onError) cbs.onError('start-failed');
        return false;
      }
    }

    stopRecognition() {
      this.isListening = false;
      if (this.recognition) {
        try { this.recognition.abort(); } catch (e) {}
        this.recognition = null;
      }
      if (this.audioState === 'LISTENING') {
        this.setState('IDLE');
      }
    }

    startVisualizerLoop() {
      if (!this.ctx2d || !this.canvas) return;
      const draw = () => {
        this.phase += 0.14;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const ctx = this.ctx2d;
        ctx.clearRect(0, 0, w, h);

        const bars = 36;
        const gap = 4;
        const barW = (w - gap * (bars + 1)) / bars;

        let liveBins = null;
        if (this.audioState === 'LISTENING' && this.analyser && this.freqData) {
          this.analyser.getByteFrequencyData(this.freqData);
          const avg = this.freqData.reduce((a, b) => a + b, 0) / this.freqData.length;
          if (avg > 4) liveBins = this.freqData;
        }

        for (let i = 0; i < bars; i++) {
          let amp = 0.08;
          let color = '#334870';

          if (this.audioState === 'LISTENING') {
            color = '#EF4444';
            if (liveBins) {
              const bin = liveBins[i % liveBins.length] || 0;
              amp = Math.max(0.14, bin / 255);
            } else {
              amp = 0.22 + 0.55 * Math.abs(Math.sin(this.phase * 1.1 + i * 0.42));
            }
          } else if (this.audioState === 'SPEAKING') {
            color = '#FFB800';
            amp = 0.18 + 0.68 * Math.abs(Math.sin(this.phase * 1.4 + i * 0.55) * Math.cos(this.phase * 0.5 + i * 0.15));
          } else if (this.audioState === 'PROCESSING') {
            color = '#60A5FA';
            const wave = Math.exp(-Math.pow(((i - ((this.phase * 3) % bars)) / 4), 2));
            amp = 0.15 + 0.7 * wave;
          } else {
            amp = 0.08 + 0.04 * Math.sin(this.phase * 0.35 + i * 0.3);
          }

          const bh = Math.max(4, Math.min(h - 8, amp * (h - 6)));
          const x = gap + i * (barW + gap);
          const y = (h - bh) / 2;

          ctx.fillStyle = color;
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(x, y, barW, bh, 3);
          } else {
            ctx.rect(x, y, barW, bh);
          }
          ctx.fill();
        }

        this.animFrame = requestAnimationFrame(draw);
      };

      this.animFrame = requestAnimationFrame(draw);
    }
  }

  global.SwayamAudioEngine = SwayamAudioEngine;
})(window);
