/* ==========================================================================
   Three.js archipelago overview scene
   Custom orbit controls (mouse / touch / pinch / wheel) — no extra deps.
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;
  var CONFIG = window.CEEC.CONFIG;

  function WorldScene(options) {
    if (!window.THREE) {
      throw new Error('Three.js 尚未載入，無法建立 3D 場景。');
    }
    if (!options || !options.canvas || !options.container) {
      throw new Error('3D 場景缺少必要的容器。');
    }

    this.opts = options;
    this.canvas = options.canvas;
    this.container = options.container;
    this.labelsRoot = options.labelsEl;
    this.levels = CONFIG.levels;
    this.islands = [];
    this.pickables = [];
    this.labels = {};
    this.active = false;
    this.rafId = null;
    this.clock = null;
    this.reducedMotion = U.prefersReducedMotion();
    this.isCoarse = U.isTouch();
    this.pointers = new Map();
    this.drag = {
      distance: 0,
      lastX: 0,
      lastY: 0,
      startX: 0,
      startY: 0,
      startTime: 0
    };
    this.pinch = { startDistance: 0, startRadius: 0 };
    this.hoveredLevel = null;
    this.lastInteraction = Date.now();
    this.lastFrame = 0;
    this.pointer = { x: 0, y: 0, inside: false };
    this.lastHoverCheck = 0;
    this.lastHoverHitAt = 0;
    this.coords = { theta: -0.46, phi: 1.24, radius: 44 };
    this.desired = { theta: 0.16, phi: 1.04, radius: 31 };
    this.target = new THREE.Vector3(0, 1.9, 0);
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.glowTexture = this.createGlowTexture();
    this._bound = {};
    this.resize = this.resize.bind(this);
  }

  WorldScene.prototype.createGlowTexture = function () {
    var size = 128;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    var gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(255,255,255,0.95)');
    gradient.addColorStop(0.18, 'rgba(255,255,255,0.6)');
    gradient.addColorStop(0.48, 'rgba(255,255,255,0.16)');
    ctx.clearRect(0, 0, size, size);
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = 'rgba(255, 248, 236, 0.55)';
    ctx.fillRect(16, 16, 96, 96);
    ctx.fillStyle = '#fffcf5';
    ctx.fillRect(32, 32, 64, 64);
    var texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    return texture;
  };

  WorldScene.prototype.init = function () {
    var width = this.container.clientWidth || window.innerWidth;
    var height = this.container.clientHeight || window.innerHeight;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isCoarse ? 1.6 : 2));
    this.renderer.setSize(width, height, false);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;

    this.shadowsEnabled = !this.isCoarse && width > 900 && !this.reducedMotion;
    if (this.shadowsEnabled) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x061321, 0.014);

    this.camera = new THREE.PerspectiveCamera(this.getFov(width), width / height, 0.1, 180);
    this.updateCamera(1);

    this.buildLights();
    this.buildStars();
    this.buildOcean();
    this.buildPath();
    this.buildIslands();
    this.bindEvents();
    this.resize();
    this.refreshStatuses();
    this.start();
    return this;
  };

  WorldScene.prototype.getFov = function (width) {
    return width < 640 ? 56 : (width < 1000 ? 48 : 42);
  };

  WorldScene.prototype.getDefaultRadius = function () {
    var aspect = (this.container.clientWidth || 1) / (this.container.clientHeight || 1);
    if (aspect < 0.72) return 52;
    if (aspect < 1) return 45;
    if (aspect < 1.3) return 38;
    return 31;
  };

  WorldScene.prototype.buildLights = function () {
    var ambient = new THREE.AmbientLight(0x334a61, 0.72);
    this.scene.add(ambient);

    var hemi = new THREE.HemisphereLight(0x82c8d2, 0x08111a, 0.62);
    this.scene.add(hemi);

    var key = new THREE.DirectionalLight(0xffe0b0, 1.35);
    key.position.set(14, 24, 11);
    if (this.shadowsEnabled) {
      key.castShadow = true;
      key.shadow.mapSize.width = 1024;
      key.shadow.mapSize.height = 1024;
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 70;
      key.shadow.camera.left = -28;
      key.shadow.camera.right = 28;
      key.shadow.camera.top = 24;
      key.shadow.camera.bottom = -18;
      key.shadow.bias = -0.0005;
    }
    this.scene.add(key);
    this.keyLight = key;

    var fill = new THREE.DirectionalLight(0x5ec8d6, 0.34);
    fill.position.set(-16, 8, -14);
    this.scene.add(fill);

    var rim = new THREE.DirectionalLight(0xb9a7ff, 0.26);
    rim.position.set(6, 10, -22);
    this.scene.add(rim);
  };

  WorldScene.prototype.buildStars = function () {
    var count = this.isCoarse ? 420 : 760;
    var positions = new Float32Array(count * 3);
    for (var i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 110;
      positions[i * 3 + 1] = Math.random() * 42 + 3;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 100;
    }
    var geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    var material = new THREE.PointsMaterial({
      color: 0xa9ded8,
      size: this.isCoarse ? 0.11 : 0.09,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      sizeAttenuation: true
    });
    this.stars = new THREE.Points(geometry, material);
    this.stars.name = 'stars';
    this.scene.add(this.stars);
  };

  WorldScene.prototype.buildOcean = function () {
    var oceanGeometry = new THREE.CircleGeometry(95, 72);
    var oceanMaterial = new THREE.MeshStandardMaterial({
      color: 0x071a29,
      roughness: 0.62,
      metalness: 0.15,
      transparent: true,
      opacity: 0.9
    });
    var ocean = new THREE.Mesh(oceanGeometry, oceanMaterial);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.y = -5.6;
    ocean.receiveShadow = this.shadowsEnabled;
    this.scene.add(ocean);

    var grid = new THREE.GridHelper(140, 70, 0x2f8d86, 0x13414a);
    grid.position.y = -5.52;
    grid.material.transparent = true;
    grid.material.opacity = 0.14;
    grid.material.depthWrite = false;
    this.scene.add(grid);

    var glow = new THREE.Mesh(
      new THREE.CircleGeometry(34, 64),
      new THREE.MeshBasicMaterial({
        color: 0x1d7f78,
        transparent: true,
        opacity: 0.055,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = -5.48;
    this.scene.add(glow);
    this.oceanGlow = glow;
  };

  WorldScene.prototype.buildPath = function () {
    var points = this.levels.map(function (level) {
      return new THREE.Vector3(level.position.x, level.position.y - 1.8, level.position.z);
    });
    var curve = new THREE.CatmullRomCurve3(points);
    var curvePoints = curve.getPoints(120);
    var geometry = new THREE.BufferGeometry().setFromPoints(curvePoints);
    var material = new THREE.LineBasicMaterial({
      color: 0x4db3a4,
      transparent: true,
      opacity: 0.18,
      depthWrite: false
    });
    var line = new THREE.Line(geometry, material);
    this.scene.add(line);
    this.pathLine = line;
  };

  WorldScene.prototype.makeRockMaterial = function (level) {
    var color = new THREE.Color(level.deep).multiplyScalar(0.48);
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: 0.94,
      metalness: 0.04,
      flatShading: true
    });
  };

  WorldScene.prototype.buildLandmark = function (group, level) {
    var color = new THREE.Color(level.color);
    var basic = new THREE.MeshBasicMaterial({ color: color });
    var glow = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 0.46,
      roughness: 0.32,
      metalness: 0.2
    });
    var pale = new THREE.MeshStandardMaterial({
      color: 0xe8f3e8,
      roughness: 0.72,
      metalness: 0.08
    });
    var parts = [];

    function add(geometry, material, x, y, z, rx, ry, rz) {
      var mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x || 0, y || 0, z || 0);
      if (rx) mesh.rotation.x = rx;
      if (ry) mesh.rotation.y = ry;
      if (rz) mesh.rotation.z = rz;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      group.add(mesh);
      parts.push(mesh);
      return mesh;
    }

    if (level.id === 1) {
      add(new THREE.CylinderGeometry(0.28, 0.42, 2.15, 8), pale, 0, 1.45, 0);
      add(new THREE.CylinderGeometry(0.5, 0.5, 0.16, 12), new THREE.MeshStandardMaterial({ color: 0x234450, roughness: 0.7 }), 0, 2.56, 0);
      add(new THREE.ConeGeometry(0.46, 0.52, 8), new THREE.MeshStandardMaterial({ color: new THREE.Color(level.deep), roughness: 0.7 }), 0, 2.9, 0);
      add(new THREE.SphereGeometry(0.17, 12, 10), basic, 0, 2.62, 0.02);
      var lamp = new THREE.PointLight(color, 0.85, 5.5, 2);
      lamp.position.set(0, 2.62, 0.1);
      group.add(lamp);
    } else if (level.id === 2) {
      var trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x6b5a3c, roughness: 0.9 });
      [[-0.7, 0.1, 1.7], [0.55, -0.35, 1.4], [0.05, 0.55, 2.15]].forEach(function (tree) {
        add(new THREE.CylinderGeometry(0.075, 0.12, 0.85, 6), trunkMaterial, tree[0], tree[2] * 0.5, tree[1]);
        add(new THREE.ConeGeometry(0.52, 1.0, 7), new THREE.MeshStandardMaterial({
          color: new THREE.Color(level.color).multiplyScalar(0.7),
          roughness: 0.82,
          flatShading: true
        }), tree[0], tree[2] * 0.5 + 0.66, tree[1]);
      });
      add(new THREE.TorusGeometry(1.15, 0.035, 6, 40), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.65 }), 0, 0.7, 0, Math.PI / 2);
    } else if (level.id === 3) {
      [[-0.65, 0.2, 1.15, 0.28], [0.1, -0.25, 1.55, 0.36], [0.62, 0.35, 1.0, 0.23]].forEach(function (crystal) {
        add(new THREE.OctahedronGeometry(crystal[3], 0), glow, crystal[0], crystal[2], crystal[1]);
      });
      add(new THREE.TorusGeometry(1.25, 0.03, 6, 52), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.5 }), 0, 0.65, 0, Math.PI / 2);
    } else if (level.id === 4) {
      add(new THREE.ConeGeometry(0.48, 2.9, 4), glow, 0, 1.75, 0);
      add(new THREE.TorusGeometry(0.95, 0.045, 7, 48), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.7 }), 0, 1.2, 0, Math.PI / 2);
      add(new THREE.BoxGeometry(0.38, 0.13, 0.38), pale, 0.72, 0.6, 0.3);
      add(new THREE.BoxGeometry(0.3, 0.1, 0.3), pale, -0.68, 0.48, -0.35);
    } else if (level.id === 5) {
      add(new THREE.TorusGeometry(0.95, 0.1, 8, 36, Math.PI), glow, 0, 1.05, 0);
      add(new THREE.CylinderGeometry(0.12, 0.16, 1.05, 7), pale, -0.95, 1.08, 0);
      add(new THREE.CylinderGeometry(0.12, 0.16, 1.05, 7), pale, 0.95, 1.08, 0);
      add(new THREE.OctahedronGeometry(0.18, 0), basic, 0, 2.28, 0);
      add(new THREE.TorusGeometry(1.3, 0.025, 6, 52), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.4 }), 0, 0.64, 0, Math.PI / 2);
    } else {
      add(new THREE.OctahedronGeometry(0.55, 0), glow, 0, 2.1, 0);
      [[-0.72, 0.2, 1.2, 0.32], [0.72, -0.2, 1.35, 0.34], [0.1, 0.7, 0.9, 0.24], [-0.15, -0.72, 1.0, 0.2]].forEach(function (crystal) {
        add(new THREE.ConeGeometry(crystal[3], 0.95, 4), glow, crystal[0], crystal[2], crystal[1]);
      });
      add(new THREE.TorusGeometry(1.35, 0.03, 6, 54), new THREE.MeshBasicMaterial({ color: 0xffd479, transparent: true, opacity: 0.5 }), 0, 0.62, 0, Math.PI / 2);
    }

    return parts;
  };

  WorldScene.prototype.buildIslands = function () {
    var self = this;

    if (this.labelsRoot) {
      this.labelsRoot.removeAttribute('aria-hidden');
    }

    this.levels.forEach(function (level, index) {
      var group = new THREE.Group();
      group.position.set(level.position.x, level.position.y, level.position.z);
      group.userData.level = level.id;
      group.userData.baseY = level.position.y;
      group.userData.phase = index * 0.9;

      var hitCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(2.35, 1.5, 3.2, 10),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitCyl.position.y = 0.2;
      hitCyl.userData.level = level.id;
      group.add(hitCyl);
      self.pickables.push(hitCyl);

      // Pure faceted low-poly island body
      var radius = 2.25;
      var depth = 1.75;
      var cDeck = new THREE.Color(level.color);
      var cSand = new THREE.Color('#e4bf76');
      var cRock = new THREE.Color('#b68963');
      var cRockDk = new THREE.Color('#8a6346');

      var shore = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.98, radius * 0.88, 0.22, 8),
        new THREE.MeshStandardMaterial({ color: cSand, roughness: 0.82, flatShading: true })
      );
      shore.position.y = 0.06;
      group.add(shore);

      var deck = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.86, radius * 0.95, 0.2, 8),
        new THREE.MeshStandardMaterial({ color: cDeck, roughness: 0.76, flatShading: true })
      );
      deck.position.y = 0.22;
      group.add(deck);

      for (var t = 0; t < 4; t++) {
        var f0 = t / 4, f1 = (t + 1) / 4;
        var rT = radius * 0.88 * (1 - f0 * 0.72);
        var rB = radius * 0.88 * (1 - f1 * 0.82);
        var hT = depth / 4;
        var tierGeo = new THREE.CylinderGeometry(rT, rB, hT * 1.04, Math.max(5, 8 - t));
        var pa = tierGeo.attributes.position;
        for (var i = 0; i < pa.count; i++) {
          var j = 0.85 + 0.3 * Math.abs(Math.sin(i * 12.9898 + index * 78.233 + t));
          pa.setX(i, pa.getX(i) * j);
          pa.setZ(i, pa.getZ(i) * j);
        }
        tierGeo.computeVertexNormals();
        var tierMesh = new THREE.Mesh(
          tierGeo,
          new THREE.MeshStandardMaterial({ color: t >= 2 ? cRockDk : cRock, roughness: 0.9, flatShading: true })
        );
        tierMesh.position.y = -f0 * depth - hT * 0.5;
        group.add(tierMesh);
      }

      var coneTip = new THREE.Mesh(
        new THREE.ConeGeometry(radius * 0.22, depth * 0.42, 6),
        new THREE.MeshStandardMaterial({ color: cRockDk, roughness: 0.92, flatShading: true })
      );
      coneTip.rotation.x = Math.PI;
      coneTip.position.y = -depth - depth * 0.18;
      group.add(coneTip);

      // Low-poly landmark & poly crystal beacon
      self.buildLandmark(group, level);

      var rim = new THREE.Mesh(
        new THREE.RingGeometry(2.12, 2.28, 8),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(level.color),
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      rim.rotation.x = -Math.PI / 2;
      rim.position.y = 0.35;
      group.add(rim);

      var halo = new THREE.Mesh(
        new THREE.TorusGeometry(2.58, 0.025, 5, 16),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(level.color),
          transparent: true,
          opacity: 0.28,
          depthWrite: false
        })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.y = 0.42;
      group.add(halo);

      var beacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(level.color),
          emissive: new THREE.Color(level.color),
          emissiveIntensity: 0.35,
          roughness: 0.35,
          flatShading: true
        })
      );
      beacon.position.set(0, 4.3, 0);
      group.add(beacon);

      var beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 1.05, 6.4, 10, 1, true),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(level.color),
          transparent: true,
          opacity: 0.05,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide
        })
      );
      beam.position.y = 7.6;
      group.add(beam);

      var beaconGlow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: self.glowTexture,
        color: new THREE.Color(level.color),
        transparent: true,
        opacity: 0.2,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }));
      beaconGlow.scale.set(2.4, 2.4, 1);
      beaconGlow.position.y = 4.3;
      group.add(beaconGlow);

      var beaconLight = new THREE.PointLight(new THREE.Color(level.color), 0.25, 9, 2);
      beaconLight.position.y = 4.6;
      group.add(beaconLight);

      var progressRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.54, 0.035, 5, 24, 0.001),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(level.color),
          transparent: true,
          opacity: 0.9,
          depthWrite: false
        })
      );
      progressRing.rotation.x = Math.PI / 2;
      progressRing.position.y = 0.415;
      progressRing.visible = false;
      group.add(progressRing);

      self.scene.add(group);

      var label = self.createLabel(level);
      self.labels[level.id] = label;

      self.islands.push({
        level: level,
        group: group,
        baseY: level.position.y,
        phase: index * 0.9,
        floaters: [],
        beacon: beacon,
        beam: beam,
        beaconGlow: beaconGlow,
        beaconLight: beaconLight,
        progressRing: progressRing,
        progressValue: -1,
        halo: halo,
        label: label,
        status: 'new'
      });
    });
  };

  WorldScene.prototype.createLabel = function (level) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'world-label';
    button.dataset.level = String(level.id);
    button.style.setProperty('--level-color', level.color);
    button.style.setProperty('--level-ink', level.ink || level.deep || level.color);
    button.setAttribute('aria-label', level.label + ' ' + level.name + '，進入關卡');

    var top = document.createElement('span');
    top.className = 'label-top';
    var badge = document.createElement('b');
    badge.textContent = level.label;
    var percent = document.createElement('em');
    percent.textContent = '0%';
    top.appendChild(badge);
    top.appendChild(percent);

    var name = document.createElement('strong');
    name.textContent = level.name;

    var barWrap = document.createElement('span');
    barWrap.className = 'label-bar';
    var bar = document.createElement('i');
    barWrap.appendChild(bar);

    var status = document.createElement('span');
    status.className = 'label-status';
    status.textContent = '尚未探索';

    button.appendChild(top);
    button.appendChild(name);
    button.appendChild(barWrap);
    button.appendChild(status);

    var self = this;
    button.addEventListener('click', function (event) {
      event.stopPropagation();
      if (self.opts.onSelect) self.opts.onSelect(level.id);
    });

    if (this.labelsRoot) this.labelsRoot.appendChild(button);
    return {
      root: button,
      percent: percent,
      bar: bar,
      status: status
    };
  };

  WorldScene.prototype.refreshStatuses = function () {
    if (!this.islands.length) return;
    var provider = this.opts.getStatus;
    var self = this;

    this.islands.forEach(function (item) {
      var stats = provider ? provider(item.level.id) : null;
      if (!stats) {
        stats = { progress: 0, mastered: 0, weak: 0, seen: 0, quizCount: 0, visits: 0 };
      }

      var status = 'new';
      if (stats.progress >= 80 && stats.mastered > 0) {
        status = 'mastered';
      } else if (stats.seen > 0 || stats.mastered > 0 || stats.weak > 0 || stats.quizCount > 0 || stats.visits > 0) {
        status = 'learning';
      }

      var statusText = '尚未探索';
      if (status === 'mastered') {
        statusText = '已精通 ' + stats.progress + '%';
      } else if (status === 'learning') {
        statusText = '掌握 ' + stats.progress + '%' + (stats.weak ? ' · 待加強 ' + stats.weak : '');
      }

      item.status = status;
      item.label.percent.textContent = stats.progress + '%';
      item.label.bar.style.width = stats.progress + '%';
      item.label.status.textContent = statusText;
      item.label.root.classList.toggle('is-learning', status === 'learning');
      item.label.root.classList.toggle('is-mastered', status === 'mastered');

      if (stats.progress !== item.progressValue) {
        item.progressValue = stats.progress;
        self.applyProgressRing(item, stats.progress, status);
      }

      var beaconColor = status === 'mastered' ? new THREE.Color(0xffd479) : new THREE.Color(item.level.color);
      item.beacon.material.color.copy(beaconColor);
      item.beacon.material.opacity = status === 'new' ? 0.16 : (status === 'mastered' ? 0.62 : 0.34);
      item.halo.material.color.copy(beaconColor);
      item.halo.material.opacity = status === 'new' ? 0.18 : (status === 'mastered' ? 0.5 : 0.32);

      var ratio = U.clamp(stats.progress, 0, 100) / 100;
      if (item.beam) {
        item.beam.material.color.copy(beaconColor);
        item.beam.material.opacity = 0.03 + ratio * 0.12;
        item.beam.scale.set(0.8 + ratio * 0.4, 1, 0.8 + ratio * 0.4);
      }
      if (item.beaconGlow) {
        item.beaconGlow.material.color.copy(beaconColor);
        item.beaconGlow.material.opacity = 0.14 + ratio * 0.34;
        item.beaconGlow.scale.set(2.2 + ratio * 1.6, 2.2 + ratio * 1.6, 1);
      }
      if (item.beaconLight) {
        item.beaconLight.color.copy(beaconColor);
        item.beaconLight.intensity = 0.15 + ratio * 0.75;
      }

      if (item.progressRing.material) {
        item.progressRing.material.color.copy(beaconColor);
      }
    });
  };

  WorldScene.prototype.applyProgressRing = function (item, progress, status) {
    var ring = item.progressRing;
    if (ring.geometry) ring.geometry.dispose();
    var clamped = U.clamp(progress, 0, 100);
    var arc = (clamped / 100) * Math.PI * 2;
    if (clamped < 2) {
      ring.visible = false;
      return;
    }
    ring.geometry = new THREE.TorusGeometry(2.56, 0.035, 7, 96, arc);
    ring.visible = true;
    ring.material.color.set(status === 'mastered' ? 0xffd479 : item.level.color);
    ring.material.opacity = status === 'mastered' ? 1 : 0.84;
  };

  WorldScene.prototype.updateCamera = function (dt) {
    var camera = this.camera;
    if (!camera) return;

    var ease = Math.min(1, dt * 7.5);
    this.coords.theta += (this.desired.theta - this.coords.theta) * ease;
    this.coords.phi += (this.desired.phi - this.coords.phi) * ease;
    this.coords.radius += (this.desired.radius - this.coords.radius) * ease;

    var sinPhi = Math.sin(this.coords.phi);
    camera.position.set(
      this.target.x + this.coords.radius * sinPhi * Math.sin(this.coords.theta),
      this.target.y + this.coords.radius * Math.cos(this.coords.phi),
      this.target.z + this.coords.radius * sinPhi * Math.cos(this.coords.theta)
    );
    camera.lookAt(this.target);
    camera.updateMatrixWorld();
  };

  WorldScene.prototype.updateIslands = function (time) {
    this.islands.forEach(function (item) {
      var bob = Math.sin(time * 0.58 + item.phase) * 0.11;
      item.group.position.y = item.baseY + bob;

      var rotation = Math.sin(time * 0.12 + item.phase) * 0.008;
      item.group.rotation.y = rotation;

      item.floaters.forEach(function (floater) {
        var angle = floater.angle + time * floater.speed * 0.28;
        floater.mesh.position.x = Math.cos(angle) * floater.radius;
        floater.mesh.position.z = Math.sin(angle) * floater.radius;
        floater.mesh.position.y = floater.baseY + Math.sin(time * 0.8 + floater.phase) * 0.12;
        floater.mesh.rotation.x += 0.0025;
        floater.mesh.rotation.y += 0.0035;
      });

      var pulse = item.status === 'mastered'
        ? 1 + Math.sin(time * 1.6 + item.phase) * 0.12
        : 1 + Math.sin(time * 0.8 + item.phase) * 0.04;
      item.beacon.rotation.y += 0.015;
      item.beacon.scale.setScalar(pulse);

      if (item.beam) item.beam.rotation.y = time * 0.2 + item.phase;
      if (item.beaconGlow) item.beaconGlow.material.rotation = -time * 0.15;
    });

    if (this.stars) {
      this.stars.rotation.y = time * 0.006;
    }
    if (this.oceanGlow) {
      this.oceanGlow.material.opacity = 0.045 + Math.sin(time * 0.5) * 0.012;
    }
  };

  WorldScene.prototype.updateLabels = function () {
    if (!this.labelsRoot || !this.camera) return;
    var width = this.container.clientWidth;
    var height = this.container.clientHeight;
    var vector = new THREE.Vector3();

    this.islands.forEach(function (item) {
      var label = item.label;
      vector.set(item.group.position.x, item.group.position.y + 4.1, item.group.position.z);
      vector.project(this.camera);
      var x = (vector.x * 0.5 + 0.5) * width;
      var y = (-vector.y * 0.5 + 0.5) * height;
      var visible = vector.z < 1 && vector.z > -1 && x > -90 && x < width + 90 && y > 20 && y < height - 10;

      if (visible) {
        label.root.style.left = x.toFixed(1) + 'px';
        label.root.style.top = y.toFixed(1) + 'px';
      }
      label.root.classList.toggle('is-offscreen', !visible);
      label.root.classList.toggle('is-hovered', this.hoveredLevel === item.level.id);
    }, this);
  };

  WorldScene.prototype.pickAt = function (clientX, clientY) {
    if (!this.camera || !this.renderer) return null;
    var rect = this.canvas.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    var hits = this.raycaster.intersectObjects(this.pickables, false);
    if (!hits.length) return null;
    var level = hits[0].object.userData.level;
    return typeof level === 'number' ? level : null;
  };

  WorldScene.prototype.setHover = function (level) {
    if (this.hoveredLevel === level) return;
    this.hoveredLevel = level;
    if (level !== null) this.markInteraction();
    this.canvas.classList.toggle('is-hovering', !!level);
    if (this.labelsRoot) {
      var self = this;
      Object.keys(this.labels).forEach(function (key) {
        self.labels[key].root.classList.toggle('is-hovered', Number(key) === level);
      });
    }
  };

  WorldScene.prototype.updateHover = function () {
    if (!this.pointer.inside || this.pointers.size > 0 || this.isCoarse) return;
    var now = Date.now();
    if (now - this.lastHoverCheck < 90) return;
    this.lastHoverCheck = now;

    var level = this.pickAt(this.pointer.x, this.pointer.y);
    if (level !== null) this.lastHoverHitAt = now;

    // Hysteresis: a bobbing island can leave the ray at its edge for a frame,
    // which used to make the hover state (and the label) flicker.
    if (level === null && this.hoveredLevel !== null && now - this.lastHoverHitAt < 220) {
      return;
    }
    this.setHover(level);
  };

  WorldScene.prototype.markInteraction = function () {
    this.lastInteraction = Date.now();
  };

  WorldScene.prototype.bindEvents = function () {
    var self = this;
    var canvas = this.canvas;

    this._bound.pointerDown = function (event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      self.markInteraction();
      self.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      try { canvas.setPointerCapture(event.pointerId); } catch (error) { /* noop */ }

      if (self.pointers.size === 1) {
        self.drag.startX = event.clientX;
        self.drag.startY = event.clientY;
        self.drag.lastX = event.clientX;
        self.drag.lastY = event.clientY;
        self.drag.distance = 0;
        self.drag.startTime = Date.now();
      } else if (self.pointers.size === 2) {
        self.pinch.startDistance = self.getPinchDistance();
        self.pinch.startRadius = self.desired.radius;
        self.drag.distance = 10;
      }
    };

    this._bound.pointerMove = function (event) {
      var rect = canvas.getBoundingClientRect();
      self.pointer.x = event.clientX;
      self.pointer.y = event.clientY;
      self.pointer.inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;

      if (!self.pointers.has(event.pointerId)) {
        self.updateHover();
        return;
      }

      self.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      self.markInteraction();

      if (self.pointers.size >= 2) {
        var distance = self.getPinchDistance();
        if (self.pinch.startDistance > 0) {
          var nextRadius = self.pinch.startRadius * (self.pinch.startDistance / Math.max(1, distance));
          self.desired.radius = U.clamp(nextRadius, self.minRadius(), self.maxRadius());
        }
        return;
      }

      var dx = event.clientX - self.drag.lastX;
      var dy = event.clientY - self.drag.lastY;
      self.drag.lastX = event.clientX;
      self.drag.lastY = event.clientY;
      self.drag.distance += Math.abs(dx) + Math.abs(dy);

      if (self.drag.distance > 3) {
        canvas.classList.add('is-dragging');
        self.setHover(null);
      }

      self.desired.theta -= dx * 0.0055;
      self.desired.phi = U.clamp(self.desired.phi - dy * 0.0045, 0.52, 1.42);
    };

    this._bound.pointerUp = function (event) {
      var wasTap = self.pointers.size === 1 && self.drag.distance < 7 && (Date.now() - self.drag.startTime) < 700;
      var tapLevel = wasTap ? self.pickAt(event.clientX, event.clientY) : null;
      self.pointers.delete(event.pointerId);
      try { canvas.releasePointerCapture(event.pointerId); } catch (error) { /* noop */ }

      if (self.pointers.size === 1) {
        var remaining = self.pointers.values().next().value;
        if (remaining) {
          self.drag.lastX = remaining.x;
          self.drag.lastY = remaining.y;
        }
        self.pinch.startDistance = 0;
      }

      if (self.pointers.size === 0) {
        canvas.classList.remove('is-dragging');
        self.pinch.startDistance = 0;
        self.markInteraction();
        if (tapLevel && self.opts.onSelect) {
          self.opts.onSelect(tapLevel);
        }
      }
    };

    this._bound.pointerCancel = function (event) {
      self.pointers.delete(event.pointerId);
      if (self.pointers.size === 0) canvas.classList.remove('is-dragging');
    };

    this._bound.pointerLeave = function () {
      self.pointer.inside = false;
      if (self.pointers.size === 0) self.setHover(null);
    };

    this._bound.wheel = function (event) {
      event.preventDefault();
      self.markInteraction();
      var factor = Math.exp(event.deltaY * 0.0012);
      self.desired.radius = U.clamp(self.desired.radius * factor, self.minRadius(), self.maxRadius());
    };

    this._bound.keydown = function (event) {
      var step = 0.08;
      if (event.key === 'ArrowLeft') {
        self.desired.theta += step;
      } else if (event.key === 'ArrowRight') {
        self.desired.theta -= step;
      } else if (event.key === 'ArrowUp') {
        self.desired.phi = U.clamp(self.desired.phi - step, 0.52, 1.42);
      } else if (event.key === 'ArrowDown') {
        self.desired.phi = U.clamp(self.desired.phi + step, 0.52, 1.42);
      } else if (event.key === '+' || event.key === '=') {
        self.desired.radius = U.clamp(self.desired.radius * 0.9, self.minRadius(), self.maxRadius());
      } else if (event.key === '-' || event.key === '_') {
        self.desired.radius = U.clamp(self.desired.radius * 1.1, self.minRadius(), self.maxRadius());
      } else if (event.key === 'Enter' && self.hoveredLevel) {
        if (self.opts.onSelect) self.opts.onSelect(self.hoveredLevel);
      } else {
        return;
      }
      event.preventDefault();
      self.markInteraction();
    };

    this._bound.resize = this.resize;
    this._bound.visibility = function () {
      if (document.hidden) {
        self.pauseLoop();
      } else if (self.active) {
        self.startLoop();
      }
    };

    canvas.addEventListener('pointerdown', this._bound.pointerDown);
    canvas.addEventListener('pointermove', this._bound.pointerMove);
    canvas.addEventListener('pointerup', this._bound.pointerUp);
    canvas.addEventListener('pointercancel', this._bound.pointerCancel);
    canvas.addEventListener('pointerleave', this._bound.pointerLeave);
    canvas.addEventListener('wheel', this._bound.wheel, { passive: false });
    canvas.addEventListener('keydown', this._bound.keydown);
    window.addEventListener('resize', this._bound.resize);
    if (window.ResizeObserver) {
      this.resizeObserver = new ResizeObserver(this._bound.resize);
      this.resizeObserver.observe(this.container);
    }
    document.addEventListener('visibilitychange', this._bound.visibility);

    canvas.setAttribute('tabindex', '0');
    canvas.setAttribute('role', 'application');
    canvas.setAttribute('aria-label', '3D 島嶼總覽。拖曳旋轉、滾輪縮放；使用方向鍵旋轉，加減鍵縮放，Tab 可移至級別標籤。');
  };

  WorldScene.prototype.getPinchDistance = function () {
    var points = Array.from(this.pointers.values());
    if (points.length < 2) return 0;
    var dx = points[0].x - points[1].x;
    var dy = points[0].y - points[1].y;
    return Math.sqrt(dx * dx + dy * dy);
  };

  WorldScene.prototype.minRadius = function () {
    return this.isCoarse ? 30 : 18;
  };

  WorldScene.prototype.maxRadius = function () {
    return this.isCoarse ? 70 : 52;
  };

  WorldScene.prototype.resize = function () {
    if (!this.renderer || !this.camera) return;
    var width = this.container.clientWidth || window.innerWidth;
    var height = this.container.clientHeight || window.innerHeight;
    if (!width || !height) return;

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isCoarse ? 1.6 : 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.fov = this.getFov(width);
    this.camera.updateProjectionMatrix();

    if (!this.hasSized) {
      this.hasSized = true;
      var defaultRadius = this.getDefaultRadius();
      this.desired.radius = defaultRadius;
      this.coords.radius = defaultRadius + 13;
      this.coords.theta = this.desired.theta - 0.55;
      this.coords.phi = 1.26;
    } else {
      this.desired.radius = U.clamp(this.desired.radius, this.minRadius(), this.maxRadius());
    }
  };

  WorldScene.prototype.start = function () {
    this.active = true;
    this.startLoop();
  };

  WorldScene.prototype.startLoop = function () {
    if (this.rafId !== null) return;
    var self = this;
    this.clock = this.clock || new THREE.Clock();
    this.clock.getDelta();

    function animate() {
      if (!self.active) {
        self.rafId = null;
        return;
      }
      self.rafId = requestAnimationFrame(animate);
      var dt = Math.min(self.clock.getDelta(), 0.05);
      var time = self.clock.elapsedTime;

      if (!self.reducedMotion && Date.now() - self.lastInteraction > 5200) {
        self.desired.theta += dt * 0.035;
      }

      self.updateCamera(dt);
      self.updateIslands(time);
      self.updateHover();
      self.updateLabels();
      self.renderer.render(self.scene, self.camera);
    }

    this.rafId = requestAnimationFrame(animate);
  };

  WorldScene.prototype.pauseLoop = function () {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  };

  WorldScene.prototype.stop = function () {
    this.active = false;
    this.pauseLoop();
  };

  WorldScene.prototype.dispose = function () {
    this.stop();
    window.removeEventListener('resize', this._bound.resize);
    document.removeEventListener('visibilitychange', this._bound.visibility);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    if (this.renderer) this.renderer.dispose();
  };

  window.CEEC.WorldScene = WorldScene;
}());
