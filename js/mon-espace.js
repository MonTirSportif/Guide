/* Guide MonTirSportif : page « Mon espace » (mon-espace.html).
   Rejoindre MonTirSportif (compte par lien reçu par mail, même base que le groupe SQ Air),
   le groupe des utilisateurs SQ Air, le résumé des favoris ; et sur favoris.html (data-page="favoris") la gestion des favoris (voir, ouvrir, trier, renommer, supprimer,
   exporter, importer). Les favoris vivent dans le navigateur (js/favoris.js) et, une fois connecté,
   sont synchronisés avec la table « favoris » (outils/favoris.sql). */
(function () {
  'use strict';
  var F = window.MTS_FAV; if (!F) return;
  /* deux pages : « Mon espace » (résumé des favoris) et « Mes favoris » (favoris.html : la liste complète) */
  var PAGE = document.body.getAttribute('data-page') === 'favoris' ? 'favoris' : 'espace';
  if (PAGE === 'espace' && location.hash === '#favoris') { location.replace((document.querySelector('base[href]') ? location.pathname.replace(/mon-espace\.html$/, '') : '') + 'favoris.html'); return; }
  var LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
  var SB_URL = 'https://usubspvspiuqirugdurj.supabase.co';
  var SB_KEY = 'sb_publishable_7ebnCy3RhxWwxb75Jo8YBw_7hDN-Fkw';

  var T = {
    fr: {
      titre: 'Mon espace', lead: 'Rejoignez MonTirSportif gratuitement et gardez vos pages préférées de tous les sites au même endroit.',
      j_k: 'Mon compte MonTirSportif', j_t: 'Un compte pour tous les sites', j_p: 'Indiquez votre adresse mail : vous recevrez un lien de connexion, sans mot de passe à retenir. Vos favoris vous suivront alors sur tous vos appareils.',
      j_sans: 'Sans compte, vos favoris restent dans ce navigateur.', email: 'Adresse mail', envoyer: 'Recevoir le lien',
      envoye: 'C’est envoyé ! Ouvrez le mail de MonTirSportif et touchez le lien. Pensez à regarder dans les indésirables.',
      connecte: 'Connecté avec ', deco: 'Se déconnecter', gerer: 'Gérer votre compte', gerer_s: 'Profil, suppression du compte',
      sync_ok: 'Favoris synchronisés avec votre compte.', sync_en: 'Synchronisation…', sync_off: 'La synchronisation des favoris n’est pas encore activée : ils restent dans ce navigateur.',
      sync_err: 'Synchronisation impossible pour le moment : vos favoris restent dans ce navigateur. ', err: 'Une erreur est survenue : ', horsligne: 'Le compte n’est pas disponible pour le moment (connexion ?). Vos favoris restent dans ce navigateur.',
      g_k: 'Entre tireurs', g_t: 'Le groupe des utilisateurs SQ Air', g_p: 'Vous vous entraînez sur la SQ Air ? Rejoignez les tireurs qui partagent leurs exercices, leurs astuces et leurs questions sur l’application, d’un club à l’autre.',
      g_l: 'Rejoindre le groupe', g_s: 'Ce qu’on y fait, comment s’inscrire, les règles →',
      g_w: 'En cours de construction',
      c_k: 'En compétition', c_t: 'Le 49e Championnat de France 10/18 m', c_p: 'Du 8 au 13 février 2027 à Châlons-en-Champagne : retrouvez qui tire quand, gardez vos séries avec ☆ et ajoutez-les à votre agenda.',
      c_l: 'Voir le championnat et le plan de tir', c_s: 'Disciplines, plan de tir, Mes séries, accès →',
      f_t: 'Mes favoris', f_s: 'Touchez ☆ à côté d’une page du guide pour l’ajouter ici.', vide: 'Aucun favori pour l’instant. Touchez ☆ à côté d’une page du guide (accueil, dossiers, toutes les pages) pour la garder ici.',
      chercher: 'Chercher dans mes favoris', tri: 'Trier', t_moi: 'Mon ordre', t_rec: 'Les plus récents', t_az: 'De A à Z', t_site: 'Par site',
      monter: 'Monter', descendre: 'Descendre', renommer: 'Renommer', suppr: 'Supprimer', ajoute_le: 'ajouté le ', aucun: 'Aucun favori ne correspond.',
      a_t: 'Ajouter une page', a_p: 'Collez l’adresse d’une page d’un site MonTirSportif.', a_b: 'Ajouter', a_err: 'Adresse invalide : seules les pages des sites MonTirSportif (….montirsportif.com) sont acceptées.', a_deja: 'Cette page est déjà dans vos favoris.', a_ok: 'Ajouté.',
      exp: 'Exporter', imp: 'Importer', imp_ok: ' favori(s) importé(s).', imp_err: 'Ce fichier n’est pas un export de favoris MonTirSportif.', tout: 'Tout supprimer', tout_c: 'Confirmer : tout supprimer ?', n: ' favori(s)', annule: 'Annuler'
    },
    en: {
      titre: 'My space', lead: 'Join MonTirSportif for free and keep your favourite pages from every site in one place.',
      j_k: 'My MonTirSportif account', j_t: 'One account for every site', j_p: 'Enter your email address: you will receive a sign-in link, no password to remember. Your favourites will then follow you on all your devices.',
      j_sans: 'Without an account, your favourites stay in this browser.', email: 'Email address', envoyer: 'Get the link',
      envoye: 'Sent! Open the MonTirSportif email and tap the link. Remember to check your spam folder.',
      connecte: 'Signed in as ', deco: 'Sign out', gerer: 'Manage your account', gerer_s: 'Profile, account deletion',
      sync_ok: 'Favourites synced with your account.', sync_en: 'Syncing…', sync_off: 'Favourite syncing is not enabled yet: they stay in this browser.',
      sync_err: 'Syncing is not possible right now: your favourites stay in this browser. ', err: 'An error occurred: ', horsligne: 'The account is not available right now (connection?). Your favourites stay in this browser.',
      g_k: 'Between shooters', g_t: 'The SQ Air users group', g_p: 'Do you train on the SQ Air? Join the shooters who share their exercises, tips and questions about the app, from one club to another.',
      g_l: 'Join the group', g_s: 'What we do, how to sign up, the rules →',
      g_w: 'Under construction',
      c_k: 'In competition', c_t: 'The 49th French 10/18 m Championships', c_p: 'From 8 to 13 February 2027 in Châlons-en-Champagne: find out who shoots when, keep your series with ☆ and add them to your calendar.',
      c_l: 'See the championships and the firing schedule', c_s: 'Events, firing schedule, My series, access (in French) →',
      f_t: 'My favourites', f_s: 'Tap ☆ next to a page in the guide to add it here.', vide: 'No favourites yet. Tap ☆ next to a page in the guide (home, collections, all pages) to keep it here.',
      chercher: 'Search my favourites', tri: 'Sort', t_moi: 'My order', t_rec: 'Most recent', t_az: 'A to Z', t_site: 'By site',
      monter: 'Move up', descendre: 'Move down', renommer: 'Rename', suppr: 'Delete', ajoute_le: 'added on ', aucun: 'No favourite matches.',
      a_t: 'Add a page', a_p: 'Paste the address of a page from a MonTirSportif site.', a_b: 'Add', a_err: 'Invalid address: only pages from MonTirSportif sites (….montirsportif.com) are accepted.', a_deja: 'This page is already in your favourites.', a_ok: 'Added.',
      exp: 'Export', imp: 'Import', imp_ok: ' favourite(s) imported.', imp_err: 'This file is not a MonTirSportif favourites export.', tout: 'Delete all', tout_c: 'Confirm: delete all?', n: ' favourite(s)', annule: 'Cancel'
    },
    de: {
      titre: 'Mein Bereich', lead: 'Werden Sie kostenlos Mitglied bei MonTirSportif und behalten Sie Ihre Lieblingsseiten aller Websites an einem Ort.',
      j_k: 'Mein MonTirSportif-Konto', j_t: 'Ein Konto für alle Websites', j_p: 'Geben Sie Ihre E-Mail-Adresse ein: Sie erhalten einen Anmeldelink, ohne Passwort. Ihre Favoriten begleiten Sie dann auf allen Geräten.',
      j_sans: 'Ohne Konto bleiben Ihre Favoriten in diesem Browser.', email: 'E-Mail-Adresse', envoyer: 'Link erhalten',
      envoye: 'Gesendet! Öffnen Sie die E-Mail von MonTirSportif und tippen Sie auf den Link. Schauen Sie auch im Spam-Ordner nach.',
      connecte: 'Angemeldet als ', deco: 'Abmelden', gerer: 'Konto verwalten', gerer_s: 'Profil, Konto löschen',
      sync_ok: 'Favoriten mit Ihrem Konto synchronisiert.', sync_en: 'Synchronisierung…', sync_off: 'Die Synchronisierung der Favoriten ist noch nicht aktiviert: Sie bleiben in diesem Browser.',
      sync_err: 'Synchronisierung derzeit nicht möglich: Ihre Favoriten bleiben in diesem Browser. ', err: 'Ein Fehler ist aufgetreten: ', horsligne: 'Das Konto ist gerade nicht erreichbar (Verbindung?). Ihre Favoriten bleiben in diesem Browser.',
      g_k: 'Unter Schützen', g_t: 'Die SQ-Air-Nutzergruppe', g_p: 'Sie trainieren mit der SQ Air? Schließen Sie sich den Schützen an, die Übungen, Tipps und Fragen zur App austauschen, von Verein zu Verein.',
      g_l: 'Der Gruppe beitreten', g_s: 'Was wir machen, Anmeldung, Regeln →',
      g_w: 'Im Aufbau',
      c_k: 'Im Wettkampf', c_t: 'Die 49. Französische Meisterschaft 10/18 m', c_p: 'Vom 8. bis 13. Februar 2027 in Châlons-en-Champagne: sehen Sie, wer wann schießt, behalten Sie Ihre Serien mit ☆ und fügen Sie sie Ihrem Kalender hinzu.',
      c_l: 'Meisterschaft und Schießplan ansehen', c_s: 'Disziplinen, Schießplan, Meine Serien, Anfahrt (auf Französisch) →',
      f_t: 'Meine Favoriten', f_s: 'Tippen Sie auf ☆ neben einer Seite des Wegweisers, um sie hier hinzuzufügen.', vide: 'Noch keine Favoriten. Tippen Sie auf ☆ neben einer Seite des Wegweisers (Start, Sammlungen, alle Seiten), um sie hier zu behalten.',
      chercher: 'In meinen Favoriten suchen', tri: 'Sortieren', t_moi: 'Meine Reihenfolge', t_rec: 'Neueste zuerst', t_az: 'Von A bis Z', t_site: 'Nach Website',
      monter: 'Nach oben', descendre: 'Nach unten', renommer: 'Umbenennen', suppr: 'Löschen', ajoute_le: 'hinzugefügt am ', aucun: 'Kein Favorit passt.',
      a_t: 'Eine Seite hinzufügen', a_p: 'Fügen Sie die Adresse einer Seite einer MonTirSportif-Website ein.', a_b: 'Hinzufügen', a_err: 'Ungültige Adresse: Nur Seiten der MonTirSportif-Websites (….montirsportif.com) werden akzeptiert.', a_deja: 'Diese Seite ist bereits in Ihren Favoriten.', a_ok: 'Hinzugefügt.',
      exp: 'Exportieren', imp: 'Importieren', imp_ok: ' Favorit(en) importiert.', imp_err: 'Diese Datei ist kein MonTirSportif-Favoritenexport.', tout: 'Alle löschen', tout_c: 'Bestätigen: alle löschen?', n: ' Favorit(en)', annule: 'Abbrechen'
    },
    es: {
      titre: 'Mi espacio', lead: 'Únase gratis a MonTirSportif y guarde sus páginas favoritas de todos los sitios en un solo lugar.',
      j_k: 'Mi cuenta MonTirSportif', j_t: 'Una cuenta para todos los sitios', j_p: 'Indique su correo electrónico: recibirá un enlace de conexión, sin contraseña que recordar. Sus favoritos le seguirán en todos sus dispositivos.',
      j_sans: 'Sin cuenta, sus favoritos se quedan en este navegador.', email: 'Correo electrónico', envoyer: 'Recibir el enlace',
      envoye: '¡Enviado! Abra el correo de MonTirSportif y toque el enlace. Revise también la carpeta de correo no deseado.',
      connecte: 'Conectado con ', deco: 'Cerrar sesión', gerer: 'Gestionar su cuenta', gerer_s: 'Perfil, eliminación de la cuenta',
      sync_ok: 'Favoritos sincronizados con su cuenta.', sync_en: 'Sincronizando…', sync_off: 'La sincronización de favoritos aún no está activada: se quedan en este navegador.',
      sync_err: 'No es posible sincronizar por ahora: sus favoritos se quedan en este navegador. ', err: 'Se ha producido un error: ', horsligne: 'La cuenta no está disponible por ahora (¿conexión?). Sus favoritos se quedan en este navegador.',
      g_k: 'Entre tiradores', g_t: 'El grupo de usuarios SQ Air', g_p: '¿Entrena con la SQ Air? Únase a los tiradores que comparten ejercicios, trucos y preguntas sobre la aplicación, de un club a otro.',
      g_l: 'Unirse al grupo', g_s: 'Qué hacemos, cómo inscribirse, las normas →',
      g_w: 'En construcción',
      c_k: 'En competición', c_t: 'El 49.º Campeonato de Francia 10/18 m', c_p: 'Del 8 al 13 de febrero de 2027 en Châlons-en-Champagne: vea quién tira y cuándo, guarde sus series con ☆ y añádalas a su agenda.',
      c_l: 'Ver el campeonato y el plan de tiro', c_s: 'Disciplinas, plan de tiro, Mis series, acceso (en francés) →',
      f_t: 'Mis favoritos', f_s: 'Toque ☆ junto a una página de la guía para añadirla aquí.', vide: 'Aún no hay favoritos. Toque ☆ junto a una página de la guía (inicio, dossiers, todas las páginas) para guardarla aquí.',
      chercher: 'Buscar en mis favoritos', tri: 'Ordenar', t_moi: 'Mi orden', t_rec: 'Los más recientes', t_az: 'De la A a la Z', t_site: 'Por sitio',
      monter: 'Subir', descendre: 'Bajar', renommer: 'Renombrar', suppr: 'Eliminar', ajoute_le: 'añadido el ', aucun: 'Ningún favorito coincide.',
      a_t: 'Añadir una página', a_p: 'Pegue la dirección de una página de un sitio MonTirSportif.', a_b: 'Añadir', a_err: 'Dirección no válida: solo se aceptan páginas de los sitios MonTirSportif (….montirsportif.com).', a_deja: 'Esta página ya está en sus favoritos.', a_ok: 'Añadido.',
      exp: 'Exportar', imp: 'Importar', imp_ok: ' favorito(s) importado(s).', imp_err: 'Este archivo no es una exportación de favoritos de MonTirSportif.', tout: 'Eliminar todo', tout_c: 'Confirmar: ¿eliminar todo?', n: ' favorito(s)', annule: 'Cancelar'
    },
    it: {
      titre: 'Il mio spazio', lead: 'Unisciti gratuitamente a MonTirSportif e tieni le tue pagine preferite di tutti i siti in un unico posto.',
      j_k: 'Il mio account MonTirSportif', j_t: 'Un account per tutti i siti', j_p: 'Inserisci il tuo indirizzo email: riceverai un link di accesso, senza password da ricordare. I tuoi preferiti ti seguiranno su tutti i tuoi dispositivi.',
      j_sans: 'Senza account, i tuoi preferiti restano in questo browser.', email: 'Indirizzo email', envoyer: 'Ricevi il link',
      envoye: 'Inviato! Apri l’email di MonTirSportif e tocca il link. Controlla anche la cartella spam.',
      connecte: 'Connesso come ', deco: 'Esci', gerer: 'Gestisci il tuo account', gerer_s: 'Profilo, eliminazione dell’account',
      sync_ok: 'Preferiti sincronizzati con il tuo account.', sync_en: 'Sincronizzazione…', sync_off: 'La sincronizzazione dei preferiti non è ancora attiva: restano in questo browser.',
      sync_err: 'Sincronizzazione al momento impossibile: i tuoi preferiti restano in questo browser. ', err: 'Si è verificato un errore: ', horsligne: 'L’account non è disponibile al momento (connessione?). I tuoi preferiti restano in questo browser.',
      g_k: 'Tra tiratori', g_t: 'Il gruppo utenti SQ Air', g_p: 'Ti alleni con la SQ Air? Unisciti ai tiratori che condividono esercizi, consigli e domande sull’app, da un club all’altro.',
      g_l: 'Unisciti al gruppo', g_s: 'Cosa facciamo, come iscriversi, le regole →',
      g_w: 'In costruzione',
      c_k: 'In gara', c_t: 'Il 49° Campionato di Francia 10/18 m', c_p: 'Dall’8 al 13 febbraio 2027 a Châlons-en-Champagne: scopri chi tira e quando, tieni le tue serie con ☆ e aggiungile al calendario.',
      c_l: 'Vedi il campionato e il piano di tiro', c_s: 'Discipline, piano di tiro, Le mie serie, accesso (in francese) →',
      f_t: 'I miei preferiti', f_s: 'Tocca ☆ accanto a una pagina della guida per aggiungerla qui.', vide: 'Ancora nessun preferito. Tocca ☆ accanto a una pagina della guida (home, raccolte, tutte le pagine) per tenerla qui.',
      chercher: 'Cerca nei miei preferiti', tri: 'Ordina', t_moi: 'Il mio ordine', t_rec: 'I più recenti', t_az: 'Dalla A alla Z', t_site: 'Per sito',
      monter: 'Sposta su', descendre: 'Sposta giù', renommer: 'Rinomina', suppr: 'Elimina', ajoute_le: 'aggiunto il ', aucun: 'Nessun preferito corrisponde.',
      a_t: 'Aggiungi una pagina', a_p: 'Incolla l’indirizzo di una pagina di un sito MonTirSportif.', a_b: 'Aggiungi', a_err: 'Indirizzo non valido: sono accettate solo le pagine dei siti MonTirSportif (….montirsportif.com).', a_deja: 'Questa pagina è già nei tuoi preferiti.', a_ok: 'Aggiunto.',
      exp: 'Esporta', imp: 'Importa', imp_ok: ' preferito/i importato/i.', imp_err: 'Questo file non è un’esportazione di preferiti MonTirSportif.', tout: 'Elimina tutto', tout_c: 'Conferma: eliminare tutto?', n: ' preferito/i', annule: 'Annulla'
    },
    pt: {
      titre: 'O meu espaço', lead: 'Junte-se gratuitamente ao MonTirSportif e guarde as suas páginas favoritas de todos os sites num só lugar.',
      j_k: 'A minha conta MonTirSportif', j_t: 'Uma conta para todos os sites', j_p: 'Indique o seu e-mail: receberá uma ligação de acesso, sem palavra-passe para lembrar. Os seus favoritos acompanham-no em todos os dispositivos.',
      j_sans: 'Sem conta, os seus favoritos ficam neste navegador.', email: 'Endereço de e-mail', envoyer: 'Receber a ligação',
      envoye: 'Enviado! Abra o e-mail do MonTirSportif e toque na ligação. Veja também a pasta de spam.',
      connecte: 'Ligado como ', deco: 'Terminar sessão', gerer: 'Gerir a sua conta', gerer_s: 'Perfil, eliminação da conta',
      sync_ok: 'Favoritos sincronizados com a sua conta.', sync_en: 'A sincronizar…', sync_off: 'A sincronização dos favoritos ainda não está ativa: ficam neste navegador.',
      sync_err: 'Sincronização impossível de momento: os seus favoritos ficam neste navegador. ', err: 'Ocorreu um erro: ', horsligne: 'A conta não está disponível de momento (ligação?). Os seus favoritos ficam neste navegador.',
      g_k: 'Entre atiradores', g_t: 'O grupo de utilizadores SQ Air', g_p: 'Treina com a SQ Air? Junte-se aos atiradores que partilham exercícios, dicas e perguntas sobre a aplicação, de um clube para outro.',
      g_l: 'Juntar-se ao grupo', g_s: 'O que fazemos, como se inscrever, as regras →',
      g_w: 'Em construção',
      c_k: 'Em competição', c_t: 'O 49.º Campeonato de França 10/18 m', c_p: 'De 8 a 13 de fevereiro de 2027 em Châlons-en-Champagne: veja quem atira e quando, guarde as suas séries com ☆ e adicione-as à agenda.',
      c_l: 'Ver o campeonato e o plano de tiro', c_s: 'Disciplinas, plano de tiro, As minhas séries, acesso (em francês) →',
      f_t: 'Os meus favoritos', f_s: 'Toque em ☆ ao lado de uma página do guia para a adicionar aqui.', vide: 'Ainda não há favoritos. Toque em ☆ ao lado de uma página do guia (início, dossiês, todas as páginas) para a guardar aqui.',
      chercher: 'Pesquisar nos meus favoritos', tri: 'Ordenar', t_moi: 'A minha ordem', t_rec: 'Os mais recentes', t_az: 'De A a Z', t_site: 'Por site',
      monter: 'Subir', descendre: 'Descer', renommer: 'Mudar o nome', suppr: 'Eliminar', ajoute_le: 'adicionado a ', aucun: 'Nenhum favorito corresponde.',
      a_t: 'Adicionar uma página', a_p: 'Cole o endereço de uma página de um site MonTirSportif.', a_b: 'Adicionar', a_err: 'Endereço inválido: só são aceites páginas dos sites MonTirSportif (….montirsportif.com).', a_deja: 'Esta página já está nos seus favoritos.', a_ok: 'Adicionado.',
      exp: 'Exportar', imp: 'Importar', imp_ok: ' favorito(s) importado(s).', imp_err: 'Este ficheiro não é uma exportação de favoritos MonTirSportif.', tout: 'Eliminar tudo', tout_c: 'Confirmar: eliminar tudo?', n: ' favorito(s)', annule: 'Cancelar'
    }
  };

  /* textes des deux pages pour les favoris (résumé dans Mon espace, compte dans Mes favoris) */
  var X = {"fr": {"fg": "Gérer mes favoris", "r_s": "Touchez ☆ à côté d’une page du guide, ou ☆ Favori en haut d’une page des sites, pour la garder ici.", "r_l": "Gérer mes favoris", "r_ls": "Mode d’emploi, vidéo, trier, renommer, exporter →", "r_plus": "… et {n} autre(s)", "fc_co": "Vos favoris sont synchronisés avec votre compte : vous les retrouvez sur tous vos appareils.", "fc_sans": "Sans compte, vos favoris restent dans ce navigateur.", "fc_b": "Créer mon compte gratuit"}, "en": {"fg": "Manage my favourites", "r_s": "Tap ☆ next to a page in the guide, or ☆ Favourite at the top of a page on the sites, to keep it here.", "r_l": "Manage my favourites", "r_ls": "How-to, video, sort, rename, export →", "r_plus": "… and {n} more", "fc_co": "Your favourites are synced with your account: you find them on all your devices.", "fc_sans": "Without an account, your favourites stay in this browser.", "fc_b": "Create my free account"}, "de": {"fg": "Meine Favoriten verwalten", "r_s": "Tippen Sie auf ☆ neben einer Seite des Wegweisers oder oben auf einer Seite der Websites auf ☆ Favorit, um sie hier zu behalten.", "r_l": "Meine Favoriten verwalten", "r_ls": "Anleitung, Video, sortieren, umbenennen, exportieren →", "r_plus": "… und {n} weitere", "fc_co": "Ihre Favoriten sind mit Ihrem Konto synchronisiert: Sie finden sie auf allen Geräten.", "fc_sans": "Ohne Konto bleiben Ihre Favoriten in diesem Browser.", "fc_b": "Kostenloses Konto erstellen"}, "es": {"fg": "Gestionar mis favoritos", "r_s": "Toque ☆ junto a una página de la guía, o ☆ Favorito arriba de una página de los sitios, para guardarla aquí.", "r_l": "Gestionar mis favoritos", "r_ls": "Instrucciones, vídeo, ordenar, renombrar, exportar →", "r_plus": "… y {n} más", "fc_co": "Sus favoritos están sincronizados con su cuenta: los encuentra en todos sus dispositivos.", "fc_sans": "Sin cuenta, sus favoritos se quedan en este navegador.", "fc_b": "Crear mi cuenta gratuita"}, "it": {"fg": "Gestisci i miei preferiti", "r_s": "Tocca ☆ accanto a una pagina della guida, o ☆ Preferito in cima a una pagina dei siti, per tenerla qui.", "r_l": "Gestisci i miei preferiti", "r_ls": "Istruzioni, video, ordina, rinomina, esporta →", "r_plus": "… e altri {n}", "fc_co": "I tuoi preferiti sono sincronizzati con il tuo account: li ritrovi su tutti i dispositivi.", "fc_sans": "Senza account, i tuoi preferiti restano in questo browser.", "fc_b": "Crea il mio account gratuito"}, "pt": {"fg": "Gerir os meus favoritos", "r_s": "Toque em ☆ ao lado de uma página do guia, ou em ☆ Favorito no topo de uma página dos sites, para a guardar aqui.", "r_l": "Gerir os meus favoritos", "r_ls": "Instruções, vídeo, ordenar, mudar o nome, exportar →", "r_plus": "… e mais {n}", "fc_co": "Os seus favoritos estão sincronizados com a sua conta: encontra-os em todos os dispositivos.", "fc_sans": "Sem conta, os seus favoritos ficam neste navegador.", "fc_b": "Criar a minha conta gratuita"}};
  Object.keys(X).forEach(function (l) { Object.keys(X[l]).forEach(function (k) { T[l][k] = X[l][k]; }); });

  function $(s) { return document.querySelector(s); }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function choisir() {
    if (LANGS.indexOf(window.MTS_GL) >= 0) return window.MTS_GL;
    return 'fr';
  }
  var lang = choisir(), li = LANGS.indexOf(lang), t = T[lang];
  document.documentElement.lang = lang;
  var logo = $('#logo'); if (logo) logo.src = 'img/logo' + (lang === 'fr' ? '' : '-' + lang) + '.webp';
  var tri = 'moi', filtre = '', edition = null;

  /* ---------- textes fixes ---------- */
  function textes() {
    if (PAGE === 'favoris') {
      document.title = (window.MTS_FP ? window.MTS_FP.titre : t.f_t) + ' – ' + ({ fr: 'Le guide MonTirSportif', en: 'The MonTirSportif guide', de: 'Der MonTirSportif-Wegweiser', es: 'La guía MonTirSportif', it: 'La guida MonTirSportif', pt: 'O guia MonTirSportif' })[lang];
      $('#f-t').textContent = t.fg; $('#f-s').textContent = window.MTS_FP ? window.MTS_FP.f_s : '';
      return;
    }
    document.title = t.titre + ' – ' + ({ fr: 'Le guide MonTirSportif', en: 'The MonTirSportif guide', de: 'Der MonTirSportif-Wegweiser', es: 'La guía MonTirSportif', it: 'La guida MonTirSportif', pt: 'O guia MonTirSportif' })[lang];
    $('#me-titre').textContent = t.titre; $('#me-lead').textContent = t.lead;
    $('#g-w').textContent = '🚧 ' + t.g_w;
    $('#g-k').textContent = t.g_k; $('#g-t').textContent = t.g_t; $('#g-p').textContent = t.g_p;
    var g = $('#g-lien'); g.href = 'https://sq.montirsportif.com/' + (lang === 'fr' ? '' : lang + '/') + 'groupe-utilisateurs.html';
    g.querySelector('b').textContent = t.g_l; g.querySelector('small').textContent = t.g_s;
    $('#c-k').textContent = t.c_k; $('#c-t').textContent = t.c_t; $('#c-p').textContent = t.c_p;
    var c = $('#c-lien'); c.querySelector('b').textContent = t.c_l; c.querySelector('small').textContent = t.c_s;
    $('#f-t').textContent = t.f_t; $('#f-s').textContent = t.r_s;
  }
  /* Mon espace : les 5 premiers favoris et le lien vers la page « Mes favoris » */
  function rendreResume() {
    var l = F.list(), p = document.querySelector('base[href]') ? lang + '/' : '';
    $('#f-n').textContent = l.length ? l.length + t.n : '';
    var h = l.length ? '<ul class="me-fl">' + l.slice(0, 5).map(function (f) {
      var s = F.site(f.s, li);
      return '<li class="me-f"><div class="me-fi"><a href="' + esc(f.u) + '"><span class="pg-s" style="--c:' + s.c + '">' + esc(s.nom) + '</span><b>' + esc(f.t) + '</b></a></div></li>';
    }).join('') + '</ul>' + (l.length > 5 ? '<p class="me-note">' + esc(t.r_plus.replace('{n}', l.length - 5)) + '</p>' : '')
      : '<p class="me-vide">' + esc(t.vide) + '</p>';
    $('#f-liste').innerHTML = h;
    $('#f-ajout').innerHTML = '<div class="me-links"><a href="' + p + 'favoris.html"><b>★ ' + esc(t.r_l) + '</b><small>' + esc(t.r_ls) + '</small></a></div>';
  }

  /* ---------- favoris ---------- */
  function date(iso) { try { return new Date(iso).toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } }
  function vue() {
    var l = F.list().map(function (f, i) { f.i = i; return f; });
    if (filtre) {
      var q = filtre.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      l = l.filter(function (f) { return (f.t + ' ' + f.u + ' ' + F.site(f.s, li).nom).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').indexOf(q) >= 0; });
    }
    if (tri === 'rec') l.sort(function (a, b) { return String(b.a).localeCompare(String(a.a)); });
    if (tri === 'az') l.sort(function (a, b) { return a.t.localeCompare(b.t, lang, { sensitivity: 'base' }); });
    if (tri === 'site') l.sort(function (a, b) { return F.site(a.s, li).nom.localeCompare(F.site(b.s, li).nom, lang) || a.i - b.i; });
    return l;
  }
  function rendreFavoris() {
    if (PAGE === 'espace') { rendreResume(); return; }
    var tous = F.list(), l = vue(), bouge = tri === 'moi' && !filtre;
    $('#f-n').textContent = tous.length ? tous.length + t.n : '';
    $('#f-outils').hidden = !tous.length;
    $('#f-tout').hidden = !tous.length; $('#f-exp').hidden = !tous.length;
    if (!tous.length) { $('#f-liste').innerHTML = '<p class="me-vide">' + esc(t.vide) + '</p>'; return; }
    if (!l.length) { $('#f-liste').innerHTML = '<p class="me-vide">' + esc(t.aucun) + '</p>'; return; }
    $('#f-liste').innerHTML = '<ul class="me-fl">' + l.map(function (f, k) {
      var s = F.site(f.s, li), u = esc(f.u);
      var titre = edition === f.u
        ? '<input class="me-ren" data-u="' + u + '" value="' + esc(f.t) + '" maxlength="300" aria-label="' + esc(t.renommer) + '">'
        : '<a href="' + u + '"><span class="pg-s" style="--c:' + s.c + '">' + esc(s.nom) + '</span><b>' + esc(f.t) + '</b></a>';
      return '<li class="me-f">' + '<div class="me-fi">' + titre +
        '<small>' + esc(f.u.replace(/^https:\/\//, '')) + (f.a ? ' · ' + esc(t.ajoute_le + date(f.a)) : '') + '</small></div>' +
        '<div class="me-act">' +
        (bouge ? '<button type="button" data-a="haut" data-u="' + u + '" title="' + esc(t.monter) + '" aria-label="' + esc(t.monter) + '"' + (f.i === 0 ? ' disabled' : '') + '>↑</button>' +
          '<button type="button" data-a="bas" data-u="' + u + '" title="' + esc(t.descendre) + '" aria-label="' + esc(t.descendre) + '"' + (f.i === tous.length - 1 ? ' disabled' : '') + '>↓</button>' : '') +
        '<button type="button" data-a="ren" data-u="' + u + '" title="' + esc(t.renommer) + '" aria-label="' + esc(t.renommer) + '">✎</button>' +
        '<button type="button" class="me-x" data-a="suppr" data-u="' + u + '" title="' + esc(t.suppr) + '" aria-label="' + esc(t.suppr) + '">✕</button>' +
        '</div></li>';
    }).join('') + '</ul>';
    var r = $('.me-ren'); if (r) { r.focus(); r.select(); }
  }
  function outilsFavoris() {
    $('#f-outils').innerHTML = '<input type="search" id="f-q" placeholder="' + esc(t.chercher) + '" aria-label="' + esc(t.chercher) + '">' +
      '<label class="me-tri">' + esc(t.tri) + ' <select id="f-tri">' + [['moi', t.t_moi], ['rec', t.t_rec], ['az', t.t_az], ['site', t.t_site]].map(function (o) { return '<option value="' + o[0] + '">' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
    $('#f-ajout').innerHTML = '<h3>' + esc(t.a_t) + '</h3><p class="sous">' + esc(t.a_p) + '</p>' +
      '<form id="f-aj" class="me-form"><input type="url" id="f-url" required placeholder="https://pistol.montirsportif.com/…" aria-label="' + esc(t.a_t) + '"><button type="submit">' + esc(t.a_b) + '</button></form><p id="f-aj-msg" class="me-msg" aria-live="polite"></p>' +
      '<div class="me-bas"><button type="button" id="f-exp">' + esc(t.exp) + '</button><label class="me-imp"><input type="file" id="f-imp" accept="application/json,.json" hidden>' + esc(t.imp) + '</label><button type="button" id="f-tout" class="me-danger">' + esc(t.tout) + '</button></div>';
    $('#f-q').addEventListener('input', function () { filtre = this.value.trim(); rendreFavoris(); });
    $('#f-tri').addEventListener('change', function () { tri = this.value; rendreFavoris(); });
    $('#f-aj').addEventListener('submit', function (e) { e.preventDefault(); ajouterAdresse($('#f-url').value.trim()); });
    $('#f-exp').addEventListener('click', exporter);
    $('#f-imp').addEventListener('change', function () { if (this.files[0]) importer(this.files[0]); this.value = ''; });
    var arme = 0;
    $('#f-tout').addEventListener('click', function () {
      var b = this;
      if (!arme) { b.textContent = t.tout_c; b.classList.add('arme'); arme = setTimeout(function () { arme = 0; b.textContent = t.tout; b.classList.remove('arme'); }, 4000); return; }
      clearTimeout(arme); arme = 0; b.textContent = t.tout; b.classList.remove('arme'); F.clear();
    });
  }
  $('#f-liste').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-a]'); if (!b) return;
    var u = b.dataset.u, a = b.dataset.a;
    if (a === 'haut') F.move(u, -1);
    if (a === 'bas') F.move(u, 1);
    if (a === 'suppr') F.remove(u);
    if (a === 'ren') { edition = u; rendreFavoris(); }
  });
  function finirRenommer(inp, garder) {
    if (!inp || edition !== inp.dataset.u) return;
    var v = inp.value.trim(); edition = null;
    if (garder && v) F.update(inp.dataset.u, { t: v }); else rendreFavoris();
  }
  $('#f-liste').addEventListener('keydown', function (e) {
    if (!e.target.classList.contains('me-ren')) return;
    if (e.key === 'Enter') { e.preventDefault(); finirRenommer(e.target, true); }
    if (e.key === 'Escape') finirRenommer(e.target, false);
  });
  $('#f-liste').addEventListener('focusout', function (e) { if (e.target.classList.contains('me-ren')) finirRenommer(e.target, true); });

  var pagesCache = {};
  function pages(l) {
    if (!pagesCache[l]) pagesCache[l] = fetch('data/pages-' + l + '.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (d) { return d.pages || []; }).catch(function () { return []; });
    return pagesCache[l];
  }
  function ajouterAdresse(v) {
    var msg = $('#f-aj-msg'), u;
    try { u = new URL(v); } catch (e) { u = null; }
    if (!u || u.protocol !== 'https:' || !/(^|\.)montirsportif\.com$/.test(u.hostname)) { msg.textContent = t.a_err; msg.className = 'me-msg ko'; return; }
    if (F.has(u.href)) { msg.textContent = t.a_deja; msg.className = 'me-msg'; return; }
    Promise.all([pages(lang), pages('fr')]).then(function (r) {
      var sans = u.href.split('#')[0], p = null;
      r[0].concat(r[1]).some(function (x) { if (x.u === sans) { p = x; return true; } return false; });
      var titre = p ? p.t : decodeURIComponent(u.pathname.replace(/^\/|\.html$/g, '').replace(/[-_/]+/g, ' ')) || u.hostname;
      F.add({ u: u.href, t: titre, s: F.siteOf(u.href) || 'guide' });
      $('#f-url').value = ''; msg.textContent = t.a_ok; msg.className = 'me-msg ok';
    });
  }
  function exporter() {
    var data = { format: 'mts-favoris', version: 1, exporte: new Date().toISOString(), favoris: F.list() };
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
    a.download = 'mes-favoris-montirsportif.json'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function importer(fichier) {
    var msg = $('#f-aj-msg'), lu = new FileReader();
    lu.onload = function () {
      var l; try { var d = JSON.parse(lu.result); l = Array.isArray(d) ? d : d.favoris; } catch (e) { l = null; }
      if (!Array.isArray(l)) { msg.textContent = t.imp_err; msg.className = 'me-msg ko'; return; }
      var n = 0;
      l.slice().reverse().forEach(function (f) {
        var u = f && (f.u || f.url); if (!u || !/^https:\/\/([a-z0-9-]+\.)?montirsportif\.com\//.test(u)) return;
        if (F.add({ u: u, t: f.t || f.titre || u, s: f.s || f.site, a: f.a || f.ajoute })) n++;
      });
      msg.textContent = n + t.imp_ok; msg.className = 'me-msg ok';
    };
    lu.readAsText(fichier);
  }

  /* ---------- compte MonTirSportif (Supabase) ---------- */
  var sb = null, user = null, synchro = false, attente = 0, etatSync = '';
  function rendreCompte(info) {
    /* pour « Mes séries » (js/mes-series.js) : le compte connecté ou non */
    window.MTS_COMPTE = sb && user ? { sb: sb, user: user } : null;
    try { window.dispatchEvent(new CustomEvent('mts-compte', { detail: window.MTS_COMPTE })); } catch (e) {}
    if (PAGE === 'favoris') { compteFavoris(); return; }
    var box = $('#me-compte'), h = '<div class="kicker">' + esc(t.j_k) + '</div><h2>' + esc(t.j_t) + '</h2>';
    if (!sb) {
      h += '<p class="sous">' + esc(t.j_p) + '</p><p class="me-msg">' + esc(t.horsligne) + '</p>';
    } else if (!user) {
      h += '<p class="sous">' + esc(t.j_p) + '</p><form id="me-login" class="me-form"><input type="email" id="me-email" required autocomplete="email" placeholder="' + esc(t.email) + '" aria-label="' + esc(t.email) + '"><button type="submit">' + esc(t.envoyer) + '</button></form>' +
        '<p id="me-login-msg" class="me-msg" aria-live="polite">' + esc(info || '') + '</p><p class="me-note">' + esc(t.j_sans) + '</p>';
    } else {
      h += '<p class="me-qui">' + esc(t.connecte) + '<b>' + esc(user.email || '') + '</b> <button type="button" id="me-deco" class="me-lien">' + esc(t.deco) + '</button></p>' +
        '<p id="me-sync" class="me-msg' + (etatSync === t.sync_ok ? ' ok' : '') + '" aria-live="polite">' + esc(etatSync) + '</p>' +
        '<div class="me-links"><a href="https://sq.montirsportif.com/' + (lang === 'fr' ? '' : lang + '/') + 'gerer-compte.html"><b>' + esc(t.gerer) + '</b><small>' + esc(t.gerer_s) + '</small></a></div>';
    }
    box.innerHTML = h;
    if (F.refresh) F.refresh();  /* bouton « Mon espace » de l'en-tête : connecté ou non */
    var f = $('#me-login');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault(); var b = f.querySelector('button'); b.disabled = true;
      sb.auth.signInWithOtp({ email: $('#me-email').value.trim(), options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } }).then(function (r) {
        b.disabled = false; var m = $('#me-login-msg');
        if (r.error) { m.textContent = t.err + (r.error.message || r.error); m.className = 'me-msg ko'; } else { m.textContent = t.envoye; m.className = 'me-msg ok'; }
      });
    });
    var d = $('#me-deco');
    if (d) d.addEventListener('click', function () { sb.auth.signOut().then(function () { user = null; etatSync = ''; rendreCompte(); }); });
  }
  /* page « Mes favoris » : une ligne sur le compte (synchronisé, ou créer un compte) */
  function compteFavoris() {
    var box = $('#f-compte'); if (!box) return;
    var p = document.querySelector('base[href]') ? lang + '/' : '';
    box.innerHTML = sb && user
      ? '<p class="me-qui">✓ ' + esc(t.fc_co) + '<br><small>' + esc(t.connecte) + '<b>' + esc(user.email || '') + '</b></small></p><p id="me-sync" class="me-msg' + (etatSync === t.sync_ok ? ' ok' : '') + '" aria-live="polite">' + esc(etatSync) + '</p>'
      : '<p class="me-qui">' + esc(t.fc_sans) + '</p><p><a class="cb-b" href="' + p + 'mon-espace.html#me-compte">' + esc(t.fc_b) + ' →</a></p>';
    if (F.refresh) F.refresh();
  }
  function montrerSync(txt, ok) { etatSync = txt; var m = $('#me-sync'); if (m) { m.textContent = txt; m.className = 'me-msg' + (ok ? ' ok' : ''); } }
  function absente(err) { var s = ((err && (err.code + ' ' + err.message)) || ''); return /PGRST205|42P01|favoris/.test(s) && /not find|does not exist|schema cache|relation/i.test(s); }

  /* Fusion : les suppressions locales partent d'abord, puis les favoris du compte absents d'ici
     s'ajoutent à la fin, et l'ensemble (ordre compris) est renvoyé au compte. */
  function synchroniser() {
    if (!sb || !user || synchro) return;
    synchro = true; montrerSync(t.sync_en);
    var dels = F.deleted(), uid = user.id;
    var avant = dels.length ? sb.from('favoris').delete().eq('membre_id', uid).in('url', dels) : Promise.resolve({});
    avant.then(function (r) {
      if (r.error) throw r.error;
      return sb.from('favoris').select('url,titre,site,ordre,ajoute').eq('membre_id', uid).order('ordre');
    }).then(function (r) {
      if (r.error) throw r.error;
      var loc = F.list(), vus = {};
      loc.forEach(function (f) { vus[f.u] = 1; });
      (r.data || []).forEach(function (x) {
        if (!vus[x.url] && dels.indexOf(x.url) < 0) { loc.push({ u: x.url, t: x.titre || x.url, s: x.site || F.siteOf(x.url), a: x.ajoute }); vus[x.url] = 1; }
      });
      F.set(loc);
      var rows = loc.filter(function (f) { return /^https:\/\/([a-z0-9-]+\.)?montirsportif\.com\//.test(f.u); }).map(function (f, i) {
        return { membre_id: uid, url: f.u, titre: String(f.t || '').slice(0, 300), site: String(f.s || '').slice(0, 30), ordre: i, ajoute: f.a || new Date().toISOString() };
      });
      return rows.length ? sb.from('favoris').upsert(rows, { onConflict: 'membre_id,url' }) : {};
    }).then(function (r) {
      if (r && r.error) throw r.error;
      F.clearDeleted(); montrerSync(t.sync_ok, true);
    }).catch(function (e) {
      montrerSync(absente(e) ? t.sync_off : t.sync_err + ((e && e.message) || ''));
    }).then(function () { synchro = false; });
  }
  F.onChange(function () {
    rendreFavoris();
    if (user && !synchro) { clearTimeout(attente); attente = setTimeout(synchroniser, 700); }
  });

  function demarrerCompte() {
    if (!window.supabase) { rendreCompte(); return; }
    try {
      sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'implicit', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    } catch (e) { sb = null; rendreCompte(); return; }
    sb.auth.getSession().then(function (r) {
      var s = r.data && r.data.session; user = s ? s.user : null;
      rendreCompte(); if (user) synchroniser();
    }).catch(function () { rendreCompte(); });
    sb.auth.onAuthStateChange(function (ev, s) {
      var avant = user && user.id; user = s ? s.user : null;
      if ((user && user.id) !== avant) { rendreCompte(); if (user) synchroniser(); }
    });
  }

  textes(); if (PAGE === 'favoris') outilsFavoris(); rendreFavoris(); demarrerCompte();
})();
