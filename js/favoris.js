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
    fr: { add: 'Ajouter aux favoris', rem: 'Retirer des favoris', mine: 'Mes favoris', espace: 'Mon espace', co: 'Connecté : ',
      j_k: 'Mon compte MonTirSportif', j_t: 'Un compte pour tous les sites', j_p: 'Gardez vos pages favorites de tous les sites et retrouvez-les sur tous vos appareils. Connexion par un lien reçu par mail, sans mot de passe.',
      j_b: 'Rejoindre ou se connecter', c_t: 'Mon compte', c_p: 'Connecté avec ', gerer: 'Gérer votre compte', gerer_s: 'Profil, suppression du compte', fav_s: 'Voir, trier, renommer, supprimer', aucun: 'aucun pour l’instant' },
    en: { add: 'Add to favourites', rem: 'Remove from favourites', mine: 'My favourites', espace: 'My space', co: 'Signed in: ',
      j_k: 'My MonTirSportif account', j_t: 'One account for every site', j_p: 'Keep your favourite pages from every site and find them on all your devices. Sign in with a link sent by email, no password.',
      j_b: 'Join or sign in', c_t: 'My account', c_p: 'Signed in as ', gerer: 'Manage your account', gerer_s: 'Profile, account deletion', fav_s: 'View, sort, rename, delete', aucun: 'none yet' },
    de: { add: 'Zu den Favoriten hinzufügen', rem: 'Aus den Favoriten entfernen', mine: 'Meine Favoriten', espace: 'Mein Bereich', co: 'Angemeldet: ',
      j_k: 'Mein MonTirSportif-Konto', j_t: 'Ein Konto für alle Websites', j_p: 'Behalten Sie Ihre Lieblingsseiten aller Websites und finden Sie sie auf allen Geräten wieder. Anmeldung per Link aus einer E-Mail, ohne Passwort.',
      j_b: 'Beitreten oder anmelden', c_t: 'Mein Konto', c_p: 'Angemeldet als ', gerer: 'Konto verwalten', gerer_s: 'Profil, Konto löschen', fav_s: 'Ansehen, sortieren, umbenennen, löschen', aucun: 'noch keine' },
    es: { add: 'Añadir a favoritos', rem: 'Quitar de favoritos', mine: 'Mis favoritos', espace: 'Mi espacio', co: 'Conectado: ',
      j_k: 'Mi cuenta MonTirSportif', j_t: 'Una cuenta para todos los sitios', j_p: 'Guarde sus páginas favoritas de todos los sitios y encuéntrelas en todos sus dispositivos. Conexión con un enlace recibido por correo, sin contraseña.',
      j_b: 'Unirse o conectarse', c_t: 'Mi cuenta', c_p: 'Conectado con ', gerer: 'Gestionar su cuenta', gerer_s: 'Perfil, eliminación de la cuenta', fav_s: 'Ver, ordenar, renombrar, eliminar', aucun: 'ninguno por ahora' },
    it: { add: 'Aggiungi ai preferiti', rem: 'Rimuovi dai preferiti', mine: 'I miei preferiti', espace: 'Il mio spazio', co: 'Connesso: ',
      j_k: 'Il mio account MonTirSportif', j_t: 'Un account per tutti i siti', j_p: 'Tieni le pagine preferite di tutti i siti e ritrovale su tutti i tuoi dispositivi. Accesso con un link ricevuto via email, senza password.',
      j_b: 'Unisciti o accedi', c_t: 'Il mio account', c_p: 'Connesso come ', gerer: 'Gestisci il tuo account', gerer_s: 'Profilo, eliminazione dell’account', fav_s: 'Vedere, ordinare, rinominare, eliminare', aucun: 'ancora nessuno' },
    pt: { add: 'Adicionar aos favoritos', rem: 'Retirar dos favoritos', mine: 'Os meus favoritos', espace: 'O meu espaço', co: 'Ligado: ',
      j_k: 'A minha conta MonTirSportif', j_t: 'Uma conta para todos os sites', j_p: 'Guarde as páginas favoritas de todos os sites e encontre-as em todos os dispositivos. Acesso com uma ligação recebida por e-mail, sem palavra-passe.',
      j_b: 'Juntar-se ou entrar', c_t: 'A minha conta', c_p: 'Ligado como ', gerer: 'Gerir a sua conta', gerer_s: 'Perfil, eliminação da conta', fav_s: 'Ver, ordenar, mudar o nome, eliminar', aucun: 'nenhum por agora' }
  };
  var SESSION = 'sb-usubspvspiuqirugdurj-auth-token';
  /* connecté ? (session du compte MonTirSportif ouverte dans Mon espace, sur ce navigateur) */
  function compte() {
    try {
      var v = JSON.parse(localStorage.getItem(SESSION) || sessionStorage.getItem(SESSION) || 'null'); v = v && (v.currentSession || v);
      return v && v.user && (v.refresh_token || (v.expires_at && v.expires_at * 1000 > Date.now())) ? { email: v.user.email || '' } : null;
    } catch (e) { return null; }
  }
  function escH(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var ICO_P = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>';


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
    refresh: function () { lienHaut(); },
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

  /* ---------- bouton « Mon espace » dans l'en-tête (compte + favoris) ---------- */
  function lienHaut() {
    var top = document.querySelector('.top-d'); if (!top) return;
    var a = document.getElementById('fav-haut');
    if (!a) { a = document.createElement('a'); a.id = 'fav-haut'; a.className = 'fav-haut'; top.insertBefore(a, top.firstChild); }
    var l = lang(), t = T[l] || T.fr, n = lire(KEY).length, c = compte();
    a.href = '/' + (l === 'fr' ? '' : l + '/') + 'mon-espace.html';
    a.classList.toggle('co', !!c);
    a.title = c ? t.co + c.email : t.espace;
    a.setAttribute('aria-label', t.espace + (c ? ' – ' + t.co + c.email : '') + (n ? ' – ' + t.mine + ' : ' + n : ''));
    a.innerHTML = '<span class="fh-p">' + ICO_P + (c ? '<em aria-hidden="true"></em>' : '') + '</span><span class="fav-haut-t">' + t.espace + '</span>' + (n ? ' <i aria-hidden="true">★ ' + n + '</i>' : '');
    if (/mon-espace\.html$/.test(location.pathname)) a.setAttribute('aria-current', 'page');
    blocAccueil();
  }

  /* ---------- bloc « Rejoindre MonTirSportif / Mon compte » de l'accueil ---------- */
  function blocAccueil() {
    var box = document.getElementById('compte-bloc'); if (!box) return;
    var l = lang(), t = T[l] || T.fr, n = lire(KEY).length, c = compte(), p = '/' + (l === 'fr' ? '' : l + '/');
    var fav = '<a href="' + p + 'favoris.html"><b>★ ' + t.mine + (n ? ' (' + n + ')' : '') + '</b><small>' + (n ? t.fav_s : t.aucun) + '</small></a>';
    var h = c
      ? '<div class="cb-t"><div class="kicker">' + t.espace + '</div><h2>' + t.c_t + '</h2><p class="sous">' + t.c_p + '<b>' + escH(c.email) + '</b></p></div>' +
        '<div class="cb-l">' + fav + '<a href="' + p + 'mon-espace.html"><b>' + ICO_P + ' ' + t.espace + '</b><small>' + t.co + escH(c.email) + '</small></a>' +
        '<a href="https://sq.montirsportif.com/' + (l === 'fr' ? '' : l + '/') + 'gerer-compte.html"><b>' + t.gerer + '</b><small>' + t.gerer_s + '</small></a></div>'
      : '<div class="cb-t"><div class="kicker">' + t.j_k + '</div><h2>' + t.j_t + '</h2><p class="sous">' + t.j_p + '</p>' +
        '<p><a class="cb-b" href="' + p + 'mon-espace.html#me-compte">' + ICO_P + ' ' + t.j_b + '</a></p></div><div class="cb-l">' + fav + '</div>';
    if (box.dataset.h !== h) { box.dataset.h = h; box.innerHTML = h; }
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
  window.addEventListener('storage', function (e) { if (!e.key || e.key === KEY || e.key === SESSION) signaler(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();
