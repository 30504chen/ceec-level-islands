/* ==========================================================================
   GameRewards - shared coin / score / learning bridge for mini games
   Public contract: grant({ coins, score, learnedWords })
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var CONFIG = window.CEEC.CONFIG;
  var STORAGE_KEY = 'ceec.games.economy.v1';
  var listeners = [];
  var state = { coins: 0, lifetimeCoins: 0, totalScore: 0, rewards: [] };

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      state.coins = Math.max(0, Math.round(Number(parsed.coins) || 0));
      state.lifetimeCoins = Math.max(0, Math.round(Number(parsed.lifetimeCoins) || 0));
      state.totalScore = Math.max(0, Math.round(Number(parsed.totalScore) || 0));
      state.rewards = Array.isArray(parsed.rewards) ? parsed.rewards.slice(0, 30) : [];
    } catch (error) {
      /* storage is optional */
    }
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      /* quota / private mode: keep in-memory */
    }
  }

  function emit() {
    listeners.slice().forEach(function (callback) {
      try {
        callback(Rewards.getState());
      } catch (error) {
        if (window.CEEC.Errors) window.CEEC.Errors.capture(error, 'game rewards listener');
      }
    });
  }

  function applyCoins(amount) {
    var value = Math.round(Number(amount) || 0);
    state.coins = Math.max(0, state.coins + value);
    if (value > 0) state.lifetimeCoins += value;
    return state.coins;
  }

  var Rewards = {
    getState: function () {
      return {
        coins: state.coins,
        lifetimeCoins: state.lifetimeCoins,
        totalScore: state.totalScore,
        rewards: state.rewards.slice()
      };
    },

    getCoins: function () {
      return state.coins;
    },

    addCoins: function (amount) {
      applyCoins(amount);
      save();
      emit();
      return state.coins;
    },

    spendCoins: function (amount) {
      var cost = Math.max(0, Math.round(Number(amount) || 0));
      if (state.coins < cost) return false;
      state.coins -= cost;
      save();
      emit();
      return true;
    },

    /* 統一獎勵入口：coins 進錢包、score 進統計、learnedWords 寫入單字學習紀錄 */
    grant: function (payload) {
      var data = payload || {};
      var coins = Math.max(0, Math.round(Number(data.coins) || 0));
      var score = Math.max(0, Math.round(Number(data.score) || 0));
      var learned = Array.isArray(data.learnedWords) ? data.learnedWords : [];

      applyCoins(coins);
      state.totalScore += score;

      var recorded = 0;
      learned.forEach(function (word) {
        if (!word || !word.id || !CONFIG.isValidLevel(word.level)) return;
        if (window.CEEC.Store && window.CEEC.Store.recordAnswer) {
          window.CEEC.Store.recordAnswer(word, {
            isCorrect: true,
            timedOut: false,
            timeMs: 0
          });
          recorded += 1;
        }
      });

      state.rewards.unshift({
        at: new Date().toISOString(),
        coins: coins,
        score: score,
        learnedWords: recorded
      });
      state.rewards = state.rewards.slice(0, 30);
      save();
      emit();
      return { coins: state.coins, learnedWords: recorded };
    },

    onChange: function (callback) {
      if (typeof callback !== 'function') return function () {};
      listeners.push(callback);
      return function () {
        var index = listeners.indexOf(callback);
        if (index !== -1) listeners.splice(index, 1);
      };
    },

    reset: function () {
      state = { coins: 0, lifetimeCoins: 0, totalScore: 0, rewards: [] };
      save();
      emit();
    }
  };

  load();
  window.CEEC.GameRewards = Rewards;
}());
