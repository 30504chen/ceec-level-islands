/* ==========================================================================
   Layer 2: Pinpoint Particle Theme Islands Hub (Korean Warm + Dot Matrix)
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var CONFIG = window.CEEC.CONFIG;

  function HubScene(options) {
    this.opts = options || {};
    this.root = document.getElementById('hub-screen');
    this.canvas = document.getElementById('hub-canvas');
    this.labelsRoot = document.getElementById('hub-labels');
    this.dock = document.getElementById('hub-dock');
    this.islandsConfig = CONFIG.themeIslands || [];
    this.islands = [];
    this.pickables = [];
    this.active = false;
    this.rafId = null;
    this.clock = null;
    this.coords = { theta: 0.08, phi: 1.06, radius: 28.5 };
    this.desired = { theta: 0.08, phi: 1.06, radius: 28.5 };
    this.target = new THREE.Vector3(0, 1.0, 0);
    this.dragging = false;
    this.dragDist = 0;
    this.lastX = 0;
    this.lastY = 0;
    this.hoveredId = null;
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this._bound = {};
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
      var rBot = radius * 0.88 * (1 - frac1 * 0.62);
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

  HubScene.prototype.init = function () {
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

    this.scene.add(new THREE.AmbientLight(0xfff5e8, 0.62));
    var key = new THREE.DirectionalLight(0xffe1bd, 0.62);
    key.position.set(12, 20, 14);
    this.scene.add(key);

    this.buildIslands();
    this.buildDock();
    this.bindEvents();
    return this;
  };

  HubScene.prototype.buildIslands = function () {
    var self = this;
    if (this.labelsRoot) this.labelsRoot.innerHTML = '';
    this.islands = [];
    this.pickables = [];

    this.islandsConfig.forEach(function (cfg, idx) {
      var group = new THREE.Group();
      group.position.set(cfg.position.x, cfg.position.y, cfg.position.z);

      // Invisible hit volume for reliable picking
      var hitMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(3.4, 2.2, 3.6, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.userData.islandId = cfg.id;
      group.add(hitMesh);
      self.pickables.push(hitMesh);

      // Pinpoint island body + elevated crown/beacon points
      buildPolyIsland(group, { radius: 3.15, depth: 2.1, seed: idx + 1, deckColor: cfg.color, treeCount: 3 });
      var crown = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.55, 0),
        new THREE.MeshStandardMaterial({ color: new THREE.Color('#e4bf76'), roughness: 0.45, metalness: 0.1, flatShading: true })
      );
      crown.position.set(0, 2.25, 0);
      group.add(crown);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'world-label';
      btn.style.setProperty('--level-color', cfg.color);
      btn.innerHTML =
        '<span class="label-top"><b>' + U.escapeHTML(cfg.code) + '</b><em>' + (cfg.ready ? '可進入' : '規劃中') + '</em></span>' +
        '<strong>' + U.escapeHTML(cfg.name) + '</strong>' +
        '<span class="label-bar"><i style="width:' + (cfg.ready ? '100%' : '35%') + '"></i></span>' +
        '<span class="label-status">' + (cfg.ready ? '點擊進入 3D 島嶼 →' : '尚未開放內容') + '</span>';
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (self.opts.onSelectIsland) self.opts.onSelectIsland(cfg.id);
      });
      if (self.labelsRoot) self.labelsRoot.appendChild(btn);

      self.scene.add(group);
      self.islands.push({
        cfg: cfg,
        group: group,
        baseY: cfg.position.y,
        phase: idx * 1.2,
        crown: crown,
        label: btn
      });
    });
  };

  HubScene.prototype.buildDock = function () {
    var self = this;
    if (!this.dock) return;
    this.dock.innerHTML = '';
    this.islandsConfig.forEach(function (island) {
      var button = U.el('button', 'level-pill');
      button.type = 'button';
      button.style.setProperty('--level-color', island.color);
      var num = U.el('span', 'level-pill-num', island.numeral);
      var copy = U.el('span', 'level-pill-copy');
      copy.appendChild(U.el('strong', '', island.name));
      copy.appendChild(U.el('small', '', island.ready ? '點擊進入' : '尚未開放'));
      button.appendChild(num);
      button.appendChild(copy);
      button.addEventListener('click', function () {
        if (self.opts.onSelectIsland) self.opts.onSelectIsland(island.id);
      });
      self.dock.appendChild(button);
    });
  };

  HubScene.prototype.pickAt = function (clientX, clientY) {
    if (!this.camera || !this.pickables.length) return null;
    var rect = this.canvas.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    var hits = this.raycaster.intersectObjects(this.pickables, false);
    return hits.length ? hits[0].object.userData.islandId : null;
  };

  HubScene.prototype.bindEvents = function () {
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
        var hitId = self.pickAt(e.clientX, e.clientY);
        if (hitId && self.opts.onSelectIsland) {
          self.opts.onSelectIsland(hitId);
        }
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

  HubScene.prototype.show = function () {
    if (this.root) {
      this.root.classList.remove('is-hidden');
      this.root.setAttribute('aria-hidden', 'false');
    }
    this.active = true;
    this.startLoop();
  };

  HubScene.prototype.hide = function () {
    if (this.root) {
      this.root.classList.add('is-hidden');
      this.root.setAttribute('aria-hidden', 'true');
    }
    this.active = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  };

  HubScene.prototype.startLoop = function () {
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
        if (item.crown) item.crown.rotation.y += 0.012;

        v.set(item.group.position.x, item.group.position.y + 3.6, item.group.position.z);
        v.project(self.camera);
        item.label.style.left = ((v.x * 0.5 + 0.5) * w).toFixed(1) + 'px';
        item.label.style.top = ((-v.y * 0.5 + 0.5) * h).toFixed(1) + 'px';
        item.label.classList.toggle('is-hovered', self.hoveredId === item.cfg.id);
      });

      self.renderer.render(self.scene, self.camera);
    }

    this.rafId = requestAnimationFrame(tick);
  };

  window.CEEC.HubScene = HubScene;
}());
