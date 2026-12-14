#!/usr/bin/env python3
"""Guide MonTirSportif : vidéo de démonstration des favoris, une par langue (video/favoris-XX.mp4,
.jpg pour l'image d'attente, .vtt pour les sous-titres), affichée par favoris.html.
Filme le vrai guide servi en local (python3 -m http.server 8765 depuis la racine du dépôt) avec Playwright,
écran de téléphone 390 × 844. Les feuilles et scripts communs (pistol, guide) sont lus dans les dépôts locaux.
    python3 outils/video-favoris.py [fr en …]
Nécessite playwright (chromium) et ffmpeg."""
import os, sys, time, subprocess, shutil, tempfile

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PISTOL = os.environ.get('PISTOL', os.path.join(os.path.dirname(RACINE), 'montirsportif', 'pistol'))
BASE = 'http://localhost:8765/'
LANGS = ['fr', 'en', 'de', 'es', 'it', 'pt']

ST = {
 'fr': ['Dans le guide, cherchez un sujet : ici « SCATT ».', 'Touchez l’étoile ☆ à côté d’une page pour la garder.', 'L’étoile devient ★ : la page est dans vos favoris.',
        'En haut, Mon espace affiche le nombre de favoris ★.', 'Dans Mon espace, touchez « Gérer mes favoris ».', 'Voici votre liste : rien qu’à vous, la même sur tous les sites.',
        'Changez l’ordre avec ↑ et ↓.', 'Renommez une page avec ✎.', 'Triez : de A à Z, par site, les plus récents…', 'Supprimez un favori avec ✕.',
        'Avec un compte gratuit, retrouvez vos favoris sur tous vos appareils.'],
 'en': ['In the guide, search for a topic: here “SCATT”.', 'Tap the star ☆ next to a page to keep it.', 'The star turns ★: the page is in your favourites.',
        'At the top, My space shows how many favourites ★ you have.', 'In My space, tap “Manage my favourites”.', 'Here is your list: just for you, the same on every site.',
        'Change the order with ↑ and ↓.', 'Rename a page with ✎.', 'Sort: A to Z, by site, most recent…', 'Delete a favourite with ✕.',
        'With a free account, find your favourites on all your devices.'],
 'de': ['Suchen Sie im Wegweiser ein Thema: hier „SCATT“.', 'Tippen Sie auf den Stern ☆ neben einer Seite, um sie zu behalten.', 'Der Stern wird ★: Die Seite ist in Ihren Favoriten.',
        'Oben zeigt Mein Bereich die Zahl Ihrer Favoriten ★.', 'Tippen Sie in Mein Bereich auf „Meine Favoriten verwalten“.', 'Das ist Ihre Liste: nur für Sie, dieselbe auf allen Websites.',
        'Ändern Sie die Reihenfolge mit ↑ und ↓.', 'Benennen Sie eine Seite mit ✎ um.', 'Sortieren: von A bis Z, nach Website, neueste zuerst…', 'Löschen Sie einen Favoriten mit ✕.',
        'Mit einem kostenlosen Konto haben Sie Ihre Favoriten auf allen Geräten.'],
 'es': ['En la guía, busque un tema: aquí «SCATT».', 'Toque la estrella ☆ junto a una página para guardarla.', 'La estrella pasa a ★: la página está en sus favoritos.',
        'Arriba, Mi espacio muestra el número de favoritos ★.', 'En Mi espacio, toque «Gestionar mis favoritos».', 'Esta es su lista: solo para usted, la misma en todos los sitios.',
        'Cambie el orden con ↑ y ↓.', 'Renombre una página con ✎.', 'Ordene: de la A a la Z, por sitio, los más recientes…', 'Elimine un favorito con ✕.',
        'Con una cuenta gratuita, tenga sus favoritos en todos sus dispositivos.'],
 'it': ['Nella guida, cerca un argomento: qui «SCATT».', 'Tocca la stella ☆ accanto a una pagina per tenerla.', 'La stella diventa ★: la pagina è nei tuoi preferiti.',
        'In alto, Il mio spazio mostra il numero di preferiti ★.', 'In Il mio spazio, tocca «Gestisci i miei preferiti».', 'Ecco il tuo elenco: solo per te, lo stesso su tutti i siti.',
        'Cambia l’ordine con ↑ e ↓.', 'Rinomina una pagina con ✎.', 'Ordina: dalla A alla Z, per sito, i più recenti…', 'Elimina un preferito con ✕.',
        'Con un account gratuito, ritrovi i preferiti su tutti i dispositivi.'],
 'pt': ['No guia, pesquise um tema: aqui «SCATT».', 'Toque na estrela ☆ ao lado de uma página para a guardar.', 'A estrela passa a ★: a página está nos seus favoritos.',
        'No topo, O meu espaço mostra o número de favoritos ★.', 'Em O meu espaço, toque em «Gerir os meus favoritos».', 'Esta é a sua lista: só para si, a mesma em todos os sites.',
        'Mude a ordem com ↑ e ↓.', 'Mude o nome de uma página com ✎.', 'Ordene: de A a Z, por site, os mais recentes…', 'Elimine um favorito com ✕.',
        'Com uma conta gratuita, tenha os favoritos em todos os dispositivos.'],
}
NOMS = {'fr': 'Mon ordre préféré', 'en': 'My first favourite', 'de': 'Mein erster Favorit', 'es': 'Mi primer favorito', 'it': 'Il mio primo preferito', 'pt': 'O meu primeiro favorito'}

DOIGT = """
(function(){
  function poser(){ if(document.getElementById('demo-doigt')) return;
    var s=document.createElement('style'); s.textContent='#demo-doigt{position:fixed;z-index:2147483647;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(224,96,31,.35);border:3px solid #e0601f;pointer-events:none;left:50%;top:110%;transition:left .55s ease,top .55s ease,transform .15s}#demo-doigt.tap{transform:scale(.7);background:rgba(224,96,31,.7)}';
    document.documentElement.appendChild(s); var d=document.createElement('div'); d.id='demo-doigt'; document.documentElement.appendChild(d);
    var p=sessionStorage.getItem('demo-doigt'); if(p){p=JSON.parse(p); d.style.transition='none'; d.style.left=p[0]+'px'; d.style.top=p[1]+'px'; setTimeout(function(){d.style.transition='';},50);} }
  window.__doigt=function(x,y){poser(); var d=document.getElementById('demo-doigt'); d.style.left=x+'px'; d.style.top=y+'px'; sessionStorage.setItem('demo-doigt',JSON.stringify([x,y]));};
  window.__tap=function(){var d=document.getElementById('demo-doigt'); d.classList.add('tap'); setTimeout(function(){d.classList.remove('tap');},180);};
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',poser); else poser();
})();
"""


def route(r):
    u = r.request.url
    for hote, dossier in (('pistol.montirsportif.com', PISTOL), ('guide.montirsportif.com', RACINE)):
        if hote in u:
            f = os.path.join(dossier, u.split('montirsportif.com/')[1].split('?')[0].split('#')[0])
            if os.path.isfile(f):
                return r.fulfill(path=f)
    if u.startswith(BASE):
        return r.continue_()
    return r.abort()


def filmer(lang, sortie):
    from playwright.sync_api import sync_playwright
    p_ = '' if lang == 'fr' else lang + '/'
    tmp = tempfile.mkdtemp()
    cues = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, locale=lang,
                          record_video_dir=tmp, record_video_size={'width': 390, 'height': 844})
        c.route('**/*', route); c.add_init_script(DOIGT)
        pg = c.new_page(); t0 = time.time()
        pg.goto(BASE + p_); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(1200)
        debut = time.time() - t0
        etat = {'k': -1, 't': 0}

        def cue(k):
            now = time.time() - t0
            if etat['k'] >= 0:
                cues.append((etat['t'], now, ST[lang][etat['k']]))
            etat['k'], etat['t'] = k, now

        def toucher(sel, attendre=700):
            el = pg.locator(sel).first
            el.scroll_into_view_if_needed(); pg.wait_for_timeout(250)
            bb = el.bounding_box()
            x, y = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
            pg.evaluate('([x,y])=>__doigt(x,y)', [x, y]); pg.wait_for_timeout(650)
            pg.evaluate('__tap()'); el.click(); pg.wait_for_timeout(attendre)

        def defiler(sel, marge=90):
            pg.evaluate("([s,m])=>{var e=document.querySelector(s); window.scrollTo({top:e.getBoundingClientRect().top+scrollY-m,behavior:'smooth'})}", [sel, marge])
            pg.wait_for_timeout(900)

        cue(0)
        toucher('#q', 300)
        pg.keyboard.type('SCATT', delay=140); pg.wait_for_timeout(1500)
        cue(1)
        defiler('#resultats', 20)
        toucher('#resultats .pg-fav .fav >> nth=0', 900)
        cue(2)
        toucher('#resultats .pg-fav .fav >> nth=1', 500)
        toucher('#resultats .pg-fav .fav >> nth=2', 1300)
        cue(3)
        pg.evaluate("window.scrollTo({top:0,behavior:'smooth'})"); pg.wait_for_timeout(900)
        el = pg.locator('#fav-haut'); bb = el.bounding_box()
        pg.evaluate('([x,y])=>__doigt(x,y)', [bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2]); pg.wait_for_timeout(1800)
        pg.evaluate('__tap()'); el.click(); pg.wait_for_load_state('load'); pg.wait_for_timeout(1300)
        cue(4)
        defiler('#favoris', 60); pg.wait_for_timeout(1000)
        toucher('#f-ajout a', 300); pg.wait_for_load_state('load'); pg.wait_for_timeout(1200)
        cue(5)
        defiler('#favoris', 10); pg.wait_for_timeout(2600)
        cue(6)
        toucher('#f-liste button[data-a="haut"] >> nth=2', 900)
        toucher('#f-liste button[data-a="haut"] >> nth=1', 1300)
        cue(7)
        toucher('#f-liste button[data-a="ren"] >> nth=0', 400)
        pg.keyboard.press('Control+A'); pg.keyboard.type(NOMS[lang], delay=90); pg.wait_for_timeout(500)
        pg.keyboard.press('Enter'); pg.wait_for_timeout(1500)
        cue(8)
        el = pg.locator('#f-tri'); bb = el.bounding_box()
        pg.evaluate('([x,y])=>__doigt(x,y)', [bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2]); pg.wait_for_timeout(700)
        pg.evaluate('__tap()'); pg.select_option('#f-tri', 'az'); pg.wait_for_timeout(1500)
        pg.select_option('#f-tri', 'site'); pg.wait_for_timeout(1500)
        pg.select_option('#f-tri', 'moi'); pg.wait_for_timeout(800)
        cue(9)
        toucher('#f-liste button[data-a="suppr"] >> nth=2', 1800)
        cue(10)
        defiler('#f-perso', 10); pg.wait_for_timeout(600)
        defiler('#f-compte', 200); pg.wait_for_timeout(800)
        el = pg.locator('#f-compte a'); bb = el.bounding_box()
        pg.evaluate('([x,y])=>__doigt(x,y)', [bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2]); pg.wait_for_timeout(3600)
        cue(-1)
        fin = time.time() - t0
        video = pg.video.path()
        c.close(); b.close()
    # découpe : du début de la démonstration à la fin
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '%.2f' % debut, '-i', video, '-t', '%.2f' % (fin - debut),
                    '-vf', 'fps=30', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an',
                    sortie + '.mp4'], check=True)
    def ts(s):
        s = max(0, s - debut); return '%02d:%02d:%06.3f' % (s // 3600, (s % 3600) // 60, s % 60)
    with open(sortie + '.vtt', 'w', encoding='utf-8') as f:
        f.write('WEBVTT\n\n')
        for i, (a, z, txt) in enumerate(cues):
            f.write('%d\n%s --> %s line:-3\n%s\n\n' % (i + 1, ts(a), ts(z), txt))
    # image d'attente : la liste des favoris
    pos = [a for a, z, txt in cues if txt == ST[lang][5]][0] - debut + 2.2
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '%.2f' % pos, '-i', sortie + '.mp4', '-frames:v', '1', '-q:v', '4', sortie + '.jpg'], check=True)
    shutil.rmtree(tmp, ignore_errors=True)
    return fin - debut


if __name__ == '__main__':
    for l in (sys.argv[1:] or LANGS):
        d = filmer(l, os.path.join(RACINE, 'video', 'favoris-' + l))
        print(l, '%.1f s' % d, os.path.getsize(os.path.join(RACINE, 'video', 'favoris-' + l + '.mp4')) // 1024, 'Ko')
