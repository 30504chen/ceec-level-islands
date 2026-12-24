/* ==========================================================================
   Full vocabulary library: search, filters, flip cards, mastery toggles
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var CONFIG = window.CEEC.CONFIG;
  var Store = window.CEEC.Store;
  var Vocab = window.CEEC.VocabLoader;

  var STATUS_LABELS = {
    mastered: '已掌握',
    weak: '待加強',
    learning: '學習中',
    new: '新單字'
  };

  function Library() {
    this.root = document.getElementById('library-root');
    this.levelId = null;
    this.level = null;
    this.words = [];
    this.filter = 'all';
    this.query = '';
    this.flipped = Object.create(null);
    this._searchTimer = null;
    this.limit = 120;
  }

  Library.prototype.setLevel = function (levelId, forceReset) {
    var id = Number(levelId);
    if (!CONFIG.isValidLevel(id)) return;
    var changed = id !== this.levelId;
    if (!changed && !forceReset) {
      this.refresh();
      return;
    }

    this.levelId = id;
    this.level = CONFIG.getLevel(id);
    this.words = Vocab.getByLevel(id);
    if (forceReset || changed) {
      this.filter = 'all';
      this.query = '';
      this.flipped = Object.create(null);
      this.limit = 120;
    }
    this.render();

    var tabCount = document.getElementById('library-tab-count');
    if (tabCount) tabCount.textContent = this.words.length + ' 個單字';
  };

  Library.prototype.getStat = function (wordId) {
    return Store.getWordStat(wordId);
  };

  Library.prototype.getStatus = function (stat) {
    if (stat.status === 'mastered') return 'mastered';
    if (stat.wrong + stat.dontKnow > 0) return 'weak';
    if (stat.status === 'learning' || stat.seen > 0) return 'learning';
    return 'new';
  };

  Library.prototype.counts = function () {
    var counts = { all: this.words.length, weak: 0, new: 0, mastered: 0, learning: 0 };
    var self = this;
    this.words.forEach(function (word) {
      var status = self.getStatus(self.getStat(word.id));
      counts[status] = (counts[status] || 0) + 1;
    });
    return counts;
  };

  Library.prototype.render = function () {
    if (!this.root) return;
    var stats = Store.getLevelStats(this.levelId, this.words);
    var counts = this.counts();

    this.root.innerHTML = [
      '<div class="library-shell">',
      '  <div class="library-header">',
      '    <div class="library-title">',
      '      <span class="library-kicker">FULL WORD LIBRARY</span>',
      '      <h2>' + U.escapeHTML(this.level.name) + ' · 單字庫</h2>',
      '      <p data-role="header-meta">' + this.words.length + ' 個單字 · 已掌握 ' + stats.mastered + ' 個</p>',
      '    </div>',
      '    <div class="library-progress-card">',
      '      <div><span>掌握度</span><strong data-role="progress-value">' + stats.progress + '%</strong></div>',
      '      <div class="library-progress-track"><i data-role="progress-bar" style="width:' + stats.progress + '%"></i></div>',
      '    </div>',
      '  </div>',
      '  <div class="library-controls">',
      '    <div class="filter-chips" role="group" aria-label="單字篩選">',
      '      <button class="filter-chip is-active" type="button" data-filter="all">全部<span class="chip-count" data-count="all">' + counts.all + '</span></button>',
      '      <button class="filter-chip" type="button" data-filter="weak">待加強<span class="chip-count" data-count="weak">' + counts.weak + '</span></button>',
      '      <button class="filter-chip" type="button" data-filter="new">新單字<span class="chip-count" data-count="new">' + counts.new + '</span></button>',
      '      <button class="filter-chip" type="button" data-filter="mastered">已掌握<span class="chip-count" data-count="mastered">' + counts.mastered + '</span></button>',
      '    </div>',
      '    <label class="library-search">',
      '      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="7" cy="7" r="4.5" stroke="currentColor" stroke-width="1.3"></circle><path d="M10.4 10.4L14 14" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"></path></svg>',
      '      <input type="search" placeholder="搜尋單字或中文…" aria-label="搜尋單字或中文" autocomplete="off">',
      '      <button type="button" data-action="clear-search" aria-label="清除搜尋">✕</button>',
      '    </label>',
      '  </div>',
      '  <div class="library-meta"><span>顯示 <strong data-role="visible-count">' + this.words.length + '</strong> / ' + this.words.length + ' 個單字</span><span>點卡片翻面 · ★ 標記熟悉</span></div>',
      '  <div class="word-grid" data-role="grid"></div>',
      '</div>'
    ].join('\n');

    this.bindShell();
    this.updateStats();
    this.renderGrid();
  };

  Library.prototype.bindShell = function () {
    var self = this;
    var searchInput = this.root.querySelector('.library-search input');
    var clearSearch = this.root.querySelector('[data-action="clear-search"]');

    if (searchInput) {
      searchInput.value = this.query;
      searchInput.addEventListener('input', function () {
        self.query = searchInput.value;
        self.limit = 120;
        var label = searchInput.closest('.library-search');
        if (label) label.classList.toggle('has-value', !!self.query);
        clearTimeout(self._searchTimer);
        self._searchTimer = setTimeout(function () {
          self.renderGrid();
        }, 120);
      });
    }

    if (clearSearch) {
      clearSearch.addEventListener('click', function () {
        self.query = '';
        self.limit = 120;
        if (searchInput) {
          searchInput.value = '';
          searchInput.focus();
        }
        var label = searchInput ? searchInput.closest('.library-search') : null;
        if (label) label.classList.remove('has-value');
        self.renderGrid();
      });
    }

    U.$$('.filter-chip', this.root).forEach(function (chip) {
      chip.addEventListener('click', function () {
        self.filter = chip.dataset.filter;
        self.limit = 120;
        U.$$('.filter-chip', self.root).forEach(function (item) {
          item.classList.toggle('is-active', item === chip);
        });
        self.renderGrid();
      });
    });

    var grid = this.root.querySelector('[data-role="grid"]');
    if (grid) {
      grid.addEventListener('click', function (event) {
        var action = event.target.closest('[data-action]');
        var card = event.target.closest('.word-card');
        if (action && action.dataset.action === 'load-more') {
          self.limit += 120;
          self.renderGrid();
          return;
        }
        if (action && card) {
          event.preventDefault();
          event.stopPropagation();
          self.handleAction(action.dataset.action, card.dataset.wordId);
          return;
        }
        if (card) {
          self.toggleCard(card);
        }
      });

      grid.addEventListener('keydown', function (event) {
        var card = event.target.closest('.word-card');
        if (!card || event.target !== card) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          self.toggleCard(card);
        }
      });
    }
  };

  Library.prototype.filteredWords = function () {
    var self = this;
    var query = this.query.trim().toLowerCase();
    return this.words.filter(function (word) {
      var stat = self.getStat(word.id);
      var status = self.getStatus(stat);
      if (self.filter === 'weak' && status !== 'weak') return false;
      if (self.filter === 'new' && status !== 'new') return false;
      if (self.filter === 'mastered' && status !== 'mastered') return false;
      if (!query) return true;
      return word.word.toLowerCase().indexOf(query) !== -1 ||
        word.meaning.toLowerCase().indexOf(query) !== -1 ||
        String(word.pos || '').toLowerCase().indexOf(query) !== -1;
    });
  };

  Library.prototype.renderGrid = function () {
    var grid = this.root.querySelector('[data-role="grid"]');
    if (!grid) return;
    var self = this;
    var filtered = this.filteredWords();

    var visible = this.root.querySelector('[data-role="visible-count"]');
    if (visible) visible.textContent = String(filtered.length);

    if (!filtered.length) {
      grid.innerHTML = [
        '<div class="library-empty">',
        '  <span aria-hidden="true">⌕</span>',
        '  <strong>這個篩選條件下沒有單字</strong>',
        '  <p>試試其他關鍵字，或回到全部單字。</p>',
        '  <button type="button" data-action="clear-filters">顯示全部</button>',
        '</div>'
      ].join('\n');
      var clear = grid.querySelector('[data-action="clear-filters"]');
      if (clear) clear.addEventListener('click', function () {
        self.filter = 'all';
        self.query = '';
        self.limit = 120;
        var input = self.root.querySelector('.library-search input');
        if (input) input.value = '';
        U.$$('.filter-chip', self.root).forEach(function (chip) {
          chip.classList.toggle('is-active', chip.dataset.filter === 'all');
        });
        var label = self.root.querySelector('.library-search');
        if (label) label.classList.remove('has-value');
        self.renderGrid();
      });
      return;
    }

    var shown = filtered.slice(0, this.limit);

    grid.innerHTML = shown.map(function (word, index) {
      var stat = self.getStat(word.id);
      var status = self.getStatus(stat);
      var mistakes = stat.wrong + stat.dontKnow;
      var isFlipped = !!self.flipped[word.id];
      var isMastered = status === 'mastered';
      var statusLabel = STATUS_LABELS[status] || '新單字';
      var cardClass = 'word-card' +
        (status === 'mastered' ? ' is-mastered' : '') +
        (status === 'weak' ? ' is-weak' : '') +
        (isFlipped ? ' is-flipped' : '');

      return [
        '<article class="' + cardClass + '" data-word-id="' + U.escapeHTML(word.id) + '" tabindex="0" role="button" aria-pressed="' + isFlipped + '" aria-label="' + U.escapeHTML(word.word + '，' + word.meaning + '，點擊翻面') + '">',
        '  <div class="word-card-inner">',
        '    <div class="word-face word-face-front">',
        '      <div class="word-card-top">',
        '        <span class="word-index">' + U.pad2(index + 1) + ' / ' + U.pad2(filtered.length) + '</span>',
        '        <span class="word-status is-' + status + '">' + statusLabel + '</span>',
        '      </div>',
        '      <div class="word-main">',
        '        <div class="word-term">' + U.escapeHTML(word.word) + '</div>',
        '        <div class="word-phonetic">' + U.escapeHTML(word.phonetic || '—') + '</div>',
        '      </div>',
        '      <div class="word-foot">',
        '        <div class="word-foot-left"><span class="pos-tag">' + U.escapeHTML(word.pos || '—') + '</span><span class="word-count">誤 <b>' + mistakes + '</b></span></div>',
        '        <span class="flip-hint">點擊看例句 →</span>',
        '      </div>',
        '    </div>',
        '    <div class="word-face word-face-back" data-face="back" aria-hidden="' + (!isFlipped) + '">',
        '      <div class="word-back-top">',
        '        <span class="word-back-word">' + U.escapeHTML(word.word) + '</span>',
        '        <div class="word-back-actions">',
        '          <button class="card-action" type="button" data-action="speak" tabindex="-1" aria-label="播放 ' + U.escapeHTML(word.word) + ' 的發音">◖</button>',
        '          <button class="card-action' + (isMastered ? ' is-on' : '') + '" type="button" data-action="mastered" tabindex="-1" aria-label="' + (isMastered ? '取消熟悉' : '標記熟悉') + '">★</button>',
        '          <button class="card-action" type="button" data-action="weak" tabindex="-1" aria-label="標記不會">!</button>',
        '        </div>',
        '      </div>',
        '      <div class="word-meaning"><span class="pos-tag">' + U.escapeHTML(word.pos || '—') + '</span><strong>' + U.escapeHTML(word.meaning) + '</strong></div>',
        '      <div class="word-example">' + U.escapeHTML(word.example || '此單字尚無例句。') + '</div>',
        '      <div class="word-back-foot"><span>出現 ' + stat.seen + ' 次 · 誤 ' + mistakes + '</span><button type="button" data-action="flip-back" tabindex="-1">收起 ↑</button></div>',
        '    </div>',
        '  </div>',
        '</article>'
      ].join('');
    }).join('') + (filtered.length > shown.length
      ? '<div class="library-more"><button type="button" data-action="load-more">載入更多單字（已顯示 ' + shown.length + ' / ' + filtered.length + '）</button></div>'
      : '');

    U.$$('.word-card', grid).forEach(function (card) {
      if (card.classList.contains('is-flipped')) self.applyFlipState(card, true);
    });
  };

  Library.prototype.applyFlipState = function (card, flipped) {
    card.classList.toggle('is-flipped', flipped);
    card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
    var back = card.querySelector('[data-face="back"]');
    if (back) {
      back.setAttribute('aria-hidden', flipped ? 'false' : 'true');
      U.$$('button', back).forEach(function (button) {
        button.tabIndex = flipped ? 0 : -1;
      });
    }
  };

  Library.prototype.toggleCard = function (card) {
    var id = card.dataset.wordId;
    var next = !card.classList.contains('is-flipped');
    this.flipped[id] = next;
    this.applyFlipState(card, next);
  };

  Library.prototype.handleAction = function (action, wordId) {
    var word = this.words.filter(function (item) { return item.id === wordId; })[0];
    if (!word) return;
    var stat = this.getStat(wordId);
    var card = this.root.querySelector('[data-word-id="' + wordId.replace(/"/g, '\\"') + '"]');

    if (action === 'speak') {
      var ok = U.speak(word.word, 'en-US');
      if (!ok && window.CEEC.Toast) {
        window.CEEC.Toast.show('此瀏覽器未提供語音合成功能。', { type: 'warn', duration: 2400 });
      }
      if (card && ok) {
        var button = card.querySelector('[data-action="speak"]');
        if (button) {
          button.classList.add('is-on');
          setTimeout(function () { button.classList.remove('is-on'); }, 900);
        }
      }
      return;
    }

    if (action === 'mastered') {
      if (stat.status === 'mastered') {
        Store.markLearning(wordId, { countDontKnow: false });
        if (window.CEEC.Toast) {
          window.CEEC.Toast.show('已取消「' + word.word + '」的熟悉標記。', { type: 'info', duration: 2000 });
        }
      } else {
        Store.markMastered(wordId);
        if (window.CEEC.Toast) {
          window.CEEC.Toast.show('「' + word.word + '」已標記為熟悉。', { type: 'success', duration: 2000 });
        }
      }
      this.updateStats();
      this.renderGrid();
      return;
    }

    if (action === 'weak') {
      var alreadyWeak = (stat.wrong + stat.dontKnow) > 0 && stat.status !== 'mastered';
      Store.markLearning(wordId, { countDontKnow: !alreadyWeak });
      if (window.CEEC.Toast) {
        window.CEEC.Toast.show('「' + word.word + '」已加入待加強。', { type: 'warn', duration: 2200 });
      }
      this.updateStats();
      this.renderGrid();
      return;
    }

    if (action === 'flip-back' && card) {
      this.flipped[wordId] = false;
      this.applyFlipState(card, false);
    }
  };

  Library.prototype.updateStats = function () {
    if (!this.root || !this.levelId) return;
    var stats = Store.getLevelStats(this.levelId, this.words);
    var counts = this.counts();
    var progressValue = this.root.querySelector('[data-role="progress-value"]');
    var progressBar = this.root.querySelector('[data-role="progress-bar"]');
    var headerMeta = this.root.querySelector('[data-role="header-meta"]');

    if (progressValue) progressValue.textContent = stats.progress + '%';
    if (progressBar) progressBar.style.width = stats.progress + '%';
    if (headerMeta) headerMeta.textContent = this.words.length + ' 個單字 · 已掌握 ' + stats.mastered + ' 個';

    Object.keys(counts).forEach(function (key) {
      var target = this.root.querySelector('[data-count="' + key + '"]');
      if (target) target.textContent = String(counts[key]);
    }, this);
  };

  Library.prototype.refresh = function () {
    if (!this.levelId) return;
    this.words = Vocab.getByLevel(this.levelId);
    if (!this.root.querySelector('.library-shell')) {
      this.render();
      return;
    }
    this.updateStats();
    this.renderGrid();
  };

  Library.prototype.destroy = function () {
    clearTimeout(this._searchTimer);
  };

  window.CEEC.Library = Library;
}());
