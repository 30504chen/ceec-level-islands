/* ==========================================================================
   Wordbook - collects every weak word across the six levels and offers a
   single SRS-style review session (handled by Review).
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var Wordbook = {};
  var dialog = null;
  var listEl = null;
  var summaryEl = null;
  var reviewBtn = null;
  var entries = [];

  function byId(id) {
    return document.getElementById(id);
  }

  function collect() {
    var CONFIG = window.CEEC.CONFIG;
    var Vocab = window.CEEC.VocabLoader;
    var Store = window.CEEC.Store;
    var out = [];
    if (!CONFIG || !Vocab || !Store) return out;

    CONFIG.levels.forEach(function (level) {
      Vocab.getByLevel(level.id).forEach(function (word) {
        var stat = Store.getWordStat(word.id);
        var mistakes = (stat.wrong || 0) + (stat.dontKnow || 0);
        if (mistakes <= 0 || stat.status === 'mastered') return;
        out.push({
          word: word,
          stat: stat,
          level: level.id,
          levelName: level.name,
          mistakes: mistakes
        });
      });
    });

    out.sort(function (a, b) {
      if (b.mistakes !== a.mistakes) return b.mistakes - a.mistakes;
      return a.word.word.localeCompare(b.word.word);
    });
    return out;
  }

  function render() {
    entries = collect();
    if (!listEl || !summaryEl) return;

    var levels = {};
    entries.forEach(function (entry) { levels[entry.level] = true; });
    var levelCount = Object.keys(levels).length;

    summaryEl.innerHTML = [
      '<div class="wb-stat"><strong>' + entries.length + '</strong><span>待加強單字</span></div>',
      '<div class="wb-stat"><strong>' + levelCount + '</strong><span>涵蓋 Level</span></div>',
      '<div class="wb-stat"><strong>' + (entries[0] ? entries[0].word.word : '—') + '</strong><span>錯最多</span></div>'
    ].join('');

    if (!entries.length) {
      listEl.innerHTML = '<div class="wordbook-empty"><strong>錯字本是空的</strong><p>去單元快測挑戰幾個單字，答錯或逾時的字會自動收進來。</p></div>';
    } else {
      var shown = entries.slice(0, 120);
      listEl.innerHTML = shown.map(function (entry) {
        return [
          '<div class="wordbook-row">',
          '  <div class="wordbook-copy">',
          '    <strong>' + String(entry.word.word).replace(/</g, '&lt;') + '</strong>',
          '    <small>' + String(entry.word.meaning || '').replace(/</g, '&lt;') + ' · ' + String(entry.word.pos || '') + '</small>',
          '  </div>',
          '  <span class="wb-level">LV.' + entry.level + ' ' + String(entry.levelName).replace(/</g, '&lt;') + '</span>',
          '  <span class="wb-miss">×' + entry.mistakes + '</span>',
          '</div>'
        ].join('');
      }).join('') + (entries.length > shown.length
        ? '<p class="wordbook-more">僅顯示前 ' + shown.length + ' 筆，共 ' + entries.length + ' 筆。</p>'
        : '');
    }

    if (reviewBtn) {
      reviewBtn.disabled = !entries.length;
      reviewBtn.textContent = entries.length
        ? '開始錯字複習（' + Math.min(20, entries.length) + ' 字）'
        : '目前沒有錯字';
    }
  }

  function resumeQuiz() {
    if (window.CEEC.App && window.CEEC.App.stage && window.CEEC.App.stage.isActive()) {
      window.CEEC.App.stage.quiz.setActive(window.CEEC.App.stage.tab === 'quiz');
    }
  }

  Wordbook.init = function () {
    dialog = byId('wordbook-dialog');
    listEl = byId('wordbook-list');
    summaryEl = byId('wordbook-summary');
    reviewBtn = byId('wordbook-review');

    if (dialog) {
      dialog.addEventListener('close', resumeQuiz);
      dialog.addEventListener('cancel', function () { setTimeout(resumeQuiz, 0); });
      var headForm = dialog.querySelector('form');
      if (headForm) headForm.addEventListener('submit', function () { setTimeout(resumeQuiz, 0); });
    }
    if (reviewBtn) {
      reviewBtn.addEventListener('click', function () {
        if (!entries.length) return;
        var words = entries.slice(0, 20).map(function (entry) { return entry.word; });
        if (dialog && dialog.open && dialog.close) dialog.close();
        if (window.CEEC.Review) window.CEEC.Review.open(words);
      });
    }
    var closeBtn = byId('wordbook-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        if (dialog && dialog.open && dialog.close) dialog.close();
        resumeQuiz();
      });
    }
    Wordbook.refreshBadge();
  };

  Wordbook.open = function () {
    if (!dialog) return;
    render();
    if (window.CEEC.App && window.CEEC.App.stage && window.CEEC.App.stage.quiz) {
      window.CEEC.App.stage.quiz.setActive(false);
    }
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  };

  Wordbook.refreshBadge = function () {
    var count = collect().length;
    var badge = byId('wordbook-count');
    if (badge) badge.textContent = String(count);
    var button = byId('btn-wordbook');
    if (button) button.classList.toggle('has-weak', count > 0);
  };

  window.CEEC.Wordbook = Wordbook;
}());
