/* GSM website: scroll and interaction. */
(function () {
  'use strict';
  if (window.__gsmMainAbort) window.__gsmMainAbort.abort();
  window.__gsmMainAbort = new AbortController();
  var SIG = window.__gsmMainAbort.signal;
  window.GSM_READY = true;
  var root = document.documentElement, $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var calm = root.classList.contains('calm');
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; }, seg = function (a, b, v) { return clamp((v - a) / (b - a), 0, 1); };
  var ease = function (t) { return t * t * (3 - 2 * t); }, outC = function (t) { return 1 - Math.pow(1 - t, 3); }, mix = function (a, b, t) { return a + (b - a) * t; };
  var S = window.GSM_SETTINGS || {};

  /* ---------- contact details from settings.js ---------- */
  var wa = (S.whatsapp || '').replace(/\D/g, ''), insta = S.instagram || 'https://www.instagram.com/growth_strategy_management/';
  if (S.booking) $$('[data-link=booking]').forEach(function (a) { a.href = S.booking; });
  function addWay(label, href) {
    ['ways', 'footWays'].forEach(function (id) {
      var li = document.createElement('li'), a = document.createElement('a'); a.href = href; a.textContent = label;
      if (/^http/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
      li.appendChild(a); $('#' + id).appendChild(li);
    });
  }
  if (wa) addWay('WhatsApp', 'https://wa.me/' + wa + '?text=' + encodeURIComponent('Hello GSM Team, I would like to discuss a 360\u00b0 growth plan for my business.'));
  if (S.phone) addWay(S.phone, 'tel:' + S.phone.replace(/[^\d+]/g, ''));
  if (S.email) addWay(S.email, 'mailto:' + S.email);
  if (S.linkedin) addWay('LinkedIn', S.linkedin);
  var hello = 'Hello GSM Team, I would like to discuss a 360\u00b0 growth plan for my business.';
  $$('[data-link=whatsapp]').forEach(function (a) { if (wa) a.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(hello); else a.hidden = true; });

  /* ---------- contact form: writes the message, never pretends to have sent it ---------- */
  var form = $('#form'), ready = $('#ready'), note = $('#formNote'), send = $('#send');
  if (wa) { send.textContent = 'Send on WhatsApp'; note.textContent = 'WhatsApp opens with your message already typed. You press send.'; }
  else if (S.email) { send.textContent = 'Send by email'; note.textContent = 'Your email app opens with the message already typed. You press send.'; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), g = function (k) { return (f.get(k) || '').toString().trim(); };
    var t = ['Hello GSM team, I would like to talk about growing my business.', '', 'Name: ' + g('name'), 'Company: ' + g('company'), 'WhatsApp or phone: ' + g('phone')];
    if (g('email')) t.push('Email: ' + g('email'));
    t.push('Primary focus: ' + g('focus')); if (g('message')) t.push('', g('message'));
    t = t.join('\n');
    var go = $('#readyGo'), how = $('#readyHow');
    if (wa) { go.href = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(t); go.textContent = 'Open WhatsApp'; how.textContent = 'WhatsApp should have opened with this message. If it did not, use the button below.'; window.open(go.href, '_blank', 'noopener'); }
    else if (S.email) { go.href = 'mailto:' + S.email + '?subject=' + encodeURIComponent('Growth call: ' + g('company')) + '&body=' + encodeURIComponent(t); go.removeAttribute('target'); go.textContent = 'Open email'; how.textContent = 'Your email app should have opened with this message. If it did not, use the button below.'; location.href = go.href; }
    else { go.href = insta; how.textContent = 'It has not been sent yet. Copy it, open GSM on Instagram, and paste it into a direct message.'; }
    $('#readyText').value = t; form.hidden = true; ready.hidden = false; ready.focus({ preventScroll: true });
  });
  $('#again').addEventListener('click', function () { ready.hidden = true; form.hidden = false; form.elements.name.focus({ preventScroll: true }); });
  $('#copy').addEventListener('click', function () {
    var b = this, ta = $('#readyText'), done = function (ok) { b.textContent = ok ? 'Copied' : 'Press Ctrl+C to copy'; setTimeout(function () { b.textContent = 'Copy message'; }, 2200); };
    ta.focus({ preventScroll: true }); ta.select();
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(ta.value).then(function () { done(true); }, function () { done(document.execCommand('copy')); });
    else done(document.execCommand('copy'));
  });
  var tabs = $$('[role=tab]');
  function pick(t, focus) { tabs.forEach(function (b) { var on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !on; }); if (focus) t.focus(); }
  tabs.forEach(function (b, i) { b.addEventListener('click', function () { pick(b); }); b.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') pick(tabs[(i + 1) % tabs.length], true); }); });

  /* ---------- menu and section jumps ---------- */
  var nav = $('#nav'), toggle = $('.nav-toggle'), wipe = $('#wipe');
  function menu(open) { nav.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; }
  toggle.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); toggle.focus(); } }, { signal: SIG });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey) return;
    var href = a.getAttribute('href') || ''; var hash = href.indexOf('#') >= 0 ? href.slice(href.indexOf('#') + 1) : ''; var t = hash ? document.getElementById(hash) : null; if (!t) return;
    e.preventDefault(); menu(false);
    var jump = function () {
      var y = t.id === 'home' ? 0 : t.getBoundingClientRect().top + scrollY - (/work|contact|why-gsm|main/.test(t.id) ? 0 : 20);
      scrollTo(0, y); sy = scrollY; history.replaceState(null, '', a.getAttribute('href')); if (!t.hasAttribute('tabindex')) t.tabIndex = -1; t.focus({ preventScroll: true }); t.style.outline = 'none';
    };
    if (calm) return jump();
    wipe.classList.add('on'); setTimeout(function () { jump(); setTimeout(function () { wipe.classList.remove('on'); }, 90); }, 240);
  }, { signal: SIG });

  /* ---------- build the arch and the tilted gallery ---------- */
  var IMG = '/images/work/', phoneSize = innerWidth <= 760;
  var pics = ['avcon-0-s', 'kala-3', '@kk', 'invara-0-s', 'nhf-1', 'avcon-2', 'kala-4', 'invara-1', 'avcon-4', 'nhf-2', 'kala-0-s', 'avcon-0-s', '@pp', 'invara-2', 'kala-6', 'nhf-0-s', 'avcon-3', 'invara-0-s', 'kala-7', 'avcon-1', '@gg', 'nhf-0-s'];
  if (phoneSize) pics = ['avcon-0-s', 'kala-3', '@kk', 'invara-0-s', 'nhf-0-s', 'avcon-2', 'kala-4', 'kala-0-s', 'invara-1', 'avcon-4', '@pp', 'invara-0-s', 'nhf-2', 'kala-6', 'avcon-1', '@gg'];
  var words = { '@kk': 'Kartik<br>Kapoor', '@pp': 'Prem<br>Prakash', '@gg': 'GSM' };
  var arch = $('#arch'), cards = pics.map(function (p) {
    var d = document.createElement('div'); d.className = 'cardlet';
    if (p[0] === '@') { d.className += ' word ' + p.slice(1); d.innerHTML = words[p]; } else { var i = new Image(); i.src = IMG + p + '.jpg'; i.alt = ''; i.decoding = 'async'; d.appendChild(i); }
    arch.appendChild(d); return d;
  });
  var tilt = $('#tiltgrid');
  [['avcon-0-s', 'kala-6', 'invara-2', 'nhf-0-s', 'kala-3'], ['kala-0-s', 'avcon-2', 'nhf-2', 'invara-0-s', 'avcon-6'], ['invara-0-s', 'nhf-1', 'kala-4', 'avcon-4', 'kala-7']].forEach(function (col) {
    var c = document.createElement('div'); col.forEach(function (p) { var i = new Image(); i.src = IMG + p + '.jpg'; i.alt = ''; i.width = 640; i.height = 400; i.decoding = 'async'; c.appendChild(i); }); tilt.appendChild(c);
  });

  /* ---------- small text effects ---------- */
  if (!calm) { var sl = $('#sectors'); $$('li', sl).forEach(function (l) { var c = l.cloneNode(true); c.setAttribute('aria-hidden', 'true'); sl.appendChild(c); }); }
  var creed = $('#creed'), hot = /^(strategy|positioning|systems|vision)$/i;
  creed.setAttribute('aria-label', creed.textContent);
  creed.innerHTML = creed.textContent.split(' ').map(function (w) { return '<span aria-hidden="true"' + (hot.test(w) ? ' class="hot"' : '') + '>' + w + '</span>'; }).join(' ');
  var creedW = $$('span', creed);
  var seen = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; seen.unobserve(e.target); e.target.classList.add(e.target.classList.contains('svc') ? 'on' : 'in'); if (e.target.id === 'nums') countUp();
    });
  }, { rootMargin: '0px 0px -14% 0px', threshold: .12 });
  $$('[data-lines],.svc').forEach(function (e) { seen.observe(e); }); if (!calm) seen.observe($('#nums'));
  function countUp() {
    $$('#nums dd').forEach(function (d, i) {
      var n = +d.dataset.n, t0 = performance.now() + i * 120, D = 1100;
      (function f(now) { var k = clamp((now - t0) / D, 0, 1); d.textContent = Math.round(outC(k) * n) + (d.dataset.after || ''); if (k < 1) requestAnimationFrame(f); })(performance.now());
    });
  }

  /* ---------- 3D scene ---------- */
  var canvas = $('#gl'), home = $('#scene'), sky = $('#contactSky'), scene = null, stage = $('#stage'), dpr = Math.min(devicePixelRatio || 1, 1.5);
  if (window.GSMScene) { try { scene = GSMScene.create(canvas, { small: phoneSize }); } catch (e) { scene = null; } }
  if (!scene) canvas.style.display = 'none';
  canvas.addEventListener('webglcontextlost', function () { scene = null; canvas.style.display = 'none'; });

  /* ---------- layout measurements ---------- */
  var W, H, A = {}, L = {}, sy = scrollY, svcs = $$('.svc'), notes = $$('.note'), steps = $$('#steps li'), darks = $$('[data-nav=dark]'), beats = $$('[data-beat]'), ticks = $$('#ticks i'), pins = [];
  svcs.forEach(function (s, i) { s.style.setProperty('--i', i); });
  /* places on the globe: longitude, latitude, label, side of the dot the label sits on */
  var PLACES = [
    [39.27, -6.80, 'Dar es Salaam', 'r'], [30.06, -1.95, 'Rwanda', 'l up'], [29.36, -3.38, 'Burundi', 'l dn'], [36.82, -1.29, 'Kenya', 'r'],
    [51.53, 25.29, 'Doha', 'l'], [72.88, 19.08, 'Mumbai', 'l'], [80.95, 26.85, 'Lucknow', 'r up'], [77.21, 28.61, 'Delhi', 'l up'], [82.97, 25.32, 'Varanasi', 'r dn'], [37.62, 55.75, 'Russia', 'r', 1],
    [40.0, -5.0, 'East Africa', 'r', 2], [51.53, 25.29, 'Qatar', 'r', 2], [73.0, 14.5, 'India', 'l', 2]];
  PLACES.forEach(function (p) { var d = document.createElement('div'); d.className = 'pin ' + p[3] + (p[4] ? ' group' : ''); d.innerHTML = '<i></i><b>' + p[2] + '</b>'; if (p[4] === 1) d.firstChild.style.opacity = 1; $('#pins').appendChild(d); pins.push(d); });
  var track = $('#track'), work = $('#work'), shift = $('#shift');
  function top(e) { return e.getBoundingClientRect().top + scrollY; }
  function measure() {
    W = root.clientWidth; H = stage.clientHeight || innerHeight; var mob = W <= 760 || W / H < .85;
    root.classList.toggle('pinned', !calm && W > 900 && innerHeight >= 460);
    var tall = 0; svcs.forEach(function (c) { tall = Math.max(tall, c.offsetHeight); }); root.classList.toggle('stackable', !calm && tall + (W <= 760 ? 66 : 76) + 59 <= innerHeight + 46);
    var pin = root.classList.contains('pinned');
    A.R = mob ? Math.min(W * .50, H * .27) : Math.min(W * .315, H * .50); A.cy = mob ? H * .40 : H * .69; A.w = A.R * (mob ? .44 : .325); A.mob = mob;
    maskAt = -1;
    cards.forEach(function (c) { c.style.width = A.w + 'px'; c.style.height = A.w * .625 + 'px'; c.style.margin = -A.w * .3125 + 'px 0 0 ' + -A.w / 2 + 'px'; c.style.fontSize = A.w * .165 + 'px'; });
    track.style.transform = '';
    L.over = pin ? Math.max(0, track.scrollWidth - W) : 0; work.style.height = pin ? innerHeight + L.over + 'px' : '';
    L.journey = stage.parentNode.offsetHeight - H; L.work = top(work); L.shift = top(shift); L.shiftH = shift.offsetHeight - innerHeight; L.contact = top($('#contact')); L.pin = pin;
    sizeRing(); sizeField(); place(); arrows();
  }
  /* the street is heavier than the sky, so each keeps its own picture quality */
  var quality = { globe: 1, city: 1 }, showing = 'globe';
  function place() { var b = canvas.parentNode; if (scene) { scene.setScale(quality[showing]); scene.resize(b.clientWidth, b.clientHeight, dpr); } }

  /* ---------- pointer ---------- */
  var P = { x: 0, y: 0, tx: 0, ty: 0, on: false, cx: -1, cy: -1 };
  addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; P.tx = e.clientX / innerWidth * 2 - 1; P.ty = e.clientY / innerHeight * 2 - 1; P.cx = e.clientX; P.cy = e.clientY; P.on = true; }, { passive: true, signal: SIG });

  /* ---------- arch ---------- */
  var N = cards.length, intro = calm || !root.classList.contains('loading') ? 1 : 0, open = intro;
  var maskAt = -1;
  function drawArch(t, out) {
    var o = ease(open);
    if (maskAt !== o) { maskAt = o; var lift = (1 - o) * H * .75; arch.style.webkitMaskImage = arch.style.maskImage = 'linear-gradient(#000 ' + (A.cy - H * (A.mob ? .12 : H < 700 ? .30 : .20) + lift).toFixed(0) + 'px,transparent ' + (A.cy + H * (A.mob ? .03 : H < 700 ? -.10 : .0) + lift).toFixed(0) + 'px)'; }
    var R0 = A.R * mix(.70, 1, o), cy = mix(A.mob ? A.cy : H * .60, A.cy, o), R = R0 * (1 + out * 2.1), step = mix(172 / (N - 1), 360 / N, o), spin = calm ? 0 : o * (t * 1.7 + out * 34), vis = 1 - seg(.62, 1, out);
    arch.style.visibility = vis <= 0 ? 'hidden' : 'visible'; if (vis <= 0) return; arch.style.opacity = vis;
    var k = R / A.R * mix(.88, 1, o), cx = W / 2 + P.x * -10 * o;
    for (var i = 0; i < N; i++) {
      var th = (i - (N - 1) / 2) * step + spin; if (o > .98) th = ((th + 180) % 360 + 360) % 360 - 180;
      var r = th * Math.PI / 180, x = cx + R * Math.sin(r), y = cy - R * Math.cos(r) + P.y * -8 * o, rot = th, sc = k;
      if (intro < 1) { /* cards spring up from the bottom one after another */
        var f = clamp((intro - i / N * .74) / .26, 0, 1); if (f <= 0) { cards[i].style.transform = 'translate(-999px,-999px)'; continue; }
        var e = outC(f), sx = cx + (x - cx) * .55; x = mix(sx, x, e * e); y = mix(H + A.w, y, e); rot = mix(th + 50 * Math.sin(i * 2.4) + 30, th, e); sc = k * mix(.72, 1, e);
      }
      cards[i].style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
    }
  }

  /* ---------- opening journey ---------- */
  /* positions along the journey, in screens of scroll */
  var hero = $('#hero'), side = $('.hero-side'), shade = $('#shade'), tickBox = $('#ticks'), pinsAt = [[22, 4], [51.2, 25.3], [79, 22]];
  var BEATS = [[1.25, 2.30], [2.70, 4.40], [5.70, 7.20], [8.05, 8.97]];
  var state = { mx: 9, my: 9 };
  function journey(J, t) {
    var full = L.journey / H, u = J / full * 9.55; /* same story whatever the section height */
    if (calm) u = [0, 1.9, 2.95, 4.05, 6.05, 8.45][clamp(Math.floor(J / full * 6), 0, 5)];
    var asp = W / H, mob = A.mob, out = calm ? (u > 0 ? 1 : 0) : ease(seg(.25, 1.55, u));
    var hf = calm ? (u > 0 ? 1 : 0) : seg(.12, .72, u);
    hero.style.opacity = 1 - hf; hero.style.visibility = hf >= 1 ? 'hidden' : ''; hero.style.transform = 'translate3d(0,' + (-hf * 46).toFixed(1) + 'px,0)';
    drawArch(t, out);
    beats.forEach(function (b, i) {
      var r = BEATS[i], a = calm ? +(u >= r[0] && u < r[1]) : seg(r[0], r[0] + .22, u) * (1 - seg(r[1] - .2, r[1], u));
      b.style.opacity = a; b.style.visibility = a > .01 ? 'visible' : 'hidden'; b.style.transform = calm ? '' : 'translate3d(0,' + ((1 - seg(r[0], r[0] + .3, u)) * 46 - seg(r[1] - .25, r[1], u) * 34).toFixed(1) + 'px,0)';
      ticks[i].style.setProperty('--f', seg(r[0], r[1], u) * 100 + '%');
    });
    tickBox.style.opacity = seg(1.2, 1.5, u) * (1 - seg(8.9, 9.1, u));
    shade.style.opacity = (mob ? 1 : .8) * Math.max(seg(2.5, 2.85, u) * (1 - seg(4.3, 4.6, u)), seg(5.55, 5.95, u) * (1 - seg(7.15, 7.55, u)), seg(7.95, 8.2, u) * (1 - seg(8.85, 9.05, u)));

    var k1 = ease(seg(.5, 1.6, u)), k2 = ease(seg(2.15, 2.95, u)), k3 = ease(seg(3.30, 4.00, u)), k4 = ease(seg(4.15, 4.95, u)), s = state;
    s.my0 = mob ? .17 : 0; s.t = calm ? 6 : t; s.scene = u < 4.9 ? 'globe' : 'city';
    var r0 = A.R / H * (mob ? .56 : .46), cy0 = -((A.cy - (mob ? H * .02 : H * .035)) - H / 2) / H;
    /* wide view with Russia in frame, then down to East Africa, across Doha to India, then into the clouds */
    s.r = mix(mix(mix(r0, mob ? .31 : .60, k1), mob ? .86 : 1.55, k2), mob ? 1.5 : 2.5, k4);
    s.x = mix(mix(0, asp * (mob ? .10 : .25), k1), mob ? .0 : -asp * .17, k2); s.y = mix(mix(cy0, mob ? .16 : -.05, k1), mob ? .16 : .10, k2);
    var idle = calm ? 0 : Math.sin(t * .11) * 13 * (1 - k1);
    s.lon = mix(mix(44 + idle, mob ? 35.5 : 36, k2), 77.5, k3) + P.x * 5 * (1 - k2 * .75); s.lat = mix(mix(mix(11, 22, k1), -3, k2), 23.5, k3) + P.y * 3 * (1 - k2 * .75);
    s.mist = 1 - seg(.35, 1.15, u); s.rush = k1 * .5 + k2 * .5 + k4;
    s.mx = P.on ? (P.cx / W - .5) * asp : 9; s.my = P.on ? .5 - P.cy / H : 9;
    s.vz = (u - 3.95) * 1.25;
    s.veil = u < 4.9 ? ease(seg(4.25, 4.86, u)) : 1 - ease(seg(4.92, 5.70, u)); if (calm) s.veil = 0; if (s.scene === 'city' && scene && !scene.cityReady()) s.veil = 1; /* stay in the clouds until the street is ready */
    s.u = u < 7.85 ? seg(4.9, 7.85, u) * .755 : mix(.755, 1, seg(7.85, 9.17, u));
    s.phone = seg(.84, .965, s.u); s.white = ease(seg(9.03, 9.19, u)); s.px = calm ? 0 : P.x; s.py = calm ? 0 : P.y;
    if (calm && u > 8) { s.u = .9; s.phone = .5; s.white = 0; }
    canvas.style.opacity = ease(open);
    if (scene) {
      if (s.scene !== showing) { showing = s.scene; slow = cnt = 0; place(); }
      scene.render(s);
      var far = seg(1.42, 1.7, u) * (1 - seg(2.25, 2.5, u)), dotsOn = s.scene === 'globe' ? seg(1.3, 1.6, u) * (1 - seg(4.35, 4.65, u)) : 0, near = seg(2.55, 2.85, u);
      pins.forEach(function (p, i) {
        var q0 = PLACES[i], kind = q0[4], a = s.scene !== 'globe' ? 0 : kind ? far : dotsOn; if (a <= 0) { p.style.opacity = 0; return; }
        var q = scene.project(s, q0[0], q0[1]); a *= seg(.12, .3, q.z) * seg(-.02, .02, q.x) * (1 - seg(.98, 1.02, q.x)) * seg(.10, .15, q.y);
        p.style.opacity = a; p.style.transform = 'translate3d(' + (q.x * W).toFixed(1) + 'px,' + (q.y * H).toFixed(1) + 'px,0) scale(' + (kind ? 1 : mix(.62, 1, near)).toFixed(2) + ')'; if (!kind) p.lastChild.style.opacity = near;
      });
    }
  }

  /* ---------- process ring: the logo swirl itself ---------- */
  var ring = $('#ring'), rx = ring.getContext('2d'), D = window.GSM_DOTS || [], dotsA = [], ringP = -1, num = $('#ringNum>div');
  for (var i = 0; i < D.length; i += 3) { var an = Math.atan2(D[i + 1], D[i]) * 180 / Math.PI; dotsA.push([D[i], D[i + 1], D[i + 2], clamp(((an - 30 + 360) % 360 - 25) / 300, 0, 1)]); }
  function sizeRing() { var w = ring.clientWidth; ring.width = ring.height = Math.max(2, Math.round(w * dpr)); ringP = -1; }
  function drawRing(p) {
    if (Math.abs(p - ringP) < .0008) return; ringP = p; var n = ring.width, c = n / 2, R = c * .95; rx.clearRect(0, 0, n, n);
    dotsA.forEach(function (d) {
      /* fills along the swirl, from its lower tail right round to the top-right tip */
      var q = d[3], on = ease(seg(q * .9, q * .9 + .1, p)), rr = d[2] * R * mix(.55, 1.12, on);
      rx.fillStyle = on > .5 ? '#FF6303' : '#C3CCDA'; rx.beginPath(); rx.arc(c + d[0] * R, c + d[1] * R, Math.max(.6, rr), 0, 6.2832); rx.fill();
    });
  }

  /* ---------- dot field that follows the cursor ---------- */
  var field = $('#field'), fx = field.getContext('2d'), why = $('#why-gsm');
  function sizeField() { field.width = Math.round(field.clientWidth * Math.min(dpr, 1.25)); field.height = Math.round(field.clientHeight * Math.min(dpr, 1.25)); drawField(0); }
  function drawField(t) {
    var w = field.width, h = field.height, k = Math.min(dpr, 1.25), g = 26 * k, b = field.getBoundingClientRect(), mx = P.on && !calm ? (P.cx - b.left) * k : -9999, my = (P.cy - b.top) * k;
    fx.clearRect(0, 0, w, h); fx.fillStyle = '#FF6303';
    for (var y = g / 2, r = 0; y < h; y += g, r++) for (var x = g / 2 + (r % 2) * g / 2; x < w; x += g) {
      var nx = x / w, ny = y / h, s = Math.max(0, nx * 1.25 - .42 - ny * .42 + .10 * Math.sin(nx * 7 + t * .5 + ny * 5)), dx = x - mx, dy = y - my, m = Math.exp(-(dx * dx + dy * dy) / (26000 * k * k));
      var rad = (s * 7 + m * 8.5) * k; if (rad < .5) continue; fx.globalAlpha = clamp(.10 + s * .34 + m * .55, 0, .9) * (1 - ny * ny); fx.beginPath(); fx.arc(x, y, rad, 0, 6.2832); fx.fill();
    }
    fx.globalAlpha = 1;
  }

  /* ---------- everything tied to scroll ---------- */
  var rail = $('#rail'), now = $('#workNow'), swapA = $('.swap-a'), swapB = $('.swap-b'), scatter = [[-46, 34, -9], [18, -30, 6], [38, 46, 11]], dock = $('#dock'), navA = $$('.nav-links a'), navT = navA.map(function (a) { var href = a.getAttribute('href') || '', i = href.indexOf('#'); if (i < 0) return null; try { return $(href.slice(i)); } catch (err) { return null; } }), stuck = 0;
  function sections() {
    var vh = innerHeight, i;
    var under = darks.some(function (d) { var b = d.getBoundingClientRect(); return b.top <= 38 && b.bottom > 38; }); nav.classList.toggle('dark', under);
    var dk = scrollY > L.journey * .62 && scrollY < L.contact - vh * .45 && !(L.pin && vh < 780 && scrollY > L.work - vh * .5 && scrollY < L.work + L.over + vh * .5); dock.classList.toggle('show', dk); nav.classList.toggle('docked', dk);
    var cur = -1; navT.forEach(function (t, j) { if (t && t.getBoundingClientRect().top < vh * .4) cur = j; }); navA.forEach(function (a, j) { if (j === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (calm) { creedW.forEach(function (w) { w.classList.add('lit'); }); drawRing(1); return; }

    if (root.classList.contains('stackable')) for (i = 0; i < svcs.length; i++) {
      var n = svcs[i + 1], c = 0; if (n) { var b = svcs[i].getBoundingClientRect(), nb = n.getBoundingClientRect(); c = clamp(1 - (nb.top - b.top) / (b.height + 26), 0, 1); }
      cover[i] = c; svcs[i].style.setProperty('--dim', (c * .55).toFixed(3));
    }
    var tb = tilt.parentNode.getBoundingClientRect(); if (tb.bottom > 0 && tb.top < vh) { var tp = seg(vh, -tb.height, tb.top); [].forEach.call(tilt.children, function (c, j) { c.style.transform = 'translate3d(0,' + ((j % 2 ? 1 : -1) * (tp - .5) * 150).toFixed(1) + 'px,0)'; }); }

    if (L.pin) {
      var wp = clamp((sy - L.work) / (L.over || 1), 0, 1); track.style.transform = 'translate3d(' + (-wp * L.over).toFixed(1) + 'px,0,0)'; rail.style.transform = 'scaleX(' + wp.toFixed(4) + ')';
      now.textContent = '0' + Math.min(6, 1 + Math.floor(wp * 6.2)); arrows();
      var q = clamp((sy - L.shift) / L.shiftH, 0, 1);
      notes.forEach(function (n, j) {
        var a = ease(seg(.08, .46, q)), f = ease(seg(.44 + j * .10, .68 + j * .10, q)), z = scatter[j];
        n.style.transform = 'translate3d(' + (z[0] * (1 - a)).toFixed(1) + 'px,' + (z[1] * (1 - a)).toFixed(1) + 'px,0) rotate(' + (z[2] * (1 - a)).toFixed(2) + 'deg) rotateY(' + (180 * f).toFixed(1) + 'deg)';
      });
      var sw = seg(.52, .66, q); swapA.style.opacity = 1 - seg(0, .5, sw); swapB.style.opacity = seg(.5, 1, sw); swapA.style.transform = 'translateY(' + (-sw * 26) + 'px)'; swapB.style.transform = 'translateY(' + ((1 - sw) * 26) + 'px)';
    } else { swapA.style.cssText = swapB.style.cssText = track.style.transform = ''; notes.forEach(function (n) { n.style.transform = ''; }); }

    var fb = steps[0].getBoundingClientRect(), lb = steps[3].getBoundingClientRect(), pr;
    if (W <= 760) { var rb = ring.getBoundingClientRect(); pr = seg(vh * .9, vh * .1, rb.top); } else pr = clamp((vh * .52 - fb.top) / (lb.bottom - fb.top), 0, 1);
    drawRing(seg(0, .77, pr)); var st = clamp(Math.floor(pr * 4), 0, 3); num.style.transform = 'translateY(' + -st * 25 + '%)'; steps.forEach(function (l, j) { l.classList.toggle('off', j !== st); });
    var cb = creed.getBoundingClientRect(), cp = seg(vh * .86, vh * .30, cb.top) * creedW.length; if (cb.top < vh && cb.bottom > -vh) creedW.forEach(function (w, j) { w.classList.toggle('lit', j < cp); });
  }
  /* ---------- service tiles: lean towards the cursor in 3D ---------- */
  var cover = svcs.map(function () { return 0; }), lean = svcs.map(function () { return { x: 0, y: 0, k: 0, tx: 0, ty: 0, tk: 0, still: true }; });
  svcs.forEach(function (el, i) {
    var T = lean[i];
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch' || calm) return; var b = el.getBoundingClientRect();
      T.tx = clamp((e.clientX - b.left) / b.width * 2 - 1, -1, 1); T.ty = clamp((e.clientY - b.top) / b.height * 2 - 1, -1, 1); T.tk = 1; T.still = false;
    });
    el.addEventListener('pointerleave', function () { T.tx = T.ty = T.tk = 0; });
  });
  function tiles(dt) {
    var f = 1 - Math.exp(-dt * 9);
    for (var i = 0; i < svcs.length; i++) {
      var T = lean[i], el = svcs[i], c = cover[i], sc = 1 - c * .045;
      if (T.still && T.c === c) continue; T.c = c;
      T.x += (T.tx - T.x) * f; T.y += (T.ty - T.y) * f; T.k += (T.tk - T.k) * f;
      if (!T.tk && T.k < .002) { T.x = T.y = T.k = 0; T.still = true; }
      el.style.transform = T.k || c > .001 ? 'perspective(1300px) translateY(' + (-(1 - sc) * 50).toFixed(3) + '%) scale(' + sc.toFixed(4) + ') translateZ(' + (T.k * 14).toFixed(1) + 'px) rotateX(' + (-T.y * 5.5).toFixed(2) + 'deg) rotateY(' + (T.x * 6.5).toFixed(2) + 'deg)' : '';
      el.style.setProperty('--mx', T.x.toFixed(3)); el.style.setProperty('--my', T.y.toFixed(3)); el.style.setProperty('--hov', T.k.toFixed(3));
    }
  }
  function hovering(sel, every, fn) { /* runs a small loop while the cursor is over a tile, and slowly while it is on screen on touch devices */
    var el = $(sel).closest('.svc'), id = 0, go = function () { if (!id && !calm) { fn(); id = setInterval(fn, every); } }, stop = function () { clearInterval(id); id = 0; };
    el.addEventListener('pointerenter', go); el.addEventListener('pointerleave', stop);
    if (matchMedia('(hover: none)').matches) new IntersectionObserver(function (e) { e[0].isIntersecting ? go() : stop(); }, { threshold: .6 }).observe(el);
  }
  /* 1. new leads keep arriving */
  var leads = ['Hi, I saw your ad. Can we talk?', 'Can you send me your price list?', 'Do you have a slot on Thursday?', 'Can I visit this weekend?'], li = 0, lead = $('.lead');
  hovering('.v-funnel', 1700, function () { lead.classList.remove('pop'); void lead.offsetWidth; $('#leadText').textContent = leads[li = (li + 1) % leads.length]; lead.classList.add('pop'); });
  /* 2. ask the search tile a question (answers come from the GSM blog) */
  var answers = ['It structures your content so Google and voice assistants can lift one direct answer: featured snippets, \u201cPeople also ask\u201d, Siri.', 'It builds the authority and citations that lead ChatGPT, Perplexity, and Google AI Overviews to recommend your brand.', 'Yes. AEO wins quick, high-intent questions. GEO builds lasting authority in AI conversations.', 'Answer first, explain later. Put the core answer in the first two or three sentences, then back it up with structured data.'], log = $('#chatLog'), talk = 0;
  $$('#asks button').forEach(function (b, i) {
    b.addEventListener('click', function () {
      clearTimeout(talk); $$('#asks button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      log.innerHTML = '<p class="msg me now"></p><p class="msg bot now wait"><i></i><i></i><i></i></p>'; log.firstChild.textContent = b.textContent;
      talk = setTimeout(function () { var m = log.lastChild; m.className = 'msg bot now'; m.textContent = answers[i]; var c = document.createElement('span'); c.textContent = 'From the GSM blog'; m.appendChild(c); }, calm ? 0 : 750);
    });
  });
  /* 3. scrub through the reel by moving across the phone */
  var reel = $('.v-reel'), phone = $('.phone');
  phone.addEventListener('pointermove', function (e) { var b = phone.getBoundingClientRect(); phone.dataset.f = clamp(Math.floor((e.clientX - b.left) / b.width * 3), 0, 2) + 1; });
  phone.addEventListener('pointerleave', function () { delete phone.dataset.f; });
  $$('.cal i').forEach(function (d, i) { d.style.setProperty('--n', i % 7 + Math.floor(i / 7)); });
  /* 5. design sets: choose one, or let them change while the cursor rests on the tile */
  var sets = $$('#studio img'), setB = $$('.shots button'), si = 0, chosen = false;
  function showSet(i) { si = i; sets.forEach(function (m, k) { m.loading = 'eager'; m.classList.toggle('on', k === i); }); setB.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); }); }
  setB.forEach(function (b, i) { b.addEventListener('click', function () { chosen = true; showSet(i); }); });
  (function () { var wait = true; hovering('.v-studio', 2800, function () { if (wait) { wait = false; return; } if (!chosen) showSet((si + 1) % 3); }); })();
  /* 6. prospects move along the pipeline */
  var rows = $$('.sheet>div:not(.sh) em'), names = ['Researched', 'Contacted', 'Replied', 'Qualified'], at = rows.map(function (r) { return +r.className.slice(1) - 1; }), ri = 0;
  hovering('.v-sheet', 620, function () {
    for (var n = 0; n < rows.length; n++) { ri = (ri + 3) % rows.length; if (at[ri] < 3) break; }
    if (at[ri] === 3) at = at.map(function (a, k) { return k ? Math.min(2, k % 3) : 3; }); else at[ri]++;
    rows.forEach(function (r, k) { var c = 's' + (at[k] + 1); if (r.className !== c) { r.className = c; r.textContent = names[at[k]]; r.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); } });
  });

  /* ---------- work gallery: arrows, drag, and sideways swipes ---------- */
  var view = $('#trackView'), jobs = $$('.job'), prev = $('#prev'), next = $('#next'), goal = -1, goalT = 0;
  function gx() { return L.pin ? clamp(scrollY - L.work, 0, L.over) : view.scrollLeft; }
  function gmax() { return L.pin ? L.over : view.scrollWidth - view.clientWidth; }
  function gset(x, smooth) { x = clamp(x, 0, gmax()); var o = { behavior: smooth && !calm ? 'smooth' : 'auto' }; if (L.pin) { o.top = L.work + x; scrollTo(o); } else { o.left = x; view.scrollTo(o); } }
  function arrows() { if (!jobs) return; var x = gx(), m = gmax(); prev.setAttribute('aria-disabled', x < 4); next.setAttribute('aria-disabled', x > m - 4); }
  function step(d) {
    var pad = jobs[0].offsetLeft, x = goal >= 0 ? goal : gx(), m = gmax(), stops = jobs.map(function (j) { return Math.min(m, j.offsetLeft - pad); }), t = d > 0 ? m : 0;
    if (d > 0) { for (var i = 0; i < stops.length; i++) if (stops[i] > x + 12) { t = stops[i]; break; } } else for (var k = stops.length - 1; k >= 0; k--) if (stops[k] < x - 12) { t = stops[k]; break; }
    goal = t; clearTimeout(goalT); goalT = setTimeout(function () { goal = -1; }, 700); gset(t, true);
  }
  prev.addEventListener('click', function () { step(-1); }); next.addEventListener('click', function () { step(1); });
  view.addEventListener('scroll', arrows, { passive: true });
  view.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); } });
  view.addEventListener('wheel', function (e) { var dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX; if (!L.pin || Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return; e.preventDefault(); gset(gx() + dx); }, { passive: false });
  var grab = null;
  view.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; grab = { x: e.clientX, from: gx(), moved: false }; });
  addEventListener('pointermove', function (e) { if (!grab) return; var d = e.clientX - grab.x; if (!grab.moved && Math.abs(d) < 6) return; grab.moved = true; root.classList.add('dragging'); view.style.scrollSnapType = 'none'; gset(grab.from - d); }, { signal: SIG });
  addEventListener('pointerup', function () { if (!grab) return; var m = grab.moved; grab = null; root.classList.remove('dragging'); view.style.scrollSnapType = ''; if (m) { var stop = function (e) { e.preventDefault(); e.stopPropagation(); }; view.addEventListener('click', stop, { capture: true, once: true }); setTimeout(function () { view.removeEventListener('click', stop, true); }, 60); } }, { signal: SIG });
  view.addEventListener('dragstart', function (e) { e.preventDefault(); });

  /* keyboard users: bring the focused project into view inside the pinned gallery */
  track.addEventListener('focusin', function (e) { if (!L.pin) return; var j = e.target.closest('.job'), r = j.getBoundingClientRect(); if (r.left >= 0 && r.right <= W && r.top >= 0 && r.bottom <= innerHeight) return;
    var go = function () { $('#trackView').scrollLeft = 0; scrollTo(0, L.work + clamp((j.offsetLeft - W * .2) / (L.over || 1), 0, 1) * L.over); }; go(); requestAnimationFrame(go); });

  /* ---------- one loop for everything ---------- */
  var prepared = false, last = performance.now(), slow = 0, cnt = 0, first = true, wasY = -1, host = 'home';
  function skyScene(t) {
    var b = sky.getBoundingClientRect(), a = b.width / b.height;
    scene.render({ t: calm ? 6 : t, scene: 'globe', lon: 48 + (calm ? 0 : Math.sin(t * .1) * 14), lat: 12, r: A.mob ? .085 : .27, x: A.mob ? a * .34 : a * .43, y: A.mob ? -.475 : -.44, mist: 0, rush: 0, mx: P.on ? ((P.cx - b.left) / b.width - .5) * a : 9, my: P.on ? .5 - (P.cy - b.top) / b.height : 9, veil: 0, white: 0 });
  }
  function frame(nowT) {
    if (SIG.aborted) return;
    requestAnimationFrame(frame);
    var dt = Math.min(.1, (nowT - last) / 1000), t = nowT / 1000; last = nowT;
    sy += (scrollY - sy) * (calm ? 1 : 1 - Math.exp(-dt * 10)); if (Math.abs(scrollY - sy) < .3) sy = scrollY;
    P.x += (P.tx - P.x) * (1 - Math.exp(-dt * 5)); P.y += (P.ty - P.y) * (1 - Math.exp(-dt * 5));
    var want = scrollY > L.contact - innerHeight * 1.2 ? 'contact' : 'home';
    if (scene && want !== host) { host = want; (want === 'contact' ? sky : home).appendChild(canvas); canvas.style.opacity = 1; showing = 'globe'; place(); first = true; }
    var live = false;
    if (sy <= L.journey + H) { if (!calm || first || sy !== wasY) journey(clamp(sy, 0, L.journey) / H, t); live = true; }
    else if (host === 'contact' && scene) { if (!calm || first || sy !== wasY) skyScene(t); live = true; }
    if (sy !== wasY || first) sections(); tiles(dt);
    var wb = why.getBoundingClientRect(); if (!calm && wb.top < innerHeight && wb.top > -780) drawField(t);
    /* lower the 3D quality a little on slower machines so scrolling stays smooth */
    if (live && scene && !calm && !first && prepared && document.visibilityState === 'visible') { slow += dt; if (++cnt === 24) { if (slow / cnt > .0205 && quality[showing] > .6) { quality[showing] *= slow / cnt > .03 ? .78 : .88; place(); } slow = cnt = 0; } }
    /* build the street a little at a time, once the opening has finished */
    if (scene && open >= 1 && !prepared && scene.ready()) { prepared = scene.prepare(); if (prepared) first = true; }
    first = false; wasY = sy;
  }

  /* ---------- the opening: counter runs to 100 while the arch assembles ---------- */
  var reels = $$('.count span'); reels.forEach(function (r) { r.textContent = '0\n1\n2\n3\n4\n5\n6\n7\n8\n9'; });
  function setCount(v) {
    var o = v % 10, te = Math.floor(v / 10) % 10 + (o > 9 ? o - 9 : 0), hu = v >= 99 ? v - 99 : 0; if (v >= 100) { o = 0; te = 0; hu = 1; }
    [hu, te, o].forEach(function (d, i) { d = d > 9 ? 9 + (d - 9) * .0 : d; reels[i].style.transform = 'translateY(' + (-d * 10) + '%)'; });
  }
  function start() {
    var h1 = $('.hero h1');
    if (!root.classList.contains('loading')) { h1.classList.add('in'); intro = open = 1; return; }
    scrollTo(0, 0); sy = 0; setCount(0);
    var t0 = 0, T = 2700, got = 0, imgs = $$('img', arch); imgs.forEach(function (i) { var d = function () { got++; }; if (i.complete) d(); else { i.onload = i.onerror = d; } });
    var t1 = 0;
    (function tick(n) {
      if (!t0) t0 = n; var el = n - t0, p = Math.min(1, el / T), lim = el > 6500 ? 1 : (.25 + .75 * got / imgs.length) * (!scene || scene.ready() || scene.failed() ? 1 : .97); p = Math.min(p, lim);
      if (!t1) { intro = Math.max(intro, p); setCount(intro * 100); }
      if (intro >= 1 && !t1) { t1 = n; setCount(100); h1.classList.add('in'); setTimeout(function () { root.classList.remove('loading'); }, 520); }
      if (t1) { open = clamp((n - t1 - 200) / 1500, 0, 1); if (open >= 1) return; }
      requestAnimationFrame(tick);
    })(performance.now());
  }

  measure(); start(); requestAnimationFrame(frame);
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { first = true; measure(); }, 120); }, { signal: SIG });
  addEventListener('load', function () { measure(); first = true; }, { signal: SIG }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!SIG.aborted) { measure(); first = true; } });
  $$('details').forEach(function (d) { d.addEventListener('toggle', function () { measure(); }); });
  if (location.hash && document.getElementById(location.hash.slice(1))) setTimeout(function () { document.getElementById(location.hash.slice(1)).scrollIntoView(); sy = scrollY; }, 60);
})();
