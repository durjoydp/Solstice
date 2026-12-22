/* Solstice — app controller */
(function (S) {
  'use strict';
  const D = S.d, ST = S.store, V = S.views, ui = V.ui, ic = S.icon, C = S.charts, FX = S.fx, esc = V.esc;
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  const NAV = [['today', 'home', 'Today'], ['calendar', 'calendar', 'Calendar', 'rn-x'], ['library', 'book', 'Library', 'rn-gap'], ['habits', 'grid', 'Habits'], ['stats', 'chart', 'Statistics'], ['ideas', 'bulb', 'Suggestions', 'rn-x'], ['rewards', 'gift', 'Rewards', 'rn-x']];
  const PRAISE = ['Beautifully done.', 'That is how it is done.', 'Consistency looks good on you.', 'One more brick in the wall.', 'Keep that energy.', 'Small steps, big change.'];
  const rand = function (a) { return a[Math.floor(Math.random() * a.length)]; };

  /* ---------- theme ---------- */
  const mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function applyTheme() {
    const s = ST.get().settings, dark = s.theme === 'dark' || (s.theme === 'auto' && mq && mq.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const a = S.ACCENTS[s.accent] || S.ACCENTS.indigo, r = document.documentElement.style;
    r.setProperty('--accent', a.a); r.setProperty('--accent-2', a.b);
    FX.sound = s.sound; FX.confetti = s.confetti;
  }
  if (mq && mq.addEventListener) mq.addEventListener('change', applyTheme);

  /* ---------- rail / render ---------- */
  function renderRail() {
    const tot = ST.totals();
    $('#rail').innerHTML =
      '<div class="rail-top"><a class="logo" href="#today" aria-label="Solstice home"><svg viewBox="0 0 32 32"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd35a"/><stop offset="1" stop-color="#f97316"/></linearGradient></defs><circle cx="16" cy="16" r="7" fill="url(#lg)"/><g stroke="url(#lg)" stroke-width="2" stroke-linecap="round"><path d="M16 3v3M16 26v3M3 16h3M26 16h3M6.800 6.800l2.100 2.100M23.100 23.100l2.100 2.100M6.800 25.200l2.100-2.100M23.100 8.900l2.100-2.100"/></g></svg></a>' +
      '<button class="rail-add" data-act="new-habit" aria-label="New habit" title="New habit (N)">' + ic('plus', 22) + '</button></div>' +
      '<nav class="rail-nav" aria-label="Main">' + NAV.map(function (n) { return '<a href="#' + n[0] + '" class="rn' + (n[3] ? ' ' + n[3] : '') + (ui.view === n[0] ? ' on' : '') + '" data-tip="' + n[2] + '" aria-label="' + n[2] + '"' + (ui.view === n[0] ? ' aria-current="page"' : '') + '>' + ic(n[1], 21) + '<span>' + n[2] + '</span></a>'; }).join('') + '</nav>' +
      '<div class="rail-bot"><button class="rn" data-act="theme-toggle" data-tip="Toggle theme" aria-label="Toggle theme">' + ic(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon', 20) + '</button>' +
      '<a href="#settings" class="rn' + (ui.view === 'settings' ? ' on' : '') + '" data-tip="Settings" aria-label="Settings">' + ic('sliders', 20) + '</a>' +
      '<button class="lvl-ring" data-act="profile-menu" data-tip="' + esc(ST.get().user.name || 'Profile') + ' · Level ' + tot.level + '" aria-label="Profile menu">' + C.ring(tot.lv.pct, { size: 48, stroke: 3.5, color: 'var(--accent)' }) + S.avatar(ST.get().user, 36) + '</button></div>';
  }

  let firstPaint = true;
  function render(anim) {
    const main = $('#main');
    const keepScroll = anim === false ? window.scrollY : 0;
    const html = V[ui.view] ? V[ui.view]() : V.today();
    main.innerHTML = html;
    main.className = 'main' + (anim === false ? ' still' : '');
    renderRail();
    C.hoverArea(main);
    if (anim === false) window.scrollTo(0, keepScroll);
    if (ui.drawerId && modalEl && modalEl.classList.contains('is-drawer')) {
      const sheet = $('.sheet', modalEl);
      if (ST.habit(ui.drawerId)) sheet.innerHTML = V.drawerHTML(ui.drawerId); else closeModal();
    }
    ui.just = null;
    document.title = (ui.view === 'today' ? 'Solstice' : ui.view[0].toUpperCase() + ui.view.slice(1) + ' · Solstice') + ' — Habit Tracker';
  }
  function go(view, silent) {
    if (!V[view]) view = 'today';
    ui.view = view;
    if (location.hash !== '#' + view && !silent) { location.hash = view; return; }
    render(true); window.scrollTo(0, 0);
  }

  /* ---------- modal / drawer ---------- */
  let modalEl = null, onCloseCb = null;
  function openModal(html, o) {
    o = o || {};
    closeModal(true);
    const w = document.createElement('div');
    w.className = 'overlay' + (o.drawer ? ' is-drawer' : '') + (o.cls ? ' ' + o.cls : '');
    w.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"' + (o.label ? ' aria-label="' + o.label + '"' : '') + '>' + html + '</div>';
    $('#modal-root').appendChild(w);
    requestAnimationFrame(function () { w.classList.add('open'); });
    modalEl = w; onCloseCb = o.onClose || null;
    w.addEventListener('mousedown', function (e) { if (e.target === w && !o.sticky) closeModal(); });
    document.body.classList.add('modal-open');
    if (o.onMount) o.onMount(w);
    const f = $('[autofocus]', w); if (f) f.focus();
    return w;
  }
  function closeModal(instant) {
    if (!modalEl) return;
    const w = modalEl, cb = onCloseCb;
    modalEl = null; onCloseCb = null; ui.drawerId = null;
    w.classList.remove('open');
    if (instant) w.remove(); else setTimeout(function () { w.remove(); }, 260);
    document.body.classList.remove('modal-open');
    if (cb) cb();
    if (!instant) setTimeout(flush, 340);
  }
  function confirmDialog(o) {
    openModal('<div class="dlg"><span class="dlg-ico ' + (o.danger ? 'danger' : '') + '">' + ic(o.icon || (o.danger ? 'trash' : 'info'), 24) + '</span><h3 class="serif-h">' + o.title + '</h3><p>' + o.body + '</p><div class="dlg-btns"><button class="btn btn-ghost" data-act="close">Cancel</button><button class="btn ' + (o.danger ? 'btn-danger-solid' : 'btn-primary') + '" id="dlg-ok" autofocus>' + o.ok + '</button></div></div>', {
      cls: 'small', onMount: function (w) { $('#dlg-ok', w).addEventListener('click', function () { closeModal(); o.onOk(); }); }
    });
  }

  /* ---------- toasts ---------- */
  function toast(o) {
    const box = $('#toasts'), el = document.createElement('div');
    el.className = 'toast'; el.style.setProperty('--c', o.color || 'var(--accent)');
    el.innerHTML = '<span class="t-ico">' + ic(o.icon || 'check', 20) + '</span><div><b>' + o.title + '</b>' + (o.sub ? '<span>' + o.sub + '</span>' : '') + '</div>';
    box.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('in'); });
    const kill = function () { el.classList.remove('in'); setTimeout(function () { el.remove(); }, 300); };
    el.addEventListener('click', kill); setTimeout(kill, o.ms || 4200);
  }

  /* ---------- celebrations ---------- */
  const queue = [];
  function flush() {
    if (modalEl || !queue.length) return;
    const it = queue.shift();
    celebrationModal(it);
  }
  function celebrationModal(it) {
    let inner = '';
    if (it.type === 'perfect') {
      inner = '<div class="cel-art sun"><svg viewBox="0 0 120 120"><defs><radialGradient id="cg"><stop offset="0" stop-color="#fffbe0"/><stop offset="1" stop-color="#ffcf4a"/></radialGradient></defs><g class="rays" stroke="#ffcf4a" stroke-width="5" stroke-linecap="round"><path d="M60 8v14M60 98v14M8 60h14M98 60h14M23 23l10 10M87 87l10 10M23 97l10-10M87 33l10-10"/></g><circle cx="60" cy="60" r="28" fill="url(#cg)"/></svg></div><span class="eyebrow">Perfect day</span><h2 class="serif-h big">Every habit, <em>done.</em></h2><p>' + it.done + ' of ' + it.total + ' habits complete. ' + rand(PRAISE) + '</p><div class="cel-chips"><span>' + ic('zap', 15) + '+25 XP bonus</span><span>' + ic('coin', 15) + '+10 coins</span>' + (it.run > 1 ? '<span>' + ic('flame', 15) + it.run + ' perfect days running</span>' : '') + '</div>';
    } else if (it.type === 'streak') {
      inner = '<div class="cel-art flame"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c4 0 7-2.800 7-6.800 0-2.600-1.300-4.400-2.600-6-.5 1.200-1.400 2-2.400 2.200.5-3.400-.9-6.400-4-9.400-.3 3.200-2 5.200-3.600 7.200C5 11 5 13 5 15.200 5 19.200 8 22 12 22z"/></svg><b>' + it.n + '</b></div><span class="eyebrow">Streak milestone</span><h2 class="serif-h big">' + it.n + ' days of <em>' + esc(it.name) + '.</em></h2><p>' + (it.n >= 21 ? 'Research says around three weeks is when a routine starts to feel automatic. You are there.' : 'The chain is growing. Do not break it now.') + '</p>';
    } else if (it.type === 'level') {
      inner = '<div class="cel-art lvl"><svg viewBox="0 0 120 120"><defs><linearGradient id="lvg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd35a"/><stop offset="1" stop-color="#f97316"/></linearGradient></defs><path d="M60 6l16 10 19-2 9 17 17 9-3 19 8 17-13 14 1 19-19 6-12 15-17-9-17 9-12-15-19-6 1-19L1 78l8-17-3-19 17-9 9-17 19 2z" fill="url(#lvg2)"/></svg><b>' + it.level + '</b></div><span class="eyebrow">Level up</span><h2 class="serif-h big">You are now a <em>' + it.title + '.</em></h2><p>Level ' + it.level + ' unlocked. Your consistency is paying off.</p>';
    } else if (it.type === 'book') {
      inner = '<div class="cel-art bookc">' + S.library.book3d(it.book, 'face', { noAct: true }) + '</div><span class="eyebrow">Book finished</span><h2 class="serif-h big">You finished <em>' + esc(it.book.title) + '.</em></h2><p>' + (it.year === 1 ? 'Your first book this year. ' : it.year + ' books this year. ') + rand(PRAISE) + '</p><div class="cel-chips"><span>' + ic('zap', 15) + '+50 XP</span><span>' + ic('coin', 15) + '+20 coins</span><span>' + ic('book', 15) + it.book.pages + ' pages</span></div>';
    }
    openModal('<div class="cel">' + inner + '<button class="btn btn-primary lg" data-act="close" autofocus>Keep going</button></div>', { cls: 'cel-wrap small', label: 'Celebration' });
    FX.celebrate(it.type === 'level' ? 3000 : 2400);
    FX.play(it.type === 'level' ? 'level' : 'success');
  }

  /* ---------- core: change a habit's value ---------- */
  function center(el) {
    if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 3 };
    const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function setHabit(id, date, val, origin) {
    const h = ST.habit(id); if (!h) return;
    const wasDone = ST.status(h, date) === 'done', prevVal = ST.val(h, date), lvBefore = ST.totals().level;
    ST.setValue(id, date, val);
    const nowDone = ST.status(h, date) === 'done', t = D.today();
    ui.just = nowDone && !wasDone ? id + date : null;
    if (!wasDone && nowDone) {
      const p = center(origin), c = V.hex(h);
      FX.burst(p.x, p.y, { count: 34, colors: [c, '#ffffff', S.colorHex('amber'), c] });
      FX.float(p.x, p.y - 10, '+10 XP', c);
      FX.play('tick');
      if (date === t) {
        const s = ST.streak(h);
        if (S.MILESTONES.indexOf(s) > -1 && !ST.get().celebrated[h.id + ':' + s]) { ST.markCelebrated(h.id + ':' + s); queue.push({ type: 'streak', n: s, name: h.name }); }
        const info = ST.dayInfo(t);
        if (info.total > 0 && info.done === info.total && !ST.get().celebrated['day:' + t]) {
          ST.markCelebrated('day:' + t);
          queue.push({ type: 'perfect', done: info.done, total: info.total, run: perfectRun() });
        }
      }
    } else if (wasDone && !nowDone) FX.play('undo');
    else if (val > prevVal) FX.play('inc');
    else if (val < prevVal) FX.play('undo');
    const fresh = ST.checkBadges();
    fresh.forEach(function (b, i) {
      setTimeout(function () { toast({ icon: b.icon, color: S.colorHex(b.color), title: 'Badge unlocked: ' + b.name, sub: b.desc + ' · +30 XP' }); FX.play('badge'); }, 500 + i * 700);
    });
    const after = ST.totals();
    if (after.level > lvBefore) queue.push({ type: 'level', level: after.level, title: after.lv.title });
    render(false);
    if (queue.length) setTimeout(flush, 700);
  }
  function perfectRun() {
    let n = 0, d = D.today();
    for (let i = 0; i < 400; i++) { const x = ST.dayInfo(d); if (!x.total) { d = D.addDays(d, -1); continue; } if (x.done === x.total) n++; else break; d = D.addDays(d, -1); }
    return n;
  }

  /* ---------- habit form ---------- */
  function habitForm(id, preset) {
    const editing = id ? ST.habit(id) : null;
    const d = Object.assign({ name: '', icon: 'star', color: 'blue', type: 'check', target: 1, unit: '', step: 1, days: [0, 1, 2, 3, 4, 5, 6], time: 'anytime', category: 'Health', note: '', reminder: '' }, editing || preset || {});
    d.days = d.days.slice();
    const order = V.weekOrder();
    const html = '<form class="hform" novalidate><div class="hf-head"><h2 class="serif-h">' + (editing ? 'Edit <em>habit</em>' : 'New <em>habit</em>') + '</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">' + ic('x', 18) + '</button></div>' +
      '<div id="hf-preview"></div>' +
      (!editing ? '<div class="lbl">Quick start</div><div class="quick">' + S.TEMPLATES.slice(0, 12).map(function (p, i) { return '<button type="button" class="qchip" style="--c:' + S.colorHex(p.color) + '" data-q="' + i + '">' + ic(p.icon, 15) + p.name + '</button>'; }).join('') + '</div>' : '') +
      '<label class="lbl" for="hf-name">Name</label><input id="hf-name" class="input" name="name" maxlength="40" placeholder="e.g. Read 20 pages" value="' + esc(d.name) + '" autocomplete="off" autofocus><p class="err" id="hf-err" hidden></p>' +
      '<div class="lbl">Icon</div><div class="icons">' + S.HABIT_ICONS.map(function (n) { return '<button type="button" class="ib" data-icon="' + n + '" aria-label="' + n + '">' + ic(n, 20) + '</button>'; }).join('') + '</div>' +
      '<div class="lbl">Colour</div><div class="colors">' + S.COLORS.map(function (c) { return '<button type="button" class="cb" data-color="' + c.id + '" style="background:' + c.hex + '" aria-label="' + c.name + '">' + ic('check', 14) + '</button>'; }).join('') + '</div>' +
      '<div class="lbl">How do you track it?</div><div class="seg wide"><button type="button" data-type="check">Done / not done</button><button type="button" data-type="count">Count toward a goal</button></div>' +
      '<div class="count-fields" id="hf-count"><label>Daily goal<input class="input" type="number" min="1" max="100000" name="target" value="' + d.target + '"></label><label>Unit<input class="input" name="unit" maxlength="12" placeholder="glasses, min, pages" value="' + esc(d.unit) + '"></label><label>Tap adds<input class="input" type="number" min="1" max="10000" name="step" value="' + d.step + '"></label></div>' +
      '<div class="lbl">Repeat on</div><div class="days">' + order.map(function (w) { return '<button type="button" class="dp" data-day="' + w + '" aria-label="' + ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][w] + '">' + V.LET[w] + '</button>'; }).join('') + '</div>' +
      '<div class="presets"><button type="button" data-preset="all">Every day</button><button type="button" data-preset="week">Weekdays</button><button type="button" data-preset="end">Weekends</button></div>' +
      '<div class="lbl">Best time of day</div><div class="seg wide">' + V.TODS.map(function (x) { return '<button type="button" data-tod="' + x.id + '">' + x.label + '</button>'; }).join('') + '</div>' +
      '<div class="two"><label>Category<select class="input" name="category">' + S.CATEGORIES.map(function (c) { return '<option' + (d.category === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></label><label>Reminder (optional)<input class="input" type="time" name="reminder" value="' + esc(d.reminder) + '"></label></div>' +
      '<label class="lbl" for="hf-note">Why does it matter? (optional)</label><textarea id="hf-note" class="input" name="note" rows="2" maxlength="140" placeholder="A reason you will remember on hard days">' + esc(d.note) + '</textarea>' +
      '<div class="hf-foot"><button type="button" class="btn btn-ghost" data-act="close">Cancel</button>' + (editing ? '' : '<button type="submit" name="again" value="1" class="btn btn-soft">Save &amp; add another</button>') + '<button type="submit" class="btn btn-primary">' + (editing ? 'Save changes' : 'Create habit') + '</button></div></form>';
    openModal(html, {
      label: editing ? 'Edit habit' : 'New habit', onMount: function (w) {
        const form = $('form', w);
        function sync() {
          $$('[data-icon]', w).forEach(function (b) { b.classList.toggle('on', b.dataset.icon === d.icon); });
          $$('[data-color]', w).forEach(function (b) { b.classList.toggle('on', b.dataset.color === d.color); });
          $$('[data-type]', w).forEach(function (b) { b.classList.toggle('on', b.dataset.type === d.type); });
          $$('[data-tod]', w).forEach(function (b) { b.classList.toggle('on', b.dataset.tod === d.time); });
          $$('[data-day]', w).forEach(function (b) { b.classList.toggle('on', d.days.indexOf(+b.dataset.day) > -1); });
          $('#hf-count', w).hidden = d.type !== 'count';
          const prev = $('#hf-preview', w), c = S.colorHex(d.color);
          prev.innerHTML = '<div class="hcard compact preview" style="--c:' + c + '"><div class="hc-row"><div class="hc-main"><span class="hc-ico">' + ic(d.icon, 22) + '</span><div class="hc-txt"><div class="hc-title"><h4>' + (esc(d.name) || 'Your new habit') + '</h4></div><p class="hc-goal">' + (d.type === 'count' ? '0 / ' + (d.target || 1) + ' ' + esc(d.unit) : V.TODS.find(function (x) { return x.id === d.time; }).label) + ' · ' + V.scheduleText({ days: d.days }) + '</p></div></div><div class="hc-act">' + (d.type === 'check' ? '<span class="check-btn">' + ic('check', 18) + '</span>' : '<div class="stepper"><span>' + ic('minus', 16) + '</span><span class="plus">' + ic('plus', 16) + '</span></div>') + '</div></div></div>';
        }
        function read() {
          const f = form.elements;
          d.name = f.name.value; d.target = Math.max(1, parseInt(f.target.value, 10) || 1); d.unit = f.unit.value.trim(); d.step = Math.max(1, parseInt(f.step.value, 10) || 1);
          d.category = f.category.value; d.reminder = f.reminder.value; d.note = f.note.value.trim();
        }
        form.addEventListener('input', function () { read(); sync(); });
        form.addEventListener('click', function (e) {
          const b = e.target.closest('button'); if (!b) return;
          if (b.dataset.icon) d.icon = b.dataset.icon;
          else if (b.dataset.color) d.color = b.dataset.color;
          else if (b.dataset.type) { d.type = b.dataset.type; if (d.type === 'check') { d.target = 1; form.elements.target.value = 1; } else if (d.target < 2) { d.target = 8; form.elements.target.value = 8; } }
          else if (b.dataset.tod) d.time = b.dataset.tod;
          else if (b.dataset.day != null) { const n = +b.dataset.day, i = d.days.indexOf(n); if (i > -1) d.days.splice(i, 1); else d.days.push(n); }
          else if (b.dataset.preset) d.days = b.dataset.preset === 'all' ? [0, 1, 2, 3, 4, 5, 6] : b.dataset.preset === 'week' ? [1, 2, 3, 4, 5] : [0, 6];
          else if (b.dataset.q != null) { habitForm(null, S.TEMPLATES[+b.dataset.q]); return; }
          else return;
          sync();
        });
        form.addEventListener('submit', function (e) {
          e.preventDefault(); read();
          const err = $('#hf-err', w);
          if (!d.name.trim()) { err.textContent = 'Give your habit a name.'; err.hidden = false; form.elements.name.focus(); return; }
          if (!d.days.length) { err.textContent = 'Pick at least one day.'; err.hidden = false; return; }
          const data = { name: d.name.trim(), icon: d.icon, color: d.color, type: d.type, target: d.type === 'check' ? 1 : d.target, unit: d.type === 'check' ? '' : d.unit, step: d.type === 'check' ? 1 : d.step, days: d.days.slice().sort(), time: d.time, category: d.category, reminder: d.reminder, note: d.note };
          if (editing) { ST.updateHabit(editing.id, data); closeModal(); toast({ icon: 'check', title: 'Habit updated', sub: data.name }); }
          else {
            const again = e.submitter && e.submitter.name === 'again';
            const nh = ST.addHabit(data); closeModal(again);
            toast({ icon: nh.icon, color: S.colorHex(nh.color), title: 'Habit created', sub: nh.name + ' is on your list. Start today.' });
            const fresh = ST.checkBadges(); fresh.forEach(function (b) { toast({ icon: b.icon, color: S.colorHex(b.color), title: 'Badge unlocked: ' + b.name, sub: b.desc }); });
            FX.play('pop');
            if (again) { if (ui.view !== 'today' && ui.view !== 'habits') ui.view = 'today'; render(false); habitForm(); return; }
          }
          if (ui.view !== 'today' && ui.view !== 'habits') ui.view = 'today';
          render(true);
        });
        sync();
      }
    });
  }

  function rewardForm() {
    const ics = ['gift', 'coffee', 'star', 'book', 'music', 'heart', 'sun', 'apple', 'mountain', 'globe'];
    let icon = 'gift';
    openModal('<form class="hform"><div class="hf-head"><h2 class="serif-h">New <em>reward</em></h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">' + ic('x', 18) + '</button></div>' +
      '<label class="lbl" for="rw-name">What will you treat yourself to?</label><input id="rw-name" class="input" name="name" maxlength="40" placeholder="e.g. Ice cream with friends" autofocus autocomplete="off"><p class="err" id="rw-err" hidden></p>' +
      '<label class="lbl" for="rw-cost">Cost in coins</label><input id="rw-cost" class="input" name="cost" type="number" min="10" max="99999" value="200"><p class="hint">Tip: about 2 coins per check-in, so 200 coins is roughly 100 habits.</p>' +
      '<div class="lbl">Icon</div><div class="icons">' + ics.map(function (n) { return '<button type="button" class="ib' + (n === icon ? ' on' : '') + '" data-icon="' + n + '">' + ic(n, 20) + '</button>'; }).join('') + '</div>' +
      '<div class="hf-foot"><button type="button" class="btn btn-ghost" data-act="close">Cancel</button><button type="submit" class="btn btn-primary">Add reward</button></div></form>', {
      cls: 'small', onMount: function (w) {
        const form = $('form', w);
        form.addEventListener('click', function (e) { const b = e.target.closest('[data-icon]'); if (!b) return; icon = b.dataset.icon; $$('.ib', w).forEach(function (x) { x.classList.toggle('on', x === b); }); });
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          const n = form.elements.name.value.trim(), c = parseInt(form.elements.cost.value, 10);
          if (!n || !(c >= 10)) { const er = $('#rw-err', w); er.textContent = 'Add a name and a cost of at least 10 coins.'; er.hidden = false; return; }
          ST.addReward({ name: n, cost: c, icon: icon }); closeModal(); render(true);
        });
      }
    });
  }


  function onboarding() {
    const u = ST.get().user;
    openModal('<div class="onb"><div class="onb-art">' + '<svg viewBox="0 0 32 32"><defs><linearGradient id="lg3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd35a"/><stop offset="1" stop-color="#f97316"/></linearGradient></defs><circle cx="16" cy="16" r="7" fill="url(#lg3)"/><g stroke="url(#lg3)" stroke-width="2" stroke-linecap="round"><path d="M16 3v3M16 26v3M3 16h3M26 16h3M6.800 6.800l2.100 2.100M23.100 23.100l2.100 2.100M6.800 25.200l2.100-2.100M23.100 8.900l2.100-2.100"/></g></svg></div>' +
      '<span class="eyebrow">Welcome to Solstice</span><h2 class="serif-h big">Small days, <em>big change.</em></h2><p>Track habits, watch streaks grow, and earn rewards for staying consistent. Everything stays on your device.</p>' +
      '<label class="lbl" for="onb-name">What should we call you?</label><input id="onb-name" class="input" maxlength="24" placeholder="Your first name" value="' + esc(u.name) + '" autocomplete="off" autofocus>' +
      '<div class="onb-btns"><button class="btn btn-primary lg" data-act="onb-next">Continue</button><button class="btn btn-ghost lg" data-act="onb-demo">Explore with sample data</button></div></div>', { cls: 'small onb-wrap', sticky: true, label: 'Welcome' });
  }

  function starterPicker() {
    const sel = new Set(S.DEFAULT_PICKS);
    const names = []; S.DEFAULT_PICKS.concat([].concat.apply([], S.PACKS.map(function (p) { return p.habits; }))).forEach(function (n) { if (names.indexOf(n) < 0) names.push(n); });
    const tpl = function (n) { return S.TEMPLATES.find(function (t) { return t.name === n; }); };
    openModal('<div class="picker"><div class="hf-head"><div><span class="eyebrow">Step 2 of 2</span><h2 class="serif-h">Pick your <em>starting habits</em></h2></div></div>' +
      '<p class="pk-sub">We pre-selected a balanced set. Tap to add or remove, or start from a pack.</p>' +
      '<div class="packs">' + S.PACKS.map(function (p) { return '<button type="button" class="pack" style="--c:' + S.colorHex(p.color) + '" data-pack="' + p.id + '">' + ic(p.icon, 16) + '<span><b>' + p.name + '</b><em>' + p.desc + '</em></span></button>'; }).join('') + '</div>' +
      '<div class="pk-grid">' + names.map(function (n) {
        const t = tpl(n); if (!t) return '';
        return '<button type="button" class="pk" style="--c:' + S.colorHex(t.color) + '" data-pk="' + esc(n) + '"><span class="hc-ico sm">' + ic(t.icon, 18) + '</span><div><b>' + esc(n) + '</b><span>' + (t.type === 'count' ? t.target + ' ' + t.unit : 'Daily check') + ' · ' + t.time + '</span></div><i class="pk-tick">' + ic('check', 14) + '</i></button>';
      }).join('') + '</div>' +
      '<div class="pk-foot"><span id="pk-count"></span><div><button type="button" class="btn btn-ghost" id="pk-skip">Skip</button><button type="button" class="btn btn-primary" id="pk-go">Create habits</button></div></div></div>', {
      cls: 'wide', sticky: true, label: 'Choose habits', onMount: function (w) {
        function sync() {
          $$('[data-pk]', w).forEach(function (b) { b.classList.toggle('on', sel.has(b.dataset.pk)); });
          $('#pk-count', w).textContent = sel.size + ' selected';
          $('#pk-go', w).textContent = sel.size ? 'Create ' + sel.size + ' habit' + (sel.size === 1 ? '' : 's') : 'Continue';
        }
        w.addEventListener('click', function (e) {
          const pk = e.target.closest('[data-pk]'), pack = e.target.closest('[data-pack]');
          if (pk) { const n = pk.dataset.pk; if (sel.has(n)) sel.delete(n); else sel.add(n); sync(); }
          if (pack) { const p = S.PACKS.find(function (x) { return x.id === pack.dataset.pack; }); sel.clear(); p.habits.forEach(function (n) { sel.add(n); }); sync(); }
        });
        $('#pk-skip', w).addEventListener('click', function () { ST.setOnboarded(); closeModal(true); render(true); });
        $('#pk-go', w).addEventListener('click', function () {
          const list = names.filter(function (n) { return sel.has(n); }).map(tpl);
          if (list.length) ST.addHabits(list);
          ST.setOnboarded(); closeModal(true); ui.view = 'today'; render(true);
          if (list.length) { toast({ icon: 'sparkle', title: list.length + ' habits ready', sub: 'Tick them off as you go. Edit or remove any time.' }); ST.checkBadges().forEach(function (b) { toast({ icon: b.icon, color: S.colorHex(b.color), title: 'Badge unlocked: ' + b.name, sub: b.desc }); }); }
        });
        sync();
      }
    });
  }

  /* ---------- profiles ---------- */
  function resizePhoto(file, cb) {
    const fr = new FileReader();
    fr.onload = function () {
      const img = new Image();
      img.onload = function () {
        const sz = 192, cv = document.createElement('canvas'); cv.width = cv.height = sz;
        const m = Math.min(img.width, img.height);
        cv.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, sz, sz);
        cb(cv.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = function () { cb(null); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function profileForm() {
    const u = Object.assign({}, ST.get().user);
    openModal('<form class="hform"><div class="hf-head"><h2 class="serif-h">Edit <em>profile</em></h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">' + ic('x', 18) + '</button></div>' +
      '<div class="av-edit"><div id="av-prev"></div><div class="av-btns"><button type="button" class="btn btn-soft sm" id="av-up">' + ic('upload', 14) + 'Upload photo</button><button type="button" class="btn btn-ghost sm" id="av-rm">Remove photo</button><input type="file" id="av-file" accept="image/*" hidden></div></div>' +
      '<div class="lbl">Or choose an avatar</div><div class="av-icons">' + S.AVATAR_ICONS.map(function (n) { return '<button type="button" class="ib" data-aicon="' + n + '" aria-label="' + (n || 'Initial') + '">' + (n ? ic(n, 20) : '<b>Aa</b>') + '</button>'; }).join('') + '</div>' +
      '<div class="lbl">Colour</div><div class="colors">' + S.COLORS.map(function (c) { return '<button type="button" class="cb" data-color="' + c.id + '" style="background:' + c.hex + '" aria-label="' + c.name + '">' + ic('check', 14) + '</button>'; }).join('') + '</div>' +
      '<label class="lbl" for="pf-name">Name</label><input id="pf-name" class="input" name="name" maxlength="24" value="' + esc(u.name) + '" placeholder="Your name" autocomplete="off">' +
      '<label class="lbl" for="pf-bio">Bio</label><textarea id="pf-bio" class="input" name="bio" rows="2" maxlength="100" placeholder="A line about you">' + esc(u.bio) + '</textarea>' +
      '<label class="lbl" for="pf-goal">My focus (why I am building habits)</label><textarea id="pf-goal" class="input" name="goal" rows="2" maxlength="120" placeholder="e.g. Be calmer, fitter and more consistent">' + esc(u.goal) + '</textarea>' +
      '<div class="hf-foot"><button type="button" class="btn btn-ghost" data-act="close">Cancel</button><button type="submit" class="btn btn-primary">Save profile</button></div></form>', {
      label: 'Edit profile', onMount: function (w) {
        const form = $('form', w);
        function sync() {
          $('#av-prev', w).innerHTML = S.avatar(Object.assign({}, u, { name: form.elements.name.value }), 96);
          $$('[data-color]', w).forEach(function (b) { b.classList.toggle('on', b.dataset.color === u.color); });
          $$('[data-aicon]', w).forEach(function (b) { b.classList.toggle('on', !u.photo && b.dataset.aicon === (u.icon || '')); });
          $('#av-rm', w).hidden = !u.photo;
        }
        form.addEventListener('input', sync);
        form.addEventListener('click', function (e) {
          const b = e.target.closest('button'); if (!b) return;
          if (b.dataset.color) { u.color = b.dataset.color; sync(); }
          else if (b.dataset.aicon != null) { u.icon = b.dataset.aicon; u.photo = ''; sync(); }
        });
        $('#av-up', w).addEventListener('click', function () { $('#av-file', w).click(); });
        $('#av-rm', w).addEventListener('click', function () { u.photo = ''; sync(); });
        $('#av-file', w).addEventListener('change', function (e) {
          const f = e.target.files[0]; if (!f) return;
          resizePhoto(f, function (data) { if (data) { u.photo = data; sync(); } else toast({ icon: 'info', color: '#f43f5e', title: 'Could not read that image' }); });
        });
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          ST.setProfile({ name: form.elements.name.value.trim(), bio: form.elements.bio.value.trim(), goal: form.elements.goal.value.trim(), color: u.color || 'indigo', icon: u.icon || '', photo: u.photo || '' });
          closeModal(); render(false); toast({ icon: 'check', title: 'Profile saved' });
        });
        sync();
      }
    });
  }
  function closeMenu() { const m = $('#pmenu'); if (m) m.remove(); }
  function profileMenu(anchor) {
    if ($('#pmenu')) { closeMenu(); return; }
    const profs = ST.profiles(), me = profs.find(function (p) { return p.active; }), tot = ST.totals();
    const el = document.createElement('div'); el.id = 'pmenu'; el.className = 'pmenu'; el.setAttribute('role', 'menu');
    el.innerHTML = '<a class="pm-me" href="#profile" data-act="pm-close">' + S.avatar(me.user, 48) + '<div><b>' + esc(me.user.name || 'Your profile') + '</b><span>Level ' + tot.level + ' · ' + tot.lv.title + '</span></div>' + ic('chevR', 16) + '</a>' +
      (profs.length > 1 ? '<div class="pm-lbl">Switch profile</div>' + profs.filter(function (p) { return !p.active; }).map(function (p) { return '<button class="pm-item" data-act="switch-profile" data-id="' + p.id + '">' + S.avatar(p.user, 30) + '<span>' + esc(p.user.name || 'New profile') + '</span><em>' + p.habits + ' habits</em></button>'; }).join('') : '') +
      '<div class="pm-m"><div class="pm-lbl">More</div><a class="pm-item" href="#calendar" data-act="pm-close"><span class="pm-ico">' + ic('calendar', 16) + '</span><span>Calendar</span></a><a class="pm-item" href="#ideas" data-act="pm-close"><span class="pm-ico">' + ic('bulb', 16) + '</span><span>Suggestions</span></a><a class="pm-item" href="#rewards" data-act="pm-close"><span class="pm-ico">' + ic('gift', 16) + '</span><span>Rewards</span></a></div>' +
      '<button class="pm-item" data-act="add-profile"><span class="pm-ico">' + ic('plus', 16) + '</span><span>Add profile</span></button><a class="pm-item" href="#settings" data-act="pm-close"><span class="pm-ico">' + ic('sliders', 16) + '</span><span>Settings</span></a>';
    document.body.appendChild(el);
    const r = anchor.getBoundingClientRect();
    if (window.innerWidth > 900) { el.style.left = (r.right + 12) + 'px'; el.style.bottom = Math.max(12, window.innerHeight - r.bottom) + 'px'; }
    else { el.style.right = '12px'; el.style.bottom = '96px'; }
  }
  function afterProfileChange() {
    closeMenu(); closeModal(true); applyTheme();
    ui.view = 'today'; ui.tod = 'all'; ui.exploreId = null; ui.calSel = D.today(); ui.calMonth = D.today().slice(0, 7); ui.q = ''; ui.cat = 'all'; ui.showArchived = false;
    if (location.hash !== '#today') history.replaceState(null, '', '#today');
    render(true); window.scrollTo(0, 0);
    if (!ST.get().onboarded) onboarding();
  }

  /* ---------- actions ---------- */
  const acts = {
    nav: function (el) { go(el.dataset.view); },
    close: function () { closeModal(); },
    'new-habit': function () { habitForm(); },
    'edit-habit': function (el) { habitForm(el.dataset.id); },
    'open-habit': function (el) {
      const id = el.dataset.id; ui.drawerId = id;
      openModal(V.drawerHTML(id), { drawer: true, label: 'Habit details' });
      ui.drawerId = id;
    },
    toggle: function (el) {
      const h = ST.habit(el.dataset.id), date = el.dataset.date;
      setHabit(h.id, date, ST.status(h, date) === 'done' ? 0 : h.target, el);
    },
    inc: function (el) { const h = ST.habit(el.dataset.id), d = el.dataset.date; setHabit(h.id, d, ST.val(h, d) + h.step, el); },
    dec: function (el) { const h = ST.habit(el.dataset.id), d = el.dataset.date; setHabit(h.id, d, ST.val(h, d) - h.step, el); },
    skip: function (el) { ST.toggleSkip(el.dataset.id, el.dataset.date); render(false); },
    archive: function (el) { ST.updateHabit(el.dataset.id, { archived: true }); closeModal(); render(false); toast({ icon: 'lock', title: 'Habit archived', sub: 'History is kept. Restore it any time from Habits.' }); },
    unarchive: function (el) { ST.updateHabit(el.dataset.id, { archived: false }); closeModal(); render(false); toast({ icon: 'refresh', title: 'Habit restored' }); },
    'delete-habit': function (el) {
      const h = ST.habit(el.dataset.id);
      confirmDialog({ danger: true, title: 'Delete “' + esc(h.name) + '”?', body: 'This removes its history permanently. Your earned XP and coins stay. Archive it instead if you might come back.', ok: 'Delete habit', onOk: function () { ST.deleteHabit(h.id); render(false); toast({ icon: 'trash', title: 'Habit deleted' }); } });
    },
    halve: function (el) { const h = ST.habit(el.dataset.id); ST.updateHabit(h.id, { target: Math.max(1, Math.round(h.target / 2)), step: Math.max(1, Math.round(h.step / 2)) }); toast({ icon: 'target', title: 'Goal lowered', sub: h.name + ' is now ' + ST.habit(h.id).target + ' ' + (h.unit || 'times') + '. Build back up slowly.' }); render(false); },
    tod: function (el) { ui.tod = el.dataset.tod; render(false); },
    mood: function (el) {
      const date = el.dataset.date || D.today(), had = ST.get().moods[date];
      ST.setMood(date, +el.dataset.v); FX.play('pop');
      const fresh = ST.checkBadges(); fresh.forEach(function (b) { toast({ icon: b.icon, color: S.colorHex(b.color), title: 'Badge unlocked: ' + b.name, sub: b.desc }); FX.play('badge'); });
      if (!had && !el.dataset.date) toast({ icon: 'smile', color: V.MOOD_COLORS[+el.dataset.v - 1], title: 'Mood logged: ' + V.MOODS[+el.dataset.v - 1] });
      render(false);
    },
    'focus-mood': function () { const m = $('#mood-card'); if (m) { m.scrollIntoView({ behavior: 'smooth', block: 'center' }); m.classList.add('pulse'); setTimeout(function () { m.classList.remove('pulse'); }, 1400); } },
    'del-note': function (el) { ST.deleteNote(el.dataset.id); render(false); },
    'cal-prev': function () { shiftMonth(-1); }, 'cal-next': function () { shiftMonth(1); },
    'cal-today': function () { ui.calMonth = D.today().slice(0, 7); ui.calSel = D.today(); render(false); },
    'cal-sel': function (el) { ui.calSel = el.dataset.date; render(false); },
    range: function (el) { ui.range = +el.dataset.n; render(false); },
    cat: function (el) { ui.cat = el.dataset.cat; render(false); },
    'idea-cat': function (el) { ui.ideaCat = el.dataset.cat; render(false); },
    'toggle-archived': function () { ui.showArchived = !ui.showArchived; render(false); },
    'use-template': function (el) { habitForm(null, S.TEMPLATES[+el.dataset.i]); },
    'add-reward': function () { rewardForm(); },
    'del-reward': function (el) { ST.deleteReward(el.dataset.id); render(false); },
    redeem: function (el) {
      const r = ST.get().rewards.find(function (x) { return x.id === el.dataset.id; });
      confirmDialog({ icon: 'gift', title: 'Redeem “' + esc(r.name) + '”?', body: 'This will spend ' + r.cost + ' coins. You earned it.', ok: 'Redeem for ' + r.cost, onOk: function () {
        if (ST.redeem(r.id)) {
          FX.celebrate(1800); FX.play('success');
          toast({ icon: 'gift', color: '#ec4899', title: 'Enjoy: ' + r.name, sub: 'Reward redeemed. Treat yourself, you earned it.' });
          ST.checkBadges().forEach(function (b) { toast({ icon: b.icon, color: S.colorHex(b.color), title: 'Badge unlocked: ' + b.name, sub: b.desc }); });
          render(false);
        }
      } });
    },
    theme: function (el) { ST.setSetting('theme', el.dataset.v); applyTheme(); render(false); },
    'theme-toggle': function () { ST.setSetting('theme', document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); applyTheme(); render(false); },
    accent: function (el) { ST.setSetting('accent', el.dataset.v); applyTheme(); render(false); },
    weekstart: function (el) { ST.setSetting('weekStart', +el.dataset.v); render(false); },
    'set-toggle': function (el) {
      const k = el.dataset.k, on = !ST.get().settings[k];
      if (k === 'notify' && on) {
        if (!('Notification' in window)) { toast({ icon: 'info', title: 'Not supported', sub: 'This browser does not support notifications.' }); return; }
        Notification.requestPermission().then(function (p) { if (p === 'granted') { ST.setSetting('notify', true); toast({ icon: 'bell', title: 'Reminders on', sub: 'Keep this tab open to receive them.' }); } else toast({ icon: 'info', title: 'Permission denied', sub: 'Allow notifications in your browser settings.' }); render(false); });
        return;
      }
      ST.setSetting(k, on); applyTheme(); if (k === 'sound' && on) FX.play('pop'); render(false);
    },
    export: function () {
      const blob = new Blob([ST.exportJSON()], { type: 'application/json' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'solstice-backup-' + D.today() + '.json'; document.body.appendChild(a); a.click(); a.remove();
      toast({ icon: 'download', title: 'Backup downloaded' });
    },
    import: function () { $('#import-file').click(); },
    demo: function () {
      const go2 = function () { ST.seedDemo(); applyTheme(); closeModal(true); ui.view = 'today'; location.hash = 'today'; render(true); toast({ icon: 'sparkle', title: 'Sample data loaded', sub: 'Ten weeks of history to explore. Start fresh in Settings.' }); };
      if (ST.active().length) confirmDialog({ title: 'Replace with sample data?', body: 'Your current habits and history will be replaced by a demo.', ok: 'Load demo', onOk: go2 }); else go2();
    },
    'clear-demo': function () { confirmDialog({ title: 'Start fresh?', body: 'The sample habits and history will be removed.', ok: 'Start fresh', onOk: function () { ST.clearDemo(); render(true); } }); },
    reset: function () { confirmDialog({ danger: true, title: 'Reset everything?', body: 'All habits, history, rewards and badges will be permanently deleted. Export a backup first if unsure.', ok: 'Reset all data', onOk: function () { ST.reset(); applyTheme(); render(true); onboarding(); } }); },
    'onb-next': function () { ST.setName($('#onb-name').value.trim()); closeModal(true); starterPicker(); },
    'profile-menu': function (el) { profileMenu(el); },
    'pm-close': function () { closeMenu(); },
    'edit-profile': function () { closeMenu(); profileForm(); },
    'switch-profile': function (el) { ST.switchProfile(el.dataset.id); afterProfileChange(); toast({ icon: 'users', title: 'Switched to ' + (ST.get().user.name || 'new profile') }); },
    'add-profile': function () { ST.createProfile(); afterProfileChange(); },
    'delete-profile': function (el) {
      const p = ST.profiles().find(function (x) { return x.id === el.dataset.id; });
      confirmDialog({ danger: true, title: 'Delete “' + esc(p.user.name || 'this profile') + '”?', body: 'All of this profile\'s habits, history, rewards and badges will be permanently deleted.', ok: 'Delete profile', onOk: function () { const was = p.active; ST.deleteProfile(p.id); if (was) afterProfileChange(); else render(false); toast({ icon: 'trash', title: 'Profile deleted' }); } });
    },
    'copy-summary': function () {
      const u = ST.get().user, t = ST.totals();
      const txt = 'Solstice · ' + (u.name || 'My progress') + ' — Level ' + t.level + ' ' + t.lv.title + ' · ' + t.bestStreak + '-day best streak · ' + t.done + ' check-ins · ' + t.perfectDays + ' perfect days · ' + t.badges + ' badges';
      const done = function () { toast({ icon: 'send', title: 'Progress copied', sub: 'Paste it anywhere to share.' }); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { toast({ icon: 'info', title: txt }); });
      else { const ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { toast({ icon: 'info', title: txt }); } ta.remove(); }
    },
    tab: function (el) { ui.tab = el.dataset.tab; render(false); },
    explore: function (el) { ui.exploreId = el.dataset.id; render(false); },
    'export-csv': function () {
      const blob = new Blob([S.analytics.csv()], { type: 'text/csv' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'solstice-history-' + D.today() + '.csv'; document.body.appendChild(a); a.click(); a.remove();
      toast({ icon: 'download', title: 'History exported', sub: 'CSV with every habit and day.' });
    },
    'onb-demo': function () { ST.setName($('#onb-name').value.trim()); closeModal(true); acts.demo(); }
  };
  function shiftMonth(n) {
    const p = ui.calMonth.split('-').map(Number), d = new Date(p[0], p[1] - 1 + n, 1);
    ui.calMonth = d.getFullYear() + '-' + D.pad(d.getMonth() + 1); render(false);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    if (!e.target.closest('#pmenu') && !e.target.closest('[data-act="profile-menu"]')) closeMenu();
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const a = acts[el.dataset.act];
    if (a) { if (el.tagName !== 'A') e.preventDefault(); a(el, e); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
    if (e.key === 'Escape' && modalEl && !modalEl.classList.contains('onb-wrap')) { closeModal(); return; }
    const t = e.target;
    if ((e.key === 'Enter' || e.key === ' ') && t.getAttribute && t.getAttribute('role') === 'button' && t.dataset.act) { e.preventDefault(); acts[t.dataset.act](t, e); return; }
    if (e.key === 'Enter' && t.id === 'onb-name') { acts['onb-next'](); return; }
    const typing = /INPUT|TEXTAREA|SELECT/.test(t.tagName);
    if (!typing && !modalEl && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (e.key === 'n' || e.key === 'N') { e.preventDefault(); habitForm(); }
      const i = '1234567'.indexOf(e.key); if (i > -1) go(NAV[i][0]);
    }
  });
  document.addEventListener('submit', function (e) {
    const f = e.target.closest('[data-form="note"]'); if (!f) return;
    e.preventDefault();
    const v = f.elements.note.value.trim(); if (!v) return;
    ST.addNote(v); FX.play('pop');
    ST.checkBadges().forEach(function (b) { toast({ icon: b.icon, color: S.colorHex(b.color), title: 'Badge unlocked: ' + b.name, sub: b.desc }); });
    render(false);
    const inp = $('.note-form input'); if (inp) inp.focus();
  });
  document.addEventListener('input', function (e) {
    const k = e.target.dataset && e.target.dataset.input; if (!k) return;
    if (k === 'q') { ui.q = e.target.value; const pos = e.target.selectionStart; render(false); const i = $('[data-input="q"]'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }
    if (k === 'name') { ST.setName(e.target.value.trim()); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.id !== 'import-file' || !e.target.files[0]) return;
    const rd = new FileReader();
    rd.onload = function () {
      try { ST.importJSON(String(rd.result)); applyTheme(); render(true); toast({ icon: 'check', title: 'Backup restored' }); }
      catch (err) { toast({ icon: 'info', color: '#f43f5e', title: 'Could not import', sub: err.message }); }
    };
    rd.readAsText(e.target.files[0]); e.target.value = '';
  });
  window.addEventListener('hashchange', function () { const v = location.hash.slice(1); if (v && v !== ui.view) { ui.view = V[v] ? v : 'today'; render(true); window.scrollTo(0, 0); } });

  /* ---------- reminders & clock ---------- */
  const notified = {};
  function tick() {
    const now = new Date(), hm = D.pad(now.getHours()) + ':' + D.pad(now.getMinutes()), t = D.today();
    if (ST.get().settings.notify && 'Notification' in window && Notification.permission === 'granted') {
      ST.habitsFor(t).forEach(function (h) {
        const k = h.id + t + h.reminder;
        if (h.reminder === hm && ST.status(h, t) === 'pending' && !notified[k]) { notified[k] = 1; try { new Notification('Time for ' + h.name, { body: 'Keep your ' + ST.streak(h) + '-day streak going.' }); } catch (e) { /* ignore */ } }
      });
    }
    const sig = t + V.todNow();
    if (tick.sig && tick.sig !== sig && !modalEl && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) render(false);
    tick.sig = sig;
  }

  /* ---------- boot ---------- */
  function boot() {
    applyTheme();
    const h = location.hash.slice(1); ui.view = V[h] ? h : 'today';
    render(true);
    if (!ST.get().onboarded) onboarding();
    tick(); setInterval(tick, 30000);
    document.addEventListener('pointerdown', function () { FX.play('__noop'); }, { once: true });
  }
  S.app = { openModal: openModal, closeModal: closeModal, confirmDialog: confirmDialog, toast: toast, render: render, queue: queue, flush: flush, acts: acts, center: center, habitForm: habitForm, perfectRun: perfectRun, modal: function () { return modalEl; } };
  S.boot = boot;
})(window.SOL);
