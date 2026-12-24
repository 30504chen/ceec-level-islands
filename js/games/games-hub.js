/* ==========================================================================
   Games hub - top-bar game switcher, level dropdown and shared shop chip.
   Mounts one mini game at a time inside games.html.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};

  var GAMES = [
    { id: 'wordopoly', num: '01', name: '單字大富翁', short: '大富翁', en: 'Wordopoly GO!', kicker: 'GAME 01 · BOARD', ctor: 'Wordopoly' },
    { id: 'word1010', num: '02', name: '單字 1010!', short: '1010', en: 'Word 1010!', kicker: 'GAME 02 · BLOCKS', ctor: 'Word1010' },
    { id: 'homestead', num: '03', name: '單字工坊', short: '工坊', en: 'Homestead & Forge', kicker: 'GAME 03 · CRAFT', ctor: 'Homestead' },
    { id: 'karen', num: '04', name: '鬆餅店風雲', short: '鬆餅店', en: 'Karen Buster', kicker: 'GAME 04 · CAFE', ctor: 'KarenBuster' }
  ];

  var current = null;
  var currentId = null;
  var currentLevel = 1;

  function gameById(id) {
    return GAMES.filter(function (game) { return game.id === id; })[0] || GAMES[0];
  }

  function renderSwitcher() {
    var node = document.getElementById('games-switch');
    if (!node) return;
    node.innerHTML = GAMES.map(function (game) {
      var active = game.id === currentId;
      return [
        '<button type="button" data-game="' + game.id + '"',
        ' class="' + (active ? 'is-active' : '') + '"',
        ' aria-pressed="' + (active ? 'true' : 'false') + '">',
        game.short,
        '</button>'
      ].join('');
    }).join('');
  }

  function updateLevelUi() {
    var select = document.getElementById('game-level-select');
    if (select) select.value = String(currentLevel);
    var chip = document.getElementById('game-level-name');
    if (chip) chip.textContent = 'Level ' + currentLevel;
  }

  function updateShopChip() {
    var coinsNode = document.querySelector('[data-shop-coins]');
    var rewards = window.CEEC.GameRewards;
    if (coinsNode && rewards) coinsNode.textContent = String(rewards.getCoins());
  }

  function mount(id) {
    var meta = gameById(id);
    if (currentId === meta.id && current) return;
    if (current && current.destroy) {
      try { current.destroy(); } catch (error) { /* keep the hub alive */ }
    }
    current = null;
    currentId = meta.id;

    var root = document.getElementById('game-root');
    if (!root) return;
    root.innerHTML = '';

    var Ctor = window.CEEC[meta.ctor];
    if (!Ctor) {
      root.innerHTML = '<p class="games-error">載入失敗：' + meta.ctor + ' 不存在。</p>';
      return;
    }

    current = new Ctor({ root: root });
    if (current.setLevel) current.setLevel(currentLevel);

    var title = document.getElementById('game-title');
    var subtitle = document.getElementById('game-subtitle');
    var kicker = document.getElementById('game-kicker');
    if (title) title.textContent = meta.name;
    if (subtitle) subtitle.textContent = meta.en;
    if (kicker) kicker.textContent = meta.kicker;

    renderSwitcher();
    updateLevelUi();
    try {
      history.replaceState(null, '', '#' + meta.id);
    } catch (error) {
      window.location.hash = meta.id;
    }
  }

  function setLevel(level) {
    var next = Number(level);
    if (!next || next < 1 || next > 6) return;
    currentLevel = next;
    updateLevelUi();
    if (current && current.setLevel) current.setLevel(next);
  }

  window.CEEC.GamesHub = {
    init: function () {
      document.addEventListener('click', function (event) {
        var target = event.target;
        if (!target || !target.closest) return;
        var gameButton = target.closest('[data-game]');
        if (gameButton) mount(gameButton.getAttribute('data-game'));
      });

      var select = document.getElementById('game-level-select');
      if (select) {
        select.addEventListener('change', function () { setLevel(select.value); });
      }

      var shopButton = document.getElementById('open-shop');
      if (shopButton) {
        shopButton.addEventListener('click', function () {
          if (window.CEEC.GameShop) window.CEEC.GameShop.open();
        });
      }

      if (window.CEEC.GameShop) {
        window.CEEC.GameShop.init(document.getElementById('shop-modal'));
        window.CEEC.GameShop.onChange(updateShopChip);
      }
      if (window.CEEC.GameRewards) {
        window.CEEC.GameRewards.onChange(updateShopChip);
      }

      setLevel(1);
      var initial = String(window.location.hash || '').replace('#', '') || 'wordopoly';
      mount(initial);
      updateShopChip();
    }
  };
}());
