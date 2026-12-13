#!/usr/bin/env python3
"""Ajoute (ou met à jour) les données structurées VideoObject dans les pages d'un site MonTirSportif.

    python3 outils/videos_jsonld.py DOSSIER_DU_SITE [data/videos.json]

Pour chaque page HTML qui intègre des vidéos au format de la charte (<div class="yt" data-id="…">),
écrit juste avant </head> un bloc :
    <script type="application/ld+json" id="mts-videos">…</script>
qui décrit chaque vidéo (schema.org VideoObject : nom, description, miniature, date, durée, lecteur).
Le bloc est remplacé à chaque passage : le script peut être relancé sans risque.

Les informations viennent de l'inventaire data/videos.json (outils/videos.py). Le nom de la vidéo
est celui affiché dans la page, donc dans la langue de la page. Les vidéos introuvables ou non
publiques sur YouTube sont laissées de côté. La description YouTube n'est pas reprise (règle
« aucune source citée ») : la description est construite à partir du nom et du titre de la page.
"""
import html, json, os, re, sys

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
YT = re.compile(r'<div class="yt" data-id="([A-Za-z0-9_-]{11})"[^>]*>(.*?)</div>', re.S)
LABEL = re.compile(r'aria-label="[^"]*?:\s*([^"]+)"')
BLOC = re.compile(r'\s*<script type="application/ld\+json" id="mts-videos">.*?</script>', re.S)
GUILLEMETS = {'en': ('“', '”'), 'de': ('„', '“')}
TITRE = re.compile(r'<title>(.*?)</title>', re.S)
LIAISON = {'fr': 'Vidéo de la page', 'en': 'Video from the page', 'de': 'Video der Seite',
           'es': 'Vídeo de la página', 'it': 'Video della pagina', 'pt': 'Vídeo da página'}


def titre_page(s):
    m = TITRE.search(s)
    t = html.unescape(m.group(1)).strip() if m else ''
    return re.split(r'\s+[–|-]\s+', t)[0] if t else ''


def traiter(chemin, videos):
    with open(chemin, encoding='utf-8') as f:
        s = f.read()
    langue = (re.search(r'<html[^>]*\blang="([a-z]{2})', s) or [None, 'fr'])[1]
    page = titre_page(s)
    vus, objets = set(), []
    for vid, interieur in YT.findall(s):
        v = videos.get(vid)
        if vid in vus or not v or v.get('introuvable') or not v.get('public', True) or not v.get('date'):
            continue
        vus.add(vid)
        m = LABEL.search(interieur)
        nom = html.unescape(m.group(1)).strip() if m else v.get('titre') or ''
        g, d = GUILLEMETS.get(langue, ('« ', ' »'))
        desc = f'{nom}. {LIAISON.get(langue, LIAISON["fr"])} {g}{page}{d}.' if page else nom
        o = {'@type': 'VideoObject', 'name': nom, 'description': desc,
             'thumbnailUrl': v.get('miniature') or f'https://i.ytimg.com/vi/{vid}/hqdefault.jpg',
             'uploadDate': v['date'], 'embedUrl': f'https://www.youtube.com/embed/{vid}', 'inLanguage': langue}
        if v.get('duree'):
            o['duration'] = v['duree']
        objets.append(o)
    nouveau = BLOC.sub('', s)
    if objets:
        donnees = json.dumps({'@context': 'https://schema.org', '@graph': objets}, ensure_ascii=False, separators=(',', ':'))
        donnees = donnees.replace('</', '<\\/')
        nouveau = nouveau.replace('</head>', f'<script type="application/ld+json" id="mts-videos">{donnees}</script>\n</head>', 1)
    if nouveau != s:
        with open(chemin, 'w', encoding='utf-8') as f:
            f.write(nouveau)
        return len(objets)
    return None


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    site = sys.argv[1]
    source = sys.argv[2] if len(sys.argv) > 2 else os.path.join(RACINE, 'data', 'videos.json')
    with open(source, encoding='utf-8') as f:
        videos = json.load(f)['videos']
    pages = changees = objets = 0
    for base, reps, fichiers in os.walk(site):
        reps[:] = [x for x in reps if not x.startswith('.')]
        for nom in fichiers:
            if nom.endswith('.html'):
                n = traiter(os.path.join(base, nom), videos)
                pages += 1
                if n is not None:
                    changees += 1
                    objets += n
    print(f'{site} : {changees} pages mises à jour sur {pages}, {objets} vidéos décrites')


if __name__ == '__main__':
    main()
