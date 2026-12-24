/* Guide MonTirSportif : page À propos, en 6 langues (même plan que les pages À propos des autres sites). */
(function () {
  'use strict';
  var LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
  var TRAD = ['pistol', 'prep', 'rifle', 'sq', 'iau', 'secu', 'mlaic'];
  var ORDRE = ['pistol', 'prep', 'rifle', 'edt', 'sq', 'tar', 'handi', 'juge', 'qcm', 'secu', 'club', 'iau', 'mlaic', 'prov', 'actu', 'thot'];
  var NOM = {
    pistol: ['Pistolet', 'Pistol', 'Pistole', 'Pistola', 'Pistola', 'Pistola'], prep: ['Préparation', 'Preparation', 'Vorbereitung', 'Preparación', 'Preparazione', 'Preparação'],
    rifle: ['Carabine', 'Rifle', 'Gewehr', 'Carabina', 'Carabina', 'Carabina'], edt: ['École de tir', 'Shooting school', 'Schießschule', 'Escuela de tiro', 'Scuola di tiro', 'Escola de tiro'],
    sq: ['SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air', 'SQ Air'], tar: ['TAR', 'TAR', 'TAR', 'TAR', 'TAR', 'TAR'],
    handi: ['Handi', 'Para shooting', 'Para-Schießen', 'Para-tiro', 'Para-tiro', 'Para-tiro'], juge: ['Juge', 'Refereeing', 'Kampfrichter', 'Arbitraje', 'Arbitraggio', 'Arbitragem'], qcm: ['QCM', 'MCQ', 'Quiz', 'Test', 'Quiz', 'Quiz'], secu: ['Sécurité', 'Safety', 'Sicherheit', 'Seguridad', 'Sicurezza', 'Segurança'], club: ['Club', 'Club', 'Verein', 'Club', 'Club', 'Clube'], iau: ['Arbalète', 'Crossbow', 'Armbrust', 'Ballesta', 'Balestra', 'Besta'], mlaic: ['Armes anciennes', 'Muzzle-loading', 'Vorderlader', 'Avancarga', 'Avancarica', 'Antecarga'], prov: ['Prov', 'Prov', 'Prov', 'Prov', 'Prov', 'Prov'],
    actu: ['Actu', 'News', 'News', 'Noticias', 'Notizie', 'Notícias'], thot: ['Thot', 'Thot', 'Thot', 'Thot', 'Thot', 'Thot']
  };
  var SITE = ['Le site {}', 'The {} site', 'Die Website {}', 'El sitio {}', 'Il sito {}', 'O site {}'];
  var ENFR = ['', ' · in French', ' · auf Französisch', ' · en francés', ' · in francese', ' · em francês'];
  var HIST = [
    ['https://www.montirsportif.fr/', 'MonTirSportif.fr', ['Le site historique', 'The original site', 'Die ursprüngliche Website', 'El sitio original', 'Il sito originale', 'O site original']],
    ['https://www.montirsportif.com/', 'MonTirSportif.com', ['Applications : QCM FFTir, quiz, cibles', 'Apps: FFTir tests, quizzes, targets', 'Apps: FFTir-Prüfungen, Quiz, Scheiben', 'Aplicaciones: test FFTir, cuestionarios, dianas', 'App: quiz FFTir, quiz, bersagli', 'Aplicações: testes FFTir, questionários, alvos']],
    ['https://entrainement.montirsportif.fr/', 'Entrainement.MonTirSportif.fr', ['L’entraînement au 10 m', '10 m training', 'Training auf 10 m', 'El entrenamiento a 10 m', 'L’allenamento a 10 m', 'O treino a 10 m']],
    ['https://pistol.montirsportif.com/{p}bensport.html', 'bensport', ['Le pionnier de la vulgarisation du tir sportif', 'The pioneer of explaining sport shooting', 'Der Pionier der Erklärung des Sportschießens', 'El pionero de la divulgación del tiro deportivo', 'Il pioniere della divulgazione del tiro sportivo', 'O pioneiro da divulgação do tiro desportivo']]
  ];
  var T = {
    fr: { titre: 'À propos du guide', lead: 'La passion du tir et du partage : toutes les pages MonTirSportif, faciles à trouver.', somm: 'Sommaire',
      s: [['ap-site', 'Le site', 'Le guide', 'Ce qu’il fait'], ['ap-don', 'Soutenir', 'Pour soutenir le projet MonTirSportif, vous pouvez faire un don', 'Par virement'], ['ap-famille', 'Nos sites', 'La famille MonTirSportif', 'Nos sites'], ['ap-contact', 'Nous écrire', 'Contact et réseaux', 'Nous écrire'], ['avertissement', 'À lire', 'Avertissement', 'À lire'], ['cookies', 'Vie privée', 'Cookies et données personnelles', 'Vie privée'], ['activite', 'Autres', 'Autres', 'Autres']],
      site: 'MonTirSportif est un projet associatif porté par un collectif de tireurs bénévoles. Le guide réunit au même endroit toutes les pages de ses sites, en 6 langues : une recherche, des parcours selon votre profil et des dossiers qui rassemblent tous les liens sur un même sujet.',
      equipe: 'Pour l’équipe, les partenaires et le soutien au projet, voir <a href="{u}">la page À propos du site Pistolet ↗</a>.',
      mail: 'Par e-mail', mailTxt: 'Une question, une erreur repérée, une page introuvable ? Écrivez-nous.', reseaux: 'Sur les réseaux',
      avert: 'Les informations des sites MonTirSportif sont des conseils généraux destinés aux tireurs et aux entraîneurs. Elles ne remplacent pas un entraîneur, qui reste le meilleur moyen de progresser. Pour les règles de compétition, seuls les règlements officiels de l’ISSF et de la FFTir font foi.',
      cookies: 'Le guide ne dépose aucun cookie publicitaire. Nous mesurons l’audience avec Google Analytics pour savoir quelles pages sont lues et améliorer les sites. La langue choisie est gardée dans votre navigateur.',
      detail: 'Tout le détail, commun à tous les sites MonTirSportif :', conf: 'Confidentialité et cookies', ml: 'Mentions légales' },
    en: { titre: 'About the guide', lead: 'A passion for shooting and for sharing: every MonTirSportif page, easy to find.', somm: 'Contents',
      s: [['ap-site', 'The site', 'The guide', 'What it does'], ['ap-don', 'Support', 'To support the MonTirSportif project, you can make a donation', 'By bank transfer'], ['ap-famille', 'Our sites', 'The MonTirSportif family', 'Our sites'], ['ap-contact', 'Write to us', 'Contact and social media', 'Write to us'], ['avertissement', 'Please read', 'Disclaimer', 'Please read'], ['cookies', 'Privacy', 'Cookies and personal data', 'Privacy'], ['activite', 'Audience', 'MonTirSportif site activity', 'Audience']],
      site: 'MonTirSportif is a non-profit project run by a group of volunteer shooters. The guide gathers every page of its sites in one place, in 6 languages: a search, paths for your profile and topic files that bring together every link on one subject. Its list is rebuilt every night from the sites themselves.',
      equipe: 'For the team, partners and support for the project, see <a href="{u}">the About page of the Pistol site ↗</a>.',
      mail: 'By e-mail', mailTxt: 'A question, a mistake you spotted, a page you cannot find? Write to us.', reseaux: 'On social media',
      avert: 'The information on the MonTirSportif sites is general advice for shooters and coaches. It does not replace a coach, who remains the best way to progress. For competition rules, only the official ISSF and FFTir rules apply.',
      cookies: 'The guide sets no advertising cookies. We measure the audience with Google Analytics to know which pages are read and to improve the sites. The language you choose is kept in your browser.',
      detail: 'All the details, shared by every MonTirSportif site:', conf: 'Privacy and cookies', ml: 'Legal notice' },
    de: { titre: 'Über den Wegweiser', lead: 'Leidenschaft für das Schießen und das Teilen: alle MonTirSportif-Seiten, leicht zu finden.', somm: 'Inhalt',
      s: [['ap-site', 'Die Website', 'Der Wegweiser', 'Was er bietet'], ['ap-don', 'Unterstützen', 'Um das Projekt MonTirSportif zu unterstützen, können Sie spenden', 'Per Überweisung'], ['ap-famille', 'Unsere Websites', 'Die MonTirSportif-Familie', 'Unsere Websites'], ['ap-contact', 'Schreiben Sie uns', 'Kontakt und soziale Netzwerke', 'Schreiben Sie uns'], ['avertissement', 'Bitte lesen', 'Haftungsausschluss', 'Bitte lesen'], ['cookies', 'Datenschutz', 'Cookies und personenbezogene Daten', 'Datenschutz'], ['activite', 'Reichweite', 'Die Aktivität der MonTirSportif-Websites', 'Reichweite']],
      site: 'MonTirSportif ist ein gemeinnütziges Projekt einer Gruppe ehrenamtlicher Schützen. Der Wegweiser bündelt alle Seiten seiner Websites an einem Ort, in 6 Sprachen: eine Suche, Wege nach Ihrem Profil und Themenmappen, die alle Links zu einem Thema zusammenführen. Seine Liste wird jede Nacht aus den Websites selbst neu erstellt.',
      equipe: 'Zum Team, zu den Partnern und zur Unterstützung des Projekts siehe <a href="{u}">die Seite „Über uns“ der Website Pistole ↗</a>.',
      mail: 'Per E-Mail', mailTxt: 'Eine Frage, ein entdeckter Fehler, eine Seite, die Sie nicht finden? Schreiben Sie uns.', reseaux: 'In den sozialen Netzwerken',
      avert: 'Die Informationen der MonTirSportif-Websites sind allgemeine Ratschläge für Schützen und Trainer. Sie ersetzen keinen Trainer, der der beste Weg zum Fortschritt bleibt. Für Wettkampfregeln gelten allein die offiziellen Regeln der ISSF und der FFTir.',
      cookies: 'Der Wegweiser setzt keine Werbe-Cookies. Wir messen die Reichweite mit Google Analytics, um zu wissen, welche Seiten gelesen werden, und die Websites zu verbessern. Die gewählte Sprache bleibt in Ihrem Browser gespeichert.',
      detail: 'Alle Einzelheiten, gemeinsam für alle MonTirSportif-Websites:', conf: 'Datenschutz und Cookies', ml: 'Impressum' },
    es: { titre: 'Acerca de la guía', lead: 'La pasión por el tiro y por compartir: todas las páginas de MonTirSportif, fáciles de encontrar.', somm: 'Índice',
      s: [['ap-site', 'El sitio', 'La guía', 'Lo que hace'], ['ap-don', 'Apoyar', 'Para apoyar el proyecto MonTirSportif, puede hacer un donativo', 'Por transferencia'], ['ap-famille', 'Nuestros sitios', 'La familia MonTirSportif', 'Nuestros sitios'], ['ap-contact', 'Escríbanos', 'Contacto y redes', 'Escríbanos'], ['avertissement', 'A leer', 'Aviso', 'A leer'], ['cookies', 'Privacidad', 'Cookies y datos personales', 'Privacidad'], ['activite', 'Audiencia', 'La actividad de los sitios MonTirSportif', 'Audiencia']],
      site: 'MonTirSportif es un proyecto asociativo llevado por un colectivo de tiradores voluntarios. La guía reúne en un solo lugar todas las páginas de sus sitios, en 6 idiomas: una búsqueda, recorridos según su perfil y dosieres que agrupan todos los enlaces sobre un mismo tema. Su lista se reconstruye cada noche a partir de los propios sitios.',
      equipe: 'Para el equipo, los socios y el apoyo al proyecto, consulte <a href="{u}">la página Acerca de del sitio Pistola ↗</a>.',
      mail: 'Por correo electrónico', mailTxt: '¿Una pregunta, un error detectado, una página que no encuentra? Escríbanos.', reseaux: 'En las redes',
      avert: 'La información de los sitios MonTirSportif son consejos generales para tiradores y entrenadores. No sustituye a un entrenador, que sigue siendo la mejor manera de progresar. Para las reglas de competición, solo dan fe los reglamentos oficiales de la ISSF y de la FFTir.',
      cookies: 'La guía no instala ninguna cookie publicitaria. Medimos la audiencia con Google Analytics para saber qué páginas se leen y mejorar los sitios. El idioma elegido se guarda en su navegador.',
      detail: 'Todos los detalles, comunes a todos los sitios MonTirSportif:', conf: 'Privacidad y cookies', ml: 'Aviso legal' },
    it: { titre: 'Chi siamo: la guida', lead: 'La passione per il tiro e per la condivisione: tutte le pagine di MonTirSportif, facili da trovare.', somm: 'Indice',
      s: [['ap-site', 'Il sito', 'La guida', 'Cosa offre'], ['ap-don', 'Sostenere', 'Per sostenere il progetto MonTirSportif, puoi fare una donazione', 'Con bonifico'], ['ap-famille', 'I nostri siti', 'La famiglia MonTirSportif', 'I nostri siti'], ['ap-contact', 'Scrivici', 'Contatti e social', 'Scrivici'], ['avertissement', 'Da leggere', 'Avvertenza', 'Da leggere'], ['cookies', 'Privacy', 'Cookie e dati personali', 'Privacy'], ['activite', 'Pubblico', 'L’attività dei siti MonTirSportif', 'Pubblico']],
      site: 'MonTirSportif è un progetto associativo portato avanti da un gruppo di tiratori volontari. La guida riunisce in un unico posto tutte le pagine dei suoi siti, in 6 lingue: una ricerca, percorsi secondo il tuo profilo e dossier che raccolgono tutti i link su uno stesso tema. Il suo elenco viene ricostruito ogni notte a partire dai siti stessi.',
      equipe: 'Per il team, i partner e il sostegno al progetto, vedi <a href="{u}">la pagina Chi siamo del sito Pistola ↗</a>.',
      mail: 'Per e-mail', mailTxt: 'Una domanda, un errore trovato, una pagina introvabile? Scrivici.', reseaux: 'Sui social',
      avert: 'Le informazioni dei siti MonTirSportif sono consigli generali per tiratori e allenatori. Non sostituiscono un allenatore, che resta il modo migliore per progredire. Per le regole di gara fanno fede solo i regolamenti ufficiali dell’ISSF e della FFTir.',
      cookies: 'La guida non installa alcun cookie pubblicitario. Misuriamo il pubblico con Google Analytics per sapere quali pagine vengono lette e migliorare i siti. La lingua scelta resta salvata nel tuo browser.',
      detail: 'Tutti i dettagli, comuni a tutti i siti MonTirSportif:', conf: 'Privacy e cookie', ml: 'Note legali' },
    pt: { titre: 'Sobre o guia', lead: 'A paixão pelo tiro e pela partilha: todas as páginas MonTirSportif, fáceis de encontrar.', somm: 'Índice',
      s: [['ap-site', 'O site', 'O guia', 'O que faz'], ['ap-don', 'Apoiar', 'Para apoiar o projeto MonTirSportif, pode fazer um donativo', 'Por transferência'], ['ap-famille', 'Os nossos sites', 'A família MonTirSportif', 'Os nossos sites'], ['ap-contact', 'Escreva-nos', 'Contacto e redes sociais', 'Escreva-nos'], ['avertissement', 'A ler', 'Aviso', 'A ler'], ['cookies', 'Privacidade', 'Cookies e dados pessoais', 'Privacidade'], ['activite', 'Audiência', 'A atividade dos sites MonTirSportif', 'Audiência']],
      site: 'MonTirSportif é um projeto associativo levado a cabo por um coletivo de atiradores voluntários. O guia reúne num só lugar todas as páginas dos seus sites, em 6 línguas: uma pesquisa, percursos consoante o seu perfil e dossiês que juntam todas as ligações sobre um mesmo tema. A sua lista é reconstruída todas as noites a partir dos próprios sites.',
      equipe: 'Para a equipa, os parceiros e o apoio ao projeto, veja <a href="{u}">a página Sobre do site Pistola ↗</a>.',
      mail: 'Por e-mail', mailTxt: 'Uma pergunta, um erro encontrado, uma página que não encontra? Escreva-nos.', reseaux: 'Nas redes sociais',
      avert: 'As informações dos sites MonTirSportif são conselhos gerais para atiradores e treinadores. Não substituem um treinador, que continua a ser a melhor forma de progredir. Para as regras de competição, só fazem fé os regulamentos oficiais da ISSF e da FFTir.',
      cookies: 'O guia não instala nenhum cookie publicitário. Medimos a audiência com o Google Analytics para saber que páginas são lidas e melhorar os sites. A língua escolhida fica guardada no seu navegador.',
      detail: 'Todos os pormenores, comuns a todos os sites MonTirSportif:', conf: 'Privacidade e cookies', ml: 'Aviso legal' }
  };
  function $(s) { return document.querySelector(s); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function choisir() {
    if (LANGS.indexOf(window.MTS_GL) >= 0) return window.MTS_GL;  /* la langue de l’adresse (/en/, /de/…) */
    var q = (new URLSearchParams(location.search).get('lang') || '').toLowerCase(); if (LANGS.indexOf(q) >= 0) return q;
    var m = lsGet('mts-guide-lang'); if (LANGS.indexOf(m) >= 0) return m;
    var nav = (navigator.languages || [navigator.language || 'fr']).map(function (l) { return String(l).slice(0, 2).toLowerCase(); });
    for (var i = 0; i < nav.length; i++) if (LANGS.indexOf(nav[i]) >= 0) return nav[i];
    return 'fr';
  }
  var lang = choisir();

  /* nombre d'usagers de la base Supabase (fonction nb_usagers, voir outils/compteur.sql) : SQ · total, les chiffres seuls */
  var NB = null;
  function nbUsagers() {
    var el = $('#ap-nb'); if (!el) return;
    function montrer() { if (NB && NB.total > 0) { el.innerHTML = '<span title="SQ">' + NB.sq.toLocaleString(lang) + '</span> · <span title="Total">' + NB.total.toLocaleString(lang) + '</span>'; el.hidden = false; } }
    if (NB !== null) { montrer(); return; }
    var k = 'sb_publishable_7ebnCy3RhxWwxb75Jo8YBw_7hDN-Fkw';
    fetch('https://usubspvspiuqirugdurj.supabase.co/rest/v1/rpc/nb_usagers', { method: 'POST', headers: { apikey: k, 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (n) { NB = n && typeof n === 'object' ? { sq: Number(n.sq) || 0, total: Number(n.total) || 0 } : false; var e = $('#ap-nb'); if (e) { el = e; montrer(); } })
      .catch(function () {});
  }
  var DON = {
    fr: 'Vous pouvez faire un don à MonTirSportif par virement : IBAN <b>FR76 1009 6180 7000 0575 1110 147</b>, BIC <b>CMCIFRPP</b>, titulaire <b>MON TIR SPORTIF</b> (CIC Aix Jeanne d’Arc).',
    en: 'You can make a donation to MonTirSportif by bank transfer: IBAN <b>FR76 1009 6180 7000 0575 1110 147</b>, BIC <b>CMCIFRPP</b>, account holder <b>MON TIR SPORTIF</b> (CIC Aix Jeanne d’Arc).',
    de: 'Sie können MonTirSportif per Überweisung eine Spende zukommen lassen: IBAN <b>FR76 1009 6180 7000 0575 1110 147</b>, BIC <b>CMCIFRPP</b>, Kontoinhaber <b>MON TIR SPORTIF</b> (CIC Aix Jeanne d’Arc).',
    es: 'Puede hacer un donativo a MonTirSportif por transferencia: IBAN <b>FR76 1009 6180 7000 0575 1110 147</b>, BIC <b>CMCIFRPP</b>, titular <b>MON TIR SPORTIF</b> (CIC Aix Jeanne d’Arc).',
    it: 'Puoi fare una donazione a MonTirSportif con bonifico: IBAN <b>FR76 1009 6180 7000 0575 1110 147</b>, BIC <b>CMCIFRPP</b>, intestatario <b>MON TIR SPORTIF</b> (CIC Aix Jeanne d’Arc).',
    pt: 'Pode fazer um donativo ao MonTirSportif por transferência: IBAN <b>FR76 1009 6180 7000 0575 1110 147</b>, BIC <b>CMCIFRPP</b>, titular <b>MON TIR SPORTIF</b> (CIC Aix Jeanne d’Arc).',
  };
  function sec(t, i, corps) { var s = t.s[i]; return '<section id="' + s[0] + '" class="bloc ap">' + (s[1] === s[2] ? '' : '<div class="kicker">' + s[1] + '</div>') + '<h2>' + s[2] + '</h2>' + corps + '</section>'; }
  function rendre() {
    var li = LANGS.indexOf(lang), t = T[lang], p = lang === 'fr' ? '' : lang + '/';
    document.documentElement.lang = lang;
    document.title = t.titre + ' – MonTirSportif';
    $('#logo').src = 'img/logo' + (lang === 'fr' ? '' : '-' + lang) + '.webp';
    $('#ap-titre').textContent = t.titre; $('#ap-lead').textContent = t.lead;
    Array.prototype.forEach.call(document.querySelectorAll('#langues a'), function (a) { a.classList.toggle('on', a.dataset.l === lang); });
    var somm = '<nav class="somm" aria-label="' + t.somm + '"><p class="somm-t">' + t.somm + '</p><ul>' + t.s.filter(function (s) { return lang !== 'fr' || s[0] !== 'activite'; }).map(function (s) { return '<li><a href="#' + s[0] + '">' + s[2] + '</a>' + (s[3] === s[2] ? '' : '<span> — ' + s[3] + '</span>') + '</li>'; }).join('') + '</ul></nav>';
    var liens = ORDRE.map(function (s) {
      var tr = TRAD.indexOf(s) >= 0;
      return '<a href="https://' + s + '.montirsportif.com/' + (tr ? p : '') + '" target="_blank" rel="noopener"><b>' + SITE[li].replace('{}', NOM[s][li]) + '</b><small>' + s + '.montirsportif.com' + (tr || !li ? '' : ENFR[li]) + ' ↗</small></a>';
    }).concat(HIST.filter(function (h) { return lang === 'fr' || h[0].indexOf('bensport') < 0; }).map(function (h) { return '<a href="' + h[0].replace('{p}', p) + '" target="_blank" rel="noopener"><b>' + h[1] + '</b><small>' + h[2][li] + ' ↗</small></a>'; })).join('');
    var h = somm +
      sec(t, 0, '<p>' + t.site + '</p>' ) +
      sec(t, 1, '<p>' + DON[lang] + '</p>') +
      sec(t, 2, '<div class="links">' + liens + '</div><p>' + t.equipe.replace('{u}', 'https://pistol.montirsportif.com/' + p + 'a-propos.html') + '</p>') +
      sec(t, 3, '<div class="ap-2"><div class="pg"><b>' + t.mail + '</b><p><a href="mailto:contact@MonTirSportif.fr"><b>contact@MonTirSportif.fr</b></a></p><p>' + t.mailTxt + '</p></div>' +
        '<div class="pg"><b>' + t.reseaux + '</b><p><a href="https://www.youtube.com/@montirsportif" target="_blank" rel="noopener">YouTube ↗</a> · <a href="https://www.facebook.com/montirsportif" target="_blank" rel="noopener">Facebook ↗</a> · <a href="https://www.instagram.com/montirsportif/" target="_blank" rel="noopener">Instagram ↗</a> · <a href="https://www.tiktok.com/@montirsportif" target="_blank" rel="noopener">TikTok ↗</a></p></div></div>') +
      sec(t, 4, '<p>' + t.avert + '</p>') +
      sec(t, 5, '<p>' + t.cookies + '</p><p>' + t.detail + ' <a href="https://pistol.montirsportif.com/' + p + 'confidentialite.html">' + t.conf + '</a> · <a href="https://pistol.montirsportif.com/' + p + 'mentions-legales.html">' + t.ml + '</a>.</p>') +
      /* français : lien discret vers la sous-page activite.html ; les autres langues gardent le tableau ici jusqu'à sa traduction */
      (lang === 'fr' ? '<p id="activite" class="ap-act"><a class="lien-discret" href="activite.html">Activité des sites</a></p>' : sec(t, 6, '<div data-mts-activite data-sans-titre data-historiques data-complet hidden></div><p id="ap-nb" class="ap-nb" hidden></p>'))
    $('#ap-corps').innerHTML = h;
    if (lang === 'fr') return;
    nbUsagers();
    if (window.mtsActivite) window.mtsActivite();
    else if (!document.getElementById('mts-act-js')) { var sc = document.createElement('script'); sc.id = 'mts-act-js'; sc.src = 'https://prep.montirsportif.com/js/activite.js?v=9'; document.head.appendChild(sc); }
  }
  $('#langues').addEventListener('click', function (e) {
    var a = e.target.closest('a[data-l]'); if (!a) return; e.preventDefault();
    lang = a.dataset.l; lsSet('mts-guide-lang', lang);
    var u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(null, '', u);
    if (window.mtsActivite) { var s = document.getElementById('mts-act-js'); if (s) s.remove(); window.mtsActivite = null; }
    rendre();
  });
  rendre();
})();
