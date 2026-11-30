(function (global) {
  'use strict';

  function normalizeDigits(str) {
    return str
      .replace(/[\u0966-\u096F]/g, (c) => String(c.charCodeAt(0) - 0x0966))
      .replace(/[\u0C66-\u0C6F]/g, (c) => String(c.charCodeAt(0) - 0x0C66))
      .replace(/[\u0BE6-\u0BEF]/g, (c) => String(c.charCodeAt(0) - 0x0BE6));
  }

  function phoneticNormalize(str) {
    return str
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/ph/g, 'f')
      .replace(/kh/g, 'k')
      .replace(/gh/g, 'g')
      .replace(/dh/g, 'd')
      .replace(/th/g, 't')
      .replace(/bh/g, 'b')
      .replace(/sh/g, 's')
      .replace(/w/g, 'v')
      .replace(/z/g, 'j')
      .replace(/aa+/g, 'a')
      .replace(/ee+/g, 'i')
      .replace(/oo+/g, 'u')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    const m = a.length;
    const n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;

    const prev = new Array(n + 1);
    const curr = new Array(n + 1);
    for (let j = 0; j <= n; j++) prev[j] = j;

    for (let i = 1; i <= m; i++) {
      curr[0] = i;
      const ca = a.charCodeAt(i - 1);
      for (let j = 1; j <= n; j++) {
        const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
        curr[j] = Math.min(
          prev[j] + 1,
          curr[j - 1] + 1,
          prev[j - 1] + cost
        );
      }
      for (let j = 0; j <= n; j++) prev[j] = curr[j];
    }
    return prev[n];
  }

  const NUMBER_WORDS = {
    one: 1, ek: 1, okati: 1, oka: 1, okkati: 1, onnu: 1, ondru: 1, single: 1,
    two: 2, rendu: 2, irandu: 2, eradu: 2,
    three: 3, teen: 3, tin: 3, moodu: 3, mudu: 3, moondru: 3, munnu: 3,
    four: 4, chaar: 4, char: 4, nalugu: 4, naalugu: 4, naalu: 4,
    five: 5, paanch: 5, panch: 5, aidu: 5, ayidu: 5, anju: 5, aindhu: 5,
    six: 6, chhe: 6, aaru: 6, aru: 6,
    seven: 7, saat: 7, edu: 7, yedu: 7, ezhu: 7,
    eight: 8, aath: 8, aat: 8, enimidi: 8, ettu: 8,
    nine: 9, nau: 9, tommidi: 9, onbadhu: 9
  };

  const LANG_EXPLICIT = {
    telugu: 'te',
    telegu: 'te',
    hindi: 'hi',
    hindhi: 'hi',
    tamil: 'ta',
    tamizh: 'ta',
    english: 'en',
    inglish: 'en'
  };

  const ORIGIN_STOPWORDS = new Set([
    'secunderabad', 'sikandarabad', 'secundrabad', 'secunderbad', 'sc'
  ]);

  const FILLER_STOPWORDS = new Set([
    'next', 'vachhe', 'vacche', 'agla', 'agle', 'adutha', 'train', 'trains', 'express', 'exp',
    'ticket', 'tickets', 'ticketlu', 'aaj', 'today', 'general', 'class', 'from', 'to', 'for',
    'ki', 'se', 'ko', 'ku', 'lo', 'nundi', 'irundhu', 'please', 'give', 'me', 'want', 'need',
    'kavali', 'chahiye', 'venum', 'vendum', 'vellali', 'jaana', 'jana', 'poganum', 'going',
    'one', 'two', 'three', 'four', 'five', 'ek', 'do', 'teen', 'chaar', 'paanch',
    'okati', 'oka', 'rendu', 'moodu', 'nalugu', 'aidu', 'onnu', 'irandu', 'moondru', 'naalu', 'anju',
    'yes', 'no', 'haan', 'nahi', 'avunu', 'kaadu', 'aamam', 'illai', 'station', 'platform'
  ]);

  const NEXT_TRAIN_KEYWORDS = [
    'next', 'vachhe', 'vacche', 'agla', 'agle', 'agali', 'adutha', 'immediate',
    'earliest', 'soonest', 'mundu', 'turant', 'udane', 'first'
  ];

  const YES_KEYWORDS = new Set([
    'yes', 'yeah', 'yep', 'yup', 'ok', 'okay', 'confirm', 'confirmed', 'sure', 'correct', 'right',
    'haan', 'han', 'ha', 'ji', 'theek', 'avunu', 'avnu', 'sare', 'aamam', 'amam', 'sari',
    'अवुनु', 'हाँ', 'हां', 'जी', 'ஆம்', 'ஆமாம்', 'అవును', 'సరే'
  ]);

  const NO_KEYWORDS = new Set([
    'no', 'nope', 'cancel', 'change', 'wrong', 'stop', 'back', 'edit',
    'nahi', 'nahin', 'na', 'mat', 'kaadu', 'kadu', 'ledhu', 'ledu', 'vaddu',
    'illai', 'illa', 'venda', 'vendam',
    'नहीं', 'ना', 'कादु', 'లేదు', 'వద్దు', 'இல்லை', 'வேண்டாம்'
  ]);

  function tokenize(text) {
    const clean = normalizeDigits(text || '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s:]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return clean ? clean.split(' ') : [];
  }

  function detectExplicitLanguage(text) {
    const tokens = tokenize(text);
    for (const t of tokens) {
      if (LANG_EXPLICIT[t]) return LANG_EXPLICIT[t];
    }
    if (/తెలుగు/.test(text)) return 'te';
    if (/हिन्दी|हिंदी/.test(text)) return 'hi';
    if (/தமிழ்/.test(text)) return 'ta';
    return null;
  }

  function detectLanguage(text) {
    if (!text) return null;
    const explicit = detectExplicitLanguage(text);
    if (explicit) return explicit;

    if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
    if (/[\u0900-\u097F]/.test(text)) return 'hi';
    if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';

    const tokens = tokenize(text);
    const scores = { te: 0, hi: 0, ta: 0, en: 0 };

    const teStrong = new Set(['vachhe', 'vacche', 'okati', 'oka', 'okkati', 'moodu', 'nalugu', 'aidu', 'avunu', 'kaadu', 'kadu', 'ledhu', 'ledu', 'kavali', 'vellali', 'nundi', 'meeku', 'naku', 'enni', 'ticketlu', 'cheppandi']);
    const hiStrong = new Set(['se', 'ek', 'teen', 'chaar', 'paanch', 'aaj', 'agla', 'agle', 'haan', 'nahi', 'nahin', 'chahiye', 'jaana', 'jana', 'kitne', 'bhasha', 'rupaye', 'gaadi', 'ko']);
    const taStrong = new Set(['adutha', 'irandu', 'onnu', 'ondru', 'moondru', 'naalu', 'anju', 'aamam', 'amam', 'illai', 'illa', 'venum', 'vendum', 'poganum', 'ethanai', 'irundhu', 'ku']);
    const enMarkers = new Set(['from', 'to', 'please', 'tickets', 'ticket', 'next', 'train', 'want', 'need', 'english', 'confirm', 'station', 'change']);

    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (teStrong.has(t)) scores.te += 2.2;
      if (hiStrong.has(t)) scores.hi += 2.2;
      if (taStrong.has(t)) scores.ta += 2.2;
      if (t === 'ki') scores.te += 1.2;
      if (t === 'rendu') { scores.te += 1.2; scores.ta += 1.2; }
      if (t === 'do' && i + 1 < tokens.length && /ticket/.test(tokens[i + 1])) scores.hi += 2.0;
      if (enMarkers.has(t)) scores.en += 0.8;
    }

    const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
    if (!best || best[1] < 1.2) return null;
    return best[0];
  }

  function extractTicketCount(text, options) {
    const opts = options || {};
    const clean = normalizeDigits(text || '').toLowerCase();
    // Ignore time expressions like 2:30 PM or 4:15 and 5-digit train numbers
    const scrubbed = clean
      .replace(/\b\d{1,2}\s*:\s*\d{2}\b/g, ' ')
      .replace(/\b\d{4,5}\b/g, ' ');

    const tokens = scrubbed.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);

    // Numeric digit 1..9
    for (const t of tokens) {
      if (/^[1-9]$/.test(t)) {
        return parseInt(t, 10);
      }
    }

    // Word match
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      if (NUMBER_WORDS[t]) {
        return NUMBER_WORDS[t];
      }
      // Handle Hindi "do" (2) carefully so English "do you" isn't misread
      if (t === 'do') {
        const next = tokens[i + 1] || '';
        if (opts.expectCount || /ticket|general|log|jan|passenger/.test(next) || tokens.includes('se') || tokens.includes('aaj')) {
          return 2;
        }
      }
    }

    return null;
  }

  function extractDestination(text, stations) {
    const rawClean = normalizeDigits(text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!rawClean) return null;

    // Remove "from secunderabad" / "secunderabad se" / "secunderabad nundi" origin mentions
    const tokens = rawClean.split(' ').filter((t) => !ORIGIN_STOPWORDS.has(t));
    const filteredTokens = tokens.filter((t) => !FILLER_STOPWORDS.has(t));

    // Build candidate phrases (1-gram and 2-gram) from filtered tokens, plus raw tokens
    const candidates = [];
    for (let i = 0; i < filteredTokens.length; i++) {
      candidates.push(filteredTokens[i]);
      if (i + 1 < filteredTokens.length) {
        candidates.push(`${filteredTokens[i]} ${filteredTokens[i + 1]}`);
      }
    }

    let bestMatch = null;
    let bestScore = Infinity;

    for (const station of stations) {
      const allAliases = [station.name.toLowerCase(), station.code.toLowerCase(), ...station.aliases.map((a) => a.toLowerCase())];

      for (const cand of candidates) {
        const candPhon = phoneticNormalize(cand);
        for (const alias of allAliases) {
          const aliasPhon = phoneticNormalize(alias);

          // Exact match
          if (cand === alias || candPhon === aliasPhon) {
            return { station, score: 0, matchedAlias: alias };
          }

          // Fuzzy match only for words of length >= 4
          if (cand.length >= 4 && alias.length >= 4) {
            const rawDist = levenshtein(cand, alias);
            const phonDist = levenshtein(candPhon, aliasPhon);
            const dist = Math.min(rawDist, phonDist);
            const maxAllowed = alias.length >= 7 ? 2 : 1;

            if (dist <= maxAllowed) {
              const normalizedScore = dist / Math.max(cand.length, alias.length);
              if (normalizedScore < bestScore) {
                bestScore = normalizedScore;
                bestMatch = { station, score: dist, matchedAlias: alias };
              }
            }
          }
        }
      }
    }

    return bestMatch;
  }

  function hasNextTrainIntent(text) {
    const tokens = tokenize(text);
    return tokens.some((t) => NEXT_TRAIN_KEYWORDS.includes(t));
  }

  function parseYesNo(text) {
    const tokens = tokenize(text);
    if (tokens.length === 0) return null;
    let yes = false;
    let no = false;
    for (const t of tokens) {
      if (YES_KEYWORDS.has(t)) yes = true;
      if (NO_KEYWORDS.has(t)) no = true;
    }
    if (no && !yes) return 'no';
    if (yes && !no) return 'yes';
    return null;
  }

  function parseTrainChoice(text, station) {
    if (!station || !station.trains || station.trains.length === 0) return null;
    const lower = normalizeDigits(text || '').toLowerCase();
    const tokens = tokenize(lower);

    if (tokens.some((t) => ['first', '1st', 'next', 'vachhe', 'agla', 'adutha', 'earliest', 'mundu', 'pehle'].includes(t))) {
      return station.trains[0];
    }
    if (tokens.some((t) => ['second', '2nd', 'rendava', 'doosra', 'dusra', 'irandavathu'].includes(t)) && station.trains[1]) {
      return station.trains[1];
    }
    if (tokens.some((t) => ['third', '3rd', 'last', 'moodava', 'teesra'].includes(t)) && station.trains[2]) {
      return station.trains[2];
    }

    // Match train number, time, or fuzzy train name
    for (const train of station.trains) {
      if (lower.includes(train.number)) return train;

      const timeDigits = train.time.replace(/[^0-9]/g, ''); // e.g., "230" from "2:30 PM"
      const spokenDigits = lower.replace(/[^0-9]/g, '');
      if (timeDigits && spokenDigits && spokenDigits.includes(timeDigits)) {
        return train;
      }

      const trainFirstWord = train.name.toLowerCase().split(' ')[0];
      for (const t of tokens) {
        if (t.length >= 4 && !['train', 'express', 'local'].includes(t)) {
          const dist = Math.min(
            levenshtein(t, trainFirstWord),
            levenshtein(phoneticNormalize(t), phoneticNormalize(trainFirstWord))
          );
          if (dist <= 2) return train;
        }
      }
    }

    return null;
  }

  function parseRepairTarget(text) {
    const tokens = tokenize(text);
    for (const t of tokens) {
      if (['station', 'destination', 'place', 'city', 'jagah', 'sthanam', 'ooru'].includes(t)) {
        return 'station';
      }
      if (['train', 'gaadi', 'express', 'timing', 'time', 'bandi', 'rail'].includes(t)) {
        return 'train';
      }
      if (['ticket', 'tickets', 'count', 'number', 'people', 'passengers', 'sankhya', 'kitne', 'enni', 'ethanai'].includes(t)) {
        return 'count';
      }
    }
    return null;
  }

  function isTerminateCommand(text) {
    const clean = normalizeDigits(text || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!clean) return false;
    return (
      /\bterminate(\s+session)?\b/.test(clean) ||
      /\bcancel\s+(booking|session|ticket|all)\b/.test(clean) ||
      /\bend\s+session\b/.test(clean) ||
      /\bstart\s+over\b/.test(clean) ||
      /\babort\s+(booking|session)\b/.test(clean)
    );
  }

  global.SWAYAM_NLP = {
    levenshtein,
    phoneticNormalize,
    detectExplicitLanguage,
    detectLanguage,
    extractTicketCount,
    extractDestination,
    hasNextTrainIntent,
    parseYesNo,
    parseTrainChoice,
    parseRepairTarget,
    isTerminateCommand
  };
})(window);
