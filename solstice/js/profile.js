/* Solstice — profiles: avatar + profile page */
window.SOL = window.SOL || {};
(function (S) {
  'use strict';
  const D = S.d, ST = S.store, V = S.views, ic = S.icon, C = S.charts, esc = V.esc, fmt = V.fmt;

  S.AVATAR_ICONS = ['', 'smile', 'leaf', 'flame', 'mountain', 'sun', 'moon', 'star', 'heart', 'zap', 'sparkle', 'trophy'];

  S.avatar = function (u, size, cls) {
    u = u || {}; size = size || 40;
    const c = S.colorHex(u.color || 'indigo');
    let inner;
    if (u.photo) inner = '<img src="' + u.photo + '" alt="">';
    else if (u.icon) inner = ic(u.icon, Math.round(size * 0.46));
    else if (u.name && u.name.trim()) inner = '<b>' + esc(u.name.trim()[0].toUpperCase()) + '</b>';
    else inner = ic('smile', Math.round(size * 0.46));
    return '<span class="avatar ' + (cls || '') + '" style="--s:' + size + 'px;--c:' + c + '">' + inner + '</span>';
  };

  function stat(icon, color, big, label) {
    return '<div class="pf-stat" style="--c:' + color + '"><span class="tile-ico">' + ic(icon, 18) + '</span><b>' + big + '</b><span>' + label + '</span></div>';
  }

  function viewProfile() {
    const st = ST.get(), u = st.user, tot = ST.totals(), t = D.today(), lv = tot.lv;
    const col = S.colorHex(u.color || 'indigo');
    const badges = ST.badgeList(), earned = badges.filter(function (b) { return b.unlocked; }).sort(function (a, b) { return b.unlocked - a.unlocked; });
    const joined = u.joined || ST.firstDate() || t, days = Math.max(1, D.diffDays(joined, t) + 1);
    const act = ST.active();
    const rate30 = tot.rate30;

    // journey
    const jr = [{ ts: D.parse(joined).getTime(), icon: 'sparkle', color: '#7c5cf0', title: 'Joined Solstice', sub: 'Day one of your journey' }];
    let firstLog = null; for (const d in st.logs) if (!firstLog || d < firstLog) firstLog = d;
    if (firstLog) jr.push({ ts: D.parse(firstLog).getTime() + 1, icon: 'check', color: '#10a56b', title: 'First check-in', sub: fmt(firstLog, { day: 'numeric', month: 'long', year: 'numeric' }) });
    earned.forEach(function (b) { jr.push({ ts: b.unlocked, icon: b.icon, color: S.colorHex(b.color), title: 'Badge: ' + b.name, sub: b.desc }); });
    jr.sort(function (a, b) { return b.ts - a.ts; });
    const journey = jr.slice(0, 7).map(function (x) {
      return '<div class="tl" style="--c:' + x.color + '"><span class="tl-dot">' + ic(x.icon, 15) + '</span><div><b>' + esc(x.title) + '</b><span>' + esc(x.sub) + '</span></div><time>' + fmt(D.ymd(new Date(x.ts)), { day: 'numeric', month: 'short', year: 'numeric' }) + '</time></div>';
    }).join('');

    // habit portfolio
    const port = act.slice().sort(function (a, b) { return ST.streak(b) - ST.streak(a); }).map(function (h) {
      const r = ST.rate(h, D.addDays(t, -29), t);
      return '<div class="pf-hab" style="--c:' + V.hex(h) + '" data-act="open-habit" data-id="' + h.id + '" role="button" tabindex="0"><span class="hc-ico sm">' + ic(h.icon, 17) + '</span><div><b>' + esc(h.name) + '</b><span>' + esc(h.category) + '</span></div><div class="mini-r">' + C.ring(r.pct || 0, { size: 38, stroke: 5, color: V.hex(h) }) + '<em>' + (r.pct == null ? '–' : r.pct) + '</em></div></div>';
    }).join('');

    const showcase = earned.slice(0, 6).map(function (b) {
      return '<div class="sc-badge" style="--c:' + S.colorHex(b.color) + '" title="' + esc(b.desc) + '"><span class="b-ico">' + ic(b.icon, 22) + '</span><b>' + b.name + '</b></div>';
    }).join('');

    const profs = ST.profiles();
    const mgr = profs.map(function (p) {
      return '<div class="prow' + (p.active ? ' on' : '') + '">' + S.avatar(p.user, 42) + '<div><b>' + esc(p.user.name || 'New profile') + '</b><span>' + p.habits + ' active habit' + (p.habits === 1 ? '' : 's') + '</span></div>' +
        (p.active ? '<em class="pill hot" style="background:color-mix(in srgb,var(--accent) 14%,var(--surface));color:var(--accent)">Active</em>' : '<button class="btn btn-soft sm" data-act="switch-profile" data-id="' + p.id + '">Switch</button>') +
        (profs.length > 1 ? '<button class="icon-btn" data-act="delete-profile" data-id="' + p.id + '" aria-label="Delete profile">' + ic('trash', 16) + '</button>' : '') + '</div>';
    }).join('');

    return '<div class="view profile">' +
      '<section class="pf-cover" style="--c:' + col + '"><i class="pf-b1"></i><i class="pf-b2"></i><i class="pf-b3"></i>' +
      '<div class="pf-id">' + S.avatar(u, 118, 'ring-white') + '<div class="pf-who"><span class="pf-lvl">' + ic('award', 14) + 'Level ' + lv.level + ' · ' + lv.title + '</span><h1>' + (u.name ? esc(u.name) : 'Your <em>profile</em>') + '</h1>' +
      '<p>' + (u.bio ? esc(u.bio) : 'Add a short bio so this space feels like yours.') + '</p><div class="pf-chips"><span>' + ic('calendar', 14) + 'Since ' + fmt(joined, { month: 'long', year: 'numeric' }) + '</span><span>' + ic('clock', 14) + days + ' day' + (days === 1 ? '' : 's') + ' on the journey</span><span>' + ic('coin', 14) + tot.coins + ' coins</span></div></div></div>' +
      '<div class="pf-actions"><button class="btn btn-white" data-act="edit-profile">' + ic('edit', 15) + 'Edit profile</button><button class="btn btn-glass2" data-act="copy-summary">' + ic('send', 15) + 'Share progress</button><button class="btn btn-glass2" data-act="nav" data-view="settings">' + ic('sliders', 15) + 'Settings</button></div></section>' +
      '<div class="pf-stats">' + stat('check', '#10a56b', tot.done, 'Check-ins') + stat('flame', '#f97316', tot.bestStreak + 'd', 'Best streak') + stat('sun', '#f0a30a', tot.perfectDays, 'Perfect days') + stat('award', '#7c5cf0', tot.badges + '/' + badges.length, 'Badges') + stat('target', '#2f7cf6', rate30 == null ? '–' : rate30 + '%', '30-day rate') + stat('grid', '#ec4899', act.length, 'Active habits') + '</div>' +
      '<div class="pf-grid"><div class="pf-col">' +
      '<section class="card pf-focus">' + V.cardHead('target', col, 'My focus', 'Why you are doing this', '<button class="icon-btn" data-act="edit-profile" aria-label="Edit focus">' + ic('edit', 16) + '</button>') + '<blockquote class="' + (u.goal ? '' : 'muted') + '">' + (u.goal ? '“' + esc(u.goal) + '”' : 'Write the reason you started. It helps on the hard days.') + '</blockquote>' +
      '<div class="xp-line"><div class="xp-top"><b>Level ' + lv.level + '</b><span>' + tot.xp + ' XP · ' + (lv.next - tot.xp) + ' to level ' + (lv.level + 1) + '</span></div><div class="bar"><i style="width:' + lv.pct + '%"></i></div></div></section>' +
      '<section class="card">' + V.cardHead('award', '#f0a30a', 'Badge showcase', earned.length + ' of ' + badges.length + ' unlocked', '<button class="btn btn-soft sm" data-act="nav" data-view="rewards">All</button>') + (showcase ? '<div class="showcase">' + showcase + '</div>' : '<p class="muted pad">Complete habits to unlock your first badge.</p>') + '</section>' +
      '<section class="card">' + V.cardHead('flame', '#f97316', 'Activity', 'Your last 26 weeks') + V.heatmap(function (d) { return V.pctLevel(ST.dayInfo(d).pct); }, 17, 'var(--accent)') + '</section>' +
      '</div><div class="pf-col">' +
      '<section class="card">' + V.cardHead('grid', '#3b4bf0', 'Habit portfolio', 'Streak order · ring shows 30-day rate') + (port ? '<div class="pf-habs">' + port + '</div>' : '<p class="muted pad">No active habits yet.</p>') + '</section>' +
      '<section class="card">' + V.cardHead('clock', '#7c5cf0', 'Your journey', 'Milestones along the way') + '<div class="timeline">' + journey + '</div></section>' +
      '<section class="card">' + V.cardHead('users', '#10a56b', 'Profiles on this device', 'Each profile keeps its own habits and history', '<button class="btn btn-primary sm" data-act="add-profile">' + ic('plus', 14) + 'Add</button>') + '<div class="prows">' + mgr + '</div></section>' +
      '</div></div></div>';
  }
  V.profile = viewProfile;
})(window.SOL);
