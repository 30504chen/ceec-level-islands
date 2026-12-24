/* ==========================================================================
   GameVocab - shared vocabulary adapter for mini games
   Prefers the embedded 7000-word dataset (window.CEEC.GAME_VOCAB) and falls
   back to the app's VocabLoader. Each level is randomly sampled once per
   page load so games get a manageable pool.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var GameVocab = {};

  // 每個 Level 隨機抽 120 字；改成 0 就使用該 Level 的全部單字。
  var SAMPLE_PER_LEVEL = 120;
  var levelCache = Object.create(null);

  function normalize(word) {
    if (!word || typeof word !== 'object') return null;
    var text = String(word.word || '').trim();
    if (!text) return null;
    var meaning = word.meaning || word.meaning_zh || '';
    var example = word.example || '';
    if (!example && Array.isArray(word.examples) && word.examples.length) {
      example = String(word.examples[0].en || '').trim();
    }
    return {
      id: word.id,
      level: Number(word.level),
      word: text,
      pos: word.pos || '—',
      meaning: meaning,
      example: example,
      phonetic: word.phonetic || ''
    };
  }

  function sourceWords(level) {
    if (Array.isArray(window.CEEC.GAME_VOCAB)) {
      return level
        ? window.CEEC.GAME_VOCAB.filter(function (word) { return Number(word.level) === Number(level); })
        : window.CEEC.GAME_VOCAB.slice();
    }
    var loader = window.CEEC.VocabLoader;
    if (!loader) return [];
    return level ? loader.getByLevel(level) : loader.getWords();
  }

  function shuffle(list) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function wordsForLevel(level) {
    var key = String(level);
    if (levelCache[key]) return levelCache[key].slice();
    var normalized = sourceWords(level).map(normalize).filter(Boolean);
    if (SAMPLE_PER_LEVEL > 0 && normalized.length > SAMPLE_PER_LEVEL) {
      normalized = shuffle(normalized).slice(0, SAMPLE_PER_LEVEL);
    }
    levelCache[key] = normalized;
    return normalized.slice();
  }

  GameVocab.getWords = function (level) {
    if (level) return wordsForLevel(level);
    return sourceWords().map(normalize).filter(Boolean);
  };

  GameVocab.getSource = function () {
    return Array.isArray(window.CEEC.GAME_VOCAB) ? 'ceec-7000' : 'app-loader';
  };

  GameVocab.clearCache = function () {
    levelCache = Object.create(null);
  };

  GameVocab.getExamples = function (word) {
    // 目前 App 只保留單一 example 字串；examples 陣列的中文翻譯在載入時被丟掉。
    var text = word && word.example ? String(word.example).trim() : '';
    return text ? [{ en: text, zh: '' }] : [];
  };

  GameVocab.pickRandom = function (level, exclude) {
    var words = GameVocab.getWords(level);
    var blocked = exclude || {};
    var pool = words.filter(function (word) { return !blocked[word.word]; });
    if (!pool.length) pool = words;
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  window.CEEC.GameVocab = GameVocab;
}());
