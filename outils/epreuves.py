"""Guide MonTirSportif : construit data/epreuves-XX.json (une par langue), la liste de toutes les épreuves
de tous les sites avec leur code FFTir, lue dans les pages d'épreuve elles-mêmes.
Usage : python outils/epreuves.py DOSSIER_DES_DEPOTS (chaque site cloné dans DOSSIER/<site>).
Lancé chaque nuit par .github/workflows/guide.yml, après outils/construire.py.

Une page d'épreuve est une page française qui porte, dans son tableau de caractéristiques, la ligne
« Numéro de discipline FFTir » (ou « Numéro » pour les épreuves MLAIC). Une nouvelle épreuve apparaît donc
toute seule dans la liste du guide dès qu'elle est publiée sur son site."""
import datetime, glob, html, json, os, re, sys

RACINE = sys.argv[1] if len(sys.argv) > 1 else ".."
LANGUES = ["fr", "en", "de", "es", "it", "pt"]
# Ordre d'affichage des sites (les familles d'épreuves)
SITES = ["pistol", "rifle", "iau", "edt", "handi", "tar", "mlaic"]
NUM = re.compile(r"<tr><td>(Numéro de discipline FFTir|Numéro)</td><td>(.*?)</td></tr>", re.S)


def propre(t):
    return html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", t or ""))).strip()


def lire(f):
    try:
        return open(f, encoding="utf-8").read()
    except OSError:
        return ""


def titre(h):
    m = re.search(r"<title>(.*?)</title>", h, re.S)
    t = propre(m.group(1)) if m else ""
    t = t.split(" – ")[0].strip()
    return re.sub(r"\s*\((?:n°|no\.?|nr\.?|n\.º|n\.)\s*\d+\)\s*$", "", t, flags=re.I)


def description(h):
    m = re.search(r'<meta\s+(?:name="description"\s+content="([^"]*)"|content="([^"]*)"\s+name="description")', h)
    return propre(m.group(1) or m.group(2)) if m else ""


def finie(d):
    """Description coupée en plein mot sur le site : on s'arrête au dernier mot entier."""
    if not d or re.search(r"[.!?…»)]$", d):
        return d
    return d.rsplit(" ", 1)[0].rstrip(" ,;:") + "…"


def code_para(h):
    m = re.search(r"<tr><td>Code(?: paralympique)?</td><td>(.*?)</td></tr>", h, re.S)
    return propre(re.sub(r"\(.*?\)", "", m.group(1))) if m else ""


def epreuves_du_site(site, langue):
    dossier = os.path.join(RACINE, site)
    sortie = []
    for f in sorted(glob.glob(os.path.join(dossier, "**", "*.html"), recursive=True)):
        rel = os.path.relpath(f, dossier).replace(os.sep, "/")
        if re.match(r"(en|de|es|it|pt)/", rel):
            continue
        h = re.sub(r'<a class="ep-guide".*?</a>', "", lire(f))  # lien de la page vers cette liste du guide
        m = NUM.search(h)
        num = propre(m.group(2)) if m else ""
        if not re.search(r"\d", num):
            num = ""
        c = code_para(h)
        if not num and not (c and "/epreuves/" in "/" + rel):  # épreuve française sans numéro FFTir (Handi F6…) : son code suffit
            continue
        local = rel
        if langue != "fr" and os.path.exists(os.path.join(dossier, langue, rel)):
            local = langue + "/" + rel
        ht = h if local == rel else lire(os.path.join(dossier, local))
        e = {"s": site, "n": num, "u": f"https://{site}.montirsportif.com/{local}", "t": titre(ht) or titre(h),
             "d": finie(description(ht) or description(h))}
        if m and num and m.group(1) == "Numéro":
            e["m"] = 1  # numéro MLAIC, pas FFTir
        if c:
            e["c"] = c
            e["t"] = re.sub(r"^" + re.escape(c) + r"\s*·\s*", "", e["t"])
        if langue != "fr" and local == rel:
            e["fr"] = 1
        sortie.append(e)

    def cle(e):
        n = re.findall(r"\d+", e["n"])
        c = re.findall(r"\d+", e.get("c", ""))
        return (int(n[0]) if n else 9999, int(c[0]) if c else 0, e["t"])
    return sorted(sortie, key=cle)


def main():
    os.makedirs("data", exist_ok=True)
    jour = datetime.date.today().isoformat()
    for lg in LANGUES:
        toutes = []
        for site in SITES:
            if os.path.isdir(os.path.join(RACINE, site)):
                toutes += epreuves_du_site(site, lg)
        if not toutes:
            print("aucune épreuve trouvée : data/epreuves-%s.json non réécrit" % lg)
            continue
        chemin = f"data/epreuves-{lg}.json"
        ancien = lire(chemin)
        if ancien:
            try:
                if json.loads(ancien).get("epreuves") == toutes:
                    continue  # rien de neuf : la date reste celle de la dernière vraie mise à jour
            except ValueError:
                pass
        with open(chemin, "w", encoding="utf-8") as f:
            json.dump({"maj": jour, "epreuves": toutes}, f, ensure_ascii=False, separators=(",", ":"))
        print(lg, len(toutes), "épreuves")


if __name__ == "__main__":
    main()
