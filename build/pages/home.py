"""Home page — Figma node 4842:55826."""
from catalog import e, home_categories, new_arrivals, rail_products, category
from bundles import BUNDLES
from components import bundle_card
from components import (
    ICON, blog_card, button, carousel, category_tile, info_card, page,
    product_card, recipe_card, review_card, section_heading,
)

SLUG = "index.html"

# New wide client banners (Ahmed, 2026-08-02). Each is ONE 3:1 image used at
# EVERY breakpoint — the earlier 1440x440-desktop / 505x680-mobile pairs are
# retired. The client's art is a self-contained 3:1 composition (product left,
# green text panel with logo + headline + trust row + CTA right), so cropping it
# to the old wide-desktop / portrait-mobile boxes lopped off the logo and the
# trust row. The slide now carries `aspect-[3/1]` at all widths and the source
# is 3:1, so object-cover shows the whole banner with zero crop — desktop ~512
# tall at the 1536 cap, a short wide strip on phones (Ahmed chose wide-on-mobile
# over separate portrait art). One image per slide, so HERO is (image, alt).
# Each hero is a desktop (3:1 wide) banner paired with a PORTRAIT mobile banner
# tailored for phones (Ahmed, 2026-08-02) — the client's own artwork, matched by
# product. The mobile files are 3:4 so they fill the phone frame edge to edge
# without the desktop banner being letterboxed into a thin strip.
#
# Each hero links to ITS OWN category, not the all-products page (Ahmed,
# 2026-08-03): coffee to its dedicated worked-example page, the rest to the
# listing pre-filtered by category hash — the same routing the nav uses
# (CATEGORY_PAGE / shop.html#<slug> in scripts.js). Pistachio is a nut, so it
# shares the nuts landing with the mixed-nuts banner. HERO is
# (desktop_img, mobile_img, alt, href).
HERO = [
    ("hero-coffee.webp", "hero-coffee-mob.webp", "قهوة طازجة تُطحن لك", "shop-category.html"),
    ("hero-pistachio.webp", "hero-pistachio-mob.webp", "فستق أمريكي محمص ومملح", "shop-nuts-crackers.html"),
    ("hero-dates.webp", "hero-dates-mob.webp", "تمور صحراوية فاخرة وطبيعية", "shop-dates-dried-fruits.html"),
    ("hero-nuts-mix.webp", "hero-nuts-mix-mob.webp", "مكسرات مشكلة فاخرة وطبيعية", "shop-nuts-crackers.html"),
]

# The film slide (Mark, 2026-11-01): a 12s 720x1280 popcorn clip, muted and
# looping in the banner, with a play button that opens it full screen WITH
# sound ([data-open="video"], the modal in scripts.js). Headline and button
# copy are the requested English, verbatim — DESIGN-NOTES §1.
#
# It is the SECOND slide on purpose: the seamless loop clones slide one, and a
# cloned film would decode the video twice more for a frame nobody sees.
#
# The clip is portrait and covers the frame at every width (Mark, 2026-11-01:
# full width, cropped). In the 3:1 desktop frame that keeps only the middle
# band of each shot; phones lose far less in their 3:4 frame. The layout
# follows the page language (Mark, 2026-11-01): text at the start, aligned to
# the start, play button at the end on the Shop Now row — so text right and
# play left in Arabic, mirrored in English. The headline is English either
# way, so each line is its own dir="ltr" run: that keeps "Flavors," from
# having its comma pushed to the wrong end in RTL, while the paragraph itself
# keeps the page direction and so its alignment.
# data-autoplay-hold keeps the carousel on this slide until the clip has
# played through once (initCarousel autoplay).
FILM = {
    "src": "videos/hero-film.mp4",
    "poster": "videos/hero-film-poster.webp",
    "headline": "More Popcorn Flavors, More Moods",
    "cta": "Shop Now",
    # No popcorn category exists; caramel popcorn is the closest landing.
    "href": "product-1331.html",
}


def _film_slide():
    f = FILM
    return f"""
              <div class="carousel-slide w-full">
                <div class="relative bg-[#1b1b1b] rounded-[20px] md:rounded-none w-full md:aspect-[3/1] aspect-[3/4] overflow-hidden hero-film">
                  <video class="block w-full h-full object-cover" data-autoplay-hold
                         src="{f['src']}" poster="{f['poster']}" autoplay muted loop playsinline
                         preload="metadata" aria-hidden="true" tabindex="-1"></video>
                  <div class="absolute inset-0 hero-film__scrim" aria-hidden="true"></div>
                  <button type="button" data-open="video" data-video-src="{f['src']}"
                          class="bottom-6 md:bottom-12 end-4 md:end-16 absolute place-items-center grid bg-white/90 shadow-custom3 rounded-full text-cta size-14 md:size-16 film-play"
                          aria-label="تشغيل الفيديو بالصوت">
                    <span class="size-6 md:size-7 film-play__icon">{ICON['play']}</span>
                  </button>
                  <div class="bottom-6 md:bottom-12 absolute flex flex-col items-start gap-4 md:gap-5 start-5 md:start-16 end-5 md:end-auto max-w-[520px] md:max-w-none" lang="en">
                    <p class="w-full font-bold text-white text-3xl md:text-5xl leading-tight latin hero-film__headline">{_film_headline(f['headline'])}</p>
                    <a href="{f['href']}" class="btn-main inline-flex items-center gap-2 bg-white hover:bg-beige px-7 rounded-full font-semibold text-[#062A1C] transition-colors latin btn-elevate">
                      {e(f['cta'])}
                    </a>
                  </div>
                </div>
              </div>"""


def _film_headline(text):
    """Break after the comma, so "Flavors," ends line one (Mark, 2026-11-01).
    From md the first line is nowrap and the box drops its width cap, so it
    can never break before "Flavors"; a phone may still wrap inside it."""
    first, _, rest = text.partition(", ")
    if not rest:
        return f'<span dir="ltr">{e(text)}</span>'
    return (f'<span dir="ltr" class="md:whitespace-nowrap">{e(first)},</span><br>'
            f'<span dir="ltr">{e(rest)}</span>')


def _with_film_slide(slides_html):
    """Insert the film as slide two (see FILM for why not slide one)."""
    marker = '<div class="carousel-slide w-full">'
    first_end = slides_html.find(marker, slides_html.find(marker) + 1)
    return slides_html[:first_end] + _film_slide().lstrip("\n") + "\n" + slides_html[first_end:]


CATEGORY_ORDER = [
    ("Dates & Dried Fruits", "التمور والفواكه المجففة"),
    ("Nuts | Seeds & Crackers", "المكسرات"),
    ("Coffee & Beverages", "القهوة"),
    ("Spices", "البهارات والزيوت"),
    ("Snacks", "الوجبات صحية"),
    ("Gifting & Sharing", "الهدايا"),
]

# Gifts section (Ahmed, 2026-12-28): shop by occasion. One lead card with the
# pitch and the only link, beside four occasion tiles. The tiles are DISPLAY
# ONLY by his request: no href, no hover, so nothing on them promises a click.
# In-house Arabic, unsigned like every other string we wrote (DESIGN-NOTES §1).
GIFT_INTRO = "من علب التمور وصواني المكسرات وبوكسات المناسبات — بتغليف أنيق وتوصيل لكل محافظات مصر."

# (occasion, line, real product photo, tile colour). The photos are the client's
# product shots trimmed to the product (site/gift-*.webp): the originals carry
# up to a third of empty margin, which kept them small whatever the box size.
_GIFT_BEIGE, _GIFT_GREEN = "bg-[#F3EEE4]", "bg-[#dceae3]"
GIFT_OCCASIONS = [
    ("رمضان", "شنط وبوكسات رمضان", "site/gift-ramadan.webp", _GIFT_GREEN),
    ("الأعياد", "علب تمور فاخرة", "site/gift-eid.webp", _GIFT_BEIGE),
    ("المناسبات", "صواني مكسرات وفواكه", "site/gift-occasions.webp", _GIFT_BEIGE),
    ("شكراً", "سلال هدايا جاهزة", "site/gift-thanks.webp", _GIFT_GREEN),
]

REVIEWS = [
    ("منى عبد الله", "القاهرة",
     "التمور والمكسرات دايماً طازة وجودتها ثابتة، وبيوصلوا بسرعة. أبو عوف بقى جزء أساسي من تسوق البيت عندنا."),
    ("أحمد فؤاد", "الجيزة",
     "القهوة التركي بتاعتهم أحلى حاجة جربتها، والطحن بيكون مظبوط على حسب طلبك. التغليف كمان بيحافظ على الريحة."),
    ("سارة محمود", "الإسكندرية",
     "طلبت هدايا لمناسبة عائلية والتغليف كان شيك جداً. الأسعار كويسة مقارنة بالجودة اللي بتاخدها."),
    ("كريم سمير", "المنصورة",
     "بحب قسم السناكس الصحية، فيه اختيارات كتير للأطفال واللانش بوكس. الخدمة سريعة والفروع منتشرة."),
]

BLOG = [
    ("images/abuauf/site/1-2.webp", "نصائح", "فوائد المكسرات النيئة لصحة القلب",
     "المكسرات مصدر غني بالدهون الصحية والألياف، وإضافتها لنظامك اليومي أسهل مما تتخيل."),
    ("images/abuauf/site/2-1.webp", "قهوة", "دليلك لاختيار درجة تحميص القهوة",
     "من التحميص الفاتح للغامق، كل درجة ليها طابع مختلف. تعرف على الفرق واختار اللي يناسب ذوقك."),
    ("images/abuauf/site/3-1.webp", "تغذية", "التمور: طاقة طبيعية في كل قطعة",
     "التمور مش بس حلوة المذاق، ده كمان مصدر سريع للطاقة وغنية بالبوتاسيوم والألياف."),
]

RECIPES = [
    ("images/abuauf/site/4-1-1.webp", "مخبوزات", "جرانولا بار بالتمر والمكسرات",
     "مخبوزات الطازة هي أحلى أختيار لنقنقة سريعة او لافكار لذيذة في اللانش بوكس، اختار النوع اللي تحبه.", 25),
    ("images/abuauf/site/big.webp", "مشروبات", "قهوة مثلجة بزبدة الفول السوداني",
     "وصفة سريعة تجمع بين القهوة المطحونة الطازة وزبدة الفول السوداني لمشروب غني ومنعش.", 10),
]

ABOUT_COPY = (
    "تأسست شركة أبو عوف في عام 2010 وأصبحت من أشهر الأسماء في الأسواق لتقديم منتجات القهوة "
    "الطبيعية عالية الجودة والمكسرات وزبد المكسرات والأطعمة الصحية والفاكهة المجففة.. وأكثر. "
    "فلكل مُنتَج حكايته الخاصة؛ وبسبب اهتمامنا المستمر بالتفاصيل، فإن كل خطوة في عملية الإنتاج "
    "في أبو عوف تُدار بعناية لضمان إنتاج منتجات عالية الجودة يتم توصيلها بحب وملئها بالمكونات "
    "المغذية من الطبيعة الأم."
)

RAILS = [
    ("best", "الأكثر مبيعاً", ("Best Selling", "Nuts | Seeds & Crackers")),
    ("new", "وصل حديثاً", ("New Arrivals", "Coffee & Beverages")),
    ("offers", "العروض والخصومات", ("Offers & Promotions",)),
]


def build():
    hero_slides = "".join(
        f"""
              <div class="carousel-slide w-full">
                <a href="{href}" class="block relative rounded-[20px] md:rounded-none w-full overflow-hidden">
                  <picture>
                    <source media="(min-width: 768px)" srcset="images/abuauf/site/{d}" />
                    <img src="images/abuauf/site/{m}" alt="{e(alt)}"
                         class="w-full md:aspect-[3/1] aspect-[3/4] object-cover"{' loading="lazy"' if i else ''} />
                  </picture>
                </a>
              </div>"""
        for i, (d, m, alt, href) in enumerate(HERO)
    )
    hero_slides = _with_film_slide(hero_slides)

    tiles = "".join(
        category_tile(category(api), label)
        for api, label in CATEGORY_ORDER
        if category(api)
    )

    tab_btns = "".join(
        f'<button type="button" class="tab-btn{" is-active" if i == 0 else ""} pb-3 '
        f'font-semibold text-[13px] min-[360px]:text-[15px] sm:text-lg xl:text-xl whitespace-nowrap" data-tab="{key}">{e(label)}</button>'
        for i, (key, label, _) in enumerate(RAILS)
    )
    tab_panels = "".join(
        f'<div class="tab-panel" data-panel="{key}"{"" if i == 0 else " hidden"}>'
        # The offers rail opens on the mix-and-match offers (build/bundles.py).
        f'{carousel(("".join(bundle_card(b) for b in BUNDLES) if key == "offers" else "") + "".join(product_card(p) for p in rail_products(*cats)))}</div>'
        for i, (key, _, cats) in enumerate(RAILS)
    )

    body = f"""
      <!-- ============================== HERO ============================== -->
      <section class="bg-white pt-4 md:pt-0 w-full">
        <!-- The hero is banner artwork, so the home page had no h1 at all and
             its outline started at h2. Screen readers and search engines both
             read the h1 as the page's name, so it is given here rather than
             painted — the visible identity is the masthead logo. -->
        <h1 class="sr-only">أبو عوف — قهوة ومكسرات وتمور وسناكس صحية</h1>
        <!-- From md up the hero is full bleed, flush under the nav, with
             square corners: 640px tall at 1920 against ~500 inside the
             1536 cap. It stays at the art's own 3:1 - every banner's CTA
             runs to within ~40px of its right edge, so any taller box
             (object-cover trims the sides) cuts the button off. Taller
             needs taller art from the client. Phones keep the gutter and
             the portrait art. -->
        <div class="mx-auto px-4 md:px-0 max-w-[1536px] md:max-w-none">
          <div class="relative carousel hero-banners" data-autoplay data-carousel-seamless style="--carousel-gap:16px">
            <div class="carousel-track">{hero_slides}
            </div>
            <!-- Offset is set in styles.css, scoped to .hero-banners. The arrows
                 used to straddle the banner's side border; with the hero full
                 bleed that border is the screen edge, so they now sit inside
                 it. A start/end utility here would tie on specificity with the
                 global .carousel-prev and lose on source order. -->
            <button type="button" class="hidden md:grid top-1/2 absolute place-items-center bg-white/90 hover:bg-white shadow-custom3 -translate-y-1/2 rounded-full text-cta transition size-16 carousel-prev" aria-label="السابق">
              <span class="rtl:scale-flip">{ICON['arrow']}</span>
            </button>
            <button type="button" class="hidden md:grid top-1/2 absolute place-items-center bg-white/90 hover:bg-white shadow-custom3 -translate-y-1/2 rounded-full text-cta transition size-16 carousel-next" aria-label="التالي">
              <span class="ltr:scale-flip">{ICON['arrow']}</span>
            </button>
            <div class="flex justify-center mt-4 carousel-dots"></div>
          </div>
        </div>
      </section>

      <!-- ========================= SHOP BY CATEGORY ========================= -->
      <section data-reveal class="py-12 xl:py-16">
        <div class="mx-auto px-4 max-w-[1536px]">
          {section_heading("تسوق منتجاتنا", centered=True)}
          <!-- TWO per row on mobile (Ahmed, 2026-08-02). The old one-per-row was
               forced because the tiles were a FIXED 220px and two of those clip
               at 375px. They are now FLUID below sm (`w-full` + `aspect-square`
               in category_tile), so two share the row via `grid-cols-2` 1fr
               tracks and shrink to fit any phone; gap-x is tightened to match. -->
          <!-- From sm up the columns go back to content-width (`repeat(N,auto)`)
               so the tiles sit at their fixed 220/250 and the group is centred
               with gap-x AS the gap — NOT 1fr tracks, which filled max-w-[1536px]
               and left ~240px of air between the tiles (Ahmed cut that once). -->
          <!-- justify-items-center centres each fixed tile inside its auto track
               on sm+; on mobile the fluid tile fills its 1fr track, so it is a
               no-op there. -->
          <div class="justify-center justify-items-center gap-x-4 sm:gap-x-16 gap-y-8 sm:gap-y-12 grid grid-cols-2 sm:grid-cols-[repeat(2,auto)] lg:grid-cols-[repeat(3,auto)]">{tiles}
          </div>
        </div>
      </section>

      <!-- =========================== PRODUCT RAILS =========================== -->
      <section data-reveal class="bg-white py-8 xl:py-12">
        <div class="mx-auto px-4 max-w-[1536px]" data-tabs>
          <div class="flex justify-between sm:justify-center sm:gap-8 xl:gap-12 mb-10 border-neutral-divider border-b">{tab_btns}</div>
{tab_panels}
        </div>
      </section>

      <!-- =========================== GIFTS BY OCCASION ===========================
           Lead card (title, intro, CTA, the isolated gift photo) and four
           occasion tiles. The CTA is the section's only link; the tiles are
           plain list items on purpose (Ahmed, 2026-12-28). -->
      <section data-reveal class="py-8 xl:py-12">
        <div class="mx-auto px-4 max-w-[1536px]">
          <div class="gap-3 lg:gap-4 grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,2fr)]">
            <div class="flex flex-col sm:flex-row lg:flex-col justify-between items-center lg:items-stretch gap-5 bg-beige p-6 xl:p-9 rounded-[20px] min-w-0">
              <div class="flex flex-col items-start gap-3 w-full sm:flex-1 lg:flex-none min-w-0">
                <h2 class="font-bold text-[#062A1C] text-2xl xl:text-4xl leading-tight">الهدايا والمناسبات</h2>
                <p class="text-neutral-800 text-base leading-7">{e(GIFT_INTRO)}</p>
                {button("تسوق الهدايا", "shop-gifting-seasonal.html", "primary", "lg", "mt-2 self-start")}
              </div>
              <img src="images/abuauf/site/gifts-isolated.d86d0c74.webp"
                   alt="تشكيلة هدايا أبو عوف — شنطة هدايا بشريطة ذهبية تضم مكسرات وزبدة فول سوداني وفواكه مجففة وتمور"
                   class="w-full sm:w-1/2 lg:w-[calc(100%+32px)] xl:w-[calc(100%+56px)] lg:-mx-4 xl:-mx-7 max-w-none h-auto lg:h-[320px] xl:h-[400px] object-contain object-bottom" loading="lazy" />
            </div>
            <ul class="gap-3 lg:gap-4 grid grid-cols-2 min-w-0">{"".join(f'''
              <li class="flex flex-col justify-between gap-2 xl:gap-3 {bg} p-2 sm:p-3 xl:p-4 rounded-[20px] min-w-0">
                <img src="images/abuauf/{img}" alt="" class="mx-auto w-[88%] aspect-square sm:aspect-auto sm:h-56 xl:h-60 object-contain" loading="lazy" />
                <div class="px-2 pb-2">
                  <h3 class="font-bold text-[#062A1C] text-lg xl:text-[22px] leading-snug">{e(name)}</h3>
                  <p class="text-neutral-800 text-xs sm:text-sm xl:text-base">{e(line)}</p>
                </div>
              </li>''' for name, line, img, bg in GIFT_OCCASIONS)}
            </ul>
          </div>
        </div>
      </section>

      <!-- =========================== NEW ARRIVALS ===========================
           Sits below the gifts banner at Ahmed's request (2026-09-13), in the
           same shape as the product page's recommendation rail: a heading and a
           carousel of the standard product_card().

           The products are the client's OWN "New Arrivals" category, not a
           proxy — `وصل حديثاً` elsewhere on this site sorts by id because there
           is no publish-date field, but this category genuinely exists in their
           taxonomy and these four products genuinely sit in it.

           Only FOUR of them are in our scrape (their live category counts
           130) — not enough to fill a desktop row or give the carousel anything
           to scroll. `new_arrivals()` puts those four first and TOPS THE RAIL UP
           so the component can be exercised at all (Ahmed, 2026-09-13: "just add
           more products to test the carousel").

           The fill is ordered by descending id, the same proxy
           `_listing.py`'s "وصل حديثاً" sort already uses, because no
           publish-date field exists anywhere in the client's data. So the first
           four are the client calling them new and the rest is our inference —
           a re-scrape of the full category replaces it. See DESIGN-NOTES §1. -->
      <section data-reveal class="py-12 xl:py-16">
        <div class="mx-auto px-4 max-w-[1536px]">
          {section_heading("وصل حديثاً", "تسوق الكل", "shop.html")}
          {carousel("".join(product_card(x) for x in new_arrivals()))}
        </div>
      </section>

      <!-- ============================== REVIEWS ============================== -->
      <section data-reveal class="py-12 xl:py-16">
        <div class="mx-auto px-4 max-w-[1536px]">
          {section_heading("أراء العملاء", "كل التعليقات", "#")}
          <!-- Dark cards. On mobile they scroll horizontally (narrower cards,
               a peek of the next, full-bleed to the screen edge) rather than
               stacking full-width and tall (Ahmed, 2026-08-02); from md they
               return to the 2×2 / row-of-four grid. -->
          <div class="flex md:grid gap-4 xl:gap-8 md:grid-cols-2 xl:grid-cols-4 -mx-4 px-4 md:mx-0 md:px-0 overflow-x-auto md:overflow-visible no-scrollbar snap-x">{"".join(review_card(*r) for r in REVIEWS)}
          </div>
        </div>
      </section>

      <!-- =============================== ABOUT =============================== -->
      <section data-reveal class="bg-primary text-white">
        <div class="items-center grid lg:grid-cols-2 mx-auto max-w-[1536px]">
          <!-- Two-line heading (Ahmed, 2026-10-07). The old xl:ps-[190px] left
               a 498px column at 1686 and the first half of the title alone
               measures 570px at 48px, so it broke into three. The start inset
               is now the page container's own 16px (the copy lines up with
               the header's edge) and the end gap 40px, which leaves 584px at
               1280 — the narrowest xl width — and more above it. text-balance
               evens the two lines. No <br>: the i18n walk is keyed on the
               whole string as one text node. -->
          <div class="flex flex-col gap-6 px-4 xl:ps-4 xl:pe-10 py-12 xl:py-20">
            <p class="font-semibold text-accent-yellow text-lg xl:text-xl">عن أبو عوف</p>
            <h2 class="font-bold text-2xl xl:text-4xl text-balance leading-tight">نحن نغير مفهوم الأكل الصحي في جميع أنحاء العالم</h2>
            <p class="text-white/80 text-base xl:text-lg leading-8">{e(ABOUT_COPY)}</p>
            {button("اعرف المزيد", "#", "accent", "lg", "mt-2 self-start")}
          </div>
          <div class="lg:order-first h-[320px] lg:h-full min-h-[420px]">
            <img src="images/abuauf/site/About-Homepage.webp" alt="فرع أبو عوف" class="w-full h-full object-cover" loading="lazy" />
          </div>
        </div>
      </section>

      <!-- =============================== BLOG =============================== -->
      <section data-reveal class="py-12 xl:py-16">
        <div class="mx-auto px-4 max-w-[1536px]">
          {section_heading("آخر الأخبار", "كل المقالات", "blogs.html")}
          <div class="gap-6 xl:gap-8 grid md:grid-cols-2 lg:grid-cols-3">{"".join(blog_card(*b) for b in BLOG)}
          </div>
        </div>
      </section>

      <!-- ============================== RECIPES ============================== -->
      <section data-reveal class="bg-interaction-base py-12 xl:py-16">
        <div class="mx-auto px-4 max-w-[1536px]">
          {section_heading("أشهي الوصفات من أبو عوف")}
          <div class="gap-6 xl:gap-8 grid lg:grid-cols-2">{"".join(recipe_card(*r) for r in RECIPES)}
          </div>
          <div class="flex justify-center mt-10">{button("كل الوصفات", "blogs.html", "primary", "sm")}</div>
        </div>
      </section>

      <!-- ========================== BRANCHES / EXPORT ========================== -->
      <section data-reveal class="py-12 xl:py-16">
        <div class="mx-auto px-4 max-w-[1536px]">
          <div class="gap-6 xl:gap-12 grid lg:grid-cols-2">
{info_card("images/abuauf/site/pick-up.webp", "فروع أبو عوف",
           'يوجد أكثر من <span class="latin">150</span> فرع أبو عوف في مصر, أكتشف الأقرب اليك',
           "اكتشف الفروع", "#")}
{info_card("images/abuauf/site/Abu-Auf-flags.webp", "منتجات أبو عوف خارج مصر",
           "ما بين أسواق أوروبا، آسيا، أمريكا و الوطن العربي",
           "اعرف أكثر", "#", "w-[168px] h-[100px]")}
          </div>
        </div>
      </section>"""

    return page(
        "أبو عوف — قهوة ومكسرات وتمور وسناكس صحية",
        "تسوق أونلاين من أبو عوف: قهوة طازة، مكسرات، تمور وفواكه مجففة، سناكس صحية، "
        "بهارات وهدايا — بأفضل الأسعار وتوصيل لكل مصر.",
        body, "home", "/",
    )
