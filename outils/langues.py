#!/usr/bin/env python3
"""Guide MonTirSportif : une vraie adresse par langue pour Google.

À partir des pages françaises de la racine, fabrique en/, de/, es/, it/, pt/
(même page, en-tête traduit : titre, description, adresse officielle, langues
alternatives) et refait sitemap.xml. Les pages françaises reçoivent aussi
le bloc des langues. À relancer après chaque modification d'une page :
    python3 outils/langues.py
Les pages de langue sont des copies : ne pas les modifier à la main.
"""
import html, json, os, re, datetime

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://guide.montirsportif.com/'
LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt']
LOCALE = {'fr': 'fr_FR', 'en': 'en_GB', 'de': 'de_DE', 'es': 'es_ES', 'it': 'it_IT', 'pt': 'pt_PT'}
GUIDE = {'fr': 'Le guide MonTirSportif', 'en': 'The MonTirSportif guide', 'de': 'Der MonTirSportif-Wegweiser',
         'es': 'La guía MonTirSportif', 'it': 'La guida MonTirSportif', 'pt': 'O guia MonTirSportif'}
FIXES = {
    'index': {
        'en': ('The MonTirSportif guide', 'The MonTirSportif guide: every page of the MonTirSportif sport shooting sites in one place, in 6 languages. Search, follow a path or browse by site.'),
        'de': ('Der MonTirSportif-Wegweiser', 'Der MonTirSportif-Wegweiser: alle Seiten der Sportschieß-Websites von MonTirSportif an einem Ort, in 6 Sprachen. Suchen oder Website für Website stöbern.'),
        'es': ('La guía MonTirSportif', 'La guía MonTirSportif: todas las páginas de los sitios de tiro deportivo MonTirSportif en un solo lugar, en 6 idiomas. Busque o recorra sitio por sitio.'),
        'it': ('La guida MonTirSportif', 'La guida MonTirSportif: tutte le pagine dei siti di tiro sportivo MonTirSportif in un unico posto, in 6 lingue. Cerca o sfoglia sito per sito.'),
        'pt': ('O guia MonTirSportif', 'O guia MonTirSportif: todas as páginas dos sites de tiro desportivo MonTirSportif num só lugar, em 6 línguas. Pesquise ou percorra site a site.'),
    },
    'toutes-les-pages': {
        'en': ('All pages, by theme – The MonTirSportif guide', 'Every page of the MonTirSportif sport shooting sites sorted by theme, with a contents list: discover, technique, tools, preparation, equipment, safety.'),
        'de': ('Alle Seiten, nach Thema – Der MonTirSportif-Wegweiser', 'Alle Seiten der Sportschieß-Websites von MonTirSportif nach Thema geordnet, mit Inhaltsverzeichnis: Entdecken, Technik, Werkzeuge, Vorbereitung.'),
        'es': ('Todas las páginas, por tema – La guía MonTirSportif', 'Todas las páginas de los sitios de tiro deportivo MonTirSportif ordenadas por tema, con índice: descubrir, técnica, herramientas, preparación.'),
        'it': ('Tutte le pagine, per tema – La guida MonTirSportif', 'Tutte le pagine dei siti di tiro sportivo MonTirSportif ordinate per tema, con indice: scoprire, tecnica, strumenti, preparazione, sicurezza.'),
        'pt': ('Todas as páginas, por tema – O guia MonTirSportif', 'Todas as páginas dos sites de tiro desportivo MonTirSportif organizadas por tema, com índice: descobrir, técnica, ferramentas, preparação.'),
    },
    'epreuves': {
        'en': ('All events – The MonTirSportif guide', 'Every sport shooting event described on the MonTirSportif sites, with its code: pistol, rifle, crossbow, shooting school, para shooting, TAR, muzzle-loading.'),
        'de': ('Alle Disziplinen – Der MonTirSportif-Wegweiser', 'Alle auf den MonTirSportif-Websites beschriebenen Disziplinen mit ihrem Code: Pistole, Gewehr, Armbrust, Schießschule, Para-Schießen, TAR, Vorderlader.'),
        'es': ('Todas las pruebas – La guía MonTirSportif', 'Todas las pruebas de tiro descritas en los sitios MonTirSportif, con su código: pistola, carabina, ballesta, escuela de tiro, para-tiro, TAR, avancarga.'),
        'it': ('Tutte le gare – La guida MonTirSportif', 'Tutte le gare di tiro descritte sui siti MonTirSportif, con il loro codice: pistola, carabina, balestra, scuola di tiro, para-tiro, TAR, avancarica.'),
        'pt': ('Todas as provas – O guia MonTirSportif', 'Todas as provas de tiro descritas nos sites MonTirSportif, com o seu código: pistola, carabina, besta, escola de tiro, para-tiro, TAR, antecarga.'),
    },
    'a-propos': {
        'en': ('About the guide – MonTirSportif', 'About the MonTirSportif guide: what it does, the MonTirSportif family of sites, contact, disclaimer, cookies and site activity. In 6 languages.'),
        'de': ('Über den Wegweiser – MonTirSportif', 'Über den MonTirSportif-Wegweiser: was er bietet, die Websites der MonTirSportif-Familie, Kontakt, Hinweis, Cookies und Aktivität der Websites.'),
        'es': ('Acerca de la guía – MonTirSportif', 'Acerca de la guía MonTirSportif: qué hace, los sitios de la familia MonTirSportif, contacto, aviso, cookies y actividad de los sitios. En 6 idiomas.'),
        'it': ('Informazioni sulla guida – MonTirSportif', 'Informazioni sulla guida MonTirSportif: cosa fa, i siti della famiglia MonTirSportif, contatti, avvertenza, cookie e attività dei siti. In 6 lingue.'),
        'pt': ('Sobre o guia – MonTirSportif', 'Sobre o guia MonTirSportif: o que faz, os sites da família MonTirSportif, contacto, aviso, cookies e atividade dos sites. Em 6 línguas.'),
    },
    'favoris': {
        'en': ('My favourites: how-to and video – The MonTirSportif guide', 'My favourites, your personal MonTirSportif space: keep pages from every site in one place. Step-by-step guide and video demonstration.'),
        'de': ('Meine Favoriten: Anleitung und Video – Der MonTirSportif-Wegweiser', 'Meine Favoriten, Ihr persönlicher MonTirSportif-Bereich: Seiten aller Websites an einem Ort. Schritt-für-Schritt-Anleitung und Video.'),
        'es': ('Mis favoritos: instrucciones y vídeo – La guía MonTirSportif', 'Mis favoritos, su espacio personal MonTirSportif: las páginas de todos los sitios en un solo lugar. Instrucciones paso a paso y vídeo.'),
        'it': ('I miei preferiti: istruzioni e video – La guida MonTirSportif', 'I miei preferiti, il tuo spazio personale MonTirSportif: le pagine di tutti i siti in un unico posto. Istruzioni passo passo e video.'),
        'pt': ('Os meus favoritos: instruções e vídeo – O guia MonTirSportif', 'Os meus favoritos, o seu espaço pessoal MonTirSportif: as páginas de todos os sites num só lugar. Instruções passo a passo e vídeo.'),
    },
    'mon-espace': {
        'en': ('My space – The MonTirSportif guide', 'Join MonTirSportif and keep your favourite pages from every site in one place: view, sort, rename and delete them, on all your devices.'),
        'de': ('Mein Bereich – Der MonTirSportif-Wegweiser', 'Treten Sie MonTirSportif bei und behalten Sie Ihre Lieblingsseiten aller Websites an einem Ort: ansehen, sortieren, umbenennen, löschen.'),
        'es': ('Mi espacio – La guía MonTirSportif', 'Únase a MonTirSportif y guarde sus páginas favoritas de todos los sitios en un solo lugar: verlas, ordenarlas, renombrarlas y eliminarlas.'),
        'it': ('Il mio spazio – La guida MonTirSportif', 'Unisciti a MonTirSportif e tieni le pagine preferite di tutti i siti in un unico posto: vederle, ordinarle, rinominarle ed eliminarle.'),
        'pt': ('O meu espaço – O guia MonTirSportif', 'Junte-se ao MonTirSportif e guarde as páginas favoritas de todos os sites num só lugar: ver, ordenar, mudar o nome e eliminar.'),
    },
}
SUITE = {'fr': ' Le guide MonTirSportif, en 6 langues.', 'en': ' The MonTirSportif guide, in 6 languages.',
         'de': ' Der MonTirSportif-Wegweiser, in 6 Sprachen.', 'es': ' La guía MonTirSportif, en 6 idiomas.',
         'it': ' La guida MonTirSportif, in 6 lingue.', 'pt': ' O guia MonTirSportif, em 6 línguas.'}

DEBUT, FIN = '<!--mts-langues-->', '<!--/mts-langues-->'


def url(lang, page):
    return SITE + ('' if lang == 'fr' else lang + '/') + ('' if page == 'index' else page + '.html')


def dossiers():
    d = {}
    for l in LANGS:
        with open(os.path.join(RACINE, 'data', 'dossiers-%s.json' % l), encoding='utf-8') as f:
            for x in json.load(f)['dossiers']:
                d.setdefault(x['id'], {})[l] = x
    return d


def textes(page, lang, src, dos):
    if lang == 'fr':
        return None
    if page in FIXES:
        return FIXES[page][lang]
    m = re.search(r'data-dossier="([^"]+)"', src)
    x = dos.get(m.group(1), {}).get(lang) if m else None
    if not x:
        return None
    desc = x['intro'].strip()
    if len(desc) + len(SUITE[lang]) <= 160:
        desc += SUITE[lang]
    return (x['titre'] + ' – ' + GUIDE[lang], desc)


def bloc(page, lang):
    js = ("window.MTS_GL='%s';(function(){try{var p=new URLSearchParams(location.search),l=(p.get('lang')||'').toLowerCase();"
          "if(/^(fr|en|de|es|it|pt)$/.test(l)&&l!==window.MTS_GL){p.delete('lang');"
          "var f=location.pathname.replace(/^\\/(en|de|es|it|pt)\\//,'/').replace(/^\\//,'').replace(/^index\\.html$/,'');"
          "var s=p.toString();location.replace('/'+(l==='fr'?'':l+'/')+f+(s?'?'+s:'')+location.hash);}}catch(e){}})();") % lang
    h = [DEBUT]
    if lang != 'fr':
        h.append('<base href="/">')
    h.append('<script>' + js + '</script>')
    for l in LANGS:
        h.append('<link rel="alternate" hreflang="%s" href="%s">' % (l, url(l, page)))
    h.append('<link rel="alternate" hreflang="x-default" href="%s">' % url('fr', page))
    h.append('<meta property="og:locale" content="%s">' % LOCALE[lang])
    for l in LANGS:
        if l != lang:
            h.append('<meta property="og:locale:alternate" content="%s">' % LOCALE[l])
    h.append(FIN)
    return '\n'.join(h)


def meta(src, attr, nom, val):
    v = html.escape(val, quote=True)
    pat = r'(<meta %s="%s" content=")[^"]*(")' % (attr, re.escape(nom))
    return re.sub(pat, lambda m: m.group(1) + v + m.group(2), src, count=1)


def poser_bloc(src, page, lang):
    for l in LANGS:  # le menu des langues pointe vers les vraies adresses
        src = src.replace('href="?lang=%s"' % l, 'href="/%s%s"' % ('' if l == 'fr' else l + '/', '' if page == 'index' else page + '.html'))
    src = re.sub(re.escape(DEBUT) + r'.*?' + re.escape(FIN) + r'\n?', '', src, flags=re.S)
    src = re.sub(r'<meta property="og:locale(:alternate)?" content="[^"]*">\n?', '', src)
    return re.sub(r'(<meta charset="utf-8">\n)', lambda m: m.group(1) + bloc(page, lang) + '\n', src, count=1)


def contenu(src, lang):
    """Texte propre à une page (outils/contenus/NOM.json, dans les 6 langues), écrit entre
    <!--contenu:NOM--> et <!--/contenu:NOM-->."""
    def bloc_contenu(m):
        with open(os.path.join(RACINE, 'outils', 'contenus', m.group(1) + '.json'), encoding='utf-8') as f:
            c = json.load(f)[lang]
        h = ['<section class="bloc guide-txt" id="bon-timer">', '<h2>%s</h2>' % c['titre'], '<p class="sous">%s</p>' % c['sous'], '<div class="gt-cartes">']
        for titre, ancre, points in c['s']:
            h.append('<div class="gt-carte" id="bt-%s"><h3>%s</h3><ul>%s</ul></div>' % (ancre, titre, ''.join('<li>%s</li>' % p for p in points)))
        h.append('<div class="gt-carte gt-test" id="bt-test"><h3>%s</h3><ol>%s</ol></div></div>' % (c['test'], ''.join('<li>%s</li>' % p for p in c['tests'])))
        h.append('<p class="gt-haut"><a href="#d-titre">↑ %s</a></p></section>' % c['haut'])
        return '<!--contenu:%s-->%s<!--/contenu:%s-->' % (m.group(1), '\n'.join(h), m.group(1))
    src = re.sub(r'<!--contenu:([a-z-]+)-->.*?<!--/contenu:\1-->', bloc_contenu, src, flags=re.S)
    return re.sub(r'<!--saut:([a-z-]+)-->.*?<!--/saut:\1-->', lambda m: '<!--saut:%s--><a class="gt-saut" href="#bon-timer">%s ↓</a><!--/saut:%s-->' % (
        m.group(1), json.load(open(os.path.join(RACINE, 'outils', 'contenus', m.group(1) + '.json'), encoding='utf-8'))[lang]['saut'], m.group(1)), src, flags=re.S)


ALLER = {'en': 'Skip to content', 'de': 'Zum Inhalt springen', 'es': 'Ir al contenido', 'it': 'Vai al contenuto', 'pt': 'Ir para o conteúdo'}
MOIS = {
    'fr': 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre',
    'en': 'January February March April May June July August September October November December',
    'de': 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember',
    'es': 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre',
    'it': 'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre',
    'pt': 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'}
MAJ = {'en': 'Updated on %d %s %s', 'de': 'Aktualisiert am %d. %s %s', 'es': 'Actualizado el %d de %s de %s',
       'it': 'Aggiornato il %d %s %s', 'pt': 'Atualizado em %d de %s de %s'}


def reperes(s, lang):
    """Lien « Aller au contenu » et date de mise à jour (<p class="maj">) dans la langue de la page."""
    s = s.replace('>Aller au contenu</a>', '>%s</a>' % ALLER[lang], 1)
    return re.sub(r'(<p class="maj"><time datetime="(\d{4})-(\d\d)-(\d\d)">)[^<]*(</time>)', lambda m: m.group(1) + MAJ[lang] % (
        int(m.group(4)), MOIS[lang].split()[int(m.group(3)) - 1], m.group(2)) + m.group(5), s)


def hors_index(s):
    """Traductions hors de Google (décision du 26 décembre 2026) : elles restent en ligne, mais portent « noindex » et n'entrent pas dans sitemap.xml."""
    if re.search(r'<meta[^>]*name="robots"', s): return s
    return re.sub(r'(<meta charset="?[^>]*>)', r'\1<meta name="robots" content="noindex, follow">', s, count=1, flags=re.I)


def main():
    dos = dossiers()
    pages = sorted(f[:-5] for f in os.listdir(RACINE) if f.endswith('.html') and f not in ('404.html', 'chartes.html', 'donnees-pont.html', 'admin-pont.html', 'chartes-conformite.html', 'chartes-performance.html', 'reperes-ecran.html', 'activite.html', 'activite-youtube.html', 'activite-youtube-detail.html', 'pages-entrainement.html'))  # chartes, donnees-pont : pages internes, en français seulement
    with open(os.path.join(RACINE, 'data', 'dossiers-fr.json'), encoding='utf-8') as f:
        jour = json.load(f).get('maj') or datetime.date.today().isoformat()  # date des données : pas de modification chaque nuit pour rien
    plan = []
    for page in pages:
        chemin = os.path.join(RACINE, page + '.html')
        with open(chemin, encoding='utf-8') as f:
            fr = f.read()
        fr = contenu(poser_bloc(fr, page, 'fr'), 'fr')
        with open(chemin, 'w', encoding='utf-8') as f:
            f.write(fr)
        plan.append(page)
        for lang in LANGS[1:]:
            t = textes(page, lang, fr, dos)
            s = contenu(poser_bloc(fr, page, lang), lang)
            s = s.replace('<html lang="fr"', '<html lang="%s"' % lang, 1)
            s = reperes(s, lang)
            if t:
                titre, desc = t
                s = re.sub(r'<title>[^<]*</title>', '<title>' + html.escape(titre, quote=False) + '</title>', s, count=1)
                s = meta(s, 'name', 'description', desc)
                s = meta(s, 'property', 'og:title', titre)
                s = meta(s, 'property', 'og:description', desc)
            s = re.sub(r'(<link rel="canonical" href=")[^"]*(")', lambda m: m.group(1) + url(lang, page) + m.group(2), s, count=1)
            s = meta(s, 'property', 'og:url', url(lang, page))
            # liens d'ancre de la page (avec <base href="/"> ils partiraient vers l'accueil)
            ici = lang + '/' + ('' if page == 'index' else page + '.html')
            s = re.sub(r'href="#', 'href="' + ici + '#', s)
            os.makedirs(os.path.join(RACINE, lang), exist_ok=True)
            with open(os.path.join(RACINE, lang, page + '.html'), 'w', encoding='utf-8') as f:
                f.write(hors_index(s))
    lignes = ['<?xml version="1.0" encoding="UTF-8"?>',
              '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    ordre = ['index'] + [p for p in plan if p != 'index']
    for page in ordre:
        lignes.append('  <url><loc>%s</loc><lastmod>%s</lastmod></url>' % (url('fr', page), jour))
    lignes.append('</urlset>')
    with open(os.path.join(RACINE, 'sitemap.xml'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(lignes) + '\n')
    print(len(plan), 'pages ×', len(LANGS), 'langues')


def accueil():
    """Réécrit les listes des pages d'accueil dans chaque langue (outils/accueil.js), sinon les copies
    garderaient celles de la page française jusqu'à la prochaine mise à jour de nuit."""
    import subprocess
    try:
        subprocess.run(['node', os.path.join(RACINE, 'outils', 'accueil.js')], check=True, cwd=RACINE)
    except Exception as e:  # node ou jsdom absents : la mise à jour de nuit s'en chargera
        print('accueil non réécrit :', e)


if __name__ == '__main__':
    main()
    accueil()
