/* YAKDAM — pure research logic: citations, synthesis drafting, evidence analysis.
   Works in the browser (window.YakdamFormat) and in Node (require) for tests. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.YakdamFormat = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var TYPE_ORDER = ['Journal', 'Book', 'Report', 'Web', 'Interview', 'Dataset'];
  var STYLES = ['apa', 'mla', 'chicago'];
  var STYLE_LABELS = { apa: 'APA 7', mla: 'MLA 9', chicago: 'Chicago 17' };

  /* ---------- text helpers ---------- */

  function trim(s) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  }

  function trimPeriod(s) {
    return trim(s).replace(/[.]+$/, '');
  }

  function ensurePeriod(s) {
    var t = trim(s);
    if (!t) return '';
    return /[.?!]$/.test(t) ? t : t + '.';
  }

  function quoteTitle(title) {
    var t = trim(title);
    if (!t) return '""';
    var inner = /[.?!]$/.test(t) ? t : t + '.';
    return '"' + inner + '"';
  }

  function cap(s) {
    var t = trim(s);
    return t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
  }

  function lowerFirst(s) {
    var t = trim(s);
    if (!t) return '';
    // Keep acronyms intact (e.g. "AI", "HR", "US").
    if (/^[A-Z]{2,}/.test(t)) return t;
    return t.charAt(0).toLowerCase() + t.slice(1);
  }

  function firstSurname(authors) {
    var a = trim(authors);
    if (!a) return 'Anon.';
    var first = a.split(';')[0].split(/\s*&\s*/)[0];
    if (first.indexOf(',') > -1) {
      return trim(first.split(',')[0]);
    }
    // Organisational authors ("Fieldwork Institute") stay whole unless long.
    return first;
  }

  function mlaAuthors(authors) {
    var a = trim(authors);
    if (!a) return '';
    if (a.indexOf('&') === -1) return a;
    var parts = a.split(/\s*&\s*/);
    if (parts.length === 2) {
      var first = parts[0].replace(/[,\s]+$/, '');
      var second = trim(parts[1]);
      var m = second.match(/^([^,]+),\s*(.+?)\.?$/);
      if (m) second = m[2].replace(/\.$/, '') + '. ' + m[1];
      return first + ', and ' + second;
    }
    return a.replace(/\s*&\s*/g, ' and ');
  }

  function bibAuthor(authors) {
    return trim(authors).replace(/\s*,?\s*&\s*/g, ' and ');
  }

  function safeUrl(url) {
    var u = trim(url);
    if (!u) return '';
    if (/^https?:\/\//i.test(u)) return u;
    if (/^doi:\s*/i.test(u)) return 'https://doi.org/' + u.replace(/^doi:\s*/i, '');
    if (/^10\.\d{4,9}\//.test(u)) return 'https://doi.org/' + u;
    return '';
  }

  function ascii(s) {
    return String(s || '')
      .replace(/ø/g, 'o').replace(/Ø/g, 'O')
      .replace(/æ/g, 'ae').replace(/Æ/g, 'Ae')
      .replace(/œ/g, 'oe').replace(/Œ/g, 'Oe')
      .replace(/ß/g, 'ss').replace(/ł/g, 'l').replace(/Ł/g, 'L')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9]/g, '');
  }

  /* ---------- citation formatting ---------- */

  function apa(source) {
    var a = ensurePeriod(source.authors || 'Anon.');
    var y = source.year ? '(' + source.year + ').' : '(n.d.).';
    var type = source.type || 'Journal';
    var title = (type === 'Interview' || type === 'Dataset') ? trimPeriod(source.title || 'Untitled') : ensurePeriod(source.title || 'Untitled');
    var venue = trim(source.venue);
    var url = trim(source.url);
    var tail = '';

    if (type === 'Journal') {
      var loc = '';
      if (source.volume) loc += ', ' + trim(source.volume);
      if (source.issue) loc += '(' + trim(source.issue) + ')';
      if (source.pages) loc += ', ' + trim(source.pages);
      tail = venue ? ' ' + venue + loc + '.' : '';
    } else if (type === 'Interview') {
      tail = ' [Interview].' + (venue ? ' ' + ensurePeriod(venue) : '');
    } else if (type === 'Dataset') {
      tail = ' [Data set].' + (venue ? ' ' + ensurePeriod(venue) : '');
    } else {
      // Book, Report, Web — publisher / site name appears once.
      if (venue && venue.toLowerCase() !== trim(source.authors).toLowerCase()) {
        tail = ' ' + ensurePeriod(venue);
      }
    }
    return (a + ' ' + y + ' ' + title + tail + (url ? ' ' + url : '')).replace(/\s+/g, ' ').trim();
  }

  function mla(source) {
    var a = trim(mlaAuthors(source.authors)) || 'Anon.';
    var title = source.title || 'Untitled';
    var venue = trim(source.venue);
    var year = source.year || 'n.d.';
    var url = trim(source.url);
    var type = source.type || 'Journal';
    var out;

    a = ensurePeriod(a);
    if (type === 'Journal') {
      out = a + ' ' + quoteTitle(title) + ' ' + (venue || '') +
        (source.volume ? ', vol. ' + trim(source.volume) : '') +
        (source.issue ? ', no. ' + trim(source.issue) : '') +
        ', ' + year +
        (source.pages ? ', pp. ' + trim(source.pages) : '') + '.';
    } else if (type === 'Interview') {
      out = a + ' ' + quoteTitle(title) + ' Interview' + (venue ? ', ' + venue : '') + ', ' + year + '.';
    } else if (type === 'Book' || type === 'Dataset') {
      out = a + ' ' + ensurePeriod(title) + ' ' + (venue ? venue + ', ' : '') + year + '.';
    } else {
      out = a + ' ' + quoteTitle(title) + ' ' + (venue ? venue + ', ' : '') + year + '.';
    }
    return (out + (url ? ' ' + url : '')).replace(/\s+/g, ' ').trim();
  }

  function chicago(source) {
    var a = trim(mlaAuthors(source.authors)) || 'Anon.';
    var title = source.title || 'Untitled';
    var venue = trim(source.venue);
    var year = source.year || 'n.d.';
    var url = trim(source.url);
    var type = source.type || 'Journal';
    var out;
    a = ensurePeriod(a);

    if (type === 'Journal') {
      out = a + ' ' + quoteTitle(title) + ' ' + (venue || '') +
        (source.volume ? ' ' + trim(source.volume) : '') +
        (source.issue ? ', no. ' + trim(source.issue) : '') +
        ' (' + year + ')' +
        (source.pages ? ': ' + trim(source.pages) : '') + '.';
    } else if (type === 'Interview') {
      out = a + ' ' + quoteTitle(title) + ' Interview' + (venue ? ', ' + venue : '') + ', ' + year + '.';
    } else if (type === 'Book' || type === 'Dataset') {
      out = a + ' ' + ensurePeriod(title) + ' ' + (venue ? venue + ', ' : '') + year + '.';
    } else {
      out = a + ' ' + quoteTitle(title) + ' ' + (venue ? venue + ', ' : '') + year + '.';
    }
    return (out + (url ? ' ' + url : '')).replace(/\s+/g, ' ').trim();
  }

  function formatCitation(source, style) {
    if (!source) return '';
    if (style === 'mla') return mla(source);
    if (style === 'chicago') return chicago(source);
    return apa(source);
  }

  function citationCompleteness(source) {
    var missing = [];
    if (!trim(source.authors)) missing.push('authors');
    if (!source.year) missing.push('year');
    if (!trim(source.title)) missing.push('title');
    if (!trim(source.venue) && !trim(source.url)) missing.push('venue or URL');
    return { complete: missing.length === 0, missing: missing };
  }

  function bibKey(source, used) {
    var first = ascii(firstSurname(source.authors)).toLowerCase() || 'anon';
    var year = ascii(source.year) || 'nd';
    var stop = { a: 1, an: 1, the: 1, of: 1, on: 1, in: 1, and: 1, for: 1, to: 1 };
    var words = trim(source.title).toLowerCase().split(/\s+/).map(ascii).filter(function (w) {
      return w && !stop[w];
    });
    var base = first + year + (words[0] || 'untitled');
    var key = base;
    var i = 0;
    while (used && used[key]) {
      i += 1;
      key = base + String.fromCharCode(96 + i);
    }
    if (used) used[key] = true;
    return key;
  }

  function bibEscape(s) {
    return trim(s).replace(/[{}]/g, '');
  }

  function formatBibtex(source, usedKeys) {
    var type = source.type || 'Journal';
    var kind = type === 'Journal' ? 'article' : type === 'Book' ? 'book' : type === 'Report' ? 'techreport' : 'misc';
    var lines = ['@' + kind + '{' + bibKey(source, usedKeys) + ','];
    lines.push('  author = {' + bibEscape(bibAuthor(source.authors || 'Anon.')) + '},');
    lines.push('  title = {' + bibEscape(source.title || 'Untitled') + '},');
    if (source.year) lines.push('  year = {' + bibEscape(source.year) + '},');
    if (type === 'Journal') {
      if (source.venue) lines.push('  journal = {' + bibEscape(source.venue) + '},');
      if (source.volume) lines.push('  volume = {' + bibEscape(source.volume) + '},');
      if (source.issue) lines.push('  number = {' + bibEscape(source.issue) + '},');
      if (source.pages) lines.push('  pages = {' + bibEscape(source.pages).replace(/\s*[\u2013\u2014-]\s*/g, '--') + '},');
    } else if (type === 'Book') {
      if (source.venue) lines.push('  publisher = {' + bibEscape(source.venue) + '},');
    } else if (type === 'Report') {
      if (source.venue) lines.push('  institution = {' + bibEscape(source.venue) + '},');
    } else {
      if (source.venue) lines.push('  howpublished = {' + bibEscape(source.venue) + '},');
    }
    if (source.url) lines.push('  url = {' + bibEscape(source.url) + '},');
    lines.push('}');
    return lines.join('\n');
  }

  function formatBibtexAll(sources) {
    var used = {};
    return sources.map(function (s) { return formatBibtex(s, used); }).join('\n\n') + '\n';
  }

  /* ---------- evidence analysis ---------- */

  function themeCounts(sources) {
    var counts = {};
    (sources || []).forEach(function (s) {
      (s.tags || []).forEach(function (tag) {
        var t = trim(tag);
        if (!t) return;
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return Object.keys(counts).map(function (tag) {
      return { tag: tag, count: counts[tag] };
    }).sort(function (a, b) {
      return b.count - a.count || a.tag.localeCompare(b.tag);
    });
  }

  function matrixData(sources, maxThemes) {
    var allThemes = themeCounts(sources);
    var themes = allThemes.slice(0, maxThemes || 6);
    var present = {};
    (sources || []).forEach(function (s) { present[s.type] = true; });
    var types = TYPE_ORDER.filter(function (t) { return present[t]; });
    var rows = themes.map(function (theme) {
      var cells = {};
      types.forEach(function (t) { cells[t] = 0; });
      (sources || []).forEach(function (s) {
        if ((s.tags || []).indexOf(theme.tag) > -1 && cells[s.type] != null) cells[s.type] += 1;
      });
      return { tag: theme.tag, count: theme.count, cells: cells };
    });
    return { themes: themes, types: types, rows: rows, totalThemes: allThemes.length };
  }

  function sourceTypeMix(sources) {
    var counts = {};
    (sources || []).forEach(function (s) { counts[s.type] = (counts[s.type] || 0) + 1; });
    return TYPE_ORDER.filter(function (t) { return counts[t]; }).map(function (t) {
      return { type: t, count: counts[t] };
    }).sort(function (a, b) { return b.count - a.count; });
  }

  function computeGaps(project) {
    var sources = project.sources || [];
    var notes = project.notes || [];
    var gaps = [];
    if (!sources.length) return gaps;

    var queue = sources.filter(function (s) { return s.status !== 'Synthesized'; });
    if (queue.length) {
      gaps.push(queue.length + ' source' + (queue.length === 1 ? ' is' : 's are') +
        ' still unread or in progress — synthesize ' + (queue.length === 1 ? 'it' : 'them') +
        ' before treating the evidence base as complete.');
    }

    var linked = {};
    notes.forEach(function (n) { if (n.sourceId) linked[n.sourceId] = true; });
    var unlinked = sources.filter(function (s) { return !linked[s.id]; });
    if (unlinked.length) {
      gaps.push(unlinked.length + ' source' + (unlinked.length === 1 ? ' has' : 's have') +
        ' no linked notes yet — capture what each one changes in your thinking.');
    }

    var thisYear = new Date().getFullYear();
    var old = sources.filter(function (s) { return s.year && thisYear - Number(s.year) > 5; });
    if (old.length) {
      gaps.push(old.length + ' source' + (old.length === 1 ? ' is' : 's are') +
        ' more than five years old; check whether the findings still hold.');
    }

    var singles = themeCounts(sources).filter(function (t) { return t.count === 1; });
    if (singles.length) {
      gaps.push('Only one source supports \u201C' + singles[0].tag + '\u201D — look for a confirming or contradicting study.');
    }

    var hasPrimary = sources.some(function (s) { return s.type === 'Interview' || s.type === 'Dataset'; });
    if (!hasPrimary) {
      gaps.push('No primary data (interviews or datasets) yet — the argument leans entirely on published sources.');
    }

    var types = {};
    sources.forEach(function (s) { types[s.type] = true; });
    if (Object.keys(types).length < 2) {
      gaps.push('All evidence comes from one type of source — broaden the evidence base.');
    }

    if (!gaps.length) {
      gaps.push('No structural gaps detected. Add a counter-example to stress-test the thesis.');
    }
    return gaps.slice(0, 4);
  }

  function calcCoverage(syn) {
    syn = syn || {};
    var thesis = !!(syn.thesis && trim(syn.thesis));
    var takeaways = (syn.takeaways || []).filter(function (t) { return trim(t); });
    var sections = (syn.sections || []).filter(function (s) { return trim(s.title) || trim(s.body); });
    var gaps = (syn.gaps || []).filter(function (g) { return trim(g); });
    var checks = {
      thesis: thesis,
      takeaways: takeaways.length >= 3,
      sections: sections.length >= 2,
      gaps: gaps.length >= 1
    };
    var points = (thesis ? 25 : 0) +
      Math.min(takeaways.length, 3) / 3 * 25 +
      Math.min(sections.length, 2) / 2 * 30 +
      (gaps.length ? 20 : 0);
    return {
      pct: Math.round(points),
      checks: checks,
      counts: { takeaways: takeaways.length, sections: sections.length, gaps: gaps.length }
    };
  }

  function computeHealth(project) {
    var sources = project.sources || [];
    var notes = project.notes || [];
    if (!sources.length) {
      return { score: 0, label: 'No evidence yet', parts: null };
    }
    var n = sources.length;
    var breadth = Math.min(n / 8, 1) * 20;
    var synthCount = sources.filter(function (s) { return s.status === 'Synthesized'; }).length;
    var synth = synthCount / n * 25;

    var validIds = {};
    sources.forEach(function (s) { validIds[s.id] = true; });
    var linked = {};
    notes.forEach(function (note) { if (note.sourceId && validIds[note.sourceId]) linked[note.sourceId] = true; });
    var notesScore = Object.keys(linked).length / n * 20;

    var thisYear = new Date().getFullYear();
    var recentCount = sources.filter(function (s) {
      var y = Number(s.year);
      return y && thisYear - y <= 5;
    }).length;
    var recency = recentCount / n * 15;

    var types = {};
    sources.forEach(function (s) { types[s.type] = true; });
    var diversity = Math.min(Object.keys(types).length / 4, 1) * 10;
    var brief = calcCoverage(project.synthesis).pct / 100 * 10;

    var score = Math.round(breadth + synth + notesScore + recency + diversity + brief);
    score = Math.max(0, Math.min(100, score));
    var label = score >= 80 ? 'Strong' : score >= 55 ? 'Developing' : score >= 30 ? 'Emerging' : 'Thin';
    return {
      score: score,
      label: label,
      parts: {
        breadth: breadth,
        synthesis: synth,
        notes: notesScore,
        recency: recency,
        diversity: diversity,
        brief: brief
      }
    };
  }

  /* ---------- auto-draft ---------- */

  function autoDraft(project) {
    var sources = (project.sources || []).slice();
    if (!sources.length) return null;
    var notes = project.notes || [];

    var ranked = sources.slice().sort(function (a, b) {
      var sa = a.status === 'Synthesized' ? 1 : 0;
      var sb = b.status === 'Synthesized' ? 1 : 0;
      return (sb - sa) || ((b.relevance || 0) - (a.relevance || 0)) || ((b.updatedAt || 0) - (a.updatedAt || 0));
    });

    var themes = themeCounts(sources).slice(0, 3).map(function (t) { return t.tag; });
    var top = ranked[0];
    var topFinding = trim(top.finding) || trim(top.title);
    var themeClause = '';
    if (themes.length >= 2) {
      themeClause = 'Across the library, ' + lowerFirst(themes[0]) + ', ' + lowerFirst(themes[1]) +
        (themes[2] ? ', and ' + lowerFirst(themes[2]) : '') + ' do most of the explanatory work.';
    } else if (themes.length === 1) {
      themeClause = 'The library keeps returning to ' + lowerFirst(themes[0]) + '.';
    } else {
      themeClause = 'Shared themes have not surfaced yet — tag your sources to sharpen the synthesis.';
    }
    var thesis = 'The weight of ' + sources.length + ' source' + (sources.length === 1 ? '' : 's') +
      ' points to a clear throughline: ' + lowerFirst(trimPeriod(topFinding)) + '. ' + themeClause;

    var takeaways = [];
    ranked.forEach(function (s) {
      if (takeaways.length >= 3) return;
      if (!trim(s.finding)) return;
      takeaways.push(trimPeriod(s.finding) + ' — ' + firstSurname(s.authors) + ' (' + (s.year || 'n.d.') + ')');
    });
    var queue = sources.filter(function (s) { return s.status !== 'Synthesized'; });
    if (takeaways.length < 3 && queue.length) {
      takeaways.push(queue.length + ' source' + (queue.length === 1 ? ' is' : 's are') +
        ' still awaiting synthesis, so this read is provisional');
    }
    var typeMix = sourceTypeMix(sources);
    if (takeaways.length < 3) {
      takeaways.push('The evidence base spans ' + typeMix.length + ' source type' + (typeMix.length === 1 ? '' : 's') +
        '; treat the conclusion as directional until more data arrives');
    }
    if (takeaways.length < 3) {
      takeaways.push('Re-read the argument against your original question: ' + trim(project.question || 'what are you trying to understand?'));
    }

    var sections = [];
    var stamp = Date.now();
    var seenGroups = {};
    // A single source cannot support multiple independent themes yet.
    var sectionThemes = sources.length < 2 ? [] : themes;
    sectionThemes.forEach(function (theme) {
      var group = sources.filter(function (s) { return (s.tags || []).indexOf(theme) > -1; }).sort(function (a, b) {
        var sa = a.status === 'Synthesized' ? 1 : 0;
        var sb = b.status === 'Synthesized' ? 1 : 0;
        return (sb - sa) || ((b.relevance || 0) - (a.relevance || 0));
      }).slice(0, 3);
      var signature = group.map(function (s) { return s.id; }).sort().join('|');
      if (!group.length || seenGroups[signature]) return;
      seenGroups[signature] = true;
      var body = group.map(function (s) {
        var verb = s.status === 'Synthesized' ? 'found' : 'reports';
        var finding = trim(s.finding) || trim(s.title);
        return firstSurname(s.authors) + ' (' + (s.year || 'n.d.') + ') ' + verb + ' that ' + lowerFirst(trimPeriod(finding)) + '.';
      }).join(' ');
      sections.push({
        id: 'sec-' + stamp + '-' + sections.length,
        title: cap(theme),
        body: body,
        sourceIds: group.map(function (s) { return s.id; })
      });
    });

    if (!sections.length) {
      var group = ranked.slice(0, 3);
      sections.push({
        id: 'sec-' + stamp + '-0',
        title: 'What the evidence says',
        body: group.map(function (s) {
          var verb = s.status === 'Synthesized' ? 'found' : 'reports';
          return firstSurname(s.authors) + ' (' + (s.year || 'n.d.') + ') ' + verb + ' that ' +
            lowerFirst(trimPeriod(trim(s.finding) || trim(s.title))) + '.';
        }).join(' '),
        sourceIds: group.map(function (s) { return s.id; })
      });
    }

    return {
      thesis: thesis,
      takeaways: takeaways.slice(0, 3),
      sections: sections,
      gaps: computeGaps(project),
      started: true,
      updatedAt: Date.now()
    };
  }

  function briefToMarkdown(project) {
    var syn = project.synthesis || {};
    var map = {};
    (project.sources || []).forEach(function (s) { map[s.id] = s; });
    var lines = [];
    lines.push('# ' + trim(project.name || 'Research brief'));
    lines.push('');
    if (project.question) {
      lines.push('> ' + trim(project.question));
      lines.push('');
    }
    lines.push('*Working brief · updated ' + new Date(syn.updatedAt || Date.now()).toLocaleDateString('en-GB', {
      day: 'numeric', month: 'long', year: 'numeric'
    }) + ' · ' + (project.sources || []).length + ' sources*');
    lines.push('');
    lines.push('## Thesis');
    lines.push('');
    lines.push(trim(syn.thesis) || '_Not drafted yet._');
    lines.push('');
    lines.push('## Key takeaways');
    lines.push('');
    var takeaways = syn.takeaways || [];
    if (takeaways.length) {
      takeaways.forEach(function (t, i) { lines.push((i + 1) + '. ' + trim(t)); });
    } else {
      lines.push('_No takeaways yet._');
    }
    lines.push('');
    lines.push('## Themes & evidence');
    lines.push('');
    var sections = syn.sections || [];
    if (sections.length) {
      sections.forEach(function (sec) {
        lines.push('### ' + (trim(sec.title) || 'Untitled theme'));
        lines.push('');
        lines.push(trim(sec.body) || '_No synthesis written yet._');
        lines.push('');
        var refs = (sec.sourceIds || []).map(function (id) { return map[id]; }).filter(Boolean);
        if (refs.length) {
          lines.push('**Evidence:** ' + refs.map(function (s) {
            return firstSurname(s.authors) + ' (' + (s.year || 'n.d.') + ')';
          }).join('; '));
          lines.push('');
        }
      });
    } else {
      lines.push('_No themes drafted yet._');
      lines.push('');
    }
    lines.push('## Gaps to pressure-test');
    lines.push('');
    var gaps = syn.gaps || [];
    if (gaps.length) {
      gaps.forEach(function (g) { lines.push('- ' + trim(g)); });
    } else {
      lines.push('_No gaps logged yet._');
    }
    lines.push('');
    lines.push('---');
    lines.push('Drafted in YAKDAM · Research OS');
    lines.push('');
    return lines.join('\n');
  }

  return {
    TYPE_ORDER: TYPE_ORDER,
    STYLES: STYLES,
    STYLE_LABELS: STYLE_LABELS,
    trim: trim,
    trimPeriod: trimPeriod,
    ensurePeriod: ensurePeriod,
    quoteTitle: quoteTitle,
    cap: cap,
    lowerFirst: lowerFirst,
    firstSurname: firstSurname,
    mlaAuthors: mlaAuthors,
    safeUrl: safeUrl,
    formatCitation: formatCitation,
    citationCompleteness: citationCompleteness,
    formatBibtex: formatBibtex,
    formatBibtexAll: formatBibtexAll,
    themeCounts: themeCounts,
    matrixData: matrixData,
    sourceTypeMix: sourceTypeMix,
    computeGaps: computeGaps,
    calcCoverage: calcCoverage,
    computeHealth: computeHealth,
    autoDraft: autoDraft,
    briefToMarkdown: briefToMarkdown
  };
});
