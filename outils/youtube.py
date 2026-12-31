#!/usr/bin/env python3
"""Activité de la chaîne YouTube MonTirSportif, pour la page activite-youtube.html (sous-page des statistiques).

    YOUTUBE_API_KEY=... python3 outils/youtube.py

L'API YouTube Data ne donne que des compteurs du moment. Le script les relève chaque jour et en déduit les vues par jour :
- data/youtube-historique.json : vues et abonnés par jour jusqu'au jour « fin », lus dans YouTube Studio (des jours plus récents peuvent y être ajoutés) ;
- data/youtube-releves.json    : compteurs relevés à chaque passage (chaîne, et vues de chaque vidéo publique) ;
- data/youtube.json            : ce que lit la page.

Les jours sont ceux de YouTube (minuit, heure du Pacifique = 9 h à Paris), comme dans YouTube Studio.
Le nombre d'abonnés de l'API est arrondi par YouTube (1 480 pour 1 481) : les gains récents sont approximatifs.
"""
import bisect, datetime as dt, json, os, re, sys, urllib.error, urllib.parse, urllib.request
from zoneinfo import ZoneInfo

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHAINE = 'UC0neecCoEO2zE_1lV-Zqf3w'
API = 'https://www.googleapis.com/youtube/v3/'
PT = ZoneInfo('America/Los_Angeles')
PERIODES = (7, 30, 120, 365)
UN = dt.timedelta(1)
date = dt.date.fromisoformat


def chemin(nom):
    return os.path.join(RACINE, 'data', nom)


def lire(nom, defaut=None):
    try:
        with open(chemin(nom), encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        if defaut is None:
            raise
        return defaut


def ecrire(nom, x):
    with open(chemin(nom), 'w', encoding='utf-8') as f:
        json.dump(x, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')


def api(quoi, **q):
    q['key'] = os.environ['YOUTUBE_API_KEY'].strip()
    try:
        with urllib.request.urlopen(API + quoi + '?' + urllib.parse.urlencode(q), timeout=30) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:   # sans l'adresse, qui contient la clé
        sys.exit(f'API YouTube, {quoi} : erreur {e.code}')


def secondes(iso):
    m = re.fullmatch(r'P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?', iso or '')
    j, h, mn, s = (int(x or 0) for x in m.groups()) if m else (0, 0, 0, 0)
    return ((j * 24 + h) * 60 + mn) * 60 + s


def videos_publiques():
    ids, page = [], ''
    while True:
        r = api('playlistItems', part='contentDetails', playlistId='UU' + CHAINE[2:], maxResults=50, **({'pageToken': page} if page else {}))
        ids += [i['contentDetails']['videoId'] for i in r['items']]
        page = r.get('nextPageToken')
        if not page:
            break
    ids, V = list(dict.fromkeys(ids)), {}
    for k in range(0, len(ids), 50):
        for i in api('videos', part='snippet,contentDetails,statistics,status', id=','.join(ids[k:k + 50]), maxResults=50)['items']:
            if i['status']['privacyStatus'] != 'public' or 'viewCount' not in i['statistics']:
                continue
            pub = dt.datetime.fromisoformat(i['snippet']['publishedAt'].replace('Z', '+00:00')).astimezone(PT).date()
            V[i['id']] = {'t': i['snippet']['title'], 'd': pub.isoformat(), 's': secondes(i['contentDetails'].get('duration')), 'v': int(i['statistics']['viewCount'])}
    return V


def fin_jour(d):
    """Instant où finit le jour d de YouTube."""
    return dt.datetime.combine(d + UN, dt.time(), PT).timestamp()


def main():
    H, R = lire('youtube-historique.json'), lire('youtube-releves.json', {'chaine': [], 'videos': {}})
    maintenant = dt.datetime.now(dt.timezone.utc)
    st = api('channels', part='statistics', id=CHAINE)['items'][0]['statistics']
    V = videos_publiques()
    if not V:
        sys.exit('Aucune vidéo lue : relevé abandonné, rien n’est modifié.')
    t = int(maintenant.timestamp())
    R['chaine'].append([t, int(st['viewCount']), int(st['subscriberCount'])])

    # Vues par jour depuis la fin de l'historique : compteur ramené à l'heure exacte où finit chaque jour
    fin = date(H['fin'])
    # Le compteur public retarde d'un à deux milliers de vues sur Studio : on ne compare donc que des compteurs entre eux,
    # sans repartir du total de Studio (sinon le premier jour qui suit l'historique paraîtrait presque vide).
    P = R['chaine']
    if P[0][0] > fin_jour(fin):
        P = [[fin_jour(fin), H['vues_total_fin'], H['abonnes_fin']]] + P
    T = [p[0] for p in P]

    def compteur(x):
        i = min(max(bisect.bisect_left(T, x), 1), len(P) - 1)
        a, b = P[i - 1], P[i]
        return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])

    vues, abo, n = list(H['vues']), [], H['abonnes_fin']
    for net in reversed(H['abonnes_net']):
        abo.append(n)
        n -= net
    abo.reverse()
    d = fin + UN
    while fin_jour(d) <= t:
        vues.append(max(0, round(compteur(fin_jour(d)) - compteur(fin_jour(d - UN)))))
        abo.append(P[bisect.bisect_left(T, fin_jour(d))][2])
        d += UN
    dernier = d - UN

    # Compteurs de chaque vidéo : un relevé par jour gardé 40 jours, puis un par semaine pendant 13 mois
    R['videos'][dernier.isoformat()] = {i: v['v'] for i, v in V.items()}
    for k in list(R['videos']):
        age = (dernier - date(k)).days
        if age > 400 or (age > 40 and date(k).weekday() != 0):
            del R['videos'][k]

    # Départ : les vues du 29 novembre au 28 décembre 2026 lues dans Studio, pour les 50 vidéos les plus vues
    dep = H['videos_periode']
    if 'depart' not in R:
        R['depart'] = {i: max(0, V[i]['v'] - x) for i, x in dep['vues'].items() if i in V}
    R['depart'] = {i: x for i, x in R['depart'].items() if i in V and V[i]['d'] < dep['du']}   # publiée depuis : départ à zéro
    releves = {date(k): x for k, x in R['videos'].items()}
    releves.setdefault(date(dep['du']) - UN, R['depart'])
    top = {}
    for per in PERIODES:
        avant = [k for k in releves if k <= dernier - per * UN]
        k = max(avant) if avant else min(releves)
        gains = {}
        for i, v in V.items():
            if i in releves[k]:
                gains[i] = v['v'] - releves[k][i]
            elif date(v['d']) > k:
                gains[i] = v['v']
        ordre = sorted((i for i in gains if gains[i] > 0), key=lambda i: -gains[i])[:12]
        neuves = [i for i, v in V.items() if date(v['d']) > dernier - per * UN]
        top[str(per)] = {'depuis': (k + UN).isoformat(), 'videos': [[i, gains[i]] for i in ordre],
                         'nouvelles': sorted(neuves, key=lambda i: -V[i]['v'])[:12]}

    toujours = sorted(V, key=lambda i: -V[i]['v'])[:12]
    cites = {i for x in top.values() for i, _ in x['videos']} | {i for x in top.values() for i in x['nouvelles']} | set(toujours)
    pubs = {}
    for v in V.values():
        pubs[v['d']] = pubs.get(v['d'], 0) + 1
    ecrire('youtube-releves.json', R)
    ecrire('youtube.json', {
        'maj': maintenant.strftime('%Y-%m-%dT%H:%M:%SZ'), 'debut': H['debut'], 'fin': dernier.isoformat(), 'historique_fin': H['fin'],
        'total': {'vues': max(int(st['viewCount']), H['vues_total_fin']), 'abonnes': int(st['subscriberCount']), 'videos': len(V)},
        'vues': vues, 'abonnes': abo, 'publications': dict(sorted(pubs.items())),
        'top': top, 'toujours': toujours, 'videos': {i: V[i] for i in sorted(cites)}})
    print(f'{len(V)} vidéos publiques ({sum(v["v"] for v in V.values())} vues en les additionnant), {st["viewCount"]} vues, {st["subscriberCount"]} abonnés ; derniers jours : {vues[-4:]}, jusqu’au {dernier}')


if __name__ == '__main__':
    main()
