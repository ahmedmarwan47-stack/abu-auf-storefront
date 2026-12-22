"""Product detail — Figma 'Product' (383:33745).

One layout, NINETY-NINE pages. `build()` still writes product.html (the worked
example below), and `build_many()` writes product-<id>.html for every product
in the catalogue — before that, every card on the site linked to the same
single page, so clicking any product opened the coffee. The card links in
components.py carry the id; the build fails loudly if a page goes missing.

What differs per page is only what we genuinely have per product:

  * name, prices, gallery, sizes, badge, social proof — catalog.json fields,
    all fetched
  * description — the client's own Arabic `short_description`
    (`descAr`, fetched by build/fetch_descriptions.py); omitted when absent
  * the "الفوائد" accordion — the client's own Arabic `description` HTML
    (`descHtmlAr`, same scraper), sanitised down to lists and emphasis

The hero keeps its hand-curated copy (translated from the client's English,
flagged in DESIGN-NOTES); nothing else gets invented prose. A product the
client never wrote copy for renders without a description rather than with
ours — same rule as the branch phone numbers.
"""
import re
from html import unescape

from catalog import PRODUCTS, e, gift_options, in_category, money, rail_products, size_count, title
from components import (
    ICON, accordion, best_seller_badge, button, carousel, page, page_header,
    pack_tag, points_callout, product_card, product_gallery, qty_stepper, rating,
    recipe_card, reviews_section, size_chips, sold_proof, specs_block,
    bundle_item, gift_picker, section_heading,
)

SLUG = "product.html"

# Uniform product "specs" copy (Ahmed, 2026-08-02) — the SAME tagline,
# description and three leaf-marked sentences on ALL 99 product pages, drawn by
# specs_block(). It replaces the old per-product icon/label tiles, which varied
# with whatever benefit lines each product carried (some were single words like
# "مخبوزة"), so the strip now reads identically for the handoff. Brand-level
# reassurance only — no auditable product claim — and still OUR unsigned Arabic
# pending client sign-off, flagged in DESIGN-NOTES like every in-house string.
# Rating and reviews. BOTH numbers here are invented placeholder and both are
# flagged in DESIGN-NOTES §1: the client's review endpoint returns ten identical
# `John / "comment" / 5★` QA rows, and the Store API reports
# `average_rating: "0"` / `review_count: 0` for every product. There is nothing
# real to fetch, so the section is built against a stand-in rather than wired to
# an endpoint that would put visibly fake reviews on the storefront.
#
# Declared ONCE so the header row and the reviews section can never quote two
# different numbers for the same product.
REVIEW_SCORE = "4.8"
REVIEW_COUNT = 126

# In-house Arabic, unsigned, same on all 99 pages — the same standing as
# SPECS_* below and the home page's four testimonials. Deliberately about
# service and freshness rather than any one product's taste, because one list
# serves every page; nothing here makes an auditable product claim.
# (name, when, score, text)
REVIEWS = [
    ("نورهان عبد الله", "منذ أسبوعين", "5",
     "الطعم ممتاز والتغليف محكم جداً، وصل الطلب في نفس اليوم وكل حاجة كانت طازة. طلبته هدية لأختي والكل سأل جبتيه منين."),
    ("كريم مصطفى", "منذ شهر", "5",
     "أفضل جودة جربتها أونلاين بصراحة. التوصيل كان سريع والمنتج وصل زي ما هو في الصور بالظبط، وهكرر الطلب أكيد."),
    ("سلمى حسن", "منذ شهر", "4",
     "المنتج حلو جداً والجودة تستاهل، كنت بتمنى الحجم يكون أكبر شوية بالنسبة للسعر، بس الطعم عوّض كل حاجة."),
    ("عمر فتحي", "منذ شهرين", "5",
     "طلبته لمناسبة في الشغل وخلص في دقايق. طازة وواضح إنه متعمول بمكوّنات كويسة، بنصح بيه بشدة."),
    ("منة سيد", "منذ شهرين", "5",
     "بطلب من أبو عوف باستمرار والجودة ثابتة كل مرة، وده اللي خلاني أستمر معاهم. خدمة العملاء كمان متعاونة جداً."),
    ("أحمد نبيل", "منذ ٣ شهور", "4",
     "جودة ممتازة وسعر مناسب مقارنة بغيره. مصاريف التوصيل بس كانت أعلى شوية من المتوقع، لكن المنتج نفسه يستاهل."),
]

SPECS_TAGLINE = "جودة أبو عوف في كل قضمة"
SPECS_DESC = "منتجات نختارها بعناية ونقدّمها لك بالطزاجة والجودة اللي تستاهلها."
SPECS_POINTS = [
    "مكوّنات مختارة بعناية من مصادر موثوقة لضمان أفضل مذاق.",
    "معايير جودة ثابتة من التحضير حتى التغليف للحفاظ على الطزاجة.",
    "مثالي للتسالي اليومية أو للمشاركة مع العائلة والأصحاب.",
]


def product_slug(p):
    """The output filename for a product's own page — used by components.py
    for card links, so the two can never drift apart."""
    return f"product-{p.get('id', 0)}.html"


# Worked example, chosen so that EVERY signal on this page is real:
#
#   * 3 real size SKUs — 50/100/200 جم at 69/82.5/220 EGP — so the size chips
#     genuinely move the price instead of miming it. Only 10 of our 99
#     products are sold in more than one size at all.
#   * 3 real gallery photographs from the client's CDN.
#   * Rank #12 of their 653-product store, so the best-seller badge and the
#     social-proof line are earned rather than asserted.
#
# It is coffee rather than the Figma's chocolate dates. That is the trade:
# the dates product has a richer gallery (9 shots) but is a single-size SKU,
# so it cannot demonstrate the size-to-price behaviour at all. Ahmed asked for
# the weight to drive the price, and the only honest way to show that is a
# product that really is sold by weight. Reorder this list to change it back.
def _hero():
    for want in ("قهوة بن برازيلى سادة فاتح",
                 "تمر صحاري بالشيكولاته و اللوز",
                 "معمول بعجوه المجدول مغطى بالشيكولاته"):
        for p in PRODUCTS:
            if want in (p.get("nameAr") or ""):
                return p
    return in_category("Dates & Dried Fruits")[0]


# All the descriptive copy below belongs to the hero product above. It used to
# describe chocolate-stuffed dates, which stopped being true the moment the
# hero became coffee — a page whose body copy contradicts its own title is
# worse than one with thin copy.
#
# The wording is a translation of the client's OWN English `shortDesc` for this
# SKU ("Enjoy the delicate, bright flavors of Abu Auf's light-roasted Brazilian
# coffee... smooth, refreshing brew, perfect for those who appreciate a lighter
# roast") plus what the product's real name states — light roast, Brazilian
# beans. So it restates client copy rather than inventing claims.
#
# It is still OUR Arabic, and unsigned-off, exactly like every other
# translated string in this build. Flagged in DESIGN-NOTES. Note what is
# deliberately absent: no health or nutrition claim, and nothing like the
# reference design's "third-party tested" / "100% vegan", which are auditable
# statements about a supply chain that nobody at Abu Auf has made.
DESCRIPTION = (
    "استمتع بالنكهات الخفيفة والمشرقة من بن أبو عوف البرازيلي فاتح التحميص. "
    "مذاق ناعم ومنعش، مثالي لمن يفضلون التحميص الفاتح في فنجانهم اليومي."
)

# The SINGLE uniform "الفوائد" list, shown on EVERY product (Ahmed,
# 2026-08-02). The client's own benefit copy varies in count and layout
# product-to-product (some labelled, some plain bullets, some absent), so the
# only way to give the section the same density and layout everywhere is one
# fixed list. Brand-level reassurance, no auditable SKU claim; in-house Arabic
# pending sign-off (flagged in DESIGN-NOTES).
# Each benefit now leads with its own short heading (text-sm, below the
# accordion's text-base title) and a supporting line beneath it, so the section
# reads as four labelled points rather than a flat bullet list. Same in-house
# Arabic, still pending sign-off (DESIGN-NOTES).
_BENEFIT_ITEMS = [
    ("مكوّنات مختارة بعناية", "من مصادر موثوقة ودون أي إضافات غير ضرورية."),
    ("نكهة غنية ومتوازنة", "مثالية للتسالي في أي وقت من اليوم."),
    ("الأنسب للضيافة", "خيار رائع للمشاركة مع العائلة والأصحاب."),
    ("طازج حتى آخر قضمة", "يصلك بتغليف يحافظ على جودته وطزاجته."),
]
BENEFITS_UNIFORM = '<ul class="flex flex-col gap-4">' + "".join(f"""
                        <li class="flex gap-2.5">
                          <span class="mt-1.5 bg-cta rounded-full size-1.5 shrink-0"></span>
                          <div class="min-w-0">
                            <p class="font-semibold text-[#062A1C] text-sm">{t}</p>
                            <p class="text-neutral-secondary text-xs leading-6">{d}</p>
                          </div>
                        </li>""" for t, d in _BENEFIT_ITEMS) + """
                      </ul>"""

BENEFITS = """
                      <ul class="flex flex-col gap-2 ps-5 list-disc">
                        <li>نكهات خفيفة ومشرقة من التحميص الفاتح</li>
                        <li>حبوب برازيلية مختارة بعناية</li>
                        <li>مذاق ناعم ومنعش مناسب للتحضير اليومي</li>
                      </ul>"""

STORAGE = """
                      <ul class="flex flex-col gap-2 ps-5 list-disc">
                        <li>يحفظ في عبوة محكمة الغلق بعيداً عن الرطوبة</li>
                        <li>بعيداً عن أشعة الشمس المباشرة ومصادر الحرارة</li>
                        <li>يفضل استهلاكه خلال فترة قصيرة بعد الفتح للحفاظ على الطزاجة</li>
                      </ul>"""

RECIPES = [
    ("images/abuauf/site/4-1-1.webp", "الوصفات", "كيكة التمر بالقرفة والشيكولاتة البيضاء",
     "وصفة سهلة تجمع بين حلاوة التمر ودفء القرفة، جاهزة في أقل من ساعة.", 45),
    ("images/abuauf/site/big.webp", "الوصفات", "فتوتشيني ألفريدو دجاج مع الكاجو",
     "طبق كريمي غني بالمكسرات، مناسب لعشاء سريع في نص ساعة.", 30),
]

# Generic product FAQ — IDENTICAL on all 99 pages by design (Ahmed, 2026-07-29).
# There is no per-product FAQ data in the catalogue, and this project does not
# invent product content, so every answer here restates something the site
# already commits to elsewhere: the 60-minute delivery row under the CTA on this same page, the
# 14-day window on return-policy.html, and the size chips above. Storage and
# freshness are generic handling advice, not a claim about this SKU. Making it
# uniform is the point — the developer handoff gets one FAQ component that is the
# same on every page rather than a section that appears only where data exists.
_P = 'class="text-neutral-800 leading-7"'
FAQ_ITEMS = [
    ("كم يستغرق توصيل الطلب؟",
     f'<p {_P}>التوصيل خلال 60 دقيقة داخل القاهرة الكبرى، ويصل إلى باقي المحافظات حسب المنطقة. يمكنك تغيير منطقة التوصيل من أعلى الصفحة.</p>'),
    ("هل يمكنني استرجاع المنتج؟",
     f'<p {_P}>نعم، يمكنك الاسترجاع خلال 14 يوماً من تاريخ الاستلام وفق سياسة الاسترجاع المتبعة.</p>'),
    ("كيف أحافظ على المنتج طازجاً؟",
     f'<p {_P}>يُحفظ المنتج في مكان جاف بعيداً عن الرطوبة وأشعة الشمس المباشرة ومصادر الحرارة للحفاظ على نكهته وطزاجته.</p>'),
    ("هل تتوفر أحجام أو عبوات أخرى؟",
     f'<p {_P}>تختلف الأحجام المتاحة حسب المنتج، وتظهر خيارات الحجم أعلى الصفحة عند توفر أكثر من عبوة.</p>'),
]


# The client's `description` HTML is WordPress output — strong/ul/li plus
# whatever a content editor once pasted in. Keep only the structural tags the
# accordion can style and drop every attribute; anything else is stripped to
# its text. `.desc-rich` in styles.css restores the list treatment the hero's
# hand-written markup carries inline.
_ALLOWED_TAGS = {"strong", "b", "em", "ul", "ol", "li", "p", "br"}


def _clean_client_html(html):
    def keep(m):
        tag = m.group(2).lower()
        return f"<{m.group(1)}{tag}>" if tag in _ALLOWED_TAGS else ""
    cleaned = re.sub(r"<(/?)([a-zA-Z0-9]+)[^>]*/?>", keep, html)
    return f'<div class="desc-rich">{cleaned}</div>'


def _plain(text):
    """Strip markup out of a field that is supposed to be plain prose.

    `descAr` is the client's `short_description` and goes through e() into a
    <p>, so anything tag-shaped inside it escapes and renders as LITERAL
    VISIBLE MARKUP. It does contain such things: 20 of the 99 products carry
    pasted editor debris in that field — `<span data-sheets-root="1">` from a
    Google Sheets paste, `x_MsoListParagraph` from Word, and on product-8543 a
    whole `<div class="... AIPRM__conversation__response">` wrapper, which is
    what a ChatGPT web export leaves behind. Those pages were printing raw
    angle brackets at the shopper in body copy.

    Fixed here rather than in the scraped JSON on purpose: catalog.json is
    fetched data and is meant to stay a faithful copy of what the client's
    endpoints return (CLAUDE.md, "real data over invented data"). Laundering
    it in place would mean the next re-scrape silently reintroduces this. The
    presentation layer is the right place to be defensive about it, and the
    underlying data problem is the client's to fix — flagged in DESIGN-NOTES.
    """
    if not text:
        return ""
    stripped = re.sub(r"<[^>]*>", " ", text)
    return re.sub(r"\s+", " ", unescape(stripped)).strip()


def _render(p, offer=None):
    """`offer` — a mix-and-match offer from build/bundles.py. The page is then
    this SKU's product page with ONLY the purchase controls swapped for the
    builder (offer.py): same sections, same order, nothing cut. Name, photos,
    description and price come from the offer; rank, points, reviews, related
    list and rails from the base SKU `p`, which is the offer the client sells.
    """
    hero = p["id"] == _hero()["id"] and not offer
    name = offer["name_ar"] if offer else title(p)
    on_sale = p.get("sale") and p["sale"] < p["regular"]
    old_price = (
        f'<span class="text-neutral-secondary text-xl line-through latin">EGP {money(p["regular"])}</span>'
        if on_sale else ""
    )

    similar = [x for x in in_category(p["category"]) if x["id"] != p["id"]][:10]
    more = rail_products("Nuts | Seeds & Crackers", "Coffee & Beverages", limit=10)

    # Description: the hero's curated paragraph, or the client's own Arabic
    # short_description. No fallback prose — absence is honest, filler is not.
    desc = DESCRIPTION if hero else (offer["desc_ar"] if offer else _plain(p.get("descAr")))
    desc_html = (
        f'<p class="text-neutral-800 text-base leading-8">{e(desc)}</p>' if desc else ""
    )

    # Accordion: IDENTICAL on every product now (Ahmed, 2026-08-02) — the same
    # الفوائد list and the same طريقة الحفظ, so the section's density and layout
    # never change from one product to the next. The client's per-product
    # benefit HTML varied in count and shape (2/1/0 sections, labelled vs plain),
    # which is exactly the inconsistency being removed; it is set aside in favour
    # of one uniform list. The uniform FAQ follows below.
    acc_items = [("الفوائد", BENEFITS_UNIFORM), ("طريقة الحفظ", STORAGE)]
    acc_html = accordion(acc_items)

    # The spec strip is uniform on all 99 pages now (Ahmed, 2026-08-02): one
    # tagline, one description and three leaf-marked sentences, drawn by
    # specs_block from the SPECS_* copy above. It replaced the per-product
    # icon/label tiles, whose text came from the client's benefit lines and so
    # ranged from full sentences to single words like "مخبوزة".
    trust_html = specs_block(SPECS_TAGLINE, SPECS_DESC, SPECS_POINTS)

    # Related products — an INTERACTIVE "you may also like" widget in the sticky
    # media column (Ahmed, 2026-07-29): each row a checkbox, a running total and
    # an "add all" button, reusing the bundle machinery in scripts.js. It is a
    # [data-bundle] box with NO data-product and no data-bundle-base, so both the
    # total and the add cover the RELATED items only — the current product is not
    # folded in the way "frequently bought together" folds it (productFrom walks
    # up and finds no [data-product] host on this side, so the base is empty).
    # Capped to four so the media side stays shorter than the scrollable info
    # side; dropped entirely when the category has no companions.
    # Align the related list under the MAIN PHOTO, not the whole gallery
    # (Ahmed, 2026-07-29). On md+ the gallery is a row [strip | plate]: the
    # thumbnail strip is w-20 (80px) on the RTL-inline-start side with a gap-4
    # (16px), and the plate is flex-1 beside it. So the plate is 96px narrower
    # than the column; matching that means insetting the related list 96px on
    # the inline-start side (ms). ONLY when a strip exists — a single-image
    # product has no strip, so the plate already fills the column and an inset
    # would push the list off-centre. Below md the gallery stacks full-width, so
    # the inset is scoped to md+.
    # Same attribute the cards carry. Adding from THIS page is still fine — the
    # size chips are right here and pre-select the SKU the page is — so the
    # guard in scripts.js checks for chips rather than for the attribute alone.
    # It is emitted so a card built from this page's data (the recently-viewed
    # rail reads the host through productFrom) inherits the size count.
    n_sizes = size_count(p)
    sizes_attr = f' data-sizes="{n_sizes}"' if n_sizes >= 2 else ""
    # Recorded with the view, so a recently-viewed card of this product routes
    # to the gift choice instead of adding without one.
    if gift_options(p):
        sizes_attr += " data-has-gift"

    gallery_images = offer["images"] if offer else [i for i in (p.get("images") or [p["image"]]) if i]
    related_inset = " md:ms-[96px]" if len(gallery_images) > 1 else ""
    # The media column is exactly as wide as the gallery: the square plate
    # (348px, 520px from xl) plus, with a thumbnail strip, its 80px + 16px gap.
    # The related list beneath matches it, and the details column takes the
    # rest. Literal strings — Tailwind cannot see an interpolated width.
    grid_cols = ("lg:grid-cols-[444px_minmax(0,1fr)] xl:grid-cols-[616px_minmax(0,1fr)]"
                 if len(gallery_images) > 1 else
                 "lg:grid-cols-[348px_minmax(0,1fr)] xl:grid-cols-[520px_minmax(0,1fr)]")
    related_list = ""
    if similar:
        # Multi-size companions are left out rather than listed: a bundle row
        # is a price and a checkbox, and for a product sold in four weights
        # there is no single price to put there. Its own card routes to the
        # size choice instead — see product_card in components.py.
        # Two picks, not four (Ahmed, 2026-11-04).
        picks = [x for x in similar if size_count(x) < 2][:2]
        related_total = sum(x["price"] for x in picks)
        rows = "".join(bundle_item(x) for x in picks)
        related_list = f"""
          <div data-bundle class="flex flex-col bg-white shadow-custom4 p-4 xl:p-5 rounded-[20px]{related_inset}">
            <h2 class="mb-1 px-2 font-bold text-[#062A1C] text-base xl:text-lg">قد يعجبك أيضاً</h2>
            <div class="flex flex-col">{rows}
            </div>
            <div class="flex flex-wrap justify-between items-center gap-3 mt-3 px-2 pt-3 border-neutral-divider border-t">
              <div class="flex flex-col">
                <span class="text-neutral-secondary text-xs">الإجمالي</span>
                <span class="font-bold text-[#062A1C] text-lg latin" data-bundle-total>EGP {money(related_total)}</span>
              </div>
              <button type="button" data-bundle-add class="bg-cta hover:bg-cta-hover px-5 py-2.5 rounded-full font-semibold text-white text-sm whitespace-nowrap transition-colors">أضف الكل للسلة</button>
            </div>
          </div>"""

    # Generic FAQ, same on every page — sits in the scrollable info column
    # beneath the client's benefits accordion. See FAQ_ITEMS for why it is
    # uniform rather than per-product.
    faq_html = f"""
            <div class="flex flex-col gap-2">
              <h2 class="mt-1 font-bold text-[#062A1C] text-lg xl:text-xl">الأسئلة الشائعة</h2>
              {accordion(FAQ_ITEMS)}
            </div>"""

    # Breadcrumb category read off the product, not typed in — it said
    # "التمور والفواكه المجففة" on a coffee page until this was made dynamic.
    # Purchase controls: the product's own (size chips, price, cart-bound
    # stepper, buy now) or, for an offer, the builder. Everything else on the
    # page is shared, so an offer can never lose a section a product has.
    if offer:
        from offer import builder_html, pack_html, sticky_html as offer_sticky
        purchase_html = builder_html(offer)
        offer_pack = pack_html(offer)
        sticky_html = offer_sticky(offer)
        # Not a [data-product] host: the cart, favourites and sticky-buy-bar
        # handlers must not treat the offer as the base SKU.
        host_attrs = f' data-offer-page="{e(offer["slug"])}"'
    else:
        purchase_html = f"""            {size_chips(p)}

            <!-- The yellow is a marker BAND shorter than the digits, not a tall
                 pill around them (Ahmed, 2026-08-02): the inline line-height
                 pulls the highlight in from the glyph tops/bottoms, so the price
                 size is untouched and only the rectangle shrinks. The size chips
                 repoint data-unit-price at the chosen SKU's real price; quantity
                 no longer multiplies this — it is the UNIT price, and the running
                 order total lives in the cart drawer and summary. -->
            <div class="flex flex-wrap items-center gap-3">
              {old_price}
              <span data-price-display data-unit-price="{p.get('sale') or p.get('price') or 0}"
                    style="line-height:.6"
                    class="bg-accent-yellow px-3 rounded font-bold text-[#062A1C] text-2xl latin">EGP {money(p['price'])}</span>
            </div>

            <!-- Free gift with every pack, the shopper's pick — renders nothing
                 unless catalog.GIFT_OFFERS names this product. Above the buy
                 block so the gift is chosen before the add, not after. -->
{gift_picker(p)}

            <!-- The stepper IS the add control (Ahmed, 2026-07-26). There is
                 no "add to cart" press any more: + puts the product in the
                 basket, +/- move that line live, and - at 1 removes it. The
                 counter therefore shows the CART's quantity and reads 0 when
                 the product is not in it — a counter that "syncs directly"
                 cannot sit at 1 while the basket holds none.

                 The button beside it is اشتري الان: it opens the summary
                 drawer to carry on, and adds one first if the basket is empty
                 of this product, so pressing "buy now" always buys something.

                 This is the second pass on this block. The first kept an
                 "اضف الى السلة" button that committed the stepper's number;
                 Ahmed's point is that if the counter is bound to the cart, the
                 commit step has nothing left to do. -->
            <!-- data-buy-block: the sticky re-CTA watches this row and appears
                 once it has scrolled above the viewport. -->
            <div data-buy-block class="flex items-center gap-3">
{qty_stepper(cart_bound=True)}
              <button type="button" data-buy-cta class="flex-1 bg-cta hover:bg-cta-hover py-4 rounded-full font-semibold text-white text-base transition-colors">
                اشتري الان
              </button>
            </div>

"""
        offer_pack = ""
        sticky_html = f"""      <!-- ========================= STICKY BUY BAR =========================
           A re-CTA that appears once the real buy block scrolls above the
           viewport. Always from the BOTTOM (Ahmed, 2026-12-22): on the edge on
           phones, a floating card from lg. It owns no state — its −/＋ and CTA
           forward to the real cart-bound stepper and buy button, and its
           title/price/quantity mirror them, so there is one writer of the
           cart. All of its placement lives in styles.css (.sticky-buybar); JS
           only toggles .is-visible. -->
      <div data-sticky-buybar aria-hidden="true" class="sticky-buybar">
        <div class="sticky-buybar__in">
          <img src="{e(p['image'])}" alt=""
               class="hidden sm:block bg-interaction-base p-1 rounded-xl w-12 h-12 object-contain shrink-0" />
          <div class="flex flex-col flex-1 min-w-0">
            <p class="font-bold text-[#062A1C] text-sm lg:text-base leading-5 lg:leading-6 truncate">{e(name)}</p>
            <span data-sticky-price class="font-bold text-primary text-sm lg:text-base leading-5 lg:leading-6 latin">EGP {money(p['price'])}</span>
          </div>
          <!-- Quantity mirror — buttons forward to the real cart-bound stepper.
               dir="ltr" so the + always sits on the RIGHT (Ahmed, 2026-07-29):
               in the page's RTL flow the − would otherwise take the right slot.
               The digit is latin already, so forcing LTR here changes nothing
               but the button order. -->
          <div dir="ltr" class="inline-flex items-center gap-1 bg-white p-1 border border-neutral-divider rounded-full shrink-0">
            <button type="button" data-sticky-step="-1" aria-label="إنقاص"
                    class="place-items-center grid hover:bg-interaction-base disabled:opacity-40 rounded-full size-9 text-[#062A1C] transition-colors"
                    data-line-dec><span class="w-4 h-4" data-line-dec-minus>{ICON['minus']}</span><span class="w-4 h-4" data-line-dec-trash hidden>{ICON['trash']}</span></button>
            <span data-sticky-qty class="min-w-[2ch] font-bold text-[#062A1C] text-sm text-center latin">1</span>
            <button type="button" data-sticky-step="1" aria-label="زيادة"
                    class="place-items-center grid bg-cta hover:bg-cta-hover rounded-full size-9 text-white transition-colors"><span class="w-4 h-4">{ICON['plus']}</span></button>
          </div>
          <!-- Forwards to the real buy CTA, which adds one and opens the cart
               (Ahmed, 2026-07-29). Once the product is in the basket the same
               press only opens it, so the label says so. Two spans on
               `hidden`, never one rewritten: the translation keys off the
               original text nodes. -->
          <button type="button" data-sticky-buy
                  class="bg-cta hover:bg-cta-hover px-5 lg:px-8 rounded-full min-h-11 font-semibold text-white text-sm whitespace-nowrap transition-colors shrink-0"><span data-buy-idle>اشتري الان</span><span data-buy-held hidden>عرض السلة</span></button>
        </div>
      </div>"""
        _pid = p.get("id", 0)
        _price = p.get("sale") or p.get("price") or 0
        host_attrs = (f'\n               data-product data-record-view{sizes_attr} data-id="{_pid}" data-name="{e(name)}"'
                      f'\n               data-price="{_price}" data-image="{e(p["image"])}"')
    # The fixed SKUs an offer generalises point at it — the same four boxes,
    # any flavours.
    from bundles import offer_for_source, offer_slug
    src_offer = None if offer else offer_for_source(p.get("id"))
    offer_link = (f"""
            <a href="{offer_slug(src_offer)}" class="tile-lift flex items-center gap-3 bg-interaction-base px-4 py-3 rounded-xl">
              <span class="bg-accent-yellow px-2.5 py-1 rounded-full font-bold text-[#062A1C] text-xs shrink-0">كوّن عرضك</span>
              <span class="flex-1 min-w-0 font-semibold text-[#062A1C] text-sm">{e(src_offer["tagline_ar"])}</span>
              <span class="w-4 h-4 text-cta shrink-0 rtl:scale-flip">{ICON['arrow']}</span>
            </a>""" if src_offer else "")

    body = f"""{page_header("", [("الرئيسية", "index.html"),
                                 (p.get("categoryAr") or "المنتجات", "shop-category.html"),
                                 (name, None)])}

      <!-- ============================ PRODUCT ============================ -->
      <section class="pt-6 pb-12">
        <div class="items-start gap-8 xl:gap-12 grid {grid_cols} mx-auto px-4 max-w-[1536px]">

          <!-- Media column FIRST in the DOM, so it leads the reading order in
               both directions: in RTL (the default) first means the RIGHT
               column, in LTR the left one. It holds the gallery AND (at lg
               only) the related list, and the WHOLE column is the sticky one
               — `items-start` on the grid is load-bearing, it is what lets a
               grid child be shorter than its row so sticky has room to move.
               Sticky scoped to lg; below it the columns stack and there is
               nothing to scroll past. Works only because <main> is
               overflow-x-clip (see page()).

               On mobile the related list is NOT rendered here — Ahmed
               reversed the earlier call (2026-07-29): it must sit BELOW the
               product-details card, not between the gallery and the details.
               `hidden lg:block` keeps it out of the mobile flow entirely; a
               second copy after the details column (`lg:hidden` below) is the
               one mobile actually sees. Duplicating the markup rather than
               reordering with grid-template-areas avoids reworking the sticky
               column's row/track sizing, which is tuned exactly for this
               2-column shape. -->
          <div class="flex flex-col gap-6 min-w-0 lg:self-start lg:sticky lg:top-[60px]">
          {product_gallery(gallery_images, name, None if offer else p)}
          <div class="hidden lg:block">{related_list}</div>
          </div>

          <!-- Details second: the RTL-left / LTR-right column. data-product
               lets the cart store read this product straight off the DOM, same
               as a product card. -->
          <!-- The white card is desktop-only (Ahmed, 2026-08-02): on mobile the
               info column drops its container so the content sits inline with
               the page grid, like the gallery beside it. lg+ keeps the card. -->
          <div class="flex flex-col gap-5 lg:bg-white lg:shadow-custom4 lg:p-6 xl:p-8 lg:rounded-[20px] min-w-0"{host_attrs}>
            <div class="flex flex-col gap-3">
              {best_seller_badge(p)}
              <h1 class="font-bold text-[#062A1C] text-2xl xl:text-4xl leading-tight">{e(name)}</h1>
              <!-- Pack size immediately under the title (Ahmed, 2026-09-13):
                   "80 جم", "12 قطعة". Read off the client's own name, the only
                   place the figure exists — see catalog.pack_label(). Renders
                   nothing for a gift box or a multi-item offer, which have no
                   single pack size to state. -->
{offer_pack if offer else pack_tag(p)}
              <!-- Points callout sits with the rating + social-proof line, right
                   beside the red "best seller" proof text (Ahmed, 2026-08-04) —
                   not up by the yellow best-seller badge. Wraps on a narrow
                   column instead of colliding. -->
              <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
                {rating(REVIEW_SCORE, REVIEW_COUNT, sync=True)}
                {sold_proof(p)}
                {points_callout(p)}
              </div>
            </div>
            {desc_html}

{purchase_html}
            <!-- The delivery promise sits RIGHT UNDER the CTA (Ahmed,
                 2026-12-06), as on the live product page, which reads
                 "التوصيل في خلال ساعتين في <area>, <city>" in a grey box with
                 a "تغيير المنطقة" button. The place is the shopper's chosen
                 delivery area: [data-loc-promise] is repainted by scripts.js
                 (paintLocation) from the same store the header location
                 dropdown writes, so the two can never name different places.
                 The baked text is the default area, for no-JS.
                 Slim (Mark's review, 2026-12-08): 40px, not 68. The link keeps
                 a 44px hit area through -my-3/py-3 without making the box
                 taller.
            -->
            <div class="flex flex-wrap justify-between items-center gap-x-3 gap-y-1 bg-interaction-base px-4 py-2.5 rounded-xl">
              <span class="flex items-center gap-2 min-w-0 font-semibold text-primary text-sm">
                <span class="place-items-center grid bg-primary rounded-full text-white size-5 text-xs shrink-0" aria-hidden="true">✓</span>
                <span>التوصيل خلال 60 دقيقة في <span data-loc-promise data-i18n-skip>الشروق، القاهرة</span></span>
              </span>
              <button type="button" data-open="location" class="-my-3 py-3 font-semibold text-cta text-sm underline shrink-0">تغيير المنطقة</button>
            </div>
{offer_link}

            <!-- Divider between the CTA and the product specs below it. It is a
                 plain flex child, so it sits inside the card's own p-6/xl:p-8
                 padding and lines up with every other row rather than bleeding
                 to the card edges (Ahmed, 2026-07-29). -->
            <div class="border-neutral-divider border-t" role="separator"></div>

            {trust_html}

            {acc_html}
            {faq_html}
          </div>

          <!-- Mobile-only related list — the counterpart to the `hidden
               lg:block` copy inside the sticky media column above. Same
               string, rendered once by Python either way, so there is one
               source of truth for the markup even though it appears twice in
               the HTML. `lg:hidden` removes it from the grid at lg entirely,
               so it adds no row/track there. -->
          <div class="lg:hidden">{related_list}</div>
        </div>
      </section>

      <!-- ============================= REVIEWS =============================
           Sits directly under the product block and above the recipes: it
           answers "should I buy this", which is the question still open at
           that point in the page, whereas the recipes answer "what do I do
           with it" — a question you only have once you have decided. -->
{reviews_section(REVIEW_SCORE, REVIEW_COUNT, REVIEWS)}

      <!-- ============================= RECIPES ============================= -->
      <section data-reveal class="bg-interaction-base py-12">
        <div class="mx-auto px-4 max-w-[1536px]">
          {section_heading("وصفات بالمنتج")}
          <div class="gap-6 xl:gap-8 grid lg:grid-cols-2">{"".join(recipe_card(*r) for r in RECIPES)}
          </div>
        </div>
      </section>

      <!-- =========================== MORE FROM US =========================== -->
      <section data-reveal class="py-12 xl:py-16">
        <div class="mx-auto px-4 max-w-[1536px]">
          {section_heading("تسوق اكتر من أبو عوف", "عرض المزيد", "shop.html")}
          {carousel("".join(product_card(x) for x in more))}
        </div>
      </section>

      <!-- ===================== PREVIOUSLY SEEN PRODUCTS =====================
           Per-shopper history, not catalogue data — there is nothing to render
           at build time, so this ships `hidden` and empty. scripts.js
           (initRecentlyViewed) fills [data-recent-track] from the
           `abuauf:recent` localStorage store and un-hides the section only
           when it finds at least one entry that is not THIS product; a
           first-time visitor or one who has only ever viewed this page never
           sees it appear. No-JS/JS-broken degrades to "section absent",
           never to a broken empty rail. -->
      <section data-recently-viewed data-exclude-id="{p.get('id', 0)}" hidden class="py-12 xl:py-16">
        <div class="mx-auto px-4 max-w-[1536px]">
          {section_heading("شاهدت هذا مؤخراً")}
          {carousel("", track_attr=" data-recent-track")}
        </div>
      </section>

{sticky_html}"""

    return page(
        f"{name} | أبو عوف",
        f"اشتري {name} من أبو عوف أونلاين — جودة عالية وتوصيل سريع لكل مصر.",
        body, "offer" if offer else "product",
        f"/offers/{offer['slug']}" if offer else (f"/products/{p['slug']}" if p.get("slug") else "/product"),
    )


def build():
    return _render(_hero())


def build_many():
    """One page per catalogue product, product-<id>.html."""
    return [(product_slug(p), _render(p)) for p in PRODUCTS]
