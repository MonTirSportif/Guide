/* Guide MonTirSportif : « Mes inscriptions » dans Mon espace (page française).
   Matchs à venir du tireur connecté, inscrits sur prov.montirsportif.com avec l'e-mail de son compte.
   La fonction insc-compte vérifie la connexion ; rien n'est gardé dans le navigateur.
   La section reste cachée sans compte ou sans inscription. */
(function () {
  'use strict';
  var sec = document.getElementById('inscriptions'); if (!sec) return;
  var URL_F = 'https://jxubyokjdhvrdthnpaze.supabase.co/functions/v1/insc-compte';
  var MATCH = 'https://prov.montirsportif.com/inscription.html?m=';
  var liste = sec.querySelector('.mi-liste'), msg = sec.querySelector('.me-msg'), compte = null, tour = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function jour(s) { return new Date(s + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/(^|\s)1(?=\s)/, '$11er'); }
  function h(x) { return x.replace(':', '\u00a0h\u00a0').replace(/^0/, ''); }
  function dire(txt, ok) { msg.textContent = txt; msg.className = 'me-msg' + (txt ? (ok ? ' ok' : ' ko') : ''); }
  function appel(corps) {
    return compte.sb.auth.getSession().then(function (r) {
      var s = r.data && r.data.session; if (!s) throw new Error('connexion');
      return fetch(URL_F, { method: 'POST', headers: { Authorization: 'Bearer ' + s.access_token, 'Content-Type': 'application/json' }, body: JSON.stringify(corps || {}) });
    }).then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then(function (d) { return d.inscriptions || []; });
  }
  function rendre(l) {
    liste.innerHTML = l.length ? '<ul class="me-fl">' + l.map(function (i) {
      var qui = i.prenom + ' ' + i.nom;
      return '<li class="me-f mi"><div class="me-fi"><a href="' + MATCH + encodeURIComponent(i.match) + '"><b>' + esc(i.titre) + '</b></a><p><b>' + esc(jour(i.jour)) + ', ' + h(i.debut) + (i.fin ? ' – ' + h(i.fin) : '') + '</b></p>' + (i.entree ? '<p>Entrée sur le pas de tir : ' + h(i.entree) + '</p>' : '') + '<p>' +
        esc([i.lieu, i.ville].filter(Boolean).join(', ')) + '</p><p>' + esc(qui) + ' · ' + esc(i.epreuve) + ', ' + esc(i.categorie) + '</p><p>Contact : ' + esc(i.contact) + '</p></div>' +
        '<button type="button" class="me-danger" data-id="' + esc(i.id) + '" data-qui="' + esc(qui) + '" aria-label="Désinscrire ' + esc(qui) + ' du match ' + esc(i.titre) + '">Se désinscrire</button></li>';
    }).join('') + '</ul>' : '<p class="me-vide">Aucun match à venir.</p>';
  }
  function charger() {
    var n = ++tour;
    if (!compte) { sec.hidden = true; liste.innerHTML = ''; dire(''); return; }
    appel().then(function (l) { if (n !== tour) return; rendre(l); sec.hidden = !l.length; })
      .catch(function () { if (n === tour) sec.hidden = true; });
  }
  /* désinscription : un premier appui demande confirmation, le second agit */
  liste.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-id]'); if (!b || !compte) return;
    if (!b.classList.contains('arme')) {
      var nom = b.getAttribute('aria-label');
      b.classList.add('arme'); b.textContent = 'Confirmer'; b.setAttribute('aria-label', 'Confirmer : ' + nom);
      setTimeout(function () { if (b.isConnected && !b.disabled) { b.classList.remove('arme'); b.textContent = 'Se désinscrire'; b.setAttribute('aria-label', nom); } }, 6000);
      return;
    }
    b.disabled = true; var n = ++tour;
    appel({ annuler: b.dataset.id }).then(function (l) { if (n !== tour) return; rendre(l); dire('Désinscription faite pour ' + b.dataset.qui + '. La place est libérée.', true); })
      .catch(function () { if (n !== tour) return; b.disabled = false; dire('La désinscription n’a pas pu se faire. Réessayez, ou contactez l’organisateur.'); });
  });
  function recevoir(c) { var a = compte && compte.user.id, z = c && c.user.id; compte = c || null; if (a !== z) charger(); }
  window.addEventListener('mts-compte', function (e) { recevoir(e.detail); });
  recevoir(window.MTS_COMPTE);
})();
