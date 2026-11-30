"""Fetch, for every species in build/species.json, two things from the iNaturalist API:

  photo      the closest openly licensed photo: the most-faved research-grade observation with a
             Creative Commons / CC0 photo inside the Garden (iNaturalist place 66109), else in New York
             State, else the first licensed photo on the taxon page. All-rights-reserved photos are never
             used. The site links to the image on iNaturalist's open-data store and shows the
             photographer's own attribution line and the observation link, so nothing is re-hosted.
  months     when the species is in flower (plants) or observed (pests, diseases) in New York State:
             the monthly counts of research-grade iNaturalist observations annotated "Flowering"
             (term 12 = Flowers and Fruits, value 13 = Flowers). A month counts when it holds at least
             8% of the year's observations, so a few stray records do not paint the whole calendar.

Writes build/inat.json. Already-fetched species are kept, so the script can be rerun to fill gaps.
Usage: python fetch_inat.py <guide-build-kit dir> [--refresh]
"""
import json, os, sys, time, urllib.error, urllib.parse, urllib.request

API = "https://api.inaturalist.org/v1/"
UA = {"User-Agent": "NYBG-Garden-Escapes-guide/1.0 (ENV 221 student project)", "Accept": "application/json"}
NY_STATE = 48            # iNaturalist place id: New York, US
GARDEN = 66109           # iNaturalist place id: The New York Botanical Garden
OPEN = {"cc0", "cc-by", "cc-by-sa", "cc-by-nc", "cc-by-nc-sa", "cc-by-nd", "cc-by-nc-nd"}
SHARE = 0.08             # a month is "on" when it holds at least this share of the year's observations
MIN_OBS = 12             # fewer observations than this in NY: no calendar (too thin to say)


def get(path, **params):
    url = API + path + "?" + urllib.parse.urlencode(params)
    for attempt in range(5):
        try:
            return json.loads(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read())
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503) or attempt == 4:
                raise
            time.sleep(10 * (attempt + 1))


def taxon(name):
    name = name.replace(" x ", " \u00d7 ")          # hybrids: iNaturalist writes "Prunus × yedoensis"
    res = get("taxa", q=name, is_active="true", per_page=5).get("results", [])
    exact = [t for t in res if t.get("name", "").lower() == name.lower()]
    return (exact or [None])[0]


def months(taxon_id, flowering):
    params = dict(taxon_id=taxon_id, place_id=NY_STATE, interval="month_of_year", quality_grade="research")
    if flowering:
        params.update(term_id=12, term_value_id=13)
    hist = get("observations/histogram", **params)["results"]["month_of_year"]
    counts = {int(k): v for k, v in hist.items()}
    total = sum(counts.values())
    if total < MIN_OBS:
        return [], total
    return sorted(m for m, v in counts.items() if v / total >= SHARE), total


def photo_rec(ph, where, obs=None):
    sq = ph.get("url") or ph.get("square_url") or ""
    rec = {"src": sq.replace("/square.", "/medium."), "square": sq,
           "credit": "Photo: " + (ph.get("attribution") or "").replace("(c) ", "\u00a9 ") + ", via iNaturalist",
           "license": ph.get("license_code"), "where": where}
    if obs:
        rec["url"] = "https://www.inaturalist.org/observations/" + str(obs["id"])
        rec["observed"] = (obs.get("place_guess") or "") + (", " + obs["observed_on"] if obs.get("observed_on") else "")
    else:
        rec["url"] = "https://www.inaturalist.org/photos/" + str(ph["id"])
    return rec


def best_photo(t):
    for place, where in ((GARDEN, "garden"), (NY_STATE, "new-york")):
        res = get("observations", taxon_id=t["id"], place_id=place, photo_license=",".join(sorted(OPEN)),
                  quality_grade="research", per_page=5, order_by="votes").get("results", [])
        for o in res:
            for ph in o.get("photos") or []:
                if (ph.get("license_code") or "").lower() in OPEN and not ph.get("hidden"):
                    return photo_rec(ph, where, o)
    full = get("taxa/%d" % t["id"]).get("results", [{}])[0]
    for tp in full.get("taxon_photos") or []:
        ph = tp.get("photo") or {}
        if (ph.get("license_code") or "").lower() in OPEN:
            return photo_rec(ph, "taxon")
    return None


def main(kit, refresh=False):
    species = json.load(open(os.path.join(kit, "build", "species.json"), encoding="utf-8"))["species"]
    out_path = os.path.join(kit, "build", "inat.json")
    out = {} if refresh or not os.path.exists(out_path) else json.load(open(out_path, encoding="utf-8"))
    todo = [e for e in species if e["id"] not in out]
    print(f"iNaturalist: {len(todo)} of {len(species)} species to fetch")
    for i, e in enumerate(todo):
        rec = {"taxon_id": None}
        try:
            t = taxon(e["scientific_name"])
            for syn in e.get("synonyms") or []:
                t = t or taxon(syn)
            if t:
                rec["taxon_id"] = t["id"]
                ph = best_photo(t)
                if ph:
                    rec["photo"] = ph
                flowering = e.get("kind") == "plant"
                m, n = months(t["id"], flowering)
                if flowering and not m:          # nothing annotated as flowering: fall back to all sightings
                    m, n = months(t["id"], False)
                    flowering = False
                if m:
                    rec["months"] = {"months": m, "basis": "flowering" if flowering else "observed", "n": n}
        except (urllib.error.URLError, OSError, KeyError, ValueError) as err:
            print("  failed:", e["id"], err)
            continue
        out[e["id"]] = rec
        if i % 20 == 0:
            print(f"  {i + 1}/{len(todo)} {e['id']}: photo={(rec.get('photo') or {}).get('where')} months={(rec.get('months') or {}).get('months')}")
            json.dump(out, open(out_path, "w", encoding="utf-8"), indent=0, ensure_ascii=False)
        time.sleep(1.1)        # iNaturalist asks for at most ~1 request per second
    json.dump(out, open(out_path, "w", encoding="utf-8"), indent=0, ensure_ascii=False)
    print(f"iNaturalist: {sum('photo' in r for r in out.values())} photos, "
          f"{sum('months' in r for r in out.values())} calendars -> build/inat.json")


def natives(kit):
    """Photos for the Cornell native alternatives (content/cornell-alternatives.json) -> build/inat_natives.json."""
    import re
    c = json.load(open(os.path.join(kit, "content", "cornell-alternatives.json"), encoding="utf-8"))
    out_path = os.path.join(kit, "build", "inat_natives.json")
    out = json.load(open(out_path, encoding="utf-8")) if os.path.exists(out_path) else {}
    names = []
    for entry in c["species"].values():
        for a in entry["alternatives"]:
            if a.get("native") and a["sci"] not in names and a["sci"] not in out:
                names.append(a["sci"])
    for sci in names:
        first = re.sub(r"[‘'][^’']*[’']", "", sci.split(",")[0]).strip()
        if "spp." in first or "sp." in first.split():
            continue
        try:
            t = taxon(first)
            out[sci] = {"photo": best_photo(t)} if t else {}
        except (urllib.error.URLError, OSError, KeyError, ValueError) as err:
            print("  failed:", sci, err)
            continue
        print("  native:", sci, "->", bool((out.get(sci) or {}).get("photo")))
        json.dump(out, open(out_path, "w", encoding="utf-8"), indent=0, ensure_ascii=False)
        time.sleep(1.1)


if __name__ == "__main__":
    if "--natives" in sys.argv:
        natives(sys.argv[1])
    else:
        main(sys.argv[1], "--refresh" in sys.argv)
