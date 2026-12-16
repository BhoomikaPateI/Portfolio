/* Pip, the hero mascot. Loops run only on screen, with motion allowed and not paused. */
(function () {
  var pip = document.querySelector('[data-pip]');
  if (!pip || !pip.animate) return;
  var part = function (id) { return document.getElementById('pip-' + id); };
  var eyes = part('eyes'), toggle = document.querySelector('[data-pip-toggle]');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seen = true, paused = false, live = false, tBlink, tToss, frame;

  function blink() {
    eyes.animate({ transform: ['scaleY(1)', 'scaleY(.1)', 'scaleY(1)'] }, 160);
    tBlink = setTimeout(blink, 3000 + Math.random() * 3000);
  }
  function jump(delay) {
    part('hop').animate({ translate: ['0 0', '0 -14px', '0 0'] }, { duration: 420, delay: delay || 0, easing: 'ease-out' });
  }
  function toss() {
    part('arm-r').animate({ rotate: ['22deg', '-70deg', '22deg'] }, { duration: 500, easing: 'ease-in-out' });
    part('lead').animate({
      opacity: [0, 1, 1, 1, 1, 0],
      translate: ['0 0', '0 0', '14px -28px', '28px -33px', '42px -16px', '54px 22px'],
      offset: [0, 0.05, 0.3, 0.52, 0.75, 1]
    }, { duration: 900, delay: 200 });
    part('funnel').animate({ scale: ['1 1', '1.06 .92', '1 1'] }, { duration: 320, delay: 1050 });
    part('check').animate({ opacity: [0, 1, 1, 0], scale: [0, 1.2, 1, 1], offset: [0, 0.2, 0.8, 1] }, { duration: 1100, delay: 1250 });
    jump(1350);
    tToss = setTimeout(toss, 7000);
  }
  function sync() {
    var run = !still && seen && !paused && !document.hidden;
    if (run === live) return;
    live = run;
    pip.classList.toggle('is-live', run);
    clearTimeout(tBlink);
    clearTimeout(tToss);
    if (run) { tBlink = setTimeout(blink, 2000); tToss = setTimeout(toss, 2500); }
  }

  if (!still && matchMedia('(pointer: fine)').matches) {
    addEventListener('pointermove', function (e) {
      if (!live || frame) return;
      frame = requestAnimationFrame(function () {
        frame = 0;
        var r = eyes.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        var d = Math.hypot(x, y) || 1, k = Math.min(3, d / 40) / d;
        eyes.style.translate = x * k + 'px ' + y * k + 'px';
      });
    });
  }

  pip.addEventListener('click', function (e) {
    var target = document.querySelector(pip.hash);
    if (still || !target) return;
    e.preventDefault();
    jump();
    setTimeout(function () { target.scrollIntoView(); }, 260);
  });

  if (toggle && !still) {
    toggle.hidden = false;
    toggle.onclick = function () {
      paused = !paused;
      toggle.classList.toggle('is-paused', paused);
      toggle.setAttribute('aria-label', (paused ? 'Play' : 'Pause') + ' animation');
      sync();
    };
  }
  if (window.IntersectionObserver) new IntersectionObserver(function (en) { seen = en[0].isIntersecting; sync(); }).observe(pip);
  document.addEventListener('visibilitychange', sync);
  sync();
})();
