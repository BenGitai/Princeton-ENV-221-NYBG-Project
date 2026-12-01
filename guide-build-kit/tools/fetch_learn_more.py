""""Learn more" links for species pages that have little text of their own.

For every species in build/species.json, finds:
  usda       its USDA PLANTS Database profile, confirmed with the USDA PLANTS search service
             (plantsservices.sc.egov.usda.gov), by scientific name or synonym
  powo       its Plants of the World Online (Royal Botanic Gardens, Kew) page, from the IPNI ID
             that Wikidata records for the taxon (property P5037)
  wikipedia  its English Wikipedia article, from Wikidata's site link
The site shows USDA and Kew when either exists, and Wikipedia only when neither does.
Writes build/learn_more.json. Usage: python fetch_learn_more.py <guide-build-kit dir>
"""
import html, json, os, re, sys, time, urllib.error, urllib.parse, urllib.request

UA = {"User-Agent": "NYBG-Garden-Escapes-guide/1.0 (ENV 221 student project)"}
USDA_API = "https://plantsservices.sc.egov.usda.gov/api/PlantSearch?searchText="
USDA_PAGE = "https://plants.usda.gov/plant-profile/{}"
POWO_PAGE = "https://powo.science.kew.org/taxon/{}"
SPARQL = "https://query.wikidata.org/sparql"


def get_json(url, headers=None, tries=4):
    for attempt in range(tries):
        try:
            req = urllib.request.Request(url, headers=dict(UA, **(headers or {})))
            return json.load(urllib.request.urlopen(req, timeout=60))
        except (urllib.error.URLError, OSError, ValueError):
            if attempt == tries - 1:
                raise
            time.sleep(5 * (attempt + 1))


def hybrid(name):
    return name.replace(" x ", " × ")


def clean(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", s or ""))).strip()


def usda(name):
    """USDA symbol for an exact species (or infraspecific) name, or None."""
    res = get_json(USDA_API + urllib.parse.quote(name)) or []
    want = hybrid(name).lower()
    for r in res:
        p = r.get("Plant") or {}
        sci = clean(p.get("ScientificName"))
        # USDA appends the author: match the name itself, then a space or the end
        if p.get("Symbol") and (sci.lower() == want or sci.lower().startswith(want + " ")):
            return p["Symbol"]
    return None


def wikidata(names):
    values = " ".join(json.dumps(n) for n in names)
    q = ("SELECT ?name ?powo ?usda ?article WHERE { VALUES ?name { %s } ?t wdt:P225 ?name . "
         "OPTIONAL { ?t wdt:P5037 ?powo } OPTIONAL { ?t wdt:P1772 ?usda } "
         "OPTIONAL { ?article schema:about ?t ; schema:isPartOf <https://en.wikipedia.org/> } }" % values)
    body = urllib.parse.urlencode({"query": q}).encode()
    for attempt in range(6):          # one POST for every name; the service may allow only ~1 request a minute
        try:
            req = urllib.request.Request(SPARQL, data=body, headers=dict(UA, **{
                "Accept": "application/sparql-results+json", "Content-Type": "application/x-www-form-urlencoded"}))
            d = json.load(urllib.request.urlopen(req, timeout=120))
            break
        except urllib.error.HTTPError as err:
            if err.code != 429 or attempt == 5:
                raise
            print("  Wikidata busy, waiting a minute"); time.sleep(65)
    out = {}
    for b in d["results"]["bindings"]:
        rec = out.setdefault(b["name"]["value"], {})
        for k in ("powo", "usda", "article"):
            if k in b and k not in rec:
                rec[k] = b[k]["value"]
    return out


def main(kit):
    species = json.load(open(os.path.join(kit, "build", "species.json"), encoding="utf-8"))["species"]
    def variants(e):   # hybrids appear as "Genus × epithet" and "Genus ×epithet"
        out = []
        for n in [e["scientific_name"]] + (e.get("synonyms") or []):
            if n.endswith("spp."):
                continue
            out.append(hybrid(n))
            if " x " in n:
                out.append(n.replace(" x ", " \u00d7"))
        return out
    names = {}
    for e in species:
        for n in variants(e):
            names.setdefault(n, []).append(e["id"])
    wd = wikidata(list(names))
    out = {}
    for e in species:
        cands = variants(e)
        rec = {}
        for n in cands:                      # first name with a Wikidata record wins, the accepted name first
            w = wd.get(n) or {}
            if w.get("powo") and "powo" not in rec:
                rec["powo"] = POWO_PAGE.format(w["powo"])
            if w.get("article") and "wikipedia" not in rec:
                rec["wikipedia"] = w["article"]
        if e.get("kind") == "plant":
            for n in cands:
                try:
                    sym = usda(n.replace(" × ", " x ").replace(" ×", " x "))
                except (urllib.error.URLError, OSError, ValueError) as err:
                    print("  USDA failed:", n, err); sym = None
                time.sleep(0.3)
                if sym:
                    rec["usda"] = USDA_PAGE.format(sym)
                    break
        if e.get("kind") != "plant":
            rec.pop("powo", None)            # Kew's database is for plants only
        out[e["id"]] = rec
    json.dump(out, open(os.path.join(kit, "build", "learn_more.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    n = len(out)
    print(f"learn more: USDA {sum('usda' in r for r in out.values())}/{n}, Kew {sum('powo' in r for r in out.values())}/{n}, "
          f"Wikipedia only {sum(1 for r in out.values() if 'wikipedia' in r and not ('usda' in r or 'powo' in r))}, "
          f"none {sum(1 for r in out.values() if not r)} -> build/learn_more.json")


if __name__ == "__main__":
    main(sys.argv[1])
