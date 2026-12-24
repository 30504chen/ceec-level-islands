/* ==========================================================================
   Karen Buster: Pancake Cafe
   Phase 1: trace the word on the pancake (offline stand-in for full
   handwriting recognition). Phase 2: Karen storms in - 5 dictation words in
   30 seconds, then swipe the pancakes into her face.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var Vocab = window.CEEC.GameVocab;
  var Rewards = window.CEEC.GameRewards;

  var STORAGE_KEY = 'ceec.games.karen.v1';
  var DICTATION_TIME = 30000;

  var FLAVORS = {
    chocolate: { name: '巧克力', color: '#5b3418', under: 'rgba(90, 55, 20, 0.45)' },
    strawberry: { name: '草莓', color: '#d6336c', under: 'rgba(140, 30, 70, 0.35)' },
    cream: { name: '奶油', color: '#fff6d0', under: 'rgba(150, 110, 30, 0.4)' }
  };
  var FLAVOR_IDS = ['chocolate', 'strawberry', 'cream'];
  var PEN_WIDTHS = { thin: 10, medium: 16, thick: 24 };
  var FLAVOR_PENALTY = 30;

  function coinsForScore(score) {
    if (score >= 90) return 50;
    if (score >= 75) return 38;
    if (score >= 60) return 28;
    if (score >= 45) return 18;
    return 0;
  }

  function loadStats() {
    var base = { served: 0, failed: 0, karenWins: 0 };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      var parsed = JSON.parse(raw);
      return Object.assign(base, parsed && typeof parsed === 'object' ? parsed : {});
    } catch (error) {
      return base;
    }
  }

  function KarenBuster(options) {
    this.opts = options || {};
    this.host = this.opts.root || document.getElementById('game-root');
    if (!this.host) return;
    this.root = document.createElement('div');
    this.root.className = 'kb-host';
    this.host.appendChild(this.root);
    this.levelId = 1;
    this.words = [];
    this.pressure = 0;
    this.phase = 'serve';
    this.customer = null;
    this.karen = null;
    this.strokes = [];
    this.drawing = null;
    this.penWidth = PEN_WIDTHS.medium;
    this.flavor = 'chocolate';
    this.lastScore = null;
    this.stats = loadStats();
    this._unsubscribe = null;
    this._onMove = this.onDrawMove.bind(this);
    this._onUp = this.onDrawUp.bind(this);
    this._onCardMove = this.onCardMove.bind(this);
    this._onCardUp = this.onCardUp.bind(this);
    this.build();
    this.bind();
    this.setLevel(1);
    this.timer = setInterval(this.tick.bind(this), 200);
  }

  KarenBuster.prototype.build = function () {
    this.root.innerHTML = [
      '<div class="kb-shell">',
      '  <div class="kb-hud">',
      '    <div class="kb-coins"><span aria-hidden="true">🪙</span> <strong data-role="coins">0</strong></div>',
      '    <div class="kb-pressure">',
      '      <span class="kb-pressure-label">店員壓力</span>',
      '      <div class="kb-pressure-track"><i data-role="pressure"></i></div>',
      '      <strong data-role="pressure-num">0%</strong>',
      '    </div>',
      '    <span class="kb-last-score" data-role="last-score">上一份：—</span>',
      '  </div>',
      '  <section class="kb-counter" aria-label="櫃檯">',
      '    <div class="kb-karen" data-role="karen" aria-hidden="true">👩</div>',
      '    <div class="kb-bubble" data-role="bubble">我要一份鬆餅！</div>',
      '    <div class="kb-patience"><i data-role="patience"></i></div>',
      '  </section>',
      '  <section class="kb-serve" data-role="serve">',
      '    <div class="kb-pancake-wrap">',
      '      <canvas class="kb-pancake" data-role="pancake" width="720" height="330" aria-label="在鬆餅上手寫單字"></canvas>',
      '    </div>',
      '    <p class="kb-tip">沿著輔助線描字，分數越高金幣越多；筆的粗細可調，口味要和訂單一致，用錯會扣分。</p>',
      '    <div class="kb-toolbar">',
      '      <div class="kb-tool-group" role="group" aria-label="筆的粗細">',
      '        <button type="button" class="kb-tool" data-action="pen" data-pen="thin">細</button>',
      '        <button type="button" class="kb-tool is-active" data-action="pen" data-pen="medium">中</button>',
      '        <button type="button" class="kb-tool" data-action="pen" data-pen="thick">粗</button>',
      '      </div>',
      '      <div class="kb-tool-group" role="group" aria-label="口味">',
      '        <button type="button" class="kb-tool is-active" data-action="flavor" data-flavor="chocolate">巧克力</button>',
      '        <button type="button" class="kb-tool" data-action="flavor" data-flavor="strawberry">草莓</button>',
      '        <button type="button" class="kb-tool" data-action="flavor" data-flavor="cream">奶油</button>',
      '      </div>',
      '    </div>',
      '    <div class="kb-actions">',
      '      <button type="button" class="kb-btn" data-action="erase">擦掉重寫</button>',
      '      <button type="button" class="kb-btn kb-btn-primary" data-action="serve">確認出餐</button>',
      '    </div>',
      '    <p class="kb-feedback" data-role="serve-feedback"></p>',
      '  </section>',
      '  <section class="kb-dictation" data-role="dictation" hidden></section>',
      '  <section class="kb-throw" data-role="throw" hidden></section>',
      '  <p class="kb-toast" data-role="toast" aria-live="polite"></p>',
      '</div>'
    ].join('\n');

    this.el = {
      coins: this.root.querySelector('[data-role="coins"]'),
      pressure: this.root.querySelector('[data-role="pressure"]'),
      pressureNum: this.root.querySelector('[data-role="pressure-num"]'),
      karen: this.root.querySelector('[data-role="karen"]'),
      bubble: this.root.querySelector('[data-role="bubble"]'),
      patience: this.root.querySelector('[data-role="patience"]'),
      serve: this.root.querySelector('[data-role="serve"]'),
      dictation: this.root.querySelector('[data-role="dictation"]'),
      throwArea: this.root.querySelector('[data-role="throw"]'),
      pancake: this.root.querySelector('[data-role="pancake"]'),
      serveFeedback: this.root.querySelector('[data-role="serve-feedback"]'),
      toast: this.root.querySelector('[data-role="toast"]'),
      lastScore: this.root.querySelector('[data-role="last-score"]')
    };
    this.ctx = this.el.pancake.getContext('2d');
    this.guideCanvas = document.createElement('canvas');
    this.guideCanvas.width = this.el.pancake.width;
    this.guideCanvas.height = this.el.pancake.height;
    this.playerCanvas = document.createElement('canvas');
    this.playerCanvas.width = this.el.pancake.width;
    this.playerCanvas.height = this.el.pancake.height;
  };

  KarenBuster.prototype.bind = function () {
    var self = this;
    this.root.addEventListener('click', function (event) {
      var target = event.target.closest ? event.target.closest('[data-action]') : null;
      if (target) self.handleAction(target.getAttribute('data-action'), target);
    });
    this.root.addEventListener('keydown', function (event) {
      if (event.key !== 'Enter') return;
      if (event.target.getAttribute('data-role') === 'dict-input') {
        event.preventDefault();
        self.submitDictation();
      }
    });
    this.el.pancake.addEventListener('pointerdown', this.startDraw.bind(this));
    if (Rewards && Rewards.onChange) {
      this._unsubscribe = Rewards.onChange(function () { self.updateHud(); });
    }
  };

  KarenBuster.prototype.destroy = function () {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    window.removeEventListener('pointermove', this._onMove);
    window.removeEventListener('pointerup', this._onUp);
    window.removeEventListener('pointermove', this._onCardMove);
    window.removeEventListener('pointerup', this._onCardUp);
    if (this._unsubscribe) this._unsubscribe();
    if ('speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (error) { /* noop */ }
    }
    if (this.root && this.root.parentNode) this.root.parentNode.removeChild(this.root);
  };

  KarenBuster.prototype.setLevel = function (level) {
    this.levelId = Number(level);
    this.words = Vocab ? Vocab.getWords(this.levelId) : [];
    if (this.phase === 'serve') this.newCustomer();
  };

  KarenBuster.prototype.saveStats = function () {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.stats)); } catch (error) { /* noop */ }
  };

  KarenBuster.prototype.updateHud = function () {
    if (this.el.coins) this.el.coins.textContent = String(Rewards ? Rewards.getCoins() : 0);
    if (this.el.pressure) this.el.pressure.style.width = Math.min(100, this.pressure) + '%';
    if (this.el.pressureNum) this.el.pressureNum.textContent = Math.min(100, Math.round(this.pressure)) + '%';
  };

  KarenBuster.prototype.toast = function (message) {
    if (!this.el.toast) return;
    this.el.toast.textContent = message;
    this.el.toast.classList.add('is-visible');
    var self = this;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(function () { self.el.toast.classList.remove('is-visible'); }, 2200);
  };

  KarenBuster.prototype.speak = function (text) {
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

  KarenBuster.prototype.pickWord = function (exclude) {
    var blocked = exclude || {};
    var pool = this.words.filter(function (word) { return !blocked[word.word]; });
    if (!pool.length) pool = this.words;
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  /* ------------------------------- phases ------------------------------- */
  KarenBuster.prototype.showPhase = function (phase) {
    this.phase = phase;
    this.el.serve.hidden = phase !== 'serve';
    this.el.dictation.hidden = phase !== 'karen-dictation';
    this.el.throwArea.hidden = phase !== 'karen-throw';
    if (phase === 'karen-dictation') this.el.dictation.hidden = false;
  };

  KarenBuster.prototype.newCustomer = function () {
    var word = this.pickWord();
    if (!word) {
      this.el.bubble.textContent = '這個 Level 還沒有單字，先去匯入詞庫吧。';
      return;
    }
    var requested = FLAVOR_IDS[Math.floor(Math.random() * FLAVOR_IDS.length)];
    this.customer = { word: word, startedAt: Date.now(), patience: 30000, flavor: requested };
    this.strokes = [];
    this.el.serveFeedback.textContent = '';
    this.el.serveFeedback.className = 'kb-feedback';
    this.el.bubble.textContent = '我要一份' + FLAVORS[requested].name + '口味的「' + word.meaning + '」鬆餅！';
    this.updateToolUi();
    this.el.karen.textContent = '🧑';
    this.el.karen.className = 'kb-karen';
    this.drawPancake();
    this.updateHud();
  };

  KarenBuster.prototype.tick = function () {
    var now = Date.now();
    if (this.phase === 'serve' && this.customer) {
      var left = this.customer.patience - (now - this.customer.startedAt);
      if (this.el.patience) this.el.patience.style.width = Math.max(0, Math.min(100, left / this.customer.patience * 100)) + '%';
      if (left <= 0) {
        this.pressure += 25;
        this.updateHud();
        this.toast('客人等到生氣了，壓力 +25。');
        this.el.karen.textContent = '😤';
        this.newCustomer();
      }
    } else if (this.phase === 'karen-dictation' && this.karen) {
      var remaining = this.karen.deadline - now;
      var bar = this.root.querySelector('[data-role="karen-timer"]');
      if (bar) bar.style.width = Math.max(0, Math.min(100, remaining / DICTATION_TIME * 100)) + '%';
      if (remaining <= 0) this.karenFail('時間到！奧客罵到你扣金幣。');
    }
  };

  /* ------------------------------ drawing ------------------------------- */
  KarenBuster.prototype.drawPancake = function () {
    var ctx = this.ctx;
    var width = this.el.pancake.width;
    var height = this.el.pancake.height;

    ctx.clearRect(0, 0, width, height);
    var gradient = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, width / 2);
    gradient.addColorStop(0, '#f3c778');
    gradient.addColorStop(0.72, '#e5a94e');
    gradient.addColorStop(1, '#c9873a');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(width / 2, height / 2, width * 0.46, height * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(160, 100, 30, 0.25)';
    ctx.lineWidth = 3;
    for (var i = 1; i <= 4; i += 1) {
      ctx.beginPath();
      ctx.ellipse(width / 2, height / 2, width * 0.46 * i / 5, height * 0.42 * i / 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (this.customer && this.customer.word) {
      var text = this.customer.word.word;
      var fontSize = 96;
      ctx.font = '700 ' + fontSize + 'px "Noto Sans TC", sans-serif';
      while (ctx.measureText(text).width > width * 0.74 && fontSize > 28) {
        fontSize -= 4;
        ctx.font = '700 ' + fontSize + 'px "Noto Sans TC", sans-serif';
      }
      ctx.fillStyle = 'rgba(120, 70, 20, 0.24)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, width / 2, height / 2);
    }

    this.drawStrokes();
  };

  KarenBuster.prototype.drawStrokes = function () {
    var ctx = this.ctx;
    var flavor = FLAVORS[this.flavor] || FLAVORS.chocolate;
    var width = this.penWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    this.strokes.forEach(function (stroke) {
      if (stroke.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (var i = 1; i < stroke.length; i += 1) ctx.lineTo(stroke[i].x, stroke[i].y);
      // 先畫一層深色底，奶油色在白鬆餅上也看得見
      ctx.strokeStyle = flavor.under;
      ctx.lineWidth = width + 4;
      ctx.stroke();
      ctx.strokeStyle = flavor.color;
      ctx.lineWidth = width;
      ctx.stroke();
    });
  };

  KarenBuster.prototype.pointFromEvent = function (event) {
    var rect = this.el.pancake.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * this.el.pancake.width / rect.width,
      y: (event.clientY - rect.top) * this.el.pancake.height / rect.height
    };
  };

  KarenBuster.prototype.startDraw = function (event) {
    if (this.phase !== 'serve' || !this.customer) return;
    event.preventDefault();
    this.drawing = [this.pointFromEvent(event)];
    this.strokes.push(this.drawing);
    window.addEventListener('pointermove', this._onMove, { passive: false });
    window.addEventListener('pointerup', this._onUp);
    window.addEventListener('pointercancel', this._onUp);
  };

  KarenBuster.prototype.onDrawMove = function (event) {
    if (!this.drawing) return;
    event.preventDefault();
    this.drawing.push(this.pointFromEvent(event));
    this.drawPancake();
  };

  KarenBuster.prototype.onDrawUp = function () {
    this.drawing = null;
    window.removeEventListener('pointermove', this._onMove);
    window.removeEventListener('pointerup', this._onUp);
    window.removeEventListener('pointercancel', this._onUp);
  };

  KarenBuster.prototype.erase = function () {
    this.strokes = [];
    this.drawPancake();
    this.el.serveFeedback.textContent = '';
  };

  /* 離線版筆跡評分：
     覆蓋率（recall）＝輔助線被描到多少；精準度（precision）＝畫的墨水有多少落在輔助線附近。
     兩者太低都會扣分，F1 分數決定金幣。 */
  KarenBuster.prototype.evaluateTrace = function () {
    var width = this.el.pancake.width;
    var height = this.el.pancake.height;
    var guide = this.guideCanvas.getContext('2d');
    guide.clearRect(0, 0, width, height);
    guide.font = this.ctx.font;
    guide.textAlign = 'center';
    guide.textBaseline = 'middle';
    guide.fillStyle = '#000';
    guide.fillText(this.customer.word.word, width / 2, height / 2);

    var player = this.playerCanvas.getContext('2d');
    player.clearRect(0, 0, width, height);
    player.lineCap = 'round';
    player.lineJoin = 'round';
    player.strokeStyle = '#000';
    player.lineWidth = this.penWidth + 2;
    this.strokes.forEach(function (stroke) {
      if (stroke.length < 2) return;
      player.beginPath();
      player.moveTo(stroke[0].x, stroke[0].y);
      for (var i = 1; i < stroke.length; i += 1) player.lineTo(stroke[i].x, stroke[i].y);
      player.stroke();
    });

    var guideData = guide.getImageData(0, 0, width, height).data;
    var playerData = player.getImageData(0, 0, width, height).data;
    var radius = 5;
    var targets = 0;
    var hits = 0;
    var ink = 0;
    var precise = 0;

    for (var y = 0; y < height; y += 2) {
      for (var x = 0; x < width; x += 2) {
        var index = (y * width + x) * 4;
        var isTarget = guideData[index + 3] > 20;
        var isInk = playerData[index + 3] > 20;
        if (isTarget) targets += 1;
        if (isInk) {
          ink += 1;
          if (nearGuide(guideData, x, y, width, height, radius)) precise += 1;
        }
        if (isTarget && isInk) hits += 1;
      }
    }

    var recall = targets ? hits / targets : 0;
    var precision = ink ? precise / ink : 0;
    var quality = recall + precision ? (2 * recall * precision) / (recall + precision) : 0;
    return { recall: recall, precision: precision, quality: quality };
  };

  function nearGuide(data, x, y, width, height, radius) {
    var top = Math.max(0, y - radius);
    var bottom = Math.min(height - 1, y + radius);
    var left = Math.max(0, x - radius);
    var right = Math.min(width - 1, x + radius);
    for (var yy = top; yy <= bottom; yy += 1) {
      for (var xx = left; xx <= right; xx += 1) {
        if (data[(yy * width + xx) * 4 + 3] > 20) return true;
      }
    }
    return false;
  }

  KarenBuster.prototype.serve = function () {
    if (!this.customer) return;
    var trace = this.evaluateTrace();
    var baseScore = Math.round(trace.quality * 100);
    var wantedFlavor = this.customer.flavor;
    var matchedFlavor = !wantedFlavor || this.flavor === wantedFlavor;
    var penalty = matchedFlavor ? 0 : FLAVOR_PENALTY;
    var score = Math.max(0, baseScore - penalty);
    var flavorNote = matchedFlavor
      ? ''
      : '口味不對（要' + FLAVORS[wantedFlavor].name + '，用了' + FLAVORS[this.flavor].name + '）：扣 ' + penalty + ' 分。';

    if (trace.recall < 0.35) {
      this.failServe('分數 ' + score + '：寫得太少了，再沿著輔助線多描一點。' + flavorNote);
    } else if (trace.precision < 0.30) {
      this.failServe('分數 ' + score + '：超出輔助線太多了，只要描在字上就好。' + flavorNote);
    } else if (coinsForScore(score) <= 0) {
      this.failServe('分數 ' + score + '：貼合度不足，再試一次。' + flavorNote);
    } else {
      var coins = coinsForScore(score);
      var tier = score >= 90 ? '完美！' : (score >= 75 ? '很漂亮！' : (score >= 60 ? '不錯。' : '勉強過關。'));
      this.stats.served += 1;
      this.saveStats();
      if (Rewards) {
        Rewards.grant({
          coins: coins,
          score: Math.round(score / 10),
          learnedWords: [this.customer.word]
        });
      }
      this.pressure = Math.max(0, this.pressure - 5);
      this.toast(tier + ' 分數 ' + score + '：+' + coins + ' 金幣。' + (flavorNote ? ' ' + flavorNote : ''));
      if (this.el.lastScore) this.el.lastScore.textContent = '上一份：' + score + ' 分';
      this.el.karen.textContent = '😋';
      this.updateHud();
      this.newCustomer();
    }
    if (this.pressure >= 100) this.startKaren();
  };

  KarenBuster.prototype.failServe = function (message) {
    this.pressure += 15;
    if (this.customer) {
      this.customer.patience = Math.max(6000, this.customer.patience - 8000);
      this.customer.startedAt = Date.now();
    }
    this.updateHud();
    this.erase();
    this.el.serveFeedback.textContent = message + ' 壓力 +15。';
    this.el.serveFeedback.className = 'kb-feedback is-error';
    this.el.karen.textContent = '😠';
  };

  /* ------------------------------- Karen -------------------------------- */
  KarenBuster.prototype.startKaren = function () {
    this.pressure = 100;
    this.updateHud();
    var words = [];
    var used = {};
    for (var i = 0; i < 5; i += 1) {
      var word = this.pickWord(used);
      if (!word) break;
      used[word.word] = true;
      words.push(word);
    }
    if (words.length < 5) {
      this.toast('這個 Level 的單字不足 5 個。');
      this.pressure = 0;
      this.updateHud();
      return;
    }
    this.karen = {
      words: words,
      index: 0,
      deadline: Date.now() + DICTATION_TIME,
      hits: 0
    };
    this.el.karen.textContent = '😡';
    this.el.karen.className = 'kb-karen is-angry';
    this.el.bubble.textContent = '這什麼爛鬆餅！給我出來！';
    this.showPhase('karen-dictation');
    this.renderDictation();
  };

  KarenBuster.prototype.renderDictation = function () {
    var karen = this.karen;
    if (!karen) return;
    var word = karen.words[karen.index];
    var lights = karen.words.map(function (item, index) {
      return '<span class="' + (index < karen.index ? 'is-done' : (index === karen.index ? 'is-current' : '')) + '"></span>';
    }).join('');

    this.el.dictation.innerHTML = [
      '<div class="kb-dict">',
      '  <div class="kb-lights" aria-label="聽寫進度">' + lights + '</div>',
      '  <p class="kb-dict-meta">第 ' + (karen.index + 1) + ' / 5 題 · 聽發音拼單字</p>',
      '  <div class="kb-karen-timer-track"><i data-role="karen-timer"></i></div>',
      '  <button type="button" class="kb-btn" data-action="speak">🔊 再聽一次</button>',
      '  <input class="kb-input" data-role="dict-input" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="輸入英文單字">',
      '  <p class="kb-feedback" data-role="dict-feedback"></p>',
      '  <div class="kb-actions">',
      '    <button type="button" class="kb-btn kb-btn-primary" data-action="dict-submit">送出</button>',
      '    <button type="button" class="kb-btn" data-action="karen-giveup">放棄（扣金幣）</button>',
      '  </div>',
      '</div>'
    ].join('');
    var input = this.el.dictation.querySelector('[data-role="dict-input"]');
    if (input) setTimeout(function () { try { input.focus(); } catch (error) { /* noop */ } }, 60);
    if (word) this.speak(word.word);
  };

  KarenBuster.prototype.submitDictation = function () {
    var karen = this.karen;
    if (!karen) return;
    var input = this.el.dictation.querySelector('[data-role="dict-input"]');
    var feedback = this.el.dictation.querySelector('[data-role="dict-feedback"]');
    if (!input) return;
    var value = input.value.trim().toLowerCase();
    var target = karen.words[karen.index];
    if (!value || !target) return;

    if (value === target.word.toLowerCase()) {
      karen.index += 1;
      if (karen.index >= 5) {
        this.startThrow();
        return;
      }
      this.renderDictation();
    } else if (feedback) {
      feedback.textContent = '再聽一次，拼法不對。';
      feedback.className = 'kb-feedback is-error';
      this.speak(target.word);
    }
  };

  KarenBuster.prototype.startThrow = function () {
    this.showPhase('karen-throw');
    this.el.bubble.textContent = '你、你敢？';
    var words = this.karen.words;
    this.el.throwArea.innerHTML = [
      '<p class="kb-throw-title">把鬆餅甩到奧客臉上！</p>',
      '<p class="kb-throw-hint">按住卡片往上滑</p>',
      '<div class="kb-cards">',
      words.map(function (word, index) {
        return '<div class="kb-card" data-card="' + index + '" data-word="' + U.escapeHTML(word.word) + '" style="--i:' + index + '">' +
          '<span class="kb-card-word">' + U.escapeHTML(word.word) + '</span><span class="kb-card-face" aria-hidden="true">🥞</span></div>';
      }).join(''),
      '</div>'
    ].join('');
    this.bindCards();
  };

  KarenBuster.prototype.bindCards = function () {
    var self = this;
    Array.prototype.forEach.call(this.el.throwArea.querySelectorAll('.kb-card'), function (card) {
      card.addEventListener('pointerdown', function (event) {
        if (card.classList.contains('is-thrown')) return;
        event.preventDefault();
        self.cardDrag = { card: card, startY: event.clientY, startX: event.clientX, dy: 0 };
        window.addEventListener('pointermove', self._onCardMove, { passive: false });
        window.addEventListener('pointerup', self._onCardUp);
      });
    });
  };

  KarenBuster.prototype.onCardMove = function (event) {
    if (!this.cardDrag) return;
    event.preventDefault();
    var dy = Math.min(0, event.clientY - this.cardDrag.startY);
    var dx = event.clientX - this.cardDrag.startX;
    this.cardDrag.dy = dy;
    this.cardDrag.card.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (dx * 0.08) + 'deg)';
  };

  KarenBuster.prototype.onCardUp = function () {
    var drag = this.cardDrag;
    if (!drag) return;
    window.removeEventListener('pointermove', this._onCardMove);
    window.removeEventListener('pointerup', this._onCardUp);
    this.cardDrag = null;
    if (drag.dy <= -60) {
      this.throwCard(drag.card);
    } else {
      drag.card.style.transform = '';
    }
  };

  KarenBuster.prototype.throwCard = function (card) {
    card.classList.add('is-thrown');
    card.style.transform = 'translate(0,-260px) rotate(-18deg) scale(0.45)';
    card.style.opacity = '0';
    this.karen.hits += 1;
    this.el.karen.classList.add('is-hit');
    var self = this;
    setTimeout(function () { self.el.karen.classList.remove('is-hit'); }, 450);
    this.el.karen.textContent = '😵';
    if (Rewards) Rewards.addCoins(15);
    if (navigator.vibrate) navigator.vibrate(20);
    this.updateHud();

    if (this.karen.hits >= 5) {
      this.karenWin();
    }
  };

  KarenBuster.prototype.karenWin = function () {
    this.stats.karenWins += 1;
    this.saveStats();
    if (Rewards) Rewards.grant({ coins: 80, score: 50 });
    this.pressure = 0;
    this.updateHud();
    this.el.karen.textContent = '😭';
    this.el.karen.className = 'kb-karen';
    this.el.bubble.textContent = '嗚……我下次再來……';
    this.toast('奧客被你砸跑了！額外獎金 +80 金幣。');
    var self = this;
    setTimeout(function () { self.newCustomer(); self.showPhase('serve'); }, 900);
  };

  KarenBuster.prototype.karenFail = function (message) {
    this.stats.failed += 1;
    this.saveStats();
    this.pressure = 50;
    if (Rewards) Rewards.addCoins(-20);
    this.updateHud();
    this.el.karen.textContent = '😤';
    this.el.karen.className = 'kb-karen';
    this.el.bubble.textContent = '浪費我的時間！';
    this.toast(message);
    this.karen = null;
    this.showPhase('serve');
    this.newCustomer();
  };

  /* ------------------------------- actions ------------------------------ */
  KarenBuster.prototype.handleAction = function (action, button) {
    if (action === 'erase') this.erase();
    else if (action === 'serve') this.serve();
    else if (action === 'speak') {
      if (this.karen) this.speak(this.karen.words[this.karen.index].word);
    } else if (action === 'dict-submit') this.submitDictation();
    else if (action === 'karen-giveup') this.karenFail('你放棄了，奧客罵到你扣金幣。');
    else if (action === 'pen') {
      this.penWidth = PEN_WIDTHS[button.getAttribute('data-pen')] || PEN_WIDTHS.medium;
      this.updateToolUi();
      this.drawPancake();
    } else if (action === 'flavor') {
      this.setFlavor(button.getAttribute('data-flavor'));
      this.updateToolUi();
      this.drawPancake();
      this.updateFlavorHint();
    }
  };

  KarenBuster.prototype.setFlavor = function (id) {
    this.flavor = FLAVORS[id] ? id : 'chocolate';
  };

  KarenBuster.prototype.updateToolUi = function () {
    var self = this;
    Array.prototype.forEach.call(this.root.querySelectorAll('[data-action="pen"]'), function (button) {
      var width = PEN_WIDTHS[button.getAttribute('data-pen')] || 0;
      button.classList.toggle('is-active', width === self.penWidth);
    });
    Array.prototype.forEach.call(this.root.querySelectorAll('[data-action="flavor"]'), function (button) {
      button.classList.toggle('is-active', button.getAttribute('data-flavor') === self.flavor);
    });
  };

  KarenBuster.prototype.updateFlavorHint = function () {
    if (!this.customer || !this.el || !this.el.serveFeedback) return;
    var feedback = this.el.serveFeedback;
    var isFlavorNote = feedback.textContent.indexOf('訂單是') === 0;
    if (this.flavor !== this.customer.flavor) {
      // 已經有失敗訊息時先不覆蓋，讓玩家看完原本的提示。
      if (feedback.textContent && !isFlavorNote) return;
      feedback.textContent = '訂單是' + FLAVORS[this.customer.flavor].name + '口味，用錯會扣 ' + FLAVOR_PENALTY + ' 分。';
      feedback.className = 'kb-feedback is-error';
    } else if (isFlavorNote) {
      feedback.textContent = '';
      feedback.className = 'kb-feedback';
    }
  };

  window.CEEC.KarenBuster = KarenBuster;
}());
