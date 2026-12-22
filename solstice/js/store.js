/* Solstice — data, persistence, streaks, XP, badges, rewards */
window.SOL = window.SOL || {};
(function (S) {
  'use strict';

  /* ---------- date helpers ---------- */
  const pad = function (n) { return String(n).padStart(2, '0'); };
  const ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const parse = function (s) { return new Date(s + 'T12:00:00'); };
  const addDays = function (s, n) { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
  const today = function () { return ymd(new Date()); };
  const dow = function (s) { return parse(s).getDay(); };
  const diffDays = function (a, b) { return Math.round((parse(b) - parse(a)) / 864e5); };
  const uid = function () { return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4); };
  S.d = { ymd: ymd, parse: parse, addDays: addDays, today: today, dow: dow, diffDays: diffDays, uid: uid, pad: pad };

  const BASE_KEY = 'solstice.habits.v1', IDX_KEY = 'solstice.profiles.v1';
  const keyFor = function (id) { return id === 'main' ? BASE_KEY : BASE_KEY + '.' + id; };
  let idx = (function () {
    try { const o = JSON.parse(localStorage.getItem(IDX_KEY)); if (o && Array.isArray(o.ids) && o.ids.length) return o; } catch (e) { /* ignore */ }
    return { active: 'main', ids: ['main'] };
  })();
  function saveIdx() { try { localStorage.setItem(IDX_KEY, JSON.stringify(idx)); } catch (e) { /* ignore */ } }
  const MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365];
  const TITLES = ['Seedling', 'Sprout', 'Sapling', 'Bloom', 'Trailblazer', 'Achiever', 'Champion', 'Master', 'Legend', 'Mythic'];
  S.MILESTONES = MILESTONES;

  function defaultRewards() {
    return [
      { id: uid(), name: 'Favourite coffee out', cost: 120, icon: 'coffee' },
      { id: uid(), name: 'Guilt-free movie night', cost: 300, icon: 'star' },
      { id: uid(), name: 'Buy a new book', cost: 500, icon: 'book' },
      { id: uid(), name: 'A full lazy day', cost: 900, icon: 'sun' }
    ];
  }

  function blank() {
    return {
      v: 1, onboarded: false,
      user: { name: '', bio: '', color: 'indigo', icon: '', photo: '', goal: '', joined: today() },
      settings: { theme: 'auto', accent: 'indigo', sound: true, confetti: true, weekStart: 1, notify: false, demo: false, bookGoal: 12 },
      habits: [], logs: {}, skips: {}, moods: {}, notes: [],
      rewards: defaultRewards(), redeemed: [], badges: {}, celebrated: {},
      legacy: { done: 0 },
      books: [], readLog: {}
    };
  }

  let st = load();
  let cache = new Map();

  function load() {
    try {
      const raw = localStorage.getItem(keyFor(idx.active));
      if (raw) {
        const o = JSON.parse(raw), b = blank();
        const merged = Object.assign(b, o);
        merged.settings = Object.assign(b.settings, o.settings || {});
        merged.user = Object.assign(b.user, o.user || {});
        merged.legacy = Object.assign(b.legacy, o.legacy || {});
        return merged;
      }
    } catch (e) { /* ignore */ }
    return blank();
  }
  function save() {
    cache = new Map();
    try { localStorage.setItem(keyFor(idx.active), JSON.stringify(st)); } catch (e) { /* storage may be unavailable */ }
  }
  function memo(key, fn) {
    const k = key + '|' + today();
    if (cache.has(k)) return cache.get(k);
    const v = fn();
    cache.set(k, v);
    return v;
  }

  /* ---------- basic queries ---------- */
  const get = function () { return st; };
  const active = function () { return st.habits.filter(function (h) { return !h.archived; }); };
  const habit = function (id) { return st.habits.find(function (h) { return h.id === id; }); };
  const val = function (h, d) { return (st.logs[d] && st.logs[d][h.id]) || 0; };
  const scheduled = function (h, d) { return d >= h.createdAt && h.days.indexOf(dow(d)) > -1; };

  function status(h, d) {
    const t = today();
    if (d > t) return 'future';
    if (!scheduled(h, d)) return 'off';
    if (val(h, d) >= h.target) return 'done';
    if (st.skips[d] && st.skips[d][h.id]) return 'skipped';
    return d === t ? 'pending' : 'missed';
  }
  const habitsFor = function (d) {
    return active().filter(function (h) { return scheduled(h, d); });
  };

  function dayInfo(d) {
    let done = 0, total = 0;
    active().forEach(function (h) {
      const s = status(h, d);
      if (s === 'done') { done++; total++; }
      else if (s === 'missed' || s === 'pending') total++;
    });
    return { done: done, total: total, pct: total ? Math.round(done / total * 100) : null };
  }

  function streak(h) {
    return memo('s' + h.id, function () {
      let d = today(), s = 0;
      for (let i = 0; i < 1500; i++) {
        if (d < h.createdAt) break;
        const x = status(h, d);
        if (x === 'done') s++;
        else if (x === 'missed') break;
        d = addDays(d, -1);
      }
      return s;
    });
  }
  function bestStreak(h) {
    return memo('b' + h.id, function () {
      let d = h.createdAt, best = 0, run = 0;
      const t = today();
      while (d <= t) {
        const x = status(h, d);
        if (x === 'done') { run++; if (run > best) best = run; }
        else if (x === 'missed') run = 0;
        d = addDays(d, 1);
      }
      return best;
    });
  }
  function rate(h, from, to) {
    let done = 0, total = 0, d = from < h.createdAt ? h.createdAt : from;
    const t = today();
    if (to > t) to = t;
    while (d <= to) {
      const x = status(h, d);
      if (x === 'done') { done++; total++; }
      else if (x === 'missed') total++;
      d = addDays(d, 1);
    }
    return { done: done, total: total, pct: total ? Math.round(done / total * 100) : null };
  }
  function totalDone(h) {
    let n = 0;
    for (const d in st.logs) if (st.logs[d][h.id] >= h.target) n++;
    return n;
  }
  function series(from, to) {
    const out = [];
    let d = from;
    while (d <= to) { const i = dayInfo(d); out.push({ d: d, pct: i.pct, done: i.done, total: i.total }); d = addDays(d, 1); }
    return out;
  }
  function rangeRate(from, to) {
    let done = 0, total = 0;
    series(from, to).forEach(function (x) { if (x.d <= today()) { done += x.done; total += x.total; } });
    return { done: done, total: total, pct: total ? Math.round(done / total * 100) : null };
  }
  function weekdayRates(days) {
    const t = today(), res = [];
    for (let w = 0; w < 7; w++) res.push({ dow: w, done: 0, total: 0, n: 0 });
    for (let i = 1; i <= days; i++) {
      const d = addDays(t, -i), info = dayInfo(d);
      if (info.total) { const r = res[dow(d)]; r.done += info.done; r.total += info.total; r.n++; }
    }
    res.forEach(function (r) { r.pct = r.total ? Math.round(r.done / r.total * 100) : null; });
    return res;
  }
  function todRates(days) {
    const t = today(), out = {};
    ['morning', 'afternoon', 'evening', 'anytime'].forEach(function (k) { out[k] = { done: 0, total: 0 }; });
    active().forEach(function (h) {
      const r = rate(h, addDays(t, -days), addDays(t, -1));
      out[h.time].done += r.done; out[h.time].total += r.total;
    });
    Object.keys(out).forEach(function (k) { out[k].pct = out[k].total ? Math.round(out[k].done / out[k].total * 100) : null; });
    return out;
  }
  function firstDate() {
    let f = null;
    st.habits.forEach(function (h) { if (!f || h.createdAt < f) f = h.createdAt; });
    return f;
  }

  /* ---------- totals, XP, level ---------- */
  function levelFromXp(xp) {
    const lvl = Math.floor(Math.sqrt(xp / 60)) + 1;
    const cur = 60 * Math.pow(lvl - 1, 2), next = 60 * Math.pow(lvl, 2);
    return { level: lvl, title: TITLES[Math.min(lvl - 1, TITLES.length - 1)], cur: cur, next: next, into: xp - cur, span: next - cur, pct: Math.round((xp - cur) / (next - cur) * 100) };
  }
  function totals() {
    return memo('tot', function () {
      const byId = {};
      st.habits.forEach(function (h) { byId[h.id] = h; });
      let done = st.legacy.done || 0;
      for (const d in st.logs) for (const id in st.logs[d]) {
        const h = byId[id];
        if (h && st.logs[d][id] >= h.target) done++;
      }
      let perfectDays = 0, run = 0, bestRun = 0, historyDays = 0;
      const f = firstDate(), t = today();
      if (f) {
        let d = f;
        while (d <= t) {
          const i = dayInfo(d);
          if (i.total) {
            historyDays++;
            if (i.done === i.total) { perfectDays++; run++; if (run > bestRun) bestRun = run; }
            else if (d !== t) run = 0;
          }
          d = addDays(d, 1);
        }
      }
      let bestS = 0;
      active().forEach(function (h) { bestS = Math.max(bestS, bestStreak(h)); });
      const nb = Object.keys(st.badges).length;
      const spent = st.redeemed.reduce(function (a, r) { return a + r.cost; }, 0);
      const fin = st.books.filter(function (b) { return b.status === 'finished'; }).length;
      let pagesRead = 0; st.books.forEach(function (b) { pagesRead += Math.round((b.pages || 0) * (b.pct || 0) / 100); });
      const xp = done * 10 + perfectDays * 25 + nb * 30 + fin * 50;
      const coinsEarned = done * 2 + perfectDays * 10 + nb * 25 + fin * 20;
      const lv = levelFromXp(xp);
      const r30 = rangeRate(addDays(t, -29), t);
      return {
        done: done, perfectDays: perfectDays, perfectRun: bestRun, historyDays: historyDays, bestStreak: bestS,
        badges: nb, xp: xp, coinsEarned: coinsEarned, spent: spent, coins: coinsEarned - spent,
        level: lv.level, lv: lv, rate30: r30.pct, habits: active().length,
        moods: Object.keys(st.moods).length, notes: st.notes.length, redeemed: st.redeemed.length, booksDone: fin, pagesRead: pagesRead, library: st.books.length
      };
    });
  }
  function currentBest() {
    let best = null;
    active().forEach(function (h) {
      const s = streak(h);
      if (s > 0 && (!best || s > best.s)) best = { h: h, s: s };
    });
    return best;
  }

  /* ---------- badges ---------- */
  const BADGES = [
    { id: 'first', name: 'First step', desc: 'Complete your first habit', icon: 'sparkle', color: 'blue', p: function (t) { return [t.done, 1]; } },
    { id: 'ten', name: 'Warming up', desc: 'Reach 10 check-ins', icon: 'zap', color: 'amber', p: function (t) { return [t.done, 10]; } },
    { id: 'c100', name: 'Centurion', desc: 'Reach 100 check-ins', icon: 'award', color: 'violet', p: function (t) { return [t.done, 100]; } },
    { id: 'c500', name: 'Unstoppable', desc: 'Reach 500 check-ins', icon: 'trophy', color: 'rose', p: function (t) { return [t.done, 500]; } },
    { id: 's3', name: 'On a roll', desc: 'Hit a 3-day streak', icon: 'flame', color: 'orange', p: function (t) { return [t.bestStreak, 3]; } },
    { id: 's7', name: 'Week warrior', desc: 'Hit a 7-day streak', icon: 'flame', color: 'orange', p: function (t) { return [t.bestStreak, 7]; } },
    { id: 's21', name: 'Habit formed', desc: 'Hit a 21-day streak', icon: 'leaf', color: 'green', p: function (t) { return [t.bestStreak, 21]; } },
    { id: 's30', name: 'Monthly master', desc: 'Hit a 30-day streak', icon: 'mountain', color: 'teal', p: function (t) { return [t.bestStreak, 30]; } },
    { id: 's100', name: 'Century streak', desc: 'Hit a 100-day streak', icon: 'trophy', color: 'amber', p: function (t) { return [t.bestStreak, 100]; } },
    { id: 'perfect', name: 'Perfect day', desc: 'Finish every habit in a day', icon: 'sun', color: 'amber', p: function (t) { return [t.perfectDays, 1]; } },
    { id: 'perfect7', name: 'Flawless week', desc: '7 perfect days in a row', icon: 'star', color: 'pink', p: function (t) { return [t.perfectRun, 7]; } },
    { id: 'collector', name: 'Collector', desc: 'Track 5 habits at once', icon: 'grid', color: 'indigo', p: function (t) { return [t.habits, 5]; } },
    { id: 'mood7', name: 'Self-aware', desc: 'Log your mood 7 times', icon: 'smile', color: 'pink', p: function (t) { return [t.moods, 7]; } },
    { id: 'notes5', name: 'Reflective', desc: 'Write 5 day notes', icon: 'pen', color: 'slate', p: function (t) { return [t.notes, 5]; } },
    { id: 'lvl5', name: 'Trailblazer', desc: 'Reach level 5', icon: 'mountain', color: 'violet', p: function (t) { return [t.level, 5]; } },
    { id: 'lvl10', name: 'Mythic', desc: 'Reach level 10', icon: 'award', color: 'rose', p: function (t) { return [t.level, 10]; } },
    { id: 'treat', name: 'Treat yourself', desc: 'Redeem your first reward', icon: 'gift', color: 'pink', p: function (t) { return [t.redeemed, 1]; } },
    { id: 'king', name: 'Consistency king', desc: '80%+ over 30 days (14+ days of history)', icon: 'shield', color: 'green', p: function (t) { return [t.historyDays >= 14 ? (t.rate30 || 0) : 0, 80]; } }
    ,
    { id: 'bookworm', name: 'Bookworm', desc: 'Finish your first book', icon: 'book', color: 'violet', p: function (t) { return [t.booksDone, 1]; } },
    { id: 'reader5', name: 'Page turner', desc: 'Finish 5 books', icon: 'book', color: 'blue', p: function (t) { return [t.booksDone, 5]; } },
    { id: 'pages1k', name: 'Thousand pages', desc: 'Read 1,000 pages', icon: 'bulb', color: 'amber', p: function (t) { return [t.pagesRead, 1000]; } },
    { id: 'shelf10', name: 'Home library', desc: 'Add 10 books to your library', icon: 'grid', color: 'teal', p: function (t) { return [t.library, 10]; } }
  ];
  function badgeList() {
    const t = totals();
    return BADGES.map(function (b) {
      const p = b.p(t);
      return Object.assign({}, b, { unlocked: st.badges[b.id] || null, cur: Math.min(p[0], p[1]), goal: p[1], ok: p[0] >= p[1] });
    });
  }
  function checkBadges(silent) {
    const fresh = [];
    let again = true, guard = 0;
    while (again && guard++ < 4) {
      again = false;
      badgeList().forEach(function (b) {
        if (!b.unlocked && b.ok) {
          st.badges[b.id] = Date.now();
          fresh.push(b);
          again = true;
          cache = new Map();
        }
      });
    }
    if (fresh.length) save();
    return silent ? [] : fresh;
  }

  /* ---------- mutations ---------- */
  function addHabit(data) {
    const h = Object.assign({
      id: uid(), name: '', icon: 'star', color: 'blue', type: 'check', target: 1, unit: '', step: 1,
      days: [0, 1, 2, 3, 4, 5, 6], time: 'anytime', category: 'Health', note: '', reminder: '',
      createdAt: today(), archived: false
    }, data);
    st.habits.push(h); save(); return h;
  }
  function updateHabit(id, patch) {
    const h = habit(id); if (!h) return;
    Object.assign(h, patch); save(); return h;
  }
  function deleteHabit(id) {
    const h = habit(id); if (!h) return;
    st.legacy.done += totalDone(h);
    for (const d in st.logs) {
      delete st.logs[d][id];
      if (!Object.keys(st.logs[d]).length) delete st.logs[d];
    }
    for (const d in st.skips) delete st.skips[d][id];
    st.habits = st.habits.filter(function (x) { return x.id !== id; });
    save();
  }
  function setValue(id, d, v) {
    const h = habit(id); if (!h) return;
    v = Math.max(0, Math.min(Math.round(v), h.type === 'check' ? 1 : h.target * 3));
    if (h.type === 'check') v = v ? h.target : 0;
    if (!st.logs[d]) st.logs[d] = {};
    if (v <= 0) delete st.logs[d][id]; else { st.logs[d][id] = v; if (st.skips[d]) delete st.skips[d][id]; }
    if (!Object.keys(st.logs[d]).length) delete st.logs[d];
    save();
  }
  function toggleSkip(id, d) {
    if (!st.skips[d]) st.skips[d] = {};
    if (st.skips[d][id]) delete st.skips[d][id]; else { st.skips[d][id] = 1; if (st.logs[d]) { delete st.logs[d][id]; if (!Object.keys(st.logs[d]).length) delete st.logs[d]; } }
    save();
  }
  function setMood(d, v) { st.moods[d] = { v: v }; save(); }
  function addNote(text) {
    st.notes.unshift({ id: uid(), ts: Date.now(), date: today(), text: text }); save();
  }
  function deleteNote(id) { st.notes = st.notes.filter(function (n) { return n.id !== id; }); save(); }
  function addReward(r) { const x = Object.assign({ id: uid(), icon: 'gift' }, r); st.rewards.push(x); save(); return x; }
  function deleteReward(id) { st.rewards = st.rewards.filter(function (r) { return r.id !== id; }); save(); }
  function redeem(id) {
    const r = st.rewards.find(function (x) { return x.id === id; });
    if (!r || totals().coins < r.cost) return false;
    st.redeemed.unshift({ id: uid(), rewardId: r.id, name: r.name, cost: r.cost, icon: r.icon, ts: Date.now() });
    save(); return true;
  }
  /* ---------- library ---------- */
  const book = function (id) { return st.books.find(function (b) { return b.id === id; }); };
  function addBook(data) {
    const b = Object.assign({ id: uid(), title: '', author: '', pages: 300, pct: 0, status: 'want', rating: 0, genre: 'Fiction', color: 'indigo', pattern: 'plain', coverUrl: '', coverImg: '', notes: [], added: Date.now(), started: '', finished: '' }, data);
    b.pct = Math.max(0, Math.min(100, +b.pct || 0));
    if (b.status === 'finished') { b.pct = 100; b.finished = b.finished || today(); b.started = b.started || today(); }
    else if (b.pct >= 100) { b.status = 'finished'; b.finished = today(); b.started = b.started || today(); }
    else if (b.status === 'reading' || b.pct > 0) { if (b.status === 'want') b.status = 'reading'; b.started = b.started || today(); }
    st.books.push(b); save(); return b;
  }
  function updateBook(id, patch) { const b = book(id); if (!b) return; Object.assign(b, patch); save(); return b; }
  function deleteBook(id) { st.books = st.books.filter(function (b) { return b.id !== id; }); save(); }
  function setBookProgress(id, pct) {
    const b = book(id); if (!b) return {};
    pct = Math.max(0, Math.min(100, Math.round(pct * 10) / 10));
    const old = b.pct || 0, was = b.status === 'finished', t = today(), dp = (pct - old) / 100 * (b.pages || 0);
    if (dp) { const v = Math.max(0, Math.round((st.readLog[t] || 0) + dp)); if (v) st.readLog[t] = v; else delete st.readLog[t]; }
    b.pct = pct;
    if (pct >= 100) { b.status = 'finished'; b.finished = b.finished || t; b.started = b.started || t; }
    else {
      if (was) { b.status = 'reading'; b.finished = ''; }
      if (pct > 0 && (b.status === 'want' || b.status === 'paused')) { b.status = 'reading'; b.started = b.started || t; }
    }
    save(); return { finishedNow: pct >= 100 && !was };
  }
  function setBookStatus(id, status) {
    const b = book(id); if (!b) return {};
    if (status === 'finished') return setBookProgress(id, 100);
    if (b.status === 'finished') { b.pct = Math.min(b.pct, 99); b.finished = ''; }
    b.status = status;
    if (status === 'reading') b.started = b.started || today();
    save(); return {};
  }
  function addBookNote(id, text, kind) { const b = book(id); if (!b) return; b.notes.unshift({ id: uid(), ts: Date.now(), text: text, kind: kind || 'note' }); save(); }
  function deleteBookNote(id, nid) { const b = book(id); if (!b) return; b.notes = b.notes.filter(function (n) { return n.id !== nid; }); save(); }
  function libStats() {
    return memo('lib', function () {
      const t = today(), y = t.slice(0, 4), fin = st.books.filter(function (b) { return b.status === 'finished'; });
      const thisYear = fin.filter(function (b) { return (b.finished || '').slice(0, 4) === y; }).length;
      const rated = fin.filter(function (b) { return b.rating > 0; });
      const avg = rated.length ? rated.reduce(function (a, b) { return a + b.rating; }, 0) / rated.length : 0;
      let s = 0, d = t; if (!st.readLog[d]) d = addDays(d, -1);
      while (st.readLog[d] > 0 && s < 2000) { s++; d = addDays(d, -1); }
      const last14 = []; let sum14 = 0, week = 0;
      for (let i = 13; i >= 0; i--) { const dd = addDays(t, -i), v = st.readLog[dd] || 0; last14.push({ d: dd, pages: v }); sum14 += v; if (i < 7) week += v; }
      const genres = {}; st.books.forEach(function (b) { genres[b.genre] = (genres[b.genre] || 0) + 1; });
      return { finished: fin.length, thisYear: thisYear, goal: st.settings.bookGoal || 12, avg: avg, streak: s, last14: last14, perDay: sum14 / 14, week: week, genres: genres, pages: totals().pagesRead };
    });
  }

  /* ---------- profiles ---------- */
  function profiles() {
    return idx.ids.map(function (id) {
      let u = {}, n = 0;
      if (id === idx.active) { u = st.user; n = active().length; }
      else {
        try { const o = JSON.parse(localStorage.getItem(keyFor(id)) || 'null'); if (o) { u = o.user || {}; n = (o.habits || []).filter(function (h) { return !h.archived; }).length; } } catch (e) { /* ignore */ }
      }
      return { id: id, active: id === idx.active, user: Object.assign({ name: '', color: 'indigo', icon: '', photo: '' }, u), habits: n };
    });
  }
  function switchProfile(id) {
    if (idx.ids.indexOf(id) < 0 || id === idx.active) return;
    save(); idx.active = id; saveIdx(); st = load(); cache = new Map();
  }
  function createProfile() {
    save();
    const id = 'p' + uid();
    idx.ids.push(id); idx.active = id; saveIdx();
    st = blank(); save(); return id;
  }
  function deleteProfile(id) {
    if (idx.ids.length < 2 || idx.ids.indexOf(id) < 0) return false;
    if (id === idx.active) switchProfile(idx.ids.filter(function (x) { return x !== id; })[0]);
    try { localStorage.removeItem(keyFor(id)); } catch (e) { /* ignore */ }
    idx.ids = idx.ids.filter(function (x) { return x !== id; }); saveIdx();
    return true;
  }
  function setProfile(patch) { Object.assign(st.user, patch); save(); }
  function addHabits(list) { return list.map(function (p) { return addHabit(Object.assign({}, p)); }); }

  function setSetting(k, v) { st.settings[k] = v; save(); }
  function setName(n) { st.user.name = n; save(); }
  function setOnboarded() { st.onboarded = true; save(); }
  function markCelebrated(k) { st.celebrated[k] = 1; save(); }

  /* ---------- data in / out ---------- */
  function exportJSON() { return JSON.stringify(st, null, 2); }
  function importJSON(text) {
    const o = JSON.parse(text);
    if (!o || !Array.isArray(o.habits) || typeof o.logs !== 'object') throw new Error('Not a Solstice backup');
    const b = blank();
    st = Object.assign(b, o);
    st.settings = Object.assign(blank().settings, o.settings || {});
    st.onboarded = true;
    save();
  }
  function reset() {
    const keep = { theme: st.settings.theme, accent: st.settings.accent }, u = st.user;
    st = blank(); st.user = u;
    Object.assign(st.settings, keep);
    save();
  }
  function clearDemo() {
    const u = st.user, s = st.settings;
    st = blank(); st.user = u; st.settings = Object.assign(st.settings, s, { demo: false }); st.onboarded = true;
    save();
  }

  /* ---------- demo data ---------- */
  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function seedDemo() {
    const u0 = st.user, settings = st.settings;
    st = blank(); st.user = u0; st.settings = Object.assign(st.settings, settings, { demo: true }); st.onboarded = true; cache = new Map();
    const r = rng(11), t = today(), DAYS = 70, start = addDays(t, -(DAYS - 1));
    const all = [0, 1, 2, 3, 4, 5, 6];
    const defs = [
      { name: 'Drink water', icon: 'drop', color: 'blue', type: 'count', target: 8, unit: 'glasses', step: 1, time: 'anytime', category: 'Health', base: 0.82, pen: {}, days: all, note: 'Hydration lifts energy, focus and mood.' },
      { name: 'Move', icon: 'activity', color: 'green', type: 'count', target: 30, unit: 'min', step: 10, time: 'morning', category: 'Health', base: 0.68, pen: { 0: 0.2, 6: 0.15 }, days: [1, 2, 3, 4, 5, 6, 0], note: 'Thirty minutes, any way you like.' },
      { name: 'Read', icon: 'book', color: 'violet', type: 'count', target: 20, unit: 'pages', step: 5, time: 'evening', category: 'Learning', base: 0.66, pen: { 5: 0.38 }, days: all, note: 'Twenty pages a day is roughly 30 books a year.' },
      { name: 'Meditate', icon: 'leaf', color: 'teal', type: 'count', target: 10, unit: 'min', step: 5, time: 'morning', category: 'Mind', base: 0.88, pen: {}, days: all, reminder: '07:30', note: 'Stillness trains attention like a muscle.' },
      { name: 'Journal', icon: 'pen', color: 'amber', type: 'check', target: 1, unit: '', step: 1, time: 'evening', category: 'Mind', base: 0.5, pen: { 6: 0.1 }, days: all, note: 'Three lines a night is enough.' },
      { name: 'Sleep before 11', icon: 'bed', color: 'slate', type: 'check', target: 1, unit: '', step: 1, time: 'evening', category: 'Health', base: 0.58, pen: { 5: 0.25, 6: 0.25 }, days: all, note: 'A steady bedtime fixes more than any supplement.' },
      { name: 'Plan your day', icon: 'target', color: 'indigo', type: 'check', target: 1, unit: '', step: 1, time: 'morning', category: 'Productivity', base: 0.74, pen: { 0: 0.3, 6: 0.2 }, days: all, note: 'Pick your top three before the world picks for you.' },
      { name: 'Stretch', icon: 'wind', color: 'orange', type: 'count', target: 10, unit: 'min', step: 5, time: 'evening', category: 'Health', base: 0.52, pen: { 2: 0.15 }, days: all, note: 'Ten minutes keeps your back and hips happy.' },
      { name: 'Gratitude', icon: 'heart', color: 'pink', type: 'check', target: 1, unit: '', step: 1, time: 'evening', category: 'Mind', base: 0.64, pen: { 4: 0.12 }, days: all, note: 'Name one good thing. It rewires what you notice.' }
    ];
    defs.forEach(function (def) {
      const h = addHabit({ name: def.name, icon: def.icon, color: def.color, type: def.type, target: def.target, unit: def.unit, step: def.step, days: def.days, time: def.time, category: def.category, note: def.note, reminder: def.reminder || '', createdAt: start });
      for (let i = 0; i < DAYS; i++) {
        const d = addDays(start, i), w = dow(d);
        if (d === t || h.days.indexOf(w) < 0) continue;
        const p = def.base + (i / DAYS) * 0.14 - (def.pen[w] || 0);
        const x = r();
        if (x < p) st.logs[d] = Object.assign(st.logs[d] || {}, (function () { const o = {}; o[h.id] = h.target; return o; })());
        else if (h.type === 'count' && x < p + 0.12) {
          const v = Math.max(h.step, Math.round(h.target * (0.3 + r() * 0.5) / h.step) * h.step);
          if (v < h.target) { st.logs[d] = Object.assign(st.logs[d] || {}, (function () { const o = {}; o[h.id] = v; return o; })()); }
        }
      }
      def._h = h;
    });
    // today: a believable half-finished morning
    const w = defs[0]._h, m = defs[3]._h;
    st.logs[t] = {}; st.logs[t][w.id] = 3; st.logs[t][m.id] = m.target;
    // moods
    for (let i = 1; i <= 45; i++) {
      const d = addDays(t, -i), info = dayInfo(d);
      if (info.pct == null) continue;
      const v = Math.max(1, Math.min(5, Math.round(1.7 + info.pct / 100 * 2.5 + (r() - 0.5) * 1.3)));
      st.moods[d] = { v: v };
    }
    const at = function (h, m2) { const x = new Date(); x.setHours(h, m2, 0, 0); return x.getTime(); };
    st.notes = [
      { id: uid(), ts: at(9, 5), date: t, text: 'Chapter 3 ends at the harbour. Keep it short.' },
      { id: uid(), ts: at(8, 40), date: t, text: 'Try reading right after dinner tonight.' },
      { id: uid(), ts: at(8, 12), date: t, text: 'Ten calm minutes first thing made the morning easy.' }
    ];
    // silently mark history as celebrated & unlock earned badges
    active().forEach(function (h) {
      MILESTONES.forEach(function (m2) { if (m2 <= bestStreak(h)) st.celebrated[h.id + ':' + m2] = 1; });
    });
    for (let i = 1; i < DAYS; i++) {
      const d = addDays(t, -i), inf = dayInfo(d);
      if (inf.total && inf.done === inf.total) st.celebrated['day:' + d] = 1;
    }
    const bk = function (title, author, pages, pct, status, rating, genre, color, pattern, fin, start) {
      return { id: uid(), title: title, author: author, pages: pages, pct: pct, status: status, rating: rating, genre: genre, color: color, pattern: pattern, coverUrl: '', coverImg: '', added: Date.now(), finished: fin ? addDays(t, -fin) : '', started: start ? addDays(t, -start) : '', notes: [] };
    };
    st.books = [
      bk('Atomic Habits', 'James Clear', 320, 62, 'reading', 0, 'Self-growth', 'indigo', 'stripes', 0, 24),
      bk('Sapiens', 'Yuval Noah Harari', 443, 28, 'reading', 0, 'History', 'amber', 'waves', 0, 12),
      bk('Dune', 'Frank Herbert', 688, 12, 'reading', 0, 'Fiction', 'orange', 'rays', 0, 5),
      bk('Deep Work', 'Cal Newport', 296, 100, 'finished', 4, 'Productivity', 'teal', 'plain', 18, 40),
      bk('The Alchemist', 'Paulo Coelho', 208, 100, 'finished', 5, 'Fiction', 'crimson', 'dots', 33, 45),
      bk('Man\'s Search for Meaning', 'Viktor E. Frankl', 165, 100, 'finished', 5, 'Philosophy', 'slate', 'plain', 47, 52),
      bk('The Psychology of Money', 'Morgan Housel', 256, 100, 'finished', 4, 'Finance', 'green', 'stripes', 58, 64),
      bk('Thinking, Fast and Slow', 'Daniel Kahneman', 499, 0, 'want', 0, 'Psychology', 'violet', 'dots', 0, 0),
      bk('Ikigai', 'Héctor García', 208, 0, 'want', 0, 'Self-growth', 'rose', 'waves', 0, 0),
      bk('Meditations', 'Marcus Aurelius', 254, 0, 'want', 0, 'Philosophy', 'blue', 'plain', 0, 0)
    ];
    st.books[0].notes = [{ id: uid(), ts: Date.now() - 864e5, kind: 'quote', text: 'You do not rise to the level of your goals. You fall to the level of your systems.' }];
    st.readLog = {};
    for (let i = 0; i < 40; i++) { if (r() < 0.82) st.readLog[addDays(t, -i)] = 8 + Math.floor(r() * 38); }
    st.readLog[t] = 14;
    save();
    checkBadges(true);
    save();
  }

  S.store = {
    get: get, active: active, habit: habit, val: val, scheduled: scheduled, status: status, habitsFor: habitsFor,
    dayInfo: dayInfo, streak: streak, bestStreak: bestStreak, rate: rate, totalDone: totalDone, series: series,
    rangeRate: rangeRate, weekdayRates: weekdayRates, todRates: todRates, firstDate: firstDate,
    totals: totals, levelFromXp: levelFromXp, currentBest: currentBest, badgeList: badgeList, checkBadges: checkBadges,
    addHabit: addHabit, updateHabit: updateHabit, deleteHabit: deleteHabit, setValue: setValue, toggleSkip: toggleSkip,
    setMood: setMood, addNote: addNote, deleteNote: deleteNote, addReward: addReward, deleteReward: deleteReward,
    book: book, addBook: addBook, updateBook: updateBook, deleteBook: deleteBook, setBookProgress: setBookProgress, setBookStatus: setBookStatus, addBookNote: addBookNote, deleteBookNote: deleteBookNote, libStats: libStats,
    redeem: redeem, profiles: profiles, switchProfile: switchProfile, createProfile: createProfile, deleteProfile: deleteProfile, setProfile: setProfile, addHabits: addHabits, activeId: function () { return idx.active; }, setSetting: setSetting, setName: setName, setOnboarded: setOnboarded, markCelebrated: markCelebrated,
    exportJSON: exportJSON, importJSON: importJSON, reset: reset, clearDemo: clearDemo, seedDemo: seedDemo, save: save
  };
})(window.SOL);
