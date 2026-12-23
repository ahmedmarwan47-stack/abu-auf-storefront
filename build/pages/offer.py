"""Mix-and-match offer page — "كوّن عرضك".

One page per offer in build/bundles.py: offer-<slug>.html. The first offer is
this module's own SLUG and the rest fan out through build_many(), so no offer
is written twice.

The page IS the product page. `product._render(base, offer=b)` renders the
offer's base SKU (bundles.py `base`) through the exact product-page layout —
gallery, best-seller badge, rating, social proof, points, description, specs,
delivery strip, benefits/storage accordion, FAQ, the "قد يعجبك أيضاً" list,
reviews, recipes, the "more from Abu Auf" rail, recently viewed and the sticky
bar — and swaps ONLY the purchase controls for the builder below. Nothing on
the product page is cut, and a change to it reaches the offer automatically.

The builder rows are rendered here, once; initOffer() in scripts.js repaints
numbers, slots and button labels from the JSON config, so focus survives every
press (the same reason the cart drawer is a keyed reconcile, not an innerHTML
swap).
"""
import json

from bundles import BUNDLES, offer_slug, pack_line
from catalog import PRODUCTS, e, money
from components import ICON

SLUG = offer_slug(BUNDLES[0])


def _row(b, it):
    """One flavour, one compact card, two to a row (Ahmed, 2026-12-22).

    Photo, SHORT name, stepper — nothing the card's neighbours repeat: "معمول"
    is in the page title and "12 قطعة لكل علبة" is the line under it, so on the
    card they only pushed the button down the page.

    Two shapes off the card's OWN width, not the screen's (a container query
    in styles.css, .offer-cell): narrow, the stepper sits under the name; from
    250px, all three share one line. So a card is right on a phone and in
    the desktop column at any width. Every card is the same size: an odd last
    one does not stretch across the row (Mark, 2026-12-23)."""
    name = e(it["short"])
    return f"""
                <li data-offer-row data-key="{e(it['key'])}" data-picked="false" class="offer-row">
                  <div class="offer-cell">
                    <img src="{e(it['img'])}" alt="" loading="lazy" />
                    <span data-offer-name class="offer-name">{name}</span>
                    <div data-offer-stepper role="group" aria-label="{e(it['ar'])}" class="mini-stepper">
                      <button type="button" data-offer-step="-1" disabled aria-label="إنقاص {e(it['ar'])}" class="mini-step"><span>{ICON['minus']}</span></button>
                      <output data-offer-qty aria-live="polite" class="latin">0</output>
                      <button type="button" data-offer-step="1" aria-label="زيادة {e(it['ar'])}" class="mini-step mini-step--plus"><span>{ICON['plus']}</span></button>
                    </div>
                  </div>
                </li>"""


# Above this many the slots would wrap or shrink past recognition, so the bar
# counts instead: "2 من 12".
MAX_SLOTS = 6


def _slots(b):
    """One box per unit in the bundle, filled with the picked flavour's photo
    as the shopper goes (initOffer). It is the progress bar: it says how many,
    how many left AND which, in the same space. Decorative to a screen reader,
    which gets the count from [data-offer-total] instead."""
    if b["size"] > MAX_SLOTS:
        return (f'<span class="font-bold text-[#062A1C] text-base whitespace-nowrap shrink-0">'
                f'<span data-offer-total class="latin">0</span> <span>من</span> '
                f'<span class="latin">{b["size"]}</span></span>')
    return ('<span data-offer-slots class="offer-slots" aria-hidden="true">'
            + '<i></i>' * b["size"] + '</span>')


def _cta(b, cls=""):
    """The builder's button, drawn twice (in the page at lg, in the bar) and
    painted once: initOffer writes every [data-offer-add] together. Not
    `disabled` while the bundle is short — a press then scrolls to the
    flavours, which is more use than a dead button."""
    return (f'<button type="button" data-offer-add aria-disabled="true" class="offer-cta {cls}">'
            f'<span data-offer-label>اختر <span class="latin">{b["size"]}</span></span></button>')


def pack_html(b):
    """The pack line under the title, in pack_tag()'s own type."""
    return (f'<span class="font-semibold text-neutral-secondary text-base">'
            f'{e(pack_line(b)[0])}</span>')


def price_html(b):
    """The offer's ONE price, which never moves with the mix. Same yellow
    marker band, same place under the name, as every product page."""
    old = (f'<span class="text-neutral-secondary text-xl line-through latin">EGP {money(b["compare_at"])}</span>'
           if b.get("compare_at") else "")
    return f"""<div class="flex flex-wrap items-center gap-3 min-h-7">
                {old}
                <span style="line-height:.6" class="bg-accent-yellow px-3 rounded font-bold text-[#062A1C] text-2xl latin">EGP {money(b["price"])}</span>
              </div>"""


def builder_html(b):
    """Stands in for the product page's size chips + buy block."""
    size = b["size"]
    config = {
        "slug": b["slug"],
        "id": "offer:" + b["slug"],
        "name": b["name_ar"],
        "price": b["price"],
        "priceLabel": f"EGP {money(b['price'])}",
        "size": size,
        "maxEach": b.get("max_each"),
        "image": b["images"][0],
        "items": [{"key": it["key"], "short": it["short"], "img": it["img"]} for it in b["items"]],
    }
    # `</` can never appear inside the JSON, so it cannot close the script tag.
    config_json = json.dumps(config, ensure_ascii=False).replace("</", "<\\/")
    cap_note = (
        f'<p data-offer-cap class="offer-cap">حد أقصى <span class="latin">{b["max_each"]}</span> من كل نكهة.</p>'
        if b.get("max_each") else ""
    )
    rows = "".join(_row(b, it) for it in b["items"])
    return f"""
            <div data-offer class="flex flex-col gap-4">
              <script type="application/json" data-offer-config>{config_json}</script>
              <!-- One line: what this is, how far along, and the cap at the
                   other end (Ahmed's Figma, 2026-12-23). No "clear all": every
                   card has its own minus. One text node per word, so the
                   exact-match dictionary translates each. -->
              <div class="flex flex-wrap justify-between items-center gap-x-3 gap-y-1">
                <div class="flex items-center gap-2 font-semibold text-[#062A1C] text-base leading-6">
                  <h2>كوّن عرضك</h2>
                  <span aria-hidden="true" class="bg-neutral-divider w-px h-4"></span>
                  <p><span data-offer-total class="latin">0</span> <span>من</span> <span class="latin">{size}</span> <span>تم اختيارها</span></p>
                </div>
                {cap_note}
              </div>

              <ul data-offer-rows class="offer-grid">{rows}
              </ul>

              <!-- At lg the button is here, under the flavours, and the
                   floating bar repeats it once this one is off screen. It fills
                   the column up to 400px and no further. On phones there is
                   only the bar, which never leaves. The slots live in the bar
                   alone. -->
              <div data-offer-cta-block class="hidden lg:flex justify-center">
                {_cta(b, "w-full max-w-[400px]")}
              </div>
            </div>"""


def sticky_html(b):
    """The bundle's bar: the slots and the button, on the bottom edge. Always
    on screen on phones, where it stands in for the bottom nav; at lg the same
    floating card as the product page's, up whenever the button in the page is
    not (Ahmed, 2026-12-22). It is painted by initOffer from the same draft as
    the page, so the two cannot disagree."""
    return f"""
      <div data-offer-sticky class="sticky-buybar offer-bar">
        <div class="sticky-buybar__in">
          <div class="hidden lg:flex flex-col flex-1 min-w-0">
            <p class="font-bold text-[#062A1C] text-base leading-6 truncate">{e(b["name_ar"])}</p>
            <span class="font-bold text-primary text-base leading-6 latin">EGP {money(b["price"])}</span>
          </div>
          {_slots(b)}
          {_cta(b, "flex-1 lg:flex-none")}
        </div>
      </div>"""


def _base(b):
    return next(p for p in PRODUCTS if p.get("id") == b["base"])


def _page(b):
    from product import _render
    return _render(_base(b), offer=b)


def build():
    return _page(BUNDLES[0])


def build_many():
    return [(offer_slug(b), _page(b)) for b in BUNDLES[1:]]
