/* Solstice — smart suggestions computed from your own data */
window.SOL = window.SOL || {};
(function (S) {
  'use strict';
  const D = S.d, ST = S.store;
  const DOW = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
  const TOD = { morning: 'mornings', afternoon: 'afternoons', evening: 'evenings', anytime: 'flexible habits' };

  S.insights = function () {
    const out = [];
    const act = ST.active();
    const t = D.today();
    const hr = new Date().getHours();

    if (!act.length) {
      return [{ id: 'start', icon: 'sparkle', color: 'violet', title: 'Plant your first habit', body: 'Start tiny. One small daily action is worth more than a perfect plan. Pick an idea below or create your own.', pri: 100, action: { label: 'New habit', act: 'new-habit' } }];
    }

    // 1. streaks at risk
    act.map(function (h) { return { h: h, s: ST.streak(h) }; })
      .filter(function (x) { return x.s >= 3 && ST.status(x.h, t) === 'pending'; })
      .sort(function (a, b) { return b.s - a.s; }).slice(0, 2)
      .forEach(function (x) {
        out.push({
          id: 'risk' + x.h.id, icon: 'flame', color: 'orange',
          title: x.h.name + ': ' + x.s + '-day streak on the line',
          body: hr >= 18 ? 'Evening is here. A quick session keeps the chain unbroken.' : 'Finish it today and the chain keeps growing. Never miss twice.',
          pri: hr >= 18 ? 100 : 70, action: { label: 'Open habit', act: 'open-habit', id: x.h.id }
        });
      });

    // 2. nearly a perfect day
    const info = ST.dayInfo(t);
    if (info.total > 1 && info.total - info.done > 0 && info.total - info.done <= 2) {
      out.push({ id: 'near', icon: 'sun', color: 'amber', title: (info.total - info.done === 1 ? 'One' : 'Two') + ' more for a perfect day', body: 'You have already done ' + info.done + ' of ' + info.total + '. Finish the rest to earn the +25 XP perfect-day bonus.', pri: 88, action: { label: 'See today', act: 'nav', view: 'today' } });
    }

    // 3. momentum
    const w1 = ST.rangeRate(D.addDays(t, -6), t), w0 = ST.rangeRate(D.addDays(t, -13), D.addDays(t, -7));
    if (w1.pct != null && w0.pct != null) {
      const diff = w1.pct - w0.pct;
      if (diff >= 8) out.push({ id: 'up', icon: 'arrowUp', color: 'green', title: 'Momentum is building', body: 'You are up ' + diff + ' points on last week (' + w1.pct + '% vs ' + w0.pct + '%). Whatever you changed, keep it.', pri: 60 });
      else if (diff <= -8) out.push({ id: 'down', icon: 'arrowDown', color: 'rose', title: 'This week is slipping', body: 'Completion is down ' + Math.abs(diff) + ' points on last week. Pick one habit to protect and let the rest be imperfect.', pri: 72 });
    }

    // 4. weakest weekday
    const wd = ST.weekdayRates(56).filter(function (x) { return x.n >= 3; });
    if (wd.length >= 5) {
      const lo = wd.reduce(function (a, b) { return b.pct < a.pct ? b : a; });
      const hi = wd.reduce(function (a, b) { return b.pct > a.pct ? b : a; });
      if (hi.pct - lo.pct >= 18) {
        out.push({ id: 'wd', icon: 'calendar', color: 'indigo', title: DOW[lo.dow] + ' are your hardest day', body: 'You finish ' + lo.pct + '% on ' + DOW[lo.dow] + ' versus ' + hi.pct + '% on ' + DOW[hi.dow] + '. Lower a target on that day or schedule your easiest habits then.', pri: 66 });
      }
    }

    // 5. struggling habit
    const rates = act.map(function (h) { return { h: h, r: ST.rate(h, D.addDays(t, -14), D.addDays(t, -1)) }; }).filter(function (x) { return x.r.total >= 6; });
    const weak = rates.filter(function (x) { return x.r.pct < 45; }).sort(function (a, b) { return a.r.pct - b.r.pct; })[0];
    if (weak) {
      out.push({
        id: 'weak' + weak.h.id, icon: 'target', color: 'rose',
        title: weak.h.name + ' needs a smaller start',
        body: 'Only ' + weak.r.pct + '% in the last two weeks. Shrink it until it feels almost too easy' + (weak.h.type === 'count' ? ' (try ' + Math.max(1, Math.round(weak.h.target / 2)) + ' ' + (weak.h.unit || 'times') + ') ' : ' ') + 'and build back up.',
        pri: 78, action: weak.h.type === 'count' && weak.h.target > 1 ? { label: 'Halve the goal', act: 'halve', id: weak.h.id } : { label: 'Edit habit', act: 'edit-habit', id: weak.h.id }
      });
    }

    // 6. strongest habit + stacking idea
    const strong = rates.filter(function (x) { return x.r.pct >= 85; }).sort(function (a, b) { return b.r.pct - a.r.pct; })[0];
    if (strong) {
      let body = strong.h.name + ' is rock solid at ' + strong.r.pct + '%.';
      if (weak && weak.h.id !== strong.h.id) body += ' Try habit stacking: do ' + weak.h.name + ' right after ' + strong.h.name + '.';
      else body += ' Use it as an anchor to attach a brand new habit.';
      out.push({ id: 'strong', icon: 'award', color: 'green', title: 'Your anchor habit', body: body, pri: 52, action: { label: 'Open habit', act: 'open-habit', id: strong.h.id } });
    }

    // 7. time of day
    const tr = ST.todRates(30), keys = Object.keys(tr).filter(function (k) { return tr[k].total >= 10; });
    if (keys.length >= 2) {
      const best = keys.reduce(function (a, b) { return tr[b].pct > tr[a].pct ? b : a; });
      const worst = keys.reduce(function (a, b) { return tr[b].pct < tr[a].pct ? b : a; });
      if (tr[best].pct - tr[worst].pct >= 18) {
        out.push({ id: 'tod', icon: best === 'morning' ? 'sunrise' : best === 'evening' ? 'moon' : 'sun', color: 'blue', title: 'You win your ' + TOD[best], body: 'You complete ' + tr[best].pct + '% of ' + TOD[best] + ' habits but only ' + tr[worst].pct + '% of ' + TOD[worst] + '. Try moving one habit into your strong window.', pri: 50 });
      }
    }

    // 8. mood link
    const hi = [], lo = [];
    for (const d in ST.get().moods) {
      const i = ST.dayInfo(d);
      if (i.pct == null) continue;
      (i.pct >= 80 ? hi : i.pct < 50 ? lo : []).push(ST.get().moods[d].v);
    }
    if (hi.length >= 4 && lo.length >= 4) {
      const avg = function (a) { return a.reduce(function (x, y) { return x + y; }, 0) / a.length; };
      const a = avg(hi), b = avg(lo);
      if (a - b >= 0.4) out.push({ id: 'mood', icon: 'smile', color: 'pink', title: 'Good habits, good mood', body: 'On days you finish 80%+ of your habits your mood averages ' + a.toFixed(1) + '/5, compared to ' + b.toFixed(1) + '/5 on harder days.', pri: 48 });
    }

    // 9. close to a milestone
    act.forEach(function (h) {
      const s = ST.streak(h), next = S.MILESTONES.find(function (m) { return m > s; });
      if (s > 0 && next && next - s <= 2) {
        out.push({ id: 'ms' + h.id, icon: 'trophy', color: 'amber', title: (next - s) + ' day' + (next - s > 1 ? 's' : '') + ' to a ' + next + '-day streak', body: h.name + ' is at ' + s + ' days. Keep going and you will unlock a celebration.', pri: 64, action: { label: 'Open habit', act: 'open-habit', id: h.id } });
      }
    });

    // 10. portfolio size
    if (act.length > 8) out.push({ id: 'many', icon: 'target', color: 'violet', title: 'Consider fewer habits', body: 'You are tracking ' + act.length + ' habits. Most people stick with three to six. Archive the least important ones to focus.', pri: 40 });
    if (act.length < 3) out.push({ id: 'few', icon: 'plus', color: 'blue', title: 'Add a companion habit', body: 'Habits reinforce each other. Pair your habit with one small companion in a different part of the day.', pri: 35, action: { label: 'Browse ideas', act: 'nav', view: 'ideas' } });

    if (!out.length) out.push({ id: 'ok', icon: 'sparkle', color: 'violet', title: 'Keep collecting data', body: 'After a week or two of check-ins Solstice will start spotting your patterns and giving you personal advice.', pri: 10 });

    return out.sort(function (a, b) { return b.pri - a.pri; }).slice(0, 8);
  };
})(window.SOL);
