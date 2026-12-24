/* ==========================================================================
   Units - splits each vocabulary level into 20-word learning units and
   derives progress / unlock state from the existing word stats.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var UNIT_SIZE = 20;
  var Units = { SIZE: UNIT_SIZE };

  Units.getUnits = function (levelId, words) {
    var list = words || (window.CEEC.VocabLoader ? window.CEEC.VocabLoader.getByLevel(levelId) : []);
    var result = [];
    for (var i = 0; i < list.length; i += UNIT_SIZE) {
      result.push({
        index: result.length,
        number: result.length + 1,
        level: Number(levelId),
        start: i,
        end: Math.min(i + UNIT_SIZE, list.length),
        words: list.slice(i, i + UNIT_SIZE)
      });
    }
    return result;
  };

  Units.getStatus = function (unit) {
    var Store = window.CEEC.Store;
    var total = unit.words.length;
    var mastered = 0;
    var cleared = 0;
    var seen = 0;

    unit.words.forEach(function (word) {
      var stat = Store ? Store.getWordStat(word.id) : null;
      if (!stat) return;
      if (stat.seen > 0) seen += 1;
      if (stat.correct > 0) cleared += 1;
      if (stat.status === 'mastered') mastered += 1;
    });

    return {
      total: total,
      mastered: mastered,
      cleared: cleared,
      seen: seen,
      progress: total ? Math.round((cleared / total) * 100) : 0,
      done: total > 0 && cleared >= Math.ceil(total * 0.8)
    };
  };

  Units.getMap = function (levelId, words) {
    var unlocked = true;
    return Units.getUnits(levelId, words).map(function (unit) {
      var status = Units.getStatus(unit);
      var item = Object.assign({}, unit, status, { unlocked: unlocked });
      unlocked = unlocked && status.done;
      return item;
    });
  };

  Units.getCurrent = function (levelId, words) {
    var map = Units.getMap(levelId, words);
    return map.filter(function (unit) { return unit.unlocked && !unit.done; })[0] ||
      map[map.length - 1] || null;
  };

  Units.getSummary = function (levelId, words) {
    var map = Units.getMap(levelId, words);
    var current = map.filter(function (unit) { return unit.unlocked && !unit.done; })[0];
    return {
      total: map.length,
      done: map.filter(function (unit) { return unit.done; }).length,
      current: current ? current.index : Math.max(0, map.length - 1),
      map: map
    };
  };

  window.CEEC.Units = Units;
}());
