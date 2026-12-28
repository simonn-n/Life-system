VIEWS.settings = () => `
<section><h2>Profile</h2><form id="profile">
<label>Your name<input name="name" value="${esc(D.profile.name)}"></label>
<label>Daily calorie goal<input name="kcal" type="number" min="0" value="${esc(D.profile.kcal)}"></label>
<button class="main">Save profile</button></form></section>
<section><h2>Strava connection</h2>
<small>Create an app at strava.com/settings/api and set the callback domain to ${esc(location.hostname || 'localhost')}.</small>
<form id="keys"><label>Client ID<input name="id" value="${esc(S.id)}" inputmode="numeric"></label>
<label>Client Secret<input name="secret" type="password" value="${esc(S.secret)}"></label>
<button class="main">Save keys</button> ${S.refresh ? btn('Disconnect Strava', 'disconnect') : btn('Connect with Strava', 'connect')}</form></section>
<section><h2>Your data</h2><small>Stored in this browser only. Exports leave out Strava keys and tokens.</small>
<p>${btn('Export JSON', 'export')}</p>
<label>Import JSON<input type="file" id="file" accept=".json"></label>
${btn('Erase all data', 'erase', '', '', 'warn')}</section>`;
ACT.export = exportData;
ACT.erase = () => {
  if (!confirm('Erase all data and Strava keys from this browser?')) return;
  D = fresh(); S = {}; save(); render();
};
document.addEventListener('submit', e => {
  if (!['profile', 'keys'].includes(e.target.getAttribute('id'))) return;
  e.preventDefault();
  const values = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, v.trim()]));
  e.target.getAttribute('id') === 'keys' ? Object.assign(S, values) : Object.assign(D.profile, values);
  save(); render(); toast('Saved');
});
document.addEventListener('change', e => { if (e.target.id === 'file' && e.target.files[0]) importData(e.target.files[0]); });
