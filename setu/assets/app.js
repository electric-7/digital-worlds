/* SETU · सेतु — Between Matrix & Reality
   Hash-routed bilingual site with four animated canvas worlds:
   seam (home), rain, nature, soul, freedom. */
(function () {
  'use strict';

  var D = window.SETU;
  var root = document.documentElement;
  var app = document.getElementById('app');

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function mk(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; }
  function radial(c, x, y, r, stops) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }
  function vgrad(c, y0, y1, stops) {
    var g = c.createLinearGradient(0, y0, 0, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }

  /* =====================================================================
     STAGE — animated backgrounds (2D canvas, no external libraries)
     Performance: static layers are baked into offscreen backdrops on
     resize, glows/clouds use tiny pre-rendered sprites, and the loop is
     paced at ~30 fps.
     ===================================================================== */
  var Stage = (function () {
    var cv = document.getElementById('stage');
    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1;
    var mode = 'seam';
    var raf = 0, last = 0, t = 0;
    var FRAME = 1000 / 30;
    var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    var reduced = !!(mq && mq.matches);
    var ptr = { x: -9999, y: -9999, on: false };
    var pulses = [];
    var bursts = [];
    var snap = null, snapStart = 0;
    var S = {};
    var SP = null;
    var resizeTimer = 0;

    /* ---------- helpers ---------- */
    function ridgeY(base, amp, f1, f2, ph, x) {
      return base + Math.sin(x * f1 + ph) * amp + Math.sin(x * f2 + ph * 1.7) * amp * 0.45;
    }
    function ridge(c, base, amp, f1, f2, ph, color) {
      c.beginPath();
      c.moveTo(0, H);
      for (var x = 0; x <= W + 12; x += 12) c.lineTo(x, ridgeY(base, amp, f1, f2, ph, x));
      c.lineTo(W, H);
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
    function sprite(size, stops) {
      var c = mk(size, size), x = c.getContext('2d');
      x.fillStyle = radial(x, size / 2, size / 2, size / 2, stops);
      x.fillRect(0, 0, size, size);
      return c;
    }
    function sprites() {
      if (SP) return SP;
      SP = {
        cloudWarm: sprite(128, [[0, 'rgba(255,224,175,0.95)'], [0.5, 'rgba(255,190,140,0.42)'], [1, 'rgba(255,190,140,0)']]),
        cloudPink: sprite(128, [[0, 'rgba(255,205,170,0.95)'], [0.5, 'rgba(205,160,200,0.42)'], [1, 'rgba(205,160,200,0)']]),
        halo: sprite(256, [[0, 'rgba(195,155,255,0.42)'], [0.36, 'rgba(140,90,230,0.17)'], [1, 'rgba(140,90,230,0)']]),
        orb: sprite(256, [[0, 'rgba(255,236,202,0.98)'], [0.16, 'rgba(255,192,222,0.82)'], [0.42, 'rgba(182,132,255,0.5)'], [0.75, 'rgba(120,70,220,0.16)'], [1, 'rgba(120,70,220,0)']]),
        core: sprite(128, [[0, 'rgba(255,255,255,0.95)'], [0.45, 'rgba(255,238,216,0.5)'], [1, 'rgba(255,238,216,0)']])
      };
      return SP;
    }
    function backdrop(build) {
      var bg = mk(cv.width, cv.height), c = bg.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      build(c);
      return bg;
    }
    function drawClouds(c, list, dt, spriteKey, px, resetX) {
      var spr = sprites()[spriteKey];
      for (var i = 0; i < list.length; i++) {
        var cl = list[i];
        cl.x += cl.sp * dt;
        if (cl.x - cl.r * 1.6 > W) cl.x = resetX == null ? -cl.r * 1.2 : resetX;
        var w = cl.r * 3.2, h = cl.r * 0.95;
        c.globalAlpha = cl.a;
        c.drawImage(spr, cl.x - px - w / 2, cl.y - h / 2, w, h);
      }
      c.globalAlpha = 1;
    }
    function drawBird(c, x, y, s, flap, col) {
      var w = s * 1.9, h = s * (0.5 + 0.55 * Math.sin(flap));
      c.strokeStyle = col;
      c.lineWidth = Math.max(1, s * 0.24);
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x - w, y - h);
      c.quadraticCurveTo(x - w * 0.42, y - s * 0.12, x, y);
      c.quadraticCurveTo(x + w * 0.42, y - s * 0.12, x + w, y - h);
      c.stroke();
    }
    function drawPine(c, x, y, h, time, ph) {
      var sway = Math.sin(time * 0.85 + ph) * h * 0.035;
      c.fillStyle = '#041612';
      for (var k = 0; k < 3; k++) {
        var w = h * (0.52 - k * 0.13);
        var top = y - h * (0.5 + k * 0.25);
        var bot = y - h * (0.1 + k * 0.21);
        var sx = sway * (k + 1) * 0.5;
        c.beginPath();
        c.moveTo(x + sx, top);
        c.lineTo(x - w / 2 + sx * 0.4, bot);
        c.lineTo(x + w / 2 + sx * 0.4, bot);
        c.closePath();
        c.fill();
      }
    }

    /* ---------- 01 · MATRIX RAIN ---------- */
    function makeRain() {
      var size = W < 640 ? 12 : 15;
      var gap = Math.round(size * 1.22);
      var n = Math.ceil(W / gap) + 1;
      var items = [];
      for (var i = 0; i < n; i++) items.push({ x: i * gap + gap * 0.5, y: rand(-H, H), sp: rand(85, 235), a: rand(0.42, 1) });
      return { size: size, items: items, glyphs: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789<>[]{}/\\=+*-#$%&:;' };
    }
    function drawRain(c, R, time, dt, clipX) {
      c.fillStyle = 'rgba(2,6,4,0.24)';
      c.fillRect(0, 0, W, H);
      c.font = '600 ' + R.size + 'px "JetBrains Mono", monospace';
      c.textBaseline = 'top';
      var gl = R.glyphs.length;
      for (var i = 0; i < R.items.length; i++) {
        var it = R.items[i];
        var near = ptr.on && Math.abs(it.x - ptr.x) < 70 && Math.abs(it.y - ptr.y) < 130;
        it.y += it.sp * dt * (near ? 1.7 : 1);
        if (it.y > H + R.size * 3) { it.y = -rand(R.size * 2, H * 0.45); it.sp = rand(85, 235); it.a = rand(0.42, 1); }
        if (clipX && it.x > clipX + 56) continue;
        if (near) {
          c.fillStyle = 'rgba(200,255,230,0.16)';
          c.fillRect(it.x - 1.5, it.y - 2, R.size + 3, R.size + 6);
        }
        c.fillStyle = 'rgba(61,255,150,' + (it.a * 0.3).toFixed(3) + ')';
        c.fillText(R.glyphs.charAt((i * 3 + 7) % gl), it.x, it.y - R.size * 2.15);
        c.fillStyle = 'rgba(61,255,150,' + (it.a * 0.6).toFixed(3) + ')';
        c.fillText(R.glyphs.charAt((i * 7 + ((time * 2.5) | 0)) % gl), it.x, it.y - R.size * 1.08);
        c.fillStyle = near ? 'rgba(236,255,246,' + it.a.toFixed(3) + ')' : 'rgba(178,255,212,' + (it.a * 0.92).toFixed(3) + ')';
        c.fillText(R.glyphs.charAt((Math.random() * gl) | 0), it.x, it.y);
      }
    }

    /* ---------- 02 · NATURE ---------- */
    function makeNature() {
      var hz = H * 0.62;
      var clouds = [], pines = [], leaves = [], flies = [], blades = [];
      var i;
      for (i = 0; i < 6; i++) clouds.push({ x: rand(0, W), y: rand(H * 0.08, hz - H * 0.14), r: rand(70, 170) * (W / 1200 + 0.45), sp: rand(4, 10), a: rand(0.22, 0.44) });
      for (i = 0; i < 26; i++) pines.push({ x: rand(-20, W + 20), h: rand(26, 62) * (W / 1200 + 0.5), ph: rand(0, 6.28) });
      for (i = 0; i < 22; i++) leaves.push({ x: rand(0, W), y: rand(0, H), s: rand(3, 6), vy: rand(14, 34), vx: rand(-26, -8), ph: rand(0, 6.28), rot: rand(0, 6.28), vr: rand(-1.5, 1.5), hue: Math.random() < 0.5 ? '150,231,160' : '255,209,102', a: rand(0.4, 0.8) });
      for (i = 0; i < 34; i++) flies.push({ x: rand(0, W), y: rand(H * 0.45, H * 0.95), ph: rand(0, 6.28), sp: rand(0.3, 0.9), r: rand(1, 2.2) });
      for (i = 0; i < 90; i++) {
        var cols = ['110,231,160', '94,214,150', '150,235,180', '76,190,130'];
        blades.push({ x: rand(-20, W + 20), h: rand(26, 78) * (H / 900 + 0.35), ph: rand(0, 6.28), lean: rand(-14, 14), w: rand(1.4, 2.6), col: cols[i % 4], a: rand(0.3, 0.62) });
      }
      var N = { hz: hz, clouds: clouds, pines: pines, leaves: leaves, flies: flies, blades: blades };
      N.bg = backdrop(function (c) {
        c.fillStyle = vgrad(c, 0, hz, [[0, '#03161a'], [0.42, '#0b3a3a'], [0.76, '#a9643c'], [0.92, '#f2b06a'], [1, '#ffd58f']]);
        c.fillRect(0, 0, W, hz + 2);
        var sx = W * 0.68, sy = hz - H * 0.065;
        c.fillStyle = radial(c, sx, sy, H * 0.46, [[0, 'rgba(255,222,150,0.85)'], [0.22, 'rgba(255,170,95,0.34)'], [1, 'rgba(255,170,95,0)']]);
        c.fillRect(0, 0, W, hz + 2);
        c.fillStyle = '#fff0c8';
        c.beginPath(); c.arc(sx, sy, H * 0.036, 0, 6.2832); c.fill();
        ridge(c, hz - H * 0.005, H * 0.055, 0.004, 0.0105, 1.2, 'rgba(24,82,76,0.88)');
        c.fillStyle = vgrad(c, hz - H * 0.08, hz + H * 0.05, [[0, 'rgba(255,205,140,0)'], [0.55, 'rgba(255,208,150,0.24)'], [1, 'rgba(255,205,140,0)']]);
        c.fillRect(0, hz - H * 0.08, W, H * 0.13);
      });
      return N;
    }
    function drawNature(c, N, time, dt) {
      var px = ptr.on ? (ptr.x - W / 2) / W : 0;
      var i, hz = N.hz;
      c.drawImage(N.bg, 0, 0, W, H);
      drawClouds(c, N.clouds, dt, 'cloudWarm', px * 18, null);
      /* mid ridge + pines */
      var mb = hz + H * 0.06, ma = H * 0.038;
      ridge(c, mb, ma, 0.003, 0.009, 3.1, '#0a2b26');
      for (i = 0; i < N.pines.length; i++) {
        var pn = N.pines[i];
        drawPine(c, pn.x, ridgeY(mb, ma, 0.003, 0.009, 3.1, pn.x) + 5, pn.h, time, pn.ph);
      }
      /* near ground */
      ridge(c, hz + H * 0.16, H * 0.05, 0.0025, 0.007, 5.2, '#051b17');
      /* grass blades */
      c.lineCap = 'round';
      for (i = 0; i < N.blades.length; i++) {
        var b = N.blades[i];
        var sway = Math.sin(time * 1.25 + b.ph + b.x * 0.012) * (7 + b.h * 0.14) + b.lean;
        if (ptr.on) {
          var dx = b.x - ptr.x;
          var near = 1 - Math.min(1, Math.abs(dx) / 190);
          if (near > 0) sway += near * 20 * (dx < 0 ? -1 : 1);
        }
        c.strokeStyle = 'rgba(' + b.col + ',' + b.a + ')';
        c.lineWidth = b.w;
        c.beginPath();
        c.moveTo(b.x, H + 6);
        c.quadraticCurveTo(b.x + sway * 0.35, H - b.h * 0.55, b.x + sway, H - b.h);
        c.stroke();
      }
      /* fireflies */
      for (i = 0; i < N.flies.length; i++) {
        var f = N.flies[i];
        var fx = f.x + Math.sin(time * f.sp + f.ph) * 30 + Math.sin(time * 0.4 + f.ph * 2) * 12;
        var fy = f.y + Math.cos(time * f.sp * 0.8 + f.ph) * 18;
        var tw = 0.5 + 0.5 * Math.sin(time * 2.2 + f.ph * 3);
        c.fillStyle = 'rgba(255,230,150,' + (0.25 + tw * 0.65).toFixed(3) + ')';
        c.beginPath(); c.arc(fx, fy, f.r * (0.8 + tw * 0.5), 0, 6.2832); c.fill();
      }
      /* drifting leaves */
      for (i = 0; i < N.leaves.length; i++) {
        var lf = N.leaves[i];
        lf.x += (lf.vx + Math.sin(time * 0.8 + lf.ph) * 16) * dt;
        lf.y += (lf.vy + Math.cos(time * 0.6 + lf.ph) * 8) * dt;
        lf.rot += lf.vr * dt;
        if (lf.y > H + 14) { lf.y = -14; lf.x = rand(0, W * 1.1); }
        if (lf.x < -20) lf.x = W + 16;
        c.save();
        c.translate(lf.x, lf.y);
        c.rotate(lf.rot);
        c.fillStyle = 'rgba(' + lf.hue + ',' + lf.a + ')';
        c.beginPath(); c.ellipse(0, 0, lf.s * 1.7, lf.s * 0.62, 0, 0, 6.2832); c.fill();
        c.restore();
      }
    }

    /* ---------- 03 · SOUL ---------- */
    function makeSoul() {
      var stars = [], orbit = [], sparks = [];
      var i;
      for (i = 0; i < 96; i++) stars.push({ x: rand(0, W), y: rand(0, H * 0.82), r: rand(0.4, 1.4), ph: rand(0, 6.28), sp: rand(0.4, 1.4) });
      for (i = 0; i < 56; i++) orbit.push({
        a: rand(0, 6.28), r: rand(1.35, 2.9), sp: rand(0.12, 0.45) * (Math.random() < 0.5 ? -1 : 1),
        s: rand(0.8, 2.2), ph: rand(0, 6.28),
        col: Math.random() < 0.4 ? '255,154,213' : (Math.random() < 0.5 ? '195,155,255' : '255,217,160')
      });
      for (i = 0; i < 46; i++) sparks.push({ x: rand(0, W), y: rand(0, H), r: rand(0.8, 2.4), sp: rand(10, 34), ph: rand(0, 6.28), a: rand(0.25, 0.8) });
      var O = { stars: stars, orbit: orbit, sparks: sparks };
      var fx = W < 760 ? 0.72 : 0.76, fy = W < 760 ? 0.22 : 0.33;
      O.bg = backdrop(function (c) {
        c.fillStyle = '#080414';
        c.fillRect(0, 0, W, H);
        c.fillStyle = radial(c, W * fx, H * fy, Math.max(W, H) * 0.72, [[0, 'rgba(96,54,178,0.55)'], [0.42, 'rgba(52,24,98,0.3)'], [1, 'rgba(8,4,20,0)']]);
        c.fillRect(0, 0, W, H);
      });
      return O;
    }
    function drawSoul(c, O, time, dt) {
      var i, sp = sprites();
      var fx = W < 760 ? 0.72 : 0.76, fy = W < 760 ? 0.22 : 0.33;
      var cx = W * fx + (ptr.on ? (ptr.x - W / 2) * 0.03 : 0);
      var cy = H * fy + (ptr.on ? (ptr.y - H / 2) * 0.025 : 0);
      c.drawImage(O.bg, 0, 0, W, H);
      /* stars */
      for (i = 0; i < O.stars.length; i++) {
        var st = O.stars[i];
        var tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * st.sp + st.ph));
        c.fillStyle = 'rgba(232,222,255,' + (tw * 0.8).toFixed(3) + ')';
        c.beginPath(); c.arc(st.x, st.y, st.r, 0, 6.2832); c.fill();
      }
      var R = Math.min(W, H) * 0.112;
      var br = 1 + Math.sin(time * 1.05) * 0.055;
      /* halo sprite */
      var hr = R * 5.6 * br;
      c.drawImage(sp.halo, cx - hr, cy - hr, hr * 2, hr * 2);
      /* rotating dashed rings */
      for (var k = 0; k < 3; k++) {
        var rr = R * (1.55 + k * 0.44) * br;
        c.save();
        c.translate(cx, cy);
        c.rotate(time * (0.14 + k * 0.06) * (k % 2 ? -1 : 1) + k);
        c.strokeStyle = k === 1 ? 'rgba(255,154,213,0.34)' : 'rgba(195,155,255,0.32)';
        c.lineWidth = 1.1;
        c.setLineDash([rr * 0.5, rr * 0.55]);
        c.beginPath(); c.arc(0, 0, rr, 0, 6.2832); c.stroke();
        c.restore();
      }
      c.setLineDash([]);
      /* orb + core sprites */
      var orr = R * 2.6 * br;
      c.drawImage(sp.orb, cx - orr, cy - orr, orr * 2, orr * 2);
      var cr = R * 1.05;
      c.drawImage(sp.core, cx - R * 0.2 - cr, cy - R * 0.22 - cr, cr * 2, cr * 2);
      /* orbiting particles */
      for (i = 0; i < O.orbit.length; i++) {
        var p = O.orbit[i];
        p.a += p.sp * dt;
        var ex = Math.cos(p.a) * R * p.r, ey = Math.sin(p.a) * R * p.r * 0.42;
        var ox = cx + ex * 0.94 - ey * 0.34, oy = cy + ex * 0.34 + ey * 0.94;
        var tw2 = 0.5 + 0.5 * Math.sin(time * 2 + p.ph);
        c.fillStyle = 'rgba(' + p.col + ',' + (0.35 + tw2 * 0.6).toFixed(3) + ')';
        c.beginPath(); c.arc(ox, oy, p.s * (0.7 + tw2 * 0.5), 0, 6.2832); c.fill();
      }
      /* rising sparks */
      for (i = 0; i < O.sparks.length; i++) {
        var sk = O.sparks[i];
        sk.y -= sk.sp * dt;
        if (sk.y < -12) { sk.y = H + 12; sk.x = rand(0, W); }
        var sx2 = sk.x + Math.sin(time * 0.7 + sk.ph) * 26;
        var tw3 = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(time * 1.4 + sk.ph * 2));
        c.fillStyle = 'rgba(255,214,170,' + (sk.a * tw3 * 0.8).toFixed(3) + ')';
        c.beginPath(); c.arc(sx2, sk.y, sk.r, 0, 6.2832); c.fill();
      }
      /* click pulses */
      for (i = pulses.length - 1; i >= 0; i--) {
        var pu = pulses[i];
        pu.r += pu.sp * dt;
        pu.a -= dt * 0.6;
        if (pu.a <= 0) { pulses.splice(i, 1); continue; }
        c.strokeStyle = 'rgba(255,220,170,' + pu.a.toFixed(3) + ')';
        c.lineWidth = 1.5;
        c.beginPath(); c.arc(pu.x, pu.y, pu.r, 0, 6.2832); c.stroke();
        c.strokeStyle = 'rgba(195,155,255,' + (pu.a * 0.5).toFixed(3) + ')';
        c.beginPath(); c.arc(pu.x, pu.y, pu.r * 0.72, 0, 6.2832); c.stroke();
      }
    }

    /* ---------- 04 · FREEDOM ---------- */
    function makeFree() {
      var hz = H * 0.74;
      var clouds = [], birds = [], streaks = [];
      var i;
      for (i = 0; i < 6; i++) clouds.push({ x: rand(0, W), y: rand(H * 0.08, hz - H * 0.2), r: rand(90, 210) * (W / 1200 + 0.45), sp: rand(6, 16), a: rand(0.2, 0.4) });
      for (i = 0; i < 14; i++) birds.push({ x: rand(-W * 0.2, W * 1.1), y: rand(H * 0.14, hz - H * 0.16), sp: rand(22, 46), s: rand(5, 11), ph: rand(0, 6.28), fl: rand(5, 8), drift: rand(-6, 6) });
      for (i = 0; i < 5; i++) streaks.push({ x: rand(0, W), y: rand(H * 0.1, hz - 20), len: rand(90, 220), sp: rand(180, 340), a: rand(0.06, 0.16) });
      var F = { hz: hz, clouds: clouds, birds: birds, streaks: streaks };
      F.bg = backdrop(function (c) {
        c.fillStyle = vgrad(c, 0, hz, [[0, '#03101f'], [0.4, '#0b3560'], [0.74, '#c96f4a'], [0.92, '#ffbe78'], [1, '#ffd693']]);
        c.fillRect(0, 0, W, hz + 2);
        var sx = W * 0.34, sy = hz - H * 0.07, sr = Math.min(W, H) * 0.052;
        c.fillStyle = radial(c, sx, sy, H * 0.5, [[0, 'rgba(255,200,125,0.8)'], [0.26, 'rgba(255,140,90,0.28)'], [1, 'rgba(255,140,90,0)']]);
        c.fillRect(0, 0, W, hz + 2);
        c.fillStyle = '#ffebc2';
        c.beginPath(); c.arc(sx, sy, sr, 0, 6.2832); c.fill();
        ridge(c, hz + H * 0.01, H * 0.035, 0.003, 0.008, 2.2, '#081c30');
        ridge(c, hz + H * 0.07, H * 0.04, 0.0024, 0.006, 4.4, '#051321');
      });
      return F;
    }
    function drawFree(c, F, time, dt) {
      var i, hz = F.hz;
      var px = ptr.on ? (ptr.x - W / 2) / W : 0;
      c.drawImage(F.bg, 0, 0, W, H);
      drawClouds(c, F.clouds, dt, 'cloudWarm', px * 22, null);
      /* wind streaks */
      c.lineCap = 'round';
      for (i = 0; i < F.streaks.length; i++) {
        var st = F.streaks[i];
        st.x += st.sp * dt;
        if (st.x - st.len > W) { st.x = -st.len; st.y = rand(H * 0.1, hz - 20); }
        c.strokeStyle = 'rgba(255,255,255,' + st.a + ')';
        c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(st.x - st.len, st.y);
        c.quadraticCurveTo(st.x - st.len * 0.5, st.y - 8, st.x, st.y);
        c.stroke();
      }
      /* flock */
      for (i = 0; i < F.birds.length; i++) {
        var b = F.birds[i];
        b.x += b.sp * dt;
        b.y += Math.sin(time * 0.6 + b.ph) * 0.16 + b.drift * dt * 0.35;
        if (b.x - 40 > W) { b.x = -40; b.y = rand(H * 0.14, hz - H * 0.18); }
        drawBird(c, b.x, b.y, b.s, time * b.fl + b.ph, 'rgba(7,15,28,0.86)');
      }
      /* burst birds released by clicks */
      for (i = bursts.length - 1; i >= 0; i--) {
        var q = bursts[i];
        q.life -= dt;
        if (q.life <= 0) { bursts.splice(i, 1); continue; }
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        q.vy += 26 * dt;
        q.vx *= (1 - 0.5 * dt);
        var al = Math.min(1, q.life / 1.1);
        drawBird(c, q.x, q.y, q.s, time * q.fl + q.ph, 'rgba(9,18,32,' + al.toFixed(3) + ')');
      }
    }
    function spawnBurst(x, y) {
      for (var i = 0; i < 9; i++) {
        var ang = rand(-2.5, -0.65);
        var sp = rand(90, 230);
        bursts.push({ x: x + rand(-14, 14), y: y + rand(-10, 10), vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: rand(1.8, 3.2), s: rand(5, 9), fl: rand(6, 9), ph: rand(0, 6.28) });
      }
      if (bursts.length > 90) bursts.splice(0, bursts.length - 90);
    }

    /* ---------- HOME · THE SEAM (rain on the left, dawn on the right) ---------- */
    function makeDawn() {
      var hz = H * 0.66;
      var clouds = [], birds = [], motes = [];
      var i;
      for (i = 0; i < 6; i++) clouds.push({ x: rand(0, W), y: rand(H * 0.1, hz - H * 0.14), r: rand(70, 170) * (W / 1200 + 0.45), sp: rand(4, 10), a: rand(0.22, 0.44) });
      for (i = 0; i < 7; i++) birds.push({ x: rand(W * 0.5, W * 1.1), y: rand(H * 0.18, hz - H * 0.18), sp: rand(14, 30), s: rand(4, 7.5), ph: rand(0, 6.28), fl: rand(4.5, 7) });
      for (i = 0; i < 26; i++) motes.push({ x: rand(W * 0.45, W), y: rand(H * 0.2, H * 0.95), r: rand(0.8, 2.2), ph: rand(0, 6.28), sp: rand(0.4, 1.1) });
      var Dn = { hz: hz, clouds: clouds, birds: birds, motes: motes };
      Dn.bg = backdrop(function (c) {
        c.fillStyle = vgrad(c, 0, hz, [[0, '#051726'], [0.36, '#16305c'], [0.66, '#6f4676'], [0.86, '#dd8757'], [1, '#ffcf8a']]);
        c.fillRect(0, 0, W, hz + 2);
        var sx = W * 0.7, sy = hz - H * 0.055;
        c.fillStyle = radial(c, sx, sy, H * 0.46, [[0, 'rgba(255,224,155,0.9)'], [0.25, 'rgba(255,150,105,0.32)'], [1, 'rgba(255,150,105,0)']]);
        c.fillRect(0, 0, W, hz + 2);
        c.fillStyle = '#fff1cf';
        c.beginPath(); c.arc(sx, sy, H * 0.038, 0, 6.2832); c.fill();
        ridge(c, hz + H * 0.005, H * 0.05, 0.0038, 0.0095, 0.8, 'rgba(38,46,92,0.9)');
        ridge(c, hz + H * 0.075, H * 0.045, 0.0026, 0.007, 3.6, '#111737');
      });
      return Dn;
    }
    function drawDawn(c, Dn, time, dt) {
      var i, hz = Dn.hz;
      c.drawImage(Dn.bg, 0, 0, W, H);
      drawClouds(c, Dn.clouds, dt, 'cloudPink', 0, W * 0.4);
      /* floating soul motes */
      for (i = 0; i < Dn.motes.length; i++) {
        var m = Dn.motes[i];
        var mx = m.x + Math.sin(time * m.sp + m.ph) * 24;
        var my = ((m.y - time * (6 + m.sp * 8)) % H + H) % H;
        var tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 1.5 + m.ph));
        c.fillStyle = 'rgba(255,236,200,' + (tw * 0.55).toFixed(3) + ')';
        c.beginPath(); c.arc(mx, my, m.r * (0.7 + tw * 0.5), 0, 6.2832); c.fill();
      }
      /* birds */
      for (i = 0; i < Dn.birds.length; i++) {
        var b = Dn.birds[i];
        b.x -= b.sp * dt;
        b.y += Math.sin(time * 0.7 + b.ph) * 0.12;
        if (b.x < W * 0.4) { b.x = W * 1.08; b.y = rand(H * 0.16, hz - H * 0.2); }
        drawBird(c, b.x, b.y, b.s, time * b.fl + b.ph, 'rgba(10,12,30,0.85)');
      }
    }
    function drawSeam(time, dt) {
      var seamX = W * 0.52;
      drawRain(ctx, S.rain, time, dt, seamX);
      /* dawn half -> tmp, masked with a soft horizontal gradient */
      var tc = S.tmpCtx;
      tc.setTransform(dpr, 0, 0, dpr, 0, 0);
      tc.globalCompositeOperation = 'source-over';
      tc.clearRect(0, 0, W, H);
      drawDawn(tc, S.dawn, time, dt);
      tc.setTransform(1, 0, 0, 1, 0, 0);
      tc.globalCompositeOperation = 'destination-in';
      tc.drawImage(S.mask, 0, 0);
      tc.globalCompositeOperation = 'source-over';
      ctx.drawImage(S.tmp, 0, 0, W, H);
      /* vertical seam glow */
      var pulse = 0.72 + 0.28 * Math.sin(time * 1.4);
      ctx.fillStyle = vgrad(ctx, 0, H, [
        [0, 'rgba(77,255,166,0)'],
        [0.28, 'rgba(77,255,166,' + (0.42 * pulse).toFixed(3) + ')'],
        [0.52, 'rgba(255,214,140,' + (0.62 * pulse).toFixed(3) + ')'],
        [0.78, 'rgba(127,216,255,' + (0.4 * pulse).toFixed(3) + ')'],
        [1, 'rgba(127,216,255,0)']
      ]);
      ctx.fillRect(seamX - 1, 0, 2, H);
      /* horizontal bridge line */
      var by = H * 0.5 + Math.sin(time * 0.6) * 6;
      var bg = ctx.createLinearGradient(0, 0, W, 0);
      bg.addColorStop(0, 'rgba(61,255,150,0)');
      bg.addColorStop(0.22, 'rgba(61,255,150,0.5)');
      bg.addColorStop(0.5, 'rgba(255,220,150,0.85)');
      bg.addColorStop(0.78, 'rgba(195,155,255,0.5)');
      bg.addColorStop(1, 'rgba(255,190,120,0)');
      ctx.save();
      ctx.strokeStyle = bg;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([9, 15]);
      ctx.lineDashOffset = -time * 26;
      ctx.beginPath();
      ctx.moveTo(W * 0.06, by);
      ctx.lineTo(W * 0.94, by);
      ctx.stroke();
      ctx.restore();
      /* motes along the seam */
      for (var i = 0; i < 12; i++) {
        var my = ((time * (26 + i * 8) + i * 151) % (H + 40)) - 20;
        var mx = seamX + Math.sin(time * 1.1 + i * 1.7) * 9;
        var a = 0.35 + 0.55 * Math.abs(Math.sin(time * 1.8 + i));
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,220,150,' + a.toFixed(3) + ')' : (i % 3 === 1 ? 'rgba(77,255,166,' + a.toFixed(3) + ')' : 'rgba(127,216,255,' + a.toFixed(3) + ')');
        ctx.beginPath(); ctx.arc(mx, my, 1.5 + (i % 3) * 0.5, 0, 6.2832); ctx.fill();
      }
    }

    /* ---------- state, loop, transitions ---------- */
    function initStates() {
      pulses.length = 0;
      bursts.length = 0;
      if (mode === 'seam') {
        S.rain = makeRain();
        S.dawn = makeDawn();
        S.tmp = mk(cv.width, cv.height);
        S.tmpCtx = S.tmp.getContext('2d');
        S.mask = mk(cv.width, cv.height);
        var mc = S.mask.getContext('2d');
        var seamX = W * 0.52;
        var g = mc.createLinearGradient((seamX - W * 0.2) * dpr, 0, (seamX + W * 0.12) * dpr, 0);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(0.5, 'rgba(0,0,0,0.5)');
        g.addColorStop(1, 'rgba(0,0,0,1)');
        mc.fillStyle = g;
        mc.fillRect(0, 0, S.mask.width, S.mask.height);
      } else if (mode === 'rain') S.rain = makeRain();
      else if (mode === 'nature') S.nat = makeNature();
      else if (mode === 'soul') S.soul = makeSoul();
      else if (mode === 'freedom') S.free = makeFree();
    }
    function renderFrame(dt) {
      if (mode === 'seam') drawSeam(t, dt);
      else if (mode === 'rain') drawRain(ctx, S.rain, t, dt, 0);
      else if (mode === 'nature') drawNature(ctx, S.nat, t, dt);
      else if (mode === 'soul') drawSoul(ctx, S.soul, t, dt);
      else if (mode === 'freedom') drawFree(ctx, S.free, t, dt);
      if (snap) {
        var nowMs = (window.performance && performance.now) ? performance.now() : Date.now();
        var k = 1 - (nowMs - snapStart) / 800;
        if (k <= 0) {
          snap = null;
        } else {
          ctx.save();
          ctx.globalAlpha = k;
          ctx.drawImage(snap, 0, 0, W, H);
          ctx.restore();
        }
      }
    }
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!last) { last = now; return; }
      var elapsed = now - last;
      if (elapsed < FRAME - 1.5) return;
      var dt = Math.min(elapsed / 1000, 0.06);
      last = now;
      t += dt;
      renderFrame(dt);
    }
    function paintStatic() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (mode === 'rain' || mode === 'seam') {
        ctx.fillStyle = '#020604';
        ctx.fillRect(0, 0, W, H);
      }
      t = 0.8;
      renderFrame(0);
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      W = Math.max(1, window.innerWidth);
      H = Math.max(1, window.innerHeight);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      snap = null;
      initStates();
      if (reduced) paintStatic();
    }
    function setMode(m) {
      if (m === mode) return;
      if (W) {
        snap = mk(cv.width, cv.height);
        try { snap.getContext('2d').drawImage(cv, 0, 0); } catch (e) { snap = null; }
        snapStart = (window.performance && performance.now) ? performance.now() : Date.now();
      }
      mode = m;
      initStates();
      if (reduced) { snap = null; paintStatic(); }
    }
    function init() {
      resize();
      window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 140);
      });
      window.addEventListener('pointermove', function (e) {
        ptr.x = e.clientX;
        ptr.y = e.clientY;
        ptr.on = e.pointerType !== 'touch';
      }, { passive: true });
      window.addEventListener('pointerdown', function (e) {
        if (mode === 'soul') {
          pulses.push({ x: e.clientX, y: e.clientY, r: 0, sp: rand(260, 360), a: 0.85 });
          if (pulses.length > 6) pulses.shift();
        } else if (mode === 'freedom') {
          spawnBurst(e.clientX, e.clientY);
        }
      }, { passive: true });
      document.addEventListener('mouseout', function (e) {
        if (!e.relatedTarget) ptr.on = false;
      });
      if (mq) {
        var onMq = function () {
          reduced = mq.matches;
          if (reduced) {
            if (raf) cancelAnimationFrame(raf);
            raf = 0;
            paintStatic();
          } else if (!raf) {
            last = 0;
            raf = requestAnimationFrame(loop);
          }
        };
        if (mq.addEventListener) mq.addEventListener('change', onMq);
        else if (mq.addListener) mq.addListener(onMq);
      }
      if (reduced) paintStatic();
      else raf = requestAnimationFrame(loop);
    }

    return { init: init, setMode: setMode };
  })();

  /* =====================================================================
     APP — router, i18n, views, chrome
     ===================================================================== */
  var state = { lang: 'ne', stack: [] };
  var suppressPush = false;
  var els = {};

  function ui() { return D.ui[state.lang]; }
  function themeById(id) {
    for (var i = 0; i < D.themes.length; i++) if (D.themes[i].id === id) return D.themes[i];
    return null;
  }

  function cacheEls() {
    els.hdr = document.getElementById('hdr');
    els.nav = document.getElementById('nav');
    els.mm = document.getElementById('mmenu');
    els.mmLinks = document.getElementById('mmLinks');
    els.menuBtn = document.getElementById('menuBtn');
    els.backBtn = document.getElementById('backBtn');
    els.backText = document.getElementById('backText');
    els.langNe = document.getElementById('langNe');
    els.langEn = document.getElementById('langEn');
    els.langWrap = document.getElementById('langWrap');
    els.brand = document.getElementById('brand');
    els.brandName = document.getElementById('brandName');
    els.ftrNote = document.getElementById('ftrNote');
    els.ftrUniverse = document.getElementById('ftrUniverse');
    els.topBtn = document.getElementById('topBtn');
    els.skipLink = document.getElementById('skipLink');
  }

  function parseHash() {
    var h = (location.hash || '').replace(/^#\/?/, '').replace(/\/+$/, '');
    if (h) {
      var th = themeById(h);
      if (th) return { name: 'theme', id: th.id };
      if (window.history && history.replaceState) {
        try { history.replaceState(null, '', location.pathname + location.search + '#/'); } catch (e) { /* file:// quirks */ }
      }
    }
    return { name: 'home' };
  }
  function routeKey(r) { return r.name === 'home' ? '/' : '/' + r.id; }

  function closeMenu() {
    if (!els.mm) return;
    els.mm.classList.remove('open');
    document.body.classList.remove('menu-open');
    els.menuBtn.setAttribute('aria-expanded', 'false');
  }
  function toggleMenu() {
    var open = !els.mm.classList.contains('open');
    els.mm.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    els.menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  /* ---------- view templates ---------- */
  function homeHTML() {
    var u = ui(), h = D.home[state.lang], th = D.themes;
    var cards = '';
    for (var i = 0; i < th.length; i++) {
      var x = th[i], c = x[state.lang];
      cards += '<a class="world-card" data-w="' + x.id + '" href="#/' + x.id + '" style="--i:' + i + '">' +
        '<span class="wc-swatch" aria-hidden="true"><i></i><i></i><i></i><i></i></span>' +
        '<span class="wc-top"><span class="wc-n">' + x.n + '</span><span class="wc-tag">' + esc(c.tag) + '</span></span>' +
        '<span class="wc-name grad">' + esc(c.name) + '</span>' +
        '<span class="wc-line">' + esc(c.line) + '</span>' +
        '<span class="wc-lead">' + esc(c.lead) + '</span>' +
        '<span class="wc-go">' + esc(u.enter) + ' <i aria-hidden="true">→</i></span>' +
      '</a>';
    }
    return '<section class="view home">' +
      '<div class="wrap hero">' +
        '<p class="kicker">' + esc(h.kicker) + '</p>' +
        '<h1 class="hero-title grad-anim">' + esc(h.title) + '</h1>' +
        '<p class="hero-sub">' + esc(h.sub) + '</p>' +
        '<p class="hero-lead">' + esc(h.lead) + '</p>' +
        '<div class="hero-cta">' +
          '<a class="btn btn-acc" href="#/' + th[0].id + '">' + esc(u.start) + '</a>' +
          '<button type="button" class="btn btn-ghost" data-scroll="#worlds">' + esc(u.seeWorlds) + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="wrap sec" id="worlds">' +
        '<div class="sec-head"><h2 class="sec-k grad">' + esc(h.themesHead) + '</h2><span class="sec-m">04 · ' + (state.lang === 'ne' ? 'संसार' : 'WORLDS') + '</span></div>' +
        '<p class="sec-sub">' + esc(h.themesSub) + '</p>' +
        '<div class="worlds">' + cards + '</div>' +
      '</div>' +
      '<div class="wrap">' +
        '<div class="closing">' +
          '<p class="closing-l1 grad-anim">' + esc(h.close1) + '</p>' +
          '<p class="closing-l2">' + esc(h.close2) + '</p>' +
          '<div class="closing-cta">' +
            '<a class="btn btn-acc" href="#/' + th[0].id + '">' + esc(u.start) + '</a>' +
            '<a class="btn btn-ghost" href="../matrix-reality/index.html">' + esc(u.universe) + ' <i aria-hidden="true">↗</i></a>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function themeHTML(x) {
    var u = ui(), c = x[state.lang], lang = state.lang;
    var idx = 0, i;
    for (i = 0; i < D.themes.length; i++) if (D.themes[i].id === x.id) idx = i;
    var next = D.themes[(idx + 1) % D.themes.length];
    var topics = '';
    for (i = 0; i < c.topics.length; i++) {
      var tp = c.topics[i];
      topics += '<article class="topic-card" style="--i:' + i + '">' +
        '<span class="tc-n">' + pad2(i + 1) + '</span>' +
        '<h3 class="tc-title grad">' + esc(tp.t) + '</h3>' +
        '<p class="tc-text">' + esc(tp.d) + '</p>' +
      '</article>';
    }
    var words = '';
    for (i = 0; i < c.words.length; i++) words += '<li>' + esc(c.words[i]) + '</li>';
    return '<section class="view theme" data-view="' + x.id + '">' +
      '<div class="wrap">' +
        '<div class="theme-hero">' +
          '<p class="kicker"><a class="crumb" href="#/">' + esc(u.allThemes) + '</a><span class="crumb-sep">/</span><span>' + esc(u.themeWord) + ' ' + x.n + '</span></p>' +
          '<h1 class="th-title grad-anim">' + esc(c.name) + '</h1>' +
          '<p class="th-line">' + esc(c.line) + '</p>' +
          '<p class="th-lead">' + esc(c.lead) + '</p>' +
          '<ul class="th-words" aria-label="' + esc(u.keywords) + '">' + words + '</ul>' +
        '</div>' +
        '<div class="topics-head"><h2 class="sec-k grad">' + esc(u.topicsTitle) + '</h2><span class="sec-m">' + esc(u.threads) + ' · 03</span></div>' +
        '<p class="sec-sub">' + esc(u.topicsSub) + '</p>' +
        '<div class="topics">' + topics + '</div>' +
        '<figure class="quote-block">' +
          '<span class="quote-label">' + esc(u.quoteLabel) + '</span>' +
          '<blockquote class="quote-text grad">“' + esc(c.quote.q) + '”</blockquote>' +
          '<figcaption class="quote-by">' + esc(c.quote.by) + '</figcaption>' +
        '</figure>' +
        '<div class="carry"><span class="carry-k">' + esc(u.carryLabel) + '</span><p class="carry-text">' + esc(c.carry) + '</p></div>' +
        '<div class="theme-foot">' +
          '<a class="btn btn-ghost" href="#/"><span aria-hidden="true">←</span> ' + esc(u.backHome) + '</a>' +
          '<a class="btn btn-acc next-btn" href="#/' + next.id + '"><span class="nb-k">' + esc(u.next) + '</span><span class="nb-n">' + esc(next[lang].name) + '</span><span aria-hidden="true">→</span></a>' +
        '</div>' +
      '</div>' +
    '</section>';
  }

  function updateChrome(r, th) {
    var u = ui(), lang = state.lang, i;
    var nav = '';
    var mm = '<a href="#/" class="mm-link' + (r.name === 'home' ? ' active' : '') + '"><span class="mm-n">00</span><span>' + esc(u.home) + '</span></a>';
    for (i = 0; i < D.themes.length; i++) {
      var x = D.themes[i], active = !!(th && th.id === x.id);
      nav += '<a href="#/' + x.id + '" class="nav-link' + (active ? ' active' : '') + '"' + (active ? ' aria-current="page"' : '') + '><span class="nl-n">' + x.n + '</span>' + esc(x[lang].name) + '</a>';
      mm += '<a href="#/' + x.id + '" class="mm-link' + (active ? ' active' : '') + '"><span class="mm-n">' + x.n + '</span><span>' + esc(x[lang].name) + '</span></a>';
    }
    mm += '<p class="mm-note">' + esc(D.home[lang].sub) + '</p>';
    els.nav.innerHTML = nav;
    els.mmLinks.innerHTML = mm;

    els.backBtn.hidden = r.name === 'home';
    els.backBtn.setAttribute('aria-label', u.back);
    els.backText.textContent = u.back;

    els.langNe.classList.toggle('active', lang === 'ne');
    els.langEn.classList.toggle('active', lang === 'en');
    els.langNe.setAttribute('aria-pressed', lang === 'ne' ? 'true' : 'false');
    els.langEn.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
    els.langWrap.setAttribute('aria-label', u.langAria);

    els.brand.setAttribute('aria-label', D.home[lang].title + ' — ' + u.home);
    els.brandName.textContent = D.home[lang].title;
    els.menuBtn.setAttribute('aria-label', u.menuAria);

    els.ftrNote.textContent = u.footerNote;
    els.ftrUniverse.textContent = u.universe + ' ↗';
    els.topBtn.textContent = '↑ ' + u.top;
    els.skipLink.textContent = u.skip;
  }

  function bindView() {
    var nodes = app.querySelectorAll('[data-scroll]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].addEventListener('click', function () {
        var sel = this.getAttribute('data-scroll');
        var target = sel === 'top' ? null : app.querySelector(sel);
        if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  function onScroll() {
    if (els.hdr) els.hdr.classList.toggle('scrolled', (window.scrollY || window.pageYOffset || 0) > 8);
  }

  function render(opts) {
    opts = opts || {};
    var r = parseHash();
    var lang = state.lang;
    root.setAttribute('lang', lang);
    root.setAttribute('data-theme', r.name === 'home' ? 'home' : r.id);
    closeMenu();
    var th = r.name === 'theme' ? themeById(r.id) : null;
    document.title = r.name === 'home'
      ? (lang === 'ne' ? 'सेतु — म्याट्रिक्स र वास्तविकताको बीच' : 'Setu — Between Matrix & Reality')
      : (th[lang].name + ' · ' + (lang === 'ne' ? 'सेतु' : 'Setu'));
    updateChrome(r, th);
    var sy = window.scrollY;
    app.innerHTML = r.name === 'home' ? homeHTML() : themeHTML(th);
    bindView();
    Stage.setMode(r.name === 'home' ? 'seam' : r.id);
    if (opts.keepScroll) window.scrollTo(0, sy);
    else window.scrollTo(0, 0);
    onScroll();
  }

  function setLang(l) {
    if (l === state.lang) return;
    state.lang = l;
    try { localStorage.setItem('setu.lang', l); } catch (e) { /* private mode */ }
    render({ keepScroll: true });
  }

  function onHash() {
    var r = parseHash();
    var key = routeKey(r);
    if (suppressPush) {
      suppressPush = false;
    } else if (!state.stack.length || state.stack[state.stack.length - 1] !== key) {
      state.stack.push(key);
      if (state.stack.length > 40) state.stack.shift();
    }
    render();
  }

  function goBack() {
    if (state.stack.length > 1) {
      state.stack.pop();
      var prev = state.stack[state.stack.length - 1];
      var cur = location.hash || '#/';
      var target = '#' + prev;
      if (cur === target || (prev === '/' && (cur === '' || cur === '#' || cur === '#/'))) { render(); return; }
      suppressPush = true;
      location.hash = target;
    } else {
      if ((location.hash || '#/') === '#/') { render(); return; }
      state.stack = ['/'];
      suppressPush = true;
      location.hash = '#/';
    }
  }

  function init() {
    cacheEls();
    try {
      var saved = localStorage.getItem('setu.lang');
      if (saved === 'en' || saved === 'ne') state.lang = saved;
    } catch (e) { /* ignore */ }

    els.langNe.addEventListener('click', function () { setLang('ne'); });
    els.langEn.addEventListener('click', function () { setLang('en'); });
    els.backBtn.addEventListener('click', goBack);
    els.menuBtn.addEventListener('click', toggleMenu);
    els.mmLinks.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a') : null;
      if (a) closeMenu();
    });
    els.topBtn.addEventListener('click', function () {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    });
    els.skipLink.addEventListener('click', function () { app.focus(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.keyCode === 27) closeMenu();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 940) closeMenu();
    });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', onHash);

    Stage.init();
    var r0 = parseHash();
    state.stack.push(routeKey(r0));
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
