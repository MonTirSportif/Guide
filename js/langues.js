/* Guide MonTirSportif : choix de la langue en menu déroulant avec drapeaux (comme sur les sites).
   Transforme <nav id="langues"> en menu : les scripts des pages gardent la main sur les liens data-l. */
(function () {
  'use strict';
  var nav = document.getElementById('langues');
  if (!nav || nav.closest('.lang-sw')) return;
  var F = {
    fr: '<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="1" height="2" fill="#002654"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#ce1126"/></svg>',
    en: '<svg viewBox="0 0 60 40" preserveAspectRatio="none" aria-hidden="true"><clipPath id="g-gb"><path d="M30,20 h30 v20 z v20 h-30 z h-30 v-20 z v-20 h30 z"/></clipPath><path d="M0,0 v40 h60 v-40 z" fill="#012169"/><path d="M0,0 L60,40 M60,0 L0,40" stroke="#fff" stroke-width="8"/><path d="M0,0 L60,40 M60,0 L0,40" clip-path="url(#g-gb)" stroke="#C8102E" stroke-width="5"/><path d="M30,0 v40 M0,20 h60" stroke="#fff" stroke-width="12"/><path d="M30,0 v40 M0,20 h60" stroke="#C8102E" stroke-width="7"/></svg>',
    de: '<svg viewBox="0 0 5 3" aria-hidden="true"><rect width="5" height="1" fill="#000"/><rect y="1" width="5" height="1" fill="#DD0000"/><rect y="2" width="5" height="1" fill="#FFCE00"/></svg>',
    es: '<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="3" height="2" fill="#AA151B"/><rect y=".5" width="3" height="1" fill="#F1BF00"/></svg>',
    it: '<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="1" height="2" fill="#009246"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#CE2B37"/></svg>',
    pt: '<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="3" height="2" fill="#DA291C"/><rect width="1.2" height="2" fill="#046A38"/><circle cx="1.2" cy="1" r=".38" fill="#FFE900"/><circle cx="1.2" cy="1" r=".24" fill="#DA291C"/><circle cx="1.2" cy="1" r=".15" fill="#fff"/></svg>'
  };
  var NOM = { fr: 'Français', en: 'English', de: 'Deutsch', es: 'Español', it: 'Italiano', pt: 'Português' };
  var LAB = { fr: 'Langue', en: 'Language', de: 'Sprache', es: 'Idioma', it: 'Lingua', pt: 'Idioma' };
  var box = document.createElement('div'); box.className = 'lang-sw';
  var btn = document.createElement('button'); btn.type = 'button'; btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false');
  nav.parentNode.insertBefore(box, nav); box.appendChild(btn); box.appendChild(nav);
  nav.hidden = true;
  Array.prototype.forEach.call(nav.querySelectorAll('a[data-l]'), function (a) {
    var l = a.dataset.l; a.innerHTML = '<span class="lf">' + (F[l] || '') + '</span><span>' + NOM[l] + '</span>';
  });
  function langue() { var l = (document.documentElement.lang || 'fr').slice(0, 2); return F[l] ? l : 'fr'; }
  function maj() {
    var l = langue();
    btn.innerHTML = '<span class="lf">' + F[l] + '</span><span class="lc">' + l.toUpperCase() + '</span><span aria-hidden="true">▾</span>';
    btn.setAttribute('aria-label', LAB[l] + ' : ' + NOM[l]); btn.title = LAB[l];
    Array.prototype.forEach.call(nav.querySelectorAll('a[data-l]'), function (a) { if (a.dataset.l === l) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  function ouvrir(o) { nav.hidden = !o; btn.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  btn.addEventListener('click', function (e) { e.stopPropagation(); ouvrir(nav.hidden); if (!nav.hidden) { var f = nav.querySelector('a:not([aria-current])'); if (f) f.focus(); } });
  nav.addEventListener('click', function () { setTimeout(function () { ouvrir(false); maj(); btn.focus(); }, 0); });
  document.addEventListener('click', function (e) { if (!box.contains(e.target)) ouvrir(false); });
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { ouvrir(false); btn.focus(); } });
  new MutationObserver(maj).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  maj();
})();
