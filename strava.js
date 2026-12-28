// On localhost, requests go through server.js to avoid browser CORS limits
const via = (host, path) => location.hostname === 'localhost' ? `/proxy/${host}${path}` : `https://${host}${path}`;
const redirectUri = () => location.origin + location.pathname;
async function call(host, path, options) {
  const res = await fetch(via(host, path), options);
  if (!res.ok) throw new Error(`Strava answered ${res.status}`);
  return res.status === 204 ? {} : res.json().catch(() => ({}));
}
async function token(params) {
  const t = await call('www.strava.com', '/oauth/token', { method: 'POST', body: new URLSearchParams({ client_id: S.id, client_secret: S.secret, ...params }) });
  if (!t.access_token) throw new Error('No access token returned');
  Object.assign(S, { access: t.access_token, refresh: t.refresh_token, exp: t.expires_at });
  if (t.athlete) S.name = t.athlete.firstname;
  save();
}
ACT.connect = () => {
  if (!S.id || !S.secret) { location.hash = 'settings'; return toast('Add your Client ID and Client Secret first.'); }
  if (location.protocol === 'file:') return toast('Run "node server.js" to connect Strava.');
  S.state = uid(); save();
  location.href = 'https://www.strava.com/oauth/authorize?' + new URLSearchParams({ client_id: S.id, redirect_uri: redirectUri(), response_type: 'code', scope: 'activity:read_all', state: S.state });
};
async function finishConnect() {
  const q = new URLSearchParams(location.search);
  if (!q.has('state')) return;
  history.replaceState(null, '', location.pathname + '#training');
  if (q.get('state') !== S.state || !q.get('code')) return toast('Strava connection was not completed.');
  if (!q.get('scope')?.includes('activity:read')) return toast('Allow activity access to import your training.');
  try { await token({ grant_type: 'authorization_code', code: q.get('code') }); await sync(); }
  catch (e) { toast('Could not connect: ' + e.message); }
}
async function sync() {
  try {
    if (!S.refresh) return ACT.connect();
    toast('Syncing with Strava');
    if (S.exp < Date.now() / 1000 + 60) await token({ grant_type: 'refresh_token', refresh_token: S.refresh });
    let added = 0;
    for (let page = 1; page <= 10; page++) {
      const rows = await call('www.api-v3.strava.com', `/athlete/activities?per_page=200&page=${page}`, { headers: { Authorization: 'Bearer ' + S.access } });
      for (const a of rows) {
        const rec = { id: 's' + a.id, name: a.name, date: a.start_date_local.slice(0, 10), type: a.sport_type, km: +(a.distance / 1000).toFixed(2), min: Math.round(a.moving_time / 60), elev: Math.round(a.total_elevation_gain), hr: a.average_heartrate || '' };
        const i = D.acts.findIndex(x => x.id === rec.id);
        i < 0 ? (D.acts.push(rec), added++) : D.acts[i] = rec;
      }
      if (rows.length < 200) break;
    }
    S.last = new Date().toLocaleString(); save(); render(); toast(`Sync done. ${added} new activities.`);
  } catch (e) { toast('Sync failed: ' + e.message); }
}
ACT.sync = sync;
ACT.disconnect = async () => {
  try {
    await call('www.strava.com', '/oauth/revoke', { method: 'POST', headers: { Authorization: 'Basic ' + btoa(`${S.id}:${S.secret}`) }, body: new URLSearchParams({ token: S.refresh }) });
    toast('Strava disconnected');
  } catch { toast('Removed here. Also revoke access in your Strava settings.'); }
  S = { id: S.id, secret: S.secret }; save(); render();
};
VIEWS.training = () => {
  const weeks = [...Array(8)].map((_, i) => {
    const w = 7 - i, from = daysAgo(w * 7 + 6), to = daysAgo(w * 7);
    return [D.acts.filter(a => a.date >= from && a.date <= to).reduce((s, a) => s + (Number(a.min) || 0), 0) / 60, w ? `-${w}w` : 'Now'];
  });
  return `<section><div class="head"><h2>Training hours per week</h2>${S.refresh ? btn('Sync Strava', 'sync', '', '', 'main') : btn('Connect with Strava', 'connect', '', '', 'main')}</div>
<small>${S.refresh ? `Connected ${esc(S.name)}. Last sync: ${esc(S.last || 'never')}` : 'Strava is not connected.'}</small>${bars(weeks, Math.max(1, ...weeks.map(w => w[0])), 'h')}</section>` +
    list('Activities', 'acts', [...D.acts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 100), a => `${esc(a.name)}<small>${esc(a.date)} ${esc(a.type)}: ${esc(a.km || 0)} km, ${esc(a.min || 0)} min, ${esc(a.elev || 0)} m up${a.hr ? `, ${esc(a.hr)} bpm` : ''}</small>`);
};
