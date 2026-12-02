"""Refresh build/species.json from the hand-edited content files, without the NYBG list workbook.

build_species.py needs the NYBG species list (.xlsx), which is not in the repository. Two things in its
output come only from content/ files, so this step can redo them on its own:
  - "From NYBG staff" passages (content/nybg-voices.json) -> each species' `voices`
  - tour membership (content/tour.json) -> `tour_stop`, and the species order (tour stops first)
It uses the same rules as build_species.py, and build_data.py runs it right after that script.
Usage: python refresh_species.py <guide-build-kit dir>
"""
import json, os, sys


def main(kit):
    path = os.path.join(kit, "build", "species.json")
    data = json.load(open(path, encoding="utf-8"))
    sp = {e["id"]: e for e in data["species"]}
    vcfg = json.load(open(os.path.join(kit, "content", "nybg-voices.json"), encoding="utf-8"))
    vsrc = vcfg.get("sources", {})
    for sid, rec in vcfg.get("species", {}).items():
        e = sp.get(sid)
        if e is None:
            e = sp.setdefault(sid, {"id": sid, "scientific_name": rec["scientific_name"], "names": [rec["scientific_name"]],
                                    "synonyms": [], "common_names": rec.get("common_names", []), "category": None,
                                    "list_sources": [], "kind": rec.get("kind", "plant"), "provenance": {}})
        e["voices"] = [dict(v, source=vsrc[v["source"]]["cite"], url=vsrc[v["source"]]["url"]) for v in rec["voices"]]
        e.setdefault("provenance", {})["voices"] = list(dict.fromkeys(v["source"] for v in e["voices"]))
    tour = json.load(open(os.path.join(kit, "content", "tour.json"), encoding="utf-8"))
    for e in sp.values():
        e.pop("tour_stop", None)
    for st in tour["stops"]:
        if st.get("species") in sp:
            sp[st["species"]]["tour_stop"] = st["n"]
    for e in sp.values():
        e["completeness"] = sum(k in e for k in ("forest_plan", "info_page", "cascade"))
    data["species"] = sorted(sp.values(), key=lambda e: (e.get("tour_stop") or 99, -e["completeness"], e["scientific_name"]))
    json.dump(data, open(path, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print(len(data["species"]), "species;", sum(1 for e in data["species"] if "tour_stop" in e), "on the tour;",
          sum(1 for e in data["species"] if e.get("voices")), "with NYBG staff passages")


if __name__ == "__main__":
    main(sys.argv[1])
