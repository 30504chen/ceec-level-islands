/* ==========================================================================
   Layer 1: Real Topology Particle Earth + Korean Warm Accent
   ========================================================================== */
(function () {
  'use strict';

  window.CEEC = window.CEEC || {};
  var U = window.CEEC.Utils;

  var CITIES = [
    { name: 'Taipei', lat: 25.03, lon: 121.56 },
    { name: 'Tokyo', lat: 35.67, lon: 139.65 },
    { name: 'Singapore', lat: 1.35, lon: 103.81 },
    { name: 'London', lat: 51.50, lon: -0.12 },
    { name: 'New York', lat: 40.71, lon: -74.00 },
    { name: 'San Francisco', lat: 37.77, lon: -122.41 },
    { name: 'Sydney', lat: -33.86, lon: 151.20 },
    { name: 'Dubai', lat: 25.20, lon: 55.27 },
    { name: 'Paris', lat: 48.85, lon: 2.35 },
    { name: 'Sao Paulo', lat: -23.55, lon: -46.63 }
  ];

  // Realistic multi-point continent & island outlines [lon, lat] for offline / file:// fallback
  var FALLBACK_POLYGONS = [
    // North America
    [[-168, 65], [-162, 69], [-145, 70], [-126, 70], [-105, 69], [-85, 67], [-78, 62], [-64, 58], [-55, 51], [-67, 45], [-75, 35], [-81, 25], [-90, 29], [-97, 26], [-88, 21], [-83, 10], [-78, 8], [-92, 15], [-105, 20], [-110, 24], [-117, 32], [-124, 41], [-125, 49], [-136, 58], [-152, 60], [-165, 63]],
    // Greenland
    [[-52, 60], [-43, 60], [-22, 70], [-18, 77], [-42, 83], [-68, 78], [-56, 68]],
    // South America
    [[-78, 8], [-62, 10], [-50, 1], [-35, -6], [-38, -13], [-48, -24], [-53, -33], [-65, -42], [-68, -55], [-74, -52], [-75, -40], [-71, -18], [-81, -5], [-79, 2]],
    // UK & Ireland
    [[-6, 50], [1.7, 51], [1.5, 53], [-3, 55], [-6, 58], [-5, 54]],
    // Europe & Scandinavia
    [[-9, 38], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [10, 57], [5, 59], [11, 63], [20, 69], [30, 70], [42, 66], [30, 60], [24, 55], [14, 54], [5, 43], [12, 45], [15, 38], [20, 40], [28, 41], [29, 46], [37, 45], [40, 42], [24, 37], [18, 40], [12, 42], [3, 43], [-5, 36]],
    // Africa
    [[-17, 15], [-16, 28], [-6, 36], [10, 37], [12, 32], [25, 32], [33, 30], [43, 12], [51, 12], [41, -2], [40, -11], [35, -20], [28, -33], [18, -34], [14, -22], [12, -6], [9, 4], [2, 6], [-8, 5], [-15, 11]],
    // Middle East & Asia
    [[35, 31], [36, 37], [42, 41], [50, 37], [56, 27], [59, 22], [51, 24], [43, 13], [48, 15], [55, 23], [68, 24], [73, 19], [77, 8], [80, 13], [88, 22], [92, 21], [98, 16], [103, 2], [109, 12], [108, 21], [118, 24], [122, 31], [120, 36], [126, 35], [129, 35], [129, 42], [140, 44], [142, 54], [162, 56], [170, 65], [140, 72], [105, 76], [72, 72], [55, 68], [42, 56], [38, 46]],
    // Taiwan
    [[120.1, 22.0], [121.9, 22.0], [122.0, 25.2], [120.2, 25.1]],
    // Japan
    [[130.5, 31.3], [133.5, 33.5], [136.8, 34.6], [139.8, 35.2], [140.8, 37.5], [141.6, 41.2], [140.2, 42.5], [144.8, 43.4], [142.0, 45.2], [139.8, 40.5], [136.0, 36.5], [131.5, 34.2]],
    // Indonesia / Borneo / Sumatra
    [[95.5, 5.5], [104.5, -2.5], [106.0, -6.5], [115.0, -8.5], [117.0, 1.5], [110.0, 2.0], [105.0, -5.0], [99.0, 1.0]],
    // Australia
    [[114, -22], [122, -18], [130, -12], [136, -12], [142, -11], [146, -19], [153, -28], [150, -37], [140, -35], [131, -32], [115, -34], [114, -26]],
    // New Zealand
    [[166.5, -46.0], [172.5, -43.5], [174.5, -41.3], [178.0, -37.7], [173.0, -34.5], [172.0, -39.5], [168.0, -45.0]]
  ];

  function GlobeScene(options) {
    this.opts = options || {};
    this.root = document.getElementById('globe-screen');
    this.canvas = document.getElementById('globe-canvas');
    this.active = false;
    this.rafId = null;
    this.entering = false;
    this.radius = 4.3;
    this.targetRadius = 4.3;
    this.rotY = -2.15;
    this.rotX = 0.28;
    this.dragging = false;
    this.dragDist = 0;
    this.lastX = 0;
    this.lastY = 0;
    this.pulseRings = [];
    this.landMaskData = null;
    this.maskW = 2048;
    this.maskH = 1024;
    this.globeRadius = 1.45;
    this._bound = {};
  }

  GlobeScene.prototype.createGlowTexture = function () {
    var size = 16;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(251, 245, 235, 0.65)';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillStyle = '#fffcf5';
    ctx.fillRect(4, 4, 8, 8);
    var tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  };

  GlobeScene.prototype.latLonToVector3 = function (lat, lon, r) {
    var phi = (90 - lat) * (Math.PI / 180);
    var theta = (lon + 180) * (Math.PI / 180);
    var x = -(r * Math.sin(phi) * Math.cos(theta));
    var z = r * Math.sin(phi) * Math.sin(theta);
    var y = r * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  };

  GlobeScene.prototype.buildRealisticFallbackMask = function () {
    var w = this.maskW;
    var h = this.maskH;
    var canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';

    FALLBACK_POLYGONS.forEach(function (poly) {
      if (!poly || poly.length < 3) return;
      ctx.beginPath();
      poly.forEach(function (pt, idx) {
        var lon = pt[0];
        var lat = pt[1];
        var px = ((lon + 180) / 360) * w;
        var py = ((90 - lat) / 180) * h;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.fill();
    });

    this.landMaskData = ctx.getImageData(0, 0, w, h).data;
    this.rebuildParticles();
  };

  GlobeScene.prototype.rebuildParticles = function () {
    if (!this.landMaskData || !this.globeGroup) return;
    if (this.pointsMesh) {
      this.globeGroup.remove(this.pointsMesh);
      this.pointsMesh.geometry.dispose();
      this.pointsMesh.material.dispose();
    }

    var R = this.globeRadius;
    var count = 95000;
    var positions = [];
    var colors = [];
    // Korean warm + luminous pinpoint highlight
    var cPrimary = new THREE.Color('#d9886c');
    var cSecondary = new THREE.Color('#f7efe2');
    var goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (var i = 0; i < count; i++) {
      var y = 1 - (i / (count - 1)) * 2;
      var radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      var theta = goldenAngle * i;
      var x = Math.cos(theta) * radiusAtY;
      var z = Math.sin(theta) * radiusAtY;

      var lat = Math.asin(U.clamp(y, -1, 1)) * (180 / Math.PI);
      var lon = Math.atan2(z, -x) * (180 / Math.PI) - 180;
      var normLon = ((lon + 540) % 360) - 180;

      var u = Math.floor(((normLon + 180) / 360) * this.maskW);
      var v = Math.floor(((90 - lat) / 180) * this.maskH);
      if (u >= 0 && u < this.maskW && v >= 0 && v < this.maskH) {
        var idx = (v * this.maskW + u) * 4;
        if (this.landMaskData[idx] > 100) {
          positions.push(x * R, y * R, z * R);
          var col = cPrimary.clone().lerp(cSecondary, Math.pow(Math.random(), 1.6));
          colors.push(col.r, col.g, col.b);
        }
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    var mat = new THREE.PointsMaterial({
      size: 0.024,
      map: this.dotTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });

    this.pointsMesh = new THREE.Points(geo, mat);
    this.globeGroup.add(this.pointsMesh);
  };

  GlobeScene.prototype.init = function () {
    if (!this.canvas || !window.THREE) return this;
    var w = this.canvas.clientWidth || window.innerWidth;
    var h = this.canvas.clientHeight || window.innerHeight;
    var R = this.globeRadius;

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
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    this.camera.position.set(0, 0.8, this.radius);

    this.scene.add(new THREE.AmbientLight(0xfff4e6, 0.45));
    var sun = new THREE.DirectionalLight(0xffe0bd, 0.55);
    sun.position.set(10, 14, 12);
    this.scene.add(sun);

    this.globeGroup = new THREE.Group();
    this.globeGroup.rotation.y = this.rotY;
    this.globeGroup.rotation.x = this.rotX;
    this.scene.add(this.globeGroup);

    // Faceted low-poly Earth core & land polyhedra
    var ocean = new THREE.Mesh(
      new THREE.IcosahedronGeometry(R * 0.985, 2),
      new THREE.MeshStandardMaterial({ color: 0x3a4d5c, roughness: 0.78, metalness: 0.08, flatShading: true })
    );
    this.globeGroup.add(ocean);
    var landMat = new THREE.MeshStandardMaterial({ color: 0xe08d6c, roughness: 0.72, metalness: 0.05, flatShading: true });
    var landCreamMat = new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 0.68, metalness: 0.04, flatShading: true });
    var landPatches = [
      { lat: 24.0, lon: 121.0, s: 0.14, c: true },
      { lat: 36.0, lon: 138.0, s: 0.20, c: false },
      { lat: 35.0, lon: 105.0, s: 0.42, c: false },
      { lat: 22.0, lon: 78.0,  s: 0.24, c: false },
      { lat: 48.0, lon: 15.0,  s: 0.30, c: false },
      { lat: 64.0, lon: -42.0, s: 0.24, c: true },
      { lat: 40.0, lon: -100.0,s: 0.44, c: false },
      { lat: -12.0,lon: -58.0, s: 0.38, c: false },
      { lat: 5.0,  lon: 20.0,  s: 0.42, c: false },
      { lat: -25.0,lon: 134.0, s: 0.30, c: false }
    ];
    var globeSelf = this;
    landPatches.forEach(function (lp) {
      var pPos = globeSelf.latLonToVector3(lp.lat, lp.lon, R * 0.995);
      var patch = new THREE.Mesh(new THREE.DodecahedronGeometry(lp.s, 0), lp.c ? landCreamMat : landMat);
      patch.position.copy(pPos);
      patch.lookAt(pPos.clone().multiplyScalar(2));
      patch.scale.set(1.2, 1.0, 0.38);
      globeSelf.globeGroup.add(patch);
    });

    // Custom Fresnel atmosphere glow
    var atmoMat = new THREE.ShaderMaterial({
      vertexShader: [
        'varying vec3 vNormal;',
        'void main() {',
        '  vNormal = normalize(normalMatrix * normal);',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying vec3 vNormal;',
        'uniform vec3 glowColor;',
        'void main() {',
        '  float intensity = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);',
        '  gl_FragColor = vec4(glowColor, 1.0) * max(0.0, intensity);',
        '}'
      ].join('\n'),
      uniforms: { glowColor: { value: new THREE.Color(0xd9886c) } },
      side: THREE.BackSide,
      blending: THREE.NormalBlending,
      opacity: 0.28,
      transparent: true,
      depthWrite: false
    });
    var atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 64, 64), atmoMat);
    this.scene.add(atmo);

    this.dotTexture = this.createGlowTexture();

    var self = this;
    CITIES.forEach(function (c) {
      var pos = self.latLonToVector3(c.lat, c.lon, R * 1.006);
      var dot = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.028, 0),
        new THREE.MeshBasicMaterial({ color: 0xfff8ee })
      );
      dot.position.copy(pos);
      self.globeGroup.add(dot);

      var ring = new THREE.Mesh(
        new THREE.RingGeometry(0.022, 0.04, 6),
        new THREE.MeshBasicMaterial({ color: 0xe7b88a, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
      );
      ring.position.copy(pos);
      ring.lookAt(pos.clone().multiplyScalar(2));
      ring.userData = { phase: Math.random() * Math.PI * 2 };
      self.globeGroup.add(ring);
      self.pulseRings.push(ring);
    });

    // Start immediately with detailed continental polygons, then upgrade via world-atlas if available
    // Pure poly globe ready
    if (window.d3 && window.topojson && typeof window.fetch === 'function' && window.location.protocol !== 'file:') {
      window.fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (world) {
          if (!world || !world.objects || !world.objects.land) return;
          var landGeo = window.topojson.feature(world, world.objects.land);
          var off = document.createElement('canvas');
          off.width = self.maskW;
          off.height = self.maskH;
          var ctx = off.getContext('2d');
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, self.maskW, self.maskH);
          var proj = window.d3.geoEquirectangular()
            .scale(self.maskW / (2 * Math.PI))
            .translate([self.maskW / 2, self.maskH / 2]);
          var pathGen = window.d3.geoPath(proj, ctx);
          ctx.beginPath();
          pathGen(landGeo);
          ctx.fillStyle = '#ffffff';
          ctx.fill();
          self.landMaskData = ctx.getImageData(0, 0, self.maskW, self.maskH).data;
          self.rebuildParticles();
        })
        .catch(function () { /* keep realistic fallback mask */ });
    }

    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.bindEvents();
    return this;
  };

  GlobeScene.prototype.pickGlobe = function (clientX, clientY) {
    if (!this.camera || !this.globeGroup) return false;
    var rect = this.canvas.getBoundingClientRect();
    this.ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    return this.raycaster.intersectObjects(this.globeGroup.children, true).length > 0;
  };

  GlobeScene.prototype.bindEvents = function () {
    var self = this;
    var canvas = this.canvas;

    this._bound.pointerDown = function (e) {
      if (!self.active || self.entering) return;
      self.dragging = true;
      self.dragDist = 0;
      self.lastX = e.clientX;
      self.lastY = e.clientY;
      canvas.classList.add('is-dragging');
    };

    this._bound.pointerMove = function (e) {
      if (!self.active) return;
      if (!self.dragging) {
        canvas.classList.toggle('is-hovering', self.pickGlobe(e.clientX, e.clientY));
        return;
      }
      var dx = e.clientX - self.lastX;
      var dy = e.clientY - self.lastY;
      self.lastX = e.clientX;
      self.lastY = e.clientY;
      self.dragDist += Math.abs(dx) + Math.abs(dy);
      self.rotY += dx * 0.006;
      self.rotX = U.clamp(self.rotX + dy * 0.005, -1.1, 1.1);
    };

    this._bound.pointerUp = function (e) {
      if (!self.dragging) return;
      self.dragging = false;
      canvas.classList.remove('is-dragging');
      if (self.active && !self.entering && self.dragDist < 7 && self.pickGlobe(e.clientX, e.clientY)) {
        self.enterHub();
      }
    };

    this._bound.wheel = function (e) {
      if (!self.active || self.entering) return;
      e.preventDefault();
      self.targetRadius = U.clamp(self.targetRadius + e.deltaY * 0.004, 2.2, 8.5);
    };

    this._bound.resize = function () {
      if (!self.renderer || !self.camera) return;
      var w = window.innerWidth;
      var h = window.innerHeight;
      self.camera.aspect = w / h;
      self.camera.updateProjectionMatrix();
      self.renderer.setSize(w, h, false);
    };

    canvas.addEventListener('pointerdown', this._bound.pointerDown);
    window.addEventListener('pointermove', this._bound.pointerMove);
    window.addEventListener('pointerup', this._bound.pointerUp);
    canvas.addEventListener('wheel', this._bound.wheel, { passive: false });
    window.addEventListener('resize', this._bound.resize);
  };

  GlobeScene.prototype.enterHub = function () {
    if (this.entering) return;
    this.entering = true;
    this.targetRadius = 2.3;
    var self = this;
    setTimeout(function () {
      self.entering = false;
      self.targetRadius = 4.3;
      if (self.opts.onEnterHub) self.opts.onEnterHub();
    }, 450);
  };

  GlobeScene.prototype.show = function () {
    if (this.root) {
      this.root.classList.remove('is-hidden');
      this.root.setAttribute('aria-hidden', 'false');
    }
    this.entering = false;
    this.radius = 4.6;
    this.targetRadius = 4.3;
    this.active = true;
    this.startLoop();
  };

  GlobeScene.prototype.hide = function () {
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

  GlobeScene.prototype.startLoop = function () {
    if (this.rafId !== null) return;
    var self = this;
    var clock = new THREE.Clock();

    function tick() {
      if (!self.active) {
        self.rafId = null;
        return;
      }
      self.rafId = requestAnimationFrame(tick);
      var elapsed = clock.getElapsedTime();
      if (!self.dragging && !self.entering) self.rotY += 0.0016;
      self.globeGroup.rotation.y = self.rotY;
      self.globeGroup.rotation.x = self.rotX;

      self.pulseRings.forEach(function (ring) {
        var t = (elapsed * 1.4 + ring.userData.phase) % 1;
        var scale = 0.6 + t * 1.8;
        ring.scale.set(scale, scale, 1);
        ring.material.opacity = (1 - t) * 0.72;
      });

      self.radius += (self.targetRadius - self.radius) * 0.1;
      self.camera.position.set(0, 0.8, self.radius);
      self.camera.lookAt(0, 0, 0);
      self.renderer.render(self.scene, self.camera);
    }
    this.rafId = requestAnimationFrame(tick);
  };

  window.CEEC.GlobeScene = GlobeScene;
}());
