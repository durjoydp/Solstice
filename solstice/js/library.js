/* Solstice — library view and 3D book component */
window.SOL = window.SOL || {};
(function (S) {
  'use strict';
  const D = S.d, ST = S.store, V = S.views, ui = V.ui, ic = S.icon, C = S.charts, esc = V.esc;

  ui.libStatus = ui.libStatus || 'all'; ui.libQ = ui.libQ || ''; ui.libSort = ui.libSort || 'shelf'; ui.bookId = null;

  const STATUS = [['all', 'All'], ['reading', 'Reading'], ['want', 'Want to read'], ['finished', 'Finished'], ['paused', 'Paused']];
  const STATUS_LABEL = { reading: 'Reading', want: 'Want to read', finished: 'Finished', paused: 'Paused' };
  const bcol = function (id) { return S.BOOK_COLORS.find(function (c) { return c.id === id; }) || S.BOOK_COLORS[0]; };
  const hash = function (s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

  function dims(b, scale) {
    scale = scale || 1;
    const T = Math.max(26, Math.min(64, Math.round((b.pages || 250) / 8.5)));
    const H = 176 + hash(b.id || b.title || 'x') % 40;
    return { W: Math.round(H * 0.66 * scale), H: Math.round(H * scale), T: Math.round(T * scale) };
  }

  function stars(n, o) {
    o = o || {};
    let h = '<span class="stars' + (o.edit ? ' edit' : '') + '" aria-label="' + (n || 0) + ' of 5 stars">';
    for (let i = 1; i <= 5; i++) {
      const on = i <= Math.round(n || 0);
      h += o.edit ? '<button type="button" class="' + (on ? 'on' : '') + '" data-star="' + i + '" aria-label="' + i + ' star' + (i > 1 ? 's' : '') + '">' + ic('star', o.size || 18) + '</button>' : '<i class="' + (on ? 'on' : '') + '">' + ic('star', o.size || 13) + '</i>';
    }
    return h + '</span>';
  }

  /* mode: 'spine' | 'face' | 'stage'. opts: {scale, noAct} */
  function book3d(b, mode, opts) {
    opts = opts || {};
    const d = dims(b, opts.scale), c = bcol(b.color), fin = b.status === 'finished';
    const img = b.coverImg || b.coverUrl;
    const style = '--W:' + d.W + 'px;--H:' + d.H + 'px;--T:' + d.T + 'px;--c1:' + c.a + ';--c2:' + c.b;
    const act = opts.noAct ? '' : ' data-act="open-book" data-id="' + b.id + '" role="button" tabindex="0"';
    const label = esc(b.title) + (b.author ? ' by ' + esc(b.author) : '') + ', ' + Math.round(b.pct || 0) + '% read';
    const pct = Math.max(0, Math.min(100, b.pct || 0));
    return '<div class="bk bk-' + mode + (fin ? ' is-done' : '') + '" style="' + style + '"' + act + ' aria-label="' + label + '" title="' + esc(b.title) + ' · ' + Math.round(pct) + '%">' +
      '<div class="bk-in">' +
      '<div class="bk-f front pt-' + (b.pattern || 'plain') + '"><div class="bk-pat"></div>' +
      (img ? '<img class="bk-img" src="' + esc(img) + '" alt="" draggable="false" onerror="this.remove()">' : '<div class="bk-cv"><span class="bk-cv-line"></span><b>' + esc(b.title || 'Untitled') + '</b><em>' + esc(b.author || '') + '</em></div>') +
      '<div class="bk-prog"><i style="width:' + pct + '%"></i></div>' + (fin ? '<span class="bk-seal">' + ic('check', 12) + '</span>' : '') + '<span class="bk-hinge"></span></div>' +
      '<div class="bk-f back"></div>' +
      '<div class="bk-f spine"><span class="bk-st"><b>' + esc(b.title || 'Untitled') + '</b><em>' + esc(b.author || '') + '</em></span><span class="bk-sp-prog"><i style="height:' + pct + '%"></i></span>' + (fin ? '<span class="bk-sp-seal">' + ic('check', 11) + '</span>' : '') + '</div>' +
      '<div class="bk-f pages"></div><div class="bk-f top"></div><div class="bk-f bottom"></div>' +
      '</div></div>';
  }

  function eta(b, st) {
    if (b.status !== 'reading') return '';
    const left = Math.round((b.pages || 0) * (100 - (b.pct || 0)) / 100);
    if (!st.perDay || st.perDay < 1) return left + ' pages to go';
    const days = Math.max(1, Math.ceil(left / st.perDay));
    return left + ' pages left · about ' + days + (days === 1 ? ' day' : ' days') + ' at your pace';
  }

  function tiles(st) {
    const pct = st.goal ? Math.min(100, Math.round(st.thisYear / st.goal * 100)) : 0;
    return '<section class="lib-tiles">' +
      '<button class="ltile goal" data-act="edit-goal" aria-label="Edit yearly reading goal"><div class="lt-ring">' + C.ring(pct, { size: 76, stroke: 7, color: '#8b6cf5' }) + '<b>' + st.thisYear + '</b></div><div><span>' + new Date().getFullYear() + ' goal</span><strong>' + st.thisYear + ' of ' + st.goal + ' books</strong><em>' + (st.thisYear >= st.goal ? 'Goal reached. Wonderful.' : (st.goal - st.thisYear) + ' to go · tap to change') + '</em></div></button>' +
      '<div class="ltile"><span class="lt-ico" style="--c:#2f7cf6">' + ic('book', 20) + '</span><div><span>Pages read</span><strong>' + st.pages.toLocaleString() + '</strong><em>' + st.week + ' this week</em></div></div>' +
      '<div class="ltile"><span class="lt-ico" style="--c:#f0a30a">' + ic('flame', 20) + '</span><div><span>Reading streak</span><strong>' + st.streak + (st.streak === 1 ? ' day' : ' days') + '</strong><em>' + (st.streak ? 'Keep turning pages' : 'Read a page today') + '</em></div></div>' +
      '<div class="ltile"><span class="lt-ico" style="--c:#ec4899">' + ic('star', 20) + '</span><div><span>Average rating</span><strong>' + (st.avg ? st.avg.toFixed(1) : '—') + '</strong><em>' + st.finished + ' finished overall</em></div></div></section>';
  }

  function showcase(list, st) {
    if (!list.length) return '';
    return '<section class="card nr-card"><div class="card-head"><span class="ch-ico" style="--c:#8b6cf5">' + ic('book', 20) + '</span><div class="ch-txt"><h3>Now reading</h3><p>' + (list.length === 1 ? 'One book on your nightstand.' : list.length + ' books in progress. Move your mouse over a cover.') + '</p></div></div>' +
      '<div class="nr-row">' + list.map(function (b) {
        const left = Math.round((b.pages || 0) * (100 - b.pct) / 100);
        return '<article class="nr-item">' + book3d(b, 'face') + '<div class="nr-info"><h4>' + esc(b.title) + '</h4><p>' + esc(b.author || 'Unknown author') + '</p>' +
          '<div class="nr-pct"><b>' + Math.round(b.pct) + '%</b><span>' + Math.round((b.pages || 0) * b.pct / 100) + ' / ' + b.pages + ' pages</span></div><div class="bar"><i style="width:' + b.pct + '%"></i></div><p class="nr-eta">' + eta(b, st) + '</p>' +
          '<div class="nr-btns"><button class="btn btn-soft sm" data-act="bk-add" data-id="' + b.id + '" data-n="10">+10 pages</button><button class="btn btn-soft sm" data-act="bk-add" data-id="' + b.id + '" data-n="25">+25</button><button class="btn btn-ghost sm" data-act="open-book" data-id="' + b.id + '">Update %</button></div></div></article>';
      }).join('') + '</div></section>';
  }

  function sorted(list) {
    const s = ui.libSort, a = list.slice();
    if (s === 'title') a.sort(function (x, y) { return x.title.localeCompare(y.title); });
    else if (s === 'author') a.sort(function (x, y) { return (x.author || '').localeCompare(y.author || ''); });
    else if (s === 'progress') a.sort(function (x, y) { return y.pct - x.pct; });
    else if (s === 'rating') a.sort(function (x, y) { return y.rating - x.rating; });
    else if (s === 'recent') a.sort(function (x, y) { return y.added - x.added; });
    return a;
  }

  function shelf(title, sub, books, addSlot) {
    return '<div class="bc-shelf"><div class="bc-plaque"><b>' + title + '</b><span>' + sub + '</span></div><div class="bc-books">' +
      books.map(function (b) { return '<div class="bk-slot">' + book3d(b, 'spine') + '</div>'; }).join('') +
      (addSlot ? '<div class="bk-slot"><button class="bk-ghost" data-act="add-book" aria-label="Add a book">' + ic('plus', 22) + '</button></div>' : '') + '</div></div>';
  }

  function bookcase(all) {
    const q = (ui.libQ || '').trim().toLowerCase();
    let list = all.filter(function (b) { return (ui.libStatus === 'all' || b.status === ui.libStatus) && (!q || (b.title + ' ' + b.author + ' ' + b.genre).toLowerCase().indexOf(q) > -1); });
    if (!list.length) return '<div class="bc empty-bc"><p class="muted pad">' + (all.length ? 'No books match. Try another filter.' : '') + '</p></div>';
    let html;
    if (ui.libStatus === 'all' && !q && ui.libSort === 'shelf') {
      const fin = list.filter(function (b) { return b.status === 'finished'; }).sort(function (x, y) { return (y.finished || '').localeCompare(x.finished || ''); });
      const want = list.filter(function (b) { return b.status === 'want'; });
      const paused = list.filter(function (b) { return b.status === 'paused'; });
      const rd = list.filter(function (b) { return b.status === 'reading'; });
      html = '';
      if (fin.length) html += shelf('Finished', fin.length + (fin.length === 1 ? ' book' : ' books') + ' · read and loved', fin, false);
      if (want.length) html += shelf('Up next', want.length + ' waiting for you', want, false);
      if (paused.length) html += shelf('On pause', paused.length + ' to pick up again', paused, false);
      if (!html) html = shelf('Your shelf', rd.length + ' in progress', rd, false);
      html += '<div class="bc-shelf"><div class="bc-plaque"><b>Add to your library</b><span>Every book you read counts</span></div><div class="bc-books"><div class="bk-slot"><button class="bk-ghost" data-act="add-book" aria-label="Add a book">' + ic('plus', 22) + '</button></div></div></div>';
    } else {
      html = shelf(ui.libStatus === 'all' ? 'Results' : STATUS_LABEL[ui.libStatus], list.length + (list.length === 1 ? ' book' : ' books'), sorted(list), true);
    }
    return '<div class="bc">' + html + '</div>';
  }

  function insights(all, st) {
    const max = Math.max.apply(null, st.last14.map(function (x) { return x.pages; }).concat([1]));
    const bars = '<div class="lb-bars">' + st.last14.map(function (x) {
      return '<div class="lb' + (x.d === D.today() ? ' today' : '') + '" title="' + x.pages + ' pages · ' + x.d + '"><span style="height:' + Math.max(x.pages ? 6 : 2, x.pages / max * 100) + '%"></span><em>' + D.parse(x.d).getDate() + '</em></div>';
    }).join('') + '</div>';
    const g = Object.keys(st.genres).map(function (k, i) { return { label: k, value: st.genres[k], color: S.BOOK_COLORS[i % S.BOOK_COLORS.length].a }; }).sort(function (a, b) { return b.value - a.value; });
    const rd = all.filter(function (b) { return b.status === 'reading'; });
    const left = rd.reduce(function (a, b) { return a + (b.pages || 0) * (100 - b.pct) / 100; }, 0);
    const pace = st.perDay >= 1 ? 'You read about <b>' + Math.round(st.perDay) + ' pages a day</b>. At that pace, your current books are done in <b>' + Math.max(1, Math.ceil(left / st.perDay)) + ' days</b> and you could finish about <b>' + Math.round(st.perDay * 365 / 280) + ' books a year</b>.' : 'Log a few pages and your reading pace shows up here.';
    return '<section class="lib-ins">' +
      '<div class="card"><div class="card-head"><span class="ch-ico" style="--c:#2f7cf6">' + ic('chart', 20) + '</span><div class="ch-txt"><h3>Pages per day</h3><p>Last 14 days · ' + st.last14.reduce(function (a, x) { return a + x.pages; }, 0) + ' pages</p></div></div>' + bars + '</div>' +
      '<div class="card"><div class="card-head"><span class="ch-ico" style="--c:#14b8a6">' + ic('grid', 20) + '</span><div class="ch-txt"><h3>Genres</h3><p>What fills your shelf</p></div></div><div class="gen-wrap"><div class="gen-d">' + C.donut(g, 120, 16) + '<b>' + all.length + '</b></div><ul class="gen-l">' + g.slice(0, 6).map(function (x) { return '<li><i style="background:' + x.color + '"></i>' + esc(x.label) + '<em>' + x.value + '</em></li>'; }).join('') + '</ul></div></div>' +
      '<div class="card pace"><div class="card-head"><span class="ch-ico" style="--c:#f0a30a">' + ic('zap', 20) + '</span><div class="ch-txt"><h3>Reading pace</h3><p>Based on the last two weeks</p></div></div><p class="pace-t">' + pace + '</p><p class="muted sm">Finishing a book earns +50 XP and +20 coins.</p></div></section>';
  }

  V.library = function () {
    const all = ST.get().books, st = ST.libStats();
    const head = '<header class="page-head"><div><h1>Your <em>library</em></h1><p>' + (all.length ? all.length + (all.length === 1 ? ' book' : ' books') + ' · ' + st.pages.toLocaleString() + ' pages read. Click a spine to open it.' : 'A cosy place for every book you read. Track the percent, rate it, keep quotes.') + '</p></div><div class="ph-right"><button class="btn btn-primary" data-act="add-book">' + ic('plus', 16) + 'Add book</button></div></header>';
    if (!all.length) {
      return '<div class="view lib-view">' + head + '<section class="card lib-empty"><div class="le-art">' + ['indigo', 'amber', 'rose'].map(function (c, i) { return book3d({ id: 'e' + i, title: ['Your', 'first', 'book'][i], author: '', pages: 250 + i * 60, pct: 20 + i * 30, status: 'reading', color: c, pattern: S.PATTERNS[i + 1], notes: [] }, 'spine', { noAct: true }); }).join('') + '</div><h3 class="serif-h">An empty shelf, <em>for now.</em></h3><p>Add a book you are reading, set how far you are as a percentage, and watch your shelf fill up.</p><div class="le-btns"><button class="btn btn-primary lg" data-act="add-book">' + ic('plus', 16) + 'Add your first book</button><button class="btn btn-ghost lg" data-act="add-sample-books">Add sample books</button></div></section></div>';
    }
    const reading = all.filter(function (b) { return b.status === 'reading'; });
    const showNow = ui.libStatus === 'all' && !(ui.libQ || '').trim();
    const tb = '<div class="lib-bar"><div class="chips">' + STATUS.map(function (s) {
      const n = s[0] === 'all' ? all.length : all.filter(function (b) { return b.status === s[0]; }).length;
      return '<button class="chip' + (ui.libStatus === s[0] ? ' on' : '') + '" data-act="lib-status" data-s="' + s[0] + '">' + s[1] + '<em>' + n + '</em></button>';
    }).join('') + '</div><div class="lib-tools"><label class="lib-search">' + ic('search', 16) + '<input class="input" data-input="lq" placeholder="Search title, author, genre" value="' + esc(ui.libQ) + '" aria-label="Search library"></label>' +
      '<select class="input lib-sort" data-input="lsort" aria-label="Sort books">' + [['shelf', 'Arrange by shelf'], ['recent', 'Recently added'], ['title', 'Title A–Z'], ['author', 'Author A–Z'], ['progress', 'Progress'], ['rating', 'Rating']].map(function (o) { return '<option value="' + o[0] + '"' + (ui.libSort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div></div>';
    return '<div class="view lib-view">' + head + tiles(st) + (showNow ? showcase(reading, st) : '') + tb + bookcase(all) + insights(all, st) + '</div>';
  };

  S.library = { book3d: book3d, stars: stars, dims: dims, bcol: bcol, STATUS_LABEL: STATUS_LABEL, eta: eta };
})(window.SOL);
