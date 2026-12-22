/* Guide MonTirSportif : toutes les pages des sites MonTirSportif, en 6 langues.
   Données : data/pages-XX.json, reconstruites chaque nuit à partir des index de recherche des sites. */
(function () {
  'use strict';
  var LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
  var LOC = { fr: 'fr-FR', en: 'en-GB', de: 'de-DE', es: 'es-ES', it: 'it-IT', pt: 'pt-PT' };

  /* ---------- Textes de l'interface ---------- */
  var T = {
    fr: {
      dossiers: 'Les dossiers', dossiersSous: 'Tous les liens sur un même sujet, réunis depuis tous les sites.', liens: 'liens',
      titre: 'Le guide MonTirSportif', accroche: 'Toutes les pages des sites MonTirSportif au même endroit : cherchez, suivez un parcours ou parcourez site par site.',
      chercher: 'Que cherchez-vous ? Lâcher, crosse, SCATT, école de tir…', effacer: 'Effacer',
      parcours: 'Par où commencer ?', parcoursSous: 'Choisissez ce qui vous ressemble : quelques pages pour bien démarrer.',
      sites: 'Les sites', sitesSous: 'Touchez un site pour voir toutes ses pages.', tous: 'Tous les sites',
      pages: 'pages', page: 'page', resultats: 'résultats', resultat: 'résultat', aucun: 'Aucune page ne correspond. Essayez un autre mot.',
      toutes: 'Toutes les pages', enFr: 'en français', maj: 'Mis à jour le', ouvrir: 'Ouvrir le site', sections: 'Dans cette page',
      plus: 'et {n} autres', chargement: 'Chargement…', erreur: 'Impossible de charger la liste des pages. Vérifiez votre connexion.',
      langue: 'Langue', retour: 'Voir tous les sites'
    },
    en: {
      dossiers: 'Collections', dossiersSous: 'Every link on one topic, gathered from all the sites.', liens: 'links',
      titre: 'The MonTirSportif guide', accroche: 'Every page of the MonTirSportif sites in one place: search, follow a path or browse site by site.',
      chercher: 'What are you looking for? Release, grip, SCATT, shooting school…', effacer: 'Clear',
      parcours: 'Where to start?', parcoursSous: 'Pick what sounds like you: a few pages to get going.',
      sites: 'The sites', sitesSous: 'Tap a site to see all its pages.', tous: 'All sites',
      pages: 'pages', page: 'page', resultats: 'results', resultat: 'result', aucun: 'No page matches. Try another word.',
      toutes: 'All pages', enFr: 'in French', maj: 'Updated on', ouvrir: 'Open the site', sections: 'In this page',
      plus: 'and {n} more', chargement: 'Loading…', erreur: 'The page list could not be loaded. Check your connection.',
      langue: 'Language', retour: 'See all sites'
    },
    de: {
      dossiers: 'Themensammlungen', dossiersSous: 'Alle Links zu einem Thema, aus allen Websites zusammengetragen.', liens: 'Links',
      titre: 'Der MonTirSportif-Wegweiser', accroche: 'Alle Seiten der MonTirSportif-Websites an einem Ort: suchen, einem Weg folgen oder Website für Website stöbern.',
      chercher: 'Was suchen Sie? Abzug, Griff, SCATT, Schießschule…', effacer: 'Löschen',
      parcours: 'Wo anfangen?', parcoursSous: 'Wählen Sie, was zu Ihnen passt: ein paar Seiten für den Einstieg.',
      sites: 'Die Websites', sitesSous: 'Tippen Sie auf eine Website, um alle ihre Seiten zu sehen.', tous: 'Alle Websites',
      pages: 'Seiten', page: 'Seite', resultats: 'Treffer', resultat: 'Treffer', aucun: 'Keine passende Seite. Versuchen Sie ein anderes Wort.',
      toutes: 'Alle Seiten', enFr: 'auf Französisch', maj: 'Aktualisiert am', ouvrir: 'Website öffnen', sections: 'Auf dieser Seite',
      plus: 'und {n} weitere', chargement: 'Wird geladen…', erreur: 'Die Seitenliste konnte nicht geladen werden. Prüfen Sie Ihre Verbindung.',
      langue: 'Sprache', retour: 'Alle Websites anzeigen'
    },
    es: {
      dossiers: 'Dossiers', dossiersSous: 'Todos los enlaces sobre un mismo tema, reunidos de todos los sitios.', liens: 'enlaces',
      titre: 'La guía MonTirSportif', accroche: 'Todas las páginas de los sitios MonTirSportif en un solo lugar: busque, siga un recorrido o explore sitio por sitio.',
      chercher: '¿Qué busca? Disparo, empuñadura, SCATT, escuela de tiro…', effacer: 'Borrar',
      parcours: '¿Por dónde empezar?', parcoursSous: 'Elija lo que se le parezca: unas páginas para empezar bien.',
      sites: 'Los sitios', sitesSous: 'Toque un sitio para ver todas sus páginas.', tous: 'Todos los sitios',
      pages: 'páginas', page: 'página', resultats: 'resultados', resultat: 'resultado', aucun: 'Ninguna página coincide. Pruebe otra palabra.',
      toutes: 'Todas las páginas', enFr: 'en francés', maj: 'Actualizado el', ouvrir: 'Abrir el sitio', sections: 'En esta página',
      plus: 'y {n} más', chargement: 'Cargando…', erreur: 'No se pudo cargar la lista de páginas. Compruebe su conexión.',
      langue: 'Idioma', retour: 'Ver todos los sitios'
    },
    it: {
      dossiers: 'Raccolte', dossiersSous: 'Tutti i link su uno stesso tema, raccolti da tutti i siti.', liens: 'link',
      titre: 'La guida MonTirSportif', accroche: 'Tutte le pagine dei siti MonTirSportif in un unico posto: cerca, segui un percorso o esplora sito per sito.',
      chercher: 'Cosa cerchi? Scatto, impugnatura, SCATT, scuola di tiro…', effacer: 'Cancella',
      parcours: 'Da dove cominciare?', parcoursSous: 'Scegli ciò che ti somiglia: qualche pagina per partire bene.',
      sites: 'I siti', sitesSous: 'Tocca un sito per vedere tutte le sue pagine.', tous: 'Tutti i siti',
      pages: 'pagine', page: 'pagina', resultats: 'risultati', resultat: 'risultato', aucun: 'Nessuna pagina corrisponde. Prova un’altra parola.',
      toutes: 'Tutte le pagine', enFr: 'in francese', maj: 'Aggiornato il', ouvrir: 'Apri il sito', sections: 'In questa pagina',
      plus: 'e altre {n}', chargement: 'Caricamento…', erreur: 'Impossibile caricare l’elenco delle pagine. Controlla la connessione.',
      langue: 'Lingua', retour: 'Vedi tutti i siti'
    },
    pt: {
      dossiers: 'Dossiês', dossiersSous: 'Todas as ligações sobre um mesmo tema, reunidas de todos os sites.', liens: 'ligações',
      titre: 'O guia MonTirSportif', accroche: 'Todas as páginas dos sites MonTirSportif num só lugar: pesquise, siga um percurso ou explore site a site.',
      chercher: 'O que procura? Disparo, empunhadura, SCATT, escola de tiro…', effacer: 'Limpar',
      parcours: 'Por onde começar?', parcoursSous: 'Escolha o que mais se parece consigo: algumas páginas para começar bem.',
      sites: 'Os sites', sitesSous: 'Toque num site para ver todas as suas páginas.', tous: 'Todos os sites',
      pages: 'páginas', page: 'página', resultats: 'resultados', resultat: 'resultado', aucun: 'Nenhuma página corresponde. Experimente outra palavra.',
      toutes: 'Todas as páginas', enFr: 'em francês', maj: 'Atualizado em', ouvrir: 'Abrir o site', sections: 'Nesta página',
      plus: 'e mais {n}', chargement: 'A carregar…', erreur: 'Não foi possível carregar a lista de páginas. Verifique a ligação.',
      langue: 'Idioma', retour: 'Ver todos os sites'
    }
  };

  /* ---------- Les sites : nom, couleur, description (6 langues) ---------- */
  var SITES = [
    ['pistol', '#e0601f', ['Pistolet', 'Pistol', 'Pistole', 'Pistola', 'Pistola', 'Pistola'],
      ['Le tir au pistolet ISSF : épreuves, outils, vidéothèque.', 'ISSF pistol shooting: events, tools, video library.', 'ISSF-Pistolenschießen: Disziplinen, Werkzeuge, Videothek.', 'Tiro con pistola ISSF: pruebas, herramientas, videoteca.', 'Tiro a segno con la pistola ISSF: gare, strumenti, videoteca.', 'Tiro de pistola ISSF: provas, ferramentas, videoteca.']],
    ['prep', '#7656d6', ['Préparation', 'Preparation', 'Vorbereitung', 'Preparación', 'Preparazione', 'Preparação'],
      ['Technique, mental, physique, matériel, tactique.', 'Technique, mind, fitness, equipment, tactics.', 'Technik, Mentales, Körper, Ausrüstung, Taktik.', 'Técnica, mente, físico, material, táctica.', 'Tecnica, mente, fisico, attrezzatura, tattica.', 'Técnica, mente, físico, material, tática.']],
    ['rifle', '#12938a', ['Carabine', 'Rifle', 'Gewehr', 'Carabina', 'Carabina', 'Carabina'],
      ['Le tir à la carabine : positions, lâcher, réglages.', 'Rifle shooting: positions, release, adjustments.', 'Gewehrschießen: Anschlagsarten, Abzug, Einstellungen.', 'Tiro con carabina: posiciones, disparo, ajustes.', 'Tiro con carabina: posizioni, scatto, regolazioni.', 'Tiro de carabina: posições, disparo, afinações.']],
    ['edt', '#e5473d', ['École de tir', 'Shooting school', 'Schießschule', 'Escuela de tiro', 'Scuola di tiro', 'Escola de tiro'],
      ['Pour les jeunes tireurs, leurs parents et leurs encadrants.', 'For young shooters, their parents and their coaches.', 'Für junge Schützen, ihre Eltern und Betreuer.', 'Para jóvenes tiradores, sus padres y sus monitores.', 'Per i giovani tiratori, i genitori e gli istruttori.', 'Para jovens atiradores, os pais e os monitores.']],
    ['sq', '#0e7c86', ['SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air'],
      ['La cible électronique SQ Air : visuels, jeux, analyse.', 'The SQ Air electronic target: visuals, games, analysis.', 'Die elektronische Scheibe SQ Air: Scheibenbilder, Spiele, Analyse.', 'La diana electrónica SQ Air: visuales, juegos, análisis.', 'Il bersaglio elettronico SQ Air: visuali, giochi, analisi.', 'O alvo eletrónico SQ Air: visuais, jogos, análise.']],
    ['tar', '#1d3f8f', ['TAR', 'TAR', 'TAR', 'TAR', 'TAR', 'TAR'],
      ['Le tir aux armes réglementaires : épreuves, sécurité, moniteur.', 'Service-arms shooting: events, safety, instructor.', 'Schießen mit Ordonnanzwaffen: Disziplinen, Sicherheit, Ausbilder.', 'Tiro con armas reglamentarias: pruebas, seguridad, monitor.', 'Tiro con armi d’ordinanza: gare, sicurezza, istruttore.', 'Tiro com armas regulamentares: provas, segurança, monitor.']],
    ['handi', '#3d8f2a', ['Handi', 'Para shooting', 'Para-Schießen', 'Para-tiro', 'Para-tiro', 'Para-tiro'],
      ['Le tir pour tous : accueillir et encadrer.', 'Shooting for everyone: welcoming and coaching.', 'Schießen für alle: aufnehmen und betreuen.', 'El tiro para todos: acoger y acompañar.', 'Il tiro per tutti: accogliere e seguire.', 'O tiro para todos: acolher e acompanhar.']],
    ['juge', '#c00d1e', ['Juge', 'Refereeing', 'Kampfrichter', 'Arbitraje', 'Arbitraggio', 'Arbitragem'],
      ['Le juge-arbitre : rôle, formation, révision.', 'The referee: role, training, revision.', 'Der Kampfrichter: Aufgaben, Ausbildung, Wiederholung.', 'El juez-árbitro: función, formación, repaso.', 'Il giudice di gara: ruolo, formazione, ripasso.', 'O juiz-árbitro: função, formação, revisão.']],
    ['qcm', '#0369a1', ['QCM', 'MCQ', 'Quiz', 'Test', 'Quiz', 'Quiz'],
      ['Des QCM pour réviser et vous tester, dont le QCM de sécurité de la FFTir.', 'Quizzes to revise and test yourself, including the FFTir safety quiz (in French).', 'Quiz zum Wiederholen und Testen, darunter der Sicherheitstest der FFTir (auf Französisch).', 'Cuestionarios para repasar y ponerse a prueba, entre ellos el de seguridad de la FFTir (en francés).', 'Quiz per ripassare e mettersi alla prova, tra cui quello di sicurezza della FFTir (in francese).', 'Questionários para rever e testar-se, incluindo o de segurança da FFTir (em francês).']],
    ['secu', '#7e6200', ['Sécurité', 'Safety', 'Sicherheit', 'Seguridad', 'Sicurezza', 'Segurança'],
      ['Les règles de sécurité pour toutes les disciplines : au stand, en cas d’incident, sur la route et à la maison.', 'Safety rules for every discipline: at the range, when something goes wrong, on the road and at home (in French).', 'Sicherheitsregeln für alle Disziplinen: am Stand, bei Störungen, unterwegs und zu Hause (auf Französisch).', 'Normas de seguridad para todas las disciplinas: en la galería, ante un incidente, en la carretera y en casa (en francés).', 'Regole di sicurezza per tutte le discipline: al poligono, in caso di incidente, in viaggio e a casa (in francese).', 'Regras de segurança para todas as disciplinas: na carreira de tiro, em caso de incidente, na estrada e em casa (em francês).']],
    ['club', '#c4302b', ['Club', 'Club', 'Verein', 'Club', 'Club', 'Clube'],
      ['Faire vivre son club : gestion, stand, législation.', 'Running a club: management, range, legislation.', 'Den Verein führen: Verwaltung, Stand, Recht.', 'Dar vida al club: gestión, galería, legislación.', 'Far vivere il club: gestione, poligono, normativa.', 'Fazer viver o clube: gestão, carreira de tiro, legislação.']],
    ['iau', '#8a4b16', ['Arbalète', 'Crossbow', 'Armbrust', 'Ballesta', 'Balestra', 'Besta'],
      ['L’arbalète IAU : épreuves match et field, sécurité, règlements.', 'IAU crossbow: match and field events, safety, rules.', 'IAU-Armbrust: Match- und Field-Disziplinen, Sicherheit, Regeln.', 'Ballesta IAU: pruebas match y field, seguridad, reglamentos.', 'Balestra IAU: gare match e field, sicurezza, regolamenti.', 'Besta IAU: provas match e field, segurança, regulamentos.']],
    ['mlaic', '#556b2f', ['Armes anciennes', 'Muzzle-loading', 'Vorderlader', 'Avancarga', 'Avancarica', 'Antecarga'],
      ['Le tir aux armes anciennes à poudre noire et les épreuves de la MLAIC. En construction.', 'Black-powder muzzle-loading shooting and the MLAIC events. Under construction (in French).', 'Vorderladerschießen mit Schwarzpulver und die MLAIC-Disziplinen. Im Aufbau (auf Französisch).', 'El tiro con armas de avancarga de pólvora negra y las pruebas de la MLAIC. En construcción (en francés).', 'Il tiro ad avancarica con polvere nera e le gare MLAIC. In costruzione (in francese).', 'O tiro de antecarga com pólvora negra e as provas da MLAIC. Em construção (em francês).']],
    ['prov', '#7a4fa8', ['Prov', 'Prov', 'Prov', 'Prov', 'Prov', 'Prov'],
      ['Les matchs en Provence : calendrier, inscriptions, le jour du match.', 'Matches in Provence: calendar, entries, match day.', 'Wettkämpfe in der Provence: Kalender, Anmeldung, Wettkampftag.', 'Competiciones en Provenza: calendario, inscripciones, el día de la competición.', 'Gare in Provenza: calendario, iscrizioni, il giorno della gara.', 'Provas na Provença: calendário, inscrições, o dia da prova.']],
    ['actu', '#8a5f00', ['Actu', 'News', 'News', 'Noticias', 'Notizie', 'Notícias'],
      ['L’actualité du tir sportif : championnats, calendrier.', 'Shooting sport news: championships, calendar.', 'Neuigkeiten aus dem Schießsport: Meisterschaften, Kalender.', 'Actualidad del tiro deportivo: campeonatos, calendario.', 'Notizie dal tiro sportivo: campionati, calendario.', 'Notícias do tiro desportivo: campeonatos, calendário.']],
    ['thot', '#44546a', ['Thot', 'Thot', 'Thot', 'Thot', 'Thot', 'Thot'],
      ['Le site Thot.', 'The Thot site.', 'Die Website Thot.', 'El sitio Thot.', 'Il sito Thot.', 'O site Thot.']]
  ];

  /* ---------- Les parcours : quelques pages choisies (site/chemin de la page française) ---------- */
  var PARCOURS = [
    ['debuter', ['Je débute', 'I am starting out', 'Ich fange an', 'Empiezo', 'Comincio', 'Estou a começar'],
      ['pistol/pourquoi-le-tir.html', 'edt/index.html', 'pistol/infos-pratiques.html', 'prep/technique-fondamentaux.html', 'pistol/disciplines.html', 'pistol/lexique.html']],
    ['progresser', ['Je veux progresser', 'I want to improve', 'Ich will besser werden', 'Quiero progresar', 'Voglio migliorare', 'Quero progredir'],
      ['prep/preparation-technique.html', 'prep/le-lacher.html', 'prep/technique-visee.html', 'prep/s-entrainer.html', 'prep/scatt.html', 'pistol/outils.html']],
    ['competition', ['Je prépare une compétition', 'I am preparing a competition', 'Ich bereite einen Wettkampf vor', 'Preparo una competición', 'Preparo una gara', 'Preparo uma competição'],
      ['pistol/epreuves/pistolet-10m.html', 'prep/preparation-tactique.html', 'prep/planification-saison.html', 'prep/preparation-mentale.html', 'pistol/feuille-de-match.html', 'actu/calendrier-fftir-2026-2027.html']],
    ['encadrer', ['J’encadre ou j’entraîne', 'I coach or instruct', 'Ich betreue oder trainiere', 'Entreno o acompaño', 'Alleno o seguo i tiratori', 'Treino ou acompanho'],
      ['prep/progression-pedagogique.html', 'prep/observation-du-tireur.html', 'edt/animer-une-seance.html', 'prep/fiche-observation.html', 'handi/accueillir-et-encadrer.html', 'tar/moniteur-tar.html']],
    ['parents', ['Je suis parent', 'I am a parent', 'Ich bin Elternteil', 'Soy padre o madre', 'Sono un genitore', 'Sou pai ou mãe'],
      ['edt/parents-demarrer.html', 'edt/parents-accompagner.html', 'edt/epreuves.html', 'edt/adapter-a-l-age.html', 'edt/parents-lexique-faq.html']],
    ['carabine', ['Je tire à la carabine', 'I shoot rifle', 'Ich schieße Gewehr', 'Tiro con carabina', 'Tiro con la carabina', 'Atiro de carabina'],
      ['rifle/index.html', 'rifle/la-position-debout.html', 'rifle/le-lacher.html', 'rifle/reglage-de-la-carabine.html', 'rifle/ma-categorie.html']],
    ['sq', ['J’ai une cible SQ Air', 'I have an SQ Air target', 'Ich habe eine SQ-Air-Scheibe', 'Tengo una diana SQ Air', 'Ho un bersaglio SQ Air', 'Tenho um alvo SQ Air'],
      ['sq/index.html', 'sq/ma-cible-electronique.html', 'sq/jeux.html', 'sq/analyser-seance.html', 'sq/groupe-utilisateurs.html']],
    ['club', ['Je dirige un club', 'I run a club', 'Ich leite einen Verein', 'Dirijo un club', 'Dirigo un club', 'Dirijo um clube'],
      ['club/index.html', 'club/creer-et-gerer.html', 'club/gestion.html', 'club/armes.html', 'club/installations.html', 'club/ressources.html']],
    ['tar', ['Je tire aux armes réglementaires', 'I shoot service arms', 'Ich schieße mit Ordonnanzwaffen', 'Tiro con armas reglamentarias', 'Tiro con armi d’ordinanza', 'Atiro com armas regulamentares'],
      ['tar/index.html', 'tar/epreuves.html', 'tar/securite-pas-de-tir.html', 'tar/technique.html', 'tar/deroulement.html']],
    ['handi', ['Tir et handicap', 'Shooting and disability', 'Schießen und Behinderung', 'Tiro y discapacidad', 'Tiro e disabilità', 'Tiro e deficiência'],
      ['handi/index.html', 'handi/accueillir-et-encadrer.html', 'handi/questions-frequentes.html']]
  ];

  /* ---------- Outils ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`-]/g, ' '); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  /* Les listes de l'accueil sont déjà écrites dans la page par la mise à jour de chaque nuit (outils/accueil.js).
     poser() ne les réécrit que si leur contenu a changé : la page ne bouge pas à l'ouverture. */
  function empreinte(h) { var x = 5381; for (var i = 0; i < h.length; i++) x = ((x << 5) + x + h.charCodeAt(i)) | 0; return (x >>> 0).toString(36); }
  function poser(el, h) { if (!el) return; var k = empreinte(h); if (el.getAttribute('data-h') === k) return; el.innerHTML = h; el.setAttribute('data-h', k); }

  function choisirLangue() {
    if (LANGS.indexOf(window.MTS_GL) >= 0) return window.MTS_GL;  /* la langue de l’adresse (/en/, /de/…) */
    var q = (new URLSearchParams(location.search).get('lang') || '').toLowerCase();
    if (LANGS.indexOf(q) >= 0) return q;
    var m = lsGet('mts-guide-lang'); if (LANGS.indexOf(m) >= 0) return m;
    var nav = (navigator.languages || [navigator.language || 'fr']).map(function (l) { return String(l).slice(0, 2).toLowerCase(); });
    for (var i = 0; i < nav.length; i++) if (LANGS.indexOf(nav[i]) >= 0) return nav[i];
    return 'fr';
  }

  var lang = choisirLangue(), li = LANGS.indexOf(lang), t = T[lang];
  var data = [], parUrl = {}, frParUrl = {}, siteActif = '', maj = '';
  var etat = $('#etat'), res = $('#resultats'), inp = $('#q');

  function nomSite(id) { for (var i = 0; i < SITES.length; i++) if (SITES[i][0] === id) return SITES[i][2][li]; return id; }
  function couleur(id) { for (var i = 0; i < SITES.length; i++) if (SITES[i][0] === id) return SITES[i][1]; return '#44546a'; }

  /* Page d'un parcours dans la langue choisie : la traduction si elle existe, sinon la française */
  function pageParcours(chemin) {
    var site = chemin.split('/')[0], rest = chemin.slice(site.length + 1), base = 'https://' + site + '.montirsportif.com/';
    if (lang !== 'fr' && parUrl[base + lang + '/' + rest]) return parUrl[base + lang + '/' + rest];
    if (parUrl[base + rest]) return parUrl[base + rest];
    var f = frParUrl[base + rest];
    return f ? { s: f.s, u: f.u, t: f.t, d: f.d, sec: f.sec, fr: lang !== 'fr' ? 1 : 0 } : null;
  }

  /* ---------- Rendu ---------- */
  function badgeFr(p) { return p.fr ? ' <span class="fr" title="' + esc(t.enFr) + '">FR</span>' : ''; }
  function carte(p, secs) {
    var h = '<li class="pg"><a class="pg-l" href="' + esc(p.u) + '"><span class="pg-s" style="--c:' + couleur(p.s) + '">' + esc(nomSite(p.s)) + '</span>' +
      '<b>' + esc(p.t) + '</b>' + badgeFr(p) + (p.d ? '<small>' + esc(p.d) + '</small>' : '') + '</a>';
    var ss = secs || p.sec || [];
    if (ss.length) {
      var max = secs ? 6 : 8, n = ss.length;
      h += '<p class="pg-sec">' + ss.slice(0, max).map(function (s) { return '<a href="' + esc(p.u) + '#' + esc(s[0]) + '">' + esc(s[1]) + '</a>'; }).join('');
      if (n > max) h += '<span>' + esc(t.plus.replace('{n}', n - max)) + '</span>';
      h += '</p>';
    }
    return h + '</li>';
  }

  function rendreParcours() {
    var h = '';
    PARCOURS.forEach(function (pc) {
      var pages = pc[2].map(pageParcours).filter(Boolean);
      if (!pages.length) return;
      h += '<details class="pc"><summary>' + (window.MTS_V ? MTS_V.p(pc[0], 'pic pc-pic') : '') + '<em>' + esc(pc[1][li]) + '</em>' + '<span>' + pages.length + ' ' + esc(pages.length > 1 ? t.pages : t.page) + '</span></summary><ol>' +
        pages.map(function (p) { return '<li><a href="' + esc(p.u) + '"><span class="pg-s" style="--c:' + couleur(p.s) + '">' + esc(nomSite(p.s)) + '</span>' + esc(p.t) + badgeFr(p) + '</a></li>'; }).join('') +
        '</ol></details>';
    });
    poser($('#parcours-liste'), h);
  }

  function rendreSites() {
    var n = {}; data.forEach(function (p) { n[p.s] = (n[p.s] || 0) + 1; });
    var h = '<button type="button" class="st" data-site="">' + (window.MTS_V ? MTS_V.p('sites', 'pic st-pic') : '') + '<b>' + esc(t.tous) + '</b><small>' + data.length + ' ' + esc(t.pages) + '</small></button>';
    SITES.forEach(function (s) {
      if (!n[s[0]]) return;
      h += '<button type="button" class="st' + (siteActif === s[0] ? ' on' : '') + '" data-site="' + s[0] + '" style="--c:' + s[1] + '">' + (window.MTS_V ? MTS_V.p(s[0], 'pic st-pic') : '') + '<b>' + esc(s[2][li]) + '</b><small>' + esc(s[3][li]) + '</small><i>' + n[s[0]] + ' ' + esc(n[s[0]] > 1 ? t.pages : t.page) + '</i></button>';
    });
    poser($('#sites-liste'), h);
  }

  function chercher() {
    var q = norm(inp.value).trim(), mots = q.split(/\s+/).filter(function (w) { return w.length > 1; });
    $('#effacer').hidden = !inp.value;
    document.body.classList.toggle('cherche', mots.length > 0);
    var liste = data.filter(function (p) { return !siteActif || p.s === siteActif; });
    var titre, h = '';
    if (!mots.length && !siteActif) { res.innerHTML = ''; return; }  /* la liste complète est sur toutes-les-pages.html */
    if (!mots.length) {
      titre = siteActif ? nomSite(siteActif) : t.toutes;
      var lien = siteActif ? ' <a class="ouvrir" href="https://' + siteActif + '.montirsportif.com/' + (lang !== 'fr' && liste.some(function (p) { return !p.fr; }) ? lang + '/' : '') + '">' + esc(t.ouvrir) + ' ↗</a>' : '';
      h = '<h2 id="res-titre">' + esc(titre) + ' <span>' + liste.length + ' ' + esc(liste.length > 1 ? t.pages : t.page) + '</span>' + lien + '</h2><ul class="pgs">' + liste.map(function (p) { return carte(p); }).join('') + '</ul>';
    } else {
      var trouve = [];
      liste.forEach(function (p) {
        var sc = 0, secs = [], nt = norm(p.t), nd = norm(p.d + ' ' + p.c), ok = true;
        mots.forEach(function (w) {
          var hit = false;
          if (nt.indexOf(w) >= 0) { sc += 10; hit = true; }
          if (nd.indexOf(w) >= 0) { sc += 3; hit = true; }
          (p.sec || []).forEach(function (s) { if (norm(s[1]).indexOf(w) >= 0) { sc += 4; hit = true; if (secs.indexOf(s) < 0) secs.push(s); } });
          if (!hit) ok = false;
        });
        if (ok && sc) trouve.push([sc, p, secs]);
      });
      trouve.sort(function (a, b) { return b[0] - a[0]; });
      h = '<h2 id="res-titre">' + esc(inp.value.trim()) + ' <span>' + trouve.length + ' ' + esc(trouve.length > 1 ? t.resultats : t.resultat) + '</span></h2>';
      h += trouve.length ? '<ul class="pgs">' + trouve.slice(0, 80).map(function (r) { return carte(r[1], r[2].length ? r[2] : null); }).join('') + '</ul>' : '<p class="vide">' + esc(t.aucun) + '</p>';
    }
    res.innerHTML = h;
  }

  function textes() {
    document.documentElement.lang = lang;
    document.title = t.titre + ' – MonTirSportif';
    var lg = $('#logo'), ls = 'img/logo' + (lang === 'fr' ? '' : '-' + lang) + '.webp'; if (lg.getAttribute('src') !== ls) lg.src = ls;
    [['#t-dossiers', 'dossiers'], ['#t-dossiers-sous', 'dossiersSous'], ['#h-titre', 'titre'], ['#h-accroche', 'accroche'], ['#t-parcours', 'parcours'], ['#t-parcours-sous', 'parcoursSous'], ['#t-sites', 'sites'], ['#t-sites-sous', 'sitesSous']]
      .forEach(function (x) { var e = $(x[0]); if (e.textContent !== t[x[1]]) e.textContent = t[x[1]]; });  /* déjà juste si la page est pré-remplie : ne pas redessiner */
    var lt = $('#lien-themes'); if (lt) { lt.textContent = { fr: 'Toutes les pages, par thème', en: 'All pages, by theme', de: 'Alle Seiten, nach Thema', es: 'Todas las páginas, por tema', it: 'Tutte le pagine, per tema', pt: 'Todas as páginas, por tema' }[lang] + ' →'; lt.href = 'toutes-les-pages.html?lang=' + lang; }
    var le = $('#lien-epreuves'); if (le) { le.textContent = { fr: 'Toutes les épreuves, avec leur numéro', en: 'All events, with their number', de: 'Alle Disziplinen, mit ihrer Nummer', es: 'Todas las pruebas, con su número', it: 'Tutte le gare, con il loro numero', pt: 'Todas as provas, com o seu número' }[lang] + ' →'; le.href = 'epreuves.html?lang=' + lang; }
    var hf = $('#h-fav-t'), hl = $('#h-fav-l'), FV = {
      fr: ['Astuce : touchez ☆ Favori sur les pages qui vous servent souvent, dans tous les sites. Vous les retrouvez ensuite ici, en un clic.', 'Mes favoris'],
      en: ['Tip: tap ☆ Favourite on the pages you use often, on every site. You then find them here, in one click.', 'My favourites'],
      de: ['Tipp: Tippe auf allen Websites bei den Seiten, die du oft brauchst, auf ☆ Favorit. Hier findest du sie dann mit einem Klick.', 'Meine Favoriten'],
      es: ['Consejo: toque ☆ Favorito en las páginas que usa a menudo, en todos los sitios. Luego las encontrará aquí, con un clic.', 'Mis favoritos'],
      it: ['Suggerimento: tocca ☆ Preferito sulle pagine che usi spesso, in tutti i siti. Poi le ritrovi qui, con un clic.', 'I miei preferiti'],
      pt: ['Dica: toque em ☆ Favorito nas páginas que usa muitas vezes, em todos os sites. Depois encontra-as aqui, num clique.', 'Os meus favoritos'] }[lang] || [];
    if (hf && FV[0] && hf.textContent !== FV[0]) hf.textContent = FV[0];
    if (hl && FV[1] && hl.textContent !== FV[1] + ' →') hl.textContent = FV[1] + ' →';
    inp.placeholder = t.chercher; inp.setAttribute('aria-label', t.chercher);
    $('#effacer').textContent = t.effacer;
    $('#langues').setAttribute('aria-label', t.langue);
    Array.prototype.forEach.call(document.querySelectorAll('#langues a'), function (a) {
      a.classList.toggle('on', a.dataset.l === lang); a.setAttribute('aria-current', a.dataset.l === lang ? 'true' : 'false');
    });
  }

  function charger(l) {
    return fetch('data/pages-' + l + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r; return r.json(); });
  }

  /* ---------- Bande de chiffres et nouveautés ---------- */
  var CH = { fr: ['sites', 'pages', 'langues', 'dossiers', 'Les nouveautés', 'Les dernières nouveautés des sites MonTirSportif.'], en: ['sites', 'pages', 'languages', 'collections', 'What’s new', 'The latest news from the MonTirSportif sites.'],
    de: ['Websites', 'Seiten', 'Sprachen', 'Sammlungen', 'Neuigkeiten', 'Das Neueste von den MonTirSportif-Websites.'], es: ['sitios', 'páginas', 'idiomas', 'dossiers', 'Novedades', 'Las últimas novedades de los sitios MonTirSportif.'],
    it: ['siti', 'pagine', 'lingue', 'raccolte', 'Novità', 'Le ultime novità dei siti MonTirSportif.'], pt: ['sites', 'páginas', 'línguas', 'dossiês', 'Novidades', 'As últimas novidades dos sites MonTirSportif.'] };
  var nbDossiers = 0;
  function rendreChiffres() {
    var c = CH[lang], ns = {}; data.forEach(function (p) { ns[p.s] = 1; });
    var z = $('#chiffres'); if (!z) return;
    poser(z, [[Object.keys(ns).length, c[0]], [data.length, c[1]], [6, c[2]], [nbDossiers || 4, c[3]]].map(function (x) { return '<div><b>' + x[0] + '</b><span>' + esc(x[1]) + '</span></div>'; }).join(''));
  }
  function rendreNouveautes() {
    var c = CH[lang]; $('#t-nouv').textContent = c[4]; $('#t-nouv-sous').textContent = c[5];
    fetch('data/nouveautes-' + lang + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (d) {
      poser($('#nouv-liste'), (d.items || []).slice(0, 3).map(function (x) {
        var j = x.j ? new Date(x.j + 'T12:00:00').toLocaleDateString(LOC[lang], { day: 'numeric', month: 'short' }) : '';
        return '<a class="nv" href="' + esc(x.u) + '" style="--c:' + couleur(x.s) + '"><span class="nv-h"><span class="pg-s" style="--c:' + couleur(x.s) + '">' + esc(nomSite(x.s)) + '</span><time>' + esc(j) + '</time></span><b>' + esc(x.t) + '</b>' + badgeFr(x) + '<small>' + esc(x.d) + '</small></a>';
      }).join(''));
      $('#nouveautes').hidden = !(d.items || []).length;
    }).catch(function () { $('#nouveautes').hidden = true; });
  }

  function demarrer() {
    textes(); rendreNouveautes();
    if (!etat.textContent.trim()) etat.textContent = t.chargement;  /* déjà la date de mise à jour si la page est pré-remplie */
    fetch('data/dossiers-' + lang + '.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) {
      nbDossiers = (d.dossiers || []).length; if (data.length) rendreChiffres();
      poser($('#dossiers-liste'), (d.dossiers || []).map(function (x) {
        var n = x.groupes.reduce(function (a, g) { return a + g.liens.length; }, 0);
        return '<a class="st dos" href="' + esc(x.id) + '.html?lang=' + lang + '" style="text-decoration:none">' + (window.MTS_V ? MTS_V.p(x.id, 'pic dos-pic') : '') + '<b>' + esc(x.titre) + '</b><small>' + esc(x.intro) + '</small><i>' + n + ' ' + esc(t.liens) + '</i></a>';
      }).join(''));
    }).catch(function () {});
    var attentes = [charger(lang)]; if (lang !== 'fr') attentes.push(charger('fr'));
    Promise.all(attentes).then(function (r) {
      data = r[0].pages; maj = r[0].maj;
      parUrl = {}; data.forEach(function (p) { parUrl[p.u] = p; });
      frParUrl = {}; (r[1] || r[0]).pages.forEach(function (p) { frParUrl[p.u] = p; });
      var s = new URLSearchParams(location.search).get('site'); if (s && data.some(function (p) { return p.s === s; })) siteActif = s;
      var q = new URLSearchParams(location.search).get('q'); if (q) inp.value = q;
      etat.textContent = t.maj + ' ' + new Date(maj + 'T12:00:00').toLocaleDateString(LOC[lang], { day: 'numeric', month: 'long', year: 'numeric' });
      rendreParcours(); rendreSites(); chercher(); if (nbDossiers) rendreChiffres();  /* sinon : dès que les dossiers sont chargés */
    }).catch(function () { etat.textContent = t.erreur; });
  }

  /* ---------- Événements ---------- */
  var minuterie;
  inp.addEventListener('input', function () { clearTimeout(minuterie); minuterie = setTimeout(chercher, 120); });
  $('#effacer').addEventListener('click', function () { inp.value = ''; chercher(); inp.focus(); });
  $('#sites-liste').addEventListener('click', function (e) {
    var b = e.target.closest('button.st'); if (!b) return;
    if (!b.dataset.site) { location.href = 'toutes-les-pages.html?lang=' + lang; return; }  /* « Tous les sites » : la page de toutes les pages */
    siteActif = b.dataset.site; rendreSites(); chercher();
    var u = new URL(location.href); if (siteActif) u.searchParams.set('site', siteActif); else u.searchParams.delete('site'); history.replaceState(null, '', u);
    var rt = $('#res-titre'); if (rt) rt.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  $('#langues').addEventListener('click', function (e) {
    var a = e.target.closest('a[data-l]'); if (!a) return; e.preventDefault();
    lang = a.dataset.l; li = LANGS.indexOf(lang); t = T[lang]; lsSet('mts-guide-lang', lang);
    var u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(null, '', u);
    demarrer();
  });
  document.addEventListener('keydown', function (e) { if (e.key === '/' && document.activeElement !== inp) { e.preventDefault(); inp.focus(); } });

  demarrer();
})();
