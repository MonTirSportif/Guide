/* Page « Performance des sites » : lit data/lighthouse.json (refait chaque nuit par outils/lighthouse.py). */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function classe(n) { return n == null ? 'cf-nc' : n >= 90 ? 'cf-ok' : n >= 50 ? 'cf-moy' : 'cf-bas'; }
  var CAT = [['performance', 'Performance'], ['accessibility', 'Accessibilité'], ['best-practices', 'Bonnes pratiques'], ['seo', 'Référencement']];
  function sec(ms) { return ms == null ? '–' : (ms / 1000).toFixed(1).replace('.', ',') + ' s'; }
  function ms(v) { return v == null ? '–' : Math.round(v) + ' ms'; }
  function ko(v) { return v == null ? '–' : v >= 1024 ? (v / 1024).toFixed(1).replace('.', ',') + ' Mo' : v + ' Ko'; }
  window.mtsQuand = function (iso) {
    var d = new Date(iso);
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }) +
      ' à ' + d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
  };

  fetch('data/lighthouse.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
    var ok = d.sites.filter(function (s) { return !s.erreur; });
    var moy = {};
    CAT.forEach(function (c) { moy[c[0]] = Math.round(ok.reduce(function (a, s) { return a + s.notes[c[0]]; }, 0) / ok.length); });
    var lent = ok.slice().sort(function (a, b) { return a.notes.performance - b.notes.performance; })[0];
    var rapide = ok.slice().sort(function (a, b) { return b.notes.performance - a.notes.performance; })[0];
    $('pf-resume').textContent = 'Sur mobile, la note moyenne de performance des pages d’accueil est de ' + moy.performance + ' sur 100. ' +
      'Le plus rapide est ' + rapide.nom + ' (' + rapide.notes.performance + '), le plus lent ' + lent.nom + ' (' + lent.notes.performance + ').';
    var t = $('pf-tuiles'); t.replaceChildren();
    CAT.forEach(function (c) {
      var x = el('div', 'cf-tuile'); x.appendChild(el('span', 'cf-k', c[1] + ' (moyenne)'));
      var v = el('span', 'cf-v'); v.appendChild(el('span', 'pf-pastille ' + classe(moy[c[0]]))); v.appendChild(document.createTextNode(moy[c[0]]));
      x.appendChild(v); t.appendChild(x);
    });
    $('pf-maj').textContent = 'Dernier passage le ' + mtsQuand(d.genere) + ' · ' + d.appareil + ' · médiane de ' + d.passages + ' mesures par site.';

    /* Notes et mesures par site */
    var tb = $('pf-sites'); tb.replaceChildren();
    d.sites.slice().sort(function (a, b) { return (a.notes ? a.notes.performance : -1) - (b.notes ? b.notes.performance : -1); }).forEach(function (s) {
      var tr = el('tr'), h = el('th'); h.scope = 'row';
      var a = el('a', null, s.nom); a.href = s.url; h.appendChild(a); tr.appendChild(h);
      if (s.erreur) { var td = el('td', null, s.erreur); td.colSpan = 9; tr.appendChild(td); tb.appendChild(tr); return; }
      CAT.forEach(function (c) { tr.appendChild(el('td', 'cf-case ' + classe(s.notes[c[0]]), String(s.notes[c[0]]))); });
      var m = s.metriques;
      [sec(m.fcp), sec(m.lcp), ms(m.tbt), m.cls == null ? '–' : String(m.cls).replace('.', ','), ko(m.poids)].forEach(function (v) { tr.appendChild(el('td', 'pf-num', v)); });
      tb.appendChild(tr);
    });

    /* Pistes les plus rentables, toutes pages confondues */
    var pistes = {};
    ok.forEach(function (s) { (s.pistes || []).forEach(function (p) {
      var x = pistes[p.id] || (pistes[p.id] = { titre: p.titre, sites: [], ms: 0, ko: 0 });
      x.sites.push(s.nom); x.ms += p.gain_ms; x.ko += p.gain_ko;
    }); });
    var lp = Object.keys(pistes).map(function (k) { return pistes[k]; }).sort(function (a, b) { return b.ms - a.ms; });
    var bp = $('pf-pistes'); bp.replaceChildren();
    if (!lp.length) bp.appendChild(el('tr', null)).appendChild(el('td', null, 'Aucune piste de plus de 0,1 s.'));
    lp.slice(0, 10).forEach(function (p) {
      var tr = el('tr'); tr.appendChild(el('td', null, p.titre)); tr.appendChild(el('td', 'pf-num', String(p.sites.length)));
      tr.appendChild(el('td', 'pf-num', sec(p.ms))); tr.appendChild(el('td', 'pf-num', p.ko ? ko(p.ko) : '–'));
      tr.title = p.sites.join(', '); bp.appendChild(tr);
    });

    /* Points non réussis les plus fréquents */
    var ech = {};
    ok.forEach(function (s) { (s.echecs || []).forEach(function (e) {
      var x = ech[e.id] || (ech[e.id] = { titre: e.titre, cat: e.categorie, sites: [] }); x.sites.push(s.nom);
    }); });
    var le = Object.keys(ech).map(function (k) { return ech[k]; }).sort(function (a, b) { return b.sites.length - a.sites.length; });
    var nomCat = {}; CAT.forEach(function (c) { nomCat[c[0]] = c[1]; });
    var be = $('pf-echecs'); be.replaceChildren();
    le.slice(0, 15).forEach(function (e) {
      var tr = el('tr'); tr.appendChild(el('td', null, e.titre)); tr.appendChild(el('td', null, nomCat[e.cat]));
      tr.appendChild(el('td', 'pf-num', String(e.sites.length))); tr.title = e.sites.join(', '); be.appendChild(tr);
    });
  }).catch(function () {
    $('pf-resume').textContent = 'Les mesures ne sont pas disponibles pour le moment.';
  });
})();
