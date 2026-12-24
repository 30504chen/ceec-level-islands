/* ==========================================================================
   Review - daily SRS session shown as a constellation over the vocabulary
   island. Reuses the Quiz engine in a dedicated root so no game is needed.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var Review = {};
  var root = null;
  var quizRoot = null;
  var starmap = null;
  var particleLayer = null;
  var quiz = null;
  var pool = [];
  var active = false;
  var offAnswer = null;

  function byId(id) {
    return document.getElementById(id);
  }

  function hash(text) {
    var value = 0;
    String(text || '').split('').forEach(function (ch) {
      value = ((value << 5) - value + ch.charCodeAt(0)) | 0;
    });
    return Math.abs(value);
  }

  function starPoint(word, index, total) {
    var t = total <= 1 ? 0.5 : index / (total - 1);
    var h = hash(word.id || word.word);
    var x = 26 + t * 248;
    var y = 170 + Math.sin(t * Math.PI * 2.1 + 0.4) * 88 + ((h % 23) - 11);
    return {
      x: Math.round(x),
      y: Math.round(Math.max(24, Math.min(316, y)))
    };
  }

  function renderStarmap() {
    if (!starmap) return;
    var badge = byId('review-due-badge');
    if (badge) badge.textContent = String(pool.length);

    if (!pool.length) {
      starmap.innerHTML = '<div class="review-starmap-empty">今天沒有到期單字</div>';
      return;
    }

    var points = pool.map(function (word, index) {
      return starPoint(word, index, pool.length);
    });
    var polyline = points.map(function (point) { return point.x + ',' + point.y; }).join(' ');
    var stars = pool.map(function (word, index) {
      var point = points[index];
      return '<circle class="review-star" data-word-id="' + String(word.id).replace(/"/g, '&quot;') +
        '" cx="' + point.x + '" cy="' + point.y + '" r="3.6">' +
        '<title>' + String(word.word).replace(/</g, '&lt;') + '</title></circle>';
    }).join('');

    starmap.innerHTML = [
      '<svg viewBox="0 0 300 340" preserveAspectRatio="xMidYMid meet" aria-hidden="true">',
      '  <polyline class="review-star-line" points="' + polyline + '"></polyline>',
      stars,
      '</svg>'
    ].join('');
  }

  function markStar(payload) {
    if (!starmap || !payload || !payload.word) return;
    var id = String(payload.word.id).replace(/"/g, '\\"');
    var dot = starmap.querySelector('[data-word-id="' + id + '"]');
    if (!dot) return;
    dot.classList.remove('is-correct', 'is-wrong');
    dot.classList.add(payload.result && payload.result.isCorrect ? 'is-correct' : 'is-wrong');
  }

  function chime() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      var ctx = new Ctx();
      var notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach(function (freq, index) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        var at = ctx.currentTime + index * 0.08;
        osc.type = 'square';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.05, at + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(at);
        osc.stop(at + 0.24);
      });
      setTimeout(function () {
        try { ctx.close(); } catch (error) { /* noop */ }
      }, 1200);
    } catch (error) {
      /* sound is optional */
    }
  }

  function celebrate(summary) {
    if (!root) return;
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var perfect = summary && summary.total && summary.correct === summary.total;

    var burst = document.createElement('div');
    burst.className = 'review-burst';
    burst.textContent = perfect ? '★ PERFECT REVIEW ★' : 'CONSTELLATION COMPLETE';
    root.appendChild(burst);
    setTimeout(function () { if (burst.parentNode) burst.parentNode.removeChild(burst); }, 2600);

    if (!reduced && particleLayer) {
      var colors = ['#f2c66f', '#ff8e6e', '#6bc3a2', '#7ec8e3', '#fff8ea'];
      for (var i = 0; i < 26; i += 1) {
        var particle = document.createElement('span');
        particle.className = 'review-particle';
        particle.style.left = (30 + Math.random() * 40) + '%';
        particle.style.top = (30 + Math.random() * 25) + '%';
        particle.style.setProperty('--c', colors[i % colors.length]);
        particle.style.setProperty('--dx', (Math.random() * 320 - 160).toFixed(0) + 'px');
        particle.style.setProperty('--dy', (Math.random() * -260 - 40).toFixed(0) + 'px');
        particle.style.setProperty('--d', (Math.random() * 0.35).toFixed(2) + 's');
        particleLayer.appendChild(particle);
        (function (node) {
          setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 2400);
        }(particle));
      }
    }
    chime();
  }

  function ensureQuiz() {
    if (quiz) return quiz;
    quiz = new window.CEEC.Quiz({
      root: quizRoot,
      onSwitchTab: function (tab) {
        var level = quiz.levelId;
        Review.close();
        if (window.CEEC.App && level) window.CEEC.App.openLevel(level, tab);
      },
      onQuizComplete: celebrate
    });
    quiz.setActive(false);
    return quiz;
  }

  Review.init = function () {
    root = byId('review-screen');
    quizRoot = byId('review-quiz-root');
    starmap = byId('review-starmap');
    particleLayer = byId('review-particles');

    var close = byId('btn-review-close');
    if (close) close.addEventListener('click', Review.close);
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && active) Review.close();
    });
    Review.refreshBadge();
  };

  Review.open = function (words) {
    if (!root || !quizRoot) return false;
    var list = words || (window.CEEC.SRS ? window.CEEC.SRS.getDueWords(20) : []);
    pool = (list || []).slice(0, 20);

    ensureQuiz();
    quiz.setActive(false);
    root.hidden = false;
    root.classList.remove('is-hidden');
    document.body.classList.add('is-review-open');
    active = true;

    if (window.CEEC.App && window.CEEC.App.stage && window.CEEC.App.stage.quiz) {
      window.CEEC.App.stage.quiz.setActive(false);
    }

    if (offAnswer) offAnswer();
    offAnswer = window.CEEC.Store ? window.CEEC.Store.on('answer', markStar) : null;

    renderStarmap();

    if (!pool.length) {
      quizRoot.innerHTML = [
        '<div class="review-empty">',
        '  <strong>今天沒有到期單字</strong>',
        '  <p>先去單元快測學幾個新字，明天再回來複習。已掌握的字會自動排入間隔複習。</p>',
        '  <button type="button" class="ghost-btn" data-action="review-close">返回單字島</button>',
        '</div>'
      ].join('');
      var back = quizRoot.querySelector('[data-action="review-close"]');
      if (back) back.addEventListener('click', Review.close);
      return true;
    }

    quiz.loadReview(pool);
    quiz.setActive(true);
    return true;
  };

  Review.close = function () {
    if (!root) return;
    root.hidden = true;
    active = false;
    if (quiz) quiz.setActive(false);
    if (offAnswer) {
      offAnswer();
      offAnswer = null;
    }
    document.body.classList.remove('is-review-open');
    if (window.CEEC.App && window.CEEC.App.stage && window.CEEC.App.stage.isActive()) {
      window.CEEC.App.stage.quiz.setActive(window.CEEC.App.stage.tab === 'quiz');
    }
  };

  Review.refreshBadge = function () {
    var count = window.CEEC.SRS ? window.CEEC.SRS.getDueCount() : 0;
    var badge = byId('review-count');
    if (badge) badge.textContent = String(count);
    var button = byId('btn-review');
    if (button) button.classList.toggle('has-due', count > 0);
  };

  Review.isActive = function () {
    return active;
  };

  window.CEEC.Review = Review;
}());
