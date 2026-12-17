#!/usr/bin/env python3
"""Inventaire des vidéos YouTube intégrées dans les 14 sites MonTirSportif, pour leur référencement.

    YOUTUBE_API_KEY=... python3 outils/videos.py [SORTIE_JSON]

1. Clone (copie légère) les dépôts publics des sites et relève chaque vidéo intégrée au format
   habituel de la charte vidéo : <div class="yt" data-id="IDENTIFIANT">, avec les pages où elle apparaît.
2. Demande à l'API YouTube Data (videos.list, 50 vidéos par appel) le titre, la description,
   la date de publication, la durée et la miniature de chaque vidéo.
3. Écrit data/videos.json, qui servira à produire les données structurées VideoObject
   (schema.org) des pages et les sitemaps vidéo.

Sans clé d'API (secret YOUTUBE_API_KEY absent), le script écrit l'inventaire seul, sans les
informations YouTube, et le signale.
"""
import datetime, json, os, re, subprocess, sys, tempfile, urllib.parse, urllib.request

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITES = ['guide', 'pistol', 'prep', 'rifle', 'edt', 'sq', 'tar', 'handi', 'juge', 'qcm', 'secu',
         'club', 'iau', 'mlaic', 'prov', 'actu', 'thot']
DEPOTS = {'guide': 'Guide', 'thot': 'THOT', 'qcm': 'Qcm', 'secu': 'Secu', 'mlaic': 'MLAIC'}  # noms de dépôts dont la casse diffère du sous-domaine
MOTIF = re.compile(r'class="yt"\s+data-id="([A-Za-z0-9_-]{11})"')
API = 'https://www.googleapis.com/youtube/v3/videos'


def inventaire():
    videos = {}
    with tempfile.TemporaryDirectory() as d:
        for site in SITES:
            depot = DEPOTS.get(site, site)
            dossier = os.path.join(d, site)
            r = subprocess.run(['git', 'clone', '-q', '--depth', '1', '--filter=blob:limit=2m',
                                f'https://github.com/MonTirSportif/{depot}.git', dossier],
                               stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
            if r.returncode:
                print(f'{site} : clonage impossible ({r.stderr.strip()[:120]})', file=sys.stderr)
                continue
            for base, reps, fichiers in os.walk(dossier):
                reps[:] = [x for x in reps if not x.startswith('.')]
                for nom in fichiers:
                    if not nom.endswith('.html') or nom == '404.html':
                        continue
                    chemin = os.path.join(base, nom)
                    with open(chemin, encoding='utf-8', errors='replace') as f:
                        ids = MOTIF.findall(f.read())
                    if not ids:
                        continue
                    rel = os.path.relpath(chemin, dossier).replace(os.sep, '/')
                    url = f'https://{site}.montirsportif.com/' + ('' if rel == 'index.html' else rel)
                    for i in ids:
                        pages = videos.setdefault(i, {'pages': []})['pages']
                        if url not in pages:
                            pages.append(url)
    return videos


def completer(videos, cle):
    ids = sorted(videos)
    for k in range(0, len(ids), 50):
        q = urllib.parse.urlencode({'part': 'snippet,contentDetails,status', 'id': ','.join(ids[k:k + 50]), 'key': cle})
        with urllib.request.urlopen(f'{API}?{q}', timeout=30) as r:
            data = json.load(r)
        for it in data.get('items', []):
            sn, cd = it['snippet'], it['contentDetails']
            mini = sn.get('thumbnails', {})
            meilleure = next((mini[t]['url'] for t in ('maxres', 'standard', 'high', 'medium', 'default') if t in mini), None)
            videos[it['id']].update({
                'titre': sn.get('title'),
                'description': sn.get('description', '')[:500],
                'date': sn.get('publishedAt'),
                'duree': cd.get('duration'),          # format ISO 8601, ex. PT2M31S
                'miniature': meilleure,
                'public': it.get('status', {}).get('privacyStatus') == 'public',
                'integrable': it.get('status', {}).get('embeddable', True),
            })
    for i, v in videos.items():
        if 'titre' not in v:
            v['introuvable'] = True   # vidéo supprimée ou privée : à retirer des pages


def main():
    sortie = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RACINE, 'data', 'videos.json')
    videos = inventaire()
    cle = os.environ.get('YOUTUBE_API_KEY', '').strip()
    if cle:
        completer(videos, cle)
    else:
        print('YOUTUBE_API_KEY absente : inventaire seul, sans titres, dates ni durées.', file=sys.stderr)
    res = {
        'genere': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        'complet': bool(cle),
        'nombre': len(videos),
        'videos': dict(sorted(videos.items())),
    }
    os.makedirs(os.path.dirname(sortie), exist_ok=True)
    with open(sortie, 'w', encoding='utf-8') as f:
        json.dump(res, f, ensure_ascii=False, indent=1)
    perdues = sum(1 for v in videos.values() if v.get('introuvable'))
    print(f'{len(videos)} vidéos, {sum(len(v["pages"]) for v in videos.values())} intégrations'
          + (f', {perdues} introuvables sur YouTube' if perdues else ''))


if __name__ == '__main__':
    main()
