"""Which invasive species are planted in NYBG's living collection, and where.

Asks the public map service behind NYBG Plant Tracker (planttracker.nybg.org) for living plants
(ALIVE = 'A') of every species in build/species.json, by scientific name and synonyms (cultivars count).
Writes build/living_collection.json: {species id: {"url": Plant Tracker page, "plants": [{name, location,
accession, public, lon, lat}]}}. Only species with at least one living plant are listed.
Plants marked PUBLICLY_ACCESSIBLE = 'No' (greenhouses, staff areas) are kept but flagged.

Used for: the scavenger hunt (living-collection invasives stay on the quest, content/tour.json), the
"In the living collection" box on species pages, and the lookup filter.
Usage: python fetch_plant_tracker.py <guide-build-kit dir>
"""
import json, os, sys, time, urllib.parse, urllib.request

SERVICE = ("https://nybg-gispt.nybg.org/server/rest/services/PlantTracker/"
           "Plant_Center_Production_PublicView/MapServer/0/query")
PAGE = "https://planttracker.nybg.org/map/species/{}"
UA = {"User-Agent": "NYBG-Garden-Escapes-guide/1.0 (ENV 221 student project)"}


def living(name):
    name = name.replace("'", "''")
    q = urllib.parse.urlencode({
        "where": f"(NAME = '{name}' OR NAME LIKE '{name} %') AND ALIVE = 'A'",
        "outFields": "NAME,CURRENT_LOCATION_FULL,ACC_NUM_AND_QUAL,PUBLICLY_ACCESSIBLE",
        "returnGeometry": "true", "outSR": "4326", "f": "json"})
    for attempt in range(4):
        try:
            d = json.load(urllib.request.urlopen(urllib.request.Request(SERVICE + "?" + q, headers=UA), timeout=60))
            break
        except OSError:
            if attempt == 3:
                raise
            time.sleep(5 * (attempt + 1))
    if "error" in d:
        raise RuntimeError(d["error"])
    out = []
    for f in d.get("features", []):
        a, g = f["attributes"], f.get("geometry") or {}
        out.append({"name": a["NAME"], "location": a["CURRENT_LOCATION_FULL"], "accession": a["ACC_NUM_AND_QUAL"],
                    "public": a["PUBLICLY_ACCESSIBLE"] != "No",
                    "lon": round(g["x"], 6) if "x" in g else None, "lat": round(g["y"], 6) if "y" in g else None})
    return out


def main(kit):
    species = json.load(open(os.path.join(kit, "build", "species.json"), encoding="utf-8"))["species"]
    out = {}
    for i, e in enumerate(species):
        if e.get("kind") != "plant" or e["scientific_name"].endswith("spp."):
            continue
        plants = []
        for n in [e["scientific_name"]] + (e.get("synonyms") or []):
            try:
                plants += living(n)
            except (OSError, RuntimeError) as err:
                print("  failed:", n, err)
            time.sleep(0.3)
        if plants:
            out[e["id"]] = {"url": PAGE.format(e["scientific_name"].replace(" ", "--")), "plants": plants}
            print(f"  {e['scientific_name']}: {len(plants)} living")
    json.dump(out, open(os.path.join(kit, "build", "living_collection.json"), "w", encoding="utf-8"),
              indent=1, ensure_ascii=False)
    print(f"Plant Tracker: {len(out)} invasive species in the living collection -> build/living_collection.json")


if __name__ == "__main__":
    main(sys.argv[1])
