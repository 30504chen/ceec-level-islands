/* ==========================================================================
   Local persistence & learning-state domain model
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var CONFIG = window.CEEC.CONFIG;
  var U = window.CEEC.Utils;

  var Store = {};
  var listeners = Object.create(null);
  var state = null;
  var memoryOnly = false;

  function nowISO() {
    return new Date().toISOString();
  }

  function todayKey() {
    var date = new Date();
    var month = String(date.getMonth() + 1);
    var day = String(date.getDate());
    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;
    return date.getFullYear() + '-' + month + '-' + day;
  }

  function defaultLevelState(level) {
    return {
      level: Number(level),
      visits: 0,
      quizCount: 0,
      answered: 0,
      correct: 0,
      wrong: 0,
      dontKnow: 0,
      totalTimeMs: 0,
      bestAccuracy: 0,
      lastAccuracy: null,
      lastPlayedAt: null,
      lastVisitedAt: null
    };
  }

  function defaultState() {
    var levels = {};
    CONFIG.levels.forEach(function (level) {
      levels[level.id] = defaultLevelState(level.id);
    });
    return {
      version: 1,
      createdAt: nowISO(),
      updatedAt: nowISO(),
      levels: levels,
      words: {},
      quizzes: [],
      reading: {},
      daily: { date: todayKey(), reviewed: 0, correct: 0 }
    };
  }

  function normalizeState(raw) {
    var base = defaultState();
    if (!raw || typeof raw !== 'object') return base;

    base.createdAt = typeof raw.createdAt === 'string' ? raw.createdAt : base.createdAt;
    base.updatedAt = typeof raw.updatedAt === 'string' ? raw.updatedAt : base.updatedAt;

    if (raw.levels && typeof raw.levels === 'object') {
      CONFIG.levels.forEach(function (level) {
        var incoming = raw.levels[level.id];
        if (incoming && typeof incoming === 'object') {
          base.levels[level.id] = Object.assign(base.levels[level.id], incoming, {
            level: level.id
          });
        }
      });
    }

    if (raw.words && typeof raw.words === 'object' && !Array.isArray(raw.words)) {
      Object.keys(raw.words).forEach(function (id) {
        var stat = raw.words[id];
        if (!stat || typeof stat !== 'object') return;
        base.words[id] = {
          seen: Number(stat.seen) || 0,
          correct: Number(stat.correct) || 0,
          wrong: Number(stat.wrong) || 0,
          dontKnow: Number(stat.dontKnow) || 0,
          streak: Number(stat.streak) || 0,
          status: stat.status === 'mastered' || stat.status === 'learning' ? stat.status : 'new',
          lastSeenAt: typeof stat.lastSeenAt === 'string' ? stat.lastSeenAt : null,
          lastResult: typeof stat.lastResult === 'string' ? stat.lastResult : null,
          masteredAt: typeof stat.masteredAt === 'string' ? stat.masteredAt : null,
          reviewInterval: Math.max(0, Number(stat.reviewInterval) || 0),
          reviewDueAt: typeof stat.reviewDueAt === 'string' ? stat.reviewDueAt : null,
          reviewReps: Math.max(0, Number(stat.reviewReps) || 0),
          reviewLapses: Math.max(0, Number(stat.reviewLapses) || 0)
        };
      });
    }

    if (raw.daily && typeof raw.daily === 'object' && raw.daily.date === todayKey()) {
      base.daily = {
        date: raw.daily.date,
        reviewed: Math.max(0, Number(raw.daily.reviewed) || 0),
        correct: Math.max(0, Number(raw.daily.correct) || 0)
      };
    }

    if (Array.isArray(raw.quizzes)) {
      base.quizzes = raw.quizzes.filter(function (quiz) {
        return quiz && typeof quiz === 'object' && CONFIG.isValidLevel(quiz.level);
      }).slice(0, CONFIG.historyLimit);
    }

    if (raw.reading && typeof raw.reading === 'object' && !Array.isArray(raw.reading)) {
      Object.keys(raw.reading).forEach(function (id) {
        var entry = raw.reading[id];
        if (!entry || typeof entry !== 'object') return;
        base.reading[id] = {
          passageId: String(id),
          level: Number(entry.level) || 0,
          score: Math.max(0, Number(entry.score) || 0),
          total: Math.max(0, Number(entry.total) || 0),
          attempts: Math.max(0, Number(entry.attempts) || 0),
          completedAt: typeof entry.completedAt === 'string' ? entry.completedAt : null
        };
      });
    }

    return base;
  }

  function load() {
    try {
      var raw = localStorage.getItem(CONFIG.storageKeys.state);
      if (!raw) return defaultState();
      state = normalizeState(U.safeJSON(raw, null));
      return state;
    } catch (error) {
      memoryOnly = true;
      return defaultState();
    }
  }

  function save() {
    if (!state) return false;
    state.updatedAt = nowISO();
    try {
      localStorage.setItem(CONFIG.storageKeys.state, JSON.stringify(state));
      memoryOnly = false;
      return true;
    } catch (error) {
      memoryOnly = true;
      return false;
    }
  }

  function emit(event, payload) {
    var callbacks = (listeners[event] || []).slice();
    callbacks.forEach(function (callback) {
      try {
        callback(payload);
      } catch (error) {
        if (window.CEEC.Errors) {
          window.CEEC.Errors.capture(error, 'store listener: ' + event);
        }
      }
    });
  }

  function getWordStat(id) {
    var stat = state.words[id];
    if (!stat) {
      return {
        seen: 0,
        correct: 0,
        wrong: 0,
        dontKnow: 0,
        streak: 0,
        status: 'new',
        lastSeenAt: null,
        lastResult: null,
        masteredAt: null,
        reviewInterval: 0,
        reviewDueAt: null,
        reviewReps: 0,
        reviewLapses: 0
      };
    }
    return Object.assign({}, stat);
  }

  function ensureWordStat(id) {
    if (!state.words[id]) {
      state.words[id] = {
        seen: 0,
        correct: 0,
        wrong: 0,
        dontKnow: 0,
        streak: 0,
        status: 'new',
        lastSeenAt: null,
        lastResult: null,
        masteredAt: null,
        reviewInterval: 0,
        reviewDueAt: null,
        reviewReps: 0,
        reviewLapses: 0
      };
    }
    return state.words[id];
  }

  function updateLevelAggregate(level, result) {
    var target = state.levels[level];
    if (!target) {
      target = defaultLevelState(level);
      state.levels[level] = target;
    }
    target.answered += 1;
    target.totalTimeMs += Math.max(0, Number(result.timeMs) || 0);
    if (result.isCorrect) {
      target.correct += 1;
    } else if (result.timedOut) {
      target.dontKnow += 1;
    } else {
      target.wrong += 1;
    }
  }

  Store.init = function () {
    state = load();
    return state;
  };

  Store.getState = function () {
    return state;
  };

  Store.isMemoryOnly = function () {
    return memoryOnly;
  };

  Store.getLevelState = function (level) {
    return Object.assign({}, state.levels[Number(level)] || defaultLevelState(level));
  };

  Store.visitLevel = function (level) {
    var id = Number(level);
    if (!CONFIG.isValidLevel(id)) return;
    var target = state.levels[id];
    target.visits += 1;
    target.lastVisitedAt = nowISO();
    save();
    emit('visit', { level: id });
  };

  Store.recordAnswer = function (word, result) {
    if (!word || !CONFIG.isValidLevel(word.level)) return null;
    var stat = ensureWordStat(word.id);
    var correct = !!result.isCorrect;
    var timedOut = !!result.timedOut;

    stat.seen += 1;
    stat.lastSeenAt = nowISO();
    stat.lastResult = correct ? 'correct' : (timedOut ? 'timeout' : 'wrong');

    if (correct) {
      stat.correct += 1;
      stat.streak += 1;
      if (stat.streak >= 3) {
        stat.status = 'mastered';
        if (!stat.masteredAt) stat.masteredAt = nowISO();
      } else if (stat.status === 'new') {
        stat.status = 'learning';
      }
    } else {
      if (timedOut) {
        stat.dontKnow += 1;
      } else {
        stat.wrong += 1;
      }
      stat.streak = 0;
      stat.status = 'learning';
      stat.masteredAt = null;
    }

    updateLevelAggregate(word.level, {
      isCorrect: correct,
      timedOut: timedOut,
      timeMs: result.timeMs
    });

    if (window.CEEC.SRS) window.CEEC.SRS.schedule(stat, correct);

    var today = todayKey();
    if (!state.daily || state.daily.date !== today) {
      state.daily = { date: today, reviewed: 0, correct: 0 };
    }
    state.daily.reviewed += 1;
    if (correct) state.daily.correct += 1;

    save();
    emit('answer', { word: word, result: result, stat: Object.assign({}, stat) });
    emit('change', { source: 'answer' });
    return Object.assign({}, stat);
  };

  Store.recordQuiz = function (record) {
    if (!record || !CONFIG.isValidLevel(record.level)) return null;

    var total = Number(record.total) || 0;
    var correct = Number(record.correct) || 0;
    var quiz = {
      id: 'quiz_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      level: Number(record.level),
      mode: record.mode === 'retry' ? 'retry' : (record.mode === 'review' ? 'review' : 'quick'),
      startedAt: record.startedAt || nowISO(),
      endedAt: record.endedAt || nowISO(),
      durationMs: Math.max(0, Number(record.durationMs) || 0),
      total: total,
      correct: correct,
      wrong: Number(record.wrong) || 0,
      dontKnow: Number(record.dontKnow) || 0,
      accuracy: total ? Math.round((correct / total) * 100) : 0,
      answers: Array.isArray(record.answers) ? record.answers.slice(0, 60) : []
    };

    var target = state.levels[quiz.level];
    target.quizCount += 1;
    target.bestAccuracy = Math.max(Number(target.bestAccuracy) || 0, quiz.accuracy);
    target.lastAccuracy = quiz.accuracy;
    target.lastPlayedAt = quiz.endedAt;

    state.quizzes.unshift(quiz);
    if (state.quizzes.length > CONFIG.historyLimit) {
      state.quizzes.length = CONFIG.historyLimit;
    }

    save();
    emit('quiz', { quiz: quiz });
    emit('change', { source: 'quiz' });
    return quiz;
  };

  Store.markMastered = function (wordId) {
    var stat = ensureWordStat(wordId);
    stat.status = 'mastered';
    stat.streak = Math.max(3, stat.streak);
    stat.masteredAt = nowISO();
    if (window.CEEC.SRS) {
      stat.reviewInterval = 30;
      stat.reviewReps = Math.max(Number(stat.reviewReps) || 0, 5);
      stat.reviewDueAt = new Date(Date.now() + 30 * 86400000).toISOString();
    }
    save();
    emit('word', { wordId: wordId, status: 'mastered' });
    emit('change', { source: 'word' });
  };

  Store.markLearning = function (wordId, options) {
    var opts = options || {};
    var stat = ensureWordStat(wordId);
    stat.status = 'learning';
    stat.streak = 0;
    stat.masteredAt = null;
    stat.lastSeenAt = nowISO();
    if (window.CEEC.SRS) {
      stat.reviewInterval = 0;
      stat.reviewReps = 0;
      stat.reviewDueAt = nowISO();
    }
    if (opts.countDontKnow) {
      stat.dontKnow += 1;
      stat.lastResult = 'dontknow';
    }
    save();
    emit('word', { wordId: wordId, status: 'learning' });
    emit('change', { source: 'word' });
  };

  Store.getLevelStats = function (level, words) {
    var id = Number(level);
    var list = words || (window.CEEC.VocabLoader ? window.CEEC.VocabLoader.getByLevel(id) : []);
    var mastered = 0;
    var seen = 0;
    var weak = 0;
    var weakWords = [];

    list.forEach(function (word) {
      var stat = getWordStat(word.id);
      if (stat.seen > 0) seen += 1;
      if (stat.status === 'mastered') {
        mastered += 1;
      }
      var mistakes = stat.wrong + stat.dontKnow;
      if (mistakes > 0 && stat.status !== 'mastered') {
        weak += 1;
        weakWords.push({ word: word, stat: stat, score: mistakes });
      }
    });

    weakWords.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.word.word.localeCompare(b.word.word);
    });

    var levelState = state.levels[id] || defaultLevelState(id);
    var answered = Number(levelState.answered) || 0;
    var accuracy = answered ? Math.round((Number(levelState.correct) / answered) * 100) : null;

    return {
      total: list.length,
      seen: seen,
      mastered: mastered,
      weak: weak,
      weakWords: weakWords,
      progress: list.length ? Math.round((mastered / list.length) * 100) : 0,
      accuracy: accuracy,
      bestAccuracy: levelState.quizCount ? levelState.bestAccuracy : null,
      quizCount: levelState.quizCount,
      answered: answered,
      correct: levelState.correct,
      wrong: levelState.wrong,
      dontKnow: levelState.dontKnow,
      lastPlayedAt: levelState.lastPlayedAt
    };
  };

  Store.getWeakWords = function (level, words) {
    return Store.getLevelStats(level, words).weakWords;
  };

  Store.getOverallStats = function () {
    var total = 0;
    var mastered = 0;
    var weak = 0;
    var answered = 0;
    var correct = 0;
    var quizCount = 0;

    CONFIG.levels.forEach(function (level) {
      var words = window.CEEC.VocabLoader ? window.CEEC.VocabLoader.getByLevel(level.id) : [];
      var stats = Store.getLevelStats(level.id, words);
      total += stats.total;
      mastered += stats.mastered;
      weak += stats.weak;
      answered += stats.answered;
      correct += stats.correct;
      quizCount += stats.quizCount;
    });

    return {
      total: total,
      mastered: mastered,
      weak: weak,
      answered: answered,
      correct: correct,
      quizCount: quizCount,
      progress: total ? Math.round((mastered / total) * 100) : 0,
      accuracy: answered ? Math.round((correct / answered) * 100) : null
    };
  };

  Store.getQuizzes = function (level) {
    if (level === undefined || level === null) return state.quizzes.slice();
    var id = Number(level);
    return state.quizzes.filter(function (quiz) { return quiz.level === id; });
  };

  Store.getDaily = function () {
    if (!state.daily || state.daily.date !== todayKey()) {
      return { date: todayKey(), reviewed: 0, correct: 0 };
    }
    return Object.assign({}, state.daily);
  };

  Store.recordReading = function (record) {
    if (!record || !record.passageId) return null;
    var prev = state.reading[record.passageId] || null;
    var score = Math.max(0, Math.round(Number(record.score) || 0));
    var total = Math.max(0, Math.round(Number(record.total) || 0));
    var entry = {
      passageId: String(record.passageId),
      level: Number(record.level) || 0,
      score: prev ? Math.max(prev.score, score) : score,
      total: total || (prev ? prev.total : 0),
      attempts: (prev ? prev.attempts : 0) + 1,
      completedAt: nowISO()
    };
    state.reading[entry.passageId] = entry;
    save();
    emit('reading', { reading: Object.assign({}, entry) });
    emit('change', { source: 'reading' });
    return Object.assign({}, entry);
  };

  Store.getReading = function (passageId) {
    return state.reading[passageId] ? Object.assign({}, state.reading[passageId]) : null;
  };

  Store.getAllReading = function () {
    return Object.assign({}, state.reading);
  };

  Store.resetProgress = function () {
    var oldCreatedAt = state.createdAt;
    state = defaultState();
    state.createdAt = oldCreatedAt;
    save();
    emit('reset', {});
    emit('change', { source: 'reset' });
  };

  Store.exportData = function () {
    return {
      app: CONFIG.appName,
      version: CONFIG.version,
      exportedAt: nowISO(),
      vocab: window.CEEC.VocabLoader ? window.CEEC.VocabLoader.getMeta() : null,
      state: state
    };
  };

  Store.on = function (event, callback) {
    if (typeof callback !== 'function') return function () {};
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(callback);
    return function () {
      var list = listeners[event];
      if (!list) return;
      var index = list.indexOf(callback);
      if (index !== -1) list.splice(index, 1);
    };
  };

  Store.off = function (event, callback) {
    var list = listeners[event];
    if (!list) return;
    var index = list.indexOf(callback);
    if (index !== -1) list.splice(index, 1);
  };

  Store.save = save;
  Store.getWordStat = getWordStat;
  window.CEEC.Store = Store;
}());
