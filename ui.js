const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ACT = {}, VIEWS = {};
let timer;
function toast(msg) { $('#toast').textContent = msg; clearTimeout(timer); timer = setTimeout(() => $('#toast').textContent = '', 4000); }
const AREAS = ['Health','Work','Money','Relationships','Learning','Home'];
// [key, label, input type or list of options]
const FORMS = {
  habits: [['name','Habit name','text']],
  goals: [['name','Goal','text'],['area','Area',AREAS],['progress','Progress %','number'],['due','Target date','date']],
  tasks: [['name','Task','text'],['area','Area',AREAS],['due','Due date','date']],
  notes: [['date','Date','date'],['mood','Mood',['Great','Good','Okay','Low']],['name','What happened today?','textarea']],
  food: [['name','Food','text'],['date','Date','date'],['meal','Meal',['Breakfast','Lunch','Dinner','Snack']],['kcal','Calories','number'],['protein','Protein (g)','number'],['item','Take from inventory','pantry'],['used','Amount used','number']],
  pantry: [['name','Item','text'],['qty','Quantity','number'],['unit','Unit','text'],['low','Low stock at','number'],['expires','Expires','date']],
  acts: [['name','Activity','text'],['date','Date','date'],['type','Sport','text'],['km','Distance (km)','number'],['min','Minutes','number'],['elev','Elevation (m)','number'],['hr','Average heart rate','number']]
};
function openForm(k, id) {
  const old = D[k].find(r => r.id === id) || { date: dayKey() };
  $('#form').innerHTML = `<h2>${id ? 'Edit' : 'Add'}</h2>` + FORMS[k].map(([f, label, t]) => {
    const v = esc(old[f]);
    let el;
    if (t === 'textarea') el = `<textarea name="${f}" rows="4" required>${v}</textarea>`;
    else if (t === 'pantry' || Array.isArray(t)) {
      const opts = t === 'pantry' ? [['', 'None'], ...D.pantry.map(p => [p.id, p.name])] : t.map(o => [o, o]);
      el = `<select name="${f}">${opts.map(([val, text]) => `<option value="${esc(val)}" ${val === old[f] ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select>`;
    } else el = `<input name="${f}" type="${t}" value="${v}" ${t === 'number' ? 'min="0" step="any"' : ''} ${f === 'name' || f === 'date' ? 'required' : ''}>`;
    return `<label>${label}${el}</label>`;
  }).join('') + '<button class="main">Save</button> <button value="cancel" formnovalidate>Cancel</button>';
  $('#form').onsubmit = e => {
    if (e.submitter?.value === 'cancel') return;
    const rec = { ...old, id: id || uid(), ...Object.fromEntries(new FormData(e.target)) };
    if (k === 'food') { stock(old, 1); stock(rec, -1); }
    const i = D[k].findIndex(r => r.id === id);
    i < 0 ? D[k].push(rec) : D[k][i] = rec;
    save(); render();
  };
  $('#dlg').showModal();
}
const btn = (label, a, k = '', id = '', cls = '') => `<button type="button" class="${cls}" data-a="${a}" data-k="${k}" data-id="${esc(id)}">${label}</button>`;
function list(title, k, rows, text, extra = () => '') {
  return `<section><div class="head"><h2>${title}</h2>${btn('Add', 'add', k, '', 'main')}</div>` +
    (rows.map(r => `<div class="row"><div>${text(r)}</div>${extra(r)}${btn('Edit', 'edit', k, r.id)}${btn('Delete', 'del', k, r.id)}</div>`).join('') || '<small>Nothing here yet. Use Add to create the first entry.</small>') + '</section>';
}
ACT.add = d => openForm(d.k);
ACT.edit = d => openForm(d.k, d.id);
ACT.del = d => {
  if (!confirm('Delete this entry?')) return;
  if (d.k === 'food') stock(D.food.find(r => r.id === d.id), 1);
  D[d.k] = D[d.k].filter(r => r.id !== d.id); save(); render();
};
