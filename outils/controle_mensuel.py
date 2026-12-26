#!/usr/bin/env python3
"""Contrôle mensuel de tous les sites MonTirSportif : liens, traductions, chartes.

    python3 outils/controle_mensuel.py DOSSIER_DES_SITES [RAPPORT_MD] [--sans-externes]

Lecture seule. DOSSIER_DES_SITES contient un dossier par site, en minuscules ; le guide est ce dépôt.
- Liens internes : toutes les pages, traductions et sites tsa et ctslv compris (le contrôle de nuit ne lit que le français).
- Liens externes : chaque adresse est essayée deux fois. « Cassé » = page absente (404, 410) ou site introuvable.
  Un refus (403, 429…), une erreur du serveur ou une lenteur n'est pas un lien cassé : c'est « à vérifier ».
- Traductions : sites déjà traduits seulement ; pages françaises sans traduction, ou plus récentes que leur traduction.
- Chartes : derniers résultats du contrôle de nuit (data/conformite.json).
"""
import concurrent.futures as cf, datetime, html, json, os, re, socket, ssl, sys, time, urllib.error, urllib.request
from urllib.parse import urldefrag, urljoin, urlparse, unquote, quote

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANGUES = ['en', 'de', 'es', 'it', 'pt']
SITES = ['guide', 'pistol', 'prep', 'rifle', 'edt', 'sq', 'tar', 'handi', 'juge', 'qcm', 'secu', 'club', 'iau', 'mlaic', 'prov', 'actu', 'thot', 'tsa', 'ctslv']
JAMAIS_TRADUITES = {'bensport'}  # seulement dans les sites en français (règle du 22 décembre 2026)
EXCLUES = {'404.html', 'offline.html'}
AGENT = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36 MonTirSportif-controle'
MAX = 25  # lignes par liste dans le rapport


def lire(f):
    with open(f, encoding='utf-8', errors='ignore') as h:
        return h.read()


def pages(dossier):
    for base, dirs, fichiers in os.walk(dossier):
        dirs[:] = [d for d in dirs if not d.startswith('.') and d not in ('node_modules', 'tools', 'outils')]
        for f in fichiers:
            if f.endswith('.html') and not f.endswith('.modele.html'):
                yield os.path.relpath(os.path.join(base, f), dossier).replace(os.sep, '/')


def redirection(s):
    return bool(re.search(r'http-equiv=["\']refresh', s[:4000], re.I))


def date_maj(s):
    m = re.search(r'class="maj"[^>]*>.{0,80}?datetime="(\d{4}-\d\d-\d\d)', s, re.S)
    return m.group(1) if m else None


def liens(s):
    s = re.sub(r'<!--.*?-->|<(script|style)\b.*?</\1>', '', s, flags=re.S | re.I)
    for m in re.finditer(r'<(a|img|source|iframe)\b[^>]*?\s(?:href|src)\s*=\s*("[^"]*"|\'[^\']*\')', s, re.I):
        yield html.unescape(m.group(2)[1:-1]).strip()


def essayer(url):
    """('ok' | 'casse' | 'verifier', détail)"""
    etat = ('verifier', 'pas de réponse')
    for i in range(2):
        try:
            u = quote(url, safe=":/?#[]@!$&'()*+,;=%~")
            r = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': AGENT, 'Accept': '*/*', 'Accept-Language': 'fr'}), timeout=20)
            r.read(1)
            return ('ok', '')
        except urllib.error.HTTPError as e:
            etat = ('casse' if e.code in (404, 410) else 'verifier', 'erreur %d' % e.code)
            if e.code in (401, 403, 429):
                return etat
        except urllib.error.URLError as e:
            if isinstance(e.reason, socket.gaierror):
                etat = ('casse', 'site introuvable')
            elif isinstance(e.reason, ssl.SSLError):
                etat = ('verifier', 'certificat')
            else:
                etat = ('verifier', str(e.reason)[:60])
        except Exception as e:
            etat = ('verifier', type(e).__name__)
        time.sleep(3)
    return etat


def bloc(titre, lignes, vide):
    out = ['## %s' % titre, '']
    if not lignes:
        return out + [vide, '']
    out += ['- ' + l for l in lignes[:MAX]]
    if len(lignes) > MAX:
        out.append('- … et %d autres' % (len(lignes) - MAX))
    return out + ['']


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit(__doc__)
    dossiers = {s: (RACINE if s == 'guide' else os.path.join(args[0], s)) for s in SITES}
    absents = [s for s in SITES if not os.path.isdir(dossiers[s])]
    dans_google = []
    internes, externes, retard, manquantes, npages = {}, {}, {}, {}, 0

    for sid in SITES:
        if sid in absents:
            continue
        d = dossiers[sid]
        contenu = {p: lire(os.path.join(d, p)) for p in pages(d)}
        npages += len(contenu)
        for p, s in contenu.items():
            url = 'https://%s.montirsportif.com/%s' % (sid, p)
            b = re.search(r'<base\b[^>]*href="([^"]*)"', s, re.I)
            origine = urljoin(url, b.group(1)) if b else url
            for h in liens(s):
                if not h or re.match(r'(#|mailto:|tel:|javascript:|data:|blob:|sms:|webcal:)', h, re.I) or '{{' in h or '${' in h:
                    continue
                a = urldefrag(urljoin(origine, h))[0]
                u = urlparse(a)
                if u.scheme not in ('http', 'https') or not u.hostname:
                    continue
                m = re.match(r'^([a-z]+)\.montirsportif\.com$', u.hostname.lower())
                if m and m.group(1) in dossiers:
                    if m.group(1) in absents:
                        continue
                    c = unquote(u.path).lstrip('/')
                    f = os.path.join(dossiers[m.group(1)], c)
                    ok = os.path.isfile(f) or os.path.isfile(os.path.join(f, 'index.html')) or (not c) or os.path.isfile(f + '.html')
                    if not ok:
                        internes.setdefault(a, []).append(url)
                else:
                    externes.setdefault(a, []).append(url)
        # traductions hors de Google (charte, 26/12/2026) : balise noindex obligatoire, absentes de sitemap.xml
        for p, s in contenu.items():
            if p.split('/')[0] in LANGUES and not redirection(s) and not re.search(r'<meta[^>]*noindex', s[:6000]):
                dans_google.append('%s/%s' % (sid, p))
        # traductions : seulement les sites qui en ont déjà
        langues = [l for l in LANGUES if os.path.isdir(os.path.join(d, l))]
        if langues:
            for p, s in contenu.items():
                if p.split('/')[0] in LANGUES or p.split('/')[-1] in EXCLUES or redirection(s) or 'noindex' in s[:6000] \
                        or any(x in p for x in JAMAIS_TRADUITES):
                    continue
                sans = [l for l in langues if '%s/%s' % (l, p) not in contenu]
                if sans:
                    manquantes.setdefault(sid, []).append((p, sans if len(sans) < len(langues) else []))
                fr = date_maj(s)
                vieux = [l for l in langues if '%s/%s' % (l, p) in contenu and fr and (date_maj(contenu['%s/%s' % (l, p)]) or fr) < fr]
                if vieux:
                    retard.setdefault(sid, []).append((p, fr, vieux if len(vieux) < len(langues) else []))

    casses, verifier = [], []
    if '--sans-externes' not in sys.argv:
        def un(a):
            return a, essayer(a)
        # adresses mélangées par site : on n'interroge pas le même serveur en rafale
        ordre = sorted(externes, key=lambda a: hash(a))
        with cf.ThreadPoolExecutor(12) as ex:
            for a, (etat, detail) in ex.map(un, ordre):
                if etat != 'ok':
                    (casses if etat == 'casse' else verifier).append((a, detail))

    def vu(l):
        l = sorted(set(l))
        return '%s%s' % (l[0], ' et %d autre(s) page(s)' % (len(l) - 1) if len(l) > 1 else '')

    r = ['Contrôle du %s : %d sites, %d pages, %d liens externes différents.' % (
        datetime.date.today().strftime('%d/%m/%Y'), len(SITES) - len(absents), npages, len(externes)), '']
    if absents:
        r += ['**Non contrôlés** (dépôt non récupéré) : ' + ', '.join(absents), '']
    r += ['| Contrôle | Nombre |', '| --- | --- |',
          '| Liens internes cassés | %d |' % len(internes),
          '| Liens externes cassés | %s |' % (len(casses) if '--sans-externes' not in sys.argv else 'non vérifiés'),
          '| Liens externes à vérifier à la main | %s |' % (len(verifier) if '--sans-externes' not in sys.argv else 'non vérifiés'),
          '| Pages sans traduction | %d |' % sum(map(len, manquantes.values())),
          '| Traductions plus anciennes que le français | %d |' % sum(map(len, retard.values())),
          '| Pages traduites encore proposées à Google | %d |' % len(dans_google), '']
    r += bloc('Liens internes cassés', ['`%s`, dans %s' % (a, vu(l)) for a, l in sorted(internes.items(), key=lambda x: -len(x[1]))], 'Aucun.')
    if '--sans-externes' not in sys.argv:
        r += bloc('Liens externes cassés', ['`%s` (%s), dans %s' % (a, x, vu(externes[a])) for a, x in sorted(casses)], 'Aucun.')
        par = {}
        for a, x in verifier:
            par.setdefault((urlparse(a).hostname, x), []).append(a)
        r += bloc('Liens externes à vérifier à la main', ['%s : %d lien(s), %s, ex. `%s`' % (h, len(l), x, l[0]) for (h, x), l in sorted(par.items(), key=lambda t: -len(t[1]))],
                  'Aucun.')
    r += ['## Traductions', '', 'Le français passe en premier : une page récente ou encore en chantier peut attendre.', '']
    for sid in SITES:
        if sid in manquantes:
            l = manquantes[sid]
            r.append('- **%s**, sans traduction (%d) : %s%s' % (sid, len(l), ', '.join(p + (' (%s)' % ' '.join(x) if x else '') for p, x in l[:MAX]), '…' if len(l) > MAX else ''))
        if sid in retard:
            l = retard[sid]
            r.append('- **%s**, traduction plus ancienne (%d) : %s%s' % (sid, len(l), ', '.join(p + (' (%s)' % ' '.join(x) if x else '') for p, _, x in l[:MAX]), '…' if len(l) > MAX else ''))
    if dans_google:
        r.append('- **Balise noindex manquante** (%d) : %s%s' % (len(dans_google), ', '.join(sorted(dans_google)[:MAX]), '…' if len(dans_google) > MAX else ''))
    if not manquantes and not retard and not dans_google:
        r.append('Rien à signaler.')
    r.append('')
    # chartes
    try:
        c = json.loads(lire(os.path.join(RACINE, 'data', 'conformite.json')))
        lib = {x['id']: x['libelle'] for x in c['regles']}
        r += ['## Chartes', '', 'Résultats du contrôle de nuit, inchangés depuis le %s. Détail : https://guide.montirsportif.com/chartes-conformite.html' % '/'.join(reversed(c['date'].split('-'))),
              '', '| Site | Note | Écarts | Règles les moins respectées |', '| --- | --- | --- | --- |']
        for s in sorted(c['sites'], key=lambda s: s['score'] or 0):
            pires = sorted(((v['score'], k) for k, v in s['regles'].items() if v['score'] is not None and v['score'] < 100))[:3]
            r.append('| %s | %s | %d | %s |' % (s['nom'], s['score'], len(s['defauts']), ' ; '.join('%s (%d %%)' % (lib.get(k, k), n) for n, k in pires) or '–'))
        vus = {s['id'] for s in c['sites']}
        hors = [s for s in SITES if s not in vus]
        if hors:
            r += ['', 'Pas encore suivi par le contrôle de nuit : ' + ', '.join(hors) + '.']
    except (OSError, ValueError, KeyError) as e:
        r += ['## Chartes', '', 'Résultats du contrôle de nuit illisibles (%s).' % type(e).__name__]
    sortie = args[1] if len(args) > 1 else 'rapport.md'
    with open(sortie, 'w', encoding='utf-8') as f:
        f.write('\n'.join(r)[:60000] + '\n')
    print('\n'.join(r[:12]))


if __name__ == '__main__':
    main()
