/* Guide MonTirSportif : sommaire en pastilles (charte des sommaires), même principe que sur les autres sites (js/nav.js).
   S'applique à <nav class="p-somm" data-somm-lecture> : pastilles, section en cours allumée, barre de lecture,
   et sommaire dans une barre collée en haut de l'écran pendant la lecture. Une entrée masquée (hidden) l'est aussi dans la barre.
   Sans JavaScript ou à l'impression, il reste la liste de liens. Style : css/activite.css. */
(function () {
  'use strict';
  var nav = document.querySelector('nav[data-somm-lecture]'); if (!nav) return;
  var L = Array.prototype.map.call(nav.querySelectorAll('li a[href^="#"]'), function (a) {
    return { a: a, li: a.parentNode, el: document.getElementById(a.getAttribute('href').slice(1)) };
  }).filter(function (x) { return x.el; });
  if (L.length < 2) return;
  nav.classList.add('sl');
  var bar = document.createElement('nav'), row = document.createElement('div');
  bar.className = 'sl-bar'; bar.setAttribute('aria-label', 'Sommaire, pendant la lecture'); row.className = 'sl-row';
  L.forEach(function (x) { x.b = x.a.cloneNode(true); row.appendChild(x.b); });
  bar.appendChild(row); bar.insertAdjacentHTML('beforeend', '<div class="sl-prog" aria-hidden="true"><i></i></div>');
  nav.insertAdjacentHTML('beforeend', '<div class="sl-prog" aria-hidden="true"><i></i></div>');
  document.body.appendChild(bar);
  var tete = document.querySelector('header.top'), jauges = document.querySelectorAll('.sl-prog i'), dernier = null, prevu = false;
  function maj() {
    prevu = false;
    var haut = Math.max(0, tete ? tete.getBoundingClientRect().bottom : 0), V = L.filter(function (x) { x.b.hidden = x.li.hidden; return !x.li.hidden && !x.el.hidden; });
    if (!V.length) return;
    bar.style.top = haut + 'px';
    var ligne = haut + bar.offsetHeight + 40, cur = null;
    V.forEach(function (x) { if (x.el.getBoundingClientRect().top <= ligne) cur = x; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = V[V.length - 1];
    bar.classList.toggle('vu', nav.getBoundingClientRect().bottom < haut);
    var d = V[0].el.getBoundingClientRect().top + scrollY - ligne, f = V[V.length - 1].el.getBoundingClientRect().bottom + scrollY - innerHeight;
    var p = f > d ? Math.min(100, Math.max(0, 100 * (scrollY - d) / (f - d))) : 0;
    Array.prototype.forEach.call(jauges, function (i) { i.style.width = p.toFixed(1) + '%'; });
    if (cur === dernier) return; dernier = cur;
    L.forEach(function (x) { [x.a, x.b].forEach(function (a) { if (x === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); });
    if (cur) row.scrollTo({ left: cur.b.offsetLeft - row.clientWidth / 2 + cur.b.offsetWidth / 2, behavior: 'smooth' });
  }
  function bientot() { if (!prevu) { prevu = true; requestAnimationFrame(maj); } }
  addEventListener('scroll', bientot, { passive: true }); addEventListener('resize', bientot);
  if (window.ResizeObserver) new ResizeObserver(bientot).observe(document.querySelector('main') || document.body);   /* chiffres chargés, période changée */
  maj();
})();
