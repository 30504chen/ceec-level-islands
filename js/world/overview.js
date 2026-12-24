/* ==========================================================================
   Overview screen controller: 3D scene, stats, level dock, 2D fallback
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var CONFIG = window.CEEC.CONFIG;
  var Store = window.CEEC.Store;
  var Vocab = window.CEEC.VocabLoader;

  function Overview(options) {
    this.opts = options || {};
    this.root = document.getElementById('overview-screen');
    this.canvas = document.getElementById('world-canvas');
    this.container = document.getElementById('world-stage');
    this.labelsRoot = document.getElementById('world-labels');
    this.dock = document.getElementById('level-dock');
    this.fallback = document.getElementById('world-fallback');
    this.fallbackLevels = document.getElementById('fallback-levels');
    this.webglNote = document.getElementById('webgl-note');
    this.scene = null;
    this.sceneFailed = false;
    this.dockItems = {};
    this.fallbackItems = {};
    this.levelStats = {};
    this.el = {
      mastered: document.getElementById('stat-mastered'),
      quizzes: document.getElementById('stat-quizzes'),
      accuracy: document.getElementById('stat-accuracy'),
      daily: document.getElementById('stat-daily'),
      vocabCount: document.getElementById('vocab-count')
    };
  }

  Overview.prototype.init = function () {
    var self = this;
    this.buildDock();
    this.buildFallback();
    this.bindBaseUI();
    this.update();

    try {
      if (!this.isWebGLAvailable()) {
        throw new Error('此瀏覽器或裝置未提供可用的 WebGL context。');
      }
      this.scene = new window.CEEC.WorldScene({
        canvas: this.canvas,
        container: this.container,
        labelsEl: this.labelsRoot,
        onSelect: function (level) {
          if (self.opts.onSelectLevel) self.opts.onSelectLevel(level);
        },
        getStatus: function (level) {
          return self.getLevelStatus(level);
        }
      });
      this.scene.init();
      this.fallback.hidden = true;
      this.webglNote.hidden = true;
    } catch (error) {
      this.sceneFailed = true;
      this.root.classList.add('is-fallback');
      this.fallback.hidden = false;
      this.webglNote.hidden = false;
      if (this.webglNote) {
        var strong = this.webglNote.querySelector('strong');
        if (strong) strong.textContent = '平面模式';
        var span = this.webglNote.querySelector('span');
        if (span) span.textContent = '3D 無法啟動，已切換為可點選的級別卡片。學習功能不受影響。';
      }
      if (window.CEEC.Toast) {
        window.CEEC.Toast.show('3D 場景無法啟動，已切換為平面級別卡片。', {
          type: 'warn',
          title: '已啟用相容模式',
          duration: 4200
        });
      }
    }

    return this;
  };

  Overview.prototype.isWebGLAvailable = function () {
    try {
      var canvas = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')));
    } catch (error) {
      return false;
    }
  };

  Overview.prototype.bindBaseUI = function () {
    var self = this;
    var help = document.getElementById('btn-help');
    var vocab = document.getElementById('btn-vocab');
    if (help) help.addEventListener('click', function () {
      if (self.opts.onOpenHelp) self.opts.onOpenHelp();
    });
    if (vocab) vocab.addEventListener('click', function () {
      if (self.opts.onOpenVocab) self.opts.onOpenVocab();
    });
  };

  Overview.prototype.buildDock = function () {
    var self = this;
    if (!this.dock) return;
    this.dock.innerHTML = '';

    CONFIG.levels.forEach(function (level) {
      var button = U.el('button', 'level-pill');
      button.type = 'button';
      button.dataset.level = String(level.id);
      button.style.setProperty('--level-color', level.color);
      button.style.setProperty('--level-ink', level.ink || level.deep || level.color);
      button.setAttribute('aria-label', level.label + ' ' + level.name + '，開始學習');

      var num = U.el('span', 'level-pill-num', level.numeral);
      var copy = U.el('span', 'level-pill-copy');
      copy.appendChild(U.el('strong', '', level.name));
      copy.appendChild(U.el('small', '', level.label + ' · ' + level.en));
      var progress = U.el('span', 'level-pill-progress');
      var progressText = U.el('span', '', '0');
      progress.appendChild(progressText);

      button.appendChild(num);
      button.appendChild(copy);
      button.appendChild(progress);
      button.addEventListener('click', function () {
        if (self.opts.onSelectLevel) self.opts.onSelectLevel(level.id);
      });
      self.dock.appendChild(button);
      self.dockItems[level.id] = {
        button: button,
        progress: progress,
        text: progressText
      };
    });
  };

  Overview.prototype.buildFallback = function () {
    var self = this;
    if (!this.fallbackLevels) return;
    this.fallbackLevels.innerHTML = '';

    CONFIG.levels.forEach(function (level) {
      var button = U.el('button', 'fallback-level');
      button.type = 'button';
      button.dataset.level = String(level.id);
      button.style.setProperty('--level-color', level.color);
      button.style.setProperty('--level-ink', level.ink || level.deep || level.color);
      button.setAttribute('aria-label', level.label + ' ' + level.name + '，開始學習');
      button.appendChild(U.el('b', '', level.label));
      button.appendChild(U.el('strong', '', level.name));
      var meta = U.el('small', '', '0 / 0 已掌握');
      button.appendChild(meta);
      button.addEventListener('click', function () {
        if (self.opts.onSelectLevel) self.opts.onSelectLevel(level.id);
      });
      self.fallbackLevels.appendChild(button);
      self.fallbackItems[level.id] = meta;
    });
  };

  Overview.prototype.getLevelStatus = function (levelId) {
    var stats = this.levelStats[levelId] || {
      progress: 0,
      mastered: 0,
      weak: 0,
      seen: 0,
      quizCount: 0,
      total: 0
    };
    var state = Store.getLevelState(levelId);
    return Object.assign({}, stats, {
      visits: state.visits,
      quizCount: state.quizCount
    });
  };

  Overview.prototype.update = function () {
    var self = this;
    var overall = Store.getOverallStats();
    if (this.el.mastered) this.el.mastered.textContent = String(overall.mastered);
    if (this.el.quizzes) this.el.quizzes.textContent = String(overall.quizCount);
    if (this.el.accuracy) this.el.accuracy.textContent = overall.accuracy === null ? '—' : overall.accuracy + '%';
    if (this.el.daily) this.el.daily.textContent = String(Store.getDaily().reviewed);
    if (this.el.vocabCount) this.el.vocabCount.textContent = String(Vocab.getTotal());

    CONFIG.levels.forEach(function (level) {
      var words = Vocab.getByLevel(level.id);
      var stats = Store.getLevelStats(level.id, words);
      self.levelStats[level.id] = stats;

      var dock = self.dockItems[level.id];
      if (dock) {
        dock.progress.style.setProperty('--p', stats.progress);
        dock.text.textContent = String(stats.progress);
        dock.button.classList.toggle('is-mastered', stats.progress >= 80 && stats.mastered > 0);
        dock.button.title = level.name + '：掌握 ' + stats.progress + '%，待加強 ' + stats.weak + ' 個單字';
      }

      var fallback = self.fallbackItems[level.id];
      if (fallback) {
        fallback.textContent = stats.mastered + ' / ' + stats.total + ' 已掌握 · 待加強 ' + stats.weak;
      }
    });

    if (this.scene) {
      this.scene.refreshStatuses();
    }
  };

  Overview.prototype.show = function () {
    if (!this.root) return;
    this.root.classList.remove('is-hidden');
    this.root.setAttribute('aria-hidden', 'false');
    this.update();
    if (this.scene) this.scene.start();
  };

  Overview.prototype.hide = function () {
    if (!this.root) return;
    this.root.classList.add('is-hidden');
    this.root.setAttribute('aria-hidden', 'true');
    if (this.scene) this.scene.stop();
  };

  Overview.prototype.refreshVocabulary = function () {
    this.update();
  };

  Overview.prototype.destroy = function () {
    if (this.scene) this.scene.dispose();
  };

  window.CEEC.Overview = Overview;
}());
