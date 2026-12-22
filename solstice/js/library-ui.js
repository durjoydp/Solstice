/* Solstice — library interactions: book form, 3D detail, goals */
(function (S) {
  'use strict';
  const A = S.app, ST = S.store, V = S.views, ui = V.ui, ic = S.icon, FX = S.fx, L = S.library, esc = V.esc, D = S.d;
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  const toast = A.toast;
  const clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };

  /* ---------- shared helpers ---------- */
  function badgeToasts() {
    ST.checkBadges().forEach(function (b, i) {
      setTimeout(function () { toast({ icon: b.icon, color: S.colorHex(b.color), title: 'Badge unlocked: ' + b.name, sub: b.desc + ' · +30 XP' }); FX.play('badge'); }, 400 + i * 700);
    });
  }
  function afterProgress(res, id, lvBefore) {
    const b = ST.book(id);
    if (res && res.finishedNow && b) A.queue.push({ type: 'book', book: JSON.parse(JSON.stringify(b)), year: ST.libStats().thisYear });
    badgeToasts();
    const after = ST.totals();
    if (after.level > lvBefore) A.queue.push({ type: 'level', level: after.level, title: after.lv.title });
  }
  function resizeCover(file, cb) {
    const fr = new FileReader();
    fr.onload = function () {
      const img = new Image();
      img.onload = function () {
        const W = 240, H = 340, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k;
        cv.getContext('2d').drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
        cb(cv.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = function () { cb(null); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  /* ---------- add / edit form ---------- */
  function bookForm(id) {
    const editing = id ? ST.book(id) : null;
    const b = Object.assign({ id: 'new', title: '', author: '', pages: 300, pct: 0, status: 'want', rating: 0, genre: 'Fiction', color: 'indigo', pattern: 'plain', coverImg: '', coverUrl: '', notes: [] }, editing ? JSON.parse(JSON.stringify(editing)) : {});
    const html = '<form class="hform bk-form" novalidate><div class="hf-head"><h2 class="serif-h">' + (editing ? 'Edit <em>book</em>' : 'Add a <em>book</em>') + '</h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">' + ic('x', 18) + '</button></div>' +
      '<div class="bf-top"><div class="bf-prev" id="bf-prev"></div><div class="bf-main">' +
      '<label class="lbl" for="bf-title" style="margin-top:0">Title</label><input id="bf-title" class="input" name="title" maxlength="80" placeholder="e.g. Atomic Habits" value="' + esc(b.title) + '" autocomplete="off" autofocus><p class="err" id="bf-err" hidden></p>' +
      '<label class="lbl" for="bf-author">Author</label><input id="bf-author" class="input" name="author" maxlength="60" placeholder="Author" value="' + esc(b.author) + '" autocomplete="off">' +
      '<div class="bf-find"><button type="button" class="btn btn-ghost sm" id="bf-search">' + ic('search', 14) + 'Find online</button><button type="button" class="btn btn-ghost sm" id="bf-up">' + ic('upload', 14) + 'Upload cover</button><button type="button" class="btn btn-ghost sm" id="bf-rm" hidden>Remove cover</button><input type="file" id="bf-file" accept="image/*" hidden></div></div></div>' +
      '<div id="bf-res" class="bf-res" hidden></div>' +
      '<div class="three"><label>Pages<input class="input" type="number" name="pages" min="1" max="10000" value="' + b.pages + '"></label><label>Progress %<input class="input" type="number" name="pct" min="0" max="100" step="1" value="' + Math.round(b.pct) + '"></label><label>Genre<select class="input" name="genre">' + S.GENRES.map(function (g) { return '<option' + (b.genre === g ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="lbl">Status</div><div class="seg wide">' + [['want', 'Want to read'], ['reading', 'Reading'], ['paused', 'Paused'], ['finished', 'Finished']].map(function (s) { return '<button type="button" data-st="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</div>' +
      '<div class="lbl">Your rating</div><div id="bf-stars"></div>' +
      '<div class="lbl">Cover colour</div><div class="bk-sw">' + S.BOOK_COLORS.map(function (c) { return '<button type="button" data-bc="' + c.id + '" style="--c1:' + c.a + ';--c2:' + c.b + '" aria-label="' + c.id + '">' + ic('check', 13) + '</button>'; }).join('') + '</div>' +
      '<div class="lbl">Cover pattern</div><div class="chips">' + S.PATTERNS.map(function (p) { return '<button type="button" class="chip" data-pt="' + p + '">' + p[0].toUpperCase() + p.slice(1) + '</button>'; }).join('') + '</div>' +
      '<div class="hf-foot"><button type="button" class="btn btn-ghost" data-act="close">Cancel</button><button type="submit" class="btn btn-primary">' + (editing ? 'Save changes' : 'Add to library') + '</button></div></form>';
    A.openModal(html, {
      label: editing ? 'Edit book' : 'Add book', cls: 'bk-modal', onMount: function (w) {
        const form = $('form', w);
        function sync() {
          $('#bf-prev', w).innerHTML = L.book3d(b, 'face', { noAct: true });
          $$('[data-st]', w).forEach(function (x) { x.classList.toggle('on', x.dataset.st === b.status); });
          $$('[data-bc]', w).forEach(function (x) { x.classList.toggle('on', x.dataset.bc === b.color); });
          $$('[data-pt]', w).forEach(function (x) { x.classList.toggle('on', x.dataset.pt === b.pattern); });
          $('#bf-stars', w).innerHTML = L.stars(b.rating, { edit: true, size: 24 });
          $('#bf-rm', w).hidden = !(b.coverImg || b.coverUrl);
        }
        function read() {
          const f = form.elements;
          b.title = f.title.value; b.author = f.author.value; b.genre = f.genre.value;
          b.pages = clamp(parseInt(f.pages.value, 10) || 1, 1, 10000);
          b.pct = clamp(parseFloat(f.pct.value) || 0, 0, 100);
        }
        form.addEventListener('input', function (e) {
          read();
          if (e.target.name === 'pct') { if (b.pct >= 100) b.status = 'finished'; else if (b.pct > 0 && (b.status === 'want' || b.status === 'finished')) b.status = 'reading'; }
          sync();
        });
        form.addEventListener('click', function (e) {
          const x = e.target.closest('button'); if (!x) return;
          if (x.dataset.st) { b.status = x.dataset.st; if (b.status === 'finished') { b.pct = 100; form.elements.pct.value = 100; } else if (b.status === 'want') { b.pct = 0; form.elements.pct.value = 0; } else if (b.pct >= 100) { b.pct = 50; form.elements.pct.value = 50; } }
          else if (x.dataset.bc) b.color = x.dataset.bc;
          else if (x.dataset.pt) b.pattern = x.dataset.pt;
          else if (x.dataset.star) { const n = +x.dataset.star; b.rating = b.rating === n ? 0 : n; }
          else if (x.id === 'bf-up') { $('#bf-file', w).click(); return; }
          else if (x.id === 'bf-rm') { b.coverImg = ''; b.coverUrl = ''; }
          else if (x.id === 'bf-search') { search(); return; }
          else if (x.dataset.pick != null) { pick(+x.dataset.pick); return; }
          else return;
          sync();
        });
        $('#bf-file', w).addEventListener('change', function (e) {
          const f = e.target.files[0]; if (!f) return;
          resizeCover(f, function (d) { if (d) { b.coverImg = d; b.coverUrl = ''; sync(); } else toast({ icon: 'info', color: '#f43f5e', title: 'Could not read that image' }); });
        });
        let results = [];
        function search() {
          read();
          const q = (b.title + ' ' + b.author).trim(), box = $('#bf-res', w);
          if (!q) { box.hidden = false; box.innerHTML = '<p class="muted sm">Type a title first, then search.</p>'; return; }
          box.hidden = false; box.innerHTML = '<p class="muted sm">Searching Open Library…</p>';
          if (typeof fetch !== 'function') { box.innerHTML = '<p class="muted sm">Search is not available in this browser.</p>'; return; }
          fetch('https://openlibrary.org/search.json?limit=5&fields=title,author_name,number_of_pages_median,cover_i,subject&q=' + encodeURIComponent(q))
            .then(function (r) { if (!r.ok) throw new Error('bad status'); return r.json(); })
            .then(function (j) {
              results = (j && j.docs) || [];
              box.innerHTML = results.length ? results.map(function (d, i) {
                return '<button type="button" class="bf-r" data-pick="' + i + '">' + (d.cover_i ? '<img src="https://covers.openlibrary.org/b/id/' + d.cover_i + '-S.jpg" alt="" onerror="this.remove()">' : '<span class="bf-r-i">' + ic('book', 16) + '</span>') + '<span><b>' + esc(d.title) + '</b><em>' + esc((d.author_name || [])[0] || 'Unknown') + (d.number_of_pages_median ? ' · ' + d.number_of_pages_median + ' pages' : '') + '</em></span></button>';
              }).join('') : '<p class="muted sm">No matches. You can still fill it in by hand.</p>';
            })
            .catch(function () { box.innerHTML = '<p class="muted sm">Could not reach Open Library. Check your connection, or fill the details in by hand.</p>'; });
        }
        function pick(i) {
          const d = results[i]; if (!d) return;
          form.elements.title.value = d.title || ''; form.elements.author.value = (d.author_name || [''])[0];
          if (d.number_of_pages_median) form.elements.pages.value = d.number_of_pages_median;
          if (d.cover_i) { b.coverUrl = 'https://covers.openlibrary.org/b/id/' + d.cover_i + '-M.jpg'; b.coverImg = ''; }
          read(); $('#bf-res', w).hidden = true; sync();
        }
        form.addEventListener('submit', function (e) {
          e.preventDefault(); read();
          const err = $('#bf-err', w);
          if (!b.title.trim()) { err.textContent = 'Give the book a title.'; err.hidden = false; form.elements.title.focus(); return; }
          const lv = ST.totals().level;
          const data = { title: b.title.trim(), author: b.author.trim(), pages: b.pages, genre: b.genre, color: b.color, pattern: b.pattern, coverImg: b.coverImg, coverUrl: b.coverUrl, rating: b.rating };
          if (editing) {
            ST.updateBook(editing.id, data);
            let res = {};
            if (Math.abs(b.pct - editing.pct) > 0.01) res = ST.setBookProgress(editing.id, b.pct);
            if (b.status !== ST.book(editing.id).status) res = ST.setBookStatus(editing.id, b.status) || res;
            A.closeModal(); toast({ icon: 'check', title: 'Book updated', sub: data.title });
            afterProgress(res, editing.id, lv);
          } else {
            const nb = ST.addBook(Object.assign(data, { status: b.status, pct: b.pct }));
            A.closeModal(); FX.play('pop'); toast({ icon: 'book', color: S.colorHex('violet'), title: 'Added to your library', sub: nb.title });
            afterProgress({}, nb.id, lv);
          }
          A.render(false); setTimeout(A.flush, 400);
        });
        sync();
      }
    });
  }

  /* ---------- detail (3D stage) ---------- */
  function bookDetail(id) {
    const rot = { x: -6, y: 28, dragging: false };
    let noteKind = 'note';
    function html(b) {
      const d = L.dims(b, 1.5), pg = Math.round(b.pages * b.pct / 100);
      const st = ST.libStats();
      return '<div class="bd"><button class="icon-btn bd-x" data-act="close" aria-label="Close">' + ic('x', 18) + '</button>' +
        '<div class="bd-stage"><div class="stage-3d" id="stage-3d" title="Drag to rotate · double-click to reset">' + L.book3d(b, 'stage', { scale: 1.5, noAct: true }) + '</div><p class="bd-hint">Drag to turn the book</p>' +
        '<div class="seg wide bd-seg">' + [['want', 'Want'], ['reading', 'Reading'], ['paused', 'Paused'], ['finished', 'Finished']].map(function (s) { return '<button type="button" data-bst="' + s[0] + '" class="' + (b.status === s[0] ? 'on' : '') + '">' + s[1] + '</button>'; }).join('') + '</div></div>' +
        '<div class="bd-body"><span class="eyebrow">' + esc(b.genre) + ' · ' + b.pages + ' pages</span><h2 class="serif-h">' + esc(b.title) + '</h2><p class="bd-au">' + esc(b.author || 'Unknown author') + '</p>' +
        '<div class="bd-prog"><div class="bd-pct"><b id="bd-pct">' + (Math.round(b.pct * 10) / 10) + '</b><small>%</small><span id="bd-pg">page ' + pg + ' of ' + b.pages + '</span></div>' +
        '<input type="range" class="bd-range" id="bd-range" min="0" max="100" step="1" value="' + Math.round(b.pct) + '" style="--v:' + b.pct + '%" aria-label="Reading progress percent">' +
        '<div class="bd-in"><label>Percent<input class="input" type="number" id="bd-n-pct" min="0" max="100" step="1" value="' + Math.round(b.pct) + '"></label><label>Page<input class="input" type="number" id="bd-n-pg" min="0" max="' + b.pages + '" value="' + pg + '"></label></div>' +
        '<div class="bd-q"><button type="button" class="btn btn-soft sm" data-bq="p5">+5 pages</button><button type="button" class="btn btn-soft sm" data-bq="p10">+10</button><button type="button" class="btn btn-soft sm" data-bq="p25">+25</button><button type="button" class="btn btn-soft sm" data-bq="pc10">+10%</button><button type="button" class="btn btn-primary sm" data-bq="fin">' + ic('check', 14) + 'Finish</button></div>' +
        (b.status === 'reading' ? '<p class="muted sm bd-eta">' + esc(L.eta(b, st)) + '</p>' : '') + '</div>' +
        '<div class="bd-row"><div><div class="lbl">Rating</div>' + L.stars(b.rating, { edit: true, size: 22 }) + '</div><div class="bd-dates">' + (b.started ? '<span>Started<b>' + fmtD(b.started) + '</b></span>' : '') + (b.finished ? '<span>Finished<b>' + fmtD(b.finished) + '</b></span>' : '') + '</div></div>' +
        '<div class="lbl">Notes &amp; quotes</div><form class="bd-note" id="bd-note"><div class="seg"><button type="button" data-nk="note" class="' + (noteKind === 'note' ? 'on' : '') + '">Note</button><button type="button" data-nk="quote" class="' + (noteKind === 'quote' ? 'on' : '') + '">Quote</button></div><input class="input" name="t" maxlength="240" placeholder="' + (noteKind === 'quote' ? 'A line worth keeping…' : 'A thought about this book…') + '" autocomplete="off"><button class="btn btn-soft" type="submit">Add</button></form>' +
        '<ul class="bd-notes">' + (b.notes.length ? b.notes.map(function (n) { return '<li class="' + n.kind + '"><p>' + esc(n.text) + '</p><button type="button" data-dn="' + n.id + '" aria-label="Delete note">' + ic('x', 14) + '</button></li>'; }).join('') : '<li class="none">Nothing yet. Save a favourite line.</li>') + '</ul>' +
        '<div class="bd-foot"><button type="button" class="btn btn-ghost sm" data-act="edit-book" data-id="' + b.id + '">' + ic('edit', 14) + 'Edit</button><button type="button" class="btn btn-danger sm" data-act="delete-book" data-id="' + b.id + '">' + ic('trash', 14) + 'Delete</button></div></div></div>';
    }
    function fmtD(s) { const d = D.parse(s); return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); }
    const b0 = ST.book(id); if (!b0) return;
    A.openModal(html(b0), {
      cls: 'bk-modal wide', label: 'Book details', onMount: function (w) {
        const sheet = $('.sheet', w);
        function applyRot() { if (!rot.touched) return; const bi = $('#stage-3d .bk-in', w); if (bi) bi.style.transform = 'rotateX(' + rot.x + 'deg) rotateY(' + rot.y + 'deg)'; const st = $('#stage-3d', w); if (st) st.classList.toggle('turned', rot.touched === true); }
        function paint() { const b = ST.book(id); if (!b) return; sheet.innerHTML = html(b); wire(); applyRot(); }
        function commit(pct) {
          const lv = ST.totals().level, res = ST.setBookProgress(id, pct);
          FX.play(res.finishedNow ? 'success' : 'inc'); afterProgress(res, id, lv);
          A.render(false);
          if (res.finishedNow) { A.closeModal(); setTimeout(A.flush, 360); return; }
          paint();
        }
        function wire() {
          const b = ST.book(id); if (!b) return;
          const range = $('#bd-range', w), npct = $('#bd-n-pct', w), npg = $('#bd-n-pg', w);
          range.addEventListener('input', function () { const v = +range.value; range.style.setProperty('--v', v + '%'); $('#bd-pct', w).textContent = v; $('#bd-pg', w).textContent = 'page ' + Math.round(b.pages * v / 100) + ' of ' + b.pages; npct.value = v; npg.value = Math.round(b.pages * v / 100); });
          range.addEventListener('change', function () { commit(+range.value); });
          npct.addEventListener('change', function () { commit(clamp(+npct.value || 0, 0, 100)); });
          npg.addEventListener('change', function () { commit(clamp((+npg.value || 0) / b.pages * 100, 0, 100)); });
          // drag to rotate
          const stage = $('#stage-3d', w); let sx = 0, sy = 0, ox = 0, oy = 0;
          stage.addEventListener('pointerdown', function (e) { rot.dragging = true; rot.touched = true; sx = e.clientX; sy = e.clientY; ox = rot.x; oy = rot.y; stage.classList.add('dragging'); try { stage.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } });
          stage.addEventListener('pointermove', function (e) { if (!rot.dragging) return; rot.y = oy + (e.clientX - sx) * 0.7; rot.x = clamp(ox - (e.clientY - sy) * 0.4, -50, 50); applyRot(); });
          const end = function () { rot.dragging = false; };
          stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
          stage.addEventListener('dblclick', function () { rot.x = -6; rot.y = 28; rot.touched = false; stage.classList.remove('dragging'); const bi = $('.bk-in', stage); if (bi) bi.style.transform = ''; });
          if (rot.touched) { stage.classList.add('dragging'); }
        }
        sheet.addEventListener('click', function (e) {
          const x = e.target.closest('button'); if (!x) return;
          const b = ST.book(id); if (!b) return;
          if (x.dataset.bst) {
            const lv = ST.totals().level, res = ST.setBookStatus(id, x.dataset.bst); afterProgress(res, id, lv); A.render(false);
            if (res && res.finishedNow) { A.closeModal(); setTimeout(A.flush, 360); } else paint();
          } else if (x.dataset.bq) {
            const q = x.dataset.bq;
            if (q === 'fin') commit(100);
            else if (q === 'pc10') commit(Math.min(100, b.pct + 10));
            else commit(Math.min(100, b.pct + (+q.slice(1)) / b.pages * 100));
          } else if (x.dataset.star) { const n = +x.dataset.star; ST.updateBook(id, { rating: b.rating === n ? 0 : n }); FX.play('pop'); A.render(false); paint(); }
          else if (x.dataset.nk) { noteKind = x.dataset.nk; const inp = $('#bd-note input', w), v = inp.value; paint(); $('#bd-note input', w).value = v; }
          else if (x.dataset.dn) { ST.deleteBookNote(id, x.dataset.dn); paint(); }
        });
        sheet.addEventListener('submit', function (e) {
          if (e.target.id !== 'bd-note') return; e.preventDefault();
          const v = e.target.elements.t.value.trim(); if (!v) return;
          ST.addBookNote(id, v, noteKind); FX.play('pop'); paint(); const i = $('#bd-note input', w); if (i) i.focus();
        });
        wire();
      }
    });
  }

  /* ---------- goal ---------- */
  function goalForm() {
    let n = ST.get().settings.bookGoal || 12;
    A.openModal('<form class="hform"><div class="hf-head"><h2 class="serif-h">Reading <em>goal</em></h2><button type="button" class="icon-btn" data-act="close" aria-label="Close">' + ic('x', 18) + '</button></div>' +
      '<p class="pk-sub">How many books would you like to finish in ' + new Date().getFullYear() + '?</p><div class="goal-step"><button type="button" class="icon-btn" data-g="-1" aria-label="Fewer">' + ic('minus', 18) + '</button><input class="input" id="g-n" type="number" min="1" max="500" value="' + n + '"><button type="button" class="icon-btn" data-g="1" aria-label="More">' + ic('plus', 18) + '</button></div><p class="hint" id="g-h"></p>' +
      '<div class="hf-foot"><button type="button" class="btn btn-ghost" data-act="close">Cancel</button><button class="btn btn-primary" type="submit">Save goal</button></div></form>', {
      cls: 'small', onMount: function (w) {
        const inp = $('#g-n', w);
        const hint = function () { n = clamp(parseInt(inp.value, 10) || 1, 1, 500); $('#g-h', w).textContent = n === 1 ? 'One book. A calm, achievable goal.' : 'About one book every ' + Math.max(1, Math.round(365 / n)) + ' days.'; };
        w.addEventListener('click', function (e) { const g = e.target.closest('[data-g]'); if (g) { inp.value = clamp((parseInt(inp.value, 10) || 1) + (+g.dataset.g), 1, 500); hint(); } });
        inp.addEventListener('input', hint); hint();
        $('form', w).addEventListener('submit', function (e) { e.preventDefault(); hint(); ST.setSetting('bookGoal', n); A.closeModal(); A.render(false); toast({ icon: 'target', title: 'Goal set', sub: n + ' books this year' }); });
      }
    });
  }

  /* ---------- sample books ---------- */
  const SAMPLES = [
    ['The Little Prince', 'Antoine de Saint-Exupéry', 96, 'Fiction', 'amber', 'rays'], ['Atomic Habits', 'James Clear', 320, 'Self-growth', 'indigo', 'stripes'],
    ['Sapiens', 'Yuval Noah Harari', 443, 'History', 'orange', 'waves'], ['Meditations', 'Marcus Aurelius', 254, 'Philosophy', 'slate', 'plain'],
    ['Deep Work', 'Cal Newport', 296, 'Productivity', 'teal', 'dots']
  ];

  /* ---------- actions ---------- */
  const acts = A.acts;
  acts['add-book'] = function () { bookForm(); };
  acts['open-book'] = function (el) { bookDetail(el.dataset.id); };
  acts['edit-book'] = function (el) { A.closeModal(true); bookForm(el.dataset.id); };
  acts['delete-book'] = function (el) {
    const b = ST.book(el.dataset.id); if (!b) return;
    A.confirmDialog({ danger: true, title: 'Remove “' + esc(b.title) + '”?', body: 'The book and its notes leave your library. Pages already logged stay in your reading history.', ok: 'Remove book', onOk: function () { ST.deleteBook(b.id); A.render(false); toast({ icon: 'trash', title: 'Book removed' }); } });
  };
  acts['bk-add'] = function (el) {
    const b = ST.book(el.dataset.id); if (!b) return;
    const lv = ST.totals().level, n = +el.dataset.n || 10, res = ST.setBookProgress(b.id, Math.min(100, b.pct + n / b.pages * 100));
    const p = A.center(el); FX.float(p.x, p.y - 10, '+' + n + ' pages', '#8b6cf5'); FX.play(res.finishedNow ? 'success' : 'tick');
    afterProgress(res, b.id, lv); A.render(false); if (A.queue.length) setTimeout(A.flush, 500);
  };
  acts['edit-goal'] = function () { goalForm(); };
  acts['lib-status'] = function (el) { ui.libStatus = el.dataset.s; A.render(false); };
  acts['add-sample-books'] = function () {
    SAMPLES.forEach(function (s, i) { ST.addBook({ title: s[0], author: s[1], pages: s[2], genre: s[3], color: s[4], pattern: s[5], status: i === 1 ? 'reading' : 'want', pct: i === 1 ? 35 : 0 }); });
    badgeToasts(); A.render(true); toast({ icon: 'book', title: 'Sample books added', sub: 'Open one to set how far you are.' });
  };

  document.addEventListener('input', function (e) {
    const k = e.target.dataset && e.target.dataset.input;
    if (k === 'lq') { ui.libQ = e.target.value; const pos = e.target.selectionStart; A.render(false); const i = $('[data-input="lq"]'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) { /* ignore */ } } }
  });
  document.addEventListener('change', function (e) { if (e.target.dataset && e.target.dataset.input === 'lsort') { ui.libSort = e.target.value; A.render(false); } });

  /* mouse tilt for face-out books */
  document.addEventListener('mousemove', function (e) {
    const bk = e.target.closest && e.target.closest('.bk-face'); if (!bk) return;
    const r = bk.getBoundingClientRect(), px = clamp((e.clientX - r.left) / r.width, 0, 1), py = clamp((e.clientY - r.top) / r.height, 0, 1);
    bk.style.setProperty('--ty', (26 - px * 40).toFixed(1) + 'deg'); bk.style.setProperty('--tx', ((py - 0.5) * -16).toFixed(1) + 'deg');
  });
  document.addEventListener('mouseout', function (e) {
    const bk = e.target.closest && e.target.closest('.bk-face'); if (!bk || bk.contains(e.relatedTarget)) return;
    bk.style.removeProperty('--ty'); bk.style.removeProperty('--tx');
  });

  S.libraryUI = { bookForm: bookForm, bookDetail: bookDetail };
})(window.SOL);
