/* ==========================================================================
   SIMULACRA — Psychology of the Simulated Mind · app.js
   Vanilla JS. No dependencies. Runs straight from file://
   ========================================================================== */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var pad2 = function (n) { return String(n).padStart(2, '0'); };

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ========================================================================
     HERO · digital rain
     ======================================================================== */
  var rain = { canvas: null, ctx: null, W: 0, H: 0, cols: [], acc: 0, last: 0 };
  var GLYPHS = '01ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ<>/\\[]{}=+*#$%&';
  var FONT_PX = 14, LINE_H = 18;

  function initRain() {
    rain.canvas = $('#rain');
    if (!rain.canvas || !rain.canvas.getContext) return;
    rain.ctx = rain.canvas.getContext('2d');
    layoutRain();
    window.addEventListener('resize', layoutRain);
  }

  function layoutRain() {
    var c = rain.canvas;
    var rect = c.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    rain.W = Math.round(rect.width); rain.H = Math.round(rect.height);
    c.width = Math.round(rain.W * dpr); c.height = Math.round(rain.H * dpr);
    rain.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    rain.ctx.font = FONT_PX + 'px "IBM Plex Mono", monospace';
    rain.ctx.textBaseline = 'top';
    var gap = 24, n = Math.ceil(rain.W / gap);
    rain.cols = [];
    for (var i = 0; i < n; i++) {
      rain.cols.push({
        x: i * gap + 6,
        y: Math.random() * rain.H,
        speed: 55 + Math.random() * 130,
        glyph: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        bright: Math.random() < 0.22
      });
    }
    rain.ctx.clearRect(0, 0, rain.W, rain.H);
    if (reduced) drawRainStatic();
  }

  function drawRainStatic() {
    var ctx = rain.ctx;
    for (var i = 0; i < rain.cols.length; i++) {
      var col = rain.cols[i];
      for (var k = 0; k < 9; k++) {
        var y = col.y - k * LINE_H;
        if (y < -LINE_H || y > rain.H) continue;
        var a = (1 - k / 9) * 0.38;
        ctx.fillStyle = k === 0 ? 'rgba(200,255,230,.75)' : 'rgba(61,255,162,' + a.toFixed(3) + ')';
        ctx.fillText(col.glyph, col.x, y);
      }
    }
  }

  function drawRain(dt) {
    var ctx = rain.ctx;
    if (!ctx) return;
    ctx.fillStyle = 'rgba(5,8,7,.2)';
    ctx.fillRect(0, 0, rain.W, rain.H);
    for (var i = 0; i < rain.cols.length; i++) {
      var col = rain.cols[i];
      col.y += col.speed * dt;
      if (col.y > rain.H + LINE_H * 2) {
        col.y = -Math.random() * 260;
        col.speed = 55 + Math.random() * 130;
        col.bright = Math.random() < 0.22;
      }
      var x = col.x, y = col.y;
      if (y < -LINE_H || y > rain.H) continue;
      ctx.fillStyle = col.bright ? 'rgba(230,255,240,.95)' : 'rgba(61,255,162,.82)';
      ctx.fillText(col.glyph, x, y);
    }
  }

  function stepRain(now) {
    var dt = Math.min(0.05, (now - rain.last) / 1000);
    rain.last = now;
    rain.acc += dt;
    if (rain.acc >= 1 / 26) {
      var step = rain.acc; rain.acc = 0;
      // advance glyphs occasionally so columns shimmer
      for (var i = 0; i < rain.cols.length; i++) {
        if (Math.random() < 0.18) rain.cols[i].glyph = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      drawRain(step);
    }
  }

  /* ========================================================================
     HERO · cortex scan (neural network canvas)
     ======================================================================== */
  var brain = { canvas: null, ctx: null, W: 0, H: 0, nodes: [], edges: [], pulses: [], pointer: null, dpr: 1, acc: 0 };

  function initBrain() {
    brain.canvas = $('#brain');
    if (!brain.canvas || !brain.canvas.getContext) return;
    brain.ctx = brain.canvas.getContext('2d');
    layoutBrain();
    window.addEventListener('resize', layoutBrain);

    brain.canvas.addEventListener('pointermove', function (e) {
      var r = brain.canvas.getBoundingClientRect();
      brain.pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
    brain.canvas.addEventListener('pointerleave', function () { brain.pointer = null; });
    brain.canvas.addEventListener('pointerdown', function (e) {
      var r = brain.canvas.getBoundingClientRect();
      brain.pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    });
  }

  function layoutBrain() {
    var c = brain.canvas;
    var rect = c.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    brain.W = Math.round(rect.width); brain.H = Math.round(rect.height);
    brain.dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(brain.W * brain.dpr); c.height = Math.round(brain.H * brain.dpr);
    brain.ctx.setTransform(brain.dpr, 0, 0, brain.dpr, 0, 0);
    buildBrain();
    if (reduced) drawBrain(0);
  }

  function buildBrain() {
    var W = brain.W, H = brain.H;
    var cx = W / 2, cy = H / 2;
    var nodes = [];
    var perHemi = 46;

    function sampleInEllipse(ox, oy, rx, ry) {
      var a = Math.random() * Math.PI * 2;
      var r = Math.sqrt(Math.random());
      return { x: ox + Math.cos(a) * r * rx, y: oy + Math.sin(a) * r * ry };
    }
    for (var side = -1; side <= 1; side += 2) {
      var ox = cx + side * W * 0.175, oy = cy;
      var rx = W * 0.225, ry = H * 0.365;
      for (var i = 0; i < perHemi; i++) {
        var p = sampleInEllipse(ox, oy, rx, ry);
        // carve a little notch at the bottom-centre for a brain-stem feel
        if (Math.abs(p.x - cx) < W * 0.045 && p.y > cy + H * 0.18) { i--; continue; }
        nodes.push({
          x: p.x, y: p.y, r: 1.1 + Math.random() * 1.2,
          side: side, ph: Math.random() * Math.PI * 2,
          glow: 0, base: 0.42 + Math.random() * 0.3
        });
      }
    }

    // edges: 2 nearest neighbours within the same hemisphere
    var edges = [], seen = {};
    function addEdge(a, b) {
      var key = a < b ? a + '-' + b : b + '-' + a;
      if (seen[key] || a === b) return;
      seen[key] = 1;
      edges.push({ a: a, b: b, w: 0.5 + Math.random() * 0.5, flash: 0 });
    }
    for (var n = 0; n < nodes.length; n++) {
      var dists = [];
      for (var m = 0; m < nodes.length; m++) {
        if (m === n || nodes[m].side !== nodes[n].side) continue;
        var dx = nodes[n].x - nodes[m].x, dy = nodes[n].y - nodes[m].y;
        var d2 = dx * dx + dy * dy;
        if (d2 < (W * 0.42) * (W * 0.42)) dists.push({ m: m, d: d2 });
      }
      dists.sort(function (p, q) { return p.d - q.d; });
      for (var k = 0; k < Math.min(2, dists.length); k++) addEdge(n, dists[k].m);
    }
    // corpus callosum: a few cross-hemisphere links
    var left = [], right = [];
    for (var q = 0; q < nodes.length; q++) (nodes[q].side < 0 ? left : right).push(q);
    for (var c2 = 0; c2 < 9; c2++) {
      addEdge(left[Math.floor(Math.random() * left.length)], right[Math.floor(Math.random() * right.length)]);
    }

    brain.nodes = nodes; brain.edges = edges; brain.pulses = [];
    var meta = $('#scanMeta');
    if (meta) meta.textContent = nodes.length + ' nodes';
  }

  function spawnPulse() {
    if (!brain.edges.length) return;
    var e = brain.edges[Math.floor(Math.random() * brain.edges.length)];
    brain.pulses.push({ e: e, t: Math.random() * 0.25, speed: 0.55 + Math.random() * 0.9, dir: Math.random() < 0.5 ? 1 : -1 });
  }

  function drawBrain(t) {
    var ctx = brain.ctx, W = brain.W, H = brain.H;
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    var nodes = brain.nodes, edges = brain.edges, ptr = brain.pointer;
    var i, e, n, a, b;

    // soft scan beam sweeping top → bottom
    var beamY = ((t * 46) % (H + 140)) - 70;
    var g = ctx.createLinearGradient(0, beamY - 56, 0, beamY + 12);
    g.addColorStop(0, 'rgba(61,255,162,0)');
    g.addColorStop(0.82, 'rgba(61,255,162,.05)');
    g.addColorStop(1, 'rgba(61,255,162,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, beamY - 56, W, 68);

    // edges
    for (i = 0; i < edges.length; i++) {
      e = edges[i]; a = nodes[e.a]; b = nodes[e.b];
      var alpha = 0.17 + 0.09 * Math.sin(t * 0.8 + e.w * 9) + e.flash * 0.55;
      if (ptr) {
        var md = Math.min(Math.hypot(a.x - ptr.x, a.y - ptr.y), Math.hypot(b.x - ptr.x, b.y - ptr.y));
        if (md < 95) alpha += (1 - md / 95) * 0.3;
      }
      ctx.strokeStyle = 'rgba(61,255,162,' + clamp(alpha, 0, 1).toFixed(3) + ')';
      ctx.lineWidth = 0.8 + e.flash * 0.9;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      if (e.flash > 0.005) e.flash *= 0.9;
    }

    // links from pointer to nearby nodes
    if (ptr) {
      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        var d = Math.hypot(n.x - ptr.x, n.y - ptr.y);
        if (d < 95) {
          ctx.strokeStyle = 'rgba(230,255,77,' + ((1 - d / 95) * 0.34).toFixed(3) + ')';
          ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(ptr.x, ptr.y); ctx.stroke();
          n.glow = Math.max(n.glow, (1 - d / 95) * 0.75);
        }
      }
    }

    // nodes
    for (i = 0; i < nodes.length; i++) {
      n = nodes[i];
      var tw = 0.5 + 0.5 * Math.sin(t * 1.6 + n.ph);
      var al = clamp(n.base + tw * 0.25 + n.glow, 0, 1);
      var rr = n.r + n.glow * 1.6;
      if (n.glow > 0.06) {
        ctx.fillStyle = 'rgba(61,255,162,' + (n.glow * 0.22).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(n.x, n.y, rr * 4.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = n.glow > 0.35 ? 'rgba(230,255,140,' + al.toFixed(3) + ')' : 'rgba(150,255,205,' + al.toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(n.x, n.y, rr, 0, Math.PI * 2); ctx.fill();
      if (n.glow > 0.005) n.glow *= 0.93;
    }

    // pulses
    for (i = brain.pulses.length - 1; i >= 0; i--) {
      var p = brain.pulses[i];
      p.t += p.speed * 0.016;
      if (p.t >= 1) {
        p.e.flash = 1;
        var hit = nodes[p.dir > 0 ? p.e.b : p.e.a];
        hit.glow = 1;
        brain.pulses.splice(i, 1);
        continue;
      }
      a = nodes[p.e.a]; b = nodes[p.e.b];
      var tt = p.dir > 0 ? p.t : 1 - p.t;
      var px = a.x + (b.x - a.x) * tt, py = a.y + (b.y - a.y) * tt;
      ctx.fillStyle = 'rgba(61,255,162,.28)';
      ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(235,255,225,.98)';
      ctx.beginPath(); ctx.arc(px, py, 1.9, 0, Math.PI * 2); ctx.fill();
    }
  }

  function stepBrain(now) {
    if (!brain.ctx) return;
    brain.acc += 1 / 60;
    if (brain.acc > 0.12 && brain.pulses.length < 20) {
      spawnPulse();
      brain.acc = 0;
    }
    drawBrain(now / 1000);
  }

  /* ========================================================================
     Master loop
     ======================================================================== */
  var t0 = performance.now();
  function loop(now) {
    if (!reduced) {
      stepRain(now);
      stepBrain(now);
    }
    requestAnimationFrame(loop);
  }

  /* ========================================================================
     Chrome · header · progress · reveal · nav · menu · cursor
     ======================================================================== */
  function initChrome() {
    var header = $('#siteHeader'), progress = $('#scrollProgress');
    var onScroll = function () {
      var y = window.scrollY || document.documentElement.scrollTop;
      if (header) header.classList.toggle('scrolled', y > 24);
      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (max > 0 ? clamp((y / max) * 100, 0, 100) : 0) + '%';
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // reveal
    var reveals = $$('.reveal');
    // stagger siblings inside grids
    ['.bias-grid', '.exp-grid', '.debug-grid'].forEach(function (sel) {
      var grid = $(sel);
      if (!grid) return;
      $$('.reveal', grid).forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; });
    });
    if (reduced || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('in'); });
    } else {
      var ro = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });
      reveals.forEach(function (el) { ro.observe(el); });
    }

    // active nav
    var links = $$('.desk-nav a[data-nav]');
    if (links.length && 'IntersectionObserver' in window) {
      var setActive = function (id) {
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-nav') === id); });
      };
      var so = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
      }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
      ['perception', 'biases', 'audit', 'experiments', 'decompress'].forEach(function (id) {
        var s = document.getElementById(id);
        if (s) so.observe(s);
      });
    }
  }

  function initMenu() {
    var toggle = $('#navToggle'), menu = $('#mobileMenu');
    if (!toggle || !menu) return;
    var setOpen = function (open) {
      menu.classList.toggle('open', open);
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.style.overflow = open ? 'hidden' : '';
    };
    toggle.addEventListener('click', function () { setOpen(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setOpen(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980 && menu.classList.contains('open')) setOpen(false);
    });
  }

  function initCursor() {
    var cur = $('#cursor');
    if (!cur || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var mx = -100, my = -100, cx = -100, cy = -100, shown = false;
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; cx = mx; cy = my; cur.classList.add('on'); }
      var hot = e.target && e.target.closest && e.target.closest('a, button, .lag-pad, .opt, .chip, input, .brain-canvas, .ground-row');
      cur.classList.toggle('grow', !!hot);
    }, { passive: true });
    document.addEventListener('mouseleave', function () { cur.classList.remove('on'); shown = false; });
    (function follow() {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      requestAnimationFrame(follow);
    })();
  }

  /* ========================================================================
     01 · PERCEPTION BENCH — reaction-time test
     ======================================================================== */
  var lag = { state: 'idle', timeout: 0, t0: 0, trials: [] };
  var lagPad, lagStart, lagReset, lagTrial, lagMs, lagVerdict, lagLast, lagBest, lagAvg;

  function setLagState(s) { lag.state = s; if (lagPad) lagPad.setAttribute('data-state', s); }

  function lagStats() {
    if (lagLast) lagLast.textContent = lag.trials.length ? lag.trials[lag.trials.length - 1] + ' ms' : '—';
    if (lagBest) lagBest.textContent = lag.trials.length ? Math.min.apply(null, lag.trials) + ' ms' : '—';
    if (lagAvg) {
      var avg = lag.trials.length ? Math.round(lag.trials.reduce(function (a, b) { return a + b; }, 0) / lag.trials.length) : 0;
      lagAvg.textContent = lag.trials.length ? avg + ' ms' : '—';
    }
    if (lagTrial) lagTrial.textContent = 'Trial ' + Math.min(lag.trials.length, 3) + ' / 3';
  }

  function lagBegin() {
    clearTimeout(lag.timeout);
    if (lag.trials.length >= 3) { lag.trials = []; lagStats(); }
    setLagState('wait');
    if (lagStart) { lagStart.disabled = true; lagStart.textContent = 'Waiting…'; }
    lag.timeout = setTimeout(function () {
      setLagState('signal');
      lag.t0 = performance.now();
      if (lagStart) lagStart.textContent = 'Click the pad!';
    }, 1000 + Math.random() * 2200);
  }

  function lagInput() {
    if (lag.state === 'wait') {
      clearTimeout(lag.timeout);
      setLagState('early');
      if (lagStart) { lagStart.disabled = false; lagStart.textContent = 'Try again'; }
    } else if (lag.state === 'signal') {
      var rt = Math.round(performance.now() - lag.t0);
      lag.trials.push(rt);
      if (lagMs) lagMs.textContent = rt;
      if (lagVerdict) {
        var msg;
        if (rt < 180) msg = 'Lightning. Your visual cortex barely blinked — that moment reached you ' + rt + ' ms late.';
        else if (rt <= 260) msg = 'Textbook human. You experienced that moment ' + rt + ' ms after it happened.';
        else msg = 'Your brain took its time — ' + rt + ' ms. The matrix was buffering.';
        lagVerdict.textContent = msg;
      }
      lagStats();
      setLagState('result');
      if (lagStart) { lagStart.disabled = false; lagStart.textContent = lag.trials.length >= 3 ? 'Run 3 more' : 'Run again'; }
    } else {
      lagBegin();
    }
  }

  function lagClear() {
    clearTimeout(lag.timeout);
    lag.trials = [];
    lagStats();
    setLagState('idle');
    if (lagStart) { lagStart.disabled = false; lagStart.textContent = 'Start trial'; }
  }

  function initLag() {
    lagPad = $('#lagPad'); lagStart = $('#lagStart'); lagReset = $('#lagReset');
    lagTrial = $('#lagTrial'); lagMs = $('#lagMs'); lagVerdict = $('#lagVerdict');
    lagLast = $('#lagLast'); lagBest = $('#lagBest'); lagAvg = $('#lagAvg');
    if (!lagPad || !lagStart) return;

    lagStart.addEventListener('click', function (e) { e.stopPropagation(); lagBegin(); });
    lagReset.addEventListener('click', lagClear);
    lagPad.addEventListener('click', function () { lagInput(); });

    document.addEventListener('keydown', function (e) {
      if (e.code === 'Space' || e.key === ' ') {
        if (lag.state === 'wait' || lag.state === 'signal') {
          e.preventDefault();
          lagInput();
        } else if (document.activeElement === lagPad && (lag.state === 'idle' || lag.state === 'result' || lag.state === 'early')) {
          e.preventDefault();
          lagBegin();
        }
      } else if (e.key === 'Enter' && document.activeElement === lagPad) {
        e.preventDefault();
        lagInput();
      }
    });
  }

  /* ========================================================================
     02 · BIAS PATCH TOGGLES
     ======================================================================== */
  function initBiases() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-toggle]');
      if (!btn) return;
      var panel = document.getElementById(btn.getAttribute('data-toggle'));
      if (!panel) return;
      var open = panel.hasAttribute('hidden');
      if (open) panel.removeAttribute('hidden'); else panel.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var label = btn.querySelector('span');
      if (label) label.textContent = open ? 'Hide patch' : 'Show patch';
    });
  }

  /* ========================================================================
     03 · AUTONOMY AUDIT
     ======================================================================== */
  var AUDIT = [
    { q: 'I see meaningful connections between unrelated events more often than I probably should.', dim: 'pattern' },
    { q: 'I rarely question my first impression of a person.', dim: 'pattern' },
    { q: 'I check my phone without remembering deciding to.', dim: 'conditioning' },
    { q: 'I feel uneasy when I’m offline for a whole day.', dim: 'conditioning' },
    { q: 'I feel that my choices are genuinely mine, not just what the feed suggested.', dim: 'agency' },
    { q: 'When something goes wrong, I look for what I can change next rather than what I am.', dim: 'agency' },
    { q: 'I can notice a feeling in my body before it takes over.', dim: 'anchoring' },
    { q: 'I can usually tell what is actually happening from what I fear is happening.', dim: 'anchoring' }
  ];
  var OPTIONS = ['Never', 'Rarely', 'Sometimes', 'Often', 'Almost always'];
  var audit = { stage: 'intro', idx: 0, answers: [], locked: false };
  var auditApp;

  function auditScore() {
    var sums = { pattern: 0, conditioning: 0, agency: 0, anchoring: 0 }, counts = { pattern: 0, conditioning: 0, agency: 0, anchoring: 0 };
    AUDIT.forEach(function (item, i) {
      sums[item.dim] += (audit.answers[i] || 0);
      counts[item.dim] += 1;
    });
    var pct = function (d) { return Math.round((sums[d] / (counts[d] * 4)) * 100); };
    var pattern = pct('pattern'), conditioning = pct('conditioning'), agency = pct('agency'), anchoring = pct('anchoring');
    var score = Math.round((agency + anchoring + (100 - pattern) + (100 - conditioning)) / 4);
    return { pattern: pattern, conditioning: conditioning, agency: agency, anchoring: anchoring, score: score };
  }

  function archetype(score) {
    if (score >= 75) return { name: 'Lucid agent', line: 'You see the code, and you still write your own lines. Keep checking the mirrors anyway.' };
    if (score >= 55) return { name: 'Signal seeker', line: 'You notice the glitches. A few of them still steer you — now you know where to look.' };
    if (score >= 35) return { name: 'Comfortably plugged', line: 'The simulation is comfortable. Pick one hook — probably the phone — and loosen it today.' };
    return { name: 'Autopilot', line: 'The feed is driving. That’s not a verdict — noticing it is already the first patch.' };
  }

  function dimNote(key, v) {
    if (key === 'pattern') {
      if (v >= 60) return 'Your brain connects dots fast — great for art, risky for conspiracies.';
      if (v >= 35) return 'You look for meaning, and usually remember to check it.';
      return 'You wait for evidence before you connect the dots.';
    }
    if (key === 'conditioning') {
      if (v >= 60) return 'Habit loops are running quietly. Make one of them visible today.';
      if (v >= 35) return 'Some loops hold you; most still answer to a decision.';
      return 'You decide before you reach. Rare — worth protecting.';
    }
    if (key === 'agency') {
      if (v >= 65) return 'You feel like the author of your day. Protect that with evidence.';
      if (v >= 40) return 'Your agency is there, but it negotiates with the feed.';
      return 'The feed may be steering more than you think. Start with one unhooked hour.';
    }
    if (v >= 65) return 'You can feel feelings without becoming them.';
    if (v >= 40) return 'You notice most storms — some still arrive before you do.';
    return 'Try the 60-second decompress below; grounding is a trainable skill.';
  }

  function auditTop(meta) {
    return '<div class="audit-top"><span><i class="live-dot"></i>Autonomy audit // v1.0</span><span>' + esc(meta) + '</span></div>';
  }

  function renderAudit() {
    if (!auditApp) return;
    if (audit.stage === 'intro') {
      auditApp.innerHTML = auditTop('8 statements') +
        '<div class="audit-intro">' +
          '<div class="audit-big">8</div>' +
          '<h3 class="audit-h">Read the room you’re in.</h3>' +
          '<p>Eight statements. Answer with your first instinct, not your ideal self. You’ll get a sovereignty index and four dials that show where autopilot lives.</p>' +
          '<ul class="audit-list"><li>No sign-up</li><li>Nothing stored</li><li>~90 seconds</li></ul>' +
          '<button class="btn btn-primary" type="button" data-audit="start">Start the audit ' +
            '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>' +
          '</button>' +
        '</div>';
      return;
    }

    if (audit.stage === 'question') {
      var item = AUDIT[audit.idx];
      var pct = ((audit.idx + 1) / AUDIT.length) * 100;
      var opts = OPTIONS.map(function (label, val) {
        return '<button type="button" class="opt" data-val="' + val + '"><span class="opt-key">' + (val + 1) + '</span>' + label + '</button>';
      }).join('');
      auditApp.innerHTML = auditTop('Statement ' + pad2(audit.idx + 1) + ' / 08') +
        '<div class="audit-progress"><span class="ap-bar"><i style="width:' + pct + '%"></i></span><span class="ap-count">' + pad2(audit.idx + 1) + ' / 08</span></div>' +
        '<div class="audit-q-wrap">' +
          '<span class="audit-qnum">Statement ' + pad2(audit.idx + 1) + '</span>' +
          '<h3 class="audit-q">' + esc(item.q) + '</h3>' +
          '<div class="audit-options" role="group" aria-label="Answer options">' + opts + '</div>' +
        '</div>' +
        '<div class="audit-foot">' +
          '<button type="button" class="audit-back" data-audit="back"' + (audit.idx === 0 ? ' disabled' : '') + '>← Back</button>' +
          '<span class="audit-hint">Tap an answer to continue</span>' +
        '</div>';
      return;
    }

    // result
    var s = auditScore();
    var arch = archetype(s.score);
    var C = 2 * Math.PI * 40;
    var offset = C * (1 - s.score / 100);
    var dims = [
      { key: 'pattern', label: 'Pattern-seeking', value: s.pattern, glitch: true },
      { key: 'conditioning', label: 'Conditioning', value: s.conditioning, glitch: true },
      { key: 'agency', label: 'Agency', value: s.agency, glitch: false },
      { key: 'anchoring', label: 'Anchoring', value: s.anchoring, glitch: false }
    ];
    var dials = dims.map(function (d) {
      var warn = d.glitch ? d.value >= 55 : d.value < 45;
      return '<div class="dial' + (warn ? ' warn' : '') + '">' +
        '<div class="dial-top"><span>' + d.label + '</span><b>' + d.value + '</b></div>' +
        '<div class="dial-bar"><i data-w="' + d.value + '"></i></div>' +
        '<p>' + esc(dimNote(d.key, d.value)) + '</p>' +
      '</div>';
    }).join('');

    auditApp.innerHTML = auditTop('Result') +
      '<div class="audit-res">' +
        '<div class="res-top">' +
          '<div class="res-ring" role="img" aria-label="Sovereignty index ' + s.score + ' out of 100">' +
            '<svg viewBox="0 0 96 96" aria-hidden="true">' +
              '<defs><linearGradient id="auditGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3dffa2"/><stop offset="1" stop-color="#e6ff4d"/></linearGradient></defs>' +
              '<circle cx="48" cy="48" r="40" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="6"/>' +
              '<circle class="val" cx="48" cy="48" r="40" fill="none" stroke="url(#auditGrad)" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + C.toFixed(2) + '" stroke-dashoffset="' + C.toFixed(2) + '" data-off="' + offset.toFixed(2) + '" transform="rotate(-90 48 48)"/>' +
              '<text x="48" y="57" text-anchor="middle">' + s.score + '</text>' +
            '</svg>' +
          '</div>' +
          '<div class="res-head">' +
            '<span class="res-kicker">Sovereignty index · ' + s.score + ' / 100</span>' +
            '<h3 class="res-arch">' + esc(arch.name) + '</h3>' +
            '<p class="res-line">' + esc(arch.line) + '</p>' +
          '</div>' +
        '</div>' +
        '<div class="res-dials">' + dials + '</div>' +
        '<div class="res-foot">' +
          '<button type="button" class="btn btn-ghost btn-sm" data-audit="retake">Retake audit</button>' +
          '<a class="text-link" href="#decompress">Open decompress module ' +
            '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4v12M5 11l5 5 5-5"/></svg>' +
          '</a>' +
        '</div>' +
      '</div>';

    // animate ring + bars
    var ringEl = auditApp.querySelector('circle.val');
    var bars = $$('.dial-bar i', auditApp);
    var paint = function () {
      if (ringEl) ringEl.style.strokeDashoffset = ringEl.getAttribute('data-off');
      bars.forEach(function (b) { b.style.width = b.getAttribute('data-w') + '%'; });
    };
    if (reduced) paint(); else requestAnimationFrame(function () { requestAnimationFrame(paint); });
  }

  function initAudit() {
    auditApp = $('#auditApp');
    if (!auditApp) return;
    renderAudit();
    auditApp.addEventListener('click', function (e) {
      var act = e.target.closest('[data-audit]');
      if (act) {
        var a = act.getAttribute('data-audit');
        if (a === 'start') { audit = { stage: 'question', idx: 0, answers: [], locked: false }; renderAudit(); }
        if (a === 'retake') { audit = { stage: 'intro', idx: 0, answers: [], locked: false }; renderAudit(); }
        if (a === 'back' && audit.idx > 0) {
          audit.idx -= 1; audit.answers.length = audit.idx; audit.locked = false; renderAudit();
        }
        return;
      }
      var opt = e.target.closest('.opt');
      if (!opt || audit.stage !== 'question' || audit.locked) return;
      audit.locked = true;
      var val = parseInt(opt.getAttribute('data-val'), 10);
      audit.answers[audit.idx] = val;
      opt.classList.add('selected');
      opt.setAttribute('aria-pressed', 'true');
      var next = audit.idx + 1;
      setTimeout(function () {
        audit.locked = false;
        if (next >= AUDIT.length) { audit.stage = 'result'; renderAudit(); }
        else { audit.idx = next; renderAudit(); }
      }, reduced ? 30 : 190);
    });
  }

  /* ========================================================================
     04 · EXPERIMENT DOSSIERS
     ======================================================================== */
  function initExperiments() {
    $$('.exp-head[data-exp]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.exp-card');
        if (!card) return;
        var open = !card.classList.contains('open');
        card.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        var label = btn.querySelector('.exp-more span');
        if (label) label.textContent = open ? 'Close file' : 'Open file';
      });
    });
  }

  /* ========================================================================
     05 · DECOMPRESS — breath pacer + grounding
     ======================================================================== */
  var PHASES = [
    { name: 'Inhale', dur: 4, from: 0.76, to: 1 },
    { name: 'Hold', dur: 4, from: 1, to: 1 },
    { name: 'Exhale', dur: 6, from: 1, to: 0.76 }
  ];
  var CYCLE = 14;
  var breath = { running: false, raf: 0, start: 0, cycles: 0, lastPhase: '', lastCount: '', lastCycles: '' };
  var breathBtn, breathCircle, breathPhase, breathCount, breathRounds;

  function breathReset(btnText) {
    breath.running = false;
    cancelAnimationFrame(breath.raf);
    breath.cycles = 0; breath.lastPhase = ''; breath.lastCount = ''; breath.lastCycles = '';
    if (breathCircle) breathCircle.style.transform = 'scale(.8)';
    if (breathPhase) breathPhase.textContent = 'Ready';
    if (breathCount) breathCount.textContent = '4-4-6';
    if (breathRounds) breathRounds.textContent = '0 cycles';
    if (breathBtn) { breathBtn.textContent = btnText || 'Start breathing'; breathBtn.setAttribute('aria-pressed', 'false'); }
  }

  function breathTick(now) {
    if (!breath.running) return;
    var t = (now - breath.start) / 1000;
    var pos = t % CYCLE;
    var cycles = Math.floor(t / CYCLE);
    var acc = 0, phase = PHASES[0], local = 0;
    for (var i = 0; i < PHASES.length; i++) {
      if (pos < acc + PHASES[i].dur) { phase = PHASES[i]; local = pos - acc; break; }
      acc += PHASES[i].dur;
    }
    var p = clamp(local / phase.dur, 0, 1);
    var eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    var scale = phase.from + (phase.to - phase.from) * eased;
    if (breathCircle) breathCircle.style.transform = 'scale(' + (reduced ? 0.92 : scale.toFixed(4)) + ')';
    var remain = Math.max(1, Math.ceil(phase.dur - local));
    var pname = phase.name;
    var ctext = String(remain);
    if (pname !== breath.lastPhase) { breath.lastPhase = pname; if (breathPhase) breathPhase.textContent = pname; }
    if (ctext !== breath.lastCount) { breath.lastCount = ctext; if (breathCount) breathCount.textContent = ctext; }
    var cyText = cycles + (cycles === 1 ? ' cycle' : ' cycles');
    if (cyText !== breath.lastCycles) { breath.lastCycles = cyText; if (breathRounds) breathRounds.textContent = cyText; }
    breath.raf = requestAnimationFrame(breathTick);
  }

  function initBreath() {
    breathBtn = $('#breathBtn'); breathCircle = $('#breathCircle'); breathPhase = $('#breathPhase');
    breathCount = $('#breathCount'); breathRounds = $('#breathRounds');
    if (!breathBtn) return;
    breathBtn.addEventListener('click', function () {
      if (breath.running) { breathReset('Start breathing'); return; }
      breath.running = true;
      breath.start = performance.now();
      breathBtn.textContent = 'Pause';
      breathBtn.setAttribute('aria-pressed', 'true');
      breath.raf = requestAnimationFrame(breathTick);
    });
  }

  var ground = { counts: [], total: 0 };

  function initGround() {
    var list = $('#groundList');
    if (!list) return;
    var rows = $$('.ground-row', list);
    var countEl = $('#groundCount'), barEl = $('#groundBar'), msgEl = $('#groundMsg'), resetEl = $('#groundReset');

    rows.forEach(function (row, i) {
      ground.counts[i] = 0;
      var target = parseInt(row.getAttribute('data-target'), 10);
      var pips = row.querySelector('.g-pips');
      pips.innerHTML = new Array(target + 1).join('<i></i>');
    });

    function render() {
      ground.total = 0;
      rows.forEach(function (row, i) {
        var target = parseInt(row.getAttribute('data-target'), 10);
        var c = ground.counts[i];
        ground.total += c;
        $$('.g-pips i', row).forEach(function (pip, k) { pip.classList.toggle('on', k < c); });
        row.classList.toggle('done', c >= target);
        row.setAttribute('aria-label', row.querySelector('.g-label').textContent + ' — ' + c + ' of ' + target + ' found');
      });
      if (countEl) countEl.textContent = ground.total + ' / 15';
      if (barEl) barEl.style.width = (ground.total / 15 * 100) + '%';
      if (msgEl) {
        if (ground.total >= 15) { msgEl.textContent = 'You’re here. 15 / 15 grounded.'; msgEl.classList.add('done'); }
        else msgEl.classList.remove('done');
      }
    }

    list.addEventListener('click', function (e) {
      var row = e.target.closest('.ground-row');
      if (!row) return;
      var i = rows.indexOf(row);
      var target = parseInt(row.getAttribute('data-target'), 10);
      var label = row.getAttribute('data-label');
      if (ground.counts[i] >= target) return;
      ground.counts[i] += 1;
      var c = ground.counts[i];
      if (msgEl) {
        if (ground.total + 1 >= 15) { /* render() sets final message */ }
        else if (c >= target) msgEl.textContent = 'Done — ' + target + (target === 1 ? ' thing' : ' things') + ' you can ' + label + '.';
        else msgEl.textContent = (target - c) + ' more ' + ((target - c) === 1 ? 'thing' : 'things') + ' you can ' + label + '…';
      }
      render();
    });

    if (resetEl) resetEl.addEventListener('click', function () {
      ground.counts = rows.map(function () { return 0; });
      if (msgEl) { msgEl.textContent = 'Start with five things you can see.'; msgEl.classList.remove('done'); }
      render();
    });

    render();
  }

  /* ========================================================================
     Go
     ======================================================================== */
  function init() {
    initRain();
    initBrain();
    initChrome();
    initMenu();
    initCursor();
    initLag();
    initBiases();
    initAudit();
    initExperiments();
    initBreath();
    initGround();
    requestAnimationFrame(function (now) {
      t0 = now; rain.last = now;
      requestAnimationFrame(loop);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
