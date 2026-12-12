/* Guide MonTirSportif : pages favorites.
   Une étoile ☆ sur chaque page listée (accueil, dossiers, toutes les pages), un lien « Mes favoris » en haut.
   Les favoris sont gardés dans ce navigateur (localStorage « mts-favoris ») ; js/mon-espace.js les
   synchronise avec le compte MonTirSportif quand on est connecté.
   API : window.MTS_FAV (list, has, add, remove, toggle, move, update, set, clear, site, lang). */
(function () {
  'use strict';
  var LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
  var KEY = 'mts-favoris', DEL = 'mts-favoris-suppr';
  var N = {
    pistol: ['Pistolet', 'Pistol', 'Pistole', 'Pistola', 'Pistola', 'Pistola'], prep: ['Préparation', 'Preparation', 'Vorbereitung', 'Preparación', 'Preparazione', 'Preparação'],
    rifle: ['Carabine', 'Rifle', 'Gewehr', 'Carabina', 'Carabina', 'Carabina'], edt: ['École de tir', 'Shooting school', 'Schießschule', 'Escuela de tiro', 'Scuola di tiro', 'Escola de tiro'],
    sq: ['SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air'], tar: ['TAR', 'TAR', 'TAR', 'TAR', 'TAR', 'TAR'],
    handi: ['Handi', 'Para shooting', 'Para-Schießen', 'Para-tiro', 'Para-tiro', 'Para-tiro'], juge: ['Juge', 'Refereeing', 'Kampfrichter', 'Arbitraje', 'Arbitraggio', 'Arbitragem'],
    club: ['Club', 'Club', 'Verein', 'Club', 'Club', 'Clube'], iau: ['Arbalète', 'Crossbow', 'Armbrust', 'Ballesta', 'Balestra', 'Besta'],
    prov: ['Prov', 'Prov', 'Prov', 'Prov', 'Prov', 'Prov'], actu: ['Actu', 'News', 'News', 'Noticias', 'Notizie', 'Notícias'], thot: ['Thot', 'Thot', 'Thot', 'Thot', 'Thot', 'Thot'],
    www: ['MonTirSportif', 'MonTirSportif', 'MonTirSportif', 'MonTirSportif', 'MonTirSportif', 'MonTirSportif'],
    guide: ['Le guide', 'The guide', 'Wegweiser', 'La guía', 'La guida', 'O guia']
  };
  var C = { pistol: '#e0601f', prep: '#7656d6', rifle: '#12938a', edt: '#e5473d', sq: '#0e7c86', tar: '#1d3f8f', handi: '#3d8f2a', juge: '#a61e4d', club: '#c4302b', iau: '#8a4b16', prov: '#7a4fa8', actu: '#8a5f00', thot: '#44546a', www: '#c4302b', guide: '#e0601f' };
  var T = {
    fr: { add: 'Ajouter aux favoris', rem: 'Retirer des favoris', mine: 'Mes favoris' },
    en: { add: 'Add to favourites', rem: 'Remove from favourites', mine: 'My favourites' },
    de: { add: 'Zu den Favoriten hinzufügen', rem: 'Aus den Favoriten entfernen', mine: 'Meine Favoriten' },
    es: { add: 'Añadir a favoritos', rem: 'Quitar de favoritos', mine: 'Mis favoritos' },
    it: { add: 'Aggiungi ai preferiti', rem: 'Rimuovi dai preferiti', mine: 'I miei preferiti' },
    pt: { add: 'Adicionar aos favoritos', rem: 'Retirar dos favoritos', mine: 'Os meus favoritos' }
  };

  function lang() {
    var d = (document.documentElement.lang || '').slice(0, 2);  /* les scripts de page la mettent à jour */
    if (LANGS.indexOf(d) >= 0) return d;
    return LANGS.indexOf(window.MTS_GL) >= 0 ? window.MTS_GL : 'fr';
  }
  function lire(k) { try { var v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function ecrire(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function norm(u) { try { var x = new URL(u, location.href); x.pathname = x.pathname.replace(/\/index\.html$/, '/'); return x.href; } catch (e) { return String(u || ''); } }
  function siteDe(u) { try { var h = new URL(u).hostname; return /\.montirsportif\.com$/.test(h) ? h.split('.')[0] : ''; } catch (e) { return ''; } }

  var ecoutes = [];
  function changer(liste, suppr) {
    ecrire(KEY, liste);
    if (suppr && suppr.length) { var d = lire(DEL); suppr.forEach(function (u) { if (d.indexOf(u) < 0) d.push(u); }); ecrire(DEL, d); }
    signaler();
  }
  function signaler() { dessinerEtoiles(); lienHaut(); ecoutes.forEach(function (f) { try { f(); } catch (e) {} }); }

  var API = {
    list: function () { return lire(KEY); },
    has: function (u) { u = norm(u); return lire(KEY).some(function (f) { return norm(f.u) === u; }); },
    add: function (f) {
      var u = norm(f.u); if (!u || API.has(u)) return false;
      var l = lire(KEY); l.unshift({ u: u, t: String(f.t || u).slice(0, 300), s: f.s || siteDe(u), a: f.a || new Date().toISOString() });
      ecrire(DEL, lire(DEL).filter(function (x) { return x !== u; }));
      changer(l); return true;
    },
    remove: function (u) { u = norm(u); var l = lire(KEY), out = l.filter(function (f) { return norm(f.u) === u; }).map(function (f) { return f.u; }); changer(l.filter(function (f) { return norm(f.u) !== u; }), out.length ? out : [u]); },
    toggle: function (f) { if (API.has(f.u)) { API.remove(f.u); return false; } API.add(f); return true; },
    move: function (u, d) {
      var l = lire(KEY), i = l.map(function (f) { return f.u; }).indexOf(u), j = i + d;
      if (i < 0 || j < 0 || j >= l.length) return; var x = l[i]; l[i] = l[j]; l[j] = x; changer(l);
    },
    update: function (u, champs) { changer(lire(KEY).map(function (f) { if (f.u === u) for (var k in champs) f[k] = champs[k]; return f; })); },
    set: function (l) { changer(l); },
    clear: function () { var l = lire(KEY); changer([], l.map(function (f) { return f.u; })); },
    deleted: function () { return lire(DEL); },
    clearDeleted: function () { ecrire(DEL, []); },
    onChange: function (f) { ecoutes.push(f); },
    site: function (s, li) { return { nom: (N[s] || [s || '?'])[li || 0], c: C[s] || '#44546a' }; },
    siteOf: siteDe,
    norm: norm,
    lang: lang
  };
  window.MTS_FAV = API;

  /* ---------- étoiles à côté de chaque page listée ----------
     li.pg (accueil, dossiers, toutes les pages), parcours « Par où commencer ? », nouveautés de l'accueil,
     sites de la famille (À propos). Le bouton est placé à côté du lien, jamais dedans. */
  var CIBLES = [
    ['li.pg > a.pg-l', 'li'],
    ['.pc li > a', 'li'],
    ['#nouv-liste > a.nv, #nouv-liste > .fav-w > a.nv', 'w'],
    ['#ap-famille .links > a, #ap-famille .links > .fav-w > a', 'w']
  ];
  function titreDe(a) {
    var b = a.querySelector('b'); if (b) return b.textContent.trim();
    var c = a.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('.pg-s,.fr,small,time'), function (x) { x.remove(); });
    return c.textContent.replace(/\s+/g, ' ').trim();
  }
  function boite(a, mode) {
    if (mode === 'li') return a.parentNode;
    if (a.parentNode.classList.contains('fav-w')) return a.parentNode;
    var w = document.createElement('div'); w.className = 'fav-w';
    a.parentNode.insertBefore(w, a); w.appendChild(a); return w;
  }
  function dessinerEtoiles() {
    var t = T[lang()] || T.fr;
    CIBLES.forEach(function (c) {
      Array.prototype.forEach.call(document.querySelectorAll(c[0]), function (a) {
        if (!siteDe(a.href)) return;
        var box = boite(a, c[1]), b = box.querySelector(':scope > .fav');
        if (!b) {
          b = document.createElement('button'); b.type = 'button'; b.className = 'fav';
          box.classList.add('pg-fav'); box.appendChild(b);
        }
        var on = API.has(a.href);
        if (b.classList.contains('on') !== on || !b.textContent || b.title !== (on ? t.rem : t.add)) {
          b.classList.toggle('on', on); b.textContent = on ? '★' : '☆';
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
          b.title = on ? t.rem : t.add; b.setAttribute('aria-label', b.title);
        }
      });
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.pg-fav > .fav'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var a = b.parentNode.querySelector('a[href]'); if (!a) return;
    API.toggle({ u: a.href, t: titreDe(a), s: siteDe(a.href) });
  });

  /* ---------- lien « Mes favoris » dans l'en-tête ---------- */
  function lienHaut() {
    var top = document.querySelector('.top-d'); if (!top) return;
    var a = document.getElementById('fav-haut');
    if (!a) { a = document.createElement('a'); a.id = 'fav-haut'; a.className = 'fav-haut'; top.insertBefore(a, top.firstChild); }
    var l = lang(), t = T[l] || T.fr, n = lire(KEY).length;
    a.href = '/' + (l === 'fr' ? '' : l + '/') + 'mon-espace.html';
    a.title = t.mine; a.setAttribute('aria-label', t.mine + (n ? ' (' + n + ')' : ''));
    a.innerHTML = '<span aria-hidden="true">★</span> <span class="fav-haut-t">' + t.mine + '</span>' + (n ? ' <i>' + n + '</i>' : '');
    if (/mon-espace\.html$/.test(location.pathname)) a.setAttribute('aria-current', 'page');
  }

  var attente = 0;
  function bientot() { if (attente) return; attente = setTimeout(function () { attente = 0; dessinerEtoiles(); }, 60); }
  function demarrer() {
    lienHaut(); dessinerEtoiles();
    if (window.MutationObserver) new MutationObserver(function (m) {
      for (var i = 0; i < m.length; i++) if (m[i].addedNodes.length && !(m[i].target.classList && m[i].target.classList.contains('fav'))) { bientot(); return; }
    }).observe(document.body, { childList: true, subtree: true });
    /* les scripts de page fixent la langue après coup : suivre l'attribut lang */
    if (window.MutationObserver) new MutationObserver(signaler).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  window.addEventListener('storage', function (e) { if (!e.key || e.key === KEY) signaler(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();
