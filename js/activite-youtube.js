/* Guide MonTirSportif : page « L'activité de la chaîne YouTube » (activite-youtube.html), en français.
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
      ['Vidéos publiées', n(p) + vari(p, pp), 'contre ' + n(pp) + ' sur les ' + duree() + ' d’avant'],
      ['Abonnés aujourd’hui', n(D.total.abonnes), 'nombre arrondi par YouTube'],
      ['Depuis l’ouverture', n(D.total.vues) + ' vues', pl(D.total.videos, 'vidéo publique', 'vidéos publiques')]];
    $('yt-tuiles').innerHTML = T.map(function (x) { return '<div class="av-tuile"><span>' + x[0] + '</span><b>' + x[1] + '</b><small>' + x[2] + '</small></div>'; }).join('');
    var R = REGLES.filter(function (r) { var i = rang(r[0]); return i > g[0] && i < f[1]; }).map(function (r) { return r[1]; });
    $('yt-regle').innerHTML = R.length ? 'À lire avec prudence : YouTube a changé sa façon de compter les vues ' + R.join(' et ') + ', pendant les périodes comparées. Une partie de la variation peut venir de là. <a href="#lire-les-chiffres">En savoir plus</a>' : '';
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
    $(id).innerHTML = (note ? '<p class="av-note">' + note + '</p>' : '') + '<ol class="av-liste">' + L.slice(0, max || 10).map(function (x) { var v = D.videos[x[0]]; return '<li><div class="av-l"><a href="https://youtu.be/' + esc(x[0]) + '" target="_blank" rel="noopener">' + esc(v.t) + '</a><span>' + n(x[1]) + '</span></div><small>Publiée le ' + jour(v.d, { day: 'numeric', month: 'short', year: 'numeric' }) + '</small><i class="av-b" style="--c:var(--av-n);width:' + 100 * x[1] / m + '%"></i></li>'; }).join('') + '</ol>';
  }
  function total(i) { return [i, D.videos[i].v]; }
  function videos() {
    var T = D.top[per], att = rang(T.depuis), exact = att === fen(0)[0];
    $('yt-top-t').textContent = exact ? 'Pendant la période' : 'Depuis le ' + jour(T.depuis);
    liste('yt-top', T.videos, exact ? 'Vues gagnées pendant les ' + lib() + '.' : 'Vues gagnées depuis cette date, la plus proche disponible : le suivi vidéo par vidéo est récent.');
    liste('yt-neuf', T.nouvelles.map(total), 'Leur total de vues à ce jour.', 5); liste('yt-toujours', D.toujours.map(total), 'Total de vues.');
  }

  /* Commentaires : règles à seuils, comme sur la page des sites */
  function mot(e) { return e > .15 ? 'en nette hausse' : e > .04 ? 'en légère hausse' : e >= -.04 ? 'stables' : e >= -.15 ? 'en légère baisse' : 'en nette baisse'; }
  function commenter() {
    var C = { 'chiffres-cles': [], 'vues-par-jour': [], mois: [], 'videos-vues': [] }, V = vues(0), P = vues(1), f = fen(0), g = fen(1), a = som(V), av = som(P);
    if (ok() && av) {
      var e = a / av - 1, em = med(V) / med(P) - 1, x = 'Les vues sont ' + b(mot(e)) + ' sur ' + duree() + ' (' + signe(a, av) + ').';
      if (e > .15 && em < .05) x += ' Mais un jour ordinaire ' + (em < -.04 ? 'recule (' : 'ne bouge presque pas (') + signe(med(V), med(P)) + ') : la hausse vient de quelques journées fortes.';
      else if (e > .04 && em > .04) x += ' Un jour ordinaire monte aussi (' + signe(med(V), med(P)) + ') : la hausse ne tient pas qu’à quelques journées fortes.';
      else if (e < -.04 && em > -.04) x += ' Un jour ordinaire tient bon (' + (signe(med(V), med(P))) + ') : ce sont surtout les journées fortes qui manquent.';
      C['chiffres-cles'].push(x);
      var p = pubs(f[0], f[1]), pp = pubs(g[0], g[1]);
      if (p > pp * 1.5 && p - pp > 4) C['chiffres-cles'].push(b(pl(p, 'vidéo publiée', 'vidéos publiées')) + ', contre ' + n(pp) + ' avant.' + (e > .04 ? ' Publier davantage a sans doute joué dans la hausse, sans que ces chiffres le prouvent.' : ' Ce rythme ne se voit pas encore dans les vues.'));
      else if (pp > p * 1.5 && pp - p > 4) C['chiffres-cles'].push('Moins de publications : ' + b(n(p)) + ', contre ' + n(pp) + ' avant.' + (e < -.04 ? ' Cela explique peut-être une partie de la baisse.' : ' Les vues ne s’en ressentent pas.'));
      var ra = a ? 1000 * gain(0) / a : 0, rb = av ? 1000 * gain(1) / av : 0;
      if (a > 1000 && gain(0) > 0) C['chiffres-cles'].push('Pour 1 000 vues, la chaîne gagne environ ' + b(pl(ra, 'abonné', 'abonnés')) + (rb > 0 && av > 1000 ? ', contre ' + n(rb) + ' avant' : '') + '.');
    }
    var h = V.map(function (v, i) { return [v, i + f[0]]; }).sort(function (x, y) { return y[0] - x[0]; }), H = h[0], pa = pubs(H[1] - 1, H[1] + 1);
    C['vues-par-jour'].push('Le jour le plus fort est le ' + b(jour(iso(H[1]), { weekday: 'long', day: 'numeric', month: 'long' })) + ', avec ' + pl(H[0], 'vue', 'vues') + ', soit ' + (H[0] / med(V)).toLocaleString(FR, { maximumFractionDigits: 1 }) + ' fois un jour ordinaire.' + (pa ? ' ' + pl(pa, 'vidéo avait été publiée', 'vidéos avaient été publiées') + ' ce jour-là ou la veille.' : ' Aucune vidéo encore publique n’avait été publiée ce jour-là ni la veille.'));
    if (per >= 30) { var s3 = som(h.slice(0, 3).map(function (x) { return x[0]; })) / a; if (s3 > .2) C['vues-par-jour'].push('Les trois jours les plus forts font à eux seuls ' + b(Math.round(100 * s3) + ' %') + ' des vues de la période.'); }
    var L = mois(), E = L[L.length - 1].enc ? L.pop() : null, tri = L.slice().sort(function (x, y) { return pj(y) - pj(x); }), der = L[L.length - 1];
    C.mois.push('Parmi les mois complets, le plus fort est ' + b(nm(tri[0].m)) + ' (' + n(pj(tri[0])) + ' vues par jour) et le plus calme ' + b(nm(tri[tri.length - 1].m)) + ' (' + n(pj(tri[tri.length - 1])) + ').');
    if (E && E.nj > 6) C.mois.push('Le mois en cours est à ' + b(n(pj(E)) + ' vues par jour') + ', contre ' + n(pj(der)) + ' en ' + nm(der.m, { month: 'long' }) + ' (' + signe(pj(E), pj(der)) + ').');
    else if (E) C.mois.push('Le mois en cours vient de commencer : il est trop tôt pour le comparer.');
    var an = (E && E.nj > 6 ? E : der), ap = L.find(function (x) { return x.m === (an.m.slice(0, 4) - 1) + an.m.slice(4); });
    if (ap) C.mois.push('Par rapport à ' + nm(ap.m) + ', les vues par jour ' + (pj(an) >= pj(ap) ? 'sont multipliées par ' + b((pj(an) / pj(ap)).toLocaleString(FR, { maximumFractionDigits: 1 })) : 'reculent de ' + b(Math.round(100 - 100 * pj(an) / pj(ap)) + ' %')) + (ap.m < '2026-08' && an.m >= '2026-08' ? '. Le changement de comptage du 27 août 2026 y a peut-être contribué' : '') + '.');
    var T = D.top[per], neuf = T.videos.slice(0, 10).filter(function (x) { return D.videos[x[0]].d >= T.depuis; }).length, nt = Math.min(10, T.videos.length);
    if (nt > 4) C['videos-vues'].push(b(neuf + ' des ' + nt) + ' vidéos en tête depuis le ' + jour(T.depuis) + ' ont été publiées depuis cette date.' + (neuf >= nt * .6 ? ' L’activité récente vient surtout des nouveautés.' : neuf <= nt * .3 ? ' Les vidéos plus anciennes continuent de porter la chaîne.' : ' Les nouveautés et les vidéos plus anciennes se partagent les vues.'));
    Object.keys(C).forEach(function (k) { var el = $('com-' + k), M = C[k]; el.hidden = !M.length; el.innerHTML = '<p class="av-com-t">Ce que disent ces chiffres</p><ul>' + M.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; });
  }

  function tout() {
    Array.prototype.forEach.call(document.querySelectorAll('.av-per button'), function (x) { x.setAttribute('aria-pressed', String(+x.dataset.per === per)); });
    Array.prototype.forEach.call(document.querySelectorAll('.av-lib'), function (x) { x.textContent = lib(); });
    tuiles(); jours(); abonnes(); videos(); commenter();
  }
  fetch('data/youtube.json?d=' + new Date().toISOString().slice(0, 13), { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (x) {
    D = x; $('yt-maj').textContent = 'Relevé du ' + jour(D.maj.slice(0, 10), { day: 'numeric', month: 'long', year: 'numeric' }) + '. Vues comptées jusqu’au ' + jour(D.fin) + ' ; ce dernier jour est provisoire.';
    tout(); parMois();
    document.querySelector('.av-per').addEventListener('click', function (e) { var q = e.target.closest('button[data-per]'); if (q) { per = +q.dataset.per; tout(); } });
    var w = innerWidth < 600; addEventListener('resize', function () { if ((innerWidth < 600) !== w) { w = !w; jours(); abonnes(); parMois(); } });
    if (location.hash.length > 1) { var c = $(location.hash.slice(1)); if (c) c.scrollIntoView(); }
  }).catch(function (e) { console.warn(e); $('yt-maj').textContent = 'Les chiffres ne sont pas disponibles pour le moment. Réessayez un peu plus tard.'; });
})();
