/* ==========================================================================
   Homestead & Forge - farm, mine, craft and sell while practising words.
   Every action asks a vocabulary question (cloze / listening / translation).
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var Vocab = window.CEEC.GameVocab;
  var Rewards = window.CEEC.GameRewards;
  var Shop = window.CEEC.GameShop;
  var Wordbook = window.CEEC.GameWordbook;

  var STORAGE_KEY = 'ceec.games.homestead.v1';
  var GROW_MS = 60000;

  var MATERIALS = {
    wood: { name: '原木', icon: '🪵' },
    flax: { name: '亞麻', icon: '🌾' },
    herb: { name: '草藥', icon: '🌿' },
    iron: { name: '鐵礦', icon: '⛏️' },
    copper: { name: '銅礦', icon: '🟤' },
    crystal: { name: '魔力水晶', icon: '💎' },
    sword: { name: '鐵劍', icon: '🗡️' },
    potion: { name: '藥水', icon: '🧪' },
    charm: { name: '護符', icon: '🔮' }
  };

  var CROPS = ['wood', 'flax', 'herb'];

  var VEINS = [
    { material: 'iron', name: '鐵礦脈', icon: '⛏️' },
    { material: 'copper', name: '銅礦脈', icon: '🪨' },
    { material: 'crystal', name: '水晶洞', icon: '💎' }
  ];

  var RECIPES = [
    { id: 'sword', name: '鐵劍', icon: '🗡️', cost: { wood: 1, iron: 1 }, sell: 80 },
    { id: 'potion', name: '藥水', icon: '🧪', cost: { herb: 2, crystal: 1 }, sell: 120 },
    { id: 'charm', name: '護符', icon: '🔮', cost: { flax: 1, copper: 2 }, sell: 100 }
  ];

  function emptyInventory() {
    var bag = {};
    Object.keys(MATERIALS).forEach(function (key) { bag[key] = 0; });
    return bag;
  }

  function defaultState() {
    return {
      version: 1,
      inventory: emptyInventory(),
      plots: [
        { state: 'empty' },
        { state: 'empty' },
        { state: 'empty' }
      ]
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      var parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultState();
      var base = defaultState();
      Object.keys(parsed).forEach(function (key) { base[key] = parsed[key]; });
      base.inventory = Object.assign(emptyInventory(), parsed.inventory || {});
      base.plots = Array.isArray(parsed.plots) && parsed.plots.length === 3
        ? parsed.plots.slice(0, 3)
        : base.plots;
      delete base.titles;
      delete base.activeTitle;
      return base;
    } catch (error) {
      return defaultState();
    }
  }

  function levenshtein(a, b) {
    var rows = a.length + 1;
    var cols = b.length + 1;
    var grid = [];
    var r;
    var c;
    for (r = 0; r < rows; r += 1) {
      grid[r] = [r];
      for (c = 1; c < cols; c += 1) grid[r][c] = 0;
    }
    for (c = 0; c < cols; c += 1) grid[0][c] = c;
    for (r = 1; r < rows; r += 1) {
      for (c = 1; c < cols; c += 1) {
        var cost = a[r - 1] === b[c - 1] ? 0 : 1;
        grid[r][c] = Math.min(grid[r - 1][c] + 1, grid[r][c - 1] + 1, grid[r - 1][c - 1] + cost);
      }
    }
    return grid[rows - 1][cols - 1];
  }

  function formatSeconds(ms) {
    var total = Math.max(0, Math.ceil(ms / 1000));
    var minutes = Math.floor(total / 60);
    var seconds = total % 60;
    return minutes + ':' + String(seconds).padStart(2, '0');
  }

  function Homestead(options) {
    this.opts = options || {};
    this.host = this.opts.root || document.getElementById('game-root');
    if (!this.host) return;
    this.root = document.createElement('div');
    this.root.className = 'hs-host';
    this.host.appendChild(this.root);
    this.levelId = 1;
    this.state = loadState();
    this.quiz = null;
    this.reviewCount = 5;
    this.reviewQueue = [];
    this.reviewTotal = 0;
    this.reviewCorrect = 0;
    this.toastTimer = null;
    this._unsubscribe = null;
    this._shopUnsubscribe = null;
    this._wordbookUnsubscribe = null;
    this.build();
    this.bind();
    this.timer = setInterval(this.refreshPlots.bind(this), 1000);
    this.renderAll();
  }

  Homestead.prototype.build = function () {
    this.root.innerHTML = [
      '<div class="hs-shell">',
      '  <div class="hs-hud">',
      '    <div class="hs-coins"><span aria-hidden="true">🪙</span> <strong data-role="coins">0</strong></div>',
      '    <div class="hs-bag" data-role="bag"></div>',

      '  </div>',
      '  <div class="hs-scroll" data-role="scroll">',
      '    <section class="hs-zone hs-zone-farm" data-zone="farm">',
      '      <header><span class="hs-zone-icon" aria-hidden="true">🌱</span><div><h3>農田</h3><p>播種前先答題，等 60 秒收成。</p></div></header>',
      '      <div class="hs-plots" data-role="plots"></div>',
      '    </section>',
      '    <section class="hs-zone hs-zone-mine" data-zone="mine">',
      '      <header><span class="hs-zone-icon" aria-hidden="true">⛏️</span><div><h3>礦坑</h3><p>敲礦脈，答對就拿素材。</p></div></header>',
      '      <div class="hs-veins" data-role="veins"></div>',
      '    </section>',
      '    <section class="hs-zone hs-zone-forge" data-zone="forge">',
      '      <header><span class="hs-zone-icon" aria-hidden="true">🔥</span><div><h3>合成台</h3><p>備齊素材，通過中翻英才可鍛造。</p></div></header>',
      '      <div class="hs-recipes" data-role="recipes"></div>',
      '    </section>',
      '    <section class="hs-zone hs-zone-shop" data-zone="shop">',
      '      <header><span class="hs-zone-icon" aria-hidden="true">🏪</span><div><h3>商店</h3><p>把成品換成金幣，或買個稱號。</p></div></header>',
      '      <div class="hs-shop" data-role="shop"></div>',
      '    </section>',
      '    <section class="hs-zone hs-zone-notebook" data-zone="notebook" hidden>',
      '      <header><span class="hs-zone-icon" aria-hidden="true">📓</span><div><h3>錯字本</h3><p>從 1010 記下來、還不會寫的單字。</p></div></header>',
      '      <div class="hs-notebook" data-role="notebook"></div>',
      '    </section>',
      '    <section class="hs-zone hs-zone-review" data-zone="review" hidden>',
      '      <header><span class="hs-zone-icon" aria-hidden="true">🎯</span><div><h3>錯字本複習神器</h3><p>從錯字本隨機抽單字，聽寫複習。</p></div></header>',
      '      <div class="hs-review" data-role="review"></div>',
      '    </section>',
      '  </div>',
      '  <nav class="hs-dock" aria-label="快速跳轉">',
      '    <button type="button" data-zone-jump="farm">農田</button>',
      '    <button type="button" data-zone-jump="mine">礦坑</button>',
      '    <button type="button" data-zone-jump="forge">合成</button>',
      '    <button type="button" data-zone-jump="shop">商店</button>',
      '    <button type="button" data-zone-jump="notebook" data-role="notebook-jump" hidden>錯字本</button>',
      '    <button type="button" data-zone-jump="review" data-role="review-jump" hidden>複習</button>',
      '  </nav>',
      '  <p class="hs-toast" data-role="toast" aria-live="polite"></p>',
      '  <div class="hs-modal" data-role="modal" hidden></div>',
      '</div>'
    ].join('\n');
  };

  Homestead.prototype.bind = function () {
    var self = this;
    this.root.addEventListener('click', function (event) {
      if (!event.target.closest) return;
      var action = event.target.closest('[data-action]');
      if (action) {
        self.handleAction(action.getAttribute('data-action'), action);
        return;
      }
      var jump = event.target.closest('[data-zone-jump]');
      if (jump) {
        var zone = self.root.querySelector('[data-zone="' + jump.getAttribute('data-zone-jump') + '"]');
        if (zone) zone.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      }
    });
    this.root.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter') return;
      if (event.target.getAttribute('data-role') === 'quiz-input') {
        event.preventDefault();
        self.submitQuiz();
      }
    });
    this.root.addEventListener('change', function (event) {
      if (event.target.getAttribute('data-role') === 'review-count') {
        self.reviewCount = Number(event.target.value) || 5;
      }
    });
    if (Rewards && Rewards.onChange) {
      this._unsubscribe = Rewards.onChange(function () { self.updateCoins(); });
    }
    if (Shop && Shop.onChange) {
      this._shopUnsubscribe = Shop.onChange(function () {
        self.renderNotebook();
        self.renderReview();
      });
    }
    if (Wordbook && Wordbook.onChange) {
      this._wordbookUnsubscribe = Wordbook.onChange(function () {
        self.renderNotebook();
        self.renderReview();
      });
    }
  };

  Homestead.prototype.destroy = function () {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    if (this._unsubscribe) this._unsubscribe();
    if (this._shopUnsubscribe) this._shopUnsubscribe();
    if (this._wordbookUnsubscribe) this._wordbookUnsubscribe();
    if (this.root && this.root.parentNode) this.root.parentNode.removeChild(this.root);
  };

  Homestead.prototype.setLevel = function (level) {
    this.levelId = Number(level);
    if (this.quiz) this.closeModal();
  };

  Homestead.prototype.save = function () {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); } catch (error) { /* noop */ }
  };

  Homestead.prototype.renderAll = function () {
    this.renderPlots();
    this.renderVeins();
    this.renderRecipes();
    this.renderShop();
    this.renderNotebook();
    this.renderReview();
    this.renderBag();
    this.updateCoins();
  };

  Homestead.prototype.updateCoins = function () {
    var node = this.root.querySelector('[data-role="coins"]');
    if (node) node.textContent = String(Rewards ? Rewards.getCoins() : 0);
  };

  Homestead.prototype.renderBag = function () {
    var bag = this.root.querySelector('[data-role="bag"]');
    if (!bag) return;
    var inventory = this.state.inventory;
    bag.innerHTML = Object.keys(MATERIALS).filter(function (key) {
      return inventory[key] > 0;
    }).map(function (key) {
      return '<span class="hs-bag-item" title="' + MATERIALS[key].name + '">' + MATERIALS[key].icon + ' ' + inventory[key] + '</span>';
    }).join('') || '<span class="hs-bag-empty">背包空空的</span>';
  };

  Homestead.prototype.renderPlots = function () {
    var self = this;
    var node = this.root.querySelector('[data-role="plots"]');
    if (!node) return;
    node.innerHTML = this.state.plots.map(function (plot, index) {
      if (plot.state === 'empty') {
        return [
          '<button type="button" class="hs-plot is-empty" data-action="plant" data-index="' + index + '">',
          '  <span class="hs-plot-icon" aria-hidden="true">🟫</span>',
          '  <strong>播種</strong>',
          '  <small>先答一題</small>',
          '</button>'
        ].join('');
      }
      if (plot.state === 'growing') {
        var remaining = Math.max(0, GROW_MS - (Date.now() - plot.plantedAt));
        return [
          '<div class="hs-plot is-growing">',
          '  <span class="hs-plot-icon" aria-hidden="true">' + (MATERIALS[plot.crop] ? MATERIALS[plot.crop].icon : '🌱') + '</span>',
          '  <strong>生長中</strong>',
          '  <small data-remaining="' + index + '">' + formatSeconds(remaining) + '</small>',
          '</div>'
        ].join('');
      }
      return [
        '<button type="button" class="hs-plot is-ready" data-action="harvest" data-index="' + index + '">',
        '  <span class="hs-plot-icon" aria-hidden="true">' + (MATERIALS[plot.crop] ? MATERIALS[plot.crop].icon : '🌱') + '</span>',
        '  <strong>收成</strong>',
        '  <small>' + (MATERIALS[plot.crop] ? MATERIALS[plot.crop].name : '素材') + '</small>',
        '</button>'
      ].join('');
    }).join('');
  };

  Homestead.prototype.refreshPlots = function () {
    var self = this;
    var changed = false;
    this.state.plots.forEach(function (plot, index) {
      if (plot.state !== 'growing') return;
      var remaining = GROW_MS - (Date.now() - plot.plantedAt);
      if (remaining <= 0) {
        plot.state = 'ready';
        changed = true;
        return;
      }
      var node = self.root.querySelector('[data-remaining="' + index + '"]');
      if (node) node.textContent = formatSeconds(remaining);
    });
    if (changed) {
      this.save();
      this.renderPlots();
    }
  };

  Homestead.prototype.renderVeins = function () {
    var self = this;
    var node = this.root.querySelector('[data-role="veins"]');
    if (!node) return;
    node.innerHTML = VEINS.map(function (vein, index) {
      return [
        '<button type="button" class="hs-vein" data-action="mine" data-index="' + index + '">',
        '  <span class="hs-vein-icon" aria-hidden="true">' + vein.icon + '</span>',
        '  <strong>' + vein.name + '</strong>',
        '  <small>庫存 ' + (self.state.inventory[vein.material] || 0) + '</small>',
        '</button>'
      ].join('');
    }).join('');
  };

  Homestead.prototype.renderRecipes = function () {
    var self = this;
    var node = this.root.querySelector('[data-role="recipes"]');
    if (!node) return;
    node.innerHTML = RECIPES.map(function (recipe) {
      var can = Object.keys(recipe.cost).every(function (key) {
        return (self.state.inventory[key] || 0) >= recipe.cost[key];
      });
      var cost = Object.keys(recipe.cost).map(function (key) {
        return MATERIALS[key].icon + ' ' + MATERIALS[key].name + ' ×' + recipe.cost[key];
      }).join('＋');
      return [
        '<div class="hs-recipe">',
        '  <div class="hs-recipe-head"><span aria-hidden="true">' + recipe.icon + '</span><strong>' + recipe.name + '</strong><em>庫存 ' + (self.state.inventory[recipe.id] || 0) + '</em></div>',
        '  <p class="hs-recipe-cost">' + cost + '</p>',
        '  <button type="button" class="hs-btn" data-action="craft" data-recipe="' + recipe.id + '"' + (can ? '' : ' disabled') + '>',
        can ? '鍛造（中翻英）' : '素材不足',
        '  </button>',
        '</div>'
      ].join('');
    }).join('');
  };

  Homestead.prototype.renderShop = function () {
    var self = this;
    var node = this.root.querySelector('[data-role="shop"]');
    if (!node) return;
    var products = RECIPES.map(function (recipe) {
      var count = self.state.inventory[recipe.id] || 0;
      return [
        '<div class="hs-shop-row">',
        '  <span>' + recipe.icon + ' ' + recipe.name + ' ×' + count + '</span>',
        '  <button type="button" class="hs-btn hs-btn-sell" data-action="sell" data-product="' + recipe.id + '"' + (count > 0 ? '' : ' disabled') + '>賣出 🪙' + recipe.sell + '</button>',
        '</div>'
      ].join('');
    }).join('');
    node.innerHTML = '<h4>成品</h4>' + products;
  };

  Homestead.prototype.hasWordbook = function () {
    if (!Shop) return false;
    if (typeof Shop.hasItem === 'function') return Shop.hasItem('wordbook');
    var state = Shop.getState ? Shop.getState() : null;
    return !!state && state.owned.indexOf('wordbook') !== -1;
  };

  Homestead.prototype.renderNotebook = function () {
    var zone = this.root.querySelector('[data-zone="notebook"]');
    var jump = this.root.querySelector('[data-role="notebook-jump"]');
    var owned = this.hasWordbook();
    if (zone) zone.hidden = !owned;
    if (jump) jump.hidden = !owned;
    if (!owned) return;

    var node = this.root.querySelector('[data-role="notebook"]');
    if (!node) return;
    var list = Wordbook ? Wordbook.list() : [];
    if (!list.length) {
      node.innerHTML = '<p class="hs-notebook-empty">還沒有記錄任何單字。在 1010 遇到不會的單字時，按「記到錯字本」就會出現在這裡。</p>';
      return;
    }
    var rows = list.map(function (item) {
      var pos = item.pos && item.pos !== '—' ? '<em>' + U.escapeHTML(item.pos) + '</em> ' : '';
      return [
        '<li>',
        '  <div><strong>' + U.escapeHTML(item.word) + '</strong> ' + pos + '<span>' + U.escapeHTML(item.meaning) + '</span></div>',
        '  <small>Level ' + (item.level || '?') + '</small>',
        '  <button type="button" class="hs-btn hs-btn-remove" data-action="wordbook-remove" data-word="' + U.escapeHTML(item.word) + '">移除</button>',
        '</li>'
      ].join('');
    }).join('');
    node.innerHTML = [
      '<div class="hs-notebook-head"><strong>' + list.length + ' 個單字</strong><button type="button" class="hs-btn" data-action="wordbook-clear">清空</button></div>',
      '<ul class="hs-notebook-list">' + rows + '</ul>'
    ].join('');
  };

  Homestead.prototype.hasReviewTool = function () {
    if (!Shop) return false;
    if (typeof Shop.hasItem === 'function') return Shop.hasItem('review');
    var state = Shop.getState ? Shop.getState() : null;
    return !!state && state.owned.indexOf('review') !== -1;
  };

  Homestead.prototype.renderReview = function () {
    var self = this;
    var zone = this.root.querySelector('[data-zone="review"]');
    var jump = this.root.querySelector('[data-role="review-jump"]');
    var owned = this.hasReviewTool();
    if (zone) zone.hidden = !owned;
    if (jump) jump.hidden = !owned;
    if (!owned) return;

    var node = this.root.querySelector('[data-role="review"]');
    if (!node) return;
    var count = Wordbook ? Wordbook.count() : 0;
    var options = [5, 10, 20].map(function (value) {
      return '<option value="' + value + '"' + (value === self.reviewCount ? ' selected' : '') + '>' + value + '</option>';
    }).join('');
    node.innerHTML = [
      '<p class="hs-review-note">錯字本目前有 ' + count + ' 個單字，每次隨機抽一份來聽寫。</p>',
      '<div class="hs-review-controls">',
      '  <label>抽 <select class="hs-select" data-role="review-count">' + options + '</select> 個單字</label>',
      '  <button type="button" class="hs-btn hs-btn-primary" data-action="review-start"' + (count ? '' : ' disabled') + '>開始聽寫</button>',
      '</div>'
    ].join('');
  };

  Homestead.prototype.handleAction = function (action, button) {
    if (action === 'review-start') {
      this.startReview();
    } else if (action === 'plant') {
      this.plant(Number(button.getAttribute('data-index')));
    } else if (action === 'harvest') {
      this.harvest(Number(button.getAttribute('data-index')));
    } else if (action === 'mine') {
      this.mine(Number(button.getAttribute('data-index')));
    } else if (action === 'craft') {
      this.craft(button.getAttribute('data-recipe'));
    } else if (action === 'sell') {
      this.sell(button.getAttribute('data-product'));
    } else if (action === 'wordbook-remove') {
      this.removeWordbook(button.getAttribute('data-word'));
    } else if (action === 'wordbook-clear') {
      this.clearWordbook();
    } else if (action === 'quiz-submit') {
      this.submitQuiz();
    } else if (action === 'quiz-reveal') {
      this.revealQuiz();
    } else if (action === 'quiz-next') {
      this.nextQuiz();
    } else if (action === 'quiz-wordbook') {
      this.addQuizWordToWordbook();
    } else if (action === 'quiz-speak') {
      if (this.quiz) this.speak(this.quiz.word.word);
    } else if (action === 'quiz-close') {
      this.closeModal();
    }
  };

  Homestead.prototype.toast = function (message) {
    var node = this.root.querySelector('[data-role="toast"]');
    if (!node) return;
    node.textContent = message;
    node.classList.add('is-visible');
    if (this.toastTimer) clearTimeout(this.toastTimer);
    var self = this;
    this.toastTimer = setTimeout(function () { node.classList.remove('is-visible'); }, 2200);
  };

  /* ------------------------------ actions ------------------------------ */
  Homestead.prototype.plant = function (index) {
    var self = this;
    var plot = this.state.plots[index];
    if (!plot || plot.state !== 'empty') return;
    this.openQuiz('farm', function () {
      plot.state = 'growing';
      plot.crop = CROPS[Math.floor(Math.random() * CROPS.length)];
      plot.plantedAt = Date.now();
      self.save();
      self.renderPlots();
      self.toast('種下了 ' + MATERIALS[plot.crop].name + '，60 秒後收成。');
    });
  };

  Homestead.prototype.harvest = function (index) {
    var plot = this.state.plots[index];
    if (!plot || plot.state !== 'ready') return;
    var gained = 2 + Math.floor(Math.random() * 2);
    this.state.inventory[plot.crop] = (this.state.inventory[plot.crop] || 0) + gained;
    this.toast('收成 ' + MATERIALS[plot.crop].name + ' ×' + gained);
    this.state.plots[index] = { state: 'empty' };
    this.save();
    this.renderAll();
  };

  Homestead.prototype.mine = function (index) {
    var self = this;
    var vein = VEINS[index];
    if (!vein) return;
    this.openQuiz('mine', function () {
      self.state.inventory[vein.material] = (self.state.inventory[vein.material] || 0) + 1;
      self.save();
      self.renderAll();
      self.toast('挖到 ' + MATERIALS[vein.material].name + ' ×1');
    });
  };

  Homestead.prototype.craft = function (recipeId) {
    var self = this;
    var recipe = RECIPES.filter(function (item) { return item.id === recipeId; })[0];
    if (!recipe) return;
    var can = Object.keys(recipe.cost).every(function (key) {
      return (self.state.inventory[key] || 0) >= recipe.cost[key];
    });
    if (!can) return;
    this.openQuiz('forge', function () {
      Object.keys(recipe.cost).forEach(function (key) {
        self.state.inventory[key] -= recipe.cost[key];
      });
      self.state.inventory[recipe.id] = (self.state.inventory[recipe.id] || 0) + 1;
      self.save();
      self.renderAll();
      self.toast('鍛造成功：' + recipe.name + '！');
    });
  };

  Homestead.prototype.sell = function (productId) {
    var recipe = RECIPES.filter(function (item) { return item.id === productId; })[0];
    if (!recipe || (this.state.inventory[productId] || 0) <= 0) return;
    this.state.inventory[productId] -= 1;
    if (Rewards) Rewards.addCoins(recipe.sell);
    this.save();
    this.renderAll();
    this.toast('賣出 ' + recipe.name + '，獲得 🪙' + recipe.sell);
  };

  Homestead.prototype.removeWordbook = function (word) {
    if (Wordbook && Wordbook.remove(word)) {
      this.renderNotebook();
      this.toast('已從錯字本移除「' + word + '」。');
    }
  };

  Homestead.prototype.clearWordbook = function () {
    if (Wordbook && Wordbook.clear()) {
      this.renderNotebook();
      this.toast('錯字本已清空。');
    }
  };

  /* -------------------------------- quiz ------------------------------- */
  Homestead.prototype.speak = function (text) {
    if (!text || !('speechSynthesis' in window)) return false;
    try {
      window.speechSynthesis.cancel();
      var utterance = new window.SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
      return true;
    } catch (error) {
      return false;
    }
  };

  Homestead.prototype.startReview = function () {
    var list = Wordbook ? Wordbook.list() : [];
    if (!list.length) {
      this.toast('錯字本還是空的，先記一些單字吧。');
      return;
    }
    var wanted = Number(this.reviewCount) || 5;
    for (var i = list.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = list[i];
      list[i] = list[j];
      list[j] = temp;
    }
    this.reviewQueue = list.slice(0, Math.min(wanted, list.length));
    this.reviewTotal = this.reviewQueue.length;
    this.reviewCorrect = 0;
    this.openReviewNext();
  };

  Homestead.prototype.openReviewNext = function () {
    var word = this.reviewQueue.shift();
    if (!word) {
      var total = this.reviewTotal;
      var correct = this.reviewCorrect;
      this.closeModal();
      this.toast('複習完成：' + correct + ' / ' + total + ' 答對。');
      return;
    }
    this.quiz = {
      kind: 'review',
      word: word,
      mode: 'listen',
      onSuccess: null,
      tries: 0,
      added: true,
      revealed: false,
      solved: false
    };
    this.renderQuiz();
    this.speak(word.word);
  };

  Homestead.prototype.openQuiz = function (kind, onSuccess) {
    var word = Vocab ? Vocab.pickRandom(this.levelId) : null;
    if (!word) {
      this.toast('這個 Level 沒有單字。');
      return;
    }
    var mode;
    if (kind === 'forge') {
      mode = 'translate';
    } else if (word.example && new RegExp('\\b' + word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(word.example)) {
      mode = Math.random() < 0.55 ? 'cloze' : 'listen';
    } else {
      mode = 'listen';
    }
    this.quiz = {
      kind: kind,
      word: word,
      mode: mode,
      onSuccess: onSuccess,
      tries: 0,
      added: false,
      revealed: false,
      solved: false
    };
    this.renderQuiz();
    if (mode === 'listen') this.speak(word.word);
  };

  Homestead.prototype.renderQuiz = function () {
    var quiz = this.quiz;
    if (!quiz) return;
    var word = quiz.word;
    var prompt = '';
    var hint = '';
    var extra = '';

    if (quiz.mode === 'cloze') {
      var pattern = new RegExp('\\b' + word.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
      prompt = String(word.example).replace(pattern, '＿＿＿＿');
      hint = '句子填空 · ' + word.word.length + ' 個字母';
    } else if (quiz.mode === 'listen') {
      prompt = '聽發音，拼出單字';
      hint = '這個字有 ' + word.word.length + ' 個字母';
      if (quiz.kind === 'review') {
        var current = this.reviewTotal - this.reviewQueue.length;
        hint = '第 ' + current + ' / ' + this.reviewTotal + ' 題 · ' + hint;
      }
      if (!('speechSynthesis' in window)) {
        hint = word.meaning + ' · ' + word.word.length + ' 個字母 · 首字母 ' + word.word.charAt(0).toUpperCase();
      }
      if (!quiz.revealed) {
        extra = '<button type="button" class="hs-btn hs-btn-listen" data-action="quiz-speak">🔊 再聽一次</button>';
      }
    } else {
      prompt = '把中文翻成英文：' + word.meaning;
      hint = '中翻英 · ' + word.word.length + ' 個字母';
    }

    var kicker = quiz.kind === 'farm'
      ? 'FARM'
      : (quiz.kind === 'mine' ? 'MINE' : (quiz.kind === 'review' ? 'REVIEW' : 'FORGE'));
    var actions = [];
    if (quiz.revealed) {
      if (!quiz.solved && this.hasWordbook() && !quiz.added) {
        actions.push('<button type="button" class="hs-btn" data-action="quiz-wordbook">加入錯字本</button>');
      }
      var nextLabel;
      if (quiz.kind === 'review') {
        nextLabel = this.reviewQueue.length ? '下一個' : '完成';
      } else {
        nextLabel = quiz.solved
          ? (quiz.kind === 'farm' ? '播種' : (quiz.kind === 'mine' ? '開採' : '鍛造'))
          : '下一個';
      }
      actions.push('<button type="button" class="hs-btn hs-btn-primary" data-action="quiz-next">' + nextLabel + '</button>');
    } else {
      actions.push('<button type="button" class="hs-btn hs-btn-primary" data-action="quiz-submit">確認</button>');
      actions.push('<button type="button" class="hs-btn" data-action="quiz-reveal">解答</button>');
    }

    var answer = quiz.revealed
      ? [
          '<div class="hs-answer' + (quiz.solved ? ' is-correct' : '') + '">',
          '  <p class="hs-answer-label">' + (quiz.solved ? '答對了！' : '答案是') + '</p>',
          '  <p class="hs-answer-word">' + U.escapeHTML(word.word) + '</p>',
          '  <p class="hs-answer-meaning">' + U.escapeHTML(word.meaning) + '</p>',
          '</div>'
        ].join('')
      : '';
    var input = quiz.revealed
      ? ''
      : '<input class="hs-input" data-role="quiz-input" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="輸入英文答案">';
    var feedback = quiz.revealed
      ? '<p class="hs-feedback' + (quiz.solved ? ' is-good' : ' is-error') + '" data-role="quiz-feedback">' +
        (quiz.solved ? '' : '按「下一個」換一題。') + '</p>'
      : '<p class="hs-feedback" data-role="quiz-feedback"></p>';

    this.openModal([
      '<div class="hs-quiz-head">',
      '  <p class="hs-kicker">' + kicker + ' QUIZ</p>',
      '  <button type="button" class="hs-quiz-close" data-action="quiz-close" aria-label="關閉">✕</button>',
      '</div>',
      '<h3>' + (quiz.kind === 'farm'
        ? '播種前的單字考驗'
        : (quiz.kind === 'mine'
          ? '開採前的單字考驗'
          : (quiz.kind === 'review' ? '錯字本聽寫複習' : '鍛造前的翻譯考驗'))) + '</h3>',
      '<p class="hs-prompt">' + U.escapeHTML(prompt) + '</p>',
      '<p class="hs-hint">' + U.escapeHTML(hint) + '</p>',
      extra,
      input,
      answer,
      feedback,
      '<div class="hs-actions">' + actions.join('') + '</div>'
    ].join(''), 'hs-modal-quiz');

    var inputNode = this.root.querySelector('[data-role="quiz-input"]');
    if (inputNode) setTimeout(function () { try { inputNode.focus(); } catch (error) { /* noop */ } }, 60);
  };

  Homestead.prototype.submitQuiz = function () {
    var quiz = this.quiz;
    if (!quiz || quiz.revealed) return;
    var input = this.root.querySelector('[data-role="quiz-input"]');
    if (!input) return;
    var value = input.value.trim().toLowerCase();
    if (!value) return;

    var answer = quiz.word.word.toLowerCase();
    var correct = value === answer || (answer.length > 4 && levenshtein(value, answer) <= 1);

    if (correct) {
      if (Rewards) Rewards.grant({ coins: 0, score: 5, learnedWords: [quiz.word] });
      if (quiz.kind === 'review') this.reviewCorrect += 1;
      quiz.revealed = true;
      quiz.solved = true;
      this.renderQuiz();
      return;
    }

    quiz.tries += 1;
    quiz.revealed = true;
    quiz.solved = false;
    this.renderQuiz();
  };

  Homestead.prototype.revealQuiz = function () {
    var quiz = this.quiz;
    if (!quiz || quiz.revealed) return;
    quiz.revealed = true;
    quiz.solved = false;
    this.renderQuiz();
  };

  Homestead.prototype.nextQuiz = function () {
    var quiz = this.quiz;
    if (!quiz) return;
    if (quiz.kind === 'review') {
      this.openReviewNext();
      return;
    }
    if (quiz.solved) {
      var callback = quiz.onSuccess;
      this.closeModal();
      if (callback) callback();
      return;
    }
    this.openQuiz(quiz.kind, quiz.onSuccess);
  };

  Homestead.prototype.addQuizWordToWordbook = function () {
    var quiz = this.quiz;
    if (!quiz || quiz.added || quiz.solved || !this.hasWordbook()) return;
    if (Wordbook) Wordbook.add(quiz.word);
    quiz.added = true;
    this.renderQuiz();
  };

  Homestead.prototype.openModal = function (html, className) {
    var modal = this.root.querySelector('[data-role="modal"]');
    if (!modal) return;
    modal.hidden = false;
    modal.className = 'hs-modal' + (className ? ' ' + className : '');
    modal.innerHTML = '<div class="hs-sheet">' + html + '</div>';
  };

  Homestead.prototype.closeModal = function () {
    var modal = this.root.querySelector('[data-role="modal"]');
    if (!modal) return;
    modal.hidden = true;
    modal.innerHTML = '';
    modal.className = 'hs-modal';
    this.quiz = null;
  };

  window.CEEC.Homestead = Homestead;
}());
