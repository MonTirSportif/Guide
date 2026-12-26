/* Pont de l'administration des matchs (admin-pont.html, en cadre invisible sur prov.montirsportif.com).
   La connexion au compte MonTirSportif est gardée ici, sur le guide : elle n'est jamais envoyée au site prov.
   La fonction insc-admin vérifie elle-même le compte et la liste des administrateurs : ce pont n'accorde aucun droit.
   Message reçu : { mts: 'adm', n, corps: { action, id?, p? }, affiche?: { fichier } | { retirer: true } }
   Réponse      : { mts: 'adm', n, code, d } ; code 0 : pas de réseau, 401 : non connecté, 403 : non administrateur */
(function () {
  'use strict';
  if (window.parent === window) return;
  var PROV = 'https://prov.montirsportif.com';
  var URL_F = 'https://jxubyokjdhvrdthnpaze.supabase.co/functions/v1/insc-admin';
  var sb = window.supabase && window.supabase.createClient('https://usubspvspiuqirugdurj.supabase.co', 'sb_publishable_7ebnCy3RhxWwxb75Jo8YBw_7hDN-Fkw',
    { auth: { flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  function appeler(m) {
    if (!sb) return Promise.resolve({ code: 0 });
    return sb.auth.getSession().then(function (r) {
      var s = r.data && r.data.session; if (!s) return { code: 401 };
      var h = { Authorization: 'Bearer ' + s.access_token }, corps;
      if (m.affiche) {
        corps = new FormData(); corps.append('action', 'match-affiche'); corps.append('id', m.corps.id);
        if (m.affiche.fichier) corps.append('fichier', m.affiche.fichier, 'affiche'); else corps.append('retirer', '1');
      } else { h['Content-Type'] = 'application/json'; corps = JSON.stringify(m.corps); }
      return fetch(URL_F, { method: 'POST', headers: h, body: corps }).then(function (x) {
        return x.json().catch(function () { return {}; }).then(function (d) { return { code: x.status, d: d }; });
      });
    }).catch(function () { return { code: 0 }; });
  }
  window.addEventListener('message', function (e) {
    var m = e.data; if (e.origin !== PROV || e.source !== window.parent || !m || m.mts !== 'adm' || !m.corps) return;
    appeler(m).then(function (r) { window.parent.postMessage({ mts: 'adm', n: m.n, code: r.code, d: r.d }, PROV); });
  });
  window.parent.postMessage({ mts: 'adm', pret: true }, PROV);
})();
