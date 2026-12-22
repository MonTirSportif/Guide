/* MonTirSportif – favoris communs à TOUS les sites (chargé par https://pistol.montirsportif.com/js/footer-commun.js).
   Une seule liste pour tous les sites et le guide : elle vit dans le stockage du guide, lu par un cadre invisible
   (https://guide.montirsportif.com/fav-pont.html). Sur chaque page :
   - le bouton « ☆ Favori » en haut de la page (à la place de l'ancien « ☆ Mes pages » de nav.js) ;
   - le bouton « ★ Mes favoris » dans l'en-tête, qui ouvre la liste (et la barre d'onglets de l'appli) ;
   - pour les faire connaître : une bulle d'aide (une seule fois, dès la 2e page vue, tant qu'il n'y a aucun favori),
     un rappel « Cette page vous a servi ? » en bas des pages longues, une confirmation après chaque ajout ou retrait,
     un bloc « Mes favoris » en haut de l'accueil et du plan du site, « ★ Mes favoris » dans le menu ☰ et le pied de page ;
   - les anciens « Mes pages » du site (localStorage mts-fav, mts-fav-en…) sont repris une fois dans la liste commune.
   Si le guide ne répond pas (hors connexion), rien ne change : l'ancien bouton du site reste en place. */
(function () {
  'use strict';
  if (window.MTS_FAV_COMMUN || /^guide\./.test(location.hostname)) return;
  window.MTS_FAV_COMMUN = true;
  var GUIDE = 'https://guide.montirsportif.com/';
  var LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
  var lg = (document.documentElement.getAttribute('lang') || 'fr').slice(0, 2).toLowerCase(); if (LANGS.indexOf(lg) < 0) lg = 'fr';
  var li = LANGS.indexOf(lg);
  var T = {
    add: ['Favori', 'Favourite', 'Favorit', 'Favorito', 'Preferito', 'Favorito'],
    on: ['Dans mes favoris', 'In my favourites', 'In meinen Favoriten', 'En mis favoritos', 'Nei miei preferiti', 'Nos meus favoritos'],
    addT: ['Ajouter cette page à mes favoris', 'Add this page to my favourites', 'Diese Seite zu meinen Favoriten hinzufügen', 'Añadir esta página a mis favoritos', 'Aggiungi questa pagina ai miei preferiti', 'Adicionar esta página aos meus favoritos'],
    remT: ['Retirer cette page de mes favoris', 'Remove this page from my favourites', 'Diese Seite aus meinen Favoriten entfernen', 'Quitar esta página de mis favoritos', 'Rimuovi questa pagina dai miei preferiti', 'Retirar esta página dos meus favoritos'],
    mine: ['Mes favoris', 'My favourites', 'Meine Favoriten', 'Mis favoritos', 'I miei preferiti', 'Os meus favoritos'],
    fermer: ['Fermer', 'Close', 'Schließen', 'Cerrar', 'Chiudi', 'Fechar'],
    retirer: ['Retirer ', 'Remove ', 'Entfernen: ', 'Quitar ', 'Rimuovi ', 'Retirar '],
    vide: ['Aucun favori pour l’instant. Touchez ☆ Favori en haut d’une page pour l’ajouter ici.', 'No favourites yet. Tap ☆ Favourite at the top of a page to add it here.', 'Noch keine Favoriten. Tippen Sie oben auf einer Seite auf ☆ Favorit, um sie hier hinzuzufügen.', 'Aún no hay favoritos. Toque ☆ Favorito arriba de una página para añadirla aquí.', 'Ancora nessun preferito. Tocca ☆ Preferito in cima a una pagina per aggiungerla qui.', 'Ainda não há favoritos. Toque em ☆ Favorito no topo de uma página para a adicionar aqui.'],
    note: ['Les mêmes favoris sur tous les sites MonTirSportif.', 'The same favourites on every MonTirSportif site.', 'Dieselben Favoriten auf allen MonTirSportif-Websites.', 'Los mismos favoritos en todos los sitios MonTirSportif.', 'Gli stessi preferiti su tutti i siti MonTirSportif.', 'Os mesmos favoritos em todos os sites MonTirSportif.'],
    bulle: ['Gardez cette page : touchez ☆ Favori. Vos favoris vous suivent sur tous les sites MonTirSportif.', 'Keep this page: tap ☆ Favourite. Your favourites follow you on every MonTirSportif site.', 'Behalten Sie diese Seite: Tippen Sie auf ☆ Favorit. Ihre Favoriten begleiten Sie auf allen MonTirSportif-Websites.', 'Guarde esta página: toque ☆ Favorito. Sus favoritos le siguen en todos los sitios MonTirSportif.', 'Tieni questa pagina: tocca ☆ Preferito. I tuoi preferiti ti seguono su tutti i siti MonTirSportif.', 'Guarde esta página: toque em ☆ Favorito. Os seus favoritos acompanham-no em todos os sites MonTirSportif.'],
    compris: ['Compris', 'Got it', 'Verstanden', 'Entendido', 'Capito', 'Percebi'],
    plus: ['En savoir plus', 'Learn more', 'Mehr erfahren', 'Saber más', 'Scopri di più', 'Saber mais'],
    servi: ['Cette page vous a servi ?', 'Was this page useful?', 'War diese Seite hilfreich?', '¿Le ha servido esta página?', 'Ti è stata utile questa pagina?', 'Esta página foi-lhe útil?'],
    garder: ['Gardez-la pour la retrouver en un geste, sur tous les sites MonTirSportif.', 'Keep it to find it again in one tap, on every MonTirSportif site.', 'Behalten Sie sie, um sie mit einem Tipp wiederzufinden, auf allen MonTirSportif-Websites.', 'Guárdela para encontrarla con un toque, en todos los sitios MonTirSportif.', 'Tienila per ritrovarla con un tocco, su tutti i siti MonTirSportif.', 'Guarde-a para a encontrar com um toque, em todos os sites MonTirSportif.'],
    ajouterB: ['Ajouter à mes favoris', 'Add to my favourites', 'Zu meinen Favoriten', 'Añadir a mis favoritos', 'Aggiungi ai miei preferiti', 'Adicionar aos meus favoritos'],
    gardee: ['Cette page est dans vos favoris.', 'This page is in your favourites.', 'Diese Seite ist in Ihren Favoriten.', 'Esta página está en sus favoritos.', 'Questa pagina è nei tuoi preferiti.', 'Esta página está nos seus favoritos.'],
    voirF: ['Voir mes favoris', 'See my favourites', 'Meine Favoriten ansehen', 'Ver mis favoritos', 'Vedi i miei preferiti', 'Ver os meus favoritos'],
    ajoutee: ['Ajoutée à vos favoris', 'Added to your favourites', 'Zu Ihren Favoriten hinzugefügt', 'Añadida a sus favoritos', 'Aggiunta ai tuoi preferiti', 'Adicionada aos seus favoritos'],
    retiree: ['Retirée de vos favoris', 'Removed from your favourites', 'Aus Ihren Favoriten entfernt', 'Quitada de sus favoritos', 'Rimossa dai tuoi preferiti', 'Retirada dos seus favoritos'],
    voir: ['Voir', 'See', 'Ansehen', 'Ver', 'Vedi', 'Ver'],
    toutVoir: ['Tout voir et ranger →', 'See all and organise →', 'Alle ansehen und ordnen →', 'Ver todo y ordenar →', 'Vedi tutto e ordina →', 'Ver tudo e organizar →'],
    accueil: ['Accueil du site', 'Home', 'Startseite', 'Inicio', 'Home', 'Início'],
    cettePage: ['Cette page', 'This page', 'Diese Seite', 'Esta página', 'Questa pagina', 'Esta página'],
    enregistrer: ['☆ Enregistrer cette page dans mes favoris', '☆ Save this page to my favourites', '☆ Diese Seite in meinen Favoriten speichern', '☆ Guardar esta página en mis favoritos', '☆ Salva questa pagina nei miei preferiti', '☆ Guardar esta página nos meus favoritos'],
    deja: ['★ Enregistrée dans vos favoris', '★ Saved in your favourites', '★ In Ihren Favoriten gespeichert', '★ Guardada en sus favoritos', '★ Salvata nei tuoi preferiti', '★ Guardada nos seus favoritos'],
    retirerB: ['Retirer', 'Remove', 'Entfernen', 'Quitar', 'Rimuovi', 'Retirar'],
    allerA: ['Aller à une page', 'Go to a page', 'Zu einer Seite gehen', 'Ir a una página', 'Vai a una pagina', 'Ir para uma página'],
    nouveau: ['Nouveau : vos favoris', 'New: your favourites', 'Neu: Ihre Favoriten', 'Nuevo: sus favoritos', 'Novità: i tuoi preferiti', 'Novo: os seus favoritos'],
    expl: ['Touchez ☆ Favori en haut d’une page pour la garder. Vous la retrouvez ensuite sur tous les sites MonTirSportif, et sur tous vos appareils avec un compte gratuit.', 'Tap ☆ Favourite at the top of a page to keep it. You then find it on every MonTirSportif site, and on all your devices with a free account.', 'Tippen Sie oben auf einer Seite auf ☆ Favorit, um sie zu behalten. Sie finden sie dann auf allen MonTirSportif-Websites wieder, mit einem kostenlosen Konto auch auf allen Geräten.', 'Toque ☆ Favorito arriba de una página para guardarla. Luego la encuentra en todos los sitios MonTirSportif, y en todos sus dispositivos con una cuenta gratuita.', 'Tocca ☆ Preferito in cima a una pagina per tenerla. La ritrovi poi su tutti i siti MonTirSportif, e su tutti i dispositivi con un account gratuito.', 'Toque em ☆ Favorito no topo de uma página para a guardar. Depois encontra-a em todos os sites MonTirSportif, e em todos os dispositivos com uma conta gratuita.'],
    mode: ['Mode d’emploi et vidéo (1 min) →', 'How-to and video (1 min) →', 'Anleitung und Video (1 Min.) →', 'Instrucciones y vídeo (1 min) →', 'Istruzioni e video (1 min) →', 'Instruções e vídeo (1 min) →'],
    gerer: ['Gérer mes favoris : trier, renommer, les retrouver sur tous mes appareils →', 'Manage my favourites: sort, rename, get them on all my devices →', 'Favoriten verwalten: sortieren, umbenennen, auf allen Geräten nutzen →', 'Gestionar mis favoritos: ordenar, renombrar, tenerlos en todos mis dispositivos →', 'Gestisci i preferiti: ordina, rinomina, ritrovali su tutti i dispositivi →', 'Gerir os favoritos: ordenar, mudar o nome, tê-los em todos os dispositivos →']
  };
  var N = { pistol: 'Pistolet', prep: 'Préparation', rifle: 'Carabine', edt: 'École de tir', sq: 'SQ', tar: 'TAR', handi: 'Handi', juge: 'Juge', qcm: 'QCM', secu: 'Sécurité', club: 'Club', iau: 'Arbalète', mlaic: 'Armes anciennes', prov: 'Prov', actu: 'Actu', thot: 'Thot', guide: 'Guide', www: 'MonTirSportif' };
  var C = { pistol: '#e0601f', prep: '#7656d6', rifle: '#12938a', edt: '#e5473d', sq: '#0e7c86', tar: '#1d3f8f', handi: '#3d8f2a', juge: '#a61e4d', qcm: '#0369a1', secu: '#7e6200', club: '#c4302b', iau: '#8a4b16', mlaic: '#556b2f', prov: '#7a4fa8', actu: '#8a5f00', thot: '#44546a', guide: '#e0601f', www: '#c4302b' };
  var SKIP = /\/(plan-du-site|c-est-nouveau|navigation|mentions-legales|confidentialite|installer-appli|offline|404)\.html$/;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(u) { try { var x = new URL(u, location.href); x.pathname = x.pathname.replace(/\/index\.html$/, '/'); x.search = ''; x.hash = ''; return x.href; } catch (e) { return ''; } }
  function siteDe(u) { try { var h = new URL(u).hostname; return /\.montirsportif\.(com|fr)$/.test(h) ? h.split('.')[0] : ''; } catch (e) { return ''; } }

  /* la page courante */
  var can = document.querySelector('link[rel="canonical"]');
  var ICI = norm(can && can.href && new URL(can.href).hostname === location.hostname ? can.href : location.href);
  function titrePage() {
    /* page d'accueil d'un site (ou de sa version dans une langue) : le titre du haut de page est souvent une accroche */
    try {
      var p = new URL(ICI).pathname;
      if (/^\/((en|de|es|it|pt)\/)?$/.test(p)) { var s = siteDe(ICI); var nm = N[s] || s; return li ? 'MonTirSportif ' + nm + ' – ' + T.accueil[li] : T.accueil[li] + ' ' + nm; }
    } catch (e) {}
    var h = document.querySelector('.theme-head h1') || document.querySelector('main h1') || document.querySelector('h1');
    var t = h ? h.textContent.replace(/\s+/g, ' ').trim() : '';
    return t || document.title.split(/ [–|-] /)[0].trim() || ICI;
  }

  /* ---------- pont vers le guide ---------- */
  var liste = null, frame = null, n = 0, attentes = {};
  function envoyer(o, cb) { if (!frame) return; o.mts = 'fav'; o.id = ++n; if (cb) attentes[o.id] = cb; frame.contentWindow.postMessage(o, GUIDE.slice(0, -1)); }
  window.addEventListener('message', function (e) {
    if (e.origin !== GUIDE.slice(0, -1) || !e.data || e.data.mts !== 'fav') return;
    var d = e.data;
    if (d.op === 'pret') { envoyer({ op: 'liste' }, function () { pret(); }); return; }
    if (Array.isArray(d.liste)) {
      liste = d.liste;
      /* copie locale (adresses seules) : nav.js du site affiche ainsi d'emblée le bon état des boutons, sans décaler la page */
      try { localStorage.setItem('mts-favc-cache', JSON.stringify(liste.map(function (f) { return norm(f.u); }))); } catch (e) {}
      dessiner();
    }
    if (d.id && attentes[d.id]) { var cb = attentes[d.id]; delete attentes[d.id]; cb(d); }
  });
  function ouvrirPont() {
    frame = document.createElement('iframe');
    frame.src = GUIDE + 'fav-pont.html'; frame.title = 'Favoris MonTirSportif'; frame.setAttribute('aria-hidden', 'true'); frame.tabIndex = -1;
    frame.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(frame);
  }
  function estFavori(u) { u = norm(u); return (liste || []).some(function (f) { return norm(f.u) === u; }); }

  /* ---------- anciens « Mes pages » du site : repris une fois ---------- */
  function migrer() {
    var cles = [['mts-fav', ''], ['mts-fav-en', 'en/'], ['mts-fav-de', 'de/'], ['mts-fav-es', 'es/'], ['mts-fav-it', 'it/'], ['mts-fav-pt', 'pt/']], l = [];
    cles.forEach(function (c) {
      var v; try { v = JSON.parse(localStorage.getItem(c[0]) || '[]'); } catch (e) { v = []; }
      if (!Array.isArray(v) || !v.length) return;
      v.forEach(function (f) { if (f && f.u) l.push({ u: norm(location.origin + '/' + c[1] + f.u), t: f.t || f.u }); });
      try { localStorage.setItem(c[0] + '-repris', JSON.stringify(v)); localStorage.removeItem(c[0]); } catch (e) {}
    });
    if (l.length) envoyer({ op: 'ajouter', l: l });
  }

  /* ---------- styles (mêmes que l'ancien « Mes pages », + en-tête et pastilles) ---------- */
  function css() {
    if (document.getElementById('mts-favc-css')) return;
    var st = document.createElement('style'); st.id = 'mts-favc-css';
    st.textContent =
      '.fav-btn.mts-favc{border:1px solid var(--line,#d5dbe3);background:var(--card,#fff);color:var(--txt,#1b2430);border-radius:99px;padding:.35rem .85rem;font:inherit;font-size:.85rem;cursor:pointer;display:inline-flex;align-items:center;gap:.35rem;margin-left:.4rem}' +
      '.fav-btn.mts-favc:hover{border-color:var(--acc,#e0601f)}.fav-btn.mts-favc[aria-pressed="true"]{border-color:#e8a200;color:var(--txt,#1b2430)}.fav-btn.mts-favc[aria-pressed="true"] b{color:#e8a200}' +
      '.fav-btn.mts-favc b{font-weight:400;font-size:1.05rem;line-height:1}.mts-favc-seul{margin:.2rem 0 .8rem}.mts-favc-seul .fav-btn.mts-favc{margin-left:0}' +
      '.srch-btn.mts-fh{position:relative;margin-right:.4rem}.srch-btn.mts-fh .mts-fh-e{color:#e8a200;font-size:1.1rem;line-height:1;font-weight:400;display:inline-block!important}' +
      '.mts-fh i{font-style:normal;font-size:.68rem;font-weight:700;background:var(--acc,#e0601f);color:#fff;border-radius:99px;padding:0 .35rem;line-height:1.35}' +
      '#mts-fav-pan{position:fixed;inset:0;z-index:9998;background:rgba(15,20,28,.55);display:flex;align-items:flex-end;justify-content:center;padding:1rem}#mts-fav-pan[hidden]{display:none}' +
      '#mts-fav-pan .fp{position:relative;background:var(--card,#fff);color:var(--txt,#1b2430);border-radius:16px;max-width:30rem;width:100%;max-height:75vh;overflow:auto;padding:1.2rem 1.2rem 1rem;box-shadow:0 10px 40px rgba(0,0,0,.25)}' +
      '#mts-fav-pan h2{font-size:1.25rem;margin:0 2rem .6rem 0}#mts-fav-pan ul{list-style:none;padding:0;margin:0}' +
      '#mts-fav-pan li{display:flex;align-items:center;gap:.5rem;border-bottom:1px solid var(--line,#d5dbe3)}' +
      '#mts-fav-pan li a{flex:1;padding:.6rem 0;color:var(--txt,#1b2430);text-decoration:none;font-weight:500}#mts-fav-pan li a:hover{color:var(--acc,#e0601f)}' +
      '#mts-fav-pan li a.ici{font-weight:700}#mts-fav-pan .fp-s{display:inline-block;font-size:.68rem;font-weight:600;color:#fff;background:var(--c,#44546a);border-radius:99px;padding:.05rem .45rem;margin-right:.4rem;vertical-align:2px}' +
      '#mts-fav-pan li button{border:0;background:none;font-size:1.3rem;color:var(--mut,#5a6676);cursor:pointer;padding:.2rem .4rem}#mts-fav-pan li button:hover{color:#b3261e}' +
      '#mts-fav-pan .fp-x{position:absolute;top:.5rem;right:.6rem;border:0;background:none;font-size:1.8rem;line-height:1;cursor:pointer;color:inherit}' +
      '#mts-fav-pan .fp-ici{background:color-mix(in srgb,var(--acc,#e0601f) 8%,transparent);border:1px solid var(--line,#d5dbe3);border-radius:12px;padding:.7rem .8rem;margin:0 0 .9rem}#mts-fav-pan .fp-ici[hidden]{display:none}#mts-fav-pan .fp-ici small{display:block;color:var(--mut,#5a6676);font-size:.8rem;text-transform:uppercase;letter-spacing:.04em;font-weight:600}#mts-fav-pan .fp-ici p{margin:.15rem 0 .55rem;font-weight:600}#mts-fav-pan .fp-ici .fp-e{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}#mts-fav-pan .fp-add{border:0;border-radius:99px;background:var(--acc,#e0601f);color:#fff;font:inherit;font-weight:600;padding:.5rem 1rem;cursor:pointer}#mts-fav-pan .fp-ok{font-weight:600;color:var(--acc,#e0601f)}#mts-fav-pan .fp-rm{border:1px solid var(--line,#d5dbe3);border-radius:99px;background:none;font:inherit;font-size:.88rem;padding:.3rem .8rem;cursor:pointer;color:inherit}#mts-fav-pan h3{font-size:.85rem;text-transform:uppercase;letter-spacing:.04em;color:var(--mut,#5a6676);margin:.2rem 0 .2rem}' +
      '#mts-fav-pan .fp-n{color:var(--mut,#5a6676);font-size:.92rem;margin:.6rem 0 0}#mts-fav-pan .fp-g{display:block;margin-top:.7rem;font-weight:600;color:var(--acc,#e0601f)}' +
      '.fav-btn .fv-short{display:none}@media(max-width:860px){.fav-btn .fv-long{display:none}.fav-btn .fv-short{display:inline}}' +
      '.fav-btn.mts-favc[aria-pressed="true"]{background:#e8a200;border-color:#e8a200;color:#1b2430;font-weight:600}.fav-btn.mts-favc[aria-pressed="true"] b{color:#fff}' +
      '.mts-fb{position:absolute;z-index:9997;max-width:17rem;background:#1b2430;color:#fff;border-radius:12px;padding:.75rem .9rem;font-size:.9rem;line-height:1.4;box-shadow:0 8px 26px rgba(0,0,0,.28)}' +
      '.mts-fb:before{content:"";position:absolute;top:-7px;left:var(--fl,1.5rem);border:7px solid transparent;border-top:0;border-bottom-color:#1b2430}' +
      '.mts-fb p{margin:0 0 .5rem}.mts-fb a{color:#ffc24d}.mts-fb button{border:0;background:#e8a200;color:#1b2430;font:inherit;font-weight:700;border-radius:8px;padding:.3rem .8rem;margin-right:.7rem;cursor:pointer}' +
      '.mts-fr{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem 1rem;margin:2rem 0 1rem;padding:1rem 1.1rem;border:1px solid var(--line,#d5dbe3);border-left:4px solid #e8a200;border-radius:14px;background:var(--card,#fff);color:var(--txt,#1b2430)}' +
      '.mts-fr div{flex:1 1 15rem}.mts-fr b{display:block;font-size:1.02rem}.mts-fr small{color:var(--mut,#5a6676);font-size:.88rem}.mts-fr .fav-btn.mts-favc{margin-left:0}.mts-fr a{color:var(--acc,#e0601f);font-weight:600}' +
      '#mts-ft{position:fixed;left:50%;bottom:1.2rem;transform:translate(-50%,1rem);opacity:0;pointer-events:none;transition:.25s;z-index:9999;background:#1b2430;color:#fff;border-radius:99px;padding:.55rem 1.1rem;font-size:.92rem;box-shadow:0 6px 20px rgba(0,0,0,.25);white-space:nowrap}' +
      '#mts-ft.on{opacity:1;pointer-events:auto;transform:translate(-50%,0)}#mts-ft b{color:#e8a200}#mts-ft a{color:#ffc24d;font-weight:700;margin-left:.7rem;text-decoration:none}' +
      '.mts-fhm{margin:1rem 0 1.4rem;padding:1rem 1.1rem;border:1px solid var(--line,#d5dbe3);border-left:4px solid #e8a200;border-radius:14px;background:var(--card,#fff);color:var(--txt,#1b2430)}' +
      '.mts-fhm h2{font-size:1.15rem;margin:0 0 .5rem}.mts-fhm p{margin:0 0 .5rem;line-height:1.45}.mts-fhm ul{list-style:none;margin:0 0 .5rem;padding:0;display:flex;flex-wrap:wrap;gap:.4rem}' +
      '.mts-fhm li a{display:inline-flex;align-items:center;gap:.35rem;border:1px solid var(--line,#d5dbe3);border-radius:99px;padding:.3rem .75rem;text-decoration:none;color:var(--txt,#1b2430);font-size:.9rem}' +
      '.mts-fhm li a:hover{border-color:#e8a200}.mts-fhm .fp-s{display:inline-block;font-size:.66rem;font-weight:600;color:#fff;background:var(--c,#44546a);border-radius:99px;padding:.05rem .4rem}.mts-fhm>a,.mts-fhm p a{color:var(--acc,#e0601f);font-weight:600}' +
      '.mnav a.mts-fm .mts-fh-e{color:#e8a200}' +
      '@media print{.fav-btn.mts-favc,.mts-fh,#mts-fav-pan,.mts-fb,.mts-fr,#mts-ft,.mts-fhm{display:none!important}}';
    document.head.appendChild(st);
  }

  /* ---------- bouton de la page ---------- */
  var btn = null;
  function placerBouton() {
    if (document.getElementById('introuvable') || SKIP.test(location.pathname) || document.querySelector('meta[http-equiv="refresh"]')) return;
    var vieux = document.querySelector('.fav-btn:not(.mts-favc)');
    btn = document.querySelector('.fav-btn.mts-favc');
    if (!btn) { btn = document.createElement('button'); btn.type = 'button'; btn.className = 'fav-btn mts-favc'; }
    /* le bouton peut avoir été posé d'avance par nav.js du site (place réservée) : on le reprend tel quel */
    if (!btn.getAttribute('data-favc')) {
      btn.setAttribute('data-favc', '1');
      btn.addEventListener('click', function () {
        btn.disabled = true;
        basculer(function () { btn.disabled = false; });
      });
    }
    if (vieux) { vieux.parentNode.replaceChild(btn, vieux); }
    else if (!btn.parentNode) {
      var th = document.querySelector('.theme-head') || document.querySelector('.hero > div');
      var ref = th && (th.querySelector('.lis-btn') || th.querySelector('.share-wrap') || th.querySelector('.print-btn') || th.querySelector('.back'));
      if (ref) ref.parentNode.insertBefore(btn, ref.nextSibling);
      else {
        var h = document.querySelector('main h1') || document.querySelector('h1'); if (!h) { btn = null; return; }
        var p = document.createElement('p'); p.className = 'mts-favc-seul'; p.appendChild(btn);
        h.parentNode.insertBefore(p, h.nextSibling);
      }
    }
  }

  /* ---------- bouton « Mes favoris » de l'en-tête ---------- */
  var haut = null;
  function placerHaut() {
    if (haut) return;
    haut = document.querySelector('.mts-fh');
    if (haut) { haut.setAttribute('data-favc', '1'); haut.addEventListener('click', ouvrir); return; }
    var s = document.getElementById('srch-btn'), bar = document.querySelector('header .bar');
    if (!s && !bar) return;
    haut = document.createElement('button'); haut.type = 'button'; haut.className = 'srch-btn mts-fh'; haut.setAttribute('data-favc', '1');
    haut.addEventListener('click', ouvrir);
    if (s) s.parentNode.insertBefore(haut, s); else bar.appendChild(haut);
  }

  /* ---------- la liste ---------- */
  var pan = null;
  function rendreListe() {
    if (!pan) return;
    var l = liste || [], ul = pan.querySelector('ul');
    ul.innerHTML = l.map(function (f) {
      var s = f.s || siteDe(f.u);
      return '<li><a href="' + esc(f.u) + '"' + (norm(f.u) === ICI ? ' class="ici" aria-current="page"' : '') + '><span class="fp-s" style="--c:' + (C[s] || '#44546a') + '">' + esc(N[s] || s) + '</span>' + esc(f.t) + '</a>' +
        '<button type="button" data-u="' + esc(f.u) + '" aria-label="' + esc(T.retirer[li] + f.t) + '">×</button></li>';
    }).join('');
    pan.querySelector('.fp-n').textContent = l.length ? T.note[li] : T.vide[li];
    pan.querySelector('h3').hidden = !l.length;
    var ici = pan.querySelector('.fp-ici'), peut = !(document.getElementById('introuvable') || SKIP.test(location.pathname) || document.querySelector('meta[http-equiv="refresh"]'));
    ici.hidden = !peut;
    if (peut) {
      var on = estFavori(ICI);
      ici.innerHTML = '<small>' + esc(T.cettePage[li]) + '</small><p>' + esc(titrePage()) + '</p><div class="fp-e">' +
        (on ? '<span class="fp-ok">' + esc(T.deja[li]) + '</span><button type="button" class="fp-rm">' + esc(T.retirerB[li]) + '</button>' : '<button type="button" class="fp-add">' + esc(T.enregistrer[li]) + '</button>') + '</div>';
    }
  }
  function ouvrir() {
    css();
    var ft = document.getElementById('mts-ft'); if (ft) { ft.classList.remove('on'); clearTimeout(ftT); }
    if (!pan) {
      pan = document.createElement('div'); pan.id = 'mts-fav-pan'; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-modal', 'true'); pan.setAttribute('aria-label', T.mine[li]);
      pan.innerHTML = '<div class="fp"><button type="button" class="fp-x" aria-label="' + T.fermer[li] + '">×</button><h2>★ ' + T.mine[li] + '</h2><div class="fp-ici" aria-live="polite"></div><h3>' + T.allerA[li] + '</h3><ul></ul><p class="fp-n"></p>' +
        '<a class="fp-g" href="' + GUIDE + (lg === 'fr' ? '' : lg + '/') + 'favoris.html">' + T.gerer[li] + '</a></div>';
      pan.addEventListener('click', function (e) {
        var tg = e.target.closest('.fp-add, .fp-rm');
        if (tg) { tg.disabled = true; basculer(); return; }
        var rm = e.target.closest('li button');
        if (rm) { envoyer({ op: 'retirer', u: rm.dataset.u }); return; }
        if (e.target === pan || e.target.closest('.fp-x')) pan.hidden = true;
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pan) pan.hidden = true; });
      document.body.appendChild(pan);
    }
    rendreListe(); pan.hidden = false; var x = pan.querySelector('.fp-x'); if (x) x.focus();
  }

  function basculer(fin) {
    fermerBulle(true);
    envoyer({ op: 'basculer', f: { u: ICI, t: titrePage(), s: siteDe(ICI) } }, function () { if (fin) fin(); annoncer(estFavori(ICI)); });
  }
  var PFAV = GUIDE + (lg === 'fr' ? '' : lg + '/') + 'favoris.html';
  function lsg(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lss(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* confirmation en bas de l'écran après un ajout ou un retrait */
  var ftT = 0;
  function annoncer(on) {
    var t = document.getElementById('mts-ft');
    if (!t) { t = document.createElement('div'); t.id = 'mts-ft'; t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite'); document.body.appendChild(t); }
    t.innerHTML = on ? '<b aria-hidden="true">★</b> ' + esc(T.ajoutee[li]) + '<a href="#">' + esc(T.voir[li]) + '</a>' : esc(T.retiree[li]);
    var a = t.querySelector('a'); if (a) a.addEventListener('click', function (e) { e.preventDefault(); t.classList.remove('on'); ouvrir(); });
    void t.offsetWidth; t.classList.add('on');
    clearTimeout(ftT); ftT = setTimeout(function () { t.classList.remove('on'); }, 4000);
  }

  /* la page d'accueil du site (/, /en/, index.html…) et le plan du site */
  var ACCUEIL = /^\/((en|de|es|it|pt)\/)?(index\.html)?$/.test(location.pathname);
  var PLAN = /\/plan-du-site\.html$/.test(location.pathname);
  var ici = (location.hostname.split('.')[0] || '').toLowerCase();

  /* bulle d'aide, une seule fois : à partir de la 2e page vue, tant qu'il n'y a aucun favori */
  var bulle = null;
  function fermerBulle(vu) { if (bulle) { bulle.remove(); bulle = null; } if (vu) lss('mts-favc-bulle', '1'); }
  function proposerBulle() {
    if (!btn || ACCUEIL || lsg('mts-favc-bulle') || (liste || []).length) return;
    var v = (parseInt(lsg('mts-favc-vues'), 10) || 0) + 1; lss('mts-favc-vues', String(v));
    if (v < 2) return;
    setTimeout(function () {
      if (bulle || lsg('mts-favc-bulle') || (liste || []).length || !btn.offsetParent) return;
      var r = btn.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      bulle = document.createElement('div'); bulle.className = 'mts-fb'; bulle.setAttribute('role', 'note');
      bulle.innerHTML = '<p>' + esc(T.bulle[li]) + '</p><button type="button">' + esc(T.compris[li]) + '</button><a href="' + PFAV + '">' + esc(T.plus[li]) + '</a>';
      document.body.appendChild(bulle);
      var w = bulle.offsetWidth, x = Math.max(scrollX + 8, Math.min(r.left + scrollX, scrollX + document.documentElement.clientWidth - w - 8));
      bulle.style.left = x + 'px'; bulle.style.top = (r.bottom + scrollY + 10) + 'px';
      bulle.style.setProperty('--fl', Math.max(10, Math.min(w - 24, r.left + scrollX + r.width / 2 - x - 7)) + 'px');
      bulle.querySelector('button').addEventListener('click', function () { fermerBulle(true); });
      lss('mts-favc-bulle', '1');
    }, 1500);
  }

  /* rappel en bas des pages longues */
  var rappel = null;
  function placerRappel() {
    if (rappel || !btn || ACCUEIL) return;
    var main = document.querySelector('main'); if (!main) return;
    if (document.documentElement.scrollHeight < innerHeight * 2.2) return;
    rappel = document.createElement('aside'); rappel.className = 'mts-fr';
    main.appendChild(rappel);
    caler(rappel, true);
    rappel.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (b) { b.disabled = true; basculer(function () { b.disabled = false; }); }
      else if (e.target.closest('a[data-voir]')) { e.preventDefault(); ouvrir(); }
    });
  }
  function rendreRappel(on) {
    if (!rappel) return;
    rappel.innerHTML = on
      ? '<div><b>★ ' + esc(T.gardee[li]) + '</b><small>' + esc(T.note[li]) + '</small></div><a href="#" data-voir>' + esc(T.voirF[li]) + ' →</a>'
      : '<div><b>' + esc(T.servi[li]) + '</b><small>' + esc(T.garder[li]) + '</small></div><button type="button" class="fav-btn mts-favc" aria-pressed="false"><b aria-hidden="true">☆</b><span>' + esc(T.ajouterB[li]) + '</span></button>';
  }

  /* bloc « Mes favoris » en haut de l'accueil et du plan du site */
  var blocA = null;
  function placerAccueil() {
    if (blocA || !(ACCUEIL || PLAN)) return;
    var main = document.querySelector('main'); if (!main) return;
    var hero = main.querySelector('.hero, .theme-head, header');
    blocA = document.createElement('section'); blocA.className = 'mts-fhm'; blocA.setAttribute('aria-label', T.mine[li]);
    if (hero && hero.parentNode) hero.parentNode.insertBefore(blocA, hero.nextSibling); else main.insertBefore(blocA, main.firstChild);
    caler(blocA);
  }
  /* aligne le bloc sur la largeur du contenu qui le suit (les sections ont leur propre largeur maximale selon les sites) */
  function caler(el, avant) {
    try {
      var nx = avant ? 'previousElementSibling' : 'nextElementSibling';
      var ref = el[nx]; while (ref && (ref.offsetParent === null || /^(SCRIPT|STYLE|P)$/.test(ref.tagName))) ref = ref[nx];
      if (!ref) return;
      var cs = getComputedStyle(ref), mw = cs.maxWidth, pl = cs.paddingLeft, pr = cs.paddingRight;
      if (mw === 'none' && ref.firstElementChild) { var c2 = getComputedStyle(ref.firstElementChild); if (c2.maxWidth !== 'none') { mw = c2.maxWidth; pl = c2.paddingLeft; pr = c2.paddingRight; cs = c2; } }
      if (mw === 'none') return;
      var inner = cs.boxSizing === 'border-box' ? 'calc(' + mw + ' - ' + pl + ' - ' + pr + ')' : mw;
      el.style.maxWidth = inner; el.style.width = 'calc(100% - ' + pl + ' - ' + pr + ')'; el.style.marginLeft = el.style.marginRight = 'auto'; el.style.boxSizing = 'border-box';
    } catch (e) {}
  }
  function rendreAccueil() {
    if (!blocA) return;
    var l = liste || [];
    blocA.innerHTML = l.length
      ? '<h2>★ ' + esc(T.mine[li]) + '</h2><ul>' + l.slice(0, 5).map(function (f) {
          var s = f.s || siteDe(f.u);
          return '<li><a href="' + esc(f.u) + '">' + (s && s !== ici ? '<span class="fp-s" style="--c:' + (C[s] || '#44546a') + '">' + esc(N[s] || s) + '</span>' : '') + esc(f.t) + '</a></li>';
        }).join('') + '</ul><a href="' + PFAV + '">' + esc(T.toutVoir[li]) + '</a>'
      : '<h2>☆ ' + esc(T.nouveau[li]) + '</h2><p>' + esc(T.expl[li]) + '</p><p><a href="' + PFAV + '">' + esc(T.mode[li]) + '</a></p>';
  }

  /* « ★ Mes favoris » dans le menu ☰ et dans le pied de page */
  function placerMenus() {
    var m = document.getElementById('mnav');
    if (m && !m.querySelector('.mts-fm')) {
      var a = document.createElement('a'); a.href = PFAV; a.className = 'mts-fm';
      a.innerHTML = '<b class="mts-fh-e" aria-hidden="true">★</b> ' + esc(T.mine[li]);
      a.addEventListener('click', function (e) { e.preventDefault(); ouvrir(); });
      var first = m.querySelector('a'); m.insertBefore(a, first ? first.nextSibling : m.firstChild);
    }
    if (!document.querySelector('footer .fav-open, footer .mts-ff')) {
      var fl = document.querySelector('footer .foot-links');
      if (fl) {
        var f = document.createElement('a'); f.href = PFAV; f.className = 'mts-ff'; f.textContent = '★ ' + T.mine[li];
        f.addEventListener('click', function (e) { e.preventDefault(); ouvrir(); });
        fl.appendChild(document.createTextNode(' · ')); fl.appendChild(f);
      }
    }
  }

  function dessiner() {
    var on = estFavori(ICI);
    if (btn) {
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.innerHTML = '<b aria-hidden="true">' + (on ? '★' : '☆') + '</b>' + (on ? '<span class="fv-long">' + T.on[li] + '</span><span class="fv-short">' + T.add[li] + '</span>' : '<span>' + T.add[li] + '</span>');
      btn.title = on ? T.remT[li] : T.addT[li];
    }
    if (haut) {
      var k = (liste || []).length;
      haut.innerHTML = '<b class="mts-fh-e" aria-hidden="true">★</b><span>' + T.mine[li] + '</span>' + (k ? '<i>' + k + '</i>' : '');
      haut.title = T.mine[li]; haut.setAttribute('aria-label', T.mine[li] + (k ? ' (' + k + ')' : ''));
    }
    rendreListe(); rendreRappel(on); rendreAccueil();
  }

  /* l'ancien « Mes pages » du site (bouton, lien du pied de page, onglet de l'appli) ouvre désormais la liste commune */
  document.addEventListener('click', function (e) {
    if (liste === null) return;
    var c = e.target.closest && e.target.closest('.fav-open, .mts-tabs [data-t="f"]');
    if (!c) return;
    e.preventDefault(); e.stopImmediatePropagation(); ouvrir();
  }, true);

  function pret() {
    css(); migrer(); placerBouton(); placerHaut(); placerAccueil(); placerRappel(); placerMenus(); dessiner(); proposerBulle();
    window.mtsFav = { open: ouvrir };
    /* nav.js place son bouton au chargement complet : le remplacer s'il arrive après */
    function vieux() { Array.prototype.forEach.call(document.querySelectorAll('.fav-open'), function (a) { a.textContent = '★ ' + T.mine[li]; }); }
    vieux();
    window.addEventListener('load', function () { setTimeout(function () { placerBouton(); placerRappel(); placerMenus(); dessiner(); vieux(); }, 0); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ouvrirPont); else ouvrirPont();
})();
