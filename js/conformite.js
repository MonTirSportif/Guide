/* Page « Conformité des sites aux chartes » : lit data/conformite.json (refait chaque nuit par outils/conformite.py). */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function classe(s) { return s == null ? 'cf-nc' : s === 100 ? 'cf-ok' : s >= 50 ? 'cf-moy' : 'cf-bas'; }
  function dateFr(iso) {
    var m = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    var p = iso.split('-'); return Number(p[2]) + ' ' + m[Number(p[1]) - 1] + ' ' + p[0];
  }
  function nb(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function barres(box, lignes) {
    box.replaceChildren();
    lignes.forEach(function (l) {
      var r = el('div', 'cf-barre');
      r.appendChild(el('span', 'cf-nom', l.nom));
      var piste = el('span', 'cf-piste');
      var b = el('span', 'cf-plein ' + classe(l.score)); b.style.width = Math.max(1, l.score) + '%';
      piste.appendChild(b); r.appendChild(piste);
      r.appendChild(el('span', 'cf-val', l.score + ' %'));
      if (l.titre) r.title = l.titre;
      box.appendChild(r);
    });
  }

  fetch('data/conformite.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
    var regles = d.regles, sites = d.sites;
    var lib = {}; regles.forEach(function (r) { lib[r.id] = r; });
    var pages = 0, defauts = 0;
    sites.forEach(function (s) { pages += s.pages; defauts += s.defauts.length; });
    var moy = Math.round(sites.reduce(function (a, s) { return a + s.score; }, 0) / sites.length);
    var parRegle = regles.map(function (r) {
      var v = sites.map(function (s) { return s.regles[r.id] && s.regles[r.id].score; }).filter(function (x) { return x != null; });
      return { id: r.id, nom: r.libelle, famille: r.famille, score: Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length), min: Math.min.apply(null, v),
               enDefaut: v.filter(function (x) { return x < 100; }).length };
    }).sort(function (a, b) { return a.score - b.score; });
    var meilleur = sites.slice().sort(function (a, b) { return b.score - a.score; })[0];
    var partout = parRegle.filter(function (r) { return r.min === 100; }).length;

    $('cf-resume').textContent = 'Score moyen des ' + sites.length + ' sites : ' + moy + ' %. Le plus avancé est ' + meilleur.nom + ' (' + meilleur.score + ' %) ; la règle la moins respectée est « ' + parRegle[0].nom + ' ».';
    var t = $('cf-tuiles'); t.replaceChildren();
    [['Score moyen', moy + ' %'], ['Pages contrôlées', nb(pages)], ['Défauts relevés', nb(defauts)], ['Règles respectées partout', partout + ' sur ' + regles.length]].forEach(function (x) {
      var c = el('div', 'cf-tuile'); c.appendChild(el('span', 'cf-k', x[0])); c.appendChild(el('span', 'cf-v', x[1])); t.appendChild(c);
    });
    var quand = d.genere ? new Date(d.genere).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }) + ' à ' +
      new Date(d.genere).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' }) : dateFr(d.date);
    $('cf-maj').textContent = 'Mis à jour le ' + dateFr(d.date) + ' · dernier passage du contrôle le ' + quand + '. Il repasse chaque nuit.';

    /* Carte des écarts : un tableau, lisible au lecteur d'écran, avec le score écrit dans chaque case */
    var tab = el('table', 'cf-carte'), th = el('thead'), tr = el('tr');
    tr.appendChild(el('th', 'cf-coin', 'Site'));
    regles.forEach(function (r) { var h = el('th', 'cf-col'); h.scope = 'col'; h.appendChild(el('span', null, r.libelle.replace(/\s*\(.*?\)/g, '').replace(/’/g, "'"))); h.title = r.famille + ' · ' + r.libelle; tr.appendChild(h); });
    th.appendChild(tr); tab.appendChild(th);
    var tb = el('tbody');
    sites.forEach(function (s) {
      var ligne = el('tr'), h = el('th', 'cf-site', s.nom); h.scope = 'row'; ligne.appendChild(h);
      regles.forEach(function (r) {
        var v = s.regles[r.id] ? s.regles[r.id].score : null;
        var td = el('td', 'cf-case ' + classe(v), v == null ? '–' : (r.portee === 'site' ? (v === 100 ? 'oui' : 'non') : String(v)));
        td.title = s.nom + ' · ' + r.libelle + ' : ' + (v == null ? 'non concerné' : r.portee === 'site' ? (v === 100 ? 'respecté' : 'non respecté') : v + ' % des pages (' + s.regles[r.id].conformes + ' sur ' + s.regles[r.id].concernees + ')');
        ligne.appendChild(td);
      });
      tb.appendChild(ligne);
    });
    tab.appendChild(tb); $('cf-heat').replaceChildren(tab);

    barres($('cf-sites'), sites.slice().sort(function (a, b) { return b.score - a.score; }).map(function (s) {
      return { nom: s.nom, score: s.score, titre: s.pages + ' pages, ' + s.defauts.length + ' défauts' };
    }));
    barres($('cf-regles'), parRegle.map(function (r) {
      return { nom: r.nom, score: r.score, titre: r.famille + ' · ' + r.enDefaut + ' site(s) en défaut' };
    }));

    /* Liste des défauts, filtrable */
    var tous = [];
    sites.forEach(function (s) { s.defauts.forEach(function (x) { tous.push({ site: s.id, nom: s.nom, page: x.page, regle: x.regle, detail: x.detail }); }); });
    var fs = $('cf-f-site'), fr = $('cf-f-regle');
    sites.forEach(function (s) { fs.appendChild(new Option(s.nom, s.id)); });
    regles.slice().sort(function (a, b) { return (a.famille + a.libelle).localeCompare(b.famille + b.libelle); })
      .forEach(function (r) { fr.appendChild(new Option(r.famille + ' · ' + r.libelle, r.id)); });
    var MAX = 300;
    function liste() {
      var l = tous.filter(function (x) { return (!fs.value || x.site === fs.value) && (!fr.value || x.regle === fr.value); });
      var body = $('cf-defauts'); body.replaceChildren();
      l.slice(0, MAX).forEach(function (x) {
        var row = el('tr');
        row.appendChild(el('td', null, x.nom));
        var c = el('td');
        if (x.page.charAt(0) !== '(') {
          var a = el('a', null, x.page); a.href = 'https://' + (x.site === 'guide' ? 'guide' : x.site) + '.montirsportif.com/' + x.page; c.appendChild(a);
        } else c.textContent = 'tout le site';
        row.appendChild(c);
        row.appendChild(el('td', null, lib[x.regle] ? lib[x.regle].libelle : x.regle));
        row.appendChild(el('td', 'cf-det', x.detail || ''));
        body.appendChild(row);
      });
      $('cf-compte').textContent = l.length === 0 ? 'Aucun défaut pour ce choix.' : l.length > MAX ? nb(l.length) + ' défauts : les ' + MAX + ' premiers sont affichés. Choisissez un site ou une règle pour affiner.' : nb(l.length) + ' défaut(s).';
    }
    fs.addEventListener('change', liste); fr.addEventListener('change', liste); liste();
  }).catch(function () {
    $('cf-resume').textContent = 'Les résultats du contrôle ne sont pas disponibles pour le moment.';
  });
})();
