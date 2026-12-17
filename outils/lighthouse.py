#!/usr/bin/env python3
"""Mesure Lighthouse des pages d'accueil des 14 sites MonTirSportif (en ligne, sur mobile).

    python3 outils/lighthouse.py [SORTIE_JSON]

Lance Lighthouse (npm i -g lighthouse) 3 fois par site et garde la mesure médiane de performance,
car la note de vitesse varie d'un passage à l'autre. Sortie par défaut : data/lighthouse.json,
lue par la page chartes-performance.html du guide.
"""
import datetime, json, os, subprocess, sys, tempfile

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITES = [('guide', 'Le guide'), ('pistol', 'Pistolet'), ('prep', 'Préparation'), ('rifle', 'Carabine'),
         ('edt', 'École de tir'), ('sq', 'SQ Air'), ('tar', 'TAR'), ('handi', 'Handi'), ('juge', 'Juge'), ('qcm', 'QCM'), ('secu', 'Sécurité'),
         ('club', 'Club'), ('iau', 'Arbalète'), ('mlaic', 'Armes anciennes'), ('prov', 'Prov'), ('actu', 'Actu'), ('thot', 'Thot')]
CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo']
METRIQUES = {'first-contentful-paint': 'fcp', 'largest-contentful-paint': 'lcp', 'total-blocking-time': 'tbt',
             'cumulative-layout-shift': 'cls', 'speed-index': 'si', 'total-byte-weight': 'poids'}
PASSAGES = 3


def mesurer(url):
    with tempfile.TemporaryDirectory() as d:
        sortie = os.path.join(d, 'r.json')
        cmd = ['lighthouse', url, '--output=json', '--output-path=' + sortie, '--quiet', '--locale=fr',
               '--only-categories=' + ','.join(CATEGORIES), '--chrome-flags=--headless=new --no-sandbox']
        subprocess.run(cmd, check=True, timeout=240, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        with open(sortie, encoding='utf-8') as f:
            return json.load(f)


def resumer(r):
    a = r['audits']
    notes = {c: round((r['categories'][c]['score'] or 0) * 100) for c in CATEGORIES}
    met = {}
    for k, nom in METRIQUES.items():
        v = a.get(k, {}).get('numericValue')
        met[nom] = None if v is None else (round(v / 1024) if nom == 'poids' else round(v, 3) if nom == 'cls' else round(v))
    pistes = []
    for k, x in a.items():
        det = x.get('details') or {}
        if det.get('type') == 'opportunity' and (det.get('overallSavingsMs') or 0) >= 100:
            pistes.append({'id': k, 'titre': x.get('title', k), 'gain_ms': round(det['overallSavingsMs']),
                           'gain_ko': round((det.get('overallSavingsBytes') or 0) / 1024)})
    pistes.sort(key=lambda p: -p['gain_ms'])
    echecs = []  # audits de chaque catégorie non réussis (hors simples informations)
    for c in CATEGORIES:
        for ref in r['categories'][c]['auditRefs']:
            x = a.get(ref['id'], {})
            if ref.get('weight', 0) > 0 and x.get('score') is not None and x['score'] < 0.9:
                echecs.append({'id': ref['id'], 'categorie': c, 'titre': x.get('title', ref['id'])})
    return {'notes': notes, 'metriques': met, 'pistes': pistes[:6], 'echecs': echecs}


def main():
    sortie = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RACINE, 'data', 'lighthouse.json')
    res = {'date': datetime.date.today().isoformat(),
           'genere': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
           'appareil': 'mobile (Moto G Power simulé, réseau 4G lent)', 'passages': PASSAGES, 'sites': []}
    for sid, nom in SITES:
        url = 'https://%s.montirsportif.com/' % sid
        mesures = []
        for _ in range(PASSAGES):
            try:
                mesures.append(resumer(mesurer(url)))
            except Exception as e:  # un passage raté n'arrête pas les autres
                print('  échec', sid, str(e)[:120])
        if not mesures:
            res['sites'].append({'id': sid, 'nom': nom, 'url': url, 'erreur': 'Mesure impossible'})
            continue
        mesures.sort(key=lambda m: m['notes']['performance'])
        m = mesures[len(mesures) // 2]
        res['sites'].append(dict(id=sid, nom=nom, url=url, **m))
        print('%-7s perf %3d  access %3d  pratiques %3d  seo %3d' % ((sid,) + tuple(m['notes'][c] for c in CATEGORIES)))
    os.makedirs(os.path.dirname(sortie), exist_ok=True)
    with open(sortie, 'w', encoding='utf-8') as f:
        json.dump(res, f, ensure_ascii=False, indent=0)


if __name__ == '__main__':
    main()
