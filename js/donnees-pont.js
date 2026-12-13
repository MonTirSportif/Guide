/* Pont des données des membres (donnees-pont.html, en cadre invisible sur les sites MonTirSportif).
   Une page d'un site (ex. actu : « Mes séries » du plan de tir) confie ici une donnée sous une clé :
   - elle est gardée dans le stockage du guide (localStorage « mts-donnees ») ;
   - si une session du compte MonTirSportif est ouverte sur ce navigateur (connexion faite dans Mon espace),
     elle est aussi enregistrée dans la table « donnees_membre » (outils/donnees.sql).
   La version la plus récente (champ maj, date ISO) gagne entre la page, le guide et le compte.
   Message reçu : { mts: 'don', op: 'sync', id, cle, v?, maj? }
   Réponse      : { mts: 'don', op: 'rep', id, cle, v, maj, etat: 'ok' | 'local' | 'off' | 'err', email } */
(function () {
  'use strict';
  if (window.parent === window) return;
  var OK = /^https:\/\/([a-z0-9-]+\.)*montirsportif\.(com|fr)$/;
  var CLE = /^[a-z0-9][a-z0-9:._-]{0,79}$/;
  var MAX = 50000;
  var KEY = 'mts-donnees', TABLE = 'donnees_membre';
  var SB_URL = 'https://usubspvspiuqirugdurj.supabase.co';
  var SB_KEY = 'sb_publishable_7ebnCy3RhxWwxb75Jo8YBw_7hDN-Fkw';
  var SESSION = 'sb-usubspvspiuqirugdurj-auth-token';

  function lire() { try { var v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function ecrire(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function garder(cle, d) { var L = lire(); L[cle] = d; ecrire(L); }
  function session() {
    try {
      var v = JSON.parse(localStorage.getItem(SESSION) || sessionStorage.getItem(SESSION) || 'null'); v = v && (v.currentSession || v);
      return !!(v && v.user && (v.refresh_token || (v.expires_at && v.expires_at * 1000 > Date.now())));
    } catch (e) { return false; }
  }
  function iso(t) { try { return t ? new Date(t).toISOString() : ''; } catch (e) { return ''; } }
  function recent(a, b) { if (!a) return b || null; if (!b) return a; return (b.maj || '') > (a.maj || '') ? b : a; }

  /* client Supabase, chargé seulement si une session existe */
  var cp = null;
  function client() {
    if (!session()) return Promise.resolve(null);
    if (cp) return cp;
    cp = new Promise(function (ok) {
      if (window.supabase) { ok(); return; }
      var s = document.createElement('script'); s.src = '/js/vendor/supabase-2.120.0.js';
      s.onload = function () { ok(); }; s.onerror = function () { ok(); };
      document.head.appendChild(s);
    }).then(function () {
      if (!window.supabase) return null;
      var sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
      return sb.auth.getSession().then(function (r) { var s = r.data && r.data.session; return s ? { sb: sb, user: s.user } : null; });
    }).catch(function () { return null; });
    cp.then(function (c) { if (!c) cp = null; });
    return cp;
  }
  function absente(e) { var s = ((e && (e.code + ' ' + e.message)) || ''); return /PGRST205|42P01|donnees_membre/.test(s) && /not find|does not exist|schema cache|relation/i.test(s); }

  function synchroniser(d) {
    var page = null;
    if (d.v !== undefined) {
      var taille = 0; try { taille = JSON.stringify(d.v).length; } catch (e) { taille = MAX + 1; }
      if (taille <= MAX) page = { v: d.v, maj: iso(d.maj) };
    }
    var avant = lire()[d.cle] || null, mieux = recent(avant, page);
    if (mieux && mieux !== avant) garder(d.cle, mieux);
    var email = '';
    return client().then(function (c) {
      if (!c) return session() ? 'err' : 'local';
      email = (c.user && c.user.email) || '';
      return c.sb.from(TABLE).select('valeur,maj').eq('membre_id', c.user.id).eq('cle', d.cle).maybeSingle().then(function (r) {
        if (r.error) throw r.error;
        var srv = r.data ? { v: r.data.valeur, maj: iso(r.data.maj) } : null;
        var b = recent(mieux, srv);
        if (srv && b === srv) { if (!mieux || srv.maj !== mieux.maj) { mieux = srv; garder(d.cle, srv); } return 'ok'; }
        if (!mieux || (srv && srv.maj === mieux.maj)) return 'ok';
        return c.sb.from(TABLE).upsert({ membre_id: c.user.id, cle: d.cle, valeur: mieux.v, maj: mieux.maj || new Date().toISOString() }, { onConflict: 'membre_id,cle' })
          .then(function (u) { if (u.error) throw u.error; return 'ok'; });
      });
    }).catch(function (e) { return absente(e) ? 'off' : 'err'; }).then(function (etat) {
      return { cle: d.cle, v: mieux ? mieux.v : null, maj: mieux ? mieux.maj : '', etat: etat, email: etat === 'ok' ? email : '' };
    });
  }

  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || d.mts !== 'don' || !OK.test(e.origin)) return;
    var src = e.source;
    function rep(o) { try { o.mts = 'don'; o.op = 'rep'; o.id = d.id; src.postMessage(o, e.origin); } catch (x) {} }
    if (d.op !== 'sync' || typeof d.cle !== 'string' || !CLE.test(d.cle)) { rep({ cle: d.cle, etat: 'err' }); return; }
    synchroniser(d).then(rep);
  });
  /* prêt : la page parente attend ce signal */
  window.parent.postMessage({ mts: 'don', op: 'pret' }, '*');
})();
