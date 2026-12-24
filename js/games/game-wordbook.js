/* ==========================================================================
   GameWordbook - shared "wrong word" notebook for the mini games.
   Words recorded in Word 1010 are stored here and shown in the homestead
   workshop after the notebook tool is bought in the shared shop.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var KEY = 'ceec.games.wordbook.v1';
  var MAX_ENTRIES = 300;
  var listeners = [];

  function normalize(raw) {
    if (!raw || typeof raw !== 'object') return null;
    var word = String(raw.word || '').trim();
    if (!word) return null;
    return {
      word: word,
      meaning: String(raw.meaning || ''),
      pos: String(raw.pos || ''),
      level: Number(raw.level) || 0,
      addedAt: Number(raw.addedAt) || Date.now()
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalize).filter(Boolean).slice(0, MAX_ENTRIES);
    } catch (error) {
      return [];
    }
  }

  var entries = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(entries)); } catch (error) { /* noop */ }
  }

  function emit() {
    listeners.slice().forEach(function (callback) {
      try { callback(Wordbook.list()); } catch (error) { /* noop */ }
    });
  }

  var Wordbook = {
    add: function (raw) {
      var entry = normalize(raw);
      if (!entry) return false;
      var key = entry.word.toLowerCase();
      entries = entries.filter(function (item) {
        return item.word.toLowerCase() !== key;
      });
      entries.unshift(entry);
      if (entries.length > MAX_ENTRIES) entries.length = MAX_ENTRIES;
      save();
      emit();
      return true;
    },

    remove: function (word) {
      var key = String(word || '').toLowerCase();
      var before = entries.length;
      entries = entries.filter(function (item) {
        return item.word.toLowerCase() !== key;
      });
      if (entries.length === before) return false;
      save();
      emit();
      return true;
    },

    clear: function () {
      if (!entries.length) return false;
      entries = [];
      save();
      emit();
      return true;
    },

    has: function (word) {
      var key = String(word || '').toLowerCase();
      return entries.some(function (item) {
        return item.word.toLowerCase() === key;
      });
    },

    list: function () {
      return entries.map(function (item) { return Object.assign({}, item); });
    },

    count: function () {
      return entries.length;
    },

    onChange: function (callback) {
      if (typeof callback !== 'function') return function () {};
      listeners.push(callback);
      return function () {
        var index = listeners.indexOf(callback);
        if (index !== -1) listeners.splice(index, 1);
      };
    }
  };

  window.CEEC.GameWordbook = Wordbook;
}());
