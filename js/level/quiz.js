/* ==========================================================================
   6-second quick quiz engine (20 questions, mixed en→zh / zh→en)
   Timestamp-based countdown, pause/resume, results, weak-word teaching.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var CONFIG = window.CEEC.CONFIG;
  var Store = window.CEEC.Store;
  var Vocab = window.CEEC.VocabLoader;
  var Assistant = window.CEEC.Assistant;

  var TIMER_CIRCUMFERENCE = 163.36;

  function Quiz(options) {
    this.opts = options || {};
    this.root = this.opts.root || document.getElementById('quiz-root');
    this.levelId = null;
    this.level = null;
    this.words = [];
    this.view = 'intro';
    this.active = true;
    this.questions = [];
    this.answers = [];
    this.index = 0;
    this.locked = false;
    this.timerPaused = false;
    this.timerRaf = null;
    this.nextTimeout = null;
    this.deadline = 0;
    this.remainingMs = 0;
    this.questionStartedAt = 0;
    this.question = null;
    this.recorded = false;
    this.weakWords = [];
    this.reviewIndex = 0;
    this.reviewWords = [];
    this.reviewStatuses = {};
    this.reviewOrigin = 'result';
    this.currentHint = null;
    this.hintLoading = false;
    this.sessionStartedAt = 0;
    this.sessionStartedISO = null;
    this.mode = 'quick';
    this.lastScore = 0;
    this.selectedUnit = 0;
    this.questionSeconds = CONFIG.quiz.secondsPerQuestion;
    this._keyHandler = this.handleKeydown.bind(this);
    this._visibilityHandler = this.handleVisibility.bind(this);
    document.addEventListener('keydown', this._keyHandler);
    document.addEventListener('visibilitychange', this._visibilityHandler);
  }

  Quiz.prototype.setLevel = function (levelId, forceReset) {
    var id = Number(levelId);
    if (!CONFIG.isValidLevel(id)) return;
    var changed = id !== this.levelId;
    if (!changed && !forceReset) return;

    this.stopTimer();
    clearTimeout(this.nextTimeout);
    this.nextTimeout = null;
    this.levelId = id;
    this.level = CONFIG.getLevel(id);
    this.words = Vocab.getByLevel(id);
    this.questions = [];
    this.answers = [];
    this.index = 0;
    this.locked = false;
    this.weakWords = [];
    this.reviewWords = [];
    this.reviewStatuses = {};
    this.reviewOrigin = 'result';
    this.currentHint = null;
    this.hintLoading = false;
    this.recorded = false;
    this.mode = 'quick';
    if (window.CEEC.Units) {
      var summary = window.CEEC.Units.getSummary(id, this.words);
      this.selectedUnit = summary.current;
    } else {
      this.selectedUnit = 0;
    }
    this.showIntro();
  };

  Quiz.prototype.showIntro = function () {
    this.view = 'intro';
    this.stopTimer();
    this.locked = false;
    var level = this.level;
    var stats = Store.getLevelStats(this.levelId, this.words);
    var best = stats.bestAccuracy;
    var weak = stats.weak;
    var total = this.words.length;
    var bestText = best === null ? '—' : best + '%';
    var empty = total === 0;
    var due = window.CEEC.SRS ? window.CEEC.SRS.getDueCount() : 0;

    var units = [];
    if (window.CEEC.Units && !empty) {
      units = window.CEEC.Units.getMap(this.levelId, this.words);
      if (!units[this.selectedUnit] || !units[this.selectedUnit].unlocked) {
        this.selectedUnit = window.CEEC.Units.getSummary(this.levelId, this.words).current;
      }
    }
    var unit = units[this.selectedUnit] || null;
    var unitOptions = units.map(function (item) {
      return '<option value="' + item.index + '"' +
        (item.index === this.selectedUnit ? ' selected' : '') +
        (item.unlocked ? '' : ' disabled') +
        '>Unit ' + U.pad2(item.number) + ' · ' + (item.start + 1) + '–' + item.end +
        ' · ' + item.progress + '%' + (item.done ? ' ✓' : '') + '</option>';
    }, this).join('');

    var pickerHTML = unit ? [
      '<div class="quiz-unit-picker">',
      '  <div class="quiz-unit-picker-head">',
      '    <span>學習單元</span>',
      '    <strong>Unit ' + U.pad2(unit.number) + ' / ' + units.length + '</strong>',
      '  </div>',
      '  <div class="quiz-unit-picker-row">',
      '    <button type="button" class="unit-nav" data-unit-step="-1" aria-label="上一個單元"' + (this.selectedUnit <= 0 ? ' disabled' : '') + '>←</button>',
      '    <select data-unit-select aria-label="選擇學習單元">' + unitOptions + '</select>',
      '    <button type="button" class="unit-nav" data-unit-step="1" aria-label="下一個單元"' + (this.selectedUnit >= units.length - 1 ? ' disabled' : '') + '>→</button>',
      '  </div>',
      '  <div class="unit-meter"><i style="width:' + unit.progress + '%"></i></div>',
      '  <small>' + unit.total + ' 字 · 已掌握 ' + unit.mastered + ' · 答對一次 ' + unit.cleared + ' / ' + unit.total + '（完成需 ' + Math.ceil(unit.total * 0.8) + '）</small>',
      '</div>'
    ].join('') : '';

    if (!this.root) return;

    this.root.innerHTML = [
      '<div class="quiz-shell quiz-intro">',
      '  <div class="quiz-intro-copy">',
      '    <span class="quiz-badge">UNIT QUIZ · MIXED TYPES</span>',
      '    <h2>用 6 秒，<em>練出直覺。</em></h2>',
      '    <p class="quiz-intro-lede">依單元循序學習：選擇題、聽力、例句填空與拼字混合出題。答錯或逾時會自動進入待加強與今日複習。</p>',
      '    <div class="quiz-rules">',
      '      <span class="rule-chip"><b>20</b> 題／單元</span>',
      '      <span class="rule-chip"><b>↔</b> 四種題型</span>',
      '      <span class="rule-chip"><b>' + weak + '</b> 個待加強</span>',
      '    </div>',
      pickerHTML,
      '    <div class="quiz-intro-actions">',
      empty || !unit
        ? '<button class="start-quiz-btn" type="button" disabled>此 Level 尚無單字</button>'
        : '<button class="start-quiz-btn" type="button" data-action="start">開始 Unit ' + U.pad2(unit.number) + ' 快測</button>',
      '      <button class="ghost-btn" type="button" data-action="start-all"' + (empty ? ' disabled' : '') + '>整個 Level 隨機 20 題</button>',
      due ? '      <button class="ghost-btn" type="button" data-action="review">今日複習（' + due + '）</button>' : '',
      '      <div class="quiz-best"><span>最佳正確率</span><strong>' + bestText + '</strong></div>',
      '    </div>',
      '  </div>',
      '  <div class="quiz-intro-side" aria-hidden="true">',
      '    <div class="timer-preview"><strong>6</strong><span>SECONDS</span></div>',
      '    <div class="timer-preview-ticks">' + Array(6).fill('<i class="is-lit"></i>').join('') + '</div>',
      '    <p class="quiz-side-caption"><strong>' + U.escapeHTML(level.name) + ' · ' + U.escapeHTML(level.label) + '</strong>每題 6 秒（拼字 12 秒），逾時視為未掌握。AI 提示不會在倒數期間執行。</p>',
      '  </div>',
      '</div>'
    ].join('\n');

    var self = this;
    var start = this.root.querySelector('[data-action="start"]');
    if (start) start.addEventListener('click', function () { self.start('unit', null); });
    var startAll = this.root.querySelector('[data-action="start-all"]');
    if (startAll) startAll.addEventListener('click', function () { self.start('quick', null); });
    var review = this.root.querySelector('[data-action="review"]');
    if (review) review.addEventListener('click', function () {
      if (window.CEEC.Review) window.CEEC.Review.open();
    });
    var select = this.root.querySelector('[data-unit-select]');
    if (select) select.addEventListener('change', function () {
      self.selectedUnit = Number(select.value) || 0;
      self.showIntro();
    });
    U.$$('.unit-nav', this.root).forEach(function (button) {
      button.addEventListener('click', function () {
        var next = self.selectedUnit + Number(button.dataset.unitStep);
        if (next < 0 || next >= units.length || !units[next].unlocked) return;
        self.selectedUnit = next;
        self.showIntro();
      });
    });
    if (start) start.focus({ preventScroll: true });
  };

  Quiz.prototype.start = function (mode, retryWords) {
    if (!this.words.length) return;
    this.stopTimer();
    clearTimeout(this.nextTimeout);
    this.mode = mode === 'retry' ? 'retry' : (mode === 'unit' ? 'unit' : 'quick');
    var sourceWords = retryWords || this.words;
    var targetCount = this.mode === 'retry'
      ? Math.max(1, (retryWords && retryWords.length) || 1)
      : CONFIG.quiz.questionCount;

    if (this.mode === 'unit' && window.CEEC.Units) {
      var unit = window.CEEC.Units.getMap(this.levelId, this.words)[this.selectedUnit];
      if (unit && unit.words.length) {
        sourceWords = unit.words;
        targetCount = unit.words.length;
      }
    }

    this.questions = this.buildQuestions(sourceWords, targetCount);
    this.answers = [];
    this.index = 0;
    this.locked = false;
    this.recorded = false;
    this.weakWords = [];
    this.view = 'play';
    this.sessionStartedAt = performance.now();
    this.sessionStartedISO = new Date().toISOString();
    this.renderQuestion();
  };

  Quiz.prototype.loadReview = function (words) {
    var pool = (words || []).filter(function (word) { return word && word.id; });
    if (!pool.length) return false;
    this.stopTimer();
    clearTimeout(this.nextTimeout);
    this.nextTimeout = null;
    this.levelId = Number(pool[0].level) || this.levelId;
    this.level = CONFIG.getLevel(this.levelId) || this.level;
    this.words = pool.slice();
    this.mode = 'review';
    this.questions = this.buildQuestions(this.words, this.words.length);
    this.answers = [];
    this.index = 0;
    this.locked = false;
    this.recorded = false;
    this.weakWords = [];
    this.view = 'play';
    this.sessionStartedAt = performance.now();
    this.sessionStartedISO = new Date().toISOString();
    this.renderQuestion();
    return true;
  };

  Quiz.prototype.buildQuestions = function (sourceWords, count) {
    var pool = sourceWords.filter(function (word) { return word && word.id; });
    var allWords = window.CEEC.VocabLoader ? window.CEEC.VocabLoader.getWords() : Vocab.getByLevel(this.levelId);
    var targetCount = Math.max(1, count || CONFIG.quiz.questionCount);
    var targets = [];

    if (pool.length === 0) return [];
    while (targets.length < targetCount) {
      var batch = U.shuffle(pool);
      targets = targets.concat(batch);
    }
    targets = targets.slice(0, targetCount);

    var directions = [];
    for (var i = 0; i < targetCount; i += 1) {
      directions.push(i % 2 === 0 ? 'en2zh' : 'zh2en');
    }
    directions = U.shuffle(directions);

    var self = this;
    return targets.map(function (word, index) {
      return self.buildQuestion(word, directions[index], allWords, index);
    });
  };

  Quiz.prototype.blankExample = function (example, word) {
    var text = String(example || '');
    var target = String(word || '');
    if (!text || !target) return '';
    var escaped = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var pattern = new RegExp('\\b' + escaped + '\\b', 'gi');
    if (!pattern.test(text)) return '';
    pattern.lastIndex = 0;
    return text.replace(pattern, '＿＿＿＿');
  };

  Quiz.prototype.pickQuestionType = function (word, index) {
    var canListen = typeof window.speechSynthesis !== 'undefined' &&
      typeof window.SpeechSynthesisUtterance !== 'undefined';
    var canCloze = !!this.blankExample(word.example, word.word);
    var canSpell = /^[a-z]{2,18}$/i.test(word.word);
    var cycle = ['mcq', 'listen', 'cloze', 'spell'];

    for (var step = 0; step < cycle.length; step += 1) {
      var type = cycle[(index + step) % cycle.length];
      if (type === 'mcq') return type;
      if (type === 'listen' && canListen) return type;
      if (type === 'cloze' && canCloze) return type;
      if (type === 'spell' && canSpell) return type;
    }
    return 'mcq';
  };

  Quiz.prototype.buildOptions = function (word, direction, allWords) {
    var correctText = direction === 'en2zh' ? word.meaning : word.word;
    var seenTexts = Object.create(null);
    seenTexts[String(correctText).toLowerCase()] = true;

    var candidates = U.shuffle(allWords.filter(function (candidate) {
      if (candidate.id === word.id) return false;
      var text = direction === 'en2zh' ? candidate.meaning : candidate.word;
      if (!text) return false;
      var key = String(text).toLowerCase();
      if (seenTexts[key]) return false;
      seenTexts[key] = true;
      return true;
    }));

    var options = [];
    for (var i = 0; i < candidates.length && options.length < CONFIG.quiz.optionCount - 1; i += 1) {
      var text = direction === 'en2zh' ? candidates[i].meaning : candidates[i].word;
      if (text === correctText) continue;
      options.push({ text: text, correct: false });
    }

    options.push({ text: correctText, correct: true });
    return U.shuffle(options);
  };

  Quiz.prototype.buildQuestion = function (word, direction, allWords, index) {
    var type = this.pickQuestionType(word, index || 0);
    if (type === 'listen') direction = 'en2zh';
    if (type === 'cloze' || type === 'spell') direction = 'zh2en';

    var question = {
      word: word,
      direction: direction,
      type: type,
      prompt: direction === 'en2zh' ? word.word : word.meaning,
      phonetic: word.phonetic,
      correctText: direction === 'en2zh' ? word.meaning : word.word,
      options: []
    };

    if (type === 'cloze') {
      question.prompt = this.blankExample(word.example, word.word);
      question.correctText = word.word;
      question.options = this.buildOptions(word, 'zh2en', allWords);
    } else if (type === 'spell') {
      question.prompt = word.meaning;
      question.correctText = word.word;
      var stat = Store.getWordStat(word.id);
      question.spellHint = stat.seen > 0
        ? ''
        : word.word.charAt(0).toLowerCase() + '＿'.repeat(Math.max(0, word.word.length - 1));
    } else {
      question.options = this.buildOptions(word, direction, allWords);
    }

    return question;
  };

  Quiz.prototype.renderQuestion = function () {
    if (this.index >= this.questions.length) {
      this.finish();
      return;
    }

    this.locked = false;
    this.timerPaused = false;
    this.question = this.questions[this.index];
    this.questionStartedAt = performance.now();
    this.questionSeconds = this.question.type === 'spell' ? 12 : (this.question.type === 'cloze' ? 9 : CONFIG.quiz.secondsPerQuestion);
    this.remainingMs = this.questionSeconds * 1000;
    this.deadline = this.questionStartedAt + this.remainingMs;
    this.currentHint = null;
    this.hintLoading = false;
    this.view = 'play';

    var question = this.question;
    var number = U.pad2(this.index + 1);
    var total = this.questions.length;
    var score = this.answers.filter(function (answer) { return answer.isCorrect; }).length;
    var type = question.type;
    var optionsHTML = question.options.map(function (option, index) {
      var key = String.fromCharCode(65 + index);
      return [
        '<button class="quiz-option" type="button" data-index="' + index + '">',
        '  <span class="option-key">' + key + '</span>',
        '  <span class="option-text">' + U.escapeHTML(option.text) + '</span>',
        '  <span class="option-mark" aria-hidden="true">' + (option.correct ? '✓' : '×') + '</span>',
        '</button>'
      ].join('');
    }).join('');

    var typeLabel = type === 'listen' ? '聽力' : type === 'spell' ? '拼字' : type === 'cloze' ? '例句填空' : (question.direction === 'en2zh' ? '英選中' : '中選英');
    var promptHTML;
    if (type === 'listen') {
      promptHTML = [
        '<span class="question-type">' + typeLabel + '</span>',
        '<button class="listen-btn" type="button" data-action="listen" aria-label="播放發音">◖ 點擊播放發音</button>',
        '<p class="question-hint">聽出單字，選出正確的中文意思 · 可重複播放</p>'
      ].join('');
    } else if (type === 'spell') {
      promptHTML = [
        '<span class="question-type">' + typeLabel + '</span>',
        '<h2 class="question-word is-chinese">' + U.escapeHTML(question.prompt) + '</h2>',
        '<p class="question-hint">' + U.escapeHTML(question.word.pos || '') + ' · 拼出英文單字（' + question.word.word.length + ' 個字母）' +
          (question.spellHint ? ' · 提示 ' + U.escapeHTML(question.spellHint) : '') + '</p>'
      ].join('');
    } else if (type === 'cloze') {
      promptHTML = [
        '<span class="question-type">' + typeLabel + '</span>',
        '<h2 class="question-word is-cloze">' + U.escapeHTML(question.prompt) + '</h2>',
        '<p class="question-hint">選出最適合填入空格的英文單字</p>'
      ].join('');
    } else {
      var isEn2zh = question.direction === 'en2zh';
      promptHTML = [
        '<span class="question-type">' + typeLabel + '</span>',
        '<h2 class="question-word' + (isEn2zh ? '' : ' is-chinese') + '">' + U.escapeHTML(question.prompt) + '</h2>',
        isEn2zh && question.phonetic ? '<p class="question-phonetic">' + U.escapeHTML(question.phonetic) + '</p>' : '',
        '<p class="question-hint">' + (isEn2zh ? '選出正確的中文意思' : '選出對應的英文單字') + '</p>'
      ].join('');
    }

    var answerHTML = type === 'spell'
      ? [
          '<div class="quiz-spell" role="group" aria-label="拼字作答">',
          '  <input id="spell-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="輸入英文單字" placeholder="type the word…">',
          '  <button class="solid-btn" type="button" data-action="submit-spell">送出</button>',
          '</div>'
        ].join('')
      : '<div class="quiz-options" role="group" aria-label="答案選項">' + optionsHTML + '</div>';

    this.root.innerHTML = [
      '<div class="quiz-shell quiz-play">',
      '  <div class="quiz-hud">',
      '    <div class="quiz-count">',
      '      <span class="quiz-count-label">QUESTION</span>',
      '      <strong>' + number + ' <em>/ ' + U.pad2(total) + '</em></strong>',
      '    </div>',
      '    <div class="quiz-hud-score"><span>答對</span><strong data-role="score">' + score + '</strong></div>',
      '    <div class="quiz-timer" data-role="timer">',
      '      <svg viewBox="0 0 64 64" aria-hidden="true">',
      '        <circle class="timer-track" cx="32" cy="32" r="26"></circle>',
      '        <circle class="timer-value" cx="32" cy="32" r="26"></circle>',
      '      </svg>',
      '      <strong data-role="seconds">' + this.questionSeconds + '.0</strong>',
      '    </div>',
      '  </div>',
      '  <div class="quiz-progress-track"><i data-role="progress" style="width:' + Math.round((this.index / total) * 100) + '%"></i></div>',
      '  <div class="quiz-question" data-role="question">' + promptHTML + '</div>',
      answerHTML,
      '  <div class="quiz-play-footer">',
      '    <button class="quiz-skip" type="button" data-action="skip">不確定，跳過 →</button>',
      '    <span>答對立即下一題 · 答錯顯示正解</span>',
      '  </div>',
      '</div>'
    ].join('\n');

    this.timerEl = this.root.querySelector('[data-role="timer"]');
    this.secondsEl = this.root.querySelector('[data-role="seconds"]');
    this.scoreEl = this.root.querySelector('[data-role="score"]');
    this.progressEl = this.root.querySelector('[data-role="progress"]');
    this.questionEl = this.root.querySelector('[data-role="question"]');
    this.updateTimer(this.remainingMs);

    var self = this;
    U.$$('.quiz-option', this.root).forEach(function (button) {
      button.addEventListener('click', function () {
        self.answer(Number(button.dataset.index));
      });
    });
    var skip = this.root.querySelector('[data-action="skip"]');
    if (skip) skip.addEventListener('click', this.skip.bind(this));

    var listen = this.root.querySelector('[data-action="listen"]');
    if (listen) listen.addEventListener('click', function () {
      var ok = U.speak(question.word.word, 'en-US');
      if (ok) {
        listen.classList.add('is-speaking');
        setTimeout(function () { listen.classList.remove('is-speaking'); }, 1100);
      } else if (window.CEEC.Toast) {
        window.CEEC.Toast.show('此瀏覽器未提供語音合成功能。', { type: 'warn', duration: 2400 });
      }
    });

    var submit = this.root.querySelector('[data-action="submit-spell"]');
    if (submit) submit.addEventListener('click', this.submitSpelling.bind(this));
    var input = this.root.querySelector('#spell-input');
    if (input) {
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') {
          event.preventDefault();
          self.submitSpelling();
        }
      });
      input.focus({ preventScroll: true });
    }

    if (this.active && !document.hidden) {
      this.startTimer();
    } else {
      this.pauseTimer();
    }
  };

  Quiz.prototype.startTimer = function () {
    if (this.timerRaf !== null) return;
    if (this.timerPaused) {
      this.deadline = performance.now() + this.remainingMs;
      this.timerPaused = false;
    }
    var self = this;

    function tick() {
      if (self.view !== 'play' || self.locked || self.timerPaused) {
        self.timerRaf = null;
        return;
      }
      var now = performance.now();
      var remaining = self.deadline - now;
      if (remaining <= 0) {
        self.timerRaf = null;
        self.updateTimer(0);
        self.handleTimeout();
        return;
      }
      self.updateTimer(remaining);
      self.timerRaf = requestAnimationFrame(tick);
    }

    this.timerRaf = requestAnimationFrame(tick);
  };

  Quiz.prototype.pauseTimer = function () {
    if (this.view !== 'play' || this.locked) return;
    if (this.timerRaf !== null) {
      cancelAnimationFrame(this.timerRaf);
      this.timerRaf = null;
    }
    this.remainingMs = Math.max(0, this.deadline - performance.now());
    this.timerPaused = true;
  };

  Quiz.prototype.stopTimer = function () {
    if (this.timerRaf !== null) {
      cancelAnimationFrame(this.timerRaf);
      this.timerRaf = null;
    }
    this.timerPaused = false;
  };

  Quiz.prototype.updateTimer = function (remaining) {
    var max = (this.questionSeconds || CONFIG.quiz.secondsPerQuestion) * 1000;
    var clamped = U.clamp(remaining, 0, max);
    if (this.secondsEl) this.secondsEl.textContent = (clamped / 1000).toFixed(1);
    if (this.timerEl) {
      var offset = TIMER_CIRCUMFERENCE * (1 - clamped / max);
      this.timerEl.style.setProperty('--dash', offset.toFixed(2));
      this.timerEl.classList.toggle('is-urgent', clamped <= Math.min(2200, max * 0.33));
    }
  };

  Quiz.prototype.answer = function (index) {
    if (this.view !== 'play' || this.locked || !this.question) return;
    var option = this.question.options[index];
    if (!option) return;

    var elapsed = performance.now() - this.questionStartedAt;
    var timeMs = U.clamp(elapsed, 0, CONFIG.quiz.secondsPerQuestion * 1000);
    this.stopTimer();
    this.locked = true;

    var correct = !!option.correct;
    var correctIndex = -1;
    this.question.options.forEach(function (item, idx) {
      if (item.correct) correctIndex = idx;
    });

    var buttons = U.$$('.quiz-option', this.root);
    buttons.forEach(function (button, idx) {
      button.disabled = true;
      if (idx === index) {
        button.classList.add(correct ? 'is-correct' : 'is-wrong');
      }
      if (idx === correctIndex && !correct) {
        button.classList.add('is-correct');
      }
      if (idx !== index && idx !== correctIndex) {
        button.classList.add('is-dimmed');
      }
    });

    if (this.questionEl) this.questionEl.classList.add(correct ? 'is-correct' : 'is-wrong');

    this.recordAnswer({
      isCorrect: correct,
      timedOut: false,
      timeMs: timeMs,
      selectedText: option.text,
      correctText: this.question.correctText
    });

    if (this.scoreEl) {
      this.scoreEl.textContent = String(this.answers.filter(function (answer) { return answer.isCorrect; }).length);
    }

    var delay = correct ? CONFIG.quiz.feedbackCorrectMs : CONFIG.quiz.feedbackWrongMs;
    this.scheduleNext(delay);
  };

  Quiz.prototype.skip = function () {
    if (this.view !== 'play' || this.locked || !this.question) return;
    var elapsed = performance.now() - this.questionStartedAt;
    this.stopTimer();
    this.locked = true;
    this.revealCorrect();
    this.recordAnswer({
      isCorrect: false,
      timedOut: true,
      timeMs: U.clamp(elapsed, 0, CONFIG.quiz.secondsPerQuestion * 1000),
      selectedText: null,
      correctText: this.question.correctText
    });
    this.scheduleNext(CONFIG.quiz.feedbackWrongMs);
  };

  Quiz.prototype.submitSpelling = function () {
    if (this.view !== 'play' || this.locked || !this.question || this.question.type !== 'spell') return;
    var input = this.root.querySelector('#spell-input');
    if (!input) return;
    var value = String(input.value || '').trim();
    if (!value) {
      input.focus();
      return;
    }

    var target = String(this.question.word.word || '').trim().toLowerCase();
    var normalized = value.toLowerCase().replace(/\s+/g, ' ');
    var correct = normalized === target;
    var elapsed = performance.now() - this.questionStartedAt;

    this.stopTimer();
    this.locked = true;
    input.disabled = true;
    input.classList.add(correct ? 'is-correct' : 'is-wrong');

    var box = input.parentNode;
    var feedback = document.createElement('p');
    feedback.className = 'spell-feedback ' + (correct ? 'is-correct' : 'is-wrong');
    feedback.textContent = correct ? '✓ 正確！' : '✗ 正解：' + this.question.word.word;
    if (box && box.parentNode) box.parentNode.insertBefore(feedback, box.nextSibling);

    this.recordAnswer({
      isCorrect: correct,
      timedOut: false,
      timeMs: U.clamp(elapsed, 0, this.questionSeconds * 1000),
      selectedText: value,
      correctText: this.question.word.word
    });

    if (this.scoreEl) {
      this.scoreEl.textContent = String(this.answers.filter(function (answer) { return answer.isCorrect; }).length);
    }
    this.scheduleNext(correct ? 900 : 1600);
  };

  Quiz.prototype.handleTimeout = function () {
    if (this.view !== 'play' || this.locked || !this.question) return;
    this.stopTimer();
    this.locked = true;
    this.revealCorrect();
    if (this.questionEl) this.questionEl.classList.add('is-wrong');
    this.recordAnswer({
      isCorrect: false,
      timedOut: true,
      timeMs: CONFIG.quiz.secondsPerQuestion * 1000,
      selectedText: null,
      correctText: this.question.correctText
    });
    this.scheduleNext(CONFIG.quiz.feedbackWrongMs);
  };

  Quiz.prototype.revealCorrect = function () {
    var self = this;
    var correctIndex = -1;
    this.question.options.forEach(function (item, idx) {
      if (item.correct) correctIndex = idx;
    });
    U.$$('.quiz-option', this.root).forEach(function (button, idx) {
      button.disabled = true;
      if (idx === correctIndex) {
        button.classList.add('is-correct');
      } else {
        button.classList.add('is-dimmed');
      }
    });

    var spellInput = this.root.querySelector('#spell-input');
    if (spellInput) {
      spellInput.disabled = true;
      spellInput.classList.add('is-wrong');
      var box = spellInput.parentNode;
      if (box && box.parentNode && !box.parentNode.querySelector('.spell-feedback')) {
        var note = document.createElement('p');
        note.className = 'spell-feedback is-wrong';
        note.textContent = '✗ 正解：' + (this.question && this.question.word ? this.question.word.word : '');
        box.parentNode.insertBefore(note, box.nextSibling);
      }
    }

    if (this.timerEl) this.timerEl.classList.add('is-urgent');
  };

  Quiz.prototype.recordAnswer = function (result) {
    var question = this.question;
    if (!question) return;
    var entry = {
      wordId: question.word.id,
      word: question.word.word,
      meaning: question.word.meaning,
      direction: question.direction,
      selected: result.selectedText || '',
      correctAnswer: result.correctText,
      isCorrect: !!result.isCorrect,
      timedOut: !!result.timedOut,
      timeMs: Math.round(result.timeMs)
    };
    this.answers.push(entry);
    Store.recordAnswer(question.word, {
      isCorrect: result.isCorrect,
      timedOut: result.timedOut,
      timeMs: result.timeMs,
      direction: question.direction,
      selected: result.selectedText || null,
      correctAnswer: result.correctText
    });

    if (this.progressEl) {
      this.progressEl.style.width = Math.round(((this.index + 1) / this.questions.length) * 100) + '%';
    }
  };

  Quiz.prototype.scheduleNext = function (delay) {
    var self = this;
    clearTimeout(this.nextTimeout);
    this.nextTimeout = setTimeout(function () {
      if (!self.active || document.hidden) {
        self.pendingNext = true;
        return;
      }
      self.pendingNext = false;
      self.index += 1;
      self.renderQuestion();
    }, delay);
  };

  Quiz.prototype.finish = function () {
    this.stopTimer();
    clearTimeout(this.nextTimeout);
    this.nextTimeout = null;
    this.view = 'result';
    this.locked = true;

    var total = this.questions.length;
    var correct = this.answers.filter(function (answer) { return answer.isCorrect; }).length;
    var wrong = this.answers.filter(function (answer) { return !answer.isCorrect && !answer.timedOut; }).length;
    var dontKnow = this.answers.filter(function (answer) { return answer.timedOut; }).length;
    var duration = Math.max(0, performance.now() - this.sessionStartedAt);
    var average = this.answers.length
      ? this.answers.reduce(function (sum, answer) { return sum + answer.timeMs; }, 0) / this.answers.length
      : 0;

    this.lastScore = correct;

    if (!this.recorded) {
      Store.recordQuiz({
        level: this.levelId,
        mode: this.mode,
        startedAt: this.sessionStartedISO,
        endedAt: new Date().toISOString(),
        durationMs: Math.round(duration),
        total: total,
        correct: correct,
        wrong: wrong,
        dontKnow: dontKnow,
        answers: this.answers
      });
      this.recorded = true;
    }

    this.weakWords = this.collectWeakWords();
    this.renderResult({
      total: total,
      correct: correct,
      wrong: wrong,
      dontKnow: dontKnow,
      accuracy: total ? Math.round((correct / total) * 100) : 0,
      average: average
    });
  };

  Quiz.prototype.collectWeakWords = function () {
    var seen = Object.create(null);
    var words = [];
    var map = this.words.reduce(function (result, word) {
      result[word.id] = word;
      return result;
    }, Object.create(null));

    this.answers.forEach(function (answer) {
      if (answer.isCorrect || seen[answer.wordId]) return;
      seen[answer.wordId] = true;
      var word = map[answer.wordId];
      if (word) words.push(word);
    });

    return words;
  };

  Quiz.prototype.renderResult = function (summary) {
    var weak = this.weakWords;
    var grade;
    if (summary.accuracy >= 90) {
      grade = '群島為你發光。';
    } else if (summary.accuracy >= 70) {
      grade = '節奏很穩，再補幾個洞。';
    } else if (summary.accuracy >= 50) {
      grade = '已看見輪廓，弱點正在成形。';
    } else {
      grade = '先抓直覺，再回頭補細節。';
    }

    var chips = weak.map(function (word) {
      return '<span class="weak-chip">' + U.escapeHTML(word.word) + '<small>' + U.escapeHTML(word.meaning) + '</small></span>';
    }).join('');

    var modeBadge = this.mode === 'retry' ? 'RETRY' : (this.mode === 'review' ? 'DAILY REVIEW' : 'QUICK CHECK');
    var completionCopy = this.mode === 'retry'
      ? summary.total + ' 題錯題複測完成。這次的答錯與逾時已重新整理，並同步到 localStorage。'
      : this.mode === 'review'
        ? summary.total + ' 題複習完成。到期的單字已重新排入間隔複習，答錯的會留在錯字本。'
        : summary.total + ' 題快測完成。答錯與逾時的單字已存入待加強清單，並同步到 localStorage。';

    var actions = [
      weak.length ? '<button class="solid-btn" type="button" data-action="teach">針對不會的單字教學</button>' : '',
      weak.length ? '<button class="ghost-btn" type="button" data-action="retry-wrong">錯題重新測驗（' + weak.length + ' 題）</button>' : '',
      '<button class="ghost-btn" type="button" data-action="retry-all">重新測驗 ' + CONFIG.quiz.questionCount + ' 題</button>',
      '<button class="ghost-btn" type="button" data-action="library">前往完整版單字庫</button>'
    ].filter(Boolean).join('');

    this.root.innerHTML = [
      '<div class="quiz-shell">',
      '  <div class="quiz-result">',
      '    <div class="quiz-result-head">',
      '      <div class="result-score"><strong>' + summary.correct + '<em>/' + summary.total + '</em></strong><span>SCORE</span></div>',
      '      <div class="result-copy">',
      '        <span class="quiz-badge">' + U.escapeHTML(this.level.label) + ' · ' + modeBadge + '</span>',
      '        <h2>' + U.escapeHTML(grade.split('，')[0]) + '<em>' + U.escapeHTML(grade.indexOf('，') !== -1 ? '，' + grade.split('，').slice(1).join('，') : '') + '</em></h2>',
      '        <p>' + U.escapeHTML(completionCopy) + '</p>',
      '      </div>',
      '    </div>',
      '    <div class="result-metrics">',
      '      <div class="result-metric is-good"><span>正確</span><strong>' + summary.correct + '</strong></div>',
      '      <div class="result-metric is-bad"><span>答錯</span><strong>' + summary.wrong + '</strong></div>',
      '      <div class="result-metric is-bad"><span>逾時／跳過</span><strong>' + summary.dontKnow + '</strong></div>',
      '      <div class="result-metric"><span>平均作答</span><strong>' + U.formatDuration(summary.average) + '</strong></div>',
      '    </div>',
      weak.length
        ? '<div class="result-weak"><div class="result-weak-head"><strong>待加強 · ' + weak.length + ' 個單字</strong><span>答錯或逾時</span></div><div class="weak-chips">' + chips + '</div></div>'
        : '<div class="result-empty">全部答對，這個 Level 的待加強清單目前是空的。可以切換到單字庫複習，或再測一次維持手感。</div>',
      '    <div class="result-actions">' + actions + '</div>',
      '  </div>',
      '</div>'
    ].join('\n');

    var self = this;
    var teach = this.root.querySelector('[data-action="teach"]');
    if (teach) teach.addEventListener('click', function () {
      self.reviewWords = weak.slice();
      self.reviewIndex = 0;
      self.reviewStatuses = {};
      self.reviewOrigin = 'result';
      self.currentHint = null;
      self.view = 'review';
      self.renderReview();
    });

    var retryWrong = this.root.querySelector('[data-action="retry-wrong"]');
    if (retryWrong) retryWrong.addEventListener('click', function () {
      self.start('retry', weak);
    });

    var retryAll = this.root.querySelector('[data-action="retry-all"]');
    if (retryAll) retryAll.addEventListener('click', function () {
      self.start('quick', null);
    });

    var library = this.root.querySelector('[data-action="library"]');
    if (library) library.addEventListener('click', function () {
      if (self.opts.onSwitchTab) self.opts.onSwitchTab('library');
    });

    if (this.opts.onQuizComplete) {
      this.opts.onQuizComplete({
        level: this.levelId,
        mode: this.mode,
        correct: summary.correct,
        total: summary.total
      });
    }
  };

  Quiz.prototype.renderReview = function () {
    if (!this.reviewWords.length) {
      this.showResultFromReview();
      return;
    }
    this.reviewIndex = U.clamp(this.reviewIndex, 0, this.reviewWords.length - 1);
    this.view = 'review';
    var word = this.reviewWords[this.reviewIndex];
    var stat = Store.getWordStat(word.id);
    var isMastered = this.reviewStatuses[word.id] === 'mastered' || stat.status === 'mastered';
    var hintHTML = '';
    if (this.hintLoading) {
      hintHTML = '<div class="ai-hint"><div class="ai-hint-label">LOCAL MEMORY HINT</div><p>正在整理記憶提示…</p></div>';
    } else if (this.currentHint) {
      hintHTML = [
        '<div class="ai-hint">',
        '  <div class="ai-hint-label">LOCAL MEMORY HINT</div>',
        '  <p>' + U.escapeHTML(this.currentHint.text) + '</p>',
        '  <small>Phase 1 本地模板 · Phase 2 將替換為瀏覽器端 AI</small>',
        '</div>'
      ].join('');
    }

    var progress = this.reviewWords.map(function (item, index) {
      return '<span class="' + (index <= this.reviewIndex ? 'is-done' : '') + '"></span>';
    }, this).join('');
    var closeLabel = this.reviewOrigin === 'result' ? '回到結算' : '回到快測';

    this.root.innerHTML = [
      '<div class="quiz-shell">',
      '  <div class="quiz-review">',
      '    <div class="review-head">',
      '      <div class="review-head-copy"><span>WEAK-WORD LAB</span><h2>把不會的，拆開來看</h2></div>',
      '      <button class="review-close" type="button" data-action="close">' + closeLabel + '</button>',
      '    </div>',
      '    <div class="review-card">',
      '      <div class="review-card-top">',
      '        <div><div class="review-word">' + U.escapeHTML(word.word) + '</div><div class="review-phonetic">' + U.escapeHTML(word.phonetic || '—') + '</div></div>',
      '        <button class="speak-btn" type="button" data-action="speak" aria-label="播放發音">◖ 發音</button>',
      '      </div>',
      '      <div class="review-meaning"><span class="pos-tag">' + U.escapeHTML(word.pos || '—') + '</span><strong>' + U.escapeHTML(word.meaning) + '</strong></div>',
      '      <div class="review-example">' + U.escapeHTML(word.example || '此單字尚無例句。') + '</div>',
      hintHTML,
      '      <div class="review-actions">',
      '        <button class="ghost-btn" type="button" data-action="hint">' + (this.currentHint ? '重新產生提示' : '記憶提示') + '</button>',
      '        <button class="' + (isMastered ? 'ghost-btn is-on' : 'solid-btn') + '" type="button" data-action="mastered">' + (isMastered ? '已熟悉 ✓' : '標記已熟悉') + '</button>',
      '        <div class="review-nav">',
      '          <button type="button" data-action="prev" aria-label="上一個" ' + (this.reviewIndex === 0 ? 'disabled' : '') + '>←</button>',
      '          <span class="review-index">' + (this.reviewIndex + 1) + ' / ' + this.reviewWords.length + '</span>',
      '          <button type="button" data-action="next" aria-label="下一個" ' + (this.reviewIndex >= this.reviewWords.length - 1 ? 'disabled' : '') + '>→</button>',
      '        </div>',
      '      </div>',
      '      <div class="review-progress">' + progress + '</div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');

    var self = this;
    var speak = this.root.querySelector('[data-action="speak"]');
    if (speak) speak.addEventListener('click', function () {
      var ok = U.speak(word.word, 'en-US');
      if (!ok && window.CEEC.Toast) {
        window.CEEC.Toast.show('此瀏覽器未提供語音合成功能。', { type: 'warn', duration: 2400 });
      } else {
        speak.classList.add('is-speaking');
        setTimeout(function () { speak.classList.remove('is-speaking'); }, 1100);
      }
    });

    var hint = this.root.querySelector('[data-action="hint"]');
    if (hint) hint.addEventListener('click', function () {
      self.requestHint(word);
    });

    var mastered = this.root.querySelector('[data-action="mastered"]');
    if (mastered) mastered.addEventListener('click', function () {
      if (isMastered) return;
      Store.markMastered(word.id);
      self.reviewStatuses[word.id] = 'mastered';
      if (window.CEEC.Toast) {
        window.CEEC.Toast.show('「' + word.word + '」已標記為熟悉。', { type: 'success', duration: 2200 });
      }
      self.renderReview();
    });

    var prev = this.root.querySelector('[data-action="prev"]');
    if (prev) prev.addEventListener('click', function () {
      if (self.reviewIndex <= 0) return;
      self.reviewIndex -= 1;
      self.currentHint = null;
      self.renderReview();
    });

    var next = this.root.querySelector('[data-action="next"]');
    if (next) next.addEventListener('click', function () {
      if (self.reviewIndex >= self.reviewWords.length - 1) return;
      self.reviewIndex += 1;
      self.currentHint = null;
      self.renderReview();
    });

    var close = this.root.querySelector('[data-action="close"]');
    if (close) close.addEventListener('click', function () {
      if (self.reviewOrigin === 'result') {
        self.showResultFromReview();
      } else {
        self.showIntro();
      }
    });

    var first = this.root.querySelector('[data-action="hint"]');
    if (first) first.focus({ preventScroll: true });
  };

  Quiz.prototype.requestHint = function (word) {
    var self = this;
    if (this.hintLoading) return;
    this.hintLoading = true;
    this.currentHint = null;
    this.renderReview();

    Assistant.requestHint(word).then(function (hint) {
      self.hintLoading = false;
      self.currentHint = hint;
      self.renderReview();
    }).catch(function (error) {
      self.hintLoading = false;
      if (window.CEEC.Toast) {
        window.CEEC.Toast.show(error.message || '無法產生提示。', { type: 'error', duration: 3000 });
      }
      self.renderReview();
    });
  };

  Quiz.prototype.showResultFromReview = function () {
    var total = this.questions.length;
    var correct = this.answers.filter(function (answer) { return answer.isCorrect; }).length;
    var wrong = this.answers.filter(function (answer) { return !answer.isCorrect && !answer.timedOut; }).length;
    var dontKnow = this.answers.filter(function (answer) { return answer.timedOut; }).length;
    var average = this.answers.length
      ? this.answers.reduce(function (sum, answer) { return sum + answer.timeMs; }, 0) / this.answers.length
      : 0;
    this.weakWords = this.collectWeakWords();
    this.view = 'result';
    this.renderResult({
      total: total,
      correct: correct,
      wrong: wrong,
      dontKnow: dontKnow,
      accuracy: total ? Math.round((correct / total) * 100) : 0,
      average: average
    });
  };

  Quiz.prototype.openWeakReview = function () {
    if (!this.levelId) return false;
    var weak = Store.getWeakWords(this.levelId, this.words);
    if (!weak.length) {
      if (window.CEEC.Toast) {
        window.CEEC.Toast.show('這個 Level 目前沒有待加強單字，先跑一次快測吧。', {
          type: 'info',
          duration: 2800
        });
      }
      return false;
    }

    this.stopTimer();
    clearTimeout(this.nextTimeout);
    this.nextTimeout = null;
    this.locked = true;
    this.reviewWords = weak.map(function (item) { return item.word; });
    this.reviewIndex = 0;
    this.reviewStatuses = {};
    this.reviewOrigin = 'intro';
    this.currentHint = null;
    this.hintLoading = false;
    this.view = 'review';
    this.renderReview();
    return true;
  };

  Quiz.prototype.setActive = function (active) {
    this.active = !!active;
    if (this.view === 'play') {
      if (this.active && !document.hidden) {
        if (this.pendingNext) {
          this.pendingNext = false;
          this.index += 1;
          this.renderQuestion();
        } else if (this.timerPaused && !this.locked) {
          this.startTimer();
        }
      } else {
        this.pauseTimer();
      }
    }
  };

  Quiz.prototype.handleVisibility = function () {
    if (this.view !== 'play') return;
    if (document.hidden) {
      this.pauseTimer();
    } else if (this.active && this.timerPaused && !this.locked) {
      this.startTimer();
    }
  };

  Quiz.prototype.handleKeydown = function (event) {
    if (document.querySelector('dialog[open]')) return;
    var tag = event.target && event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (this.view !== 'play' || this.locked || !this.active) return;

    if (event.key >= '1' && event.key <= '4') {
      var index = Number(event.key) - 1;
      var options = U.$$('.quiz-option', this.root);
      if (options[index] && !options[index].disabled) {
        event.preventDefault();
        this.answer(index);
      }
    } else if (event.key === ' ') {
      event.preventDefault();
      this.skip();
    }
  };

  Quiz.prototype.refresh = function () {
    if (this.view === 'intro') {
      var weak = Store.getLevelStats(this.levelId, this.words).weak;
      var chip = this.root.querySelector('.quiz-rules .rule-chip:last-child');
      if (chip) chip.innerHTML = '<b>' + weak + '</b> 個待加強';
    }
  };

  Quiz.prototype.destroy = function () {
    this.stopTimer();
    clearTimeout(this.nextTimeout);
    document.removeEventListener('keydown', this._keyHandler);
    document.removeEventListener('visibilitychange', this._visibilityHandler);
  };

  window.CEEC.Quiz = Quiz;
}());
