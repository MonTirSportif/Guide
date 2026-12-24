/* Fil d'Ariane du guide : MonTirSportif › Le guide › (Les dossiers ›) page.
   Suit la langue de la page (choisie par le guide) et le titre de la page, qui est traduit après chargement. */
(function () {
  var T = {
    fr: { guide: 'Le guide', accueil: 'Accueil', dossiers: 'Les dossiers', aria: 'Fil d’Ariane' },
    en: { guide: 'The guide', accueil: 'Home', dossiers: 'Topic files', aria: 'Breadcrumb' },
    de: { guide: 'Wegweiser', accueil: 'Start', dossiers: 'Themenmappen', aria: 'Brotkrumennavigation' },
    es: { guide: 'La guía', accueil: 'Inicio', dossiers: 'Los dosieres', aria: 'Ruta de navegación' },
    it: { guide: 'La guida', accueil: 'Home', dossiers: 'I dossier', aria: 'Percorso di navigazione' },
    pt: { guide: 'O guia', accueil: 'Início', dossiers: 'Os dossiês', aria: 'Trilho de navegação' }
  };
  var hero = document.querySelector('main .hero');
  var h1 = document.querySelector('main h1');
  if (!hero || !h1) return;
  var dossier = document.body.getAttribute('data-dossier');
  var accueil = !dossier && /(^|\/)(index\.html)?$/.test(location.pathname);
  var nav = document.createElement('nav');
  nav.className = 'fil';
  hero.insertBefore(nav, hero.firstChild);
  var ld = document.createElement('script');
  ld.type = 'application/ld+json';
  document.head.appendChild(ld);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function langue() { var l = (document.documentElement.lang || 'fr').slice(0, 2); return T[l] ? l : 'fr'; }
  var dernier = '';
  function construire() {
    var l = langue(), t = T[l], q = '?lang=' + l, base = 'https://guide.montirsportif.com/';
    var titre = (h1.textContent || '').trim();
    /* comme sur les autres sites : [sélecteur de site] › Accueil › … */
    var items = [];
    if (accueil) items.push([t.accueil, '']);
    else {
      items.push([t.accueil, './' + q]);
      if (dossier) items.push([t.dossiers, './' + q + '#t-dossiers']);
      var par = document.body.getAttribute('data-parent');  /* sous-page : sa page mère */
      if (par) items.push([document.body.getAttribute('data-parent-titre') || par, par]);
      items.push([titre, '']);
    }
    var cle = l + '|' + titre;
    if (cle === dernier) return;
    dernier = cle;
    nav.setAttribute('aria-label', t.aria);
    nav.innerHTML = '<ol>' + items.map(function (it, i) {
      var last = i === items.length - 1;
      return '<li>' + (last || !it[1] ? '<span aria-current="page">' + esc(it[0]) + '</span>' : '<a href="' + esc(it[1]) + '">' + esc(it[0]) + '</a>') + '</li>';
    }).join('') + '</ol>';
    if (window.MTS_SITE_DD) { var sw = document.createElement('li'); sw.className = 'fil-site'; sw.appendChild(window.MTS_SITE_DD); nav.firstChild.insertBefore(sw, nav.firstChild.firstChild); }
    ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(function (it, i) {
      var u = it[1] ? (it[1].indexOf('http') === 0 ? it[1] : base + it[1].replace(/^\.\//, '')) : location.href.split('#')[0];
      return { '@type': 'ListItem', position: i + 1, name: i ? it[0] : t.guide, item: u };
    }) });
  }
  construire();
  /* la langue et le titre changent après le chargement des données */
  new MutationObserver(construire).observe(h1, { childList: true, characterData: true, subtree: true });
  new MutationObserver(construire).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
