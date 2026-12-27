// GhostJack home page. Every moving thing runs on one 20 ms packet clock.
(() => {
  'use strict';
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- the packet clock ---------- */
  const TICK = 20, actors = new Set();
  let raf = 0, last = 0, acc = 0;
  function frame(now) {
    acc += Math.min(now - last, 100); last = now;
    while (acc >= TICK) { acc -= TICK; for (const a of actors) if (a.live) a.tick(); }
    let busy = false;
    for (const a of actors) if (a.live) { a.draw(acc / TICK); busy = busy || a.busy(); }
    raf = busy && !document.hidden ? requestAnimationFrame(frame) : 0;
  }
  function wake() {
    if (raf || still || document.hidden) return;
    last = performance.now(); acc = 0; raf = requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake();
  });
  const seen = new IntersectionObserver(es => {
    for (const e of es) e.target._actor.live = e.isIntersecting;
    wake();
  }, { rootMargin: '40px' });
  function enlist(el, a) { a.live = false; el._actor = a; actors.add(a); seen.observe(el); return a; }

  /* ---------- small helpers ---------- */
  const ease = t => 1 - Math.pow(1 - t, 3);
  const inout = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  // a value that moves over n ticks; draw() reads it between ticks
  function tween(v) {
    return { v, p: v, a: v, b: v, t: 0, n: 0, f: ease,
      to(b, n, f = ease) { this.a = this.v; this.b = b; this.t = 0; this.n = n; this.f = f; if (!n) this.v = this.p = b; },
      set(v) { this.v = this.p = this.a = this.b = v; this.n = 0; },
      step() { this.p = this.v; if (this.t < this.n) { this.t++; this.v = lerp(this.a, this.b, this.f(this.t / this.n)); } },
      at(k) { return lerp(this.p, this.v, k); },
      get moving() { return this.t < this.n || this.p !== this.v; } };
  }

  /* ---------- rolling digits ---------- */
  function roller(el) {
    if (still) return { set(t) { el.textContent = t; } };
    const twin = document.createElement('span'), face = document.createElement('span');
    twin.className = 'sr'; face.setAttribute('aria-hidden', 'true'); face.className = 'roll';
    let cols = [], shape = '', next = null;
    function build(t, zero) {
      face.textContent = ''; cols = [];
      for (const ch of t) {
        if (ch < '0' || ch > '9') { face.append(ch); continue; }
        const col = document.createElement('span'), strip = document.createElement('span');
        col.className = 'col';
        for (let d = 0; d < 10; d++) { const s = document.createElement('span'); s.textContent = d; strip.append(s); }
        col.append(strip); face.append(col);
        const v = zero ? 0 : +ch;
        cols.push({ strip, cur: v, prev: v, to: v, wait: 0 });
        strip.style.transform = `translateY(${-v * 1.2}em)`;
      }
      shape = t.replace(/\d/g, '0');
    }
    const a = enlist(el, {
      // the roll starts on the first tick, so a page that never animates shows the real value
      set(t, zero, delay = 0) { twin.textContent = t; next = { t, zero, delay }; wake(); },
      tick() {
        if (next) {
          const { t, zero, delay } = next; next = null;
          if (zero || t.replace(/\d/g, '0') !== shape) build(t, true);
          [...t.replace(/\D/g, '')].forEach((d, i) => { cols[i].to = +d; cols[i].wait = delay + i * 2; });
        }
        for (const c of cols) { c.prev = c.cur; if (c.wait) c.wait--; else if (c.cur !== c.to) c.cur += Math.sign(c.to - c.cur); } },
      draw(k) { for (const c of cols) c.strip.style.transform = `translateY(${-lerp(c.prev, c.cur, k) * 1.2}em)`; },
      busy() { return !!next || cols.some(c => c.cur !== c.to || c.prev !== c.cur || c.wait); }
    });
    const first = el.textContent.trim();
    el.textContent = ''; el.append(twin, face); build(first); twin.textContent = first;
    return a;
  }

  /* ---------- tabs with arrow keys ---------- */
  function tabs(list, pick) {
    const all = $$('[role=tab]', list);
    const go = (b, focus) => {
      all.forEach(x => { const on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; });
      if (focus) b.focus();
      pick(b);
    };
    all.forEach((b, i) => {
      b.addEventListener('click', () => go(b));
      b.addEventListener('keydown', e => {
        const n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault(); go(all[(n + all.length) % all.length], true);
      });
    });
  }

  /* ---------- 1-bit drawing: paint in grey, then one ordered-dither pass ---------- */
  let M = [[0]];
  for (let s = 0; s < 3; s++) {
    const n = M.length, Q = [[0, 2], [3, 1]];
    M = Array.from({ length: 2 * n }, (_, y) => Array.from({ length: 2 * n }, (_, x) => 4 * M[y % n][x % n] + Q[y / n | 0][x / n | 0]));
  }
  const BAYER = Float32Array.from(M.flat(), v => (v + .5) / 64);
  const bayer = (x, y) => BAYER[(y & 7) << 3 | (x & 7)];
  const noise = (x, y) => {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const INK = [212, 218, 215], TEAL = [0, 212, 170];
  const grey = v => `rgb(${v * 255 | 0},${v * 255 | 0},${v * 255 | 0})`;

  function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
  function vgrad(g, y0, y1, a, b) { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, grey(a)); l.addColorStop(1, grey(b)); return l; }
  function hgrad(g, x0, x1, a, b) { const l = g.createLinearGradient(x0, 0, x1, 0); l.addColorStop(0, grey(a)); l.addColorStop(1, grey(b)); return l; }

  // A device is drawn once in grey; its 1-bit mask is re-thresholded only while it develops in.
  function device(w, h, paint) {
    const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h);
    const g = c.getContext('2d'); g.lineWidth = 1; paint(g);
    const d = g.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height;
    const lum = new Float32Array(n);
    for (let i = 0; i < n; i++) lum[i] = d[i * 4] / 255 * d[i * 4 + 3] / 255;
    return { w: c.width, h: c.height, lum, mask: new Uint8Array(n), level: -1 };
  }
  function develop(dv, level) {
    if (dv.level === level) return;
    dv.level = level;
    for (let y = 0, i = 0; y < dv.h; y++) for (let x = 0; x < dv.w; x++, i++) dv.mask[i] = dv.lum[i] * level > bayer(x, y) ? 1 : 0;
  }

  const pcArt = u => device(51 * u, 32 * u, g => {
    rr(g, .5, .5, 36 * u, 24 * u, 1.2 * u); g.fillStyle = vgrad(g, 0, 24 * u, .6, .34); g.fill(); g.strokeStyle = grey(.95); g.stroke();
    rr(g, 1.5 * u, 1.5 * u, 33 * u, 19.6 * u, .4 * u); g.fillStyle = vgrad(g, 0, 20 * u, .14, .03); g.fill();
    g.fillStyle = grey(.95); g.fillRect(17 * u, 22.2 * u, 2 * u, .5 * u);
    g.fillStyle = hgrad(g, 15 * u, 21 * u, .5, .2); g.fillRect(15.6 * u, 24 * u, 4.8 * u, 6 * u);
    rr(g, 10 * u, 29.8 * u, 16 * u, 1.8 * u, .7 * u); g.fillStyle = vgrad(g, 29.8 * u, 31.6 * u, .8, .4); g.fill();
    rr(g, 39 * u, 3 * u, 11.5 * u, 28.6 * u, .8 * u); g.fillStyle = hgrad(g, 39 * u, 50.5 * u, .62, .3); g.fill(); g.strokeStyle = grey(.95); g.stroke();
    g.fillStyle = grey(.1);
    for (let i = 0; i < 6; i++) g.fillRect(41.5 * u, (10 + i * 1.6) * u, 6.5 * u, .6 * u);
    g.beginPath(); g.arc(44.75 * u, 6 * u, 1 * u, 0, 7); g.strokeStyle = grey(.98); g.lineWidth = Math.max(1, .35 * u); g.stroke();
    g.fillStyle = grey(.98); g.fillRect(49.6 * u, 24.6 * u, .9 * u, 2.8 * u);
  });
  const phoneArt = u => device(11 * u + 1, 22 * u + 1, g => {
    rr(g, .5, .5, 11 * u, 22 * u, 1.8 * u); g.fillStyle = hgrad(g, 0, 11 * u, .64, .36); g.fill(); g.strokeStyle = grey(.95); g.stroke();
    rr(g, .9 * u, 2.2 * u, 9.2 * u, 17.2 * u, .5 * u); g.fillStyle = vgrad(g, 2 * u, 19 * u, .12, .03); g.fill();
    g.fillStyle = grey(.08); g.fillRect(4 * u, 1 * u, 3 * u, .45 * u);
    g.fillStyle = grey(.98); g.fillRect(4.6 * u, 20.6 * u, 1.8 * u, 1.4 * u);
  });
  const routerArt = u => device(16 * u, 10 * u, g => {
    g.strokeStyle = grey(.85); g.lineWidth = Math.max(1, .5 * u);
    g.beginPath(); g.moveTo(2.5 * u, 5 * u); g.lineTo(1.2 * u, .5 * u); g.moveTo(13.5 * u, 5 * u); g.lineTo(14.8 * u, .5 * u); g.stroke();
    g.lineWidth = 1; rr(g, .5, 5 * u, 15 * u, 4.4 * u, .8 * u); g.fillStyle = vgrad(g, 5 * u, 9.4 * u, .62, .32); g.fill(); g.strokeStyle = grey(.95); g.stroke();
    g.fillStyle = grey(.98);
    for (let i = 0; i < 4; i++) g.fillRect((3 + i * 2.2) * u, 7 * u, .8 * u, .8 * u);
  });

  /* ---------- the patch: PC, phone, cable and packets in one 1-bit buffer ---------- */
  // Layout positions are in u (a unit that scales with the stage). "far" is where the phone drifts.
  const LAYOUT = {
    hero: { wide: { w: 100, h: 66, pc: [2, 20], phone: [66, 22], far: [87, 11] },
            tall: { w: 64, h: 82, pc: [2, 8], phone: [19, 49], far: [3, 56] } },
    route: { wide: { w: 112, h: 50, pc: [2, 14], router: [62, 25], phone: [90, 17], far: [99, 9] },
             tall: { w: 64, h: 86, pc: [2, 9], router: [4, 50], phone: [40, 46], far: [50, 52] } }
  };

  function patch(fig) {
    const kind = fig.dataset.kind, stage = $('.stage', fig), cv = $('canvas', fig), ctx = cv.getContext('2d');
    const labels = Object.fromEntries($$('.lbl', fig).map(l => [l.dataset.for, { el: l, w: 0, h: 0, key: '' }]));
    const scratch = document.createElement('canvas'), sg = scratch.getContext('2d', { willReadFrequently: true });
    let W = 0, H = 0, u = 1, tall = false, L, img, pcD, phD, rtD, wave = [], run = null;
    const s = {
      t: 0, level: tween(0), pull: tween(0), gone: tween(0), lift: tween(0), drift: tween(0), router: tween(0),
      route: 'cable', packets: [], spawn: 0, energy: 0, beat: 0
    };

    function size() {
      const r = stage.getBoundingClientRect();
      tall = r.width / r.height < 1.2;
      const lay = LAYOUT[kind][tall ? 'tall' : 'wide'];
      W = Math.max(40, Math.floor(r.width / 2)); H = Math.max(40, Math.floor(r.height / 2));
      u = Math.min(W / lay.w, H / lay.h);
      const ox = (W - lay.w * u) / 2, oy = (H - lay.h * u) / 2;
      const at = p => p && [ox + p[0] * u, oy + p[1] * u];
      L = { pc: at(lay.pc), phone: at(lay.phone), far: at(lay.far), router: at(lay.router) };
      cv.width = W; cv.height = H;
      cv.style.width = W * 2 + 'px'; cv.style.height = H * 2 + 'px';
      img = ctx.createImageData(W, H);
      scratch.width = W; scratch.height = H;
      pcD = pcArt(u); phD = phoneArt(u); rtD = L.router && routerArt(u);
      wave = new Array(Math.max(4, Math.floor(33 * u) - 2)).fill(0);
      measure();
    }
    function measure() { for (const k in labels) { const l = labels[k]; l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; l.key = ''; } }

    /* geometry */
    const phonePos = k => {
      const d = s.drift.at(k);
      return [Math.round(lerp(L.phone[0], L.far[0], d)), Math.round(lerp(L.phone[1], L.far[1], d))];
    };
    const pcPort = () => [L.pc[0] + 50.5 * u, L.pc[1] + 26 * u];
    const routerAt = () => [L.router[0] + 8 * u, L.router[1] + 7.2 * u];
    function bez(p0, c1, c2, p3) { return [p0, c1, c2, p3]; }
    function pt(b, t) {
      const m = 1 - t, a = m * m * m, c = 3 * m * m * t, d = 3 * m * t * t, e = t * t * t;
      return [a * b[0][0] + c * b[1][0] + d * b[2][0] + e * b[3][0], a * b[0][1] + c * b[1][1] + d * b[2][1] + e * b[3][1]];
    }
    function arc(p0, p3, lift) {
      const dx = p3[0] - p0[0], len = Math.hypot(dx, p3[1] - p0[1]);
      return bez(p0, [p0[0] + dx * .3, p0[1] - len * lift], [p3[0] - dx * .3, p3[1] - len * lift], p3);
    }
    // the cable hangs; as it lets go it lifts into the path the packets take
    function cablePath(k) {
      const ph = phonePos(k), out = s.pull.at(k) * 2.8 * u, plug = 3.6 * u;
      const a = [pcPort()[0] + out + plug, pcPort()[1]], b = [ph[0] + 5.5 * u, ph[1] + 22 * u + out + plug];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), sag = Math.max(5 * u, len * .3);
      const hang = bez(a, [a[0] + len * .35, a[1] + sag], [b[0], b[1] + sag * .8], b);
      const air = arc(pcPort(), [ph[0] + 5.5 * u, ph[1] + 11 * u], tall ? .06 : .28);
      const m = s.lift.at(k);
      return hang.map((p, i) => [lerp(p[0], air[i][0], m), lerp(p[1], air[i][1], m)]);
    }
    function legs(k) {
      if (s.route === 'cable') return [cablePath(k)];
      const ph = phonePos(k), end = [ph[0] + 5.5 * u, ph[1] + 11 * u];
      if (s.route === 'air') return [arc(pcPort(), end, tall ? .06 : .28)];
      const r = routerAt();
      return [arc(pcPort(), r, .18), arc(r, end, lerp(.18, .42, s.drift.at(k)))];
    }
    function along(ls, f) { // f in 0..1 over all legs
      const n = ls.length, i = Math.min(n - 1, Math.floor(f * n));
      return pt(ls[i], f * n - i);
    }

    /* pixels */
    function put(x, y, c) {
      x |= 0; y |= 0;
      if (x < 0 || y < 0 || x >= W || y >= H) return;
      const d = img.data, i = (y * W + x) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    function stamp(dv, ox, oy) {
      ox = Math.round(ox); oy = Math.round(oy);
      for (let y = 0, i = 0; y < dv.h; y++) for (let x = 0; x < dv.w; x++, i++) if (dv.mask[i]) put(ox + x, oy + y, INK);
    }
    function dotted(x, y0, y1) { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y += 2) put(x, y, INK); }

    function drawCable(k) {
      const gone = s.gone.at(k), b = cablePath(k), out = s.pull.at(k) * 2.8 * u, ph = phonePos(k);
      sg.clearRect(0, 0, W, H);
      sg.lineCap = 'round';
      sg.beginPath(); sg.moveTo(...b[0]); sg.bezierCurveTo(...b[1], ...b[2], ...b[3]);
      sg.strokeStyle = grey(.72); sg.lineWidth = Math.max(2, 1.2 * u); sg.stroke();
      sg.strokeStyle = grey(.95); sg.lineWidth = 1; sg.stroke();
      // the two plugs: a sleeve, and the metal that shows once it slides out
      // (a headphone jack's tip in the hero, a flat USB connector on the USB route)
      const usb = kind === 'route', tw = usb ? .6 : .38;
      const jack = (x, y, ax, ay) => {
        sg.save(); sg.translate(x, y); sg.rotate(Math.atan2(ay, ax));
        const vis = Math.min(out, (usb ? 1.6 : 2.4) * u);
        if (vis > 0) {
          sg.fillStyle = grey(.95); sg.fillRect(out - vis, -tw * u, vis, 2 * tw * u);
          sg.fillStyle = grey(.1); sg.fillRect(out - vis * .55, (usb ? -.15 : -tw) * u, Math.max(1, .3 * u), (usb ? .3 : 2 * tw) * u);
        }
        rr(sg, out, -.8 * u, 3.6 * u, 1.6 * u, .3 * u); sg.fillStyle = vgrad(sg, -.8 * u, .8 * u, .9, .4); sg.fill();
        sg.fillStyle = grey(.98); sg.fillRect(out, -.8 * u, Math.max(1, .35 * u), 1.6 * u);
        sg.restore();
      };
      const p = pcPort(); jack(p[0], p[1], 1, 0); jack(ph[0] + 5.5 * u, ph[1] + 22 * u, 0, 1);
      // dissolve from the middle of the cable outward; the edge of the dissolve burns teal
      const mid = pt(b, .5), half = Math.max(8, Math.hypot(b[3][0] - b[0][0], b[3][1] - b[0][1]) * .6);
      const x0 = Math.max(0, Math.floor(Math.min(b[0][0], b[1][0], b[2][0], b[3][0], p[0]) - 2 * u));
      const x1 = Math.min(W, Math.ceil(Math.max(b[0][0], b[1][0], b[2][0], b[3][0], ph[0] + 11 * u) + 2 * u));
      const y0 = Math.max(0, Math.floor(Math.min(b[0][1], b[1][1], b[2][1], b[3][1], p[1]) - 2 * u));
      const y1 = Math.min(H, Math.ceil(Math.max(b[0][1], b[1][1], b[2][1], b[3][1], ph[1] + 30 * u) + 2 * u));
      if (x1 <= x0 || y1 <= y0) return;
      const d = sg.getImageData(x0, y0, x1 - x0, y1 - y0).data, level = s.level.at(k);
      for (let y = y0, i = 0; y < y1; y++) for (let x = x0; x < x1; x++, i += 4) {
        const l = d[i] / 255 * d[i + 3] / 255 * level;
        if (l <= bayer(x, y)) continue;
        const e = Math.max(0, 1 - Math.hypot(x - mid[0], y - mid[1]) / half);
        const cut = gone * 1.7 - (1 - e) * .7, n = noise(x, y);
        if (n < cut) continue;
        put(x, y, n < cut + .09 && gone > 0 ? TEAL : INK);
      }
    }

    function drawPacket(ls, f) {
      const [x, y] = along(ls, f);
      put(x, y, TEAL); put(x + 1, y, TEAL); put(x, y + 1, TEAL); put(x + 1, y + 1, TEAL);
      for (let j = 1; j <= 6; j++) {
        const g = f - j * .012; if (g < 0) break;
        const q = along(ls, g), qx = Math.round(q[0]), qy = Math.round(q[1]);
        if (1 - j / 7 > bayer(qx, qy)) put(qx, qy, TEAL);
      }
    }

    function drawScreens(k, ph) {
      if (s.level.v < 1) return;
      // PC: the sound being played, scrolling across the monitor
      const sx = Math.round(L.pc[0] + 2.5 * u), mid = Math.round(L.pc[1] + 11.2 * u), hh = 6 * u;
      wave.forEach((a, i) => { if (i & 1) return; const h = Math.round(a * hh); put(sx + i, mid - h, TEAL); put(sx + i, mid + h, TEAL); for (let y = -h + 2; y < h; y += 4) put(sx + i, mid + y, TEAL); });
      // phone: level bars that jump when packets land
      const bx = ph[0] + 1.8 * u, by = ph[1] + 18 * u, bw = Math.max(1, Math.floor(1.2 * u)), gap = 1.7 * u;
      for (let i = 0; i < 5; i++) {
        const h = Math.round(s.energy * (.45 + .55 * noise(i, s.beat)) * 13 * u);
        for (let y = 0; y < h; y += 2) for (let x = 0; x < bw; x++) put(bx + i * gap + x, by - y, TEAL);
      }
    }

    function place(name, ax, ay, k, up = 8, left = 0) {
      const l = labels[name]; if (!l || (l.el.classList.contains('fade') && !l.el.classList.contains('on'))) return;
      ax = Math.round(ax); ay = Math.round(ay);
      let x, y;
      if (left) { // a horizontal leader: label to its left, or with a negative length to its right
        const end = Math.round(ax - left * u);
        for (let i = Math.min(ax, end); i <= Math.max(ax, end); i += 2) put(i, ay, INK);
        x = left > 0 ? Math.max(0, end * 2 - l.w - 6) : Math.min(W * 2 - l.w, end * 2 + 6); y = ay * 2 - l.h / 2;
      } else { // a vertical leader: up (label above) or, with a negative length, down (label below)
        const end = Math.round(ay - up * u);
        dotted(ax, up > 0 ? ay - 1 : ay + 1, end);
        x = Math.min(Math.max(0, ax * 2 - 1), W * 2 - l.w); y = up > 0 ? end * 2 - l.h - 2 : end * 2 + 2;
      }
      const key = x + ',' + y;
      if (key !== l.key) { l.key = key; l.el.style.transform = `translate(${x}px,${y}px)`; }
    }

    function draw(k) {
      if (!img) return;
      img.data.fill(0);
      const lv = s.level.at(k), ph = phonePos(k);
      develop(pcD, Math.round(lv * 16) / 16); develop(phD, Math.round(lv * 16) / 16);
      stamp(pcD, L.pc[0], L.pc[1]); stamp(phD, ph[0], ph[1]);
      if (rtD) { develop(rtD, Math.round(s.router.at(k) * 16) / 16); stamp(rtD, L.router[0], L.router[1]); }
      if (s.gone.v < 1 || s.gone.p < 1) drawCable(k);
      const ls = legs(k);
      if (s.route !== 'cable') { // a faint guide where the sound travels
        for (let f = 0; f < 1; f += .004) { const [x, y] = along(ls, f); if (noise(x | 0, y | 0) < .22) put(x, y, INK); }
      }
      for (const p of s.packets) drawPacket(ls, lerp(p.p, p.s, k));
      drawScreens(k, ph);
      place('pc', L.pc[0] + 1, L.pc[1], k, 6);
      if (!tall) place('phone', ph[0] + 5.5 * u, ph[1], k, kind === 'hero' ? 7 : 5);
      else if (kind === 'hero') place('phone', ph[0] + 5.5 * u, ph[1], k, 3);
      else place('phone', ph[0] + 5.5 * u, ph[1] + 22 * u, k, -2);
      if (labels.air && !tall) { const m = pt(ls[0], .3); place('air', m[0], m[1] + 2, k, -5); }
      if (rtD) place('router', L.router[0] + 1.2 * u, L.router[1] + 9.6 * u, k, -3);
      ctx.putImageData(img, 0, 0);
    }

    function tick() {
      s.t++;
      for (const k of ['level', 'pull', 'gone', 'lift', 'drift', 'router']) s[k].step();
      // packets leave the PC every 100 ms and take about a second to cross
      if (s.level.v >= 1 && ++s.spawn % 5 === 0) s.packets.push({ s: 0, p: 0 });
      for (const p of s.packets) { p.p = p.s; p.s += 1 / 46; }
      const landed = s.packets.filter(p => p.s >= 1).length;
      if (landed) { s.packets = s.packets.filter(p => p.s < 1); s.energy = Math.min(1, s.energy + .45 * landed); s.beat++; }
      s.energy *= .93;
      // the PC's own sound: a made-up loop for the drawing, not a measurement
      if (s.level.v >= 1) {
        wave.shift();
        const t = s.t;
        wave.push(Math.min(1, .15 + .75 * Math.abs(Math.sin(t * .23) * Math.sin(t * .041 + 1)) + .2 * noise(t, 3)));
      }
      if (run) run(s.t);
    }

    // a frozen frame for reduced motion: packets caught mid-flight
    function freeze() {
      s.level.set(1);
      s.packets = Array.from({ length: 9 }, (_, i) => ({ s: (i + .5) / 9, p: (i + .5) / 9 }));
      s.energy = .7;
      wave = wave.map((_, i) => .2 + .6 * Math.abs(Math.sin(i * .23) * Math.sin(i * .041 + 1)));
      draw(1);
    }

    const api = {
      s, draw, freeze, wake, measure,
      script(fn) { run = fn; },
      refresh() { if (still) freeze(); else draw(1); }
    };
    size();
    new ResizeObserver(() => { size(); api.refresh(); }).observe(stage);
    enlist(stage, { tick, draw, busy: () => true });
    if (document.fonts) document.fonts.ready.then(() => { size(); api.refresh(); });
    return api;
  }

  /* ---------- hero: the cable lets go ---------- */
  const heroFig = $('#patch');
  if (heroFig) {
    const hero = patch(heroFig), s = hero.s;
    const air = $('.lbl[data-for=air]', heroFig), again = $('.replay', heroFig);
    // plugging back in is the let-go run backwards: the phone comes home, the cable re-forms
    // from dots and the plugs slide in; the script then lets go again at t = 80
    const plugIn = () => {
      s.route = 'cable'; s.t = -40;
      s.drift.to(0, 36); s.gone.to(0, 36, inout); s.lift.to(0, 36, inout); s.pull.to(0, 40);
      air.classList.remove('on');
    };
    hero.script(t => {
      if (t === 80) s.pull.to(1, 16);
      if (t === 96) { s.gone.to(1, 44, inout); s.lift.to(1, 44, inout); }
      if (t === 140) { s.route = 'air'; s.drift.to(1, 56); }
      if (t === 200) { air.classList.add('on'); again.classList.remove('wait'); }
    });
    const read = roller($('[data-roll]', heroFig));
    if (still) {
      s.route = 'air'; ['pull', 'gone', 'lift', 'drift'].forEach(k => s[k].set(1));
      air.classList.add('on'); hero.freeze();
    } else {
      s.level.to(1, 24, t => t); read.set('3–7', true, 6);
      again.classList.add('wait'); again.hidden = false;
      again.addEventListener('click', () => { plugIn(); wake(); });
    }
  }

  /* ---------- the thesis tags sweep in like a highlighter ---------- */
  const marks = $$('.pitch mark.sweep');
  if (still) marks.forEach(m => m.classList.add('on'));
  else if (marks.length) {
    let n = 0;
    enlist($('.pitch'), {
      tick() { n++; if (n === 2) marks[0].classList.add('on'); if (n === 10 && marks[1]) marks[1].classList.add('on'); },
      draw() {}, busy: () => n < 12
    });
  }

  /* ---------- pairing steps: the spotlight moves on the real Windows app ---------- */
  const steps = $('.steps [role=tablist]'), spot = $('.spot');
  if (steps && spot) tabs(steps, b => {
    const [l, t, w, h] = b.dataset.spot.split(',');
    Object.assign(spot.style, { left: l + '%', top: t + '%', width: w + '%', height: h + '%' });
  });

  /* ---------- delay modes: measured ranges ---------- */
  const MODES = { ultra: '56–84', low: '64–148', balanced: '56–100', hq: '80–120' };
  const modeTabs = $('#modes [role=tablist]');
  if (modeTabs) {
    const val = roller($('#mval')), name = $('#mname'), drop = $('#mdrop');
    let flow = 0, bar = $('#modes i.on');
    tabs(modeTabs, b => {
      const m = b.dataset.mode;
      $$('#modes [data-row]').forEach(r => r.classList.toggle('on', r.dataset.row === m));
      $$('#modes [data-bar]').forEach(i => i.classList.remove('on'));
      bar = $(`#modes [data-bar="${m}"]`); void bar.offsetWidth; bar.classList.add('on');
      name.textContent = m; drop.classList.toggle('off', m !== 'low');
      val.set(MODES[m]);
    });
    // the chosen range keeps streaming: its hatching walks one pixel every other tick
    if (!still) enlist($('#meter'), {
      tick() { flow++; }, busy: () => true,
      draw() { if (bar) bar.style.backgroundPosition = `${(flow >> 1) % 8}px 0`; }
    });
  }

  /* ---------- three ways in: the same patch, re-routed ---------- */
  const routeFig = $('[data-kind=route]');
  if (routeFig) {
    const net = patch(routeFig), s = net.s;
    const ports = $('[data-ports]', routeFig), where = $('[data-where]', routeFig), rl = $('.lbl[data-for=router]', routeFig);
    const WHERE = { wifi: 'same Wi-Fi', usb: 'on the cable', net: 'away from home' };
    const show = (r, now) => {
      const n = now || still ? 0 : 1;
      const was = s.route;
      s.route = r === 'usb' ? 'cable' : 'via';
      if (was !== s.route) s.packets = [];
      s.pull.to(r === 'usb' ? 0 : 1, 14 * n);
      s.gone.to(r === 'usb' ? 0 : 1, 30 * n, inout);
      s.lift.set(0);
      s.router.to(r === 'usb' ? 0 : 1, 16 * n, t => t);
      s.drift.to(r === 'net' ? 1 : 0, 40 * n);
      ports.hidden = r !== 'net'; where.textContent = WHERE[r]; net.measure();
      rl.classList.toggle('on', r !== 'usb');
      $$('#routes [data-text]').forEach(p => { p.hidden = p.dataset.text !== r; });
      if (still) net.freeze(); else { net.refresh(); wake(); }
    };
    s.level.set(1);
    tabs($('#features [role=tablist]'), b => show(b.dataset.route));
    show('wifi', true);
  }

  /* ---------- copy a checksum ---------- */
  /* ---------- downloads: the file arrives in packets, its checksum resolves ---------- */
  const HEX = '0123456789abcdef';
  $$('.get > div').forEach((card, n) => {
    const pipe = $('.pipe', card), code = $('.hash', card);
    if (!pipe || !code) return;
    const h = code.textContent.trim();
    code.dataset.h = h;
    if (still) return;
    // the real checksum stays readable to assistive tech; the moving copy is decoration
    code.textContent = '';
    const real = document.createElement('span'); real.className = 'sr'; real.textContent = h;
    const face = document.createElement('span'); face.setAttribute('aria-hidden', 'true');
    code.append(real, face);
    const fill = tween(100), FILL = 36, DECODE = 56;
    let t = 0, x = -1, wait = 0, done = false;
    const cells = () => Math.max(1, Math.floor(pipe.clientWidth / 8));
    enlist(card, {
      tick() {
        if (t === 0) fill.to(0, FILL, k => Math.round(ease(k) * cells()) / cells());
        t++; fill.step();
        if (!done && t > n * 6) {
          const shown = Math.min(h.length, Math.floor((t - n * 6) * h.length / DECODE));
          if (t % 2 === 0 || shown === h.length) {
            let out = h.slice(0, shown);
            for (let i = shown; i < h.length; i++) out += HEX[(Math.random() * 16) | 0];
            face.innerHTML = '';
            face.append(h.slice(0, shown));
            if (shown < h.length) { const ch = document.createElement('span'); ch.className = 'ch'; ch.textContent = out.slice(shown); face.append(ch); }
          }
          if (shown === h.length) done = true;
        }
        // after it has arrived, one packet keeps crossing, on the same clock
        if (t > FILL + 10) {
          if (wait > 0) wait--;
          else if (++x >= cells()) { x = -1; wait = 70 + n * 25; }
        }
      },
      draw(k) {
        pipe.style.setProperty('--r', fill.at(k).toFixed(2) + '%');
        pipe.style.setProperty('--x', (x < 0 ? -8 : x * 8) + 'px');
      },
      busy() { return true; }
    });
  });

  $$('[data-copy]').forEach(b => b.addEventListener('click', () => {
    const code = b.previousElementSibling;
    const h = code.dataset.h || code.textContent.trim();
    const done = () => { b.textContent = 'copied'; b.classList.add('ok'); setTimeout(() => { b.textContent = 'copy'; b.classList.remove('ok'); }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(h).then(done, () => getSelection().selectAllChildren(b.previousElementSibling));
    else getSelection().selectAllChildren(b.previousElementSibling);
  }));
})();
