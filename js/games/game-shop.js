/* ==========================================================================
   GameShop - shared coin shop for the four mini games.
   Coins come from CEEC.GameRewards; owned / equipped cosmetics persist in
   localStorage so every game sees the same wallet and profile.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var KEY = 'ceec.games.shop.v1';

  var ITEMS = [
    { id: 'wordbook', name: '錯字記錄本', icon: '📓', price: 150, kind: 'tool', desc: '把不會的單字收進工坊複習' },
    { id: 'review', name: '錯字本複習神器', icon: '🎯', price: 300, kind: 'tool', desc: '從錯字本隨機抽 5／10／20 個單字聽寫' }
  ];

  var listeners = [];
  var modal = null;
  var state = load();

  function load() {
    var base = { owned: [], equipped: '' };
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return base;
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return base;
      var owned = Array.isArray(parsed.owned)
        ? parsed.owned.filter(function (id) {
            return ITEMS.some(function (item) { return item.id === id; });
          })
        : [];
      var equippedItem = itemById(parsed.equipped);
      var equipped = equippedItem && equippedItem.kind !== 'tool' && owned.indexOf(parsed.equipped) !== -1
        ? parsed.equipped
        : '';
      return {
        owned: owned,
        equipped: equipped
      };
    } catch (error) {
      return base;
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (error) { /* noop */ }
  }

  function emit() {
    listeners.slice().forEach(function (callback) {
      try { callback(Shop.getState()); } catch (error) { /* noop */ }
    });
  }

  function itemById(id) {
    return ITEMS.filter(function (item) { return item.id === id; })[0] || null;
  }

  function coins() {
    return window.CEEC.GameRewards ? window.CEEC.GameRewards.getCoins() : 0;
  }

  function render() {
    if (!modal) return;
    var equipped = itemById(state.equipped);
    var wallet = coins();

    var rows = ITEMS.map(function (item) {
      var isTool = item.kind === 'tool';
      var owned = state.owned.indexOf(item.id) !== -1;
      var active = !isTool && state.equipped === item.id;
      var action;
      if (isTool && owned) {
        action = '<button type="button" class="shop-btn is-owned" disabled>已擁有</button>';
      } else if (active) {
        action = '<button type="button" class="shop-btn is-current" disabled>使用中</button>';
      } else if (owned) {
        action = '<button type="button" class="shop-btn" data-shop-action="equip" data-id="' + item.id + '">使用</button>';
      } else {
        var enough = wallet >= item.price;
        action = '<button type="button" class="shop-btn is-buy" data-shop-action="buy" data-id="' + item.id + '"' + (enough ? '' : ' disabled') + '>' +
          (enough ? '購買 🪙' + item.price : '金幣不足 🪙' + item.price) + '</button>';
      }
      return [
        '<li class="shop-item' + (active ? ' is-active' : '') + '">',
        '  <span class="shop-icon" aria-hidden="true">' + item.icon + '</span>',
        '  <div class="shop-item-copy"><strong>' + item.name + '</strong><small>' + item.desc + '</small></div>',
        action,
        '</li>'
      ].join('');
    }).join('');

    modal.innerHTML = [
      '<div class="shop-sheet" role="dialog" aria-modal="true" aria-labelledby="shop-title">',
      '  <header class="shop-head">',
      '    <div><p class="shop-kicker">SHARED SHOP</p><h2 id="shop-title">共用金幣商店</h2></div>',
      '    <button type="button" class="shop-close" data-shop-action="close" aria-label="關閉">✕</button>',
      '  </header>',
      '  <p class="shop-wallet">🪙 <strong>' + wallet + '</strong> 金幣' +
        (equipped ? '　·　目前身分：' + equipped.icon + ' ' + equipped.name : '') + '</p>',
      '  <ul class="shop-items">' + rows + '</ul>',
      '  <p class="shop-note">金幣由單字大富翁、單字 1010!、單字工坊、鬆餅店風雲共用；工具會在工坊解鎖新區塊。</p>',
      '</div>'
    ].join('');
  }

  var Shop = {
    items: ITEMS.slice(),

    getState: function () {
      return { owned: state.owned.slice(), equipped: state.equipped };
    },

    getEquipped: function () {
      var item = itemById(state.equipped);
      return item && item.kind !== 'tool' ? item : null;
    },

    hasItem: function (id) {
      return state.owned.indexOf(id) !== -1;
    },

    getCoins: coins,

    init: function (element) {
      modal = element;
      if (!modal) return;
      modal.addEventListener('click', function (event) {
        if (event.target === modal) {
          Shop.close();
          return;
        }
        var button = event.target.closest ? event.target.closest('[data-shop-action]') : null;
        if (!button) return;
        var action = button.getAttribute('data-shop-action');
        if (action === 'close') Shop.close();
        else if (action === 'buy') Shop.buy(button.getAttribute('data-id'));
        else if (action === 'equip') Shop.equip(button.getAttribute('data-id'));
      });
    },

    open: function () {
      if (!modal) return;
      render();
      modal.hidden = false;
    },

    close: function () {
      if (modal) modal.hidden = true;
    },

    buy: function (id) {
      var item = itemById(id);
      if (!item || state.owned.indexOf(id) !== -1) return false;
      if (!window.CEEC.GameRewards || !window.CEEC.GameRewards.spendCoins(item.price)) return false;
      state.owned.push(id);
      if (item.kind !== 'tool') state.equipped = id;
      save();
      emit();
      render();
      return true;
    },

    equip: function (id) {
      if (state.owned.indexOf(id) === -1) return false;
      state.equipped = id;
      save();
      emit();
      render();
      return true;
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

  window.CEEC.GameShop = Shop;
}());
