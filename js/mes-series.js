/* Guide MonTirSportif : « Mes séries » dans Mon espace (mon-espace.html).
   Les séries et tireurs suivis gardés avec ☆ dans le plan de tir du CdF 10/18 m (actu.montirsportif.com)
   arrivent ici par le pont des données (js/donnees-pont.js) : stockage du guide « mts-donnees » et,
   connecté, table « donnees_membre » du compte. On peut les voir, les ouvrir et les retirer ;
   la page du plan de tir reprend la version la plus récente à sa prochaine ouverture.
   Le compte (client Supabase et membre) vient de js/mon-espace.js (événement « mts-compte »). */
(function () {
  'use strict';
  var box = document.getElementById('series'); if (!box) return;
  var LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
  var KEY = 'mts-donnees', TABLE = 'donnees_membre', CLE = 'actu:pdt-cdf10-2027';
  var PAGE = 'https://actu.montirsportif.com/49e-cdf-10-18m-chalons.html';
  var DATA = 'https://actu.montirsportif.com/js/pdt-cdf10-2027.js';
  var T = {
    fr: { t: 'Mes séries', s: 'Les séries et les tireurs suivis que vous gardez avec ☆ dans le plan de tir du 49e Championnat de France 10/18 m (Châlons-en-Champagne, février 2027).', vide: 'Aucune série pour l’instant. Touchez ☆ dans le plan de tir pour garder vos séries ici.', ouvrir: 'Ouvrir le plan de tir →', tir: 'Tireurs suivis', ser: 'Séries', suppr: 'Retirer', tout: 'Tout retirer', tout_c: 'Confirmer : tout retirer ?', n1: ' série', n: ' séries', s_ok: 'Enregistrées dans votre compte : vous les retrouvez sur tous vos appareils.', s_loc: 'Enregistrées dans ce navigateur. Connectez-vous ci-dessus pour les retrouver sur tous vos appareils.', s_off: 'Enregistrées dans ce navigateur : l’enregistrement dans le compte n’est pas disponible pour le moment.', inconnue: 'Série du plan de tir', poste: 'poste ' },
    en: { t: 'My series', s: 'The series and followed shooters you keep with ☆ in the firing schedule of the 49th French 10/18 m Championships (Châlons-en-Champagne, February 2027).', vide: 'No series yet. Tap ☆ in the firing schedule to keep your series here.', ouvrir: 'Open the firing schedule →', tir: 'Followed shooters', ser: 'Series', suppr: 'Remove', tout: 'Remove all', tout_c: 'Confirm: remove all?', n1: ' series', n: ' series', s_ok: 'Saved in your account: you will find them on all your devices.', s_loc: 'Saved in this browser. Sign in above to get them on all your devices.', s_off: 'Saved in this browser: saving to your account is not available right now.', inconnue: 'Firing schedule series', poste: 'firing point ' },
    de: { t: 'Meine Serien', s: 'Die Serien und verfolgten Schützen, die Sie mit ☆ im Schießplan der 49. Französischen Meisterschaft 10/18 m (Châlons-en-Champagne, Februar 2027) behalten.', vide: 'Noch keine Serien. Tippen Sie im Schießplan auf ☆, um Ihre Serien hier zu behalten.', ouvrir: 'Schießplan öffnen →', tir: 'Verfolgte Schützen', ser: 'Serien', suppr: 'Entfernen', tout: 'Alle entfernen', tout_c: 'Bestätigen: alle entfernen?', n1: ' Serie', n: ' Serien', s_ok: 'In Ihrem Konto gespeichert: auf allen Geräten verfügbar.', s_loc: 'In diesem Browser gespeichert. Melden Sie sich oben an, um sie auf allen Geräten zu haben.', s_off: 'In diesem Browser gespeichert: Speichern im Konto ist derzeit nicht möglich.', inconnue: 'Serie des Schießplans', poste: 'Stand ' },
    es: { t: 'Mis series', s: 'Las series y los tiradores seguidos que guarda con ☆ en el plan de tiro del 49.º Campeonato de Francia 10/18 m (Châlons-en-Champagne, febrero de 2027).', vide: 'Aún no hay series. Toque ☆ en el plan de tiro para guardar sus series aquí.', ouvrir: 'Abrir el plan de tiro →', tir: 'Tiradores seguidos', ser: 'Series', suppr: 'Quitar', tout: 'Quitar todo', tout_c: 'Confirmar: ¿quitar todo?', n1: ' serie', n: ' series', s_ok: 'Guardadas en su cuenta: las encontrará en todos sus dispositivos.', s_loc: 'Guardadas en este navegador. Conéctese arriba para tenerlas en todos sus dispositivos.', s_off: 'Guardadas en este navegador: guardar en la cuenta no está disponible por ahora.', inconnue: 'Serie del plan de tiro', poste: 'puesto ' },
    it: { t: 'Le mie serie', s: 'Le serie e i tiratori seguiti che tieni con ☆ nel piano di tiro del 49° Campionato di Francia 10/18 m (Châlons-en-Champagne, febbraio 2027).', vide: 'Ancora nessuna serie. Tocca ☆ nel piano di tiro per tenere qui le tue serie.', ouvrir: 'Apri il piano di tiro →', tir: 'Tiratori seguiti', ser: 'Serie', suppr: 'Rimuovi', tout: 'Rimuovi tutto', tout_c: 'Conferma: rimuovere tutto?', n1: ' serie', n: ' serie', s_ok: 'Salvate nel tuo account: le ritrovi su tutti i tuoi dispositivi.', s_loc: 'Salvate in questo browser. Accedi qui sopra per ritrovarle su tutti i tuoi dispositivi.', s_off: 'Salvate in questo browser: il salvataggio nell’account non è disponibile al momento.', inconnue: 'Serie del piano di tiro', poste: 'linea ' },
    pt: { t: 'As minhas séries', s: 'As séries e os atiradores seguidos que guarda com ☆ no plano de tiro do 49.º Campeonato de França 10/18 m (Châlons-en-Champagne, fevereiro de 2027).', vide: 'Ainda não há séries. Toque em ☆ no plano de tiro para guardar aqui as suas séries.', ouvrir: 'Abrir o plano de tiro →', tir: 'Atiradores seguidos', ser: 'Séries', suppr: 'Retirar', tout: 'Retirar tudo', tout_c: 'Confirmar: retirar tudo?', n1: ' série', n: ' séries', s_ok: 'Guardadas na sua conta: encontra-as em todos os seus dispositivos.', s_loc: 'Guardadas neste navegador. Inicie sessão acima para as ter em todos os dispositivos.', s_off: 'Guardadas neste navegador: guardar na conta não está disponível de momento.', inconnue: 'Série do plano de tiro', poste: 'posto ' }
  };
  var lang = LANGS.indexOf(window.MTS_GL) >= 0 ? window.MTS_GL : 'fr', t = T[lang];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function lire() { try { var v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function garder(d) { var L = lire(); L[CLE] = d; try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {} }
  function iso(x) { try { return x ? new Date(x).toISOString() : ''; } catch (e) { return ''; } }
  function propre(d) { var v = d && d.v; return { s: v && Array.isArray(v.s) ? v.s.filter(function (x) { return typeof x === 'string'; }) : [], t: v && Array.isArray(v.t) ? v.t.filter(function (x) { return typeof x === 'string'; }) : [] }; }

  var compte = null, etat = '', items = null, arme = 0;

  /* le plan de tir (données publiées par le site actu) */
  function charger() {
    var s = document.createElement('script'); s.src = DATA;
    s.onload = function () {
      var D = window.PDT_CDF10; if (!D || !Array.isArray(D.items)) return;
      items = {}; D.items.forEach(function (x, i) { items[x.date + '-' + x.debut + '-' + (x.n || '') + '-' + i] = x; });
      rendre();
    };
    document.head.appendChild(s);
  }

  function rendre() {
    var d = lire()[CLE], v = propre(d), n = v.s.length;
    var h = '<h2>' + esc(t.t) + (n ? ' <small class="me-n">' + n + (n > 1 ? t.n : t.n1) + '</small>' : '') + '</h2><p class="sous">' + esc(t.s) + '</p>';
    if (!n && !v.t.length) {
      h += '<p class="me-vide">' + esc(t.vide) + '</p>';
    } else {
      if (n) {
        var l = v.s.map(function (id) { return { id: id, x: items && items[id] }; });
        l.sort(function (a, b) { return a.x && b.x ? (a.x.date + a.x.debut).localeCompare(b.x.date + b.x.debut) : (a.x ? -1 : b.x ? 1 : 0); });
        h += (v.t.length ? '<h3 class="me-st">' + esc(t.ser) + '</h3>' : '') + '<ul class="me-fl">' + l.map(function (o) {
          var x = o.x, tit = x ? (x.n ? 'N° ' + x.n + ' · ' : '') + x.disc + (x.cat && x.cat.length ? ' ' + x.cat.join(', ') : '') + (x.type && x.type !== 'Match' ? ' · ' + x.type : '') : t.inconnue;
          var sous = x ? x.jour + ' · ' + x.debut + (x.fin ? ' – ' + x.fin : '') + (x.lieu ? ' · ' + x.lieu : '') : '';
          return '<li class="me-f"><div class="me-fi"><a href="' + PAGE + '#plan-de-tir"><b>' + esc(tit) + '</b></a>' + (sous ? '<small>' + esc(sous) + '</small>' : '') + '</div>' +
            '<div class="me-act"><button type="button" class="me-x" data-s="' + esc(o.id) + '" title="' + esc(t.suppr) + '" aria-label="' + esc(t.suppr + ' : ' + tit) + '">✕</button></div></li>';
        }).join('') + '</ul>';
      }
      if (v.t.length) {
        h += '<h3 class="me-st">' + esc(t.tir) + '</h3><ul class="me-fl">' + v.t.map(function (k) {
          var p = k.split('|');
          return '<li class="me-f"><div class="me-fi"><a href="' + PAGE + '#plan-de-tir"><b>👤 ' + esc(p[0]) + '</b></a>' + (p[1] ? '<small>' + esc(p[1]) + '</small>' : '') + '</div>' +
            '<div class="me-act"><button type="button" class="me-x" data-t="' + esc(k) + '" title="' + esc(t.suppr) + '" aria-label="' + esc(t.suppr + ' : ' + p[0]) + '">✕</button></div></li>';
        }).join('') + '</ul>';
      }
    }
    h += '<p class="me-msg' + (etat === 'ok' ? ' ok' : '') + '">' + esc(etat === 'ok' ? t.s_ok : etat === 'local' ? t.s_loc : etat ? t.s_off : '') + '</p>' +
      '<div class="me-bas"><a class="me-bt" href="' + PAGE + '#plan-de-tir">' + esc(t.ouvrir) + '</a>' + (n || v.t.length ? '<button type="button" id="s-tout" class="me-danger">' + esc(t.tout) + '</button>' : '') + '</div>';
    box.innerHTML = h;
  }

  /* une modification d'ici : datée après la version actuelle, gardée, envoyée au compte */
  function modifier(v) {
    var d = lire()[CLE], maj = new Date(Math.max(Date.now(), (Date.parse(d && d.maj || '') || 0) + 1)).toISOString();
    garder({ v: v, maj: maj }); rendre(); envoyer();
  }
  function envoyer() {
    var d = lire()[CLE]; if (!compte || !d) return;
    compte.sb.from(TABLE).upsert({ membre_id: compte.user.id, cle: CLE, valeur: d.v, maj: d.maj || new Date().toISOString() }, { onConflict: 'membre_id,cle' })
      .then(function (r) { etat = r.error ? 'off' : 'ok'; rendre(); });
  }
  /* au chargement ou à la connexion : la version la plus récente entre ce navigateur et le compte */
  function synchroniser() {
    if (!compte) { etat = 'local'; rendre(); return; }
    compte.sb.from(TABLE).select('valeur,maj').eq('membre_id', compte.user.id).eq('cle', CLE).maybeSingle().then(function (r) {
      if (r.error) { etat = 'off'; rendre(); return; }
      var loc = lire()[CLE] || null, srv = r.data ? { v: r.data.valeur, maj: iso(r.data.maj) } : null;
      etat = 'ok';
      if (srv && (!loc || srv.maj > (loc.maj || ''))) { garder(srv); rendre(); }
      else if (loc && (!srv || (loc.maj || '') > srv.maj)) envoyer();
      else rendre();
    });
  }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var v = propre(lire()[CLE]);
    if (b.dataset.s) { modifier({ s: v.s.filter(function (x) { return x !== b.dataset.s; }), t: v.t }); return; }
    if (b.dataset.t) { modifier({ s: v.s, t: v.t.filter(function (x) { return x !== b.dataset.t; }) }); return; }
    if (b.id === 's-tout') {
      if (!arme) { b.textContent = t.tout_c; b.classList.add('arme'); arme = setTimeout(function () { arme = 0; rendre(); }, 4000); return; }
      clearTimeout(arme); arme = 0; modifier({ s: [], t: [] });
    }
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY) rendre(); });
  window.addEventListener('mts-compte', function (e) {
    var c = e.detail && e.detail.user ? e.detail : null;
    if ((c ? c.user.id : null) === (compte ? compte.user.id : null) && etat) return;
    compte = c; synchroniser();
  });
  if (window.MTS_COMPTE && window.MTS_COMPTE.user) compte = window.MTS_COMPTE;
  rendre(); charger(); if (compte) synchroniser();
})();
