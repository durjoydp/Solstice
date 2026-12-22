/* Solstice — add many habits at once, and complete all */
(function (S) {
  'use strict';
  const A = S.app, ST = S.store, V = S.views, ui = V.ui, ic = S.icon, FX = S.fx, esc = V.esc, D = S.d;
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  const toast = A.toast;
  const CYCLE = ['blue', 'green', 'violet', 'amber', 'rose', 'teal', 'orange', 'indigo'];

  function guess(name, i) {
    const n = name.toLowerCase();
    const hit = S.TEMPLATES.find(function (t) { const w = t.name.toLowerCase().split(/\s+/)[0]; return w.length > 3 && n.indexOf(w) > -1; });
    if (hit) return { icon: hit.icon, color: hit.color, category: hit.category, time: hit.time };
    const map = [[/water|drink/, 'drop', 'blue'], [/read|book|study|learn/, 'book', 'violet'], [/run|walk|gym|workout|exercise|yoga|stretch|move/, 'activity', 'green'], [/sleep|bed|nap/, 'moon', 'indigo'], [/meditat|breath|calm/, 'wind', 'teal'], [/write|journal|diary/, 'pen', 'amber'], [/code|program/, 'code', 'blue'], [/eat|fruit|veg|meal|diet/, 'apple', 'green'], [/pray|gratitude|thank/, 'heart', 'rose']];
    for (let k = 0; k < map.length; k++) if (map[k][0].test(n)) return { icon: map[k][1], color: map[k][2], category: 'Health', time: 'anytime' };
    return { icon: S.HABIT_ICONS[(i * 5 + 3) % S.HABIT_ICONS.length], color: CYCLE[i % CYCLE.length], category: 'Health', time: 'anytime' };
  }
  function row(i, o) { const g = guess(o && o.name || '', i); return Object.assign({ uid: D.uid(), name: '', type: 'check', target: 1, unit: '', step: 1, time: g.time, icon: g.icon, color: g.color, category: g.category }, o || {}); }
  function parseLines(text) {
    return text.split(/\n+/).map(function (l) { return l.replace(/^\s*[-*•\d.)]+\s+/, '').trim(); }).filter(Boolean).map(function (l, i) {
      const m = l.match(/^(.+?)\s+(\d+)\s*([^\d\s]+)?$/);
      const g = guess(m ? m[1] : l, i);
      if (m && +m[2] > 1) return { uid: D.uid(), name: m[1].trim(), type: 'count', target: +m[2], unit: m[3] || '', step: Math.max(1, Math.round(+m[2] / 8)), time: g.time, icon: g.icon, color: g.color, category: g.category };
      return { uid: D.uid(), name: (m ? m[1] : l).trim(), type: 'check', target: 1, unit: '', step: 1, time: g.time, icon: g.icon, color: g.color, category: g.category };
    });
  }

  function bulkForm() {
    let rows = [row(0), row(1), row(2)];
    const ideas = S.TEMPLATES.slice(0, 14);
    A.openModal('<div class="bulk"><div class="hf-head"><div><span class="eyebrow">Add several</span><h2 class="serif-h">Build your <em>routine</em></h2></div><button type="button" class="icon-btn" data-act="close" aria-label="Close">' + ic('x', 18) + '</button></div>' +
      '<p class="pk-sub">Add as many habits as you like, then create them all in one go. No need to finish one before starting the next.</p>' +
      '<div id="bk-rows" class="bulk-rows"></div><button type="button" class="btn btn-ghost sm" id="bk-addrow">' + ic('plus', 14) + 'Add another row</button>' +
      '<div class="lbl">Or type a quick list</div><textarea class="input" id="bk-lines" rows="3" placeholder="One habit per line. Add a number for a daily goal:\nDrink water 8 glasses\nRead 20 pages\nMeditate"></textarea><button type="button" class="btn btn-soft sm" id="bk-parse" style="margin-top:8px">' + ic('sparkle', 14) + 'Turn lines into rows</button>' +
      '<div class="lbl">Ideas, tap to add</div><div class="quick">' + ideas.map(function (p, i) { return '<button type="button" class="qchip" style="--c:' + S.colorHex(p.color) + '" data-idea="' + i + '">' + ic(p.icon, 15) + p.name + '</button>'; }).join('') + '</div>' +
      '<p class="err" id="bk-err" hidden></p><div class="hf-foot"><button type="button" class="btn btn-ghost" data-act="close">Cancel</button><button type="button" class="btn btn-primary" id="bk-go"></button></div></div>', {
      cls: 'wide bulk-wrap', label: 'Add several habits', onMount: function (w) {
        const box = $('#bk-rows', w);
        function filled() { return rows.filter(function (r) { return r.name.trim(); }); }
        function count() { const n = filled().length; const b = $('#bk-go', w); b.textContent = n ? 'Create ' + n + ' habit' + (n === 1 ? '' : 's') : 'Create habits'; b.disabled = !n; }
        function draw() {
          box.innerHTML = rows.map(function (r, i) {
            return '<div class="brow" data-u="' + r.uid + '" style="--c:' + S.colorHex(r.color) + '"><button type="button" class="b-ico" data-f="icon" title="Change icon">' + ic(r.icon, 18) + '</button>' +
              '<input class="input b-name" data-f="name" maxlength="40" placeholder="Habit ' + (i + 1) + '" value="' + esc(r.name) + '" autocomplete="off">' +
              '<select class="input b-type" data-f="type"><option value="check"' + (r.type === 'check' ? ' selected' : '') + '>Done / not</option><option value="count"' + (r.type === 'count' ? ' selected' : '') + '>Count</option></select>' +
              (r.type === 'count' ? '<input class="input b-t" type="number" min="1" data-f="target" value="' + r.target + '" aria-label="Daily goal"><input class="input b-u" data-f="unit" maxlength="10" placeholder="unit" value="' + esc(r.unit) + '">' : '') +
              '<select class="input b-tod" data-f="time">' + V.TODS.map(function (x) { return '<option value="' + x.id + '"' + (r.time === x.id ? ' selected' : '') + '>' + x.label + '</option>'; }).join('') + '</select>' +
              '<button type="button" class="b-dot" data-f="color" title="Change colour" aria-label="Change colour"></button><button type="button" class="icon-btn b-del" data-f="del" aria-label="Remove row">' + ic('x', 15) + '</button></div>';
          }).join('');
          count();
        }
        function byRow(el) { const r = el.closest('.brow'); return r && rows.find(function (x) { return x.uid === r.dataset.u; }); }
        box.addEventListener('input', function (e) {
          const r = byRow(e.target), f = e.target.dataset.f; if (!r || !f) return;
          if (f === 'name') { r.name = e.target.value; count(); return; }
          if (f === 'target') r.target = Math.max(1, parseInt(e.target.value, 10) || 1);
          if (f === 'unit') r.unit = e.target.value;
        });
        box.addEventListener('change', function (e) {
          const r = byRow(e.target), f = e.target.dataset.f; if (!r) return;
          if (f === 'type') { r.type = e.target.value; if (r.type === 'count' && r.target < 2) r.target = 8; if (r.type === 'check') r.target = 1; r.step = r.type === 'count' ? Math.max(1, Math.round(r.target / 8)) : 1; draw(); }
          if (f === 'time') r.time = e.target.value;
        });
        box.addEventListener('click', function (e) {
          const x = e.target.closest('button'); if (!x) return; const r = byRow(x); if (!r) return;
          if (x.dataset.f === 'del') { rows = rows.filter(function (q) { return q !== r; }); if (!rows.length) rows.push(row(0)); draw(); }
          else if (x.dataset.f === 'color') { r.color = CYCLE[(CYCLE.indexOf(r.color) + 1) % CYCLE.length] || 'blue'; draw(); }
          else if (x.dataset.f === 'icon') { const i = S.HABIT_ICONS.indexOf(r.icon); r.icon = S.HABIT_ICONS[(i + 1) % S.HABIT_ICONS.length]; draw(); }
        });
        function addRows(list) {
          const emptyOnly = rows.every(function (r) { return !r.name.trim(); });
          rows = (emptyOnly ? [] : rows.filter(function (r) { return r.name.trim(); })).concat(list);
          draw(); const last = $$('.b-name', w).pop(); if (last) last.scrollIntoView({ block: 'nearest' });
        }
        $('#bk-addrow', w).addEventListener('click', function () { rows.push(row(rows.length)); draw(); const l = $$('.b-name', w).pop(); if (l) l.focus(); });
        $('#bk-parse', w).addEventListener('click', function () { const l = parseLines($('#bk-lines', w).value); if (!l.length) return; addRows(l); $('#bk-lines', w).value = ''; });
        w.addEventListener('click', function (e) {
          const q = e.target.closest('[data-idea]'); if (!q) return;
          const t = S.TEMPLATES[+q.dataset.idea];
          if (rows.some(function (r) { return r.name === t.name; })) return;
          addRows([{ uid: D.uid(), name: t.name, type: t.type, target: t.target, unit: t.unit || '', step: t.step || 1, time: t.time, icon: t.icon, color: t.color, category: t.category }]);
          q.classList.add('used'); FX.play('pop');
        });
        $('#bk-go', w).addEventListener('click', function () {
          const list = filled(), err = $('#bk-err', w);
          const pending = $('#bk-lines', w).value.trim();
          if (!list.length && pending) { addRows(parseLines(pending)); $('#bk-lines', w).value = ''; return; }
          if (!list.length) { err.textContent = 'Name at least one habit.'; err.hidden = false; return; }
          const made = ST.addHabits(list.map(function (r) { return { name: r.name.trim(), icon: r.icon, color: r.color, type: r.type, target: r.type === 'check' ? 1 : r.target, unit: r.type === 'check' ? '' : r.unit, step: r.type === 'check' ? 1 : r.step, days: [0, 1, 2, 3, 4, 5, 6], time: r.time, category: r.category, reminder: '', note: '' }; }));
          A.closeModal(); FX.play('success'); FX.celebrate(900);
          toast({ icon: 'sparkle', title: made.length + ' habit' + (made.length === 1 ? '' : 's') + ' created', sub: 'They are all on today\'s list.' });
          ST.checkBadges().forEach(function (b) { toast({ icon: b.icon, color: S.colorHex(b.color), title: 'Badge unlocked: ' + b.name, sub: b.desc }); });
          if (ui.view !== 'today' && ui.view !== 'habits') ui.view = 'today';
          A.render(true);
        });
        draw(); const f = $('.b-name', w); if (f) f.focus();
      }
    });
  }

  function completeAll(el) {
    const t = D.today(), c = A.center(el);
    let hs = ST.habitsFor(t).filter(function (h) { return ST.status(h, t) === 'pending'; });
    if (ui.tod !== 'all') hs = hs.filter(function (h) { return h.time === ui.tod; });
    if (!hs.length) { toast({ icon: 'check', title: 'Nothing left to complete', sub: 'Everything here is already done.' }); return; }
    const lv = ST.totals().level;
    hs.forEach(function (h) {
      ST.setValue(h.id, t, h.target);
      const s = ST.streak(h);
      if (S.MILESTONES.indexOf(s) > -1 && !ST.get().celebrated[h.id + ':' + s]) { ST.markCelebrated(h.id + ':' + s); A.queue.push({ type: 'streak', n: s, name: h.name }); }
    });
    FX.burst(c.x, c.y, { count: 60, colors: ['#ffd35a', '#ffffff', '#8b6cf5', '#10a56b'] }); FX.float(c.x, c.y - 10, '+' + hs.length * 10 + ' XP', '#8b6cf5'); FX.play('success');
    const info = ST.dayInfo(t);
    if (info.total > 0 && info.done === info.total && !ST.get().celebrated['day:' + t]) { ST.markCelebrated('day:' + t); A.queue.push({ type: 'perfect', done: info.done, total: info.total, run: A.perfectRun() }); }
    ST.checkBadges().forEach(function (b, i) { setTimeout(function () { toast({ icon: b.icon, color: S.colorHex(b.color), title: 'Badge unlocked: ' + b.name, sub: b.desc + ' · +30 XP' }); FX.play('badge'); }, 600 + i * 700); });
    const after = ST.totals(); if (after.level > lv) A.queue.push({ type: 'level', level: after.level, title: after.lv.title });
    toast({ icon: 'check', title: hs.length + ' habit' + (hs.length === 1 ? '' : 's') + ' completed', sub: 'Tap a habit again to undo it.' });
    A.render(false); if (A.queue.length) setTimeout(A.flush, 700);
  }

  A.acts['bulk-add'] = function () { bulkForm(); };
  A.acts['complete-all'] = completeAll;
  S.boot();
})(window.SOL);
