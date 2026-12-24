/* ==========================================================================
   Word 1010! - place polyomino pieces on a 10x10 board, clear full rows /
   columns. A piece with N cells needs an English word of N letters before it
   can be placed (1x1 pieces are free).
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var Vocab = window.CEEC.GameVocab;
  var Rewards = window.CEEC.GameRewards;
  var Shop = window.CEEC.GameShop;
  var Wordbook = window.CEEC.GameWordbook;
  var BEST_KEY = 'ceec.games.word1010.best';
  var SAVE_KEY = 'ceec.games.word1010.state.v1';
  var SIZE = 10;

  var COLORS = ['#e2664d', '#2e8b80', '#4d6fa8', '#d99a2b', '#8a6fb0', '#6d9b5d'];

  var SHAPES = [
    [[1]],
    [[1, 1]], [[1], [1]],
    [[1, 1, 1]], [[1], [1], [1]], [[1, 1], [1, 0]],
    [[1, 1, 1, 1]], [[1], [1], [1], [1]], [[1, 1], [1, 1]], [[1, 1, 1], [0, 1, 0]], [[1, 1, 1], [1, 0, 0]],
    [[1, 1, 1, 1, 1]], [[1], [1], [1], [1], [1]],
    [[0, 1, 0], [1, 1, 1], [0, 1, 0]],
    [[1, 1], [1, 1], [1, 0]],
    [[1, 0], [1, 1], [0, 1]]
  ];

  function cellsOf(shape) {
    return shape.reduce(function (total, row) {
      return total + row.filter(Boolean).length;
    }, 0);
  }

  function shapeHTML(shape, color) {
    var cols = shape[0].length;
    var rows = shape.length;
    var style = 'grid-template-columns:repeat(' + cols + ',1fr);grid-template-rows:repeat(' + rows + ',1fr);';
    var cells = shape.map(function (row) {
      return row.map(function (value) {
        return value
          ? '<i class="is-on" style="background:' + color + '"></i>'
          : '<i></i>';
      }).join('');
    }).join('');
    return '<span class="t10-shape" style="' + style + '">' + cells + '</span>';
  }

  function Word1010(options) {
    this.opts = options || {};
    this.host = this.opts.root || document.getElementById('game-root');
    if (!this.host) return;
    this.root = document.createElement('div');
    this.root.className = 't10-host';
    this.host.appendChild(this.root);
    this.levelId = 1;
    this.grid = new Array(SIZE * SIZE).fill(null);
    this.slots = [null, null, null];
    this.score = 0;
    this.best = Number(localStorage.getItem(BEST_KEY)) || 0;
    this.usedWords = [];
    this.usedSet = Object.create(null);
    this.seq = 0;
    this.gameOver = false;
    this.drag = null;
    this.modalSlot = null;
    this.modalTarget = null;
    this.wrongTries = 0;
    this.answerShown = false;
    this.answerCorrect = false;
    this.wordbookAdded = false;
    this._shopUnsubscribe = null;
    this._onMove = this.onPointerMove.bind(this);
    this._onUp = this.onPointerUp.bind(this);
    this.build();
    this.bind();
    if (Shop && Shop.onChange) {
      var self = this;
      this._shopUnsubscribe = Shop.onChange(function () {
        if (self.modalTarget) self.refreshWordModal();
      });
    }
    if (this.restore()) {
      this.renderBoard();
      this.renderSlots();
      this.updateHud();
    } else {
      this.newGame();
    }
  }

  Word1010.prototype.build = function () {
    this.root.innerHTML = [
      '<div class="t10-shell">',
      '  <div class="t10-hud">',
      '    <div class="t10-pill"><span>分數</span><strong data-role="score">0</strong></div>',
      '    <div class="t10-pill"><span>最高</span><strong data-role="best">0</strong></div>',
      '    <button type="button" class="t10-chip" data-action="used">已用單字 <b data-role="used-count">0</b></button>',
      '    <button type="button" class="t10-chip" data-action="restart">重新開始</button>',
      '  </div>',
      '  <div class="t10-board" data-role="board" aria-label="10 乘 10 方塊棋盤"></div>',
      '  <div class="t10-slots" data-role="slots"></div>',
      '  <p class="t10-tip">格數 = 字母數；1×1 免費；其他方塊要先輸入對應長度的英文單字。</p>',
      '  <div class="t10-modal" data-role="modal" hidden></div>',
      '  <div class="t10-ghost" data-role="ghost" hidden></div>',
      '</div>'
    ].join('\n');

    var board = this.root.querySelector('[data-role="board"]');
    var cells = [];
    for (var i = 0; i < SIZE * SIZE; i += 1) {
      cells.push('<div class="t10-cell" data-index="' + i + '"></div>');
    }
    board.innerHTML = cells.join('');

    this.el = {
      board: board,
      slots: this.root.querySelector('[data-role="slots"]'),
      modal: this.root.querySelector('[data-role="modal"]'),
      ghost: this.root.querySelector('[data-role="ghost"]')
    };
  };

  Word1010.prototype.bind = function () {
    var self = this;
    this.root.addEventListener('click', function (event) {
      if (event.target.classList && event.target.classList.contains('t10-modal')) {
        self.closeModal();
        return;
      }
      var action = event.target.closest ? event.target.closest('[data-action]') : null;
      if (action) {
        self.handleAction(action.getAttribute('data-action'));
        return;
      }
      var slot = event.target.closest ? event.target.closest('[data-slot]') : null;
      if (slot && slot.classList.contains('is-locked')) {
        self.openWordModal(Number(slot.getAttribute('data-slot')));
      }
    });
    this.root.addEventListener('pointerdown', function (event) {
      var slot = event.target.closest ? event.target.closest('.t10-slot.is-ready') : null;
      if (slot) self.startDrag(event, Number(slot.getAttribute('data-slot')));
    });
    this.root.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        self.closeModal();
        return;
      }
      if (event.key !== 'Enter') return;
      var role = event.target.getAttribute('data-role');
      if (role === 'word-input') {
        event.preventDefault();
        self.unlockWord();
      }
    });
  };

  Word1010.prototype.setLevel = function (level) {
    this.levelId = Number(level);
  };

  Word1010.prototype.destroy = function () {
    this.endDrag();
    if (this._shopUnsubscribe) this._shopUnsubscribe();
    if (this.root && this.root.parentNode) this.root.parentNode.removeChild(this.root);
  };

  Word1010.prototype.newGame = function () {
    this.grid = new Array(SIZE * SIZE).fill(null);
    this.slots = [null, null, null];
    this.score = 0;
    this.usedWords = [];
    this.usedSet = Object.create(null);
    this.gameOver = false;
    this.refillSlots();
    this.closeModal();
    this.renderBoard();
    this.renderSlots();
    this.updateHud();
    this.save();
  };

  /* 把整局存起來，切換遊戲或重新整理都不會消失。 */
  Word1010.prototype.save = function () {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        grid: this.grid,
        slots: this.slots,
        score: this.score,
        usedWords: this.usedWords,
        usedSet: this.usedSet,
        seq: this.seq,
        gameOver: this.gameOver
      }));
    } catch (error) { /* storage is optional */ }
  };

  Word1010.prototype.restore = function () {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.grid) || data.grid.length !== SIZE * SIZE) return false;
      if (!Array.isArray(data.slots) || data.slots.length !== 3) return false;
      // 已結束的局不還原，避免回來時卡在沒有按鈕的畫面。
      if (data.gameOver) return false;
      this.grid = data.grid;
      this.slots = data.slots;
      this.score = Number(data.score) || 0;
      this.usedWords = Array.isArray(data.usedWords) ? data.usedWords : [];
      this.usedSet = data.usedSet && typeof data.usedSet === 'object' ? data.usedSet : Object.create(null);
      this.seq = Number(data.seq) || 0;
      return true;
    } catch (error) {
      return false;
    }
  };

  Word1010.prototype.refillSlots = function () {
    for (var i = 0; i < this.slots.length; i += 1) {
      if (!this.slots[i]) this.slots[i] = this.makePiece();
    }
  };

  Word1010.prototype.makePiece = function () {
    this.seq += 1;
    var shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    var size = cellsOf(shape);
    return {
      id: this.seq,
      shape: shape,
      size: size,
      unlocked: size === 1,
      word: '',
      color: COLORS[this.seq % COLORS.length]
    };
  };

  Word1010.prototype.renderBoard = function () {
    var self = this;
    for (var i = 0; i < SIZE * SIZE; i += 1) {
      var node = this.el.board.querySelector('[data-index="' + i + '"]');
      if (!node) continue;
      var value = this.grid[i];
      node.classList.toggle('is-filled', !!value);
      node.style.background = value ? value.color : '';
      node.classList.remove('is-preview', 'is-invalid');
    }
  };

  Word1010.prototype.renderSlots = function () {
    var self = this;
    this.el.slots.innerHTML = this.slots.map(function (slot, index) {
      if (!slot) return '<div class="t10-slot is-empty" aria-hidden="true"></div>';
      if (!slot.unlocked) {
        return [
          '<button type="button" class="t10-slot is-locked" data-slot="' + index + '" aria-label="解鎖 ' + slot.size + ' 格方塊">',
          shapeHTML(slot.shape, '#9fb0c9'),
          '<span class="t10-lock" aria-hidden="true">🔒</span>',
          '<span class="t10-letters">' + slot.size + ' LETTERS</span>',
          '</button>'
        ].join('');
      }
      return [
        '<div class="t10-slot is-ready" data-slot="' + index + '" role="button" tabindex="0" aria-label="拖曳 ' + (slot.word || '單格') + ' 方塊">',
        shapeHTML(slot.shape, slot.color),
        slot.word ? '<span class="t10-word">' + slot.word + '</span>' : '<span class="t10-word is-free">FREE</span>',
        '</div>'
      ].join('');
    }).join('');
  };

  Word1010.prototype.updateHud = function () {
    this.root.querySelector('[data-role="score"]').textContent = String(this.score);
    this.root.querySelector('[data-role="best"]').textContent = String(this.best);
    this.root.querySelector('[data-role="used-count"]').textContent = String(this.usedWords.length);
  };

  Word1010.prototype.handleAction = function (action) {
    if (action === 'restart') {
      this.newGame();
    } else if (action === 'used') {
      this.showUsedWords();
    } else if (action === 'unlock') {
      this.unlockWord();
    } else if (action === 'reveal-answer') {
      this.showAnswer();
    } else if (action === 'wordbook-add') {
      this.addToWordbook();
    } else if (action === 'next-word') {
      this.nextWord();
    } else if (action === 'open-shop') {
      if (Shop) Shop.open();
    } else if (action === 'modal-close') {
      this.closeModal();
    }
  };

  /* ------------------------------- placing ------------------------------ */
  Word1010.prototype.canPlace = function (shape, row, col) {
    for (var r = 0; r < shape.length; r += 1) {
      for (var c = 0; c < shape[r].length; c += 1) {
        if (!shape[r][c]) continue;
        var rr = row + r;
        var cc = col + c;
        if (rr < 0 || rr >= SIZE || cc < 0 || cc >= SIZE) return false;
        if (this.grid[rr * SIZE + cc]) return false;
      }
    }
    return true;
  };

  Word1010.prototype.canPlaceAnywhere = function (shape) {
    for (var row = 0; row <= SIZE - shape.length; row += 1) {
      for (var col = 0; col <= SIZE - shape[0].length; col += 1) {
        if (this.canPlace(shape, row, col)) return true;
      }
    }
    return false;
  };

  Word1010.prototype.place = function (slotIndex, row, col) {
    var slot = this.slots[slotIndex];
    if (!slot || !this.canPlace(slot.shape, row, col)) return;
    for (var r = 0; r < slot.shape.length; r += 1) {
      for (var c = 0; c < slot.shape[r].length; c += 1) {
        if (!slot.shape[r][c]) continue;
        this.grid[(row + r) * SIZE + (col + c)] = { color: slot.color };
      }
    }
    this.slots[slotIndex] = null;
    this.score += slot.size * 10;
    var cleared = this.clearLines();
    if (cleared) {
      this.score += cleared * 100 + (cleared > 1 ? (cleared - 1) * 50 : 0);
    }
    if (this.slots.every(function (item) { return item === null; })) {
      this.refillSlots();
    }
    this.renderBoard();
    this.renderSlots();
    this.updateHud();
    this.save();
    if (this.isGameOver()) this.endGame();
  };

  Word1010.prototype.clearLines = function () {
    var fullRows = [];
    var fullCols = [];
    var r;
    var c;
    for (r = 0; r < SIZE; r += 1) {
      var rowFull = true;
      for (c = 0; c < SIZE; c += 1) {
        if (!this.grid[r * SIZE + c]) { rowFull = false; break; }
      }
      if (rowFull) fullRows.push(r);
    }
    for (c = 0; c < SIZE; c += 1) {
      var colFull = true;
      for (r = 0; r < SIZE; r += 1) {
        if (!this.grid[r * SIZE + c]) { colFull = false; break; }
      }
      if (colFull) fullCols.push(c);
    }
    fullRows.forEach(function (row) {
      for (var col = 0; col < SIZE; col += 1) this.grid[row * SIZE + col] = null;
    }, this);
    fullCols.forEach(function (col) {
      for (var row = 0; row < SIZE; row += 1) this.grid[row * SIZE + col] = null;
    }, this);
    return fullRows.length + fullCols.length;
  };

  Word1010.prototype.isGameOver = function () {
    var self = this;
    var remaining = this.slots.filter(Boolean);
    if (!remaining.length) return false;
    return remaining.every(function (slot) {
      return !self.canPlaceAnywhere(slot.shape);
    });
  };

  Word1010.prototype.endGame = function () {
    this.gameOver = true;
    var earned = Math.floor(this.score / 10);
    if (this.score > this.best) {
      this.best = this.score;
      try { localStorage.setItem(BEST_KEY, String(this.best)); } catch (error) { /* noop */ }
    }
    var dictionary = this.dictionary();
    var learned = this.usedWords.map(function (item) {
      return dictionary[item.word.toLowerCase()];
    }).filter(Boolean);
    if (Rewards) Rewards.grant({ coins: earned, score: this.score, learnedWords: learned });
    this.modalSlot = null;
    this.modalTarget = null;
    this.openModal([
      '<p class="t10-kicker">GAME OVER</p>',
      '<h3>方塊放不下了</h3>',
      '<p class="t10-meta">本局分數 <strong>' + this.score + '</strong>，獲得 🪙 ' + earned + '。</p>',
      '<button type="button" class="t10-primary" data-action="restart">再玩一次</button>'
    ].join(''), 't10-modal-over');
    this.updateHud();
    this.save();
  };

  /* -------------------------------- drag -------------------------------- */
  Word1010.prototype.startDrag = function (event, slotIndex) {
    if (this.gameOver) return;
    var slot = this.slots[slotIndex];
    if (!slot || !slot.unlocked) return;
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();

    var rect = this.el.board.getBoundingClientRect();
    var cell = rect.width / SIZE;
    var lift = event.pointerType === 'touch' ? 60 : 0;

    this.drag = {
      slotIndex: slotIndex,
      slot: slot,
      cell: cell,
      lift: lift,
      row: null,
      col: null,
      valid: false
    };
    this.el.ghost.hidden = false;
    this.el.ghost.innerHTML = shapeHTML(slot.shape, slot.color);
    this.el.ghost.style.setProperty('--cell', cell + 'px');
    this.el.ghost.classList.add('is-on');
    this.moveGhost(event.clientX, event.clientY);

    window.addEventListener('pointermove', this._onMove, { passive: false });
    window.addEventListener('pointerup', this._onUp);
    window.addEventListener('pointercancel', this._onUp);
  };

  Word1010.prototype.moveGhost = function (x, y) {
    var drag = this.drag;
    if (!drag) return;
    var rect = this.el.board.getBoundingClientRect();
    var width = drag.cell * drag.slot.shape[0].length;
    var height = drag.cell * drag.slot.shape.length;
    var left = x - width / 2;
    var top = y - height / 2 - drag.lift;

    this.el.ghost.style.transform = 'translate(' + left + 'px,' + top + 'px)';
    var col = Math.round((left - rect.left) / drag.cell);
    var row = Math.round((top - rect.top) / drag.cell);

    drag.row = row;
    drag.col = col;
    drag.valid = this.canPlace(drag.slot.shape, row, col);

    this.el.board.querySelectorAll('.t10-cell').forEach(function (node) {
      node.classList.remove('is-preview', 'is-invalid');
    });
    for (var r = 0; r < drag.slot.shape.length; r += 1) {
      for (var c = 0; c < drag.slot.shape[r].length; c += 1) {
        if (!drag.slot.shape[r][c]) continue;
        var rr = row + r;
        var cc = col + c;
        if (rr < 0 || rr >= SIZE || cc < 0 || cc >= SIZE) continue;
        var node = this.el.board.querySelector('[data-index="' + (rr * SIZE + cc) + '"]');
        if (node) node.classList.add(drag.valid ? 'is-preview' : 'is-invalid');
      }
    }
  };

  Word1010.prototype.onPointerMove = function (event) {
    if (!this.drag) return;
    event.preventDefault();
    this.moveGhost(event.clientX, event.clientY);
  };

  Word1010.prototype.onPointerUp = function () {
    var drag = this.drag;
    if (!drag) return;
    if (drag.valid && drag.row !== null && drag.col !== null) {
      this.place(drag.slotIndex, drag.row, drag.col);
    }
    this.endDrag();
  };

  Word1010.prototype.endDrag = function () {
    window.removeEventListener('pointermove', this._onMove);
    window.removeEventListener('pointerup', this._onUp);
    window.removeEventListener('pointercancel', this._onUp);
    this.drag = null;
    if (this.el && this.el.ghost) {
      this.el.ghost.hidden = true;
      this.el.ghost.innerHTML = '';
      this.el.ghost.classList.remove('is-on');
    }
    if (this.el && this.el.board) {
      this.el.board.querySelectorAll('.t10-cell').forEach(function (node) {
        node.classList.remove('is-preview', 'is-invalid');
      });
    }
  };

  /* ------------------------------- words -------------------------------- */
  Word1010.prototype.pickTargetWord = function (size, excludeWord) {
    if (!Vocab) return null;
    var self = this;
    var blocked = excludeWord ? String(excludeWord).toLowerCase() : '';

    function usable(word) {
      var key = word.word.toLowerCase();
      return word.word.length === size &&
        !self.usedSet[key] &&
        (!blocked || key !== blocked);
    }

    // 優先從目前 Level 抽，其次整個 7000 單，最後允許重複（但仍排除指定單字）。
    var pool = Vocab.getWords(this.levelId).filter(usable);
    if (!pool.length) pool = Vocab.getWords().filter(usable);
    if (!pool.length) {
      pool = Vocab.getWords(this.levelId).filter(function (word) {
        return word.word.length === size && (!blocked || word.word.toLowerCase() !== blocked);
      });
    }
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  };

  Word1010.prototype.openWordModal = function (index) {
    var slot = this.slots[index];
    if (!slot || slot.unlocked || this.gameOver) return;

    var target = this.pickTargetWord(slot.size);
    if (!target) {
      // 這個長度真的找不到單字時，直接免費解鎖，避免卡住。
      slot.unlocked = true;
      this.renderSlots();
      return;
    }

    this.modalSlot = index;
    this.modalTarget = target;
    this.wrongTries = 0;
    this.answerShown = false;
    this.answerCorrect = false;
    this.wordbookAdded = false;
    this.renderWordModal();
    this.focusWordInput();
  };

  Word1010.prototype.hasWordbook = function () {
    if (!Shop) return false;
    if (typeof Shop.hasItem === 'function') return Shop.hasItem('wordbook');
    var state = Shop.getState ? Shop.getState() : null;
    return !!state && state.owned.indexOf('wordbook') !== -1;
  };

  Word1010.prototype.renderWordModal = function () {
    var slot = this.slots[this.modalSlot];
    var target = this.modalTarget;
    if (!slot || !target) return;
    var owned = this.hasWordbook();
    var revealed = this.answerShown;
    var correct = this.answerCorrect;
    var actions = ['<div class="t10-actions">'];

    if (revealed) {
      if (!correct) {
        if (owned) {
          if (this.wordbookAdded) {
            actions.push('  <p class="t10-wb-done">📓 已記到錯字本</p>');
          } else {
            actions.push('  <button type="button" class="t10-notebook" data-action="wordbook-add">📓 加入錯字本</button>');
          }
        } else {
          actions.push('  <button type="button" class="t10-notebook" data-action="open-shop">📓 加入錯字本</button>');
        }
      }
      actions.push('  <button type="button" class="t10-primary" data-action="next-word">下一個</button>');
    } else {
      actions.push('  <button type="button" class="t10-primary" data-action="unlock">確認</button>');
      actions.push('  <button type="button" class="t10-secondary" data-action="reveal-answer">解答</button>');
    }
    actions.push('</div>');

    if (revealed && !correct && !owned) {
      actions.push('<p class="t10-shop-hint">尚未購買錯字記錄本，按「加入錯字本」到商店購買。</p>');
    }

    var body = revealed
      ? [
          '<div class="t10-answer' + (correct ? ' is-correct' : '') + '">',
          '  <p class="t10-answer-label">' + (correct ? '答對了！' : '答案是') + '</p>',
          '  <p class="t10-answer-word">' + U.escapeHTML(target.word) + '</p>',
          '  <p class="t10-answer-meaning">' + U.escapeHTML(target.meaning) + '</p>',
          '</div>'
        ].join('')
      : '<input class="t10-input" data-role="word-input" type="text" maxlength="30" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="寫出對應的英文單字">';

    this.openModal([
      '<div class="t10-modal-head">',
      '  <p class="t10-kicker">UNLOCK</p>',
      '  <button type="button" class="t10-modal-close" data-action="modal-close" aria-label="關閉">✕</button>',
      '</div>',
      '<h3>解鎖 ' + slot.size + ' 格方塊</h3>',
      '<p class="t10-prompt">這個單字的意思是：<strong>' + U.escapeHTML(target.meaning) + '</strong></p>',
      '<p class="t10-meta">' +
        (target.pos && target.pos !== '—' ? U.escapeHTML(target.pos) + ' · ' : '') +
        slot.size + ' 個字母</p>',
      body,
      '<p class="t10-feedback" data-role="word-feedback"></p>',
      actions.join('')
    ].join(''), 't10-modal-word');
  };

  Word1010.prototype.focusWordInput = function () {
    var input = this.root.querySelector('[data-role="word-input"]');
    if (input) setTimeout(function () { try { input.focus(); } catch (error) { /* noop */ } }, 60);
  };

  Word1010.prototype.refreshWordModal = function () {
    if (!this.modalTarget) return;
    var input = this.root.querySelector('[data-role="word-input"]');
    var value = input ? input.value : '';
    var feedback = this.root.querySelector('[data-role="word-feedback"]');
    var note = feedback ? feedback.textContent : '';
    this.renderWordModal();
    input = this.root.querySelector('[data-role="word-input"]');
    if (input) {
      input.value = value;
      var shopModal = document.getElementById('shop-modal');
      var shopOpen = !!(shopModal && !shopModal.hidden);
      if (!shopOpen) {
        try { input.focus(); } catch (error) { /* noop */ }
      }
    }
    var nextFeedback = this.root.querySelector('[data-role="word-feedback"]');
    if (nextFeedback && note) nextFeedback.textContent = note;
  };

  Word1010.prototype.showAnswer = function () {
    if (this.answerShown || !this.modalTarget) return;
    this.answerShown = true;
    this.answerCorrect = false;
    this.renderWordModal();
  };

  Word1010.prototype.addToWordbook = function () {
    var target = this.modalTarget;
    if (!target || this.wordbookAdded) return;
    if (Wordbook) Wordbook.add(target);
    this.wordbookAdded = true;
    this.renderWordModal();
    var feedback = this.root.querySelector('[data-role="word-feedback"]');
    if (feedback) feedback.textContent = '已記到錯字本，按「下一個」換新題。';
  };

  Word1010.prototype.nextWord = function () {
    if (this.answerCorrect) {
      this.closeModal();
      return;
    }
    var target = this.modalTarget;
    var slot = this.slots[this.modalSlot];
    if (!target || !slot) return;
    // 換掉的單字也算用過，避免同一局又抽到同一個字。
    this.usedSet[target.word.toLowerCase()] = true;
    this.save();

    var next = this.pickTargetWord(slot.size, target.word);
    if (!next) {
      this.closeModal();
      return;
    }
    this.modalTarget = next;
    this.wrongTries = 0;
    this.answerShown = false;
    this.answerCorrect = false;
    this.wordbookAdded = false;
    this.renderWordModal();
    var input = this.root.querySelector('[data-role="word-input"]');
    if (input) {
      input.value = '';
      try { input.focus(); } catch (error) { /* noop */ }
    }
    var feedback = this.root.querySelector('[data-role="word-feedback"]');
    if (feedback) feedback.textContent = '換下一個單字。';
  };

  Word1010.prototype.unlockWord = function () {
    var slot = this.slots[this.modalSlot];
    var target = this.modalTarget;
    var input = this.root.querySelector('[data-role="word-input"]');
    if (!slot || !target || !input || this.answerShown) return;
    var value = input.value.trim();
    if (!value) return;

    if (value.toLowerCase() !== target.word.toLowerCase()) {
      this.wrongTries += 1;
      this.answerShown = true;
      this.answerCorrect = false;
      this.renderWordModal();
      return;
    }

    slot.unlocked = true;
    slot.word = target.word;
    this.usedSet[target.word.toLowerCase()] = true;
    this.usedWords.push({ word: target.word, meaning: target.meaning, entry: target });
    this.score += 20;
    this.renderSlots();
    this.updateHud();
    this.save();
    // 答對直接解鎖並關閉面板，不用再按「下一個」。
    this.closeModal();
  };

  Word1010.prototype.showUsedWords = function () {
    this.modalSlot = null;
    this.modalTarget = null;
    var html = ['<p class="t10-kicker">WORD LOG</p>', '<h3>本局用過的單字</h3>'];
    if (!this.usedWords.length) {
      html.push('<p class="t10-meta">還沒有用過任何單字。</p>');
    } else {
      html.push('<ul class="t10-used-list">');
      this.usedWords.forEach(function (item) {
        html.push('<li><strong>' + item.word + '</strong><span>' + item.meaning + '</span></li>');
      });
      html.push('</ul>');
    }
    html.push('<button type="button" class="t10-primary" data-action="modal-close">關閉</button>');
    this.openModal(html.join(''), 't10-modal-used');
  };

  /* ------------------------------- modal -------------------------------- */
  Word1010.prototype.openModal = function (html, className) {
    this.el.modal.hidden = false;
    this.el.modal.className = 't10-modal' + (className ? ' ' + className : '');
    this.el.modal.innerHTML = '<div class="t10-sheet">' + html + '</div>';
  };

  Word1010.prototype.closeModal = function () {
    if (!this.el || !this.el.modal) return;
    this.modalSlot = null;
    this.modalTarget = null;
    this.wrongTries = 0;
    this.answerShown = false;
    this.answerCorrect = false;
    this.wordbookAdded = false;
    this.el.modal.hidden = true;
    this.el.modal.innerHTML = '';
    this.el.modal.className = 't10-modal';
  };

  window.CEEC.Word1010 = Word1010;
}());
