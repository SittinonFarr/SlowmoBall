// SlowMoBall — a 3D dodge arena. Third-person, mouse-look, hold Shift for slow-mo.
// All tuning values live in config.js and are read through tune.<name>.value.
// Game logic runs on a fixed step only; render is decoupled from simulation.
(function () {
  'use strict';

  if (!window.THREE) {
    document.querySelector('#title .pitch').textContent =
      'Three.js failed to load from vendor/three.js — the game cannot start.';
    return;
  }

  // ---------- helpers ----------
  var tune = window.tune;
  function v(name) { return tune[name].value; }
  function clamp(x, lo, hi) { return x < lo ? lo : (x > hi ? hi : x); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function easeOut(k) { return 1 - (1 - k) * (1 - k); }

  var params = new URLSearchParams(location.search);
  var CHEAP = params.get('cheap') === '1';
  var START_SCENE = params.get('scene') === 'figures' ? 'figures' : 'title';

  // ---------- renderer / scene / camera ----------
  var canvas = document.getElementById('game');
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !CHEAP });
  renderer.setPixelRatio(CHEAP ? 0.5 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  if ('outputEncoding' in renderer) renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.setClearColor(0x05070c, 1);

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070c);
  scene.fog = new THREE.FogExp2(0x05070c, 0.026);

  var camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 300);

  var ambient = new THREE.AmbientLight(0x28344a, 0.9);
  scene.add(ambient);
  var hemi = new THREE.HemisphereLight(0x25375a, 0x090a10, 0.7);
  scene.add(hemi);
  var playerLight = new THREE.PointLight(0x66e0ff, 2.2, 16, 2);
  scene.add(playerLight);
  var rim = new THREE.DirectionalLight(0x88bbff, 0.35);
  rim.position.set(-8, 12, -6);
  scene.add(rim);

  // ---------- code-drawn textures ----------
  function makeRadialTexture(stops) {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (var i = 0; i < stops.length; i++) grad.addColorStop(stops[i][0], stops[i][1]);
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    var tex = new THREE.CanvasTexture(c);
    return tex;
  }
  var glowTex = makeRadialTexture([
    [0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']
  ]);
  var burstTex = makeRadialTexture([
    [0, 'rgba(255,255,255,0)'], [0.62, 'rgba(255,255,255,0)'], [0.70, 'rgba(255,255,255,0.9)'],
    [0.78, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,0)']
  ]);

  function makeLabelTexture(text) {
    var c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    var g = c.getContext('2d');
    g.font = '700 64px system-ui, "Segoe UI", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#eaf6ff';
    g.fillText(text, 256, 64);
    return new THREE.CanvasTexture(c);
  }

  // ---------- materials ----------
  var MAT = {
    bodyCyan: new THREE.MeshStandardMaterial({ color: 0x14364a, emissive: 0x1fc4ef, emissiveIntensity: 0.35, roughness: 0.55, metalness: 0.15 }),
    bodyDeep: new THREE.MeshStandardMaterial({ color: 0x0e1626, emissive: 0x123c6e, emissiveIntensity: 0.4, roughness: 0.6, metalness: 0.2 }),
    brightCyan: new THREE.MeshBasicMaterial({ color: 0x8ef0ff }),
    icy: new THREE.MeshBasicMaterial({ color: 0x9fd8ff }),
    ball: new THREE.MeshBasicMaterial({ color: 0xff8844 }),
    streak: new THREE.MeshBasicMaterial({ color: 0xff6622, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false }),
    floor: new THREE.MeshStandardMaterial({ color: 0x0b0e16, roughness: 0.92, metalness: 0.05 }),
    ring: new THREE.MeshBasicMaterial({ color: 0x2a5f9e, transparent: true, opacity: 0.4 }),
    edge: new THREE.MeshBasicMaterial({ color: 0x3f8fd9, transparent: true, opacity: 0.85 }),
    tick: new THREE.MeshBasicMaterial({ color: 0x24466e, transparent: true, opacity: 0.7 })
  };

  // ---------- figures (drawn in code, no emoji, no plain circles as figures) ----------
  function capsule(r, len, mat) {
    return new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), mat);
  }

  function buildPlayer() {
    var g = new THREE.Group();
    // legs
    var legL = capsule(0.09, 0.5, MAT.bodyDeep); legL.position.set(-0.15, 0.36, 0);
    var legR = capsule(0.09, 0.5, MAT.bodyDeep); legR.position.set(0.15, 0.36, 0);
    // torso: wide shoulders, slim waist — reads as a small athlete
    var torso = capsule(0.22, 0.55, MAT.bodyCyan);
    torso.position.y = 1.05; torso.scale.z = 0.72;
    var shoulders = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.13, 0.28), MAT.bodyCyan);
    shoulders.position.y = 1.32;
    // head with a bright visor
    var head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), MAT.bodyDeep);
    head.position.y = 1.62;
    var visor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.1), MAT.brightCyan);
    visor.position.set(0, 1.63, 0.12);
    // arms
    var armL = capsule(0.07, 0.45, MAT.bodyCyan); armL.position.set(-0.36, 1.12, 0);
    var armR = capsule(0.07, 0.45, MAT.bodyCyan); armR.position.set(0.36, 1.12, 0);
    // chest core
    var core = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.07), MAT.brightCyan);
    core.position.set(0, 1.18, 0.17);
    // ground glow
    var glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0x2fd4ff, transparent: true, opacity: 0.5,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    glow.scale.set(2.6, 2.6, 1); glow.position.y = 0.06;
    g.add(legL, legR, torso, shoulders, head, visor, armL, armR, core, glow);
    g.userData.parts = { legL: legL, legR: legR, torso: torso, head: head };
    return g;
  }

  function buildThrower(i) {
    var g = new THREE.Group();
    // tripod legs
    for (var k = 0; k < 3; k++) {
      var leg = capsule(0.08, 0.95, MAT.bodyDeep);
      var a = (k / 3) * Math.PI * 2;
      leg.position.set(Math.sin(a) * 0.34, 0.52, Math.cos(a) * 0.34);
      leg.rotation.set(Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5);
      g.add(leg);
    }
    // hub, torso leaning back, hooded head with an icy visor slit
    var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.22, 10), MAT.bodyDeep);
    hub.position.y = 0.98; g.add(hub);
    var torso = capsule(0.26, 0.62, MAT.bodyCyan);
    torso.position.y = 1.42; torso.rotation.x = -0.14; torso.scale.z = 0.8;
    var hood = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 10), MAT.bodyDeep);
    hood.position.y = 1.92; hood.scale.y = 0.82;
    var eyeMat = new THREE.MeshBasicMaterial({ color: 0x9fd8ff });
    var eye = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.055, 0.1), eyeMat);
    eye.position.set(0, 1.95, 0.17);
    // charge crystal on the chest
    var crystalMat = new THREE.MeshBasicMaterial({ color: 0x2a4f7e });
    var crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), crystalMat);
    crystal.position.set(0, 1.5, 0.2);
    var chargeGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0x3f8fd9, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    chargeGlow.position.set(0, 1.55, 0.3); chargeGlow.scale.set(1.4, 1.4, 1);
    // throwing arm on a pivot
    var armPivot = new THREE.Group();
    armPivot.position.set(0.4, 1.62, 0.05);
    var arm = capsule(0.09, 0.8, MAT.bodyCyan);
    arm.position.y = 0.45;
    var hand = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), MAT.bodyDeep);
    hand.position.y = 0.92;
    armPivot.add(arm, hand);
    armPivot.rotation.x = -0.55;
    g.add(hub, torso, hood, eye, crystal, chargeGlow, armPivot);
    // base ring glow
    var bg = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0x17457e, transparent: true, opacity: 0.4,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    bg.position.y = 0.05; bg.scale.set(2.2, 2.2, 1);
    g.add(bg);
    g.userData = { armPivot: armPivot, hand: hand, eyeMat: eyeMat, crystalMat: crystalMat, chargeGlow: chargeGlow, index: i };
    return g;
  }

  var ARM_REST = -0.55, ARM_WIND = -2.55, ARM_THROW = 1.05;

  function buildBallMesh(dir, speed) {
    var r = v('ballRadius');
    var group = new THREE.Group();
    var ball = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), MAT.ball);
    var glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, color: 0xff9955, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    glow.scale.set(r * 7, r * 7, 1);
    group.add(ball, glow);
    // comet streak behind the ball, one draw call
    var len = Math.max(0.6, speed * v('trailLength'));
    var streak = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, 0.02, 1, 6, 1, true), MAT.streak);
    streak.scale.y = len;
    var back = dir.clone().negate();
    streak.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), back);
    streak.position.copy(back).multiplyScalar(len / 2 + r * 0.4);
    group.add(streak);
    return group;
  }

  // ---------- arena ----------
  var arena = new THREE.Group();
  var floor = new THREE.Mesh(new THREE.CircleGeometry(v('arenaRadius') + 2.5, 96), MAT.floor);
  floor.rotation.x = -Math.PI / 2;
  arena.add(floor);
  var RING_RADII = [0.25, 0.45, 0.75, 1.0];
  for (var ri = 0; ri < RING_RADII.length; ri++) {
    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(v('arenaRadius') * RING_RADII[ri], 0.03, 6, 96),
      ri === RING_RADII.length - 1 ? MAT.edge : MAT.ring
    );
    ring.rotation.x = Math.PI / 2;
    arena.add(ring);
  }
  for (var ti = 0; ti < 24; ti++) {
    var ta = (ti / 24) * Math.PI * 2;
    var tickMark = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.7), MAT.tick);
    tickMark.position.set(Math.sin(ta) * v('arenaRadius') * 0.875, 0.011, Math.cos(ta) * v('arenaRadius') * 0.875);
    tickMark.rotation.y = ta;
    arena.add(tickMark);
  }
  scene.add(arena);

  // ---------- state ----------
  var S = {
    scene: START_SCENE,
    started: false,
    alive: true,
    paused: false,
    time: 0,
    best: 0,
    wave: 1,
    waveT: 0,
    meter: 1,
    cut: false,
    usedSlow: false,
    grazes: 0,
    dodges: 0,
    timeScale: 1,
    bannerT: 0,
    deathT: 0,
    px: 0, pz: 0, pvx: 0, pvz: 0
  };
  try {
    var storedBest = parseFloat(window.localStorage.getItem('slowmoball-best'));
    if (isFinite(storedBest)) S.best = storedBest;
  } catch (e) { /* localStorage unavailable on some setups — run without a best */ }

  var player = buildPlayer();
  scene.add(player);
  var throwers = [];
  var balls = [];
  var bursts = [];

  function spawnBurst(x, y, z) {
    var sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: burstTex, color: 0x8ef0ff, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    sprite.position.set(x, y, z);
    sprite.scale.set(0.8, 0.8, 1);
    scene.add(sprite);
    bursts.push({ sprite: sprite, t: 0 });
  }

  // ---------- input ----------
  var keys = {};
  var camYaw = Math.PI * 0.85, camPitch = 0.45;
  var locked = false, dragging = false, lastMX = null, lastMY = null;

  function normKey(k) {
    k = (k || '').toLowerCase();
    if (k === ' ') return 'space';
    if (k === 'arrowup') return 'up';
    if (k === 'arrowdown') return 'down';
    if (k === 'arrowleft') return 'left';
    if (k === 'arrowright') return 'right';
    if (k === 'escape') return 'escape';
    return k;
  }

  function dodgeBasis() {
    var d = v('cameraDistance');
    var horiz = Math.max(0.5, Math.cos(camPitch) * d);
    var cx = S.px + Math.sin(camYaw) * horiz;
    var cz = S.pz + Math.cos(camYaw) * horiz;
    var fx = S.px - cx, fz = S.pz - cz;
    var fl = Math.sqrt(fx * fx + fz * fz) || 1;
    fx /= fl; fz /= fl;
    return { fx: fx, fz: fz, rx: -fz, rz: fx };
  }

  function dodge(dx, dz) {
    S.pvx += dx * v('dodgeImpulse');
    S.pvz += dz * v('dodgeImpulse');
    S.dodges++;
  }

  function togglePause() {
    if (S.scene !== 'play' || !S.alive || !S.started) return;
    S.paused = !S.paused;
    setScene('play'); // refresh overlay visibility
  }

  function press(k) {
    k = normKey(k);
    if (k === 'enter') {
      if (S.scene === 'title' || S.scene === 'gameover') startRun();
      return;
    }
    if (k === 'r') {
      if (S.scene === 'play' || S.scene === 'gameover') startRun();
      return;
    }
    if (k === 'p' || k === 'escape') { togglePause(); return; }
    if (S.scene === 'play' && S.alive && !S.paused) {
      var b = dodgeBasis();
      if (k === 'w' || k === 'up') dodge(b.fx, b.fz);
      else if (k === 's' || k === 'down') dodge(-b.fx, -b.fz);
      else if (k === 'a' || k === 'left') dodge(-b.rx, -b.rz);
      else if (k === 'd' || k === 'right') dodge(b.rx, b.rz);
    }
  }

  document.addEventListener('keydown', function (e) {
    var k = normKey(e.key);
    if (k === 'up' || k === 'down' || k === 'left' || k === 'right' || k === 'space') e.preventDefault();
    if (!e.repeat) press(k);
    keys[k] = true;
  });
  document.addEventListener('keyup', function (e) {
    var k = normKey(e.key);
    keys[k] = false;
    if (k === 'shift') S.cut = false;
  });

  document.addEventListener('click', function () {
    if (S.scene === 'title' || S.scene === 'gameover') { startRun(); return; }
    if (S.scene === 'play' && !locked) requestLock();
  });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('mousedown', function (e) {
    if (S.scene !== 'play') return;
    if (e.button === 2) keys['shift'] = true; // right mouse also slows time
    if (e.button === 0 && !locked) { dragging = true; lastMX = e.clientX; lastMY = e.clientY; }
  });
  document.addEventListener('mouseup', function (e) {
    if (e.button === 2) keys['shift'] = false;
    if (e.button === 0) dragging = false;
  });
  document.addEventListener('mousemove', function (e) {
    if (S.scene !== 'play') { lastMX = lastMY = null; return; }
    var sens = v('mouseSensitivity');
    if (locked) {
      camYaw -= e.movementX * sens;
      camPitch = clamp(camPitch + e.movementY * sens, 0.12, 0.9);
    } else if (dragging) {
      if (lastMX !== null) {
        camYaw -= (e.clientX - lastMX) * sens * 1.4;
        camPitch = clamp(camPitch + (e.clientY - lastMY) * sens * 1.4, 0.12, 0.9);
      }
      lastMX = e.clientX; lastMY = e.clientY;
    } else { lastMX = lastMY = null; }
  });

  function requestLock() {
    try {
      var p = canvas.requestPointerLock();
      if (p && typeof p.catch === 'function') p.catch(function () { /* lock unavailable — drag-look still works */ });
    } catch (e) { /* lock unavailable — drag-look still works */ }
  }
  document.addEventListener('pointerlockchange', function () {
    locked = document.pointerLockElement === canvas;
  });

  // ---------- throwing ----------
  function throwerCount() {
    return Math.min(Math.round(v('maxThrowers')), Math.round(v('baseThrowers')) + (S.wave - 1) * Math.round(v('throwersPerWave')));
  }
  function ballSpeed() {
    return Math.min(v('maxBallSpeed'), v('baseBallSpeed') + (S.wave - 1) * v('ballSpeedPerWave'));
  }
  function throwCooldown() {
    return Math.max(v('minThrowCooldown'), v('baseThrowCooldown') - (S.wave - 1) * v('cooldownPerWave'));
  }

  function rebuildThrowers() {
    for (var i = 0; i < throwers.length; i++) scene.remove(throwers[i].group);
    throwers = [];
    var n = throwerCount();
    var offset = (S.wave - 1) * 0.42;
    for (var j = 0; j < n; j++) {
      var a = offset + (j / n) * Math.PI * 2;
      var t = buildThrower(j);
      t.position.set(Math.sin(a) * v('throwerRingRadius'), 0, Math.cos(a) * v('throwerRingRadius'));
      t.lookAt(0, t.position.y, 0);
      scene.add(t);
      throwers.push({
        group: t, index: j,
        armPivot: t.userData.armPivot, hand: t.userData.hand,
        eyeMat: t.userData.eyeMat, crystalMat: t.userData.crystalMat,
        chargeGlow: t.userData.chargeGlow,
        state: 'idle', t: 0, cooldown: throwCooldown() * (0.3 + Math.random()), phase: Math.random() * 10, releaseT: 0, charge: 0
      });
    }
  }

  var tmpV = new THREE.Vector3();
  var tmpV2 = new THREE.Vector3();
  var eyeCool = new THREE.Color(0x9fd8ff), eyeHot = new THREE.Color(0xffd9a8);
  var cryCool = new THREE.Color(0x2a4f7e), cryHot = new THREE.Color(0x9fe0ff);

  function throwBall(t) {
    t.hand.getWorldPosition(tmpV);
    var speed = ballSpeed();
    var target = tmpV2.set(S.px, 0.95, S.pz);
    var dist = Math.max(1, target.distanceTo(tmpV));
    var flight = dist / speed;
    var lead = v('aimLead');
    var aimX = S.px + S.pvx * lead * flight + (Math.random() - 0.5) * 2 * v('aimSpread');
    var aimY = 0.95 + (Math.random() - 0.5) * v('aimSpread') * 0.6;
    var aimZ = S.pz + S.pvz * lead * flight + (Math.random() - 0.5) * 2 * v('aimSpread');
    var dir = new THREE.Vector3(aimX - tmpV.x, aimY - tmpV.y, aimZ - tmpV.z).normalize();
    var mesh = buildBallMesh(dir, speed);
    mesh.position.copy(tmpV);
    scene.add(mesh);
    balls.push({ mesh: mesh, vel: dir.multiplyScalar(speed), grazed: false });
  }

  function updateThrowers(fs) {
    var tele = v('telegraphTime');
    for (var i = 0; i < throwers.length; i++) {
      var t = throwers[i];
      t.phase += fs;
      var targetCharge = 0;
      if (t.state === 'windup') {
        t.t += fs;
        var w = Math.min(1, t.t / tele);
        t.armPivot.rotation.x = lerp(ARM_REST, ARM_WIND, easeOut(w));
        targetCharge = w;
        if (t.t >= tele) {
          throwBall(t);
          t.state = 'idle';
          t.releaseT = 0.22;
          t.cooldown = throwCooldown() * (0.75 + Math.random() * 0.5);
        }
      } else {
        if (t.releaseT > 0) {
          t.releaseT -= fs;
          var k = 1 - Math.max(0, t.releaseT) / 0.22;
          t.armPivot.rotation.x = lerp(ARM_THROW, ARM_REST, easeOut(k));
        } else {
          t.armPivot.rotation.x = ARM_REST + Math.sin(t.phase * 1.1 + t.index) * 0.06;
        }
        t.cooldown -= fs;
        if (t.cooldown <= 0) { t.state = 'windup'; t.t = 0; }
      }
      t.charge += (targetCharge - t.charge) * Math.min(1, 10 * fs);
      t.eyeMat.color.copy(eyeCool).lerp(eyeHot, t.charge);
      t.crystalMat.color.copy(cryCool).lerp(cryHot, t.charge);
      t.chargeGlow.material.opacity = t.charge * 0.75;
    }
  }

  // ---------- balls / hits / grazes ----------
  function ballLogic(fs) {
    var hitR = v('hitRadius') + v('ballRadius');
    var grazeR = v('grazeRadius') + v('ballRadius');
    var cullR = v('arenaRadius') + 9;
    for (var i = balls.length - 1; i >= 0; i--) {
      var b = balls[i];
      b.mesh.position.x += b.vel.x * fs;
      b.mesh.position.y += b.vel.y * fs;
      b.mesh.position.z += b.vel.z * fs;
      var dx = b.mesh.position.x - S.px;
      var dy = b.mesh.position.y - 0.95;
      var dz = b.mesh.position.z - S.pz;
      var d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d < hitR) { die(); return; }
      if (!b.grazed && d < grazeR) {
        b.grazed = true;
        S.grazes++;
        S.meter = Math.min(v('meterMax'), S.meter + v('grazeRefill'));
        spawnBurst(b.mesh.position.x, b.mesh.position.y, b.mesh.position.z);
      }
      if (b.mesh.position.x * b.mesh.position.x + b.mesh.position.z * b.mesh.position.z > cullR * cullR ||
          b.mesh.position.y < -4 || b.mesh.position.y > 30) {
        scene.remove(b.mesh);
        balls.splice(i, 1);
      }
    }
  }

  function updateBursts(fs) {
    for (var i = bursts.length - 1; i >= 0; i--) {
      var bu = bursts[i];
      bu.t += fs;
      var k = bu.t / 0.35;
      if (k >= 1) { scene.remove(bu.sprite); bursts.splice(i, 1); continue; }
      var sc = lerp(0.9, 2.6, easeOut(k));
      bu.sprite.scale.set(sc, sc, 1);
      bu.sprite.material.opacity = 0.95 * (1 - k);
    }
  }

  // ---------- run control ----------
  function startRun() {
    S.started = true;
    S.alive = true;
    S.paused = false;
    S.time = 0;
    S.wave = 1;
    S.waveT = 0;
    S.meter = v('meterMax');
    S.cut = false;
    S.usedSlow = false;
    S.grazes = 0;
    S.dodges = 0;
    S.deathT = 0;
    S.px = 0; S.pz = 0; S.pvx = 0; S.pvz = 0;
    S.bannerT = v('waveBannerTime');
    for (var i = 0; i < balls.length; i++) scene.remove(balls[i].mesh);
    balls = [];
    for (var j = 0; j < bursts.length; j++) scene.remove(bursts[j].sprite);
    bursts = [];
    rebuildThrowers();
    document.body.classList.remove('hit');
    camYaw = Math.PI * 0.85;
    setScene('play');
  }

  function die() {
    if (!S.alive) return;
    S.alive = false;
    S.deathT = 0;
    S.best = Math.max(S.best, S.time);
    try { window.localStorage.setItem('slowmoball-best', String(S.best)); } catch (e) { /* best not stored */ }
    document.body.classList.add('hit');
    if (document.exitPointerLock) { try { document.exitPointerLock(); } catch (e) { /* not locked */ } }
    document.getElementById('finaltime').textContent = S.time.toFixed(1);
    document.getElementById('finalwave').textContent = String(S.wave);
    document.getElementById('finalgrazes').textContent = String(S.grazes);
    document.getElementById('finalbest').textContent = S.best.toFixed(1);
  }

  function slowActive() {
    return !!(keys['shift'] && S.meter > 0 && !S.cut && S.alive && S.scene === 'play' && !S.paused);
  }

  // ---------- fixed-step simulation ----------
  function tick(fs) {
    if (S.scene !== 'play' || S.paused || !S.alive) return;
    S.time += fs;

    // slow-mo meter
    if (slowActive()) {
      S.meter -= v('meterDrain') * fs;
      S.usedSlow = true;
      if (S.meter <= 0) { S.meter = 0; S.cut = true; }
    } else {
      S.meter = Math.min(v('meterMax'), S.meter + v('meterRegen') * fs);
    }

    // waves
    S.waveT += fs;
    if (S.waveT >= v('waveLength')) {
      S.waveT = 0;
      S.wave++;
      S.bannerT = v('waveBannerTime');
      rebuildThrowers();
    }
    if (S.bannerT > 0) S.bannerT -= fs;

    // player: dodge-step physics, spring back to the eye of the storm
    S.pvx *= Math.max(0, 1 - v('dodgeFriction') * fs);
    S.pvz *= Math.max(0, 1 - v('dodgeFriction') * fs);
    S.pvx += -S.px * v('centerSpring') * fs;
    S.pvz += -S.pz * v('centerSpring') * fs;
    S.px += S.pvx * fs;
    S.pz += S.pvz * fs;
    var off = Math.sqrt(S.px * S.px + S.pz * S.pz);
    var maxOff = v('maxOffset');
    if (off > maxOff) { S.px *= maxOff / off; S.pz *= maxOff / off; }

    updateThrowers(fs);
    ballLogic(fs);
    updateBursts(fs);
  }

  // ---------- figures scene (every unit with its name under it) ----------
  var figuresScene = null, figCamera = null, figTurn = [];
  function buildFiguresScene() {
    figuresScene = new THREE.Scene();
    figuresScene.background = new THREE.Color(0x04050a);
    figuresScene.add(new THREE.AmbientLight(0x2a3a52, 1.0));
    var fl = new THREE.DirectionalLight(0x9fd0ff, 0.8);
    fl.position.set(4, 8, 6);
    figuresScene.add(fl);
    var fl2 = new THREE.DirectionalLight(0xff9955, 0.35);
    fl2.position.set(-6, 4, -4);
    figuresScene.add(fl2);

    function pedestal(x) {
      var p = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.16, 28), MAT.floor);
      p.position.set(x, 0.08, 0);
      figuresScene.add(p);
    }
    function label(x, text) {
      var plane = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 0.85),
        new THREE.MeshBasicMaterial({ map: makeLabelTexture(text), transparent: true })
      );
      plane.position.set(x, 0.62, 1.9);
      plane.rotation.x = -0.16;
      figuresScene.add(plane);
    }

    pedestal(-4.4); pedestal(0); pedestal(4.4);
    var p = buildPlayer(); p.position.set(-4.4, 0.16, 0);
    figuresScene.add(p); figTurn.push(p);
    var t = buildThrower(0); t.position.set(0, 0.16, 0);
    figuresScene.add(t); figTurn.push(t);
    var b = buildBallMesh(new THREE.Vector3(1, 0, 0), v('baseBallSpeed') + 6);
    b.position.set(4.4, 1.15, 0);
    figuresScene.add(b); figTurn.push(b);

    label(-4.4, 'PLAYER');
    label(0, 'THROWER');
    label(4.4, 'BALL');

    figCamera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    figCamera.position.set(0, 2.1, 10.6);
    figCamera.lookAt(0, 1.15, 0);
  }

  // ---------- check hooks ----------
  window.game = {
    get scene() { return S.scene; },
    set scene(name) { setScene(name); },
    state: S,
    press: function (key) { press(normKey(key)); },
    hold: function (key, down) {
      var k = normKey(key);
      keys[k] = !!down;
      if (k === 'shift' && !down) S.cut = false;
    },
    step: function (n) {
      var fs = v('fixedStep');
      n = n || 1;
      for (var i = 0; i < n; i++) tick(fs);
      render();
    },
    clock: function (ms) {
      var fs = v('fixedStep');
      var ticks = Math.max(0, Math.round((ms / 1000) / fs));
      for (var i = 0; i < ticks; i++) tick(fs);
      render();
    }
  };

  // ---------- DOM ----------
  var el = {
    time: document.getElementById('time'),
    wave: document.getElementById('wave'),
    best: document.getElementById('best'),
    meterfill: document.getElementById('meterfill'),
    meterwrap: document.getElementById('meterwrap'),
    banner: document.getElementById('banner'),
    prompt: document.getElementById('prompt'),
    title: document.getElementById('title'),
    pause: document.getElementById('pause'),
    gameover: document.getElementById('gameover')
  };

  function setScene(name) {
    S.scene = name;
    document.body.dataset.scene = name;
    el.title.classList.toggle('hidden', name !== 'title');
    el.pause.classList.toggle('hidden', !(name === 'play' && S.paused));
    el.gameover.classList.toggle('hidden', name !== 'gameover');
    if (name === 'figures' && !figuresScene) buildFiguresScene();
    if (name === 'figures') {
      document.body.classList.remove('slowmo', 'hit');
      el.title.classList.add('hidden');
      el.pause.classList.add('hidden');
      el.gameover.classList.add('hidden');
    }
  }

  function updateHUD() {
    el.time.textContent = S.time.toFixed(1);
    el.wave.textContent = String(S.wave);
    el.best.textContent = S.best.toFixed(1);
    el.meterfill.style.width = clamp(100 * S.meter / v('meterMax'), 0, 100) + '%';
    el.meterwrap.classList.toggle('cut', S.cut);
    var showBanner = S.bannerT > 0 && S.alive;
    el.banner.textContent = 'WAVE ' + S.wave;
    el.banner.classList.toggle('show', showBanner);
    var showPrompt = S.scene === 'play' && S.alive && !S.usedSlow && S.time < v('promptTime');
    el.prompt.classList.toggle('show', showPrompt);
    document.body.classList.toggle('slowmo', S.timeScale < 0.85 && S.alive && S.scene === 'play');
  }

  // ---------- render ----------
  var lastRaf = performance.now();
  function render() {
    if (S.scene === 'figures') {
      for (var i = 0; i < figTurn.length; i++) figTurn[i].rotation.y += 0.006;
      renderer.render(figuresScene, figCamera);
      return;
    }
    // camera orbit around the player
    var d = v('cameraDistance');
    var horiz = Math.cos(camPitch) * d;
    var cy = 1.2 + Math.sin(camPitch) * d + (v('cameraHeight') - 3.4);
    camera.position.set(S.px + Math.sin(camYaw) * horiz, cy, S.pz + Math.cos(camYaw) * horiz);
    camera.lookAt(S.px, 1.2, S.pz);

    // player figure follows the physics body; lean into motion, idle bob
    player.position.set(S.px, 0, S.pz);
    var spd = Math.sqrt(S.pvx * S.pvx + S.pvz * S.pvz);
    player.rotation.y = Math.atan2(S.pvx, S.pvz) * Math.min(0.16, spd * 0.02);
    var bob = (S.alive && S.scene === 'play') ? Math.sin(S.time * 9) * 0.03 * Math.min(1, spd * 0.4) : 0;
    player.position.y = bob;
    player.rotation.x = -Math.min(0.3, spd * 0.03);
    playerLight.position.set(S.px, 2.4, S.pz);

    updateHUD();
    renderer.render(scene, camera);
  }

  function frame(now) {
    var realDt = Math.min((now - lastRaf) / 1000, 0.1);
    lastRaf = now;

    // time-scale easing (real time, not game time)
    var target = slowActive() ? v('slowmoScale') : 1;
    if (!S.alive && S.scene === 'play') {
      S.deathT += realDt;
      target = 0.12;
      if (S.deathT > 1.0) setScene('gameover');
    }
    S.timeScale += (target - S.timeScale) * Math.min(1, v('slowmoLerp') * realDt);

    if (S.scene === 'title') camYaw += realDt * 0.12;

    if (!S.paused) {
      var fs = v('fixedStep');
      acc += realDt * S.timeScale;
      var guard = 0;
      while (acc >= fs && guard++ < 240) { tick(fs); acc -= fs; }
    }
    render();
    requestAnimationFrame(frame);
  }
  var acc = 0;

  window.addEventListener('resize', function () {
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    if (figCamera) {
      figCamera.aspect = window.innerWidth / window.innerHeight;
      figCamera.updateProjectionMatrix();
    }
  });

  // ---------- boot ----------
  setScene(START_SCENE);
  requestAnimationFrame(frame);
})();
