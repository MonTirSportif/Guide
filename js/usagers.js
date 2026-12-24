/* Page « L'activité des sites » : nombre d'usagers inscrits (SQ · total), fonction nb_usagers de Supabase
   (voir outils/compteur.sql). Même affichage que dans js/a-propos.js, encore utilisé par les pages traduites. */
(function () {
  var el = document.getElementById('ap-nb'); if (!el || !window.fetch) return;
  fetch('https://usubspvspiuqirugdurj.supabase.co/rest/v1/rpc/nb_usagers', { method: 'POST', headers: { apikey: 'sb_publishable_7ebnCy3RhxWwxb75Jo8YBw_7hDN-Fkw', 'Content-Type': 'application/json' }, body: '{}' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (n) {
      var sq = Number(n && n.sq) || 0, total = Number(n && n.total) || 0; if (!total) return;
      el.innerHTML = '<span title="SQ">' + sq.toLocaleString('fr') + '</span> · <span title="Total">' + total.toLocaleString('fr') + '</span>'; el.hidden = false;
    }).catch(function () {});
})();
