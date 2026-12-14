/* Guide MonTirSportif : page « Mes favoris » (favoris.html), en 6 langues.
   Textes fixes de la page : l'espace personnel, la vidéo de démonstration, le mode d'emploi pas à pas
   et les questions fréquentes. La liste elle-même (voir, trier, renommer, exporter…) et le compte
   sont gérés par js/mon-espace.js, chargé après ce script.
   Vidéos : video/favoris-XX.mp4 (+ .jpg, image d'attente, et .vtt, sous-titres), fabriquées par outils/video-favoris.py. */
(function () {
  'use strict';
  var LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
  var lang = LANGS.indexOf(window.MTS_GL) >= 0 ? window.MTS_GL : 'fr';

  /* dessins au trait du mode d'emploi (communs aux 6 langues) */
  var S = 'viewBox="0 0 120 80" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var A = 'stroke="#e0601f"';
  var ILL = [
    /* 1. le bouton ☆ Favori en haut d'une page */
    '<svg ' + S + '><rect x="30" y="4" width="60" height="72" rx="8"/><path d="M38 16h22M38 40h44M38 48h44M38 56h30"/><rect x="62" y="11" width="22" height="11" rx="5.5" ' + A + '/><path ' + A + ' d="M68 14.2l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z"/><path d="M80 34c3-6 9-4 9 1v10" ' + A + '/><circle cx="73" cy="24" r="6" stroke-dasharray="2 3" ' + A + '/></svg>',
    /* 2. l'étoile devient pleine */
    '<svg ' + S + '><path d="M34 22l5.5 11 12.2 1.8-8.8 8.6 2 12.1L34 49.8l-10.9 5.7 2-12.1-8.8-8.6 12.2-1.8z"/><path d="M60 40h12m-5-5 5 5-5 5" ' + A + '/><path ' + A + ' fill="#e0601f" d="M94 22l5.5 11 12.2 1.8-8.8 8.6 2 12.1L94 49.8l-10.9 5.7 2-12.1-8.8-8.6 12.2-1.8z"/></svg>',
    /* 3. « ★ Mes favoris » en haut, la liste s'ouvre */
    '<svg ' + S + '><rect x="10" y="6" width="100" height="16" rx="5"/><rect x="72" y="9" width="34" height="10" rx="5" ' + A + '/><path ' + A + ' d="M78 11.6l.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3z"/><path d="M84 14h18" ' + A + '/><rect x="38" y="28" width="72" height="46" rx="6"/><path d="M46 38h44M46 48h50M46 58h38M46 66h30"/></svg>',
    /* 4. ranger : chercher, trier, monter, renommer, supprimer */
    '<svg ' + S + '><rect x="8" y="8" width="104" height="18" rx="5"/><path d="M14 31v0M16 17h34"/><rect x="8" y="32" width="104" height="18" rx="5"/><rect x="8" y="56" width="104" height="18" rx="5"/><path d="M16 41h40M16 65h34"/><path ' + A + ' d="M76 44v-6m-3 3 3-3 3 3M88 38v6m-3-3 3 3 3-3M98 45l6-6 2 2-6 6h-2zM76 62l6 6m0-6-6 6"/><circle cx="98" cy="17" r="4"/><path d="M101 20l3 3"/></svg>',
    /* 5. ajouter par adresse */
    '<svg ' + S + '><rect x="8" y="28" width="78" height="22" rx="6"/><path d="M18 39h10m2 0h22"/><path ' + A + ' d="M30 33a5 5 0 0 1 7 0l2 2a5 5 0 0 1 0 7M24 37a5 5 0 0 0 0 7l2 2a5 5 0 0 0 7 0"/><rect x="92" y="28" width="22" height="22" rx="6" ' + A + '/><path ' + A + ' d="M103 33v12m-6-6h12"/></svg>',
    /* 6. tous vos appareils : compte ou fichier */
    '<svg ' + S + '><rect x="6" y="18" width="46" height="32" rx="4"/><path d="M2 56h54"/><rect x="88" y="14" width="26" height="46" rx="5"/><path d="M98 54h6"/><path ' + A + ' d="M58 30h24m-5-5 5 5-5 5M82 44H58m5-5-5 5 5 5"/><path d="M60 66c4 6 34 6 38 0" stroke-dasharray="3 3"/></svg>'
  ];

  var T = {
    fr: {
      titre: 'Mes favoris', doc: 'Mes favoris : mode d’emploi et vidéo',
      lead: 'Votre espace personnel : les pages que vous voulez retrouver, de tous les sites MonTirSportif, au même endroit.',
      p_t: 'C’est votre espace personnel',
      p_c: [['🔒', 'Rien qu’à vous', 'Vos favoris ne sont visibles que par vous : ils ne sont ni publiés ni partagés.'],
        ['🌐', 'Sur tous les sites', 'Une seule liste pour le guide et tous les sites MonTirSportif : Pistolet, Carabine, SQ Air, École de tir…'],
        ['📱', 'Sur tous vos appareils', 'Sans compte, ils restent dans ce navigateur. Avec un compte gratuit, vous les retrouvez sur votre téléphone, votre tablette et votre ordinateur.']],
      v_t: 'La démonstration en vidéo', v_p: 'Une minute pour voir comment ajouter une page, retrouver vos favoris et les ranger. Les sous-titres expliquent chaque geste.',
      v_non: 'Votre navigateur ne lit pas cette vidéo.', v_st: 'Sous-titres',
      m_t: 'Mode d’emploi pas à pas',
      m: [['Ajoutez une page', 'Sur un site MonTirSportif, touchez le bouton <b>☆ Favori</b> en haut de la page. Dans le guide, touchez l’étoile <b>☆</b> à côté de chaque page des listes et des résultats de recherche.'],
        ['L’étoile devient pleine', 'Une étoile pleine <b>★</b> veut dire que la page est dans vos favoris. Touchez-la à nouveau pour la retirer.'],
        ['Retrouvez vos favoris', 'Sur chaque site, le bouton <b>★ Mes favoris</b> en haut ouvre la liste. Dans le guide, le bouton <b>Mon espace</b> montre le nombre de favoris <b>★</b> et mène ici.'],
        ['Rangez-les à votre façon', 'Dans « Gérer mes favoris », plus bas : cherchez, triez (mon ordre, les plus récents, de A à Z, par site), montez ou descendez avec <b>↑ ↓</b>, renommez avec <b>✎</b>, supprimez avec <b>✕</b>.'],
        ['Ajoutez une page par son adresse', 'Collez l’adresse d’une page d’un site MonTirSportif dans « Ajouter une page », puis touchez <b>Ajouter</b>.'],
        ['Gardez-les sur tous vos appareils', '<a href="mon-espace.html#me-compte">Créez un compte gratuit</a> avec votre adresse mail : vos favoris vous suivent partout. Sans compte, touchez <b>Exporter</b> pour garder un fichier de sauvegarde, et <b>Importer</b> pour le reprendre sur un autre appareil.']],
      f_s: 'Votre liste, à ranger comme vous voulez. Les changements sont gardés tout de suite.',
      q_t: 'Bon à savoir',
      q: [['Faut-il un compte ?', 'Non. Les favoris marchent sans compte et sans inscription. Le compte gratuit sert seulement à les retrouver sur tous vos appareils.'],
        ['Où sont gardés mes favoris ?', 'Dans votre navigateur, sur cet appareil. Si vous êtes connecté à votre compte MonTirSportif, une copie est aussi gardée dans votre compte, visible par vous seul.'],
        ['Puis-je les perdre ?', 'Sans compte, oui : si vous effacez les données de votre navigateur, ou en navigation privée. Pour ne rien perdre, créez un compte gratuit ou touchez « Exporter » de temps en temps.'],
        ['Comment les retrouver sur un autre appareil ?', 'Connectez-vous avec la même adresse mail sur chaque appareil : vos favoris se rejoignent tout seuls. Sans compte, exportez le fichier sur le premier appareil et importez-le sur le second.'],
        ['Comment retirer un favori ?', 'Touchez à nouveau ★ sur la page, ou ✕ dans la liste. « Tout supprimer » vide la liste d’un coup, après confirmation.']]
    },
    en: {
      titre: 'My favourites', doc: 'My favourites: how-to and video',
      lead: 'Your personal space: the pages you want to find again, from every MonTirSportif site, in one place.',
      p_t: 'This is your personal space',
      p_c: [['🔒', 'Just for you', 'Only you can see your favourites: they are never published or shared.'],
        ['🌐', 'On every site', 'One single list for the guide and every MonTirSportif site: Pistol, Rifle, SQ Air, Shooting school…'],
        ['📱', 'On all your devices', 'Without an account, they stay in this browser. With a free account, you find them on your phone, your tablet and your computer.']],
      v_t: 'The video demonstration', v_p: 'One minute to see how to add a page, find your favourites and organise them. The subtitles explain every step.',
      v_non: 'Your browser cannot play this video.', v_st: 'Subtitles',
      m_t: 'Step-by-step guide',
      m: [['Add a page', 'On a MonTirSportif site, tap the <b>☆ Favourite</b> button at the top of the page. In the guide, tap the star <b>☆</b> next to each page in the lists and search results.'],
        ['The star fills in', 'A filled star <b>★</b> means the page is in your favourites. Tap it again to remove it.'],
        ['Find your favourites', 'On every site, the <b>★ My favourites</b> button at the top opens the list. In the guide, the <b>My space</b> button shows how many favourites <b>★</b> you have and leads here.'],
        ['Organise them your way', 'In “Manage my favourites”, below: search, sort (my order, most recent, A to Z, by site), move up or down with <b>↑ ↓</b>, rename with <b>✎</b>, delete with <b>✕</b>.'],
        ['Add a page by its address', 'Paste the address of a page from a MonTirSportif site into “Add a page”, then tap <b>Add</b>.'],
        ['Keep them on all your devices', '<a href="mon-espace.html#me-compte">Create a free account</a> with your email address: your favourites follow you everywhere. Without an account, tap <b>Export</b> to keep a backup file, and <b>Import</b> to load it on another device.']],
      f_s: 'Your list, to organise as you like. Changes are saved straight away.',
      q_t: 'Good to know',
      q: [['Do I need an account?', 'No. Favourites work without an account or sign-up. The free account is only there to get them on all your devices.'],
        ['Where are my favourites kept?', 'In your browser, on this device. If you are signed in to your MonTirSportif account, a copy is also kept in your account, visible only to you.'],
        ['Can I lose them?', 'Without an account, yes: if you clear your browser data, or in private browsing. To lose nothing, create a free account or tap “Export” from time to time.'],
        ['How do I get them on another device?', 'Sign in with the same email address on each device: your favourites merge on their own. Without an account, export the file on the first device and import it on the second.'],
        ['How do I remove a favourite?', 'Tap ★ again on the page, or ✕ in the list. “Delete all” empties the list in one go, after confirmation.']]
    },
    de: {
      titre: 'Meine Favoriten', doc: 'Meine Favoriten: Anleitung und Video',
      lead: 'Ihr persönlicher Bereich: die Seiten, die Sie wiederfinden möchten, von allen MonTirSportif-Websites, an einem Ort.',
      p_t: 'Das ist Ihr persönlicher Bereich',
      p_c: [['🔒', 'Nur für Sie', 'Nur Sie sehen Ihre Favoriten: Sie werden weder veröffentlicht noch geteilt.'],
        ['🌐', 'Auf allen Websites', 'Eine einzige Liste für den Wegweiser und alle MonTirSportif-Websites: Pistole, Gewehr, SQ Air, Schießschule…'],
        ['📱', 'Auf allen Ihren Geräten', 'Ohne Konto bleiben sie in diesem Browser. Mit einem kostenlosen Konto finden Sie sie auf Handy, Tablet und Computer wieder.']],
      v_t: 'Die Vorführung im Video', v_p: 'Eine Minute, um zu sehen, wie Sie eine Seite hinzufügen, Ihre Favoriten wiederfinden und ordnen. Die Untertitel erklären jeden Schritt.',
      v_non: 'Ihr Browser kann dieses Video nicht abspielen.', v_st: 'Untertitel',
      m_t: 'Schritt-für-Schritt-Anleitung',
      m: [['Eine Seite hinzufügen', 'Tippen Sie auf einer MonTirSportif-Website oben auf die Schaltfläche <b>☆ Favorit</b>. Im Wegweiser tippen Sie auf den Stern <b>☆</b> neben jeder Seite in den Listen und Suchergebnissen.'],
        ['Der Stern wird voll', 'Ein voller Stern <b>★</b> bedeutet, dass die Seite in Ihren Favoriten ist. Tippen Sie erneut darauf, um sie zu entfernen.'],
        ['Ihre Favoriten wiederfinden', 'Auf jeder Website öffnet die Schaltfläche <b>★ Meine Favoriten</b> oben die Liste. Im Wegweiser zeigt die Schaltfläche <b>Mein Bereich</b> die Zahl Ihrer Favoriten <b>★</b> und führt hierher.'],
        ['Nach Ihren Wünschen ordnen', 'Unten unter „Meine Favoriten verwalten“: suchen, sortieren (meine Reihenfolge, neueste zuerst, von A bis Z, nach Website), mit <b>↑ ↓</b> verschieben, mit <b>✎</b> umbenennen, mit <b>✕</b> löschen.'],
        ['Eine Seite über ihre Adresse hinzufügen', 'Fügen Sie die Adresse einer Seite einer MonTirSportif-Website unter „Eine Seite hinzufügen“ ein und tippen Sie auf <b>Hinzufügen</b>.'],
        ['Auf allen Geräten behalten', '<a href="mon-espace.html#me-compte">Erstellen Sie ein kostenloses Konto</a> mit Ihrer E-Mail-Adresse: Ihre Favoriten begleiten Sie überallhin. Ohne Konto tippen Sie auf <b>Exportieren</b>, um eine Sicherungsdatei zu behalten, und auf <b>Importieren</b>, um sie auf einem anderen Gerät zu laden.']],
      f_s: 'Ihre Liste, ganz nach Ihren Wünschen geordnet. Änderungen werden sofort gespeichert.',
      q_t: 'Gut zu wissen',
      q: [['Brauche ich ein Konto?', 'Nein. Favoriten funktionieren ohne Konto und ohne Anmeldung. Das kostenlose Konto dient nur dazu, sie auf allen Geräten zu haben.'],
        ['Wo werden meine Favoriten gespeichert?', 'In Ihrem Browser, auf diesem Gerät. Wenn Sie in Ihrem MonTirSportif-Konto angemeldet sind, wird auch eine Kopie in Ihrem Konto gespeichert, die nur Sie sehen.'],
        ['Kann ich sie verlieren?', 'Ohne Konto ja: wenn Sie die Browserdaten löschen oder im privaten Modus surfen. Um nichts zu verlieren, erstellen Sie ein kostenloses Konto oder tippen Sie ab und zu auf „Exportieren“.'],
        ['Wie bekomme ich sie auf ein anderes Gerät?', 'Melden Sie sich auf jedem Gerät mit derselben E-Mail-Adresse an: Ihre Favoriten werden automatisch zusammengeführt. Ohne Konto exportieren Sie die Datei auf dem ersten Gerät und importieren sie auf dem zweiten.'],
        ['Wie entferne ich einen Favoriten?', 'Tippen Sie auf der Seite erneut auf ★ oder in der Liste auf ✕. „Alle löschen“ leert die Liste auf einmal, nach Bestätigung.']]
    },
    es: {
      titre: 'Mis favoritos', doc: 'Mis favoritos: instrucciones y vídeo',
      lead: 'Su espacio personal: las páginas que quiere volver a encontrar, de todos los sitios MonTirSportif, en un solo lugar.',
      p_t: 'Es su espacio personal',
      p_c: [['🔒', 'Solo para usted', 'Solo usted ve sus favoritos: no se publican ni se comparten.'],
        ['🌐', 'En todos los sitios', 'Una sola lista para la guía y todos los sitios MonTirSportif: Pistola, Carabina, SQ Air, Escuela de tiro…'],
        ['📱', 'En todos sus dispositivos', 'Sin cuenta, se quedan en este navegador. Con una cuenta gratuita, los encuentra en su móvil, su tableta y su ordenador.']],
      v_t: 'La demostración en vídeo', v_p: 'Un minuto para ver cómo añadir una página, encontrar sus favoritos y ordenarlos. Los subtítulos explican cada gesto.',
      v_non: 'Su navegador no puede reproducir este vídeo.', v_st: 'Subtítulos',
      m_t: 'Instrucciones paso a paso',
      m: [['Añada una página', 'En un sitio MonTirSportif, toque el botón <b>☆ Favorito</b> arriba de la página. En la guía, toque la estrella <b>☆</b> junto a cada página de las listas y de los resultados de búsqueda.'],
        ['La estrella se rellena', 'Una estrella rellena <b>★</b> significa que la página está en sus favoritos. Tóquela de nuevo para quitarla.'],
        ['Encuentre sus favoritos', 'En cada sitio, el botón <b>★ Mis favoritos</b> de arriba abre la lista. En la guía, el botón <b>Mi espacio</b> muestra el número de favoritos <b>★</b> y lleva hasta aquí.'],
        ['Ordénelos a su manera', 'En «Gestionar mis favoritos», más abajo: busque, ordene (mi orden, los más recientes, de la A a la Z, por sitio), suba o baje con <b>↑ ↓</b>, renombre con <b>✎</b>, elimine con <b>✕</b>.'],
        ['Añada una página por su dirección', 'Pegue la dirección de una página de un sitio MonTirSportif en «Añadir una página» y toque <b>Añadir</b>.'],
        ['Téngalos en todos sus dispositivos', '<a href="mon-espace.html#me-compte">Cree una cuenta gratuita</a> con su correo electrónico: sus favoritos le siguen a todas partes. Sin cuenta, toque <b>Exportar</b> para guardar un archivo de copia y <b>Importar</b> para recuperarlo en otro dispositivo.']],
      f_s: 'Su lista, para ordenarla como quiera. Los cambios se guardan al instante.',
      q_t: 'Conviene saber',
      q: [['¿Hace falta una cuenta?', 'No. Los favoritos funcionan sin cuenta y sin registro. La cuenta gratuita solo sirve para tenerlos en todos sus dispositivos.'],
        ['¿Dónde se guardan mis favoritos?', 'En su navegador, en este dispositivo. Si ha iniciado sesión en su cuenta MonTirSportif, también se guarda una copia en su cuenta, visible solo para usted.'],
        ['¿Puedo perderlos?', 'Sin cuenta, sí: si borra los datos del navegador o en navegación privada. Para no perder nada, cree una cuenta gratuita o toque «Exportar» de vez en cuando.'],
        ['¿Cómo los tengo en otro dispositivo?', 'Inicie sesión con el mismo correo en cada dispositivo: sus favoritos se juntan solos. Sin cuenta, exporte el archivo en el primer dispositivo e impórtelo en el segundo.'],
        ['¿Cómo quito un favorito?', 'Toque de nuevo ★ en la página, o ✕ en la lista. «Eliminar todo» vacía la lista de una vez, tras confirmar.']]
    },
    it: {
      titre: 'I miei preferiti', doc: 'I miei preferiti: istruzioni e video',
      lead: 'Il tuo spazio personale: le pagine che vuoi ritrovare, di tutti i siti MonTirSportif, in un unico posto.',
      p_t: 'È il tuo spazio personale',
      p_c: [['🔒', 'Solo per te', 'Solo tu vedi i tuoi preferiti: non vengono né pubblicati né condivisi.'],
        ['🌐', 'Su tutti i siti', 'Un unico elenco per la guida e tutti i siti MonTirSportif: Pistola, Carabina, SQ Air, Scuola di tiro…'],
        ['📱', 'Su tutti i tuoi dispositivi', 'Senza account restano in questo browser. Con un account gratuito li ritrovi sul telefono, sul tablet e sul computer.']],
      v_t: 'La dimostrazione in video', v_p: 'Un minuto per vedere come aggiungere una pagina, ritrovare i preferiti e ordinarli. I sottotitoli spiegano ogni gesto.',
      v_non: 'Il tuo browser non riesce a riprodurre questo video.', v_st: 'Sottotitoli',
      m_t: 'Istruzioni passo passo',
      m: [['Aggiungi una pagina', 'Su un sito MonTirSportif, tocca il pulsante <b>☆ Preferito</b> in cima alla pagina. Nella guida, tocca la stella <b>☆</b> accanto a ogni pagina degli elenchi e dei risultati di ricerca.'],
        ['La stella diventa piena', 'Una stella piena <b>★</b> vuol dire che la pagina è nei tuoi preferiti. Toccala di nuovo per toglierla.'],
        ['Ritrova i tuoi preferiti', 'Su ogni sito, il pulsante <b>★ I miei preferiti</b> in alto apre l’elenco. Nella guida, il pulsante <b>Il mio spazio</b> mostra il numero di preferiti <b>★</b> e porta qui.'],
        ['Ordinali a modo tuo', 'In «Gestisci i miei preferiti», più in basso: cerca, ordina (il mio ordine, i più recenti, dalla A alla Z, per sito), sposta su o giù con <b>↑ ↓</b>, rinomina con <b>✎</b>, elimina con <b>✕</b>.'],
        ['Aggiungi una pagina dal suo indirizzo', 'Incolla l’indirizzo di una pagina di un sito MonTirSportif in «Aggiungi una pagina», poi tocca <b>Aggiungi</b>.'],
        ['Tienili su tutti i dispositivi', '<a href="mon-espace.html#me-compte">Crea un account gratuito</a> con il tuo indirizzo email: i tuoi preferiti ti seguono ovunque. Senza account, tocca <b>Esporta</b> per tenere un file di backup e <b>Importa</b> per riprenderlo su un altro dispositivo.']],
      f_s: 'Il tuo elenco, da ordinare come vuoi. Le modifiche vengono salvate subito.',
      q_t: 'Buono a sapersi',
      q: [['Serve un account?', 'No. I preferiti funzionano senza account e senza iscrizione. L’account gratuito serve solo a ritrovarli su tutti i dispositivi.'],
        ['Dove vengono salvati i miei preferiti?', 'Nel tuo browser, su questo dispositivo. Se sei connesso al tuo account MonTirSportif, una copia viene salvata anche nel tuo account, visibile solo a te.'],
        ['Posso perderli?', 'Senza account sì: se cancelli i dati del browser o in navigazione privata. Per non perdere nulla, crea un account gratuito o tocca «Esporta» ogni tanto.'],
        ['Come li ritrovo su un altro dispositivo?', 'Accedi con lo stesso indirizzo email su ogni dispositivo: i preferiti si uniscono da soli. Senza account, esporta il file sul primo dispositivo e importalo sul secondo.'],
        ['Come tolgo un preferito?', 'Tocca di nuovo ★ sulla pagina, oppure ✕ nell’elenco. «Elimina tutto» svuota l’elenco in un colpo, dopo conferma.']]
    },
    pt: {
      titre: 'Os meus favoritos', doc: 'Os meus favoritos: instruções e vídeo',
      lead: 'O seu espaço pessoal: as páginas que quer voltar a encontrar, de todos os sites MonTirSportif, num só lugar.',
      p_t: 'É o seu espaço pessoal',
      p_c: [['🔒', 'Só para si', 'Só o utilizador vê os seus favoritos: não são publicados nem partilhados.'],
        ['🌐', 'Em todos os sites', 'Uma só lista para o guia e todos os sites MonTirSportif: Pistola, Carabina, SQ Air, Escola de tiro…'],
        ['📱', 'Em todos os seus dispositivos', 'Sem conta, ficam neste navegador. Com uma conta gratuita, encontra-os no telemóvel, no tablet e no computador.']],
      v_t: 'A demonstração em vídeo', v_p: 'Um minuto para ver como adicionar uma página, encontrar os favoritos e organizá-los. As legendas explicam cada gesto.',
      v_non: 'O seu navegador não consegue reproduzir este vídeo.', v_st: 'Legendas',
      m_t: 'Instruções passo a passo',
      m: [['Adicione uma página', 'Num site MonTirSportif, toque no botão <b>☆ Favorito</b> no topo da página. No guia, toque na estrela <b>☆</b> ao lado de cada página das listas e dos resultados da pesquisa.'],
        ['A estrela fica cheia', 'Uma estrela cheia <b>★</b> quer dizer que a página está nos seus favoritos. Toque-lhe de novo para a retirar.'],
        ['Encontre os seus favoritos', 'Em cada site, o botão <b>★ Os meus favoritos</b> no topo abre a lista. No guia, o botão <b>O meu espaço</b> mostra o número de favoritos <b>★</b> e leva até aqui.'],
        ['Organize-os à sua maneira', 'Em «Gerir os meus favoritos», mais abaixo: pesquise, ordene (a minha ordem, os mais recentes, de A a Z, por site), suba ou desça com <b>↑ ↓</b>, mude o nome com <b>✎</b>, elimine com <b>✕</b>.'],
        ['Adicione uma página pelo endereço', 'Cole o endereço de uma página de um site MonTirSportif em «Adicionar uma página» e toque em <b>Adicionar</b>.'],
        ['Tenha-os em todos os dispositivos', '<a href="mon-espace.html#me-compte">Crie uma conta gratuita</a> com o seu e-mail: os favoritos acompanham-no para todo o lado. Sem conta, toque em <b>Exportar</b> para guardar um ficheiro de cópia e em <b>Importar</b> para o recuperar noutro dispositivo.']],
      f_s: 'A sua lista, para organizar como quiser. As alterações ficam guardadas de imediato.',
      q_t: 'Bom saber',
      q: [['É preciso uma conta?', 'Não. Os favoritos funcionam sem conta e sem inscrição. A conta gratuita serve apenas para os ter em todos os dispositivos.'],
        ['Onde ficam guardados os meus favoritos?', 'No seu navegador, neste dispositivo. Se tiver sessão iniciada na sua conta MonTirSportif, fica também uma cópia na sua conta, visível só para si.'],
        ['Posso perdê-los?', 'Sem conta, sim: se apagar os dados do navegador ou em navegação privada. Para não perder nada, crie uma conta gratuita ou toque em «Exportar» de vez em quando.'],
        ['Como os tenho noutro dispositivo?', 'Inicie sessão com o mesmo e-mail em cada dispositivo: os favoritos juntam-se sozinhos. Sem conta, exporte o ficheiro no primeiro dispositivo e importe-o no segundo.'],
        ['Como retiro um favorito?', 'Toque de novo em ★ na página, ou em ✕ na lista. «Eliminar tudo» esvazia a lista de uma vez, após confirmação.']]
    }
  };
  var t = T[lang];
  var NOMS = { fr: 'Français', en: 'English', de: 'Deutsch', es: 'Español', it: 'Italiano', pt: 'Português' };
  function $(s) { return document.querySelector(s); }
  function esc(x) { return String(x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  document.documentElement.lang = lang;
  $('#fp-titre').textContent = t.titre; $('#fp-lead').textContent = t.lead;

  $('#f-perso').innerHTML = '<h2>' + esc(t.p_t) + '</h2><div class="fp-3">' + t.p_c.map(function (c) {
    return '<div class="fp-c"><span class="fp-i" aria-hidden="true">' + c[0] + '</span><b>' + esc(c[1]) + '</b><p>' + esc(c[2]) + '</p></div>';
  }).join('') + '</div><div id="f-compte" class="fp-compte"></div>';

  var v = 'video/favoris-' + lang;
  $('#f-video').innerHTML = '<h2>' + esc(t.v_t) + '</h2><p class="sous">' + esc(t.v_p) + '</p>' +
    '<div class="fp-v"><video controls playsinline preload="none" width="390" height="844" poster="' + v + '.jpg">' +
    '<source src="' + v + '.mp4" type="video/mp4">' +
    '<track kind="subtitles" srclang="' + lang + '" label="' + esc(NOMS[lang]) + '" src="' + v + '.vtt" default>' +
    esc(t.v_non) + '</video></div>';

  $('#f-mode').innerHTML = '<h2>' + esc(t.m_t) + '</h2><ol class="fp-m">' + t.m.map(function (e, i) {
    return '<li><div class="fp-ill">' + ILL[i] + '</div><div><h3><span class="fp-num">' + (i + 1) + '</span>' + esc(e[0]) + '</h3><p>' + e[1] + '</p></div></li>';
  }).join('') + '</ol>';

  $('#f-faq').innerHTML = '<h2>' + esc(t.q_t) + '</h2><div class="fp-q">' + t.q.map(function (q) {
    return '<details><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>';
  }).join('') + '</div>';

  window.MTS_FP = { titre: t.doc, f_s: t.f_s };
})();
