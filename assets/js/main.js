/* =========================================================
   Bhoomika Patel — Portfolio interactions
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- Theme switcher ---------- */
  var themeBtns = $$('[data-theme-set]');
  function setTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    themeBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-set') === theme));
    });
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--bg').trim());
    if (persist) { try { localStorage.setItem('bp-theme', theme); } catch (e) { /* storage unavailable */ } }
    window.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
  }
  themeBtns.forEach(function (b) {
    b.addEventListener('click', function () { setTheme(b.getAttribute('data-theme-set'), true); });
  });
  setTheme(root.getAttribute('data-theme') || 'dark', false);

  /* ---------- Header state ---------- */
  var header = $('[data-header]');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('[data-menu-btn]');
  var nav = $('#site-nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- Active nav link ---------- */
  var navLinks = $$('[data-nav]');
  if ('IntersectionObserver' in window) {
    var sectionObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var id = entry.target.id;
        if (!entry.isIntersecting) {
          var link = $('[data-nav][href="#' + id + '"]');
          if (link) link.removeAttribute('aria-current');
          return;
        }
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['work', 'journey', 'services', 'skills', 'about', 'contact'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) sectionObs.observe(el);
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = $('[data-year]');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Toast + copy email ---------- */
  var toast = $('[data-toast]');
  var toastTimer;
  function showToast(msg) {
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
          function () { showToast('Email copied to clipboard'); },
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
      else window.open(img.getAttribute('data-src'), '_blank', 'noopener');
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    $$('[data-lightbox-close]', dlg).forEach(function (c) {
      c.addEventListener('click', function () { dlg.close(); });
    });
  });

  /* ---------- Helpers ---------- */
  function onceInView(el, cb, opts) {
    if (!('IntersectionObserver' in window)) { cb(); return; }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { cb(); obs.disconnect(); }
      });
    }, opts || { threshold: 0.35 });
    obs.observe(el);
  }

  function watchInView(el, onIn, onOut) {
    if (!('IntersectionObserver' in window)) { onIn(); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { entry.isIntersecting ? onIn() : onOut(); });
    }, { threshold: 0.25 }).observe(el);
  }

  function animateNumber(el, from, to, duration) {
    if (reduceMotion || duration === 0) { el.textContent = String(to); return; }
    var start = performance.now();
    function frame(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(from + (to - from) * eased));
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- Score simulator (TNSC) ---------- */
  var sim = $('[data-sim]');
  if (sim) {
    var chips = $$('[data-weight]', sim);
    var totalEl = $('[data-sim-total]', sim);
    var barEl = $('[data-sim-bar]', sim);
    var labelEl = $('[data-sim-label]', sim);
    var current = 75;
    function updateSim() {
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
    }
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true'));
        updateSim();
      });
    });
    updateSim();
  }

  /* ---------- n8n flow stepper ---------- */
  var flow = $('[data-flow]');
  if (flow) {
    var steps = $$('.flow-step', flow);
    var idx = 0, flowTimer = null;
    function paint() {
      steps.forEach(function (s, i) {
        s.classList.toggle('is-active', i === idx);
        s.classList.toggle('is-done', i < idx);
      });
    }
    function tick() { idx = (idx + 1) % (steps.length + 1); if (idx === steps.length) { steps.forEach(function (s) { s.classList.remove('is-active'); s.classList.add('is-done'); }); return; } paint(); }
    if (reduceMotion) {
      steps.forEach(function (s) { s.classList.add('is-done'); });
    } else {
      paint();
      watchInView(flow,
        function () { if (!flowTimer) flowTimer = setInterval(tick, 1100); },
        function () { clearInterval(flowTimer); flowTimer = null; }
      );
    }
  }

  /* ---------- Clay table enrichment ---------- */
  var clay = $('[data-clay]');
  if (clay) {
    var body = $('[data-clay-body]', clay);
    var progress = $('[data-clay-progress]', clay);
    var rows = [
      ['Rocscience', '6', true, '80', 'ready'],
      ['Ecom Experts', '19', false, '48', 'blocked'],
      ['Motion', '16', true, '80', 'ready'],
      ['SysAid', '4', true, '80', 'ready'],
      ['Owl.co', '10', true, '80', 'review'],
      ['Mappedin', '9', false, '75', 'blocked']
    ];
    var routeText = { ready: 'Tier A', review: 'Review', blocked: 'Blocked' };
    var routeTitle = { ready: 'Ready: Tier A', review: 'Review: weak personalization', blocked: 'Blocked: no email' };

    function cellHTML(row, col) {
      if (col === 1) return row[1];
      if (col === 2) return row[2] ? '<span class="email-ok">✓ found</span>' : '<span class="email-none">— none</span>';
      if (col === 3) return row[3];
      if (col === 4) return '<span class="route route-' + row[4] + '" title="' + routeTitle[row[4]] + '">' + routeText[row[4]] + '</span>';
      return '';
    }

    function build(filled) {
      body.innerHTML = rows.map(function (r) {
        var tds = '<td>' + r[0] + '</td>';
        for (var c = 1; c <= 4; c++) {
          tds += '<td>' + (filled ? cellHTML(r, c) : '<span class="cell-pending" aria-hidden="true"></span>') + '</td>';
        }
        return '<tr>' + tds + '</tr>';
      }).join('');
      progress.textContent = (filled ? rows.length : 0) + ' / ' + rows.length + ' enriched';
    }

    var clayTimers = [], clayRunning = false, clayLoop = null;
    function clearClay() { clayTimers.forEach(clearTimeout); clayTimers = []; clearTimeout(clayLoop); }
    function runClay() {
      clearClay();
      build(false);
      var trs = $$('tr', body);
      var t = 300;
      trs.forEach(function (tr, r) {
        for (var c = 1; c <= 4; c++) {
          (function (r, c, delay) {
            clayTimers.push(setTimeout(function () {
              var td = tr.children[c];
              td.innerHTML = cellHTML(rows[r], c);
              td.classList.remove('cell-in'); void td.offsetWidth; td.classList.add('cell-in');
              if (c === 4) progress.textContent = (r + 1) + ' / ' + rows.length + ' enriched';
            }, delay));
          })(r, c, t);
          t += 160;
        }
        t += 120;
      });
      clayLoop = setTimeout(function () { if (clayRunning) runClay(); }, t + 3500);
    }

    if (reduceMotion) {
      build(true);
    } else {
      build(false);
      watchInView(clay,
        function () { if (!clayRunning) { clayRunning = true; runClay(); } },
        function () { clayRunning = false; clearClay(); }
      );
    }
  }

  /* ---------- Chart panels (Instagram scorecard, Power BI) ---------- */
  $$('[data-ig], [data-pbi]').forEach(function (el) {
    onceInView(el, function () { el.classList.add('is-in'); });
  });

  /* ---------- Pointer effects (desktop only) ---------- */
  if (finePointer && !reduceMotion) {
    // Spotlight on cards/panels
    $$('[data-spot], .project-visual').forEach(function (el) {
      var target = el.classList.contains('project-visual') ? $('.panel', el) : el;
      el.addEventListener('pointermove', function (e) {
        var r = target.getBoundingClientRect();
        target.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        target.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    // Subtle 3D tilt on project panels
    $$('[data-tilt]').forEach(function (wrap) {
      var panel = $('.panel', wrap);
      wrap.addEventListener('pointermove', function (e) {
        var r = wrap.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        panel.style.transform = 'rotateY(' + (x * 5) + 'deg) rotateX(' + (-y * 5) + 'deg)';
      });
      wrap.addEventListener('pointerleave', function () { panel.style.transform = ''; });
    });

    // Magnetic buttons
    $$('[data-magnetic]').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = 'translate(' + (x * 0.15) + 'px,' + (y * 0.25) + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }

  /* ---------- GSAP scroll choreography ---------- */
  function initGsap() {
    if (reduceMotion || !window.gsap) return;
    var gsap = window.gsap;
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

    var hasHero = !!$('.hero');

    // Hero entrance (home page only)
    if (hasHero) {
    gsap.from('.hero-title .word', { yPercent: 115, duration: 1, ease: 'power4.out', stagger: 0.07, delay: 0.1 });
    gsap.from('[data-hero-fade]', { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, delay: 0.45 });
    gsap.from('.hero-chips .chip', { scale: 0.8, opacity: 0, duration: 0.8, ease: 'back.out(1.6)', stagger: 0.12, delay: 0.9, clearProps: 'transform' });
    }

    if (!window.ScrollTrigger) return;

    // Section reveals
    gsap.utils.toArray('[data-reveal]').forEach(function (el) {
      gsap.from(el, {
        y: 48, opacity: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    // Hero copy drifts up as you scroll away
    if (hasHero) gsap.to('.hero-copy', {
      yPercent: -18, opacity: 0.2, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    });

    // Process line draws with scroll
    var path = $('.process-line path');
    if (path && getComputedStyle(path.parentNode).display !== 'none') {
      var len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, {
        strokeDashoffset: 0, ease: 'none',
        scrollTrigger: { trigger: '.process', start: 'top 75%', end: 'center 45%', scrub: true }
      });
    }

    // Project visuals: gentle parallax
    gsap.utils.toArray('.project-visual').forEach(function (el) {
      gsap.fromTo(el, { y: 40 }, {
        y: -40, ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
  }

  // GSAP scripts are deferred and load before this one; guard anyway.
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initGsap);
  else initGsap();
})();
