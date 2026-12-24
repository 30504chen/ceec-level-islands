/* ==========================================================================
   SRS - lightweight spaced-repetition scheduler for the vocabulary island.
   Stores its state on each word stat (reviewInterval / reviewDueAt / reps /
   lapses) so it survives with the existing localStorage progress model.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var DAY = 86400000;
  var STEPS = [1, 3, 7, 14, 30, 60, 120];

  function now() {
    return Date.now();
  }

  function dueTime(value) {
    var time = value ? Date.parse(value) : 0;
    return isNaN(time) ? 0 : time;
  }

  var SRS = { STEPS: STEPS };

  SRS.isDue = function (stat) {
    if (!stat || !stat.seen) return false;
    var due = dueTime(stat.reviewDueAt);
    if (due > 0) return due <= now();
    if (stat.status === 'mastered') return false;
    return stat.status === 'learning' || (stat.wrong + stat.dontKnow) > 0;
  };

  SRS.schedule = function (stat, correct) {
    if (!stat) return stat;
    var reps = Number(stat.reviewReps) || 0;
    if (correct) {
      reps += 1;
      var interval = STEPS[Math.min(reps - 1, STEPS.length - 1)] || 1;
      stat.reviewInterval = interval;
      stat.reviewReps = reps;
      stat.reviewDueAt = new Date(now() + interval * DAY).toISOString();
    } else {
      stat.reviewInterval = 0;
      stat.reviewReps = 0;
      stat.reviewLapses = (Number(stat.reviewLapses) || 0) + 1;
      stat.reviewDueAt = new Date(now()).toISOString();
    }
    return stat;
  };

  SRS.entries = function (limit) {
    var Vocab = window.CEEC.VocabLoader;
    var Store = window.CEEC.Store;
    var CONFIG = window.CEEC.CONFIG;
    if (!Vocab || !Store || !CONFIG) return [];

    var list = [];
    CONFIG.levels.forEach(function (level) {
      Vocab.getByLevel(level.id).forEach(function (word) {
        var stat = Store.getWordStat(word.id);
        if (!SRS.isDue(stat)) return;
        list.push({
          word: word,
          stat: stat,
          level: level.id,
          mistakes: (stat.wrong || 0) + (stat.dontKnow || 0),
          due: dueTime(stat.reviewDueAt)
        });
      });
    });

    list.sort(function (a, b) {
      if (b.mistakes !== a.mistakes) return b.mistakes - a.mistakes;
      return a.due - b.due;
    });
    return typeof limit === 'number' ? list.slice(0, limit) : list;
  };

  SRS.getDueWords = function (limit) {
    return SRS.entries(limit || 20).map(function (item) { return item.word; });
  };

  SRS.getDueCount = function () {
    return SRS.entries().length;
  };

  window.CEEC.SRS = SRS;
}());
