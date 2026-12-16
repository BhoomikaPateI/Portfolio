/* =========================================================
   Project pages: simulators and calculators
   Every rule and number below comes from the HubSpot builds
   described on each page. Volumes and rates are the visitor's
   own inputs, so the monthly figures are estimates.
   ========================================================= */
(function () {
  'use strict';

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function val(form, name) { var el = form.elements[name]; return el ? el.value : ''; }
  function num(form, name, min, max) {
    var v = parseFloat(form.elements[name].value);
    if (isNaN(v)) v = 0;
    return Math.min(max, Math.max(min, v));
  }
  function fmt(n) { return Math.round(n).toLocaleString('en-CA'); }
  function setOut(root, key, text) {
    $$('[data-out="' + key + '"]', root).forEach(function (el) { el.textContent = text; });
  }
  /* Rebuild a result list. Each item is a string, or [text, className]. */
  function setSteps(root, key, items) {
    var list = $('[data-out="' + key + '"]', root);
    if (!list) return;
    list.textContent = '';
    items.forEach(function (item) {
      var li = document.createElement('li');
      if (typeof item === 'string') { li.textContent = item; }
      else { li.textContent = item[0]; li.className = item[1]; }
      list.appendChild(li);
    });
  }
  /* Show each range slider's value next to it. */
  function bindRanges(form) {
    $$('input[type="range"]', form).forEach(function (r) {
      var out = $('output[data-for="' + r.name + '"]', form);
      function show() { if (out) out.textContent = r.value + '%'; }
      r.addEventListener('input', show);
      show();
    });
  }
  /* Light up one route through the page's flow chart. */
  function setPath(nodes, edges, labels) {
    var svg = $('.fx');
    if (!svg) return;
    $$('.is-on', svg).forEach(function (el) { el.classList.remove('is-on'); });
    function on(attr, ids) {
      (ids || []).forEach(function (id) {
        var el = svg.querySelector('[' + attr + '="' + id + '"]');
        if (el) el.classList.add('is-on');
      });
    }
    on('data-node', nodes);
    on('data-edge', edges);
    on('data-label', labels);
  }
  function listen(form, update) {
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    update();
  }

  /* On small screens the chart scrolls sideways: start it centred. */
  $$('.fx-wrap').forEach(function (wrap) {
    if (wrap.scrollWidth > wrap.clientWidth) wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2;
  });

  /* ---------- 1. Industrial DR: lead score, routing and SLA ---------- */
  var dr = $('[data-calc="dr"]');
  if (dr) {
    var routeSet = $('[data-fieldset="route"]', dr);
    var slaSet = $('[data-fieldset="sla"]', dr);
    var meter = $('[data-meter]', dr);
    var badge = $('[data-badge]', dr);
    listen(dr, function () {
      var score = Number(val(dr, 'tier')) +
        (dr.elements.title.checked ? 20 : 0) +
        (dr.elements.formfill.checked ? 30 : 0) +
        (dr.elements.click.checked ? 10 : 0);
      var isMql = score >= 70;
      var market = val(dr, 'market');
      var contact = val(dr, 'contact');

      setOut(dr, 'score', String(score));
      meter.style.transform = 'scaleX(' + (score / 100) + ')';
      badge.textContent = isMql ? 'MQL' : 'Stays a lead';
      badge.className = 'badge ' + (isMql ? 'is-yes' : 'is-no');
      routeSet.disabled = !isMql;
      slaSet.disabled = !isMql;

      if (!isMql) {
        setSteps(dr, 'steps', [[
          'Score ' + score + ' is below 70, so the contact stays a lead and the workflow does not start. ' +
          (70 - score) + ' more points are needed.', 'is-off'
        ]]);
        setPath([], [], []);
        return;
      }
      var ontario = market === 'ontario';
      var steps = [
        'Lifecycle stage is set to MQL and lead status to New.',
        'Owner assigned: ' + (ontario ? 'Ontario (IESO) owner.' : 'PJM owner.'),
        'A call task is created for the owner, due within 1 hour.',
        'The owner gets a new-MQL alert email with the score and outreach hook.'
      ];
      var endNode, endEdge, endLabel;
      if (contact === 'none') {
        steps.push(['Still New after 4 hours: an SLA-missed alert is sent.', 'is-key']);
        endNode = 'escalate'; endEdge = 'e9a'; endLabel = 'lab-yes';
      } else {
        steps.push([contact === 'fast'
          ? 'Contacted within 1 hour: target met, no escalation.'
          : 'Contacted after 1 hour but before the 4-hour check: no escalation.', 'is-key']);
        endNode = 'contacted'; endEdge = 'e9b'; endLabel = 'lab-no';
      }
      setSteps(dr, 'steps', steps);
      setPath(
        ['trigger', 'mql', 'company', 'market', ontario ? 'ontario' : 'pjm', 'task', 'alert', 'wait', 'stillnew', endNode],
        ['e1', 'e2', 'e3', ontario ? 'e4a' : 'e4b', ontario ? 'ma' : 'mb', 'e5', 'e6', 'e7', 'e8', endEdge],
        [ontario ? 'lab-ontario' : 'lab-pjm', endLabel]
      );
    });
  }

  var drVol = $('[data-calc="dr-volume"]');
  if (drVol) {
    bindRanges(drVol);
    listen(drVol, function () {
      var mqls = Math.round(num(drVol, 'mqls', 0, 100000));
      var late = num(drVol, 'late', 0, 100) / 100;
      var alerts = Math.round(mqls * late);
      setOut(drVol, 'owned', fmt(mqls));
      setOut(drVol, 'tasks', fmt(mqls));
      setOut(drVol, 'alerts', fmt(alerts));
      setOut(drVol, 'ontime', fmt(mqls - alerts));
    });
  }

  /* ---------- 2. Factory IoT GTM: play by tier, and team workload ---------- */
  var gtm = $('[data-calc="gtm"]');
  if (gtm) {
    var outcomeSet = $('[data-fieldset="outcome"]', gtm);
    listen(gtm, function () {
      var tier = val(gtm, 'tier');
      var outcome = val(gtm, 'outcome');
      var nodes = ['trigger', 'cadence', 'tier'];
      var edges = ['g1', 'g2'];
      var labels = [];
      var steps = ['Outbound status is set to In cadence and the company is found.'];
      outcomeSet.disabled = tier === 't3';

      if (tier === 't3') {
        nodes.push('t3a', 't3b'); edges.push('g3c', 'g4c'); labels.push('lab-t3');
        steps.push('Tier 3 or no tier: the lead is marked Recycled to nurture.');
        steps.push(['Nurture starts and the workflow stops. No sales time is spent.', 'is-key']);
        setOut(gtm, 'owner', 'Marketing');
        setOut(gtm, 'ends', 'In nurture');
        setSteps(gtm, 'steps', steps);
        setPath(nodes, edges, labels);
        return;
      }
      if (tier === 't1') {
        nodes.push('t1a', 't1b', 't1c'); edges.push('g3a', 'g4a', 'g5a', 'g6a', 'g7'); labels.push('lab-t1');
        steps.push('Tier 1, 1-to-1 play: an AE owner is assigned by round robin.');
        steps.push('Day 0: the AE gets a task to research the account and the SDR a task for a personalised call.');
        steps.push('The owner is emailed about the new Tier 1 signal account.');
        setOut(gtm, 'owner', 'AE (round robin)');
      } else {
        nodes.push('t2a', 't2b'); edges.push('g3b', 'g4b', 'g6b', 'g7'); labels.push('lab-t2');
        steps.push('Tier 2, one-to-many play: the owner is rotated within the SDR Team.');
        steps.push('Day 0: the SDR gets a task to call and email.');
        setOut(gtm, 'owner', 'SDR Team (rotation)');
      }
      nodes.push('wait', 'booked'); edges.push('g8');
      steps.push('The workflow waits 3 days, then checks whether the lead engaged.');

      if (outcome === 'booked') {
        nodes.push('h1', 'h2', 'h3'); edges.push('g9y', 'g10', 'g11'); labels.push('lab-booked-yes');
        steps.push('Meeting booked: lifecycle stage is set to SQL and status to Meeting booked.');
        steps.push('The deal "Factory IoT pilot" is created at Appointment Scheduled and linked to the contact and company.');
        steps.push(['The AE gets a task to prep the discovery call and the AE Team is emailed.', 'is-key']);
        setOut(gtm, 'ends', 'SQL with a pilot deal');
      } else {
        nodes.push('f1', 'f2', 'noreply'); edges.push('g9n', 'g12', 'g13'); labels.push('lab-booked-no');
        steps.push('No response yet: the SDR gets a follow-up call task (Day 4).');
        steps.push('The workflow waits 4 more days, then checks again.');
        if (outcome === 'late') {
          nodes.push('late'); edges.push('g14n'); labels.push('lab-reply-no');
          steps.push(['The lead has replied: it stays with sales.', 'is-key']);
          setOut(gtm, 'ends', 'Stays with sales');
        } else {
          nodes.push('recycle'); edges.push('g14y'); labels.push('lab-reply-yes');
          steps.push('Still no reply: the lead is marked Recycled to nurture and lead status is set to Attempted to contact.');
          steps.push(['Nurture starts and Marketing Ops gets a task to confirm the nurture track.', 'is-key']);
          setOut(gtm, 'ends', 'Back in nurture');
        }
      }
      setSteps(gtm, 'steps', steps);
      setPath(nodes, edges, labels);
    });
  }

  var load = $('[data-calc="gtm-load"]');
  if (load) {
    bindRanges(load);
    var t1Input = load.elements.t1, t2Input = load.elements.t2;
    /* Tier 1 and Tier 2 shares cannot add up to more than 100%. */
    t1Input.addEventListener('input', function () {
      if (Number(t1Input.value) + Number(t2Input.value) > 100) t2Input.value = String(100 - Number(t1Input.value));
      t2Input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    t2Input.addEventListener('input', function () {
      if (Number(t1Input.value) + Number(t2Input.value) > 100) {
        t1Input.value = String(100 - Number(t2Input.value));
        var o = $('output[data-for="t1"]', load);
        if (o) o.textContent = t1Input.value + '%';
      }
    });
    listen(load, function () {
      var leads = Math.round(num(load, 'leads', 0, 100000));
      var t1 = Math.round(leads * num(load, 't1', 0, 100) / 100);
      var t2 = Math.min(leads - t1, Math.round(leads * num(load, 't2', 0, 100) / 100));
      var t3 = leads - t1 - t2;
      var inCadence = t1 + t2;
      var booked = Math.round(inCadence * num(load, 'booked', 0, 100) / 100);
      var followUp = inCadence - booked;
      var late = Math.round(followUp * num(load, 'reply', 0, 100) / 100);
      var recycled = followUp - late;

      setOut(load, 't3share', (leads ? Math.round(t3 / leads * 100) : 0) + '%');
      setOut(load, 'ae-research', fmt(t1));
      setOut(load, 'sdr-personal', fmt(t1));
      setOut(load, 'sdr-callemail', fmt(t2));
      setOut(load, 'sdr-followup', fmt(followUp));
      setOut(load, 'ae-prep', fmt(booked));
      setOut(load, 'ops-confirm', fmt(recycled));
      setOut(load, 'ae-total', fmt(t1 + booked));
      setOut(load, 'sdr-total', fmt(t1 + t2 + followUp));
      setOut(load, 'ops-total', fmt(recycled));
      setOut(load, 'deals', fmt(booked));
      setOut(load, 'late', fmt(late));
      setOut(load, 'nurture', fmt(t3 + recycled));
      setOut(load, 'tier3', fmt(t3));
    });
  }

  /* ---------- 3. Factory IoT demand gen: persona, nurture and funnel ---------- */
  var OPS = ['plant', 'operations', 'production', 'chief operating'];
  var MAINT = ['maintenance', 'reliability', 'engineering'];
  function hasAny(text, words) {
    return words.some(function (w) { return text.indexOf(w) !== -1; });
  }
  var nurture = $('[data-calc="nurture"]');
  if (nurture) {
    $$('[data-title]', nurture).forEach(function (btn) {
      btn.addEventListener('click', function () {
        nurture.elements.jobtitle.value = btn.getAttribute('data-title');
        nurture.dispatchEvent(new Event('input', { bubbles: true }));
      });
    });
    listen(nurture, function () {
      var title = nurture.elements.jobtitle.value.toLowerCase();
      var engage = val(nurture, 'engage');
      var nodes = ['trigger', 'start', 'persona'];
      var edges = ['c1', 'c2'];
      var labels = [];
      var steps = [];
      var track;

      /* Rules are checked in the workflow's order: Operations, Maintenance, then everything else. */
      if (hasAny(title, OPS)) {
        setOut(nurture, 'persona', 'Operations and plant leaders');
        track = 'Operations';
        nodes.push('o1', 'o2'); edges.push('c3o', 'c4o', 'cmo'); labels.push('lab-ops');
        steps.push('Day 0: Email 1A, "What does one hour of unplanned downtime cost your plant?"');
      } else if (hasAny(title, MAINT)) {
        setOut(nurture, 'persona', 'Maintenance and reliability');
        track = 'Maintenance';
        nodes.push('m1', 'm2'); edges.push('c3m', 'c4m', 'cmm'); labels.push('lab-maint');
        steps.push('Day 0: Email 1B, "Which of your machines will stop next?"');
      } else {
        setOut(nurture, 'persona', 'Unknown persona');
        track = 'General';
        nodes.push('u1', 'u2'); edges.push('c3u', 'c4u', 'cmu'); labels.push('lab-unknown');
        steps.push('Day 0: no first email. Marketing Ops gets a task to enrich the persona.');
      }
      steps.unshift('Nurture status is set to Active nurture and the nurture track to ' + track + '.');
      nodes.push('w3', 'e2', 'w4', 'clicked'); edges.push('c5', 'c6', 'c7', 'c8');
      steps.push('Day 3: Email 2, "How a 30-day pilot on one production line works".');
      steps.push('Day 7: the workflow checks for at least 1 marketing email click.');

      if (engage === 'early') {
        nodes.push('s1', 's2', 's3'); edges.push('c9y', 'c10', 'c11'); labels.push('lab-click-yes');
        steps.push(['Clicked: lifecycle stage is set to MQL, the owner is rotated in the SDR Team, and the SDR gets a call task and an alert.', 'is-key']);
        setOut(nurture, 'ends', 'MQL on day 7');
      } else {
        nodes.push('l1', 'l2', 'clickednow'); edges.push('c9n', 'c12', 'c13'); labels.push('lab-click-no');
        steps.push('No click yet: Email 3, "Want a downtime assessment for one of your lines?"');
        steps.push('Day 12: final check after a 5-day wait.');
        if (engage === 'late') {
          nodes.push('late'); edges.push('c14y'); labels.push('lab-late-yes');
          steps.push(['Clicked late: lifecycle stage is set to MQL, an SDR owner is assigned and gets a call task.', 'is-key']);
          setOut(nurture, 'ends', 'MQL on day 12');
        } else {
          nodes.push('cold'); edges.push('c14n'); labels.push('lab-late-no');
          steps.push(['Still cold: the lead joins the long-term nurture list and Marketing Ops gets a review task.', 'is-key']);
          setOut(nurture, 'ends', 'Long-term nurture');
        }
      }
      setSteps(nurture, 'steps', steps);
      setPath(nodes, edges, labels);
    });
  }

  var funnel = $('[data-calc="nurture-funnel"]');
  if (funnel) {
    bindRanges(funnel);
    listen(funnel, function () {
      var n = Math.round(num(funnel, 'downloads', 0, 1000000));
      var unknown = Math.round(n * num(funnel, 'unknown', 0, 100) / 100);
      var early = Math.round(n * num(funnel, 'early', 0, 100) / 100);
      var late = Math.round((n - early) * num(funnel, 'late', 0, 100) / 100);
      var cold = n - early - late;
      var emails = (n - unknown) + n + (n - early);

      setOut(funnel, 'early', fmt(early));
      setOut(funnel, 'late', fmt(late));
      setOut(funnel, 'cold', fmt(cold));
      setOut(funnel, 'mqls', fmt(early + late));
      setOut(funnel, 'sdr-tasks', fmt(early + late));
      setOut(funnel, 'ops-tasks', fmt(unknown + cold));
      setOut(funnel, 'emails', fmt(emails));
      var pct = function (x) { return (n ? (x / n * 100) : 0).toFixed(1) + '%'; };
      var bar = $('[data-funnel-bar]', funnel);
      if (bar) {
        bar.children[0].style.width = pct(early);
        bar.children[1].style.width = pct(late);
        bar.children[2].style.width = pct(cold);
        bar.setAttribute('aria-label', 'Of ' + fmt(n) + ' downloads: ' + fmt(early) + ' become MQLs on day 7, ' +
          fmt(late) + ' on day 12 and ' + fmt(cold) + ' move to long-term nurture.');
      }
    });
  }
})();
