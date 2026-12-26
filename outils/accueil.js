#!/usr/bin/env node
/* Guide MonTirSportif : écrit d'avance dans les pages, dans les 6 langues (racine et en/ de/ es/ it/ pt/),
   ce que le navigateur construisait après le chargement :
   - l'accueil : textes de la langue, chiffres, date de mise à jour, dossiers, bloc « Rejoindre MonTirSportif »,
     parcours, sites, nouveautés et sommaire ;
   - chaque dossier (annonce.html, lacher.html…) : titre, présentation, date, sommaire, schéma et listes de liens ;
   - « Toutes les pages, par thème » : sommaire et pages rangées par thème ;
   - « Toutes les épreuves » : sommaire et épreuves rangées par discipline, avec leur numéro.
   La page s'affiche ainsi complète et ne bouge plus à l'ouverture ; les scripts ne réécrivent un bloc que si son contenu a changé.

   Fait tourner les vrais scripts de la page (js/visuels.js, js/guide.js ou js/dossier.js ou js/themes.js, js/favoris.js…) dans jsdom,
   sur les données du jour (data/*.json), puis recopie dans le fichier les seuls blocs listés ci-dessous.
   Lancé chaque nuit par .github/workflows/guide.yml, après outils/construire.py et outils/langues.py.
   Usage : node outils/accueil.js        (besoin du paquet jsdom : npm install jsdom@24) */
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const RACINE = path.dirname(__dirname);
const LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
/* Pour chaque sorte de page : scripts à faire tourner ; blocs recopiés avec leur contenu (entre <!--pre--> et <!--/pre-->) ;
   éléments dont seule la balise d'ouverture change (attribut hidden…) ; textes simples traduits ; éléments vides (attributs seulement).
   AVANT : bloc créé par le script s'il manque dans le fichier, placé avant l'élément indiqué. */
const SORTES = {
  accueil: {
    scripts: ['js/visuels.js', 'js/guide.js', 'js/favoris.js', 'js/sommaire.js'],
    blocs: ['chiffres', 'dossiers-liste', 'compte-bloc', 'parcours-liste', 'sites-liste', 'nouv-liste', 'somm-auto'],
    balises: ['nouveautes'],
    textes: ['h-titre', 'h-accroche', 'etat', 'lien-themes', 'lien-epreuves', 'h-fav-t', 'h-fav-l', 't-dossiers', 't-dossiers-sous', 't-parcours', 't-parcours-sous',
      't-sites', 't-sites-sous', 't-nouv', 't-nouv-sous', 'effacer'],
    vides: ['q', 'logo'], avant: {}, verif: '#sites-liste'
  },
  dossier: {
    scripts: ['js/visuels.js', 'js/dossier.js', 'js/favoris.js', 'js/sommaire.js'],
    blocs: ['d-titre', 'd-schema', 'd-groupes', 'd-somm'], balises: [],
    textes: ['retour', 'd-intro', 'etat'], vides: ['logo'], avant: { 'd-schema': 'd-groupes' }, verif: '#d-groupes'
  },
  epreuves: {
    scripts: ['js/visuels.js', 'js/epreuves.js', 'js/favoris.js'],
    blocs: ['p-somm', 'p-liste'], balises: [],
    textes: ['retour', 'p-titre', 'p-intro', 'p-note', 'etat', 'v-disc', 'v-num'], vides: ['logo', 'filtre'], avant: {}, verif: '#p-liste'
  },
  themes: {
    scripts: ['js/visuels.js', 'js/themes.js', 'js/favoris.js'],
    blocs: ['p-somm', 'p-themes'], balises: [],
    textes: ['retour', 'p-titre', 'p-intro', 'etat'], vides: ['logo', 'filtre'], avant: {}, verif: '#p-themes'
  }
};
function sorte(page, src) {
  if (page === 'index') return 'accueil';
  if (page === 'toutes-les-pages') return 'themes';
  if (page === 'reperes-ecran' || page === 'activite' || page === 'pages-entrainement') return null;  /* page rédigée, en français seulement */
  if (page === 'epreuves') return 'epreuves';
  if (/<body[^>]*\sdata-dossier="/.test(src)) return 'dossier';
  return null;
}

function lireDonnee(u) {
  const p = new URL(u).pathname.replace(/^\/(en|de|es|it|pt)\//, '/');
  return fs.readFileSync(path.join(RACINE, decodeURIComponent(p)), 'utf8');
}

function ouverture(el, sansH) {
  const c = el.cloneNode(false);
  if (sansH) c.removeAttribute('data-h');
  const h = c.outerHTML;
  return h.slice(0, h.indexOf('>') + 1);
}

function trouverOuverture(src, id) {
  const re = new RegExp('<([a-zA-Z0-9]+)\\b[^>]*\\sid="' + id + '"[^>]*>');
  const m = re.exec(src);
  if (!m) throw new Error('élément introuvable : #' + id);
  return m;
}

async function rendre(page, lang) {
  const fichier = path.join(RACINE, (lang === 'fr' ? '' : lang + '/') + page + '.html');
  let src = fs.readFileSync(fichier, 'utf8');
  const S = SORTES[sorte(page, src)];
  const BLOCS = S.blocs, BALISES = S.balises, TEXTES = S.textes, VIDES = S.vides, SCRIPTS = S.scripts;
  const url = 'https://guide.montirsportif.com/' + (lang === 'fr' ? '' : lang + '/') + (page === 'index' ? '' : page + '.html');
  const dom = new JSDOM(src, { url, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  w.MTS_GL = lang;
  w.matchMedia = w.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }));
  w.fetch = (u) => {
    try {
      const txt = lireDonnee(new URL(u, url).href);
      return Promise.resolve({ ok: true, json: () => Promise.resolve(JSON.parse(txt)), text: () => Promise.resolve(txt) });
    } catch (e) { return Promise.resolve({ ok: false, json: () => Promise.reject(e) }); }
  };
  for (const s of SCRIPTS) w.eval(fs.readFileSync(path.join(RACINE, s), 'utf8'));
  w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
  await new Promise((r) => setTimeout(r, 600));
  const d = w.document;
  if (!d.querySelector(S.verif).children.length) throw new Error(page + ' ' + lang + ' : page vide, pages non écrites');

  for (const id of BLOCS.concat(BALISES)) {
    const el = d.getElementById(id);
    if (!el) continue;
    if (S.avant[id] && !new RegExp('\\sid="' + id + '"').test(src)) {  /* bloc créé par le script : on lui fait sa place */
      const a = trouverOuverture(src, S.avant[id]);
      src = src.slice(0, a.index) + '<' + el.tagName.toLowerCase() + ' id="' + id + '"></' + el.tagName.toLowerCase() + '>\n  ' + src.slice(a.index);
    }
    const m = trouverOuverture(src, id);
    const tag = m[1];
    let debut = m.index, fin = m.index + m[0].length;
    let neuf = ouverture(el);
    if (BLOCS.includes(id)) {
      const reste = src.slice(fin);
      let finBloc;
      if (reste.startsWith('<!--pre-->')) finBloc = fin + reste.indexOf('<!--/pre-->') + '<!--/pre-->'.length;
      else if (reste.indexOf('</' + tag + '>') >= 0 && reste.slice(0, reste.indexOf('</' + tag + '>')).indexOf('<' + tag) < 0) finBloc = fin + reste.indexOf('</' + tag + '>');
      else throw new Error('#' + id + ' : contenu inattendu, pages non écrites');
      neuf += '<!--pre-->' + el.innerHTML.replace(/<!--\/?pre-->/g, '') + '<!--/pre-->';
      fin = finBloc;
    }
    src = src.slice(0, debut) + neuf + src.slice(fin);
  }
  for (const id of TEXTES) {
    const el = d.getElementById(id);
    const m = trouverOuverture(src, id);
    const close = '</' + m[1] + '>';
    const fin = src.indexOf(close, m.index + m[0].length);
    src = src.slice(0, m.index) + ouverture(el) + el.innerHTML + src.slice(fin);
  }
  for (const id of VIDES) {
    const el = d.getElementById(id);
    const m = trouverOuverture(src, id);
    src = src.slice(0, m.index) + ouverture(el) + src.slice(m.index + m[0].length);
  }
  fs.writeFileSync(fichier, src);
  w.close();
}

(async () => {
  const pages = fs.readdirSync(RACINE).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5))
    .filter((p) => sorte(p, fs.readFileSync(path.join(RACINE, p + '.html'), 'utf8')));
  let ratees = 0;
  for (const p of pages) {
    try {  /* une page en défaut n'empêche pas d'écrire les autres */
      for (const l of LANGS) {
        if (l !== 'fr' && !fs.existsSync(path.join(RACINE, l, p + '.html'))) continue;
        await rendre(p, l);
      }
      console.log(p, ': écrit d’avance dans les 6 langues');
    } catch (e) { ratees++; console.error(p, ': non écrite d’avance :', e.message || e); }
  }
  if (ratees) process.exitCode = 1;
})().catch((e) => { console.error(e.message || e); process.exit(1); });
