/* Solstice — view renderers (return HTML strings) */
window.SOL = window.SOL || {};
(function (S) {
  'use strict';
  const D = S.d, ST = S.store, ic = S.icon, C = S.charts;

  const ui = { view: 'today', tod: 'all', range: 30, calMonth: D.today().slice(0, 7), calSel: D.today(), q: '', cat: 'all', ideaCat: 'All', showArchived: false, drawerId: null, just: null };
  const esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  const TODS = [{ id: 'morning', label: 'Morning', icon: 'sunrise' }, { id: 'afternoon', label: 'Afternoon', icon: 'sun' }, { id: 'evening', label: 'Evening', icon: 'moon' }, { id: 'anytime', label: 'Anytime', icon: 'clock' }];
  const MOODS = ['Rough', 'Low', 'Okay', 'Good', 'Great'];
  const MOOD_COLORS = ['#f43f5e', '#f97316', '#f0a30a', '#2f7cf6', '#10a56b'];
  const LET = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const weekOrder = function () { const ws = ST.get().settings.weekStart; return [0, 1, 2, 3, 4, 5, 6].map(function (i) { return (ws + i) % 7; }); };
  const weekStartOf = function (d) { return D.addDays(d, -((D.dow(d) - ST.get().settings.weekStart + 7) % 7)); };
  const fmt = function (d, o) { return D.parse(d).toLocaleDateString(undefined, o); };
  const hex = function (h) { return S.colorHex(h.color); };
  const plural = function (n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); };

  function scheduleText(h) {
    const d = h.days.slice().sort();
    if (d.length === 7) return 'Every day';
    if (d.join() === '1,2,3,4,5') return 'Weekdays';
    if (d.join() === '0,6') return 'Weekends';
    return weekOrder().filter(function (x) { return d.indexOf(x) > -1; }).map(function (x) { return DN[x]; }).join(', ');
  }
  function goalText(h, date) {
    if (h.type === 'check') return ST.status(h, date) === 'done' ? 'Completed' : (TODS.find(function (t) { return t.id === h.time; }).label);
    return ST.val(h, date) + ' / ' + h.target + ' ' + (h.unit || '');
  }
  function todNow() { const h = new Date().getHours(); return h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night'; }
  function greet() { const h = new Date().getHours(); return h < 5 ? 'Still up,' : h < 12 ? 'Good morning,' : h < 17 ? 'Good afternoon,' : 'Good evening,'; }

  function pageHead(title, em, sub, right) {
    return '<header class="page-head"><div><h1>' + title + ' <em>' + em + '</em></h1><p>' + sub + '</p></div><div class="ph-right">' + (right || '') + '</div></header>';
  }
  function cardHead(icon, color, title, sub, right) {
    return '<div class="card-head"><span class="ch-ico" style="--c:' + color + '">' + ic(icon, 20) + '</span><div class="ch-txt"><h3>' + title + '</h3>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (right ? '<div class="ch-right">' + right + '</div>' : '') + '</div>';
  }

  /* ---------- habit card ---------- */
  function habitCard(h, date, o) {
    o = o || {};
    const v = ST.val(h, date), stt = ST.status(h, date), done = stt === 'done', skipped = stt === 'skipped';
    const s = ST.streak(h), c = hex(h), frac = Math.min(1, v / h.target), future = stt === 'future';
    let dots = '';
    for (let i = 6; i >= 0; i--) {
      const d = D.addDays(date, -i), x = ST.status(h, d);
      const cls = x === 'done' ? 'on' : x === 'missed' ? 'miss' : x === 'skipped' ? 'skip' : x === 'off' ? 'off' : x === 'pending' ? 'now' : 'fut';
      dots += '<span class="wd ' + cls + (d === date ? ' is-day' : '') + '" title="' + esc(fmt(d, { weekday: 'short', day: 'numeric', month: 'short' })) + '">' + LET[D.dow(d)] + '</span>';
    }
    let action;
    if (future) action = '';
    else if (h.type === 'check') {
      action = '<button class="check-btn" data-act="toggle" data-id="' + h.id + '" data-date="' + date + '" aria-label="' + (done ? 'Mark ' + esc(h.name) + ' as not done' : 'Mark ' + esc(h.name) + ' as done') + '" aria-pressed="' + done + '">' + ic('check', 18) + '</button>';
    } else {
      action = '<div class="stepper"><button data-act="dec" data-id="' + h.id + '" data-date="' + date + '" aria-label="Decrease">' + ic('minus', 16) + '</button><button class="plus" data-act="inc" data-id="' + h.id + '" data-date="' + date + '" aria-label="Increase ' + esc(h.name) + '">' + ic('plus', 16) + '</button></div>';
    }
    return '<article class="hcard' + (done ? ' is-done' : '') + (skipped ? ' is-skipped' : '') + (ui.just === h.id + date ? ' just' : '') + (o.compact ? ' compact' : '') + '" style="--c:' + c + ';--i:' + (o.i || 0) + '" data-id="' + h.id + '">' +
      '<div class="hc-row"><div class="hc-main" data-act="open-habit" data-id="' + h.id + '" role="button" tabindex="0">' +
      '<span class="hc-ico">' + ic(h.icon, 22) + '</span><div class="hc-txt"><div class="hc-title"><h4>' + esc(h.name) + '</h4>' + (s > 0 ? '<span class="flame">' + ic('flame', 13) + s + 'd</span>' : '') + '</div>' +
      '<p class="hc-goal">' + (skipped ? 'Rest day · streak safe' : goalText(h, date)) + '</p></div></div>' +
      '<div class="hc-act">' + action + '</div></div>' +
      (h.type === 'count' ? '<div class="hc-bar"><i style="width:' + (frac * 100).toFixed(1) + '%"></i></div>' : '') +
      (o.compact ? '' : '<div class="hc-week">' + dots + '</div>') + '</article>';
  }

  /* ---------- hero ---------- */
  function scene(tod) {
    const stars = [[60, 50], [130, 95], [210, 40], [300, 80], [380, 30], [450, 70], [520, 45], [600, 25], [680, 60], [760, 35], [830, 85], [90, 150], [350, 130], [560, 110]].map(function (p, i) {
      return '<circle class="star" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 3 ? 1.4 : 2) + '" style="animation-delay:' + (i * 0.37) + 's"/>';
    }).join('');
    const sun = { morning: [250, 118], afternoon: [520, 64], evening: [300, 226] }[tod];
    const cel = sun
      ? '<g class="sun"><circle cx="' + sun[0] + '" cy="' + sun[1] + '" r="90" fill="url(#glow)"/><circle cx="' + sun[0] + '" cy="' + sun[1] + '" r="34" fill="url(#sunG)"/></g>'
      : '<g class="moon"><circle cx="360" cy="96" r="80" fill="url(#glow)" opacity=".5"/><circle cx="360" cy="96" r="30" fill="#fdf3cf"/><circle cx="350" cy="88" r="6" fill="#efe0a8"/><circle cx="371" cy="104" r="4" fill="#efe0a8"/><circle cx="366" cy="82" r="3" fill="#efe0a8"/></g>';
    const cloud = function (x, y, s, cls) {
      return '<g class="cloud ' + cls + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><path d="M0 30a16 16 0 0 1 16-16 22 22 0 0 1 42-4 18 18 0 0 1 28 12 14 14 0 0 1 2 28H14A14 14 0 0 1 0 30z" fill="#fff" opacity=".92"/></g>';
    };
    const tree = function (x, y, s, c) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="-2" y="0" width="4" height="14" rx="2" class="trunk"/><circle cx="0" cy="-4" r="11" class="' + c + '"/></g>'; };
    return '<svg class="scene" viewBox="0 0 900 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>' +
      '<radialGradient id="sunG"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#ffcf4a"/></radialGradient>' +
      '<radialGradient id="glow"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>' +
      (sun ? '' : stars) + cel +
      cloud(560, 70, 1, 'c1') + cloud(90, 40, .8, 'c2') + cloud(700, 140, .7, 'c3') +
      '<g class="birds" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M410 66q6-8 12 0q6-8 12 0"/><path d="M440 92q5-6 10 0q5-6 10 0"/></g>' +
      '<g class="balloon" transform="translate(610 262) scale(.8)"><ellipse cx="0" cy="0" rx="14" ry="17" fill="#f35b6b"/><path d="M-14 0C-12 14 -5 20 0 24C5 20 12 14 14 0" fill="#f6a1a8"/><rect x="-5" y="26" width="10" height="6" rx="1.500" fill="#8a5a3b"/></g>' +
      '<path class="h1" d="M0 250C150 200 300 232 450 214S750 168 900 208V400H0z"/>' +
      '<path class="h2" d="M0 292C120 252 260 282 400 264S700 232 900 266V400H0z"/>' +
      tree(95, 262, 1, 'leaf1') + tree(140, 270, .8, 'leaf2') + tree(840, 252, 1, 'leaf1') + tree(790, 262, .75, 'leaf2') +
      '<path class="h3" d="M0 332C150 302 300 332 480 314S760 292 900 322V400H0z"/>' +
      '<path class="h4" d="M0 366C200 350 350 374 520 360S800 344 900 362V400H0z"/></svg>';
  }

  function hero() {
    const t = D.today(), hs = ST.habitsFor(t), info = ST.dayInfo(t), tot = ST.totals(), tod = todNow();
    const name = ST.get().user.name || 'friend';
    const left = info.total - info.done;
    const msg = !info.total ? 'Nothing scheduled today. Enjoy the rest.' : left === 0 ? 'Perfect day. Every habit done. Enjoy the glow.' : info.done === 0 ? plural(left, 'habit') + ' are waiting. Start with the easiest one.' : left + ' to go. You are doing great.';
    const segs = hs.map(function (h) { return { frac: Math.min(1, ST.val(h, t) / h.target), color: hex(h) }; });
    const next = hs.filter(function (h) { return ST.status(h, t) === 'pending'; })[0];
    const best = ST.currentBest();
    return '<section class="hero" data-tod="' + tod + '">' + scene(tod) +
      '<div class="hero-in"><div class="hero-left">' +
      '<div class="live"><i></i>' + fmt(t, { weekday: 'long', day: 'numeric', month: 'long' }) + '</div>' +
      '<h1 class="greet">' + greet() + '<br><em>' + esc(name) + '.</em></h1><p class="hero-msg">' + msg + '</p>' +
      '<div class="glass-row">' +
      '<div class="glass"><span>Done</span><b>' + info.done + '<small>/' + info.total + '</small></b><div class="bar"><i style="width:' + (info.pct || 0) + '%"></i></div></div>' +
      '<div class="glass"><span>Streak</span><b>' + (best ? best.s : 0) + '<small>d</small></b><div class="bar"><i style="width:' + Math.min(100, (best ? best.s : 0) / 30 * 100) + '%"></i></div></div>' +
      '<div class="glass"><span>Level</span><b>' + tot.level + '<small>' + tot.lv.title + '</small></b><div class="bar"><i style="width:' + tot.lv.pct + '%"></i></div></div></div>' +
      '<div class="hero-btns"><button class="btn btn-white" data-act="new-habit">' + ic('plus', 16) + 'New habit</button><button class="btn btn-glass" data-act="focus-mood">' + ic('smile', 16) + 'Log mood</button></div></div>' +
      '<div class="hero-ring"><div class="ring-glass">' + C.segRing(segs.length ? segs : [{ frac: 0, color: '#9aa3c7' }], 250, 15) +
      '<div class="ring-core"><span class="now"><i></i>TODAY</span><b>' + (info.pct == null ? '—' : info.pct + '<small>%</small>') + '</b><span class="rc-sub">' + (next ? 'Next: ' + esc(next.name) : info.total ? 'All done' : 'Rest day') + '</span></div></div></div></div></section>';
  }

  /* ---------- tiles ---------- */
  function tile(color, icon, label, big, sub, pct, act, chip) {
    return '<button class="tile" style="--c:' + color + '" data-act="nav" data-view="' + act + '"><span class="tile-blob"></span>' +
      '<div class="tile-head"><span class="tile-ico">' + ic(icon, 18) + '</span><span class="tile-label">' + label + '</span>' + (chip ? '<span class="tile-chip">' + chip + '</span>' : '') + '</div>' +
      '<div class="tile-big">' + big + '</div><div class="tile-sub">' + sub + '</div><div class="bar"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></div></button>';
  }
  function tiles() {
    const t = D.today(), info = ST.dayInfo(t), tot = ST.totals(), best = ST.currentBest();
    const w = ST.rangeRate(D.addDays(t, -6), t), w0 = ST.rangeRate(D.addDays(t, -13), D.addDays(t, -7));
    const delta = w.pct != null && w0.pct != null ? w.pct - w0.pct : null;
    return '<section class="tiles">' +
      tile('#2f7cf6', 'check', 'Today', (info.pct == null ? '—' : info.pct) + '<small>%</small>', info.done + ' of ' + info.total + ' habits', info.pct || 0, 'today') +
      tile('#f0a30a', 'flame', 'Best streak', (best ? best.s : 0) + '<small> days</small>', best ? esc(best.h.name) : 'Start one today', (best ? best.s : 0) / 30 * 100, 'habits') +
      tile('#10a56b', 'chart', 'This week', (w.pct == null ? '—' : w.pct) + '<small>%</small>', w.done + ' check-ins', w.pct || 0, 'stats', delta == null ? '' : (delta >= 0 ? '+' : '') + delta + '%') +
      tile('#7c5cf0', 'coin', 'Coins', tot.coins + '', 'Level ' + tot.level + ' · ' + tot.lv.title, tot.lv.pct, 'rewards') + '</section>';
  }

  /* ---------- today sections ---------- */
  function habitsSection() {
    const t = D.today();
    let hs = ST.habitsFor(t);
    const chips = [{ id: 'all', label: 'All' }].concat(TODS).map(function (x) {
      const n = x.id === 'all' ? hs.length : hs.filter(function (h) { return h.time === x.id; }).length;
      return '<button class="chip' + (ui.tod === x.id ? ' on' : '') + '" data-act="tod" data-tod="' + x.id + '">' + x.label + '<em>' + n + '</em></button>';
    }).join('');
    if (ui.tod !== 'all') hs = hs.filter(function (h) { return h.time === ui.tod; });
    const order = { morning: 0, afternoon: 1, evening: 2, anytime: 3 };
    hs = hs.slice().sort(function (a, b) { return order[a.time] - order[b.time] || (ST.status(a, t) === 'done') - (ST.status(b, t) === 'done'); });
    const info = ST.dayInfo(t);
    return '<section class="card habits-card">' + cardHead('flame', '#f43f5e', 'Today\'s habits', info.done + ' of ' + info.total + ' done · tap to tick it off', '<button class="btn btn-soft sm" data-act="complete-all" title="Mark every pending habit done">' + ic('check', 15) + 'Complete all</button><button class="btn btn-soft sm" data-act="bulk-add">' + ic('grid', 15) + 'Add several</button><button class="btn btn-soft sm" data-act="new-habit">' + ic('plus', 15) + 'Add</button>') +
      '<div class="chips">' + chips + '</div>' +
      (hs.length ? '<div class="hgrid">' + hs.map(function (h, i) { return habitCard(h, t, { i: i }); }).join('') + '</div>' : '<p class="muted pad">Nothing here for this part of the day.</p>') + '</section>';
  }

  function moodCard() {
    const t = D.today(), m = ST.get().moods[t];
    const strip = [];
    for (let i = 6; i >= 0; i--) {
      const d = D.addDays(t, -i), mm = ST.get().moods[d];
      strip.push('<div class="ms' + (d === t ? ' today' : '') + '"><span class="ms-bar" style="' + (mm ? '--h:' + (20 + mm.v * 16) + '%;--c:' + MOOD_COLORS[mm.v - 1] : '--h:14%') + '"></span><em>' + (d === t ? 'Today' : DN[D.dow(d)]) + '</em></div>');
    }
    return '<section class="card mood-card" id="mood-card">' + cardHead('smile', '#ec4899', 'How are you today?', 'One tap. It helps spot what lifts your mood.') +
      '<div class="moods">' + MOODS.map(function (l, i) {
        return '<button class="mood' + (m && m.v === i + 1 ? ' on' : '') + '" data-act="mood" data-v="' + (i + 1) + '" style="--c:' + MOOD_COLORS[i] + '"><span class="mbars">' + [1, 2, 3, 4, 5].map(function (n) { return '<i' + (n <= i + 1 ? ' class="f"' : '') + '></i>'; }).join('') + '</span>' + l + '</button>';
      }).join('') + '</div><div class="lbl">Last seven days</div><div class="mood-strip">' + strip.join('') + '</div></section>';
  }

  function weekCard() {
    const t = D.today(), ws = weekStartOf(t);
    let cols = '', sum = 0, n = 0;
    for (let i = 0; i < 7; i++) {
      const d = D.addDays(ws, i), info = ST.dayInfo(d), fut = d > t;
      if (!fut && info.total) { sum += info.done; n += info.total; }
      cols += '<div class="wcol' + (d === t ? ' today' : '') + (fut ? ' fut' : '') + '" title="' + (info.pct == null ? 'No habits' : info.pct + '%') + '"><div class="wtrack"><i style="height:' + (fut ? 0 : Math.max(info.pct || 0, info.pct === 0 ? 4 : 0)) + '%"></i></div><span>' + DN[D.dow(d)] + '</span><b>' + D.parse(d).getDate() + '</b></div>';
    }
    return '<section class="card week-card">' + cardHead('calendar', '#2f7cf6', 'This week', (n ? Math.round(sum / n * 100) : 0) + '% completion · ' + sum + ' check-ins') + '<div class="wcols">' + cols + '</div></section>';
  }

  function sidePanel() {
    const t = D.today(), hs = ST.habitsFor(t), hr = new Date().getHours();
    const cur = hr < 12 ? 0 : hr < 17 ? 1 : 2, idx = { morning: 0, afternoon: 1, evening: 2, anytime: 1.5 };
    const pend = hs.filter(function (h) { return ST.status(h, t) === 'pending'; }).sort(function (a, b) {
      const ka = (idx[a.time] < cur ? 10 : 0) + idx[a.time], kb = (idx[b.time] < cur ? 10 : 0) + idx[b.time];
      return ka - kb || (a.reminder || 'zz').localeCompare(b.reminder || 'zz');
    }).slice(0, 3);
    const nextHtml = pend.length ? pend.map(function (h) {
      const now = h.time === 'anytime' || idx[h.time] === cur;
      return '<div class="nx' + (now ? ' now' : '') + '" style="--c:' + hex(h) + '" data-act="open-habit" data-id="' + h.id + '" role="button" tabindex="0"><i></i><div><b>' + esc(h.name) + '</b><span>' + (h.type === 'count' ? (h.target - ST.val(h, t) > 0 ? (h.target - ST.val(h, t)) + ' ' + (h.unit || 'times') + ' to go' : 'Goal reached') : 'Once today') + (h.reminder ? ' · ' + h.reminder : '') + '</span></div><em class="pill ' + (now ? 'hot' : '') + '">' + (now ? 'Now' : TODS.find(function (x) { return x.id === h.time; }).label) + '</em></div>';
    }).join('') : '<div class="all-done">' + ic('sparkle', 22) + '<b>' + (hs.length ? 'Everything done' : 'Nothing scheduled') + '</b><span>' + (hs.length ? 'Beautiful work today.' : 'Enjoy a free day.') + '</span></div>';
    const notes = ST.get().notes.filter(function (n) { return n.date === t; });
    const rings = TODS.map(function (x) {
      const g = hs.filter(function (h) { return h.time === x.id; }), dn = g.filter(function (h) { return ST.status(h, t) === 'done'; }).length;
      return '<div class="mr"><div class="mr-ring">' + C.ring(g.length ? dn / g.length * 100 : 0, { size: 46, stroke: 5, color: ['#f0a30a', '#2f7cf6', '#7c5cf0', '#10a56b'][TODS.indexOf(x)] }) + '<b>' + (g.length ? dn + '/' + g.length : '–') + '</b></div><span>' + x.label + '</span></div>';
    }).join('');
    const q = S.QUOTES[Math.floor(Date.now() / 864e5) % S.QUOTES.length];
    return '<div class="side-card">' +
      '<div class="side-head"><span class="ch-ico" style="--c:#7c5cf0">' + ic('pen', 20) + '</span><div><h3>Day notes</h3><p>Up next · thoughts · saved on this device</p></div></div>' +
      '<h2 class="serif-h">Coming up <em>next.</em></h2><div class="nx-list">' + nextHtml + '</div>' +
      '<div class="lbl">Notes</div>' +
      (notes.length ? '<div class="notes">' + notes.map(function (n) { return '<div class="note"><time>' + new Date(n.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) + '</time><p>' + esc(n.text) + '</p><button data-act="del-note" data-id="' + n.id + '" aria-label="Delete note">' + ic('x', 14) + '</button></div>'; }).join('') + '</div>' : '<p class="muted sm">No notes yet. Capture a thought below.</p>') +
      '<div class="lbl">Today so far</div><div class="mini-rings">' + rings + '</div>' +
      '<div class="quote"><p>“' + esc(q[0]) + '”</p><span>— ' + esc(q[1]) + '</span></div>' +
      '<form class="note-form" data-form="note"><input type="text" name="note" placeholder="Jot a note…" maxlength="200" aria-label="Add a note" autocomplete="off"><button type="submit" aria-label="Add note">' + ic('arrowUp', 16) + '</button></form></div>';
  }

  function emptyToday() {
    const picks = [0, 7, 15, 8, 1, 12].map(function (i) { return S.TEMPLATES[i]; });
    return '<div class="view empty-view"><div class="empty-card">' + scene(todNow()).replace('class="scene"', 'class="scene faded"') +
      '<div class="ec-in"><span class="ch-ico lg" style="--c:#7c5cf0">' + ic('sparkle', 28) + '</span><h1 class="serif-h big">Let\'s plant your <em>first habit.</em></h1><p>Start tiny, stay consistent. Pick a starter below or build your own from scratch.</p>' +
      '<div class="starter">' + picks.map(function (p) { return '<button class="starter-chip" style="--c:' + S.colorHex(p.color) + '" data-act="use-template" data-i="' + S.TEMPLATES.indexOf(p) + '"><span>' + ic(p.icon, 18) + '</span>' + p.name + '</button>'; }).join('') + '</div>' +
      '<div class="ec-btns"><button class="btn btn-primary" data-act="new-habit">' + ic('plus', 16) + 'Create a habit</button><button class="btn btn-ghost" data-act="demo">Explore with sample data</button></div></div></div></div>';
  }

  function viewToday() {
    if (!ST.active().length) return emptyToday();
    return '<div class="view today-layout"><div class="col-main">' + hero() + tiles() + habitsSection() + '<div class="row2">' + moodCard() + weekCard() + '</div></div><aside class="col-side">' + sidePanel() + '</aside></div>';
  }

  /* ---------- calendar ---------- */
  function viewCalendar() {
    const parts = ui.calMonth.split('-').map(Number), y = parts[0], m = parts[1], t = D.today();
    const first = y + '-' + D.pad(m) + '-01', dim = new Date(y, m, 0).getDate(), ws = ST.get().settings.weekStart;
    const pad = (D.dow(first) - ws + 7) % 7;
    let cells = '', sum = 0, n = 0, perfect = 0, bestPct = -1, bestD = null;
    for (let i = 0; i < pad; i++) cells += '<span class="cal-pad"></span>';
    for (let d = 1; d <= dim; d++) {
      const ds = y + '-' + D.pad(m) + '-' + D.pad(d), info = ST.dayInfo(ds), fut = ds > t;
      if (!fut && info.total) { sum += info.done; n += info.total; if (info.done === info.total) perfect++; if (info.pct > bestPct) { bestPct = info.pct; bestD = ds; } }
      const col = info.pct === 100 ? '#10a56b' : info.pct >= 60 ? 'var(--accent)' : '#f0a30a';
      cells += '<button class="cal-day' + (ds === t ? ' today' : '') + (ds === ui.calSel ? ' sel' : '') + (fut ? ' fut' : '') + '" data-act="cal-sel" data-date="' + ds + '" aria-label="' + esc(fmt(ds, { weekday: 'long', day: 'numeric', month: 'long' })) + (info.pct != null ? ', ' + info.pct + ' percent' : '') + '">' +
        (fut || info.pct == null ? '<span class="cal-ring empty"></span>' : '<span class="cal-ring">' + C.ring(info.pct, { size: 42, stroke: 4, color: col }) + '</span>') + '<b>' + d + '</b></button>';
    }
    const sel = ui.calSel, selInfo = ST.dayInfo(sel), hs = ST.habitsFor(sel), mood = ST.get().moods[sel];
    const notes = ST.get().notes.filter(function (x) { return x.date === sel; });
    const head = weekOrder().map(function (x) { return '<span>' + DN[x] + '</span>'; }).join('');
    return '<div class="view">' + pageHead('Your', 'calendar','Tap any day to review it, or fill in something you forgot.', '') +
      '<div class="cal-layout"><section class="card cal-card"><div class="cal-top"><button class="icon-btn" data-act="cal-prev" aria-label="Previous month">' + ic('chevL', 18) + '</button><h3 class="serif-h">' + fmt(first, { month: 'long' }) + ' <em>' + y + '</em></h3><button class="icon-btn" data-act="cal-next" aria-label="Next month">' + ic('chevR', 18) + '</button><button class="btn btn-soft sm" data-act="cal-today">Today</button></div>' +
      '<div class="cal-head">' + head + '</div><div class="cal-grid">' + cells + '</div>' +
      '<div class="cal-sum"><div><b>' + (n ? Math.round(sum / n * 100) : 0) + '%</b><span>Completion</span></div><div><b>' + perfect + '</b><span>Perfect days</span></div><div><b>' + (bestD ? fmt(bestD, { day: 'numeric', month: 'short' }) : '—') + '</b><span>Best day</span></div></div></section>' +
      '<section class="card day-card"><div class="day-top"><div><h3 class="serif-h">' + fmt(sel, { weekday: 'long' }) + '</h3><p>' + fmt(sel, { day: 'numeric', month: 'long', year: 'numeric' }) + '</p></div><div class="day-ring">' + C.ring(selInfo.pct || 0, { size: 60, stroke: 6, color: 'var(--accent)' }) + '<b>' + (selInfo.pct == null ? '–' : selInfo.pct + '%') + '</b></div></div>' +
      (sel > t ? '<p class="muted pad">This day has not happened yet.</p>' : hs.length ? '<div class="day-list">' + hs.map(function (h, i) { return habitCard(h, sel, { compact: true, i: i }); }).join('') + '</div>' : '<p class="muted pad">No habits were scheduled this day.</p>') +
      (sel <= t ? '<div class="lbl">Mood</div><div class="mood-row">' + MOODS.map(function (l, i) { return '<button class="mood-pill' + (mood && mood.v === i + 1 ? ' on' : '') + '" style="--c:' + MOOD_COLORS[i] + '" data-act="mood" data-v="' + (i + 1) + '" data-date="' + sel + '">' + l + '</button>'; }).join('') + '</div>' : '') +
      (notes.length ? '<div class="lbl">Notes</div><div class="notes">' + notes.map(function (n) { return '<div class="note"><time>' + new Date(n.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) + '</time><p>' + esc(n.text) + '</p></div>'; }).join('') + '</div>' : '') + '</section></div></div>';
  }

  /* ---------- habits list ---------- */
  function habitTile(h, i) {
    const t = D.today(), c = hex(h), s = ST.streak(h), r = ST.rate(h, D.addDays(t, -29), t);
    let bars = '';
    for (let k = 29; k >= 0; k--) { const x = ST.status(h, D.addDays(t, -k)); bars += '<i class="' + (x === 'done' ? 'on' : x === 'missed' ? 'miss' : '') + '"></i>'; }
    return '<article class="htile' + (h.archived ? ' archived' : '') + '" style="--c:' + c + ';--i:' + i + '" data-act="open-habit" data-id="' + h.id + '" role="button" tabindex="0">' +
      '<div class="ht-top"><span class="hc-ico">' + ic(h.icon, 22) + '</span><div><h4>' + esc(h.name) + '</h4><p>' + esc(h.category) + ' · ' + scheduleText(h) + '</p></div>' + (s > 0 ? '<span class="flame">' + ic('flame', 13) + s + 'd</span>' : '') + '</div>' +
      '<div class="spark">' + bars + '</div><div class="ht-stats"><div><b>' + (r.pct == null ? '–' : r.pct + '%') + '</b><span>30 days</span></div><div><b>' + ST.bestStreak(h) + 'd</b><span>Best</span></div><div><b>' + ST.totalDone(h) + '</b><span>Total</span></div></div></article>';
  }
  function viewHabits() {
    const all = ST.get().habits;
    const cats = ['all'].concat(S.CATEGORIES.filter(function (c) { return all.some(function (h) { return h.category === c; }); }));
    const q = ui.q.trim().toLowerCase();
    const list = all.filter(function (h) { return !!h.archived === ui.showArchived && (ui.cat === 'all' || h.category === ui.cat) && (!q || h.name.toLowerCase().indexOf(q) > -1); });
    const arch = all.filter(function (h) { return h.archived; }).length;
    return '<div class="view">' + pageHead('All your', 'habits', plural(ST.active().length, 'active habit') + (arch ? ' · ' + arch + ' archived' : ''), '<button class="btn btn-ghost" data-act="bulk-add">' + ic('grid', 16) + 'Add several</button><button class="btn btn-primary" data-act="new-habit">' + ic('plus', 16) + 'New habit</button>') +
      '<div class="toolbar"><label class="search">' + ic('search', 18) + '<input type="search" placeholder="Search habits…" value="' + esc(ui.q) + '" data-input="q" aria-label="Search habits"></label>' +
      '<div class="chips">' + cats.map(function (c) { return '<button class="chip' + (ui.cat === c ? ' on' : '') + '" data-act="cat" data-cat="' + c + '">' + (c === 'all' ? 'All' : c) + '</button>'; }).join('') + '</div>' +
      (arch ? '<button class="chip' + (ui.showArchived ? ' on' : '') + '" data-act="toggle-archived">' + ic('lock', 14) + 'Archived</button>' : '') + '</div>' +
      '<div class="htiles">' + list.map(habitTile).join('') + (ui.showArchived ? '' : '<button class="htile add-tile" data-act="new-habit"><span>' + ic('plus', 26) + '</span><b>New habit</b><em>Build something that sticks</em></button>') + '</div>' +
      (!list.length && ui.showArchived ? '<p class="muted pad">No archived habits.</p>' : '') + '</div>';
  }

  /* ---------- stats ---------- */
  function heatmap(getLevel, weeks, color) {
    const t = D.today(), start = weekStartOf(D.addDays(t, -(weeks - 1) * 7));
    let cells = '';
    for (let c = 0; c < weeks; c++) for (let r = 0; r < 7; r++) {
      const d = D.addDays(start, c * 7 + r), lv = d > t ? -1 : getLevel(d);
      cells += '<i class="hm l' + (lv < 0 ? 'x' : lv) + '" title="' + esc(fmt(d, { day: 'numeric', month: 'short', year: 'numeric' })) + '"></i>';
    }
    const labels = weekOrder().map(function (x, i) { return i % 2 === 0 ? '<span>' + DN[x] + '</span>' : '<span></span>'; }).join('');
    return '<div class="heat" style="--hc:' + color + '"><div class="heat-lbl">' + labels + '</div><div class="heat-grid" style="--w:' + weeks + '">' + cells + '</div></div>';
  }
  const pctLevel = function (p) { return p == null ? 0 : p === 0 ? 1 : p < 40 ? 1 : p < 70 ? 2 : p < 100 ? 3 : 4; };

  /* ---------- ideas / insights ---------- */
  function tplCard(p, i) {
    const has = ST.active().some(function (h) { return h.name.toLowerCase() === p.name.toLowerCase(); });
    return '<article class="tpl" style="--c:' + S.colorHex(p.color) + '"><div class="tpl-top"><span class="hc-ico">' + ic(p.icon, 22) + '</span><div><h4>' + esc(p.name) + '</h4><p>' + p.category + ' · ' + (p.type === 'count' ? p.target + ' ' + p.unit : 'Daily check') + '</p></div></div><p class="tpl-why">' + esc(p.note) + '</p>' +
      (has ? '<button class="btn btn-soft sm" disabled>' + ic('check', 14) + 'Added</button>' : '<button class="btn btn-soft sm" data-act="use-template" data-i="' + i + '">' + ic('plus', 14) + 'Add habit</button>') + '</article>';
  }
  function viewIdeas() {
    const ins = S.insights();
    const cats = ['All'].concat(S.CATEGORIES);
    const list = S.TEMPLATES.map(function (p, i) { return { p: p, i: i }; }).filter(function (x) { return ui.ideaCat === 'All' || x.p.category === ui.ideaCat; });
    return '<div class="view">' + pageHead('Smart', 'suggestions', 'Personal advice from your own data, plus ideas to grow.', '') +
      '<div class="insights">' + ins.map(function (x, i) {
        return '<article class="insight" style="--c:' + S.colorHex(x.color) + ';--i:' + i + '"><span class="ins-ico">' + ic(x.icon, 22) + '</span><div><h4>' + esc(x.title) + '</h4><p>' + esc(x.body) + '</p>' +
          (x.action ? '<button class="link-btn" data-act="' + x.action.act + '"' + (x.action.id ? ' data-id="' + x.action.id + '"' : '') + (x.action.view ? ' data-view="' + x.action.view + '"' : '') + '>' + x.action.label + ic('chevR', 14) + '</button>' : '') + '</div></article>';
      }).join('') + '</div>' +
      '<h2 class="serif-h sec">The science of <em>sticking with it</em></h2><div class="tips">' + S.TIPS.map(function (x) { return '<article class="tip-card" style="--c:' + S.colorHex(x.color) + '"><span class="tile-ico">' + ic(x.icon, 18) + '</span><h4>' + x.title + '</h4><p>' + x.body + '</p></article>'; }).join('') + '</div>' +
      '<h2 class="serif-h sec">Ideas to <em>add</em></h2><div class="chips">' + cats.map(function (c) { return '<button class="chip' + (ui.ideaCat === c ? ' on' : '') + '" data-act="idea-cat" data-cat="' + c + '">' + c + '</button>'; }).join('') + '</div>' +
      '<div class="tpls">' + list.map(function (x) { return tplCard(x.p, x.i); }).join('') + '</div></div>';
  }

  /* ---------- rewards ---------- */
  function viewRewards() {
    const tot = ST.totals(), lv = tot.lv, badges = ST.badgeList(), st = ST.get();
    const earned = badges.filter(function (b) { return b.unlocked; }).length;
    const sorted = badges.slice().sort(function (a, b) { return (b.unlocked ? 1 : 0) - (a.unlocked ? 1 : 0) || (b.cur / b.goal) - (a.cur / a.goal); });
    return '<div class="view">' + pageHead('Rewards &', 'achievements', 'Every check-in earns XP and coins. Spend coins on treats you choose.', '') +
      '<section class="level-card"><div class="lv-badge"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="lvg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd35a"/><stop offset="1" stop-color="#f97316"/></linearGradient></defs><path d="M60 6l16 10 19-2 9 17 17 9-3 19 8 17-13 14 1 19-19 6-12 15-17-9-17 9-12-15-19-6 1-19L1 78l8-17-3-19 17-9 9-17 19 2z" fill="url(#lvg)"/></svg><b>' + lv.level + '</b></div>' +
      '<div class="lv-info"><span class="eyebrow">Level ' + lv.level + '</span><h2 class="serif-h">' + lv.title + '</h2><div class="xp-bar"><i style="width:' + lv.pct + '%"></i></div><p>' + tot.xp + ' XP · ' + (lv.next - tot.xp) + ' XP to level ' + (lv.level + 1) + '</p></div>' +
      '<div class="lv-stats"><div><b>' + tot.coins + '</b><span>Coins</span></div><div><b>' + tot.done + '</b><span>Check-ins</span></div><div><b>' + earned + '/' + badges.length + '</b><span>Badges</span></div></div></section>' +
      '<div class="earn"><span>' + ic('zap', 16) + '<b>+10 XP</b> per habit</span><span>' + ic('sun', 16) + '<b>+25 XP</b> perfect day</span><span>' + ic('award', 16) + '<b>+30 XP</b> per badge</span><span>' + ic('coin', 16) + 'Coins from every win</span></div>' +
      '<h2 class="serif-h sec">Reward <em>shop</em></h2><div class="shop">' + st.rewards.map(function (r) {
        const can = tot.coins >= r.cost;
        return '<article class="reward' + (can ? ' can' : '') + '"><span class="r-ico">' + ic(r.icon, 24) + '</span><h4>' + esc(r.name) + '</h4><div class="r-cost">' + ic('coin', 15) + r.cost + '</div>' +
          (can ? '<button class="btn btn-primary sm" data-act="redeem" data-id="' + r.id + '">Redeem</button>' : '<div class="bar"><i style="width:' + Math.min(100, tot.coins / r.cost * 100) + '%"></i></div><small>' + (r.cost - tot.coins) + ' more coins</small>') +
          '<button class="r-del" data-act="del-reward" data-id="' + r.id + '" aria-label="Remove reward">' + ic('x', 14) + '</button></article>';
      }).join('') + '<button class="reward add" data-act="add-reward"><span>' + ic('plus', 26) + '</span><b>Add your own reward</b></button></div>' +
      (st.redeemed.length ? '<h3 class="mini-h">Recently redeemed</h3><div class="redeemed">' + st.redeemed.slice(0, 5).map(function (r) { return '<div>' + ic('gift', 16) + '<b>' + esc(r.name) + '</b><span>' + fmt(D.ymd(new Date(r.ts)), { day: 'numeric', month: 'short' }) + '</span><em>−' + r.cost + '</em></div>'; }).join('') + '</div>' : '') +
      '<h2 class="serif-h sec">Badges <em>' + earned + ' / ' + badges.length + '</em></h2><div class="badges">' + sorted.map(function (b) {
        return '<article class="badge' + (b.unlocked ? ' on' : '') + '" style="--c:' + S.colorHex(b.color) + '"><span class="b-ico">' + ic(b.unlocked ? b.icon : 'lock', 24) + '</span><h4>' + b.name + '</h4><p>' + b.desc + '</p>' +
          (b.unlocked ? '<em>' + fmt(D.ymd(new Date(b.unlocked)), { day: 'numeric', month: 'short' }) + '</em>' : '<div class="bar"><i style="width:' + (b.cur / b.goal * 100) + '%"></i></div><small>' + Math.round(b.cur) + ' / ' + b.goal + '</small>') + '</article>';
      }).join('') + '</div></div>';
  }

  /* ---------- settings ---------- */
  function viewSettings() {
    const s = ST.get().settings, u = ST.get().user;
    const row = function (t, d, ctl) { return '<div class="set-row"><div><b>' + t + '</b><span>' + d + '</span></div>' + ctl + '</div>'; };
    const sw = function (k, on) { return '<button class="switch' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" data-act="set-toggle" data-k="' + k + '"><i></i></button>'; };
    return '<div class="view narrow">' + pageHead('Make it', 'yours', 'Profile, look and feel, reminders and your data.', '') +
      '<section class="card">' + cardHead('users', '#3b4bf0', 'Profile', 'Used in your greeting') + row('Your name', 'Shown on the home screen', '<input class="input short" type="text" value="' + esc(u.name) + '" data-input="name" maxlength="24" placeholder="Your name" aria-label="Your name">') + '</section>' +
      '<section class="card">' + cardHead('palette', '#ec4899', 'Appearance', 'Theme and accent colour') +
      row('Theme', 'Light, dark, or follow your device', '<div class="seg">' + ['light', 'dark', 'auto'].map(function (x) { return '<button class="' + (s.theme === x ? 'on' : '') + '" data-act="theme" data-v="' + x + '">' + x[0].toUpperCase() + x.slice(1) + '</button>'; }).join('') + '</div>') +
      row('Accent colour', 'Buttons, charts and highlights', '<div class="swatches">' + Object.keys(S.ACCENTS).map(function (k) { return '<button class="sw' + (s.accent === k ? ' on' : '') + '" style="background:linear-gradient(135deg,' + S.ACCENTS[k].a + ',' + S.ACCENTS[k].b + ')" data-act="accent" data-v="' + k + '" aria-label="' + S.ACCENTS[k].name + '">' + (s.accent === k ? ic('check', 14) : '') + '</button>'; }).join('') + '</div>') +
      row('Week starts on', 'Affects calendar and weekly charts', '<div class="seg">' + [[1, 'Monday'], [0, 'Sunday'], [6, 'Saturday']].map(function (x) { return '<button class="' + (s.weekStart === x[0] ? 'on' : '') + '" data-act="weekstart" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>') + '</section>' +
      '<section class="card">' + cardHead('sparkle', '#f0a30a', 'Feedback & reminders', 'Celebrations and nudges') +
      row('Sound effects', 'Soft chimes when you complete things', sw('sound', s.sound)) + row('Confetti', 'Celebrate wins with a burst', sw('confetti', s.confetti)) +
      row('Browser reminders', 'Notify at each habit\'s reminder time while this tab is open', sw('notify', s.notify)) + '</section>' +
      '<section class="card">' + cardHead('shield', '#10a56b', 'Your data', 'Stored only in this browser') +
      row('Export backup', 'Download everything as a JSON file', '<button class="btn btn-soft sm" data-act="export">' + ic('download', 15) + 'Export</button>') +
      row('Import backup', 'Restore from a Solstice JSON file', '<button class="btn btn-soft sm" data-act="import">' + ic('upload', 15) + 'Import</button><input type="file" id="import-file" accept="application/json,.json" hidden>') +
      (s.demo ? row('Sample data', 'You are viewing demo habits and history', '<button class="btn btn-soft sm" data-act="clear-demo">Start fresh</button>') : row('Sample data', 'Fill the app with 10 weeks of demo history', '<button class="btn btn-soft sm" data-act="demo">Load demo</button>')) +
      row('Reset everything', 'Delete all habits, history and rewards', '<button class="btn btn-danger sm" data-act="reset">' + ic('trash', 15) + 'Reset</button>') + '</section></div>';
  }

  /* ---------- habit detail drawer ---------- */
  function drawerHTML(id) {
    const h = ST.habit(id); if (!h) return '';
    const t = D.today(), c = hex(h), s = ST.streak(h), best = ST.bestStreak(h), r30 = ST.rate(h, D.addDays(t, -29), t), tot = ST.totalDone(h);
    const stt = ST.status(h, t), sch = ST.scheduled(h, t);
    const wd = [0, 1, 2, 3, 4, 5, 6].map(function (w) {
      let d = 0, n = 0;
      for (let i = 1; i <= 90; i++) { const day = D.addDays(t, -i); if (D.dow(day) !== w) continue; const x = ST.status(h, day); if (x === 'done') { d++; n++; } else if (x === 'missed') n++; }
      return { w: w, pct: n ? Math.round(d / n * 100) : null };
    });
    const hm = heatmap(function (d) { const x = ST.status(h, d); return x === 'done' ? 4 : x === 'missed' ? 1 : x === 'skipped' ? 2 : 0; }, 15, c);
    const hasToday = sch && stt !== 'future';
    return '<div class="drawer-in" style="--c:' + c + '"><div class="dr-head"><span class="hc-ico lg">' + ic(h.icon, 28) + '</span><div><h2 class="serif-h">' + esc(h.name) + '</h2><p>' + esc(h.category) + ' · ' + scheduleText(h) + ' · ' + TODS.find(function (x) { return x.id === h.time; }).label + (h.archived ? ' · Archived' : '') + '</p></div><button class="icon-btn" data-act="close" aria-label="Close">' + ic('x', 18) + '</button></div>' +
      (h.note ? '<p class="dr-note">' + esc(h.note) + '</p>' : '') +
      '<div class="dr-stats"><div><b>' + s + '</b><span>Current streak</span></div><div><b>' + best + '</b><span>Best streak</span></div><div><b>' + (r30.pct == null ? '–' : r30.pct + '%') + '</b><span>Last 30 days</span></div><div><b>' + tot + '</b><span>Total done</span></div></div>' +
      (hasToday && !h.archived ? '<div class="dr-today"><div class="lbl">Today</div>' + habitCard(h, t, { compact: true }) + '<div class="dr-skip"><button class="btn btn-ghost sm" data-act="skip" data-id="' + h.id + '" data-date="' + t + '">' + ic('pause', 14) + (stt === 'skipped' ? 'Undo rest day' : 'Take a rest day') + '</button><span>Rest days keep your streak safe.</span></div></div>' : '') +
      '<div class="lbl">Last 15 weeks</div>' + hm +
      '<div class="lbl">Weekday pattern</div><div class="wcols stat-w">' + wd.map(function (x) { return '<div class="wcol"><div class="wtrack"><i style="height:' + (x.pct || 0) + '%"></i></div><span>' + DN[x.w] + '</span><b>' + (x.pct == null ? '–' : x.pct + '%') + '</b></div>'; }).join('') + '</div>' +
      (h.reminder ? '<div class="dr-meta">' + ic('bell', 16) + 'Reminder at ' + h.reminder + '</div>' : '') +
      '<div class="dr-actions"><button class="btn btn-primary" data-act="edit-habit" data-id="' + h.id + '">' + ic('edit', 15) + 'Edit</button><button class="btn btn-soft" data-act="' + (h.archived ? 'unarchive' : 'archive') + '" data-id="' + h.id + '">' + (h.archived ? 'Restore' : 'Archive') + '</button><button class="btn btn-danger" data-act="delete-habit" data-id="' + h.id + '">' + ic('trash', 15) + 'Delete</button></div></div>';
  }

  S.views = { heatmap: heatmap, pctLevel: pctLevel, cardHead: cardHead, pageHead: pageHead, weekStartOf: weekStartOf, tplCard: tplCard, ui: ui, esc: esc, TODS: TODS, MOODS: MOODS, MOOD_COLORS: MOOD_COLORS, LET: LET, DN: DN, fmt: fmt, hex: hex, plural: plural, weekOrder: weekOrder, scheduleText: scheduleText, habitCard: habitCard, todNow: todNow,
    today: viewToday, calendar: viewCalendar, habits: viewHabits, ideas: viewIdeas, rewards: viewRewards, settings: viewSettings, drawerHTML: drawerHTML };
})(window.SOL);
