let page = 0;
const done = (day, id) => (D.marks[day] || []).includes(id);
function streak(id) {
  let i = done(daysAgo(0), id) ? 0 : 1, n = 0;
  while (done(daysAgo(i++), id)) n++;
  return n;
}
ACT.mark = d => {
  const [id, day] = d.id.split('|'), set = new Set(D.marks[day]);
  set.has(id) ? set.delete(id) : set.add(id);
  D.marks[day] = [...set]; save(); render();
};
ACT.page = d => { page = Math.max(0, page + Number(d.id)); render(); };
ACT.toggle = d => { const t = D.tasks.find(t => t.id === d.id); t.done = !t.done; save(); render(); };
const bars = (values, max, unit) => `<div class="bars">${values.map(([v, label]) => `<div><small>${Math.round(v)}${unit}</small><i style="height:${Math.min(70, v / max * 70)}px"></i><small>${label}</small></div>`).join('')}</div>`;

VIEWS.today = () => {
  const today = dayKey(), count = D.habits.filter(h => done(today, h.id)).length;
  const days = [...Array(14)].map((_, i) => daysAgo(13 - i + page * 14));
  const weeks = [...Array(8)].map((_, i) => {
    const w = 7 - i;
    const hits = [...Array(7)].reduce((s, _, j) => s + D.habits.filter(h => done(daysAgo(w * 7 + j), h.id)).length, 0);
    return [hits / 49 * 100, w ? `-${w}w` : 'Now'];
  });
  const kcal = D.food.filter(f => f.date === today).reduce((s, f) => s + Number(f.kcal), 0);
  const open = D.tasks.filter(t => !t.done).length;
  return `<section><h2>${D.profile.name ? esc(D.profile.name) + ', ' : ''}${count} of 7 habits done today</h2>
<small>${kcal} of ${esc(D.profile.kcal)} kcal logged. ${open} open tasks.</small></section>
<section><div class="head"><h2>Habits</h2><span>${btn('Earlier', 'page', '', 1)} ${btn('Later', 'page', '', -1)}</span></div>
<small>${days[0]} to ${days[13]}. Tap a day to mark or unmark it.</small>
${D.habits.map(h => {
  const rate = Math.round([...Array(30)].filter((_, i) => done(daysAgo(i), h.id)).length / 30 * 100);
  return `<div class="row"><div>${esc(h.name)}<small>${streak(h.id)} day streak, ${rate}% of last 30 days</small></div>${btn('Edit', 'edit', 'habits', h.id)}
<div class="grid">${days.map(day => `<button class="${done(day, h.id) ? 'on' : ''}" data-a="mark" data-id="${esc(h.id)}|${day}" aria-label="${esc(h.name)} ${day}" aria-pressed="${done(day, h.id)}">${Number(day.slice(8))}</button>`).join('')}</div></div>`;
}).join('')}</section>
<section><h2>Weekly completion</h2>${bars(weeks, 100, '%')}</section>`;
};

VIEWS.life = () =>
  list('Goals', 'goals', D.goals, g => `${esc(g.name)}<small>${esc(g.area)} ${esc(g.due)}</small><progress max="100" value="${Number(g.progress) || 0}"></progress>`) +
  list('Tasks', 'tasks', [...D.tasks].sort((a, b) => !!a.done - !!b.done), t => `${t.done ? `<s>${esc(t.name)}</s>` : esc(t.name)}<small>${esc(t.area)} ${esc(t.due)}</small>`, t => btn(t.done ? 'Reopen' : 'Done', 'toggle', '', t.id)) +
  list('Journal', 'notes', [...D.notes].sort((a, b) => b.date.localeCompare(a.date)), n => `${esc(n.name)}<small>${esc(n.date)}, mood: ${esc(n.mood)}</small>`);
