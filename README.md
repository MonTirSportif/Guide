# Le guide MonTirSportif

https://guide.montirsportif.com/ — toutes les pages des sites MonTirSportif au même endroit, en 6 langues.

- `index.html`, `css/`, `js/guide.js` : la page (recherche, parcours, liste site par site).
- `js/fil.js` : le fil d’Ariane en haut de chaque page (MonTirSportif › Le guide › …), dans la langue de la page.
- `data/pages-XX.json` : la liste des pages, une par langue.
- `outils/construire.py` : reconstruit ces listes à partir des index de recherche des 10 sites.
- `.github/workflows/guide.yml` : relance cette construction chaque nuit.

Les parcours (« Par où commencer ? ») se modifient dans `js/guide.js`, liste `PARCOURS`.

## Dossiers thématiques

`annonce.html`, `lacher.html`… : tous les liens sur un sujet, réunis depuis tous les sites.
La liste des liens se modifie dans `outils/dossiers.json` (format `site/page.html#ancre`) ;
chaque nuit, `outils/construire.py` trouve la version traduite de chaque page et ses vrais titres
(`data/dossiers-XX.json`). Pour un nouveau dossier : l'ajouter à `dossiers.json` et copier
`annonce.html` sous le nouveau nom, en changeant `data-dossier` et les textes de l'en-tête.

## Une adresse par langue

Les pages /en/, /de/, /es/, /it/ et /pt/ sont fabriquées à partir des pages françaises de la racine
par `python3 outils/langues.py` (en-tête traduit, langues alternatives, sitemap.xml).
Modifier seulement les pages françaises, puis relancer le script (la mise à jour de chaque nuit le fait aussi).
