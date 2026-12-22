/* Solstice — advanced analytics (tabs: Overview, Habits, Patterns) */
window.SOL = window.SOL || {};
(function (S) {
  'use strict';
  const D = S.d, ST = S.store, V = S.views, ic = S.icon, C = S.charts, ui = V.ui, esc = V.esc, DN = V.DN, fmt = V.fmt, hex = V.hex;
  const TODS = V.TODS, MOODS = V.MOODS, MC = V.MOOD_COLORS;
  ui.tab = 'overview'; ui.exploreId = null;
  const PALETTE = ['#3b4bf0', '#ec4899', '#10a56b', '#f0a30a', '#7c5cf0', '#14b8a6', '#f97316', '#64748b'];
  const mixc = function (pct) { return 'color-mix(in srgb, var(--accent) ' + Math.round(8 + pct * 0.92) + '%, var(--surface-2))'; };

  /* ---------- computations ---------- */
  function score() {
    const t = D.today(), r = ST.rangeRate(D.addDays(t, -29), t).pct || 0, act = ST.active();
    const streakPart = act.length ? act.reduce(function (a, h) { return a + Math.min(1, ST.streak(h) / 21); }, 0) / act.length * 100 : 0;
    const ser = ST.series(D.addDays(t, -29), D.addDays(t, -1)).filter(function (x) { return x.total; });
    const perf = ser.length ? ser.filter(function (x) { return x.done === x.total; }).length / ser.length * 100 : 0;
    return { score: Math.round(r * 0.55 + streakPart * 0.25 + perf * 0.2), r: Math.round(r), s: Math.round(streakPart), p: Math.round(perf) };
  }
  function monthly(n) {
    const out = [], now = new Date();
    for (let i = n - 1; i >= 0; i--) {
      const a = new Date(now.getFullYear(), now.getMonth() - i, 1), b = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const r = ST.rangeRate(D.ymd(a), D.ymd(b));
      out.push({ label: a.toLocaleDateString(undefined, { month: 'short' }), pct: r.pct, done: r.done, current: i === 0 });
    }
    return out;
  }
  function todWeekday(days) {
    const t = D.today(), g = {};
    TODS.forEach(function (x) { g[x.id] = [0, 1, 2, 3, 4, 5, 6].map(function () { return { d: 0, n: 0 }; }); });
    ST.active().forEach(function (h) {
      for (let i = 1; i <= days; i++) {
        const d = D.addDays(t, -i), s = ST.status(h, d), w = D.dow(d);
        if (s === 'done') { g[h.time][w].d++; g[h.time][w].n++; } else if (s === 'missed') g[h.time][w].n++;
      }
    });
    return g;
  }
  function moodBuckets() {
    const b = [[0, 25, '0–24%'], [25, 50, '25–49%'], [50, 75, '50–74%'], [75, 101, '75–100%']].map(function (x) { return { lo: x[0], hi: x[1], label: x[2], sum: 0, n: 0 }; });
    const m = ST.get().moods;
    for (const d in m) {
      const i = ST.dayInfo(d); if (i.pct == null) continue;
      const k = b.find(function (x) { return i.pct >= x.lo && i.pct < x.hi; });
      if (k) { k.sum += m[d].v; k.n++; }
    }
    return b;
  }

  /* ---------- visual pieces ---------- */
  function gauge(sc) {
    const label = sc.score >= 85 ? 'Exceptional' : sc.score >= 70 ? 'Strong' : sc.score >= 50 ? 'Building' : 'Getting started';
    return '<div class="gauge-wrap"><svg viewBox="0 0 200 125" class="gauge" role="img" aria-label="Consistency score ' + sc.score + ' out of 100"><defs><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stop-color="#f43f5e"/><stop offset=".5" stop-color="#f0a30a"/><stop offset="1" stop-color="#10a56b"/></linearGradient></defs>' +
      '<path d="M20 105A80 80 0 0 1 180 105" fill="none" stroke="var(--track)" stroke-width="16" stroke-linecap="round"/>' +
      '<path d="M20 105A80 80 0 0 1 180 105" fill="none" stroke="url(#gg)" stroke-width="16" stroke-linecap="round" pathLength="100" stroke-dasharray="' + Math.max(0.5, sc.score) + ' 100" style="transition:stroke-dasharray 1s cubic-bezier(.2,.8,.2,1)"/>' +
      '<text x="100" y="92" text-anchor="middle" class="g-num">' + sc.score + '</text><text x="100" y="114" text-anchor="middle" class="g-lbl">' + label + '</text></svg>' +
      '<div class="subm">' + [['Completion', sc.r, '#2f7cf6'], ['Streak strength', sc.s, '#f97316'], ['Perfect days', sc.p, '#10a56b']].map(function (x) {
        return '<div><span>' + x[0] + '</span><div class="bar" style="--c:' + x[2] + '"><i style="width:' + x[1] + '%"></i></div><b>' + x[1] + '%</b></div>';
      }).join('') + '</div></div>';
  }
  function bars(items, cls) {
    return '<div class="wcols ' + (cls || '') + '" style="grid-template-columns:repeat(' + items.length + ',1fr)">' + items.map(function (x) {
      return '<div class="wcol' + (x.cls ? ' ' + x.cls : '') + '" title="' + esc(x.title || '') + '"><div class="wtrack"><i style="height:' + (x.pct || 0) + '%"></i></div><span>' + x.label + '</span><b>' + (x.pct == null ? '–' : x.pct + '%') + '</b></div>';
    }).join('') + '</div>';
  }
  function matrix(days) {
    const t = D.today(), cols = [];
    for (let i = days - 1; i >= 0; i--) cols.push(D.addDays(t, -i));
    const act = ST.active();
    if (!act.length) return '<p class="muted pad">Add habits to see your matrix.</p>';
    return '<div class="matrix"><div class="mx-row mx-head"><div></div><div class="mx-cells" style="--n:' + days + '">' + cols.map(function (d) { return '<span class="' + (d === t ? 'tdy' : '') + '">' + D.parse(d).getDate() + '</span>'; }).join('') + '</div><b></b></div>' +
      act.map(function (h) {
        const r = ST.rate(h, cols[0], t);
        return '<div class="mx-row" style="--c:' + hex(h) + '"><div class="mx-name"><span class="hc-ico sm">' + ic(h.icon, 16) + '</span><b>' + esc(h.name) + '</b></div><div class="mx-cells" style="--n:' + days + '">' + cols.map(function (d) {
          const s = ST.status(h, d);
          return '<i class="mc ' + s + '" title="' + esc(h.name + ' · ' + fmt(d, { day: 'numeric', month: 'short' }) + ' · ' + s) + '"></i>';
        }).join('') + '</div><b class="mx-pct">' + (r.pct == null ? '–' : r.pct + '%') + '</b></div>';
      }).join('') + '</div>';
  }
  function race() {
    const act = ST.active().map(function (h) { return { h: h, c: ST.streak(h), b: ST.bestStreak(h) }; }).sort(function (a, b) { return b.b - a.b; });
    const mx = Math.max.apply(null, act.map(function (x) { return x.b; }).concat([1]));
    return '<div class="race">' + act.map(function (x) {
      return '<div class="race-row" style="--c:' + hex(x.h) + '"><span class="rn-name">' + esc(x.h.name) + '</span><div class="race-track"><i class="best" style="width:' + (x.b / mx * 100) + '%"></i><i class="cur" style="width:' + (x.c / mx * 100) + '%"></i></div><b>' + x.c + '<small>/' + x.b + 'd</small></b></div>';
    }).join('') + '</div><div class="race-key"><span><i class="cur"></i>Current</span><span><i class="best"></i>Personal best</span></div>';
  }
  function rings(from, t) {
    return '<div class="rgrid">' + ST.active().map(function (h) {
      const r = ST.rate(h, from, t);
      return '<div class="rg" style="--c:' + hex(h) + '"><div class="rg-ring">' + C.ring(r.pct || 0, { size: 84, stroke: 8, color: hex(h) }) + '<span class="hc-ico sm">' + ic(h.icon, 18) + '</span></div><b>' + esc(h.name) + '</b><em>' + (r.pct == null ? '–' : r.pct + '%') + '</em></div>';
    }).join('') + '</div>';
  }
  function radar(axes) {
    const size = 300, c = size / 2, R = 100, n = axes.length;
    const pt = function (i, v) { const a = -Math.PI / 2 + i / n * Math.PI * 2; return [c + Math.cos(a) * R * v / 100, c + Math.sin(a) * R * v / 100]; };
    let svg = '<svg viewBox="0 0 ' + size + ' ' + size + '" class="radar" role="img" aria-label="Balance across areas">';
    [25, 50, 75, 100].forEach(function (g) { svg += '<polygon points="' + axes.map(function (_, i) { return pt(i, g).join(','); }).join(' ') + '" fill="none" stroke="var(--line)" ' + (g === 100 ? '' : 'stroke-dasharray="3 4"') + '/>'; });
    axes.forEach(function (a, i) {
      const e = pt(i, 100), l = pt(i, 122), cos = Math.cos(-Math.PI / 2 + i / n * Math.PI * 2);
      svg += '<line x1="' + c + '" y1="' + c + '" x2="' + e[0] + '" y2="' + e[1] + '" stroke="var(--line)"/><text x="' + l[0] + '" y="' + (l[1] + 4) + '" text-anchor="' + (cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle') + '" class="ax rl">' + esc(a.label) + '</text>';
    });
    const poly = axes.map(function (a, i) { return pt(i, a.v).join(','); }).join(' ');
    svg += '<polygon points="' + poly + '" fill="var(--accent)" fill-opacity=".2" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>';
    axes.forEach(function (a, i) { const p = pt(i, a.v); svg += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" fill="var(--surface)" stroke="var(--accent)" stroke-width="2.5"><title>' + esc(a.label) + ' ' + a.v + '%</title></circle>'; });
    return svg + '</svg>';
  }
  function explorer(R) {
    const t = D.today(), act = ST.active();
    if (!act.length) return '<p class="muted pad">Add a habit to explore it.</p>';
    let h = ST.habit(ui.exploreId); if (!h || h.archived) { h = act[0]; ui.exploreId = h.id; }
    const from = D.addDays(t, -(R - 1)), pts = [];
    for (let i = 0; i < R; i++) {
      const d = D.addDays(from, i);
      if (d < h.createdAt) { pts.push({ label: fmt(d, { day: 'numeric', month: 'short' }), value: null }); continue; }
      const r = ST.rate(h, D.addDays(d, -6), d);
      pts.push({ label: fmt(d, { day: 'numeric', month: 'short' }), value: r.pct, sub: '7-day rolling' });
    }
    const rate = ST.rate(h, from, t);
    let extra = '';
    if (h.type === 'count') {
      let sum = 0, n = 0, best = 0;
      for (let i = 0; i < R; i++) { const d = D.addDays(from, i); if (ST.status(h, d) === 'off' || d < h.createdAt || d > t) continue; const v = ST.val(h, d); sum += v; n++; if (v > best) best = v; }
      extra = '<div><b>' + (n ? Math.round(sum / n * 10) / 10 : 0) + '</b><span>Avg ' + esc(h.unit || 'per day') + '</span></div><div><b>' + best + '</b><span>Best day (' + esc(h.unit || '') + ')</span></div>';
    } else extra = '<div><b>' + ST.totalDone(h) + '</b><span>Total done</span></div><div><b>' + h.days.length + '</b><span>Days a week</span></div>';
    return '<div class="chips ex-chips">' + act.map(function (x) { return '<button class="chip' + (x.id === h.id ? ' on' : '') + '" data-act="explore" data-id="' + x.id + '">' + esc(x.name) + '</button>'; }).join('') + '</div>' +
      C.area(pts, { unit: '%', color: hex(h), w: 1100, h: 240, label: '7-day rolling completion for ' + h.name }) +
      '<div class="ex-stats" style="--c:' + hex(h) + '"><div><b>' + ST.streak(h) + 'd</b><span>Current streak</span></div><div><b>' + ST.bestStreak(h) + 'd</b><span>Best streak</span></div><div><b>' + (rate.pct == null ? '–' : rate.pct + '%') + '</b><span>Last ' + R + ' days</span></div>' + extra + '</div>';
  }
  function todWeekdayHeat() {
    const g = todWeekday(90), order = V.weekOrder();
    return '<div class="twh"><div class="twh-head"><span></span>' + order.map(function (w) { return '<span>' + DN[w] + '</span>'; }).join('') + '</div>' + TODS.map(function (x) {
      return '<div class="twh-row"><span class="twh-l">' + ic(x.icon, 15) + x.label + '</span>' + order.map(function (w) {
        const c = g[x.id][w], p = c.n ? Math.round(c.d / c.n * 100) : null;
        return '<div class="twh-c" style="' + (p == null ? '' : 'background:' + mixc(p) + ';color:' + (p > 55 ? '#fff' : 'var(--ink)')) + '" title="' + (p == null ? 'No data' : c.d + ' of ' + c.n) + '">' + (p == null ? '–' : p + '%') + '</div>';
      }).join('') + '</div>';
    }).join('') + '</div>';
  }
  function highlights() {
    const wd = ST.weekdayRates(90).filter(function (x) { return x.pct != null; }), tr = ST.todRates(90), mo = monthly(6).filter(function (m) { return m.pct != null; });
    const full = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const best = wd.length ? wd.reduce(function (a, b) { return b.pct > a.pct ? b : a; }) : null, worst = wd.length ? wd.reduce(function (a, b) { return b.pct < a.pct ? b : a; }) : null;
    const tk = Object.keys(tr).filter(function (k) { return k !== 'anytime' && tr[k].pct != null; }), bt = tk.length ? tk.reduce(function (a, b) { return tr[b].pct > tr[a].pct ? b : a; }) : null;
    const pm = mo.length ? mo.reduce(function (a, b) { return b.pct > a.pct ? b : a; }) : null;
    const card = function (icon, color, label, big, sub) { return '<div class="hl" style="--c:' + color + '"><span class="tile-ico">' + ic(icon, 18) + '</span><span class="kl">' + label + '</span><b>' + big + '</b><em>' + sub + '</em></div>'; };
    return '<div class="hls">' + card('sun', '#10a56b', 'Strongest day', best ? full[best.dow] : '–', best ? best.pct + '% completion' : 'Needs data') +
      card('mountain', '#f0a30a', 'Toughest day', worst ? full[worst.dow] : '–', worst ? worst.pct + '% completion' : 'Needs data') +
      card(bt === 'evening' ? 'moon' : bt === 'afternoon' ? 'sun' : 'sunrise', '#2f7cf6', 'Power window', bt ? TODS.find(function (x) { return x.id === bt; }).label : '–', bt ? tr[bt].pct + '% completion' : 'Needs data') +
      card('trophy', '#7c5cf0', 'Peak month', pm ? pm.label : '–', pm ? pm.pct + '% completion' : 'Needs data') + '</div>';
  }

  /* ---------- tabs ---------- */
  function overview(R, from, t) {
    const sc = score(), act = ST.active(), tot = ST.totals();
    const ser = ST.series(from, t), cur = ST.rangeRate(from, t), prev = ST.rangeRate(D.addDays(from, -R), D.addDays(from, -1));
    const delta = cur.pct != null && prev.pct != null ? cur.pct - prev.pct : null;
    const perfect = ser.filter(function (x) { return x.total && x.done === x.total; }).length;
    let bestNow = 0; act.forEach(function (h) { bestNow = Math.max(bestNow, ST.streak(h)); });
    const area = C.area(ser.map(function (x) { return { label: fmt(x.d, { day: 'numeric', month: 'short' }), value: x.pct, sub: x.total ? x.done + '/' + x.total + ' habits' : '' }; }), { unit: '%', label: 'Daily completion', w: 1100, h: 260 });
    const mo = monthly(6), tr = ST.todRates(R);
    const catMap = {}; act.forEach(function (h) { catMap[h.category] = (catMap[h.category] || 0) + ST.rate(h, from, t).done; });
    const items = Object.keys(catMap).map(function (k, i) { return { label: k, value: catMap[k], color: PALETTE[i % PALETTE.length] }; }).sort(function (a, b) { return b.value - a.value; });
    const totalDone = items.reduce(function (a, b) { return a + b.value; }, 0);
    const kpi = function (label, big, sub, color, icon) { return '<div class="kpi" style="--c:' + color + '"><span class="tile-ico">' + ic(icon, 18) + '</span><div><span class="kl">' + label + '</span><b>' + big + '</b><em>' + sub + '</em></div></div>'; };
    const moodVals = []; for (let i = R - 1; i >= 0; i--) { const m = ST.get().moods[D.addDays(t, -i)]; if (m) moodVals.push(m.v); }
    const moodAvg = moodVals.length ? (moodVals.reduce(function (a, b) { return a + b; }, 0) / moodVals.length).toFixed(1) : '–';
    return '<div class="kpis">' + kpi('Completion', (cur.pct == null ? '–' : cur.pct) + '<small>%</small>', delta == null ? 'No earlier data' : (delta >= 0 ? '▲ ' : '▼ ') + Math.abs(delta) + ' pts vs previous', '#2f7cf6', 'target') +
      kpi('Check-ins', cur.done + '', 'of ' + cur.total + ' scheduled', '#10a56b', 'check') + kpi('Perfect days', perfect + '', 'every habit done', '#f0a30a', 'sun') + kpi('Best live streak', bestNow + '<small>d</small>', 'longest ever ' + tot.bestStreak + 'd', '#f97316', 'flame') + '</div>' +
      '<div class="stats-grid"><section class="card">' + V.cardHead('shield', '#10a56b', 'Consistency score', 'Completion, streaks and perfect days') + gauge(sc) + '</section>' +
      '<section class="card">' + V.cardHead('calendar', '#ec4899', 'Month by month', 'Completion over the last 6 months') + bars(mo.map(function (m) { return { label: m.label, pct: m.pct, cls: m.current ? 'today' : '' }; }), 'stat-w') + '</section>' +
      '<section class="card span2">' + V.cardHead('chart', '#3b4bf0', 'Daily completion', 'Hover to see each day') + area + '</section>' +
      '<section class="card">' + V.cardHead('clock', '#f0a30a', 'Time of day', 'Where you finish most') + '<div class="tod-list">' + TODS.map(function (x, i) {
        const v = tr[x.id]; return '<div class="tod-row"><span class="tod-ic" style="--c:' + ['#f0a30a', '#2f7cf6', '#7c5cf0', '#10a56b'][i] + '">' + ic(x.icon, 17) + '</span><div><b>' + x.label + '</b><span>' + (v.total ? v.done + ' of ' + v.total + ' check-ins' : 'No habits') + '</span></div><div class="bar" style="--c:' + ['#f0a30a', '#2f7cf6', '#7c5cf0', '#10a56b'][i] + '"><i style="width:' + (v.pct || 0) + '%"></i></div><b class="tod-p">' + (v.pct == null ? '–' : v.pct + '%') + '</b></div>';
      }).join('') + '</div></section>' +
      '<section class="card">' + V.cardHead('grid', '#10a56b', 'Where your wins come from', 'Check-ins by category') + '<div class="donut-row"><div class="donut">' + C.donut(items, 150, 20) + '<div class="donut-c"><b>' + totalDone + '</b><span>check-ins</span></div></div><ul class="legend">' + (items.length ? items.map(function (x) { return '<li><i style="background:' + x.color + '"></i>' + x.label + '<b>' + x.value + '</b></li>'; }).join('') : '<li class="muted">No data yet</li>') + '</ul></div></section>' +
      '<section class="card">' + V.cardHead('smile', '#ec4899', 'Mood', 'Average ' + moodAvg + ' / 5 · ' + moodVals.length + ' check-ins') + '<div class="mood-spark">' + (function () { let o = ''; for (let i = Math.min(R, 30) - 1; i >= 0; i--) { const m = ST.get().moods[D.addDays(t, -i)]; o += '<i style="' + (m ? '--h:' + (m.v * 20) + '%;--c:' + MC[m.v - 1] : '--h:8%') + '"></i>'; } return o; })() + '</div></section>' +
      '<section class="card">' + V.cardHead('zap', '#f0a30a', 'Lifetime totals', 'Since you started') + '<div class="totals"><div><b>' + tot.done + '</b><span>Check-ins</span></div><div><b>' + tot.perfectDays + '</b><span>Perfect days</span></div><div><b>' + tot.xp + '</b><span>XP earned</span></div><div><b>' + tot.badges + '</b><span>Badges</span></div></div></section></div>';
  }
  function habitsTab(R, from, t) {
    const rows = ST.active().map(function (h) { return { h: h, r: ST.rate(h, from, t) }; }).sort(function (a, b) { return (b.r.pct || 0) - (a.r.pct || 0); }).map(function (x) {
      return '<div class="lrow" style="--c:' + hex(x.h) + '" data-act="open-habit" data-id="' + x.h.id + '" role="button" tabindex="0"><span class="hc-ico sm">' + ic(x.h.icon, 18) + '</span><div class="lr-name"><b>' + esc(x.h.name) + '</b><span>' + x.r.done + ' of ' + x.r.total + ' days</span></div><div class="lr-bar"><i style="width:' + (x.r.pct || 0) + '%"></i></div><b class="lr-pct">' + (x.r.pct == null ? '–' : x.r.pct + '%') + '</b><span class="flame">' + ic('flame', 13) + ST.streak(x.h) + 'd</span></div>';
    }).join('');
    return '<div class="stats-grid"><section class="card span2">' + V.cardHead('grid', '#3b4bf0', 'Habit matrix', 'Every habit, every day for the last 4 weeks') + matrix(28) +
      '<div class="mx-key"><span><i class="mc done" style="--c:var(--accent)"></i>Done</span><span><i class="mc missed"></i>Missed</span><span><i class="mc skipped"></i>Rest day</span><span><i class="mc off"></i>Not scheduled</span></div></section>' +
      '<section class="card">' + V.cardHead('target', '#10a56b', 'Completion rings', 'Last ' + R + ' days per habit') + rings(from, t) + '</section>' +
      '<section class="card">' + V.cardHead('flame', '#f97316', 'Streak race', 'Current streak against your best') + race() + '</section>' +
      '<section class="card span2">' + V.cardHead('search', '#7c5cf0', 'Habit explorer', 'Zoom into a single habit') + explorer(R) + '</section>' +
      '<section class="card span2">' + V.cardHead('award', '#7c5cf0', 'Habit leaderboard', 'Ranked by completion over ' + R + ' days') + '<div class="leader">' + (rows || '<p class="muted pad">Add a habit to see it here.</p>') + '</div></section></div>';
  }
  function patterns(R) {
    const act = ST.active(), t = D.today(), from = D.addDays(t, -29);
    const wd = ST.weekdayRates(Math.max(R, 28)), valid = wd.filter(function (x) { return x.pct != null; });
    const hi = valid.length ? valid.reduce(function (a, b) { return b.pct > a.pct ? b : a; }) : null, lo = valid.length ? valid.reduce(function (a, b) { return b.pct < a.pct ? b : a; }) : null;
    const wbars = bars(V.weekOrder().map(function (w) { const x = wd[w]; return { label: DN[w], pct: x.pct, cls: (hi && hi.dow === w ? 'best' : '') + (lo && lo.dow === w && hi !== lo ? ' worst' : '') }; }), 'stat-w');
    const byCat = {}; act.forEach(function (h) { (byCat[h.category] = byCat[h.category] || []).push(ST.rate(h, from, t).pct); });
    let axes = Object.keys(byCat).map(function (k) { const v = byCat[k].filter(function (x) { return x != null; }); return { label: k, v: v.length ? Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length) : 0 }; });
    if (axes.length < 3) axes = act.slice(0, 8).map(function (h) { const r = ST.rate(h, from, t); return { label: h.name, v: r.pct || 0 }; });
    const mb = moodBuckets();
    return highlights() + '<div class="stats-grid"><section class="card span2">' + V.cardHead('clock', '#2f7cf6', 'Weekday × time of day', 'Completion by when you do things (last 90 days)') + todWeekdayHeat() + '</section>' +
      '<section class="card">' + V.cardHead('target', '#ec4899', 'Life balance', 'Average completion per area, last 30 days') + (axes.length >= 3 ? radar(axes) : '<p class="muted pad">Track habits in at least 3 areas to see your balance.</p>') + '</section>' +
      '<section class="card">' + V.cardHead('calendar', '#10a56b', 'Best weekday', hi ? 'Strongest ' + DN[hi.dow] + ' · weakest ' + (lo ? DN[lo.dow] : '–') : 'Needs more data') + wbars + '</section>' +
      '<section class="card">' + V.cardHead('smile', '#f0a30a', 'Mood vs completion', 'Average mood on days you finish more') +
      '<div class="wcols stat-w" style="grid-template-columns:repeat(4,1fr)">' + mb.map(function (b, i) { const a = b.n ? b.sum / b.n : null; return '<div class="wcol"><div class="wtrack"><i style="height:' + (a ? a / 5 * 100 : 0) + '%;background:' + (a ? MC[Math.max(0, Math.min(4, Math.round(a) - 1))] : 'var(--track)') + '"></i></div><span>' + b.label + '</span><b>' + (a ? a.toFixed(1) : '–') + '</b></div>'; }).join('') + '</div></section>' +
      '<section class="card">' + V.cardHead('flame', '#f97316', 'Consistency map', 'Last 26 weeks') + V.heatmap(function (d) { return V.pctLevel(ST.dayInfo(d).pct); }, 17, 'var(--accent)') + '</section></div>';
  }

  function viewStats() {
    const t = D.today(), R = ui.range, from = D.addDays(t, -(R - 1));
    const tabs = [['overview', 'Overview', 'chart'], ['habits', 'Habits', 'grid'], ['patterns', 'Patterns', 'sparkle']];
    const body = ui.tab === 'habits' ? habitsTab(R, from, t) : ui.tab === 'patterns' ? patterns(R) : overview(R, from, t);
    return '<div class="view">' + V.pageHead('Your', 'statistics', 'See what is working and where you can improve.',
      '<button class="btn btn-ghost sm" data-act="export-csv">' + ic('download', 15) + 'CSV</button><div class="seg">' + [7, 30, 90].map(function (n) { return '<button class="' + (R === n ? 'on' : '') + '" data-act="range" data-n="' + n + '">' + n + ' days</button>'; }).join('') + '</div>') +
      '<div class="tabs" role="tablist">' + tabs.map(function (x) { return '<button role="tab" aria-selected="' + (ui.tab === x[0]) + '" class="tab' + (ui.tab === x[0] ? ' on' : '') + '" data-act="tab" data-tab="' + x[0] + '">' + ic(x[2], 16) + x[1] + '</button>'; }).join('') + '</div>' + body + '</div>';
  }
  V.stats = viewStats;

  S.analytics = {
    csv: function () {
      const rows = [['date', 'habit', 'category', 'time_of_day', 'value', 'target', 'unit', 'status']];
      const first = ST.firstDate(), t = D.today();
      if (first) for (let d = first; d <= t; d = D.addDays(d, 1)) {
        ST.get().habits.forEach(function (h) {
          const s = ST.status(h, d); if (s === 'off' || s === 'future') return;
          rows.push([d, h.name, h.category, h.time, ST.val(h, d), h.target, h.unit, s]);
        });
      }
      return rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
    }
  };
})(window.SOL);
