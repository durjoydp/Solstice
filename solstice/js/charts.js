/* Solstice — lightweight SVG/HTML chart helpers */
window.SOL = window.SOL || {};
(function (S) {
  'use strict';
  const C = {};

  C.ring = function (pct, o) {
    o = o || {};
    const size = o.size || 56, stroke = o.stroke || 6, r = (size - stroke) / 2, c = 2 * Math.PI * r;
    const p = Math.max(0, Math.min(100, pct || 0));
    return '<svg class="ring" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + (o.track || 'var(--track)') + '" stroke-width="' + stroke + '"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + (o.color || 'var(--accent)') + '" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + (c * p / 100).toFixed(2) + ' ' + c.toFixed(2) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')" style="transition:stroke-dasharray .8s cubic-bezier(.2,.8,.2,1)"/>' +
      '</svg>';
  };

  // segments: [{frac:0..1, color}]
  C.segRing = function (segs, size, stroke) {
    const r = (size - stroke) / 2, cxy = size / 2, N = 360, n = Math.max(segs.length, 1);
    const gap = n > 1 ? 14 : 0, span = N / n - gap;
    let html = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true">';
    segs.forEach(function (s, i) {
      const start = i * (N / n) + gap / 2;
      const base = ' cx="' + cxy + '" cy="' + cxy + '" r="' + r + '" fill="none" stroke-width="' + stroke + '" stroke-linecap="round" pathLength="' + N + '" transform="rotate(-90 ' + cxy + ' ' + cxy + ')"';
      html += '<circle' + base + ' stroke="' + s.color + '" stroke-opacity=".22" stroke-dasharray="' + span + ' ' + (N - span) + '" stroke-dashoffset="' + (-start) + '"/>';
      if (s.frac > 0) html += '<circle' + base + ' stroke="' + s.color + '" stroke-dasharray="' + Math.max(0.1, span * s.frac).toFixed(2) + ' ' + N + '" stroke-dashoffset="' + (-start) + '" class="seg-fill" style="filter:drop-shadow(0 2px 4px ' + s.color + '66)"/>';
    });
    return html + '</svg>';
  };

  C.donut = function (items, size, stroke) {
    size = size || 150; stroke = stroke || 18;
    const r = (size - stroke) / 2, cxy = size / 2, total = items.reduce(function (a, b) { return a + b.value; }, 0);
    let html = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" role="img">';
    html += '<circle cx="' + cxy + '" cy="' + cxy + '" r="' + r + '" fill="none" stroke="var(--track)" stroke-width="' + stroke + '"/>';
    if (total > 0) {
      let off = 0;
      items.forEach(function (it) {
        if (it.value <= 0) return;
        const len = it.value / total * 100;
        html += '<circle cx="' + cxy + '" cy="' + cxy + '" r="' + r + '" fill="none" stroke="' + it.color + '" stroke-width="' + stroke + '" pathLength="100" stroke-dasharray="' + Math.max(0, len - 1.2).toFixed(2) + ' 100" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 ' + cxy + ' ' + cxy + ')" stroke-linecap="butt"/>';
        off += len;
      });
    }
    return html + '</svg>';
  };

  function smooth(pts, top, bottom) {
    if (pts.length < 2) return '';
    let d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
    const clamp = function (v) { return Math.max(top, Math.min(bottom, v)); };
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2, k = 0.18;
      const c1x = p1[0] + (p2[0] - p0[0]) * k, c1y = clamp(p1[1] + (p2[1] - p0[1]) * k);
      const c2x = p2[0] - (p3[0] - p1[0]) * k, c2y = clamp(p2[1] - (p3[1] - p1[1]) * k);
      d += ' C' + c1x.toFixed(1) + ',' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ',' + c2y.toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
    }
    return d;
  }

  // data: [{label, value|null, sub}]
  C.area = function (data, o) {
    o = o || {};
    const W = o.w || 640, H = o.h || 230, L = 34, R = 14, T = 14, B = 28, color = o.color || 'var(--accent)', id = 'ag' + Math.random().toString(36).slice(2, 7);
    const iw = W - L - R, ih = H - T - B, max = o.max || 100;
    const n = data.length;
    const X = function (i) { return L + (n === 1 ? iw / 2 : i / (n - 1) * iw); };
    const Y = function (v) { return T + ih - v / max * ih; };
    const pts = [];
    data.forEach(function (p, i) { if (p.value != null) pts.push([X(i), Y(p.value), i]); });
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="area-svg" role="img" aria-label="' + (o.label || 'Trend chart') + '">';
    svg += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".32"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>';
    [0, 25, 50, 75, 100].forEach(function (g) {
      const y = Y(g / 100 * max);
      svg += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="var(--line)" stroke-dasharray="' + (g === 0 ? '0' : '3 5') + '"/>';
      svg += '<text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end" class="ax">' + Math.round(g / 100 * max) + (o.unit || '') + '</text>';
    });
    const step = Math.max(1, Math.ceil(n / 7));
    data.forEach(function (p, i) { if (i % step === 0 || i === n - 1) svg += '<text x="' + X(i) + '" y="' + (H - 6) + '" text-anchor="middle" class="ax">' + p.label + '</text>'; });
    if (pts.length > 1) {
      const line = smooth(pts, T, T + ih);
      svg += '<path d="' + line + ' L' + pts[pts.length - 1][0].toFixed(1) + ',' + (T + ih) + ' L' + pts[0][0].toFixed(1) + ',' + (T + ih) + ' Z" fill="url(#' + id + ')"/>';
      svg += '<path d="' + line + '" fill="none" stroke="' + color + '" stroke-width="2.6" stroke-linecap="round" class="area-line"/>';
    }
    svg += '<line class="cx" x1="0" x2="0" y1="' + T + '" y2="' + (T + ih) + '" stroke="' + color + '" stroke-opacity=".35" stroke-dasharray="3 4" style="display:none"/>';
    svg += '<circle class="cd" r="5.5" fill="var(--surface)" stroke="' + color + '" stroke-width="3" style="display:none"/>';
    svg += '</svg>';
    const meta = JSON.stringify(data.map(function (p, i) { return { x: X(i) / W, y: p.value == null ? null : Y(p.value) / H, t: p.label, v: p.value, s: p.sub || '' }; }));
    return '<div class="chart-wrap" data-pts=\'' + meta.replace(/'/g, '&#39;') + '\' data-w="' + W + '" data-h="' + H + '" data-unit="' + (o.unit || '') + '">' + svg + '<div class="tip" hidden></div></div>';
  };

  C.hoverArea = function (root) {
    root.querySelectorAll('.chart-wrap[data-pts]').forEach(function (wrap) {
      const pts = JSON.parse(wrap.getAttribute('data-pts')), W = +wrap.dataset.w, H = +wrap.dataset.h;
      const svg = wrap.querySelector('svg'), line = wrap.querySelector('.cx'), dot = wrap.querySelector('.cd'), tip = wrap.querySelector('.tip');
      function move(e) {
        const rect = svg.getBoundingClientRect(), px = ((e.touches ? e.touches[0].clientX : e.clientX) - rect.left) / rect.width;
        let best = 0, bd = 9;
        pts.forEach(function (p, i) { const d = Math.abs(p.x - px); if (d < bd && p.v != null) { bd = d; best = i; } });
        const p = pts[best]; if (!p || p.v == null) return;
        line.style.display = dot.style.display = '';
        line.setAttribute('x1', p.x * W); line.setAttribute('x2', p.x * W);
        dot.setAttribute('cx', p.x * W); dot.setAttribute('cy', p.y * H);
        tip.hidden = false;
        tip.innerHTML = '<b>' + p.v + (wrap.dataset.unit || '') + '</b><span>' + p.t + (p.s ? ' · ' + p.s : '') + '</span>';
        const left = Math.min(Math.max(p.x * rect.width, 50), rect.width - 50);
        tip.style.left = left + 'px'; tip.style.top = (p.y * rect.height - 12) + 'px';
      }
      function leave() { line.style.display = dot.style.display = 'none'; tip.hidden = true; }
      svg.addEventListener('mousemove', move); svg.addEventListener('touchmove', move, { passive: true });
      svg.addEventListener('mouseleave', leave); svg.addEventListener('touchend', leave);
    });
  };

  S.charts = C;
})(window.SOL);
