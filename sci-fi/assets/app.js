/* ==========================================================================
   AETHER — Deep-Space Signal Archive · app.js
   Vanilla JS. No dependencies. Opens straight from file://
   ========================================================================== */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ------------------------------------------------------------------------
     Signal archive data
     ------------------------------------------------------------------------ */
  var SIGNALS = [
    {
      id: 'AET-0417', num: '0417', name: 'The Lighthouse', status: 'repeating',
      origin: 'Kepler-452b', distance: '1,402 ly', freq: '1.420 GHz', first: '11 Mar 2039',
      pattern: 'burst', seed: 7, confidence: '99.2%',
      desc: 'A pulse that arrives every 41.7 seconds — never early, never late. Its intervals are prime numbers: 2, 3, 5, 7, 11, 13. Ten years of listening, zero drift.',
      fragment: '· · · — — — · · · — — — — · · · · ·\nPRIMES 2 · 3 · 5 · 7 · 11 · 13\nTEXT   "WE ARE STILL HERE"',
      note: 'Only signal in the archive with zero frequency drift. 99.2% confidence.'
    },
    {
      id: 'AET-0092', num: '0092', name: 'The Hum Beneath', status: 'unresolved',
      origin: 'Trappist-1e', distance: '39.5 ly', freq: '3.7 Hz', first: '02 Aug 2037',
      pattern: 'hum', seed: 3, confidence: '41%',
      desc: 'A low, steady throb recorded for nine days in 2037 and never again. It sits below the range of any known stellar process — which is either exciting or a loose cable.',
      fragment: '— · — — · — — · — — · —\nRHYTHM 3.7 Hz · 9 days\nTEXT   [unresolved — 41% confidence]',
      note: 'Could be the planet, the star, or the instrument. Still open.'
    },
    {
      id: 'AET-0281', num: '0281', name: 'Cold Water', status: 'decoded',
      origin: 'Europa · Jupiter', distance: '0.00063 ly', freq: '21 cm', first: '17 Nov 2044',
      pattern: 'clean', seed: 5, confidence: '96.8%',
      desc: 'Not a message — a rhythm. Heat venting through four kilometres of ice with a 26-hour period, far too regular for weather and far too patient for us.',
      fragment: 'THERMAL PULSE / PERIOD 26.0 h\nICE DEPTH 4.1 km\nTEXT   "SOMETHING BELOW IS AWAKE"',
      note: 'Decoded 2044. The period still has no explanation.'
    },
    {
      id: 'AET-0333', num: '0333', name: 'The Choir', status: 'repeating',
      origin: 'Sagittarius A*', distance: '26,000 ly', freq: '1.4204 GHz', first: '09 Jun 2041',
      pattern: 'choir', seed: 11, confidence: '88.4%',
      desc: 'Three voices layered on the hydrogen line, drifting in and out of phase like a chord that never resolves. It repeats every 6 hours and 40 minutes — almost exactly.',
      fragment: 'VOICES 3 · 1.4204 / 1.4206 / 1.4209 GHz\nPERIOD 6 h 40 m\nTEXT   [harmonic chord — no translation]',
      note: 'Repeating, but not obviously language. Could be the galactic centre singing.'
    },
    {
      id: 'AET-0510', num: '0510', name: 'Ghost Echo', status: 'unresolved',
      origin: 'Proxima Centauri b', distance: '4.24 ly', freq: '0.8 GHz', first: '23 Jan 2046',
      pattern: 'ghost', seed: 17, confidence: '34%',
      desc: 'A single 0.4-second burst, followed by what looks like its own echo 0.8 seconds later. Nothing in the archive has repeated it since.',
      fragment: '— · · · · · · · · · · · ·\nECHO DELAY 0.8 s\nTEXT   [fragment lost — 34% confidence]',
      note: 'Nearest candidate to Earth. Also the most frustrating.'
    },
    {
      id: 'AET-0007', num: '0007', name: 'First Light', status: 'decoded',
      origin: 'HD 164595', distance: '91 ly', freq: '1.42 GHz', first: '04 Apr 2031',
      pattern: 'pulse', seed: 2, confidence: '91.5%',
      desc: 'The first thing the array ever flagged — a sharp pulse on the hydrogen line, logged during the very first calibration night. We still argue about whether it was real.',
      fragment: 'PULSE WIDTH 0.02 s\nCARRIER 1.42 GHz\nTEXT   "HELLO, IS ANYONE LISTENING?"',
      note: 'Decoded 2031. Probably a satellite. Probably.'
    }
  ];

  var STATUS_LABEL = { repeating: 'Repeating', unresolved: 'Unresolved', decoded: 'Decoded' };
  var STATUS_RGB = { repeating: '255,180,84', unresolved: '110,231,249', decoded: '183,155,255' };
  var WAVE_MODE = { burst: 'Pulse burst', hum: 'Low throb', clean: 'Carrier · AM', choir: 'Three voices', ghost: 'Burst + echo', pulse: 'Sharp pulse', hero: 'Live carrier' };

  /* ------------------------------------------------------------------------
     Boot sequence
     ------------------------------------------------------------------------ */
  (function boot() {
    var el = $('#boot'), bar = $('#bootBar'), pct = $('#bootPct');
    if (!el) return;
    if (reduced) { el.classList.add('done'); return; }
    var DUR = 1050, t0 = performance.now();
    function finish() { setTimeout(function () { el.classList.add('done'); }, 160); }
    function tick(now) {
      var p = Math.min(1, (now - t0) / DUR);
      var eased = 1 - Math.pow(1 - p, 3);
      if (bar) bar.style.width = (eased * 100).toFixed(1) + '%';
      if (pct) pct.textContent = String(Math.round(eased * 100)).padStart(2, '0') + '%';
      if (p < 1) requestAnimationFrame(tick); else finish();
    }
    requestAnimationFrame(tick);
    el.addEventListener('click', function () { el.classList.add('done'); });
  })();

  /* ------------------------------------------------------------------------
     Starfield
     ------------------------------------------------------------------------ */
  var stars = [];
  var starCtx = null, starCanvas = null;
  var SW = 0, SH = 0, SDPR = 1;
  var pointerX = 0, pointerY = 0, parX = 0, parY = 0;
  var shooting = null, nextShootAt = 4;

  function resizeStarfield() {
    if (!starCanvas) return;
    SW = window.innerWidth; SH = window.innerHeight;
    SDPR = Math.min(window.devicePixelRatio || 1, 2);
    starCanvas.width = Math.round(SW * SDPR);
    starCanvas.height = Math.round(SH * SDPR);
    starCtx.setTransform(SDPR, 0, 0, SDPR, 0, 0);
    var count = Math.max(70, Math.min(260, Math.round((SW * SH) / 7000)));
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * SW, y: Math.random() * SH,
        z: 0.25 + Math.random() * 0.75,
        r: 0.35 + Math.random() * 1.25,
        tw: Math.random() * Math.PI * 2,
        sp: 0.4 + Math.random() * 1.4,
        tint: Math.random()
      });
    }
  }

  function drawStars(t) {
    if (!starCtx) return;
    var ctx = starCtx;
    ctx.clearRect(0, 0, SW, SH);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var a = (0.28 + 0.72 * (0.5 + 0.5 * Math.sin(t * s.sp + s.tw))) * (0.35 + s.z * 0.65);
      var x = s.x + parX * s.z * 16;
      var y = s.y + parY * s.z * 16;
      var col = s.tint < 0.14 ? '183,155,255' : (s.tint < 0.32 ? '110,231,249' : '232,238,255');
      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')';
      ctx.arc(x, y, s.r * s.z + 0.2, 0, Math.PI * 2);
      ctx.fill();
      if (s.r > 1.25 && s.z > 0.8) {
        ctx.fillStyle = 'rgba(' + col + ',' + (a * 0.18).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(x, y, s.r * 3.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    // shooting star
    if (!reduced) {
      if (!shooting && t > nextShootAt) {
        var fromLeft = Math.random() < 0.5;
        shooting = {
          x: fromLeft ? Math.random() * SW * 0.5 : SW * (0.5 + Math.random() * 0.5),
          y: Math.random() * SH * 0.42,
          vx: fromLeft ? 520 + Math.random() * 260 : -(520 + Math.random() * 260),
          vy: 190 + Math.random() * 110,
          life: 0, max: 0.85 + Math.random() * 0.4
        };
      }
      if (shooting) {
        shooting.life += 1 / 60;
        var p = shooting.life / shooting.max;
        var hx = shooting.x + shooting.vx * shooting.life;
        var hy = shooting.y + shooting.vy * shooting.life;
        var tx = hx - shooting.vx * 0.14, ty = hy - shooting.vy * 0.14;
        var fade = Math.sin(Math.min(1, p) * Math.PI);
        var g = ctx.createLinearGradient(hx, hy, tx, ty);
        g.addColorStop(0, 'rgba(220,246,255,' + (0.9 * fade).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(110,231,249,0)');
        ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(tx, ty); ctx.stroke();
        if (p >= 1) { shooting = null; nextShootAt = t + 4 + Math.random() * 6; }
      }
    }
  }

  /* ------------------------------------------------------------------------
     Waveforms
     ------------------------------------------------------------------------ */
  function hashNoise(i, seed) {
    var s = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
    return (s - Math.floor(s)) * 2 - 1;
  }

  function waveValue(pattern, u, t, seed) {
    switch (pattern) {
      case 'hero': {
        var envH = 0.42 + 0.58 * Math.sin(u * Math.PI);
        return envH * (Math.sin(u * 19 - t * 1.7) * 0.52 + Math.sin(u * 43 + t * 2.4) * 0.2 + Math.sin(u * 7 - t * 0.8) * 0.32);
      }
      case 'burst': {
        var env = 0.06;
        for (var k = 0; k < 5; k++) {
          var d = u - (0.1 + k * 0.2);
          env += Math.exp(-(d * d) / 0.0014);
        }
        return env * Math.sin(u * 150 - t * 4.2) * 0.82 + hashNoise(Math.floor(u * 230), seed) * 0.05;
      }
      case 'hum': {
        return Math.sin(u * 9 - t * 1.1) * 0.48 + Math.sin(u * 22 + t * 0.7) * 0.16 +
               Math.sin(u * 3.1 - t * 0.45) * 0.26 + hashNoise(Math.floor(u * 150), seed) * 0.045;
      }
      case 'clean': {
        return Math.sin(u * 44 + t * 1.7) * (0.56 + 0.3 * Math.sin(u * 6 - t * 0.7)) + Math.sin(u * 8 + t * 0.5) * 0.12;
      }
      case 'choir': {
        return (Math.sin(u * 28 + t) + Math.sin(u * 44.3 + t * 1.4) * 0.7 + Math.sin(u * 67.9 - t * 1.9) * 0.5) *
               0.34 * (0.76 + 0.24 * Math.sin(u * 4 + t * 0.4));
      }
      case 'ghost': {
        var p1 = u < 0.07 ? Math.sin(u * 170 - t * 3) * 0.95 : 0;
        var echo = (u > 0.15 && u < 0.22) ? Math.sin(u * 170 - t * 3) * 0.42 : 0;
        var bed = hashNoise(Math.floor(u * 250), seed) * 0.2 * (0.65 + 0.35 * Math.sin(u * 9 + t * 0.8));
        return p1 + echo + bed;
      }
      case 'pulse': {
        var e1 = Math.exp(-((u - 0.5) * (u - 0.5)) / 0.0045);
        var e2 = Math.exp(-((u - 0.18) * (u - 0.18)) / 0.001) * 0.62;
        var e3 = Math.exp(-((u - 0.82) * (u - 0.82)) / 0.001) * 0.62;
        return (e1 + e2 + e3) * Math.sin(u * 165 - t * 4.6) * 0.88 + hashNoise(Math.floor(u * 200), seed) * 0.035;
      }
    }
    return 0;
  }

  function drawWaveOn(canvas, pattern, seed, rgb, t) {
    if (!canvas) return;
    var rect = canvas.getBoundingClientRect();
    var W = Math.round(rect.width), H = Math.round(rect.height);
    if (!W || !H) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // faint grid
    ctx.strokeStyle = 'rgba(140,160,255,.09)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, Math.round(H / 2) + 0.5); ctx.lineTo(W, Math.round(H / 2) + 0.5);
    ctx.stroke();
    ctx.beginPath();
    for (var gx = Math.round(W / 6); gx < W; gx += Math.round(W / 6)) {
      ctx.moveTo(gx + 0.5, 0); ctx.lineTo(gx + 0.5, H);
    }
    ctx.stroke();

    // waveform
    var mid = H / 2, amp = H * 0.38;
    ctx.beginPath();
    for (var x = 0; x <= W; x += 2) {
      var u = x / W;
      var y = mid - waveValue(pattern, u, t, seed) * amp;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    var g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, 'rgba(' + rgb + ',.22)');
    g.addColorStop(0.35, 'rgba(' + rgb + ',1)');
    g.addColorStop(0.7, 'rgba(' + rgb + ',.85)');
    g.addColorStop(1, 'rgba(' + rgb + ',.3)');
    ctx.save();
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(' + rgb + ',.75)';
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.restore();
  }

  /* ------------------------------------------------------------------------
     Signal archive UI
     ------------------------------------------------------------------------ */
  var currentSignal = null;
  var listEl = $('#signalList');
  var detailEl = $('#signalDetail');

  function renderSignalList() {
    if (!listEl) return;
    listEl.innerHTML = SIGNALS.map(function (s, i) {
      return '<button type="button" class="sig-item" role="tab" id="sigtab-' + s.num + '" data-signal="' + s.id + '" aria-selected="false" aria-controls="signalDetail">' +
        '<span class="sig-idx">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="sig-main"><span class="sig-name">' + esc(s.name) + '</span>' +
        '<span class="sig-sub">' + esc(s.origin) + ' · ' + esc(s.freq) + '</span></span>' +
        '<span class="pill" data-status="' + s.status + '">' + STATUS_LABEL[s.status] + '</span>' +
        '</button>';
    }).join('');
  }

  function renderSignalDetail(s) {
    if (!detailEl) return;
    detailEl.setAttribute('role', 'tabpanel');
    detailEl.setAttribute('aria-labelledby', 'sigtab-' + s.num);
    detailEl.innerHTML =
      '<div class="sd-head">' +
        '<span class="sd-id">' + esc(s.id) + '</span>' +
        '<span class="pill" data-status="' + s.status + '">' + STATUS_LABEL[s.status] + '</span>' +
      '</div>' +
      '<h3 class="sd-name">' + esc(s.name) + '</h3>' +
      '<p class="sd-desc">' + esc(s.desc) + '</p>' +
      '<dl class="sd-meta">' +
        '<div><dt>Origin</dt><dd>' + esc(s.origin) + '</dd></div>' +
        '<div><dt>Distance</dt><dd>' + esc(s.distance) + '</dd></div>' +
        '<div><dt>Frequency</dt><dd>' + esc(s.freq) + '</dd></div>' +
        '<div><dt>First heard</dt><dd>' + esc(s.first) + '</dd></div>' +
      '</dl>' +
      '<div class="sd-wave-wrap">' +
        '<div class="sd-wave-head"><span>Waveform · live</span><span>' + esc(s.freq) + ' · ' + WAVE_MODE[s.pattern] + '</span></div>' +
        '<canvas id="sdWave" aria-label="Waveform for ' + esc(s.name) + '"></canvas>' +
      '</div>' +
      '<div class="sd-fragment"><span>Decoded fragment</span><code>' + esc(s.fragment) + '</code></div>' +
      '<div class="sd-foot">' +
        '<p>' + esc(s.note) + '</p>' +
        '<button type="button" class="text-link" data-decode="' + s.num + '">Run decode in terminal ' +
          '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>' +
        '</button>' +
      '</div>';
  }

  function selectSignal(id, opts) {
    var s = SIGNALS.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    currentSignal = s;
    $$('.sig-item', listEl).forEach(function (btn) {
      var on = btn.getAttribute('data-signal') === id;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    renderSignalDetail(s);
    if (!reduced) drawSignalWave(0);
    if (opts && opts.focus) {
      var tab = $('#sigtab-' + s.num);
      if (tab) tab.focus();
    }
  }

  function drawSignalWave(t) {
    if (!currentSignal) return;
    var c = $('#sdWave');
    if (!c) return;
    drawWaveOn(c, currentSignal.pattern, currentSignal.seed, STATUS_RGB[currentSignal.status], t);
  }

  if (listEl) {
    renderSignalList();
    selectSignal('AET-0417');
    listEl.addEventListener('click', function (e) {
      var btn = e.target.closest('.sig-item');
      if (!btn) return;
      selectSignal(btn.getAttribute('data-signal'));
    });
    listEl.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
      var items = $$('.sig-item', listEl);
      var idx = items.indexOf(document.activeElement);
      if (idx < 0) return;
      e.preventDefault();
      var next = idx;
      if (e.key === 'ArrowDown') next = (idx + 1) % items.length;
      if (e.key === 'ArrowUp') next = (idx - 1 + items.length) % items.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = items.length - 1;
      selectSignal(items[next].getAttribute('data-signal'), { focus: true });
    });
  }

  /* ------------------------------------------------------------------------
     Master animation loop
     ------------------------------------------------------------------------ */
  var heroCanvas = $('#heroWave');
  var heroVisible = true, signalsVisible = true;

  function frame(now) {
    var t = (now - t0) / 1000;
    drawStars(t);
    if (heroVisible && heroCanvas) drawWaveOn(heroCanvas, 'hero', 1, '110,231,249', t);
    if (signalsVisible) drawSignalWave(t);
    requestAnimationFrame(frame);
  }

  function initMotion() {
    starCanvas = $('#starfield');
    if (starCanvas && starCanvas.getContext) {
      starCtx = starCanvas.getContext('2d');
      resizeStarfield();
      window.addEventListener('resize', resizeStarfield);
      window.addEventListener('pointermove', function (e) {
        pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
        pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }
    if (reduced) {
      // static single paint
      parX = 0; parY = 0;
      drawStars(0);
      if (heroCanvas) drawWaveOn(heroCanvas, 'hero', 1, '110,231,249', 0);
      drawSignalWave(0);
      window.addEventListener('resize', function () {
        if (heroCanvas) drawWaveOn(heroCanvas, 'hero', 1, '110,231,249', 0);
        drawSignalWave(0);
      });
      return;
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.target.id === 'hero') heroVisible = en.isIntersecting;
          if (en.target.id === 'signals') signalsVisible = en.isIntersecting;
        });
      }, { rootMargin: '120px 0px' });
      if ($('#hero')) io.observe($('#hero'));
      if ($('#signals')) io.observe($('#signals'));
    }
    requestAnimationFrame(function (now) {
      t0 = now;
      // parallax easing
      (function easeParallax() {
        parX += (pointerX - parX) * 0.05;
        parY += (pointerY - parY) * 0.05;
        requestAnimationFrame(easeParallax);
      })();
      frame(now);
    });
  }
  var t0 = performance.now();

  /* ------------------------------------------------------------------------
     Header · progress · nav · reveal · counters
     ------------------------------------------------------------------------ */
  function initChrome() {
    var header = $('#siteHeader');
    var progress = $('#scrollProgress');
    var onScroll = function () {
      var y = window.scrollY || document.documentElement.scrollTop;
      if (header) header.classList.toggle('scrolled', y > 24);
      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // reveal
    var reveals = $$('.reveal');
    if (reduced || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('in'); });
    } else {
      var ro = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
      reveals.forEach(function (el) { ro.observe(el); });
    }

    // counters
    function runCounter(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      if (isNaN(target)) return;
      var pad = /^0\d/.test(el.textContent.trim()) ? 2 : 0;
      var fmt = function (n) {
        var s = Math.round(n).toLocaleString('en-US');
        return pad ? s.padStart(pad, '0') : s;
      };
      if (reduced) { el.textContent = fmt(target); return; }
      var start = performance.now(), dur = 1500;
      (function step(now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 4);
        el.textContent = fmt(target * eased);
        if (p < 1) requestAnimationFrame(step);
      })(start);
    }
    var counters = $$('[data-count]');
    if (!('IntersectionObserver' in window) || reduced) {
      counters.forEach(runCounter);
    } else {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { runCounter(en.target); co.unobserve(en.target); }
        });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { co.observe(el); });
    }

    // active nav link
    var navLinks = $$('.desk-nav a[data-nav]');
    if (navLinks.length && 'IntersectionObserver' in window) {
      var setActive = function (id) {
        navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-nav') === id); });
      };
      var so = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) setActive(en.target.id);
        });
      }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
      ['mission', 'signals', 'array', 'log', 'terminal'].forEach(function (id) {
        var sec = document.getElementById(id);
        if (sec) so.observe(sec);
      });
    }

    // ticking clocks
    var secs = 4 * 60 + 17;
    var pad2 = function (n) { return String(n).padStart(2, '0'); };
    var fmtClock = function (total) {
      return pad2(Math.floor(total / 3600)) + ':' + pad2(Math.floor((total % 3600) / 60)) + ':' + pad2(total % 60);
    };
    var nextPass = $('#nextPass'), lastContact = $('#lastContact');
    setInterval(function () {
      secs += 1;
      if (nextPass) nextPass.textContent = fmtClock(secs);
      if (lastContact) lastContact.textContent = fmtClock(secs);
    }, 1000);
  }

  /* ------------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------------ */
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
    toggle.addEventListener('click', function () {
      setOpen(!menu.classList.contains('open'));
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setOpen(false); toggle.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 980 && menu.classList.contains('open')) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     Custom cursor
     ------------------------------------------------------------------------ */
  function initCursor() {
    var cur = $('#cursor');
    if (!cur || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var mx = -100, my = -100, cx = -100, cy = -100, shown = false;
    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!shown) { shown = true; cx = mx; cy = my; cur.classList.add('on'); }
      var hot = e.target && e.target.closest && e.target.closest('a, button, .sig-item, .chip, input, .radar-panel');
      cur.classList.toggle('grow', !!hot);
    }, { passive: true });
    document.addEventListener('mouseleave', function () { cur.classList.remove('on'); shown = false; });
    (function loop() {
      cx += (mx - cx) * 0.2;
      cy += (my - cy) * 0.2;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ------------------------------------------------------------------------
     Terminal
     ------------------------------------------------------------------------ */
  var termOut = $('#termOut'), termBody = null, termInput = $('#termInput'), termForm = $('#termForm');
  var termQueue = Promise.resolve();
  var cmdHistory = [], histIdx = -1;

  function termPrint(text, cls) {
    if (!termOut) return;
    var line = document.createElement('div');
    line.className = 't-line' + (cls ? ' ' + cls : '');
    line.textContent = text;
    termOut.appendChild(line);
    if (termBody) termBody.scrollTop = termBody.scrollHeight;
  }

  function termSeq(lines) {
    termQueue = termQueue.then(function () {
      return new Promise(function (resolve) {
        var i = 0;
        (function step() {
          if (i >= lines.length) { resolve(); return; }
          var item = lines[i++];
          var delay = 50;
          if (item === null) { termPrint('', 't-gap'); delay = 20; }
          else if (typeof item === 'string') termPrint(item);
          else if (Array.isArray(item)) { termPrint(item[0], item[1]); if (item.length > 2) delay = item[2]; }
          setTimeout(step, delay);
        })();
      });
    });
    return termQueue;
  }

  function findSignal(arg) {
    var raw = String(arg || '').trim().toUpperCase().replace(/^AET[-\s]?/, '');
    if (!raw) return null;
    var padded = /^\d+$/.test(raw) ? raw.padStart(4, '0') : raw;
    return SIGNALS.filter(function (s) { return s.num === padded; })[0] || null;
  }

  function runCommand(raw, opts) {
    var cmd = String(raw || '').trim();
    if (!cmd) return;
    if (termOut) {
      var cmdLine = cmd;
      // echo (goes through the queue so ordering stays correct)
      termSeq([[cmdLine, 't-cmd']]);
    }
    var parts = cmd.split(/\s+/);
    var name = parts[0].toLowerCase();
    var arg = parts.slice(1).join(' ');

    switch (name) {
      case 'clear':
        termQueue = termQueue.then(function () { if (termOut) termOut.innerHTML = ''; });
        break;

      case 'help':
        termSeq([
          ['AETHER UPLINK · available commands', 't-ok'],
          ['  help            show this list', 't-dim'],
          ['  list            every published signal', 't-dim'],
          ['  decode <id>     pull a fragment (e.g. decode 0417)', 't-dim'],
          ['  scan            run a live sky sweep', 't-dim'],
          ['  status          array and receiver status', 't-dim'],
          ['  whoami          your clearance level', 't-dim'],
          ['  ping            test the relay', 't-dim'],
          ['  contact         how to reach a human', 't-dim'],
          ['  clear           wipe the screen', 't-dim']
        ]);
        break;

      case 'list':
        var rows = [['PUBLISHED SIGNALS · ' + SIGNALS.length + ' of 47', 't-ok']];
        SIGNALS.forEach(function (s) {
          var label = (s.id + '   ' + STATUS_LABEL[s.status].toUpperCase()).padEnd(24, ' ');
          rows.push([label + s.name + '  ·  ' + s.freq, s.status === 'repeating' ? 't-warn' : (s.status === 'decoded' ? 't-sys' : '')]);
        });
        rows.push(['Type "decode <id>" to pull a fragment, e.g. decode 0417', 't-dim']);
        termSeq(rows);
        break;

      case 'decode':
        if (!arg) {
          termSeq([['Usage: decode <id>  —  e.g. decode 0417', 't-warn']]);
          break;
        }
        var sig = findSignal(arg);
        if (!sig) {
          termSeq([
            ['No signal matching "' + arg + '" in the archive.', 't-err'],
            ['Try: list', 't-dim']
          ]);
          break;
        }
        termSeq([
          ['Opening carrier record ' + sig.id + ' · ' + sig.name, 't-dim'],
          ['Locking phase … drift 0.0003 Hz · ' + sig.freq, 't-dim'],
          ['Decode complete · confidence ' + sig.confidence, sig.status === 'unresolved' ? 't-warn' : 't-ok'],
          null,
          [sig.fragment, 't-sys'],
          null,
          [sig.note, 't-dim']
        ]);
        break;

      case 'scan':
        termSeq([
          ['Sweeping 0.3–95 GHz across 144 receivers …', 't-dim'],
          ['Noise floor −148 dBm · integrating 6 s per band', 't-dim'],
          ['Sweep complete — 9,412 candidates on file', 't-ok'],
          ['3 new candidates flagged: AET-0522 · AET-0523 · AET-0524', 't-warn'],
          ['Status: pending review', 't-dim']
        ]);
        break;

      case 'status':
        termSeq([
          ['ARRAY-1 · ONLINE', 't-ok'],
          ['  Receivers    144 / 144 nominal', 't-dim'],
          ['  Cooling      4.2 K', 't-dim'],
          ['  Noise floor  −148 dBm', 't-dim'],
          ['  Uplink       9.6 Tb/s · 4.2 ms to relay', 't-dim'],
          ['  Archive      9,412 tracked · 47 unresolved · 3 decoded', 't-dim']
        ]);
        break;

      case 'whoami':
        termSeq([
          ['guest · clearance 0 · read-only observer', 't-ok'],
          ['You can look, but you can’t transmit. Yet.', 't-dim']
        ]);
        break;

      case 'ping':
        termSeq([['pong from AETHER-1 · 4.2 ms · 1 hop · 0% loss', 't-ok']]);
        break;

      case 'contact':
        termSeq([
          ['The array only listens.', 't-ok'],
          ['For humans, use the uplink form in section 06.', 't-dim'],
          ['It goes to a real inbox. Probably.', 't-dim']
        ]);
        break;

      case 'sudo':
        termSeq([['Nice try. The array listens; it does not obey.', 't-warn']]);
        break;

      case 'hello': case 'hi': case 'hey':
        termSeq([['Hello, observer. Type "help" to see what the array can do.', 't-ok']]);
        break;

      default:
        termSeq([
          ['command not found: ' + name, 't-err'],
          ['Type "help" for available commands.', 't-dim']
        ]);
    }
  }

  function initTerminal() {
    if (!termOut || !termInput || !termForm) return;
    termBody = termForm.closest('.term-body');
    termSeq([
      ['AETHER UPLINK v4.2.1 — secure channel established', 't-ok'],
      ['Array status: ONLINE · 144 receivers nominal · last calibration 6 m ago', 't-dim'],
      ['Type "help" to see available commands.', 't-dim'],
      null
    ]);

    termForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = termInput.value;
      if (!val.trim()) { termInput.value = ''; return; }
      cmdHistory.push(val.trim());
      histIdx = cmdHistory.length;
      termInput.value = '';
      runCommand(val);
    });

    termInput.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp') {
        if (!cmdHistory.length) return;
        e.preventDefault();
        histIdx = Math.max(0, histIdx - 1);
        termInput.value = cmdHistory[histIdx] || '';
      } else if (e.key === 'ArrowDown') {
        if (!cmdHistory.length) return;
        e.preventDefault();
        histIdx = Math.min(cmdHistory.length, histIdx + 1);
        termInput.value = cmdHistory[histIdx] || '';
      }
    });

    var hints = $('#termHints');
    if (hints) {
      hints.addEventListener('click', function (e) {
        var chip = e.target.closest('.chip');
        if (!chip) return;
        var c = chip.getAttribute('data-cmd');
        cmdHistory.push(c);
        histIdx = cmdHistory.length;
        runCommand(c);
      });
    }
  }

  /* Decode links from the signal archive */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-decode]');
    if (!btn) return;
    var num = btn.getAttribute('data-decode');
    var term = $('#terminal');
    if (term) term.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () {
      var c = 'decode ' + num;
      cmdHistory.push(c); histIdx = cmdHistory.length;
      runCommand(c);
      if (termInput) {
        setTimeout(function () { try { termInput.focus({ preventScroll: true }); } catch (err) { termInput.focus(); } }, 250);
      }
    }, reduced ? 60 : 650);
  });

  /* ------------------------------------------------------------------------
     Uplink form
     ------------------------------------------------------------------------ */
  function initUplink() {
    var form = $('#uplinkForm');
    if (!form) return;
    var input = $('#uplinkEmail'), note = $('#uplinkNote');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = (input.value || '').trim();
      var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      if (!ok) {
        note.textContent = 'That address doesn’t look like it can receive a signal. Try again.';
        note.className = 'uplink-note err';
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      var wrap = form.closest('.uplink-form-wrap');
      var tid = '#AET-' + String(Math.floor(1000 + Math.random() * 9000));
      wrap.innerHTML =
        '<div class="uplink-success" role="status">' +
          '<span class="ok-mark" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>' +
          '<h3>Uplink request logged.</h3>' +
          '<p>We’ll send a confirmation pulse to <b>' + esc(email) + '</b> before the next pass.</p>' +
          '<span class="tid">TRANSMISSION ID · ' + tid + '</span>' +
        '</div>';
    });
    if (input) {
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') {
          input.removeAttribute('aria-invalid');
          note.textContent = 'Encrypted in transit · 1 message / month · unsubscribe anytime';
          note.className = 'uplink-note';
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Go
     ------------------------------------------------------------------------ */
  function init() {
    initChrome();
    initMenu();
    initCursor();
    initTerminal();
    initUplink();
    initMotion();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
