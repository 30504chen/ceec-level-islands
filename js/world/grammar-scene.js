/* ==========================================================================
   Grammar Tense Archipelago: Pinpoint Particle Islands (現在式 / 過去式 / 未來式)
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var CONFIG = window.CEEC.CONFIG;

  var EXAMPLES_PER_PAGE = 4;
  var EXERCISES_PER_PAGE = 4;

  function normalizeAnswer(text) {
    return String(text || '')
      .replace(/[’‘]/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function splitAnswers(raw) {
    return String(raw || '').split('|').map(normalizeAnswer).filter(Boolean);
  }

  function shortAspectName(era, aspect) {
    var name = aspect.name || '';
    var prefix = (era.name || '').replace(/式$/, '');
    if (prefix && name.indexOf(prefix) === 0) name = name.slice(prefix.length);
    return name || aspect.name;
  }

  function shortAspectEn(era, aspect) {
    var en = aspect.en || '';
    if (era.en && en.toLowerCase().indexOf(era.en.toLowerCase()) === 0) en = en.slice(era.en.length);
    return en.trim() || aspect.en;
  }

  function GrammarScene(options) {
    this.opts = options || {};
    this.root = document.getElementById('grammar-screen');
    this.canvas = document.getElementById('grammar-canvas');
    this.labelsRoot = document.getElementById('grammar-labels');
    this.dock = document.getElementById('grammar-dock');
    this.drawer = document.getElementById('tense-drawer');
    this.tenses = CONFIG.grammarTenseIslands || [];
    this.islands = [];
    this.pickables = [];
    this.active = false;
    this.rafId = null;
    this.clock = null;
    this.coords = { theta: 0.06, phi: 1.05, radius: 24.5 };
    this.desired = { theta: 0.06, phi: 1.05, radius: 24.5 };
    this.target = new THREE.Vector3(0, 1.0, 0);
    this.dragging = false;
    this.dragDist = 0;
    this.lastX = 0;
    this.lastY = 0;
    this.hoveredId = null;
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this._bound = {};
    this.currentEraId = null;
    this.currentAspectIndex = 0;
    this.aspectState = Object.create(null);
  }




  function seededRand(seed) {
    var s = (seed * 9301 + 49297) % 233280;
    return function () {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
  }

  // Pure faceted low-poly Three.js floating island (flatShading meshes, no point clouds)
  function buildPolyIsland(group, opts) {
    var radius = opts.radius || 3.1;
    var depth = opts.depth || 2.1;
    var seed = opts.seed || 1;
    var rand = seededRand(seed);

    var cTurf = new THREE.Color(opts.deckColor || '#7ea898');
    var cTurfHi = cTurf.clone().lerp(new THREE.Color('#fbf5eb'), 0.25);
    var cSand = new THREE.Color('#e4bf76');
    var cRock = new THREE.Color('#b68963');
    var cRockDk = new THREE.Color('#8a6346');

    var matTurf = new THREE.MeshStandardMaterial({ color: cTurf, roughness: 0.78, metalness: 0.04, flatShading: true });
    var matTurfHi = new THREE.MeshStandardMaterial({ color: cTurfHi, roughness: 0.72, metalness: 0.04, flatShading: true });
    var matSand = new THREE.MeshStandardMaterial({ color: cSand, roughness: 0.82, metalness: 0.03, flatShading: true });
    var matRock = new THREE.MeshStandardMaterial({ color: cRock, roughness: 0.9, metalness: 0.05, flatShading: true });
    var matRockDk = new THREE.MeshStandardMaterial({ color: cRockDk, roughness: 0.92, metalness: 0.06, flatShading: true });

    // 1. Faceted sandy shore base disk
    var shoreGeo = new THREE.CylinderGeometry(radius * 0.98, radius * 0.88, 0.24, 9);
    var shoreMesh = new THREE.Mesh(shoreGeo, matSand);
    shoreMesh.position.y = 0.06;
    group.add(shoreMesh);

    // 2. Faceted grass plateau
    var turfGeo = new THREE.CylinderGeometry(radius * 0.86, radius * 0.95, 0.22, 9);
    var turfMesh = new THREE.Mesh(turfGeo, matTurf);
    turfMesh.position.y = 0.24;
    group.add(turfMesh);

    // 3. Stepped lower poly rock tiers tapering into an inverted faceted cone
    var tiers = 4;
    for (var t = 0; t < tiers; t++) {
      var frac0 = t / tiers;
      var frac1 = (t + 1) / tiers;
      var rTop = radius * 0.88 * (1 - frac0 * 0.72);
      var rBot = radius * 0.88 * (1 - frac1 * 0.48);
      var hTier = depth / tiers;
      var yMid = -frac0 * depth - hTier * 0.5;
      var segs = Math.max(6, 9 - t);
      var tierGeo = new THREE.CylinderGeometry(rTop, rBot, hTier * 1.04, segs);
      var posAttr = tierGeo.attributes.position;
      for (var i = 0; i < posAttr.count; i++) {
        var vx = posAttr.getX(i);
        var vz = posAttr.getZ(i);
        var jitter = 0.86 + 0.28 * rand();
        posAttr.setX(i, vx * jitter);
        posAttr.setZ(i, vz * jitter);
      }
      tierGeo.computeVertexNormals();
      var tierMesh = new THREE.Mesh(tierGeo, t >= 2 ? matRockDk : matRock);
      tierMesh.position.y = yMid;
      group.add(tierMesh);
    }

    // Inverted faceted tip at the bottom
    var tipGeo = new THREE.ConeGeometry(radius * 0.22, depth * 0.45, 6);
    tipGeo.rotateX(Math.PI);
    var tipMesh = new THREE.Mesh(tipGeo, matRockDk);
    tipMesh.position.y = -depth - depth * 0.2;
    group.add(tipMesh);

    // 4. Low-poly trees & stepping stones on the plateau
    var treeCount = opts.treeCount !== undefined ? opts.treeCount : 3;
    var trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.88, flatShading: true });
    for (var k = 0; k < treeCount; k++) {
      var ang = (k / treeCount) * Math.PI * 2 + seed * 0.7;
      var dist = radius * (0.28 + 0.34 * rand());
      var tx = Math.cos(ang) * dist;
      var tz = Math.sin(ang) * dist;
      var hScale = 0.78 + 0.45 * rand();

      var trunk = new THREE.Mesh(new THREE.BoxGeometry(0.16 * hScale, 0.55 * hScale, 0.16 * hScale), trunkMat);
      trunk.position.set(tx, 0.35 + 0.27 * hScale, tz);
      group.add(trunk);

      var crown1 = new THREE.Mesh(new THREE.ConeGeometry(0.46 * hScale, 0.72 * hScale, 5), matTurfHi);
      crown1.position.set(tx, 0.35 + 0.78 * hScale, tz);
      crown1.rotation.y = rand() * Math.PI;
      group.add(crown1);

      var crown2 = new THREE.Mesh(new THREE.ConeGeometry(0.32 * hScale, 0.55 * hScale, 5), matTurf);
      crown2.position.set(tx, 0.35 + 1.18 * hScale, tz);
      crown2.rotation.y = rand() * Math.PI;
      group.add(crown2);
    }

    // Small poly rocks / pebbles
    for (var p = 0; p < 4; p++) {
      var pang = rand() * Math.PI * 2;
      var pdist = radius * (0.45 + 0.32 * rand());
      var pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16 + 0.1 * rand(), 0), matRock);
      pebble.position.set(Math.cos(pang) * pdist, 0.38, Math.sin(pang) * pdist);
      pebble.rotation.set(rand(), rand(), rand());
      group.add(pebble);
    }

    return group;
  }

  GrammarScene.prototype.init = function () {
    if (!this.canvas || !window.THREE) return this;
    var w = window.innerWidth;
    var h = window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.outputEncoding = THREE.sRGBEncoding;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 160);
    this.scene.add(new THREE.AmbientLight(0xfff5e8, 0.65));
    this.scene.add(new THREE.HemisphereLight(0xfff8ee, 0x6d5846, 0.55));
    var glight = new THREE.DirectionalLight(0xffe4c4, 0.72);
    glight.position.set(12, 22, 16);
    this.scene.add(glight);

    this.buildTenseIslands();
    this.buildDock();
    this.bindEvents();
    this.bindDrawer();
    return this;
  };

  GrammarScene.prototype.buildTenseIslands = function () {
    var self = this;
    if (this.labelsRoot) this.labelsRoot.innerHTML = '';
    this.islands = [];
    this.pickables = [];

    this.tenses.forEach(function (cfg, idx) {
      var group = new THREE.Group();
      group.position.set(cfg.position.x, cfg.position.y, cfg.position.z);

      var hitMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 2.0, 3.4, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.userData.tenseId = cfg.id;
      group.add(hitMesh);
      self.pickables.push(hitMesh);

      buildPolyIsland(group, { radius: 2.95, depth: 1.95, seed: idx + 31, deckColor: cfg.color, treeCount: 3 });
      var prop = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.52, 0),
        new THREE.MeshStandardMaterial({ color: new THREE.Color('#e4bf76'), roughness: 0.45, flatShading: true })
      );
      prop.position.set(0, 2.15, 0);
      group.add(prop);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'world-label';
      btn.style.setProperty('--level-color', cfg.color);
      btn.innerHTML =
        '<span class="label-top"><b>' + U.escapeHTML(cfg.code) + '</b><em>文法島</em></span>' +
        '<strong>' + U.escapeHTML(cfg.name) + '</strong>' +
        '<span class="label-bar"><i style="width:100%"></i></span>' +
        '<span class="label-status">點擊查看句型與演練 →</span>';
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        self.openTensePanel(cfg.id);
      });
      if (self.labelsRoot) self.labelsRoot.appendChild(btn);

      self.scene.add(group);
      self.islands.push({
        cfg: cfg,
        group: group,
        baseY: cfg.position.y,
        phase: idx * 1.1,
        prop: prop,
        label: btn
      });
    });
  };

  GrammarScene.prototype.buildDock = function () {
    var self = this;
    if (!this.dock) return;
    this.dock.innerHTML = '';
    this.tenses.forEach(function (cfg) {
      var btn = U.el('button', 'level-pill');
      btn.type = 'button';
      btn.style.setProperty('--level-color', cfg.color);
      btn.appendChild(U.el('span', 'level-pill-num', cfg.numeral));
      var copy = U.el('span', 'level-pill-copy');
      copy.appendChild(U.el('strong', '', cfg.name));
      copy.appendChild(U.el('small', '', cfg.en));
      btn.appendChild(copy);
      btn.addEventListener('click', function () {
        self.openTensePanel(cfg.id);
      });
      self.dock.appendChild(btn);
    });
  };

  GrammarScene.prototype.openTensePanel = function (tenseId) {
    var cfg = this.tenses.filter(function (t) { return t.id === tenseId; })[0] || this.tenses[0];
    if (!cfg || !this.drawer) return;

    var content = window.CEEC.GRAMMAR_CONTENT;
    var era = content && content.eras ? content.eras[tenseId] : null;
    if (!era || !era.aspects || !era.aspects.length) {
      this.openLegacyPanel(cfg);
      return;
    }

    this.currentEraId = tenseId;
    this.currentAspectIndex = 0;

    var tabs = era.aspects.map(function (aspect, index) {
      var active = index === 0;
      return '<button type="button" class="tense-aspect-tab' + (active ? ' is-active' : '') + '" role="tab" aria-selected="' + active + '" data-aspect-index="' + index + '">' +
        '<span>' + U.escapeHTML(shortAspectName(era, aspect)) + '</span>' +
        '<small>' + U.escapeHTML(shortAspectEn(era, aspect)) + '</small>' +
        '</button>';
    }).join('');

    this.drawer.innerHTML = [
      '<div class="tense-drawer-head">',
      '  <div class="tense-drawer-title">',
      '    <span class="tense-drawer-kicker">' + U.escapeHTML(cfg.code) + ' · ' + U.escapeHTML(era.name) + '</span>',
      '    <h2>' + U.escapeHTML(cfg.name) + '</h2>',
      '  </div>',
      '  <button type="button" class="icon-btn" id="btn-close-tense-drawer" aria-label="關閉">✕</button>',
      '</div>',
      '<div class="tense-aspect-tabs" role="tablist" aria-label="' + U.escapeHTML(era.name) + '四種時態">' + tabs + '</div>',
      '<div class="tense-aspect-body" id="tense-aspect-body"></div>'
    ].join('');

    this.drawer.hidden = false;
    this.drawer.scrollTop = 0;
    this.renderAspect();
  };

  GrammarScene.prototype.currentEra = function () {
    var content = window.CEEC.GRAMMAR_CONTENT;
    return content && content.eras ? content.eras[this.currentEraId] : null;
  };

  GrammarScene.prototype.currentAspect = function () {
    var era = this.currentEra();
    return era && era.aspects ? era.aspects[this.currentAspectIndex] : null;
  };

  GrammarScene.prototype.getAspectState = function (aspectId) {
    if (!this.aspectState[aspectId]) {
      this.aspectState[aspectId] = {
        examplePage: 0,
        exercisePage: 0,
        fields: {},
        solved: {}
      };
    }
    return this.aspectState[aspectId];
  };

  GrammarScene.prototype.selectAspect = function (index) {
    var era = this.currentEra();
    if (!era || !era.aspects[index]) return;
    this.currentAspectIndex = index;
    U.$$('.tense-aspect-tab', this.drawer).forEach(function (tab) {
      var active = Number(tab.dataset.aspectIndex) === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    this.renderAspect();
  };

  GrammarScene.prototype.renderAspect = function () {
    var aspect = this.currentAspect();
    var body = document.getElementById('tense-aspect-body');
    if (!aspect || !body) return;

    var points = (aspect.points || []).map(function (point) {
      return '<li>' + U.escapeHTML(point) + '</li>';
    }).join('');

    body.innerHTML = [
      '<header class="tense-panel-head">',
      '  <span class="tense-tag">' + U.escapeHTML(aspect.tag) + '</span>',
      '  <h3>' + U.escapeHTML(aspect.name) + ' <span class="tense-en">' + U.escapeHTML(aspect.en) + '</span></h3>',
      '</header>',
      '<div class="tense-formula-box"><strong>核心句型公式</strong><span class="formula">' + U.escapeHTML(aspect.formula) + '</span></div>',
      aspect.summary ? '<p class="tense-summary">' + U.escapeHTML(aspect.summary) + '</p>' : '',
      points ? '<ul class="tense-points">' + points + '</ul>' : '',
      aspect.signals ? '<p class="tense-signals">' + U.escapeHTML(aspect.signals) + '</p>' : '',

      '<div class="tense-section-head">',
      '  <h4>例句</h4>',
      '  <div class="tense-pager">',
      '    <button type="button" class="tense-pager-btn" data-page-action="example-prev" aria-label="上一頁例句">←</button>',
      '    <span class="tense-pager-label" id="tense-example-page-label">1 / 1</span>',
      '    <button type="button" class="tense-pager-btn" data-page-action="example-next" aria-label="下一頁例句">→</button>',
      '  </div>',
      '</div>',
      '<div class="tense-example-list" id="tense-example-list"></div>',

      '<div class="tense-section-head">',
      '  <h4>填空練習</h4>',
      '  <div class="tense-pager">',
      '    <button type="button" class="tense-pager-btn" data-page-action="exercise-prev" aria-label="上一頁填空">←</button>',
      '    <span class="tense-pager-label" id="tense-exercise-page-label">1 / 1</span>',
      '    <button type="button" class="tense-pager-btn" data-page-action="exercise-next" aria-label="下一頁填空">→</button>',
      '    <span class="tense-score" id="tense-score">0 / 0</span>',
      '    <button type="button" class="tense-pager-btn tense-reset-btn" data-page-action="exercise-reset">重設</button>',
      '  </div>',
      '</div>',
      '<ol class="tense-exercise-list" id="tense-exercise-list"></ol>'
    ].join('');

    this.renderExamples();
    this.renderExercises();
  };

  GrammarScene.prototype.pageCount = function (total, perPage) {
    return Math.max(1, Math.ceil(total / perPage));
  };

  GrammarScene.prototype.syncPagerButton = function (action, disabled) {
    if (!this.drawer) return;
    var button = this.drawer.querySelector('[data-page-action="' + action + '"]');
    if (button) button.disabled = !!disabled;
  };

  GrammarScene.prototype.renderExamples = function () {
    var aspect = this.currentAspect();
    var list = document.getElementById('tense-example-list');
    if (!aspect || !list) return;
    var state = this.getAspectState(aspect.id);
    var total = (aspect.examples || []).length;
    var pages = this.pageCount(total, EXAMPLES_PER_PAGE);
    state.examplePage = Math.min(Math.max(state.examplePage, 0), pages - 1);
    var start = state.examplePage * EXAMPLES_PER_PAGE;

    list.innerHTML = (aspect.examples || []).slice(start, start + EXAMPLES_PER_PAGE).map(function (example) {
      return '<div class="tense-example-card"><div class="en">' + U.escapeHTML(example.en) + '</div><div class="zh">' + U.escapeHTML(example.zh) + '</div></div>';
    }).join('');

    var label = document.getElementById('tense-example-page-label');
    if (label) label.textContent = (state.examplePage + 1) + ' / ' + pages;
    this.syncPagerButton('example-prev', state.examplePage === 0);
    this.syncPagerButton('example-next', state.examplePage >= pages - 1);
  };

  GrammarScene.prototype.renderExercises = function () {
    var aspect = this.currentAspect();
    var list = document.getElementById('tense-exercise-list');
    if (!aspect || !list) return;
    var state = this.getAspectState(aspect.id);
    var total = (aspect.exercises || []).length;
    var pages = this.pageCount(total, EXERCISES_PER_PAGE);
    state.exercisePage = Math.min(Math.max(state.exercisePage, 0), pages - 1);
    var start = state.exercisePage * EXERCISES_PER_PAGE;
    list.style.counterReset = 'tq ' + start;

    list.innerHTML = (aspect.exercises || []).slice(start, start + EXERCISES_PER_PAGE).map(function (exercise, offset) {
      var index = start + offset;
      var blankCount = exercise.parts.filter(function (part) { return part.answers; }).length;
      if (!state.fields[index] || state.fields[index].length !== blankCount) {
        state.fields[index] = Array.apply(null, Array(blankCount)).map(function () {
          return { value: '', status: '' };
        });
      }
      var fields = state.fields[index];
      var blankIndex = 0;
      var sentence = exercise.parts.map(function (part) {
        if (part.answers) {
          var field = fields[blankIndex] || { value: '', status: '' };
          var attrs = ' data-answers="' + U.escapeHTML(part.answers.join('|')) + '"' +
            ' data-exercise-index="' + index + '" data-blank-index="' + blankIndex + '"' +
            ' aria-label="答案"';
          if (field.value) attrs += ' value="' + U.escapeHTML(field.value) + '"';
          var cls = 'blank' + (field.status ? ' is-' + field.status : '');
          blankIndex += 1;
          return '<input class="' + cls + '"' + attrs + ' />';
        }
        return U.escapeHTML(part.text || '');
      }).join('');

      var feedback = '';
      var feedbackType = '';
      if (state.solved[index]) {
        feedback = '答對了！';
        feedbackType = ' is-ok';
      } else if (fields.some(function (field) { return field.status === 'wrong'; })) {
        feedback = '再看一次，注意時態與主詞一致。';
        feedbackType = ' is-bad';
      } else if (fields.some(function (field) { return field.status === 'shown'; })) {
        feedback = '已顯示答案。';
        feedbackType = ' is-shown';
      }

      return [
        '<li class="tense-exercise' + (state.solved[index] ? ' is-solved' : '') + '" data-exercise-index="' + index + '">',
        '  <p class="tense-q">' + sentence + '</p>',
        '  <div class="tense-q-actions">',
        '    <button type="button" class="tense-mini-btn" data-q-action="check">檢查</button>',
        '    <button type="button" class="tense-mini-btn is-ghost" data-q-action="show">看答案</button>',
        '    <span class="tense-q-feedback' + feedbackType + '" aria-live="polite">' + feedback + '</span>',
        '  </div>',
        '</li>'
      ].join('');
    }).join('');

    var label = document.getElementById('tense-exercise-page-label');
    if (label) label.textContent = (state.exercisePage + 1) + ' / ' + pages;
    this.syncPagerButton('exercise-prev', state.exercisePage === 0);
    this.syncPagerButton('exercise-next', state.exercisePage >= pages - 1);
    this.updateExerciseScore();
  };

  GrammarScene.prototype.updateExerciseScore = function () {
    var aspect = this.currentAspect();
    var badge = document.getElementById('tense-score');
    if (!aspect || !badge) return;
    var state = this.getAspectState(aspect.id);
    var solved = Object.keys(state.solved).filter(function (key) { return state.solved[key]; }).length;
    badge.textContent = solved + ' / ' + (aspect.exercises || []).length;
  };

  GrammarScene.prototype.handlePageAction = function (action) {
    var aspect = this.currentAspect();
    if (!aspect) return;
    var state = this.getAspectState(aspect.id);
    if (action === 'example-prev') {
      state.examplePage -= 1;
      this.renderExamples();
    } else if (action === 'example-next') {
      state.examplePage += 1;
      this.renderExamples();
    } else if (action === 'exercise-prev') {
      state.exercisePage -= 1;
      this.renderExercises();
    } else if (action === 'exercise-next') {
      state.exercisePage += 1;
      this.renderExercises();
    } else if (action === 'exercise-reset') {
      state.fields = {};
      state.solved = {};
      state.exercisePage = 0;
      this.renderExercises();
    }
  };

  GrammarScene.prototype.handleExerciseAction = function (qEl, action) {
    var aspect = this.currentAspect();
    var index = Number(qEl.dataset.exerciseIndex);
    if (!aspect || !qEl) return;
    var state = this.getAspectState(aspect.id);
    var fields = state.fields[index] || [];
    var inputs = qEl.querySelectorAll('input.blank');

    if (action === 'check') {
      var allOk = inputs.length > 0;
      Array.prototype.forEach.call(inputs, function (input, i) {
        var expected = splitAnswers(input.dataset.answers);
        var actual = normalizeAnswer(input.value);
        var ok = !!actual && expected.indexOf(actual) !== -1;
        input.classList.toggle('is-correct', ok);
        input.classList.toggle('is-wrong', !ok);
        input.classList.remove('is-shown');
        fields[i] = { value: input.value, status: ok ? 'correct' : 'wrong' };
        if (!ok) allOk = false;
      });
      state.fields[index] = fields;
      if (allOk) state.solved[index] = true;
    } else if (action === 'show') {
      Array.prototype.forEach.call(inputs, function (input, i) {
        var answers = splitAnswers(input.dataset.answers);
        input.value = answers[0] || '';
        input.classList.remove('is-correct', 'is-wrong');
        input.classList.add('is-shown');
        fields[i] = { value: input.value, status: 'shown' };
      });
      state.fields[index] = fields;
    } else {
      return;
    }

    this.updateExerciseScore();
    qEl.classList.toggle('is-solved', !!state.solved[index]);
    var feedback = qEl.querySelector('.tense-q-feedback');
    if (!feedback) return;
    feedback.classList.remove('is-ok', 'is-bad', 'is-shown');
    if (state.solved[index]) {
      feedback.textContent = '答對了！';
      feedback.classList.add('is-ok');
    } else if (fields.some(function (field) { return field.status === 'wrong'; })) {
      feedback.textContent = '再看一次，注意時態與主詞一致。';
      feedback.classList.add('is-bad');
    } else {
      feedback.textContent = '已顯示答案。';
      feedback.classList.add('is-shown');
    }
  };

  GrammarScene.prototype.handleExerciseInput = function (input) {
    var aspect = this.currentAspect();
    if (!aspect) return;
    var index = Number(input.dataset.exerciseIndex);
    var blankIndex = Number(input.dataset.blankIndex);
    var state = this.getAspectState(aspect.id);
    var fields = state.fields[index];
    if (!fields || !fields[blankIndex]) return;
    fields[blankIndex].value = input.value;
    if (fields[blankIndex].status) {
      fields[blankIndex].status = '';
      input.classList.remove('is-correct', 'is-wrong', 'is-shown');
    }
    if (state.solved[index]) {
      delete state.solved[index];
      var qEl = input.closest('.tense-exercise');
      if (qEl) {
        qEl.classList.remove('is-solved');
        var feedback = qEl.querySelector('.tense-q-feedback');
        if (feedback) {
          feedback.textContent = '';
          feedback.classList.remove('is-ok', 'is-bad', 'is-shown');
        }
      }
      this.updateExerciseScore();
    }
  };

  GrammarScene.prototype.bindDrawer = function () {
    var self = this;
    if (!this.drawer || this._bound.drawerClick) return;

    this._bound.drawerClick = function (event) {
      if (event.target.closest('#btn-close-tense-drawer')) {
        self.drawer.hidden = true;
        return;
      }
      var tab = event.target.closest('.tense-aspect-tab');
      if (tab) {
        self.selectAspect(Number(tab.dataset.aspectIndex));
        return;
      }
      var pageBtn = event.target.closest('[data-page-action]');
      if (pageBtn) {
        if (!pageBtn.disabled) self.handlePageAction(pageBtn.dataset.pageAction);
        return;
      }
      var qBtn = event.target.closest('[data-q-action]');
      if (qBtn) {
        var qEl = qBtn.closest('.tense-exercise');
        if (qEl) self.handleExerciseAction(qEl, qBtn.dataset.qAction);
      }
    };
    this.drawer.addEventListener('click', this._bound.drawerClick);

    this._bound.drawerInput = function (event) {
      var input = event.target.closest('input.blank');
      if (input) self.handleExerciseInput(input);
    };
    this.drawer.addEventListener('input', this._bound.drawerInput);
  };

  GrammarScene.prototype.openLegacyPanel = function (cfg) {
    var exHtml = (cfg.examples || []).map(function (ex) {
      return [
        '<div class="tense-example-card">',
        '  <div class="en">' + U.escapeHTML(ex.en) + '</div>',
        '  <div class="zh">' + U.escapeHTML(ex.zh) + '</div>',
        '  <div class="note">' + U.escapeHTML(ex.note) + '</div>',
        '</div>'
      ].join('');
    }).join('');

    var drillHtml = '';
    if (cfg.drill) {
      var optsHtml = cfg.drill.options.map(function (opt) {
        return '<button type="button" class="tense-choice-btn" data-correct="' + (opt.correct ? '1' : '0') + '">' + U.escapeHTML(opt.text) + '</button>';
      }).join('');
      drillHtml = [
        '<div class="tense-practice-box">',
        '  <strong style="font-size:0.84rem;">大考句型小試煉</strong>',
        '  <p style="font-size:0.82rem;margin-top:6px;font-family:var(--serif);">' + U.escapeHTML(cfg.drill.prompt) + '</p>',
        '  <div class="tense-choices">' + optsHtml + '</div>',
        '  <p id="tense-drill-feedback" style="font-size:0.78rem;margin-top:8px;color:var(--kr-ink-soft);"></p>',
        '</div>'
      ].join('');
    }

    this.drawer.innerHTML = [
      '<div class="tense-drawer-head">',
      '  <div><span style="font-size:0.65rem;color:var(--kr-latte);font-weight:700;">' + U.escapeHTML(cfg.code) + '</span><h2>' + U.escapeHTML(cfg.name) + '</h2></div>',
      '  <button type="button" class="icon-btn" id="btn-close-tense-drawer" aria-label="關閉">✕</button>',
      '</div>',
      '<p style="font-size:0.8rem;color:var(--kr-ink-soft);margin-top:10px;">' + U.escapeHTML(cfg.summary) + '</p>',
      '<div class="tense-formula-box"><strong>核心句型公式</strong>' + U.escapeHTML(cfg.formula) + '</div>',
      '<div class="tense-example-list">' + exHtml + '</div>',
      drillHtml
    ].join('');

    this.drawer.hidden = false;

    var closeBtn = document.getElementById('btn-close-tense-drawer');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        this.drawer.hidden = true;
      }.bind(this));
    }

    var fb = document.getElementById('tense-drill-feedback');
    this.drawer.querySelectorAll('.tense-choice-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var isOk = btn.dataset.correct === '1';
        btn.classList.add(isOk ? 'is-right' : 'is-wrong');
        if (fb) {
          fb.textContent = isOk
            ? '答對了！這正是該時態在大考中最常見的考點。'
            : '再想一下時態與主詞一致規則，試試看另一個選項。';
        }
      });
    });
  };

  GrammarScene.prototype.pickAt = function (clientX, clientY) {
    if (!this.camera || !this.pickables.length) return null;
    var rect = this.canvas.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    var hits = this.raycaster.intersectObjects(this.pickables, false);
    return hits.length ? hits[0].object.userData.tenseId : null;
  };

  GrammarScene.prototype.bindEvents = function () {
    var self = this;
    var canvas = this.canvas;

    this._bound.pointerDown = function (e) {
      if (!self.active) return;
      self.dragging = true;
      self.dragDist = 0;
      self.lastX = e.clientX;
      self.lastY = e.clientY;
      canvas.classList.add('is-dragging');
    };

    this._bound.pointerMove = function (e) {
      if (!self.active) return;
      if (!self.dragging) {
        var hit = self.pickAt(e.clientX, e.clientY);
        self.hoveredId = hit;
        canvas.classList.toggle('is-hovering', !!hit);
        return;
      }
      var dx = e.clientX - self.lastX;
      var dy = e.clientY - self.lastY;
      self.lastX = e.clientX;
      self.lastY = e.clientY;
      self.dragDist += Math.abs(dx) + Math.abs(dy);
      self.desired.theta -= dx * 0.0055;
      self.desired.phi = U.clamp(self.desired.phi - dy * 0.0045, 0.55, 1.38);
    };

    this._bound.pointerUp = function (e) {
      if (!self.dragging) return;
      self.dragging = false;
      canvas.classList.remove('is-dragging');
      if (self.active && self.dragDist < 7) {
        var tenseId = self.pickAt(e.clientX, e.clientY);
        if (tenseId) self.openTensePanel(tenseId);
      }
    };

    this._bound.wheel = function (e) {
      if (!self.active) return;
      e.preventDefault();
      self.desired.radius = U.clamp(self.desired.radius + e.deltaY * 0.01, 14, 38);
    };

    this._bound.resize = function () {
      if (!self.renderer || !self.camera) return;
      self.camera.aspect = window.innerWidth / window.innerHeight;
      self.camera.updateProjectionMatrix();
      self.renderer.setSize(window.innerWidth, window.innerHeight, false);
    };

    canvas.addEventListener('pointerdown', this._bound.pointerDown);
    window.addEventListener('pointermove', this._bound.pointerMove);
    window.addEventListener('pointerup', this._bound.pointerUp);
    canvas.addEventListener('wheel', this._bound.wheel, { passive: false });
    window.addEventListener('resize', this._bound.resize);
  };

  GrammarScene.prototype.show = function () {
    if (this.root) {
      this.root.classList.remove('is-hidden');
      this.root.setAttribute('aria-hidden', 'false');
    }
    if (this.drawer) this.drawer.hidden = true;
    this.active = true;
    this.startLoop();
  };

  GrammarScene.prototype.hide = function () {
    if (this.root) {
      this.root.classList.add('is-hidden');
      this.root.setAttribute('aria-hidden', 'true');
    }
    if (this.drawer) this.drawer.hidden = true;
    this.active = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  };

  GrammarScene.prototype.startLoop = function () {
    if (this.rafId !== null) return;
    var self = this;
    this.clock = this.clock || new THREE.Clock();
    this.clock.getDelta();

    function tick() {
      if (!self.active) {
        self.rafId = null;
        return;
      }
      self.rafId = requestAnimationFrame(tick);
      var dt = Math.min(self.clock.getDelta(), 0.05);
      var t = self.clock.elapsedTime;

      var ease = Math.min(1, dt * 7.5);
      self.coords.theta += (self.desired.theta - self.coords.theta) * ease;
      self.coords.phi += (self.desired.phi - self.coords.phi) * ease;
      self.coords.radius += (self.desired.radius - self.coords.radius) * ease;

      var sinP = Math.sin(self.coords.phi);
      self.camera.position.set(
        self.target.x + self.coords.radius * sinP * Math.sin(self.coords.theta),
        self.target.y + self.coords.radius * Math.cos(self.coords.phi),
        self.target.z + self.coords.radius * sinP * Math.cos(self.coords.theta)
      );
      self.camera.lookAt(self.target);

      var w = window.innerWidth;
      var h = window.innerHeight;
      var v = new THREE.Vector3();
      self.islands.forEach(function (item) {
        item.group.position.y = item.baseY + Math.sin(t * 0.7 + item.phase) * 0.14;
        if (item.prop) item.prop.rotation.y += 0.012;

        v.set(item.group.position.x, item.group.position.y + 3.4, item.group.position.z);
        v.project(self.camera);
        item.label.style.left = ((v.x * 0.5 + 0.5) * w).toFixed(1) + 'px';
        item.label.style.top = ((-v.y * 0.5 + 0.5) * h).toFixed(1) + 'px';
        item.label.classList.toggle('is-hovered', self.hoveredId === item.cfg.id);
      });

      self.renderer.render(self.scene, self.camera);
    }

    this.rafId = requestAnimationFrame(tick);
  };

  window.CEEC.GrammarScene = GrammarScene;
}());
