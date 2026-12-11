"""Guide MonTirSportif : construit data/pages-XX.json (une par langue) à partir des index de
recherche des 10 sites. Usage : python outils/construire.py DOSSIER_DES_DEPOTS
(chaque site cloné dans DOSSIER/<site>). Lancé chaque nuit par .github/workflows/guide.yml."""
import json, os, re, sys, datetime

RACINE = sys.argv[1] if len(sys.argv) > 1 else ".."
SITES = ["pistol", "prep", "rifle", "edt", "sq", "tar", "thot", "handi", "club", "actu"]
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
        if not u or u.startswith("http"):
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
            p["d"] = p["d"] or court(e.get("x", ""))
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
