// Adds (sign 1) or removes (sign -1) a meal's amount from the inventory
function stock(meal, sign) {
  const p = D.pantry.find(p => p.id === meal?.item);
  if (p) p.qty = Math.max(0, +(Number(p.qty) + sign * (Number(meal.used) || 0)).toFixed(2));
}
VIEWS.food = () => {
  const total = (day, f) => D.food.filter(x => x.date === day).reduce((s, x) => s + (Number(x[f]) || 0), 0);
  const week = [...Array(7)].map((_, i) => [total(daysAgo(6 - i), 'kcal'), daysAgo(6 - i).slice(8)]);
  const soon = daysAgo(-3);
  return `<section><h2>Today: ${total(dayKey(), 'kcal')} kcal, ${total(dayKey(), 'protein')} g protein</h2>${bars(week, Math.max(Number(D.profile.kcal) || 1, ...week.map(w => w[0])), '')}</section>` +
    list('Food log', 'food', [...D.food].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 50), f => `${esc(f.name)}<small>${esc(f.date)} ${esc(f.meal)}: ${esc(f.kcal || 0)} kcal, ${esc(f.protein || 0)} g protein</small>`) +
    list('Inventory', 'pantry', D.pantry, p => {
      const warn = [Number(p.qty) <= Number(p.low) && 'Low stock', p.expires && p.expires <= soon && (p.expires < dayKey() ? 'Expired' : 'Expires soon')].filter(Boolean).join(', ');
      return `${esc(p.name)}<small>${esc(p.qty)} ${esc(p.unit)} ${esc(p.expires)}</small><small class="warn">${warn}</small>`;
    });
};
