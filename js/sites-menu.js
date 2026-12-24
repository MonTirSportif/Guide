/* Guide MonTirSportif : sélecteur de site (menu déroulant) au début du fil d'Ariane, comme sur les autres sites, dans la langue de la page. */
(function () {
  var TR = ['pistol', 'prep', 'rifle', 'sq', 'iau', 'secu', 'mlaic'];  // sites traduits (dossiers en/, de/…)
  var S = [
    ['pistol', 'picto-pistolet-fftir', ['Pistolet', 'Pistol', 'Pistole', 'Pistola', 'Pistola', 'Pistola']],
    ['prep', 'picto-prep', ['Préparation', 'Preparation', 'Vorbereitung', 'Preparación', 'Preparazione', 'Preparação']],
    ['rifle', 'picto-carabine-fftir', ['Carabine', 'Rifle', 'Gewehr', 'Carabina', 'Carabina', 'Carabina']],
    ['edt', 'picto-edt', ['École de tir', 'Shooting school', 'Schießschule', 'Escuela de tiro', 'Scuola di tiro', 'Escola de tiro']],
    ['sq', 'picto-sq', ['SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air']],
    ['tar', 'picto-tar-fftir', ['TAR', 'TAR', 'TAR', 'TAR', 'TAR', 'TAR']],
    ['handi', 'picto-handy', ['Handi', 'Para shooting', 'Para-Schießen', 'Para-tiro', 'Para-tiro', 'Para-tiro']],
    ['juge', 'picto-juge', ['Juge', 'Refereeing', 'Kampfrichter', 'Arbitraje', 'Arbitraggio', 'Arbitragem']],
    ['qcm', 'picto-qcm', ['QCM', 'MCQ', 'Quiz', 'Test', 'Quiz', 'Quiz']],
    ['secu', 'picto-secu', ['Sécurité', 'Safety', 'Sicherheit', 'Seguridad', 'Sicurezza', 'Segurança']],
    ['club', 'picto-club', ['Club', 'Club', 'Verein', 'Club', 'Club', 'Clube']],
    ['iau', 'picto-arbalete', ['Arbalète', 'Crossbow', 'Armbrust', 'Ballesta', 'Balestra', 'Besta']],
    ['mlaic', 'picto-mlaic', ['Armes anciennes', 'Muzzle-loading', 'Vorderlader', 'Avancarga', 'Avancarica', 'Antecarga']],
    ['prov', 'picto-prov', ['Prov', 'Prov', 'Prov', 'Prov', 'Prov', 'Prov']],
    ['actu', 'picto-actu', ['Actu', 'News', 'News', 'Noticias', 'Notizie', 'Notícias']],
    ['thot', 'picto-thot', ['Thot', 'Thot', 'Thot', 'Thot', 'Thot', 'Thot']]
  ];
  var LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
  var NOM = ['Le guide', 'The guide', 'Wegweiser', 'La guía', 'La guida', 'O guia'];
  var CHG = ['Changer de site MonTirSportif', 'Change MonTirSportif site', 'MonTirSportif-Website wechseln', 'Cambiar de sitio MonTirSportif', 'Cambia sito MonTirSportif', 'Mudar de site MonTirSportif'];
  var DESC = ['Toutes les pages, au même endroit', 'Every page in one place', 'Alle Seiten an einem Ort', 'Todas las páginas en un solo lugar', 'Tutte le pagine in un unico posto', 'Todas as páginas num só lugar'];
  var FR = ['', 'In French only', 'Nur auf Französisch', 'Solo en francés', 'Solo in francese', 'Só em francês'];
  /* Comme sur les autres sites : une pastille « ♥ Le guide ▾ » au début du fil d'Ariane (js/fil.js la place). */
  var vieux = document.getElementById('sites-menu'); if (vieux) vieux.remove();
  var box = document.createElement('span'); box.className = 'site-dd';
  window.MTS_SITE_DD = box;
  function rendre() {
    var lg = (document.documentElement.lang || 'fr').slice(0, 2), li = Math.max(0, LANGS.indexOf(lg));
    var h = '<button type="button" aria-haspopup="true" aria-expanded="false" aria-controls="site-dd-list" title="' + CHG[li] + '">' +
      '<img class="sw-ico" src="img/coeur.png" alt="">' + NOM[li] + '<span class="caret" aria-hidden="true">▾</span></button>' +
      '<ul id="site-dd-list" hidden><li><span class="cur" aria-current="true"><img class="sw-ico" src="img/coeur.png" alt=""><span>' + NOM[li] + '<small>' + DESC[li] + '</small></span><span class="ok" aria-hidden="true">✓</span></span></li>';
    /* hors français : les sites traduits d'abord, puis, sous un intertitre, ceux en français seulement */
    var liste = li ? S.filter(function (s) { return TR.indexOf(s[0]) >= 0; }).concat(S.filter(function (s) { return TR.indexOf(s[0]) < 0; })) : S, sep = false;
    liste.forEach(function (s) {
      var trad = TR.indexOf(s[0]) >= 0;
      if (li && !trad && !sep) { sep = true; h += '<li class="sep">' + FR[li] + '</li>'; }
      var url = 'https://' + s[0] + '.montirsportif.com/' + (li && trad ? lg + '/' : '');
      h += '<li><a href="' + url + '"><img class="sw-ico" src="img/sites/' + s[1] + '.png" alt=""><span>' + s[2][li] + '</span></a></li>';
    });
    box.innerHTML = h + '</ul>';
    var ap = document.querySelector('.ap-lien a');
    if (ap) { ap.textContent = ['À propos du guide', 'About the guide', 'Über den Wegweiser', 'Acerca de la guía', 'Chi siamo: la guida', 'Sobre o guia'][li]; ap.href = 'a-propos.html?lang=' + lg; }
  }
  function ouvrir(v, focus) {
    var b = box.querySelector('button'), ul = box.querySelector('ul'); if (!b) return;
    ul.hidden = !v; b.setAttribute('aria-expanded', v ? 'true' : 'false');
    if (v && focus) { var f = ul.querySelector('a'); if (f) f.focus(); }
  }
  rendre();
  /* suit le changement de langue fait sur la page */
  new MutationObserver(rendre).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  box.addEventListener('click', function (e) { if (e.target.closest('button')) { e.stopPropagation(); ouvrir(box.querySelector('ul').hidden, false); } });
  box.addEventListener('keydown', function (e) {
    var ul = box.querySelector('ul'), l = Array.prototype.slice.call(ul.querySelectorAll('a')), i = l.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); if (ul.hidden) ouvrir(true, true); else (l[i + 1] || l[0]).focus(); }
    else if (e.key === 'ArrowUp' && !ul.hidden) { e.preventDefault(); (l[i - 1] || l[l.length - 1]).focus(); }
    else if (e.key === 'Escape') { ouvrir(false); box.querySelector('button').focus(); }
  });
  document.addEventListener('click', function (e) { if (!box.contains(e.target)) ouvrir(false); });
})();
