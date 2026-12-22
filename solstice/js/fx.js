/* Solstice — confetti, sounds, floating text */
window.SOL = window.SOL || {};
(function (S) {
  'use strict';
  const fx = { sound: true, confetti: true };
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLORS = ['#3b4bf0', '#7c5cf0', '#ec4899', '#f0a30a', '#10a56b', '#2f7cf6', '#f97316', '#14b8a6'];

  /* ---------- confetti ---------- */
  let cv, cx, parts = [], raf = null, W = 0, H = 0, dpr = 1, rainUntil = 0;
  function ensure() {
    if (cv) return;
    cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999';
    document.body.appendChild(cv);
    cx = cv.getContext('2d');
    size();
    window.addEventListener('resize', size);
  }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn(x, y, o) {
    const a = (o.angle != null ? o.angle : -Math.PI / 2) + (Math.random() - 0.5) * (o.spread || 1.6);
    const sp = (o.power || 9) * (0.45 + Math.random() * 0.75);
    parts.push({
      x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.26 + Math.random() * 0.1,
      w: 5 + Math.random() * 6, h: 3 + Math.random() * 5, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.35,
      c: (o.colors || COLORS)[Math.floor(Math.random() * (o.colors || COLORS).length)],
      round: Math.random() < 0.3, life: 0, max: 110 + Math.random() * 70, drag: 0.985, wob: Math.random() * 6.28
    });
  }
  function loop() {
    cx.clearRect(0, 0, W, H);
    if (rainUntil > performance.now()) {
      for (let i = 0; i < 3; i++) spawn(Math.random() * W, -10, { angle: Math.PI / 2, spread: 0.7, power: 3 });
    }
    parts = parts.filter(function (p) { return p.life < p.max && p.y < H + 30; });
    parts.forEach(function (p) {
      p.life++; p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx + Math.sin(p.wob + p.life * 0.08) * 0.6; p.y += p.vy; p.rot += p.vr;
      const fade = p.life > p.max - 30 ? (p.max - p.life) / 30 : 1;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = Math.max(0, fade); cx.fillStyle = p.c;
      if (p.round) { cx.beginPath(); cx.arc(0, 0, p.w / 2.2, 0, 6.28); cx.fill(); }
      else cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cx.restore();
    });
    if (parts.length || rainUntil > performance.now()) raf = requestAnimationFrame(loop);
    else { raf = null; cx.clearRect(0, 0, W, H); }
  }
  function start() { if (!raf) raf = requestAnimationFrame(loop); }

  fx.burst = function (x, y, o) {
    if (!fx.confetti || reduce) return;
    ensure(); o = o || {};
    const n = o.count || 36;
    for (let i = 0; i < n; i++) spawn(x, y, { power: o.power || 9, spread: o.spread || 2.2, colors: o.colors });
    start();
  };
  fx.celebrate = function (ms) {
    if (!fx.confetti || reduce) return;
    ensure();
    rainUntil = performance.now() + (ms || 2400);
    [[0.2, 0.9, -1.2], [0.8, 0.9, -1.9], [0.5, 0.95, -1.57]].forEach(function (c, i) {
      setTimeout(function () { for (let k = 0; k < 46; k++) spawn(W * c[0], H * c[1], { angle: c[2], spread: 0.9, power: 17 }); start(); }, i * 160);
    });
    start();
  };

  /* ---------- sounds ---------- */
  let ac = null;
  function ctx() {
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, t0, dur, type, vol) {
    const c = ctx(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.05);
  }
  const SND = {
    tick: function () { tone(660, 0, 0.14, 'triangle', 0.1); tone(990, 0.07, 0.2, 'triangle', 0.09); },
    inc: function () { tone(540, 0, 0.09, 'sine', 0.08); },
    undo: function () { tone(360, 0, 0.12, 'sine', 0.07); },
    success: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.09, 0.4, 'triangle', 0.1); }); },
    level: function () { [392, 523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * 0.1, 0.5, 'triangle', 0.1); }); },
    badge: function () { tone(784, 0, 0.18, 'triangle', 0.1); tone(1175, 0.1, 0.4, 'triangle', 0.1); },
    pop: function () { tone(420, 0, 0.08, 'sine', 0.06); }
  };
  fx.play = function (name) { if (fx.sound && SND[name]) SND[name](); };

  /* ---------- floating text ---------- */
  fx.float = function (x, y, text, color) {
    const el = document.createElement('div');
    el.className = 'float-text';
    el.textContent = text;
    el.style.left = x + 'px'; el.style.top = y + 'px';
    if (color) el.style.setProperty('--c', color);
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 1400);
  };

  S.fx = fx;
})(window.SOL);
