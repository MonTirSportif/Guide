/* Guide MonTirSportif : page « L'activité des sites » (activite.html) et ses sous-pages activite-….html
   (sites, mois, pages, anciens, outils, visiteurs, quand, lire), en français. Chaque page n'affiche que les blocs qu'elle contient.
   Données refaites chaque nuit depuis Google Analytics par prep/.github/scripts/activite.py :
   activite.json (sites, langues, mois) et activite-detail.json (pages, outils, provenance, pays, appareils, heures). */
(function () {
  'use strict';
  var BASE = 'https://prep.montirsportif.com/data/', FR = 'fr-FR';
  var NOM = { pistol: 'Pistolet', prep: 'Préparation', sq: 'SQ Air', rifle: 'Carabine', edt: 'École de tir', tar: 'TAR', actu: 'Actu', thot: 'Thot', club: 'Club', handi: 'Handi', juge: 'Juge', qcm: 'QCM', secu: 'Sécurité', iau: 'Arbalète', mlaic: 'Armes anciennes', prov: 'Prov', tsa: 'Club TSA', guide: 'Guide', mtsfr: 'MonTirSportif.fr', mtscom: 'MonTirSportif.com', mtsentr: 'Entrainement.MonTirSportif.fr' };
  var LG = ['fr', 'en', 'de', 'es', 'it', 'pt'], JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  var SRC = { 'Organic Search': 'Moteurs de recherche', 'Direct': 'Accès direct', 'Referral': 'Liens depuis d’autres sites', 'Organic Social': 'Réseaux sociaux', 'AI Assistant': 'Assistants d’IA', 'Organic Video': 'Vidéos' };
  var APP = { mobile: 'Téléphone', desktop: 'Ordinateur', tablet: 'Tablette' };
  var EQ = {};   /* page d'un ancien site -> version à jour (data/equivalences.json) ; null : pas d'équivalent */
  var A, D, qui = '', per = '30', frais = '';
  function $(i) { return document.getElementById(i); }
  function n(x) { return Number(x || 0).toLocaleString(FR); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function pct(x, t) { var p = t ? 100 * x / t : 0; return p && p < 1 ? '< 1 %' : Math.round(p) + ' %'; }
  function jour(iso, o) { return new Date(iso + 'T12:00:00').toLocaleDateString(FR, o || { day: 'numeric', month: 'long', year: 'numeric' }); }
  function lib() { return per === '365' ? '12 derniers mois' : per + ' derniers jours'; }
  function hist(s) { return s.groupe === 'historique'; }
  function coul(s) { return hist(s) ? 'var(--av-h)' : 'var(--av-n)'; }
  function v(s) { return s.periodes[per]; }
  function somme(l, f) { return l.reduce(function (a, s) { return a + f(s); }, 0); }
  function tries(h) { return A.sites.filter(function (s) { return hist(s) === h && v(s).vues > 0; }).sort(function (a, b) { return v(b).vues - v(a).vues; }); }
  /* Début de mesure : un site trop récent n'a pas de période précédente complète, donc pas d'évolution. */
  function debut(s) {
    if (D && D.debuts[s.site]) return D.debuts[s.site];
    if (!hist(s)) return '';
    var i = s.mois.findIndex(function (x) { return x > 0; }); return i > 0 ? A.mois[i] + '-01' : '';
  }
  function comparable(s) {
    if (!v(s).vues_prec) return false;
    var d = debut(s); return !d || (new Date(A.maj) - new Date(d)) / 864e5 >= 2 * per;
  }
  function signe(a, b) { var p = Math.round(100 * (a - b) / b); return (p > 0 ? '+' : p < 0 ? '−' : '') + n(Math.abs(p)) + ' %'; }
  function evol(s) {
    if (comparable(s)) return signe(v(s).vues, v(s).vues_prec);
    var d = debut(s); if (!d) return '–';
    return 'mesuré depuis ' + (hist(s) ? jour(d, { month: 'long', year: 'numeric' }) : 'le ' + jour(d, { day: 'numeric', month: 'short' }));
  }

  /* Variation par rapport à la période précédente : « ▲ +12 % ». Rien si la valeur précédente manque ou est trop petite. */
  function vari(a, b, avant) {
    if (!b || b < 5) return '';
    var x = signe(a, b), c = x.charAt(0) === '+' ? 'h' : x.charAt(0) === '−' ? 'b' : 's';
    return ' <em class="av-v av-v-' + c + '" title="' + (avant || 'Période précédente') + ' : ' + n(b) + '">' + (c === 's' ? '= ' : '') + x + '</em>';
  }
  function vs(s, k) { return comparable(s) ? vari(v(s)[k], v(s)[k + '_prec']) : ''; }
  function vp(p, k) { var s = A.sites.find(function (x) { return x.site === p.s; }); return s && comparable(s) ? vari(p[k], p[k + '_prec']) : ''; }
  /* Tous les sites réunis : comparable si les sites historiques le sont ; un site actuel pas encore ouvert comptait zéro. */
  function ensemble() { var H = tries(true); return H.length > 0 && H.every(comparable); }

  function tuiles() {
    var N = tries(false), H = tries(true), tn = somme(N, function (s) { return v(s).vues; }), th = somme(H, function (s) { return v(s).vues; });
    var okN = N.some(comparable), ok = ensemble(), vpr = function (s) { return v(s).vues_prec; }, first = N.concat(H).sort(function (a, b) { return v(b).vues - v(a).vues; })[0];
    var t = [['Pages vues, tous les sites', n(tn + th) + (ok ? vari(tn + th, somme(A.sites, vpr)) : ''), 'sur les ' + lib()],
      ['Sites actuels', n(tn) + (okN ? vari(tn, somme(N, vpr)) : ''), 'pages vues' + (D ? ', par ' + n(D.periodes[per].visiteurs.actuels) + ' visiteurs' + (okN && D.periodes[per].prec ? vari(D.periodes[per].visiteurs.actuels, D.periodes[per].prec.visiteurs.actuels) : '') : '')],
      ['Sites historiques', n(th) + (ok ? vari(th, somme(H, vpr)) : ''), 'pages vues'],
      ['Le site le plus lu', esc(NOM[first.site] || first.site), n(v(first).vues) + ' pages vues' + vs(first, 'vues')],
      ['Le site actuel le plus lu', esc(NOM[N[0].site] || N[0].site), n(v(N[0]).vues) + ' pages vues' + vs(N[0], 'vues')],
      ['Des sites à explorer', N.length + ' sites', (D && D.nb_pages ? n(D.nb_pages) + ' pages en français, et ' : '') + 'jusqu’à 6 langues']];
    $('av-tuiles').innerHTML = t.map(function (x) { return '<div class="av-tuile"><span>' + x[0] + '</span><b>' + x[1] + '</b><small>' + x[2] + '</small></div>'; }).join('');
    $('av-vnote').textContent = ok ? '▲ ▼ : variation par rapport aux ' + (per === '365' ? '12 mois' : per + ' jours') + ' d’avant.' + (tn ? ' Le total réunit tous les sites, y compris ceux ouverts entre-temps.' : '') :
      'Sur cette durée, la variation n’apparaît que pour les sites mesurés depuis assez longtemps.';
  }

  function courbe() {
    if (!$('av-courbe')) return;
    var mois = A.mois.slice(), S = [false, true].map(function (h) { return A.mois.map(function (_, i) { return somme(A.sites, function (s) { return hist(s) === h ? s.mois[i] || 0 : 0; }); }); });
    var part = D && D.mois_en_cours && D.mois_en_cours.jusquau.slice(0, 7) === D.mois_en_cours.mois ? D.mois_en_cours : null;
    if (part) { mois.push(part.mois); S[0].push(part.actuels); S[1].push(part.historiques); }
    var tel = innerWidth < 600, W = tel ? 360 : 900, H = tel ? 250 : 300, g = 48, d = 16, h = 22, b = 30, k = mois.length;
    var max = Math.max.apply(null, S[0].concat(S[1])), pas = [1000, 2000, 2500, 5000, 10000, 20000, 50000].find(function (p) { return max / p <= 5; }) || 100000, top = Math.ceil(max / pas) * pas;
    var X = function (i) { return g + i * (W - g - d) / (k - 1); }, Y = function (y) { return h + (H - h - b) * (1 - y / top); };
    var nom = function (m, o) { return jour(m + '-15', o); }, o = '';
    for (var y = 0; y <= top; y += pas) o += '<line x1="' + g + '" x2="' + (W - d) + '" y1="' + Y(y) + '" y2="' + Y(y) + '" stroke="var(--line)"/><text x="' + (g - 8) + '" y="' + (Y(y) + 4) + '" text-anchor="end">' + n(y) + '</text>';
    mois.forEach(function (m, i) { if ((k - 1 - i) % (tel ? 3 : 1) === 0) o += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="' + (i === k - 1 ? 'end' : 'middle') + '">' + nom(m, { month: 'short' }) + '</text>'; });
    [1, 0].forEach(function (j) {
      var c = j ? 'var(--av-h)' : 'var(--av-n)', p = S[j].map(function (y, i) { return X(i).toFixed(1) + ',' + Y(y).toFixed(1); }), fin = part ? k - 2 : k - 1, deb = Math.max(0, S[j].findIndex(function (y) { return y > 0; }) - 1);  /* pas de trait à zéro avant l'ouverture */
      o += '<polyline points="' + p.slice(deb, fin + 1).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
      if (part) o += '<polyline points="' + p.slice(fin).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="2" stroke-dasharray="5 5"/>';
      o += '<circle cx="' + X(k - 1) + '" cy="' + Y(S[j][k - 1]) + '" r="5" fill="' + c + '" stroke="var(--card)" stroke-width="2"/>';
    });
    /* Variation d'un mois à l'autre, seulement entre deux mois où les mêmes sites sont mesurés en entier ; le mois en cours se compare en moyenne par jour. */
    var ouv = [0, 1].map(function (j) { return A.sites.filter(function (s) { return hist(s) === !!j && debut(s); }).map(function (s) { return debut(s).slice(0, 7); }); });
    var vm = function (j, i) {
      if (!i || (j ? ouv[1].some(function (m) { return m === mois[i] || m === mois[i - 1]; }) : ouv[0].slice().sort()[0] >= mois[i - 1])) return '';
      if (!(part && i === k - 1)) return vari(S[j][i], S[j][i - 1], 'Mois précédent');
      var nj = +part.jusquau.slice(8), np = new Date(+mois[i - 1].slice(0, 4), +mois[i - 1].slice(5), 0).getDate();
      return nj < 7 ? '' : vari(Math.round(S[j][i] / nj), Math.round(S[j][i - 1] / np), 'Moyenne par jour, mois précédent');
    };
    var com = A.sites.filter(function (s) { return hist(s) && debut(s) > A.mois[0] + '-31'; }).map(function (s) { return NOM[s.site] + ' est mesuré depuis ' + jour(debut(s), { month: 'long', year: 'numeric' }) + '.'; }).join(' ');
    var el = $('av-courbe');
    el.innerHTML = '<ul class="av-leg"><li><i style="background:var(--av-h)"></i>Sites historiques</li><li><i style="background:var(--av-n)"></i>Sites actuels</li></ul>' +
      '<div class="av-gr"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Pages vues par mois, sites historiques et sites actuels. Les chiffres sont dans le tableau qui suit.">' + o + '<line class="cur" y1="' + h + '" y2="' + (H - b) + '" stroke="var(--mut)" visibility="hidden"/></svg><div class="av-bulle" hidden></div></div>' +
      '<p class="av-note">' + (part ? 'En pointillé : ' + nom(part.mois, { month: 'long' }) + ', compté jusqu’au ' + jour(part.jusquau, { day: 'numeric', month: 'long' }) + '. ' : '') + com + '</p>' +
      '<details class="av-det"><summary>Voir les chiffres du graphique</summary><div class="av-tab" tabindex="0" role="region" aria-label="Pages vues par mois"><table><thead><tr><th scope="col">Mois</th><th scope="col">Sites historiques</th><th scope="col">Sites actuels</th></tr></thead><tbody>' +
      mois.map(function (m, i) { return '<tr><th scope="row">' + nom(m, { month: 'long', year: 'numeric' }) + (part && i === k - 1 ? ' (en cours)' : '') + '</th><td>' + n(S[1][i]) + vm(1, i) + '</td><td>' + n(S[0][i]) + vm(0, i) + '</td></tr>'; }).join('') + '</tbody></table></div><p class="av-note">▲ ▼ : variation par rapport au mois précédent' + (part ? ' ; pour le mois en cours, en moyenne par jour' : '') + '. Rien n’est affiché quand un site commence à être mesuré, ni le mois suivant.</p></details>';
    var svg = el.querySelector('svg'), cur = el.querySelector('.cur'), bu = el.querySelector('.av-bulle');
    svg.addEventListener('pointermove', function (e) {
      var r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(k - 1, Math.round(((e.clientX - r.left) * W / r.width - g) * (k - 1) / (W - g - d))));
      cur.setAttribute('x1', X(i)); cur.setAttribute('x2', X(i)); cur.setAttribute('visibility', 'visible');
      bu.innerHTML = '<b>' + nom(mois[i], { month: 'long', year: 'numeric' }) + '</b><br>Historiques : ' + n(S[1][i]) + vm(1, i) + '<br>Actuels : ' + n(S[0][i]) + vm(0, i); bu.hidden = false;
      bu.style.left = Math.max(85, Math.min(r.width - 85, X(i) * r.width / W)) + 'px';
    });
    svg.addEventListener('pointerleave', function () { cur.setAttribute('visibility', 'hidden'); bu.hidden = true; });
  }

  function lien(s) { return '<a href="' + esc(s.adresse) + '">' + esc(NOM[s.site] || s.site) + '</a>'; }
  function tableau() {
    var h = '<table><thead><tr><th scope="col">Site</th><th scope="col">Visiteurs</th>' + LG.map(function (l) { return '<th scope="col">' + l.toUpperCase() + '</th>'; }).join('') + '<th scope="col" class="tot">Pages vues</th><th scope="col">Évolution des pages vues</th></tr></thead><tbody>', c = '', tot = {}, tv = 0;
    [[true, 'Sites historiques'], [false, 'Sites actuels']].forEach(function (g) {
      var L = tries(g[0]); if (!L.length) return;
      h += '<tr class="grp"><th colspan="10" scope="colgroup">' + g[1] + '</th></tr>'; c += '<h3>' + g[1] + '</h3>';
      L.forEach(function (s, i) {
        if (i === 6) c += '<details class="av-det"><summary>Voir les ' + (L.length - 6) + ' autres sites</summary><div class="av-pile">';
        var x = v(s), la = x.langues; tv += x.vues; LG.forEach(function (l) { tot[l] = (tot[l] || 0) + la[l]; });
        h += '<tr><th scope="row">' + lien(s) + '</th><td>' + n(x.visiteurs) + vs(s, 'visiteurs') + '</td>' + LG.map(function (l) { return '<td>' + (la[l] ? n(la[l]) : '·') + '</td>'; }).join('') + '<td class="tot">' + n(x.vues) + '</td><td class="evo">' + (vs(s, 'vues') || evol(s)) + '</td></tr>';
        var aut = LG.slice(1).filter(function (l) { return la[l]; });
        c += '<div class="av-c" style="--c:' + coul(s) + '">' + lien(s) + '<p class="av-ch"><span><b>' + n(x.vues) + '</b> pages vues' + vs(s, 'vues') + '</span><span><b>' + n(x.visiteurs) + '</b> visiteurs' + vs(s, 'visiteurs') + '</span></p>' + (comparable(s) ? '' : '<p class="av-note">' + evol(s).replace(/^m/, 'M') + '</p>') +
          (aut.length ? '<p class="av-note">' + ['fr'].concat(aut).map(function (l) { return l.toUpperCase() + ' ' + n(la[l]); }).join(' · ') + '</p>' : '') + '</div>';
      });
      if (L.length > 6) c += '</div></details>';
    });
    h += '</tbody><tfoot><tr><th scope="row">Ensemble</th><td></td>' + LG.map(function (l) { return '<td>' + n(tot[l]) + '</td>'; }).join('') + '<td class="tot">' + n(tv) + '</td><td class="evo">' + (ensemble() ? vari(tv, somme(A.sites, function (s) { return v(s).vues_prec; })) : '') + '</td></tr></tfoot></table>';
    $('av-table').innerHTML = h; $('av-cartes').innerHTML = c;
  }

  function liste(id, L, c) {
    if (!$(id)) return;
    if (!L || !L.length) { $(id).innerHTML = '<p class="av-note">Pas encore assez de visites pour établir cette liste.</p>'; return; }
    var m = L[0].visiteurs;
    var R = L.map(function (p) {
      return '<li><div class="av-l"><a href="' + esc(p.u) + '">' + esc(p.t) + '</a><span>' + n(p.visiteurs) + vp(p, 'visiteurs') + '</span></div><small>' + esc(NOM[p.s] || p.s) + ' · ' + n(p.vues) + ' pages vues</small><i class="av-b" style="--c:' + c + ';width:' + 100 * p.visiteurs / m + '%"></i></li>';
    });
    $(id).innerHTML = '<ol class="av-liste">' + R.slice(0, 5).join('') + '</ol>' + (R.length > 5 ? '<details class="av-det"><summary>Voir les ' + (R.length - 5) + ' suivantes</summary><ol class="av-liste" start="6">' + R.slice(5).join('') + '</ol></details>' : '');
  }
  /* Les 30 pages les plus lues des trois anciens sites réunis ; la section reste cachée tant que le relevé ne les contient pas. */
  function cleEq(p) { var k = p.u; try { k = decodeURI(k); } catch (e) {} return k.replace(/\/$/, ''); }
  function aJour(p) {
    var k = cleEq(p);
    if (!(k in EQ)) return '<span class="av-non">À compléter</span>';
    var e = EQ[k]; if (!e) return '<span class="av-non">Pas encore d’équivalent</span>';
    var s = (e.u.match(/\/\/([a-z]+)\./) || [])[1];
    return '<a href="' + esc(e.u) + '">' + esc(e.t) + '</a><small>' + esc(NOM[s] || s) + (e.proche ? ' · page la plus proche' : '') + '</small>';
  }
  function historiques(L) {
    var vide = !L || !L.length;
    $('pages-anciens-sites').hidden = vide; if (vide) return;
    $('av-hist').innerHTML = '<table><thead><tr><th scope="col">Rang</th><th scope="col">Page</th><th scope="col">Visiteurs</th><th scope="col">Pages vues</th><th scope="col" class="av-eq">Version à jour</th></tr></thead><tbody>' +
      L.map(function (p, i) { return '<tr' + (i > 9 ? ' class="av-suite" hidden' : '') + '><td>' + (i + 1) + '</td><th scope="row"><a href="' + esc(p.u) + '">' + esc(p.t) + '</a><small>' + esc(NOM[p.s] || p.s) + '</small><div class="av-eq-tel"><b>Version à jour</b>' + aJour(p) + '</div></th><td class="tot">' + n(p.visiteurs) + vp(p, 'visiteurs') + '</td><td>' + n(p.vues) + vp(p, 'vues') + '</td><td class="av-eq">' + aJour(p) + '</td></tr>'; }).join('') + '</tbody></table>' + (L.length > 10 ? '<p class="av-maj-b"><button type="button" id="av-suite">Voir les ' + (L.length - 10) + ' suivantes</button></p>' : '');
    if ($('av-suite')) $('av-suite').onclick = function () { Array.prototype.forEach.call(document.querySelectorAll('.av-suite'), function (e) { e.hidden = false; }); this.parentNode.remove(); };
  }
  function barres(id, L, compare) {
    if (!L.length) { $(id).innerHTML = '<p class="av-note">Pas encore assez de visites.</p>'; return; }
    var t = L.reduce(function (a, x) { return a + x[1]; }, 0), m = Math.max.apply(null, L.map(function (x) { return x[1]; }));
    $(id).innerHTML = '<ul class="av-liste">' + L.map(function (x) { return '<li title="' + n(x[1]) + '"><div class="av-l">' + '<span>' + esc(x[0]) + '</span><span>' + pct(x[1], t) + (compare ? vari(x[1], x[2]) : '') + '</span></div><i class="av-b" style="width:' + 100 * x[1] / m + '%"></i></li>'; }).join('') + '</ul>';
  }
  function detail() {
    var p = D.periodes[per];
    liste('av-pages', p.pages, 'var(--av-n)'); if ($('av-entr-bloc')) $('av-entr-bloc').hidden = !p.entrainement; if (p.entrainement) liste('av-entr', p.entrainement, 'var(--av-h)');
    if ($('av-hist')) historiques(p.historiques);
    liste('av-outils', p.outils, 'var(--av-n)');
    parSite();
  }
  /* Le site choisi vaut pour les deux sections : provenance, et jours et heures. */
  function parSite() { if ($('av-src')) origine(); if ($('av-quand')) quand(); liens(); }
  /* La période et le site choisis suivent d'une page à l'autre. */
  function liens() { Array.prototype.forEach.call(document.querySelectorAll('a[data-av-per]'), function (a) { a.href = a.getAttribute('href').split('?')[0] + '?periode=' + per + (qui ? '&site=' + qui : ''); }); }
  function choix(se) {
    var S = D.periodes[per].par_site || {}; if (qui && !S[qui]) qui = '';   /* site sans assez de visites sur cette période */
    var opt = function (h) { return tries(h).filter(function (s) { return S[s.site]; }).map(function (s) { return '<option value="' + esc(s.site) + '">' + esc(NOM[s.site] || s.site) + ' (' + n(v(s).visiteurs) + ' visiteurs)</option>'; }).join(''); };
    se.innerHTML = '<option value="">Tous les sites réunis</option><optgroup label="Sites actuels">' + opt(false) + '</optgroup><optgroup label="Sites historiques">' + opt(true) + '</optgroup>'; se.value = qui; se.parentNode.hidden = !D.periodes[per].par_site;
  }
  /* D'où viennent les visiteurs : tous les sites réunis, ou le site choisi dans la liste. */
  function origine() {
    var P = D.periodes[per], S = P.par_site || {}, pays = null; try { pays = new Intl.DisplayNames(['fr'], { type: 'region' }); } catch (e) {}
    choix($('av-qui'));
    var site = qui && A.sites.find(function (s) { return s.site === qui; }), p = qui ? S[qui] : P, compare = site ? comparable(site) : ensemble();
    $('av-qui-n').textContent = site ? (compare ? '' : 'Pas encore de variation pour ce site sur cette durée : ' + evol(site).replace(/\.$/, '') + '.') + (v(site).visiteurs < 50 ? ' Peu de visiteurs : ces parts peuvent vite changer.' : '') : '';
    var q = p.prec || { sources: {}, pays: {}, appareils: {} };
    var grouper = function (o) { var s = {}; Object.keys(o).forEach(function (k) { var l = SRC[k] || 'Autres'; s[l] = (s[l] || 0) + o[k]; }); return s; };
    var s = grouper(p.sources), sq = grouper(q.sources), aut = s.Autres || 0; delete s.Autres;
    s = Object.keys(s).map(function (k) { return [k, s[k], sq[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); if (aut) s.push(['Autres', aut, sq.Autres]);
    barres('av-src', s, compare);
    barres('av-pays', p.pays.map(function (x) { return [pays ? pays.of(x[0]) : x[0], x[1], q.pays[x[0]]]; }).concat(p.pays_autres && p.pays.length ? [['Autres pays', p.pays_autres, q.pays_autres]] : []), compare);
    barres('av-app', Object.keys(p.appareils).filter(function (k) { return APP[k]; }).map(function (k) { return [APP[k], p.appareils[k], q.appareils[k]]; }), compare);
  }
  function quand() {
    choix($('av-qui2'));
    var P = D.periodes[per], p = qui && P.par_site[qui].heures ? P.par_site[qui] : P, site = qui && A.sites.find(function (s) { return s.site === qui; });
    var nb = somme(p.heures, function (l) { return somme(l, function (x) { return x; }); });
    $('av-qui2-n').textContent = site && nb < 200 ? 'Seulement ' + n(nb) + ' visites sur cette durée : le jour et l’heure les plus actifs peuvent vite changer.' : '';
    var h = p.heures, max = Math.max.apply(null, h.map(function (l) { return Math.max.apply(null, l); })) || 1;
    var add = function (a, b) { return a + b; }, tj = h.map(function (l) { return l.reduce(add, 0); }), th = h[0].map(function (_, i) { return somme(h, function (l) { return l[i]; }); }), tt = tj.reduce(add, 0);
    var bj = tj.indexOf(Math.max.apply(null, tj)), bh = th.indexOf(Math.max.apply(null, th));
    $('av-quand').innerHTML = '<p>Le jour le plus actif est le <b>' + JOURS[bj] + '</b> (' + pct(tj[bj], tt) + ' des visites). L’heure la plus active est <b>' + bh + ' h – ' + (bh + 1) + ' h</b>.</p><div class="av-heat" aria-hidden="true">' +
      h.map(function (l, j) { return '<span>' + JOURS[j].slice(0, 3) + '.</span>' + l.map(function (x, i) { return '<i title="' + JOURS[j] + ', ' + i + ' h – ' + (i + 1) + ' h : ' + n(x) + ' visites" style="opacity:' + (.06 + .94 * x / max).toFixed(2) + '"></i>'; }).join(''); }).join('') +
      '<span></span><b>0 h</b><b>6 h</b><b>12 h</b><b>18 h</b></div><p class="av-note">Plus la case est foncée, plus il y a de visites. Heure de Paris.</p><details class="av-det"><summary>Voir les chiffres par jour</summary><div class="av-tab" tabindex="0" role="region" aria-label="Visites par jour et par moment"><table><thead><tr><th scope="col">Jour</th><th scope="col">Nuit (0 h – 6 h)</th><th scope="col">Matin</th><th scope="col">Après-midi</th><th scope="col">Soir (18 h – 0 h)</th></tr></thead><tbody>' +
      h.map(function (l, j) { return '<tr><th scope="row">' + JOURS[j] + '</th>' + [0, 6, 12, 18].map(function (d) { return '<td>' + n(l.slice(d, d + 6).reduce(add, 0)) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></details>';
  }
  function hausse() {
    if (!$('av-hausse')) return;
    if (!D.hausse.length) { $('av-hausse-bloc').hidden = true; return; }
    $('av-hausse').innerHTML = '<ul class="av-liste">' + D.hausse.map(function (p) { return '<li><div class="av-l"><a href="' + esc(p.u) + '">' + esc(p.t) + '</a><span>' + n(p.avant) + ' → <b>' + n(p.visiteurs) + '</b>' + vari(p.visiteurs, p.avant, '14 jours précédents') + '</span></div><small>' + esc(NOM[p.s] || p.s) + '</small></li>'; }).join('') + '</ul>';
  }
  /* Chaque tableau et chaque graphique a son encadré : <aside class="av-com" id="com-CLÉ">. Une entrée = [constat, interprétation]. */
  function commenter() {
    if (!window.mtsCommentaires) return;
    var c = {}, site = D && qui && A.sites.find(function (s) { return s.site === qui; });
    try { var o = { n: n, esc: esc, comparable: comparable, nom: function (s) { return NOM[s.site] || s.site; }, ensemble: ensemble(), equivalent: function (p) { return EQ[cleEq(p)]; } };
      c = window.mtsCommentaires(A, D, per, o);
      if (site) Object.assign(c, window.mtsCommentairesSite(A, D, per, site, o)); } catch (e) { console.warn('Commentaires', e); }
    Array.prototype.forEach.call(document.querySelectorAll('.av-com'), function (el) {
      var L = c[el.id.slice(4)] || []; el.hidden = !L.length;
      el.innerHTML = '<p class="av-com-t">Ce que disent ces chiffres</p><ul>' + L.map(function (x) { return '<li>' + x[0] + (x[1] ? '<span class="av-int"><b>Interprétation :</b> ' + x[1] + '</span>' : '') + '</li>'; }).join('') + '</ul>';
    });
  }
  function tout() {
    Array.prototype.forEach.call(document.querySelectorAll('.av-per button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.per === per)); });
    Array.prototype.forEach.call(document.querySelectorAll('.av-lib'), function (e) { e.textContent = lib(); });
    if ($('av-tuiles')) tuiles(); if ($('av-table')) tableau(); if (D) detail(); else liens();
    commenter();
  }
  function lire(f) { return fetch(BASE + f + '?d=' + (frais || new Date().toISOString().slice(0, 10)), { cache: frais ? 'no-store' : 'no-cache' }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }); }
  
  function charger() {
    return Promise.all([lire('activite.json'), lire('activite-detail.json').catch(function () { return null; }),
      fetch('data/equivalences.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })]).then(function (r) {
      A = r[0]; D = r[1]; EQ = r[2];
      $('av-maj').textContent = 'Mis à jour le ' + jour(A.maj) + '. Les chiffres s’arrêtent à la veille.';
      if (!A.sites[0].periodes['7'] || D && !D.periodes['7']) { if (document.querySelector('[data-per="7"]')) document.querySelector('[data-per="7"]').hidden = true; if (per === '7') per = '30'; }
      tout(); courbe(); if (D) hausse(); Array.prototype.forEach.call(document.querySelectorAll('[data-detail]'), function (e) { e.hidden = !D; });
    });
  }
  var q0 = new URLSearchParams(location.search); if (['7', '30', '120', '365'].indexOf(q0.get('periode')) >= 0) per = q0.get('periode'); if (NOM[q0.get('site')]) qui = q0.get('site');
  ['av-qui', 'av-qui2'].forEach(function (i) { if ($(i)) $(i).addEventListener('change', function () { qui = this.value; parSite(); commenter(); }); });
  charger().then(function () {
    var w = innerWidth < 600; addEventListener('resize', function () { if ((innerWidth < 600) !== w) { w = !w; courbe(); } });
    if (document.querySelector('.av-per')) document.querySelector('.av-per').addEventListener('click', function (e) { var b = e.target.closest('button[data-per]'); if (b) { per = b.dataset.per; tout(); } });
    if (location.hash.length > 1) { var c = $(location.hash.slice(1)); if (c) c.scrollIntoView(); }
  }).catch(function () { $('av-maj').textContent = 'Les chiffres ne sont pas disponibles pour le moment. Réessayez un peu plus tard.'; });

  /* ---------- « Mettre à jour maintenant » ----------
     La tâche GitHub qui refait les chiffres (prep, activite.yml) est lancée par le service maj-activite pour un administrateur connecté,
     sinon à la main sur GitHub : aucune clé secrète n'est écrite ici. La page suit la tâche (adresse publique, sans clé, 60 demandes par heure), puis recharge les chiffres. */
  var API = 'https://api.github.com/repos/MonTirSportif/prep/actions/workflows/activite.yml/runs?per_page=1';
  var bt = $('av-go'), et = $('av-etat'), aide = $('av-aide'), minut = 0, depart = null, limite = 0;
  function dit(x) { et.textContent = x; }
  function heure(d) { return new Date(d).toLocaleTimeString(FR, { hour: '2-digit', minute: '2-digit' }).replace(':', ' h '); }
  function derniere() { return fetch(API, { cache: 'no-store' }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (j) { return j.workflow_runs[0]; }); }
  function finir(x) { clearTimeout(minut); minut = 0; bt.disabled = false; aide.hidden = true; dit(x); }
  function plusTard(f, s) { clearTimeout(minut); minut = setTimeout(f, s * 1000); }
  function version() { return fetch(BASE + 'activite.json?t=' + Date.now(), { method: 'HEAD', cache: 'no-store' }).then(function (r) { return r.headers.get('last-modified') || ''; }).catch(function () { return ''; }); }
  function recharger(run, avant, essais) {   /* le site publie les nouveaux chiffres une minute environ après la fin de la tâche */
    version().then(function (v) {
      if (v === avant && essais > 0) { plusTard(function () { recharger(run, avant, essais - 1); }, 15); return; }
      frais = String(Date.now());
      charger().then(function () { finir('C’est à jour : relevé terminé à ' + heure(run.updated_at) + '.'); }, function () { finir('Le relevé est terminé, mais les chiffres n’ont pas pu être rechargés. Rechargez la page.'); });
    });
  }
  function suivre(avant) {
    derniere().then(function (run) {
      if (run.id === depart) {
        if (Date.now() > limite) { finir('Aucune mise à jour n’a été lancée. Touchez de nouveau le bouton pour recommencer.'); return; }
        plusTard(function () { suivre(avant); }, 20); return;
      }
      if (run.status !== 'completed') { aide.hidden = true; dit('Mise à jour en cours, 2 à 5 minutes. Vous pouvez laisser cette page ouverte.'); plusTard(function () { suivre(avant); }, 20); return; }
      if (run.conclusion !== 'success') { finir('La mise à jour a échoué. Les chiffres précédents restent affichés.'); return; }
      dit('Relevé terminé, les nouveaux chiffres arrivent…'); recharger(run, avant, 12);
    }).catch(function () { finir('Le suivi n’est pas disponible pour le moment. La mise à jour continue peut-être : rechargez la page dans 5 minutes.'); });
  }
  /* Gestionnaire connecté à son compte : le service maj-activite (Supabase) lance la tâche, la clé GitHub reste chez lui.
     Rend l'état : lancee, en-cours, recent, connexion, reserve, cle-absente… ou '' sans session. */
  var SB = 'https://usubspvspiuqirugdurj.supabase.co', CLE = 'sb_publishable_7ebnCy3RhxWwxb75Jo8YBw_7hDN-Fkw', sb = null;
  function connecte() { try { return !!localStorage.getItem('sb-usubspvspiuqirugdurj-auth-token'); } catch (e) { return false; } }
  function lancer() {
    if (!connecte()) return Promise.resolve('');
    return new Promise(function (ok) {
      if (window.supabase) { ok(); return; }
      var s = document.createElement('script'); s.src = 'js/vendor/supabase-2.120.0.js'; s.onload = s.onerror = function () { ok(); }; document.head.appendChild(s);
    }).then(function () {
      sb = sb || window.supabase.createClient(SB, CLE, { auth: { flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
      return sb.auth.getSession();
    }).then(function (r) {
      var s = r.data && r.data.session; if (!s) return '';
      return fetch(SB + '/functions/v1/maj-activite', { method: 'POST', headers: { apikey: CLE, Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: '{}' })
        .then(function (x) { return x.json(); }).then(function (j) { return j.etat || ''; });
    }).catch(function () { return 'service'; });
  }
  if (bt) bt.addEventListener('click', function () {
    bt.disabled = true; aide.hidden = true; dit('Vérification…');
    Promise.all([derniere().catch(function () { return null; }), version()]).then(function (r) {
      var run = r[0], avant = r[1]; limite = Date.now() + 10 * 6e4;
      if (run && run.status !== 'completed') { depart = null; suivre(avant); return; }
      return lancer().then(function (etat) {
        if (etat === 'recent') { finir('Une mise à jour vient de se terminer. Attendez 10 minutes avant d’en lancer une autre.'); return; }
        if (etat === 'lancee' || etat === 'en-cours') {
          if (!run) { finir('Mise à jour lancée. Rechargez la page dans 5 minutes.'); return; }
          depart = etat === 'lancee' ? run.id : null; dit('Mise à jour lancée…'); plusTard(function () { suivre(avant); }, 20); return;
        }
        aide.hidden = false;
        var x = { reserve: 'Ce compte ne peut pas lancer la mise à jour d’ici. ', connexion: 'Votre session a expiré : reconnectez-vous. ', 'cle-absente': 'La clé GitHub n’est pas encore enregistrée. ', 'cle-refusee': 'GitHub refuse la clé : elle est périmée ou incomplète. ', service: 'Le lancement direct ne répond pas. ', github: 'GitHub ne répond pas. ', verification: 'Le compte n’a pas pu être vérifié. ' }[etat] || '';
        if (!run) { bt.disabled = false; dit(x + 'Le suivi n’est pas disponible pour le moment : après le lancement, rechargez la page dans 5 minutes.'); return; }
        depart = run.id; dit(x + 'Dernier relevé : le ' + jour(run.updated_at.slice(0, 10), { day: 'numeric', month: 'long' }) + ' à ' + heure(run.updated_at) + '. En attente du lancement sur GitHub…');
        plusTard(function () { suivre(avant); }, 20);
      });
    });
  });
})();
