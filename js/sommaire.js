/* Guide MonTirSportif : sommaire automatique (charte des sommaires).
   Remplit <nav class="p-somm" data-somm-auto> avec les intertitres H2 de la page, dans l'ordre, avec leur libellé exact.
   Le lien vise l'identifiant de la section (ou du H2). Les sections masquées sont sautées.
   La liste se met à jour quand la page change de langue ou affiche une section (nouveautés, compte). */
(function () {
  'use strict';
  var nav = document.querySelector('nav[data-somm-auto]'); if (!nav) return;
  var T = { fr: 'Sommaire', en: 'Contents', de: 'Inhalt', es: 'Índice', it: 'Sommario', pt: 'Índice' };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function cible(h) { var s = h.closest('section'); return (s && s.id) || h.id || ''; }
  var dernier = '';
  /* pages de langue (/en/…) : elles ont <base href="/">, un lien « #ancre » seul repartirait vers la page française */
  var ici = document.querySelector('base[href]') ? location.pathname : '';
  function dessiner() {
    var l = (document.documentElement.lang || 'fr').slice(0, 2), titre = T[l] || T.fr;
    var hs = Array.prototype.filter.call(document.querySelectorAll('main h2'), function (h) {
      var s = h.closest('section');
      return !h.closest('nav') && !(s && s.hidden) && h.textContent.trim() && cible(h);
    });
    var items = hs.map(function (h) { var c = h.cloneNode(true); Array.prototype.forEach.call(c.querySelectorAll('small'), function (x) { x.remove(); }); return [cible(h), c.textContent.replace(/\s+/g, ' ').trim()]; });
    var cle = titre + '|' + JSON.stringify(items);
    if (cle === dernier) return; dernier = cle;
    /* sommaire déjà écrit dans la page (accueil, outils/accueil.js) : on n'y touche pas s'il est le même */
    var k = String(cle.length) + '-' + cle.split('').reduce(function (x, c) { return ((x << 5) + x + c.charCodeAt(0)) | 0; }, 5381);
    if (nav.getAttribute('data-k') === k && !nav.hidden === (items.length >= 4)) return;
    nav.setAttribute('data-k', k);
    nav.hidden = items.length < 4;
    nav.setAttribute('aria-label', titre);
    nav.classList.toggle('p-somm-1', items.length <= 8);
    nav.innerHTML = '<p class="somm-t">' + esc(titre) + '</p><ol>' + items.map(function (x) { return '<li><a href="' + esc(ici) + '#' + esc(x[0]) + '">' + esc(x[1]) + '</a></li>'; }).join('') + '</ol>';
  }
  var attente = 0;
  function bientot() { clearTimeout(attente); attente = setTimeout(dessiner, 80); }
  function demarrer() {
    dessiner();
    if (window.MutationObserver) {
      new MutationObserver(function (m) { for (var i = 0; i < m.length; i++) if (!nav.contains(m[i].target)) { bientot(); return; } })
        .observe(document.querySelector('main') || document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden'] });
      new MutationObserver(bientot).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();
