/* ==========================================================================
   2.5D level stage controller
   Owns level theming, the aside dashboard, the quiz/library tabs, the level
   switcher, and lightweight pointer parallax. Routing is handled by app.js.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var CONFIG = window.CEEC.CONFIG;
  var Store = window.CEEC.Store;
  var Vocab = window.CEEC.VocabLoader;

  var RING_CIRCUMFERENCE = 314.159;

  function Stage(options) {
    var self = this;
    this.opts = options || {};
    this.root = document.getElementById('stage-screen');
    this.levelId = null;
    this.level = null;
    this.tab = 'quiz';
    this._parallaxFrame = null;

    this.el = {
      back: document.getElementById('btn-back'),
      vocab: document.getElementById('btn-stage-vocab'),
      chip: document.getElementById('stage-level-chip'),
      title: document.getElementById('stage-title'),
      subtitle: document.getElementById('stage-subtitle'),
      emblem: document.getElementById('level-emblem'),
      asideName: document.getElementById('aside-name'),
      asideDesc: document.getElementById('aside-desc'),
      asideProgress: document.getElementById('aside-progress'),
      asideProgressRing: document.getElementById('aside-progress-ring'),
      asideTotal: document.getElementById('aside-total'),
      asideMastered: document.getElementById('aside-mastered'),
      asideWeakInline: document.getElementById('aside-weak-inline'),
      asideBest: document.getElementById('aside-best'),
      asideWeak: document.getElementById('aside-weak'),
      weakReview: document.getElementById('btn-weak-review'),
      dots: document.getElementById('stage-level-dots'),
      source: document.getElementById('stage-footer-source'),
      tabQuiz: document.getElementById('tab-quiz-btn'),
      tabLibrary: document.getElementById('tab-library-btn'),
      tabReading: document.getElementById('tab-reading-btn'),
      tabMorph: document.getElementById('tab-morph-btn'),
      panelQuiz: document.getElementById('panel-quiz'),
      panelLibrary: document.getElementById('panel-library'),
      panelReading: document.getElementById('panel-reading'),
      panelMorph: document.getElementById('panel-morph'),
      main: document.querySelector('.stage-main')
    };

    this.quiz = new window.CEEC.Quiz({
      onSwitchTab: function (tab) {
        self.setTab(tab, false);
      },
      onQuizComplete: function () {
        if (self.opts.onProgress) self.opts.onProgress();
      }
    });

    this.library = new window.CEEC.Library();
    this.reading = new window.CEEC.Reading();
    this.morphology = new window.CEEC.Morphology();
  }

  Stage.prototype.init = function () {
    if (!this.root) return this;
    this.buildDots();
    this.bind();
    this.updateSource();
    return this;
  };

  Stage.prototype.isActive = function () {
    return !!(this.root && this.root.classList.contains('is-active'));
  };

  Stage.prototype.bind = function () {
    var self = this;

    if (this.el.back) {
      this.el.back.addEventListener('click', function () {
        if (self.opts.onClose) self.opts.onClose();
      });
    }

    if (this.el.vocab) {
      this.el.vocab.addEventListener('click', function () {
        if (self.opts.onOpenVocab) self.opts.onOpenVocab();
      });
    }

    if (this.el.weakReview) {
      this.el.weakReview.addEventListener('click', function () {
        self.setTab('quiz', false);
        self.quiz.openWeakReview();
      });
    }

    if (this.el.tabQuiz) {
      this.el.tabQuiz.addEventListener('click', function () {
        self.setTab('quiz', false);
      });
    }

    if (this.el.tabLibrary) {
      this.el.tabLibrary.addEventListener('click', function () {
        self.setTab('library', false);
      });
    }

    if (this.el.tabReading) {
      this.el.tabReading.addEventListener('click', function () {
        self.setTab('reading', false);
      });
    }

    if (this.el.tabMorph) {
      this.el.tabMorph.addEventListener('click', function () {
        self.setTab('morphology', false);
      });
    }

    this.bindParallax();
  };

  Stage.prototype.buildDots = function () {
    var self = this;
    if (!this.el.dots) return;
    this.el.dots.innerHTML = '';

    CONFIG.levels.forEach(function (level) {
      var button = U.el('button', 'stage-dot');
      button.type = 'button';
      button.dataset.level = String(level.id);
      button.title = level.label + ' · ' + level.name;
      button.setAttribute('aria-label', '切換到 ' + level.label + ' ' + level.name);
      button.addEventListener('click', function () {
        if (self.levelId === level.id) return;
        if (self.opts.onLevelChange) {
          self.opts.onLevelChange(level.id);
        } else {
          self.setLevel(level.id);
        }
      });
      self.el.dots.appendChild(button);
    });
  };

  Stage.prototype.open = function (levelId, tab, options) {
    var id = Number(levelId);
    if (!CONFIG.isValidLevel(id) || !this.root) return;

    var opts = options || {};
    var wasActive = this.isActive();
    var changed = id !== this.levelId;

    if (changed) {
      this.setLevel(id);
    } else if (opts.forceRefresh) {
      this.reloadVocabulary();
    }

    this.root.classList.add('is-active');
    this.root.setAttribute('aria-hidden', 'false');
    this.setTab(tab || this.tab || 'quiz', true);
    this.updateAside();
    this.updateSource();

    if (!wasActive || changed) {
      Store.visitLevel(id);
    }

    if (this.quiz) {
      this.quiz.setActive(this.tab === 'quiz');
    }

    if (this.el.main && window.matchMedia && window.matchMedia('(max-width: 860px)').matches) {
      this.el.main.scrollTop = 0;
    }
  };

  Stage.prototype.close = function () {
    if (!this.root) return;
    this.root.classList.remove('is-active');
    this.root.setAttribute('aria-hidden', 'true');
    if (this.quiz) this.quiz.setActive(false);
    this.resetParallax();
  };

  Stage.prototype.setLevel = function (levelId, options) {
    var id = Number(levelId);
    if (!CONFIG.isValidLevel(id)) return;
    var opts = options || {};
    var level = CONFIG.getLevel(id);

    this.levelId = id;
    this.level = level;
    this.words = Vocab.getByLevel(id);

    if (this.root) {
      this.root.style.setProperty('--level-color', level.color);
      this.root.style.setProperty('--level-ink', level.ink || level.deep || level.color);
      this.root.dataset.level = String(id);
    }

    if (this.el.chip) this.el.chip.textContent = level.label;
    if (this.el.title) this.el.title.textContent = level.name;
    if (this.el.subtitle) this.el.subtitle.textContent = level.en;
    if (this.el.emblem) {
      this.el.emblem.innerHTML = '<span>' + U.escapeHTML(level.numeral) + '</span>';
      this.el.emblem.setAttribute('aria-label', level.label + ' ' + level.name + ' 徽章');
    }
    if (this.el.asideName) this.el.asideName.textContent = level.name;
    if (this.el.asideDesc) this.el.asideDesc.textContent = level.desc;

    if (this.quiz) this.quiz.setLevel(id, !!opts.forceQuiz);
    if (this.library) this.library.setLevel(id, !!opts.forceLibrary);
    if (this.reading) this.reading.setLevel(id);
    if (this.morphology) this.morphology.setLevel(id);

    this.updateDots();
    this.updateAside();
    this.updateSource();
  };

  Stage.prototype.setTab = function (tab, silent) {
    var next = tab === 'library' || tab === 'reading' || tab === 'morphology' ? tab : 'quiz';
    this.tab = next;

    var tabs = { quiz: this.el.tabQuiz, library: this.el.tabLibrary, reading: this.el.tabReading, morphology: this.el.tabMorph };
    var panels = { quiz: this.el.panelQuiz, library: this.el.panelLibrary, reading: this.el.panelReading, morphology: this.el.panelMorph };
    Object.keys(tabs).forEach(function (key) {
      var active = key === next;
      if (tabs[key]) {
        tabs[key].classList.toggle('is-active', active);
        tabs[key].setAttribute('aria-selected', active ? 'true' : 'false');
        tabs[key].tabIndex = active ? 0 : -1;
      }
      if (panels[key]) {
        panels[key].hidden = !active;
        panels[key].classList.toggle('is-active', active);
      }
    });

    if (next === 'library' && this.library) {
      this.library.refresh();
    }
    if (next === 'reading' && this.reading) {
      this.reading.refresh();
    }
    if (next === 'morphology' && this.morphology) {
      this.morphology.refresh();
    }

    if (this.quiz) {
      this.quiz.setActive(this.isActive() && next === 'quiz');
    }

    if (!silent && this.opts.onTabChange && this.levelId) {
      this.opts.onTabChange(next, this.levelId);
    }
  };

  Stage.prototype.updateAside = function () {
    if (!this.levelId) return;
    var stats = Store.getLevelStats(this.levelId, this.words || Vocab.getByLevel(this.levelId));

    if (this.el.asideProgress) this.el.asideProgress.textContent = stats.progress + '%';
    if (this.el.asideTotal) this.el.asideTotal.textContent = String(stats.total);
    if (this.el.asideMastered) this.el.asideMastered.textContent = String(stats.mastered);
    if (this.el.asideWeakInline) this.el.asideWeakInline.textContent = String(stats.weak);
    if (this.el.asideBest) {
      this.el.asideBest.textContent = stats.bestAccuracy === null ? '—' : stats.bestAccuracy + '%';
    }
    if (this.el.asideWeak) {
      this.el.asideWeak.textContent = stats.weak + ' 個單字';
    }
    if (this.el.weakReview) {
      this.el.weakReview.classList.toggle('is-muted', stats.weak === 0);
      this.el.weakReview.setAttribute('aria-disabled', stats.weak === 0 ? 'true' : 'false');
    }

    if (this.el.asideProgressRing) {
      var offset = RING_CIRCUMFERENCE * (1 - stats.progress / 100);
      this.el.asideProgressRing.style.strokeDashoffset = offset.toFixed(2);
    }
  };

  Stage.prototype.updateDots = function () {
    var self = this;
    if (!this.el.dots) return;
    U.$$('.stage-dot', this.el.dots).forEach(function (dot) {
      var active = Number(dot.dataset.level) === self.levelId;
      dot.classList.toggle('is-active', active);
      if (active) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });
  };

  Stage.prototype.updateSource = function () {
    if (!this.el.source || !Vocab) return;
    var meta = Vocab.getMeta();
    if (!meta || meta.isSample) {
      this.el.source.textContent = (meta && meta.name) || '內建詞庫';
    } else {
      this.el.source.textContent = (meta.name || '外部詞庫') + ' · ' + meta.total + ' 字';
    }
  };

  Stage.prototype.refresh = function () {
    if (!this.levelId) return;
    this.updateAside();
    this.updateSource();
    if (this.quiz && this.quiz.view === 'intro') this.quiz.refresh();
    if (this.tab === 'library' && this.library) this.library.refresh();
    if (this.tab === 'reading' && this.reading) this.reading.refresh();
    if (this.tab === 'morphology' && this.morphology) this.morphology.refresh();
  };

  Stage.prototype.reloadVocabulary = function () {
    if (!this.levelId) return;
    this.words = Vocab.getByLevel(this.levelId);
    this.quiz.setLevel(this.levelId, true);
    this.library.setLevel(this.levelId, true);
    this.updateAside();
    this.updateSource();
    this.setTab(this.tab, true);
    this.quiz.setActive(this.isActive() && this.tab === 'quiz');
  };

  Stage.prototype.bindParallax = function () {
    var self = this;
    if (!this.root || U.prefersReducedMotion()) return;
    if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;

    function move(event) {
      if (!self.isActive() || event.pointerType === 'touch') return;
      var width = window.innerWidth || 1;
      var height = window.innerHeight || 1;
      var x = (event.clientX / width) - 0.5;
      var y = (event.clientY / height) - 0.5;
      if (self._parallaxFrame !== null) return;
      self._parallaxFrame = requestAnimationFrame(function () {
        self._parallaxFrame = null;
        if (!self.root) return;
        self.root.style.setProperty('--parallax-x', (x * 18).toFixed(1) + 'px');
        self.root.style.setProperty('--parallax-y', (y * 14).toFixed(1) + 'px');
        self.root.style.setProperty('--tilt-x', (y * -1.4).toFixed(2) + 'deg');
        self.root.style.setProperty('--tilt-y', (x * 1.8).toFixed(2) + 'deg');
      });
    }

    this.root.addEventListener('pointermove', move, { passive: true });
    this.root.addEventListener('pointerleave', function () {
      self.resetParallax();
    });
  };

  Stage.prototype.resetParallax = function () {
    if (!this.root) return;
    if (this._parallaxFrame !== null) {
      cancelAnimationFrame(this._parallaxFrame);
      this._parallaxFrame = null;
    }
    this.root.style.setProperty('--parallax-x', '0px');
    this.root.style.setProperty('--parallax-y', '0px');
    this.root.style.setProperty('--tilt-x', '0deg');
    this.root.style.setProperty('--tilt-y', '0deg');
  };

  Stage.prototype.destroy = function () {
    if (this.quiz) this.quiz.destroy();
    if (this.library) this.library.destroy();
  };

  window.CEEC.Stage = Stage;
}());
