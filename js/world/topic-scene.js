/* ==========================================================================
   Topic Island Scene (#/island/topic): 10 small scene-islands + detail view
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var CONFIG = window.CEEC.CONFIG;
  var PALETTE = [0xff8e6e,0x7ec8e3,0xf2c66f,0x6bc3a2,0xb8a6e8,0xffb07a,0x7fa99b,0xe8997a,0x8fd3ff,0xe7c27d];

  function TopicScene(options) {
    this.opts = options || {};
    this.root = document.getElementById('topic-screen');
    this.canvas = document.getElementById('topic-canvas');
    this.labelsEl = document.getElementById('topic-labels');
    this.detailEl = document.getElementById('topic-scene-detail');
    this.hintEl = document.getElementById('topic-island-hint');
    this.active = false;
    this.rafId = null;
    this.clock = null;
    this.raycaster = null;
    this.ndc = null;
    this.pickables = [];
    this.islandMeshes = [];
    this.labelItems = [];
    this.selectedId = null;
    this._bound = {};
  }

  TopicScene.prototype.getScenes = function () { return (CONFIG.topicModules || []).slice(); };

  TopicScene.prototype.init = function () {
    if (!this.canvas || !window.THREE) return this;
    var w = window.innerWidth, h = window.innerHeight;
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 200);
    this.camera.position.set(0, 13, 18);
    this.camera.lookAt(0, 0, 0);
    this.scene.add(new THREE.AmbientLight(0xfff5e8, 0.78));
    var sun = new THREE.DirectionalLight(0xffe0bd, 0.82); sun.position.set(10, 18, 10); this.scene.add(sun);
    var rim = new THREE.DirectionalLight(0x7ec8e3, 0.28); rim.position.set(-12, 8, -8); this.scene.add(rim);
    this.world = new THREE.Group(); this.scene.add(this.world);
    this.raycaster = new THREE.Raycaster(); this.ndc = new THREE.Vector2();
    this.buildIslands();
    this.bindEvents();
    return this;
  };

  TopicScene.prototype.layoutPositions = function (count) {
    var pos = []; var cols = 5; var spacingX = 4.8; var spacingZ = 4.8;
    for (var i = 0; i < count; i++) {
      var row = Math.floor(i / cols); var col = i % cols;
      var offsetX = (row % 2 === 0) ? -spacingX * 2 : -spacingX * 2 + spacingX * 0.5;
      pos.push({ x: offsetX + col * spacingX, y: 0, z: (row === 0 ? -2.4 : 2.8) });
    }
    return pos;
  };

  TopicScene.prototype.buildIslands = function () {
    var self = this; var scenes = this.getScenes(); var positions = this.layoutPositions(scenes.length);
    this.pickables = []; this.islandMeshes = []; this.labelItems = [];
    if (this.labelsEl) this.labelsEl.innerHTML = '';
    scenes.forEach(function (sc, i) {
      var p = positions[i] || { x: 0, y: 0, z: 0 }; var color = PALETTE[i % PALETTE.length];
      var group = new THREE.Group(); group.position.set(p.x, p.y, p.z); group.userData.sceneId = sc.id;
      var base = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 0.95, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0xc79a76, roughness: 0.9, flatShading: true }));
      base.position.y = -0.45; group.add(base);
      var base2 = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 0.85, 0.45, 8), new THREE.MeshStandardMaterial({ color: 0xa87658, roughness: 0.95, flatShading: true }));
      base2.position.y = -1.0; group.add(base2);
      var top = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.55, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0x8fbe78, roughness: 0.95, flatShading: true }));
      top.position.y = 0.08; group.add(top);
      var cap = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshStandardMaterial({ color: color, roughness: 0.65, flatShading: true }));
      cap.position.y = 0.72; cap.rotation.y = Math.PI / 4; group.add(cap);
      var roof = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.6, flatShading: true }));
      roof.position.y = 1.35; roof.rotation.y = Math.PI / 4; group.add(roof);
      var trunk = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.55, 0.22), new THREE.MeshStandardMaterial({ color: 0x8b5a3c, roughness: 0.9, flatShading: true }));
      trunk.position.set(0.75, 0.35, 0.55); group.add(trunk);
      var leaf = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.55), new THREE.MeshStandardMaterial({ color: 0x5f9a5a, roughness: 0.9, flatShading: true }));
      leaf.position.set(0.75, 0.8, 0.55); group.add(leaf);
      var hit = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 1.2, 2.2, 8), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.y = 0.2; hit.userData.sceneId = sc.id; group.add(hit);
      self.world.add(group); self.pickables.push(hit);
      self.islandMeshes.push({ id: sc.id, group: group, cap: cap, roof: roof });
      if (self.labelsEl) {
        var btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'world-label topic-island-label'; btn.setAttribute('data-scene-id', sc.id);
        btn.innerHTML = '<span class="label-top"><span class="label-lv">' + U.escapeHTML(sc.num) + '</span><em>' + U.escapeHTML(sc.en || '') + '</em></span>'
          + '<strong>' + U.escapeHTML(sc.title) + '</strong>';
        btn.addEventListener('click', function (e) { e.preventDefault(); self.selectScene(sc.id); });
        self.labelsEl.appendChild(btn);
        self.labelItems.push({ id: sc.id, el: btn, group: group });
      }
    });
  };

  TopicScene.prototype.bindEvents = function () {
    var self = this; if (!this.canvas) return;
    this._bound.move = function (e) { if (!self.active) return; var hit = self.pickAt(e.clientX, e.clientY); self.canvas.style.cursor = hit ? 'pointer' : 'grab'; };
    this._bound.click = function (e) { if (!self.active) return; var hitId = self.pickAt(e.clientX, e.clientY); if (hitId) self.selectScene(hitId); };
    this._bound.resize = function () { self.onResize(); };
    this.canvas.addEventListener('pointermove', this._bound.move);
    this.canvas.addEventListener('click', this._bound.click);
    window.addEventListener('resize', this._bound.resize);
  };

  TopicScene.prototype.pickAt = function (clientX, clientY) {
    if (!this.camera || !this.pickables.length) return null;
    var rect = this.canvas.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    var hits = this.raycaster.intersectObjects(this.pickables, false);
    return hits.length ? hits[0].object.userData.sceneId : null;
  };

  TopicScene.prototype.selectScene = function (id) {
    var scenes = this.getScenes(); var scene = null;
    for (var i = 0; i < scenes.length; i++) { if (scenes[i].id === id) { scene = scenes[i]; break; } }
    if (!scene) return;
    this.selectedId = id; this.highlightSelection(); this.renderDetail(scene);
    if (this.opts.onSelectScene) this.opts.onSelectScene(id);
  };

  TopicScene.prototype.clearSelection = function () {
    this.selectedId = null; this.highlightSelection();
    if (this.detailEl) { this.detailEl.hidden = true; this.detailEl.innerHTML = ''; }
    if (this.hintEl) this.hintEl.style.display = '';
  };

  TopicScene.prototype.highlightSelection = function () {
    var self = this;
    this.islandMeshes.forEach(function (m) { var active = m.id === self.selectedId; m.group.scale.set(active?1.18:1,active?1.18:1,active?1.18:1); m.group.position.y = active ? 0.35 : 0; });
    this.labelItems.forEach(function (item) { var active = item.id === self.selectedId; item.el.classList.toggle('is-active', active); item.el.style.opacity = (!self.selectedId || active) ? '1' : '0.72'; });
  };

  TopicScene.prototype.renderDetail = function (scene) {
    if (!this.detailEl) return; var self = this;
    if (this.hintEl) this.hintEl.style.display = 'none';
    this.detailEl.hidden = false;
    var scenes = this.getScenes();
    var sceneIndex = -1;
    for (var si = 0; si < scenes.length; si++) { if (scenes[si].id === scene.id) { sceneIndex = si; break; } }
    var spots = (scene.spots || []).map(function (sp) {
      return '<div class="scene-spot-card"><div class="spot-icon">' + U.escapeHTML(sp.icon || '?') + '</div><div class="spot-text"><strong>' + U.escapeHTML(sp.en) + '</strong><span>' + U.escapeHTML(sp.zh) + '</span></div></div>';
    }).join('');
    var vocab = (scene.vocab || []).map(function (v) {
      return '<div class="topic-vocab-item"><span class="v-en">' + U.escapeHTML(v.en) + '<span class="v-pos">' + U.escapeHTML(v.pos) + '</span></span><span class="v-zh">' + U.escapeHTML(v.zh) + '</span></div>';
    }).join('');
    var grammar = (scene.grammar || []).map(function (g) {
      return '<div class="topic-grammar-item"><div class="g-name">' + U.escapeHTML(g.name) + '</div><div class="g-pat">' + U.escapeHTML(g.pattern) + '</div><div class="g-desc">' + U.escapeHTML(g.desc) + '</div></div>';
    }).join('');
    var sentences = (scene.sentences || []).map(function (s) {
      return '<div class="topic-sentence-item"><div class="s-label">' + U.escapeHTML(s.label || '例句') + '</div><div class="s-en">' + U.escapeHTML(s.en) + '</div><div class="s-zh">' + U.escapeHTML(s.zh) + '</div></div>';
    }).join('');
    this.detailEl.innerHTML = ''
      + '<div class="scene-detail-head">'
      +   '<button type="button" class="ghost-btn scene-back-btn" id="topic-scene-back">← 返回主題島</button>'
      +   '<div class="scene-detail-title"><div class="scene-tag">' + U.escapeHTML(scene.tag || '') + '</div>'
      +   '<h3><span class="scene-icon">' + U.escapeHTML(scene.icon || '?') + '</span> ' + U.escapeHTML(scene.title) + '<span class="scene-en">' + U.escapeHTML(scene.en || '') + '</span></h3>'
      +   '<p>' + U.escapeHTML(scene.summary || '') + '</p></div>'
      + '</div>'
      + '<div class="scene-stage-strip">'
      +   '<button type="button" class="scene-stage-btn" data-stage-open="' + sceneIndex + '">'
      +     '<span class="stage-btn-icon" aria-hidden="true">▶</span>'
      +     '<span class="stage-btn-copy"><strong>進入 3D 關卡</strong><small>STAGE ' + U.pad2(sceneIndex + 1) + ' · ' + U.escapeHTML(scene.en || '') + '</small></span>'
      +   '</button>'
      + '</div>'
      + '<section class="topic-section topic-scene-map"><h4 class="topic-section-title"><span class="px-icon">M</span>場景重點 <span style="font-family:var(--px-num);color:var(--px-muted);font-size:0.9rem;">Scene Details</span></h4><div class="scene-spots-grid">' + spots + '</div></section>'
      + '<section class="topic-section"><h4 class="topic-section-title"><span class="px-icon">W</span>核心單字 <span style="font-family:var(--px-num);color:var(--px-muted);font-size:0.9rem;">(' + (scene.vocab?scene.vocab.length:0) + ')</span></h4><div class="topic-vocab-grid">' + vocab + '</div></section>'
      + '<section class="topic-section"><h4 class="topic-section-title"><span class="px-icon">G</span>核心文法</h4><div class="topic-grammar-list">' + grammar + '</div></section>'
      + '<section class="topic-section"><h4 class="topic-section-title"><span class="px-icon">S</span>實戰句型 <span style="font-family:var(--px-num);color:var(--px-muted);font-size:0.9rem;">(' + (scene.sentences?scene.sentences.length:0) + ')</span></h4><div class="topic-sentence-list">' + sentences + '</div></section>';
    var back = this.detailEl.querySelector('#topic-scene-back');
    if (back) back.addEventListener('click', function () { self.clearSelection(); });
    var stageBtn = this.detailEl.querySelector('[data-stage-open]');
    if (stageBtn) stageBtn.addEventListener('click', function () {
      if (self.opts.onOpenStage) self.opts.onOpenStage(Number(stageBtn.dataset.stageOpen));
    });
    this.detailEl.scrollTop = 0;
  };

  TopicScene.prototype.updateLabels = function () {
    if (!this.labelsEl || !this.camera) return;
    var rect = this.canvas.getBoundingClientRect(); var v = new THREE.Vector3();
    for (var i = 0; i < this.labelItems.length; i++) {
      var item = this.labelItems[i]; item.group.getWorldPosition(v); v.y += 2.0; v.project(this.camera);
      var x = (v.x * 0.5 + 0.5) * rect.width; var y = (-v.y * 0.5 + 0.5) * rect.height;
      var visible = v.z < 1 && x > -60 && x < rect.width + 60 && y > -40 && y < rect.height + 80;
      item.el.style.transform = 'translate(-50%, -100%) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      item.el.style.display = visible ? '' : 'none';
    }
  };

  TopicScene.prototype.onResize = function () {
    if (!this.renderer || !this.camera) return;
    var w = window.innerWidth, h = window.innerHeight;
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.renderer.setSize(w, h, false);
  };

  TopicScene.prototype.show = function () {
    if (this.root) { this.root.classList.remove('is-hidden'); this.root.setAttribute('aria-hidden', 'false'); }
    this.active = true; this.clearSelection(); this.onResize(); this.startLoop();
  };
  TopicScene.prototype.hide = function () {
    if (this.root) { this.root.classList.add('is-hidden'); this.root.setAttribute('aria-hidden', 'true'); }
    this.active = false; if (this.rafId !== null) { cancelAnimationFrame(this.rafId); this.rafId = null; }
  };
  TopicScene.prototype.startLoop = function () {
    if (this.rafId !== null) return; var self = this; this.clock = this.clock || new THREE.Clock(); this.clock.getDelta();
    function tick() {
      if (!self.active) { self.rafId = null; return; }
      self.rafId = requestAnimationFrame(tick); var t = self.clock.elapsedTime;
      for (var i = 0; i < self.islandMeshes.length; i++) {
        var m = self.islandMeshes[i]; var active = m.id === self.selectedId; var bob = Math.sin(t * 0.9 + i * 0.7) * (active ? 0.12 : 0.05);
        m.group.position.y = (active ? 0.35 : 0) + bob; m.cap.rotation.y += 0.01; m.roof.rotation.y -= 0.012;
      }
      self.updateLabels(); self.renderer.render(self.scene, self.camera);
    }
    this.rafId = requestAnimationFrame(tick);
  };

  window.CEEC.TopicScene = TopicScene;
}());
