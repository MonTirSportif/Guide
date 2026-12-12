/* Guide MonTirSportif : sélecteur de site dans l'en-tête (menu déroulant), dans la langue de la page. */
(function () {
  var box = document.getElementById('sites-menu') || document.createElement('div');
  var TR = ['pistol', 'prep', 'rifle', 'sq'];  // sites traduits (dossiers en/, de/…)
  var S = [
    ['pistol', 'picto-pistolet-fftir', ['Pistolet', 'Pistol', 'Pistole', 'Pistola', 'Pistola', 'Pistola']],
    ['prep', 'picto-prep', ['Préparation', 'Preparation', 'Vorbereitung', 'Preparación', 'Preparazione', 'Preparação']],
    ['rifle', 'picto-carabine-fftir', ['Carabine', 'Rifle', 'Gewehr', 'Carabina', 'Carabina', 'Carabina']],
    ['edt', 'picto-edt', ['École de tir', 'Shooting school', 'Schießschule', 'Escuela de tiro', 'Scuola di tiro', 'Escola de tiro']],
    ['sq', 'picto-sq', ['SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air']],
    ['tar', 'picto-tar-fftir', ['TAR', 'TAR', 'TAR', 'TAR', 'TAR', 'TAR']],
    ['handi', 'picto-handy', ['Handi', 'Para shooting', 'Para-Schießen', 'Para-tiro', 'Para-tiro', 'Para-tiro']],
    ['juge', 'picto-juge', ['Juge', 'Refereeing', 'Kampfrichter', 'Arbitraje', 'Arbitraggio', 'Arbitragem']],
    ['club', 'picto-club', ['Club', 'Club', 'Verein', 'Club', 'Club', 'Clube']],
    ['iau', 'picto-arbalete', ['Arbalète', 'Crossbow', 'Armbrust', 'Ballesta', 'Balestra', 'Besta']],
    ['prov', 'picto-prov', ['Prov', 'Prov', 'Prov', 'Prov', 'Prov', 'Prov']],
    ['actu', 'picto-actu', ['Actu', 'News', 'News', 'Noticias', 'Notizie', 'Notícias']],
    ['thot', 'picto-thot', ['Thot', 'Thot', 'Thot', 'Thot', 'Thot', 'Thot']]
  ];
  var LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
  var LIB = ['Les sites', 'Sites', 'Websites', 'Sitios', 'Siti', 'Sites'];
  var ICI = ['Le guide (ici)', 'The guide (here)', 'Wegweiser (hier)', 'La guía (aquí)', 'La guida (qui)', 'O guia (aqui)'];
  var FR = ['', ' · en français', ' · auf Französisch', ' · en francés', ' · in francese', ' · em francês'];
  function rendre() {
    var lg = (document.documentElement.lang || 'fr').slice(0, 2), li = Math.max(0, LANGS.indexOf(lg));
    var h = '<details class="sm"><summary>' + LIB[li] + '</summary><div class="sm-l" role="menu">' +
      '<span class="sm-on"><img src="img/coeur.png" alt="">' + ICI[li] + '</span>';
    S.forEach(function (s) {
      var trad = TR.indexOf(s[0]) >= 0;
      var url = 'https://' + s[0] + '.montirsportif.com/' + (li && trad ? lg + '/' : '');
      h += '<a role="menuitem" href="' + url + '"><img src="img/sites/' + s[1] + '.png" alt=""><span>' + s[2][li] +
        (li && !trad ? '<small>' + FR[li].replace(' · ', '') + '</small>' : '') + '</span></a>';
    });
    box.innerHTML = h + '</div></details>';
    var ap = document.querySelector('.ap-lien a');
    if (ap) { ap.textContent = ['À propos du guide', 'About the guide', 'Über den Wegweiser', 'Acerca de la guía', 'Chi siamo: la guida', 'Sobre o guia'][li]; ap.href = 'a-propos.html?lang=' + lg; }
  }
  rendre();
  /* suit le changement de langue fait sur la page */
  new MutationObserver(rendre).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  document.addEventListener('click', function (e) { var d = box.querySelector('details'); if (d && d.open && !box.contains(e.target)) d.open = false; });
  document.addEventListener('keydown', function (e) { var d = box.querySelector('details'); if (e.key === 'Escape' && d) d.open = false; });
})();
