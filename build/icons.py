"""The one source for every interface icon (Ahmed, 2026-12-28).

Everything here is Hugeicons Pro, ROUNDED, exported from Ahmed's Figma file
(3L07ZPPtu2qPZI5j6v9d71) into hugeicons.json, keyed by its Hugeicons name:
`line` is the stroke set, `solid` the solid set. Line is the default; solid is
for a selected state (saved heart, stars) and for the marks asked for as solid
(the bin, the cart). Never hand-draw one here; export the glyph and add it.

components.py reads ICON from this module, and build.py writes the same
drawings into the marked block in static-export/scripts.js, so the two can no
longer drift apart.

Every glyph carries `hi`: styles.css holds its stroke at the same thickness at
every size, so a 16px icon is not thinner than a 24px one.

The illustrated icons (account tabs, order tracking, offers) are the custom set
in images/abuauf/icons/custom/, not this file.
"""
import json
import os

_SET = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),
                                   "hugeicons.json"), encoding="utf-8"))


def hi(name, cls="w-full h-full", style="line"):
    """One Hugeicons glyph as inline SVG. `cls` sizes it; the default fills the
    wrapper, which is what a new caller should use."""
    return (f'<svg viewBox="0 0 24 24" fill="none" class="hi {cls}" aria-hidden="true">'
            f'{_SET[style][name]}</svg>')


# A few keys keep a size of their own because their callers have no wrapper.
_OWN = "w-5 h-5"

ICON = {
    "heart": hi("favourite", _OWN),
    "heart_full": hi("favourite", _OWN, "solid"),
    "clock": hi("clock-01", _OWN),
    "arrow": hi("arrow-left-01-round", _OWN),
    "chevron": hi("arrow-down-01-round", _OWN),
    "note": hi("note-01"),
    "play": hi("play", style="solid"),
    "close": hi("cancel-01"),
    "alert": hi("alert-01"),
    "error": hi("alert-circle"),
    "quote": hi("quote-up", style="solid"),
    "star": hi("star", style="solid"),
    "crown": hi("crown", style="solid"),
    "truck": hi("truck-delivery"),
    "plus": hi("plus-sign"),
    "minus": hi("minus-sign"),
    "shield": hi("security-check"),
    "store": hi("store-01"),
    "gift": hi("gift"),
    "link": hi("link-01"),
    "check": hi("tick-02"),
    "trash": hi("delete-02", style="solid"),
    "wallet": hi("wallet-01"),
    "lock": hi("square-lock-01"),
    "up": hi("arrow-up-02-round"),
    "down": hi("arrow-down-02-round"),
    # The brand leaf (Mark, 2026-12-28): one gradient leaf everywhere a leaf
    # appears, served as a file so its gradient id never collides on a page.
    "leaf": '<img src="images/abuauf/icons/leaf.svg" alt="" class="w-full h-full object-contain" />',
}

# What scripts.js calls the same drawings.
RUNTIME = {
    "account": hi("user"),
    "search": hi("search"),
    "location": hi("location-01"),
    "globe": hi("internet"),
    "grid": hi("dashboard-square-01"),
    "mail": hi("mail-01"),
    "plus": ICON["plus"],
    "minus": ICON["minus"],
    "gift": ICON["gift"],
    "alert": ICON["alert"],
    "error": ICON["error"],
    "info": hi("information-circle"),
    "close": ICON["close"],
    "check": ICON["check"],
    "chevronDown": hi("arrow-down-01-round"),
    "star": ICON["star"],
    "logout": hi("logout-03"),
    # Ahmed's pick for the cart everywhere (Figma 4:2915), solid since 2026-12-29.
    "cart": hi("shopping-cart-01", style="solid"),
    "arrowRight": hi("arrow-right-01-round"),
    "arrowLeft": hi("arrow-left-01-round"),
    "up": ICON["up"],
    "down": ICON["down"],
    "phone": hi("call"),
    "trash": ICON["trash"],
    "heart": hi("favourite"),
    "heartFull": hi("favourite", style="solid"),
    "clock": hi("clock-01"),
    "wallet": ICON["wallet"],
}

_START = "  /* icons:start, written by build/icons.py; edit it there */\n"
_END = "  /* icons:end */\n"


def sync_runtime(path):
    """Write RUNTIME into scripts.js between the markers. Returns True when the
    file changed. A missing marker is an error, never a silent skip."""
    src = open(path, encoding="utf-8").read()
    if src.count(_START) != 1 or src.count(_END) != 1:
        raise SystemExit("scripts.js: the icons:start / icons:end markers are missing")
    head, rest = src.split(_START)
    tail = rest.split(_END)[1]
    body = "".join(f"    {k}: {json.dumps(v)},\n" for k, v in RUNTIME.items())
    new = head + _START + "  const ICON = {\n" + body + "  };\n" + _END + tail
    if new != src:
        open(path, "w", encoding="utf-8").write(new)
        return True
    return False
