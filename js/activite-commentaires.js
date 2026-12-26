/* Page « L'activité des sites » : commentaires écrits à partir des chiffres du moment.
   Appelé par activite-page.js à chaque affichage et à chaque changement de période : les phrases suivent donc
   les données refaites chaque nuit. Règles à seuils, sans IA ; une phrase n'apparaît que si les chiffres la justifient.
   Chaque commentaire = un constat (les chiffres) puis une lecture prudente (« peut », « sans doute »). */
window.mtsCommentaires = function (A, D, per, o) {
  'use strict';
  var C = { cles: [], mois: [], sites: [], pages: [], outils: [], visiteurs: [], quand: [] };
  var n = o.n, nom = o.nom, comparable = o.comparable;
  var N = A.sites.filter(function (s) { return s.groupe !== 'historique' && s.periodes[per].vues > 0; }), H = A.sites.filter(function (s) { return s.groupe === 'historique' && s.periodes[per].vues > 0; });
  var som = function (l, f) { return l.reduce(function (a, x) { return a + f(x); }, 0); };
  var vues = function (s) { return s.periodes[per].vues; }, vis = function (s) { return s.periodes[per].visiteurs; }, prec = function (s) { return s.periodes[per].vues_prec; };
  var d1 = function (x) { return x.toLocaleString('fr-FR', { maximumFractionDigits: 1 }); }, pc = function (x) { return x < .01 ? 'moins de 1 %' : Math.round(100 * x) + ' %'; };
  var b = function (x) { return '<b>' + x + '</b>'; };
  var mot = function (e) { return e > .15 ? 'en nette hausse' : e > .04 ? 'en légère hausse' : e >= -.04 ? 'stables' : e >= -.15 ? 'en légère baisse' : 'en nette baisse'; };
  var evo = function (e) { return (e >= 0 ? '+' : '−') + Math.round(Math.abs(100 * e)) + ' %'; };
  var duree = per === '365' ? '12 mois' : per + ' jours';
  var tn = som(N, vues), th = som(H, vues), t = tn + th;

  /* Chiffres clés */
  if (H.length && H.every(comparable)) {
    var e = (th - som(H, prec)) / som(H, prec);
    var autre = per === '30' ? '120' : '30', ok = H.every(function (s) { return s.periodes[autre].vues_prec > 0; });
    var e2 = ok ? som(H, function (s) { return s.periodes[autre].vues; }) / som(H, function (s) { return s.periodes[autre].vues_prec; }) - 1 : null;
    var x = 'Les sites historiques sont ' + b(mot(e)) + ' sur ' + duree + ' (' + evo(e) + ').';
    if (per === '30' && e2 !== null && e < -.04 && e2 > .04) x += ' Sur 120 jours, ils progressent (' + evo(e2) + ') : ce recul est récent, il faudra voir s’il dure.';
    else if (per === '30' && e2 !== null && e < -.04 && e2 < -.04) x += ' Ils reculent aussi sur 120 jours (' + evo(e2) + ') : la baisse s’installe.';
    else if (per === '30' && e2 !== null && e > .04 && e2 > .04) x += ' Ils progressent aussi sur 120 jours (' + evo(e2) + ') : la hausse s’installe.';
    else if (per === '120' && e2 !== null && e > .04 && e2 < -.04) x += ' Mais les 30 derniers jours reculent (' + evo(e2) + ') : la progression s’est arrêtée pour l’instant.';
    C.cles.push(x);
  }
  if (per === '7') {
    var K = N.filter(function (s) { return comparable(s) && prec(s) >= 30; }).map(function (s) { return [nom(s), vues(s) / prec(s) - 1]; }).sort(function (a, c) { return c[1] - a[1]; });
    var up = K.filter(function (x) { return x[1] > .15; }).slice(0, 3), dn = K.filter(function (x) { return x[1] < -.15; }).reverse().slice(0, 3);
    var dire = function (L) { return L.map(function (x) { return b(x[0]) + ' (' + evo(x[1]) + ')'; }).join(', '); };
    if (up.length) C.sites.push('Les plus fortes hausses de la semaine sur les sites actuels : ' + dire(up) + '.');
    if (dn.length) C.sites.push('Les plus fortes baisses : ' + dire(dn) + '.' + ' Une semaine est courte : une fête, un match ou une publication suffit à changer le résultat.');
  }
  if (tn && th) C.cles.push('Les sites actuels font ' + b(pc(tn / t)) + ' des pages vues. ' + (tn > th ? 'Ils sont maintenant plus lus que les sites historiques.' : tn / t > .3 ? 'Ils prennent une place importante à côté des sites historiques.' : 'Les sites historiques restent la principale porte d’entrée' + (per === '30' || per === '7' ? '.' : ' sur cette durée, car les sites actuels sont récents.')));
  if (D && D.periodes[per].visiteurs.actuels >= 100) {
    var r = tn / D.periodes[per].visiteurs.actuels;
    C.cles.push('Un visiteur des sites actuels ouvre en moyenne ' + b(d1(r) + ' pages') + '. ' + (r >= 3 ? 'C’est le signe que l’on explore les sites, même si les visites de l’équipe gonflent un peu ce chiffre.' : r >= 2 ? 'Une partie des lecteurs poursuit la visite après la première page.' : 'Beaucoup de lecteurs repartent après la première page.'));
  }

  /* Mois par mois : sites historiques, moyenne par jour */
  var M = A.mois.map(function (m, i) { return { m: m, v: som(A.sites, function (s) { return s.groupe === 'historique' ? s.mois[i] || 0 : 0; }), j: new Date(+m.slice(0, 4), +m.slice(5), 0).getDate() }; });
  var nm = function (m) { return new Date(m + '-15T12:00:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); };
  var haut = M.slice().sort(function (a, c) { return c.v / c.j - a.v / a.j; })[0], bas = M.slice().sort(function (a, c) { return a.v / a.j - c.v / c.j; })[0];
  var ete = /-(07|08)$/.test(bas.m);
  C.mois.push('Sur les sites historiques, le mois le plus lu est ' + b(nm(haut.m)) + ' et le plus calme ' + b(nm(bas.m)) + '.' + (ete ? ' Ce creux d’été correspond sans doute à la pause de la saison sportive.' : ''));
  var enc = D && D.mois_en_cours, j = enc && enc.jusquau.slice(0, 7) === enc.mois ? +enc.jusquau.slice(8) : 0, der = M[M.length - 1];
  if (j >= 7) {
    var a = enc.historiques / j, p = der.v / der.j, q = (a - p) / p, derN = som(N, function (s) { return s.mois[s.mois.length - 1] || 0; }) / der.j, aN = enc.actuels / j;
    var neuf = Object.keys(D.debuts).some(function (k) { return D.debuts[k].slice(0, 7) >= der.m; });
    C.mois.push('Le mois en cours n’est pas complet : il se compare par jour. Les sites historiques sont à ' + b(n(Math.round(a)) + ' pages vues par jour') + ', contre ' + n(Math.round(p)) + ' le mois précédent (' + evo(q) + ')' + (derN ? ' ; les sites actuels sont à ' + b(n(Math.round(aN))) + (neuf ? ', sans comparaison juste possible : plusieurs ont ouvert depuis moins de deux mois' : ', contre ' + n(Math.round(derN))) : '') + '.');
    if (derN && aN > derN * 1.5 && q < -.04) C.mois.push('Les sites actuels montent pendant que les historiques baissent. Une partie des lecteurs a peut-être changé de site, mais ces chiffres ne permettent pas de le prouver.');
  } else if (j) C.mois.push('Le mois en cours vient de commencer : il est trop tôt pour le comparer.');

  /* Site par site */
  var tri = N.slice().sort(function (a, c) { return vues(c) - vues(a); });
  if (tri.length > 5) {
    var p3 = som(tri.slice(0, 3), vues) / tn;
    C.sites.push(b(tri.slice(0, 3).map(nom).join(', ').replace(/, ([^,]*)$/, ' et $1')) + ' font à eux trois ' + pc(p3) + ' des pages vues des sites actuels. ' + (p3 > .5 ? 'La lecture est concentrée : les autres sites gagneraient à être mieux signalés depuis ces trois-là.' : 'La lecture se répartit bien entre les sites.'));
    var prof = N.filter(function (s) { return vis(s) >= 50; }).sort(function (a, c) { return vues(c) / vis(c) - vues(a) / vis(a); });
    if (prof.length > 3) { var P = prof[0], Q = prof[prof.length - 1]; C.sites.push('C’est sur ' + b(nom(P)) + ' que l’on ouvre le plus de pages (' + d1(vues(P) / vis(P)) + ' par visiteur), et sur ' + b(nom(Q)) + ' le moins (' + d1(vues(Q) / vis(Q)) + '). Peu de pages par visiteur n’est pas forcément mauvais : on peut avoir trouvé sa réponse tout de suite.'); }
  }
  var L = { en: 'l’anglais', de: 'l’allemand', es: 'l’espagnol', it: 'l’italien', pt: 'le portugais' }, tl = Object.keys(L).map(function (l) { return [l, som(N, function (s) { return s.periodes[per].langues[l] || 0; })]; }).sort(function (a, c) { return c[1] - a[1]; }), et = som(tl, function (x) { return x[1]; });
  if (et) C.sites.push('Les pages traduites font ' + b(pc(et / tn)) + ' des pages vues des sites actuels ; ' + L[tl[0][0]] + ' arrive en tête. ' + (et / tn < .05 ? 'Les traductions sont encore peu lues : elles sont récentes, et les moteurs de recherche mettent du temps à les proposer.' : 'Les traductions trouvent leurs lecteurs.'));

  if (D) {
    var T = D.periodes[per];
    /* Pages */
    if (T.pages.length > 1) {
      var g = T.pages[0], s2 = T.pages[1];
      if (g.visiteurs >= 3 * s2.visiteurs) C.pages.push('Une page dépasse largement les autres : ' + b('« ' + o.esc(g.t) + ' »') + ', avec ' + n(g.visiteurs) + ' visiteurs, soit ' + d1(g.visiteurs / s2.visiteurs) + ' fois la deuxième.' + (g.s === 'actu' ? ' Elle parle d’une actualité : son succès retombera sans doute une fois l’événement passé. C’est le moment d’y proposer des liens vers les autres sites.' : ' C’est un bon point de départ pour faire découvrir le reste.'));
      else C.pages.push('Aucune page n’écrase les autres : l’intérêt se répartit sur plusieurs sujets.');
    }
    var th3 = [['le QCM de la FFTir', /qcm/i], ['les cibles à imprimer', /cible/i], ['la licence, EDEN et ITAC', /eden|itac|licence|sia\b/i]].map(function (x) { return [x[0], T.anciennes.filter(function (q) { return x[1].test(q.t); }).length]; }).filter(function (x) { return x[1] > 1; }).sort(function (a, c) { return c[1] - a[1]; });
    if (th3.length) C.pages.push('Sur les sites historiques, on vient surtout pour ' + b(th3.map(function (x) { return x[0]; }).join(', ').replace(/, (?=(le|les|la) [^,]*(, EDEN et ITAC)?$)/, ' et ')) + ' : ' + som(th3, function (x) { return x[1]; }) + ' des ' + T.anciennes.length + ' pages les plus lues. Ce sont des besoins pratiques, auxquels les sites actuels peuvent aussi répondre.');
    if (D.hausse.length) { var u = D.hausse[0]; C.pages.push('La plus forte hausse récente est ' + b('« ' + o.esc(u.t) + ' »') + ', passée de ' + n(u.avant) + ' à ' + n(u.visiteurs) + ' visiteurs en deux semaines.' + (u.avant < 20 ? ' Le point de départ était bas : à confirmer dans les prochaines semaines.' : '')); }
    /* Outils */
    if (T.outils.length) {
      var u1 = T.outils[0], fid = T.outils.filter(function (x) { return x.visiteurs >= 10; }).sort(function (a, c) { return c.vues / c.visiteurs - a.vues / a.visiteurs; })[0];
      C.outils.push('L’outil le plus ouvert est ' + b('« ' + o.esc(u1.t) + ' »') + ', avec ' + n(u1.visiteurs) + ' visiteurs.' + (u1.visiteurs < 100 ? ' Les outils touchent encore peu de monde : ces chiffres sont petits, leur ordre peut vite changer.' : ''));
      if (fid && fid.vues / fid.visiteurs >= 2) C.outils.push(b('« ' + o.esc(fid.t) + ' »') + ' est celui que l’on rouvre le plus : ' + d1(fid.vues / fid.visiteurs) + ' ouvertures par visiteur. C’est le signe d’un outil dont on se sert vraiment, ou que l’équipe a beaucoup testé.');
    }
    /* Visiteurs */
    var S = T.sources, ts = som(Object.keys(S), function (k) { return S[k]; }) || 1, f = function (k) { return (S[k] || 0) / ts; };
    if (Math.abs(f('Direct') - f('Organic Search')) < .05) C.visiteurs.push('L’' + b('accès direct') + ' (' + pc(f('Direct')) + ') et les ' + b('moteurs de recherche') + ' (' + pc(f('Organic Search')) + ') amènent presque autant de visites. L’accès direct réunit les habitués, les liens reçus par message et une partie des robots.');
    else if (f('Direct') > f('Organic Search')) C.visiteurs.push('L’' + b('accès direct') + ' passe devant les moteurs de recherche (' + pc(f('Direct')) + ' contre ' + pc(f('Organic Search')) + '). Ce sont des habitués, des liens reçus par message, mais aussi une partie des robots.');
    else C.visiteurs.push('Les ' + b('moteurs de recherche') + ' amènent ' + pc(f('Organic Search')) + ' des visites, devant l’accès direct (' + pc(f('Direct')) + ') : on arrive surtout avec une question précise.');
    if (f('Organic Social') >= .1) C.visiteurs.push('Les ' + b('réseaux sociaux') + ' comptent pour ' + pc(f('Organic Social')) + ' : les publications amènent du monde.');
    if (f('AI Assistant') >= .01) C.visiteurs.push('Les ' + b('assistants d’IA') + ' amènent ' + pc(f('AI Assistant')) + ' des visites : ils citent déjà les sites dans leurs réponses.');
    var tp = som(T.pays, function (x) { return x[1]; }) + T.pays_autres || 1, pays = {}; T.pays.forEach(function (x) { pays[x[0]] = x[1] / tp; });
    if (pays.FR) C.visiteurs.push('La ' + b('France') + ' représente ' + pc(pays.FR) + ' des visiteurs.' + (pays.US > .07 ? ' Les États-Unis (' + pc(pays.US) + ') sont trop présents pour des sites surtout lus en français : une bonne part vient sans doute de robots.' : ''));
    var ta = som(Object.keys(T.appareils), function (k) { return T.appareils[k]; }) || 1, mob = (T.appareils.mobile || 0) / ta;
    C.visiteurs.push(mob > .55 ? 'Le ' + b('téléphone') + ' domine (' + pc(mob) + ') : chaque page doit d’abord être agréable sur un petit écran.' : mob > .45 ? 'Téléphone et ordinateur sont presque ' + b('à égalité') + ' : les pages doivent être aussi bonnes sur les deux.' : 'L’' + b('ordinateur') + ' reste devant : le téléphone ne fait que ' + pc(mob) + ' des visiteurs.');
    /* Quand */
    var J = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], jt = T.heures.map(function (l) { return som(l, function (x) { return x; }); }), tt = som(jt, function (x) { return x; });
    if (tt >= 200) {
      var mj = jt.indexOf(Math.max.apply(null, jt)), soir = som(T.heures, function (l) { return som(l.slice(18), function (x) { return x; }); }) / tt, nuit = som(T.heures, function (l) { return som(l.slice(0, 6), function (x) { return x; }); }) / tt;
      C.quand.push(jt[mj] / tt > .165 ? 'Le ' + b(J[mj]) + ' se détache un peu des autres jours : ce peut être un bon jour pour publier une nouveauté.' : 'Aucun jour ne se détache vraiment : on vient toute la semaine.');
      C.quand.push('La soirée, de 18 h à minuit, réunit ' + b(pc(soir)) + ' des visites' + (soir > .28 ? ', pour un quart de la journée : c’est un moment fort de lecture.' : ', pas plus que les autres moments de la journée.'));
      if (nuit > .06) C.quand.push('Entre minuit et 6 h, il reste ' + pc(nuit) + ' des visites : des lecteurs d’autres fuseaux horaires, et sans doute des robots.');
    }
  }
  return C;
};
