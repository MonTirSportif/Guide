# Le guide MonTirSportif

https://guide.montirsportif.com/ — toutes les pages des sites MonTirSportif au même endroit, en 6 langues.

- `index.html`, `css/`, `js/guide.js` : la page (recherche, parcours, liste site par site).
- `js/fil.js` : le fil d’Ariane en haut de chaque page (♥ Le guide ▾ › Accueil › …), dans la langue de la page ; `js/sites-menu.js` y place le sélecteur de site, comme sur les autres sites.
- `data/pages-XX.json` : la liste des pages, une par langue.
- `outils/construire.py` : reconstruit ces listes à partir des index de recherche des 10 sites.
- `.github/workflows/guide.yml` : relance cette construction chaque nuit.

Les parcours (« Par où commencer ? ») se modifient dans `js/guide.js`, liste `PARCOURS`.

## Dossiers thématiques

`annonce.html`, `lacher.html`… : tous les liens sur un sujet, réunis depuis tous les sites.
La liste des liens se modifie dans `outils/dossiers.json` (format `site/page.html#ancre`) ;
le sommaire, la date et les ancres (`partie-1`, `partie-2`…) sont ajoutés par `js/dossier.js` et `js/sommaire.js` ;
chaque nuit, `outils/construire.py` trouve la version traduite de chaque page et ses vrais titres
(`data/dossiers-XX.json`). Pour un nouveau dossier : l'ajouter à `dossiers.json` et copier
`annonce.html` sous le nouveau nom, en changeant `data-dossier` et les textes de l'en-tête.

`timer.html` a en plus un texte rédigé (« Comment reconnaître un bon timer ») : il se modifie dans
`outils/contenus/timer.json` (6 langues), puis `python3 outils/langues.py` l'écrit dans chaque page.
`"descriptions": true` dans `dossiers.json` affiche la description de chaque page sous son lien.

## Une adresse par langue

Les pages /en/, /de/, /es/, /it/ et /pt/ sont fabriquées à partir des pages françaises de la racine
par `python3 outils/langues.py` (en-tête traduit, langues alternatives, sitemap.xml).
Modifier seulement les pages françaises, puis relancer le script (la mise à jour de chaque nuit le fait aussi).

## Mon espace et les favoris

`favoris.html` : la page « Mes favoris » (espace personnel, vidéo de démonstration, mode d'emploi pas à pas, gestion
complète de la liste, questions fréquentes). Textes fixes dans `js/favoris-page.js` ; liste et compte dans `js/mon-espace.js`
(`<body data-page="favoris">`). Mon espace n'en montre qu'un résumé ; l'ancienne adresse `mon-espace.html#favoris` y renvoie.
Vidéos `video/favoris-XX.mp4` (+ `.jpg`, `.vtt` sous-titres) : `python3 outils/video-favoris.py` (serveur local
`python3 -m http.server 8765` à la racine, dépôt pistol cloné à côté), à relancer si la page change beaucoup.

`mon-espace.html` : rejoindre MonTirSportif (compte par lien reçu par mail, même base Supabase que le groupe SQ Air),
le lien vers le groupe des utilisateurs SQ Air, et la gestion des favoris (voir, chercher, trier, monter/descendre,
renommer, supprimer, ajouter par adresse, exporter/importer, tout supprimer).

- `js/favoris.js` (chargé sur toutes les pages) : étoile ☆ à côté de chaque page listée, lien « Mes favoris » en haut.
  Les favoris sont gardés dans le navigateur (`localStorage` « mts-favoris »).
- `js/mon-espace.js` : la page ; une fois connecté, synchronise les favoris avec la table `favoris`.
- `outils/favoris.sql` : à exécuter une fois dans Supabase (table + règles d'accès), puis ajouter
  `https://guide.montirsportif.com/**` aux « Redirect URLs » (Authentication → URL Configuration).
  Tant que ce n'est pas fait, les favoris restent simplement dans le navigateur.

### Favoris communs à tous les sites

`js/favoris-commun.js` est chargé sur toutes les pages de tous les sites par le pied de page commun
(`pistol/js/footer-commun.js`). Il pose le bouton « ☆ Favori » en haut de chaque page et « ★ Mes favoris »
dans l'en-tête. La liste est gardée dans le stockage du guide, lu par `fav-pont.html` (cadre invisible,
`js/fav-pont.js`) : c'est la même liste sur tous les sites, dans le guide et dans Mon espace.
Les anciens « Mes pages » de chaque site sont repris automatiquement la première fois.

## Contrôle de conformité aux chartes

`outils/conformite.py` ouvre chaque page des 18 sites dans un vrai navigateur (écran mobile 320 px) et vérifie
les règles mesurables de la page [Chartes](https://guide.montirsportif.com/chartes.html) : hiérarchie des titres,
sommaires, navigation, accessibilité (axe-core, WCAG A/AA), mobile, éditorial (sources, vouvoiement, date),
charte graphique. Résultat : `data/conformite.json` (score par site et par règle, liste des défauts), relancé
chaque nuit et à la demande par `.github/workflows/conformite.yml`, affiché par `chartes-conformite.html`. Les pages traduites et les pages de redirection ne sont pas contrôlées.

## Performance (Lighthouse)

`outils/lighthouse.py` mesure les pages d'accueil des 14 sites en ligne avec Lighthouse (mobile, 3 passages,
mesure médiane) : performance, accessibilité, bonnes pratiques, référencement. Résultat : `data/lighthouse.json`,
relancé chaque nuit et à la demande par `.github/workflows/lighthouse.yml`, affiché par `chartes-performance.html`.

Les boutons « Relancer » des pages `chartes-conformite.html` et `chartes-performance.html` ouvrent la tâche
GitHub correspondante : « Run workflow » la lance (compte GitHub membre de MonTirSportif nécessaire).
