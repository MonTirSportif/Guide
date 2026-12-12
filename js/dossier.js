/* Guide MonTirSportif : page d'un dossier thématique (ex. annonce.html).
   Données : data/dossiers-XX.json, reconstruites chaque nuit (outils/dossiers.json). */
(function () {
  'use strict';
  var LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
  var T = {
    fr: ['Retour au guide', 'en français', 'Impossible de charger ce dossier. Vérifiez votre connexion.', 'Chargement…', 'Langue'],
    en: ['Back to the guide', 'in French', 'This collection could not be loaded. Check your connection.', 'Loading…', 'Language'],
    de: ['Zurück zum Wegweiser', 'auf Französisch', 'Diese Sammlung konnte nicht geladen werden. Prüfen Sie Ihre Verbindung.', 'Wird geladen…', 'Sprache'],
    es: ['Volver a la guía', 'en francés', 'No se pudo cargar este dossier. Compruebe su conexión.', 'Cargando…', 'Idioma'],
    it: ['Torna alla guida', 'in francese', 'Impossibile caricare questa raccolta. Controlla la connessione.', 'Caricamento…', 'Lingua'],
    pt: ['Voltar ao guia', 'em francês', 'Não foi possível carregar este dossiê. Verifique a ligação.', 'A carregar…', 'Idioma']
  };
  var N = {
    pistol: ['Pistolet', 'Pistol', 'Pistole', 'Pistola', 'Pistola', 'Pistola'], prep: ['Préparation', 'Preparation', 'Vorbereitung', 'Preparación', 'Preparazione', 'Preparação'],
    rifle: ['Carabine', 'Rifle', 'Gewehr', 'Carabina', 'Carabina', 'Carabina'], edt: ['École de tir', 'Shooting school', 'Schießschule', 'Escuela de tiro', 'Scuola di tiro', 'Escola de tiro'],
    sq: ['SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air'], tar: ['TAR', 'TAR', 'TAR', 'TAR', 'TAR', 'TAR'],
    handi: ['Handi', 'Para shooting', 'Para-Schießen', 'Para-tiro', 'Para-tiro', 'Para-tiro'], juge: ['Juge', 'Refereeing', 'Kampfrichter', 'Arbitraje', 'Arbitraggio', 'Arbitragem'], club: ['Club', 'Club', 'Verein', 'Club', 'Club', 'Clube'], iau: ['Arbalète', 'Crossbow', 'Armbrust', 'Ballesta', 'Balestra', 'Besta'], prov: ['Prov', 'Prov', 'Prov', 'Prov', 'Prov', 'Prov'],
    actu: ['Actu', 'News', 'News', 'Noticias', 'Notizie', 'Notícias'], thot: ['Thot', 'Thot', 'Thot', 'Thot', 'Thot', 'Thot']
  };
  var C = { pistol: '#e0601f', prep: '#7656d6', rifle: '#12938a', edt: '#e5473d', sq: '#0e7c86', tar: '#1d3f8f', handi: '#3d8f2a', juge: '#a61e4d', club: '#c4302b', iau: '#8a4b16', prov: '#7a4fa8', actu: '#8a5f00', thot: '#44546a' };
  function $(s) { return document.querySelector(s); }
  function esc(t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function choisir() {
    if (LANGS.indexOf(window.MTS_GL) >= 0) return window.MTS_GL;  /* la langue de l’adresse (/en/, /de/…) */
    var q = (new URLSearchParams(location.search).get('lang') || '').toLowerCase(); if (LANGS.indexOf(q) >= 0) return q;
    var m = lsGet('mts-guide-lang'); if (LANGS.indexOf(m) >= 0) return m;
    var nav = (navigator.languages || [navigator.language || 'fr']).map(function (l) { return String(l).slice(0, 2).toLowerCase(); });
    for (var i = 0; i < nav.length; i++) if (LANGS.indexOf(nav[i]) >= 0) return nav[i];
    return 'fr';
  }
  var id = document.body.getAttribute('data-dossier'), lang = choisir();

  function rendre() {
    var li = LANGS.indexOf(lang), t = T[lang];
    document.documentElement.lang = lang;
    $('#logo').src = 'img/logo' + (lang === 'fr' ? '' : '-' + lang) + '.webp';
    $('#retour').textContent = '← ' + t[0]; $('#retour').href = './?lang=' + lang;
    $('#langues').setAttribute('aria-label', t[4]);
    Array.prototype.forEach.call(document.querySelectorAll('#langues a'), function (a) { a.classList.toggle('on', a.dataset.l === lang); });
    $('#etat').textContent = t[3];
    fetch('data/dossiers-' + lang + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (d) {
      var ds = (d.dossiers || []).filter(function (x) { return x.id === id; })[0]; if (!ds) throw 0;
      document.title = ds.titre + ' – Le guide MonTirSportif';
      $('#d-titre').textContent = ds.titre; $('#d-intro').textContent = ds.intro; $('#etat').textContent = '';
      var sc = $('#d-schema'); if (!sc) { sc = document.createElement('div'); sc.id = 'd-schema'; $('#d-groupes').parentNode.insertBefore(sc, $('#d-groupes')); }
      sc.innerHTML = window.MTS_V ? MTS_V.schema(id, lang) : '';
      if (window.MTS_V) $('#d-titre').innerHTML = MTS_V.p(id, 'pic h1-pic') + esc(ds.titre);
      $('#d-groupes').innerHTML = ds.groupes.map(function (g) {
        return '<section class="bloc"><h2>' + esc(g.titre) + '</h2><p class="sous">' + esc(g.sous) + '</p><ul class="pgs">' + g.liens.map(function (l) {
          return '<li class="pg"><a class="pg-l" href="' + esc(l.u) + '"><span class="pg-s" style="--c:' + (C[l.s] || '#44546a') + '">' + esc((N[l.s] || [l.s])[li]) + '</span><b>' + esc(l.t) + '</b>' +
            (l.fr ? ' <span class="fr" title="' + esc(t[1]) + '">FR</span>' : '') + (l.p ? '<small>' + esc(l.p) + '</small>' : '') + '</a></li>';
        }).join('') + '</ul></section>';
      }).join('');
    }).catch(function () { $('#etat').textContent = t[2]; });
  }
  $('#langues').addEventListener('click', function (e) {
    var a = e.target.closest('a[data-l]'); if (!a) return; e.preventDefault();
    lang = a.dataset.l; lsSet('mts-guide-lang', lang);
    var u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(null, '', u); rendre();
  });
  rendre();
})();
