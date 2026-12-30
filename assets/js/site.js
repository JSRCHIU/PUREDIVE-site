(function () {
  var root = document.documentElement;
  var pages = [].slice.call(document.querySelectorAll('.home,.panel'));
  function setLang(l) {
    root.dataset.lang = l;
    root.lang = l === 'en' ? 'en' : 'zh-Hant';
    document.querySelectorAll('[data-switch]').forEach(function (b) {
      b.textContent = l === 'en' ? '中文' : 'EN';
      b.setAttribute('aria-label', l === 'en' ? '切換成中文' : 'Switch to English');
    });
    document.querySelectorAll('.strip').forEach(update);
  }
  document.querySelectorAll('[data-switch]').forEach(function (b) {
    b.addEventListener('click', function () {
      var l = root.dataset.lang === 'en' ? 'zh' : 'en';
      try { localStorage.setItem('language', l); } catch (e) {}
      root.classList.add('said');  // 切換語言時介紹文字直接出現，不重播展開動態
      setLang(l);
    });
  });
  function show(focus) {
    if (focus) root.classList.add('back');
    var id = location.hash.slice(1);
    var page = pages.filter(function (p) { return p.id === id; })[0] || pages[0];
    pages.forEach(function (p) { p.classList.toggle('on', p === page); });
    window.scrollTo(0, 0);
    page.querySelectorAll('.strip').forEach(update);
    if (focus) { var h = page.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
  }
  if (pages.length > 1) window.addEventListener('hashchange', function () { show(true); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var x = document.querySelector('.panel.on .close');
    if (x) x.click();
  });
  function update(s) {
    var b = s.nextElementSibling.querySelectorAll('button');
    b[0].disabled = s.scrollLeft < 4;
    b[1].disabled = s.scrollLeft > s.scrollWidth - s.clientWidth - 4;
  }
  document.querySelectorAll('.strip').forEach(function (s) {
    var b = s.nextElementSibling.querySelectorAll('button');
    function go(n) { s.scrollBy({ left: n * (s.children[1].offsetLeft - s.children[0].offsetLeft) }); }
    b[0].addEventListener('click', function () { go(-1); });
    b[1].addEventListener('click', function () { go(1); });
    s.addEventListener('scroll', function () { update(s); }, { passive: true });
    window.addEventListener('resize', function () { update(s); });
  });
  var still = window.matchMedia('(prefers-reduced-motion:reduce)');
  var vids = [].slice.call(document.querySelectorAll('.strip video'));
  function want(v) { return v.dataset.see && !v.dataset.stop && !still.matches && !document.hidden; }
  function play(v) { v.muted = true; var p = v.play(); if (p) p.catch(function () {}); }
  function warm(v) {
    if (!v || v.preload !== 'none' || still.matches || (navigator.connection || {}).saveData) return;
    v.preload = 'auto';
    if (!v.dataset.see && !v.readyState) v.load();
  }
  function next(v) {
    if (!v.dataset.see || v.readyState < 4) return;
    var row = [].slice.call(v.closest('.strip').querySelectorAll('video'));
    warm(row[row.indexOf(v) + 1]);
  }
  function again() { vids.forEach(function (v) { if (v.paused && want(v)) play(v); }); }
  if (vids.length && 'IntersectionObserver' in window) {
    var eye = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) v.dataset.see = 1; else delete v.dataset.see;
        if (want(v)) { play(v); next(v); } else v.pause();
      });
    }, { threshold: .4 });
    vids.forEach(function (v) { eye.observe(v); v.addEventListener('canplay', again); v.addEventListener('canplaythrough', function () { next(v); }); });
    var rows = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { warm(e.target.querySelector('video')); rows.unobserve(e.target); } });
    });
    [].forEach.call(document.querySelectorAll('.strip'), function (r) { if (r.querySelector('video')) rows.observe(r); });
    document.addEventListener('visibilitychange', again);
    window.addEventListener('pageshow', again);
    document.addEventListener('touchend', again, { passive: true });
  }
  vids.forEach(function (v) {
    if (still.matches) v.controls = true;
    v.addEventListener('click', function () {
      if (v.controls) return;
      if (v.paused) { delete v.dataset.stop; play(v); } else { v.dataset.stop = 1; v.pause(); }
    });
  });
  var phone = window.matchMedia('(max-width:760px)');
  var qs = [].slice.call(document.querySelectorAll('.qa section'));
  function open(s, o) {
    s.classList.toggle('open', o);
    s.querySelector('h2 button').setAttribute('aria-expanded', o);
  }
  function fold() {
    if (!qs.length) return;
    var now = qs.filter(function (s) { return s.classList.contains('open'); })[0];
    qs.forEach(function (s) { open(s, phone.matches ? s === now : s === (now || qs[0])); });
  }
  qs.forEach(function (s, i) {
    var h = s.querySelector('h2'), b = document.createElement('button');
    b.type = 'button';
    while (h.firstChild) b.appendChild(h.firstChild);
    h.appendChild(b);
    s.querySelector('.fa').id = 'fa' + i;
    b.setAttribute('aria-controls', 'fa' + i);
    b.addEventListener('click', function () {
      if (phone.matches) return open(s, !s.classList.contains('open'));
      qs.forEach(function (x) { open(x, x === s); });
    });
    s.classList.add('fold');
  });
  fold();
  phone.addEventListener('change', fold);
  if (window.IntersectionObserver && !window.matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('on');
        io.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    document.querySelectorAll('.doo:not(.live)').forEach(function (d) { d.classList.add('wait'); io.observe(d); });
  }
  if (window.IntersectionObserver) {
    var cat = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('run', e.isIntersecting); });
    });
    document.querySelectorAll('.doo.live').forEach(function (d) { cat.observe(d); });
  }
  document.querySelectorAll('.doo.thresh').forEach(function (sk) {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var re = /(-?\d+\.\d) (-?\d+\.\d)/g, last = 0, t = 0, on = false;
    var ps = [].map.call(sk.querySelectorAll('path'), function (p) { return [p, p.getAttribute('d')]; });
    function frame(now) {
      on = sk.classList.contains('run');
      if (!on) return;
      requestAnimationFrame(frame);
      if (now - last < 30) return;
      t += Math.min(now - last, 60) / 1000; last = now;
      var w = t * 2;
      ps.forEach(function (q) {
        q[0].setAttribute('d', q[1].replace(re, function (_, x, y) {
          var r = x / 305;
          return x + ' ' + (+y + (1 + 15 * r * r * r) * Math.sin(w - r * 3)).toFixed(1);
        }));
      });
    }
    new MutationObserver(function () { if (!on && sk.classList.contains('run')) { on = true; requestAnimationFrame(frame); } }).observe(sk, { attributes: true, attributeFilter: ['class'] });
  });
  /*bed*/
  function bedPose(t) {
    var P = Math.PI / 180, f = function (n) { return n.toFixed(1); };
    var ez = function (a, b) { var x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
    var down = ez(.8, 1.5) - ez(9.4, 10.8), pull = ez(1.7, 3.3) - ez(8.6, 9.5), slp = t > 3.7 && t < 8.2 ? 1 : 0;
    var br = Math.sin((t - 3.6) * 2.1) * 1.4 * Math.min(ez(3.5, 4.2), 1 - ez(8, 8.5)), th = 60 * (1 - down) * P;
    var H = [142, 91], u = [-Math.cos(th), -Math.sin(th)], n = [Math.sin(th), -Math.cos(th)];
    var at = function (a, b) { return [H[0] + u[0] * a + n[0] * b, H[1] + u[1] * a + n[1] * b]; };
    var s = function (a) { return f(a[0]) + ' ' + f(a[1]); };
    var q = 137 - 44 * pull, mv = Math.sin(pull * Math.PI) * 5, y0 = 76 - br - mv, r = {};
    r.quilt = 'M' + f(q - 1) + ' 100C' + f(q - 5) + ' 92 ' + f(q - 4) + ' ' + f(y0 + 2) + ' ' + f(q + 5) + ' ' + f(y0) +
      'C' + f(q + 26) + ' ' + f(y0 - 4 - mv * .6) + ' ' + f(q * .5 + 90) + ' ' + f(80 + mv * .5) + ' 196 79C212 78 222 77 228 69C233 62 243 63 247 71C250 80 251 90 252 100Z';
    r.fold = 'M' + f(q + 13) + ' 99C' + f(q + 9) + ' 91 ' + f(q + 10) + ' ' + f(y0 + 5) + ' ' + f(q + 17) + ' ' + f(y0 - .6);
    r.fold2 = 'M222 98C226 92 230 86 238 84M196 97C198 92 203 88 210 87';
    r.clip = 'M-20-20H320V200H-20Z' + r.quilt;
    r.torso = 'M' + s(at(0, -7)) + 'C' + s(at(20, -8)) + ' ' + s(at(40, -8)) + ' ' + s(at(51, -5)) + 'C' + s(at(58, -2)) + ' ' + s(at(57, 9)) + ' ' + s(at(49, 12)) + 'C' + s(at(34, 16)) + ' ' + s(at(16, 14)) + ' ' + s(at(0, 14));
    var S = at(45, 5), E = [q + 3, y0 + 1], dx = E[0] - S[0], dy = E[1] - S[1], d = Math.min(47, Math.hypot(dx, dy)), k = Math.sqrt(Math.max(0, 24 * 24 - d * d / 4)), l = Math.hypot(dx, dy) || 1;
    var el = [S[0] + dx / 2 - dy / l * k, S[1] + dy / 2 + dx / l * k];
    r.arm = 'M' + s(S) + 'Q' + s([el[0] * 1.25 - (S[0] + E[0]) * .125, el[1] * 1.25 - (S[1] + E[1]) * .125]) + ' ' + s(E);
    r.hand = 'M' + s([E[0], E[1] - 4]) + 'a4 4 0 1 0 .1 0';
    var c = at(70 + 4 * down, 2 + 12 * down), py = 86 + 5 * down;
    r.head = 'translate(' + s(c) + ') rotate(' + f(-62 * down) + ')';
    r.eye = slp ? 'M-8.5 2q3 3.4 6 0M3 2q3 3.4 6 0' : (t > .3 && t < .45 ? 'M-7.5 2h4M4 2h4' : 'M-5.5 .6v2.6M6 .6v2.6');
    r.pil = 'M42 100C36 98 36 ' + f(py + 2) + ' 44 ' + f(py) + 'C60 ' + f(py - 3 + 5 * down) + ' 76 ' + f(py - 2 + 4 * down) + ' 88 ' + f(py) + 'C96 ' + f(py + 3) + ' 95 98 90 100';
    r.z = [0, 1, 2].map(function (i) {
      var a = ((t - 4 - i * 1.1) % 3.3 + 3.3) % 3.3 / 3.3, on = t > 4 + i * 1.1 && t < 8.4;
      return ['translate(' + f(88 + a * 30 + Math.sin(a * 6) * 3) + ' ' + f(54 - a * 38) + ') scale(' + f(.55 + a * .7) + ')', on ? Math.min(1, a * 5, (1 - a) * 3) : 0];
    });
    return r;
  }
  /*bed*/
  document.querySelectorAll('.doo.bed').forEach(function (b) {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    var last = 0, t = 0, on = false, el = {};
    b.querySelectorAll('[data-b]').forEach(function (e) { el[e.dataset.b] = e; });
    function frame(now) {
      on = b.classList.contains('run');
      if (!on) return;
      requestAnimationFrame(frame);
      if (now - last < 30) return;
      t = (t + Math.min(now - last, 60) / 1000) % 11; last = now;
      var r = bedPose(t);
      Object.keys(el).forEach(function (k) {
        if (k[0] === 'z') { var z = r.z[k[1]]; el[k].setAttribute('transform', z[0]); el[k].style.opacity = z[1]; }
        else el[k].setAttribute(k === 'head' ? 'transform' : 'd', r[k]);
      });
    }
    new MutationObserver(function () { if (!on && b.classList.contains('run')) { on = true; requestAnimationFrame(frame); } }).observe(b, { attributes: true, attributeFilter: ['class'] });
  });
  if (pages.length === 1) {
    var nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0] || {}).type;
    if (nav === 'back_forward' || nav !== 'reload' && document.referrer.indexOf(location.origin + '/') === 0) root.classList.add('back');
    window.addEventListener('pageshow', function (e) {
      var h = document.querySelector('.home');
      if (!e.persisted || !h) return;
      root.classList.add('back'); h.classList.remove('on'); void h.offsetWidth; h.classList.add('on');
    });
  }

  setLang(root.dataset.lang);
  show(false);
})();
