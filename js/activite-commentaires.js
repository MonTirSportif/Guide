/* Page « L'activité des sites » : commentaires écrits à partir des chiffres du moment.
   Appelé par activite-page.js à chaque affichage et à chaque changement de période : les phrases suivent donc
   les données refaites chaque nuit. Règles à seuils, sans IA ; une phrase n'apparaît que si les chiffres la justifient.
   Chaque commentaire = un constat (les chiffres) puis une lecture prudente (« peut », « sans doute »). */
window.mtsCommentaires = function (A, D, per, o) {
  'use strict';
  var C = { cles: [], mois: [], sites: [], pages: [], outils: [], visiteurs: [], quand: [], hist: [] };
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
    if (o.ensemble) { var ch = window.mtsMouvement(T.sources, T.prec && T.prec.sources, o, true); if (ch) C.visiteurs.push(ch); }
    /* Les 30 pages les plus lues des anciens sites */
    var P30 = T.historiques || [];
    if (P30.length >= 10) {
      var tv30 = som(P30, function (x) { return x.vues; });
      C.hist.push('Ces ' + P30.length + ' pages font ' + b(pc(tv30 / th)) + ' des pages vues des anciens sites. ' + (tv30 / th > .5 ? 'Ce sont elles qu’il faut soigner en priorité dans la migration.' : 'Le reste se partage entre un grand nombre de pages peu lues.'));
      var sans = P30.filter(function (x) { return !o.equivalent(x); });
      C.hist.push(sans.length ? b(sans.length + (sans.length > 1 ? ' pages n’ont' : ' page n’a')) + ' pas encore de version à jour. La plus lue est « ' + o.esc(sans[0].t) + ' » (' + n(sans[0].visiteurs) + ' visiteurs) : c’est la première à examiner.' : 'Elles ont ' + b('toutes une version à jour') + ' : un lien bien visible en haut des anciennes pages suffit pour y amener les lecteurs.');
      var cmp = P30.filter(function (x) { var s = A.sites.filter(function (y) { return y.site === x.s; })[0]; return s && comparable(s) && x.visiteurs_prec >= 20; }).map(function (x) { return [x, x.visiteurs / x.visiteurs_prec - 1]; }).sort(function (a, c) { return c[1] - a[1]; });
      if (cmp.length >= 5) {
        var hau = cmp[0], bai = cmp[cmp.length - 1], q1 = function (x) { return b('« ' + o.esc(x[0].t) + ' »') + ' (' + evo(x[1]) + ')'; };
        var nb = cmp.filter(function (x) { return x[1] < 0; }).length;
        C.hist.push((nb === cmp.length ? 'Toutes celles que l’on peut comparer reculent (' + nb + '). ' : nb > cmp.length * .6 ? 'La plupart reculent (' + nb + ' sur ' + cmp.length + ' comparables). ' : '') + (hau[1] > .1 ? 'La plus forte hausse : ' + q1(hau) + '. ' : '') + (bai[1] < -.1 ? 'La plus forte baisse : ' + q1(bai) + '.' : ''));
      }
    }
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

/* La provenance qui explique le plus la hausse ou la baisse des visites ; '' si le changement est faible ou les nombres trop petits. */
window.mtsMouvement = function (S, P, o, tous) {
  'use strict';
  if (!P) return '';
  var L = { 'Organic Search': 'les moteurs de recherche', 'Direct': 'l’accès direct', 'Referral': 'les liens depuis d’autres sites', 'Organic Social': 'les réseaux sociaux', 'AI Assistant': 'les assistants d’IA', 'Organic Video': 'les vidéos' };
  var s = function (x) { return Object.keys(x).reduce(function (a, k) { return a + x[k]; }, 0); }, a = s(S), p = s(P); if (p < 50) return '';
  var e = a / p - 1; if (Math.abs(e) < .05) return 'Le nombre de visites est <b>stable</b> par rapport à la période précédente (' + o.n(p) + ' puis ' + o.n(a) + ').';
  var m = Object.keys(L).map(function (k) { return [k, (S[k] || 0) - (P[k] || 0)]; }).sort(function (x, y) { return e > 0 ? y[1] - x[1] : x[1] - y[1]; })[0];
  return 'Les visites sont en <b>' + (e > 0 ? 'hausse' : 'baisse') + ' de ' + Math.round(Math.abs(100 * e)) + ' %</b> par rapport à la période précédente' + (tous ? ', nouveaux sites compris' : '') + '. ' + 'Le plus gros changement : ' + L[m[0]] + ', de ' + o.n(P[m[0]] || 0) + ' à ' + o.n(S[m[0]] || 0) + ' visites.';
};

/* Commentaires d'un seul site, choisi dans la liste : provenance et moments de lecture. */
window.mtsCommentairesSite = function (A, D, per, site, o) {
  'use strict';
  var C = { visiteurs: [], quand: [] }, P = D.periodes[per], T = P.par_site[site.site], hist = site.groupe === 'historique', N = '<b>' + o.esc(o.nom(site)) + '</b>';
  var som = function (l) { return l.reduce(function (a, x) { return a + x; }, 0); }, tot = function (x) { return som(Object.keys(x).map(function (k) { return x[k]; })) || 1; };
  var pc = function (x) { return x < .01 ? 'moins de 1 %' : Math.round(100 * x) + ' %'; }, b = function (x) { return '<b>' + x + '</b>'; };
  var S = T.sources, ts = tot(S), f = function (k) { return (S[k] || 0) / ts; };
  if (ts < 40) {
    C.visiteurs.push(N + ' n’a que ' + o.n(ts) + ' visites sur cette durée : c’est trop peu pour en tirer une conclusion. Choisissez une période plus longue, ou revenez dans quelques semaines.');
    return C;
  }
  /* Provenance dominante */
  var tete = ['Organic Search', 'Direct', 'Organic Social', 'Referral'].sort(function (x, y) { return f(y) - f(x); })[0], v = b(pc(f(tete)));
  C.visiteurs.push({
    'Organic Search': 'On arrive sur ' + N + ' surtout par une ' + b('recherche') + ' (' + pc(f(tete)) + ' des visites), donc avec une question précise. Un titre clair et une réponse dès le début de la page comptent plus que tout.',
    'Direct': 'L’accès direct vient en tête sur ' + N + ' (' + v + ') : des habitués, des liens reçus par message, une partie des robots et sans doute l’équipe.',
    'Organic Social': 'Sur ' + N + ', les ' + b('réseaux sociaux') + ' amènent la plus grande part des visites (' + v + '). ' + (f(tete) > .5 ? 'Le site dépend des publications : sans elles, la fréquentation risque de retomber vite.' : 'Les publications y font venir du monde.'),
    'Referral': 'On arrive sur ' + N + ' surtout par un ' + b('lien') + ' placé sur un autre site (' + pc(f(tete)) + ') : ces liens sont à garder et à tenir à jour.'
  }[tete]);
  /* Moteurs de recherche encore faibles sur un site actuel */
  if (!hist && f('Organic Search') < .15) {
    var rh = 0, th = 0; A.sites.forEach(function (s) { var x = s.groupe === 'historique' && P.par_site[s.site]; if (x) { rh += x.sources['Organic Search'] || 0; th += tot(x.sources); } });
    C.visiteurs.push('Les ' + b('moteurs de recherche') + (f('Organic Search') < .01 ? ' n’amènent presque personne' : ' n’amènent que ' + pc(f('Organic Search')) + ' des visites') + (th ? ', contre ' + pc(rh / th) + ' des visites sur les sites historiques' : '') + '. C’est courant pour un site récent ; c’est aussi sa principale réserve de progression.');
  } else if (!hist && f('Organic Search') >= .15 && tete !== 'Organic Search') C.visiteurs.push('Les ' + b('moteurs de recherche') + ' amènent déjà ' + pc(f('Organic Search')) + ' des visites : le site commence à être trouvé.');
  if (o.comparable(site)) { var m = window.mtsMouvement(S, T.prec && T.prec.sources, o); if (m) C.visiteurs.push(m); }
  /* Appareil : seulement si le site s'écarte de l'ensemble */
  var mob = (T.appareils.mobile || 0) / tot(T.appareils), mobE = (P.appareils.mobile || 0) / tot(P.appareils);
  if (mob - mobE >= .1) C.visiteurs.push('On le lit bien plus au ' + b('téléphone') + ' que les autres sites (' + pc(mob) + ', contre ' + pc(mobE) + ' en moyenne) : c’est là qu’il faut vérifier les pages en premier.');
  else if (mobE - mob >= .1) C.visiteurs.push('Le ' + b('téléphone') + ' y compte moins qu’ailleurs (' + pc(mob) + ', contre ' + pc(mobE) + ' en moyenne) : on le consulte plus souvent à l’ordinateur.');
  /* Pays */
  var tp = som(T.pays.map(function (x) { return x[1]; })) + T.pays_autres || 1, part = function (c) { var x = T.pays.filter(function (y) { return y[0] === c; })[0]; return x ? x[1] / tp : 0; };
  if (part('US') >= .15) C.visiteurs.push('Les ' + b('États-Unis') + ' font ' + pc(part('US')) + ' des visiteurs : sans doute en bonne partie des robots. Le nombre réel de lecteurs est donc plus bas qu’affiché.');
  else if (part('FR') >= .85) C.visiteurs.push('Le public est presque entièrement en ' + b('France') + ' (' + pc(part('FR')) + ').');

  /* Jours et heures */
  var H = T.heures, nb = H ? som(H.map(som)) : 0;
  if (nb < 200) return C;
  var J = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], j = H.map(som), h = H[0].map(function (_, i) { return som(H.map(function (l) { return l[i]; })); });
  var mj = j.indexOf(Math.max.apply(null, j)), pj = j[mj] / nb, we = (j[5] + j[6]) / nb;
  var sem = per === '7', conseil = !sem && !hist;   /* une seule semaine, ou un ancien site : pas de conseil de publication */
  C.quand.push(sem ? 'Le ' + b(J[mj]) + ' a été le jour le plus lu de la semaine (' + pc(pj) + ' des visites). Une seule semaine ne dit pas si c’est une habitude : voyez sur 30 ou 120 jours.' : pj >= .22 ? 'Le ' + b(J[mj]) + ' se détache nettement (' + pc(pj) + ' des visites, contre 14 % si les jours étaient égaux). C’est souvent l’effet d’une publication ou d’un événement précis, pas forcément une habitude.' : pj >= .165 ? 'Le ' + b(J[mj]) + ' est un peu au-dessus des autres jours (' + pc(pj) + ')' + (conseil ? ' : ce peut être un bon jour pour y publier une nouveauté.' : '.') : 'Sur ' + N + ', aucun jour ne se détache vraiment : on vient toute la semaine.');
  var d = 0, best = -1; for (var i = 6; i <= 21; i++) { var x = h[i] + h[i + 1] + h[i + 2]; if (x > best) { best = x; d = i; } }
  C.quand.push('Le meilleur créneau de trois heures est ' + b(d + ' h – ' + (d + 3 === 24 ? 'minuit' : (d + 3) + ' h')) + ' (' + pc(best / nb) + ' des visites).' + (conseil ? ' Une publication faite juste avant a plus de chances d’être vue.' : ''));
  if (sem) return C;
  if (pj < .22 && we >= .34) C.quand.push('Le ' + b('week-end') + ' pèse lourd (' + pc(we) + ' des visites pour deux jours sur sept).');
  else if (pj < .22 && we <= .23) C.quand.push('Le ' + b('week-end') + ' est calme (' + pc(we) + ' des visites) : ce site se lit surtout en semaine.');
  var nuit = som(h.slice(0, 6)) / nb;
  if (nuit >= .1) C.quand.push('Entre minuit et 6 h, il reste ' + pc(nuit) + ' des visites : des lecteurs d’autres fuseaux horaires, et sans doute des robots.');
  return C;
};
