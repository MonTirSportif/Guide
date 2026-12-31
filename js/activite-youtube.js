/* Guide MonTirSportif : pages « L'activité de la chaîne YouTube » (activite-youtube.html : chiffres clés)
   et ses sous-pages activite-youtube-….html (bilan, jours, mois, abonnes, videos, lire), en français. Chaque page n'affiche que les parties qu'elle contient.
   Données : data/youtube.json, refait chaque jour par outils/youtube.py (tâche youtube.yml). Aucun chiffre n'est écrit ici. */
(function () {
  'use strict';
  var FR = 'fr-FR', J = 864e5, D, per = 30, REGLES = [['2026-08-27', 'le 27 août 2026'], ['2026-11-16', 'le 16 novembre 2026']];
  function $(i) { return document.getElementById(i); }
  function n(x) { return Math.round(x || 0).toLocaleString(FR); }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function pl(x, un, des) { return n(x) + ' ' + (Math.abs(x) < 2 ? un : des); }
  function t(iso) { return Date.parse(iso + 'T12:00:00Z'); }
  function iso(i) { return new Date(t(D.debut) + i * J).toISOString().slice(0, 10); }
  function rang(d) { return Math.round((t(d) - t(D.debut)) / J); }
  function jour(d, o) { return new Date(t(d)).toLocaleDateString(FR, Object.assign({ timeZone: 'UTC' }, o || { day: 'numeric', month: 'long' })); }
  function som(L) { return L.reduce(function (a, x) { return a + x; }, 0); }
  function med(L) { var s = L.slice().sort(function (a, b) { return a - b; }), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function signe(a, b) { var p = Math.round(100 * (a - b) / b); return (p > 0 ? '+' : p < 0 ? '−' : '') + n(Math.abs(p)) + ' %'; }
  function vari(a, b, avant) {
    if (!b || b < 5) return '';
    var x = signe(a, b), c = x.charAt(0) === '+' ? 'h' : x.charAt(0) === '−' ? 'b' : 's';
    return ' <em class="av-v av-v-' + c + '" title="' + (avant || 'Période précédente') + ' : ' + n(b) + '">' + (c === 's' ? '= ' : '') + x + '</em>';
  }
  function plus(x) { return (x > 0 ? '+' : x < 0 ? '−' : '') + n(Math.abs(x)); }
  function b(x) { return '<b>' + x + '</b>'; }
  function lib() { return per === 365 ? '12 derniers mois' : per + ' derniers jours'; }
  function duree() { return per === 365 ? '12 mois' : per + ' jours'; }
  /* Fenêtre courante (k = 0) ou précédente (k = 1) : rangs [de, à[ dans D.vues */
  function fen(k) { var N = D.vues.length; return [N - per * (k + 1), N - per * k]; }
  function vues(k) { var f = fen(k); return D.vues.slice(Math.max(0, f[0]), f[1]); }
  function pubs(de, a) { var s = 0; Object.keys(D.publications).forEach(function (d) { var i = rang(d); if (i >= de && i < a) s += D.publications[d]; }); return s; }
  function gain(k) { var f = fen(k); return D.abonnes[f[1] - 1] - D.abonnes[f[0] - 1]; }
  function ok() { return fen(1)[0] > 0; }

  function tuiles() {
    var V = vues(0), P = vues(1), f = fen(0), g = fen(1), a = som(V), av = som(P), p = pubs(f[0], f[1]), pp = pubs(g[0], g[1]), c = ok();
    var T = [['Vues', n(a) + (c ? vari(a, av) : ''), c ? 'contre ' + n(av) + ' sur les ' + duree() + ' d’avant' : 'sur les ' + lib()],
      ['Un jour ordinaire', n(med(V)) + ' vues' + (c ? vari(med(V), med(P)) : ''), 'en moyenne, ' + n(a / per) + ' par jour'],
      ['Abonnés gagnés', plus(gain(0)), c ? 'contre ' + plus(gain(1)) + ' sur les ' + duree() + ' d’avant' : ''],
      ['Vidéos publiées', n(p) + (pp >= 10 ? vari(p, pp) : ''), 'contre ' + n(pp) + ' sur les ' + duree() + ' d’avant'],
      ['Abonnés aujourd’hui', n(D.total.abonnes), 'nombre arrondi par YouTube'],
      ['Depuis l’ouverture', n(D.total.vues) + ' vues', pl(D.total.videos, 'vidéo publique', 'vidéos publiques')]];
    $('yt-tuiles').innerHTML = T.map(function (x) { return '<div class="av-tuile"><span>' + x[0] + '</span><b>' + x[1] + '</b><small>' + x[2] + '</small></div>'; }).join('');
    var R = REGLES.filter(function (r) { var i = rang(r[0]); return i > g[0] && i < f[1]; }).map(function (r) { return r[1]; });
    $('yt-regle').innerHTML = R.length ? 'À lire avec prudence : YouTube a changé sa façon de compter les vues ' + R.join(' et ') + ', pendant les périodes comparées. Une partie de la variation peut venir de là. <a href="activite-youtube-lire.html">En savoir plus</a>' : '';
  }

  function echelle(max, min) {
    min = min || 0; var pas = 1, L = [1, 2, 5], k = 0;
    while ((max - min) / pas > 5) { k++; pas = L[k % 3] * Math.pow(10, Math.floor(k / 3)); }
    var bas = Math.floor(min / pas) * pas; return { pas: pas, bas: bas, haut: Math.max(bas + pas, Math.ceil(max / pas) * pas) };
  }
  function cadre() { var tel = innerWidth < 600; return { tel: tel, W: tel ? 360 : 900, H: tel ? 230 : 280, g: 48, d: 14, h: 16, b: 30 }; }
  function grille(c, e, Y) { var o = ''; for (var y = e.bas; y <= e.haut; y += e.pas) o += '<line x1="' + c.g + '" x2="' + (c.W - c.d) + '" y1="' + Y(y) + '" y2="' + Y(y) + '" stroke="var(--line)"/><text x="' + (c.g - 8) + '" y="' + (Y(y) + 4) + '" text-anchor="end">' + n(y) + '</text>'; return o; }
  function survol(el, c, k, X, bulle, montre) {
    var svg = el.querySelector('svg'), bu = el.querySelector('.av-bulle');
    svg.addEventListener('pointermove', function (e) {
      var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * c.W / r.width, i = 0, m = 1e9;
      for (var q = 0; q < k; q++) if (Math.abs(X(q) - x) < m) { m = Math.abs(X(q) - x); i = q; }
      bu.innerHTML = bulle(i); bu.hidden = false; var w = bu.offsetWidth / 2; bu.style.left = Math.max(w, Math.min(r.width - w, X(i) * r.width / c.W)) + 'px'; montre(i);
    });
    svg.addEventListener('pointerleave', function () { bu.hidden = true; montre(-1); });
  }

  /* Points de la courbe : un par jour, ou un par tranche de 7 jours sur 12 mois (en partant du dernier jour) */
  function points(k) {
    var f = fen(k), L = [], p = per === 365 ? 7 : 1;
    for (var a = f[1]; a > f[0] && a - p >= 0; a -= p) { if (a - p < f[0]) break; L.unshift({ de: a - p, a: a, v: som(D.vues.slice(a - p, a)), p: pubs(a - p, a) }); }
    return L;
  }
  function quand(x) { return x.a - x.de > 1 ? 'du ' + jour(iso(x.de), { day: 'numeric', month: 'short' }) + ' au ' + jour(iso(x.a - 1), { day: 'numeric', month: 'short', year: 'numeric' }) : jour(iso(x.de), { weekday: 'long', day: 'numeric', month: 'long' }); }
  function jours() {
    var A = points(0), B = ok() ? points(1) : [], k = A.length, c = cadre(), e = echelle(Math.max.apply(null, A.concat(B).map(function (x) { return x.v; }))), sem = per === 365;
    var X = function (i) { return c.g + i * (c.W - c.g - c.d) / (k - 1); }, Y = function (y) { return c.h + (c.H - c.h - c.b) * (1 - y / e.haut); };
    var tr = function (L) { return L.map(function (x, i) { return X(i).toFixed(1) + ',' + Y(x.v).toFixed(1); }).join(' '); }, o = grille(c, e, Y), nb = c.tel ? 3 : 6;
    for (var q = 0; q < nb; q++) { var i = Math.round(q * (k - 1) / (nb - 1)); o += '<text x="' + X(i) + '" y="' + (c.H - 6) + '" text-anchor="' + (q === nb - 1 ? 'end' : q ? 'middle' : 'start') + '">' + jour(iso(A[i].a - 1), { day: 'numeric', month: 'short' }) + '</text>'; }
    if (B.length) o += '<polyline points="' + tr(B) + '" fill="none" stroke="var(--mut)" stroke-width="1.5" stroke-dasharray="5 4" stroke-linejoin="round" opacity=".8"/>';
    o += '<polyline points="' + tr(A) + '" fill="none" stroke="var(--av-n)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
    A.forEach(function (x, i) { if (x.p) o += '<circle cx="' + X(i) + '" cy="' + Y(0) + '" r="' + (c.tel ? 3 : 4) + '" fill="var(--txt)" stroke="var(--card)" stroke-width="1.5"/>'; });
    o += '<g class="cur" visibility="hidden"><line y1="' + c.h + '" y2="' + (c.H - c.b) + '" stroke="var(--mut)"/><circle r="5" fill="var(--av-n)" stroke="var(--card)" stroke-width="2"/></g>';
    var el = $('yt-jours'), titre = sem ? 'Vues par tranche de 7 jours' : 'Vues par jour';
    el.innerHTML = '<ul class="av-leg"><li><i style="background:var(--av-n)"></i>' + titre + '</li>' + (B.length ? '<li><i class="tir"></i>' + (sem ? '12 mois' : per + ' jours') + ' d’avant</li>' : '') + '<li><i class="pt"></i>' + (sem ? 'Semaine' : 'Jour') + ' avec publication</li></ul><div class="av-gr"><svg viewBox="0 0 ' + c.W + ' ' + c.H + '" role="img" aria-label="' + titre + '. Les chiffres sont dans le tableau qui suit.">' + o + '</svg><div class="av-bulle" hidden></div></div>' +
      '<details class="av-det"><summary>Voir les chiffres du graphique</summary><div class="av-tab" tabindex="0" role="region" aria-label="' + titre + '"><table><thead><tr><th scope="col">' + (sem ? 'Semaine' : 'Jour') + '</th><th scope="col">Vues</th><th scope="col">Période d’avant</th><th scope="col">Publiées</th></tr></thead><tbody>' +
      A.map(function (x, i) { return '<tr><th scope="row">' + quand(x) + '</th><td>' + n(x.v) + '</td><td>' + (B[i] ? n(B[i].v) : '–') + '</td><td>' + (x.p || '·') + '</td></tr>'; }).reverse().join('') + '</tbody></table></div></details>';
    var cur = el.querySelector('.cur');
    survol(el, c, k, X, function (i) { return '<b>' + quand(A[i]) + '</b><br>' + pl(A[i].v, 'vue', 'vues') + (B[i] ? '<br>Période d’avant : ' + n(B[i].v) : '') + (A[i].p ? '<br>' + pl(A[i].p, 'vidéo publiée', 'vidéos publiées') : ''); },
      function (i) { cur.setAttribute('visibility', i < 0 ? 'hidden' : 'visible'); if (i < 0) return; var l = cur.firstChild, r = cur.lastChild; l.setAttribute('x1', X(i)); l.setAttribute('x2', X(i)); r.setAttribute('cx', X(i)); r.setAttribute('cy', Y(A[i].v)); });
  }

  /* Mois : seulement ceux mesurés en entier, plus le mois en cours */
  function mois() {
    var L = [], N = D.vues.length, m = D.debut.slice(0, 7);
    while (m <= D.fin.slice(0, 7)) {
      var y = +m.slice(0, 4), mm = +m.slice(5), nj = new Date(Date.UTC(y, mm, 0)).getUTCDate(), de = rang(m + '-01'), a = Math.min(N, de + nj);
      if (de > 0) L.push({ m: m, nj: a - de, enc: a - de < nj, v: som(D.vues.slice(de, a)), p: pubs(de, de + nj), g: D.abonnes[a - 1] - D.abonnes[de - 1] });
      m = mm === 12 ? (y + 1) + '-01' : y + '-' + ('0' + (mm + 1)).slice(-2);
    }
    return L;
  }
  function nm(m, o) { return jour(m + '-15', o || { month: 'long', year: 'numeric' }); }
  function pj(x) { return x.v / x.nj; }
  function barres(id, L, cle, un, des) {
    var c = cadre(); c.H = c.tel ? 190 : 220; var k = L.length, e = echelle(Math.max.apply(null, L.map(function (x) { return x[cle]; }))), l = (c.W - c.g - c.d) / k, w = Math.min(24, l - 2);
    var X = function (i) { return c.g + (i + .5) * l; }, Y = function (y) { return c.h + (c.H - c.h - c.b) * (1 - y / e.haut); }, o = grille(c, e, Y);
    L.forEach(function (x, i) {
      var y = Y(x[cle]), h = Y(0) - y; if (h > 0) { var r = Math.min(4, h, w / 2), g = X(i) - w / 2; o += '<path data-i="' + i + '" d="M' + g + ',' + Y(0) + 'v' + -(h - r) + 'q0,' + -r + ' ' + r + ',' + -r + 'h' + (w - 2 * r) + 'q' + r + ',0 ' + r + ',' + r + 'v' + (h - r) + 'z" fill="var(--av-n)"' + (x.enc ? ' opacity=".5"' : '') + '/>'; }
      if ((k - 1 - i) % (c.tel ? 4 : 2) === 0) o += '<text x="' + X(i) + '" y="' + (c.H - 6) + '" text-anchor="middle">' + nm(x.m, { month: 'short', year: '2-digit' }) + '</text>';
    });
    var el = $(id); el.innerHTML = '<div class="av-gr"><svg viewBox="0 0 ' + c.W + ' ' + c.H + '" role="img" aria-label="' + des + ' par mois. Les chiffres sont dans le tableau qui suit.">' + o + '</svg><div class="av-bulle" hidden></div></div>';
    survol(el, c, k, X, function (i) { return '<b>' + nm(L[i].m) + (L[i].enc ? ', en cours' : '') + '</b><br>' + pl(L[i][cle], un, des); }, function (i) { Array.prototype.forEach.call(el.querySelectorAll('path'), function (p) { p.setAttribute('fill', +p.dataset.i === i ? 'var(--txt)' : 'var(--av-n)'); }); });
  }
  function parMois() {
    var L = mois(), M = innerWidth < 600 ? L.slice(-13) : L;
    barres('yt-mois', M, 'v', 'vue', 'vues'); barres('yt-pubs', M, 'p', 'vidéo publiée', 'vidéos publiées');
    $('yt-tab').innerHTML = '<details class="av-det"><summary>Voir les chiffres par mois</summary><div class="av-tab" tabindex="0" role="region" aria-label="Activité de la chaîne par mois"><table><thead><tr><th scope="col">Mois</th><th scope="col">Vues</th><th scope="col">Abonnés</th><th scope="col">Publiées</th></tr></thead><tbody>' +
      L.map(function (x, i) { var q = L[i - 1]; return '<tr><th scope="row">' + nm(x.m) + (x.enc ? ' (en cours)' : '') + '</th><td>' + n(x.v) + (q && x.nj > 6 ? vari(pj(x), pj(q), 'Moyenne par jour, mois précédent') : '') + '</td><td>' + plus(x.g) + '</td><td>' + (x.p || '·') + '</td></tr>'; }).reverse().join('') + '</tbody></table></div><p class="av-note">▲ ▼ : variation des vues par rapport au mois précédent, en moyenne par jour.</p></details>';
  }

  function abonnes() {
    var f = fen(0), A = D.abonnes.slice(f[0], f[1]), k = A.length, c = cadre(); c.H = c.tel ? 190 : 220;
    var e = echelle(Math.max.apply(null, A), Math.min.apply(null, A)), X = function (i) { return c.g + i * (c.W - c.g - c.d) / (k - 1); }, Y = function (y) { return c.h + (c.H - c.h - c.b) * (1 - (y - e.bas) / (e.haut - e.bas)); }, o = grille(c, e, Y), nb = c.tel ? 3 : 6;
    for (var q = 0; q < nb; q++) { var i = Math.round(q * (k - 1) / (nb - 1)); o += '<text x="' + X(i) + '" y="' + (c.H - 6) + '" text-anchor="' + (q === nb - 1 ? 'end' : q ? 'middle' : 'start') + '">' + jour(iso(f[0] + i), { day: 'numeric', month: 'short' }) + '</text>'; }
    o += '<polyline points="' + A.map(function (y, i) { return X(i).toFixed(1) + ',' + Y(y).toFixed(1); }).join(' ') + '" fill="none" stroke="var(--av-n)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle class="pt" r="5" cx="' + X(k - 1) + '" cy="' + Y(A[k - 1]) + '" fill="var(--av-n)" stroke="var(--card)" stroke-width="2"/>';
    var el = $('yt-abo'); el.innerHTML = '<p>De ' + b(n(D.abonnes[f[0] - 1])) + ' à ' + b(n(A[k - 1])) + ' abonnés, soit ' + b(plus(gain(0))) + (ok() ? ' (période d’avant : ' + plus(gain(1)) + ')' : '') + '.</p><div class="av-gr"><svg viewBox="0 0 ' + c.W + ' ' + c.H + '" role="img" aria-label="Nombre d’abonnés jour après jour">' + o + '</svg><div class="av-bulle" hidden></div></div><p class="av-note">L’axe ne part pas de zéro, pour que la progression se voie.</p>';
    var pt = el.querySelector('.pt'); survol(el, c, k, X, function (i) { return '<b>' + jour(iso(f[0] + i), { day: 'numeric', month: 'long', year: 'numeric' }) + '</b><br>' + n(A[i]) + ' abonnés'; }, function (i) { i = i < 0 ? k - 1 : i; pt.setAttribute('cx', X(i)); pt.setAttribute('cy', Y(A[i])); });
  }

  function liste(id, L, note, max) {
    if (!L.length) { $(id).innerHTML = '<p class="av-note">Aucune vidéo pour cette période.</p>'; return; }
    var m = L[0][1] || 1;
    var H = L.slice(0, max || 10).map(function (x) { var v = D.videos[x[0]]; return '<li><div class="av-l"><a href="https://youtu.be/' + esc(x[0]) + '" target="_blank" rel="noopener">' + esc(v.t) + '</a><span>' + n(x[1]) + '</span></div><small>Publiée le ' + jour(v.d, { day: 'numeric', month: 'short', year: 'numeric' }) + '</small><i class="av-b" style="--c:var(--av-n);width:' + 100 * x[1] / m + '%"></i></li>'; });
    $(id).innerHTML = (note ? '<p class="av-note">' + note + '</p>' : '') + '<ol class="av-liste">' + H.slice(0, 5).join('') + '</ol>' +
      (H.length > 5 ? '<details class="av-det"><summary>Voir les suivantes</summary><ol class="av-liste" start="6">' + H.slice(5).join('') + '</ol></details>' : '');
  }
  function total(i) { return [i, D.videos[i].v]; }
  function videos() {
    var T = D.top[per], att = rang(T.depuis), exact = att === fen(0)[0];
    $('yt-top-t').textContent = exact ? 'Pendant la période' : 'Depuis le ' + jour(T.depuis);
    liste('yt-top', T.videos, exact ? 'Vues gagnées pendant les ' + lib() + '.' : 'Vues gagnées depuis cette date, la plus proche disponible : le suivi vidéo par vidéo est récent.');
    liste('yt-neuf', T.nouvelles.map(total), 'Leur total de vues à ce jour.', 5); liste('yt-toujours', D.toujours.map(total), 'Total de vues.');
  }

  /* Commentaires : règles à seuils, comme sur la page des sites. Chaque entrée = un constat (les chiffres) et une interprétation prudente. */
  function mot(e) { return e > .15 ? 'en nette hausse' : e > .04 ? 'en légère hausse' : e >= -.04 ? 'stables' : e >= -.15 ? 'en légère baisse' : 'en nette baisse'; }
  function d1(x) { return x.toLocaleString(FR, { maximumFractionDigits: 1 }); }
  function boite(id, titre, M) {
    var el = $('com-' + id); if (!el) return; el.hidden = !M.length;
    el.innerHTML = '<p class="av-com-t">' + titre + '</p><ul>' + M.map(function (x) { return '<li>' + x[0] + (x[1] ? '<span class="av-int"><b>Interprétation :</b> ' + x[1] + '</span>' : '') + '</li>'; }).join('') + '</ul>';
  }
  /* Jours forts des 12 derniers mois : plus de 2,5 fois la médiane des 30 jours d'avant ; un seul par série de deux semaines */
  function pics() {
    var N = D.vues.length, L = [];
    for (var i = Math.max(30, N - 365); i < N; i++) {
      var m = med(D.vues.slice(i - 30, i)); if (D.vues[i] <= 2.5 * m) continue;
      var j = i; for (var q = i; q < Math.min(N, i + 5); q++) if (D.vues[q] > D.vues[j]) j = q;
      var ap = D.vues.slice(j + 7, j + 21);
      L.push({ i: j, v: D.vues[j], avant: m, p: pubs(j - 1, j + 1), apres: ap.length === 14 ? med(ap) : null }); i = j + 13;
    }
    return L;
  }
  function bilan() {
    var N = D.vues.length, M = [], S = [], md = function (k) { return med(D.vues.slice(N - 30 * (k + 1), N - 30 * k)); };
    /* Le niveau de fond : jour ordinaire, tranche de 30 jours par tranche de 30 jours, sur un an */
    var F = []; for (var k = 0; k < 12; k++) F.push(md(k));
    var haut = F.indexOf(Math.max.apply(null, F)), bas = F.indexOf(Math.min.apply(null, F)), e = F[0] / F[1] - 1, eh = F[0] / F[haut] - 1;
    var vers = function (k) { return nm(iso(N - 30 * k - 15).slice(0, 7)); };
    M.push([b('Le niveau de fond.') + ' Un jour ordinaire fait ' + b(n(F[0]) + ' vues') + ' sur les 30 derniers jours, contre ' + n(F[1]) + ' sur les 30 précédents (' + signe(F[0], F[1]) + '). Le plus haut de l’année est ' + n(F[haut]) + ', vers ' + vers(haut) + ' ; le plus bas ' + n(F[bas]) + ', vers ' + vers(bas) + '.',
      (haut === 0 ? 'l’audience régulière n’a jamais été aussi haute depuis un an.' : e > .1 ? 'l’audience régulière grandit, sans avoir encore retrouvé son meilleur niveau.' : e < -.1 ? 'l’audience régulière recule. Le total des vues peut le cacher si une vidéo a bien marché.' : eh < -.1 ? 'l’audience régulière est stable, mais sous son meilleur niveau de l’année. Les jours forts font monter le total sans élargir le public de tous les jours.' : 'l’audience régulière est stable, proche de son meilleur niveau.') + (/-0[678]$/.test(iso(N - 30 * bas - 15).slice(0, 7)) ? ' Le creux d’été correspond sans doute à la pause de la saison.' : '')]);
    if (e > .1) S.push('Noter ce qui a changé ces dernières semaines (sujets, titres, rythme), pour le refaire.');
    /* Les jours forts retombent-ils ? */
    var K = pics(), R = K.filter(function (x) { return x.apres !== null; }), avecPub = K.filter(function (x) { return x.p; }).length;
    if (K.length) {
      var g = R.length ? med(R.map(function (x) { return x.apres / x.avant - 1; })) : null, der = K[K.length - 1], max = K.slice().sort(function (x, y) { return y.v - x.v; })[0];
      M.push([b('Les jours forts.') + ' ' + pl(K.length, 'poussée', 'poussées') + ' en 12 mois, ' + (avecPub === K.length && avecPub > 1 ? b('toutes') : 'dont ' + b(n(avecPub))) + ' avec une publication le jour même ou la veille. La plus haute : ' + n(max.v) + ' vues le ' + jour(iso(max.i)) + '.' + (g !== null ? ' Une à trois semaines après, le jour ordinaire est en général ' + (Math.abs(g) < .05 ? 'revenu au même niveau qu’avant' : (g > 0 ? 'plus haut' : 'plus bas') + ' qu’avant de ' + Math.round(Math.abs(100 * g)) + ' %') + '.' : ''),
        (avecPub >= K.length * .7 ? 'une poussée arrive presque toujours avec une publication. ' : 'une partie des poussées ne vient pas d’une publication : une ancienne vidéo a pu être recommandée ou partagée. ') + (g === null ? '' : g > .15 ? 'Le niveau reste plus haut ensuite, mais la reprise de la saison peut aussi l’expliquer : ces chiffres ne permettent pas de trancher.' : g > .05 ? 'Il en reste un petit gain.' : 'Elles retombent sans laisser de gain durable.') + (der.apres === null ? ' Pour celle du ' + jour(iso(der.i)) + ', il est trop tôt pour le dire.' : '')]);
      if (der.apres === null) S.push('Regarder le « jour ordinaire » dans deux à trois semaines : s’il monte, la poussée du ' + jour(iso(der.i)) + ' a amené un public qui revient.');
    }
    /* Publier : jours avec publication (jour même ou veille) comparés aux autres */
    var A = [], B = []; for (var i = N - 365; i < N; i++) (pubs(i - 1, i + 1) ? A : B).push(D.vues[i]);
    if (A.length > 20 && B.length > 20) {
      var r = med(A) / med(B) - 1, p30 = pubs(N - 30, N), t30 = pubs(N - 365, N) / 365 * 30;
      M.push([b('L’effet des publications.') + ' Sur 12 mois, un jour qui suit une publication fait en général ' + b(n(med(A)) + ' vues') + ', contre ' + n(med(B)) + ' les autres jours (' + signe(med(A), med(B)) + ').', r > .1 ? 'les vues montent quand la chaîne publie, mais l’écart reste mesuré. Il peut aussi venir de la saison, si la chaîne publie surtout quand les tireurs sont actifs.' : 'publier ne suffit pas à faire monter les vues : le sujet et le titre comptent sans doute plus que le nombre de vidéos.']);
      if (p30 > 3 * t30 && p30 > 20) S.push('Étaler les publications : ' + n(p30) + ' vidéos en 30 jours, c’est beaucoup d’un coup. Quelques-unes par semaine donnent à chacune le temps d’être vue, et permettent de voir laquelle marche.');
    }
    /* Vues transformées en abonnés */
    var tx = function (k) { return 1000 * (D.abonnes[N - 1 - 120 * k] - D.abonnes[N - 1 - 120 * (k + 1)]) / som(D.vues.slice(N - 120 * (k + 1), N - 120 * k)); }, ta = tx(0), tb = tx(1);
    if (tb > 0) {
      var chg = REGLES.some(function (q) { var z = rang(q[0]); return z > N - 240 && z < N; });
      M.push([b('Des vues aux abonnés.') + ' Sur 120 jours, 1 000 vues amènent environ ' + b(d1(ta) + ' abonnés') + ', contre ' + d1(tb) + ' sur les 120 jours d’avant.', ta < tb * .8 ? 'les vues récentes amènent moins d’abonnés.' + (chg ? ' Le nouveau comptage gonfle les vues, donc une partie de cette baisse est artificielle.' : '') + ' Des vues de passage, sur des vidéos très courtes par exemple, peuvent aussi l’expliquer.' : ta > tb * 1.2 ? 'les vidéos récentes donnent davantage envie de suivre la chaîne.' : 'la chaîne transforme ses vues en abonnés au même rythme qu’avant.']);
      if (ta < tb * .8) S.push('Inviter à s’abonner à la fin des vidéos qui marchent, et y proposer une autre vidéo à regarder.');
    }
    /* Concentration */
    var c = som(D.toujours.slice(0, 10).map(function (i) { return D.videos[i].v; })) / D.total.vues;
    M.push([b('Le poids des grandes vidéos.') + ' Les 10 vidéos les plus vues font ' + b(Math.round(100 * c) + ' %') + ' de toutes les vues, sur ' + n(D.total.videos) + ' vidéos publiques.', c > .3 ? 'la chaîne tient beaucoup à quelques sujets.' : 'les vues sont bien réparties entre les vidéos.']);
    if (c > .3) S.push('Partir des sujets déjà les plus vus (voir « ' + esc(D.videos[D.toujours[1]].t.trim()) + ' » ou « ' + esc(D.videos[D.toujours[2]].t.trim()) + ' ») pour choisir les prochaines vidéos.');
    boite('bilan', 'Ce que disent ces chiffres', M);
    $('yt-pistes').innerHTML = S.map(function (x) { return '<li>' + x + '</li>'; }).join(''); $('yt-pistes-b').hidden = !S.length;
  }
  function commenter() {
    var C = { 'chiffres-cles': [], 'vues-par-jour': [], mois: [], pubs: [], abonnes: [], 'videos-vues': [], neuf: [], toujours: [] }, V = vues(0), P = vues(1), f = fen(0), g = fen(1), a = som(V), av = som(P);
    if (ok() && av) {
      var e = a / av - 1, em = med(V) / med(P) - 1, x = 'Les vues sont ' + b(mot(e)) + ' sur ' + duree() + ' (' + signe(a, av) + '), et un jour ordinaire passe de ' + n(med(P)) + ' à ' + n(med(V)) + ' vues (' + signe(med(V), med(P)) + ').';
      C['chiffres-cles'].push([x, e > .15 && em < .05 ? 'la hausse vient de quelques journées fortes, pas d’un public plus large au quotidien.' : e > .04 && em > .04 ? 'la hausse ne tient pas qu’à quelques journées fortes : le public de tous les jours grandit aussi.' + (per === 7 ? ' Une semaine reste courte pour conclure.' : '') : e < -.04 && em > -.04 ? 'le public régulier tient bon ; ce sont surtout les journées fortes qui manquent.' : e < -.04 ? 'la baisse touche aussi les jours ordinaires : ce n’est pas seulement l’absence d’une vidéo à succès.' : 'l’activité est au même niveau qu’avant.']);
      var p = pubs(f[0], f[1]), pp = pubs(g[0], g[1]);
      if (p > pp * 1.5 && p - pp > 4) C['chiffres-cles'].push([b(pl(p, 'vidéo publiée', 'vidéos publiées')) + ', contre ' + n(pp) + ' avant.', e > .04 ? 'publier davantage a sans doute joué' + (a / av < p / Math.max(pp, 1) ? ', mais les vues montent moins vite que le nombre de vidéos.' : ', et les vues montent même plus vite que le nombre de vidéos.') : 'ce rythme ne se voit pas encore dans les vues.']);
      else if (pp > p * 1.5 && pp - p > 4) C['chiffres-cles'].push(['Moins de publications : ' + b(n(p)) + ', contre ' + n(pp) + ' avant.', e < -.04 ? 'cela explique peut-être une partie de la baisse.' : 'les vues ne s’en ressentent pas : les vidéos déjà en ligne portent la chaîne.']);
      var ga = gain(0), gb = gain(1);
      C.abonnes.push([b(plus(ga)) + ' abonnés sur ' + duree() + ', contre ' + plus(gb) + ' avant.' + (a > 1000 && av > 1000 && ga > 0 && gb > 0 ? ' Pour 1 000 vues : ' + d1(1000 * ga / a) + ', contre ' + d1(1000 * gb / av) + '.' : ''),
        ga <= 0 ? 'les départs compensent les arrivées.' : per === 7 ? 'sur une semaine, l’arrondi de YouTube pèse trop pour conclure.' : ga > gb * 1.15 && e > .15 && ga / a < gb / av ? 'la chaîne gagne plus d’abonnés, mais moins vite que ses vues.' : ga > gb * 1.15 ? 'la chaîne attire des abonnés plus vite qu’avant.' : ga < gb * .85 && e > .04 ? 'plus de vues mais moins d’abonnés : ces vues viennent sans doute davantage de spectateurs de passage, ou en partie du nouveau comptage.' : ga < gb * .85 ? 'la progression ralentit.' : 'la progression est régulière.']);
    }
    var h = V.map(function (v, i) { return [v, i + f[0]]; }).sort(function (x, y) { return y[0] - x[0]; }), H = h[0], pa = pubs(H[1] - 1, H[1] + 1);
    C['vues-par-jour'].push(['Le jour le plus fort est le ' + b(jour(iso(H[1]), { weekday: 'long', day: 'numeric', month: 'long' })) + ', avec ' + pl(H[0], 'vue', 'vues') + ', soit ' + d1(H[0] / med(V)) + ' fois un jour ordinaire.', pa ? pl(pa, 'vidéo avait été publiée', 'vidéos avaient été publiées') + ' ce jour-là ou la veille, ce qui explique sans doute cette poussée.' : 'aucune vidéo encore publique n’avait été publiée ce jour-là ni la veille : une recommandation de YouTube ou un partage est possible.']);
    if (per >= 30) {
      var s3 = som(h.slice(0, 3).map(function (x) { return x[0]; })) / a; if (s3 > .2) C['vues-par-jour'].push(['Les trois jours les plus forts font à eux seuls ' + b(Math.round(100 * s3) + ' %') + ' des vues de la période.', 'le total dépend de peu de journées. Pour juger la tendance, le jour ordinaire est plus sûr.']);
      if (per >= 120) {
        var W = [0, 1, 2, 3, 4, 5, 6].map(function (w) { return [med(V.filter(function (_, i) { return new Date(t(iso(f[0] + i))).getUTCDay() === w; })), w]; }).sort(function (x, y) { return y[0] - x[0]; }), NJ = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
        C['vues-par-jour'].push(['Le jour de la semaine le plus regardé est le ' + b(NJ[W[0][1]]) + ' (' + n(W[0][0]) + ' vues en général), le plus calme le ' + NJ[W[6][1]] + ' (' + n(W[6][0]) + ').', W[0][0] < W[6][0] * 1.15 ? 'l’écart est faible : le jour de publication compte peu.' : W[0][1] % 6 === 0 ? 'le public regarde surtout le week-end. Publier juste avant peut aider, c’est à essayer.' : 'publier la veille de ce jour peut aider, c’est à essayer.']);
      }
    }
    var L = mois(), E = L[L.length - 1].enc ? L.pop() : null, tri = L.slice().sort(function (x, y) { return pj(y) - pj(x); }), der = L[L.length - 1], fin = tri[tri.length - 1];
    C.mois.push(['Parmi les mois complets, le plus fort est ' + b(nm(tri[0].m)) + ' (' + n(pj(tri[0])) + ' vues par jour) et le plus calme ' + b(nm(fin.m)) + ' (' + n(pj(fin)) + ').', tri[0].p > 2 * som(L.map(function (x) { return x.p; })) / L.length ? 'le meilleur mois est aussi un mois de nombreuses publications (' + n(tri[0].p) + ').' : 'le meilleur mois n’est pas celui où la chaîne a le plus publié : le sujet et la saison comptent aussi.']);
    if (E && E.nj > 6) C.mois.push(['Le mois en cours est à ' + b(n(pj(E)) + ' vues par jour') + ', contre ' + n(pj(der)) + ' en ' + nm(der.m, { month: 'long' }) + ' (' + signe(pj(E), pj(der)) + ').', pj(E) > pj(tri[0]) ? 's’il se termine ainsi, ce sera le meilleur mois depuis janvier 2025.' : pj(E) > pj(der) * 1.04 ? 'le mois part mieux que le précédent.' : pj(E) < pj(der) * .96 ? 'le mois est en retrait. La saison, ou moins de publications, peut l’expliquer.' : 'le rythme se maintient.']);
    else if (E) C.mois.push(['Le mois en cours vient de commencer : il est trop tôt pour le comparer.']);
    var an = (E && E.nj > 6 ? E : der), ap = L.find(function (x) { return x.m === (an.m.slice(0, 4) - 1) + an.m.slice(4); });
    if (ap) C.mois.push(['Par rapport à ' + nm(ap.m) + ', les vues par jour ' + (pj(an) >= pj(ap) ? 'sont multipliées par ' + b(d1(pj(an) / pj(ap))) : 'reculent de ' + b(Math.round(100 - 100 * pj(an) / pj(ap)) + ' %')) + '.', (pj(an) > pj(ap) ? 'comparer au même mois écarte l’effet de la saison : la chaîne a changé d’échelle en un an.' : 'comparer au même mois écarte l’effet de la saison : le recul est réel.') + (ap.m < '2026-09' && an.m >= '2026-08' ? ' Le changement de comptage du 27 août 2026 y a peut-être contribué.' : '')]);
    var LP = L.concat(E ? [E] : []).slice(-24), mp = LP.slice().sort(function (x, y) { return y.p - x.p; })[0], moy = som(L.map(function (x) { return x.p; })) / L.length;
    C.pubs.push(['Le mois avec le plus de publications est ' + b(nm(mp.m)) + ' (' + n(mp.p) + ' vidéos), pour ' + n(moy) + ' par mois en général.', mp.enc ? 'le rythme actuel est exceptionnel. Il sera difficile à tenir, et les vues pourraient suivre sa retombée.' : 'la chaîne publie par vagues plus que de façon régulière.']);
    var fo = L.filter(function (x) { return x.p > moy; }), fa = L.filter(function (x) { return x.p <= moy; });
    if (fo.length > 2 && fa.length > 2) { var vf = med(fo.map(pj)), vv = med(fa.map(pj)); C.pubs.push(['Les mois où la chaîne publie plus que d’habitude font en général ' + b(n(vf) + ' vues par jour') + ', contre ' + n(vv) + ' les autres mois.', vf > vv * 1.15 ? 'les deux courbes vont dans le même sens, sans que l’une prouve l’autre : la saison joue aussi.' : 'publier beaucoup ne suffit pas : l’écart est faible ou inversé.']); }
    var T = D.top[per], X = T.videos.slice(0, 10), neuf = X.filter(function (x) { return D.videos[x[0]].d >= T.depuis; }).length, nt = X.length;
    if (nt > 4) {
      C['videos-vues'].push([b(neuf + ' des ' + nt) + ' vidéos en tête depuis le ' + jour(T.depuis) + ' ont été publiées depuis cette date.', neuf >= nt * .6 ? 'l’activité récente vient surtout des nouveautés. Elle peut retomber quand les publications ralentissent.' : neuf <= nt * .3 ? 'les vidéos plus anciennes continuent de porter la chaîne, ce qui est solide.' : 'les nouveautés et les vidéos plus anciennes se partagent les vues.']);
      var vieux = X.filter(function (x) { return D.videos[x[0]].d < T.depuis; });
      if (vieux.length) C['videos-vues'].push(['Parmi les vidéos plus anciennes, « ' + esc(D.videos[vieux[0][0]].t.trim()) + ' » gagne encore ' + b(pl(vieux[0][1], 'vue', 'vues')) + '.', 'elle répond à une question que les tireurs continuent de se poser : c’est un bon endroit où présenter les nouvelles vidéos.']);
      var court = X.filter(function (x) { return D.videos[x[0]].s <= 60; }).length;
      C['videos-vues'].push([b(court + ' des ' + nt) + ' vidéos en tête durent une minute ou moins.', court >= nt * .6 ? 'les formats très courts dominent le classement. Ils font découvrir la chaîne, mais une vue y compte dès la première image.' : court <= nt * .3 ? 'les vidéos plus longues tiennent leur place, ce qui convient à un contenu pédagogique.' : 'formats courts et vidéos plus longues se complètent.']);
    }
    var Z = T.nouvelles, tz = som(Z.map(function (i) { return D.videos[i].v; }));
    if (Z.length > 1) C.neuf.push(['La plus vue des nouvelles vidéos est « ' + esc(D.videos[Z[0]].t.trim()) + ' », avec ' + b(n(D.videos[Z[0]].v) + ' vues') + '. Les ' + Z.length + ' premières en réunissent ' + n(tz) + ', sur ' + n(pubs(f[0], f[1])) + ' vidéos publiées.', D.videos[Z[0]].v > tz * .3 ? 'une seule vidéo tire les nouveautés. Reprendre son sujet ou son format est une piste.' : 'le succès se partage entre plusieurs nouveautés.' + (per <= 30 ? ' Les plus récentes n’ont pas encore eu le temps d’être vues.' : '')]);
    var U = D.toujours.slice(0, 10), an1 = iso(D.vues.length - 365), rec = U.filter(function (i) { return D.videos[i].d >= an1; }).length;
    C.toujours.push(['La vidéo la plus vue est « ' + esc(D.videos[U[0]].t.trim()) + ' », avec ' + b(n(D.videos[U[0]].v) + ' vues') + '. ' + b(rec + ' des ' + U.length) + ' premières ont moins d’un an.', rec >= 5 ? 'les vidéos récentes prennent vite le dessus : la chaîne progresse.' : rec >= 2 ? 'des vidéos récentes rejoignent déjà les plus anciennes, ce qui est bon signe.' : 'les anciennes vidéos portent encore la chaîne. Les nouvelles n’ont pas eu autant de temps pour accumuler des vues.']);
    Object.keys(C).forEach(function (k) { boite(k, 'Ce que disent ces chiffres', C[k]); });
  }

  function graphes() { if ($('yt-jours')) jours(); if ($('yt-abo')) abonnes(); if ($('yt-mois')) parMois(); }
  function tout() {
    Array.prototype.forEach.call(document.querySelectorAll('.av-per button'), function (x) { x.setAttribute('aria-pressed', String(+x.dataset.per === per)); });
    Array.prototype.forEach.call(document.querySelectorAll('.av-lib'), function (x) { x.textContent = lib(); });
    if ($('yt-tuiles')) tuiles();
    graphes(); if ($('yt-top')) videos();
    commenter();
    Array.prototype.forEach.call(document.querySelectorAll('a[data-yt-per]'), function (a) { a.href = a.getAttribute('href').split('?')[0] + '?periode=' + per; });   /* la période choisie suit d'une page à l'autre */
  }
  fetch('data/youtube.json?d=' + new Date().toISOString().slice(0, 13), { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (x) {
    D = x; $('yt-maj').textContent = 'Relevé du ' + jour(D.maj.slice(0, 10), { day: 'numeric', month: 'long', year: 'numeric' }) + '. Vues comptées jusqu’au ' + jour(D.fin) + (D.fin > D.historique_fin ? ' ; ce dernier jour est provisoire.' : '.');
    var hf = jour(D.historique_fin, { day: 'numeric', month: 'long', year: 'numeric' }); Array.prototype.forEach.call(document.querySelectorAll('.yt-hf'), function (e) { e.textContent = hf; });
    var q0 = +(location.search.match(/[?&]periode=(\d+)/) || [])[1]; if ([7, 30, 120, 365].indexOf(q0) >= 0) per = q0;
    tout(); if ($('com-bilan')) bilan();
    if (document.querySelector('.av-per')) document.querySelector('.av-per').addEventListener('click', function (e) { var q = e.target.closest('button[data-per]'); if (q) { per = +q.dataset.per; tout(); } });
    var w = innerWidth < 600; addEventListener('resize', function () { if ((innerWidth < 600) !== w) { w = !w; graphes(); } });
    if (location.hash.length > 1) { var c = $(location.hash.slice(1)); if (c) c.scrollIntoView(); }
  }).catch(function (e) { console.warn(e); $('yt-maj').textContent = 'Les chiffres ne sont pas disponibles pour le moment. Réessayez un peu plus tard.'; });
})();
