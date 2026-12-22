/* Guide MonTirSportif : toutes les épreuves de tous les sites, avec leur numéro (epreuves.html).
   Données : data/epreuves-XX.json, reconstruites chaque nuit par outils/epreuves.py à partir des pages d'épreuve
   des sites (ligne « Numéro de discipline FFTir » de leur tableau). Deux vues : par discipline (sommaire) ou par numéro. */
(function () {
  'use strict';
  var LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
  var T = {
    fr: ['Retour au guide', 'en français', 'Impossible de charger les épreuves. Vérifiez votre connexion.', 'Chargement…', 'Langue', 'Toutes les épreuves', 'Les {0} épreuves décrites sur les sites MonTirSportif, avec leur numéro. Touchez une discipline du sommaire, ou tapez un numéro pour retrouver une épreuve.', 'Sommaire', 'épreuves', 'épreuve', 'Haut de page ↑', 'Numéro ou nom de l’épreuve…', 'Aucune épreuve ne correspond.', 'Par discipline', 'Par numéro', 'Numéro de discipline FFTir', 'Numéro de l’épreuve MLAIC', 'Code', 'Le numéro est celui de la discipline au règlement FFTir. Pour les armes anciennes, c’est le numéro de l’épreuve au règlement MLAIC. Les épreuves françaises de para-tir (F6, F7…) sont repérées par leur code.', 'Toutes les épreuves, par numéro', 'Voir les épreuves', 'MLAIC n°'],
    en: ['Back to the guide', 'in French', 'The events could not be loaded. Check your connection.', 'Loading…', 'Language', 'All events', 'The {0} events described on the MonTirSportif sites, with their number. Tap a discipline in the contents, or type a number to find an event.', 'Contents', 'events', 'event', 'Back to top ↑', 'Event number or name…', 'No event matches.', 'By discipline', 'By number', 'FFTir discipline number', 'MLAIC match number', 'Code', 'The number is the discipline number in the French federation (FFTir) rules. For muzzle-loading, it is the match number in the MLAIC rules. French para shooting events (F6, F7…) are identified by their code.', 'All events, by number', 'See the events', 'MLAIC no.'],
    de: ['Zurück zum Wegweiser', 'auf Französisch', 'Die Disziplinen konnten nicht geladen werden. Prüfen Sie Ihre Verbindung.', 'Wird geladen…', 'Sprache', 'Alle Disziplinen', 'Die {0} Disziplinen, die auf den MonTirSportif-Websites beschrieben sind, mit ihrer Nummer. Tippen Sie im Inhalt auf eine Sportart oder geben Sie eine Nummer ein.', 'Inhalt', 'Disziplinen', 'Disziplin', 'Nach oben ↑', 'Nummer oder Name der Disziplin…', 'Keine Disziplin gefunden.', 'Nach Sportart', 'Nach Nummer', 'Disziplinnummer des FFTir', 'Nummer des MLAIC-Wettbewerbs', 'Code', 'Die Nummer ist die Disziplinnummer im Regelwerk des französischen Verbands (FFTir). Bei den Vorderladern ist es die Nummer des Wettbewerbs im MLAIC-Regelwerk. Französische Para-Disziplinen (F6, F7…) tragen nur ihren Code.', 'Alle Disziplinen, nach Nummer', 'Die Disziplinen ansehen', 'MLAIC Nr.'],
    es: ['Volver a la guía', 'en francés', 'No se pudieron cargar las pruebas. Compruebe su conexión.', 'Cargando…', 'Idioma', 'Todas las pruebas', 'Las {0} pruebas descritas en los sitios MonTirSportif, con su número. Toque una disciplina del índice o escriba un número para encontrar una prueba.', 'Índice', 'pruebas', 'prueba', 'Volver arriba ↑', 'Número o nombre de la prueba…', 'Ninguna prueba coincide.', 'Por disciplina', 'Por número', 'Número de disciplina FFTir', 'Número de la prueba MLAIC', 'Código', 'El número es el de la disciplina en el reglamento de la federación francesa (FFTir). En avancarga, es el número de la prueba en el reglamento MLAIC. Las pruebas francesas de para-tiro (F6, F7…) se identifican por su código.', 'Todas las pruebas, por número', 'Ver las pruebas', 'MLAIC n.º'],
    it: ['Torna alla guida', 'in francese', 'Impossibile caricare le gare. Controlla la connessione.', 'Caricamento…', 'Lingua', 'Tutte le gare', 'Le {0} gare descritte sui siti MonTirSportif, con il loro numero. Tocca una disciplina nel sommario o digita un numero per trovare una gara.', 'Sommario', 'gare', 'gara', 'Torna su ↑', 'Numero o nome della gara…', 'Nessuna gara corrisponde.', 'Per disciplina', 'Per numero', 'Numero di disciplina FFTir', 'Numero della gara MLAIC', 'Codice', 'Il numero è quello della disciplina nel regolamento della federazione francese (FFTir). Per l’avancarica è il numero della gara nel regolamento MLAIC. Le gare francesi di para-tiro (F6, F7…) sono indicate dal loro codice.', 'Tutte le gare, per numero', 'Vedi le gare', 'MLAIC n.'],
    pt: ['Voltar ao guia', 'em francês', 'Não foi possível carregar as provas. Verifique a ligação.', 'A carregar…', 'Idioma', 'Todas as provas', 'As {0} provas descritas nos sites MonTirSportif, com o seu número. Toque numa disciplina do índice ou escreva um número para encontrar uma prova.', 'Índice', 'provas', 'prova', 'Voltar ao topo ↑', 'Número ou nome da prova…', 'Nenhuma prova corresponde.', 'Por disciplina', 'Por número', 'Número de disciplina FFTir', 'Número da prova MLAIC', 'Código', 'O número é o da disciplina no regulamento da federação francesa (FFTir). Na antecarga, é o número da prova no regulamento MLAIC. As provas francesas de para-tiro (F6, F7…) são identificadas pelo seu código.', 'Todas as provas, por número', 'Ver as provas', 'MLAIC n.º']
  };
  /* Disciplines (une par site), dans l'ordre d'affichage : site, nom (6 langues), page des épreuves du site */
  var G = [
    ['pistol', ['Pistolet ISSF', 'ISSF pistol', 'ISSF-Pistole', 'Pistola ISSF', 'Pistola ISSF', 'Pistola ISSF'], 'disciplines.html', 1],
    ['rifle', ['Carabine ISSF', 'ISSF rifle', 'ISSF-Gewehr', 'Carabina ISSF', 'Carabina ISSF', 'Carabina ISSF'], 'disciplines.html', 1],
    ['iau', ['Arbalète (IAU)', 'Crossbow (IAU)', 'Armbrust (IAU)', 'Ballesta (IAU)', 'Balestra (IAU)', 'Besta (IAU)'], 'disciplines.html', 1],
    ['edt', ['École de tir', 'Shooting school', 'Schießschule', 'Escuela de tiro', 'Scuola di tiro', 'Escola de tiro'], 'epreuves.html', 0],
    ['handi', ['Para-tir', 'Para shooting', 'Para-Schießen', 'Para-tiro', 'Para-tiro', 'Para-tiro'], 'epreuves.html', 0],
    ['tar', ['Tir aux armes réglementaires (TAR)', 'Service arms shooting (TAR)', 'Ordonnanzwaffen (TAR)', 'Tiro con armas reglamentarias (TAR)', 'Tiro con armi d’ordinanza (TAR)', 'Tiro com armas regulamentares (TAR)'], 'epreuves.html', 0],
    ['mlaic', ['Armes anciennes (MLAIC)', 'Muzzle-loading (MLAIC)', 'Vorderlader (MLAIC)', 'Avancarga (MLAIC)', 'Avancarica (MLAIC)', 'Antecarga (MLAIC)'], 'epreuves.html', 0]
  ];
  var C = { pistol: '#e0601f', rifle: '#12938a', iau: '#8a4b16', edt: '#e5473d', handi: '#3d8f2a', tar: '#1d3f8f', mlaic: '#556b2f' };
  function $(s) { return document.querySelector(s); }
  function esc(t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  /* Contenu déjà écrit dans la page par la mise à jour de chaque nuit (outils/accueil.js) : poser() ne le réécrit que s'il a changé */
  function empreinte(h) { var x = 5381; for (var i = 0; i < h.length; i++) x = ((x << 5) + x + h.charCodeAt(i)) | 0; return (x >>> 0).toString(36); }
  function poser(el, h) { if (!el) return; var k = empreinte(h); if (el.getAttribute('data-h') === k) return; el.innerHTML = h; el.setAttribute('data-h', k); }
  function texte(el, v) { if (el && el.textContent !== v) el.textContent = v; }
  var ici = document.querySelector('base[href]') ? location.pathname : '';  /* pages /en/… : <base href="/"> */
  function choisir() {
    if (LANGS.indexOf(window.MTS_GL) >= 0) return window.MTS_GL;
    var q = (new URLSearchParams(location.search).get('lang') || '').toLowerCase(); if (LANGS.indexOf(q) >= 0) return q;
    var m = lsGet('mts-guide-lang'); if (LANGS.indexOf(m) >= 0) return m;
    var nav = (navigator.languages || [navigator.language || 'fr']).map(function (l) { return String(l).slice(0, 2).toLowerCase(); });
    for (var i = 0; i < nav.length; i++) if (LANGS.indexOf(nav[i]) >= 0) return nav[i];
    return 'fr';
  }
  function num(e) { var m = String(e.n || '').match(/\d+/); return m ? parseInt(m[0], 10) : 99999; }
  function codeNum(e) { var m = String(e.c || '').match(/\d+/); return m ? parseInt(m[0], 10) : 0; }

  var lang = choisir(), eps = [], filtre = '', vue = (location.hash === '#par-numero') ? 'num' : 'disc';
  function badge(e, t) {
    if (e.n) return '<span class="ep-n" title="' + esc(e.m ? t[16] : t[15]) + '">' + (e.m ? '<i>' + esc(t[21]) + '</i>' : '') + esc(e.n) + '</span>';
    return '<span class="ep-n ep-code" title="' + esc(t[17]) + '">' + esc(e.c) + '</span>';
  }
  function ligne(e, t, li, avecSite) {
    var g = G.filter(function (x) { return x[0] === e.s; })[0];
    return '<li class="pg ep"><a class="pg-l" href="' + esc(e.u) + '">' + badge(e, t) + '<span class="ep-t">' +
      (avecSite ? '<span class="pg-s" style="--c:' + (C[e.s] || '#44546a') + '">' + esc(g ? g[1][li] : e.s) + '</span>' : '') +
      (e.n && e.c ? '<span class="ep-c" title="' + esc(t[17]) + '">' + esc(e.c) + '</span>' : '') +
      '<b>' + esc(e.t) + '</b>' + (e.fr ? ' <span class="fr" title="' + esc(t[1]) + '">FR</span>' : '') +
      (e.d ? '<small>' + esc(e.d) + '</small>' : '') + '</span></a></li>';
  }
  function rendre() {
    var li = LANGS.indexOf(lang), t = T[lang];
    document.documentElement.lang = lang;
    document.title = t[5] + ' – Le guide MonTirSportif';
    var lg = $('#logo'), ls = 'img/logo' + (lang === 'fr' ? '' : '-' + lang) + '.webp'; if (lg.getAttribute('src') !== ls) lg.src = ls;
    texte($('#retour'), '← ' + t[0]); $('#retour').href = './?lang=' + lang;
    $('#langues').setAttribute('aria-label', t[4]); texte($('#p-titre'), t[5]); texte($('#p-note'), t[18]);
    $('#filtre').placeholder = t[11]; $('#filtre').setAttribute('aria-label', t[11]);
    texte($('#v-disc'), t[13]); texte($('#v-num'), t[14]);
    $('#v-disc').setAttribute('aria-pressed', vue === 'disc' ? 'true' : 'false'); $('#v-num').setAttribute('aria-pressed', vue === 'num' ? 'true' : 'false');
    Array.prototype.forEach.call(document.querySelectorAll('#langues a'), function (a) { a.classList.toggle('on', a.dataset.l === lang); });
    if (!eps.length) return;
    texte($('#p-intro'), t[6].replace('{0}', eps.length));
    var mots = norm(filtre).split(/\s+/).filter(function (w) { return w.length > 0; });
    var vus = eps.filter(function (e) {
      if (!mots.length) return true;
      var g = G.filter(function (x) { return x[0] === e.s; })[0];
      var h = norm(e.t + ' ' + e.d + ' ' + (g ? g[1][li] : '') + ' ' + (e.c || ''));
      if (mots.length === 1 && /^\d+$/.test(mots[0])) return String(e.n).indexOf(mots[0]) === 0 || String(e.c || '').replace(/\D/g, '') === mots[0];  /* un nombre seul : le numéro */
      return mots.every(function (w) { return h.indexOf(w) >= 0 || (/^\d+$/.test(w) && String(e.n).indexOf(w) === 0); });
    });
    var nb = function (n) { return n + ' ' + (n > 1 ? t[8] : t[9]); };
    var groupes = {}; vus.forEach(function (e) { (groupes[e.s] = groupes[e.s] || []).push(e); });
    var liste = G.filter(function (x) { return groupes[x[0]]; });
    poser($('#p-somm'), liste.length ? '<p class="somm-t">' + esc(t[7]) + '</p><ol>' + liste.map(function (x) {
      return '<li><a href="' + ici + '#ep-' + x[0] + '">' + (window.MTS_V ? MTS_V.p(x[0], 'pic s-pic') : '') + esc(x[1][li]) + '</a> <span>' + groupes[x[0]].length + '</span></li>';
    }).join('') + '<li><a href="' + ici + '#par-numero" data-vue="num">' + (window.MTS_V ? MTS_V.p('autres', 'pic s-pic') : '') + esc(t[19]) + '</a> <span>' + vus.length + '</span></li></ol>' : '');
    if (!vus.length) { poser($('#p-liste'), '<p class="etat">' + esc(t[12]) + '</p>'); return; }
    if (vue === 'num') {
      var rang = function (e) { return e.n ? (e.m ? 1 : 0) : 2; };  /* numéros FFTir, puis numéros MLAIC, puis épreuves repérées par leur seul code */
      var tri = vus.slice().sort(function (a, b) { return rang(a) - rang(b) || num(a) - num(b) || codeNum(a) - codeNum(b) || G.map(function (x) { return x[0]; }).indexOf(a.s) - G.map(function (x) { return x[0]; }).indexOf(b.s); });
      poser($('#p-liste'), '<section class="bloc theme" id="par-numero"><h2>' + (window.MTS_V ? MTS_V.p('autres', 'pic h2-pic') : '') + esc(t[19]) + ' <span>' + nb(tri.length) + '</span></h2><ul class="pgs eps">' +
        tri.map(function (e) { return ligne(e, t, li, true); }).join('') + '</ul><p class="haut"><a href="' + ici + '#p-somm">' + esc(t[10]) + '</a></p></section>');
      return;
    }
    poser($('#p-liste'), liste.map(function (x) {
      var g = groupes[x[0]], base = 'https://' + x[0] + '.montirsportif.com/' + (x[3] && lang !== 'fr' ? lang + '/' : '') + x[2];
      return '<section class="bloc theme" id="ep-' + x[0] + '"><h2>' + (window.MTS_V ? MTS_V.p(x[0], 'pic h2-pic') : '') + esc(x[1][li]) + ' <span>' + nb(g.length) + '</span></h2>' +
        '<p class="sous"><a href="' + esc(base) + '">' + esc(t[20]) + ' · ' + x[0] + '.montirsportif.com ↗</a></p>' +
        '<ul class="pgs eps">' + g.map(function (e) { return ligne(e, t, li, false); }).join('') + '</ul><p class="haut"><a href="' + ici + '#p-somm">' + esc(t[10]) + '</a></p></section>';
    }).join(''));
  }
  function charger() {
    if (!$('#p-liste').getAttribute('data-h')) texte($('#etat'), T[lang][3]); eps = [];
    fetch('data/epreuves-' + lang + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (d) {
      eps = d.epreuves || [];
      texte($('#etat'), ''); rendre();
      if (location.hash) { var e = document.getElementById(location.hash.slice(1)); if (e) e.scrollIntoView(); }
    }).catch(function () { $('#etat').textContent = T[lang][2]; });
  }
  function choisirVue(v) { vue = v; rendre(); }
  $('#langues').addEventListener('click', function (e) {
    var a = e.target.closest('a[data-l]'); if (!a) return; e.preventDefault();
    lang = a.dataset.l; lsSet('mts-guide-lang', lang);
    var u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(null, '', u); rendre(); charger();
  });
  $('#v-disc').addEventListener('click', function () { choisirVue('disc'); });
  $('#v-num').addEventListener('click', function () { choisirVue('num'); });
  $('#p-somm').addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    if (a.dataset.vue === 'num') { if (vue !== 'num') choisirVue('num'); }
    else if (vue !== 'disc') choisirVue('disc');
  });
  $('#filtre').addEventListener('input', function () { filtre = this.value; rendre(); });
  rendre(); charger();
})();
