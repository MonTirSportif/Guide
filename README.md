# Le guide MonTirSportif

https://guide.montirsportif.com/ — toutes les pages des sites MonTirSportif au même endroit, en 6 langues.

- `index.html`, `css/`, `js/guide.js` : la page (recherche, parcours, liste site par site).
- `data/pages-XX.json` : la liste des pages, une par langue.
- `outils/construire.py` : reconstruit ces listes à partir des index de recherche des 10 sites.
- `.github/workflows/guide.yml` : relance cette construction chaque nuit.

Les parcours (« Par où commencer ? ») se modifient dans `js/guide.js`, liste `PARCOURS`.
