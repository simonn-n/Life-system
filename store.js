const KEY = 'lifeSystem', SKEY = 'lifeSystemStrava';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const daysAgo = n => { const d = new Date(); d.setDate(d.getDate() - n); return dayKey(d); };
const LISTS = ['habits','goals','tasks','notes','food','pantry','acts'];
const fresh = () => ({ v: 1, profile: { name: '', kcal: 2200 }, marks: {},
  habits: ['Sleep 7+ hours','Move 30 minutes','Drink water','Read','Plan the day','Eat vegetables','No phone in bed'].map((name, i) => ({ id: 'h' + i, name })),
  goals: [], tasks: [], notes: [], food: [], pantry: [], acts: [] });
const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) || fallback; } catch { return fallback; } };
let D = read(KEY, fresh()), S = read(SKEY, {});
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(D)); localStorage.setItem(SKEY, JSON.stringify(S)); }
  catch { toast('Could not save. Browser storage is full or blocked.'); }
}
function exportData() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(D, null, 2)], { type: 'application/json' }));
  a.download = `life-system-${dayKey()}.json`; a.click(); URL.revokeObjectURL(a.href);
}
async function importData(file) {
  try {
    const x = JSON.parse(await file.text());
    const ok = x.v === 1 && x.profile && x.marks && LISTS.every(k => Array.isArray(x[k]) && x[k].every(r => r && r.id)) && x.habits.length === 7;
    if (!ok) throw 0;
    if (!confirm('Replace all current data with this file?')) return;
    D = x; save(); render(); toast('Data imported');
  } catch { toast('That file is not a Life System export.'); }
}
