#!/usr/bin/env python3
"""Contrôle de conformité des sites MonTirSportif à la page Chartes (chartes.html).

Ouvre chaque page de chaque site dans un vrai navigateur (Chromium, écran mobile 320 px),
comme un lecteur la voit, et vérifie les règles mesurables des chartes. Les pages sont servies
depuis les copies locales des dépôts : rien n'est demandé aux vrais sites.

    python3 outils/conformite.py DOSSIER_DES_SITES AXE_MIN_JS [SORTIE_JSON]

DOSSIER_DES_SITES contient un dossier par site (pistol, prep, …) ; le guide est ce dépôt.
Sortie par défaut : data/conformite.json (lue par le tableau de bord de conformité).
Dépendances : pip install playwright beautifulsoup4 && playwright install chromium ; axe-core (npm).
"""
import datetime, json, mimetypes, os, re, sys
from urllib.parse import urlparse, unquote

from playwright.sync_api import sync_playwright

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGUES = {'en', 'de', 'es', 'it', 'pt'}
EXCLUES = {'404.html', 'offline.html', 'fav-pont.html', 'donnees-pont.html', 'admin-pont.html', 'gtm.html'}  # pages techniques, jamais lues par un visiteur
CITENT = {'chartes.html', 'chartes-conformite.html'}  # pages du guide qui citent les formules interdites pour les expliquer

# Sites et couleur d'identité (charte graphique, proposition A retenue)
SITES = [
    ('guide', 'Le guide', '#2b2f36'), ('pistol', 'Pistolet', '#e0601f'), ('prep', 'Préparation', '#7656d6'),
    ('rifle', 'Carabine', '#12938a'), ('edt', 'École de tir', '#e5473d'), ('sq', 'SQ Air', '#0e7c86'),
    ('tar', 'TAR', '#1d3f8f'), ('handi', 'Handi', '#3d8f2a'), ('juge', 'Juge', '#c00d1e'), ('qcm', 'QCM', '#0369a1'), ('secu', 'Sécurité', '#7e6200'),
    ('club', 'Club', '#c4302b'), ('iau', 'Arbalète', '#8a4b16'), ('mlaic', 'Armes anciennes', '#556b2f'), ('prov', 'Prov', '#7a4fa8'),
    ('actu', 'Actu', '#8a5f00'), ('thot', 'Thot', '#44546a'), ('tsa', 'TSA', '#1377c5'),
]
# Le site du club TSA a sa propre charte (tsa.montirsportif.com/charte.html), son pied de page et sa feuille de style :
# ces deux règles du socle commun ne le concernent pas.
HORS_SOCLE = {'tsa': {'pied', 'commune'}}

# Règles : (id, famille, libellé, portée) — portée « page » ou « site »
REGLES = [
    ('h1', 'Hiérarchie', 'Un seul titre principal (H1)', 'page'),
    ('titres', 'Hiérarchie', 'Intertitres sans saut de niveau', 'page'),
    ('sommaire', 'Sommaires', 'Sommaire dès 4 intertitres H2', 'page'),
    ('ancres', 'Sommaires', 'Chaque H2 a une ancre (page longue)', 'page'),
    ('haut', 'Sommaires', 'Lien « Haut de page » (page longue)', 'page'),
    ('fil', 'Navigation', 'Fil d’Ariane', 'page'),
    ('pied', 'Navigation', 'Pied de page commun', 'page'),
    ('evitement', 'Navigation', 'Lien « Aller au contenu »', 'page'),
    ('liens', 'Navigation', 'Aucun lien interne cassé', 'page'),
    ('contraste', 'Accessibilité', 'Contraste des textes suffisant', 'page'),
    ('alt', 'Accessibilité', 'Images avec texte alternatif', 'page'),
    ('noms', 'Accessibilité', 'Liens, boutons et champs nommés', 'page'),
    ('aria', 'Accessibilité', 'Autres critères WCAG A/AA (axe)', 'page'),
    ('largeur', 'Mobile', 'Pas de défilement de côté (320 px)', 'page'),
    ('cibles', 'Mobile', 'Boutons d’au moins 44 px', 'page'),
    ('sources', 'Éditorial', 'Aucune source citée', 'page'),
    ('vous', 'Éditorial', 'Vouvoiement', 'page'),
    ('date', 'Éditorial', 'Date de mise à jour affichée', 'page'),
    ('accent', 'Graphique', 'Couleur d’accent du site', 'site'),
    ('luciole', 'Graphique', 'Police Luciole', 'site'),
    ('commune', 'Graphique', 'Feuille de style commune', 'site'),
    ('sombre', 'Graphique', 'Mode sombre', 'site'),
    ('mouvement', 'Accessibilité', 'Option « réduire les animations »', 'site'),
    ('focus', 'Accessibilité', 'Focus clavier visible', 'site'),
    ('decl', 'Accessibilité', 'Lien « Accessibilité » en pied', 'site'),
]
AXE_REGLE = {'color-contrast': 'contraste', 'image-alt': 'alt', 'input-image-alt': 'alt', 'role-img-alt': 'alt',
             'svg-img-alt': 'alt', 'link-name': 'noms', 'button-name': 'noms', 'label': 'noms', 'select-name': 'noms',
             'input-button-name': 'noms', 'frame-title': 'noms'}
AIDE_FR = {'color-contrast': 'Contraste insuffisant', 'image-alt': 'Image sans texte alternatif', 'link-name': 'Lien sans nom',
           'button-name': 'Bouton sans nom', 'label': 'Champ sans libellé', 'select-name': 'Liste sans libellé',
           'scrollable-region-focusable': 'Zone défilante inaccessible au clavier', 'aria-allowed-attr': 'Attribut ARIA non autorisé',
           'list': 'Liste mal construite', 'listitem': 'Élément de liste hors liste', 'nested-interactive': 'Éléments cliquables imbriqués',
           'link-in-text-block': 'Lien distingué par la couleur seule', 'duplicate-id-aria': 'Identifiant en double',
           'meta-viewport': 'Zoom bloqué', 'html-has-lang': 'Langue de la page absente', 'document-title': 'Titre de page absent'}
AXE_IGNORE = {'heading-order', 'page-has-heading-one', 'landmark-one-main', 'region', 'bypass'}  # contrôlées à part

SOURCES = re.compile(r"\bd['’]après\b|\bsources?\s*:|\bauteurs?\s*:|\bextrait de\b|\btiré de\b", re.I)
TU = re.compile(r"\b(tu|toi|ton|tes|t['’]es|t['’]as)\b", re.I)
MAJ = re.compile(r"mis(e)? à jour|actualisé le|dernière modification", re.I)

COLLECTE = r"""() => {
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const main = document.querySelector('main') || document.body;
  const hs = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].filter(vis);
  const niveaux = hs.map(h => +h.tagName[1]);
  let saut = null;
  for (let i = 1; i < niveaux.length; i++) if (niveaux[i] > niveaux[i - 1] + 1) { saut = 'H' + niveaux[i - 1] + ' puis H' + niveaux[i] + ' (« ' + hs[i].textContent.trim().slice(0, 50) + ' »)'; break; }
  const h2 = hs.filter(h => h.tagName === 'H2');
  const ids = h2.map(h => h.id || (h.closest('section[id]') || {}).id || '').filter(Boolean);
  const ancresManq = h2.filter(h => !(h.id || (h.closest('section[id]') || {}).id)).map(h => h.textContent.trim().slice(0, 40));
  let sommaire = false;
  for (const box of document.querySelectorAll('nav, ol, ul, .p-somm, [class*=somm], [id*=somm], [class*=toc], [id*=toc]')) {
    const n = [...box.querySelectorAll('a[href*="#"]')].filter(a => { const id = decodeURIComponent((a.getAttribute('href').split('#')[1] || '')); return id && ids.includes(id); }).length;
    if (n >= Math.min(3, ids.length) && n > 0) { sommaire = true; break; }
  }
  const liens = [...document.querySelectorAll('a[href]')];
  const haut = liens.some(a => /haut de (la )?page|retour en haut|↑/i.test(a.textContent) && /#/.test(a.getAttribute('href')));
  const evit = liens.slice(0, 8).some(a => /^#/.test(a.getAttribute('href')) && /contenu|content/i.test(a.textContent));
  const fil = !!document.querySelector('nav.fil, .fil, .breadcrumb, nav[aria-label*="Ariane" i], nav[aria-label*="breadcrumb" i], [itemtype*=BreadcrumbList], .crumbs, #crumbs');
  const pied = !!document.querySelector('#mts-footer-commun, script[src*="footer-commun"]');
  const footer = document.querySelector('footer');
  const decl = !!footer && [...footer.querySelectorAll('a')].some(a => /accessibilit/i.test(a.textContent) && !/stand/i.test(a.textContent));
  const petits = [...document.querySelectorAll('button, [role=button], input[type=submit], input[type=button], select, nav a')].filter(vis)
    .filter(e => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 44; })
    .map(e => (e.textContent || e.getAttribute('aria-label') || e.value || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 30));
  const largeur = document.documentElement.scrollWidth - window.innerWidth;
  let large = '';
  if (largeur > 1) { for (const e of document.body.querySelectorAll('*')) { const r = e.getBoundingClientRect(); if (r.right > window.innerWidth + 1 && r.width > 0 && getComputedStyle(e).position !== 'fixed') { large = e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : ''); break; } } }
  return { niveaux, saut, h1: niveaux.filter(n => n === 1).length, nh2: h2.length, ancresManq, sommaire, haut, evit, fil, pied, decl,
           petits, largeur, large, texte: main.innerText || '', hrefs: liens.map(a => a.href), titre: document.title };
}"""


def pages_du_site(dossier):
    out = []
    for base, dirs, fichiers in os.walk(dossier):
        rel = os.path.relpath(base, dossier)
        haut = '' if rel == '.' else rel.split(os.sep)[0]
        if haut in LANGUES or haut.startswith('.') or haut in ('node_modules', 'tools') or (haut == 'outils' and dossier == RACINE):
            dirs[:] = []
            continue
        for f in fichiers:
            if not f.endswith('.html') or f.endswith('.modele.html') or f in EXCLUES:
                continue
            chemin = os.path.join(base, f)
            with open(chemin, encoding='utf-8', errors='ignore') as h:
                debut = h.read(4000)
            if 'http-equiv="refresh"' in debut or "http-equiv='refresh'" in debut:
                continue  # page déplacée (redirection)
            out.append(os.path.normpath(os.path.join(rel, f)).replace(os.sep, '/'))
    return sorted(out)


COMMUNE = 'https://pistol.montirsportif.com/css/mts-commun.css'  # feuille de style commune, hébergée une seule fois


def branchement(dossier, pages, sid):
    """Pages qui chargent la feuille commune et se déclarent sur <html data-mts-site>."""
    lien = decl = 0
    for page in pages:
        with open(os.path.join(dossier, page), encoding='utf-8', errors='ignore') as h:
            s = h.read()
        lien += COMMUNE in s
        decl += bool(re.search(r'<html\b[^>]*data-mts-site="%s"' % sid, s))
    return lien, decl


def css_du_site(dossier):
    t = ''
    for base, dirs, fichiers in os.walk(dossier):
        if '.git' in base or 'node_modules' in base or os.path.relpath(base, dossier).split(os.sep)[0] in LANGUES:
            continue
        for f in fichiers:
            if f.endswith('.css') or f.endswith('.html'):
                try:
                    with open(os.path.join(base, f), encoding='utf-8', errors='ignore') as h:
                        s = h.read()
                except OSError:
                    continue
                if f.endswith('.html'):  # styles écrits dans la page
                    s = ' '.join(re.findall(r'<style[^>]*>(.*?)</style>', s, flags=re.S))
                t += s + '\n'
    return t


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    dsites, axe_js = sys.argv[1], sys.argv[2]
    sortie = sys.argv[3] if len(sys.argv) > 3 else os.path.join(RACINE, 'data', 'conformite.json')
    with open(axe_js, encoding='utf-8') as f:
        axe = f.read()
    dossiers = {s: (RACINE if s == 'guide' else os.path.join(dsites, s)) for s, _, _ in SITES}

    def servir(route):
        u = urlparse(route.request.url)
        m = re.match(r'^([a-z]+)\.montirsportif\.com$', u.hostname or '')
        if not m or m.group(1) not in dossiers or not os.path.isdir(dossiers[m.group(1)]):
            return route.abort()
        p = unquote(u.path).lstrip('/') or 'index.html'
        if p.endswith('/'):
            p += 'index.html'
        f = os.path.normpath(os.path.join(dossiers[m.group(1)], p))
        if not f.startswith(dossiers[m.group(1)]) or not os.path.isfile(f):
            return route.fulfill(status=404, body='')
        with open(f, 'rb') as h:
            route.fulfill(status=200, body=h.read(), content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')

    resultat = {'date': datetime.date.today().isoformat(),
                'genere': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'reference': 'https://guide.montirsportif.com/chartes.html',
                'regles': [{'id': i, 'famille': fa, 'libelle': l, 'portee': po} for i, fa, l, po in REGLES], 'sites': []}
    with sync_playwright() as pw:
        nav = pw.chromium.launch()
        ctx = nav.new_context(viewport={'width': 320, 'height': 800}, service_workers='block', locale='fr-FR')
        ctx.route('**/*', servir)
        for sid, nom, couleur in SITES:
            dossier = dossiers[sid]
            if not os.path.isdir(dossier):
                print('site absent :', sid)
                continue
            pages = pages_du_site(dossier)
            css = css_du_site(dossier).lower()
            lien, decl = branchement(dossier, pages, sid)
            commune = bool(pages) and lien == len(pages)
            if commune:  # les règles de la feuille commune comptent pour le site qui la charge
                fc = os.path.join(dossiers['pistol'], 'css', 'mts-commun.css')
                if os.path.isfile(fc):
                    with open(fc, encoding='utf-8') as h:
                        css += '\n' + h.read().lower()
            site = {'id': sid, 'nom': nom, 'couleur': couleur, 'pages': len(pages), 'regles': {}, 'defauts': []}
            compte = {r[0]: [0, 0] for r in REGLES if r[3] == 'page'}  # [conformes, concernées]
            decl_vue = False

            def noter(regle, ok, page, detail=''):
                compte[regle][1] += 1
                if ok:
                    compte[regle][0] += 1
                else:
                    site['defauts'].append({'page': page, 'regle': regle, 'detail': detail[:160]})

            pg = ctx.new_page()
            for page in pages:
                url = 'https://%s.montirsportif.com/%s' % (sid, page)
                try:
                    pg.goto(url, wait_until='load', timeout=20000)
                    pg.wait_for_timeout(250)
                    d = pg.evaluate(COLLECTE)
                    pg.add_script_tag(content=axe)
                    ax = pg.evaluate("""() => axe.run(document, {runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']}, resultTypes: ['violations']})
                                       .then(r => r.violations.map(v => { const n0 = v.nodes[0] || {}, a = ((n0.any || [])[0] || {}).data || {}; return {id: v.id, n: v.nodes.length, aide: v.help,
                                         ex: (a.contrastRatio ? a.fgColor + ' sur ' + a.bgColor + ' = ' + a.contrastRatio + ':1 ' : '') + String(n0.target || '').slice(0, 60)}; }))""")
                except Exception as e:  # page qui ne se charge pas : signalée, pas comptée
                    site['defauts'].append({'page': page, 'regle': 'liens', 'detail': 'Page impossible à ouvrir : %s' % str(e)[:100]})
                    continue
                decl_vue = decl_vue or d['decl']
                noter('h1', d['h1'] == 1, page, '%d titres H1' % d['h1'])
                noter('titres', not d['saut'], page, d['saut'] or '')
                if d['nh2'] >= 4:
                    noter('sommaire', d['sommaire'], page, '%d intertitres H2, pas de sommaire' % d['nh2'])
                    noter('ancres', not d['ancresManq'], page, 'Sans ancre : ' + ', '.join(d['ancresManq'][:3]))
                if d['nh2'] >= 7:
                    noter('haut', d['haut'], page, '%d sections, pas de lien « Haut de page »' % d['nh2'])
                noter('fil', d['fil'], page)
                if 'pied' not in HORS_SOCLE.get(sid, ()):
                    noter('pied', d['pied'], page)
                noter('evitement', d['evit'], page)
                casses = []
                for h in d['hrefs']:
                    u = urlparse(h)
                    m = re.match(r'^([a-z]+)\.montirsportif\.com$', u.hostname or '')
                    if not m or m.group(1) not in dossiers or not os.path.isdir(dossiers[m.group(1)]):
                        continue
                    p = unquote(u.path).lstrip('/')
                    if not p or p.endswith('/'):
                        p += 'index.html'
                    if not p.endswith('.html') and '.' not in p.split('/')[-1]:
                        continue
                    if not os.path.exists(os.path.join(dossiers[m.group(1)], p)):
                        casses.append(h.split('#')[0])
                casses = sorted(set(casses))
                noter('liens', not casses, page, ', '.join(casses[:3]))
                vio = {}
                for v in ax:
                    if v['id'] in AXE_IGNORE:
                        continue
                    r = AXE_REGLE.get(v['id'], 'aria')
                    vio.setdefault(r, []).append('%s : %d élément(s), ex. %s' % (AIDE_FR.get(v['id'], v['aide']), v['n'], v['ex']))
                for r in ('contraste', 'alt', 'noms', 'aria'):
                    noter(r, r not in vio, page, '; '.join(vio.get(r, [])))
                noter('largeur', d['largeur'] <= 1, page, 'Dépasse de %d px (%s)' % (d['largeur'], d['large']))
                noter('cibles', not d['petits'], page, '%d éléments trop petits : %s' % (len(d['petits']), ', '.join(d['petits'][:4])))
                src = sorted(set(m.group(0) for m in SOURCES.finditer(d['texte'])))
                if sid == 'guide' and page in CITENT:
                    src = []  # ces pages citent les formules pour les interdire
                noter('sources', not src, page, 'Trouvé : ' + ', '.join(src[:4]))
                tu = [] if sid == 'guide' and page in CITENT else TU.findall(d['texte'])
                noter('vous', len(tu) < 3, page, '%d formes de tutoiement (%s)' % (len(tu), ', '.join(sorted(set(t.lower() for t in tu)))))
                noter('date', bool(MAJ.search(d['texte'])), page)
            pg.close()
            for r, (ok, n) in compte.items():
                site['regles'][r] = {'conformes': ok, 'concernees': n, 'score': round(100 * ok / n) if n else None}
            site_ok = {
                'accent': couleur.lower() in css and decl == len(pages),
                'luciole': 'luciole' in css,
                'commune': commune,
                'sombre': 'prefers-color-scheme: dark' in css or 'prefers-color-scheme:dark' in css,
                'mouvement': 'prefers-reduced-motion' in css,
                'focus': ':focus-visible' in css or ':focus{' in css or ':focus {' in css,
                'decl': decl_vue,
            }
            details = {'accent': 'La couleur %s n’apparaît pas dans les styles' % couleur, 'luciole': 'Police Luciole absente',
                       'commune': 'La feuille de style commune n’est pas chargée par toutes les pages (%d sur %d)' % (lien, len(pages)), 'sombre': 'Aucun style pour le mode sombre',
                       'mouvement': 'Aucun style « prefers-reduced-motion »', 'focus': 'Aucun style de focus clavier',
                       'decl': 'Pas de lien « Accessibilité » dans le pied de page'}
            for r, ok in site_ok.items():
                if r in HORS_SOCLE.get(sid, ()):
                    site['regles'][r] = {'conformes': 0, 'concernees': 0, 'score': None}
                    continue
                site['regles'][r] = {'conformes': int(ok), 'concernees': 1, 'score': 100 if ok else 0}
                if not ok:
                    site['defauts'].append({'page': '(tout le site)', 'regle': r, 'detail': details[r]})
            notes = [v['score'] for v in site['regles'].values() if v['score'] is not None]
            site['score'] = round(sum(notes) / len(notes)) if notes else None
            resultat['sites'].append(site)
            print('%-7s %3d pages  score %s  %d défauts' % (sid, len(pages), site['score'], len(site['defauts'])))
        nav.close()
    os.makedirs(os.path.dirname(sortie), exist_ok=True)
    try:  # résultats inchangés : on garde l'ancienne date, pour ne pas enregistrer une modification chaque nuit
        with open(sortie, encoding='utf-8') as f:
            ancien = json.load(f)
        if {k: v for k, v in ancien.items() if k not in ('date', 'genere')} == {k: v for k, v in resultat.items() if k not in ('date', 'genere')}:
            resultat['date'] = ancien['date']
    except (OSError, ValueError, KeyError):
        pass
    with open(sortie, 'w', encoding='utf-8') as f:
        json.dump(resultat, f, ensure_ascii=False, indent=0)


if __name__ == '__main__':
    main()
