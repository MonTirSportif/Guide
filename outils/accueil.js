#!/usr/bin/env node
/* Guide MonTirSportif : écrit d'avance dans les pages d'accueil (index.html et en/ de/ es/ it/ pt/)
   ce que le navigateur construisait après le chargement : textes de la langue, chiffres, date de mise à jour,
   dossiers, bloc « Rejoindre MonTirSportif », parcours, sites, nouveautés et sommaire.
   La page s'affiche ainsi complète et ne bouge plus à l'ouverture ; js/guide.js ne réécrit une liste que si son contenu a changé.

   Fait tourner les vrais scripts de la page (js/visuels.js, js/guide.js, js/favoris.js, js/sommaire.js) dans jsdom,
   sur les données du jour (data/*.json), puis recopie dans le fichier les seuls blocs listés ci-dessous.
   Lancé chaque nuit par .github/workflows/guide.yml, après outils/construire.py et outils/langues.py.
   Usage : node outils/accueil.js        (besoin du paquet jsdom : npm install jsdom@24) */
'use strict';
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const RACINE = path.dirname(__dirname);
const LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt'];
const SCRIPTS = ['js/visuels.js', 'js/guide.js', 'js/favoris.js', 'js/sommaire.js'];

/* blocs recopiés avec leur contenu (entre <!--pre--> et <!--/pre-->) */
const BLOCS = ['chiffres', 'dossiers-liste', 'compte-bloc', 'parcours-liste', 'sites-liste', 'nouv-liste', 'somm-auto'];
/* éléments dont seule la balise d'ouverture change (attribut hidden…) */
const BALISES = ['nouveautes'];
/* textes simples traduits */
const TEXTES = ['h-titre', 'h-accroche', 'etat', 'lien-themes', 't-dossiers', 't-dossiers-sous', 't-parcours', 't-parcours-sous',
  't-sites', 't-sites-sous', 't-nouv', 't-nouv-sous', 'effacer'];
/* éléments vides (attributs seulement) */
const VIDES = ['q', 'logo'];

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

async function rendre(lang) {
  const fichier = path.join(RACINE, lang === 'fr' ? 'index.html' : lang + '/index.html');
  let src = fs.readFileSync(fichier, 'utf8');
  const url = 'https://guide.montirsportif.com/' + (lang === 'fr' ? '' : lang + '/');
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
  if (!d.querySelector('#sites-liste').children.length) throw new Error(lang + ' : la liste des sites est vide, pages non écrites');

  for (const id of BLOCS.concat(BALISES)) {
    const el = d.getElementById(id);
    const m = trouverOuverture(src, id);
    const tag = m[1];
    let debut = m.index, fin = m.index + m[0].length;
    let neuf = ouverture(el);
    if (BLOCS.includes(id)) {
      const reste = src.slice(fin);
      let finBloc;
      if (reste.startsWith('<!--pre-->')) finBloc = fin + reste.indexOf('<!--/pre-->') + '<!--/pre-->'.length;
      else if (reste.startsWith('</' + tag + '>')) finBloc = fin;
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
  console.log(lang, 'accueil écrit');
}

(async () => {
  for (const l of LANGS) await rendre(l);
})().catch((e) => { console.error(e.message || e); process.exit(1); });
