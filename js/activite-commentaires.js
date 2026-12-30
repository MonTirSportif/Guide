/* Pages « L'activité des sites » (activite.html et activite-….html) : commentaires écrits à partir des chiffres du moment.
   Appelé par activite-page.js à chaque affichage et à chaque changement de période : les phrases suivent donc
   les données refaites chaque nuit. Règles à seuils, sans IA ; une phrase n'apparaît que si les chiffres la justifient.
   Règle : chaque tableau et chaque graphique a son commentaire. Une entrée = [constat, interprétation prudente].
   Clés : cles, mois, sites, pages, hausse, hist, entr, outils, src, pays, app, quand. */
window.mtsCommentaires = function (A, D, per, o) {
  'use strict';
  var C = { cles: [], mois: [], sites: [], pages: [], hausse: [], hist: [], entr: [], outils: [], src: [], pays: [], app: [], quand: [] };
  var n = o.n, nom = o.nom, comparable = o.comparable;
  var N = A.sites.filter(function (s) { return s.groupe !== 'historique' && s.periodes[per].vues > 0; }), H = A.sites.filter(function (s) { return s.groupe === 'historique' && s.periodes[per].vues > 0; });
  var som = function (l, f) { return l.reduce(function (a, x) { return a + (f ? f(x) : x); }, 0); };
  var vues = function (s) { return s.periodes[per].vues; }, vis = function (s) { return s.periodes[per].visiteurs; }, prec = function (s) { return s.periodes[per].vues_prec; };
  var d1 = function (x) { return x.toLocaleString('fr-FR', { maximumFractionDigits: 1 }); }, pc = function (x) { return x < .01 ? 'moins de 1 %' : Math.round(100 * x) + ' %'; };
  var b = function (x) { return '<b>' + x + '</b>'; }, ti = function (p) { return '« ' + o.esc(p.t) + ' »'; };
  var mot = function (e) { return e > .15 ? 'en nette hausse' : e > .04 ? 'en légère hausse' : e >= -.04 ? 'stables' : e >= -.15 ? 'en légère baisse' : 'en nette baisse'; };
  var evo = function (e) { return (e >= 0 ? '+' : '−') + Math.round(Math.abs(100 * e)) + ' %'; };
  var duree = per === '365' ? '12 mois' : per + ' jours';
  var tn = som(N, vues), th = som(H, vues), t = tn + th;

  /* Chiffres clés */
  if (H.length && H.every(comparable)) {
    var e = (th - som(H, prec)) / som(H, prec), autre = per === '30' ? '120' : '30', ok = H.every(function (s) { return s.periodes[autre].vues_prec > 0; });
    var e2 = ok ? som(H, function (s) { return s.periodes[autre].vues; }) / som(H, function (s) { return s.periodes[autre].vues_prec; }) - 1 : null;
    C.cles.push(['Les sites historiques sont ' + b(mot(e)) + ' sur ' + duree + ' (' + evo(e) + ')' + (e2 !== null ? ', et ' + mot(e2) + ' sur ' + autre + ' jours (' + evo(e2) + ')' : '') + '.',
      per === '7' ? 'une semaine est courte : une fête ou une compétition suffit à changer le résultat.' :
      e2 === null ? '' : per === '30' && e < -.04 ? (e2 > .04 ? 'ce recul est récent, il faudra voir s’il dure.' : e2 < -.04 ? 'la baisse s’installe.' : 'le recul est récent et reste limité.') :
      e > .04 && e2 > .04 ? 'la hausse s’installe.' : e > .04 && e2 < -.04 ? 'la progression s’est arrêtée pour l’instant.' : e < -.04 && e2 < -.04 ? 'la baisse continue.' : e < -.04 ? 'le niveau semble se stabiliser après une baisse.' : 'la fréquentation reste proche de son niveau habituel.']);
  }
  if (tn && th) C.cles.push(['Les sites actuels font ' + b(pc(tn / t)) + ' des pages vues.', tn > th ? 'ils sont maintenant plus lus que les sites historiques.' : tn / t > .3 ? 'ils prennent une place importante à côté des sites historiques.' : 'les sites historiques restent la principale porte d’entrée' + (per === '30' || per === '7' ? '.' : ' sur cette durée, car les sites actuels sont récents.')]);
  if (D && D.periodes[per].visiteurs.actuels >= 100) {
    var r = tn / D.periodes[per].visiteurs.actuels;
    C.cles.push(['Un visiteur des sites actuels ouvre en moyenne ' + b(d1(r) + ' pages') + '.', r >= 3 ? 'on explore les sites, même si les visites de l’équipe gonflent un peu ce chiffre.' : r >= 2 ? 'une partie des lecteurs poursuit la visite après la première page.' : 'beaucoup de lecteurs repartent après la première page.']);
  }

  /* Mois par mois : sites historiques, moyenne par jour */
  var M = A.mois.map(function (m, i) { return { m: m, v: som(A.sites, function (s) { return s.groupe === 'historique' ? s.mois[i] || 0 : 0; }), j: new Date(+m.slice(0, 4), +m.slice(5), 0).getDate() }; });
  var nm = function (m) { return new Date(m + '-15T12:00:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); };
  var haut = M.slice().sort(function (a, c) { return c.v / c.j - a.v / a.j; })[0], bas = M.slice().sort(function (a, c) { return a.v / a.j - c.v / c.j; })[0];
  C.mois.push(['Sur les sites historiques, le mois le plus lu est ' + b(nm(haut.m)) + ' et le plus calme ' + b(nm(bas.m)) + '.', /-(07|08)$/.test(bas.m) ? 'le creux d’été correspond sans doute à la pause de la saison sportive.' : 'l’écart suit sans doute le rythme de la saison sportive et des publications.']);
  var enc = D && D.mois_en_cours, j = enc && enc.jusquau.slice(0, 7) === enc.mois ? +enc.jusquau.slice(8) : 0, der = M[M.length - 1];
  if (j >= 7) {
    var a = enc.historiques / j, p = der.v / der.j, q = (a - p) / p, derN = som(N, function (s) { return s.mois[s.mois.length - 1] || 0; }) / der.j, aN = enc.actuels / j;
    var neuf = Object.keys(D.debuts).some(function (k) { return D.debuts[k].slice(0, 7) >= der.m; });
    C.mois.push(['Le mois en cours, comparé par jour : ' + b(n(Math.round(a))) + ' pages vues sur les sites historiques, contre ' + n(Math.round(p)) + ' le mois précédent (' + evo(q) + ')' + (derN ? ' ; ' + b(n(Math.round(aN))) + ' sur les sites actuels, contre ' + n(Math.round(derN)) : '') + '.',
      derN && aN > derN * 1.5 && q < -.04 ? 'les sites actuels montent pendant que les historiques baissent. Une partie des lecteurs a peut-être changé de site, mais ces chiffres ne permettent pas de le prouver.' + (neuf ? ' Plusieurs sites actuels ont ouvert depuis moins de deux mois, ce qui explique aussi leur hausse.' : '') : q < -.04 ? 'les sites historiques ralentissent, sans que les sites actuels prennent nettement le relais.' : q > .04 ? 'les sites historiques repartent.' : 'les sites historiques gardent leur rythme.']);
  } else if (j) C.mois.push(['Le mois en cours vient de commencer.', 'il est trop tôt pour le comparer.']);

  /* Site par site */
  var K = N.concat(H).filter(function (s) { return comparable(s) && prec(s) >= 30; }).map(function (s) { return [nom(s), vues(s) / prec(s) - 1]; }).sort(function (a, c) { return c[1] - a[1]; });
  var up = K.filter(function (x) { return x[1] > .15; }).slice(0, 3), dn = K.filter(function (x) { return x[1] < -.15; }).reverse().slice(0, 3), dire = function (l) { return l.map(function (x) { return b(x[0]) + ' (' + evo(x[1]) + ')'; }).join(', '); };
  if (up.length || dn.length) C.sites.push([(up.length ? 'Les plus fortes hausses : ' + dire(up) + '.' : 'Aucun site comparable n’est en forte hausse.') + (dn.length ? ' Les plus fortes baisses : ' + dire(dn) + '.' : ''), per === '7' ? 'une semaine est courte : une fête, un match ou une publication suffit à changer le résultat.' : 'seuls les sites mesurés depuis assez longtemps sont comparés ici. Regardez d’abord ceux qui baissent : une page déplacée ou moins visible sur Google peut l’expliquer.']);
  var tri = N.slice().sort(function (a, c) { return vues(c) - vues(a); });
  if (tri.length > 5) {
    var p3 = som(tri.slice(0, 3), vues) / tn;
    C.sites.push([b(tri.slice(0, 3).map(nom).join(', ').replace(/, ([^,]*)$/, ' et $1')) + ' font à eux trois ' + pc(p3) + ' des pages vues des sites actuels.', p3 > .5 ? 'la lecture est concentrée : les autres sites gagneraient à être mieux signalés depuis ces trois-là.' : 'la lecture se répartit bien entre les sites.']);
    var prof = N.filter(function (s) { return vis(s) >= 50; }).sort(function (a, c) { return vues(c) / vis(c) - vues(a) / vis(a); });
    if (prof.length > 3) { var P = prof[0], Q = prof[prof.length - 1]; C.sites.push(['C’est sur ' + b(nom(P)) + ' que l’on ouvre le plus de pages (' + d1(vues(P) / vis(P)) + ' par visiteur), et sur ' + b(nom(Q)) + ' le moins (' + d1(vues(Q) / vis(Q)) + ').', 'peu de pages par visiteur n’est pas forcément mauvais : on peut avoir trouvé sa réponse tout de suite.']); }
  }
  var L = { en: 'l’anglais', de: 'l’allemand', es: 'l’espagnol', it: 'l’italien', pt: 'le portugais' }, tl = Object.keys(L).map(function (l) { return [l, som(N, function (s) { return s.periodes[per].langues[l] || 0; })]; }).sort(function (a, c) { return c[1] - a[1]; }), et = som(tl, function (x) { return x[1]; });
  if (et) C.sites.push(['Les pages traduites font ' + b(pc(et / tn)) + ' des pages vues des sites actuels ; ' + L[tl[0][0]] + ' arrive en tête.', et / tn < .05 ? 'les traductions sont encore peu lues.' : 'les traductions trouvent des lecteurs, même si une partie des visites vient sans doute de l’équipe et de robots.']);
  if (!D) return C;

  var T = D.periodes[per];
  /* Les pages les plus lues */
  if (T.pages.length > 1) {
    var g = T.pages[0], s2 = T.pages[1], loin = g.visiteurs >= 3 * s2.visiteurs, par = {};
    C.pages.push(['La page la plus lue est ' + b(ti(g)) + ', avec ' + n(g.visiteurs) + ' visiteurs' + (loin ? ', soit ' + d1(g.visiteurs / s2.visiteurs) + ' fois la deuxième' : '') + '.',
      loin ? (g.s === 'actu' ? 'elle parle d’une actualité : son succès retombera sans doute une fois l’événement passé. C’est le moment d’y proposer des liens vers les autres sites.' : 'c’est un bon point de départ pour faire découvrir le reste.') : 'aucune page n’écrase les autres : l’intérêt se répartit sur plusieurs sujets.']);
    T.pages.forEach(function (x) { par[x.s] = (par[x.s] || 0) + 1; });
    var ks = Object.keys(par).sort(function (x, y) { return par[y] - par[x]; });
    C.pages.push(['Ces ' + T.pages.length + ' pages viennent de ' + (ks.length > 1 ? ks.length + ' sites' : 'un seul site') + ' ; ' + b(o.esc(nom({ site: ks[0] }))) + ' en place ' + par[ks[0]] + '.', par[ks[0]] > T.pages.length / 2 ? 'un seul site attire l’essentiel de l’attention.' : 'plusieurs sites ont au moins une page qui attire.']);
  }
  /* En hausse */
  if (D.hausse.length) {
    var u = D.hausse[0], act = D.hausse.filter(function (x) { return x.s === 'actu'; }).length;
    C.hausse.push(['La plus forte hausse est ' + b(ti(u)) + ', passée de ' + n(u.avant) + ' à ' + n(u.visiteurs) + ' visiteurs en deux semaines.', (u.avant < 20 ? 'le point de départ était bas : à confirmer dans les prochaines semaines.' : 'le sujet intéresse en ce moment : c’est le bon moment pour compléter la page.') + (act && act >= D.hausse.length / 2 ? ' L’actualité tire la liste : ces hausses peuvent retomber après l’événement.' : '')]);
  }
  /* Les pages des anciens sites */
  var P30 = T.historiques || [];
  if (P30.length >= 10) {
    var tv30 = som(P30, function (x) { return x.vues; }), sans = P30.filter(function (x) { return !o.equivalent(x); });
    C.hist.push(['Ces ' + P30.length + ' pages font ' + b(pc(tv30 / th)) + ' des pages vues des anciens sites.', tv30 / th > .5 ? 'ce sont elles qu’il faut soigner en priorité.' : 'le reste se partage entre un grand nombre de pages peu lues.']);
    var th3 = [['le QCM de la FFTir', /qcm/i], ['les cibles à imprimer', /cible/i], ['la licence, EDEN et ITAC', /eden|itac|licence|sia\b/i]].map(function (x) { return [x[0], P30.filter(function (q) { return x[1].test(q.t); }).length]; }).filter(function (x) { return x[1] > 1; }).sort(function (a, c) { return c[1] - a[1]; });
    if (th3.length) C.hist.push(['Les sujets qui reviennent le plus : ' + th3.map(function (x) { return b(x[0]) + ' (' + x[1] + ' pages)'; }).join(' ; ') + '.', 'on y vient pour des besoins pratiques, auxquels les sites actuels peuvent aussi répondre.']);
    C.hist.push(sans.length ? [b(sans.length + (sans.length > 1 ? ' pages n’ont' : ' page n’a')) + ' pas encore de version à jour. La plus lue est ' + ti(sans[0]) + ' (' + n(sans[0].visiteurs) + ' visiteurs).', 'c’est la première à examiner.'] : ['Elles ont ' + b('toutes une version à jour') + '.', 'un lien bien visible en haut des anciennes pages suffit pour y amener les lecteurs.']);
    var cmp = P30.filter(function (x) { var s = A.sites.filter(function (y) { return y.site === x.s; })[0]; return s && comparable(s) && x.visiteurs_prec >= 20; }).map(function (x) { return [x, x.visiteurs / x.visiteurs_prec - 1]; }).sort(function (a, c) { return c[1] - a[1]; });
    if (cmp.length >= 5) {
      var hau = cmp[0], bai = cmp[cmp.length - 1], q1 = function (x) { return b(ti(x[0])) + ' (' + evo(x[1]) + ')'; }, nb = cmp.filter(function (x) { return x[1] < 0; }).length;
      C.hist.push([nb + ' des ' + cmp.length + ' pages comparables reculent.' + (hau[1] > .1 ? ' La plus forte hausse : ' + q1(hau) + '.' : '') + (bai[1] < -.1 ? ' La plus forte baisse : ' + q1(bai) + '.' : ''), nb > cmp.length * .6 ? 'le recul est général, il ne vient pas d’une page en particulier. La saison, Google ou le passage vers les sites actuels peuvent l’expliquer.' : nb < cmp.length * .4 ? 'l’intérêt pour ces pages se maintient ou progresse.' : 'les hausses et les baisses s’équilibrent.']);
    }
  }
  /* Entrainement.MonTirSportif.fr */
  if (T.entrainement && T.entrainement.length > 1) {
    var E = T.entrainement, sE = A.sites.filter(function (s) { return s.site === 'mtsentr'; })[0];
    C.entr.push(['La page la plus lue est ' + b(ti(E[0])) + ', avec ' + n(E[0].visiteurs) + ' visiteurs. ' + E.length + ' pages atteignent 5 visiteurs.', E[0].visiteurs < 50 ? 'les nombres sont petits : l’ordre peut vite changer d’une période à l’autre.' : 'quelques pages font vivre ce site.']);
    if (sE && comparable(sE) && prec(sE) >= 30) { var eE = vues(sE) / prec(sE) - 1; C.entr.push(['Les pages vues de ce site sont ' + b(mot(eE)) + ' (' + evo(eE) + ').', eE < -.04 ? 'il perd des lecteurs. Le message vers les pages à jour garde donc tout son intérêt.' : 'il garde ses lecteurs : le lien vers les pages à jour doit rester bien visible.']); }
  }
  else if (T.entrainement) C.entr.push(['Presque aucune page n’atteint 5 visiteurs sur cette durée.', 'choisissez une période plus longue pour voir ce qui est lu.']);
  /* Outils */
  if (T.outils.length) {
    var u1 = T.outils[0], fid = T.outils.filter(function (x) { return x.visiteurs >= 10; }).sort(function (a, c) { return c.vues / c.visiteurs - a.vues / a.visiteurs; })[0];
    C.outils.push(['L’outil le plus ouvert est ' + b(ti(u1)) + ', avec ' + n(u1.visiteurs) + ' visiteurs.', u1.visiteurs < 150 ? 'les outils touchent encore peu de monde : ces chiffres sont petits, leur ordre peut vite changer.' : 'il peut servir à faire connaître les autres outils.']);
    if (fid && fid.vues / fid.visiteurs >= 2) C.outils.push([b(ti(fid)) + ' est celui que l’on rouvre le plus : ' + d1(fid.vues / fid.visiteurs) + ' ouvertures par visiteur.', 'c’est un outil dont on se sert vraiment, ou que l’équipe a beaucoup testé.']);
  }
  window.mtsComVisiteurs(C, T, T.prec, o, { compare: o.ensemble, tous: true });
  /* Quand */
  var J = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], jt = T.heures.map(function (l) { return som(l); }), tt = som(jt);
  if (tt >= 200) {
    var mj = jt.indexOf(Math.max.apply(null, jt)), soir = som(T.heures, function (l) { return som(l.slice(18)); }) / tt, nuit = som(T.heures, function (l) { return som(l.slice(0, 6)); }) / tt;
    C.quand.push(['Le ' + b(J[mj]) + ' réunit ' + pc(jt[mj] / tt) + ' des visites (14 % si tous les jours étaient égaux).', per === '7' ? 'une seule semaine ne dit pas si c’est une habitude : voyez sur 30 ou 120 jours.' : jt[mj] / tt > .165 ? 'ce jour se détache un peu : ce peut être un bon moment pour publier une nouveauté.' : 'aucun jour ne se détache vraiment : on vient toute la semaine.']);
    C.quand.push(['La soirée, de 18 h à minuit, réunit ' + b(pc(soir)) + ' des visites, pour un quart de la journée.', soir > .28 ? 'c’est un moment fort de lecture.' : 'elle ne compte pas plus que les autres moments.']);
    if (nuit > .06) C.quand.push(['Entre minuit et 6 h, il reste ' + b(pc(nuit)) + ' des visites.', 'ce sont des lecteurs d’autres fuseaux horaires, et sans doute des robots.']);
  }
  return C;
};

/* Provenance, pays, appareils : tous les sites réunis (x.tous) ou un seul site (x.nom, x.hist, x.ref : l'ensemble, pour comparer). */
window.mtsComVisiteurs = function (C, T, Q, o, x) {
  'use strict';
  var n = o.n, b = function (y) { return '<b>' + y + '</b>'; }, pc = function (y) { return y < .01 ? 'moins de 1 %' : Math.round(100 * y) + ' %'; };
  var tot = function (y) { return Object.keys(y).reduce(function (a, k) { return a + y[k]; }, 0); };
  var S = T.sources, ts = tot(S), f = function (k) { return ts ? (S[k] || 0) / ts : 0; }, chez = x.tous ? '' : ' sur ' + b(x.nom), peu = ts < 40;
  if (peu) {
    var rien = [b(x.nom || 'L’ensemble') + ' n’a que ' + n(ts) + ' visites sur cette durée.', 'c’est trop peu pour en tirer une conclusion. Choisissez une période plus longue.'];
    C.src.push(rien); C.pays.push(rien); C.app.push(rien); return;
  }
  var L = { 'Organic Search': 'les moteurs de recherche', 'Direct': 'l’accès direct', 'Referral': 'les liens depuis d’autres sites', 'Organic Social': 'les réseaux sociaux', 'AI Assistant': 'les assistants d’IA', 'Organic Video': 'les vidéos' };
  var R = Object.keys(L).sort(function (y, z) { return f(z) - f(y); }), t1 = R[0], maj = function (y) { return y.charAt(0).toUpperCase() + y.slice(1); };
  C.src.push([maj(L[t1]) + ' : première provenance' + chez + ', avec ' + b(pc(f(t1))) + ' des visites, devant ' + L[R[1]] + ' (' + pc(f(R[1])) + ').', {
    'Organic Search': 'on arrive avec une question précise. Un titre clair et une réponse dès le début de la page comptent plus que tout.',
    'Direct': 'ce sont des habitués, des liens reçus par message, une partie des robots et sans doute l’équipe.',
    'Organic Social': f(t1) > .5 ? 'la fréquentation dépend des publications : sans elles, elle risque de retomber vite.' : 'les publications amènent du monde.',
    'Referral': 'ces liens placés sur d’autres sites sont à garder et à tenir à jour.', 'AI Assistant': 'les assistants citent les pages dans leurs réponses.', 'Organic Video': 'les vidéos conduisent jusqu’aux pages.' }[t1]]);
  if (!x.tous && !x.hist && f('Organic Search') < .15) C.src.push(['Les ' + b('moteurs de recherche') + ' amènent ' + pc(f('Organic Search')) + ' des visites' + (x.refRech ? ', contre ' + pc(x.refRech) + ' sur les sites historiques' : '') + '.', 'à vérifier dans Search Console : ses pages sont-elles bien dans l’index de Google ?']);
  if (x.tous && f('AI Assistant') >= .01) C.src.push(['Les ' + b('assistants d’IA') + ' amènent ' + pc(f('AI Assistant')) + ' des visites.', 'ils citent déjà les sites dans leurs réponses.']);
  if (x.compare && Q && tot(Q.sources) >= 50) {
    var p0 = tot(Q.sources), e = ts / p0 - 1;
    if (Math.abs(e) < .05) C.src.push(['Le nombre de visites est ' + b('stable') + ' (' + n(p0) + ' puis ' + n(ts) + ').', 'la provenance n’explique pas de changement notable.']);
    else { var m = Object.keys(L).map(function (k) { return [k, (S[k] || 0) - (Q.sources[k] || 0)]; }).sort(function (y, z) { return e > 0 ? z[1] - y[1] : y[1] - z[1]; })[0];
      C.src.push(['Les visites sont en ' + b((e > 0 ? 'hausse' : 'baisse') + ' de ' + Math.round(Math.abs(100 * e)) + ' %') + (x.tous ? ', nouveaux sites compris' : '') + '. Le plus gros changement : ' + L[m[0]] + ', de ' + n(Q.sources[m[0]] || 0) + ' à ' + n(S[m[0]] || 0) + '.', 'c’est là qu’il faut chercher l’explication en premier.']); }
  }
  /* Pays */
  var tp = T.pays.reduce(function (a, y) { return a + y[1]; }, 0) + T.pays_autres || 1, part = function (c) { var y = T.pays.filter(function (z) { return z[0] === c; })[0]; return y ? y[1] / tp : 0; };
  if (T.pays.length) {
    var fr = part('FR'), us = part('US'), voisins = part('BE') + part('CH') + part('LU') + part('CA');
    C.pays.push(['La ' + b('France') + ' représente ' + pc(fr) + ' des visiteurs' + chez + (voisins >= .01 ? ' ; la Belgique, la Suisse, le Luxembourg et le Canada, ' + pc(voisins) : '') + '.', fr >= .85 ? 'le public est presque entièrement français.' : fr >= .5 ? 'le public est surtout français, avec une part de lecteurs étrangers et de robots.' : 'moins de la moitié des visiteurs sont en France : une bonne part des visites vient sans doute de robots.']);
    if (us > .07) C.pays.push(['Les ' + b('États-Unis') + ' font ' + pc(us) + ' des visiteurs.', 'c’est trop pour des sites surtout lus en français : une bonne part vient sans doute de robots. Le nombre réel de lecteurs est donc plus bas qu’affiché.']);
  } else C.pays.push(['Aucun pays n’atteint 5 visiteurs sur cette durée.', 'choisissez une période plus longue.']);
  /* Appareils */
  var ta = tot(T.appareils) || 1, mob = (T.appareils.mobile || 0) / ta, qa = x.compare && Q ? tot(Q.appareils) : 0, mq = qa >= 50 ? (Q.appareils.mobile || 0) / qa : null, dm = mq === null ? 0 : mob - mq, ec = x.ref ? mob - (x.ref.mobile || 0) / (tot(x.ref) || 1) : 0;
  C.app.push(['Le ' + b('téléphone') + ' fait ' + pc(mob) + ' des visiteurs' + chez + (mq !== null ? Math.abs(dm) >= .03 ? ', contre ' + pc(mq) + ' avant' : ', comme avant' : '') + '.',
    (mob > .55 ? 'chaque page doit d’abord être agréable sur un petit écran.' : mob > .45 ? 'téléphone et ordinateur sont presque à égalité : les pages doivent être aussi bonnes sur les deux.' : 'l’ordinateur reste devant : on lit sans doute posément, chez soi ou au club.') + (Math.abs(ec) >= .1 ? ' Le téléphone y compte ' + (ec > 0 ? 'plus' : 'moins') + ' que sur l’ensemble des sites.' : '')]);
};

/* Commentaires d'un seul site, choisi dans la liste : provenance, pays, appareils et moments de lecture. */
window.mtsCommentairesSite = function (A, D, per, site, o) {
  'use strict';
  var C = { src: [], pays: [], app: [], quand: [] }, P = D.periodes[per], T = P.par_site[site.site], hist = site.groupe === 'historique', N = '<b>' + o.esc(o.nom(site)) + '</b>';
  var som = function (l) { return l.reduce(function (a, x) { return a + x; }, 0); }, tot = function (x) { return som(Object.keys(x).map(function (k) { return x[k]; })); };
  var pc = function (x) { return x < .01 ? 'moins de 1 %' : Math.round(100 * x) + ' %'; }, b = function (x) { return '<b>' + x + '</b>'; };
  var rh = 0, th = 0; A.sites.forEach(function (s) { var x = s.groupe === 'historique' && P.par_site[s.site]; if (x) { rh += x.sources['Organic Search'] || 0; th += tot(x.sources); } });
  window.mtsComVisiteurs(C, T, T.prec, o, { compare: o.comparable(site), nom: o.esc(o.nom(site)), hist: hist, ref: P.appareils, refRech: th ? rh / th : 0 });
  /* Jours et heures */
  var H = T.heures, nb = H ? som(H.map(som)) : 0;
  if (nb < 200) { C.quand.push([H ? N + ' n’a que ' + o.n(nb) + ' visites sur cette durée.' : N + ' n’a pas assez de visites : le graphique montre tous les sites réunis.', 'c’est trop peu pour repérer une habitude. Choisissez une période plus longue.']); return C; }
  var J = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], j = H.map(som), h = H[0].map(function (_, i) { return som(H.map(function (l) { return l[i]; })); });
  var mj = j.indexOf(Math.max.apply(null, j)), pj = j[mj] / nb, we = (j[5] + j[6]) / nb, sem = per === '7', conseil = !sem && !hist;   /* une seule semaine, ou un ancien site : pas de conseil de publication */
  C.quand.push(['Sur ' + N + ', le ' + b(J[mj]) + ' réunit ' + pc(pj) + ' des visites (14 % si tous les jours étaient égaux).', sem ? 'une seule semaine ne dit pas si c’est une habitude : voyez sur 30 ou 120 jours.' : pj >= .22 ? 'c’est souvent l’effet d’une publication ou d’un événement précis, pas forcément une habitude.' : pj >= .165 ? 'ce jour est un peu au-dessus des autres' + (conseil ? ' : ce peut être un bon jour pour y publier une nouveauté.' : '.') : 'aucun jour ne se détache vraiment : on vient toute la semaine.']);
  var d = 0, best = -1; for (var i = 6; i <= 21; i++) { var x = h[i] + h[i + 1] + h[i + 2]; if (x > best) { best = x; d = i; } }
  C.quand.push(['Le meilleur créneau de trois heures est ' + b(d + ' h – ' + (d + 3 === 24 ? 'minuit' : (d + 3) + ' h')) + ' (' + pc(best / nb) + ' des visites).', conseil ? 'une publication faite juste avant a plus de chances d’être vue.' : 'c’est le moment où le site est le plus consulté.']);
  if (sem) return C;
  if (pj < .22 && we >= .34) C.quand.push(['Le ' + b('week-end') + ' fait ' + pc(we) + ' des visites, pour deux jours sur sept.', 'on y vient surtout quand on a du temps pour lire ou tirer.']);
  else if (pj < .22 && we <= .23) C.quand.push(['Le ' + b('week-end') + ' fait ' + pc(we) + ' des visites.', 'ce site se lit surtout en semaine.']);
  var nuit = som(h.slice(0, 6)) / nb;
  if (nuit >= .1) C.quand.push(['Entre minuit et 6 h, il reste ' + b(pc(nuit)) + ' des visites.', 'ce sont des lecteurs d’autres fuseaux horaires, et sans doute des robots.']);
  return C;
};
