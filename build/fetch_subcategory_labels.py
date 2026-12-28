"""
Record each category's sub-categories, with their Arabic labels, in the
order the live abuauf.com category page shows them.

Why: a category page's chips must be THAT category's sub-categories (Mark,
2026-12-28), not the list of every category, which repeats the nav bar. The
membership is already in `catalog.json` (`subCats`, fetch_subcategories.py);
what was missing is the Arabic label and order. Both are in the flight
payload of `abuauf.com/ar/category/<slug>`: one `{"name","slug",...,
"ar_name"}` record per sub-category in its filter bar.

Writes `static-export/data/subcategories.json`:
    { "<category slug>": [ ["<sub slug>", "<Arabic label>"], ... ], ... }
A category the live site lists no sub-categories for is written as [] and
its page renders no chip row.

Usage
-----
    python3 build/fetch_subcategory_labels.py
"""
import json
import os
import re
import sys
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATALOG = os.path.join(ROOT, "static-export", "data", "catalog.json")
OUT = os.path.join(ROOT, "static-export", "data", "subcategories.json")
UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0 Safari/537.36")
REC = re.compile(r'\{"name":"([^"]+)","slug":"([a-z0-9-]+)","description":".*?"ar_name":"([^"]*)"')


def page(slug):
    req = urllib.request.Request(f"https://www.abuauf.com/ar/category/{slug}", headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read().decode("utf-8", "ignore")


def main():
    cats = [c for c in json.load(open(CATALOG, encoding="utf-8"))["categories"] if c.get("nav")]
    out = {}
    for c in cats:
        try:
            text = page(c["slug"]).replace('\\\\"', "").replace('\\"', '"')
        except urllib.error.HTTPError as exc:
            # The live site has no Arabic page for some categories (offers
            # redirects to the English route): no filter bar, so no chips.
            print(f"  - {c['slug']}: HTTP {exc.code}, no sub-categories recorded")
            out[c["slug"]] = []
            continue
        except Exception as exc:  # noqa: BLE001
            print(f"  ! {c['slug']}: {exc}", file=sys.stderr)
            return 1
        seen, subs = set(), []
        for m in REC.finditer(text):
            slug, ar = m.group(2), m.group(3).strip()
            if slug in seen or not ar or slug == c["slug"]:
                continue
            seen.add(slug)
            subs.append([slug, ar])
        out[c["slug"]] = subs
        print(f"  {c['slug']:<24} {len(subs)} sub-categories")
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
    return 0


if __name__ == "__main__":
    sys.exit(main())
