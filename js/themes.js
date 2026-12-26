/* Guide MonTirSportif : toutes les pages des sites, classées par thème, avec un sommaire (toutes-les-pages.html).
   Données : data/pages-XX.json (reconstruites chaque nuit). Le thème se déduit du site et du nom de la page,
   identiques dans toutes les langues ; une nouvelle page sans règle va dans « Autres pages ». */
(function () {
  'use strict';
  var LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
  var T = {
    fr: ['Retour au guide', 'en français', 'Impossible de charger les pages. Vérifiez votre connexion.', 'Chargement…', 'Langue', 'Toutes les pages, par thème', 'Les {0} pages des sites MonTirSportif, rangées par thème. Touchez un thème du sommaire pour y aller directement.', 'Sommaire', 'pages', 'page', 'Haut de page ↑', 'Filtrer les pages…', 'Aucune page ne correspond.'],
    en: ['Back to the guide', 'in French', 'The pages could not be loaded. Check your connection.', 'Loading…', 'Language', 'All pages, by theme', 'The {0} pages of the MonTirSportif sites, sorted by theme. Tap a theme in the contents to go straight to it.', 'Contents', 'pages', 'page', 'Back to top ↑', 'Filter the pages…', 'No page matches.'],
    de: ['Zurück zum Wegweiser', 'auf Französisch', 'Die Seiten konnten nicht geladen werden. Prüfen Sie Ihre Verbindung.', 'Wird geladen…', 'Sprache', 'Alle Seiten, nach Thema', 'Die {0} Seiten der MonTirSportif-Websites, nach Thema geordnet. Tippen Sie im Inhalt auf ein Thema, um direkt dorthin zu gelangen.', 'Inhalt', 'Seiten', 'Seite', 'Nach oben ↑', 'Seiten filtern…', 'Keine Seite gefunden.'],
    es: ['Volver a la guía', 'en francés', 'No se pudieron cargar las páginas. Compruebe su conexión.', 'Cargando…', 'Idioma', 'Todas las páginas, por tema', 'Las {0} páginas de los sitios MonTirSportif, ordenadas por tema. Toque un tema del índice para ir directamente.', 'Índice', 'páginas', 'página', 'Volver arriba ↑', 'Filtrar las páginas…', 'Ninguna página coincide.'],
    it: ['Torna alla guida', 'in francese', 'Impossibile caricare le pagine. Controlla la connessione.', 'Caricamento…', 'Lingua', 'Tutte le pagine, per tema', 'Le {0} pagine dei siti MonTirSportif, ordinate per tema. Tocca un tema nel sommario per andarci direttamente.', 'Sommario', 'pagine', 'pagina', 'Torna su ↑', 'Filtra le pagine…', 'Nessuna pagina corrisponde.'],
    pt: ['Voltar ao guia', 'em francês', 'Não foi possível carregar as páginas. Verifique a ligação.', 'A carregar…', 'Idioma', 'Todas as páginas, por tema', 'As {0} páginas dos sites MonTirSportif, ordenadas por tema. Toque num tema do índice para ir diretamente.', 'Índice', 'páginas', 'página', 'Voltar ao topo ↑', 'Filtrar as páginas…', 'Nenhuma página corresponde.']
  };
  /* Thèmes : identifiant, nom (6 langues), description (6 langues), règles « site/chemin » (expressions régulières) */
  var TH = [
    ['decouvrir', ['Découvrir le tir et ses épreuves', 'Discovering shooting and its events', 'Das Schießen und seine Disziplinen entdecken', 'Descubrir el tiro y sus pruebas', 'Scoprire il tiro e le sue gare', 'Descobrir o tiro e as suas provas'],
      ['Pourquoi le tir, les disciplines, les épreuves, les catégories, le vocabulaire.', 'Why shooting, the disciplines, the events, the categories, the vocabulary.', 'Warum Schießen, die Disziplinen, die Wettbewerbe, die Klassen, der Wortschatz.', 'Por qué el tiro, las disciplinas, las pruebas, las categorías, el vocabulario.', 'Perché il tiro, le discipline, le gare, le categorie, il lessico.', 'Porquê o tiro, as disciplinas, as provas, as categorias, o vocabulário.'],
      [/^pistol\/(pourquoi-le-tir|lexique|hors-pistolet\/index)/, /^(pistol|rifle)\/(disciplines|autres-disciplines|epreuves\/|ma-categorie)/, /^tar\/(epreuves|deroulement)/, /^edt\/epreuves/]],
    ['technique', ['La technique de tir', 'Shooting technique', 'Die Schießtechnik', 'La técnica de tiro', 'La tecnica di tiro', 'A técnica de tiro'],
      ['Position, visée, respiration, lâcher, annonce, stabilité.', 'Position, aiming, breathing, release, calling, stability.', 'Anschlag, Zielen, Atmung, Schussabgabe, Ansage, Stabilität.', 'Posición, puntería, respiración, disparo, anuncio, estabilidad.', 'Posizione, mira, respirazione, sgancio, chiamata, stabilità.', 'Posição, pontaria, respiração, disparo, anúncio, estabilidade.'],
      [/^prep\/(technique-|preparation-technique|le-lacher|lacher-|position-du-doigt|la-stabilite|s-entrainer)/, /^rifle\/(la-position|le-lacher)/, /^tar\/(technique|techniques-tar)/]],
    ['outils', ['S’entraîner : outils et applications', 'Training: tools and apps', 'Trainieren: Werkzeuge und Apps', 'Entrenarse: herramientas y aplicaciones', 'Allenarsi: strumenti e app', 'Treinar: ferramentas e aplicações'],
      ['Mon annonce, timers, séquences, SCATT, cibles à imprimer, fiches, analyse des séances.', 'Shot calling, timers, sequences, SCATT, printable targets, forms, session analysis.', 'Schussansage, Timer, Abläufe, SCATT, Scheiben zum Drucken, Bögen, Auswertung der Einheiten.', 'Anuncio, temporizadores, secuencias, SCATT, blancos para imprimir, fichas, análisis de sesiones.', 'Chiamata, timer, sequenze, SCATT, bersagli da stampare, schede, analisi delle sessioni.', 'Anúncio, temporizadores, sequências, SCATT, alvos para imprimir, fichas, análise das sessões.'],
      [/\/annonce\.html$/, /^pistol\/(timer-match|mon-plan-de-saison|lecteur-scatt|reglage-clics|sequence-|ma-progression|feuille-de-match|outils|minuteries-de-tir|test-reactivite|chrono-tsv|carnet-de-seance|facteurs-de-performance|gripdoctor|faire-le-point)/,
       /^prep\/(scatt|imprimer-ses-cibles|fiche-)/, /^rifle\/timer-match/, /^sq\/(reglage-clics|analyser-seance|outils-entrainement|jeux|tir-de-precision|enregistrer-match|gerer-compte)/]],
    ['preparation', ['Mental, physique, tactique et santé', 'Mind, fitness, tactics and health', 'Mentales, Körper, Taktik und Gesundheit', 'Mente, físico, táctica y salud', 'Mente, fisico, tattica e salute', 'Mente, físico, tática e saúde'],
      ['Préparation mentale et physique, avant, pendant et après le match, planifier sa saison, santé et dopage.', 'Mental and physical preparation, before, during and after the match, planning the season, health and doping.', 'Mentale und körperliche Vorbereitung, vor, während und nach dem Wettkampf, Saisonplanung, Gesundheit und Doping.', 'Preparación mental y física, antes, durante y después de la competición, planificar la temporada, salud y dopaje.', 'Preparazione mentale e fisica, prima, durante e dopo la gara, pianificare la stagione, salute e doping.', 'Preparação mental e física, antes, durante e depois da prova, planear a época, saúde e doping.'],
      [/^prep\/(preparation-mentale|mental-|perf-|preparation-physique|physique-|preparation-tactique|tactique-(avant|pendant|apres)|planification-saison|journal-main-gauche|dopage|tir-et-sante)/, /^rifle\/tir-et-sante/]],
    ['materiel', ['Le matériel et ses réglages', 'Equipment and its settings', 'Die Ausrüstung und ihre Einstellung', 'El material y sus ajustes', 'L’attrezzatura e le sue regolazioni', 'O material e os seus ajustes'],
      ['L’arme, la crosse, l’équipement, les cibles, l’entretien, les marques, la cible électronique SQ Air.', 'The gun, the grip, the equipment, the targets, maintenance, the brands, the SQ Air electronic target.', 'Die Waffe, der Griff, die Ausrüstung, die Scheiben, die Pflege, die Marken, die elektronische Scheibe SQ Air.', 'El arma, la empuñadura, el equipo, los blancos, el mantenimiento, las marcas, el blanco electrónico SQ Air.', 'L’arma, l’impugnatura, l’attrezzatura, i bersagli, la manutenzione, le marche, il bersaglio elettronico SQ Air.', 'A arma, a coronha, o equipamento, os alvos, a manutenção, as marcas, o alvo eletrónico SQ Air.'],
      [/^pistol\/(materiel-par-marque|marque-)/, /^prep\/(materiel-|preparation-materielle|tactique-lexique)/, /^rifle\/reglage-de-la-carabine/, /^sq\/(index|ma-cible-electronique|suivi|groupe-utilisateurs)/]],
    ['securite', ['Sécurité, règlement et arbitrage', 'Safety, rules and refereeing', 'Sicherheit, Regeln und Schiedsrichterwesen', 'Seguridad, reglamento y arbitraje', 'Sicurezza, regolamento e arbitraggio', 'Segurança, regulamento e arbitragem'],
      ['Les règles de sécurité, le pas de tir, le règlement des compétitions, l’arbitrage, la législation.', 'Safety rules, the firing line, competition rules, refereeing, legislation.', 'Sicherheitsregeln, der Schießstand, Wettkampfregeln, Schiedsrichterwesen, Gesetzgebung.', 'Las reglas de seguridad, la línea de tiro, el reglamento de las competiciones, el arbitraje, la legislación.', 'Le regole di sicurezza, la linea di tiro, il regolamento delle gare, l’arbitraggio, la normativa.', 'As regras de segurança, a linha de tiro, o regulamento das provas, a arbitragem, a legislação.'],
      [/^pistol\/(manuel-fftir|infos-pratiques|arbitrage)/, /^rifle\/securite/, /^tar\/securite-pas-de-tir/, /^prep\/tactique-competitions/, /^club\/(armes|juridique)/]],
    ['encadrer', ['Enseigner, encadrer, accueillir', 'Teaching, coaching, welcoming', 'Unterrichten, betreuen, aufnehmen', 'Enseñar, acompañar, acoger', 'Insegnare, seguire, accogliere', 'Ensinar, acompanhar, acolher'],
      ['École de tir, progression pédagogique, observation du tireur, moniteur, tir pour tous, entraîneurs.', 'Shooting school, teaching progression, observing the shooter, instructor, shooting for everyone, coaches.', 'Schießschule, Lernfortschritt, Beobachtung des Schützen, Ausbilder, Schießen für alle, Trainer.', 'Escuela de tiro, progresión pedagógica, observación del tirador, monitor, tiro para todos, entrenadores.', 'Scuola di tiro, progressione didattica, osservazione del tiratore, istruttore, tiro per tutti, allenatori.', 'Escola de tiro, progressão pedagógica, observação do atirador, monitor, tiro para todos, treinadores.'],
      [/progression-pedagogique/, /^pistol\/(ecole-de-tir|entraineurs)/, /^prep\/observation-du-tireur/, /^edt\/(index|animer-une-seance|adapter-a-l-age|exercices)/, /^tar\/(index|encadrer|le-club|moniteur-tar|progresser-encadrer)/,
       /^handi\/(index|accueillir-et-encadrer|questions-frequentes)/, /^rifle\/(bernard-dropsy|christian-alquier|michel-bury)/]],
    ['parents', ['Pour les parents', 'For parents', 'Für Eltern', 'Para los padres', 'Per i genitori', 'Para os pais'],
      ['Le guide des parents de jeunes tireurs.', 'The guide for parents of young shooters.', 'Der Ratgeber für Eltern junger Schützen.', 'La guía de los padres de jóvenes tiradores.', 'La guida per i genitori dei giovani tiratori.', 'O guia dos pais de jovens atiradores.'],
      [/^edt\/parents-/]],
    ['club', ['La vie du club et ses dirigeants', 'Club life and its officers', 'Das Vereinsleben und seine Leitung', 'La vida del club y sus dirigentes', 'La vita del club e i suoi dirigenti', 'A vida do clube e os seus dirigentes'],
      ['Créer, gérer et financer un club, le stand, les licenciés, les instances, les ressources.', 'Creating, running and funding a club, the range, members, governing bodies, resources.', 'Einen Verein gründen, führen und finanzieren, der Stand, die Mitglieder, die Gremien, die Hilfsmittel.', 'Crear, gestionar y financiar un club, la galería, los licenciados, las instancias, los recursos.', 'Creare, gestire e finanziare un club, il poligono, i tesserati, gli organi, le risorse.', 'Criar, gerir e financiar um clube, a carreira de tiro, os filiados, os órgãos, os recursos.'],
      [/^club\//, /^pistol\/hors-pistolet\/club/]],
    ['actu', ['Compétitions et actualités', 'Competitions and news', 'Wettkämpfe und Neuigkeiten', 'Competiciones y actualidad', 'Gare e notizie', 'Competições e notícias'],
      ['Le calendrier, les championnats, les résultats et les vidéos.', 'The calendar, championships, results and videos.', 'Der Kalender, die Meisterschaften, Ergebnisse und Videos.', 'El calendario, los campeonatos, los resultados y los vídeos.', 'Il calendario, i campionati, i risultati e i video.', 'O calendário, os campeonatos, os resultados e os vídeos.'],
      /^prov\//, [/^actu\/(index|calendrier|.*cdf)/, /^pistol\/(hors-pistolet\/competitions|videotheque|bensport)/]],
    ['culture', ['Culture et curiosités', 'Culture and curiosities', 'Kultur und Kurioses', 'Cultura y curiosidades', 'Cultura e curiosità', 'Cultura e curiosidades'],
      ['Le site Thot : mythologie, écriture et mots de passe.', 'The Thot site: mythology, writing and passwords.', 'Die Website Thot: Mythologie, Schrift und Passwörter.', 'El sitio Thot: mitología, escritura y contraseñas.', 'Il sito Thot: mitologia, scrittura e password.', 'O site Thot: mitologia, escrita e palavras-passe.'],
      [/^thot\/(index|eden|thot-)/]],
    ['sites', ['Les sites MonTirSportif', 'The MonTirSportif sites', 'Die MonTirSportif-Websites', 'Los sitios MonTirSportif', 'I siti MonTirSportif', 'Os sites MonTirSportif'],
      ['Les accueils, les nouveautés, les plans du site, les questions fréquentes et les liens utiles de chaque site.', 'The home pages, what’s new, the site maps, the FAQs and the useful links of each site.', 'Die Startseiten, Neuigkeiten, Seitenübersichten, häufigen Fragen und nützlichen Links jeder Website.', 'Las portadas, las novedades, los mapas del sitio, las preguntas frecuentes y los enlaces útiles de cada sitio.', 'Le home page, le novità, le mappe del sito, le domande frequenti e i link utili di ogni sito.', 'As páginas iniciais, as novidades, os mapas do site, as perguntas frequentes e as ligações úteis de cada site.'],
      [/\/(index|a-propos|qu-est-ce-qu-on-fait-la|c-est-nouveau|navigation|plan-du-site|questions-frequentes|liens-utiles|autres-sites|mentions-legales|confidentialite|installer-appli)\.html$/]]
  ];
  var AUTRES = ['Autres pages', 'Other pages', 'Weitere Seiten', 'Otras páginas', 'Altre pagine', 'Outras páginas'];
  var ORDRE = ['pistol', 'prep', 'rifle', 'edt', 'sq', 'tar', 'handi', 'juge', 'qcm', 'secu', 'club', 'prov', 'actu', 'thot'];
  var N = {
    pistol: ['Pistolet', 'Pistol', 'Pistole', 'Pistola', 'Pistola', 'Pistola'], prep: ['Préparation', 'Preparation', 'Vorbereitung', 'Preparación', 'Preparazione', 'Preparação'],
    rifle: ['Carabine', 'Rifle', 'Gewehr', 'Carabina', 'Carabina', 'Carabina'], edt: ['École de tir', 'Shooting school', 'Schießschule', 'Escuela de tiro', 'Scuola di tiro', 'Escola de tiro'],
    sq: ['SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air'], tar: ['TAR', 'TAR', 'TAR', 'TAR', 'TAR', 'TAR'],
    handi: ['Handi', 'Para shooting', 'Para-Schießen', 'Para-tiro', 'Para-tiro', 'Para-tiro'], juge: ['Juge', 'Refereeing', 'Kampfrichter', 'Arbitraje', 'Arbitraggio', 'Arbitragem'], qcm: ['QCM', 'MCQ', 'Quiz', 'Test', 'Quiz', 'Quiz'], secu: ['Sécurité', 'Safety', 'Sicherheit', 'Seguridad', 'Sicurezza', 'Segurança'], club: ['Club', 'Club', 'Verein', 'Club', 'Club', 'Clube'], prov: ['Prov', 'Prov', 'Prov', 'Prov', 'Prov', 'Prov'],
    actu: ['Actu', 'News', 'News', 'Noticias', 'Notizie', 'Notícias'], thot: ['Thot', 'Thot', 'Thot', 'Thot', 'Thot', 'Thot']
  };
  var C = { pistol: '#e0601f', prep: '#7656d6', rifle: '#12938a', edt: '#e5473d', sq: '#0e7c86', tar: '#1d3f8f', handi: '#3d8f2a', juge: '#c00d1e', qcm: '#0369a1', secu: '#7e6200', club: '#c4302b', prov: '#7a4fa8', actu: '#8a5f00', thot: '#44546a' };
  function $(s) { return document.querySelector(s); }
  function esc(t) { return String(t || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  /* Contenu déjà écrit dans la page par la mise à jour de chaque nuit (outils/accueil.js) : poser() ne le réécrit que s'il a changé */
  function empreinte(h) { var x = 5381; for (var i = 0; i < h.length; i++) x = ((x << 5) + x + h.charCodeAt(i)) | 0; return (x >>> 0).toString(36); }
  function poser(el, h) { if (!el) return; var k = empreinte(h); if (el.getAttribute('data-h') === k) return; el.innerHTML = h; el.setAttribute('data-h', k); }
  function texte(el, v) { if (el && el.textContent !== v) el.textContent = v; }
  var ici = document.querySelector('base[href]') ? location.pathname : '';  /* pages /en/… : <base href="/"> */
  function choisir() {
    if (LANGS.indexOf(window.MTS_GL) >= 0) return window.MTS_GL;  /* la langue de l’adresse (/en/, /de/…) */
    var q = (new URLSearchParams(location.search).get('lang') || '').toLowerCase(); if (LANGS.indexOf(q) >= 0) return q;
    var m = lsGet('mts-guide-lang'); if (LANGS.indexOf(m) >= 0) return m;
    var nav = (navigator.languages || [navigator.language || 'fr']).map(function (l) { return String(l).slice(0, 2).toLowerCase(); });
    for (var i = 0; i < nav.length; i++) if (LANGS.indexOf(nav[i]) >= 0) return nav[i];
    return 'fr';
  }
  /* « pistol/epreuves/pistolet-10m.html » pour toutes les langues (sans le dossier de langue) */
  /* Description sans les boutons de la page recopiés par l’index (« ← Retour », « 🖨 Imprimer ») */
  function propre(d) { return String(d || '').replace(/^\s*←\s*\S+\s*/, '').replace(/^\s*🖨\s*\S+\s*/, ''); }
  function cle(p) { var m = p.u.match(/^https:\/\/([a-z]+)\.montirsportif\.com\/(?:(?:en|de|es|it|pt)\/)?([^#?]*)/); return m ? m[1] + '/' + (m[2] || 'index.html') : ''; }
  function theme(p) { var k = cle(p); for (var i = 0; i < TH.length; i++) for (var j = 0; j < TH[i][3].length; j++) if (TH[i][3][j].test(k)) return TH[i][0]; return 'autres'; }

  var lang = choisir(), pages = [], filtre = '';
  function rendre() {
    var li = LANGS.indexOf(lang), t = T[lang];
    document.documentElement.lang = lang;
    document.title = t[5] + ' – Le guide MonTirSportif';
    var lg = $('#logo'), ls = 'img/logo' + (lang === 'fr' ? '' : '-' + lang) + '.webp'; if (lg.getAttribute('src') !== ls) lg.src = ls;
    texte($('#retour'), '← ' + t[0]); $('#retour').href = './?lang=' + lang;
    $('#langues').setAttribute('aria-label', t[4]); texte($('#p-titre'), t[5]);
    $('#filtre').placeholder = t[11]; $('#filtre').setAttribute('aria-label', t[11]);
    Array.prototype.forEach.call(document.querySelectorAll('#langues a'), function (a) { a.classList.toggle('on', a.dataset.l === lang); });
    if (!pages.length) return;
    texte($('#p-intro'), t[6].replace('{0}', pages.length));
    var mots = norm(filtre).split(/\s+/).filter(function (w) { return w.length > 1; });
    var groupes = {}; pages.forEach(function (p) {
      if (mots.length) { var h = norm(p.t + ' ' + p.d + ' ' + N[p.s][li] + ' ' + (p.sec || []).map(function (s) { return s[1]; }).join(' ')); if (!mots.every(function (w) { return h.indexOf(w) >= 0; })) return; }
      (groupes[p.th] = groupes[p.th] || []).push(p); });
    var liste = TH.map(function (x) { return [x[0], x[1][li], x[2][li]]; }).concat([['autres', AUTRES[li], '']]).filter(function (x) { return groupes[x[0]]; });
    var nb = function (n) { return n + ' ' + (n > 1 ? t[8] : t[9]); };
    poser($('#p-somm'), liste.length ? '<p class="somm-t">' + esc(t[7]) + '</p><ol>' + liste.map(function (x) { return '<li><a href="' + ici + '#th-' + x[0] + '">' + (window.MTS_V ? MTS_V.p(x[0], 'pic s-pic') : '') + esc(x[1]) + '</a> <span>' + groupes[x[0]].length + '</span></li>'; }).join('') + '</ol>' : '');
    poser($('#p-themes'), liste.length ? liste.map(function (x) {
      var g = groupes[x[0]].slice().sort(function (a, b) { return ORDRE.indexOf(a.s) - ORDRE.indexOf(b.s) || a.i - b.i; });
      return '<section class="bloc theme" id="th-' + x[0] + '"><h2>' + (window.MTS_V ? MTS_V.p(x[0], 'pic h2-pic') : '') + esc(x[1]) + ' <span>' + nb(g.length) + '</span></h2>' + (x[2] ? '<p class="sous">' + esc(x[2]) + '</p>' : '') +
        '<ul class="pgs">' + g.map(function (p) {
          return '<li class="pg"><a class="pg-l" href="' + esc(p.u) + '"><span class="pg-s" style="--c:' + (C[p.s] || '#44546a') + '">' + esc((N[p.s] || [p.s])[li]) + '</span><b>' + esc(p.t) + '</b>' +
            (p.fr ? ' <span class="fr" title="' + esc(t[1]) + '">FR</span>' : '') + (p.d ? '<small>' + esc(propre(p.d)) + '</small>' : '') + '</a></li>';
        }).join('') + '</ul><p class="haut"><a href="' + ici + '#p-somm">' + esc(t[10]) + '</a></p></section>';
    }).join('') : '<p class="etat">' + esc(t[12]) + '</p>');
  }
  function charger() {
    if (!$('#p-themes').getAttribute('data-h')) texte($('#etat'), T[lang][3]); pages = [];
    fetch('data/pages-' + lang + '.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r; return r.json(); }).then(function (d) {
      pages = (d.pages || []).filter(function (p) { return p.u.indexOf('://', 8) < 0; }).map(function (p, i) { p.i = i; p.th = theme(p); return p; });
      texte($('#etat'), window.MTS_V && MTS_V.maj ? MTS_V.maj(d.maj, lang) : ''); rendre();
      if (location.hash) { var e = document.getElementById(location.hash.slice(1)); if (e) e.scrollIntoView(); }
    }).catch(function () { $('#etat').textContent = T[lang][2]; });
  }
  $('#langues').addEventListener('click', function (e) {
    var a = e.target.closest('a[data-l]'); if (!a) return; e.preventDefault();
    lang = a.dataset.l; lsSet('mts-guide-lang', lang);
    var u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(null, '', u); rendre(); charger();
  });
  $('#filtre').addEventListener('input', function () { filtre = this.value; rendre(); });
  rendre(); charger();
})();
