"""
Refresh `data/branches.json` from Abu Auf's own branch endpoint.

Why this exists
---------------
The checkout's pickup picker was Governorate -> branch only, because the old
snapshot of branches.json carried no area field (DESIGN-NOTES §1, "Checkout
pickers"). The client's backend does have one:

    https://backend.abuauf.com/wp-json/apis/v2/branches-new

returns every branch with `city_ar` (governorate) AND `area_ar`, plus the
Arabic name, a maps link and an `is_temporarily_closed` flag. So the third
level is real data, not an invention, and this script is the only place it is
read. Found 2026-12-08 via the backend's route index (`/wp-json/`).

What it writes
--------------
The SAME shape the site already reads — a list of governorates, each holding
its `branches` — so `catalog.BRANCH_COUNT`, `branches.html` and the checkout
keep working unchanged. Each branch gains `area`, `title_ar`, `map`, `type`
and `closed`. `title` stays the client's English name, as before.

Normalisation, not invention
----------------------------
The client's `area_ar` is hand-typed and spells some places two ways. Areas are
grouped on the Arabic fold the search uses (ة/ه, ى/ي, أإآ/ا), and the variant
the client uses most is the one shown. `AREA_ALIASES` merges the few spellings
a fold cannot (a Latin entry, a dropped article). Nothing is assigned to an
area the client did not put it in.

Run:  python3 build/fetch_branches.py   then   python3 build/build.py
"""
import collections
import json
import os
import re
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "static-export", "data", "branches.json")
URL = "https://backend.abuauf.com/wp-json/apis/v2/branches-new"

# Same place, written differently by the client. Keys are folded.
AREA_ALIASES = {
    "faisal": "فيصل",
    "al agami": "العجمي",
    "pyramids gardens": "حدائق الاهرام",
    "هرم": "الهرم",
    "اكتوبر": "6 اكتوبر",
    "مصر الجديده": "هليوبوليس",
}


def fold(s):
    s = re.sub("[ً-ْـ]", "", s or "")
    for a, b in (("ة", "ه"), ("ى", "ي"), ("أ", "ا"), ("إ", "ا"), ("آ", "ا")):
        s = s.replace(a, b)
    return " ".join(s.lower().split())


def main():
    req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
    data = json.load(urllib.request.urlopen(req, timeout=60))["data"]

    def area_key(raw):
        k = fold(raw)
        return fold(AREA_ALIASES.get(k, k))

    # Each area's display spelling: an alias target if one names it, else the
    # client's most-used variant.
    targets = {fold(v): v for v in AREA_ALIASES.values()}
    spellings = collections.defaultdict(collections.Counter)
    for b in data:
        raw = (b.get("area_ar") or "").strip()
        if raw:
            spellings[area_key(raw)][raw] += 1
    display = {k: targets.get(k) or c.most_common(1)[0][0] for k, c in spellings.items()}

    govs = collections.OrderedDict()
    for b in data:
        gov = (b.get("city_ar") or "").strip()
        raw = (b.get("area_ar") or "").strip()
        area = display[area_key(raw)] if raw else ""
        g = govs.setdefault(gov, {"gov": gov, "gov_en": b.get("city", ""), "branches": []})
        g["branches"].append({
            "title": (b.get("name") or "").strip(),
            "title_ar": (b.get("name_ar") or "").strip(),
            "slug": re.sub(r"[^a-z0-9]+", "-", (b.get("name") or "").lower()).strip("-"),
            "address": (b.get("address_ar") or "").strip(),
            "area": area,
            "phone": (b.get("phone") or "").strip(),
            "map": (b.get("location") or "").strip(),
            "type": b.get("type", ""),
            "closed": bool(b.get("is_temporarily_closed")),
        })

    out = sorted(govs.values(), key=lambda g: -len(g["branches"]))
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    n = sum(len(g["branches"]) for g in out)
    no_area = sum(1 for g in out for b in g["branches"] if not b["area"])
    print(f"{n} branches in {len(out)} governorates; {no_area} without an area")


if __name__ == "__main__":
    main()
