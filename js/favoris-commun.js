/* MonTirSportif – favoris communs à TOUS les sites (chargé par https://pistol.montirsportif.com/js/footer-commun.js).
   Une seule liste pour tous les sites et le guide : elle vit dans le stockage du guide, lu par un cadre invisible
   (https://guide.montirsportif.com/fav-pont.html). Sur chaque page :
   - le bouton « ☆ Favori » en haut de la page (à la place de l'ancien « ☆ Mes pages » de nav.js) ;
   - le bouton « ★ Mes favoris » dans l'en-tête, qui ouvre la liste (et la barre d'onglets de l'appli) ;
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
    gerer: ['Gérer mes favoris : trier, renommer, les retrouver sur tous mes appareils →', 'Manage my favourites: sort, rename, get them on all my devices →', 'Favoriten verwalten: sortieren, umbenennen, auf allen Geräten nutzen →', 'Gestionar mis favoritos: ordenar, renombrar, tenerlos en todos mis dispositivos →', 'Gestisci i preferiti: ordina, rinomina, ritrovali su tutti i dispositivi →', 'Gerir os favoritos: ordenar, mudar o nome, tê-los em todos os dispositivos →']
  };
  var N = { pistol: 'Pistolet', prep: 'Préparation', rifle: 'Carabine', edt: 'École de tir', sq: 'SQ Air', tar: 'TAR', handi: 'Handi', juge: 'Juge', club: 'Club', iau: 'Arbalète', prov: 'Prov', actu: 'Actu', thot: 'Thot', guide: 'Guide', www: 'MonTirSportif' };
  var C = { pistol: '#e0601f', prep: '#7656d6', rifle: '#12938a', edt: '#e5473d', sq: '#0e7c86', tar: '#1d3f8f', handi: '#3d8f2a', juge: '#a61e4d', club: '#c4302b', iau: '#8a4b16', prov: '#7a4fa8', actu: '#8a5f00', thot: '#44546a', guide: '#e0601f', www: '#c4302b' };
  var SKIP = /\/(plan-du-site|c-est-nouveau|navigation|mentions-legales|confidentialite|installer-appli|offline|404)\.html$/;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(u) { try { var x = new URL(u, location.href); x.pathname = x.pathname.replace(/\/index\.html$/, '/'); x.search = ''; x.hash = ''; return x.href; } catch (e) { return ''; } }
  function siteDe(u) { try { var h = new URL(u).hostname; return /\.montirsportif\.(com|fr)$/.test(h) ? h.split('.')[0] : ''; } catch (e) { return ''; } }

  /* la page courante */
  var can = document.querySelector('link[rel="canonical"]');
  var ICI = norm(can && can.href && new URL(can.href).hostname === location.hostname ? can.href : location.href);
  function titrePage() {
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
      '#mts-fav-pan .fp-n{color:var(--mut,#5a6676);font-size:.92rem;margin:.6rem 0 0}#mts-fav-pan .fp-g{display:block;margin-top:.7rem;font-weight:600;color:var(--acc,#e0601f)}' +
      '.fav-btn .fv-short{display:none}@media(max-width:860px){.fav-btn .fv-long{display:none}.fav-btn .fv-short{display:inline}}' +
      '@media print{.fav-btn.mts-favc,.mts-fh,#mts-fav-pan{display:none!important}}';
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
        envoyer({ op: 'basculer', f: { u: ICI, t: titrePage(), s: siteDe(ICI) } }, function () { btn.disabled = false; });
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
  }
  function ouvrir() {
    css();
    if (!pan) {
      pan = document.createElement('div'); pan.id = 'mts-fav-pan'; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-modal', 'true'); pan.setAttribute('aria-label', T.mine[li]);
      pan.innerHTML = '<div class="fp"><button type="button" class="fp-x" aria-label="' + T.fermer[li] + '">×</button><h2>★ ' + T.mine[li] + '</h2><ul></ul><p class="fp-n"></p>' +
        '<a class="fp-g" href="' + GUIDE + (lg === 'fr' ? '' : lg + '/') + 'mon-espace.html">' + T.gerer[li] + '</a></div>';
      pan.addEventListener('click', function (e) {
        var rm = e.target.closest('li button');
        if (rm) { envoyer({ op: 'retirer', u: rm.dataset.u }); return; }
        if (e.target === pan || e.target.closest('.fp-x')) pan.hidden = true;
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pan) pan.hidden = true; });
      document.body.appendChild(pan);
    }
    rendreListe(); pan.hidden = false; var x = pan.querySelector('.fp-x'); if (x) x.focus();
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
    rendreListe();
  }

  /* l'ancien « Mes pages » du site (bouton, lien du pied de page, onglet de l'appli) ouvre désormais la liste commune */
  document.addEventListener('click', function (e) {
    if (liste === null) return;
    var c = e.target.closest && e.target.closest('.fav-open, .mts-tabs [data-t="f"]');
    if (!c) return;
    e.preventDefault(); e.stopImmediatePropagation(); ouvrir();
  }, true);

  function pret() {
    css(); migrer(); placerBouton(); placerHaut(); dessiner();
    window.mtsFav = { open: ouvrir };
    /* nav.js place son bouton au chargement complet : le remplacer s'il arrive après */
    function vieux() { Array.prototype.forEach.call(document.querySelectorAll('.fav-open'), function (a) { a.textContent = '★ ' + T.mine[li]; }); }
    vieux();
    window.addEventListener('load', function () { setTimeout(function () { placerBouton(); dessiner(); vieux(); }, 0); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ouvrirPont); else ouvrirPont();
})();
