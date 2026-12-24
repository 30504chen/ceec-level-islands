/* ==========================================================================
   Wordopoly GO! - dictation earns dice, dice move the token around a 5x5
   island board, cells grant coins / buildings / chance cards / bonus dice.
   State lives in localStorage; coins live in CEEC.GameRewards.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var Vocab = window.CEEC.GameVocab;
  var Rewards = window.CEEC.GameRewards;
  var Shop = window.CEEC.GameShop;
  var Wordbook = window.CEEC.GameWordbook;

  var STORAGE_KEY = 'ceec.games.wordopoly.v1';
  var MAX_BUILDING = 3;
  var MAX_ROLL_DICE = 6;
  var SERIES_REWARDS = [150, 200, 250];

  var ISLANDS = [
    {
      name: '椰林碼頭',
      subtitle: 'Coconut Harbor',
      stamp: '01',
      cells: [
        { type: 'coin' },
        { type: 'chance' },
        { type: 'build', name: '海角燈塔', cardIcon: '🗼', cost: [15, 30, 50] },
        { type: 'dice' },
        { type: 'coin' },
        { type: 'build', name: '老木碼頭', cardIcon: '⚓', cost: [20, 35, 55] },
        { type: 'chance' },
        { type: 'coin' },
        { type: 'dice' },
        { type: 'build', name: '觀海望樓', cardIcon: '🔭', cost: [25, 40, 60] },
        { type: 'coin' },
        { type: 'chance' },
        { type: 'build', name: '海風市集', cardIcon: '🏪', cost: [30, 45, 65] },
        { type: 'dice' },
        { type: 'coin' },
        { type: 'build', name: '貝殼小屋', cardIcon: '🐚', cost: [35, 50, 70] }
      ]
    },
    {
      name: '霜糖山城',
      subtitle: 'Sugar Mountain',
      stamp: '02',
      cells: [
        { type: 'coin' },
        { type: 'build', name: '糖廠', cardIcon: '🏭', cost: [20, 35, 55] },
        { type: 'chance' },
        { type: 'dice' },
        { type: 'coin' },
        { type: 'build', name: '鐘樓', cardIcon: '🕰️', cost: [25, 40, 60] },
        { type: 'chance' },
        { type: 'coin' },
        { type: 'dice' },
        { type: 'build', name: '玻璃溫室', cardIcon: '🌿', cost: [30, 45, 65] },
        { type: 'coin' },
        { type: 'chance' },
        { type: 'build', name: '舊書店', cardIcon: '📚', cost: [35, 50, 70] },
        { type: 'dice' },
        { type: 'coin' },
        { type: 'build', name: '山城劇院', cardIcon: '🎭', cost: [40, 55, 75] }
      ]
    },
    {
      name: '星砂海岸',
      subtitle: 'Starlight Shore',
      stamp: '03',
      cells: [
        { type: 'coin' },
        { type: 'build', name: '星砂燈塔', cardIcon: '🗼', cost: [25, 40, 60] },
        { type: 'chance' },
        { type: 'dice' },
        { type: 'coin' },
        { type: 'build', name: '潮汐碼頭', cardIcon: '⚓', cost: [30, 45, 65] },
        { type: 'chance' },
        { type: 'coin' },
        { type: 'dice' },
        { type: 'build', name: '望星塔', cardIcon: '🔭', cost: [35, 50, 70] },
        { type: 'coin' },
        { type: 'chance' },
        { type: 'build', name: '夜光市集', cardIcon: '🏮', cost: [40, 55, 75] },
        { type: 'dice' },
        { type: 'coin' },
        { type: 'build', name: '月光小屋', cardIcon: '🌙', cost: [45, 60, 80] }
      ]
    }
  ];

  var CHANCE_CARDS = [
    { text: '在圖書館撿到學霸筆記，獲得 +60 金幣。', coins: 60 },
    { text: '半夜背單字太激動，吵醒室友，賠償精神損失 -40 金幣。', coins: -40 },
    { text: '老師稱讚你的發音，送你 1 顆骰子。', dice: 1 },
    { text: '公車坐過站，多走了兩站，-20 金幣。', coins: -20 },
    { text: '在便利商店撿到零錢，+30 金幣。', coins: 30 },
    { text: '單字小考滿分，老師多給你一顆骰子！', dice: 1 },
    { text: '忘記帶傘被雨淋，感冒看醫生 -30 金幣。', coins: -30 },
    { text: '幫同學翻譯句子，獲得 +50 金幣。', coins: 50 },
    { text: '在捷運上讓座，阿嬤塞給你 +25 金幣。', coins: 25 },
    { text: '睡前滑手機滑太久，隔天考試寫錯字，-15 金幣。', coins: -15 }
  ];

  function emptyCards() {
    return [false, false, false, false, false];
  }

  function defaultState() {
    return {
      version: 2,
      island: 0,
      position: 0,
      dice: 0,
      buildings: {},
      cards: [emptyCards(), emptyCards(), emptyCards()],
      seriesClaimed: [false, false, false],
      learned: [],
      muted: false,
      stats: { rolls: 0, correct: 0, wrong: 0 }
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
      base.version = 2;
      base.island = Math.max(0, Math.min(ISLANDS.length - 1, Number(parsed.island) || 0));
      base.buildings = parsed.buildings && typeof parsed.buildings === 'object' ? parsed.buildings : {};
      base.cards = [0, 1, 2].map(function (index) {
        var saved = parsed.cards && Array.isArray(parsed.cards[index]) ? parsed.cards[index] : [];
        return emptyCards().map(function (unused, slot) { return !!saved[slot]; });
      });
      base.seriesClaimed = [0, 1, 2].map(function (index) {
        return !!(parsed.seriesClaimed && parsed.seriesClaimed[index]);
      });
      base.learned = Array.isArray(parsed.learned) ? parsed.learned.slice(0, 60) : [];
      base.stats = Object.assign(base.stats, parsed.stats || {});
      return base;
    } catch (error) {
      return defaultState();
    }
  }

  function canSpeak() {
    return 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  }

  function speakWord(text) {
    if (!canSpeak() || !text) return false;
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
  }

  /* 5x5 外圈 16 格，從左上角順時針。 */
  function cellPosition(index) {
    if (index < 5) return [1, index + 1];
    if (index < 8) return [index - 3, 5];
    if (index < 13) return [5, 5 - (index - 8)];
    return [5 - (index - 12), 1];
  }

  function iconFor(type, cell) {
    if (type === 'coin') return '🪙';
    if (type === 'build') return (cell && cell.cardIcon) || '🏗️';
    if (type === 'chance') return '❓';
    return '🎲';
  }

  function labelFor(cell) {
    if (cell.type === 'coin') return '金幣';
    if (cell.type === 'build') return cell.name || '地標';
    if (cell.type === 'chance') return '命運';
    return '骰子';
  }

  /* ====================================================================== */
  function Wordopoly(options) {
    this.opts = options || {};
    this.root = this.opts.root || document.getElementById('wordopoly-root');
    this.levelId = null;
    this.words = [];
    this.state = loadState();
    this.rollCount = 1;
    this.busy = false;
    this.dictation = { word: null, revealed: false, startedAt: 0 };
    this.audioCtx = null;
    this._onClick = this.handleClick.bind(this);
    this._onKeydown = this.handleKeydown.bind(this);
    this._unsubscribe = null;

    if (!this.root) return;
    this.buildShell();
    this.bind();
    this.renderAll();
  }

  Wordopoly.prototype.buildShell = function () {
    this.root.innerHTML = [
      '<div class="wp-shell">',
      '  <div class="wp-hud">',
      '    <div class="wp-hud-coins" title="金幣"><span aria-hidden="true">🪙</span><strong data-role="coins">0</strong></div>',
      '    <div class="wp-hud-island">',
      '      <div class="wp-hud-island-top"><strong data-role="island-name">椰林碼頭</strong><span data-role="island-stamp">01</span></div>',
      '      <div class="wp-progress" role="progressbar" aria-label="島嶼建設進度"><i data-role="island-progress"></i></div>',
      '    </div>',
      '    <div class="wp-hud-actions">',
      '      <button type="button" class="wp-icon-btn wp-card-btn" data-action="cards" aria-label="卡片收藏" title="卡片收藏">🃏<span data-role="card-count">0/5</span></button>',
      '      <button type="button" class="wp-icon-btn" data-action="learned" aria-label="已學單字" title="已學單字">📖</button>',
      '      <button type="button" class="wp-icon-btn" data-action="mute" aria-label="音效開關" title="音效開關" data-role="mute">🔊</button>',
      '      <button type="button" class="wp-icon-btn" data-action="reset" aria-label="重置進度" title="重置進度">↺</button>',
      '    </div>',
      '  </div>',
      '  <div class="wp-board" data-role="board" aria-label="單字大富翁棋盤"></div>',
      '  <div class="wp-feed" data-role="feed" aria-live="polite"></div>',
      '  <div class="wp-modal" data-role="modal" hidden></div>',
      '</div>'
    ].join('\n');
  };

  Wordopoly.prototype.bind = function () {
    var self = this;
    this.root.addEventListener('click', this._onClick);
    this.root.addEventListener('keydown', this._onKeydown);
    if (Rewards && Rewards.onChange) {
      this._unsubscribe = Rewards.onChange(function () { self.updateHud(); });
    }
  };

  Wordopoly.prototype.destroy = function () {
    if (!this.root) return;
    this.root.removeEventListener('click', this._onClick);
    this.root.removeEventListener('keydown', this._onKeydown);
    if (this._unsubscribe) this._unsubscribe();
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (error) { /* noop */ }
    }
  };

  Wordopoly.prototype.setLevel = function (levelId) {
    this.levelId = Number(levelId);
    this.words = Vocab ? Vocab.getWords(this.levelId) : [];
    this.closeModal();
    this.updateHud();
  };

  Wordopoly.prototype.setActive = function (active) {
    this.active = !!active;
    if (!this.active && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (error) { /* noop */ }
    }
  };

  Wordopoly.prototype.island = function () {
    return ISLANDS[this.state.island] || ISLANDS[0];
  };

  Wordopoly.prototype.cardsFor = function (islandIndex) {
    var index = islandIndex === undefined ? this.state.island : islandIndex;
    if (!Array.isArray(this.state.cards[index])) this.state.cards[index] = emptyCards();
    return this.state.cards[index];
  };

  Wordopoly.prototype.cardCount = function () {
    return this.cardsFor().filter(Boolean).length;
  };

  Wordopoly.prototype.hasCard = function (index) {
    return !!this.cardsFor()[index];
  };

  Wordopoly.prototype.isSeriesComplete = function () {
    return this.cardCount() >= 5;
  };

  Wordopoly.prototype.save = function () {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); } catch (error) { /* noop */ }
  };

  Wordopoly.prototype.renderAll = function () {
    this.renderBoard();
    this.updateCells();
    this.renderToken();
    this.updateHud();
  };

  Wordopoly.prototype.renderBoard = function () {
    var board = this.root.querySelector('[data-role="board"]');
    if (!board) return;
    var island = this.island();
    var html = [
      '<div class="wp-center">',
      '  <div class="wp-dice-count"><span aria-hidden="true">🎲</span> × <strong data-role="dice">0</strong></div>',
      '  <div class="wp-die" data-role="die" aria-hidden="true">1</div>',
      '  <div class="wp-roll-picker" data-role="roll-picker">',
      '    <button type="button" class="wp-roll-btn" data-action="roll-minus" data-role="roll-minus" aria-label="減少骰子">−</button>',
      '    <span>擲 <strong data-role="roll-count">1</strong> 顆</span>',
      '    <button type="button" class="wp-roll-btn" data-action="roll-plus" data-role="roll-plus" aria-label="增加骰子">＋</button>',
      '  </div>',
      '  <button type="button" class="wp-main-btn" data-action="primary" data-role="primary">聽寫賺骰子</button>',
      '  <p class="wp-center-note" data-role="center-note">答對 1 題 = 1 顆骰子</p>',
      '</div>'
    ].join('');

    island.cells.forEach(function (cell, index) {
      var pos = cellPosition(index);
      html += [
        '<div class="wp-cell wp-cell-' + cell.type + '" data-cell="' + index + '"',
        ' style="grid-row:' + pos[0] + ';grid-column:' + pos[1] + '">',
        '  <span class="wp-cell-icon" aria-hidden="true">' + iconFor(cell.type, cell) + '</span>',
        '  <span class="wp-cell-label">' + U.escapeHTML(labelFor(cell)) + '</span>',
        '  <span class="wp-cell-stars" data-stars="' + index + '"></span>',
        '</div>'
      ].join('');
    });

    board.innerHTML = html;
  };

  Wordopoly.prototype.updateCells = function () {
    var island = this.island();
    var self = this;
    island.cells.forEach(function (cell, index) {
      var node = self.root.querySelector('[data-stars="' + index + '"]');
      if (!node) return;
      if (cell.type !== 'build') {
        node.textContent = '';
        return;
      }
      var level = Number(self.state.buildings[index]) || 0;
      var carded = self.hasCard(index);
      node.textContent = '★'.repeat(level) + '☆'.repeat(MAX_BUILDING - level) + (carded ? ' 🃏' : '');
      var cellNode = self.root.querySelector('[data-cell="' + index + '"]');
      if (cellNode) {
        cellNode.classList.toggle('is-complete', level >= MAX_BUILDING);
        cellNode.classList.toggle('is-carded', carded);
      }
    });
  };

  Wordopoly.prototype.renderToken = function () {
    if (!this.root) return;
    var old = this.root.querySelector('.wp-token');
    if (old) old.remove();
    var cell = this.root.querySelector('[data-cell="' + this.state.position + '"]');
    if (!cell) return;
    var token = document.createElement('span');
    token.className = 'wp-token';
    token.textContent = '⛵';
    token.setAttribute('aria-label', '玩家位置');
    cell.appendChild(token);
  };

  Wordopoly.prototype.updateHud = function () {
    if (!this.root) return;
    var island = this.island();
    var coins = Rewards ? Rewards.getCoins() : 0;
    var coinsNode = this.root.querySelector('[data-role="coins"]');
    if (coinsNode) coinsNode.textContent = String(coins);
    var nameNode = this.root.querySelector('[data-role="island-name"]');
    if (nameNode) nameNode.textContent = island.name;
    var stampNode = this.root.querySelector('[data-role="island-stamp"]');
    if (stampNode) stampNode.textContent = island.stamp;
    var diceNode = this.root.querySelector('[data-role="dice"]');
    if (diceNode) diceNode.textContent = String(this.state.dice);
    var muteNode = this.root.querySelector('[data-role="mute"]');
    if (muteNode) muteNode.textContent = this.state.muted ? '🔇' : '🔊';

    var cardCount = this.cardCount();
    var progressPct = Math.round((cardCount / 5) * 100);
    var progress = this.root.querySelector('[data-role="island-progress"]');
    if (progress) progress.style.width = progressPct + '%';
    var bar = progress ? progress.parentElement : null;
    if (bar) {
      bar.setAttribute('aria-valuenow', String(progressPct));
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', '100');
    }

    var cardCountNode = this.root.querySelector('[data-role="card-count"]');
    if (cardCountNode) cardCountNode.textContent = cardCount + '/5';

    var maxRoll = Math.max(1, Math.min(this.state.dice, MAX_ROLL_DICE));
    if (this.rollCount > maxRoll) this.rollCount = maxRoll;
    if (this.rollCount < 1) this.rollCount = 1;
    var rollCountNode = this.root.querySelector('[data-role="roll-count"]');
    if (rollCountNode) rollCountNode.textContent = String(this.rollCount);
    var minus = this.root.querySelector('[data-role="roll-minus"]');
    if (minus) minus.disabled = this.state.dice <= 0 || this.rollCount <= 1;
    var plus = this.root.querySelector('[data-role="roll-plus"]');
    if (plus) plus.disabled = this.state.dice <= 0 || this.rollCount >= maxRoll;

    var primary = this.root.querySelector('[data-role="primary"]');
    if (primary) {
      primary.textContent = this.state.dice > 0 ? '擲 ' + this.rollCount + ' 顆骰子 · ROLL' : '聽寫賺骰子';
      primary.disabled = this.busy;
    }
    var note = this.root.querySelector('[data-role="center-note"]');
    if (note) {
      note.textContent = this.state.dice > 0
        ? '還有 ' + this.state.dice + ' 顆骰子 · 這次擲 ' + this.rollCount + ' 顆'
        : '答對 1 題 = 1 顆骰子';
    }
  };

  Wordopoly.prototype.feed = function (message) {
    var node = this.root.querySelector('[data-role="feed"]');
    if (!node) return;
    var line = document.createElement('p');
    line.className = 'wp-feed-line';
    line.textContent = message;
    node.appendChild(line);
    while (node.children.length > 3) node.removeChild(node.firstElementChild);
    setTimeout(function () {
      if (line.parentElement) line.classList.add('is-fading');
    }, 3800);
    setTimeout(function () {
      if (line.parentElement) line.remove();
    }, 4600);
  };

  Wordopoly.prototype.beep = function (frequency, durationMs, type) {
    if (this.state.muted) return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!this.audioCtx) this.audioCtx = new Ctx();
      var ctx = this.audioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      var oscillator = ctx.createOscillator();
      var gain = ctx.createGain();
      oscillator.type = type || 'square';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + durationMs / 1000 + 0.02);
    } catch (error) { /* audio is optional */ }
  };

  Wordopoly.prototype.vibrate = function (ms) {
    if (this.state.muted) return;
    if (navigator.vibrate) navigator.vibrate(ms);
  };

  /* ------------------------------ modals ------------------------------ */
  Wordopoly.prototype.openModal = function (html, className) {
    var modal = this.root.querySelector('[data-role="modal"]');
    if (!modal) return;
    modal.hidden = false;
    modal.className = 'wp-modal' + (className ? ' ' + className : '');
    modal.innerHTML = '<div class="wp-sheet" role="dialog" aria-modal="true">' + html + '</div>';
  };

  Wordopoly.prototype.closeModal = function () {
    var modal = this.root.querySelector('[data-role="modal"]');
    if (!modal) return;
    modal.hidden = true;
    modal.innerHTML = '';
    modal.className = 'wp-modal';
  };

  /* ---------------------------- dictation ----------------------------- */
  Wordopoly.prototype.openDictation = function (excludeWord) {
    if (!this.words.length) {
      this.feed('此 Level 目前沒有單字，先去匯入詞庫吧。');
      return;
    }
    var exclude = {};
    this.state.learned.slice(0, 12).forEach(function (item) { exclude[item.word] = true; });
    if (excludeWord) {
      exclude[String(excludeWord)] = true;
      exclude[String(excludeWord).toLowerCase()] = true;
    }
    var word = Vocab.pickRandom(this.levelId, exclude) || Vocab.pickRandom(this.levelId);
    if (!word) {
      this.feed('此 Level 目前沒有單字。');
      return;
    }
    this.dictation = { word: word, revealed: false, correct: false, wrong: false, added: false, startedAt: Date.now() };
    this.renderDictation('', false);
    this.speakCurrent();
  };

  Wordopoly.prototype.speakCurrent = function () {
    var word = this.dictation.word;
    if (!word) return;
    if (!speakWord(word.word)) {
      this.feed('此瀏覽器沒有語音功能，已改用文字提示。');
    }
  };

  Wordopoly.prototype.revealDictation = function () {
    if (!this.dictation || this.dictation.revealed) return;
    this.dictation.revealed = true;
    this.dictation.correct = false;
    var word = this.dictation.word;
    this.renderDictation('答案：' + word.word + '（' + word.meaning + '）', false);
  };

  Wordopoly.prototype.hasWordbook = function () {
    if (!Shop) return false;
    if (typeof Shop.hasItem === 'function') return Shop.hasItem('wordbook');
    var state = Shop.getState ? Shop.getState() : null;
    return !!state && state.owned.indexOf('wordbook') !== -1;
  };

  Wordopoly.prototype.renderDictation = function (feedback, isError) {
    var word = this.dictation.word;
    if (!word) return;
    var hint = canSpeak()
      ? 'Level ' + word.level + ' · ' + word.word.length + ' 個字母'
      : word.meaning + ' · ' + word.word.length + ' 個字母 · 首字母 ' + word.word.charAt(0).toUpperCase();
    var revealed = this.dictation.revealed;
    var html = [
      '<div class="wp-modal-head">',
      '  <p class="wp-kicker">LISTEN &amp; SPELL</p>',
      '  <button type="button" class="wp-modal-close" data-action="dict-close" aria-label="關閉">✕</button>',
      '</div>',
      '<h3>聽發音，拼出單字</h3>',
      '<button type="button" class="wp-speak-btn" data-action="dict-speak">🔊 再聽一次</button>',
      '<p class="wp-hint">' + U.escapeHTML(hint) + '</p>',
      '<input class="wp-input" data-role="dict-input" type="text" autocomplete="off"',
      ' autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="done"',
      ' placeholder="輸入英文單字"' + (revealed ? ' disabled' : '') + '>',
      feedback
        ? '<p class="wp-feedback' + (isError ? ' is-error' : ' is-good') + '">' + U.escapeHTML(feedback) + '</p>'
        : '',
      '<div class="wp-modal-actions">',
      revealed
        ? (this.dictation.correct || !this.hasWordbook() || this.dictation.added
            ? ''
            : '<button type="button" class="wp-ghost-btn" data-action="dict-wordbook">加入錯字本</button>') +
          '<button type="button" class="wp-main-btn" data-action="dict-next">下一個</button>'
        : '<button type="button" class="wp-main-btn" data-action="dict-submit">確認</button>' +
          '<button type="button" class="wp-ghost-btn" data-action="dict-reveal">解答</button>',
      '</div>'
    ].join('');
    this.openModal(html, 'wp-modal-dictation');
    var input = this.root.querySelector('[data-role="dict-input"]');
    if (input && !revealed) {
      setTimeout(function () {
        try { input.focus(); } catch (error) { /* noop */ }
      }, 80);
    }
  };

  Wordopoly.prototype.submitDictation = function () {
    var word = this.dictation.word;
    if (!word) return;
    if (this.dictation.revealed) {
      this.openDictation();
      return;
    }
    var input = this.root.querySelector('[data-role="dict-input"]');
    var value = input ? input.value.trim() : '';
    if (!value) return;

    if (value.toLowerCase() === word.word.toLowerCase()) {
      this.state.dice += 1;
      this.state.stats.correct += 1;
      this.state.learned.unshift({ word: word.word, meaning: word.meaning });
      this.state.learned = this.state.learned.slice(0, 60);
      if (Rewards) Rewards.grant({ coins: 0, score: 10, learnedWords: [word] });
      this.dictation.revealed = true;
      this.dictation.correct = true;
      this.beep(880, 130);
      this.vibrate(25);
      this.save();
      this.updateHud();
      this.renderDictation('答對了！+1 骰子 · ' + word.word + '（' + word.meaning + '）', false);
    } else {
      this.state.stats.wrong += 1;
      this.dictation.revealed = true;
      this.dictation.correct = false;
      this.dictation.wrong = true;
      this.beep(150, 200, 'sawtooth');
      this.save();
      this.renderDictation('再看一次：' + word.word + '（' + word.meaning + '）', true);
    }
  };

  Wordopoly.prototype.addDictationToWordbook = function () {
    var word = this.dictation && this.dictation.word;
    if (!word || this.dictation.added || !this.hasWordbook()) return;
    if (Wordbook) Wordbook.add(word);
    this.dictation.added = true;
    this.renderDictation('已加入錯字本：' + word.word + '（' + word.meaning + '）', false);
  };

  /* ------------------------------- dice ------------------------------- */
  Wordopoly.prototype.roll = function () {
    if (this.busy || this.state.dice <= 0) return;
    var self = this;
    var count = Math.max(1, Math.min(this.rollCount, this.state.dice, MAX_ROLL_DICE));
    var values = [];
    var total = 0;
    for (var i = 0; i < count; i += 1) {
      var value = 1 + Math.floor(Math.random() * 6);
      values.push(value);
      total += value;
    }
    this.busy = true;
    this.state.dice -= count;
    this.state.stats.rolls += count;
    this.save();
    this.updateHud();
    this.feed('擲出 ' + count + ' 顆骰子：' + values.join(' + ') + ' = ' + total);
    this.beep(520, 60);
    this.animateDie(total, function () {
      self.moveSteps(total, function () {
        self.resolveCell(count);
      });
    });
  };

  Wordopoly.prototype.animateDie = function (value, done) {
    var die = this.root.querySelector('[data-role="die"]');
    if (!die) { done(); return; }
    var frames = 0;
    die.classList.add('is-rolling');
    var timer = setInterval(function () {
      frames += 1;
      die.textContent = String(1 + Math.floor(Math.random() * 6));
      if (frames >= 9) {
        clearInterval(timer);
        die.textContent = String(value);
        die.classList.toggle('is-multi', value > 9);
        die.classList.remove('is-rolling');
        die.classList.add('is-settled');
        setTimeout(function () { die.classList.remove('is-settled'); }, 420);
        done();
      }
    }, 60);
  };

  Wordopoly.prototype.moveSteps = function (steps, done) {
    var self = this;
    var step = 0;
    var delay = steps > 12 ? 110 : (steps > 6 ? 160 : 230);
    function next() {
      if (step >= steps) { done(); return; }
      step += 1;
      self.state.position = (self.state.position + 1) % 16;
      self.renderToken();
      self.vibrate(8);
      self.beep(380 + step * 35, 45);
      setTimeout(next, delay);
    }
    next();
  };

  Wordopoly.prototype.resolveCell = function (multiplier) {
    var island = this.island();
    var index = this.state.position;
    var cell = island.cells[index];
    var mult = Math.max(1, Number(multiplier) || 1);
    if (!cell) { this.busy = false; return; }

    if (cell.type === 'coin') {
      var gain = (20 + Math.floor(Math.random() * 26)) * mult;
      if (Rewards) Rewards.addCoins(gain);
      this.feed('金幣格：+' + gain + ' 金幣' + (mult > 1 ? '（×' + mult + '）' : ''));
      this.beep(760, 90);
      this.vibrate(15);
    } else if (cell.type === 'dice') {
      var bonus = (1 + Math.floor(Math.random() * 6)) * mult;
      this.state.dice += bonus;
      this.feed('骰子格：+' + bonus + ' 顆骰子' + (mult > 1 ? '（×' + mult + '）' : ''));
      this.beep(920, 110);
    } else if (cell.type === 'chance') {
      var card = CHANCE_CARDS[Math.floor(Math.random() * CHANCE_CARDS.length)];
      var cardCoins = (card.coins || 0) * mult;
      var cardDice = (card.dice || 0) * mult;
      if (cardCoins) {
        if (cardCoins > 0 && Rewards) Rewards.addCoins(cardCoins);
        if (cardCoins < 0 && Rewards) Rewards.spendCoins(-cardCoins);
      }
      if (cardDice) this.state.dice += cardDice;
      var effects = [];
      if (cardCoins) effects.push((cardCoins > 0 ? '+' : '') + cardCoins + ' 金幣');
      if (cardDice) effects.push('+' + cardDice + ' 顆骰子');
      this.openModal([
        '<p class="wp-kicker">CHANCE</p>',
        '<h3>命運卡</h3>',
        '<p class="wp-card-text">' + U.escapeHTML(card.text) + '</p>',
        mult > 1
          ? '<p class="wp-card-meta">多骰加成 ×' + mult + '：' + U.escapeHTML(effects.join('、')) + '</p>'
          : '',
        '<button type="button" class="wp-main-btn" data-action="modal-close">收下</button>'
      ].join(''), 'wp-modal-chance');
      this.beep(cardCoins < 0 ? 200 : 700, 130, 'triangle');
    } else if (cell.type === 'build') {
      var level = Number(this.state.buildings[index]) || 0;
      if (this.hasCard(index)) {
        var maxReward = 20 * mult;
        if (Rewards) Rewards.addCoins(maxReward);
        this.feed(cell.name + ' 已收集卡片，獲得 +' + maxReward + ' 金幣' + (mult > 1 ? '（×' + mult + '）' : ''));
      } else if (level >= MAX_BUILDING) {
        this.awardCard(index);
      } else {
        var addLevels = Math.min(mult, MAX_BUILDING - level);
        this.openModal([
          '<p class="wp-kicker">LANDMARK</p>',
          '<h3>' + U.escapeHTML(cell.name) + '</h3>',
          '<p class="wp-card-meta">目前等級 ' + level + ' / ' + MAX_BUILDING + '</p>',
          '<p class="wp-card-meta">免費升級 +' + addLevels + ' 級' + (mult > 1 ? '（骰子 ×' + mult + '）' : '') + '</p>',
          '<button type="button" class="wp-main-btn" data-action="build" data-cell="' + index + '" data-mult="' + mult + '">免費升級</button>',
          '<button type="button" class="wp-ghost-btn" data-action="modal-close">先不用</button>'
        ].join(''), 'wp-modal-build');
      }
    }

    this.save();
    this.busy = false;
    this.updateHud();
  };

  Wordopoly.prototype.showCard = function (index) {
    var island = this.island();
    var cell = island.cells[index];
    if (!cell) return;
    this.openModal([
      '<p class="wp-kicker">NEW CARD</p>',
      '<h3>獲得卡片！</h3>',
      '<div class="wp-card is-owned is-featured">',
      '  <span class="wp-card-icon" aria-hidden="true">' + (cell.cardIcon || '🃏') + '</span>',
      '  <strong>' + U.escapeHTML(cell.name) + '</strong>',
      '  <small>系列 ' + (this.state.island + 1) + '</small>',
      '</div>',
      '<p class="wp-card-meta">已收集 ' + this.cardCount() + ' / 5</p>',
      '<button type="button" class="wp-main-btn" data-action="modal-close">收下</button>'
    ].join(''), 'wp-modal-card');
    this.beep(940, 140);
  };

  Wordopoly.prototype.awardCard = function (index) {
    var cards = this.cardsFor();
    if (cards[index]) return false;
    cards[index] = true;
    this.save();
    this.updateCells();
    this.updateHud();
    if (this.isSeriesComplete() && !this.state.seriesClaimed[this.state.island]) {
      this.showSeriesComplete();
    } else {
      this.showCard(index);
    }
    return true;
  };

  Wordopoly.prototype.showSeriesComplete = function () {
    var reward = SERIES_REWARDS[this.state.island] || 0;
    this.openModal([
      '<p class="wp-kicker">SERIES COMPLETE</p>',
      '<h3>系列 ' + (this.state.island + 1) + ' 完成！</h3>',
      '<p class="wp-card-text">' + U.escapeHTML(this.island().name) + ' 的五張卡片都收集到了。</p>',
      '<p class="wp-card-meta">可兌換 ' + reward + ' 顆骰子。</p>',
      '<button type="button" class="wp-main-btn" data-action="claim-series">兌換 ' + reward + ' 顆骰子</button>',
      '<button type="button" class="wp-ghost-btn" data-action="modal-close">稍後再換</button>'
    ].join(''), 'wp-modal-series');
    this.beep(980, 180);
    this.vibrate(40);
  };

  Wordopoly.prototype.claimSeries = function () {
    if (!this.isSeriesComplete() || this.state.seriesClaimed[this.state.island]) return;
    var reward = SERIES_REWARDS[this.state.island] || 0;
    this.state.dice += reward;
    this.state.seriesClaimed[this.state.island] = true;
    this.save();
    this.closeModal();
    this.updateHud();
    this.feed('系列 ' + (this.state.island + 1) + ' 完成：+' + reward + ' 顆骰子！');
    this.beep(1020, 180);
    if (this.state.island < ISLANDS.length - 1) {
      this.state.island += 1;
      this.state.position = 0;
      this.state.buildings = {};
      this.rollCount = 1;
      this.save();
      this.renderBoard();
      this.updateCells();
      this.renderToken();
      this.updateHud();
      this.feed('前往下一個系列：' + this.island().name);
    } else {
      this.feed('三個系列都完成了！');
    }
  };

  Wordopoly.prototype.showCards = function () {
    var island = this.island();
    var cards = this.cardsFor();
    var html = [
      '<p class="wp-kicker">CARD COLLECTION</p>',
      '<h3>系列 ' + (this.state.island + 1) + ' · ' + U.escapeHTML(island.name) + '</h3>',
      '<div class="wp-card-grid">'
    ];
    island.cells.forEach(function (cell, index) {
      if (cell.type !== 'build') return;
      var got = !!cards[index];
      html.push([
        '<div class="wp-card' + (got ? ' is-owned' : '') + '">',
        '  <span class="wp-card-icon" aria-hidden="true">' + (got ? (cell.cardIcon || '🃏') : '？') + '</span>',
        '  <strong>' + U.escapeHTML(cell.name) + '</strong>',
        '  <small>' + (got ? '已收集' : '未收集') + '</small>',
        '</div>'
      ].join(''));
    });
    html.push('</div>');
    html.push('<p class="wp-card-meta">已收集 ' + this.cardCount() + ' / 5</p>');
    if (this.isSeriesComplete() && !this.state.seriesClaimed[this.state.island]) {
      html.push('<button type="button" class="wp-main-btn" data-action="claim-series">兌換 ' + (SERIES_REWARDS[this.state.island] || 0) + ' 顆骰子</button>');
    } else if (this.state.seriesClaimed[this.state.island]) {
      html.push('<p class="wp-card-meta">此系列已兌換。</p>');
    }
    html.push('<button type="button" class="wp-ghost-btn" data-action="modal-close">關閉</button>');
    this.openModal(html.join(''), 'wp-modal-cards');
  };

  /* ---------------------------- actions ------------------------------ */
  Wordopoly.prototype.handleClick = function (event) {
    var target = event.target;
    if (target && target.classList && target.classList.contains('wp-modal') && !target.hidden) {
      this.closeModal();
      return;
    }
    var button = target && target.closest ? target.closest('[data-action]') : null;
    if (!button || !this.root.contains(button)) return;
    var action = button.getAttribute('data-action');

    if (action === 'primary') {
      if (this.busy) return;
      if (this.state.dice > 0) this.roll();
      else this.openDictation();
    } else if (action === 'dict-speak') {
      this.speakCurrent();
    } else if (action === 'dict-submit') {
      this.submitDictation();
    } else if (action === 'dict-reveal') {
      this.revealDictation();
    } else if (action === 'dict-next' || action === 'dict-skip') {
      this.openDictation(this.dictation && this.dictation.word ? this.dictation.word.word : null);
    } else if (action === 'dict-wordbook') {
      this.addDictationToWordbook();
    } else if (action === 'dict-close') {
      this.closeModal();
    } else if (action === 'modal-close') {
      this.closeModal();
    } else if (action === 'roll-minus') {
      this.rollCount = Math.max(1, this.rollCount - 1);
      this.updateHud();
    } else if (action === 'roll-plus') {
      this.rollCount = Math.min(MAX_ROLL_DICE, this.state.dice, this.rollCount + 1);
      this.updateHud();
    } else if (action === 'cards') {
      this.showCards();
    } else if (action === 'claim-series') {
      this.claimSeries();
    } else if (action === 'build') {
      this.upgradeBuilding(Number(button.getAttribute('data-cell')), Number(button.getAttribute('data-mult')) || 1);
    } else if (action === 'mute') {
      this.state.muted = !this.state.muted;
      this.save();
      this.updateHud();
    } else if (action === 'learned') {
      this.showLearned();
    } else if (action === 'reset') {
      this.resetGame();
    }
  };

  Wordopoly.prototype.handleKeydown = function (event) {
    if (event.key !== 'Enter') return;
    var target = event.target;
    if (!target || target.getAttribute('data-role') !== 'dict-input') return;
    event.preventDefault();
    this.submitDictation();
  };

  Wordopoly.prototype.upgradeBuilding = function (index, multiplier) {
    var island = this.island();
    var cell = island.cells[index];
    if (!cell || cell.type !== 'build') return;
    var level = Number(this.state.buildings[index]) || 0;
    if (level >= MAX_BUILDING) return;
    var mult = Math.max(1, Number(multiplier) || 1);
    var nextLevel = Math.min(MAX_BUILDING, level + mult);
    this.state.buildings[index] = nextLevel;
    this.save();
    this.closeModal();
    this.updateCells();
    this.updateHud();
    this.feed(cell.name + ' 免費升級為 ' + nextLevel + ' 級！');
    this.beep(820, 120);
    if (nextLevel >= MAX_BUILDING) this.awardCard(index);
  };

  Wordopoly.prototype.showLearned = function () {
    var items = this.state.learned.slice(0, 40);
    var html = ['<p class="wp-kicker">WORD LOG</p>', '<h3>已學過的單字</h3>'];
    if (!items.length) {
      html.push('<p class="wp-empty">還沒有答對過的單字。</p>');
    } else {
      html.push('<ul class="wp-learned-list">');
      items.forEach(function (item) {
        html.push(
          '<li><strong>' + U.escapeHTML(item.word) + '</strong><span>' + U.escapeHTML(item.meaning) + '</span></li>'
        );
      });
      html.push('</ul>');
    }
    html.push('<button type="button" class="wp-main-btn" data-action="modal-close">關閉</button>');
    this.openModal(html.join(''), 'wp-modal-learned');
  };

  Wordopoly.prototype.resetGame = function () {
    if (!window.confirm('要重置大富翁的棋盤與建築進度嗎？（金幣不會歸零）')) return;
    this.state = defaultState();
    this.save();
    this.closeModal();
    this.renderBoard();
    this.updateCells();
    this.renderToken();
    this.updateHud();
    this.feed('已重置大富翁進度。');
  };

  window.CEEC.Wordopoly = Wordopoly;
}());
