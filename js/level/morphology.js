/* ==========================================================================
   Morphology browser - prefixes, stems and suffixes with search and examples.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var KINDS = [
    { id: 'prefixes', label: '字首', en: 'PREFIXES' },
    { id: 'stems', label: '字根', en: 'STEMS' },
    { id: 'suffixes', label: '字尾', en: 'SUFFIXES' }
  ];

  function Morphology() {
    this.root = document.getElementById('morphology-root');
    this.kind = 'prefixes';
    this.query = '';
    this.limit = 60;
    this.levelId = 1;
    this.levelFilter = 1;
  }

  Morphology.prototype.allForKind = function () {
    var data = window.CEEC.MORPHOLOGY || {};
    return data[this.kind] || [];
  };

  Morphology.prototype.getList = function () {
    var filter = this.levelFilter;
    return this.allForKind().filter(function (item) {
      return filter === 'all' || Number(item.level) === Number(filter);
    });
  };

  Morphology.prototype.filtered = function () {
    var query = this.query.trim().toLowerCase();
    return this.getList().filter(function (item) {
      if (!query) return true;
      var hay = item.form + ' ' + item.meaning + ' ' + item.examples.map(function (ex) {
        return ex.word + ' ' + ex.zh;
      }).join(' ');
      return hay.toLowerCase().indexOf(query) !== -1;
    });
  };

  Morphology.prototype.render = function () {
    if (!this.root) return;
    var self = this;
    var data = window.CEEC.MORPHOLOGY || {};
    var all = this.allForKind();
    var counts = {};
    KINDS.forEach(function (kind) { counts[kind.id] = (data[kind.id] || []).length; });
    var list = this.filtered();
    var shown = list.slice(0, this.limit);

    var tabs = KINDS.map(function (kind) {
      return '<button type="button" class="morph-kind' + (kind.id === self.kind ? ' is-active' : '') +
        '" data-kind="' + kind.id + '">' + kind.label + ' <span>' + counts[kind.id] + '</span></button>';
    }).join('');

    var levelChips = ['all', 1, 2, 3, 4, 5, 6].map(function (level) {
      var active = String(level) === String(self.levelFilter);
      var label = level === 'all' ? '全部' : 'LV.' + level;
      var count = level === 'all'
        ? all.length
        : all.filter(function (item) { return Number(item.level) === Number(level); }).length;
      return '<button type="button" class="morph-level' + (active ? ' is-active' : '') +
        '" data-level="' + level + '">' + label + ' <span>' + count + '</span></button>';
    }).join('');

    var cards = shown.map(function (item) {
      var examples = item.examples.map(function (ex) {
        return '<span class="morph-example"><b>' + U.escapeHTML(ex.word) + '</b>' + U.escapeHTML(ex.zh) + '</span>';
      }).join('');
      return [
        '<article class="morph-card">',
        '  <div class="morph-card-head"><strong>' + U.escapeHTML(item.form) + '</strong><span>' + U.escapeHTML(item.meaning) + '</span><em class="morph-card-level">LV.' + item.level + '</em></div>',
        '  <div class="morph-examples">' + examples + '</div>',
        '</article>'
      ].join('');
    }).join('');

    this.root.innerHTML = [
      '<div class="morph-shell">',
      '  <header class="morph-head">',
      '    <div><span class="morph-kicker">WORD BUILDING · 構詞</span><h2>字首 · 字根 · 字尾</h2></div>',
      '    <p>拆開單字，記住意思。</p>',
      '  </header>',
      '  <div class="morph-toolbar">',
      '    <div class="morph-kinds" role="group" aria-label="選擇類型">' + tabs + '</div>',
      '    <label class="morph-search">',
      '      <span aria-hidden="true">⌕</span>',
      '      <input type="search" placeholder="搜尋字首、字根或例字…" aria-label="搜尋字首、字根或例字" value="' + U.escapeHTML(this.query) + '">',
      '    </label>',
      '  </div>',
      '  <div class="morph-levels" role="group" aria-label="依 Level 篩選">' + levelChips + '</div>',
      '  <p class="morph-count">' + (this.levelFilter === 'all' ? '全部 Level' : 'Level ' + this.levelFilter) + ' · 顯示 <strong>' + shown.length + '</strong> / ' + list.length + ' 個' + (list.length > shown.length ? ' · 可繼續搜尋縮小範圍' : '') + '</p>',
      '  <div class="morph-grid">' + (cards || '<p class="morph-empty">找不到符合的項目。</p>') + '</div>',
      list.length > shown.length
        ? '  <div class="morph-more"><button type="button" class="ghost-btn" data-action="morph-more">載入更多（' + shown.length + ' / ' + list.length + '）</button></div>'
        : '',
      '</div>'
    ].join('\n');

    U.$$('.morph-kind', this.root).forEach(function (button) {
      button.addEventListener('click', function () {
        self.kind = button.dataset.kind;
        self.limit = 60;
        self.render();
      });
    });

    U.$$('.morph-level', this.root).forEach(function (button) {
      button.addEventListener('click', function () {
        self.levelFilter = button.dataset.level;
        self.limit = 60;
        self.render();
      });
    });

    var input = this.root.querySelector('.morph-search input');
    if (input) {
      input.addEventListener('input', function () {
        self.query = input.value;
        self.limit = 60;
        self.render();
        var again = self.root.querySelector('.morph-search input');
        if (again) {
          again.focus();
          again.setSelectionRange(again.value.length, again.value.length);
        }
      });
    }

    var more = this.root.querySelector('[data-action="morph-more"]');
    if (more) more.addEventListener('click', function () {
      self.limit += 60;
      self.render();
    });
  };

  Morphology.prototype.refresh = function () {
    this.render();
  };

  Morphology.prototype.setLevel = function (levelId) {
    var id = Number(levelId);
    if (!id) return;
    this.levelId = id;
    this.levelFilter = id;
  };

  window.CEEC.Morphology = Morphology;
}());
