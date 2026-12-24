/* ==========================================================================
   Reading - short exam-style passages with a glossary, comprehension
   questions and a lighthouse log. Renders into the vocabulary stage.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;

  var SKILL_LABELS = {
    main: '主旨',
    detail: '細節',
    reference: '指代',
    inference: '推論',
    vocab: '字義'
  };

  function escapeRegExp(text) {
    return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function splitParagraphs(text) {
    var source = String(text || '').trim();
    if (!source) return [''];
    var sentences = source.match(/[^.!?]+[.!?]+(?:["”’']?)\s*/g) || [source];
    if (sentences.length < 2) return [source];
    var target = source.length / 2;
    var best = 1;
    var bestDiff = Infinity;
    var length = 0;
    for (var i = 0; i < sentences.length - 1; i += 1) {
      length += sentences[i].length;
      var diff = Math.abs(length - target);
      if (diff < bestDiff) {
        bestDiff = diff;
        best = i + 1;
      }
    }
    return [
      sentences.slice(0, best).join('').trim(),
      sentences.slice(best).join('').trim()
    ];
  }

  function Reading() {
    this.root = document.getElementById('reading-root');
    this.levelId = null;
    this.passageIndex = 0;
    this.passage = null;
    this.answers = Object.create(null);
    this.finished = false;
    this.best = null;
    this.glossIndex = null;
    this.mode = 'passages';
    this.peopleFilter = 'all';
  }

  Reading.prototype.getPassages = function (levelId) {
    var all = window.CEEC.READING_PASSAGES || [];
    return all.filter(function (passage) {
      return Number(passage.level) === Number(levelId);
    });
  };

  Reading.prototype.setLevel = function (levelId) {
    var id = Number(levelId);
    if (id === this.levelId) {
      this.refresh();
      return;
    }
    this.levelId = id;
    this.passageIndex = 0;
    this.passage = this.getPassages(id)[0] || null;
    this.answers = Object.create(null);
    this.finished = false;
    this.glossIndex = null;
    this.best = this.passage && window.CEEC.Store
      ? window.CEEC.Store.getReading(this.passage.id)
      : null;
    this.render();
  };

  Reading.prototype.selectPassage = function (index) {
    var list = this.getPassages(this.levelId);
    var next = list[index];
    if (!next) return;
    this.passageIndex = index;
    this.passage = next;
    this.answers = Object.create(null);
    this.finished = false;
    this.glossIndex = null;
    this.best = window.CEEC.Store ? window.CEEC.Store.getReading(next.id) : null;
    this.render();
    if (this.root) {
      this.root.scrollIntoView({ block: 'start', behavior: U.prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  };

  Reading.prototype.refresh = function () {
    if (!this.levelId) return;
    if (this.passage && window.CEEC.Store) {
      this.best = window.CEEC.Store.getReading(this.passage.id);
    }
    this.render();
  };

  Reading.prototype.updateTabCount = function () {
    var node = document.getElementById('reading-tab-count');
    if (!node || !this.passage) return;
    var list = this.getPassages(this.levelId);
    var done = list.filter(function (passage) {
      return window.CEEC.Store && window.CEEC.Store.getReading(passage.id);
    }).length;
    var bioCount = (window.CEEC.BIOGRAPHY_50 || []).length;
    var suffix = bioCount ? ' · 人物誌 ' + bioCount : '';
    if (done) {
      node.textContent = '短文 ' + done + ' / ' + list.length + suffix;
    } else {
      node.textContent = list.length + ' 篇短文' + suffix;
    }
  };

  Reading.prototype.modeToggle = function () {
    var bioCount = (window.CEEC.BIOGRAPHY_50 || []).length;
    return [
      '<div class="reading-modes" role="group" aria-label="閱讀模式">',
      '  <button type="button" class="reading-mode' + (this.mode === 'passages' ? ' is-active' : '') + '" data-mode="passages">短文閱讀</button>',
      '  <button type="button" class="reading-mode' + (this.mode === 'people' ? ' is-active' : '') + '" data-mode="people">人物誌 <span>' + bioCount + '</span></button>',
      '</div>'
    ].join('');
  };

  Reading.prototype.bindModeToggle = function () {
    var self = this;
    U.$$('.reading-mode', this.root).forEach(function (button) {
      button.addEventListener('click', function () {
        var next = button.dataset.mode === 'people' ? 'people' : 'passages';
        if (next === self.mode) return;
        self.mode = next;
        self.render();
        if (self.root) {
          self.root.scrollIntoView({ block: 'start', behavior: U.prefersReducedMotion() ? 'auto' : 'smooth' });
        }
      });
    });
  };

  Reading.prototype.renderPeople = function () {
    if (!this.root) return;
    var self = this;
    var people = window.CEEC.BIOGRAPHY_50 || [];
    var filter = this.peopleFilter;
    var shown = filter === 'all'
      ? people
      : people.filter(function (person) { return String(person.level) === String(filter); });

    var levels = [];
    people.forEach(function (person) {
      if (levels.indexOf(person.level) === -1) levels.push(person.level);
    });
    levels.sort(function (a, b) { return a - b; });

    var chips = ['all'].concat(levels).map(function (level) {
      var active = String(level) === String(filter);
      var label = level === 'all' ? '全部' : 'LV.' + level;
      var count = level === 'all'
        ? people.length
        : people.filter(function (person) { return person.level === level; }).length;
      return '<button type="button" class="bio-filter' + (active ? ' is-active' : '') +
        '" data-bio-level="' + level + '">' + label + ' <span>' + count + '</span></button>';
    }).join('');

    var cards = shown.map(function (person) {
      var gloss = (person.glossary || []).map(function (entry) {
        return '<span class="bio-gloss"><b>' + U.escapeHTML(entry.en) + '</b>' + U.escapeHTML(entry.zh || '') + '</span>';
      }).join('');
      return [
        '<article class="bio-card">',
        '  <header class="bio-card-head">',
        '    <div><strong>' + U.escapeHTML(person.name) + '</strong><small>' + U.escapeHTML(person.zh || '') + ' · ' + U.escapeHTML(person.years || '') + '</small></div>',
        '    <span class="bio-level">LV.' + person.level + '</span>',
        '  </header>',
        '  <span class="bio-field">' + U.escapeHTML(person.field || '人物') + '</span>',
        '  <p>' + U.escapeHTML(person.text) + '</p>',
        gloss ? '  <div class="bio-glossary">' + gloss + '</div>' : '',
        '  <span class="bio-source">來源：Biography.com</span>',
        '</article>'
      ].join('');
    }).join('');

    this.root.innerHTML = [
      '<div class="reading-shell reading-people">',
      this.modeToggle(),
      '  <header class="reading-head">',
      '    <div><span class="reading-kicker">BIOGRAPHY LIBRARY</span><h2>人物誌 50<small>50 位人物 · 原創小傳</small></h2></div>',
      '    <div class="reading-meta"><span>' + shown.length + ' 位</span><span>依 Level 篩選</span></div>',
      '  </header>',
      '  <div class="bio-filters" role="group" aria-label="依 Level 篩選人物">' + chips + '</div>',
      '  <div class="bio-grid">' + (cards || '<p class="bio-empty">這個 Level 目前沒有小傳。</p>') + '</div>',
      '</div>'
    ].join('\n');

    this.bindModeToggle();
    U.$$('.bio-filter', this.root).forEach(function (button) {
      button.addEventListener('click', function () {
        self.peopleFilter = button.dataset.bioLevel;
        self.render();
      });
    });
  };

  Reading.prototype.markGlossaryIn = function (text, glossary) {
    var list = glossary || [];
    if (!list.length) return U.escapeHTML(text);

    var sorted = list.map(function (entry, index) {
      return { en: entry.en, zh: entry.zh, index: index };
    }).sort(function (a, b) {
      return b.en.length - a.en.length;
    });

    var pattern = new RegExp('\\b(' + sorted.map(function (entry) {
      return escapeRegExp(entry.en);
    }).join('|') + ')\\b', 'gi');

    var pieces = String(text).split(pattern);
    return pieces.map(function (piece, index) {
      if (index % 2 === 0) return U.escapeHTML(piece);
      var match = sorted.filter(function (entry) {
        return entry.en.toLowerCase() === piece.toLowerCase();
      })[0];
      if (!match) return U.escapeHTML(piece);
      return '<button type="button" class="reading-word" data-gloss="' + match.index + '">' +
        U.escapeHTML(piece) + '</button>';
    }).join('');
  };

  Reading.prototype.markGlossary = function (text) {
    return this.markGlossaryIn(text, (this.passage && this.passage.glossary) || []);
  };

  Reading.prototype.render = function () {
    if (!this.root) return;
    this.updateTabCount();

    if (this.mode === 'people') {
      this.renderPeople();
      return;
    }

    if (!this.passage) {
      this.root.innerHTML = [
        '<div class="reading-empty">',
        '  <strong>這個 Level 還沒有短文</strong>',
        '  <p>先到快測或單字庫練習，之後再回來看燈塔日誌。</p>',
        '</div>'
      ].join('');
      return;
    }

    var self = this;
    var passage = this.passage;
    var best = this.best;
    var finished = this.finished;
    var answered = Object.keys(this.answers).length;
    var total = passage.questions.length;
    var passages = this.getPassages(this.levelId);
    var picker = passages.length > 1
      ? '<div class="reading-picker" role="group" aria-label="選擇短文">' + passages.map(function (item, index) {
          return '<button type="button" class="reading-pick' + (index === self.passageIndex ? ' is-active' : '') +
            '" data-passage="' + index + '">' + U.escapeHTML(item.title) + '</button>';
        }).join('') + '</div>'
      : '';

    var article = passage.text.map(function (paragraph) {
      return '<p>' + self.markGlossary(paragraph) + '</p>';
    }).join('');

    var questions = passage.questions.map(function (question, qi) {
      var selected = self.answers[qi];
      var options = question.options.map(function (option, oi) {
        var cls = 'reading-option';
        if (finished) {
          if (oi === question.answer) cls += ' is-correct';
          else if (oi === selected) cls += ' is-wrong';
        } else if (oi === selected) {
          cls += ' is-selected';
        }
        return '<button type="button" class="' + cls + '" data-q="' + qi + '" data-o="' + oi + '"' +
          (finished ? ' disabled' : '') + '>' +
          '<span class="reading-option-key">' + String.fromCharCode(65 + oi) + '</span>' +
          '<span>' + U.escapeHTML(option) + '</span></button>';
      }).join('');

      var explain = finished
        ? '<div class="reading-explain ' + (selected === question.answer ? 'is-correct' : 'is-wrong') + '">' +
          '<strong>' + (selected === question.answer ? '✓ 答對了' : '✗ 正解是 ' + String.fromCharCode(65 + question.answer)) + '</strong>' +
          '<p>' + U.escapeHTML(question.explain) + '</p></div>'
        : '';

      return [
        '<article class="reading-question">',
        '  <div class="reading-q-head"><span>Q' + (qi + 1) + '</span>' +
          (question.skill ? '<span class="reading-skill is-' + question.skill + '">' + (SKILL_LABELS[question.skill] || question.skill) + '</span>' : '') +
          '<h3>' + U.escapeHTML(question.prompt) + '</h3></div>',
        '  <div class="reading-options">' + options + '</div>',
        explain,
        '</article>'
      ].join('');
    }).join('');

    var correct = passage.questions.reduce(function (sum, question, qi) {
      return sum + (self.answers[qi] === question.answer ? 1 : 0);
    }, 0);

    var skillStats = {};
    if (finished) {
      passage.questions.forEach(function (question, qi) {
        var key = question.skill || 'other';
        if (!skillStats[key]) skillStats[key] = { total: 0, correct: 0 };
        skillStats[key].total += 1;
        if (self.answers[qi] === question.answer) skillStats[key].correct += 1;
      });
    }
    var skillResults = Object.keys(skillStats).map(function (key) {
      return '<span class="reading-skill-result">' + (SKILL_LABELS[key] || key) + ' ' +
        skillStats[key].correct + ' / ' + skillStats[key].total + '</span>';
    }).join('');

    var result = finished
      ? [
          '<div class="reading-result">',
          '  <div class="reading-score"><strong>' + correct + '<em>/' + total + '</em></strong><span>理解題得分</span></div>',
          '  <div class="reading-log">',
          '    <span class="reading-log-kicker">燈塔日誌 · LIGHTHOUSE LOG</span>',
          '    <p>' + U.escapeHTML(passage.log) + '</p>',
          '  </div>',
          skillResults ? '  <div class="reading-skill-results">' + skillResults + '</div>' : '',
          '  <div class="reading-result-actions">',
          passage.source ? '    <span class="reading-source-link">來源：' + U.escapeHTML(passage.source.label) + '</span>' : '',
          '    <button type="button" class="ghost-btn" data-action="reading-again">再讀一次</button>',
          '  </div>',
          '</div>'
        ].join('')
      : [
          '<div class="reading-finish">',
          '  <span data-role="reading-answered">已答 ' + answered + ' / ' + total + ' 題</span>',
          '  <button type="button" class="solid-btn" data-action="reading-finish"' + (answered < total ? ' disabled' : '') + '>完成閱讀並計分</button>',
          '</div>'
        ].join('');

    this.root.innerHTML = [
      '<div class="reading-shell">',
      this.modeToggle(),
      '  <header class="reading-head">',
      '    <div>',
      '      <span class="reading-kicker">READING LIGHTHOUSE · LV.' + passage.level + '</span>',
      '      <h2>' + U.escapeHTML(passage.title) + '<small>' + U.escapeHTML(passage.titleZh) + '</small></h2>',
      '    </div>',
      '    <div class="reading-meta">',
      passage.genre === 'biography' ? '      <span class="reading-genre">人物誌 · BIOGRAPHY</span>' : '',
      '      <span>' + passage.minutes + ' 分鐘</span>',
      '      <span>' + total + ' 題</span>',
      best ? '      <span class="reading-best">最佳 ' + best.score + ' / ' + best.total + '</span>' : '',
      '    </div>',
      '  </header>',
      picker,
      '  <article class="reading-article">' + article + '</article>',
      '  <div id="reading-gloss" class="reading-gloss" aria-live="polite">點有底線的單字，看中文提示。</div>',
      '  <section class="reading-questions" aria-label="閱讀理解題">',
      '    <div class="reading-questions-head"><span>CHECK YOUR READING</span><strong>讀完再答，答案都在文章裡。</strong></div>',
      questions,
      '  </section>',
      result,
      '</div>'
    ].join('\n');

    U.$$('.reading-pick', this.root).forEach(function (button) {
      button.addEventListener('click', function () {
        self.selectPassage(Number(button.dataset.passage));
      });
    });

    this.bindModeToggle();

    U.$$('.reading-word', this.root).forEach(function (button) {
      button.addEventListener('click', function () {
        var entry = passage.glossary[Number(button.dataset.gloss)];
        var box = document.getElementById('reading-gloss');
        if (box && entry) {
          box.innerHTML = '<strong>' + U.escapeHTML(entry.en) + '</strong><span>' + U.escapeHTML(entry.zh) + '</span>';
        }
        U.$$('.reading-word', self.root).forEach(function (node) {
          node.classList.toggle('is-active', node === button);
        });
      });
    });

    U.$$('.reading-option', this.root).forEach(function (button) {
      button.addEventListener('click', function () {
        if (self.finished) return;
        var qi = Number(button.dataset.q);
        self.answers[qi] = Number(button.dataset.o);
        var group = button.parentNode;
        U.$$('.reading-option', group).forEach(function (node) {
          node.classList.toggle('is-selected', node === button);
        });
        var counter = self.root.querySelector('[data-role="reading-answered"]');
        if (counter) counter.textContent = '已答 ' + Object.keys(self.answers).length + ' / ' + total + ' 題';
        var finish = self.root.querySelector('[data-action="reading-finish"]');
        if (finish) finish.disabled = Object.keys(self.answers).length < total;
      });
    });

    var finishBtn = this.root.querySelector('[data-action="reading-finish"]');
    if (finishBtn) finishBtn.addEventListener('click', function () { self.finish(); });

    var again = this.root.querySelector('[data-action="reading-again"]');
    if (again) again.addEventListener('click', function () {
      self.answers = Object.create(null);
      self.finished = false;
      self.glossIndex = null;
      self.render();
      if (self.root) self.root.scrollIntoView({ block: 'start', behavior: U.prefersReducedMotion() ? 'auto' : 'smooth' });
    });
  };

  Reading.prototype.finish = function () {
    if (!this.passage || this.finished) return;
    var passage = this.passage;
    var self = this;
    var correct = passage.questions.reduce(function (sum, question, qi) {
      return sum + (self.answers[qi] === question.answer ? 1 : 0);
    }, 0);
    this.finished = true;
    if (window.CEEC.Store) {
      window.CEEC.Store.recordReading({
        passageId: passage.id,
        level: passage.level,
        score: correct,
        total: passage.questions.length
      });
      this.best = window.CEEC.Store.getReading(passage.id);
    }
    this.render();
    if (this.root) {
      this.root.classList.remove('is-just-finished');
      void this.root.offsetWidth;
      this.root.classList.add('is-just-finished');
    }
  };

  Reading.prototype.destroy = function () {
    this.root = null;
  };

  window.CEEC.Reading = Reading;
}());
