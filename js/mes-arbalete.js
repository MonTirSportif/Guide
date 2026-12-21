/* Guide MonTirSportif : « Mon arbalète » dans Mon espace (mon-espace.html).
   Les feuilles de marque (matchs et entraînements), le carnet de séance et le plan de saison du site
   Arbalète (iau.montirsportif.com/outils/) arrivent ici par le pont des données (js/donnees-pont.js) :
   stockage du guide « mts-donnees » et, connecté, table « donnees_membre » du compte
   (clés iau:feuilles, iau:carnet, iau:plan). Vue de synthèse ; la gestion se fait dans chaque outil.
   Le compte (client Supabase et membre) vient de js/mon-espace.js (événement « mts-compte »). */
(function () {
  'use strict';
  var box = document.getElementById('arbalete'); if (!box) return;
  var LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'], KEY = 'mts-donnees', TABLE = 'donnees_membre';
  var IAU = 'https://iau.montirsportif.com/outils/';
  var CLES = { f: 'iau:feuilles', c: 'iau:carnet', p: 'iau:plan' };
  var T = {
    fr: { t: 'Mon arbalète', s: 'Vos feuilles de marque, votre carnet de séance et votre plan de saison du site Arbalète, gardés dans votre compte.', f: 'Mes matchs et entraînements', c: 'Mon carnet de séance', p: 'Mon plan de saison', m: 'match(s)', e: 'entraînement(s)', se: 'séance(s)', co: 'compétition(s) à venir', best: 'meilleur match', g: 'Gérer →', vf: 'Aucune feuille pour l’instant.', vc: 'Aucune séance pour l’instant.', vp: 'Aucune compétition à venir.', pts: 'pts', j: 'J-', auj: 'aujourd’hui', s_ok: 'Données de votre compte.', s_loc: 'Données de ce navigateur. Connectez-vous ci-dessus pour retrouver celles de tous vos appareils.', s_off: 'Données de ce navigateur : le compte n’est pas disponible pour le moment.' },
    en: { t: 'My crossbow', s: 'Your score sheets, training log and season plan from the Crossbow site, kept in your account.', f: 'My matches and trainings', c: 'My training log', p: 'My season plan', m: 'match(es)', e: 'training(s)', se: 'session(s)', co: 'upcoming competition(s)', best: 'best match', g: 'Manage (in French) →', vf: 'No score sheet yet.', vc: 'No session yet.', vp: 'No upcoming competition.', pts: 'pts', j: 'D-', auj: 'today', s_ok: 'Data from your account.', s_loc: 'Data from this browser. Sign in above to get the data from all your devices.', s_off: 'Data from this browser: the account is not available right now.' },
    de: { t: 'Meine Armbrust', s: 'Ihre Schießzettel, Ihr Trainingsbuch und Ihr Saisonplan der Armbrust-Website, in Ihrem Konto gespeichert.', f: 'Meine Wettkämpfe und Trainings', c: 'Mein Trainingsbuch', p: 'Mein Saisonplan', m: 'Wettkampf/-kämpfe', e: 'Training(s)', se: 'Einheit(en)', co: 'kommende(r) Wettkampf/-kämpfe', best: 'bester Wettkampf', g: 'Verwalten (auf Französisch) →', vf: 'Noch kein Schießzettel.', vc: 'Noch keine Einheit.', vp: 'Kein kommender Wettkampf.', pts: 'Pkt.', j: 'T-', auj: 'heute', s_ok: 'Daten aus Ihrem Konto.', s_loc: 'Daten aus diesem Browser. Melden Sie sich oben an, um die Daten aller Geräte zu sehen.', s_off: 'Daten aus diesem Browser: Das Konto ist derzeit nicht erreichbar.' },
    es: { t: 'Mi ballesta', s: 'Sus hojas de puntuación, su cuaderno de entrenamiento y su plan de temporada del sitio Ballesta, guardados en su cuenta.', f: 'Mis competiciones y entrenamientos', c: 'Mi cuaderno de entrenamiento', p: 'Mi plan de temporada', m: 'competición(es)', e: 'entrenamiento(s)', se: 'sesión(es)', co: 'competición(es) próxima(s)', best: 'mejor competición', g: 'Gestionar (en francés) →', vf: 'Aún no hay hojas.', vc: 'Aún no hay sesiones.', vp: 'Ninguna competición próxima.', pts: 'ptos', j: 'D-', auj: 'hoy', s_ok: 'Datos de su cuenta.', s_loc: 'Datos de este navegador. Conéctese arriba para ver los de todos sus dispositivos.', s_off: 'Datos de este navegador: la cuenta no está disponible por ahora.' },
    it: { t: 'La mia balestra', s: 'I tuoi fogli di punteggio, il diario di allenamento e il piano di stagione del sito Balestra, salvati nel tuo account.', f: 'Le mie gare e allenamenti', c: 'Il mio diario di allenamento', p: 'Il mio piano di stagione', m: 'gara/e', e: 'allenamento/i', se: 'sessione/i', co: 'gara/e in arrivo', best: 'miglior gara', g: 'Gestisci (in francese) →', vf: 'Ancora nessun foglio.', vc: 'Ancora nessuna sessione.', vp: 'Nessuna gara in arrivo.', pts: 'pt', j: 'G-', auj: 'oggi', s_ok: 'Dati del tuo account.', s_loc: 'Dati di questo browser. Accedi qui sopra per vedere quelli di tutti i tuoi dispositivi.', s_off: 'Dati di questo browser: l’account non è disponibile al momento.' },
    pt: { t: 'A minha besta', s: 'As suas folhas de pontuação, o caderno de treino e o plano de época do site Besta, guardados na sua conta.', f: 'As minhas provas e treinos', c: 'O meu caderno de treino', p: 'O meu plano de época', m: 'prova(s)', e: 'treino(s)', se: 'sessão(ões)', co: 'prova(s) a seguir', best: 'melhor prova', g: 'Gerir (em francês) →', vf: 'Ainda não há folhas.', vc: 'Ainda não há sessões.', vp: 'Nenhuma prova a seguir.', pts: 'pts', j: 'D-', auj: 'hoje', s_ok: 'Dados da sua conta.', s_loc: 'Dados deste navegador. Inicie sessão acima para ver os de todos os dispositivos.', s_off: 'Dados deste navegador: a conta não está disponível de momento.' }
  };
  var lang = LANGS.indexOf(window.MTS_GL) >= 0 ? window.MTS_GL : 'fr', t = T[lang];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lire() { try { var v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function iso(x) { try { return x ? new Date(x).toISOString() : ''; } catch (e) { return ''; } }
  function fdate(d) { try { return new Date(d + 'T12:00:00').toLocaleDateString(lang, { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return d || ''; } }
  function jours(d) { var a = new Date(); a.setHours(0, 0, 0, 0); return Math.round((new Date(d + 'T00:00:00') - a) / 864e5); }
  var compte = null, etat = '', srv = {};
  function donnee(k) { var l = lire()[CLES[k]] || null, s = srv[k] || null; return s && (!l || (s.maj || '') > (l.maj || '')) ? s : l; }
  function liste(k, champ) { var d = donnee(k), v = d && d.v; return v && Array.isArray(v[champ]) ? v[champ].filter(function (x) { return x && !x.del; }) : []; }
  function val(q) { return q === 'X' ? 10 : q === 'M' || q == null || q === '' ? 0 : +q || 0; }
  function tot(f) { var s = 0, n = 0; Object.keys(f.v || {}).forEach(function (k) { if (f.v[k] != null && f.v[k] !== '') { n++; s += val(f.v[k]); } }); return { s: s, n: n }; }
  function rendre() {
    var F = liste('f', 'f').filter(function (f) { return tot(f).n || f.lieu || f.note; }), C = liste('c', 'r'), P = liste('p', 'r');
    var M = F.filter(function (f) { return f.type === 'match'; }), best = M.reduce(function (b, f) { var x = tot(f).s; return x > b ? x : b; }, 0);
    F.sort(function (a, b) { return (b.date || '') > (a.date || '') ? 1 : -1; }); C.sort(function (a, b) { return (b.date || '') > (a.date || '') ? 1 : -1; });
    var av = P.filter(function (p) { return p.date && jours(p.date) >= 0; }).sort(function (a, b) { return a.date > b.date ? 1 : -1; });
    function carte(titre, resume, items, vide, lien) {
      return '<div class="me-carte"><h3>' + esc(titre) + '</h3><p class="sous">' + resume + '</p>' + (items.length ? '<ul class="me-fl">' + items.join('') + '</ul>' : '<p class="me-vide">' + esc(vide) + '</p>') + '<div class="me-bas"><a class="me-bt" href="' + IAU + lien + '">' + esc(t.g) + '</a></div></div>';
    }
    function li(b, s) { return '<li class="me-f"><div class="me-fi"><b>' + b + '</b>' + (s ? '<small>' + s + '</small>' : '') + '</div></li>'; }
    var h = '<h2>' + esc(t.t) + '</h2><p class="sous">' + esc(t.s) + '</p><div class="me-haut">' +
      carte(t.f, '<b>' + M.length + '</b> ' + esc(t.m) + ' · <b>' + (F.length - M.length) + '</b> ' + esc(t.e) + (best ? ' · ' + esc(t.best) + (lang === 'fr' ? ' : ' : ': ') + '<b>' + best + '</b> ' + esc(t.pts) : ''),
        F.slice(0, 3).map(function (f) { var x = tot(f); return li((f.type === 'match' ? '🏆 ' : '🎯 ') + esc(fdate(f.date)) + (f.lieu ? ' · ' + esc(f.lieu) : ''), x.s + ' ' + esc(t.pts) + ' · ' + x.n + ' ×'); }), t.vf, 'feuille-de-marque.html#fm-mes') +
      carte(t.c, '<b>' + C.length + '</b> ' + esc(t.se), C.slice(0, 3).map(function (s) { return li(esc(fdate(s.date)) + ' · ' + esc(s.ep || ''), [s.lieu, s.nb ? s.nb + ' ×' : '', s.score].filter(Boolean).map(esc).join(' · ')); }), t.vc, 'carnet.html') +
      carte(t.p, '<b>' + av.length + '</b> ' + esc(t.co), av.slice(0, 3).map(function (p) { var j = jours(p.date); return li((p.imp === '1' ? '★ ' : '') + esc(p.nom || ''), esc(fdate(p.date)) + ' · ' + (j ? esc(t.j) + j : esc(t.auj)) + (p.lieu ? ' · ' + esc(p.lieu) : '')); }), t.vp, 'plan-de-saison.html') +
      '</div><p class="me-msg' + (etat === 'ok' ? ' ok' : '') + '">' + esc(etat === 'ok' ? t.s_ok : etat === 'local' ? t.s_loc : etat ? t.s_off : '') + '</p>';
    box.innerHTML = h;
  }
  function synchroniser() {
    if (!compte) { etat = 'local'; srv = {}; rendre(); return; }
    compte.sb.from(TABLE).select('cle,valeur,maj').eq('membre_id', compte.user.id).in('cle', [CLES.f, CLES.c, CLES.p]).then(function (r) {
      if (r.error) { etat = 'off'; rendre(); return; }
      srv = {}; (r.data || []).forEach(function (x) { Object.keys(CLES).forEach(function (k) { if (CLES[k] === x.cle) srv[k] = { v: x.valeur, maj: iso(x.maj) }; }); });
      etat = 'ok'; rendre();
    });
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY) rendre(); });
  window.addEventListener('mts-compte', function (e) {
    var c = e.detail && e.detail.user ? e.detail : null;
    if ((c ? c.user.id : null) === (compte ? compte.user.id : null) && etat) return;
    compte = c; synchroniser();
  });
  if (window.MTS_COMPTE && window.MTS_COMPTE.user) compte = window.MTS_COMPTE;
  rendre(); if (compte) synchroniser();
})();
