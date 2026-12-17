/* =========================================================
   Bhoomika Patel — site interactions. No libraries.
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- Clean addresses ----------
     The address bar shows /leadership/ instead of /index.html#leadership, and / for the top.
     Links stay ordinary #anchors, so they work without script and keyboard focus moves with them.
     Once the browser has jumped to the anchor, the address is rewritten to the section's own path.
     Each path is a real folder (leadership/index.html) that sends visitors back to this page. */
  var isHome = !!document.getElementById('top');
  var sectionPaths = ['work', 'revops', 'leadership', 'experience', 'approach', 'skills', 'about', 'faq', 'contact'];
  function tidyAddress() {
    var path = location.pathname.replace(/index\.html$/, '');
    var hash = location.hash.slice(1);
    var target = hash && document.getElementById(hash);
    if (isHome && target) {
      var section = target.closest('main > section');
      path = section && sectionPaths.indexOf(section.id) > -1 ? '/' + section.id + '/' : '/';
      hash = '';
    } else if (hash === 'top' || hash === 'main') {
      hash = '';
    }
    var next = path + location.search + (hash ? '#' + hash : '');
    if (next !== location.pathname + location.search + location.hash) history.replaceState(null, '', next);
  }
  if (/^https?:$/.test(location.protocol)) {
    window.addEventListener('hashchange', tidyAddress);
    if (document.readyState === 'complete') tidyAddress();
    else window.addEventListener('load', tidyAddress);
  }

  /* ---------- Nav: a row when the links fit, a menu sheet when they don't ----------
     window.navFit is defined by the small inline script after the header, so the
     first measurement happens before the page paints. */
  var header = $('.globalnav');
  if (header && window.navFit) {
    var list = $('.globalnav-list', header);
    var menuBtn = $('.globalnav-menu-btn', header);
    var hasPopover = Object.prototype.hasOwnProperty.call(HTMLElement.prototype, 'popover');
    var lastWidth = 0;

    var isOpen = function () {
      return hasPopover ? list.hasAttribute('popover') && list.matches(':popover-open') : list.classList.contains('is-open');
    };
    var closeMenu = function () {
      if (!isOpen()) return;
      if (hasPopover) list.hidePopover();
      else { list.classList.remove('is-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    };
    var syncNav = function () {
      var wasWide = header.classList.contains('is-wide');
      var width = header.clientWidth;
      // While collapsed, only measure again once the bar has grown.
      if (!wasWide && lastWidth && width <= lastWidth) return;
      lastWidth = width;
      var wasOpen = isOpen();
      if (wasOpen) closeMenu();
      var wide = window.navFit();
      if (wide) list.removeAttribute('popover');
      else {
        list.setAttribute('popover', 'auto');
        if (wasOpen && hasPopover) list.showPopover();
      }
    };

    if (!hasPopover) {
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.addEventListener('click', function () {
        var open = !list.classList.contains('is-open');
        list.classList.toggle('is-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && isOpen()) { closeMenu(); menuBtn.focus(); }
      });
    }
    list.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });

    syncNav();
    if ('ResizeObserver' in window) {
      var navObserver = new ResizeObserver(syncNav);
      navObserver.observe(header);
      navObserver.observe(list);
    } else {
      window.addEventListener('resize', syncNav);
    }

    /* Mark the section in view in the nav */
    if (hasIO) {
      var links = $$('a[href^="#"]', list);
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var link = $('a[href="#' + entry.target.id + '"]', list);
          if (!link) return;
          if (entry.isIntersecting) {
            links.forEach(function (a) { a.removeAttribute('aria-current'); });
            link.setAttribute('aria-current', 'true');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      links.forEach(function (a) {
        var target = document.getElementById(a.getAttribute('href').slice(1));
        if (target) spy.observe(target);
      });
    }
  }

  /* ---------- Fade up on scroll, once per element ---------- */
  var reveals = $$('[data-reveal]');
  if (hasIO && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Helpers ---------- */
  function onceInView(el, cb, threshold) {
    if (!hasIO) { cb(); return; }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { cb(); obs.disconnect(); }
      });
    }, { threshold: threshold === undefined ? 0.35 : threshold });
    obs.observe(el);
  }

  function animateNumber(el, from, to, duration) {
    if (reduceMotion || !duration) { el.textContent = String(to); return; }
    var start = performance.now();
    function frame(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(from + (to - from) * eased));
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Footer year ---------- */
  var yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Toast and copy email ---------- */
  var toast = $('[data-toast]');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-show'); }, 3000);
  }
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () { showToast('Email copied'); },
          function () { showToast(text); }
        );
      } else {
        showToast(text);
      }
    });
  });

  /* ---------- Lightbox ---------- */
  $$('[data-lightbox-open]').forEach(function (btn) {
    var dlg = document.getElementById('lightbox-' + btn.getAttribute('data-lightbox-open'));
    if (!dlg) return;
    btn.addEventListener('click', function () {
      var img = $('img[data-src]', dlg);
      if (img && !img.getAttribute('src')) img.setAttribute('src', img.getAttribute('data-src'));
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else if (img) window.open(img.getAttribute('data-src'), '_blank', 'noopener');
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    $$('[data-lightbox-close]', dlg).forEach(function (c) {
      c.addEventListener('click', function () { dlg.close(); });
    });
  });

  /* ---------- Score simulator (TNSC) ---------- */
  var sim = $('[data-sim]');
  if (sim) {
    var chips = $$('[data-weight]', sim);
    var totalEl = $('[data-sim-total]', sim);
    var barEl = $('[data-sim-bar]', sim);
    var labelEl = $('[data-sim-label]', sim);
    var current = 75;
    var updateSim = function () {
      var total = 0;
      chips.forEach(function (c) {
        if (c.getAttribute('aria-pressed') === 'true') total += Number(c.getAttribute('data-weight'));
      });
      var tier, label;
      if (total >= 65) { tier = 'hot'; label = 'Hot'; }
      else if (total >= 45) { tier = 'warm'; label = 'Warm'; }
      else if (total >= 30) { tier = 'review'; label = 'Human review'; }
      else { tier = 'cold'; label = 'Cold'; }
      animateNumber(totalEl, current, total, 450);
      current = total;
      barEl.style.transform = 'scaleX(' + (total / 100) + ')';
      labelEl.textContent = label;
      sim.setAttribute('data-tier', tier);
    };
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true'));
        updateSim();
      });
    });
    updateSim();
  }

  /* ---------- n8n flow: steps light up once, with a Replay button ---------- */
  var flow = $('[data-flow]');
  if (flow) {
    var steps = $$('.flow-step', flow);
    var flowTimer;
    var finishFlow = function () {
      steps.forEach(function (s) { s.classList.remove('is-active'); s.classList.add('is-done'); });
    };
    var playFlow = function () {
      clearInterval(flowTimer);
      if (reduceMotion) { finishFlow(); return; }
      var i = 0;
      var paint = function () {
        steps.forEach(function (s, n) {
          s.classList.toggle('is-active', n === i);
          s.classList.toggle('is-done', n < i);
        });
      };
      paint();
      flowTimer = setInterval(function () {
        i += 1;
        if (i >= steps.length) { clearInterval(flowTimer); finishFlow(); return; }
        paint();
      }, 700);
    };
    if (reduceMotion) finishFlow();
    else onceInView(flow, playFlow, 0.25);
    $$('[data-flow-replay]').forEach(function (b) { b.addEventListener('click', playFlow); });
  }

  /* ---------- Clay table: rows fill in once, with a Replay button ----------
     Company names are placeholders. The scores and routes mirror the demo table. */
  var clay = $('[data-clay]');
  if (clay) {
    var body = $('[data-clay-body]', clay);
    var progress = $('[data-clay-progress]', clay);
    var rows = [
      ['Sample company 1', '6', true, '80', 'ready'],
      ['Sample company 2', '19', false, '48', 'blocked'],
      ['Sample company 3', '16', true, '80', 'ready'],
      ['Sample company 4', '4', true, '80', 'ready'],
      ['Sample company 5', '10', true, '80', 'review'],
      ['Sample company 6', '9', false, '75', 'blocked']
    ];
    var routeText = { ready: 'Tier A', review: 'Review', blocked: 'Blocked' };
    var routeTitle = { ready: 'Ready: Tier A', review: 'Review: weak personalization', blocked: 'Blocked: no email' };
    var cellHTML = function (row, col) {
      if (col === 1) return row[1];
      if (col === 2) return row[2] ? '<span class="email-ok">✓ found</span>' : '<span class="email-none">— none</span>';
      if (col === 3) return row[3];
      if (col === 4) return '<span class="route route-' + row[4] + '" title="' + routeTitle[row[4]] + '">' + routeText[row[4]] + '</span>';
      return '';
    };
    var build = function (filled) {
      body.innerHTML = rows.map(function (r) {
        var tds = '<td>' + r[0] + '</td>';
        for (var c = 1; c <= 4; c++) {
          tds += '<td>' + (filled ? cellHTML(r, c) : '<span class="cell-pending" aria-hidden="true"></span>') + '</td>';
        }
        return '<tr>' + tds + '</tr>';
      }).join('');
      progress.textContent = (filled ? rows.length : 0) + ' / ' + rows.length + ' enriched';
    };
    var clayTimers = [];
    var playClay = function () {
      clayTimers.forEach(clearTimeout);
      clayTimers = [];
      if (reduceMotion) { build(true); return; }
      build(false);
      var t = 300;
      $$('tr', body).forEach(function (tr, r) {
        for (var c = 1; c <= 4; c++) {
          (function (c, delay) {
            clayTimers.push(setTimeout(function () {
              var td = tr.children[c];
              td.innerHTML = cellHTML(rows[r], c);
              td.classList.add('cell-in');
              if (c === 4) progress.textContent = (r + 1) + ' / ' + rows.length + ' enriched';
            }, delay));
          })(c, t);
          t += 130;
        }
        t += 90;
      });
    };
    if (reduceMotion) build(true);
    else { build(false); onceInView(clay, playClay, 0.25); }
    $$('[data-clay-replay]').forEach(function (b) { b.addEventListener('click', playClay); });
  }

  /* ---------- Things that draw in once when seen (chart bars, the Approach line) ---------- */
  $$('[data-pbi], [data-draw]').forEach(function (el) {
    onceInView(el, function () { el.classList.add('is-in'); });
  });
})();
