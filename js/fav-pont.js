/* Pont des favoris (fav-pont.html, en cadre invisible sur les sites MonTirSportif).
   Répond aux messages des pages *.montirsportif.com : liste, basculer, ajouter, retirer.
   Prévient les pages ouvertes quand la liste change (autre onglet, Mon espace, synchronisation). */
(function () {
  'use strict';
  var F = window.MTS_FAV; if (!F || window.parent === window) return;
  var OK = /^https:\/\/([a-z0-9-]+\.)*montirsportif\.(com|fr)$/;
  var parents = [];
  function repondre(src, origine, o) { try { o.mts = 'fav'; o.liste = F.list(); src.postMessage(o, origine); } catch (e) {} }
  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || d.mts !== 'fav' || !OK.test(e.origin)) return;
    if (!parents.some(function (p) { return p[0] === e.source; })) parents.push([e.source, e.origin]);
    var ok = true;
    if (d.op === 'basculer' && d.f && OK.test(new URL(d.f.u).origin)) ok = F.toggle(d.f);
    if (d.op === 'retirer' && d.u) F.remove(d.u);
    if (d.op === 'ajouter' && Array.isArray(d.l)) d.l.slice().reverse().forEach(function (f) { try { if (f && f.u && OK.test(new URL(f.u).origin)) F.add(f); } catch (x) {} });
    repondre(e.source, e.origin, { id: d.id, op: 'rep', ok: ok });
  });
  F.onChange(function () { parents.forEach(function (p) { repondre(p[0], p[1], { op: 'maj' }); }); });
  /* prêt : la page parente attend ce signal */
  window.parent.postMessage({ mts: 'fav', op: 'pret' }, '*');
})();
