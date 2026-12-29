/* ==========================================================================
   YAKDAM — Research OS
   Application shell, state, views, and interactions. No frameworks, no build.
   ========================================================================== */

(function () {
  'use strict';

  var F = window.YakdamFormat;
  var STORAGE_KEY = 'yakdam.research.os.v1';
  var SCHEMA_VERSION = 1;
  var HOUR = 3600000;
  var DAY = 86400000;
  var IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
  var MOD_KEY = IS_MAC ? '\u2318' : 'Ctrl';

  var VIEW_META = {
    overview: { label: 'Overview', icon: 'overview', keywords: 'dashboard home stats pulse' },
    sources: { label: 'Sources', icon: 'library', keywords: 'library evidence references papers reports' },
    notes: { label: 'Notes', icon: 'note', keywords: 'field notes observations ideas' },
    synthesis: { label: 'Synthesis', icon: 'sparkles', keywords: 'brief draft write synthesis argument' },
    citations: { label: 'Citation Studio', icon: 'quote', keywords: 'cite references bibliography apa mla chicago bibtex' }
  };

  var TYPE_META = {
    Journal: { icon: 'fileText' },
    Book: { icon: 'book' },
    Report: { icon: 'chart' },
    Web: { icon: 'globe' },
    Interview: { icon: 'mic' },
    Dataset: { icon: 'database' }
  };

  var STATUSES = ['Unread', 'Reading', 'Synthesized'];
  var PROJECT_COLORS = ['#D7FF52', '#FF7A5C', '#7C88FF', '#35C4AD', '#F0B53A', '#F27BC5'];

  var STYLE_NOTES = {
    apa: {
      title: 'APA 7 \u00B7 Reference list',
      example: 'Author, A. A., & Author, B. B. (Year). Title of article. Journal Name, vol(issue), pages. https://doi.org/\u2026',
      rules: [
        'Use sentence case for article and book titles.',
        'List up to 20 authors before using an ellipsis.',
        'Present DOIs as plain https://doi.org/ links.'
      ]
    },
    mla: {
      title: 'MLA 9 \u00B7 Works cited',
      example: 'Author, A. A., and B. B. Author. "Title of Article." Journal Name, vol. 45, no. 3, 2024, pp. 210\u2013232.',
      rules: [
        'Put article titles in quotation marks; italicise containers.',
        'Include volume, issue, year, and page range when available.',
        'Use the shortest URL that still resolves.'
      ]
    },
    chicago: {
      title: 'Chicago 17 \u00B7 Bibliography',
      example: 'Author, A. A., and B. B. Author. "Title of Article." Journal Name 45, no. 3 (2024): 210\u2013232.',
      rules: [
        'Invert only the first author\u2019s name.',
        'Journal volume and issue precede the year in parentheses.',
        'Use en dashes for page ranges.'
      ]
    }
  };

  /* ---------- icons ---------- */

  var ICONS = {
    overview: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
    library: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    note: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/><path d="M5 3v4M3 5h4M19 17v4M17 19h4"/>',
    quote: '<path d="M9.5 10.5H5.8A1.8 1.8 0 0 1 4 8.7V6.8A1.8 1.8 0 0 1 5.8 5h2.4a1.8 1.8 0 0 1 1.8 1.8v5.4c0 3.6-1.7 5.7-4.5 6.6"/><path d="M20 10.5h-3.7a1.8 1.8 0 0 1-1.8-1.8V6.8A1.8 1.8 0 0 1 16.3 5h2.4a1.8 1.8 0 0 1 1.8 1.8v5.4c0 3.6-1.7 5.7-4.5 6.6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="m5 12.5 4.2 4.2L19 7"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronsUpDown: '<path d="m7 15 5 5 5-5M7 9l5-5 5 5"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.55-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.08a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.08a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    upload: '<path d="M12 15V3M7 8l5-5 5 5M5 21h14"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h6"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6"/>',
    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    helpCircle: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 0 1 4.9.8c0 1.7-2.4 2.2-2.4 3.7M12 17h.01"/>',
    dot: '<circle cx="12" cy="12" r="2.5"/>'
  };

  function icon(name, size) {
    var body = ICONS[name] || ICONS.dot;
    var s = size || 18;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  /* ---------- small helpers ---------- */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function plural(n, one, many) {
    return n + ' ' + (n === 1 ? one : (many || one + 's'));
  }

  function typeClass(type) { return 'type-' + String(type || 'journal').toLowerCase(); }
  function typeIcon(type) { return (TYPE_META[type] || TYPE_META.Journal).icon; }
  function statusClass(status) {
    return status === 'Synthesized' ? 'status-synthesized' : status === 'Reading' ? 'status-reading' : 'status-unread';
  }

  function initials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'YR';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function formatDate(ts, short) {
    var d = new Date(ts || Date.now());
    var opts = short ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' };
    return d.toLocaleDateString('en-GB', opts);
  }

  function formatRelative(ts) {
    if (!ts) return 'just now';
    var diff = Date.now() - Number(ts);
    if (diff < 0) diff = 0;
    if (diff < 60000) return 'just now';
    var m = Math.floor(diff / 60000);
    if (m < 60) return m + 'm ago';
    var h = Math.floor(m / 60);
    if (h < 24) return h + 'h ago';
    var d = Math.floor(h / 24);
    if (d === 1) return 'Yesterday';
    if (d < 7) return d + 'd ago';
    return formatDate(ts, true);
  }

  function todayLabel() {
    return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase();
  }

  function slugify(text) {
    return String(text || 'yakdam').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'yakdam';
  }

  function parseTags(str) {
    var seen = {};
    return String(str || '').split(',').map(function (t) { return t.trim(); }).filter(function (t) {
      if (!t) return false;
      var k = t.toLowerCase();
      if (seen[k]) return false;
      seen[k] = true;
      return true;
    });
  }

  function normalizeUrlInput(value) {
    var u = String(value || '').trim();
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    if (/^doi:\s*/i.test(u)) return 'https://doi.org/' + u.replace(/^doi:\s*/i, '');
    if (/^10\.\d{4,9}\//.test(u)) return 'https://doi.org/' + u;
    if (/^www\./i.test(u)) return 'https://' + u;
    return u;
  }

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  /* ---------- seed data ---------- */

  function emptySynthesis() {
    return { thesis: '', takeaways: [], sections: [], gaps: [], started: false, updatedAt: null };
  }

  function normalizeSynthesis(s) {
    s = s || {};
    return {
      thesis: typeof s.thesis === 'string' ? s.thesis : '',
      takeaways: Array.isArray(s.takeaways) ? s.takeaways.map(String) : [],
      sections: Array.isArray(s.sections) ? s.sections.map(function (sec) {
        return {
          id: sec.id || uid('sec'),
          title: sec.title || '',
          body: sec.body || '',
          sourceIds: Array.isArray(sec.sourceIds) ? sec.sourceIds.slice() : []
        };
      }) : [],
      gaps: Array.isArray(s.gaps) ? s.gaps.map(String) : [],
      started: !!s.started,
      updatedAt: s.updatedAt || null
    };
  }

  function normalizeProject(p) {
    p = p || {};
    var sources = Array.isArray(p.sources) ? p.sources.map(function (s) {
      return {
        id: s.id || uid('src'),
        title: s.title || '',
        authors: s.authors || '',
        year: s.year || '',
        type: TYPE_META[s.type] ? s.type : 'Journal',
        venue: s.venue || '',
        url: s.url || '',
        volume: s.volume || '',
        issue: s.issue || '',
        pages: s.pages || '',
        status: STATUSES.indexOf(s.status) > -1 ? s.status : 'Unread',
        relevance: clamp(Number(s.relevance) || 3, 1, 5),
        tags: Array.isArray(s.tags) ? s.tags.map(String) : [],
        finding: s.finding || '',
        abstract: s.abstract || '',
        createdAt: s.createdAt || Date.now(),
        updatedAt: s.updatedAt || s.createdAt || Date.now()
      };
    }) : [];
    var validSourceIds = {};
    sources.forEach(function (s) { validSourceIds[s.id] = true; });
    var notes = Array.isArray(p.notes) ? p.notes.map(function (n) {
      return {
        id: n.id || uid('note'),
        title: n.title || '',
        body: n.body || '',
        sourceId: n.sourceId && validSourceIds[n.sourceId] ? n.sourceId : null,
        tags: Array.isArray(n.tags) ? n.tags.map(String) : [],
        pinned: !!n.pinned,
        createdAt: n.createdAt || Date.now(),
        updatedAt: n.updatedAt || n.createdAt || Date.now()
      };
    }) : [];
    return {
      id: p.id || uid('prj'),
      name: p.name || 'Untitled project',
      question: p.question || '',
      description: p.description || '',
      color: /^#[0-9a-fA-F]{3,8}$/.test(String(p.color || '')) ? p.color : PROJECT_COLORS[0],
      sample: !!p.sample,
      createdAt: p.createdAt || Date.now(),
      updatedAt: p.updatedAt || p.createdAt || Date.now(),
      sources: sources,
      notes: notes,
      synthesis: normalizeSynthesis(p.synthesis)
    };
  }

  function normalizeState(raw) {
    var projects = raw.projects.map(normalizeProject);
    var active = raw.activeProjectId;
    if (!projects.some(function (p) { return p.id === active; })) active = projects[0].id;
    return {
      version: SCHEMA_VERSION,
      theme: raw.theme === 'dark' ? 'dark' : 'light',
      user: {
        name: (raw.user && raw.user.name) || 'Anaya Rao',
        role: (raw.user && raw.user.role) || 'Research Lead'
      },
      activeProjectId: active,
      projects: projects
    };
  }

  function seedState() {
    var now = Date.now();
    var ago = function (d, h) { return now - (d || 0) * DAY - (h || 0) * HOUR; };

    /* ---- Project 1: The Trust Gap ---- */
    var trustSources = [
      {
        id: 's-kessler',
        title: 'Temporal coordination and team trust in asynchronous engineering teams',
        authors: 'Kessler, M., & Adeyemi, T.',
        year: 2024,
        type: 'Journal',
        venue: 'Journal of Organizational Behavior',
        url: 'https://doi.org/10.0000/job.2024.0453',
        volume: '45',
        issue: '3',
        pages: '210\u2013232',
        status: 'Synthesized',
        relevance: 5,
        tags: ['Trust', 'Async work', 'Engineering'],
        finding: 'Teams that documented decision rationale saw a 34% faster trust recovery after conflict, independent of time-zone overlap.',
        abstract: 'A 14-month mixed-methods study of 38 software teams across nine time zones. The authors track how quickly trust recovers after disagreement and find that written decision trails matter more than synchronous overlap. Teams with searchable decision logs resolved trust incidents in 6.2 days, versus 9.4 days for teams relying on meetings.',
        createdAt: ago(6), updatedAt: ago(0, 2)
      },
      {
        id: 's-okafor',
        title: 'The inbox is not the office: Rituals of visibility in remote teams',
        authors: 'Okafor, N.',
        year: 2023,
        type: 'Journal',
        venue: 'Work & Place Review',
        url: 'https://doi.org/10.0000/wpr.2023.12204',
        volume: '12',
        issue: '2',
        pages: '44\u201358',
        status: 'Synthesized',
        relevance: 4,
        tags: ['Rituals', 'Communication', 'Visibility'],
        finding: 'Short, predictable written rituals \u2014 weekly signal notes and decision logs \u2014 substituted for the informal trust built in shared hallways.',
        abstract: 'An ethnographic study of six fully remote product teams. Okafor describes how high-trust teams invented small, repeatable ceremonies: a Monday signal note, a Friday decision digest, and a public \u201Cworking with me\u201D manual. The rituals worked because they were predictable and public, not because they were frequent.',
        createdAt: ago(9), updatedAt: ago(1)
      },
      {
        id: 's-lindqvist',
        title: 'Psychological safety at a distance: A meta-synthesis of virtual team studies',
        authors: 'Lindqvist, S., & Park, J.',
        year: 2022,
        type: 'Journal',
        venue: 'Review of Organizational Psychology',
        url: 'https://doi.org/10.0000/rop.2022.18105',
        volume: '18',
        issue: '1',
        pages: '75\u2013104',
        status: 'Synthesized',
        relevance: 5,
        tags: ['Psychological safety', 'Trust', 'Leadership'],
        finding: 'Leader inclusiveness behaviors predict psychological safety more strongly in fully remote teams (r = .61) than in co-located teams (r = .42).',
        abstract: 'A meta-synthesis of 63 qualitative and quantitative studies of virtual teams published between 2005 and 2021. The authors find that team-level trust is strongly mediated by psychological safety, and that leader behaviors \u2014 inviting dissent, closing loops, owning mistakes \u2014 carry more weight when teams cannot rely on informal cues.',
        createdAt: ago(12), updatedAt: ago(2)
      },
      {
        id: 's-fieldwork',
        title: 'The asynchronous advantage: A global survey of 2,400 knowledge workers',
        authors: 'Fieldwork Institute',
        year: 2025,
        type: 'Report',
        venue: 'Fieldwork Institute',
        url: 'https://example.org/fieldwork/asynchronous-advantage-2025',
        volume: '',
        issue: '',
        pages: '',
        status: 'Synthesized',
        relevance: 4,
        tags: ['Async work', 'Wellbeing', 'Future of work'],
        finding: '72% of respondents reported higher focus in async-first teams, but 41% found it harder to read colleagues\u2019 intent.',
        abstract: 'A survey of 2,400 knowledge workers in 31 countries, fielded in early 2025. Respondents in async-first teams reported longer uninterrupted focus blocks and higher satisfaction with deep work, alongside a marked increase in \u201Cintent ambiguity\u201D \u2014 uncertainty about tone, urgency, and expectations in written messages.',
        createdAt: ago(3), updatedAt: ago(3)
      },
      {
        id: 's-mensah',
        title: 'Handoffs, not handshakes: Designing overlap windows that work',
        authors: 'Mensah, A.',
        year: 2024,
        type: 'Interview',
        venue: 'Yakdam Field Interviews',
        url: '',
        volume: '',
        issue: '',
        pages: '',
        status: 'Synthesized',
        relevance: 4,
        tags: ['Rituals', 'Communication', 'Time zones'],
        finding: 'Four hours of overlap is enough when handoffs follow a shared written template; the rest is ceremony.',
        abstract: 'A 52-minute conversation with an operations lead who has run distributed teams across four continents. Mensah argues that most companies over-invest in synchronous overlap and under-invest in handoff design. \u201CA handoff without a template is just a meeting waiting to happen,\u201D she says.',
        createdAt: ago(8), updatedAt: ago(4)
      },
      {
        id: 's-sorensen',
        title: 'Trust in virtual teams: A social exchange perspective',
        authors: 'S\u00F8rensen, E.',
        year: 2021,
        type: 'Book',
        venue: 'Northlight Press',
        url: '',
        volume: '',
        issue: '',
        pages: '',
        status: 'Synthesized',
        relevance: 4,
        tags: ['Trust', 'Theory', 'Psychological safety'],
        finding: 'Trust develops through repeated, low-stakes reciprocity \u2014 small commitments kept visibly over time.',
        abstract: 'A theoretical monograph that reframes trust as a series of small, observable exchanges rather than a fixed trait. S\u00F8rensen argues that virtual teams fail when commitments are invisible: work happens, but others cannot see it being kept. The book closes with a framework for designing \u201Cvisible reciprocity\u201D into team routines.',
        createdAt: ago(15), updatedAt: ago(5)
      },
      {
        id: 's-chatterjee',
        title: 'Why \u201Calways-on\u201D culture is quietly eroding remote trust',
        authors: 'Chatterjee, R.',
        year: 2025,
        type: 'Web',
        venue: 'Work & Place Review',
        url: 'https://example.org/wpr/always-on-trust',
        volume: '',
        issue: '',
        pages: '',
        status: 'Reading',
        relevance: 3,
        tags: ['Wellbeing', 'Communication', 'Boundaries'],
        finding: 'Response-time expectations are the strongest predictor of perceived mistrust in remote teams.',
        abstract: 'A practitioner essay drawing on a small survey of 180 remote managers. Chatterjee argues that \u201Calways-on\u201D norms convert asynchronous tools into an anxiety loop: the faster a reply is expected, the more silence reads as rejection. Includes practical suggestions for written response-time charters.',
        createdAt: ago(1, 2), updatedAt: ago(0, 22)
      },
      {
        id: 's-alvarez',
        title: 'Time zones and team performance: Evidence from 1.2 million meetings',
        authors: 'Alvarez, D., & Nwosu, C.',
        year: 2023,
        type: 'Journal',
        venue: 'Journal of Collaboration Science',
        url: 'https://doi.org/10.0000/jcs.2023.07403',
        volume: '7',
        issue: '4',
        pages: '301\u2013329',
        status: 'Unread',
        relevance: 3,
        tags: ['Time zones', 'Data', 'Performance'],
        finding: 'Schedule fragmentation, not total time-zone spread, explains most of the collaboration penalty.',
        abstract: 'Using calendar and meeting telemetry from 1.2 million meetings across 240 firms, the authors separate total time-zone spread from the number of distinct daily collaboration windows. Fragmentation \u2014 many short, scattered overlap windows \u2014 predicts lower performance ratings; total spread alone does not.',
        createdAt: ago(0, 10), updatedAt: ago(0, 10)
      }
    ];

    var trustNotes = [
      {
        id: 'n-documentation',
        title: 'Trust is a documentation problem',
        body: 'The strongest finding so far: trust recovers faster when the reasoning behind decisions is visible. Time-zone overlap mattered less than I expected.\n\nIf people can reconstruct why a decision was made, silence stops reading as exclusion. That reframes documentation as a trust ritual, not admin.',
        sourceId: 's-kessler',
        tags: ['Trust', 'Async work'],
        pinned: true,
        createdAt: ago(0, 3), updatedAt: ago(0, 3)
      },
      {
        id: 'n-rituals',
        title: 'Rituals beat overlap',
        body: 'Okafor\u2019s signal notes are basically lightweight public commitments. Connects directly to S\u00F8rensen\u2019s reciprocity argument: small, visible, kept promises.\n\nWorth asking: which rituals survive a busy week, and which ones quietly die?',
        sourceId: 's-okafor',
        tags: ['Rituals', 'Communication'],
        pinned: false,
        createdAt: ago(1, 4), updatedAt: ago(1, 4)
      },
      {
        id: 'n-leadership',
        title: 'The leadership lever',
        body: 'Psychological safety is not just a team vibe; it is leader behavior. In remote settings the effect is amplified.\n\nLook for inclusive behaviors: inviting dissent in writing, closing loops publicly, owning mistakes before anyone asks.',
        sourceId: 's-lindqvist',
        tags: ['Psychological safety', 'Leadership'],
        pinned: false,
        createdAt: ago(2, 1), updatedAt: ago(2, 1)
      },
      {
        id: 'n-survey',
        title: 'Survey tension',
        body: '72% focus vs 41% intent-reading. The upside is real, but ambiguity is the tax.\n\nCould \u201Cintent\u201D be the missing variable linking async work and trust? If so, the practical fix is not more meetings \u2014 it is clearer written norms.',
        sourceId: 's-fieldwork',
        tags: ['Async work', 'Wellbeing'],
        pinned: false,
        createdAt: ago(3, 2), updatedAt: ago(3, 2)
      },
      {
        id: 'n-fourhours',
        title: 'Four hours',
        body: 'Counterintuitive quote from Mensah: overlap windows matter less than handoff quality.\n\nNeed to test this against Alvarez & Nwosu\u2019s fragmentation finding \u2014 they may be describing the same mechanism from different angles.',
        sourceId: 's-mensah',
        tags: ['Rituals', 'Time zones'],
        pinned: false,
        createdAt: ago(4), updatedAt: ago(4)
      },
      {
        id: 'n-chase',
        title: 'Question to chase',
        body: 'Is \u201Ctrust\u201D being measured as competence, benevolence, or predictability? Studies may be talking past each other.\n\nCould split the brief by trust type, or add a methods note explaining which definition each source uses.',
        sourceId: null,
        tags: ['Trust', 'Method'],
        pinned: false,
        createdAt: ago(5), updatedAt: ago(5)
      }
    ];

    var trustProject = {
      id: 'p-trust',
      name: 'The Trust Gap',
      question: 'How do distributed teams build trust when they rarely share the same working hours?',
      description: 'A working review of asynchronous collaboration, psychological safety, and the small rituals that hold remote teams together.',
      color: PROJECT_COLORS[0],
      sample: true,
      createdAt: ago(16),
      updatedAt: ago(0, 2),
      sources: trustSources,
      notes: trustNotes,
      synthesis: {
        thesis: 'Distributed teams build trust less through shared time than through shared visibility: predictable rituals, documented reasoning, and small commitments that are visibly kept.',
        takeaways: [
          'Trust depends more on visible reasoning than on shared hours \u2014 teams that document decisions recover trust faster after conflict.',
          'Predictable written rituals (signal notes, decision logs, templated handoffs) replace the informal cues of co-located work.',
          'The main risk is ambiguity, not asynchrony: unclear response norms and fragmented schedules turn focus gains into perceived mistrust.'
        ],
        sections: [
          {
            id: 'sec-trust',
            title: 'Trust is built through visible reciprocity',
            body: 'Kessler and Adeyemi (2024) found that teams which documented decision rationale recovered trust 34% faster after conflict, independent of time-zone overlap. Lindqvist and Park (2022) add that leader inclusiveness predicts psychological safety more strongly in remote teams, while S\u00F8rensen (2021) frames trust as repeated, low-stakes reciprocity \u2014 small commitments kept visibly over time.',
            sourceIds: ['s-kessler', 's-lindqvist', 's-sorensen']
          },
          {
            id: 'sec-rituals',
            title: 'Rituals do the work of the hallway',
            body: 'Okafor (2023) shows that short, predictable written rituals \u2014 weekly signal notes and decision logs \u2014 substitute for the informal trust built in shared hallways. Mensah (2024) puts a number on it: four hours of overlap is enough when handoffs follow a shared written template; the rest is ceremony.',
            sourceIds: ['s-okafor', 's-mensah']
          },
          {
            id: 'sec-ambiguity',
            title: 'The ambiguity tax',
            body: 'The Fieldwork Institute (2025) finds a split verdict: 72% of knowledge workers report higher focus in async-first teams, yet 41% find it harder to read colleagues\u2019 intent. Chatterjee (2025) and Alvarez and Nwosu (2023) suggest that response-time norms and schedule fragmentation \u2014 not time-zone spread itself \u2014 explain where that ambiguity turns into mistrust.',
            sourceIds: ['s-fieldwork', 's-chatterjee', 's-alvarez']
          }
        ],
        gaps: [],
        started: true,
        updatedAt: ago(0, 2)
      }
    };
    trustProject.synthesis.gaps = F.computeGaps(trustProject);

    /* ---- Project 2: Cooling the Block ---- */
    var heatSources = [
      {
        id: 'c-shade',
        title: 'Shade deserts: Mapping tree canopy and heat vulnerability in inner-city blocks',
        authors: 'Civic Climate Lab',
        year: 2025,
        type: 'Report',
        venue: 'Civic Climate Lab',
        url: 'https://example.org/civic-climate/shade-deserts',
        volume: '', issue: '', pages: '',
        status: 'Synthesized',
        relevance: 5,
        tags: ['Urban heat', 'Equity', 'Shade'],
        finding: 'Blocks with under 12% canopy cover ran 3.1\u00B0C hotter at peak afternoon than the district average.',
        abstract: 'A block-level heat mapping study combining satellite canopy data with household surveys in six dense neighborhoods. The report pairs temperature readings with vulnerability indicators \u2014 age, income, air-conditioning access \u2014 and finds that the hottest blocks are also the least shaded and least resourced.',
        createdAt: ago(20), updatedAt: ago(2)
      },
      {
        id: 'c-cool',
        title: 'Cool roofs, uneven returns: A field evaluation of reflective coatings',
        authors: 'Iyer, P., & Tan, M.',
        year: 2024,
        type: 'Journal',
        venue: 'Journal of Urban Climate',
        url: 'https://doi.org/10.0000/juc.2024.12408',
        volume: '12', issue: '4', pages: '88\u2013106',
        status: 'Reading',
        relevance: 4,
        tags: ['Reflective surfaces', 'Equity'],
        finding: 'Reflective roofs lowered indoor temperatures by up to 2.4\u00B0C but raised cooling costs for neighbors in dense mid-rise blocks.',
        abstract: 'A summer-long field evaluation of reflective roof coatings across 140 mid-rise buildings. Indoor temperatures fell measurably on treated buildings, but the authors document a spillover effect: heat re-radiated toward adjacent, less-reflective facades, shifting cooling demand onto neighbors.',
        createdAt: ago(14), updatedAt: ago(3)
      },
      {
        id: 'c-trees',
        title: 'Street trees and heat-related emergency visits: A natural experiment',
        authors: 'Hassan, L.',
        year: 2023,
        type: 'Journal',
        venue: 'Urban Health Review',
        url: 'https://doi.org/10.0000/uhr.2023.09205',
        volume: '9', issue: '2', pages: '55\u201370',
        status: 'Unread',
        relevance: 4,
        tags: ['Street trees', 'Health'],
        finding: 'Each additional 10% of tree canopy was associated with 6% fewer heat-related emergency visits.',
        abstract: 'Using a municipal tree-planting rollout as a natural experiment, Hassan compares emergency department visits for heat illness across neighborhoods that received canopy at different times. The association is strongest for residents over 65 and holds after adjusting for baseline green space.',
        createdAt: ago(11), updatedAt: ago(5)
      }
    ];

    var heatNotes = [
      {
        id: 'cn-shade',
        title: 'Who gets the shade?',
        body: 'Canopy cover tracks historic investment. The neighborhoods with the least shade are also the ones with the oldest residents and the fewest air-conditioned homes.\n\nEquity has to be the first filter here, not an afterthought.',
        sourceId: 'c-shade',
        tags: ['Equity', 'Shade'],
        pinned: true,
        createdAt: ago(4), updatedAt: ago(4)
      },
      {
        id: 'cn-cool',
        title: 'Coating trade-offs',
        body: 'Cool roofs are not a free win. The neighbor effect matters \u2014 need to check whether the study controls for building height and ventilation.',
        sourceId: 'c-cool',
        tags: ['Reflective surfaces', 'Trade-offs'],
        pinned: false,
        createdAt: ago(6), updatedAt: ago(6)
      }
    ];

    var heatProject = {
      id: 'p-heat',
      name: 'Cooling the Block',
      question: 'Can shade, street trees, and reflective surfaces cut summer heat risk in dense neighborhoods?',
      description: 'A small evidence scan on urban heat interventions \u2014 and who benefits first.',
      color: '#FF7A5C',
      sample: true,
      createdAt: ago(20),
      updatedAt: ago(2),
      sources: heatSources,
      notes: heatNotes,
      synthesis: emptySynthesis()
    };

    return {
      version: SCHEMA_VERSION,
      theme: 'light',
      user: { name: 'Anaya Rao', role: 'Research Lead' },
      activeProjectId: 'p-trust',
      projects: [trustProject, heatProject]
    };
  }

  /* ---------- persistence ---------- */

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return seedState();
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== SCHEMA_VERSION || !Array.isArray(parsed.projects) || !parsed.projects.length) {
        return seedState();
      }
      return normalizeState(parsed);
    } catch (err) {
      return seedState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: SCHEMA_VERSION,
        theme: state.theme,
        user: state.user,
        activeProjectId: state.activeProjectId,
        projects: state.projects
      }));
    } catch (err) {
      // Storage may be unavailable (private mode / quota). The session still works in memory.
    }
  }

  /* ---------- ui state ---------- */

  var ui = {
    view: 'overview',
    animateView: false,
    sidebarOpen: false,
    projectMenuOpen: false,
    drawerSourceId: null,
    modal: null,
    paletteOpen: false,
    paletteQuery: '',
    paletteIndex: 0,
    paletteItems: [],
    pendingFocus: null,
    sourcesQuery: '',
    sourcesStatus: 'all',
    sourcesType: 'all',
    sourcesTag: 'all',
    sourcesSort: 'recent',
    notesQuery: '',
    notesFilter: 'all',
    notesTag: 'all',
    notesSort: 'recent',
    citationStyle: 'apa',
    citationQuery: ''
  };

  var state = loadState();
  state.ui = ui;

  function activeProject() {
    return state.projects.filter(function (p) { return p.id === state.activeProjectId; })[0] || state.projects[0];
  }

  function parseHash() {
    var h = (location.hash || '').replace(/^#\/?/, '').split('?')[0];
    return VIEW_META[h] ? h : 'overview';
  }

  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#0C0E0B' : '#11130F');
  }

  function resetProjectFilters() {
    ui.sourcesQuery = '';
    ui.sourcesStatus = 'all';
    ui.sourcesType = 'all';
    ui.sourcesTag = 'all';
    ui.sourcesSort = 'recent';
    ui.notesQuery = '';
    ui.notesFilter = 'all';
    ui.notesTag = 'all';
    ui.notesSort = 'recent';
    ui.citationQuery = '';
    ui.drawerSourceId = null;
  }

  function resetAllFilters() {
    resetProjectFilters();
    ui.paletteOpen = false;
    ui.paletteQuery = '';
    ui.paletteIndex = 0;
  }

  /* ---------- computed helpers ---------- */

  function getGaps(project) {
    var syn = project.synthesis || {};
    if (syn.gaps && syn.gaps.length) return syn.gaps;
    return F.computeGaps(project);
  }

  function getNextMove(project, gaps, coverage) {
    var sources = project.sources;
    var notes = project.notes;
    var s = sources.length;
    if (!s) {
      return {
        title: 'Start with one good source.',
        body: 'Add a paper, report, or interview to give your question something to push against.',
        cta: 'Add first source',
        action: 'add-source'
      };
    }
    var queue = sources.filter(function (x) { return x.status !== 'Synthesized'; }).length;
    if (queue > 0) {
      return {
        title: 'Read what you\u2019ve already found.',
        body: plural(queue, 'source') + ' still waiting in your reading queue. Synthesize ' + (queue === 1 ? 'it' : 'them') + ' before collecting more.',
        cta: 'Open reading queue',
        action: 'goto-queue'
      };
    }
    var validIds = {};
    sources.forEach(function (x) { validIds[x.id] = true; });
    var linked = {};
    notes.forEach(function (n) { if (n.sourceId && validIds[n.sourceId]) linked[n.sourceId] = true; });
    var linkedCount = Object.keys(linked).length;
    if (!notes.length || linkedCount < s * 0.5) {
      return {
        title: 'Turn sources into thinking.',
        body: 'You have ' + s + ' synthesized ' + (s === 1 ? 'source' : 'sources') + ' but only ' + linkedCount + ' linked ' + (linkedCount === 1 ? 'note' : 'notes') + '. Capture one observation per source to sharpen the argument.',
        cta: 'Write a note',
        action: 'add-note'
      };
    }
    if (coverage < 70) {
      return {
        title: 'You have enough to take a position.',
        body: plural(s, 'source') + ' synthesized. Draft the brief and see where the argument holds \u2014 and where it doesn\u2019t.',
        cta: 'Draft the brief',
        action: 'auto-draft'
      };
    }
    if (gaps.length) {
      return {
        title: 'Stress-test the argument.',
        body: 'Your brief is ' + coverage + '% complete with ' + plural(gaps.length, 'gap') + ' still open. Pressure-test ' + (gaps.length === 1 ? 'it' : 'them') + ' before you share.',
        cta: 'Review open gaps',
        action: 'goto',
        view: 'synthesis'
      };
    }
    return {
      title: 'Your brief is defensible.',
      body: 'Coverage is strong across ' + plural(s, 'source') + '. Export the brief, or add a counter-example to sharpen it.',
      cta: 'Open the brief',
      action: 'goto',
      view: 'synthesis'
    };
  }

  /* ---------- shell: sidebar + topbar ---------- */

  function renderSidebar(project) {
    var health = F.computeHealth(project);
    var gaps = getGaps(project);
    var C = 2 * Math.PI * 22;
    var dash = (health.score / 100) * C;
    var note;
    if (!project.sources.length) note = 'Add a source to start measuring your evidence base.';
    else if (health.score >= 80) note = 'Strong foundation. ' + plural(gaps.length, 'gap') + ' to close.';
    else if (health.score >= 55) note = 'Developing well. ' + plural(gaps.length, 'gap') + ' to close.';
    else note = 'Still thin. Add sources and synthesize them.';

    var menu = '';
    if (ui.projectMenuOpen) {
      menu = '<div class="project-menu" role="menu">' +
        '<div class="project-menu-label">Your projects</div>' +
        state.projects.map(function (p) {
          var active = p.id === project.id;
          return '<button type="button" class="project-option ' + (active ? 'active' : '') + '" role="menuitem" data-action="switch-project" data-id="' + p.id + '">' +
            '<span class="project-dot" style="background:' + esc(p.color) + '"></span>' +
            '<span class="project-option-copy"><span class="project-option-name">' + esc(p.name) + '</span>' +
            '<span class="project-option-meta">' + plural(p.sources.length, 'source') + ' \u00B7 ' + plural(p.notes.length, 'note') + '</span></span>' +
            (active ? '<span class="project-option-check">' + icon('check', 14) + '</span>' : '') +
            '</button>';
        }).join('') +
        '<div class="project-menu-sep"></div>' +
        '<button type="button" class="project-menu-action" role="menuitem" data-action="new-project">' + icon('plus', 15) + ' New project</button>' +
        '<button type="button" class="project-menu-action" role="menuitem" data-action="edit-project">' + icon('edit', 15) + ' Edit current project</button>' +
        '</div>';
    }

    function navItem(view, label, ic, badge) {
      var active = ui.view === view;
      return '<button type="button" class="nav-item ' + (active ? 'active' : '') + '" data-action="goto" data-view="' + view + '"' + (active ? ' aria-current="page"' : '') + '>' +
        icon(ic, 19) + '<span>' + label + '</span>' +
        (badge != null ? '<span class="nav-badge">' + badge + '</span>' : '') +
        '</button>';
    }

    return '<aside class="sidebar ' + (ui.sidebarOpen ? 'open' : '') + '" aria-label="Primary">' +
      '<div class="brand">' +
        '<span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#D7FF52"/><path d="M9 9l7 8v7M23 9l-7 8" stroke="#121410" stroke-width="2.6" stroke-linecap="round" fill="none"/><circle cx="16" cy="9" r="2.3" fill="#121410"/></svg></span>' +
        '<span class="brand-text"><span class="brand-name">YAKDAM<sup>\u00AE</sup></span><span class="brand-sub">Research OS</span></span>' +
        '<button type="button" class="icon-btn sidebar-close" data-action="close-sidebar" aria-label="Close menu">' + icon('x', 19) + '</button>' +
      '</div>' +
      '<div class="project-switch">' +
        '<button type="button" class="project-btn" data-action="toggle-project-menu" aria-expanded="' + (ui.projectMenuOpen ? 'true' : 'false') + '" aria-haspopup="menu">' +
          '<span class="project-label">Active project</span>' +
          '<span class="project-name-row"><span class="project-dot" style="background:' + esc(project.color) + '"></span><span class="project-name">' + esc(project.name) + '</span><span class="project-chevron">' + icon('chevronDown', 15) + '</span></span>' +
        '</button>' + menu +
      '</div>' +
      '<nav class="nav" aria-label="Workspace">' +
        '<div class="nav-label">Workspace</div>' +
        navItem('overview', 'Overview', 'overview', null) +
        navItem('sources', 'Sources', 'library', project.sources.length) +
        navItem('notes', 'Notes', 'note', project.notes.length) +
        navItem('synthesis', 'Synthesis', 'sparkles', null) +
        '<div class="nav-label nav-label-2">Output</div>' +
        navItem('citations', 'Citation Studio', 'quote', null) +
      '</nav>' +
      '<div class="sidebar-foot">' +
        '<div class="health-card">' +
          '<div class="health-top">' +
            '<svg class="health-ring" viewBox="0 0 56 56" aria-hidden="true">' +
              '<circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="4"/>' +
              '<circle cx="28" cy="28" r="22" fill="none" stroke="#D7FF52" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + dash.toFixed(2) + ' ' + C.toFixed(2) + '" transform="rotate(-90 28 28)"/>' +
              '<text x="28" y="32" text-anchor="middle" font-size="13">' + health.score + '</text>' +
            '</svg>' +
            '<div class="health-info"><div class="health-title">Research health</div><div class="health-score-row"><span class="health-score">' + esc(health.label) + '</span></div></div>' +
          '</div>' +
          '<p class="health-note">' + esc(note) + '</p>' +
          '<button type="button" class="health-link" data-action="goto" data-view="synthesis">See what\u2019s missing ' + icon('arrowRight', 13) + '</button>' +
        '</div>' +
        '<div class="user-row">' +
          '<span class="avatar" aria-hidden="true">' + esc(initials(state.user.name)) + '</span>' +
          '<span class="user-info"><span class="user-name">' + esc(state.user.name) + '</span><span class="user-role">' + esc(state.user.role) + '</span></span>' +
          '<span class="user-actions">' +
            '<button type="button" class="icon-btn" data-action="toggle-theme" aria-label="Switch to ' + (state.theme === 'light' ? 'dark' : 'light') + ' mode" title="Switch theme">' + icon(state.theme === 'light' ? 'moon' : 'sun', 17) + '</button>' +
            '<button type="button" class="icon-btn" data-action="open-settings" aria-label="Open settings" title="Settings">' + icon('settings', 17) + '</button>' +
          '</span>' +
        '</div>' +
      '</div>' +
    '</aside>' + (ui.sidebarOpen ? '<div class="sidebar-scrim" data-action="close-sidebar"></div>' : '');
  }

  function renderTopbar() {
    var meta = VIEW_META[ui.view];
    return '<header class="topbar">' +
      '<div class="topbar-left">' +
        '<button type="button" class="icon-btn mobile-menu" data-action="open-sidebar" aria-label="Open menu">' + icon('menu', 20) + '</button>' +
        '<div class="crumbs"><span class="crumb-root">Workspace</span><span class="crumb-sep">/</span><span class="crumb-current">' + meta.label + '</span></div>' +
      '</div>' +
      '<div class="topbar-right">' +
        '<button type="button" class="search-trigger" data-action="open-palette" aria-label="Search research and commands">' + icon('search', 16) + '<span class="search-trigger-text">Search your research\u2026</span><kbd>' + (IS_MAC ? '\u2318K' : 'Ctrl K') + '</kbd></button>' +
        '<button type="button" class="btn btn-primary btn-add" data-action="add-source">' + icon('plus', 16) + '<span class="btn-label">Add source</span></button>' +
      '</div>' +
    '</header>';
  }

  /* ---------- view: overview ---------- */

  function relDots(n) {
    var out = '';
    for (var i = 1; i <= 5; i++) out += '<i class="rel-dot ' + (i <= n ? 'on' : '') + '"></i>';
    return '<span class="rel-dots" title="Relevance ' + n + ' of 5" aria-label="Relevance ' + n + ' of 5">' + out + '</span>';
  }

  function heroSignal() {
    return '<svg viewBox="0 0 520 520" fill="none" aria-hidden="true">' +
      '<circle cx="370" cy="280" r="78" stroke="rgba(215,255,82,.55)" stroke-width="1.2"/>' +
      '<circle cx="370" cy="280" r="150" stroke="rgba(244,240,230,.16)"/>' +
      '<circle cx="370" cy="280" r="222" stroke="rgba(244,240,230,.11)"/>' +
      '<circle cx="370" cy="280" r="294" stroke="rgba(244,240,230,.07)"/>' +
      '<circle cx="370" cy="280" r="5" fill="#D7FF52"/>' +
      '<path d="M370 0V520M70 280H660" stroke="rgba(244,240,230,.08)"/>' +
      '<path d="M370 280L450 154" stroke="rgba(215,255,82,.4)" stroke-dasharray="3 7"/>' +
      '<circle cx="450" cy="154" r="4.5" fill="#F4F0E6" opacity=".75"/>' +
      '<circle cx="232" cy="356" r="5" fill="#D7FF52" opacity=".85"/>' +
      '<circle cx="300" cy="130" r="3" fill="#F4F0E6" opacity=".5"/>' +
      '<path d="M92 280a278 278 0 0 1 52-164" stroke="rgba(215,255,82,.5)" stroke-width="1.5"/>' +
      '</svg>';
  }

  function renderOverview(project) {
    var sources = project.sources;
    var notes = project.notes;
    var health = F.computeHealth(project);
    var gaps = getGaps(project);
    var coverage = F.calcCoverage(project.synthesis).pct;
    var next = getNextMove(project, gaps, coverage);
    var sCount = sources.length;
    var latest = Math.max(project.updatedAt || 0, 0);
    sources.forEach(function (s) { latest = Math.max(latest, s.updatedAt || 0); });
    notes.forEach(function (n) { latest = Math.max(latest, n.updatedAt || 0); });

    /* hero */
    var hero = '<section class="hero-card">' +
      '<div class="hero-signal">' + heroSignal() + '</div>' +
      '<div class="hero-top"><span class="hero-label"><span class="pulse-dot"></span> The research question</span><span class="hero-index">01 / ' + String(sCount).padStart(2, '0') + ' SOURCES</span></div>' +
      '<h1 class="hero-question">' + esc(project.question || 'What are you trying to understand?') + '</h1>' +
      '<p class="hero-desc">' + esc(project.description || 'Add a short scope note to keep your evidence anchored.') + '</p>' +
      '<div class="hero-foot">' +
        '<div class="hero-meta"><span>' + plural(sCount, 'source') + '</span><i></i><span>' + plural(notes.length, 'note') + '</span><i></i><span>Updated ' + formatRelative(latest) + '</span></div>' +
        '<div class="hero-actions">' +
          '<button type="button" class="btn btn-ghost-light" data-action="edit-project">' + icon('edit', 15) + ' Edit question</button>' +
          '<button type="button" class="btn btn-lime" data-action="goto" data-view="synthesis">Open brief ' + icon('arrowUpRight', 15) + '</button>' +
        '</div>' +
      '</div>' +
    '</section>';

    var nextCard = '<aside class="next-card" aria-label="Suggested next move">' +
      '<svg class="next-star" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" aria-hidden="true"><path d="M50 8v84M8 50h84M20 20l60 60M80 20 20 80"/></svg>' +
      '<span class="next-label">' + icon('sparkles', 14) + ' Next best move</span>' +
      '<h2 class="next-title">' + esc(next.title) + '</h2>' +
      '<p class="next-body">' + esc(next.body) + '</p>' +
      '<button type="button" class="next-cta" data-action="' + next.action + '"' + (next.view ? ' data-view="' + next.view + '"' : '') + '>' + esc(next.cta) + ' ' + icon('arrowRight', 15) + '</button>' +
    '</aside>';

    /* stats */
    var now = Date.now();
    var added7 = sources.filter(function (s) { return now - (s.createdAt || 0) <= 7 * DAY; }).length;
    var mix = F.sourceTypeMix(sources);
    var strip = mix.length ? '<div class="type-strip" aria-hidden="true">' + mix.map(function (m) {
      return '<span class="type-seg ' + typeClass(m.type) + '" style="flex:' + m.count + '" title="' + esc(m.type) + ': ' + m.count + '"></span>';
    }).join('') + '</div>' : '<span class="muted-small">No sources yet</span>';

    var validIds = {};
    sources.forEach(function (s) { validIds[s.id] = true; });
    var linkedSet = {};
    notes.forEach(function (n) { if (n.sourceId && validIds[n.sourceId]) linkedSet[n.sourceId] = true; });
    var linkedCount = Object.keys(linkedSet).length;
    var dotRow;
    if (notes.length) {
      dotRow = '<div class="dot-row" aria-hidden="true">' + notes.slice(0, 8).map(function (n) {
        return '<span class="dot ' + (n.sourceId && validIds[n.sourceId] ? 'filled' : '') + '"></span>';
      }).join('') + (notes.length > 8 ? '<span class="tag-more">+' + (notes.length - 8) + '</span>' : '') + '</div>';
    } else {
      dotRow = '<span class="muted-small">No notes yet</span>';
    }

    var synthCount = sources.filter(function (s) { return s.status === 'Synthesized'; }).length;
    var synthPct = sCount ? Math.round(synthCount / sCount * 100) : 0;

    var stats = '<div class="stats-grid">' +
      '<article class="stat-card">' +
        '<div class="stat-top"><span class="stat-label">Sources</span><span class="stat-icon">' + icon('library', 15) + '</span></div>' +
        '<div class="stat-value-row"><span class="stat-value">' + sCount + '</span></div>' +
        '<div class="stat-visual">' + strip + '</div>' +
        '<div class="stat-foot">' + (added7 ? '<strong>' + added7 + '</strong> added in the last 7 days' : 'Nothing new this week') + '</div>' +
      '</article>' +
      '<article class="stat-card">' +
        '<div class="stat-top"><span class="stat-label">Notes</span><span class="stat-icon">' + icon('note', 15) + '</span></div>' +
        '<div class="stat-value-row"><span class="stat-value">' + notes.length + '</span></div>' +
        '<div class="stat-visual">' + dotRow + '</div>' +
        '<div class="stat-foot">' + (notes.length ? (linkedCount ? '<strong>' + linkedCount + '</strong> linked to ' + plural(linkedCount, 'source') : 'No notes linked to sources yet') : 'Capture your first observation') + '</div>' +
      '</article>' +
      '<article class="stat-card">' +
        '<div class="stat-top"><span class="stat-label">Synthesized</span><span class="stat-icon">' + icon('sparkles', 15) + '</span></div>' +
        '<div class="stat-value-row"><span class="stat-value">' + synthPct + '</span><span class="stat-denom">%</span></div>' +
        '<div class="stat-visual"><div class="progress-track"><div class="progress-fill" style="width:' + synthPct + '%"></div></div></div>' +
        '<div class="stat-foot">' + (sCount ? synthCount + ' of ' + plural(sCount, 'source') + ' synthesized' : 'Add a source to begin') + '</div>' +
      '</article>' +
      '<article class="stat-card">' +
        '<div class="stat-top"><span class="stat-label">Evidence health</span><span class="stat-icon">' + icon('activity', 15) + '</span></div>' +
        '<div class="stat-value-row"><span class="stat-value">' + health.score + '</span><span class="stat-denom">/ 100</span></div>' +
        '<div class="stat-visual"><div class="progress-track"><div class="progress-fill lime" style="width:' + health.score + '%"></div></div></div>' +
        '<div class="stat-foot">' + (sCount ? '<strong>' + esc(health.label) + '</strong> foundation \u00B7 ' + plural(gaps.length, 'gap') + ' to close' : 'Add a source to start measuring') + '</div>' +
      '</article>' +
    '</div>';

    /* evidence map */
    var mx = F.matrixData(sources, 6);
    var mapBody;
    if (!sources.length) {
      mapBody = '<div class="empty-compact">' + icon('overview', 22) + '<strong>No evidence to map yet.</strong><span>Add your first source and tag it to see themes take shape.</span><button type="button" class="btn btn-primary btn-sm" data-action="add-source">' + icon('plus', 14) + ' Add a source</button></div>';
    } else if (!mx.themes.length) {
      mapBody = '<div class="empty-compact">' + icon('overview', 22) + '<strong>No themes yet.</strong><span>Add tags to your sources and they will be mapped here by theme and source type.</span></div>';
    } else {
      var cols = 'minmax(118px, 1.25fr) repeat(' + mx.types.length + ', minmax(56px, 1fr))';
      var rowsHtml = '<div class="matrix-corner">Theme / type</div>' + mx.types.map(function (t) {
        return '<div class="matrix-col-head"><span class="type-dot ' + typeClass(t) + '"></span><span>' + esc(t) + '</span></div>';
      }).join('');
      mx.rows.forEach(function (row) {
        rowsHtml += '<button type="button" class="matrix-row-label" data-action="filter-tag" data-tag="' + esc(row.tag) + '" title="View sources tagged \u201C' + esc(row.tag) + '\u201D">' + esc(row.tag) + '<span>' + row.count + '</span></button>';
        mx.types.forEach(function (t) {
          var count = row.cells[t] || 0;
          if (count > 0) {
            rowsHtml += '<div class="matrix-cell"><button type="button" class="bubble bubble-' + Math.min(count, 4) + ' ' + typeClass(t) + '" data-action="filter-tag" data-tag="' + esc(row.tag) + '" title="' + esc(row.tag) + ' \u00D7 ' + esc(t) + ': ' + plural(count, 'source') + '">' + (count > 1 ? count : '') + '</button></div>';
          } else {
            rowsHtml += '<div class="matrix-cell"><span class="bubble-empty" aria-hidden="true"></span></div>';
          }
        });
      });
      mapBody = '<div class="matrix-wrap"><div class="matrix" style="grid-template-columns:' + cols + '">' + rowsHtml + '</div></div>' +
        '<div class="matrix-foot"><span><span class="legend-dot"></span> Bubble size = number of sources</span><span>' + (mx.totalThemes > mx.themes.length ? 'Top ' + mx.themes.length + ' of ' + mx.totalThemes + ' themes' : plural(mx.totalThemes, 'theme')) + ' \u00B7 ' + plural(mx.types.length, 'source type') + '</span></div>';
    }
    var mapPanel = '<section class="panel">' +
      '<div class="panel-head"><div><h2 class="panel-title">Evidence map</h2><p class="panel-sub">Where your sources sit across themes and methods.</p></div><span class="panel-chip">Click a theme to filter</span></div>' +
      mapBody +
    '</section>';

    /* source mix + queue */
    var total = sCount;
    var mixBody;
    if (!total) {
      mixBody = '<div class="empty-compact">' + icon('chart', 22) + '<strong>No sources yet.</strong><span>Your evidence mix will appear here as you add material.</span></div>';
    } else {
      var C = 2 * Math.PI * 54;
      var offset = 0;
      var segs = mix.map(function (m) {
        var frac = m.count / total;
        var gap = mix.length > 1 ? 2.2 : 0;
        var dash = Math.max(frac * C - gap, 0.5);
        var seg = '<circle class="donut-seg ' + typeClass(m.type) + '" cx="75" cy="75" r="54" fill="none" stroke-width="17" stroke-dasharray="' + dash.toFixed(2) + ' ' + (C - dash).toFixed(2) + '" stroke-dashoffset="' + (-offset * C).toFixed(2) + '" transform="rotate(-90 75 75)"/>';
        offset += frac;
        return seg;
      }).join('');
      var legend = mix.map(function (m) {
        var pct = Math.round(m.count / total * 100);
        return '<div class="legend-row"><span class="type-dot ' + typeClass(m.type) + '"></span><span class="legend-name">' + esc(m.type) + '</span><span class="legend-count">' + m.count + '</span><span class="legend-pct">' + pct + '%</span></div>';
      }).join('');
      mixBody = '<div class="mix-body">' +
        '<div class="donut-wrap"><svg class="donut" viewBox="0 0 150 150" role="img" aria-label="Source mix: ' + esc(mix.map(function (m) { return m.count + ' ' + m.type; }).join(', ')) + '">' +
          '<circle class="donut-track" cx="75" cy="75" r="54" fill="none" stroke-width="17"/>' + segs +
          '<text x="75" y="71" class="donut-num">' + total + '</text><text x="75" y="88" class="donut-label">SOURCES</text>' +
        '</svg></div>' +
        '<div class="mix-legend">' + legend + '</div>' +
      '</div>';
    }
    var queue = sources.filter(function (s) { return s.status !== 'Synthesized'; }).sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
    var queueHtml;
    if (!total) {
      queueHtml = '';
    } else if (!queue.length) {
      queueHtml = '<div class="queue-empty">' + icon('check', 15) + ' All caught up \u2014 every source is synthesized.</div>';
    } else {
      queueHtml = '<div class="queue-list">' + queue.slice(0, 3).map(function (s) {
        return '<button type="button" class="queue-item" data-action="open-source" data-id="' + s.id + '">' +
          '<span class="queue-icon ' + typeClass(s.type) + '">' + icon(typeIcon(s.type), 15) + '</span>' +
          '<span class="queue-copy"><span class="queue-title">' + esc(s.title) + '</span><span class="queue-meta">' + esc(s.type) + ' \u00B7 ' + esc(s.status) + ' \u00B7 ' + formatRelative(s.updatedAt) + '</span></span>' +
          icon('arrowUpRight', 14) + '</button>';
      }).join('') + '</div>';
    }
    var mixPanel = '<section class="panel">' +
      '<div class="panel-head"><div><h2 class="panel-title">Source mix</h2><p class="panel-sub">How your evidence is distributed.</p></div></div>' +
      mixBody +
      (total ? '<div class="panel-divider"></div><div class="subhead"><span>Reading queue</span><span class="subhead-count">' + queue.length + '</span></div>' + queueHtml : '') +
    '</section>';

    /* activity */
    var activity = [];
    sources.forEach(function (s) {
      var isNew = Math.abs((s.updatedAt || 0) - (s.createdAt || 0)) < 60000;
      activity.push({
        kind: 'source', id: s.id, title: s.title,
        meta: (isNew ? 'Source added' : 'Source updated') + ' \u00B7 ' + s.type + ' \u00B7 ' + formatRelative(s.updatedAt),
        ts: s.updatedAt || 0, type: s.type
      });
    });
    notes.forEach(function (n) {
      activity.push({ kind: 'note', id: n.id, title: n.title, meta: 'Note \u00B7 ' + formatRelative(n.updatedAt), ts: n.updatedAt || 0 });
    });
    activity.sort(function (a, b) { return b.ts - a.ts; });
    var activityHtml;
    if (!activity.length) {
      activityHtml = '<div class="activity-empty">Nothing here yet. Add a source or write a note and your research trail will appear here.</div>';
    } else {
      activityHtml = '<div class="activity-list">' + activity.slice(0, 5).map(function (a) {
        if (a.kind === 'source') {
          return '<button type="button" class="activity-item" data-action="open-source" data-id="' + a.id + '">' +
            '<span class="activity-icon ' + typeClass(a.type) + '">' + icon(typeIcon(a.type), 17) + '</span>' +
            '<span class="activity-copy"><span class="activity-title">' + esc(a.title) + '</span><span class="activity-meta">' + esc(a.meta) + '</span></span>' +
            '<span class="activity-arrow">' + icon('arrowUpRight', 16) + '</span></button>';
        }
        return '<button type="button" class="activity-item" data-action="edit-note" data-id="' + a.id + '">' +
          '<span class="activity-icon note">' + icon('note', 17) + '</span>' +
          '<span class="activity-copy"><span class="activity-title">' + esc(a.title) + '</span><span class="activity-meta">' + esc(a.meta) + '</span></span>' +
          '<span class="activity-arrow">' + icon('arrowUpRight', 16) + '</span></button>';
      }).join('') + '</div>';
    }
    var activityPanel = '<section class="panel">' +
      '<div class="panel-head"><div><h2 class="panel-title">Recent activity</h2><p class="panel-sub">The last things that moved your thinking.</p></div>' +
      (total ? '<button type="button" class="panel-chip" data-action="goto" data-view="sources">View library ' + icon('arrowRight', 11) + '</button>' : '') +
      '</div>' + activityHtml +
    '</section>';

    /* open questions */
    var qList = gaps.slice(0, 2);
    if (!qList.length) qList = ['Which finding would change your mind?', 'Whose perspective is missing from this evidence?'];
    var qCard = '<aside class="question-card">' +
      '<span class="question-head">' + icon('helpCircle', 14) + ' Open questions</span>' +
      '<h2 class="question-title">What still doesn\u2019t fit?</h2>' +
      '<div class="question-list">' + qList.map(function (q, i) {
        return '<div class="question-item"><span class="question-num">' + String(i + 1).padStart(2, '0') + '</span><span class="question-text">' + esc(q) + '</span></div>';
      }).join('') + '</div>' +
      '<button type="button" class="question-foot" data-action="goto" data-view="synthesis">Open the brief ' + icon('arrowRight', 14) + '</button>' +
    '</aside>';

    return '<div class="overview-kicker"><span class="kicker">' + todayLabel() + '</span><span class="kicker-dot"></span><span class="demo-chip">' + (project.sample ? 'Sample project' : 'Active project') + '</span></div>' +
      '<div class="overview-top">' + hero + nextCard + '</div>' +
      stats +
      '<div class="overview-grid">' + mapPanel + mixPanel + '</div>' +
      '<div class="overview-lower">' + activityPanel + qCard + '</div>';
  }

  /* ---------- view: sources ---------- */

  function getFilteredSources(project) {
    var q = ui.sourcesQuery.trim().toLowerCase();
    var list = project.sources.filter(function (s) {
      if (ui.sourcesStatus === 'queue') {
        if (s.status === 'Synthesized') return false;
      } else if (ui.sourcesStatus !== 'all' && s.status !== ui.sourcesStatus) return false;
      if (ui.sourcesType !== 'all' && s.type !== ui.sourcesType) return false;
      if (ui.sourcesTag !== 'all' && (s.tags || []).indexOf(ui.sourcesTag) === -1) return false;
      if (q) {
        var hay = [s.title, s.authors, s.venue, s.year, (s.tags || []).join(' '), s.finding].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      if (ui.sourcesSort === 'relevance') return (b.relevance || 0) - (a.relevance || 0) || (b.updatedAt || 0) - (a.updatedAt || 0);
      if (ui.sourcesSort === 'title') return String(a.title).localeCompare(String(b.title));
      if (ui.sourcesSort === 'oldest') return (a.createdAt || 0) - (b.createdAt || 0);
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
    return list;
  }

  function allTags(project) {
    var seen = {};
    var out = [];
    project.sources.forEach(function (s) {
      (s.tags || []).forEach(function (t) {
        if (!seen[t]) { seen[t] = true; out.push(t); }
      });
    });
    return out.sort(function (a, b) { return a.localeCompare(b); });
  }

  function sourceResultsHTML(project) {
    var total = project.sources.length;
    var filtered = getFilteredSources(project);
    var active = ui.sourcesQuery.trim() || ui.sourcesStatus !== 'all' || ui.sourcesType !== 'all' || ui.sourcesTag !== 'all';

    if (!total) {
      return '<div class="empty-state"><div class="empty-art">' + icon('library', 34) + '</div><h2 class="empty-title">Your library starts here.</h2><p class="empty-text">Add a paper, report, interview, or link. Tag it, note what it claims, and YAKDAM will turn it into evidence you can cite and synthesize.</p><div class="empty-actions"><button type="button" class="btn btn-primary" data-action="add-source">' + icon('plus', 16) + ' Add your first source</button></div></div>';
    }

    var meta = '<div class="results-meta"><span class="results-meta-left">' + (filtered.length === total ? plural(total, 'source') : filtered.length + ' of ' + plural(total, 'source')) + (active ? ' <button type="button" class="text-link" data-action="clear-source-filters">Clear filters</button>' : '') + '</span>' +
      '<span class="meta-sort"><span>Sort</span><span class="select-wrap">' + icon('chevronDown', 12) + '<select class="select" aria-label="Sort sources" data-change="source-sort">' +
        '<option value="recent"' + (ui.sourcesSort === 'recent' ? ' selected' : '') + '>Recently updated</option>' +
        '<option value="relevance"' + (ui.sourcesSort === 'relevance' ? ' selected' : '') + '>Highest relevance</option>' +
        '<option value="title"' + (ui.sourcesSort === 'title' ? ' selected' : '') + '>Title A\u2013Z</option>' +
        '<option value="oldest"' + (ui.sourcesSort === 'oldest' ? ' selected' : '') + '>Oldest first</option>' +
      '</select></span></span></div>';

    if (!filtered.length) {
      return meta + '<div class="empty-state"><div class="empty-art">' + icon('search', 32) + '</div><h2 class="empty-title">No sources match those filters.</h2><p class="empty-text">Try a different keyword, or clear the filters to see your whole library again.</p><div class="empty-actions"><button type="button" class="btn btn-ghost" data-action="clear-source-filters">' + icon('refresh', 15) + ' Clear filters</button></div></div>';
    }

    var rows = filtered.map(function (s) {
      var tags = s.tags || [];
      return '<article class="source-row" data-action="open-source" data-id="' + s.id + '" tabindex="0" role="button" aria-label="Open source: ' + esc(s.title) + '">' +
        '<span class="source-type-icon ' + typeClass(s.type) + '">' + icon(typeIcon(s.type), 21) + '</span>' +
        '<div class="source-main">' +
          '<h3 class="source-title">' + esc(s.title) + '</h3>' +
          '<p class="source-meta-line"><b>' + esc(s.authors) + '</b> \u00B7 ' + esc(s.year) + (s.venue ? ' \u00B7 ' + esc(s.venue) : '') + '</p>' +
          '<div class="source-tags">' + tags.slice(0, 3).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + (tags.length > 3 ? '<span class="tag-more">+' + (tags.length - 3) + '</span>' : '') + '</div>' +
        '</div>' +
        '<div class="source-side">' +
          '<span class="status-pill ' + statusClass(s.status) + '">' + esc(s.status) + '</span>' +
          relDots(s.relevance) +
          '<span class="source-updated">' + formatRelative(s.updatedAt) + '</span>' +
        '</div>' +
      '</article>';
    }).join('');

    return meta + '<div class="source-list">' + rows + '</div>';
  }

  function renderSourcesView(project) {
    var total = project.sources.length;
    var counts = {
      all: total,
      Synthesized: project.sources.filter(function (s) { return s.status === 'Synthesized'; }).length,
      Reading: project.sources.filter(function (s) { return s.status === 'Reading'; }).length,
      Unread: project.sources.filter(function (s) { return s.status === 'Unread'; }).length
    };
    counts.queue = counts.Reading + counts.Unread;
    var tags = allTags(project);
    var types = F.TYPE_ORDER.filter(function (t) { return project.sources.some(function (s) { return s.type === t; }); });
    var statusChips = [
      ['all', 'All', counts.all], ['Synthesized', 'Synthesized', counts.Synthesized], ['Reading', 'Reading', counts.Reading],
      ['Unread', 'Unread', counts.Unread], ['queue', 'Queue', counts.queue]
    ];

    var head = '<div class="page-head">' +
      '<div><span class="kicker">Library \u00B7 ' + plural(total, 'entry', 'entries') + '</span>' +
      '<h1 class="page-title">Your evidence <em>library.</em></h1>' +
      '<p class="page-sub">Capture, read, and tag the material behind your thinking. Everything here is citable.</p></div>' +
      '<div class="page-head-actions"><button type="button" class="btn btn-primary" data-action="add-source">' + icon('plus', 16) + ' Add source</button></div>' +
    '</div>';

    var toolbar = '<div class="toolbar" role="search">' +
      '<label class="search-box">' + icon('search', 16) + '<input type="text" placeholder="Search sources\u2026" aria-label="Search sources by title, author, or tag" data-search="sources" value="' + esc(ui.sourcesQuery) + '" autocomplete="off"></label>' +
      '<div class="chip-row" role="group" aria-label="Filter by status">' + statusChips.map(function (c) {
        return '<button type="button" class="filter-chip ' + (ui.sourcesStatus === c[0] ? 'active' : '') + '" data-action="set-source-status" data-status="' + c[0] + '" aria-pressed="' + (ui.sourcesStatus === c[0] ? 'true' : 'false') + '">' + c[1] + ' <span class="chip-count">' + c[2] + '</span></button>';
      }).join('') + '</div>' +
      '<span class="toolbar-spacer"></span>' +
      '<span class="select-wrap">' + icon('chevronDown', 13) + '<select class="select" aria-label="Filter by source type" data-change="source-type">' +
        '<option value="all">All types</option>' + types.map(function (t) { return '<option value="' + t + '"' + (ui.sourcesType === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') +
      '</select></span>' +
      '<span class="select-wrap">' + icon('chevronDown', 13) + '<select class="select" aria-label="Filter by tag" data-change="source-tag">' +
        '<option value="all">All tags</option>' + tags.map(function (t) { return '<option value="' + esc(t) + '"' + (ui.sourcesTag === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') +
      '</select></span>' +
    '</div>';

    return head + toolbar + '<div id="sourceResults">' + sourceResultsHTML(project) + '</div>';
  }

  function renderSourceList() {
    var el = $('#sourceResults');
    if (el) el.innerHTML = sourceResultsHTML(activeProject());
  }

  /* ---------- view: notes ---------- */

  function getFilteredNotes(project) {
    var q = ui.notesQuery.trim().toLowerCase();
    var sourceMap = {};
    project.sources.forEach(function (s) { sourceMap[s.id] = s; });
    var list = project.notes.filter(function (n) {
      if (ui.notesFilter === 'pinned' && !n.pinned) return false;
      if (ui.notesFilter === 'linked' && !(n.sourceId && sourceMap[n.sourceId])) return false;
      if (ui.notesFilter === 'unlinked' && n.sourceId && sourceMap[n.sourceId]) return false;
      if (ui.notesTag !== 'all' && (n.tags || []).indexOf(ui.notesTag) === -1) return false;
      if (q) {
        var src = n.sourceId && sourceMap[n.sourceId] ? sourceMap[n.sourceId].title : '';
        var hay = [n.title, n.body, (n.tags || []).join(' '), src].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    list.sort(function (a, b) {
      if (ui.notesSort === 'oldest') return (a.createdAt || 0) - (b.createdAt || 0);
      if (ui.notesSort === 'title') return String(a.title).localeCompare(String(b.title));
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
    return list;
  }

  function noteResultsHTML(project) {
    var total = project.notes.length;
    var sourceMap = {};
    project.sources.forEach(function (s) { sourceMap[s.id] = s; });
    var filtered = getFilteredNotes(project);
    var active = ui.notesQuery.trim() || ui.notesFilter !== 'all' || ui.notesTag !== 'all';

    if (!total) {
      return '<div class="empty-state"><div class="empty-art">' + icon('note', 34) + '</div><h2 class="empty-title">Thinking, out loud.</h2><p class="empty-text">Notes are where sources become ideas. Capture a quote, a doubt, a connection \u2014 link it to the evidence that sparked it.</p><div class="empty-actions"><button type="button" class="btn btn-primary" data-action="add-note">' + icon('plus', 16) + ' Write your first note</button></div></div>';
    }

    var meta = '<div class="results-meta"><span>' + (filtered.length === total ? plural(total, 'note') : filtered.length + ' of ' + plural(total, 'note')) + '</span>' + (active ? '<button type="button" class="text-link" data-action="clear-note-filters">Clear filters</button>' : '') + '</div>';

    if (!filtered.length) {
      return meta + '<div class="empty-state"><div class="empty-art">' + icon('search', 32) + '</div><h2 class="empty-title">No notes match those filters.</h2><p class="empty-text">Try a different keyword, or clear the filters to see every note.</p><div class="empty-actions"><button type="button" class="btn btn-ghost" data-action="clear-note-filters">' + icon('refresh', 15) + ' Clear filters</button></div></div>';
    }

    var cards = filtered.map(function (n) {
      var src = n.sourceId && sourceMap[n.sourceId] ? sourceMap[n.sourceId] : null;
      var srcHtml = src
        ? '<span class="note-source">' + icon('link', 12) + '<span>' + esc(src.title) + '</span></span>'
        : '<span class="note-source unlinked">' + icon('note', 12) + '<span>Unlinked thought</span></span>';
      return '<article class="note-card ' + (n.pinned ? 'pinned' : '') + '" data-action="edit-note" data-id="' + n.id + '" tabindex="0" role="button" aria-label="Edit note: ' + esc(n.title) + '">' +
        '<div class="note-top"><div class="note-tags">' + (n.tags || []).slice(0, 3).map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div>' +
        '<button type="button" class="note-pin ' + (n.pinned ? 'on' : '') + '" data-action="toggle-pin" data-id="' + n.id + '" aria-label="' + (n.pinned ? 'Unpin note' : 'Pin note') + '" aria-pressed="' + (n.pinned ? 'true' : 'false') + '" title="' + (n.pinned ? 'Unpin note' : 'Pin note') + '">' + icon('pin', 16) + '</button></div>' +
        '<h3 class="note-title">' + esc(n.title) + '</h3>' +
        '<p class="note-excerpt">' + esc(n.body) + '</p>' +
        srcHtml +
        '<div class="note-foot"><span class="note-date">' + formatDate(n.updatedAt) + ' \u00B7 ' + formatRelative(n.updatedAt) + '</span><span class="note-open">Open note ' + icon('arrowUpRight', 12) + '</span></div>' +
      '</article>';
    }).join('');

    return meta + '<div class="notes-grid">' + cards + '</div>';
  }

  function renderNotesView(project) {
    var notes = project.notes;
    var total = notes.length;
    var validIds = {};
    project.sources.forEach(function (s) { validIds[s.id] = true; });
    var linked = notes.filter(function (n) { return n.sourceId && validIds[n.sourceId]; }).length;
    var counts = { all: total, pinned: notes.filter(function (n) { return n.pinned; }).length, linked: linked, unlinked: total - linked };
    var tags = [];
    var seen = {};
    notes.forEach(function (n) {
      (n.tags || []).forEach(function (t) { if (!seen[t]) { seen[t] = true; tags.push(t); } });
    });
    tags.sort(function (a, b) { return a.localeCompare(b); });

    var head = '<div class="page-head">' +
      '<div><span class="kicker">Field notes \u00B7 ' + plural(total, 'entry', 'entries') + '</span>' +
      '<h1 class="page-title">Thinking, <em>out loud.</em></h1>' +
      '<p class="page-sub">Short observations, quotes, and questions \u2014 linked back to the evidence that sparked them.</p></div>' +
      '<div class="page-head-actions"><button type="button" class="btn btn-primary" data-action="add-note">' + icon('plus', 16) + ' New note</button></div>' +
    '</div>';

    var chips = [['all', 'All', counts.all], ['pinned', 'Pinned', counts.pinned], ['linked', 'Linked', counts.linked], ['unlinked', 'Unlinked', counts.unlinked]];
    var toolbar = '<div class="toolbar" role="search">' +
      '<label class="search-box">' + icon('search', 16) + '<input type="text" placeholder="Search notes\u2026" aria-label="Search notes and ideas" data-search="notes" value="' + esc(ui.notesQuery) + '" autocomplete="off"></label>' +
      '<div class="chip-row" role="group" aria-label="Filter notes">' + chips.map(function (c) {
        return '<button type="button" class="filter-chip ' + (ui.notesFilter === c[0] ? 'active' : '') + '" data-action="set-note-filter" data-filter="' + c[0] + '" aria-pressed="' + (ui.notesFilter === c[0] ? 'true' : 'false') + '">' + c[1] + ' <span class="chip-count">' + c[2] + '</span></button>';
      }).join('') + '</div>' +
      '<span class="toolbar-spacer"></span>' +
      '<span class="select-wrap">' + icon('chevronDown', 13) + '<select class="select" aria-label="Filter by tag" data-change="note-tag">' +
        '<option value="all">All tags</option>' + tags.map(function (t) { return '<option value="' + esc(t) + '"' + (ui.notesTag === t ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') +
      '</select></span>' +
      '<span class="select-wrap">' + icon('chevronDown', 13) + '<select class="select" aria-label="Sort notes" data-change="note-sort">' +
        '<option value="recent"' + (ui.notesSort === 'recent' ? ' selected' : '') + '>Recently updated</option>' +
        '<option value="oldest"' + (ui.notesSort === 'oldest' ? ' selected' : '') + '>Oldest first</option>' +
        '<option value="title"' + (ui.notesSort === 'title' ? ' selected' : '') + '>Title A\u2013Z</option>' +
      '</select></span>' +
    '</div>';

    return head + toolbar + '<div id="noteResults">' + noteResultsHTML(project) + '</div>';
  }

  function renderNoteList() {
    var el = $('#noteResults');
    if (el) el.innerHTML = noteResultsHTML(activeProject());
  }

  /* ---------- view: synthesis ---------- */

  function covItem(key, label, done) {
    return '<div class="cov-item ' + (done ? 'done' : '') + '" data-cov="' + key + '"><span class="cov-check">' + icon('check', 10) + '</span><span class="cov-label">' + label + '</span></div>';
  }

  function renderSynthesisView(project) {
    var syn = project.synthesis;
    var cov = F.calcCoverage(syn);
    var sources = project.sources;
    var sourceMap = {};
    sources.forEach(function (s) { sourceMap[s.id] = s; });
    var hasSources = sources.length > 0;
    var isEmpty = !syn.started;

    var head = '<div class="page-head">' +
      '<div><span class="kicker">Synthesis \u00B7 Working brief</span>' +
      '<h1 class="page-title">The <em>brief.</em></h1>' +
      '<p class="page-sub">Turn scattered evidence into a point of view. Edit freely \u2014 your work saves as you type.</p></div>' +
      '<div class="page-head-actions">' +
        '<button type="button" class="btn btn-ghost" data-action="auto-draft"' + (hasSources ? '' : ' disabled title="Add a source first"') + '>' + icon('sparkles', 15) + ' Auto-draft</button>' +
        '<button type="button" class="btn btn-primary" data-action="export-brief">' + icon('download', 15) + ' Export .md</button>' +
      '</div>' +
    '</div>';

    var callout = '';
    if (isEmpty) {
      callout = '<div class="brief-callout"><div class="brief-callout-copy"><div class="brief-callout-title">Nothing drafted yet.</div><div class="brief-callout-text">' +
        (hasSources ? plural(sources.length, 'source') + ' ready. Let YAKDAM assemble a first draft, or start typing below and shape it yourself.' : 'Add a few sources first, then let YAKDAM assemble a first draft \u2014 or start typing below and shape it yourself.') +
        '</div></div><div class="brief-callout-actions">' +
        '<button type="button" class="btn btn-primary btn-sm" data-action="auto-draft"' + (hasSources ? '' : ' disabled') + '>' + icon('sparkles', 14) + ' Auto-draft from ' + plural(sources.length, 'source') + '</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-action="start-brief">' + icon('edit', 14) + ' Start from scratch</button>' +
        '</div></div>';
    }

    var takeawaysHtml = syn.takeaways.map(function (t, i) {
      return '<div class="takeaway-row"><span class="takeaway-num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<textarea class="takeaway-input" data-bind="takeaway" data-index="' + i + '" rows="1" placeholder="State a claim the evidence supports\u2026" aria-label="Takeaway ' + (i + 1) + '">' + esc(t) + '</textarea>' +
        '<button type="button" class="row-remove" data-action="remove-takeaway" data-index="' + i + '" aria-label="Remove takeaway ' + (i + 1) + '" title="Remove takeaway">' + icon('x', 15) + '</button></div>';
    }).join('');

    var sectionsHtml = syn.sections.map(function (sec) {
      var linked = (sec.sourceIds || []).map(function (id) { return sourceMap[id]; }).filter(Boolean);
      var chips = linked.map(function (s) {
        return '<span class="evidence-chip"><button type="button" class="evidence-chip-btn" data-action="open-source" data-id="' + s.id + '" title="Open ' + esc(s.title) + '"><span class="type-dot ' + typeClass(s.type) + '"></span>' + esc(F.firstSurname(s.authors)) + ' (' + esc(s.year) + ')</button><button type="button" class="chip-x" data-action="unlink-evidence" data-section="' + sec.id + '" data-id="' + s.id + '" aria-label="Unlink ' + esc(s.title) + '" title="Unlink source">\u00D7</button></span>';
      }).join('');
      var unlinked = sources.filter(function (s) { return (sec.sourceIds || []).indexOf(s.id) === -1; });
      var selectHtml = unlinked.length ? '<select class="evidence-select" data-change="add-evidence" data-section="' + sec.id + '" aria-label="Link a source to this theme"><option value="">+ Link source\u2026</option>' + unlinked.map(function (s) {
        return '<option value="' + s.id + '">' + esc(F.firstSurname(s.authors)) + ' (' + esc(s.year) + ') \u2014 ' + esc(s.title.length > 42 ? s.title.slice(0, 42) + '\u2026' : s.title) + '</option>';
      }).join('') + '</select>' : '';
      return '<div class="theme-block">' +
        '<div class="theme-head"><input class="theme-title" type="text" data-bind="section-title" data-section="' + sec.id + '" value="' + esc(sec.title) + '" placeholder="Theme title" aria-label="Theme title">' +
        '<button type="button" class="row-remove" data-action="remove-section" data-section="' + sec.id + '" aria-label="Remove theme" title="Remove theme">' + icon('trash', 16) + '</button></div>' +
        '<textarea class="theme-body" data-bind="section-body" data-section="' + sec.id + '" rows="3" placeholder="Synthesize what the evidence says here \u2014 agreements, tensions, and what it means." aria-label="Theme synthesis">' + esc(sec.body) + '</textarea>' +
        '<div class="theme-evidence"><span class="evidence-label">' + icon('link', 11) + ' Evidence</span>' + (chips || '<span class="muted-small">No linked sources yet</span>') + selectHtml + '</div>' +
      '</div>';
    }).join('');

    var brief = '<article class="brief-card">' +
      '<div class="brief-top"><div class="brief-top-left"><span class="kicker">Working brief</span><span class="brief-updated" id="saveStatus">' + (syn.updatedAt ? 'Updated ' + formatRelative(syn.updatedAt) : 'Not saved yet') + '</span></div>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-action="copy-brief">' + icon('copy', 14) + ' Copy Markdown</button></div>' +
      '<section class="brief-section">' +
        '<div class="section-head"><span class="section-num">01</span><h2 class="section-label">Thesis</h2></div>' +
        '<textarea class="thesis-input" data-bind="thesis" rows="2" placeholder="What is the one sentence you\u2019d defend?" aria-label="Thesis">' + esc(syn.thesis) + '</textarea>' +
      '</section>' +
      '<div class="brief-rule"></div>' +
      '<section class="brief-section">' +
        '<div class="section-head"><span class="section-num">02</span><h2 class="section-label">Key takeaways</h2><button type="button" class="mini-add" data-action="add-takeaway">' + icon('plus', 12) + ' Add takeaway</button></div>' +
        '<div class="takeaway-list">' + takeawaysHtml + '</div>' +
        (syn.takeaways.length === 0 ? '<p class="section-hint">No takeaways yet. Add three claims your evidence can defend.</p>' : '') +
      '</section>' +
      '<div class="brief-rule"></div>' +
      '<section class="brief-section">' +
        '<div class="section-head"><span class="section-num">03</span><h2 class="section-label">Themes &amp; evidence</h2><button type="button" class="mini-add" data-action="add-section">' + icon('plus', 12) + ' Add theme</button></div>' +
        '<div class="theme-list">' + sectionsHtml + '</div>' +
        (syn.sections.length === 0 ? '<p class="section-hint">No themes yet. Add one for each thread that runs through your sources.</p>' : '') +
      '</section>' +
    '</article>';

    var gaps = syn.gaps || [];
    var gapsCard;
    if (gaps.length) {
      gapsCard = '<div class="gap-list">' + gaps.map(function (g, i) {
        return '<div class="gap-item"><span class="gap-num">' + String(i + 1).padStart(2, '0') + '</span><span class="gap-text">' + esc(g) + '</span></div>';
      }).join('') + '</div><button type="button" class="mini-link" data-action="scan-gaps" style="margin-top:12px">' + icon('refresh', 12) + ' Rescan evidence</button>';
    } else {
      gapsCard = '<p class="side-note" style="border:0;padding:0;margin-top:0">No gaps logged yet. Scan your library for missing evidence, or auto-draft the brief to surface them automatically.</p>' +
        '<button type="button" class="scan-btn" data-action="scan-gaps"' + (hasSources ? '' : ' disabled') + '>' + icon('refresh', 14) + ' Scan evidence for gaps</button>';
    }

    var side = '<aside class="synth-side">' +
      '<div class="side-card">' +
        '<div class="side-head"><span class="side-title">Brief coverage</span><span class="panel-chip">' + (cov.pct >= 90 ? 'Complete' : cov.pct >= 50 ? 'In progress' : 'Draft') + '</span></div>' +
        '<div class="coverage-top"><span class="coverage-pct" id="coverageValue">' + cov.pct + '%</span><span class="coverage-caption">of a complete<br>working brief</span></div>' +
        '<div class="coverage-bar"><i id="coverageBar" style="width:' + cov.pct + '%"></i></div>' +
        '<div class="cov-list">' +
          covItem('thesis', 'Thesis statement', cov.checks.thesis) +
          covItem('takeaways', 'Three key takeaways', cov.checks.takeaways) +
          covItem('sections', 'Two or more themes', cov.checks.sections) +
          covItem('gaps', 'Open gaps logged', cov.checks.gaps) +
        '</div>' +
      '</div>' +
      '<div class="side-card">' +
        '<div class="side-head"><span class="side-title">Gaps to pressure-test</span><span class="panel-chip">' + gaps.length + '</span></div>' +
        gapsCard +
        '<p class="side-note">Coverage measures completeness, not quality. A strong brief still needs a counter-example.</p>' +
      '</div>' +
    '</aside>';

    return head + '<div class="synthesis-layout"><div class="brief-wrap">' + callout + brief + '</div>' + side + '</div>';
  }

  function autoGrow(el) {
    if (!el || el.tagName !== 'TEXTAREA') return;
    el.style.height = 'auto';
    el.style.height = Math.max(el.scrollHeight, 24) + 'px';
  }

  function autoGrowAll() {
    $$('textarea[data-bind]').forEach(autoGrow);
  }

  function updateCoverageUI() {
    var project = activeProject();
    var cov = F.calcCoverage(project.synthesis);
    var val = $('#coverageValue');
    if (val) val.textContent = cov.pct + '%';
    var bar = $('#coverageBar');
    if (bar) bar.style.width = cov.pct + '%';
    ['thesis', 'takeaways', 'sections', 'gaps'].forEach(function (key) {
      var el = $('.cov-item[data-cov="' + key + '"]');
      if (el) el.classList.toggle('done', !!cov.checks[key]);
    });
  }

  function setSaveStatus(text) {
    var el = $('#saveStatus');
    if (el) el.textContent = text;
  }

  function handleSynthesisInput(target, bind) {
    var project = activeProject();
    var syn = project.synthesis;
    var now = Date.now();
    if (bind === 'thesis') {
      syn.thesis = target.value;
    } else if (bind === 'takeaway') {
      var idx = Number(target.dataset.index);
      if (idx >= 0 && idx < syn.takeaways.length) syn.takeaways[idx] = target.value;
    } else if (bind === 'section-title' || bind === 'section-body') {
      var sec = syn.sections.filter(function (s) { return s.id === target.dataset.section; })[0];
      if (!sec) return;
      if (bind === 'section-title') sec.title = target.value; else sec.body = target.value;
    } else {
      return;
    }
    syn.started = true;
    syn.updatedAt = now;
    project.updatedAt = now;
    saveState();
    autoGrow(target);
    updateCoverageUI();
    setSaveStatus('Saved just now');
  }

  /* ---------- view: citations ---------- */

  function getFilteredCitations(project) {
    var q = ui.citationQuery.trim().toLowerCase();
    return project.sources.filter(function (s) {
      if (!q) return true;
      var hay = [s.title, s.authors, s.venue, s.year, (s.tags || []).join(' ')].join(' ').toLowerCase();
      return hay.indexOf(q) > -1;
    });
  }

  function citationListHTML(project) {
    var total = project.sources.length;
    var style = ui.citationStyle;
    var filtered = getFilteredCitations(project);

    if (!total) {
      return '<div class="empty-state"><div class="empty-art">' + icon('quote', 34) + '</div><h2 class="empty-title">Citations, without the busywork.</h2><p class="empty-text">Add sources to your library and YAKDAM will format them in APA, MLA, or Chicago \u2014 ready to paste or export.</p><div class="empty-actions"><button type="button" class="btn btn-primary" data-action="add-source">' + icon('plus', 16) + ' Add a source</button></div></div>';
    }
    if (!filtered.length) {
      return '<div class="empty-state"><div class="empty-art">' + icon('search', 32) + '</div><h2 class="empty-title">No references match.</h2><p class="empty-text">Try a different title, author, or year.</p><div class="empty-actions"><button type="button" class="btn btn-ghost" data-action="clear-citation-query">' + icon('refresh', 15) + ' Clear search</button></div></div>';
    }
    return filtered.map(function (s, i) {
      return '<article class="citation-card">' +
        '<div class="citation-card-top"><div class="citation-card-id"><span class="citation-index">' + String(i + 1).padStart(2, '0') + '</span><span class="type-badge ' + typeClass(s.type) + '">' + icon(typeIcon(s.type), 12) + ' ' + esc(s.type) + '</span></div>' +
        '<div class="citation-actions"><button type="button" class="mini-btn" data-action="copy-citation" data-id="' + s.id + '">' + icon('copy', 13) + ' Copy</button><button type="button" class="mini-btn" data-action="open-source" data-id="' + s.id + '">' + icon('arrowUpRight', 13) + ' Open</button></div></div>' +
        '<p class="citation-text">' + esc(F.formatCitation(s, style)) + '</p>' +
      '</article>';
    }).join('');
  }

  function renderCitationList() {
    var project = activeProject();
    var results = $('#citationResults');
    if (results) results.innerHTML = citationListHTML(project);
    var count = $('#citationCount');
    if (count) {
      var filtered = getFilteredCitations(project).length;
      var total = project.sources.length;
      count.textContent = (filtered === total ? plural(total, 'reference') : filtered + ' of ' + plural(total, 'reference')) + ' \u00B7 ' + F.STYLE_LABELS[ui.citationStyle];
    }
  }

  function renderCitationsView(project) {
    var total = project.sources.length;
    var style = ui.citationStyle;
    var labels = F.STYLE_LABELS;

    var head = '<div class="page-head">' +
      '<div><span class="kicker">Citation Studio \u00B7 ' + plural(total, 'source') + '</span>' +
      '<h1 class="page-title">Cite it <em>right.</em></h1>' +
      '<p class="page-sub">Publication-ready references in the style you need, generated from your library.</p></div>' +
    '</div>';

    var toolbar = '<div class="toolbar citation-toolbar" role="search">' +
      '<div class="segmented" role="group" aria-label="Citation style">' + ['apa', 'mla', 'chicago'].map(function (key) {
        return '<button type="button" class="seg-btn ' + (style === key ? 'active' : '') + '" data-action="set-style" data-style="' + key + '" aria-pressed="' + (style === key ? 'true' : 'false') + '">' + labels[key] + '</button>';
      }).join('') + '</div>' +
      '<label class="search-box">' + icon('search', 16) + '<input type="text" placeholder="Filter references\u2026" aria-label="Filter references" data-search="citations" value="' + esc(ui.citationQuery) + '" autocomplete="off"></label>' +
      '<span class="toolbar-spacer"></span>' +
      '<button type="button" class="btn btn-ghost" data-action="copy-all-citations"' + (total ? '' : ' disabled') + '>' + icon('copy', 15) + ' Copy all</button>' +
      '<button type="button" class="btn btn-ghost" data-action="download-txt"' + (total ? '' : ' disabled') + '>' + icon('download', 15) + ' .txt</button>' +
      '<button type="button" class="btn btn-primary" data-action="download-bib"' + (total ? '' : ' disabled') + '>' + icon('download', 15) + ' .bib</button>' +
    '</div>';

    /* citation health */
    var incomplete = [];
    var completeCount = 0;
    project.sources.forEach(function (s) {
      var c = F.citationCompleteness(s);
      if (c.complete) completeCount += 1;
      else incomplete.push({ source: s, missing: c.missing });
    });
    var pct = total ? Math.round(completeCount / total * 100) : 0;
    var incompleteHtml = '';
    if (!total) {
      incompleteHtml = '<p class="side-note" style="border:0;padding:0;margin-top:12px">Add sources to check citation completeness.</p>';
    } else if (incomplete.length) {
      incompleteHtml = '<div class="incomplete-list">' + incomplete.slice(0, 4).map(function (it) {
        return '<button type="button" class="incomplete-item" data-action="edit-source" data-id="' + it.source.id + '" title="Edit source"><span class="incomplete-copy"><span class="incomplete-title">' + esc(it.source.title) + '</span><span class="incomplete-missing">Missing: ' + esc(it.missing.join(', ')) + '</span></span>' + icon('edit', 14) + '</button>';
      }).join('') + '</div>';
    } else {
      incompleteHtml = '<div class="citation-ok">' + icon('check', 15) + ' All citations have the core fields.</div>';
    }

    var healthCard = '<div class="side-card">' +
      '<div class="side-head"><span class="side-title">Citation health</span></div>' +
      '<div class="health-bar"><span class="health-big">' + pct + '%</span><span class="health-of">' + (total ? completeCount + ' of ' + plural(total, 'reference') + ' complete' : 'no sources yet') + '</span></div>' +
      '<div class="health-track"><i style="width:' + pct + '%"></i></div>' +
      incompleteHtml +
    '</div>';

    var notes = STYLE_NOTES[style];
    var styleCard = '<div class="side-card">' +
      '<div class="side-head"><span class="side-title">Style notes</span><span class="panel-chip">' + labels[style] + '</span></div>' +
      '<div style="font-size:13px;font-weight:700;color:var(--ink);letter-spacing:-0.005em">' + notes.title + '</div>' +
      '<div class="style-example">' + esc(notes.example) + '</div>' +
      '<ul class="style-rule-list">' + notes.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' +
      '<p class="side-note">Download <b>.bib</b> to import into Zotero, Mendeley, or LaTeX.</p>' +
    '</div>';

    var filtered = getFilteredCitations(project).length;
    var countText = total ? ((filtered === total ? plural(total, 'reference') : filtered + ' of ' + plural(total, 'reference')) + ' \u00B7 ' + labels[style]) : 'No references yet';

    return head + toolbar +
      '<div class="citation-layout">' +
        '<div><div class="results-meta" id="citationCount">' + countText + '</div><div class="citation-list" id="citationResults">' + citationListHTML(project) + '</div></div>' +
        '<aside class="citation-side">' + healthCard + styleCard + '</aside>' +
      '</div>';
  }

  /* ---------- drawer ---------- */

  function renderDrawer(project) {
    if (!ui.drawerSourceId) return '';
    var s = project.sources.filter(function (x) { return x.id === ui.drawerSourceId; })[0];
    if (!s) return '';
    var linked = project.notes.filter(function (n) { return n.sourceId === s.id; }).sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); });
    var safe = F.safeUrl(s.url);
    var displayUrl = s.url ? s.url.replace(/^https?:\/\//i, '').replace(/^doi:\s*/i, 'doi:') : '';
    var style = ui.citationStyle;

    var relBtns = '';
    for (var i = 1; i <= 5; i++) {
      relBtns += '<button type="button" class="rel-btn ' + (i <= s.relevance ? 'on' : '') + '" data-action="set-relevance" data-id="' + s.id + '" data-value="' + i + '" aria-label="Set relevance to ' + i + '" title="Relevance ' + i + ' of 5"><i></i></button>';
    }

    var notesHtml;
    if (linked.length) {
      notesHtml = linked.map(function (n) {
        return '<button type="button" class="linked-note" data-action="edit-note" data-id="' + n.id + '">' + icon('note', 15) +
          '<span class="linked-note-copy"><span class="linked-note-title">' + esc(n.title) + '</span><span class="linked-note-body">' + esc(n.body) + '</span></span>' + icon('arrowUpRight', 14) + '</button>';
      }).join('');
    } else {
      notesHtml = '<p class="muted-small">No notes yet. Capture what this source makes you think.</p>';
    }

    return '<div class="overlay-layer">' +
      '<div class="scrim" data-action="close-drawer"></div>' +
      '<aside class="drawer" role="dialog" aria-modal="true" aria-label="Source details">' +
        '<div class="drawer-head">' +
          '<span class="type-badge ' + typeClass(s.type) + '">' + icon(typeIcon(s.type), 12) + ' ' + esc(s.type) + '</span>' +
          '<div class="drawer-head-actions">' +
            '<button type="button" class="icon-btn" data-action="ask-delete-source" data-id="' + s.id + '" aria-label="Delete source" title="Delete source">' + icon('trash', 17) + '</button>' +
            '<button type="button" class="icon-btn" data-action="edit-source" data-id="' + s.id + '" aria-label="Edit source" title="Edit source">' + icon('edit', 17) + '</button>' +
            '<button type="button" class="icon-btn" data-action="close-drawer" aria-label="Close details" title="Close">' + icon('x', 19) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="drawer-body">' +
          '<h2 class="drawer-title">' + esc(s.title) + '</h2>' +
          '<p class="drawer-byline"><b>' + esc(s.authors) + '</b> \u00B7 ' + esc(s.year) + (s.venue ? ' \u00B7 ' + esc(s.venue) : '') + '</p>' +
          '<div class="drawer-controls">' +
            '<label class="inline-field"><span>Reading status</span><select data-change="drawer-status" data-id="' + s.id + '" aria-label="Reading status">' + STATUSES.map(function (st) { return '<option value="' + st + '"' + (s.status === st ? ' selected' : '') + '>' + st + '</option>'; }).join('') + '</select></label>' +
            '<div class="inline-field"><span>Relevance</span><div class="rel-dots interactive" role="group" aria-label="Relevance">' + relBtns + '</div></div>' +
          '</div>' +
          ((s.tags && s.tags.length) ? '<div class="tag-row">' + s.tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div>' : '') +
          (s.finding ? '<div class="finding-block"><span class="finding-label">Key finding</span><p>' + esc(s.finding) + '</p></div>' : '') +
          (s.abstract ? '<section class="drawer-section"><h3>Abstract &amp; notes</h3><p>' + esc(s.abstract) + '</p></section>' : '') +
          (safe ? '<a class="drawer-link" href="' + esc(safe) + '" target="_blank" rel="noopener noreferrer">' + icon('external', 14) + ' <span>' + esc(displayUrl) + '</span></a>' : '') +
          '<section class="drawer-section"><div class="preview-head"><h3>Citation preview \u00B7 ' + F.STYLE_LABELS[style] + '</h3><button type="button" class="mini-btn" data-action="copy-citation" data-id="' + s.id + '">' + icon('copy', 12) + ' Copy</button></div><p class="citation-text small">' + esc(F.formatCitation(s, style)) + '</p></section>' +
          '<section class="drawer-section linked-notes"><div class="preview-head"><h3>Linked notes (' + linked.length + ')</h3><button type="button" class="mini-btn" data-action="add-note-for-source" data-id="' + s.id + '">' + icon('plus', 12) + ' Add note</button></div>' + notesHtml + '</section>' +
          '<div class="drawer-footnote">Added ' + formatDate(s.createdAt) + ' \u00B7 Updated ' + formatRelative(s.updatedAt) + '</div>' +
        '</div>' +
      '</aside>' +
    '</div>';
  }

  /* ---------- modals ---------- */

  function modalShell(inner, cls) {
    return '<div class="modal-layer"><div class="scrim" data-action="close-modal"></div><div class="modal ' + (cls || '') + '" role="dialog" aria-modal="true" aria-labelledby="modalTitle">' + inner + '</div></div>';
  }

  function renderSourceModal(project, m) {
    var editing = m.id ? project.sources.filter(function (s) { return s.id === m.id; })[0] : null;
    var src = editing || {
      title: '', authors: '', year: new Date().getFullYear(), type: 'Journal', venue: '', url: '',
      volume: '', issue: '', pages: '', status: 'Unread', relevance: 3, tags: [], finding: '', abstract: ''
    };
    var rel = clamp(Number(src.relevance) || 3, 1, 5);

    var inner = '<div class="modal-head"><div>' +
      '<div class="modal-kicker">Library' + (editing ? ' / Edit source' : ' / New source') + '</div>' +
      '<h2 class="modal-title" id="modalTitle">' + (editing ? 'Edit source' : 'Add a source') + '</h2>' +
      '<p class="modal-sub">' + (editing ? 'Refine the details \u2014 citations and evidence maps update instantly.' : 'Capture enough detail to cite it properly later. Title, author, and year are required.') + '</p>' +
      '</div><button type="button" class="icon-btn modal-close" data-action="close-modal" aria-label="Close">' + icon('x', 20) + '</button></div>' +
      '<div class="modal-body"><form id="sourceForm" data-form="source" data-id="' + (editing ? editing.id : '') + '" novalidate><div class="form-grid">' +
        '<div class="field"><label for="srcTitle">Title <span class="req">*</span></label><input class="input" id="srcTitle" name="title" type="text" value="' + esc(src.title) + '" placeholder="e.g. Temporal coordination and team trust\u2026" autocomplete="off"></div>' +
        '<div class="field col-7"><label for="srcAuthors">Authors <span class="req">*</span></label><input class="input" id="srcAuthors" name="authors" type="text" value="' + esc(src.authors) + '" placeholder="Kessler, M., &amp; Adeyemi, T." autocomplete="off"></div>' +
        '<div class="field col-5"><label for="srcYear">Year <span class="req">*</span></label><input class="input" id="srcYear" name="year" type="number" min="1500" max="2100" value="' + esc(src.year) + '" placeholder="2025" inputmode="numeric"></div>' +
        '<div class="field col-6"><label for="srcType">Source type</label><select class="input" id="srcType" name="type">' + F.TYPE_ORDER.map(function (t) { return '<option value="' + t + '"' + (src.type === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></div>' +
        '<div class="field col-6"><label for="srcStatus">Reading status</label><select class="input" id="srcStatus" name="status">' + STATUSES.map(function (st) { return '<option value="' + st + '"' + (src.status === st ? ' selected' : '') + '>' + st + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="srcVenue">Journal / publisher / outlet <em>optional</em></label><input class="input" id="srcVenue" name="venue" type="text" value="' + esc(src.venue) + '" placeholder="Journal of Organizational Behavior" autocomplete="off"></div>' +
        '<div class="field"><label for="srcUrl">URL or DOI <em>optional</em></label><input class="input" id="srcUrl" name="url" type="text" value="' + esc(src.url) + '" placeholder="https://doi.org/10\u2026" autocomplete="off"></div>' +
        '<div class="field col-4"><label for="srcVolume">Volume</label><input class="input" id="srcVolume" name="volume" type="text" value="' + esc(src.volume) + '" placeholder="45" autocomplete="off"></div>' +
        '<div class="field col-4"><label for="srcIssue">Issue</label><input class="input" id="srcIssue" name="issue" type="text" value="' + esc(src.issue) + '" placeholder="3" autocomplete="off"></div>' +
        '<div class="field col-4"><label for="srcPages">Pages</label><input class="input" id="srcPages" name="pages" type="text" value="' + esc(src.pages) + '" placeholder="210\u2013232" autocomplete="off"></div>' +
        '<div class="field col-6"><span class="field-label">Relevance <em>1\u20135</em></span><div class="rel-picker" role="group" aria-label="Relevance">' +
          [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" class="rel-option ' + (n === rel ? 'active' : '') + '" data-action="pick-relevance" data-value="' + n + '" aria-pressed="' + (n === rel ? 'true' : 'false') + '">' + n + '</button>'; }).join('') +
          '</div><input type="hidden" name="relevance" id="srcRelevance" value="' + rel + '"><span class="field-hint" style="margin-top:-4px">1 = peripheral \u00B7 5 = core</span></div>' +
        '<div class="field col-6"><label for="srcTags">Tags <em>comma separated</em></label><input class="input" id="srcTags" name="tags" type="text" value="' + esc((src.tags || []).join(', ')) + '" placeholder="Trust, Async work, Rituals" autocomplete="off"></div>' +
        '<div class="field"><label for="srcFinding">Key finding <em>one sentence</em></label><textarea class="input" id="srcFinding" name="finding" rows="2" placeholder="What is the single most useful thing this source claims?">' + esc(src.finding) + '</textarea></div>' +
        '<div class="field"><label for="srcAbstract">Abstract &amp; notes <em>optional</em></label><textarea class="input" id="srcAbstract" name="abstract" rows="3" placeholder="Method, sample, caveats, memorable quotes\u2026">' + esc(src.abstract) + '</textarea></div>' +
        '<p class="form-error" id="formError" role="alert" hidden></p>' +
      '</div></form></div>' +
      '<div class="modal-foot"><div class="modal-foot-right"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button><button type="submit" form="sourceForm" class="btn btn-primary">' + icon('check', 16) + ' ' + (editing ? 'Save changes' : 'Add to library') + '</button></div></div>';

    return modalShell(inner);
  }

  function renderNoteModal(project, m) {
    var editing = m.id ? project.notes.filter(function (n) { return n.id === m.id; })[0] : null;
    var note = editing || { title: '', body: '', sourceId: m.prefillSourceId || '', tags: [], pinned: false };
    var sourceOptions = '<option value="">No linked source</option>' + project.sources.map(function (s) {
      var label = s.title.length > 64 ? s.title.slice(0, 64) + '\u2026' : s.title;
      return '<option value="' + s.id + '"' + (s.id === note.sourceId ? ' selected' : '') + '>' + esc(F.firstSurname(s.authors)) + ' (' + esc(s.year) + ') \u2014 ' + esc(label) + '</option>';
    }).join('');

    var inner = '<div class="modal-head"><div>' +
      '<div class="modal-kicker">Field notes' + (editing ? ' / Edit note' : ' / New note') + '</div>' +
      '<h2 class="modal-title" id="modalTitle">' + (editing ? 'Edit note' : 'Write a note') + '</h2>' +
      '<p class="modal-sub">' + (editing ? 'Notes are for thinking, not filing. Keep the part that surprised you.' : 'A quote, a doubt, a connection. Link it to a source so it shows up in your evidence trail.') + '</p>' +
      '</div><button type="button" class="icon-btn modal-close" data-action="close-modal" aria-label="Close">' + icon('x', 20) + '</button></div>' +
      '<div class="modal-body"><form id="noteForm" data-form="note" data-id="' + (editing ? editing.id : '') + '" novalidate><div class="form-grid">' +
        '<div class="field"><label for="noteTitle">Title <span class="req">*</span></label><input class="input" id="noteTitle" name="title" type="text" value="' + esc(note.title) + '" placeholder="Give this thought a handle" autocomplete="off"></div>' +
        '<div class="field"><label for="noteBody">Note <span class="req">*</span></label><textarea class="input tall" id="noteBody" name="body" rows="7" placeholder="What did you notice? What does it change?">' + esc(note.body) + '</textarea></div>' +
        '<div class="field"><label for="noteSource">Linked source <em>optional</em></label><select class="input" id="noteSource" name="sourceId">' + sourceOptions + '</select></div>' +
        '<div class="field col-7"><label for="noteTags">Tags <em>comma separated</em></label><input class="input" id="noteTags" name="tags" type="text" value="' + esc((note.tags || []).join(', ')) + '" placeholder="Trust, Method" autocomplete="off"></div>' +
        '<div class="field col-5"><span class="field-label" aria-hidden="true">&nbsp;</span><div class="switch-field"><span class="switch-copy"><b>Pin note</b><span>Keep it in view</span></span><label class="switch"><input type="checkbox" name="pinned"' + (note.pinned ? ' checked' : '') + ' aria-label="Pin note"><span class="switch-track"></span></label></div></div>' +
        '<p class="form-error" id="formError" role="alert" hidden></p>' +
      '</div></form></div>' +
      '<div class="modal-foot">' + (editing ? '<button type="button" class="btn btn-danger-ghost btn-sm" data-action="ask-delete-note" data-id="' + editing.id + '">' + icon('trash', 15) + ' Delete note</button>' : '') +
      '<div class="modal-foot-right"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button><button type="submit" form="noteForm" class="btn btn-primary">' + icon('check', 16) + ' ' + (editing ? 'Save note' : 'Add note') + '</button></div></div>';

    return modalShell(inner);
  }

  function renderProjectModal(m) {
    var editing = m.id ? state.projects.filter(function (p) { return p.id === m.id; })[0] : null;
    var p = editing || { name: '', question: '', description: '' };
    var inner = '<div class="modal-head"><div>' +
      '<div class="modal-kicker">Projects' + (editing ? ' / Settings' : ' / New project') + '</div>' +
      '<h2 class="modal-title" id="modalTitle">' + (editing ? 'Project settings' : 'Start a new project') + '</h2>' +
      '<p class="modal-sub">' + (editing ? 'Keep the question sharp. Everything in this workspace hangs off it.' : 'Give your research a name and a question. You can refine both later.') + '</p>' +
      '</div><button type="button" class="icon-btn modal-close" data-action="close-modal" aria-label="Close">' + icon('x', 20) + '</button></div>' +
      '<div class="modal-body"><form id="projectForm" data-form="project" data-id="' + (editing ? editing.id : '') + '" novalidate><div class="form-grid">' +
        '<div class="field"><label for="projName">Project name <span class="req">*</span></label><input class="input" id="projName" name="name" type="text" value="' + esc(p.name) + '" placeholder="e.g. The Trust Gap" autocomplete="off"></div>' +
        '<div class="field"><label for="projQuestion">Research question <span class="req">*</span></label><textarea class="input" id="projQuestion" name="question" rows="2" placeholder="What are you trying to understand?">' + esc(p.question) + '</textarea></div>' +
        '<div class="field"><label for="projDesc">Scope or description <em>optional</em></label><textarea class="input" id="projDesc" name="description" rows="2" placeholder="What is in scope, and what are you leaving out?">' + esc(p.description) + '</textarea></div>' +
        '<p class="form-error" id="formError" role="alert" hidden></p>' +
      '</div></form></div>' +
      '<div class="modal-foot">' + (editing && state.projects.length > 1 ? '<button type="button" class="btn btn-danger-ghost btn-sm" data-action="ask-delete-project" data-id="' + editing.id + '">' + icon('trash', 15) + ' Delete project</button>' : '') +
      '<div class="modal-foot-right"><button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button><button type="submit" form="projectForm" class="btn btn-primary">' + icon('check', 16) + ' ' + (editing ? 'Save project' : 'Create project') + '</button></div></div>';
    return modalShell(inner);
  }

  function renderSettingsModal() {
    var shortcuts = [
      ['Search everything', '<kbd>' + MOD_KEY + '</kbd><kbd>K</kbd>'],
      ['Close any overlay', '<kbd>Esc</kbd>'],
      ['Save the open form', '<kbd>' + MOD_KEY + '</kbd><kbd>\u21B5</kbd>']
    ];
    var inner = '<div class="modal-head"><div>' +
      '<div class="modal-kicker">Workspace / Settings</div>' +
      '<h2 class="modal-title" id="modalTitle">Make YAKDAM yours</h2>' +
      '<p class="modal-sub">Profile, appearance, and the data that stays on this device.</p>' +
      '</div><button type="button" class="icon-btn modal-close" data-action="close-modal" aria-label="Close">' + icon('x', 20) + '</button></div>' +
      '<div class="modal-body"><form id="settingsForm" data-form="settings" novalidate>' +
        '<div class="modal-section"><div class="modal-section-title">Profile</div><div class="settings-grid">' +
          '<div class="field"><label for="settingsName">Display name</label><input class="input" id="settingsName" name="name" type="text" value="' + esc(state.user.name) + '" autocomplete="off"></div>' +
          '<div class="field"><label for="settingsRole">Role</label><input class="input" id="settingsRole" name="role" type="text" value="' + esc(state.user.role) + '" placeholder="Researcher" autocomplete="off"></div>' +
        '</div></div>' +
        '<div class="modal-section"><div class="modal-section-title">Appearance</div><div class="theme-grid">' +
          '<button type="button" class="theme-option ' + (state.theme === 'light' ? 'active' : '') + '" data-action="settings-theme" data-theme-value="light" aria-pressed="' + (state.theme === 'light' ? 'true' : 'false') + '"><span class="theme-preview light"><i class="tp-side"></i><span class="tp-main"><span class="tp-line l1"></span><span class="tp-line l2"></span><span class="tp-line l3"></span></span></span><span class="theme-option-copy"><b>Paper</b><span>Warm, editorial, daylight</span></span></button>' +
          '<button type="button" class="theme-option ' + (state.theme === 'dark' ? 'active' : '') + '" data-action="settings-theme" data-theme-value="dark" aria-pressed="' + (state.theme === 'dark' ? 'true' : 'false') + '"><span class="theme-preview dark"><i class="tp-side"></i><span class="tp-main"><span class="tp-line l1"></span><span class="tp-line l2"></span><span class="tp-line l3"></span></span></span><span class="theme-option-copy"><b>Night desk</b><span>Low light, high focus</span></span></button>' +
        '</div></div>' +
        '<div class="modal-section"><div class="modal-section-title">Your data</div>' +
          '<p class="side-note" style="border:0;padding:0;margin:0 0 12px">Everything is stored locally in this browser. Nothing leaves your device.</p>' +
          '<div class="data-actions">' +
            '<button type="button" class="btn btn-ghost btn-sm" data-action="export-workspace">' + icon('download', 14) + ' Export workspace</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-action="trigger-import">' + icon('upload', 14) + ' Import workspace</button>' +
            '<button type="button" class="btn btn-danger-ghost btn-sm" data-action="ask-reset-demo">' + icon('refresh', 14) + ' Reset demo data</button>' +
            '<input type="file" id="importFile" accept="application/json,.json" hidden>' +
          '</div></div>' +
        '<div class="modal-section"><div class="modal-section-title">Shortcuts</div><div class="shortcut-list">' +
          shortcuts.map(function (s) { return '<div class="shortcut-row"><span>' + s[0] + '</span><span class="shortcut-keys">' + s[1] + '</span></div>'; }).join('') +
        '</div></div>' +
      '</form></div>' +
      '<div class="modal-foot"><div class="modal-foot-right"><button type="button" class="btn btn-ghost" data-action="close-modal">Close</button><button type="submit" form="settingsForm" class="btn btn-primary">' + icon('check', 16) + ' Save profile</button></div></div>';
    return modalShell(inner, 'modal-wide');
  }

  function renderConfirmModal(m) {
    var ic = m.danger ? 'alert' : 'sparkles';
    var inner = '<div class="confirm-body">' +
      '<div class="confirm-icon ' + (m.danger ? '' : 'neutral') + '">' + icon(ic, 22) + '</div>' +
      '<div class="modal-kicker">Please confirm</div>' +
      '<h2 class="modal-title" id="modalTitle" style="margin-top:8px">' + esc(m.title) + '</h2>' +
      '<p class="modal-sub">' + esc(m.message) + '</p>' +
      '<div class="confirm-actions"><button type="button" class="btn btn-ghost" data-action="close-modal" data-autofocus>Cancel</button><button type="button" class="btn ' + (m.danger ? 'btn-danger' : 'btn-primary') + '" data-action="confirm-modal">' + esc(m.confirmLabel || 'Confirm') + '</button></div>' +
    '</div>';
    return '<div class="modal-layer"><div class="scrim" data-action="close-modal"></div><div class="modal modal-sm" role="alertdialog" aria-modal="true" aria-labelledby="modalTitle">' + inner + '</div></div>';
  }

  function renderModal(project) {
    var m = ui.modal;
    if (!m) return '';
    if (m.type === 'source') return renderSourceModal(project, m);
    if (m.type === 'note') return renderNoteModal(project, m);
    if (m.type === 'project') return renderProjectModal(m);
    if (m.type === 'settings') return renderSettingsModal();
    if (m.type === 'confirm') return renderConfirmModal(m);
    return '';
  }

  /* ---------- command palette ---------- */

  function getPaletteItems(query) {
    var q = query.trim().toLowerCase();
    var project = activeProject();
    var items = [];
    function match(text) { return !q || String(text).toLowerCase().indexOf(q) > -1; }

    Object.keys(VIEW_META).forEach(function (view) {
      var meta = VIEW_META[view];
      if (match(meta.label + ' ' + meta.keywords)) {
        items.push({
          group: 'Jump to', icon: meta.icon, title: meta.label,
          sub: view === ui.view ? 'Current view' : 'Open ' + meta.label,
          kind: 'View', action: 'view', view: view
        });
      }
    });

    var actions = [
      { title: 'Add a source', sub: 'Capture a paper, report, interview, or link', icon: 'plus', action: 'add-source' },
      { title: 'Write a note', sub: 'Capture an observation and link it to evidence', icon: 'note', action: 'new-note' },
      { title: 'New project', sub: 'Start a fresh research question', icon: 'overview', action: 'new-project' },
      { title: 'Copy brief as Markdown', sub: 'Working brief to clipboard', icon: 'copy', action: 'copy-brief' },
      { title: 'Export brief (.md)', sub: 'Download the working brief', icon: 'download', action: 'export-brief' },
      { title: 'Switch to ' + (state.theme === 'light' ? 'dark' : 'light') + ' mode', sub: 'Change the appearance', icon: state.theme === 'light' ? 'moon' : 'sun', action: 'toggle-theme' }
    ];
    actions.forEach(function (a) {
      if (match(a.title + ' ' + a.sub)) items.push({ group: 'Actions', icon: a.icon, title: a.title, sub: a.sub, kind: 'Action', action: a.action });
    });

    var matchedSources = project.sources.filter(function (s) {
      return match([s.title, s.authors, s.venue, s.year, (s.tags || []).join(' ')].join(' '));
    });
    if (!q) matchedSources = matchedSources.slice().sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); }).slice(0, 3);
    matchedSources.slice(0, 6).forEach(function (s) {
      items.push({
        group: 'Sources', icon: typeIcon(s.type), tint: typeClass(s.type), title: s.title,
        sub: s.authors + ' \u00B7 ' + s.year + ' \u00B7 ' + s.type, kind: 'Source', action: 'open-source', id: s.id
      });
    });

    var matchedNotes = project.notes.filter(function (n) {
      return match([n.title, n.body, (n.tags || []).join(' ')].join(' '));
    });
    if (!q) matchedNotes = matchedNotes.slice().sort(function (a, b) { return (b.updatedAt || 0) - (a.updatedAt || 0); }).slice(0, 2);
    matchedNotes.slice(0, 5).forEach(function (n) {
      items.push({
        group: 'Notes', icon: 'note', lime: true, title: n.title,
        sub: (n.tags || []).length ? (n.tags || []).join(' \u00B7 ') : 'Note', kind: 'Note', action: 'edit-note', id: n.id
      });
    });

    return items;
  }

  function paletteResultsHTML() {
    var items = getPaletteItems(ui.paletteQuery);
    ui.paletteItems = items;
    if (ui.paletteIndex >= items.length) ui.paletteIndex = Math.max(0, items.length - 1);
    if (!items.length) {
      return '<div class="palette-empty"><b>No matches for \u201C' + esc(ui.paletteQuery) + '\u201D</b>Try a source title, an author, a tag, or a page name.</div>';
    }
    var groups = [];
    items.forEach(function (it, idx) {
      var g = groups.filter(function (x) { return x.name === it.group; })[0];
      if (!g) { g = { name: it.group, rows: [] }; groups.push(g); }
      g.rows.push({ it: it, idx: idx });
    });
    return groups.map(function (g) {
      return '<div class="palette-group-label">' + esc(g.name) + '</div>' + g.rows.map(function (r) {
        var it = r.it;
        return '<button type="button" class="palette-item ' + (r.idx === ui.paletteIndex ? 'selected' : '') + '" data-action="palette-pick" data-idx="' + r.idx + '">' +
          '<span class="palette-item-icon ' + (it.tint || '') + ' ' + (it.lime ? 'lime' : '') + '">' + icon(it.icon, 17) + '</span>' +
          '<span class="palette-item-copy"><span class="palette-item-title">' + esc(it.title) + '</span><span class="palette-item-sub">' + esc(it.sub || '') + '</span></span>' +
          '<span class="palette-item-kind">' + esc(it.kind) + '</span>' +
        '</button>';
      }).join('');
    }).join('');
  }

  function renderPalette() {
    if (!ui.paletteOpen) return '';
    var results = paletteResultsHTML();
    return '<div class="palette-layer">' +
      '<div class="scrim" data-action="close-palette"></div>' +
      '<div class="palette" role="dialog" aria-modal="true" aria-label="Search and commands">' +
        '<div class="palette-input-row">' + icon('search', 19) +
          '<input id="paletteInput" type="text" placeholder="Search sources, notes, or jump to\u2026" autocomplete="off" spellcheck="false" value="' + esc(ui.paletteQuery) + '" aria-label="Search research and commands">' +
          '<kbd>ESC</kbd>' +
        '</div>' +
        '<div class="palette-results" id="paletteResults">' + results + '</div>' +
        '<div class="palette-foot"><span><kbd>\u2191</kbd><kbd>\u2193</kbd> navigate</span><span><kbd>\u21B5</kbd> select</span><span><kbd>esc</kbd> close</span></div>' +
      '</div>' +
    '</div>';
  }

  function updatePaletteSelection() {
    var buttons = $$('.palette-item');
    buttons.forEach(function (b) {
      var selected = Number(b.dataset.idx) === ui.paletteIndex;
      b.classList.toggle('selected', selected);
      if (selected && b.scrollIntoView) b.scrollIntoView({ block: 'nearest' });
    });
  }

  function openPalette() {
    ui.paletteOpen = true;
    ui.paletteQuery = '';
    ui.paletteIndex = 0;
    ui.projectMenuOpen = false;
    ui.sidebarOpen = false;
    ui.pendingFocus = '#paletteInput';
    render();
  }

  function closePalette() {
    ui.paletteOpen = false;
    ui.paletteQuery = '';
    ui.paletteIndex = 0;
    render();
  }

  function onPaletteInput(value) {
    ui.paletteQuery = value;
    ui.paletteIndex = 0;
    var el = $('#paletteResults');
    if (el) {
      el.innerHTML = paletteResultsHTML();
      el.scrollTop = 0;
    }
  }

  function palettePick(idx) {
    var item = ui.paletteItems[idx];
    if (!item) return;
    ui.paletteOpen = false;
    ui.paletteQuery = '';
    ui.paletteIndex = 0;

    if (item.action === 'view') {
      navigate(item.view);
    } else if (item.action === 'open-source') {
      ui.drawerSourceId = item.id;
      ui.modal = null;
      if (ui.view !== 'sources') {
        ui.view = 'sources';
        history.pushState(null, '', '#/sources');
      }
      ui.animateView = true;
      render();
      window.scrollTo(0, 0);
    } else if (item.action === 'edit-note') {
      ui.modal = { type: 'note', id: item.id };
      ui.pendingFocus = '#noteTitle';
      if (ui.view !== 'notes') {
        ui.view = 'notes';
        history.pushState(null, '', '#/notes');
        ui.animateView = true;
      }
      render();
      window.scrollTo(0, 0);
    } else if (item.action === 'add-source') {
      ui.modal = { type: 'source', id: null };
      ui.pendingFocus = '#srcTitle';
      render();
    } else if (item.action === 'new-note') {
      ui.modal = { type: 'note', id: null };
      ui.pendingFocus = '#noteTitle';
      render();
    } else if (item.action === 'new-project') {
      ui.modal = { type: 'project', id: null };
      ui.pendingFocus = '#projName';
      render();
    } else if (item.action === 'toggle-theme') {
      toggleTheme();
    } else if (item.action === 'copy-brief') {
      render();
      copyBrief();
    } else if (item.action === 'export-brief') {
      render();
      exportBrief();
    }
  }

  /* ---------- toasts + clipboard + downloads ---------- */

  function toast(message, tone) {
    var root = document.getElementById('toastRoot');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast' + (tone === 'error' ? ' error' : tone === 'info' ? ' info' : '');
    var ic = tone === 'error' ? 'alert' : tone === 'info' ? 'info' : 'check';
    el.innerHTML = '<span class="toast-icon">' + icon(ic, 13) + '</span><span>' + esc(message) + '</span>';
    root.appendChild(el);
    while (root.children.length > 3) root.removeChild(root.firstElementChild);
    setTimeout(function () {
      el.classList.add('is-leaving');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    }, 2800);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) {
      return false;
    }
  }

  function downloadFile(filename, content, mime) {
    try {
      var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      return true;
    } catch (err) {
      return false;
    }
  }

  /* ---------- render root ---------- */

  function render() {
    var project = activeProject();
    if (!project) return;
    applyTheme();

    var prevDrawer = $('.drawer-body');
    var drawerScroll = prevDrawer ? prevDrawer.scrollTop : 0;
    var prevSidebar = $('.sidebar');
    var sidebarScroll = prevSidebar ? prevSidebar.scrollTop : 0;

    var mainClass = 'view' + (ui.animateView ? ' view-enter' : '');
    ui.animateView = false;

    var viewHtml;
    if (ui.view === 'sources') viewHtml = renderSourcesView(project);
    else if (ui.view === 'notes') viewHtml = renderNotesView(project);
    else if (ui.view === 'synthesis') viewHtml = renderSynthesisView(project);
    else if (ui.view === 'citations') viewHtml = renderCitationsView(project);
    else viewHtml = renderOverview(project);

    app.innerHTML =
      '<div class="app">' +
        renderSidebar(project) +
        '<div class="main-col">' +
          renderTopbar() +
          '<main class="' + mainClass + '" id="view" tabindex="-1">' + viewHtml + '</main>' +
        '</div>' +
      '</div>' +
      renderDrawer(project) +
      renderModal(project) +
      renderPalette();

    document.body.classList.toggle('no-scroll', !!(ui.drawerSourceId || ui.modal || ui.paletteOpen || ui.sidebarOpen));

    autoGrowAll();

    var newDrawer = $('.drawer-body');
    if (newDrawer) newDrawer.scrollTop = drawerScroll;
    var newSidebar = $('.sidebar');
    if (newSidebar) newSidebar.scrollTop = sidebarScroll;

    if (ui.pendingFocus) {
      var el = document.querySelector(ui.pendingFocus);
      ui.pendingFocus = null;
      if (el) {
        try { el.focus({ preventScroll: false }); } catch (err) { el.focus(); }
      }
    }
  }

  /* ---------- navigation / theme ---------- */

  function navigate(view) {
    if (!VIEW_META[view]) view = 'overview';
    var same = ui.view === view;
    ui.view = view;
    ui.sidebarOpen = false;
    ui.projectMenuOpen = false;
    ui.drawerSourceId = null;
    ui.modal = null;
    ui.animateView = true;
    if (same) history.replaceState(null, '', '#/' + view);
    else history.pushState(null, '', '#/' + view);
    render();
    window.scrollTo(0, 0);
  }

  function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    saveState();
    applyTheme();
    render();
    toast(state.theme === 'dark' ? 'Night desk on.' : 'Paper mode on.', 'info');
  }

  /* ---------- modal open helpers ---------- */

  function openSourceModal(id) {
    ui.modal = { type: 'source', id: id || null };
    ui.pendingFocus = '#srcTitle';
    render();
  }

  function openNoteModal(id, prefillSourceId) {
    ui.modal = { type: 'note', id: id || null, prefillSourceId: prefillSourceId || null };
    ui.pendingFocus = '#noteTitle';
    render();
  }

  function openProjectModal(id) {
    ui.modal = { type: 'project', id: id || null };
    ui.pendingFocus = '#projName';
    ui.projectMenuOpen = false;
    render();
  }

  function openSettingsModal() {
    ui.modal = { type: 'settings' };
    ui.pendingFocus = '#settingsName';
    render();
  }

  function closeModal() {
    var m = ui.modal;
    ui.modal = (m && m.type === 'confirm' && m.returnTo) ? m.returnTo : null;
    if (ui.modal) {
      ui.pendingFocus = ui.modal.type === 'settings' ? '#settingsName' : ui.modal.type === 'note' ? '#noteTitle' : ui.modal.type === 'project' ? '#projName' : null;
    }
    render();
  }

  function askDeleteSource(id) {
    var project = activeProject();
    var s = project.sources.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    ui.modal = {
      type: 'confirm', kind: 'delete-source', id: id,
      title: 'Delete this source?',
      message: '\u201C' + s.title + '\u201D will be removed from your library. Linked notes are kept but unlinked, and the source is removed from your brief.',
      confirmLabel: 'Delete source', danger: true
    };
    ui.pendingFocus = '[data-autofocus]';
    render();
  }

  function askDeleteNote(id) {
    var project = activeProject();
    var n = project.notes.filter(function (x) { return x.id === id; })[0];
    if (!n) return;
    ui.modal = {
      type: 'confirm', kind: 'delete-note', id: id,
      title: 'Delete this note?',
      message: '\u201C' + n.title + '\u201D will be permanently removed. This can\u2019t be undone.',
      confirmLabel: 'Delete note', danger: true, returnTo: { type: 'note', id: id }
    };
    ui.pendingFocus = '[data-autofocus]';
    render();
  }

  function askDeleteSection(id) {
    ui.modal = {
      type: 'confirm', kind: 'delete-section', id: id,
      title: 'Remove this theme?',
      message: 'The theme, its synthesis, and its evidence links will be removed from the brief. Your sources and notes stay in the library.',
      confirmLabel: 'Remove theme', danger: true
    };
    ui.pendingFocus = '[data-autofocus]';
    render();
  }

  function askDeleteProject(id) {
    var p = state.projects.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    ui.modal = {
      type: 'confirm', kind: 'delete-project', id: id,
      title: 'Delete this project?',
      message: '\u201C' + p.name + '\u201D and its ' + plural(p.sources.length, 'source') + ', ' + plural(p.notes.length, 'note') + ', and brief will be permanently removed.',
      confirmLabel: 'Delete project', danger: true, returnTo: { type: 'project', id: id }
    };
    ui.pendingFocus = '[data-autofocus]';
    render();
  }

  function askResetDemo() {
    ui.modal = {
      type: 'confirm', kind: 'reset-demo',
      title: 'Reset to the demo workspace?',
      message: 'This replaces every project, source, note, and brief with the original YAKDAM demo. Export your workspace first if you want to keep your work.',
      confirmLabel: 'Reset demo', danger: true, returnTo: { type: 'settings' }
    };
    ui.pendingFocus = '[data-autofocus]';
    render();
  }

  function handleConfirm() {
    var m = ui.modal;
    if (!m || m.type !== 'confirm') return;
    var project = activeProject();
    var now = Date.now();

    if (m.kind === 'delete-source') {
      project.sources = project.sources.filter(function (s) { return s.id !== m.id; });
      project.notes.forEach(function (n) { if (n.sourceId === m.id) n.sourceId = null; });
      (project.synthesis.sections || []).forEach(function (sec) {
        sec.sourceIds = (sec.sourceIds || []).filter(function (x) { return x !== m.id; });
      });
      project.updatedAt = now;
      if (ui.drawerSourceId === m.id) ui.drawerSourceId = null;
      ui.modal = null;
      saveState();
      render();
      toast('Source deleted.');
    } else if (m.kind === 'delete-note') {
      project.notes = project.notes.filter(function (n) { return n.id !== m.id; });
      project.updatedAt = now;
      ui.modal = null;
      saveState();
      render();
      toast('Note deleted.');
    } else if (m.kind === 'delete-section') {
      project.synthesis.sections = project.synthesis.sections.filter(function (sec) { return sec.id !== m.id; });
      project.synthesis.updatedAt = now;
      project.updatedAt = now;
      ui.modal = null;
      saveState();
      render();
      toast('Theme removed.');
    } else if (m.kind === 'delete-project') {
      state.projects = state.projects.filter(function (p) { return p.id !== m.id; });
      if (state.activeProjectId === m.id) state.activeProjectId = state.projects[0].id;
      resetAllFilters();
      ui.modal = null;
      ui.view = 'overview';
      ui.animateView = true;
      history.replaceState(null, '', '#/overview');
      saveState();
      render();
      window.scrollTo(0, 0);
      toast('Project deleted.');
    } else if (m.kind === 'reset-demo') {
      state = seedState();
      state.ui = ui;
      resetAllFilters();
      ui.modal = null;
      ui.drawerSourceId = null;
      ui.view = 'overview';
      ui.animateView = true;
      history.replaceState(null, '', '#/overview');
      applyTheme();
      saveState();
      render();
      window.scrollTo(0, 0);
      toast('Demo workspace restored.');
    } else if (m.kind === 'auto-draft') {
      ui.modal = null;
      applyAutoDraft();
    }
  }

  /* ---------- form handlers ---------- */

  function showFormError(message, selector) {
    var err = $('#formError');
    if (err) {
      err.textContent = message;
      err.hidden = false;
    }
    if (selector) {
      var el = $(selector);
      if (el) el.focus();
    }
  }

  function saveSourceForm(form) {
    var project = activeProject();
    var fd = new FormData(form);
    var title = String(fd.get('title') || '').trim();
    var authors = String(fd.get('authors') || '').trim();
    var yearRaw = String(fd.get('year') || '').trim();
    var year = parseInt(yearRaw, 10);
    if (!title) { showFormError('Add a title so you can find this source later.', '#srcTitle'); return; }
    if (!authors) { showFormError('Add an author or organisation \u2014 citations need one.', '#srcAuthors'); return; }
    if (!yearRaw || isNaN(year) || year < 1500 || year > 2100) { showFormError('Add a publication year between 1500 and 2100.', '#srcYear'); return; }

    var data = {
      title: title,
      authors: authors,
      year: year,
      type: TYPE_META[fd.get('type')] ? fd.get('type') : 'Journal',
      venue: String(fd.get('venue') || '').trim(),
      url: normalizeUrlInput(fd.get('url')),
      volume: String(fd.get('volume') || '').trim(),
      issue: String(fd.get('issue') || '').trim(),
      pages: String(fd.get('pages') || '').trim(),
      status: STATUSES.indexOf(fd.get('status')) > -1 ? fd.get('status') : 'Unread',
      relevance: clamp(parseInt(fd.get('relevance'), 10) || 3, 1, 5),
      tags: parseTags(fd.get('tags')),
      finding: String(fd.get('finding') || '').trim(),
      abstract: String(fd.get('abstract') || '').trim()
    };

    var id = form.dataset.id;
    var now = Date.now();
    if (id) {
      var existing = project.sources.filter(function (s) { return s.id === id; })[0];
      if (existing) Object.assign(existing, data, { updatedAt: now });
      project.updatedAt = now;
      ui.modal = null;
      saveState();
      render();
      toast('Source updated.');
    } else {
      var src = Object.assign({ id: uid('src'), createdAt: now, updatedAt: now }, data);
      project.sources.unshift(src);
      project.updatedAt = now;
      ui.modal = null;
      saveState();
      render();
      toast('Source added to your library.');
    }
  }

  function saveNoteForm(form) {
    var project = activeProject();
    var fd = new FormData(form);
    var title = String(fd.get('title') || '').trim();
    var body = String(fd.get('body') || '').trim();
    if (!title) { showFormError('Give this note a short title.', '#noteTitle'); return; }
    if (!body) { showFormError('Write a few lines before saving.', '#noteBody'); return; }
    var sourceId = String(fd.get('sourceId') || '');
    if (!project.sources.some(function (s) { return s.id === sourceId; })) sourceId = '';
    var data = {
      title: title,
      body: body,
      sourceId: sourceId || null,
      tags: parseTags(fd.get('tags')),
      pinned: fd.get('pinned') === 'on'
    };
    var id = form.dataset.id;
    var now = Date.now();
    if (id) {
      var existing = project.notes.filter(function (n) { return n.id === id; })[0];
      if (existing) Object.assign(existing, data, { updatedAt: now });
      project.updatedAt = now;
      ui.modal = null;
      saveState();
      render();
      toast('Note updated.');
    } else {
      var note = Object.assign({ id: uid('note'), createdAt: now, updatedAt: now }, data);
      project.notes.unshift(note);
      project.updatedAt = now;
      ui.modal = null;
      saveState();
      render();
      toast('Note added.');
    }
  }

  function saveProjectForm(form) {
    var fd = new FormData(form);
    var name = String(fd.get('name') || '').trim();
    var question = String(fd.get('question') || '').trim();
    var description = String(fd.get('description') || '').trim();
    if (!name) { showFormError('Give your project a name.', '#projName'); return; }
    if (!question) { showFormError('Add the research question you want to answer.', '#projQuestion'); return; }
    var id = form.dataset.id;
    var now = Date.now();
    if (id) {
      var p = state.projects.filter(function (x) { return x.id === id; })[0];
      if (p) {
        p.name = name; p.question = question; p.description = description; p.updatedAt = now; p.sample = false;
      }
      ui.modal = null;
      saveState();
      render();
      toast('Project updated.');
    } else {
      var project = {
        id: uid('prj'), name: name, question: question, description: description,
        color: PROJECT_COLORS[state.projects.length % PROJECT_COLORS.length],
        sample: false, createdAt: now, updatedAt: now,
        sources: [], notes: [], synthesis: emptySynthesis()
      };
      state.projects.push(project);
      state.activeProjectId = project.id;
      resetProjectFilters();
      ui.modal = null;
      ui.view = 'overview';
      ui.animateView = true;
      history.pushState(null, '', '#/overview');
      saveState();
      render();
      window.scrollTo(0, 0);
      toast('New project created. Add your first source.');
    }
  }

  function saveSettingsForm(form) {
    var fd = new FormData(form);
    var name = String(fd.get('name') || '').trim();
    var role = String(fd.get('role') || '').trim();
    state.user.name = name || state.user.name;
    state.user.role = role || 'Researcher';
    ui.modal = null;
    saveState();
    render();
    toast('Profile updated.');
  }

  function settingsTheme(value) {
    var nameEl = $('#settingsName');
    var roleEl = $('#settingsRole');
    if (nameEl) state.user.name = nameEl.value.trim() || state.user.name;
    if (roleEl) state.user.role = roleEl.value.trim() || state.user.role;
    state.theme = value === 'dark' ? 'dark' : 'light';
    saveState();
    applyTheme();
    ui.pendingFocus = '.theme-option[data-theme-value="' + state.theme + '"]';
    render();
  }

  function handleImport(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || !Array.isArray(parsed.projects) || !parsed.projects.length) throw new Error('Invalid workspace file');
        parsed.version = SCHEMA_VERSION;
        var next = normalizeState(parsed);
        state = next;
        state.ui = ui;
        resetAllFilters();
        ui.modal = null;
        ui.drawerSourceId = null;
        ui.view = 'overview';
        ui.animateView = true;
        history.replaceState(null, '', '#/overview');
        applyTheme();
        saveState();
        render();
        window.scrollTo(0, 0);
        toast('Workspace imported.');
      } catch (err) {
        toast('That file doesn\u2019t look like a YAKDAM workspace export.', 'error');
      }
    };
    reader.onerror = function () { toast('Could not read that file.', 'error'); };
    reader.readAsText(file);
  }

  function exportWorkspace() {
    var payload = JSON.stringify({
      version: SCHEMA_VERSION, theme: state.theme, user: state.user,
      activeProjectId: state.activeProjectId, projects: state.projects
    }, null, 2);
    var ok = downloadFile('yakdam-workspace-' + new Date().toISOString().slice(0, 10) + '.json', payload, 'application/json');
    toast(ok ? 'Workspace exported as JSON.' : 'Download failed in this browser.', ok ? 'success' : 'error');
  }

  /* ---------- synthesis actions ---------- */

  function requestAutoDraft() {
    var project = activeProject();
    if (!project.sources.length) { toast('Add at least one source before drafting.', 'error'); return; }
    var syn = project.synthesis;
    var hasContent = !!(F.trim(syn.thesis) || syn.takeaways.some(function (t) { return F.trim(t); }) || syn.sections.length || syn.gaps.length);
    if (hasContent) {
      ui.modal = {
        type: 'confirm', kind: 'auto-draft',
        title: 'Redraft the brief from evidence?',
        message: 'This replaces your current thesis, takeaways, themes, and gaps with a fresh draft built from ' + plural(project.sources.length, 'source') + '. Your sources and notes stay untouched.',
        confirmLabel: 'Draft the brief', danger: false
      };
      ui.pendingFocus = '[data-autofocus]';
      render();
    } else {
      applyAutoDraft();
    }
  }

  function applyAutoDraft() {
    var project = activeProject();
    var draft = F.autoDraft(project);
    if (!draft) { toast('Add at least one source before drafting.', 'error'); return; }
    project.synthesis = draft;
    project.updatedAt = Date.now();
    ui.modal = null;
    saveState();
    if (ui.view !== 'synthesis') {
      ui.view = 'synthesis';
      history.pushState(null, '', '#/synthesis');
      ui.animateView = true;
      render();
      window.scrollTo(0, 0);
    } else {
      render();
    }
    toast('Brief drafted from ' + plural(project.sources.length, 'source') + '.');
  }

  function scanGaps() {
    var project = activeProject();
    if (!project.sources.length) { toast('Add a source first so there is something to scan.', 'error'); return; }
    var gaps = F.computeGaps(project);
    project.synthesis.gaps = gaps;
    project.synthesis.updatedAt = Date.now();
    project.synthesis.started = true;
    project.updatedAt = Date.now();
    saveState();
    render();
    toast(plural(gaps.length, 'gap') + ' logged in your brief.');
  }

  function startBrief() {
    var project = activeProject();
    project.synthesis.started = true;
    project.synthesis.updatedAt = Date.now();
    project.updatedAt = Date.now();
    saveState();
    ui.pendingFocus = '.thesis-input';
    render();
  }

  function copyBrief() {
    var project = activeProject();
    var md = F.briefToMarkdown(project);
    copyText(md).then(function (ok) {
      toast(ok ? 'Brief copied as Markdown.' : 'Could not access the clipboard \u2014 try Export .md instead.', ok ? 'success' : 'error');
    });
  }

  function exportBrief() {
    var project = activeProject();
    var ok = downloadFile(slugify(project.name) + '-brief.md', F.briefToMarkdown(project), 'text/markdown;charset=utf-8');
    toast(ok ? 'Brief downloaded as Markdown.' : 'Download failed in this browser.', ok ? 'success' : 'error');
  }

  /* ---------- citation actions ---------- */

  function copyCitation(id, btn) {
    var project = activeProject();
    var s = project.sources.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var text = F.formatCitation(s, ui.citationStyle);
    copyText(text).then(function (ok) {
      if (!ok) { toast('Could not access the clipboard.', 'error'); return; }
      toast('Citation copied in ' + F.STYLE_LABELS[ui.citationStyle] + '.');
      if (btn) {
        var original = btn.innerHTML;
        btn.classList.add('copied');
        btn.innerHTML = icon('check', 12) + ' Copied';
        setTimeout(function () {
          if (btn && btn.parentNode) {
            btn.classList.remove('copied');
            btn.innerHTML = original;
          }
        }, 1500);
      }
    });
  }

  function copyAllCitations() {
    var project = activeProject();
    if (!project.sources.length) return;
    var text = project.sources.map(function (s) { return F.formatCitation(s, ui.citationStyle); }).join('\n\n');
    copyText(text).then(function (ok) {
      toast(ok ? plural(project.sources.length, 'citation') + ' copied in ' + F.STYLE_LABELS[ui.citationStyle] + '.' : 'Could not access the clipboard.', ok ? 'success' : 'error');
    });
  }

  function downloadTxt() {
    var project = activeProject();
    if (!project.sources.length) return;
    var body = F.STYLE_LABELS[ui.citationStyle] + ' references \u2014 ' + project.name + '\n\n' +
      project.sources.map(function (s) { return F.formatCitation(s, ui.citationStyle); }).join('\n\n') + '\n';
    var ok = downloadFile(slugify(project.name) + '-references-' + ui.citationStyle + '.txt', body, 'text/plain;charset=utf-8');
    toast(ok ? 'References downloaded.' : 'Download failed in this browser.', ok ? 'success' : 'error');
  }

  function downloadBib() {
    var project = activeProject();
    if (!project.sources.length) return;
    var ok = downloadFile(slugify(project.name) + '-references.bib', F.formatBibtexAll(project.sources), 'application/x-bibtex;charset=utf-8');
    toast(ok ? 'BibTeX file downloaded.' : 'Download failed in this browser.', ok ? 'success' : 'error');
  }

  /* ---------- source actions ---------- */

  function switchProject(id) {
    if (id === state.activeProjectId) { ui.projectMenuOpen = false; render(); return; }
    state.activeProjectId = id;
    resetProjectFilters();
    ui.projectMenuOpen = false;
    ui.modal = null;
    ui.animateView = true;
    saveState();
    render();
    window.scrollTo(0, 0);
  }

  function setSourceStatus(id, status) {
    if (STATUSES.indexOf(status) === -1) return;
    var project = activeProject();
    var s = project.sources.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    s.status = status;
    s.updatedAt = Date.now();
    project.updatedAt = s.updatedAt;
    saveState();
    render();
  }

  function setSourceRelevance(id, value) {
    var project = activeProject();
    var s = project.sources.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    s.relevance = clamp(Number(value) || 3, 1, 5);
    s.updatedAt = Date.now();
    project.updatedAt = s.updatedAt;
    saveState();
    render();
  }

  function addEvidence(sectionId, sourceId) {
    if (!sourceId) return;
    var project = activeProject();
    if (!project.sources.some(function (s) { return s.id === sourceId; })) return;
    var sec = project.synthesis.sections.filter(function (x) { return x.id === sectionId; })[0];
    if (!sec) return;
    if ((sec.sourceIds || []).indexOf(sourceId) === -1) sec.sourceIds.push(sourceId);
    project.synthesis.updatedAt = Date.now();
    project.updatedAt = Date.now();
    saveState();
    render();
  }

  function unlinkEvidence(sectionId, sourceId) {
    var project = activeProject();
    var sec = project.synthesis.sections.filter(function (x) { return x.id === sectionId; })[0];
    if (!sec) return;
    sec.sourceIds = (sec.sourceIds || []).filter(function (x) { return x !== sourceId; });
    project.synthesis.updatedAt = Date.now();
    project.updatedAt = Date.now();
    saveState();
    render();
  }

  /* ---------- event handlers ---------- */

  function onClick(e) {
    var target = e.target.closest('[data-action]');
    if (!target) return;
    var action = target.dataset.action;
    var id = target.dataset.id;

    switch (action) {
      case 'goto':
        navigate(target.dataset.view);
        break;
      case 'open-sidebar':
        ui.sidebarOpen = true;
        ui.pendingFocus = '.sidebar-close';
        render();
        break;
      case 'close-sidebar':
        ui.sidebarOpen = false;
        ui.pendingFocus = '.mobile-menu';
        render();
        break;
      case 'toggle-project-menu':
        ui.projectMenuOpen = !ui.projectMenuOpen;
        render();
        break;
      case 'switch-project':
        switchProject(id);
        break;
      case 'add-source':
        ui.projectMenuOpen = false;
        openSourceModal(null);
        break;
      case 'edit-project':
        ui.projectMenuOpen = false;
        openProjectModal(activeProject().id);
        break;
      case 'new-project':
        openProjectModal(null);
        break;
      case 'add-note':
        ui.projectMenuOpen = false;
        openNoteModal(null, null);
        break;
      case 'edit-note':
        ui.projectMenuOpen = false;
        openNoteModal(id, null);
        break;
      case 'add-note-for-source':
        openNoteModal(null, id);
        break;
      case 'open-source':
        ui.drawerSourceId = id;
        ui.projectMenuOpen = false;
        render();
        break;
      case 'close-drawer':
        ui.drawerSourceId = null;
        render();
        break;
      case 'set-relevance':
        setSourceRelevance(id, target.dataset.value);
        break;
      case 'edit-source':
        openSourceModal(id);
        break;
      case 'ask-delete-source':
        askDeleteSource(id);
        break;
      case 'ask-delete-note':
        askDeleteNote(id);
        break;
      case 'ask-delete-project':
        askDeleteProject(id);
        break;
      case 'ask-reset-demo':
        askResetDemo();
        break;
      case 'confirm-modal':
        handleConfirm();
        break;
      case 'close-modal':
        closeModal();
        break;
      case 'pick-relevance': {
        var picker = target.closest('.rel-picker');
        if (picker) {
          $$('.rel-option', picker).forEach(function (b) {
            var on = b === target;
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          var hidden = picker.parentNode.querySelector('input[name="relevance"]');
          if (hidden) hidden.value = target.dataset.value;
        }
        break;
      }
      case 'toggle-pin': {
        var project = activeProject();
        var note = project.notes.filter(function (n) { return n.id === id; })[0];
        if (note) {
          note.pinned = !note.pinned;
          project.updatedAt = Date.now();
          saveState();
          render();
        }
        break;
      }
      case 'set-source-status':
        ui.sourcesStatus = target.dataset.status;
        render();
        break;
      case 'clear-source-filters':
        ui.sourcesQuery = ''; ui.sourcesStatus = 'all'; ui.sourcesType = 'all'; ui.sourcesTag = 'all'; ui.sourcesSort = 'recent';
        render();
        break;
      case 'filter-tag': {
        var tag = target.dataset.tag;
        ui.sourcesTag = tag;
        ui.sourcesStatus = 'all';
        ui.sourcesType = 'all';
        ui.sourcesQuery = '';
        ui.notesQuery = '';
        navigate('sources');
        break;
      }
      case 'goto-queue':
        ui.sourcesStatus = 'queue'; ui.sourcesType = 'all'; ui.sourcesTag = 'all'; ui.sourcesQuery = '';
        navigate('sources');
        break;
      case 'set-note-filter':
        ui.notesFilter = target.dataset.filter;
        render();
        break;
      case 'clear-note-filters':
        ui.notesQuery = ''; ui.notesFilter = 'all'; ui.notesTag = 'all'; ui.notesSort = 'recent';
        render();
        break;
      case 'add-takeaway': {
        var p = activeProject();
        p.synthesis.takeaways.push('');
        p.synthesis.started = true;
        p.synthesis.updatedAt = Date.now();
        p.updatedAt = Date.now();
        saveState();
        ui.pendingFocus = '[data-bind="takeaway"][data-index="' + (p.synthesis.takeaways.length - 1) + '"]';
        render();
        break;
      }
      case 'remove-takeaway': {
        var p2 = activeProject();
        p2.synthesis.takeaways.splice(Number(target.dataset.index), 1);
        p2.synthesis.updatedAt = Date.now();
        p2.updatedAt = Date.now();
        saveState();
        render();
        break;
      }
      case 'add-section': {
        var p3 = activeProject();
        var newId = uid('sec');
        p3.synthesis.sections.push({ id: newId, title: '', body: '', sourceIds: [] });
        p3.synthesis.started = true;
        p3.synthesis.updatedAt = Date.now();
        p3.updatedAt = Date.now();
        saveState();
        ui.pendingFocus = '[data-bind="section-title"][data-section="' + newId + '"]';
        render();
        break;
      }
      case 'remove-section': {
        var secId = target.dataset.section;
        var p4 = activeProject();
        var sec = p4.synthesis.sections.filter(function (s) { return s.id === secId; })[0];
        if (!sec) break;
        if (F.trim(sec.title) || F.trim(sec.body)) {
          askDeleteSection(secId);
        } else {
          p4.synthesis.sections = p4.synthesis.sections.filter(function (s) { return s.id !== secId; });
          p4.synthesis.updatedAt = Date.now();
          p4.updatedAt = Date.now();
          saveState();
          render();
        }
        break;
      }
      case 'unlink-evidence':
        unlinkEvidence(target.dataset.section, id);
        break;
      case 'auto-draft':
        requestAutoDraft();
        break;
      case 'scan-gaps':
        scanGaps();
        break;
      case 'start-brief':
        startBrief();
        break;
      case 'copy-brief':
        copyBrief();
        break;
      case 'export-brief':
        exportBrief();
        break;
      case 'set-style':
        ui.citationStyle = ['apa', 'mla', 'chicago'].indexOf(target.dataset.style) > -1 ? target.dataset.style : 'apa';
        render();
        break;
      case 'copy-citation':
        copyCitation(id, target);
        break;
      case 'copy-all-citations':
        copyAllCitations();
        break;
      case 'download-txt':
        downloadTxt();
        break;
      case 'download-bib':
        downloadBib();
        break;
      case 'clear-citation-query':
        ui.citationQuery = '';
        render();
        break;
      case 'open-palette':
        openPalette();
        break;
      case 'close-palette':
        closePalette();
        break;
      case 'palette-pick':
        palettePick(Number(target.dataset.idx));
        break;
      case 'toggle-theme':
        toggleTheme();
        break;
      case 'open-settings':
        openSettingsModal();
        break;
      case 'settings-theme':
        settingsTheme(target.dataset.themeValue);
        break;
      case 'export-workspace':
        exportWorkspace();
        break;
      case 'trigger-import': {
        var fileInput = document.getElementById('importFile');
        if (fileInput) fileInput.click();
        break;
      }
      default:
        break;
    }
  }

  function onChange(e) {
    var t = e.target;
    if (t.id === 'importFile') {
      handleImport(t.files && t.files[0]);
      t.value = '';
      return;
    }
    var ch = t.dataset.change;
    if (!ch) return;
    if (ch === 'source-type') { ui.sourcesType = t.value; render(); }
    else if (ch === 'source-tag') { ui.sourcesTag = t.value; render(); }
    else if (ch === 'source-sort') { ui.sourcesSort = t.value; render(); }
    else if (ch === 'note-tag') { ui.notesTag = t.value; render(); }
    else if (ch === 'note-sort') { ui.notesSort = t.value; render(); }
    else if (ch === 'drawer-status') { setSourceStatus(t.dataset.id, t.value); }
    else if (ch === 'add-evidence') { addEvidence(t.dataset.section, t.value); }
  }

  function onInput(e) {
    var t = e.target;
    if (t.id === 'paletteInput') {
      onPaletteInput(t.value);
      return;
    }
    var s = t.dataset.search;
    if (s === 'sources') { ui.sourcesQuery = t.value; renderSourceList(); return; }
    if (s === 'notes') { ui.notesQuery = t.value; renderNoteList(); return; }
    if (s === 'citations') { ui.citationQuery = t.value; renderCitationList(); return; }
    var bind = t.dataset.bind;
    if (bind) handleSynthesisInput(t, bind);
  }

  function onSubmit(e) {
    var form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    var kind = form.dataset.form;
    if (kind === 'source') saveSourceForm(form);
    else if (kind === 'note') saveNoteForm(form);
    else if (kind === 'project') saveProjectForm(form);
    else if (kind === 'settings') saveSettingsForm(form);
  }

  function onKeydown(e) {
    var key = e.key;
    var mod = e.metaKey || e.ctrlKey;

    if (mod && key.toLowerCase() === 'k') {
      e.preventDefault();
      if (ui.paletteOpen) closePalette(); else openPalette();
      return;
    }

    if (key === 'Escape') {
      if (ui.paletteOpen) { e.preventDefault(); closePalette(); return; }
      if (ui.modal) { e.preventDefault(); closeModal(); return; }
      if (ui.drawerSourceId) { e.preventDefault(); ui.drawerSourceId = null; render(); return; }
      if (ui.projectMenuOpen) { e.preventDefault(); ui.projectMenuOpen = false; render(); return; }
      if (ui.sidebarOpen) { e.preventDefault(); ui.sidebarOpen = false; render(); return; }
      return;
    }

    if (mod && key === 'Enter') {
      var form = document.querySelector('.modal form');
      if (form) {
        e.preventDefault();
        if (form.requestSubmit) form.requestSubmit(); else form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }
      return;
    }

    if (ui.paletteOpen && document.activeElement && document.activeElement.id === 'paletteInput') {
      if (key === 'ArrowDown') {
        e.preventDefault();
        if (ui.paletteItems.length) { ui.paletteIndex = (ui.paletteIndex + 1) % ui.paletteItems.length; updatePaletteSelection(); }
        return;
      }
      if (key === 'ArrowUp') {
        e.preventDefault();
        if (ui.paletteItems.length) { ui.paletteIndex = (ui.paletteIndex - 1 + ui.paletteItems.length) % ui.paletteItems.length; updatePaletteSelection(); }
        return;
      }
      if (key === 'Enter') {
        e.preventDefault();
        palettePick(ui.paletteIndex);
        return;
      }
    }

    if (key === 'Tab') {
      var layer = ui.paletteOpen ? $('.palette') : (ui.modal ? $('.modal') : null);
      if (layer) {
        var focusables = $$('a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', layer).filter(function (el) {
          return el.offsetParent !== null || el === document.activeElement;
        });
        if (focusables.length) {
          var first = focusables[0];
          var last = focusables[focusables.length - 1];
          if (e.shiftKey && (document.activeElement === first || !layer.contains(document.activeElement))) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && (document.activeElement === last || !layer.contains(document.activeElement))) {
            e.preventDefault();
            first.focus();
          }
        }
      }
      return;
    }

    if ((key === 'Enter' || key === ' ') && document.activeElement && document.activeElement.matches('[data-action][role="button"]')) {
      e.preventDefault();
      document.activeElement.click();
    }
  }

  /* ---------- boot ---------- */

  var app = document.getElementById('app');

  function boot() {
    applyTheme();
    var hashView = parseHash();
    ui.view = hashView;
    if (!location.hash) history.replaceState(null, '', '#/overview');

    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('input', onInput);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('keydown', onKeydown);

    document.addEventListener('click', function (e) {
      if (ui.projectMenuOpen && !e.target.closest('.project-switch')) {
        ui.projectMenuOpen = false;
        render();
      }
    });

    window.addEventListener('popstate', function () {
      ui.view = parseHash();
      ui.drawerSourceId = null;
      ui.modal = null;
      ui.paletteOpen = false;
      ui.projectMenuOpen = false;
      ui.sidebarOpen = false;
      ui.animateView = true;
      render();
      window.scrollTo(0, 0);
    });

    render();
  }

  boot();

  /* A tiny debugging / testing surface. Harmless in production. */
  window.Yakdam = {
    getState: function () { return state; },
    getUI: function () { return ui; },
    format: F
  };
})();
