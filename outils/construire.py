"""Guide MonTirSportif : construit data/pages-XX.json (une par langue) à partir des index de
recherche des sites. Usage : python outils/construire.py DOSSIER_DES_DEPOTS
(chaque site cloné dans DOSSIER/<site>). Lancé chaque nuit par .github/workflows/guide.yml."""
import json, os, re, sys, datetime

RACINE = sys.argv[1] if len(sys.argv) > 1 else ".."
SITES = ["pistol", "prep", "rifle", "edt", "sq", "tar", "thot", "handi", "juge", "qcm", "secu", "club", "iau", "mlaic", "prov", "actu"]
LANGUES = ["fr", "en", "de", "es", "it", "pt"]


def lire_index(chemin):
    s = open(chemin, encoding="utf-8").read()
    s = s[s.find("["): s.rfind("]") + 1]
    s = re.sub(r",\s*([\]}])", r"\1", s)  # virgules en trop
    return json.loads(s)


def court(t, n=200):
    t = re.sub(r"\s+", " ", t or "").strip()
    return t if len(t) <= n else t[: n - 1].rsplit(" ", 1)[0] + "…"


def titre_html(fichier):
    """Titre de la page lu dans son <title> (partie avant « – Site – MonTirSportif »)."""
    try:
        h = open(fichier, encoding="utf-8").read(20000)
    except OSError:
        return ""
    m = re.search(r"<title>(.*?)</title>", h, re.S)
    if not m:
        return ""
    import html as _h
    t = _h.unescape(re.sub(r"\s+", " ", m.group(1))).strip()
    return t.split(" – ")[0].strip()


def description_html(fichier):
    """Description de la page lue dans sa balise <meta name="description"> (texte rédigé pour la page)."""
    try:
        h = open(fichier, encoding="utf-8").read(30000)
    except OSError:
        return ""
    m = re.search(r'<meta\s+(?:name="description"\s+content="([^"]*)"|content="([^"]*)"\s+name="description")', h)
    if not m:
        return ""
    import html as _h
    return court(_h.unescape(m.group(1) or m.group(2) or ""))


def nettoyer(x):
    """Texte recopié par l'index de recherche : retire les boutons et le fil d'Ariane du début de la page."""
    x = re.sub(r"\s+", " ", x or "").strip()
    x = re.sub(r"^(?:←\s*\S+\s*)?(?:🖨\s*\S+\s*)?", "", x)
    if "›" in x[:120]:
        x = x[x.rfind("›", 0, 120) + 1:].strip()
    return x


def pages_du_site(site, langue):
    dossier = os.path.join(RACINE, site)
    f = os.path.join(dossier, "js", "search-index.js" if langue == "fr" else f"search-index-{langue}.js")
    traduit = os.path.exists(f)
    if not traduit:
        f = os.path.join(dossier, "js", "search-index.js")  # site non traduit : pages françaises
    if not os.path.exists(f):
        return []
    pages, ordre = {}, []
    for e in lire_index(f):
        u = e.get("u", "")
        if not u or u.startswith("http") or "://" in u:  # lien absolu, même précédé d’un dossier de langue
            continue
        chemin, _, ancre = u.partition("#")
        # Index traduit qui renvoie vers la page française alors que la traduction existe
        if traduit and langue != "fr" and not chemin.startswith(langue + "/") and os.path.exists(os.path.join(dossier, langue, chemin)):
            chemin = langue + "/" + chemin
        url = f"https://{site}.montirsportif.com/{chemin}"
        en_fr = langue != "fr" and not chemin.startswith(langue + "/")
        if url not in pages:
            pages[url] = {"s": site, "u": url, "t": "", "c": "", "d": "", "sec": [], "fr": 1 if en_fr else 0}
            ordre.append(url)
        p = pages[url]
        if not ancre:
            p["t"] = p["t"] or e.get("t", "")
            p["c"] = e.get("p", "") if e.get("p") not in ("Page",) else p["c"]
            p["d"] = p["d"] or court(nettoyer(e.get("x", "")))
        else:
            if len(p["sec"]) < 40:
                p["sec"].append([ancre, e.get("t", "")])
            if not p["t"]:
                p["t"] = e.get("p", "")
    sortie = []
    for url in ordre:
        p = pages[url]
        fichier = os.path.join(dossier, url.split(".com/", 1)[1])
        if fichier.endswith("/"):
            fichier += "index.html"
        tt = titre_html(fichier)
        if tt:
            p["t"] = tt
        dd = description_html(fichier)
        if dd:
            p["d"] = dd
        if not p["t"]:
            continue
        if not p["fr"]:
            del p["fr"]
        sortie.append(p)
    return sortie


os.makedirs("data", exist_ok=True)
jour = datetime.date.today().isoformat()
for lg in LANGUES:
    toutes = []
    for site in SITES:
        toutes += pages_du_site(site, lg)
    with open(f"data/pages-{lg}.json", "w", encoding="utf-8") as f:
        json.dump({"maj": jour, "pages": toutes}, f, ensure_ascii=False, separators=(",", ":"))
    print(lg, len(toutes), "pages", sum(len(p["sec"]) for p in toutes), "sections", os.path.getsize(f"data/pages-{lg}.json") // 1024, "ko")


# ---------- Dossiers thématiques (outils/dossiers.json) ----------
def titre_section(fichier, ancre):
    """Texte du titre (h2/h3, ou premier gras) qui suit l'élément id=ancre."""
    try:
        h = open(fichier, encoding="utf-8").read()
    except OSError:
        return ""
    import html as _h
    m = re.search(r'id="' + re.escape(ancre) + r'"', h)
    if not m:
        return ""
    debut = h.rfind("<", 0, m.start())
    bout = h[debut: debut + 3000]
    t = re.search(r"<h[234][^>]*>(.*?)</h[234]>", bout, re.S) or re.search(r"<(?:b|strong|summary)[^>]*>(.*?)</(?:b|strong|summary)>", bout, re.S)
    if not t:
        return ""
    return _h.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", t.group(1)))).strip().rstrip(" →")


chemin_dossiers = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dossiers.json")
if os.path.exists(chemin_dossiers):
    dossiers = json.load(open(chemin_dossiers, encoding="utf-8"))
    for i, lg in enumerate(LANGUES):
        sortie = []
        for d in dossiers:
            groupes = []
            for g in d["groupes"]:
                liens = []
                for lien in g["liens"]:
                    site, rest = lien.split("/", 1)
                    chemin, _, ancre = rest.partition("#")
                    dossier = os.path.join(RACINE, site)
                    local = chemin
                    if lg != "fr" and os.path.exists(os.path.join(dossier, lg, chemin)):
                        local = lg + "/" + chemin
                    fichier = os.path.join(dossier, local)
                    if not os.path.exists(fichier):
                        print("lien introuvable :", lien)
                        continue
                    page = titre_html(fichier)
                    sec = titre_section(fichier, ancre) if ancre else ""
                    url = f"https://{site}.montirsportif.com/{local}" + ("#" + ancre if ancre else "")
                    e = {"s": site, "u": url, "t": sec or page}
                    if sec and page:
                        e["p"] = page
                    elif d.get("descriptions") and not sec:  # dossier avec une phrase sous chaque lien (ex. timer)
                        e["p"] = description_html(fichier)
                    if lg != "fr" and not local.startswith(lg + "/"):
                        e["fr"] = 1
                    liens.append(e)
                groupes.append({"titre": g["titre"][i], "sous": g["sous"][i], "liens": liens})
            sortie.append({"id": d["id"], "titre": d["titre"][i], "intro": d["intro"][i], "groupes": groupes})
        with open(f"data/dossiers-{lg}.json", "w", encoding="utf-8") as f:
            json.dump({"maj": jour, "dossiers": sortie}, f, ensure_ascii=False, separators=(",", ":"))
    print("dossiers :", len(dossiers))

# ---------- Nouveautés : les dernières entrées des pages « C'est nouveau » des sites ----------
MOIS = {}
for noms in (["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
             ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"],
             ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"],
             ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
             ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"],
             ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"]):
    for i, n in enumerate(noms):
        MOIS[n] = i + 1


def date_iso(texte):
    m = re.search(r"(\d{1,2})\.?\s+(?:de\s+)?([a-zà-ÿ]+)\s+(?:de\s+)?(\d{4})", texte.lower())
    if not m or m.group(2) not in MOIS:
        return ""
    return f"{m.group(3)}-{MOIS[m.group(2)]:02d}-{int(m.group(1)):02d}"


import html as _html
for lg in LANGUES:
    items = []
    for rang, site in enumerate(SITES):
        dossier = os.path.join(RACINE, site)
        local = lg + "/c-est-nouveau.html" if lg != "fr" and os.path.exists(os.path.join(dossier, lg, "c-est-nouveau.html")) else "c-est-nouveau.html"
        try:
            h = open(os.path.join(dossier, local), encoding="utf-8").read()
        except OSError:
            continue
        bloc = re.search(r'<div class="links">(.*?)</div>', h, re.S)
        if not bloc:
            continue
        base = f"https://{site}.montirsportif.com/" + (lg + "/" if local.startswith(lg + "/") else "")
        for n, a in enumerate(re.finditer(r'<a href="([^"]+)"><b>(.*?)</b><small>(.*?)</small></a>', bloc.group(1), re.S)):
            if n >= 3:
                break
            href, titre, petit = a.groups()
            nettoie = lambda x: _html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", x))).strip()
            petit = nettoie(petit)
            jour_txt, _, texte = petit.partition(" · ")
            url = href if href.startswith("http") else base + href
            e = {"s": site, "u": url, "t": nettoie(titre), "j": date_iso(jour_txt), "d": court(texte or petit, 160), "r": rang * 10 + n}
            if lg != "fr" and not local.startswith(lg + "/"):
                e["fr"] = 1
            items.append(e)
    items.sort(key=lambda e: (e["j"] or "0000", -e["r"]), reverse=True)
    for e in items:
        del e["r"]
    with open(f"data/nouveautes-{lg}.json", "w", encoding="utf-8") as f:
        choix, par_site = [], {}
        for e in items:  # au plus 2 nouveautés par site, pour voir tous les sites
            if par_site.get(e["s"], 0) < 2:
                choix.append(e); par_site[e["s"]] = par_site.get(e["s"], 0) + 1
        json.dump({"maj": jour, "items": choix[:8]}, f, ensure_ascii=False, separators=(",", ":"))
print("nouveautés :", len(items))
