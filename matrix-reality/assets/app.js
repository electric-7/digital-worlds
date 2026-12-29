/* ==========================================================================
   MATRIX × REALITY — application layer
   Hash router · view builders · Three.js scenes · interactive modules
   No dependencies beyond data.js and three.min.js (both local).
   ========================================================================== */
(function () {
  'use strict';

  var MXR = window.MXR;
  if (!MXR) { return; }

  var I18N = window.MXR_I18N || { en: {}, ne: {} };
  var LANG = (function () {
    try { return localStorage.getItem('mxr.lang') === 'en' ? 'en' : 'ne'; } catch (e) { return 'ne'; }
  })();

  /* UI string lookup for the active language (falls back to English, then the key) */
  function t(k) {
    var d = I18N[LANG] || {};
    if (d[k] != null) { return d[k]; }
    return (I18N.en && I18N.en[k] != null) ? I18N.en[k] : k;
  }

  /* Content bundle for the active language */
  function DATA() {
    return (LANG === 'ne' && window.MXR_NE) ? window.MXR_NE : MXR;
  }

  var root = document.documentElement;
  var app = document.getElementById('app');
  var REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var sndState = 'off';

  var ARROW = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var CORNERS = '<span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span>';
  var THEME_COLOR = { portal: '#020503', matrix: '#020604', real: '#f5f0e6', bridge: '#06040e' };

  var activeScene = null;
  var refreshChrome = null;
  var warpEl = null;
  var warpTimer = 0;

  /* ------------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------------ */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function tc(s) {
    return String(s || '').toLowerCase().replace(/\b[a-z]/g, function (m) { return m.toUpperCase(); });
  }

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }

  function jumpTop() {
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    root.style.scrollBehavior = prev;
  }

  function findTopic(world, id) {
    var list = DATA()[world].topics;
    for (var i = 0; i < list.length; i++) { if (list[i].id === id) { return list[i]; } }
    return null;
  }

  /* Titles of the given topic ids, in order — used for the portal card lists and footer links */
  function topicTitles(world, ids) {
    var list = DATA()[world].topics, out = [];
    ids.forEach(function (id) {
      for (var i = 0; i < list.length; i++) { if (list[i].id === id) { out.push(list[i].title); break; } }
    });
    return out;
  }

  function flashWarp() {
    if (REDUCED || !warpEl) { return; }
    warpEl.classList.add('on');
    clearTimeout(warpTimer);
    warpTimer = setTimeout(function () { warpEl.classList.remove('on'); }, 240);
  }

  /* ------------------------------------------------------------------------
     Router
     ------------------------------------------------------------------------ */
  function parseRoute() {
    var h = location.hash || '';
    if (h === '' || h === '#' || h === '#/') { return { world: 'portal', topicId: null, query: '' }; }
    if (h.indexOf('#/') !== 0) { return null; }
    var raw = h.slice(2);
    var query = '';
    var qi = raw.indexOf('?');
    if (qi >= 0) { query = raw.slice(qi + 1); raw = raw.slice(0, qi); }
    var parts = raw.split('/').filter(Boolean);
    var w = parts[0] || 'portal';
    if (['portal', 'matrix', 'real', 'bridge', 'about'].indexOf(w) < 0) { w = 'portal'; }
    return { world: w, topicId: parts[1] || null, query: query };
  }

  function onRouteChange() {
    var r = parseRoute();
    if (!r) { return; }
    if ((r.world === 'matrix' || r.world === 'real') && r.topicId) {
      if (!findTopic(r.world, r.topicId)) {
        location.replace('#/' + r.world);
        return;
      }
    }
    render(r);
    flashWarp();
  }

  /* ------------------------------------------------------------------------
     View builders
     ------------------------------------------------------------------------ */
  function finalCard(inWrap) {
    return '<div class="final-card' + (inWrap ? ' in-wrap' : '') + '">'
      + '<span class="kicker">Matrix × Reality</span>'
      + '<h2 class="display">' + esc(t('fc.world')) + '<br><span class="grad">' + esc(t('fc.real')) + '</span></h2>'
      + '<p class="fc-sub">' + esc(t('fc.sub')) + '</p>'
      + '<p class="fc-quote">' + esc(t('fc.quote')) + '</p>'
      + '<div class="fc-cta"><a class="btn btn-acc btn-lg" href="#/bridge">' + esc(t('fc.bridge')) + ' ' + ARROW + '</a><a class="btn btn-ghost btn-lg" href="#/">' + esc(t('fc.portal')) + '</a></div>'
      + '<p class="fc-begin">' + esc(t('fc.begin')) + '</p>'
      + '</div>';
  }

  function footer() {
    var start = topicTitles('matrix', ['simulation', 'brain']).concat(topicTitles('real', ['consciousness', 'life-death']));
    return '<footer class="ftr"><div class="wrap">'
      + '<div class="ftr-grid">'
      + '<div class="ftr-brand"><span class="hdr-name">MATRIX <i>×</i> REALITY</span><p>' + esc(t('ftr.desc')) + '</p></div>'
      + '<div class="ftr-col"><h4>' + esc(t('ftr.worlds')) + '</h4><a href="#/matrix">' + esc(t('common.matrixWorld')) + '</a><a href="#/real">' + esc(t('common.realWorld')) + '</a><a href="#/bridge">' + esc(t('menu.bridge')) + '</a><a href="#/about">' + esc(t('ftr.about')) + '</a></div>'
      + '<div class="ftr-col"><h4>' + esc(t('ftr.start')) + '</h4><a href="#/matrix/simulation">' + esc(start[0] || '') + '</a><a href="#/matrix/brain">' + esc(start[1] || '') + '</a><a href="#/real/consciousness">' + esc(start[2] || '') + '</a><a href="#/real/life-death">' + esc(start[3] || '') + '</a></div>'
      + '<div class="ftr-note"><h4>' + esc(t('ftr.noteH')) + '</h4><p>' + esc(t('ftr.note')) + '</p></div>'
      + '</div>'
      + '<div class="ftr-bottom"><span>Matrix × Reality</span><span>' + esc(t('ftr.bottom2')) + '</span><span>' + esc(t('ftr.bottom3')) + '</span></div>'
      + '</div></footer>';
  }

  function viewPortal() {
    var matrixList = topicTitles('matrix', ['ai', 'brain', 'vr', 'simulation', 'cyber', 'future']);
    var realList = topicTitles('real', ['philosophy', 'consciousness', 'existence', 'nature', 'time', 'life-death']);
    var html = '<div class="view">';
    html += '<section class="portal">'
      + '<div class="portal-top">'
      + '<span class="portal-kicker">' + esc(t('portal.kicker')) + '</span>'
      + '<h1 class="portal-title">MATRIX <i>×</i> REALITY</h1>'
      + '<p class="portal-sub">' + t('portal.sub') + '</p>'
      + '</div>'
      + '<div class="portal-choose"><h2>' + esc(t('portal.choose')) + '</h2><p>' + esc(t('portal.where')) + '</p></div>'
      + '<div class="portal-stage">'
      + '<a class="portal-card portal-matrix" href="#/matrix" aria-label="' + esc(t('portal.mAria')) + '">'
      +   '<span class="p-top"><span class="p-n">01</span><span class="p-code">SYS.01 // DIGITAL</span></span>'
      +   '<h2 class="p-name">' + esc(t('common.matrixWorld')) + '</h2>'
      +   '<span class="p-tag">' + esc(t('portal.mTag')) + '</span>'
      +   '<p class="p-desc">' + esc(t('portal.mDesc')) + '</p>'
      +   '<ul class="p-list">' + matrixList.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'
      +   '<span class="p-cta">' + esc(t('portal.mCta')) + ' ' + ARROW + '</span>'
      + '</a>'
      + '<div class="portal-core" aria-hidden="true">'
      +   '<canvas id="coreCanvas"></canvas>'
      +   '<div class="core-fallback"></div>'
      +   '<span class="core-tag ct1">' + esc(t('portal.core1')) + '</span>'
      +   '<span class="core-tag ct2">' + esc(t('portal.core2')) + '</span>'
      +   '<span class="core-tag ct3">' + esc(t('portal.core3')) + '</span>'
      +   '<span class="core-cross cx1">+</span><span class="core-cross cx2">+</span><span class="core-cross cx3">+</span>'
      + '</div>'
      + '<a class="portal-card portal-real" href="#/real" aria-label="' + esc(t('portal.rAria')) + '">'
      +   '<span class="p-top"><span class="p-n">02</span><span class="p-code">SYS.02 // HUMAN</span></span>'
      +   '<h2 class="p-name">' + esc(t('common.realWorld')) + '</h2>'
      +   '<span class="p-tag">' + esc(t('portal.rTag')) + '</span>'
      +   '<p class="p-desc">' + esc(t('portal.rDesc')) + '</p>'
      +   '<ul class="p-list">' + realList.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'
      +   '<span class="p-cta">' + esc(t('portal.rCta')) + ' ' + ARROW + '</span>'
      + '</a>'
      + '</div>'
      + '<div class="portal-bottom">'
      + '<p class="pb-line1">' + esc(t('portal.kicker')) + '</p>'
      + '<p class="pb-line2">' + t('portal.pb2') + '</p>'
      + '</div>'
      + '</section>';
    html += '<section class="sec portal-final"><div class="wrap">' + finalCard(false) + '</div></section>';
    html += footer();
    html += '</div>';
    return html;
  }

  function topicGrid(world) {
    var d = DATA()[world];
    var code = world === 'matrix' ? 'MX' : 'RL';
    var go = world === 'matrix' ? t('common.openDossier') : t('common.explore');
    return '<div class="topic-grid">' + d.topics.map(function (tp) {
      return '<a class="topic-card" href="#/' + world + '/' + tp.id + '">'
        + CORNERS
        + '<div class="tc-top"><span class="tc-n">' + tp.n + '</span><span class="tc-code">' + code + '.' + tp.n + '</span></div>'
        + '<h3 class="tc-title">' + esc(tp.title) + '</h3>'
        + '<span class="tc-tag">' + esc(tp.tag) + '</span>'
        + '<p class="tc-blurb">' + esc(tp.blurb) + '</p>'
        + '<span class="tc-go">' + esc(go) + ' ' + ARROW + '</span>'
        + '</a>';
    }).join('') + '</div>';
  }

  function labMatrix() {
    var c = DATA().chat;
    var chat = '<div class="lab-card">'
      + '<div class="lab-head"><span><span class="live-dot"></span>' + esc(t('lm.chatHead')) + '</span><span>' + esc(t('lm.chatMeta')) + '</span></div>'
      + '<p class="lab-desc">' + esc(t('lm.chatDesc')) + '</p>'
      + '<div class="chat-log" id="chatLog" role="log" aria-live="polite" aria-label="' + esc(t('lm.chatLogAria')) + '"></div>'
      + '<div class="chat-chips" id="chatChips">' + c.chips.map(function (q) { return '<button class="chip" type="button">' + esc(q) + '</button>'; }).join('') + '</div>'
      + '<form class="chat-form" id="chatForm" autocomplete="off">'
      + '<label class="sr-only" for="chatInput">' + esc(t('lm.chatLabel')) + '</label>'
      + '<input class="chat-input" id="chatInput" type="text" placeholder="' + esc(t('lm.chatPh')) + '" maxlength="240">'
      + '<button class="chat-send" type="submit" aria-label="' + esc(t('lm.send')) + '">' + ARROW + '</button>'
      + '</form>'
      + '<p class="lab-note">' + esc(t('lm.chatNote')) + '</p>'
      + '</div>';

    var predict = '<div class="lab-card">'
      + '<div class="lab-head"><span>' + esc(t('lm.predHead')) + '</span><span>' + esc(t('lm.predMeta')) + '</span></div>'
      + '<p class="lab-desc">' + esc(t('lm.predDesc')) + '</p>'
      + '<div class="pred-bits" id="predBits" aria-live="polite"></div>'
      + '<div class="pred-bars" id="predBars"></div>'
      + '<div class="pred-ctrls">'
      + '<button class="btn btn-acc btn-sm" type="button" data-bit="0">' + esc(t('lm.feed0')) + '</button>'
      + '<button class="btn btn-ghost btn-sm" type="button" data-bit="1">' + esc(t('lm.feed1')) + '</button>'
      + '<button class="btn btn-ghost btn-sm" type="button" id="predReset">' + esc(t('lm.reset')) + '</button>'
      + '</div>'
      + '<p class="lab-note">' + esc(t('lm.predNote')) + '</p>'
      + '</div>';

    var timeline = '<div class="lab-card">'
      + '<div class="lab-head"><span>' + esc(t('lm.tlHead')) + '</span><span>' + esc(t('lm.tlMeta')) + '</span></div>'
      + '<div class="tl-track" id="tlTrack" aria-label="' + esc(t('lm.tlAria')) + '"></div>'
      + '<div class="tl-detail" id="tlDetail" aria-live="polite"></div>'
      + '<p class="lab-note">' + esc(t('lm.tlNote')) + '</p>'
      + '</div>';

    return '<section class="sec alt" id="lab"><div class="wrap">'
      + '<div class="sec-head"><span class="sec-label"><b>02</b> — ' + esc(t('sec.labM')) + '</span><span class="sec-meta">' + esc(t('sec.labMMeta')) + '</span></div>'
      + '<div class="lab-grid">' + chat + '<div class="lab-side">' + predict + timeline + '</div></div>'
      + '</div></section>';
  }

  function labReal() {
    var d = DATA();
    var sc0 = d.scale[0] || { label: '', size: '', desc: '' };
    var scale = '<div class="real-card">'
      + '<div class="rc-head"><span class="rc-kicker">' + esc(t('lr.scaleK')) + '</span><span class="rc-meta">' + esc(t('lr.scaleMeta')) + '</span></div>'
      + '<p class="rc-desc">' + esc(t('lr.scaleDesc')) + '</p>'
      + '<div class="scale-stage">'
      + '<div class="scale-visual" aria-hidden="true"><span class="scale-ring r1" id="scaleRing1"></span><span class="scale-ring r2" id="scaleRing2"></span><div class="scale-orb" id="scaleOrb"></div></div>'
      + '<div class="scale-info"><div class="scale-label" id="scaleLabel">' + esc(sc0.label || t('lr.you')) + '</div><span class="scale-size" id="scaleSize">' + esc(sc0.size) + '</span><p class="scale-desc" id="scaleDesc">' + esc(sc0.desc) + '</p><span class="scale-pow" id="scalePow"></span></div>'
      + '</div>'
      + '<div class="scale-ctrl"><span class="sc-end">' + esc(t('lr.you')) + '</span><label class="sr-only" for="scaleRange">' + esc(t('lr.scaleAria')) + '</label><input class="range" id="scaleRange" type="range" min="0" max="8" step="1" value="0"><span class="sc-end">' + esc(t('lr.cosmos')) + '</span></div>'
      + '</div>';

    var phil = '<div class="real-card">'
      + '<div class="rc-head"><span class="rc-kicker">' + esc(t('lr.philK')) + '</span><span class="rc-meta">' + esc(t('lr.philMeta')) + '</span></div>'
      + '<p class="rc-desc">' + esc(t('lr.philDesc')) + '</p>'
      + '<div class="phil-grid" id="philGrid">' + d.philosophers.map(function (p, i) {
          return '<button class="phil-btn" type="button" data-p="' + i + '" aria-pressed="false"><b>' + esc(p.name) + '</b><span>' + esc(p.years) + '</span></button>';
        }).join('') + '</div>'
      + '<div class="phil-detail" id="philDetail" aria-live="polite"></div>'
      + '</div>';

    var qlib = '<div class="real-card">'
      + '<div class="rc-head"><span class="rc-kicker">' + esc(t('lr.qlibK')) + '</span><span class="rc-meta">' + esc(t('lr.qlibMeta')) + '</span></div>'
      + '<p class="rc-desc">' + esc(t('lr.qlibDesc')) + '</p>'
      + '<div class="qlib-list">' + d.questionsLib.map(function (q, i) {
          return '<div class="qlib-item">'
            + '<button class="qlib-q" type="button" aria-expanded="false" aria-controls="qlibBody' + i + '"><span>' + esc(q.q) + '</span><i aria-hidden="true">+</i></button>'
            + '<div class="qlib-body" id="qlibBody' + i + '"><div class="qlib-inner"><div class="qlib-pad">'
            + '<div class="qlib-view"><span>' + esc(t('lr.grounded')) + '</span>' + esc(q.grounded) + '</div>'
            + '<div class="qlib-view deep"><span>' + esc(t('lr.deep')) + '</span>' + esc(q.deep) + '</div>'
            + '<p class="qlib-prompt">' + esc(q.prompt) + '</p>'
            + '</div></div></div>'
            + '</div>';
        }).join('') + '</div>'
      + '</div>';

    var weather = '<div class="real-card">'
      + '<div class="rc-head"><span class="rc-kicker">' + esc(t('lr.weatherK')) + '</span><span class="rc-meta">' + esc(t('lr.weatherMeta')) + '</span></div>'
      + '<p class="rc-desc">' + esc(t('lr.weatherDesc')) + '</p>'
      + '<div class="weather-chips" id="weatherChips">' + d.emotions.map(function (e, i) {
          return '<button class="chip" type="button" data-e="' + i + '" aria-pressed="false">' + esc(e.name) + '</button>';
        }).join('') + '</div>'
      + '<div class="weather-detail" id="weatherDetail" aria-live="polite"></div>'
      + '</div>';

    var daily = '<div class="real-card">'
      + '<div class="rc-head"><span class="rc-kicker">' + esc(t('lr.dailyK')) + '</span><span class="rc-meta daily-date" id="dailyDate"></span></div>'
      + '<div class="daily-q" id="dailyQ"></div>'
      + '<div class="daily-actions">'
      + '<label class="daily-label" for="dailyNote">' + esc(t('lr.dailyLabel')) + '</label>'
      + '<textarea class="daily-note" id="dailyNote" rows="3" maxlength="800" placeholder="' + esc(t('lr.dailyPh')) + '"></textarea>'
      + '<div class="daily-foot"><span class="daily-status" id="dailyStatus"></span><button class="btn btn-ghost btn-sm" type="button" id="dailyNext">' + esc(t('lr.dailyNext')) + '</button></div>'
      + '</div>'
      + '</div>';

    return '<section class="sec alt" id="lab"><div class="wrap">'
      + '<div class="sec-head"><span class="sec-label"><b>02</b> — ' + esc(t('sec.labR')) + '</span><span class="sec-meta">' + esc(t('sec.labRMeta')) + '</span></div>'
      + '<div class="real-lab-stack">'
      + '<div class="real-row">' + scale + phil + '</div>'
      + '<div class="real-row">' + qlib + '<div class="real-col">' + weather + daily + '</div></div>'
      + '</div>'
      + '</div></section>';
  }

  function viewWorld(world) {
    var d = DATA()[world];
    var html = '<div class="view">';
    if (world === 'matrix') {
      html += '<section class="world-hero"><div class="wrap world-hero-grid">'
        + '<div class="wh-copy">'
        + '<span class="kicker">' + d.meta.n + ' · ' + esc(d.meta.tag) + '</span>'
        + '<h1 class="display wh-title">' + t('mh.title') + '</h1>'
        + '<span class="wh-tag">' + esc(d.meta.line) + '</span>'
        + '<p class="lead">' + esc(d.meta.intro) + '</p>'
        + '<div class="wh-cta"><a class="btn btn-acc" href="#/matrix/ai">' + esc(t('mh.cta')) + ' ' + ARROW + '</a><a class="btn btn-ghost" href="#/bridge">' + esc(t('common.crossBridge')) + '</a></div>'
        + '<dl class="wh-stats"><div><dt>08</dt><dd>' + esc(t('common.sections')) + '</dd></div><div><dt>03</dt><dd>' + esc(t('mh.s2')) + '</dd></div><div><dt>∞</dt><dd>' + esc(t('common.questions')) + '</dd></div></dl>'
        + '</div>'
        + '<div class="wh-visual"><div class="orb-frame">'
        + '<div class="orb-head"><span><span class="live-dot"></span>' + esc(t('mh.orbHead')) + '</span><span>sys.matrix // 01</span></div>'
        + '<div class="orb-wrap"><canvas id="orbCanvas" data-scene="brain" aria-label="' + esc(t('mh.orbAria')) + '"></canvas><div class="orb-fallback" aria-hidden="true"></div></div>'
        + '<div class="orb-foot"><span>' + esc(t('mh.orbF1')) + '</span><span>' + esc(t('mh.orbF2')) + '</span><span>' + esc(t('mh.orbF3')) + '</span></div>'
        + '</div></div>'
        + '</div></section>';
    } else {
      html += '<section class="world-hero real-hero"><div class="wrap world-hero-grid">'
        + '<div class="wh-copy">'
        + '<span class="kicker">' + d.meta.n + ' · ' + esc(d.meta.tag) + '</span>'
        + '<h1 class="display wh-title">' + t('rh.title') + '</h1>'
        + '<span class="wh-tag">' + esc(d.meta.line) + '</span>'
        + '<p class="lead">' + esc(d.meta.intro) + '</p>'
        + '<div class="wh-cta"><a class="btn btn-acc" href="#/real/philosophy">' + esc(t('rh.cta')) + ' ' + ARROW + '</a><a class="btn btn-ghost" href="#/bridge">' + esc(t('common.crossBridge')) + '</a></div>'
        + '<dl class="wh-stats"><div><dt>08</dt><dd>' + esc(t('common.sections')) + '</dd></div><div><dt>05</dt><dd>' + esc(t('rh.s2')) + '</dd></div><div><dt>01</dt><dd>' + esc(t('rh.s3')) + '</dd></div></dl>'
        + '</div>'
        + '<div class="wh-visual"><div class="scene-frame"><canvas id="sceneCanvas" role="img" aria-label="' + esc(t('rh.sceneAria')) + '"></canvas><span class="scene-cap">' + esc(t('rh.cap')) + '</span></div></div>'
        + '</div></section>';
    }
    html += '<section class="sec"><div class="wrap">'
      + '<div class="sec-head"><span class="sec-label"><b>01</b> — ' + esc(world === 'matrix' ? t('sec.matrix') : t('sec.real')) + '</span><span class="sec-meta">' + esc(t('sec.meta')) + '</span></div>'
      + topicGrid(world)
      + '</div></section>';
    html += world === 'matrix' ? labMatrix() : labReal();
    html += footer();
    html += '</div>';
    return html;
  }

  function viewBridge() {
    var b = DATA().bridge;
    var html = '<div class="view">';
    html += '<section class="world-hero"><div class="wrap world-hero-grid">'
      + '<div class="wh-copy">'
      + '<span class="kicker">03 · ' + esc(b.meta.tag) + '</span>'
      + '<h1 class="display wh-title">' + t('br.title') + '</h1>'
      + '<span class="wh-tag">' + esc(b.meta.line) + '</span>'
      + '<p class="lead">' + esc(b.meta.intro) + '</p>'
      + '<div class="wh-cta"><button class="btn btn-acc" type="button" data-scroll="#bridgeQs">' + esc(t('br.cta')) + ' ' + ARROW + '</button><a class="btn btn-ghost" href="#/matrix">' + esc(t('common.enterMatrix')) + '</a></div>'
      + '<dl class="wh-stats"><div><dt>07</dt><dd>' + esc(t('common.questions')) + '</dd></div><div><dt>02</dt><dd>' + esc(t('br.s2')) + '</dd></div><div><dt>01</dt><dd>' + esc(t('br.s3')) + '</dd></div></dl>'
      + '</div>'
      + '<div class="wh-visual"><div class="orb-frame bridge-frame">'
      + '<div class="orb-head"><span><span class="live-dot"></span>' + esc(t('br.orbHead')) + '</span><span>sys.bridge // 03</span></div>'
      + '<div class="orb-wrap"><canvas id="orbCanvas" data-scene="bridge" aria-label="' + esc(t('br.orbAria')) + '"></canvas><div class="orb-fallback" aria-hidden="true"></div></div>'
      + '<div class="orb-foot"><span>Matrix ↔ Real</span><span>' + esc(t('br.orbF2')) + '</span><span>' + esc(t('br.orbF3')) + '</span></div>'
      + '</div></div>'
      + '</div></section>';
    html += '<section class="sec" id="bridgeQs"><div class="wrap">'
      + '<div class="sec-head"><span class="sec-label"><b>01</b> — ' + esc(t('sec.bridge')) + '</span><span class="sec-meta">' + esc(t('sec.bridgeMeta')) + '</span></div>'
      + '<div class="bridge-themes" style="margin-bottom:24px">' + b.themes.map(function (th) { return '<span>' + esc(th) + '</span>'; }).join('') + '</div>'
      + '<div class="bq-list">' + b.questions.map(function (q, i) {
          return '<article class="bq-card">'
            + '<button class="bq-head" type="button" aria-expanded="false" aria-controls="bqBody' + i + '">'
            + '<span class="bq-n">Q.0' + (i + 1) + '</span>'
            + '<span class="bq-q">' + esc(q.q) + '</span>'
            + '<span class="bq-theme">' + esc(q.theme) + '</span>'
            + '<span class="bq-plus" aria-hidden="true">+</span>'
            + '</button>'
            + '<div class="bq-body" id="bqBody' + i + '"><div class="bq-inner"><div class="bq-pad">'
            + '<div class="bq-views">'
            + '<div class="bq-view bq-matrix"><span class="bv-tag">' + esc(t('br.mView')) + '</span><p>' + esc(q.matrix) + '</p></div>'
            + '<div class="bq-view bq-real"><span class="bv-tag">' + esc(t('br.rView')) + '</span><p>' + esc(q.real) + '</p></div>'
            + '</div>'
            + '<div class="bq-synth"><span class="bv-tag">' + esc(t('br.synth')) + '</span><p>' + esc(q.synthesis) + '</p></div>'
            + '</div></div></div>'
            + '</article>';
        }).join('') + '</div>'
      + '<div class="bridge-cta"><div><h3>' + esc(t('br.ctaH')) + '</h3><p>' + esc(t('br.ctaP')) + '</p></div>'
      + '<div class="btn-row"><a class="btn btn-ghost" href="#/matrix">' + esc(t('br.btnM')) + '</a><a class="btn btn-acc" href="#/real">' + esc(t('br.btnR')) + ' ' + ARROW + '</a></div></div>'
      + '</div></section>';
    html += footer();
    html += '</div>';
    return html;
  }

  function viewAbout() {
    var a = DATA().about;
    var html = '<div class="view"><div class="wrap">';
    html += '<div class="about-hero">'
      + '<span class="kicker">' + esc(t('ab.kicker')) + '</span>'
      + '<h1 class="display">' + t('ab.title') + '</h1>'
      + '<p class="lead">' + esc(a.intro) + '</p>'
      + '</div>';
    html += '<div class="about-principles">' + a.principles.map(function (p) {
      return '<div class="principle"><span class="p-n">' + p.n + '</span><h3>' + esc(p.t) + '</h3><p>' + esc(p.d) + '</p></div>';
    }).join('') + '</div>';
    html += '<div class="about-grid">'
      + '<div><h2 class="about-h">' + esc(t('ab.how')) + '</h2>'
      + '<dl class="about-how">' + a.how.map(function (h) { return '<div><dt>' + esc(h[0]) + '</dt><dd>' + esc(h[1]) + '</dd></div>'; }).join('') + '</dl>'
      + '<p class="about-note">' + esc(a.note) + '</p></div>'
      + '<div><div class="lib-head"><h2 class="about-h">' + esc(t('ab.lib')) + '</h2><span class="lib-count" id="libCount"></span></div>'
      + '<div class="lib-search"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'
      + '<label class="sr-only" for="libInput">' + esc(t('ab.searchAria')) + '</label>'
      + '<input id="libInput" type="search" placeholder="' + esc(t('ab.searchPh')) + '" autocomplete="off"></div>'
      + '<div class="lib-results" id="libResults"></div></div>'
      + '</div>';
    html += finalCard(true);
    html += '</div></div>';
    html += footer();
    return html;
  }

  function viewTopic(world, tp) {
    var d = DATA()[world];
    var idx = d.topics.indexOf(tp);
    var prev = d.topics[(idx - 1 + d.topics.length) % d.topics.length];
    var next = d.topics[(idx + 1) % d.topics.length];
    var other = world === 'matrix' ? DATA().real : DATA().matrix;
    var crossT = null;
    for (var i = 0; i < other.topics.length; i++) { if (other.topics[i].id === tp.cross) { crossT = other.topics[i]; break; } }
    var bq = DATA().bridge.questions[tp.bridge];
    var worldName = world === 'matrix' ? t('common.matrixWorld') : t('common.realWorld');
    var otherName = world === 'matrix' ? t('common.realWorld') : t('common.matrixWorld');
    var html = '<div class="view"><section class="topic-view"><div class="wrap">';
    html += '<nav class="crumbs" aria-label="' + esc(t('tp.crumbAria')) + '"><a href="#/">' + esc(t('common.portal')) + '</a><span aria-hidden="true">/</span><a href="#/' + world + '">' + esc(worldName) + '</a><span aria-hidden="true">/</span><span>' + tp.n + ' · ' + esc(tp.title) + '</span></nav>';
    html += '<header class="topic-head">'
      + '<span class="kicker">' + esc(d.meta.name) + ' · ' + esc(t('tp.section')) + ' ' + tp.n + '</span>'
      + '<h1 class="display topic-title">' + esc(tp.title) + '</h1>'
      + '<span class="topic-tag">' + esc(tp.tag) + '</span>'
      + '<p class="lead topic-lead">' + esc(tp.lead) + '</p>'
      + '</header>';
    html += '<div class="topic-grid2"><div class="topic-body">';
    html += tp.body.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    html += '<h2 class="topic-h">' + esc(t('tp.keys')) + '</h2><ul class="keys">' + tp.keys.map(function (k, k2) {
      return '<li><span>0' + (k2 + 1) + '</span><div><b>' + esc(k[0]) + '</b>' + esc(k[1]) + '</div></li>';
    }).join('') + '</ul>';
    html += '</div><aside class="topic-side">';
    html += '<div class="side-card"><span class="sc-label">' + esc(t('tp.signals')) + '</span>' + tp.stats.map(function (s) {
      return '<div class="stat-row"><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></div>';
    }).join('') + '</div>';
    html += '<div class="side-card q-card"><span class="sc-label mut">' + esc(t('tp.carry')) + '</span><p class="q-text">' + esc(tp.question) + '</p></div>';
    if (crossT) {
      html += '<a class="side-card cross-card" href="#/' + other.meta.id + '/' + crossT.id + '"><span class="sc-label">' + esc(t('tp.sameQ')) + esc(otherName) + '</span><b>' + esc(crossT.title) + '</b><span class="cc-go">' + esc(t('tp.openIn')) + esc(otherName) + ' ' + ARROW + '</span></a>';
    }
    if (bq) {
      html += '<a class="side-card cross-card" href="#/bridge?q=' + tp.bridge + '"><span class="sc-label">' + esc(t('tp.onBridge')) + '</span><b>' + esc(bq.q) + '</b><span class="cc-go">' + esc(t('tp.seeBoth')) + ' ' + ARROW + '</span></a>';
    }
    html += '</aside></div>';
    html += '<nav class="topic-pager" aria-label="' + esc(t('tp.moreAria')) + esc(worldName) + '">'
      + '<a class="pager-link" href="#/' + world + '/' + prev.id + '"><span>' + esc(t('common.prev')) + '</span><b>' + esc(prev.title) + '</b></a>'
      + '<a class="pager-link next" href="#/' + world + '/' + next.id + '"><span>' + esc(t('common.next')) + '</span><b>' + esc(next.title) + '</b></a>'
      + '</nav>';
    html += '</div></section></div>';
    html += footer();
    return html;
  }

  /* ------------------------------------------------------------------------
     Render
     ------------------------------------------------------------------------ */
  function render(route, keepScroll) {
    stopScene();

    var theme = route.world === 'about' ? 'bridge' : route.world;
    root.dataset.world = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) { meta.setAttribute('content', THEME_COLOR[theme] || '#020503'); }

    Array.prototype.forEach.call(document.querySelectorAll('.hdr-nav a'), function (a) {
      var on = a.getAttribute('data-nav') === route.world;
      a.classList.toggle('active', on);
      if (on) { a.setAttribute('aria-current', 'page'); } else { a.removeAttribute('aria-current'); }
    });

    var html = '';
    if (route.world === 'portal') {
      html = viewPortal();
      document.title = t('title.portal');
    } else if (route.world === 'matrix' || route.world === 'real') {
      var d = DATA()[route.world];
      if (route.topicId) {
        var tp = findTopic(route.world, route.topicId);
        html = viewTopic(route.world, tp);
        document.title = tp.title + ' — ' + tc(d.meta.name) + ' · MATRIX × REALITY';
      } else {
        html = viewWorld(route.world);
        document.title = tc(d.meta.name) + ' — ' + tc(d.meta.tag) + ' · MATRIX × REALITY';
      }
    } else if (route.world === 'bridge') {
      html = viewBridge();
      document.title = t('title.bridge');
    } else {
      html = viewAbout();
      document.title = t('title.about');
    }

    var keepY = keepScroll ? (window.pageYOffset || 0) : 0;
    app.innerHTML = html;
    if (keepScroll) {
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, keepY);
      root.style.scrollBehavior = '';
    } else {
      jumpTop();
    }
    initView(route);
    if (refreshChrome) { refreshChrome(); }
    try { app.focus({ preventScroll: true }); } catch (e) { /* older browsers */ }
  }

  /* ------------------------------------------------------------------------
     Language: static chrome strings + switching
     ------------------------------------------------------------------------ */
  function applyStatic() {
    root.lang = LANG;
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-aria]'), function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    Array.prototype.forEach.call(document.querySelectorAll('#langBtn [data-lang]'), function (el) {
      el.classList.toggle('on', el.getAttribute('data-lang') === LANG);
    });
    var sl = document.querySelector('#soundBtn .snd-label');
    if (sl) {
      sl.textContent = sndState === 'on' ? t('hdr.soundOn') : (sndState === 'none' ? t('hdr.noAudio') : t('hdr.soundOff'));
    }
    var menu = document.getElementById('mmenu');
    var mbtn = document.getElementById('menuBtn');
    if (menu && mbtn && menu.classList.contains('open')) {
      mbtn.setAttribute('aria-label', t('hdr.menuClose'));
    }
  }

  function setLang(lang) {
    lang = lang === 'en' ? 'en' : 'ne';
    if (lang === LANG) { return; }
    LANG = lang;
    try { localStorage.setItem('mxr.lang', lang); } catch (e) { /* ignore */ }
    LIB = null;
    applyStatic();
    var r = parseRoute();
    if (r) { render(r, true); }
  }

  function initView(route) {
    switch (route.world) {
      case 'portal':
        initCoreScene();
        break;
      case 'matrix':
        if (route.topicId) { break; }
        initOrbScene('brain');
        initChat();
        initPredictor();
        initTimeline();
        break;
      case 'real':
        if (route.topicId) { break; }
        initScene2D();
        initScale();
        initPhilosophers();
        initQlib();
        initWeather();
        initDaily();
        break;
      case 'bridge':
        initOrbScene('bridge');
        initBridge(route.query);
        break;
      case 'about':
        initLibrary();
        break;
    }
  }

  /* ------------------------------------------------------------------------
     Three.js scenes
     ------------------------------------------------------------------------ */
  function sizeOf(canvas) {
    return { w: canvas.clientWidth || 400, h: canvas.clientHeight || 400 };
  }

  function makeRenderer(canvas) {
    if (!window.THREE) { return null; }
    try {
      var r = new window.THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
      r.setClearColor(0x000000, 0);
      return r;
    } catch (e) {
      return null;
    }
  }

  function stopScene() {
    if (activeScene) {
      try { activeScene(); } catch (e) { /* ignore */ }
      activeScene = null;
    }
  }

  /* Generic loop + resize + cleanup. tick(t) mutates the scene; renderer draws. */
  function driveScene(renderer, canvas, scene, camera, tick, hooks) {
    var raf = 0, running = true, t0 = performance.now() - 600;

    function frame(now) {
      if (!running) { return; }
      raf = requestAnimationFrame(frame);
      tick((now - t0) / 1000);
      renderer.render(scene, camera);
    }

    function onResize() {
      var s = sizeOf(canvas);
      if (!s.w || !s.h) { return; }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(s.w, s.h, false);
      camera.aspect = s.w / s.h;
      camera.updateProjectionMatrix();
      if (REDUCED) { tick(0.6); renderer.render(scene, camera); }
    }

    window.addEventListener('resize', onResize);
    onResize();

    if (REDUCED) {
      tick(0.6);
      renderer.render(scene, camera);
    } else {
      raf = requestAnimationFrame(frame);
    }

    return function stop() {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      if (hooks && hooks.stop) { hooks.stop(); }
      scene.traverse(function (o) {
        if (o.geometry && o.geometry.dispose) { o.geometry.dispose(); }
        if (o.material) {
          (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { if (m.dispose) { m.dispose(); } });
        }
      });
      renderer.dispose();
      try { if (renderer.forceContextLoss) { renderer.forceContextLoss(); } } catch (e) { /* ignore */ }
    };
  }

  /* Pointer parallax (tx / ty are shared with the tick closures) */
  function parallax(hooks, tx, ty, canvas, drag) {
    function onMove(e) {
      if (drag && drag.on) {
        drag.ty += (e.clientX - drag.x) * 0.008;
        drag.tx += (e.clientY - drag.y) * 0.006;
        drag.x = e.clientX; drag.y = e.clientY;
        tx.v = drag.tx; ty.v = drag.ty;
        return;
      }
      tx.v = (e.clientY / window.innerHeight - 0.5) * 0.36;
      ty.v = (e.clientX / window.innerWidth - 0.5) * 0.55;
    }
    function onDown(e) {
      drag.on = true; drag.x = e.clientX; drag.y = e.clientY;
      drag.tx = tx.v; drag.ty = ty.v;
    }
    function onUp() { drag.on = false; }
    window.addEventListener('pointermove', onMove);
    if (drag) {
      canvas.addEventListener('pointerdown', onDown);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }
    hooks.stop = function () {
      window.removeEventListener('pointermove', onMove);
      if (drag) {
        canvas.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      }
    };
  }

  /* --- Portal: energy sphere with wireframe shells, rings and particles --- */
  function initCoreScene() {
    var canvas = document.getElementById('coreCanvas');
    if (!canvas) { return; }
    var renderer = makeRenderer(canvas);
    if (!renderer) { root.classList.add('no-webgl'); return; }
    var THREE = window.THREE;
    var s = sizeOf(canvas);
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, s.w / s.h, 0.1, 100);
    camera.position.set(0, 0, 7.2);
    var pivot = new THREE.Group(); scene.add(pivot);
    var spin = new THREE.Group(); pivot.add(spin);

    var coreMat = new THREE.MeshBasicMaterial({ color: 0x3dffa2, transparent: true, opacity: 0.95 });
    var core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 2), coreMat);
    var haloMat = new THREE.MeshBasicMaterial({ color: 0x7dffc8, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false });
    var halo = new THREE.Mesh(new THREE.SphereGeometry(0.98, 24, 24), haloMat);
    var shell1 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.75, 1), new THREE.MeshBasicMaterial({ color: 0x3dffa2, wireframe: true, transparent: true, opacity: 0.32 }));
    var shell2 = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 0), new THREE.MeshBasicMaterial({ color: 0x4de8ff, wireframe: true, transparent: true, opacity: 0.16 }));
    spin.add(core, halo, shell1, shell2);

    var rings = [];
    [[2.05, 0x3dffa2, 0.5, 1.2, 0.3], [2.38, 0x4de8ff, 0.42, -1.0, 0.5], [2.65, 0xf0b563, 0.28, 0.55, -0.4]].forEach(function (c) {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(c[0], 0.008, 6, 150), new THREE.MeshBasicMaterial({ color: c[1], transparent: true, opacity: c[2] }));
      ring.rotation.x = c[3]; ring.rotation.y = c[4];
      spin.add(ring); rings.push(ring);
    });

    var COUNT = 900;
    var pos = new Float32Array(COUNT * 3);
    for (var i = 0; i < COUNT; i++) {
      var r = 1.95 + Math.random() * 0.8;
      var th = Math.random() * Math.PI * 2;
      var ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph) * 0.85;
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var points = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0x9dffd0, size: 0.04, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    spin.add(points);

    var tx = { v: 0 }, ty = { v: 0 }, hooks = {};
    parallax(hooks, tx, ty, canvas, null);

    activeScene = driveScene(renderer, canvas, scene, camera, function (t) {
      spin.rotation.y += 0.0024;
      shell1.rotation.x += 0.0018; shell1.rotation.y -= 0.0013;
      shell2.rotation.y += 0.0021; shell2.rotation.z += 0.0011;
      for (var k = 0; k < rings.length; k++) {
        var dir = k % 2 ? -1 : 1;
        rings[k].rotation.x += 0.0032 * dir * (1 + k * 0.25);
        rings[k].rotation.y += 0.0022 * dir;
      }
      var pulse = 1 + Math.sin(t * 2.1) * 0.07;
      core.scale.setScalar(pulse);
      core.rotation.y += 0.006; core.rotation.x += 0.003;
      halo.scale.setScalar(1 + Math.sin(t * 2.1 + 0.7) * 0.1);
      haloMat.opacity = 0.12 + 0.05 * Math.sin(t * 2.1);
      points.rotation.y -= 0.0009;
      pivot.rotation.x += (tx.v - pivot.rotation.x) * 0.05;
      pivot.rotation.y += (ty.v - pivot.rotation.y) * 0.05;
    }, hooks);
  }

  /* --- Matrix: digital brain orb (chaotic point cloud + links + pulsing core) --- */
  function buildBrain(THREE, spin) {
    var N = 560;
    var base = new Float32Array(N * 3);
    var pts = [];
    var golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2;
      var rad = Math.sqrt(Math.max(0, 1 - y * y));
      var th = golden * i;
      var x = Math.cos(th) * rad, z = Math.sin(th) * rad;
      var groove = 1 - 0.26 * Math.exp(-(x * x) / 0.02);
      var jitter = 0.9 + 0.2 * Math.abs(Math.sin(i * 12.9898) * Math.cos(i * 78.233));
      var r = 1.5 * jitter;
      var px = x * r * 1.18, py = y * r * 0.95, pz = z * r * groove * 1.05;
      base[i * 3] = px; base[i * 3 + 1] = py; base[i * 3 + 2] = pz;
      pts.push(new THREE.Vector3(px, py, pz));
    }
    var pos = new Float32Array(base);
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var points = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x5cffb6, size: 0.048, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));

    var segs = [];
    var seen = {};
    for (i = 0; i < N; i++) {
      var b1 = -1, b2 = -1, d1 = 1e9, d2 = 1e9;
      for (var j = 0; j < N; j++) {
        if (j === i) { continue; }
        var dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y, dz = pts[i].z - pts[j].z;
        var d = dx * dx + dy * dy + dz * dz;
        if (d < d1) { d2 = d1; b2 = b1; d1 = d; b1 = j; }
        else if (d < d2) { d2 = d; b2 = j; }
      }
      var near = [b1, b2];
      for (var q = 0; q < 2; q++) {
        var k = near[q];
        if (k < 0) { continue; }
        var a = Math.min(i, k), b = Math.max(i, k);
        var key = a + '_' + b;
        if (seen[key]) { continue; }
        seen[key] = 1;
        segs.push(pts[a].x, pts[a].y, pts[a].z, pts[b].x, pts[b].y, pts[b].z);
      }
    }
    var lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(segs), 3));
    var lines = new THREE.LineSegments(lGeo, new THREE.LineBasicMaterial({ color: 0x3dffa2, transparent: true, opacity: 0.17 }));

    var core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), new THREE.MeshBasicMaterial({ color: 0xb6ff4d, wireframe: true, transparent: true, opacity: 0.9 }));
    var coreFill = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), new THREE.MeshBasicMaterial({ color: 0xd9ffe9, transparent: true, opacity: 0.9 }));
    spin.add(lines, points, core, coreFill);
    return { N: N, base: base, pos: pos, geo: geo, points: points, core: core, coreFill: coreFill };
  }

  /* --- Bridge: two orbiting cores joined by a gradient arc --- */
  function buildBridge(THREE, spin) {
    var purple = 0xb07cff, cyan = 0x4de8ff, gold = 0xffc86b;
    function core(color, fillColor, x) {
      var c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 1), new THREE.MeshBasicMaterial({ color: color, wireframe: true, transparent: true, opacity: 0.9 }));
      c.position.x = x;
      var f = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 16), new THREE.MeshBasicMaterial({ color: fillColor, transparent: true, opacity: 0.92 }));
      f.position.x = x;
      spin.add(c, f);
      return { c: c, f: f };
    }
    var L = core(purple, 0xe6d4ff, -0.74);
    var R = core(cyan, 0xd4fbff, 0.74);

    function ring(radius, tube, color, opacity, rx, ry) {
      var m = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 160), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: opacity }));
      m.rotation.x = rx; m.rotation.y = ry;
      spin.add(m);
      return m;
    }
    var ring1 = ring(1.28, 0.012, purple, 0.55, 1.15, 0.25);
    var ring2 = ring(1.58, 0.008, cyan, 0.45, -1.05, -0.35);
    var ring3 = ring(1.9, 0.006, gold, 0.3, 0.4, 0.9);

    var curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.74, 0, 0), new THREE.Vector3(0, 0.82, 0.2), new THREE.Vector3(0.74, 0, 0));
    var cPts = curve.getPoints(48);
    var cPos = new Float32Array(cPts.length * 3), cCol = new Float32Array(cPts.length * 3);
    var cA = new THREE.Color(purple), cB = new THREE.Color(cyan);
    cPts.forEach(function (p, i) {
      cPos[i * 3] = p.x; cPos[i * 3 + 1] = p.y; cPos[i * 3 + 2] = p.z;
      var cc = cA.clone().lerp(cB, i / (cPts.length - 1));
      cCol[i * 3] = cc.r; cCol[i * 3 + 1] = cc.g; cCol[i * 3 + 2] = cc.b;
    });
    var cGeo = new THREE.BufferGeometry();
    cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
    cGeo.setAttribute('color', new THREE.BufferAttribute(cCol, 3));
    var arc = new THREE.Line(cGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.9 }));
    spin.add(arc);

    var P = 520, pPos = new Float32Array(P * 3);
    for (var i = 0; i < P; i++) {
      var rr = 0.95 + Math.random() * 1.05;
      var th = Math.random() * Math.PI * 2;
      var yy = (Math.random() - 0.5) * 1.7;
      var rr2 = Math.sqrt(Math.max(0, rr * rr - yy * yy * 0.5));
      pPos[i * 3] = Math.cos(th) * rr2; pPos[i * 3 + 1] = yy; pPos[i * 3 + 2] = Math.sin(th) * rr2;
    }
    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    var particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xd9ccff, size: 0.038, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
    spin.add(particles);

    return { L: L, R: R, ring1: ring1, ring2: ring2, ring3: ring3, particles: particles };
  }

  function initOrbScene(kind) {
    var canvas = document.getElementById('orbCanvas');
    if (!canvas) { return; }
    var renderer = makeRenderer(canvas);
    if (!renderer) { root.classList.add('no-webgl'); return; }
    var THREE = window.THREE;
    var s = sizeOf(canvas);
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(44, s.w / s.h, 0.1, 100);
    camera.position.set(0, 0, kind === 'brain' ? 5.8 : 6.2);
    var pivot = new THREE.Group(); scene.add(pivot);
    var spin = new THREE.Group(); pivot.add(spin);
    var tx = { v: 0 }, ty = { v: 0 }, hooks = {};
    var drag = kind === 'brain' ? { on: false, x: 0, y: 0, tx: 0, ty: 0 } : null;
    parallax(hooks, tx, ty, canvas, drag);

    var tick;
    if (kind === 'brain') {
      var B = buildBrain(THREE, spin);
      tick = function (t) {
        spin.rotation.y += 0.0024;
        var p = 1 + Math.sin(t * 2.0) * 0.12;
        B.core.scale.setScalar(p);
        B.coreFill.scale.setScalar(1 + Math.sin(t * 2.0 + 0.6) * 0.16);
        B.core.rotation.x += 0.012; B.core.rotation.y += 0.016;
        for (var i = 0; i < B.N; i++) {
          var k = 1 + 0.028 * Math.sin(t * 2.2 + i * 0.37);
          B.pos[i * 3] = B.base[i * 3] * k;
          B.pos[i * 3 + 1] = B.base[i * 3 + 1] * k;
          B.pos[i * 3 + 2] = B.base[i * 3 + 2] * k;
        }
        B.geo.attributes.position.needsUpdate = true;
        pivot.rotation.x += (tx.v - pivot.rotation.x) * 0.05;
        pivot.rotation.y += (ty.v - pivot.rotation.y) * 0.05;
      };
    } else {
      var G = buildBridge(THREE, spin);
      tick = function (t) {
        spin.rotation.y += 0.003;
        G.ring1.rotation.x += 0.003; G.ring1.rotation.y += 0.0015;
        G.ring2.rotation.x -= 0.0024; G.ring2.rotation.y += 0.0018;
        G.ring3.rotation.x += 0.0015; G.ring3.rotation.z += 0.002;
        G.L.c.rotation.y += 0.012; G.L.c.rotation.x += 0.007;
        G.R.c.rotation.y -= 0.014; G.R.c.rotation.x -= 0.006;
        var a = 1 + Math.sin(t * 1.9) * 0.12;
        var b = 1 + Math.sin(t * 1.9 + Math.PI) * 0.12;
        G.L.c.scale.setScalar(a); G.L.f.scale.setScalar(a);
        G.R.c.scale.setScalar(b); G.R.f.scale.setScalar(b);
        G.particles.rotation.y -= 0.0014;
        pivot.rotation.x += (tx.v - pivot.rotation.x) * 0.05;
        pivot.rotation.y += (ty.v - pivot.rotation.y) * 0.05;
      };
    }
    activeScene = driveScene(renderer, canvas, scene, camera, tick, hooks);
  }

  /* --- Real World: painted dawn landscape on a 2D canvas --- */
  function initScene2D() {
    var canvas = document.getElementById('sceneCanvas');
    if (!canvas) { return; }
    var ctx = canvas.getContext('2d');
    if (!ctx) { return; }

    function ridge(w, baseY, amp, f1, f2, phase) {
      ctx.beginPath();
      ctx.moveTo(0, baseY + Math.sin(phase) * amp * 0.5);
      for (var x = 0; x <= w; x += 4) {
        var u = x / w;
        var y = baseY
          - amp * (0.55 * Math.sin(u * f1 * Math.PI * 2 + phase)
            + 0.3 * Math.sin(u * f2 * Math.PI * 2 + phase * 2.1)
            + 0.15 * Math.sin(u * f1 * 2.7 * Math.PI * 2 + phase * 0.6));
        ctx.lineTo(x, y);
      }
    }

    function paint() {
      var w = canvas.clientWidth || 560, h = canvas.clientHeight || 430;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      var hz = h * 0.60;             /* horizon */
      var lakeTop = h * 0.725;       /* far shore of the lake */
      var sunX = w * 0.67, sunY = hz - h * 0.045;

      /* sky */
      var sky = ctx.createLinearGradient(0, 0, 0, hz);
      sky.addColorStop(0, '#152f5c');
      sky.addColorStop(0.34, '#3c5f9a');
      sky.addColorStop(0.62, '#8f8fa9');
      sky.addColorStop(0.82, '#e9b37c');
      sky.addColorStop(1, '#f8ddae');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, hz + 1);

      /* stars high in the sky */
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (var s = 0; s < 34; s++) {
        var sx = ((s * 197.3) % 1) * w, sy = ((s * 83.7) % 1) * hz * 0.5;
        ctx.globalAlpha = 0.15 + 0.5 * ((s * 37) % 10) / 10;
        ctx.fillRect(sx, sy, 1.4, 1.4);
      }
      ctx.globalAlpha = 1;

      /* sun glow + disc */
      var glow = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, h * 0.52);
      glow.addColorStop(0, 'rgba(255,244,214,0.95)');
      glow.addColorStop(0.14, 'rgba(248,205,140,0.72)');
      glow.addColorStop(0.4, 'rgba(240,170,110,0.28)');
      glow.addColorStop(1, 'rgba(240,170,110,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, hz + 2);
      ctx.beginPath();
      ctx.arc(sunX, sunY, h * 0.058, 0, Math.PI * 2);
      ctx.fillStyle = '#fff7e4';
      ctx.fill();

      /* soft clouds */
      function cloud(cx, cy, cw, ch, alpha, color) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(cx, cy, cw, ch, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + cw * 0.55, cy + ch * 0.3, cw * 0.7, ch * 0.75, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - cw * 0.6, cy + ch * 0.35, cw * 0.62, ch * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      cloud(w * 0.2, hz * 0.3, w * 0.13, h * 0.022, 0.32, '#7d8fb8');
      cloud(w * 0.42, hz * 0.46, w * 0.1, h * 0.016, 0.28, '#c9a9a2');
      cloud(w * 0.86, hz * 0.24, w * 0.12, h * 0.02, 0.26, '#6d82ae');
      cloud(w * 0.1, hz * 0.6, w * 0.14, h * 0.014, 0.34, '#f3c9a0');
      cloud(w * 0.4, hz * 0.67, w * 0.15, h * 0.011, 0.3, '#f6d3a6');

      /* base fill below the horizon so nothing can ever show through */
      var under = ctx.createLinearGradient(0, hz, 0, lakeTop + 2);
      under.addColorStop(0, '#456a9f');
      under.addColorStop(1, '#22416c');
      ctx.fillStyle = under;
      ctx.fillRect(0, hz, w, h - hz + 1);

      /* distant mountain layers */
      ridge(w, hz - h * 0.005, h * 0.075, 1.1, 2.3, 0.4);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
      ctx.fillStyle = 'rgba(96,118,160,0.9)'; ctx.fill();

      ridge(w, hz + h * 0.02, h * 0.1, 0.8, 1.9, 2.2);
      ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
      ctx.fillStyle = '#3a5f93'; ctx.fill();

      /* mist between ridges */
      var mist = ctx.createLinearGradient(0, hz - h * 0.02, 0, hz + h * 0.06);
      mist.addColorStop(0, 'rgba(255,228,190,0)');
      mist.addColorStop(0.5, 'rgba(255,228,190,0.22)');
      mist.addColorStop(1, 'rgba(255,228,190,0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, hz - h * 0.02, w, h * 0.08);

      ridge(w, hz + h * 0.075, h * 0.085, 0.62, 1.5, 4.1);
      ctx.lineTo(w, lakeTop + 2); ctx.lineTo(0, lakeTop + 2); ctx.closePath();
      ctx.fillStyle = '#21406b'; ctx.fill();

      /* lake */
      var lake = ctx.createLinearGradient(0, lakeTop, 0, h);
      lake.addColorStop(0, '#3c5c8c');
      lake.addColorStop(0.35, '#25436f');
      lake.addColorStop(1, '#0d1d36');
      ctx.fillStyle = lake;
      ctx.fillRect(0, lakeTop, w, h - lakeTop);

      /* sun reflection */
      ctx.save();
      ctx.beginPath(); ctx.rect(0, lakeTop, w, h - lakeTop); ctx.clip();
      for (var r = 0; r < 44; r++) {
        var t = r / 43;
        var ry = lakeTop + 3 + t * (h - lakeTop) * 0.88;
        var rw = h * (0.026 + t * 0.2) * (0.45 + 0.55 * Math.abs(Math.sin(r * 1.31 + 0.4)));
        ctx.globalAlpha = 0.5 * (1 - t * 0.74) * (0.68 + 0.32 * Math.abs(Math.cos(r * 2.1)));
        ctx.fillStyle = r % 4 === 0 ? '#ffeccb' : '#f4c284';
        ctx.beginPath();
        ctx.ellipse(sunX + Math.sin(r * 1.9 + 0.5) * w * 0.022 * t, ry, rw, 1.1 + t * 2.7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      /* soft light band on the water */
      var band = ctx.createLinearGradient(sunX - w * 0.26, 0, sunX + w * 0.26, 0);
      band.addColorStop(0, 'rgba(248,205,140,0)');
      band.addColorStop(0.5, 'rgba(248,205,140,0.26)');
      band.addColorStop(1, 'rgba(248,205,140,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = band;
      ctx.fillRect(sunX - w * 0.26, lakeTop, w * 0.52, h - lakeTop);
      ctx.restore();

      /* foreground hills, left and right */
      ctx.beginPath();
      ctx.moveTo(0, h * 0.8);
      ctx.bezierCurveTo(w * 0.16, h * 0.78, w * 0.3, h * 0.86, w * 0.46, h);
      ctx.lineTo(0, h); ctx.closePath();
      ctx.fillStyle = '#122238'; ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w, h * 0.84);
      ctx.bezierCurveTo(w * 0.86, h * 0.82, w * 0.74, h * 0.9, w * 0.66, h);
      ctx.lineTo(w, h); ctx.closePath();
      ctx.fillStyle = '#0f1c30'; ctx.fill();

      /* pine silhouettes on the left hill */
      function pine(x, baseY, ht) {
        ctx.beginPath();
        ctx.moveTo(x, baseY - ht);
        ctx.lineTo(x + ht * 0.28, baseY - ht * 0.42);
        ctx.lineTo(x + ht * 0.14, baseY - ht * 0.42);
        ctx.lineTo(x + ht * 0.36, baseY - ht * 0.12);
        ctx.lineTo(x + ht * 0.18, baseY - ht * 0.12);
        ctx.lineTo(x + ht * 0.44, baseY + ht * 0.14);
        ctx.lineTo(x - ht * 0.44, baseY + ht * 0.14);
        ctx.lineTo(x - ht * 0.18, baseY - ht * 0.12);
        ctx.lineTo(x - ht * 0.36, baseY - ht * 0.12);
        ctx.lineTo(x - ht * 0.14, baseY - ht * 0.42);
        ctx.lineTo(x - ht * 0.28, baseY - ht * 0.42);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#0c1828';
      pine(w * 0.07, h * 0.865, h * 0.2);
      pine(w * 0.135, h * 0.885, h * 0.14);
      pine(w * 0.03, h * 0.9, h * 0.12);
      pine(w * 0.93, h * 0.905, h * 0.17);
      pine(w * 0.975, h * 0.895, h * 0.12);

      /* birds */
      ctx.strokeStyle = 'rgba(20,32,52,0.75)';
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      [[0.3, 0.24, 7], [0.36, 0.2, 5], [0.42, 0.26, 6], [0.24, 0.3, 4]].forEach(function (b) {
        var bx = w * b[0], by = h * b[1], bw = b[2];
        ctx.beginPath();
        ctx.moveTo(bx - bw, by);
        ctx.quadraticCurveTo(bx - bw * 0.4, by - bw * 0.55, bx, by);
        ctx.quadraticCurveTo(bx + bw * 0.4, by - bw * 0.55, bx + bw, by);
        ctx.stroke();
      });
    }

    paint();
    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { if (document.body.contains(canvas)) { paint(); } }, 120);
    });
  }

  /* ------------------------------------------------------------------------
     Matrix lab modules
     ------------------------------------------------------------------------ */
  function initChat() {
    var log = document.getElementById('chatLog');
    var form = document.getElementById('chatForm');
    var input = document.getElementById('chatInput');
    var chips = document.getElementById('chatChips');
    if (!log || !form || !input) { return; }
    var d = DATA();
    log.innerHTML = '<div class="msg msg-ai">' + esc(d.chat.intro) + '</div>';

    function scroll() { log.scrollTop = log.scrollHeight; }
    function add(cls, text) {
      var el = document.createElement('div');
      el.className = 'msg ' + cls;
      el.textContent = text;
      log.appendChild(el);
      scroll();
      return el;
    }
    function answer(text) {
      /* keep Latin letters, digits and Devanagari (U+0900–U+097F) so Nepali prompts match */
      var norm = ' ' + text.toLowerCase().replace(/[^a-z0-9\u0900-\u097F\s]/g, ' ').replace(/\s+/g, ' ') + ' ';
      var best = null, bestScore = 0;
      d.chat.kb.forEach(function (item) {
        var sc = 0;
        item.k.forEach(function (k) { if (norm.indexOf(k) >= 0) { sc += k.length; } });
        if (sc > bestScore) { bestScore = sc; best = item; }
      });
      return best ? best.a : d.chat.fallback;
    }
    function ask(text) {
      text = String(text || '').trim();
      if (!text) { return; }
      add('msg-user', text);
      input.value = '';
      var typing = document.createElement('div');
      typing.className = 'msg msg-ai msg-typing';
      typing.innerHTML = '<i></i><i></i><i></i>';
      log.appendChild(typing);
      scroll();
      setTimeout(function () {
        if (!log.isConnected) { return; }
        if (typing.parentNode) { typing.parentNode.removeChild(typing); }
        add('msg-ai', answer(text));
      }, REDUCED ? 80 : 560);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); ask(input.value); });
    if (chips) {
      chips.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.chip') : null;
        if (b) { ask(b.textContent); }
      });
    }
  }

  function initPredictor() {
    var bitsEl = document.getElementById('predBits');
    var barsEl = document.getElementById('predBars');
    if (!bitsEl || !barsEl) { return; }
    var card = bitsEl.parentNode;
    var bits = '';

    function countCtx(ctx) {
      var c1 = 0, n = 0;
      for (var i = ctx.length; i < bits.length; i++) {
        if (bits.substr(i - ctx.length, ctx.length) === ctx) {
          n++;
          if (bits.charAt(i) === '1') { c1++; }
        }
      }
      return { c1: c1, n: n };
    }
    function predict() {
      if (bits.length >= 2) {
        var a = countCtx(bits.slice(-2));
        if (a.n >= 2) { return (a.c1 + 0.5) / (a.n + 1); }
      }
      if (bits.length >= 1) {
        var b = countCtx(bits.slice(-1));
        if (b.n >= 1) { return (b.c1 + 0.5) / (b.n + 1); }
      }
      return 0.5;
    }
    function render() {
      var p1 = predict(), p0 = 1 - p1;
      if (!bits) {
        bitsEl.innerHTML = '<span class="pred-empty">' + esc(t('lm.predEmpty')) + '</span>';
      } else {
        var tail = bits.slice(-48);
        bitsEl.innerHTML = tail.split('').map(function (ch, i) {
          return '<b' + (i === tail.length - 1 ? ' class="last"' : '') + '>' + ch + '</b>';
        }).join('');
      }
      var rows = [[t('lm.next0'), p0], [t('lm.next1'), p1]];
      barsEl.innerHTML = rows.map(function (r) {
        var pct = Math.round(r[1] * 100);
        return '<div class="pred-row"><span class="pred-k">' + esc(r[0]) + '</span><span class="pred-track"><i style="width:' + pct + '%"></i></span><b>' + pct + '%</b></div>';
      }).join('');
    }
    card.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-bit]') : null;
      if (b) {
        bits += b.getAttribute('data-bit');
        if (bits.length > 400) { bits = bits.slice(-200); }
        render();
        return;
      }
      if (e.target.closest && e.target.closest('#predReset')) { bits = ''; render(); }
    });
    render();
  }

  function initTimeline() {
    var track = document.getElementById('tlTrack');
    var detail = document.getElementById('tlDetail');
    if (!track || !detail) { return; }
    var d = DATA();
    track.innerHTML = d.timeline.map(function (item, i) {
      return '<button class="tl-year' + (i === 0 ? ' active' : '') + '" type="button" data-y="' + i + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' + esc(item.year) + '</button>';
    }).join('');
    function show(i) {
      var item = d.timeline[i];
      if (!item) { return; }
      detail.innerHTML = '<span class="tl-yr">' + esc(item.year) + ' ' + esc(t('lm.forecast')) + '</span><h3>' + esc(item.title) + '</h3><p>' + esc(item.text) + '</p>';
      Array.prototype.forEach.call(track.children, function (btn, k) {
        btn.classList.toggle('active', k === i);
        btn.setAttribute('aria-pressed', k === i ? 'true' : 'false');
      });
    }
    track.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.tl-year') : null;
      if (b) { show(+b.getAttribute('data-y')); }
    });
    show(0);
  }

  /* ------------------------------------------------------------------------
     Real World lab modules
     ------------------------------------------------------------------------ */
  function initScale() {
    var range = document.getElementById('scaleRange');
    var orb = document.getElementById('scaleOrb');
    var r1 = document.getElementById('scaleRing1');
    var r2 = document.getElementById('scaleRing2');
    var label = document.getElementById('scaleLabel');
    var size = document.getElementById('scaleSize');
    var desc = document.getElementById('scaleDesc');
    var pow = document.getElementById('scalePow');
    if (!range || !orb) { return; }
    var stops = DATA().scale, lo = stops[0].log, hi = stops[stops.length - 1].log;
    function show(i) {
      var s = stops[i];
      if (!s) { return; }
      var k = (s.log - lo) / (hi - lo);
      var o = Math.round(22 + k * 104), a = Math.round(76 + k * 64), b = Math.round(112 + k * 94);
      orb.style.width = o + 'px'; orb.style.height = o + 'px';
      if (r1) { r1.style.width = a + 'px'; r1.style.height = a + 'px'; }
      if (r2) { r2.style.width = b + 'px'; r2.style.height = b + 'px'; }
      if (label) { label.textContent = s.label; }
      if (size) { size.textContent = s.size; }
      if (desc) { desc.textContent = s.desc; }
      if (pow) { pow.innerHTML = '≈ 10<sup>' + (Math.round(s.log * 100) / 100) + '</sup> ' + esc(t('lr.metres')); }
      range.setAttribute('aria-valuetext', s.label + ', ' + s.size);
    }
    range.addEventListener('input', function () { show(+range.value); });
    show(+range.value || 0);
  }

  function initPhilosophers() {
    var grid = document.getElementById('philGrid');
    var detail = document.getElementById('philDetail');
    if (!grid || !detail) { return; }
    var d = DATA();
    function show(i) {
      var p = d.philosophers[i];
      if (!p) { return; }
      detail.innerHTML = '<span class="phil-name">' + esc(p.name) + ' · ' + esc(p.years) + '</span>'
        + '<p class="phil-quote">' + esc(p.quote) + '</p>'
        + '<p class="phil-idea">' + esc(p.idea) + '</p>'
        + '<p class="phil-ask">' + esc(p.ask) + '</p>';
      Array.prototype.forEach.call(grid.children, function (btn, k) {
        btn.classList.toggle('active', k === i);
        btn.setAttribute('aria-pressed', k === i ? 'true' : 'false');
      });
    }
    grid.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.phil-btn') : null;
      if (b) { show(+b.getAttribute('data-p')); }
    });
    show(0);
  }

  function initQlib() {
    var list = document.querySelector('.qlib-list');
    if (!list) { return; }
    list.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.qlib-q') : null;
      if (!b) { return; }
      var item = b.parentNode;
      var open = item.classList.toggle('open');
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  function initWeather() {
    var chips = document.getElementById('weatherChips');
    var detail = document.getElementById('weatherDetail');
    if (!chips || !detail) { return; }
    var d = DATA();
    function show(i) {
      var e = d.emotions[i];
      if (!e) { return; }
      detail.innerHTML = '<div class="wd-name">' + esc(e.name) + '</div>'
        + '<div class="wd-row"><span>' + esc(t('lr.signal')) + '</span><p>' + esc(e.signal) + '</p></div>'
        + '<div class="wd-row"><span>' + esc(t('lr.need')) + '</span><p>' + esc(e.need) + '</p></div>'
        + '<div class="wd-row try"><span>' + esc(t('lr.try')) + '</span><p>' + esc(e.practice) + '</p></div>';
      Array.prototype.forEach.call(chips.children, function (c, k) {
        c.classList.toggle('active', k === i);
        c.setAttribute('aria-pressed', k === i ? 'true' : 'false');
      });
    }
    chips.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.chip') : null;
      if (b) { show(+b.getAttribute('data-e')); }
    });
    show(0);
  }

  function initDaily() {
    var qEl = document.getElementById('dailyQ');
    var dateEl = document.getElementById('dailyDate');
    var note = document.getElementById('dailyNote');
    var status = document.getElementById('dailyStatus');
    var next = document.getElementById('dailyNext');
    if (!qEl || !note) { return; }
    var d = DATA();
    var now = new Date();
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    var iso = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    var dayOfYear = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 1)) / 86400000) + 1;
    var idx = dayOfYear % d.daily.length;
    var saveTimer = 0;
    if (dateEl) {
      try {
        dateEl.textContent = now.toLocaleDateString(LANG === 'ne' ? 'ne-NP' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      } catch (e) {
        dateEl.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      }
    }

    function key() { return 'mxr.daily.' + iso + '.' + idx; }
    function read() { try { return localStorage.getItem(key()); } catch (e) { return null; } }
    function write(v) { try { localStorage.setItem(key(), v); return true; } catch (e) { return false; } }
    function stamp() { var dd = new Date(); return pad(dd.getHours()) + ':' + pad(dd.getMinutes()); }
    function setStatus(txt, ok) {
      if (!status) { return; }
      status.textContent = txt;
      status.className = 'daily-status' + (ok ? ' ok' : '');
    }
    function load() {
      qEl.textContent = d.daily[idx];
      var v = read() || '';
      note.value = v;
      if (v.trim()) { setStatus(t('lr.stSaved'), true); }
      else { setStatus(t('lr.stEmpty')); }
    }
    function save() {
      var v = note.value;
      if (!v.trim()) { write(''); setStatus(t('lr.stEmpty')); return; }
      var ok = write(v);
      setStatus(ok ? t('lr.stOk') + stamp() : t('lr.stFail'), ok);
    }
    note.addEventListener('input', function () {
      clearTimeout(saveTimer);
      setStatus(t('lr.stSaving'), false);
      saveTimer = setTimeout(save, 450);
    });
    note.addEventListener('blur', function () { clearTimeout(saveTimer); save(); });
    if (next) {
      next.addEventListener('click', function () {
        clearTimeout(saveTimer);
        if (note.value.trim()) { save(); }
        idx = (idx + 1) % d.daily.length;
        load();
      });
    }
    load();
  }

  /* ------------------------------------------------------------------------
     Bridge + About modules
     ------------------------------------------------------------------------ */
  function initBridge(query) {
    var cards = document.querySelectorAll('.bq-card');
    if (!cards.length) { return; }
    Array.prototype.forEach.call(cards, function (card) {
      var head = card.querySelector('.bq-head');
      if (!head) { return; }
      head.addEventListener('click', function () {
        var open = card.classList.toggle('open');
        head.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    var m = /(?:^|&)q=(\d+)/.exec(query || '');
    if (m) {
      var card = cards[+m[1]];
      if (card) {
        card.classList.add('open');
        var head = card.querySelector('.bq-head');
        if (head) { head.setAttribute('aria-expanded', 'true'); }
        setTimeout(function () {
          if (!card.isConnected) { return; }
          try { card.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' }); } catch (e) { card.scrollIntoView(); }
        }, 90);
      }
    }
  }

  var LIB = null;
  function libIndex() {
    if (LIB) { return LIB; }
    var d = DATA();
    var out = [];
    ['matrix', 'real'].forEach(function (w) {
      var wd = d[w];
      wd.topics.forEach(function (tp) {
        out.push({
          w: w, title: tp.title, sub: tc(wd.meta.name) + ' · ' + tp.tag, href: '#/' + w + '/' + tp.id,
          hay: (tp.title + ' ' + tp.tag + ' ' + tp.blurb + ' ' + tp.lead + ' ' + tp.body.join(' ') + ' ' + tp.keys.map(function (k) { return k[0] + ' ' + k[1]; }).join(' ')).toLowerCase()
        });
      });
    });
    d.bridge.questions.forEach(function (q, i) {
      out.push({
        w: 'bridge', title: q.q, sub: t('lib.bridgeSub') + q.theme, href: '#/bridge?q=' + i,
        hay: (q.q + ' ' + q.theme + ' ' + q.matrix + ' ' + q.real + ' ' + q.synthesis).toLowerCase()
      });
    });
    d.philosophers.forEach(function (p) {
      out.push({
        w: 'real', title: p.name, sub: t('lib.philSub'), href: '#/real/philosophy',
        hay: (p.name + ' ' + t('lib.philHay') + ' ' + p.quote + ' ' + p.idea + ' ' + p.ask).toLowerCase()
      });
    });
    LIB = out;
    return out;
  }

  function initLibrary() {
    var input = document.getElementById('libInput');
    var results = document.getElementById('libResults');
    var count = document.getElementById('libCount');
    if (!input || !results) { return; }
    var all = libIndex();
    function render() {
      var q = input.value.trim().toLowerCase();
      var words = q.split(/\s+/).filter(Boolean);
      var list;
      if (!words.length) {
        list = all.slice();
      } else {
        list = all.filter(function (e) {
          return words.every(function (w) { return e.hay.indexOf(w) >= 0; });
        });
        /* no entry holds every word? fall back to entries holding the most words */
        if (!list.length && words.length > 1) {
          list = all.map(function (e) {
            var sc = 0;
            words.forEach(function (w) { if (e.hay.indexOf(w) >= 0) { sc++; } });
            return { e: e, sc: sc };
          }).filter(function (x) { return x.sc > 0; })
            .sort(function (a, b) { return b.sc - a.sc; })
            .map(function (x) { return x.e; });
        }
      }
      if (count) {
        count.textContent = q
          ? (list.length + (list.length === 1 ? t('lib.match') : t('lib.matches')))
          : (all.length + t('lib.entries'));
      }
      if (!list.length) {
        results.innerHTML = '<div class="lib-empty">' + esc(t('lib.emptyA')) + esc(q) + esc(t('lib.emptyB')) + '</div>';
        return;
      }
      results.innerHTML = list.map(function (e) {
        return '<a class="lib-item" href="' + e.href + '"><span class="lib-world" data-w="' + e.w + '"></span><span class="lib-text"><b>' + esc(e.title) + '</b><span>' + esc(e.sub) + '</span></span><span class="lib-go" aria-hidden="true">→</span></a>';
      }).join('');
    }
    input.addEventListener('input', render);
    render();
  }

  /* ------------------------------------------------------------------------
     Background Matrix rain
     ------------------------------------------------------------------------ */
  function initRain() {
    var canvas = document.getElementById('bgRain');
    if (!canvas) { return; }
    var ctx = canvas.getContext('2d');
    if (!ctx) { return; }
    var GLYPHS = 'アカサタナハマヤラワガザダバパイキシチニヒミリギジヂビピウクスツヌフムユルグズヅブプ0123456789ABCDEFXZ<>/{}[]=+*#%$';
    var FS = 14, cols = 0, drops = [], speeds = [], W = 0, H = 0;

    function staticFrame() {
      ctx.font = FS + 'px "JetBrains Mono", monospace';
      ctx.textBaseline = 'top';
      for (var k = 0; k < cols; k++) {
        var n = 4 + Math.floor(Math.random() * 10);
        var y0 = Math.random() * H;
        for (var j = 0; j < n; j++) {
          ctx.fillStyle = j === n - 1 ? 'rgba(214,255,233,0.9)' : 'rgba(61,255,162,' + (0.7 - j * 0.06).toFixed(2) + ')';
          ctx.fillText(GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length)), k * FS, y0 - j * FS);
        }
      }
    }

    function resize() {
      W = window.innerWidth; H = window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(W * dpr));
      canvas.height = Math.max(1, Math.floor(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.max(1, Math.ceil(W / FS));
      drops = []; speeds = [];
      for (var i = 0; i < cols; i++) {
        drops.push(Math.random() * (H / FS));
        speeds.push(0.55 + Math.random() * 0.85);
      }
      ctx.fillStyle = '#020503';
      ctx.fillRect(0, 0, W, H);
      if (REDUCED) { staticFrame(); }
    }

    function step() {
      ctx.fillStyle = 'rgba(2,5,3,0.16)';
      ctx.fillRect(0, 0, W, H);
      ctx.font = FS + 'px "JetBrains Mono", monospace';
      ctx.textBaseline = 'top';
      for (var i = 0; i < cols; i++) {
        var x = i * FS;
        var y = drops[i] * FS;
        var ch = GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
        ctx.fillStyle = 'rgba(61,255,162,0.72)';
        ctx.fillText(ch, x, y);
        ctx.fillStyle = 'rgba(214,255,233,0.95)';
        ctx.fillText(ch, x, y);
        if (Math.random() < 0.3 && y - FS * 2 > 0) {
          ctx.fillStyle = 'rgba(61,255,162,0.28)';
          ctx.fillText(GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length)), x, y - FS * 2);
        }
        drops[i] += speeds[i];
        if (y > H && Math.random() > 0.975) { drops[i] = 0; }
      }
    }

    var last = 0, rt = 0;
    function frame(now) {
      requestAnimationFrame(frame);
      if (now - last < 33) { return; }
      last = now;
      var w = root.dataset.world;
      if (w !== 'portal' && w !== 'matrix') { return; }
      step();
    }

    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(resize, 140);
    });
    resize();
    if (!REDUCED) { requestAnimationFrame(frame); }
  }

  /* ------------------------------------------------------------------------
     Ambient sound (WebAudio, synthesised — no files)
     ------------------------------------------------------------------------ */
  function initSound() {
    var btn = document.getElementById('soundBtn');
    if (!btn) { return; }
    var label = btn.querySelector('.snd-label');
    var ctx = null, master = null, on = false;

    function build() {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { return false; }
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);

        var filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 420;
        filter.Q.value = 0.7;
        filter.connect(master);

        var voices = [[55, 'sine', 0.5, -6], [55.4, 'sine', 0.34, 7], [82.41, 'sine', 0.18, 0], [110, 'triangle', 0.07, 4]];
        voices.forEach(function (v) {
          var o = ctx.createOscillator();
          o.type = v[1];
          o.frequency.value = v[0];
          o.detune.value = v[3];
          var g = ctx.createGain();
          g.gain.value = v[2];
          o.connect(g);
          g.connect(filter);
          o.start();
        });

        var sh1 = ctx.createOscillator(); sh1.type = 'sine'; sh1.frequency.value = 440;
        var sh2 = ctx.createOscillator(); sh2.type = 'sine'; sh2.frequency.value = 660;
        var shG = ctx.createGain(); shG.gain.value = 0.011;
        var trem = ctx.createOscillator(); trem.type = 'sine'; trem.frequency.value = 0.11;
        var tremG = ctx.createGain(); tremG.gain.value = 0.011;
        trem.connect(tremG); tremG.connect(shG.gain); trem.start();
        sh1.connect(shG); sh2.connect(shG); shG.connect(master); sh1.start(); sh2.start();

        var lfo = ctx.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 0.05;
        var lfoG = ctx.createGain(); lfoG.gain.value = 170;
        lfo.connect(lfoG); lfoG.connect(filter.frequency); lfo.start();
        return true;
      } catch (e) {
        ctx = null; master = null;
        return false;
      }
    }

    btn.addEventListener('click', function () {
      if (!ctx && !build()) {
        sndState = 'none';
        if (label) { label.textContent = t('hdr.noAudio'); }
        return;
      }
      on = !on;
      try {
        if (on) {
          if (ctx.resume) { ctx.resume(); }
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setTargetAtTime(0.4, ctx.currentTime, 0.6);
        } else {
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
        }
      } catch (e) { /* ignore */ }
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      sndState = on ? 'on' : 'off';
      if (label) { label.textContent = t(on ? 'hdr.soundOn' : 'hdr.soundOff'); }
    });
  }

  /* ------------------------------------------------------------------------
     Chrome: header state, progress, mobile menu, skip link, sound
     ------------------------------------------------------------------------ */
  function initChrome() {
    var hdr = document.getElementById('hdr');
    var prog = document.getElementById('scrollProgress');
    warpEl = document.getElementById('warp');
    var ticking = false;

    function update() {
      var y = window.pageYOffset || root.scrollTop || 0;
      if (hdr) { hdr.classList.toggle('scrolled', y > 24); }
      if (prog) {
        var max = Math.max(1, root.scrollHeight - window.innerHeight);
        prog.style.width = Math.min(100, Math.max(0, (y / max) * 100)) + '%';
      }
    }
    refreshChrome = update;
    function onScroll() {
      if (ticking) { return; }
      ticking = true;
      requestAnimationFrame(function () { ticking = false; update(); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    var btn = document.getElementById('menuBtn');
    var menu = document.getElementById('mmenu');
    function setMenu(open) {
      if (!btn || !menu) { return; }
      menu.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? t('hdr.menuClose') : t('hdr.menuOpen'));
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.style.overflow = open ? 'hidden' : '';
    }
    if (btn && menu) {
      btn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
      menu.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('a')) { setMenu(false); }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); }
      });
      window.addEventListener('resize', function () {
        if (window.innerWidth > 1020 && menu.classList.contains('open')) { setMenu(false); }
      });
    }

    var skip = document.querySelector('.skip-link');
    if (skip) {
      skip.addEventListener('click', function (e) {
        e.preventDefault();
        try { app.focus(); } catch (err) { /* ignore */ }
      });
    }

    if (app) {
      app.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-scroll]') : null;
        if (!b) { return; }
        var el = document.querySelector(b.getAttribute('data-scroll'));
        if (el) {
          try { el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' }); }
          catch (err) { el.scrollIntoView(); }
        }
      });
    }

    var langBtn = document.getElementById('langBtn');
    if (langBtn) {
      langBtn.addEventListener('click', function (e) {
        var s = e.target.closest ? e.target.closest('[data-lang]') : null;
        setLang(s ? s.getAttribute('data-lang') : (LANG === 'ne' ? 'en' : 'ne'));
      });
    }

    initSound();
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  applyStatic();
  initRain();
  initChrome();
  window.addEventListener('hashchange', onRouteChange);
  onRouteChange();
})();
