/* =========================================================
   Peakfield dashboard: web version of the Power BI report.
   Data: assets/data/peakfield-data.js (aggregated from the model).
   Measures follow the DAX definitions listed on the page.
   ========================================================= */
(function () {
  'use strict';

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var SVG = 'http://www.w3.org/2000/svg';
  function svg(tag, attrs, text) {
    var n = document.createElementNS(SVG, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- Live Power BI embed (optional) ---------- */
  (function initEmbed() {
    var slot = $('[data-pbi-embed]');
    if (!slot) return;
    var url = (slot.getAttribute('data-pbi-embed') || '').trim();
    // Only a Power BI "Publish to web" or embed link is accepted
    if (!/^https:\/\/app\.powerbi\.com\/(view|reportEmbed)\?/.test(url)) return;
    var frame = el('div', 'pbi-frame');
    var iframe = document.createElement('iframe');
    iframe.src = url;
    iframe.title = slot.getAttribute('data-pbi-title') || 'Power BI report';
    iframe.loading = 'lazy';
    iframe.allowFullscreen = true;
    frame.appendChild(iframe);
    var p = el('p', 'shot-cap');
    var a = el('a', 'text-link', 'Open the report in a new tab');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    p.appendChild(document.createTextNode('Live report from Power BI. '));
    p.appendChild(a);
    slot.appendChild(frame);
    slot.appendChild(p);
    slot.hidden = false;
  })();

  var D = window.PEAKFIELD;
  var root = $('[data-dash]');
  if (!D || !root) return;

  /* ---------- Data helpers ---------- */
  var DIM = {}; D.dims.forEach(function (d, i) { DIM[d] = i; });
  var NDIM = D.dims.length;
  var M = {}; D.measures.forEach(function (m, i) { M[m] = NDIM + i; });
  var MONTHS = { '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec' };

  function sum(rows, m) { var t = 0, c = M[m]; for (var i = 0; i < rows.length; i++) t += rows[i][c]; return t; }
  function where(rows, dim, values) {
    var c = DIM[dim], list = D.lists[dim];
    return rows.filter(function (r) { return values.indexOf(list[r[c]]) !== -1; });
  }
  function groups(rows, dim) {
    return D.lists[dim].map(function (name, ix) {
      var c = DIM[dim];
      return { name: name, rows: rows.filter(function (r) { return r[c] === ix; }) };
    });
  }
  function div(a, b) { return b ? a / b : null; }

  var nf = new Intl.NumberFormat('en-CA');
  function int(n) { return nf.format(Math.round(n)); }
  function money(n) { return n == null ? 'n/a' : '$' + nf.format(Math.round(n)); }
  function compact(n) {
    if (n == null) return 'n/a';
    var a = Math.abs(n);
    if (a >= 1e6) return '$' + (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
    if (a >= 1e4) return '$' + Math.round(n / 1e3) + 'K';
    return '$' + nf.format(Math.round(n));
  }
  function pct(x) { return x == null ? 'n/a' : Math.round(x * 100) + '%'; }

  /* ---------- Tooltip (extra detail on hover; every value is also printed or in the table) ---------- */
  var tip = $('[data-viz-tip]');
  function showTip(evt, title, lines) {
    if (!tip) return;
    tip.textContent = '';
    tip.appendChild(el('b', '', title));
    lines.forEach(function (l) {
      var row = el('span', 'viz-tip-row');
      if (l.key) { var k = el('i', 'key ' + l.key); row.appendChild(k); }
      row.appendChild(el('strong', '', l.value));
      row.appendChild(document.createTextNode(' ' + l.label));
      tip.appendChild(row);
    });
    tip.hidden = false;
    var pad = 14, w = tip.offsetWidth, h = tip.offsetHeight;
    var x = evt.clientX + pad, y = evt.clientY + pad;
    if (x + w > window.innerWidth - 8) x = evt.clientX - w - pad;
    if (y + h > window.innerHeight - 8) y = evt.clientY - h - pad;
    tip.style.left = Math.max(8, x) + 'px';
    tip.style.top = Math.max(8, y) + 'px';
  }
  function hideTip() { if (tip) tip.hidden = true; }
  function hover(node, title, linesFn) {
    node.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') showTip(e, title, linesFn()); });
    node.addEventListener('pointerleave', hideTip);
  }

  /* ---------- Bar building blocks ---------- */
  function empty(box, text) { box.textContent = ''; box.appendChild(el('p', 'viz-empty', text)); }
  function bar(cls, value, max, label) {
    var b = el('div', 'hb-bar');
    var fill = el('span', 'hb-fill ' + cls);
    fill.style.setProperty('--v', max ? Math.max(value / max, 0) : 0);
    b.appendChild(fill);
    b.appendChild(el('b', 'hb-val', label));
    return b;
  }
  function rowShell(name) {
    var li = el('li', 'hb-row');
    li.appendChild(el('span', 'hb-label', name));
    var bars = el('div', 'hb-bars');
    li.appendChild(bars);
    return { li: li, bars: bars };
  }

  /* ---------- Charts ---------- */
  function drawFunnel(rows) {
    var box = $('[data-chart="funnel"]', root);
    var g = groups(rows, 'Channel').map(function (c) {
      return { name: c.name, leads: sum(c.rows, 'Leads'), mqls: sum(c.rows, 'MQLs'), meetings: sum(c.rows, 'Meetings') };
    }).filter(function (c) { return c.leads > 0; }).sort(function (a, b) { return b.leads - a.leads; });
    if (!g.length) return empty(box, 'No leads match these filters.');
    var max = Math.max.apply(null, g.map(function (c) { return c.leads; }));
    var ul = el('ul', 'hb');
    g.forEach(function (c) {
      var r = rowShell(c.name);
      r.bars.appendChild(bar('sw-leads', c.leads, max, int(c.leads)));
      r.bars.appendChild(bar('sw-mqls', c.mqls, max, int(c.mqls)));
      r.bars.appendChild(bar('sw-meetings', c.meetings, max, int(c.meetings)));
      hover(r.li, c.name, function () {
        return [
          { key: 'sw-leads', value: int(c.leads), label: 'leads' },
          { key: 'sw-mqls', value: int(c.mqls), label: 'MQLs (' + pct(div(c.mqls, c.leads)) + ' of leads)' },
          { key: 'sw-meetings', value: int(c.meetings), label: 'meetings' }
        ];
      });
      ul.appendChild(r.li);
    });
    box.textContent = ''; box.appendChild(ul);
  }

  function drawCostPerMql(rows) {
    var box = $('[data-chart="cpmql"]', root);
    var g = groups(rows, 'Channel').map(function (c) {
      var spend = sum(c.rows, 'Spend'), mqls = sum(c.rows, 'MQLs');
      return { name: c.name, spend: spend, mqls: mqls, cost: div(spend, mqls) };
    }).filter(function (c) { return c.spend > 0; }).sort(function (a, b) { return (b.cost || 0) - (a.cost || 0); });
    if (!g.length) return empty(box, 'No spend matches these filters.');
    var max = Math.max.apply(null, g.map(function (c) { return c.cost || 0; }));
    var ul = el('ul', 'hb');
    g.forEach(function (c) {
      var r = rowShell(c.name);
      r.bars.appendChild(bar('sw-sourced', c.cost || 0, max, c.cost == null ? 'No MQLs' : money(c.cost)));
      hover(r.li, c.name, function () {
        return [{ value: money(c.spend), label: 'spend' }, { value: int(c.mqls), label: 'MQLs' }, { value: money(c.cost), label: 'per MQL' }];
      });
      ul.appendChild(r.li);
    });
    box.textContent = ''; box.appendChild(ul);
  }

  var SOURCES = [
    { name: 'Marketing-sourced', cls: 'sw-sourced', short: 'Sourced' },
    { name: 'Marketing-influenced', cls: 'sw-influenced', short: 'Influenced' },
    { name: 'Sales-sourced', cls: 'sw-sales', short: 'Sales' }
  ];
  function drawPipeline(rows) {
    var box = $('[data-chart="pipeline"]', root);
    var g = groups(rows, 'Market').map(function (m) {
      var parts = SOURCES.map(function (s) { return { s: s, value: sum(where(m.rows, 'Attribution', [s.name]), 'Pipeline') }; });
      return { name: m.name, parts: parts, total: parts.reduce(function (t, p) { return t + p.value; }, 0) };
    }).filter(function (m) { return m.total > 0; });
    if (!g.length) return empty(box, 'No pipeline matches these filters.');
    var max = Math.max.apply(null, g.map(function (m) { return m.total; }));
    var ul = el('ul', 'hb');
    g.forEach(function (m) {
      var r = rowShell(m.name);
      var b = el('div', 'hb-bar');
      var stack = el('span', 'hb-stack');
      stack.style.setProperty('--v', m.total / max);
      m.parts.forEach(function (p) {
        if (!p.value) return;
        var seg = el('span', 'hb-seg ' + p.s.cls);
        seg.style.flexGrow = p.value;
        stack.appendChild(seg);
      });
      b.appendChild(stack);
      b.appendChild(el('b', 'hb-val', compact(m.total)));
      r.bars.appendChild(b);
      // Each part's value is printed, so nothing depends on hover or on colour alone
      r.bars.appendChild(el('p', 'hb-parts', m.parts.map(function (p) { return p.s.short + ' ' + compact(p.value); }).join(' · ')));
      hover(r.li, m.name, function () {
        return m.parts.map(function (p) { return { key: p.s.cls, value: money(p.value), label: p.s.name.toLowerCase() }; });
      });
      ul.appendChild(r.li);
    });
    box.textContent = ''; box.appendChild(ul);
  }

  var SPEEDS = ['Under 15 min', '15 to 60 min', 'Over 60 min'];
  function drawSpeed(rows) {
    var box = $('[data-chart="speed"]', root);
    var g = SPEEDS.map(function (s) { return { name: s, mqls: sum(where(rows, 'Speed to lead', [s]), 'MQLs') }; });
    var total = g.reduce(function (t, s) { return t + s.mqls; }, 0);
    if (!total) return empty(box, 'No called MQLs match these filters.');
    var max = Math.max.apply(null, g.map(function (s) { return s.mqls; }));
    var ul = el('ul', 'hb');
    g.forEach(function (s) {
      var r = rowShell(s.name);
      r.bars.appendChild(bar('sw-sourced', s.mqls, max, int(s.mqls)));
      hover(r.li, s.name, function () { return [{ value: int(s.mqls), label: 'MQLs' }, { value: pct(div(s.mqls, total)), label: 'of called MQLs' }]; });
      ul.appendChild(r.li);
    });
    box.textContent = ''; box.appendChild(ul);
  }

  var trendRows = [];
  function drawTrend(rows) {
    if (rows) trendRows = rows;
    var box = $('[data-chart="trend"]', root);
    var pts = groups(trendRows, 'Month').map(function (m) {
      return { name: MONTHS[m.name.slice(5)] || m.name, leads: sum(m.rows, 'Leads'), mqls: sum(m.rows, 'MQLs') };
    });
    var top = Math.max.apply(null, pts.map(function (p) { return p.leads; }));
    if (!top) return empty(box, 'No leads match these filters.');

    var W = Math.max(box.clientWidth, 260), H = 240;
    var m = { l: 34, r: 46, t: 14, b: 28 };
    var step = top <= 8 ? 2 : top <= 20 ? 5 : top <= 40 ? 10 : top <= 100 ? 20 : 50;
    var yMax = Math.ceil(top / step) * step;
    var x = function (i) { return m.l + (W - m.l - m.r) * (pts.length > 1 ? i / (pts.length - 1) : 0.5); };
    var y = function (v) { return m.t + (H - m.t - m.b) * (1 - v / yMax); };

    var s = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, role: 'img' });
    s.setAttribute('aria-label', 'Line chart. Leads by month: ' + pts.map(function (p) { return p.name + ' ' + p.leads; }).join(', ') +
      '. MQLs by month: ' + pts.map(function (p) { return p.name + ' ' + p.mqls; }).join(', ') + '.');
    for (var t = 0; t <= yMax; t += step) {
      s.appendChild(svg('line', { class: 'ln-grid', x1: m.l, x2: W - m.r, y1: y(t), y2: y(t) }));
      s.appendChild(svg('text', { class: 'ln-tick', x: m.l - 8, y: y(t) + 4, 'text-anchor': 'end' }, String(t)));
    }
    pts.forEach(function (p, i) { s.appendChild(svg('text', { class: 'ln-tick', x: x(i), y: H - 8, 'text-anchor': 'middle' }, p.name)); });
    var cross = svg('line', { class: 'ln-cross', y1: m.t, y2: H - m.b, x1: 0, x2: 0, visibility: 'hidden' });
    s.appendChild(cross);
    [['leads', 'ln-leads'], ['mqls', 'ln-mqls']].forEach(function (sr) {
      s.appendChild(svg('polyline', { class: 'ln ' + sr[1], points: pts.map(function (p, i) { return x(i) + ',' + y(p[sr[0]]); }).join(' ') }));
      var last = pts[pts.length - 1];
      s.appendChild(svg('circle', { class: 'ln-dot ' + sr[1], cx: x(pts.length - 1), cy: y(last[sr[0]]), r: 4 }));
    });
    // End values, only when the two labels have room
    var last = pts[pts.length - 1];
    if (Math.abs(y(last.leads) - y(last.mqls)) >= 16) {
      s.appendChild(svg('text', { class: 'ln-end', x: x(pts.length - 1) + 10, y: y(last.leads) + 4 }, String(last.leads)));
      s.appendChild(svg('text', { class: 'ln-end', x: x(pts.length - 1) + 10, y: y(last.mqls) + 4 }, String(last.mqls)));
    }
    s.addEventListener('pointermove', function (e) {
      var box2 = s.getBoundingClientRect();
      var px = (e.clientX - box2.left) * (W / box2.width);
      var i = 0, best = Infinity;
      pts.forEach(function (p, k) { var d = Math.abs(x(k) - px); if (d < best) { best = d; i = k; } });
      cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible');
      if (e.pointerType !== 'touch') showTip(e, pts[i].name + ' 2026', [
        { key: 'ln-leads', value: int(pts[i].leads), label: 'leads' },
        { key: 'ln-mqls', value: int(pts[i].mqls), label: 'MQLs' }
      ]);
    });
    s.addEventListener('pointerleave', function () { cross.setAttribute('visibility', 'hidden'); hideTip(); });

    box.textContent = '';
    var legend = el('ul', 'viz-legend');
    [['Leads', 'ln-leads'], ['MQLs', 'ln-mqls']].forEach(function (l) {
      var li = el('li'); li.appendChild(el('i', 'key ' + l[1])); li.appendChild(document.createTextNode(l[0])); legend.appendChild(li);
    });
    box.appendChild(legend);
    box.appendChild(s);
  }

  /* ---------- KPI tiles and table view ---------- */
  function setKpi(name, text) { var n = $('[data-kpi="' + name + '"]', root); if (n) n.textContent = text; }
  function drawKpis(rows) {
    var leads = sum(rows, 'Leads'), mqls = sum(rows, 'MQLs'), spend = sum(rows, 'Spend');
    var sourced = sum(where(rows, 'Attribution', ['Marketing-sourced']), 'Pipeline');
    var vsTarget = sourced / D.target;
    var called = sum(where(rows, 'Speed to lead', SPEEDS), 'Leads');
    var fast = sum(where(rows, 'Speed to lead', ['Under 15 min']), 'Leads');
    setKpi('leads', int(leads));
    setKpi('mqls', int(mqls));
    setKpi('meetings', int(sum(rows, 'Meetings')));
    setKpi('cpmql', money(div(spend, mqls)));
    setKpi('sourced', compact(sourced));
    setKpi('target', pct(vsTarget));
    setKpi('within15', pct(div(fast, called)));
    var meter = $('[data-kpi-meter]', root);
    if (meter) meter.style.inlineSize = Math.min(vsTarget, 1) * 100 + '%';
  }
  function drawTable(rows) {
    var body = $('[data-table="channels"]', root);
    if (!body) return;
    body.textContent = '';
    function tr(name, r, total) {
      var row = el('tr', total ? 'is-total' : '');
      var th = el('th', '', name); th.scope = 'row'; row.appendChild(th);
      var spend = sum(r, 'Spend'), mqls = sum(r, 'MQLs');
      [int(sum(r, 'Leads')), int(mqls), int(sum(r, 'Meetings')), int(sum(r, 'Opportunities')), money(spend), money(div(spend, mqls)), money(sum(r, 'Pipeline'))]
        .forEach(function (v) { row.appendChild(el('td', 'num', v)); });
      body.appendChild(row);
    }
    groups(rows, 'Channel').forEach(function (c) { if (c.rows.length) tr(c.name, c.rows); });
    tr('Total', rows, true);
  }

  /* ---------- Filters ---------- */
  var form = $('[data-dash-filters]', root);
  var status = $('[data-dash-status]', root);
  function current() {
    var rows = D.rows, parts = [];
    ['Channel', 'Segment', 'Market'].forEach(function (dim) {
      var v = form ? form.elements[dim].value : '';
      if (v) { rows = where(rows, dim, [v]); parts.push(v); }
    });
    return { rows: rows, parts: parts };
  }
  function render() {
    var c = current();
    drawKpis(c.rows);
    drawFunnel(c.rows);
    drawCostPerMql(c.rows);
    drawPipeline(c.rows);
    drawTrend(c.rows);
    drawSpeed(c.rows);
    drawTable(c.rows);
    if (status) status.textContent = (c.parts.length ? 'Filtered to ' + c.parts.join(', ') : 'Showing all channels, segments and markets') + ': ' + int(sum(c.rows, 'Leads')) + ' leads.';
  }
  if (form) {
    form.addEventListener('change', render);
    form.addEventListener('reset', function () { setTimeout(render, 0); });
  }
  render();

  // The line chart is drawn at its real pixel width, so redraw it when the card changes size
  var trendBox = $('[data-chart="trend"]', root);
  if (trendBox && 'ResizeObserver' in window) {
    var lastW = trendBox.clientWidth;
    new ResizeObserver(function () {
      if (Math.abs(trendBox.clientWidth - lastW) < 2) return;
      lastW = trendBox.clientWidth;
      drawTrend();
    }).observe(trendBox);
  }
})();
