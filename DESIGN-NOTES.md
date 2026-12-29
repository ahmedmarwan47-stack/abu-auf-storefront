# Abu Auf rebuild — design & accessibility notes

The register of **every deviation, placeholder and open question** in this build.
`CLAUDE.md` is the operating brief; `HANDOFF.md` is the history and rationale.

Organised by what you need it for, not by when it was written:

1. [Blocked on client data](#1-blocked-on-client-data) — cannot be done honestly without them
2. [Placeholder copy needing sign-off](#2-placeholder-copy-needing-sign-off)
3. [Deliberate deviations from the Figma](#3-deliberate-deviations-from-the-figma)
4. [Where the live site beat the Figma](#4-where-the-live-site-beat-the-figma)
5. [Canonical Figma frames](#5-canonical-figma-frames)
6. [Open questions for the designer](#6-open-questions-for-the-designer)
7. [Colour contrast](#7-colour-contrast)
8. [Technical traps](#8-technical-traps)
9. [Resolved](#9-resolved)

---

## 1. Blocked on client data

**These are not oversights. Each was left missing rather than invented.**

### Hero film slide — English copy and a stand-in link (2026-11-01)

The home hero's second slide is a 12s popcorn clip (`videos/hero-film.mp4`,
supplied by Mark) that plays muted in the banner and full screen with sound
from its play button. Its headline "More Popcorn Flavors, More Moods" and
button "Shop Now" are **English on an Arabic-first page**, verbatim as
requested; there is no Arabic version yet and the i18n dictionary has no
entry for either. The button links to caramel popcorn (`product-1331.html`)
because the catalogue has no popcorn category — three popcorn SKUs sit in
two unrelated categories. Needs: Arabic copy, and a landing the client
chooses. The white headline sits over moving video on a dark scrim, so its
contrast is not something the sweep can measure; it was checked by eye.

### Mix-and-match offers ("كوّن عرضك") — what is real, what is in-house (2026-11-02)

A fixed-price "pick any N" builder, after the smart-light bundle feature
(`ahmedmarwan47-stack/smart-light`, `mirror/_bundle/bundle.js`) and the
client's own offer pages (`abuauf.com/offers/<slug>`). One source:
`build/bundles.py`. The page `offer-<slug>.html` is **the base SKU's product
page** (`product._render(p, offer=b)`) with only the purchase controls swapped
for the builder (`offer.py`), so it carries every section product-1571 does —
rating, social proof, points, specs, delivery strip, accordion, FAQ, related
list, reviews, recipes, rails, recently viewed, sticky bar (Ahmed: "follow the
same content as product-1571, don't cut off content"). Cards via
`bundle_card()` lead the shop grid and the home "العروض" rail. Product pages do
**not** link to the builder: that link was removed on request (Ahmed, 2026-12-23).

**The one offer is the maamoul offer, and everything about it is real data:**
4 boxes, EGP 250, regular EGP 325, the five flavours — all from those four
SKUs in `catalog.json`; "12 قطعة" per box is printed on every box in the
client's photographs; `max_each` = 2 because no real SKU carries more than two
of a flavour. **Photos are real only** (Ahmed): the gallery is the four SKUs'
own shots, and each flavour row's picture is that flavour's box cropped out of
them (`images/abuauf/offers/maamoul-*.webp` — plain/cinnamon/chocolate/white
chocolate from 330-thumb, strawberry from 349-thumb).

In-house, pending sign-off: the offer's name ("عرض معمول - اختر 4 علب" /
English), its second description sentence (the first is the client's own 1571
copy; its fixed flavour list was dropped because the builder makes it untrue),
and the builder UI strings.

**Builder layout (Ahmed, 2026-11-02, from the smart-light screenshot):**
"0 من 4 تم اختيارها" / "متبقي 4 للاختيار" over a thin bar, then one bordered
card per flavour (photo, name, "علبة 12 قطعة", a −/n/+ on a grey track),
then مسح الكل, then the full-width CTA. Cards never expand or collapse —
smart-light's rows opened into variant pickers; ours have no variants. Below
`sm` the stepper sits under the name inside the same card (the 44px stepper
left the name too narrow at 320). Cards are compact to the smart-light density
(Ahmed, 2026-11-02): 64px photo, `py-2.5`, and **36px stepper buttons** — under
the 44px goal, above the 24px floor, chosen because the track sets the card's
height. **Superseded 2026-12-22:** two cards per row at every width, slots
instead of the bar, and the offer's bar at the bottom at every width — see "The
conversion pass" in §3.
Selected card = ink outline + bold name (rule 8), never a wash.

The offer's sticky bar sets `html.buybar-shown` exactly as the product
page's does, so on desktop it pushes the floating search/cart pill below it
(2026-11-02 — it was sliding in underneath). Both bars now also check on a
passive scroll, not only an IntersectionObserver: a buy block that starts
below the fold (the offer always, product pages on phones) can be flung
straight past without ever "intersecting", and the bar never appeared.

**Open for the client:** the builder sells mixes that are not one of the four
SKUs (e.g. 2 strawberry + 2 white chocolate). Within the cap that is the point
of the feature, but fulfilment has to be able to pick any combination.

**Why not the Didos offer the brief cited:** abuauf.com and every image host
were refused by the sandbox network policy, and no Didos photograph was
reachable anywhere, so it could not meet "real pictures only". Ahmed confirmed
it does not have to be Didos. Its known facts (five 16-piece flavours, EGP 330,
"Please select all products") are enough to add it as a second entry in
`BUNDLES` once a photo exists.

### Free gift with every pack — the offer is invented, the gifts are real (2026-11-03)

Ahmed asked for a "buy this, get an item free, and choose which" offer, tried
on **one product: 1321, ابوعوف مكسرات مشكلة - 275 جم**. The product page shows
a picker of four gifts above the buy block; the chosen one rides free on the
product's cart line, one per pack, and the drawer, cart page and checkout print
it under the line ("هدية مجانية: … ×2").

* **In-house, needs client sign-off:** the OFFER itself. Abu Auf's Store API
  carries no gift-with-purchase data, so which product carries a gift and the
  four it can be chosen from are our call — `GIFT_OFFERS` in `build/catalog.py`,
  the only place either is written. The picks are cheap single-size SKUs from
  the same shelf (the 100 جم light-roast coffee, two 100 جم peanuts, golden
  raisins). Also in-house: the copy "هدية مجانية مع كل عبوة" / "اختر هديتك
  وهتوصلك مع طلبك مجاناً" and the "one gift per pack" rule.
* **Real:** every gift's name, photo and price. Each option shows its own
  catalogue price struck through beside "مجاناً", so the gift's value is the
  client's figure, not a claim.
* **The gift is not a cart line.** It is `gift` on the product's own line, so
  it never touches the subtotal, follows the quantity, and leaves when the line
  leaves. An order system downstream would need to read that field — today
  nothing does, because nothing places a real order.
* **Cards route, they don't add.** Same rule as multi-size products (§3): a
  card for a gift product carries a "هدية مجانية" badge (icon-only below `sm`,
  where the words hit the points chip at 320) and an `اختر هديتك` link to the
  page that offers the choice. Adding without choosing would silently forfeit
  the gift.

### Branch phone numbers and directions — `branches.html`

The Figma (`426:33692`) shows a phone row and an `اتجاهات` link on every branch
card. `branches.json` has a `phone` field on all **316** branches and **every
single one is empty**; there are no coordinates either.

Inventing numbers for real retail locations would send customers to wrong
numbers. A store locator that lies is worse than one missing a row. The card
badges (`فرع أبو عوف`, `متاح توصيل`) are absent for the same reason — no field
distinguishes branch type or delivery availability.

**Needs:** the client to populate the CMS.

### Flash-sale countdown — the deadline is the invented part

The utility bar's countdown (`flashSaleHTML` / `initFlashSale` in `scripts.js`,
2026-09-10) is real machinery pointed at a **placeholder deadline**. Abu Auf
have given us no campaign window: no start, no end, no offer attached to it.

`FLASH_SALE_END` is empty, and empty means *"a sale that ends at local
midnight"* — recomputed on every tick, so the clock rolls over on its own and
never sits at zero. That is a stand-in, not a claim: nothing on the site is
actually discounted because of it, and the strip does not link to an offer.

Set `FLASH_SALE_END` to an ISO 8601 string **with an explicit offset**
(`"2026-09-30T23:59:59+02:00"` — Cairo is +02:00, +03:00 in DST) and the strip
counts to that instant and then **removes itself**, rather than rolling to the
next midnight. An unparseable value draws nothing at all, on purpose: a clock
counting down from `NaN` is worse than no clock.

**Needs:** the campaign's real end time, and the products it applies to — the
clock is currently the only thing on the page that knows a sale is running.

### Two gift baskets are indistinguishable in Arabic

Three products came out of the scrape with damaged names. `catalog.py` now
repairs what it can on load — `html.unescape` for the English side, which was
shipping literal `&#8220;` to the page in English mode, and stripping the
stray backslashes on the Arabic side:

| id | Arabic (was) | English |
|---|---|---|
| 1269 | `سلة هدايا \\` | Gift Basket "Small" |
| 1270 | `سلة هدايا \\` | Gift Basket "Medium" |
| 10549 | `لب سورى مقشر \\` | Raw Sunflower Seeds "Raw" – 450 g |

The backslashes were all that survived of a quoted size suffix. **Resolved
2026-12-29** for the baskets: the four on the live gifts page (1269 صغير, 1270
وسط, 1271 لارج, 1272 اكس-لارج) were re-fetched with the client's own full names.

### ~~Product compare-at price~~ — RESOLVED, and the struck prices are real

This entry used to read "`catalog.json` carries one price per product with no
compare-at field". **That is out of date** — re-checked 2026-07-22. The
catalogue now carries `regular`, `sale` and `onSale` straight from the Store
API, and exactly **6 of 99** products are genuinely discounted (`regular` and
`price` differ on those 6 and no others).

So the struck-through `EGP 325 → EGP 250` on the listing grid is the client's
own pricing, not a fabricated discount, and a product loses the treatment the
moment the client's sale ends. Left here rather than deleted because the old
wording would otherwise lead a reader to assume the opposite.

### Sub-category filtering — `shop-category.html`

The sub-category chips now filter live (Ahmed, 2026-08-03). `catalog.json` still
has **no sub-category field** — every coffee SKU is just `categorySlug`
`coffee-beverage` — so the sub-category is **derived from the product's Arabic
name by keyword** in `shop_category.py::_subcat` (priority-ordered: تركي →
برازيلي → سريعة التحضير → إسبريسو → عرب → else fresh-ground). `product_card(cat=…)`
lets the page write that derived slug into each card's `data-cat`, which
`initListing` already filters on; making the chips live also turns the Sort
dropdown on (it shares `initListing`).

This is **derived, not real, data.** Chips that match zero products are dropped
so none reads as broken — with the 12-product sample that removes **إسبريسو**
(6 chips ship, not 7). Current split: fresh-ground 4, برازيلي 4, سريعة التحضير 2,
تركي 1, مشروبات ساخنة 1 (`قهوة عربى`).

**Needs:** the client's real sub-category taxonomy — then replace `_subcat` with
a lookup and restore the dropped chip(s).

### Sort options that aren't what their label claims

| Option | Reality |
|---|---|
| `السعر: من الأقل` / `من الأعلى` | **real** — sorts on the price field |
| `وصل حديثاً` | sorts by product **id** descending. Ids rise over time so it approximates recency, but there is **no publish date** in the catalogue |
| `الأكثر مبيعاً` | **does nothing** — restores catalogue order. There is no sales data anywhere in the scrape |

The `الاكثر مبيعا` rail that used to sit in the products mega-panel (four
hard-coded catalogue items) was **removed in the 2026-08-03 mega-menu redesign**
(see that section below). It showed the *same* four products under every
category, which reads as incoherent in a per-category preview. If a best-seller
strip returns, it should be **per-category**, driven by the `popularityRank`
every product already carries — `scripts.js` can reach `catalog.json` at runtime
now that site search fetches it (§3), so the data is no longer the blocker; the
coherence question is.

**Needs:** `date_created` and a sales/popularity figure in the scrape.

### Seeded "previous searches" are invented — and there IS no search analytics

`SEARCH_RECENT_SEED` in `scripts.js` fills the search modal's idle panel on a
first-ever visit, so the recent-searches block is not invisible until you have
used the search once (Ahmed, 2026-09-17, explicitly for the developers' demo).
Nobody made those six searches.

Two things keep it honest. It is filed under **`عمليات بحث سابقة`** and never
`الأكثر بحثاً` — the second asserts what customers actually search for, and no
analytics exists anywhere in this build to support it, which is the same reason
the suggestion chips lost that label. And every seeded term is counted off the
real catalogue and returns 2–10 products, so no chip is a dead end.

**To drop it before launch:** delete `SEARCH_RECENT_SEED` and have
`recentSearches()` return `[]` for a missing key. One edit, no other call site
depends on it. Once real search analytics exists, the same block is where
genuinely popular terms would go — and only then does the `الأكثر بحثاً` label
become available.

### Product reviews — the client's endpoint is test data, not reviews

`HANDOFF.md` used to list "real reviews at `apis/v2/get-all`" as ready-to-build.
**It isn't.** The endpoint returns HTTP 200 and exactly **10 rows**, and every
one of them is:

| Field | Value across all 10 |
|---|---|
| `comment_author` | `John` |
| `comment_content` | `comment` |
| `rating` | `5` |
| `comment_date` | all on 2024-09-17, within 11 minutes |

That is a QA smoke test someone left in the database, not customer feedback.
Swapping the four invented Arabic testimonials for ten identical
`John / "comment" / 5★` rows would be **worse** than the placeholder: it would
put visibly fake reviews on the storefront and read as broken.

So the invented testimonials stay, still flagged as placeholder. Do not "fix"
this by wiring the endpoint.

**Needs:** the client to collect real reviews, or sign-off on dropping the
section.

Confirmed again from the Store API while building the product page's social
proof: every product returns `average_rating: "0"` and `review_count: 0`. The
`4.8 (126 تقييم)` on `product.html` is therefore still invented placeholder —
it is the one number in that header block that is not real.

#### The reviews SECTION (2026-09-13) raises that exposure again

Ahmed asked for a full reviews block on the product page — a summary score, a
grid of review cards, a show-more control and a "write a review" modal — and it
is now on all 99 product pages (`reviews_section()` in `components.py`, seeded
from `REVIEWS` in `build/pages/product.py`).

**Everything in it is placeholder, and it is the largest block of invented
content on the site.** Six Arabic reviews with six invented names, written
in-house, unsigned. They are deliberately about service, freshness and
packaging rather than any one product's taste, because ONE list serves all 99
pages — nothing in them makes a claim that could be audited against a specific
product — but six named strangers praising a product they never bought is still
fabricated social proof, and it is the thing on this site most likely to be
read as real by a shopper.

Same standing as the four home-page testimonials, and the same remedy: the
endpoint is QA test data (above), so wiring it would be worse. `REVIEW_SCORE`
and `REVIEW_COUNT` are declared once in `product.py` and feed both the header
rating and the section, so if the client signs off on dropping this, the whole
thing comes out in one edit per file.

What IS real is the mechanism around it. A review written in the modal is
stored under `abuauf:reviews`, keyed by the product's catalogue id, and folded
into the printed average as an honest weighted mean over the seeded base —
`(4.8 × 126 + new) / 127` — rather than replacing it. Nothing is posted
anywhere; there is no endpoint to post to. A signed-in shopper reviews under
their own name and a guest is labelled `زائر` rather than given an invented
one.

**Needs:** real reviews, or sign-off on dropping the section AND the header
rating together.

### The home page's "وصل حديثاً" rail has four products, not twelve

Added below the gifts banner at Ahmed's request (2026-09-13). Unlike the
`وصل حديثاً` SORT on the listing pages — which is a proxy, ordering by id
because no publish-date field exists — this section is the client's own
**New Arrivals category**, and the products in it genuinely sit there.

The problem is depth. Their live category reports **130** products; our scrape
holds **4** of them, so the rail does not fill a desktop row and has nothing to
scroll.

It is deliberately NOT padded. The tabbed rail higher up the page tops its own
"وصل حديثاً" tab up with `Coffee & Beverages` to reach twelve, which means a rail
labelled "new" shows products that are not new. That trade is worse in a
section whose entire subject is the label.

**Needs:** a re-scrape that pulls the full New Arrivals category, or a decision
to drop the section until there is one. Note also that the page now carries the
label **twice** — this section and that tab — which is worth resolving either
way.

### The points HISTORY is placeholder too (2026-09-13)

`my-account-point.html` now carries a "سجل النقاط" table mirroring the wallet's
transaction history, at Ahmed's request. Its five seeded rows are demo data on
exactly the footing of the wallet's `TXNS` — there is no points ledger endpoint
any more than there is a wallet one.

Two things are honest about it. The running-balance column is **derived**, not
typed: `_point_rows()` walks backwards from `CUSTOMER["points"]`, so the newest
row always lands on the figure printed in the card directly above it and cannot
drift when a row is edited. And a redeem actually done on the page is recorded
live under `abuauf:pointsHistory` with the balance it left behind, prepended to
the seeded rows, and survives a reload.

**Needs:** a real points ledger, or the same drop-it sign-off the wallet
history needs.

### Cancelling an ongoing order is demo state (2026-09-13)

The order drawer's "إلغاء الطلب" text link (Ahmed's request — a quiet
side-aligned link, deliberately not a filled button, since cancelling is not a
main action) only shows on an in-preparation order and opens a confirm — a bottom sheet on phones, a centred
dialog on desktop, red confirm plus a "الرجوع" way out. Confirming flips the
order to "ملغي" everywhere it appears (drawer panel, orders table row, the
dashboard tracker card) and persists under `abuauf:cancelled`, but the orders
themselves are still the static `ORDERS` placeholder — there is no orders
endpoint to actually cancel against, and no rule from the client on *when* an
order stops being cancellable (we allow it while "تحت التحضير" only).

One in-house colour: the confirm button's hover is `#8C1B0B`, a darkened
`accent.error` — the palette has no error-hover token and hovering a solid
destructive button had to resolve somewhere.

**Needs:** a cancellation endpoint/policy (cut-off stage, refund wording), and
sign-off on the confirm copy.

### The wallet discount works, but the balance is still fiction

**Replaced the points banner entirely (Ahmed, 2026-07-26): a toggle, and the
WALLET balance rather than points.** The banner spoke in two currencies at once
— "you have 100 points, so you can take EGP 100 off" — which made the shopper
hold a conversion rate in their head to understand the offer, and the rate was
invented anyway. The wallet is already denominated in the same unit as the
bill, so the control can simply say what it will do.

`wallet_toggle()` in components.py renders a `<label>` + checkbox (never a
button — on checkout it sits inside the place-order form, where an untyped
button submits it). scripts.js stores the amount under `abuauf:walletApplied`,
renders a **"خصم المحفظة"** row in the cart summary, the drawer and checkout,
and **caps it at the order's own worth**, so a EGP 1,200 balance against a
EGP 322.50 order discounts 322.50 and the total floors at zero rather than
going negative. Toggling on fires a short particle burst (`celebrate()`),
skipped under `prefers-reduced-motion`.

**`WALLET_BALANCE` in components.py is the single source**, and
`pages/_account.py` reads `CUSTOMER["wallet"]` from it. That constant exists
because its predecessor did not: the points banner defaulted to 100 in one
place and was called with 120 in another, so the cart and the account page
quoted different balances for months.

What remains demo: the balance itself — no wallet endpoint exists — and the
discount is applied client-side only.

**Needs:** a wallet endpoint, and confirmation of the real balance.

### Checkout pickers — branches are real, delivery slots are not

> **Open (2026-12-06):** choosing pickup still charges the delivery fee in the
> totals. Pre-existing; no fee rule for pickup has been given.

Both were built to the `orderbase-checkout` blueprint (2026-07-26).

**Store picker — real, three levels (2026-12-08).** Governorate → area →
branch, baked into `checkout.html` at build time as JSON so it works from
`file://` like everything except search. The area is the **client's own**
`area_ar`, from `backend.abuauf.com/wp-json/apis/v2/branches-new` (found via
the backend's route index; `build/fetch_branches.py`). That refresh also
replaced the old 316-branch snapshot with the client's current 336: 14 old
branches (mostly seasonal North Coast ones) are gone and new ones arrived.
Branch names are now the client's Arabic ones. Temporarily closed branches are
left out of the picker. The picker opens on the governorate of the shopper's
delivery location, with "كل المناطق" first; a governorate with one area keeps
the area field but disables it.

Area spellings were **normalised, not assigned**: the client types `area_ar`
by hand ("مدينه نصر" / "مدينة نصر", "faisal" / "فيصل"). Areas group on the
search fold, and `AREA_ALIASES` in the script merges six spellings a fold
cannot (Latin entries, a dropped article, "مصر الجديده" → "هليوبوليس"). Only
the 3 UAE branches have no area.

> **Open:** the backend also has `/apis/v2/branches/local-pickup`, which lists
> only **17** branches. If pickup is really limited to those, the picker
> offers 319 branches that cannot take a pickup order. Not filtered on our own
> guess — needs the client to confirm which list pickup uses. The picker also
> lists booths (`type: "booth"`, 128 of them) alongside full branches.

Branch addresses are shown because several branches in one area are otherwise
indistinguishable; `phone` is omitted, since every one is empty.

**Schedule picker — days real, slots invented.** The seven days are computed
from the device clock at open time (never baked — a build-time date list is
wrong the next morning and would offer a slot in the past). The six two-hour
windows are **in-house placeholder**: the client publishes no delivery windows
anywhere. `SCHED_SLOTS` in `scripts.js` is the single place to change them.

**Needs:** the client's real delivery windows, and which branch list pickup
uses (above).

### Promo code — real, and it is the one the site already advertises

`هل لديك برومو كود؟` was a `<button>` with no handler on both cart and
checkout — live-looking and inert, the same class as the four dead controls in
`HANDOFF.md` §4. It now opens a field and applies a real discount.

The only code is **`DISCOUNT10` (10%)**, because that is what the site's own
announcement bar advertises on every page. Adding a second would be inventing
an offer. **Keep the bar and `PROMO_CODES` in sync** — a bar advertising a code
checkout rejects is worse than no bar.

The discount is computed from the live subtotal on every render rather than
banked as an amount: a percentage stored in EGP goes stale the moment the
basket changes and keeps discounting a line already removed.

The field now also rides in the **cart drawer** (Ahmed, 2026-08-02), above the
total, so a shopper can apply a code without leaving the drawer. It reuses the
same `[data-promo*]` contract as the page field, so `syncPromoUI` keeps the two
in step and a code applied in either shows applied in both. The handlers were
made **field-scoped** (`applyPromo(wrap)`, `closest("[data-promo]")`) rather
than `document.querySelector` first-match, because two fields now coexist on
`cart.html` — a bare first-match would read and message the wrong one. Enter
inside the input now applies too (it was Apply-button-only before). Placeholder
is `أدخل كود الخصم`. Since 2026-12-09 the field sits behind a **chip** (`[data-promo-chip]`, `setPromoOpen()`; the open state is `data-promo-open` on the wrapper, painted by `syncPromoUI`); the focusout fold ignores the chip's own blur, which Chrome fires as the chip hides on the opening press. The input border is a **single** divider that darkens to
the CTA ink on focus — no second ring (same "one border" treatment as the
search field above).

### Social proof — the rank is real, an absolute sold-count is not

The product page shows a best-seller badge and a "ضمن أفضل 10 مبيعاً" line.
Both are driven by `popularityRank` in `catalog.json`, written by
`build/fetch_popularity.py`, which walks the Store API's `orderby=popularity`
— WooCommerce's own total-sales ordering — across the client's whole
653-product store. So the badge is earned: a product carries it only while the
client's real sales put it in the top 20, and silently loses it otherwise.

The reference design Ahmed supplied reads **"500+ sold this week"**, and that
specific number could not be sourced. No public endpoint exposes absolute sales
volume, let alone windowed to a week. Rather than fabricate a figure — the
exact failure mode the invented rating above is already flagged for — the page
states the rank, which is true, checkable and carries the same "other people
are buying this" push.

**Needs:** if the client wants a literal unit count, they need to expose a
sales feed. `sold_proof()` in `components.py` is the single place to change.

### Every product now has its own page — and what that multiplied

`build_many()` in `build/pages/product.py` generates `product-<id>.html` for
all 99 catalogue products (Ahmed reported every card opening the same coffee
page). Card links in `components.py` carry the id; `product.html` remains as the
hero's page so nothing that linked to it breaks. (The mega-panel's own featured
tiles carried ids too, but were dropped in the 2026-08-03 mega-menu redesign —
see that section below.) Per-page content is only what we genuinely have per
product:

- **Description and the "الفوائد" accordion are the client's own Arabic**,
  fetched by `build/fetch_descriptions.py` from the storefront's flight
  payload (`descAr` / `descHtmlAr` in `catalog.json`). 97 of 99 products have
  it; **`maamoul-offer-2-chocolate-1-cinnamon-1-plain` (62393) and
  `cranberry-25-gm` (1631) have none** — the client never wrote any — and
  render without a description rather than with invented prose.
- **The reassurance strip is on every page, and reads as product benefits on
  all 99** — the client's own benefit lines where they exist (65 pages), a
  `GENERIC_BENEFITS` trio where they don't (34), and the hero's hand-written
  tiles (1). The old `SERVICE_ITEMS` delivery/returns/branch strip is gone
  (Ahmed, 2026-07-29 — see the strip's own section below).
- **The bundle block builds from the product's own category** and is dropped
  below two companions.
- **The placeholder `4.8 (126 تقييم)` rating is now on 99 pages, not one.**
  Same status as above — the review endpoint returns zeros for everything —
  but the exposure is multiplied; if the client won't collect reviews, the
  block is now worth dropping site-wide in one edit.
- **The recipes section is identical on all 99 pages** under the heading
  "وصفات بالمنتج", which claims a product affinity the two recipes don't have
  (they are the site's only two recipe cards). Kept for layout parity; needs
  either per-category recipes from the client or a neutral heading.

**Needs:** client copy for the two products above; a decision on the rating
block; sign-off on the recipes heading.

### Product gallery photography — real, but 26 products still have one photo

`fetch_galleries.py` pulled **296 genuine extra photographs** off the client's
own CDN, giving 73 of our 99 products a real multi-shot gallery: the product on
coloured sweeps, opened, styled with its ingredients. This is the client's own
photography, not stock and not invented.

The remaining **26 products have exactly one photograph**, and no amount of
scraping will change that — their API image lists contain the same shot twice,
at 600px and 1400px. `product_gallery()` suppresses the thumbnail strip
entirely at one image, so those products degrade to the single-image layout
rather than showing a one-item carousel.

**Needs:** the client to shoot the missing 26. Once uploaded, a re-run of
`python3 build/fetch_galleries.py` picks them up with no code change.

Gallery shots are painted `cover`, filling the plate edge to edge; the main
shot is painted `contain` inside the plate's padding. That is not a style
preference — the main image is a background-isolated cut-out with no backdrop
of its own and needs the plate's colour around it, while the gallery shots are
finished photographs. Containing a photograph strands it in a letterboxed ring
of `#EDEFEB`, which is what Ahmed flagged as the "weird appearance". The plate
carries a **fixed height** with border-box padding so the two modes swap
without the column resizing, and the `/gallery/` path segment is what tells
them apart.

### Size chips are real SKUs, and there are no product variations

Worth knowing before anyone tries to "finish" the variant selector: **Abu Auf
do not model size as a WooCommerce variation.** Every product returns
`type: "simple"`, `variations: []`, `attributes: []`, `weight: ""`. Each size
is its own product, with the weight in the name.

So the chips are recovered by grouping the store on the de-suffixed name
(`fetch_sizes.py`), and each chip carries that SKU's real price *and its real
product id* — selecting 200 جم repoints `data-price` **and** `data-id`, so the
cart adds the SKU actually chosen. Getting only the price right would put the
wrong item in the basket at the right price, which is worse than doing nothing.

Two caveats baked into the scraper: grouping is by name because that is the
only signal available, and where two live SKUs share a size at different prices
the cheaper wins, on the grounds that showing the higher of two prices for the
identical thing is the worse failure.

### Rewards body copy — the client's own page is lorem ipsum

`rewards.html` now exists (the nav used to fall through to `index.html`), but it
is deliberately thin. **The live abuauf.com/rewards is itself unfinished:** its
H1 is real, its body is Arabic lorem ipsum
(`لوريم سيت أميت ,كونسيكتيتور أدايبا يسكينج أليايت...`). There was no real copy
to scrape.

What is on our page is real — the live H1 and hero image — plus links to the
account points and wallet pages that already exist. No rewards programme was
invented. Contrast `export.html`, which is built entirely from the client's real
copy scraped off `/export`.

**Needs:** the client to write their rewards copy.

---

### Demo sign-in — must be removed before launch

`login.html` prints a working demo credential pair
(`demo@abuauf.com` / `AbuAuf2026`) and `scripts.js` carries a `window.abuaufAuth`
store that checks it **in client-side JavaScript**. It exists so the signed-in
chrome and the favourites flow can be walked end to end in a static export with
no backend.

**This is not authentication.** The credentials are hard-coded and readable by
anyone who opens the file — printing them on the page gives away nothing that
was not already public. It is a fixture, and it must be replaced wholesale by
the real backend session before launch, along with the callout block in
`build/pages/login.py` (`DEMO_EMAIL` / `DEMO_PASSWORD`) and the `[data-logout]`
control in the account sidebar.

Signed-in state drives `[data-account-link]` / `[data-account-label]` in the
masthead and `[data-authed-only]` / `[data-anon-only]` anywhere; wiring a real
session to the same attributes keeps the chrome working.

### Recipe page — the client's own recipe, with four gaps (2026-10-28)

`recipe.html` (`build/pages/recipe.py`) is laid out after fambeef.org's recipe
page — media beside a details card, ingredients, numbered method, the products
used, share, related band — and built from our own parts: the product page's
sticky media column and lg-only card, `product_card()`, `recipe_card()`.

**The recipe itself is real.** abuauf.com does publish recipes (17); the list
comes from `/wp-json/apis/v2/posts?post_type=recipe`, and the ingredients and
method from each detail page's flight payload. `build/fetch_recipes.py` writes
them to `data/recipes.json` and the photos to `images/abuauf/recipes/`. The
section labels (المكونات, طريقة الطبخ, الوقت الكلي, حصص, وصفات مماثلة) are the
live recipe page's own strings. Featured: أصابع جرانولا التمر والشوكولاتة
الداكنة. Related cards are the client's list order with this recipe excluded,
which is what the live rail does.

What is NOT the client's, or not right in their data:

- **One page, seventeen recipes.** Every related card, and every recipe card
  on the home and product pages (whose default `href` is now `recipe.html`,
  not `blog.html`), opens this same recipe. The data for all 17 is already
  fetched; fanning out `recipe-<slug>.html` the way product pages are would
  close this.
- **The client's times do not add up.** This recipe has prep 2 / cooking 10 /
  total 10 min, and step 5 freezes it for two hours. Many recipes have
  prep = cooking = total (30/30/30). So the page shows the client's
  **total** only, in the chip and the facts strip, and not the split; it is
  still the client's figure, and it is still wrong here.
- **The photo is 395×320** — the only image the client has for it. The media
  column is capped at 440px instead of half the row so it is not drawn at 2×.
  Needs a larger original.
- **Two typos corrected:** the source has "فوق سوداني" for "فول سوداني" in an
  ingredient and in step 2. Fixed at render time (`TYPOS` in `recipe.py`), not
  in the JSON. The scraper also maps Persian ی/ک to Arabic ي/ك — several
  client titles were typed with them, which search's `fold()` would never match.
- **Ours, needs sign-off:** the "منتجات أبو عوف في الوصفة" heading and the
  product mapping in `USES` (only the peanut butter is in our 99 — the recipe
  also calls for Abu Auf sokkari dates and original granola, which are not),
  and the share row. The ingredients carry plain check marks — not tickable. The
  breadcrumb has no "وصفاتنا" middle step because there is no recipes index
  page. The English for the labels is in-house; the recipe **titles** use the
  client's own English `name`, while ingredients and method stay Arabic in
  English mode — the client's English splits them into different numbers of
  items, so they cannot be paired line for line.
- Not in `DEMO_DEAD_PAGES`: the nav's "وصفاتنا" link (`/recipes`) now opens
  this page rather than falling through to the home page.

### The other country's website (Mark, 2026-12-28)

On phones, the More sheet's last row is the shopper's country ("مصر | تغيير
الدولة"), and Egypt and the UAE are meant to be **separate stores on separate
sites**, so the row should link to the other one. `COUNTRY_SITES` in
`scripts.js` holds those URLs and is **empty**: the abuauf.com home page has
no link to a UAE store, and none was invented. The country control (the
desktop bar's flag, the More sheet's row) opens a popup of the two countries;
nothing happens on a pick, and its one button, "تغيير الدولة", stays disabled
until the OTHER country is chosen (Mark, 2026-12-28). Pressing it goes to
`COUNTRY_SITES[code]`; while that is empty it switches the stored country on
this site instead, which changes the label but not the build-time EGP prices.

The language is no longer in that row: the phone's beige bar carries a
one-tap button naming the OTHER language in its own script ("English" /
"العربية"), with no popup and no flag. The desktop masthead pill and its
popup are unchanged.

## 2. Placeholder copy needing sign-off

Everything below is written in-house in Abu Auf's voice. It is plausible and
on-brand, and it is **not** the client's approved copy.

| Where | Status |
|---|---|
| **Legal pages** (privacy, terms, return policy) | Written in-house. **Must be replaced with the client's legal text — do not launch on these.** |
| FAQs (`build/pages/faqs.py`) | 9 Q&As. Delivery times and the 14-day return window are **assumptions**. The minimum order now reads 150 EGP, matching the live site and the cart constants |
| Blog & recipes (`build/pages/_posts.py`) | 6 posts; the live blog is client-rendered so its Arabic copy is not scrapable. The recipe cards on home/product are still in-house, but `recipe.html` is the client's own recipe — see §1 "Recipe page" |
| Home page reviews | 4 invented testimonials with invented names. **There is no real substitute** — see below |
| Account pages | Sample customer "محمد عادل", order numbers and wallet balances are illustrative |
| Product **specs block** (`SPECS_TAGLINE`/`SPECS_DESC`/`SPECS_POINTS` in `build/pages/product.py`, rendered by `specs_block`) | 2026-08-02: the spec strip is now **uniform on all 99 pages** — a tagline, a description and three leaf-marked sentences — at Ahmed's request for handoff consistency. It replaced the per-product icon/label tiles, which took their text from the client's benefit lines and so ranged from full sentences to single words (`مخبوزة`). Brand-level reassurance, no auditable SKU claim. The client's own benefit copy still shows in the الفوائد accordion. Needs sign-off |
| **الفوائد accordion** — `BENEFITS_UNIFORM` + **طريقة الحفظ** (`STORAGE`) in `build/pages/product.py` | 2026-08-02: every product shows the SAME two accordion sections with the SAME content — one fixed benefits list and one storage list — for identical density and layout (Ahmed's handoff requirement, restated after a first pass still varied). The client's own per-product `descHtmlAr` is deliberately NOT rendered here any more; it is still in `catalog.json` if per-product benefits are wanted later. In-house Arabic, needs sign-off |
| **Order line items + re-order** (`ORDERS` in `build/pages/_account.py`) | 2026-08-02: orders now carry catalogue products as line items so the detail drawer and the dashboard re-order can work. Still placeholder — there is no orders endpoint. Totals derive from the items so the list row and the drawer agree |
| **Points → wallet** (`initPoints` / `syncWalletBalance` in `scripts.js`) | 2026-08-02: the redeem button was dead; it now transfers the points' EGP value (`POINTS_EGP = 12`) into the wallet balance (`abuauf:pointsWallet`, added to `BASE_WALLET = 1200`, mirroring `WALLET_BALANCE`) and every wallet display updates. Demo only — points and wallet have no live endpoint (see §1) |
| **Free-delivery threshold** `FREE_SHIP = 500` (`scripts.js`) | 2026-08-02: the cart's "add X for free delivery" bar and the fee it waives. An in-house number — confirm the client's real free-shipping threshold (or remove) before launch |
| **Demo dead links** (`DEMO_DEAD_PAGES` in `scripts.js`) | 2026-08-02: for the client walkthrough of the shipping cycle, the chrome's links to the static informational pages (about, blog(s), branches, contact, policies, rewards, export, store-closed) resolve to `#` so the demo does not wander into unfinished pages. The shopping/checkout/account flow is untouched. **Empty the set to restore full navigation for launch.** |
| **All English strings** in the `EN` dictionary in `scripts.js` | Standard commerce terminology written in-house — `Offers & Discounts`, `Checkout`, `View cart`. Not the client's wording. **Product names are the one exception** — those are real catalogue data |
| **Gifts home section** (`GIFT_TITLE` / `GIFT_INTRO` in `build/pages/home.py`) | **2026-12-29: now one low banner selling the basket** (Ahmed), because the live gifts page sells only an empty basket in four sizes, bought along with an order. Title in-house, line by Ahmed; both need sign-off, as does the English. `site/gift-basket.webp` is our composite: the client's own empty basket with real catalogue products standing in it, not one photograph. The eleven gift products that are not on the live site were replaced by its four baskets. 1271 is out of stock on the live site and still sellable here. Open: the food line «جودة أبو عوف في كل قضمة» still shows on the basket pages. History: 2026-12-28: shop by occasion (Ahmed), a lead card plus four occasion tiles with real product photos. The tiles are display only by his request; the button is the only link. The benefit rows are gone. Occasion lines and their English are in-house, needs sign-off. History: 2026-08-06: the gifts banner was rewritten from a single tagline + a 2×2 grid of unrelated product-spread photos to a copy-led pitch — intro paragraph, three benefit rows (the client 3D spec icons — shield/leaf/delivery), occasion chips (`رمضان/الأعياد/…`). In-house Arabic, needs sign-off. (The old banner's unconfirmed `20٪` discount eyebrow was removed 2026-08-06 at Ahmed's request.) The hero image is `images/abuauf/site/gifts-isolated.webp`, a **real** Abu Auf gift set (nuts pack, creamy peanut butter jar, Premium Fresh Food pack, Mabrom dates tub, gold ribbon + gift tag, on a base of nuts/dried fruit/oats), a client-supplied **pre-cut transparent PNG** used as-is — no cropping, flood, or edge processing (earlier auto-cut passes were degrading an already-clean alpha). Its native 902px was outresolved by the desktop slot on retina (displays ~812 CSS px ≈ 1624 device px), so it is Lanczos-upscaled to 1650px wide and saved as WebP; content and alpha untouched. Made deliberately large on desktop — its grid track is the wider one (1.18fr vs 0.82fr). To swap in another cut-out, drop a transparent PNG/WebP at the same path — the markup keys off the filename only |

### Cart figures — now matching the live site

The build uses `DELIVERY_FEE = 30` and `MIN_ORDER = 150`, mirrored between
`build/pages/cart.py` and the drawer in `scripts.js` so the two surfaces can
never quote different numbers.

These were `10` / `100` until the live site was checked — it shows a **30 EGP
delivery fee** and a shortfall implying a **150 EGP minimum**, so both were
corrected across `cart.py`, `checkout.py`, `thank_you.py`,
`my_account_order.py` and `scripts.js`. Still worth confirming with the client,
since 150 is inferred from a 40 EGP cart showing 110 remaining rather than
stated anywhere.

The below-minimum state (disabled checkout + shortfall warning) is implemented
but not visible in the demo, since the seeded cart exceeds the minimum.

### Mobile masthead: live has a store icon we cannot replicate

At 390 the live masthead runs `cart · search · [logo] · store · hamburger`,
with the store and hamburger grouped in a white pill. Ours now matches except
for the **store/branches icon** — no such glyph exists anywhere in the project
(`ICON` carries account, search, location, menu, close, chevronDown, cart,
arrowRight, arrowLeft, phone) and the live site renders its icons inline, so
there was nothing to scrape. **Left out rather than invented.** The search
button is new: mobile previously had no way to search at all.

Live packs those controls at 36×36; ours stay 44×44 for WCAG 2.5.5, the
standing accessibility deviation.

### Other content gaps

- **`صحارة ديلايتس` promo section** (Figma `753:34833`) omitted pending assets.
- **Branch titles are English.** `ar_title` is blank for every branch in the
  client's CMS, so `branches.html` shows the English name with the Arabic
  address. Presented as-is rather than machine-translated.
- **HQ address differs** between the Figma footer and the live site. The build
  uses the Figma's. Worth confirming which is current.

---

## 3. Deliberate deviations from the Figma

### The conversion pass (Ahmed, 2026-12-22)

Seven changes meant to raise sales, built here first and handed to the
developers as a brief. The evidence for and against each, and the test plan, are
in that brief; this section records what the prototype does and why.

| Change | Now | Replaces |
|---|---|---|
| Phone navigation | five tabs on the bottom edge, the cart raised in the middle; المنتجات and المزيد open panels above it | hamburger drawer, masthead cart |
| Phone cart | bottom sheet, up to 88dvh; Back, drag, X or a tap outside close it | side drawer |
| Cart contents (all widths) | 77–81px lines, one rule, compact suggestion cards, total + one button | 128px lines, free-delivery bar, promo field, "مواصلة التسوق", delivery note |
| Bundle | two flavours per row at every width, slots as the progress bar, a bar that is always up on phones | one card per row, progress bar, CTA at the foot |
| Buy bar | floating, contained, from the bottom at `lg` | full-width bar under the sticky nav |
| Flight | first add only | every `+` |
| Card payment | fields open inside checkout; a decline offers cash at once | `payment.html` |

**Tab icons are Hugeicons Pro, rounded** (Ahmed, same day): `home-03`,
`dashboard-square-01`, `shopping-bag-03`, `user`, stroke at rest and solid when
current, exported from his Figma file `3L07ZPPtu2qPZI5j6v9d71`. The login button
sits at the foot of the account panel, above the bar.

**The promo field left the cart drawer and sheet** (Ahmed, same day). It stays
on the cart page and at checkout, behind its chip. A code applied there still counts
in the drawer's total, and the line under the total says how much it saved.

**The free-delivery bar left the drawer but not the cart page.** The threshold
itself still works. Nobody has published a test of removing one, so it should be
measured on order value, not assumed.

**"Phones" is below 768px (`md`)**, where this build already switches header.
Tablets keep the side drawer and the category row.

**The card answers are simulated.** `askBank()` in scripts.js stands in for the
gateway and answers from the card number, using the gateways' published test
numbers: `4000 0000 0000 9995` not enough balance, `4000 0000 0000 0002`
declined, any other valid number pays. Separate states for a gift order and for a
bank that does not answer were built and removed (Ahmed, 2026-12-22), so what the
shopper sees when the gateway times out is **undecided**. **Before launch** the four fields must become the gateway's hosted fields,
and the server must close the card attempt before it creates the cash order —
otherwise a late approval charges someone who is also paying cash. Orders placed
this way carry `afterDecline: true` in `abuauf:lastOrder` so they can be followed
to delivery.

### One-page checkout (Ahmed, 2026-12-06; the card moved in on 2026-12-22)

Checkout was two pages (details → `payment.html` to choose a method), then one
page plus a card page. Since 2026-12-22 it is one page whatever the method.

| Area | Now |
|---|---|
| Customer details | **three** fields: الاسم بالكامل beside رقم الهاتف, البريد under them (was first + last name, email, phone) |
| Delivery time / method | side by side at `xl` with a vertical rule between them (at `lg` each half is ~270px and the slot, fee line and gift reason wrap, so they stay stacked until 1280). The link sits **beside the chosen line it changes**, not beside the title; where the line and link do not fit on one row (phones, with a scheduled slot) the link wraps below rather than breaking the line. Each shows **only its chosen card**, as a **plain read-only line** under the title (no radio dot, no border, no plate, no padding; a #EDEFEB tile was tried and dropped), اليوم / توصيل by default. It **never expands**. The link says and does what the live checkout's does (abuauf.egp.cloudhosta.com/checkout, checked 2026-12-06): **"حدد اليوم والوقت"** opens the date/time picker, **"اختر الفرع"** the branch picker, and the pick replaces the tile only on the picker's confirm. Once a pick stands, **the same link changes** to the way back, "التوصيل خلال 60 دقيقة" / "التوصيل للعنوان" (our addition: the live site has a second radio for that, which this layout no longer shows; a separate "إلغاء" link was tried and dropped). Changing the slot or branch itself is a tap on the line, which reopens its picker. For a gift order, "اختر الفرع" gives way to "الاستلام غير متاح لطلبات الهدايا" |
| Picker cards (موعد، فرع) | committed **on the picker's confirm**, not on the click. A dismissed picker leaves the previous answer standing |
| Address | hidden and disabled while pickup is chosen; signed-in saved addresses sit side by side as many as fit (`auto-fill, minmax(220px,1fr)`: two in the desktop column, one per row on phones), wrapping, **never a sideways scroll**, with "إضافة عنوان جديد" as a full-width dashed bar below them |
| Payment method | on this page: card, COD, Etisalat Cash. COD is blocked **live** by the gift switch and hands the selection to card |
| CTA | "تأكيد الطلب" places the order (COD, Etisalat, or a wallet that covers the whole bill, which hides the methods). "ادفع EGP …" for a card. No step breadcrumb (removed, Ahmed 2026-12-07) |
| Promo code | **a chip** on checkout and the cart page (Ahmed 2026-12-09, to a Shopify-style "Add discount" reference, replacing the always-open field of 2026-12-06); not in the cart drawer (2026-12-22). "أضف كود خصم" with the seal glyph, outlined pill, **36px** tall (13px label, 16px glyph; shrunk from 44px on request — above the 24px floor, below the 44px goal, §7). Pressing it swaps in the field (focused); Escape, or focus leaving it with nothing typed and no message, folds it back. A typed code or an "invalid" message keeps it open. The input's label is `sr-only` "كود الخصم" |
| Gift | compact card **in the summary** on desktop |
| Phones | summary folds to its header (title, item count, total); the wallet card is its own block above the payment section's title (Ahmed, 2026-12-29), and when it covers the whole bill it says so itself ("تم خصم كامل المبلغ") and the payment section is not shown; the other extras (gift, note, promo) and the payment summary sit at the foot of the form, above the CTA |

**How the phone layout works without duplicating controls.** The summary
`<aside>` is `display: contents` below `lg`, so its three parts (item list,
extras, totals) become items of the page grid and `order-*` places them around
the form. Each control exists once — there is no second gift switch to keep in
step. The wallet is the one exception to `order-*`: its place is inside another
grid item, so `initWalletPlace()` moves the single node at the `lg` breakpoint.
The whole grid is the `<form>`, so the gift and promo fields in the
summary belong to the order.

**Extras order:** gift, note, then wallet and promo — whatever changes the
price sits directly above the price. Ahmed's message listed gift / note / promo
for phones; this keeps that order and adds the wallet beside the promo.
The **cart page summary** follows the same order (Ahmed, 2026-12-09): note,
wallet, promo, then the totals. It has no gift switch, so that slot is simply
absent.

**The sticky summary can be taller than the window** (gift fields open on a
768px screen). Its `top` is set negative by exactly the overflow, so it scrolls
until its total is on screen and then holds.

**Placing an order** clears the basket, the applied code, the wallet
application, the gift flag and the note, and stores the order under
`abuauf:lastOrder`. It does **not** debit the wallet balance (there is no
wallet endpoint, §1), and `thank-you.html` still prints its static order.

### Card details are collected in checkout — with guards (Ahmed, 2026-12-06 → 12-22)

The build collected no card details on purpose until Ahmed asked for a card
form. It had its own page (`payment.html`, with a locked pending order) for two
weeks; the fields now open under بطاقة ائتمان on checkout, so there is no
hand-off to lock and `abuauf:pendingOrder` is gone. Number (Luhn, brand
detection), expiry (future), CVC, name. **None of the inputs has a `name`,
nothing is written to storage, and submit always prevents the default** — a
failure cannot put a card number in a URL. **Before launch these four fields must
become the payment gateway's hosted fields (iframe)**; inputs on our own page are
a demo only.

`amountMoved()` replaces the lock: at the moment of paying (by card, or in cash
after a decline) the basket is read again, and if its total is not the figure on
the button, nothing is placed and the shopper is told to look again.

### Delivery location: a header dropdown, opened by itself on a first visit (Ahmed, 2026-12-06)

abuauf.com shows a popup on a first visit asking for the delivery city and
area ("أختار منطقة التوصيل" → المدينة / المنطقة → "أختار المنطقة"). We carry
the same three things, placed as the Exception Orderbase build does it: a
**dropdown anchored under the header's location trigger** (xl+, where that
trigger shows), and the existing location sheet everywhere else.

| | |
|---|---|
| Data | the live picker's own list, all 27 governorates and their areas, read off it on 2026-12-06 (`LOC_TREE` in scripts.js). Nothing invented. Re-read it if the client adds areas. |
| Store | `abuauf:location` = `{city, area}`. The header label ("التوصيل إلى القاهرة - الشروق", the live wording and order), the phone bar and the product page's delivery promise all paint from it. |
| First visit | no key → after 600 ms the dropdown opens over the dimmed page (only the masthead row stays lit; the category nav is darkened to match), or the sheet below xl. Any exit (pick, ×, Escape, click outside) ends it; without a pick the default **القاهرة - الشروق** is stored, so it shows once. Never on checkout or the card page. |
| Default | القاهرة - الشروق, the label the header already carried. In-house choice. |
| Not copied | the live site appears to re-scope the catalogue to the area; this build has one catalogue, so the area changes only the wording. |

The trigger was 13px; it is 14/20 now (Ahmed's 4px rule), the one size change.

### Product page: the delivery promise sits under the CTA (Ahmed, 2026-12-06)

Moved from below the specs to directly under اشتري الان, as on the live
product page, in the live page's shape (grey box, area from the location
store, "تغيير المنطقة").

**Delivery is 60 minutes site-wide (Ahmed, 2026-12-07).** The live product
page says "التوصيل في خلال ساعتين"; Ahmed chose **60 minutes everywhere**, so
the product promise ("التوصيل خلال 60 دقيقة في <area>، <city>"), the product
FAQ, the FAQ page, the return policy, the cart drawer and checkout's default
delivery time all say 60 minutes. A **deviation from the live copy**, on
request — confirm with the client that they can honour it before launch.

### Search is an open field in the full masthead (Ahmed, 2026-12-06 → 12-07)

At lg+, the unscrolled masthead carries a **real search input** (up to 560px,
white pill, placeholder "ابحث عن قهوة، مكسرات، تمور…"). The shopper types
in place and the results drop down under the field: the same search panel in
"anchored" mode (`.is-anchored`, no backdrop, no scroll lock, its own field row
hidden), so matching, scope chips, arrow keys, Enter, recent searches and the
idle best sellers are the one implementation. Escape clears, then closes;
clicking outside, Tab or scrolling the field away closes it. The first try
(12-06) was a field-shaped button that opened the dialog — rejected: "it should
be an open field". The round icon is hidden there and returns in the parked
pill once the header scrolls away, where it opens the dialog as before; below
lg it is the icon as before. The live site has only the icon — a deliberate
deviation.

### No confirmation toasts; errors still pop (Ahmed, 2026-12-08)

Asked to remove the toasts entirely. Every confirmation ("تمت الإضافة إلى
السلة", saved, applied, signed in…) is gone — `toast()` returns early for any
kind but `error`. The error toasts stay on purpose: a wrong OTP, an empty
basket or a below-minimum order at checkout, an invalid mobile number are said
nowhere else, so removing them would make those actions fail silently. One
line in `toast()` drops them too if that is still wanted.

### Delivery block: two states, one column (Ahmed's Figma, 2026-12-08)

**Changed 2026-12-29 (Ahmed):** every section's link sits right beside its title
(16px gap), at every width, no longer at the end of the row or beside the line.
The time icon is a clock (`clock-01`) for the 60-minute promise and a calendar
(`calendar-03`) once a slot is booked. The wallet switch, when on, shows the
amount it took off the bill ("تم خصم EGP 322.50").

Built to Ahmed's edited frames 5419:24608 (delivering) and 5417:24612 (picking
up). The time and method sections no longer sit side by side at xl; the block
is one column with 32px between sections. Each section's link moves to the end
of its title row, and the chosen option is one line — icon, title, a 4px
#5F5F5F dot, detail — all 16/22 (detail Medium #5F5F5F).

Delivering shows only time and address: "توصيل" is the default and gets no
section, and "اختر الفرع" sits on the address title row. Picking up swaps the
address for طريقة التوصيل ("الاستلام من الفرع • <branch>", link "التوصيل
للعنوان"). A gift order replaces the address-row link with the reason pickup is
unavailable, as before.

Two notes on following the frames exactly:
- Frame A draws the time line in a 44px row (section 82px tall); frame B draws
  the same section 62px tall. One section cannot be both; the build uses
  frame B's 62 in both states.
- The frames' 26px (title) and 22px (option line) line heights are off the
  4px grid in Ahmed's global rules. The design file wins; flagged once here.

Open: a scheduled slot reads "اختر موعداً • اليوم · 10:00 ص - 12:00 م" — the
card's old heading, which is an instruction rather than a statement. Not in
the frames; left until a wording is chosen.

### Gift terms open with the switch (Ahmed, 2026-12-08)

The three gift terms (no prices on the invoice, delivered to the address, no
cash on delivery) were always visible under the "إرسال الطلب كهدية" switch,
on the reasoning that you should read the consequences before turning it on.
Ahmed asked for them to appear only once it is ticked: they now lead the
collapsing panel, above the recipient fields. The no-cash-on-delivery rule is
still enforced at the payment step either way.

### One dropdown site-wide, with type-to-filter (Ahmed, 2026-12-08)

"Unify that drop down style site wide": every select now opens the sort
control's list — white, hairline border, rounded-2xl, a check on the chosen
row, the wash on the row under the pointer — via `initDropdowns()`. Place
lists (governorate, city, area, district) and the dial code filter from a
**search box at the top of the list**. Typing into the field itself was tried
the same day and reverted at Ahmed's request; it is switched off, not deleted
(`const combo = false` in `enhanceSelect()`). Matching is the
search's (folded Arabic, prefix first): "اسكندري" finds "الاسكندريه", "معادي"
gives المعادي / المعادي الجديده / زهراء المعادي.

**Below `md` (768px) a filterable list opens as a bottom sheet** (Ahmed,
2026-12-08): the field's label as its title, a close button, the search box,
then the rows (44px tall), over a dimmed page; the dimmed area or the close
button dismisses it. It sits on `visualViewport` so a software keyboard pushes
it up rather than covering it (not tested on a handset). Lists without a
search box, and every list at `md` and up, still float under their field.
A governorate (or city) pick in a sheet **swaps the sheet to its area list**
(`data-dd-next` names the dependent select): the store picker and the
delivery-location form. A list with one area or none just closes.
**The empty "اختر" option is never a row** in any list. It still paints the
closed field while nothing is chosen, and `required` still rejects it.

**This reverses two earlier calls**, on purpose:

- **Phones no longer get the OS picker.** The sort control and every select
  used to hand phones the native wheel/sheet ("the OS picker beats a popover on
  a phone"). Typing to filter needs our own list at every width, and a mixed
  site was the thing being unified. The search box is not auto-focused on a
  touch screen, so opening a list does not throw the keyboard up.
  **Not tested on a real handset** — this sandbox has no software keyboard.
- **The dial-code picker is no longer native.** It was native so the closed
  state *was* the value. That contract is kept a different way: the native
  select still holds the value and the trigger only paints it, repainted on
  every change path, including programmatic `.value =`.

### Every phone field has a dial-code picker (Ahmed, 2026-12-08)

"Include country code in every field that has a phone number." Checkout,
gift recipient, contact, profile, login and register now use the same
`phone_field()` with the picker, Egypt first; before, four of them were a
bare input and two had a fixed `+20` chip. Read as "a picker", not "a +20
label" — if a fixed chip was meant, `country_select=False` restores it per
field. The order's contact phone is saved as "+20 10…".

### Content width narrows on laptops (Ahmed, 2026-12-08)

On a MacBook Air 13.6" (1470px window) the page ran 16px from the screen edge:
the `max-w-[1536px]` cap does not bind below 1536, so there was nothing but
`px-4`. Measured on abuauf.com: its content blocks are Tailwind `.container`,
which caps at **1280px** between 1280 and 1535, leaving ~95px each side at 1470.

One rule at the foot of `styles.css`, from `xl` up:
`max-width: clamp(1312px, 100vw - 384px, 1536px)` on every `max-w-[1536px]`
(1312 = live's 1280 column + our `px-4`). Content edge → screen edge:
16 @1280, 95 @1470, 128 @1536, 208 @1920 (unchanged), 208 + growing beyond.
Two differences from live, both deliberate:

- **No cliff at 1536.** Live's step drops back to a flush edge at exactly
  1536px; ours widens continuously, so a 1536–1700 laptop is not cramped.
- **The header follows the content.** Live's header bands alone stay at 1536,
  so its logo sits outside the content column on a laptop; ours share the
  class and stay aligned.

Blocks that go full-bleed on purpose (`md:max-w-none`) are excluded.

### Favicon is the client's own (Ahmed, 2026-12-06)

`favicon.ico` (site root) and `images/abuauf/brand/favicon.png` are the exact
files abuauf.com serves: the flat green leaf, 64×64. The glossy 3D
`spec-leaf.png` is no longer the tab icon.

### Off-grid line heights in the type tokens

Ahmed's standing rule is every line height on the 4px grid. The project's
Tailwind tokens predate it: `text-base` renders 16/22, `text-lg` 18/26 and the
page title 32/42, on every page. Font sizes are all on the grid. Not changed in
this pass (it would move every page); raised here once for a decision.


### Mega-menu redesign — rail + live preview (Ahmed, 2026-08-03)

Ahmed reported the products mega-panel forced him to "travel with the mouse to
the left to choose from the products." Two causes, both structural:

1. **Distance.** The old layout was three columns (RTL: categories →
   sub-categories → a best-seller rail). Reaching a sub-category or product
   meant dragging the pointer across almost the full panel width.
2. **Diagonal re-trigger.** Categories switched on `mouseenter`, so any vertical
   drift on that journey crossed a *sibling* row and swapped the whole panel out
   from under the cursor.

**New shape — a rail + a preview stage.** The rail (RTL start / right) is one
**link per category**, each carrying its own **photo thumbnail** (Ahmed asked
for the category photos to stay, restyled — they now live in the filters
themselves). Hovering or focusing a row opens that category's preview in the
stage to its left, **in place**; clicking the row shops the whole category in
one hit, so the commonest goal needs no reach at all. The stage puts the
**sub-category tiles nearest the rail** (shortest move) and a **branded photo
hero** — the category image at full size with a `تسوّق الكل` CTA over a
deep-green scrim — on the far side. Categories with no sub-categories (offers,
drinks, spices, gifts) get a single wide hero instead of an empty tile grid.

**The actual fix is hover-intent** (`initMegaMenu`). A category switch is delayed
~110ms, and every fresh `mouseenter` cancels the pending one, so only the row the
pointer **settles** on — the last entered before it dives into the stage — wins;
rows merely brushed in transit never fire. The pending switch is deliberately
**not** cancelled when the pointer leaves a row *toward the stage* (a fast dive
would otherwise drop the very category being aimed at) — only when it leaves the
whole panel. Verified with a synthetic rapid-cross test: brushing rows 2→3→4 at
40ms intervals kept the panel on row 1, and it switched to 4 only once the
pointer settled. Keyboard focus activates immediately; ↑/↓ move between rail
rows; Esc closes; all motion is gated on `prefers-reduced-motion`.

**Selected ≠ hover is preserved** (hard rule 8, reported four times on this very
column). Selection is carried by the leading brand bar, ink, and a leaf-green
**ring on the thumbnail** — persistent, structural marks; hover is only a faint
transient wash. A row that is both shows both; a row that is merely selected
never looks stuck under a pointer that has left.

**Sub-tiles** are a two-up grid of quiet beige targets (≥52px). The `جميع X`
tile spans both columns (it is the primary action and holds the longest string).
Long names **wrap** rather than truncate — two lines fit inside the tile — so
`مكسرات محمصة ومملحة` stays whole at the tightest supported width. The hero track
narrows 300→260 at `lg` to keep the tiles breathing where the container is
tightest; below `lg` the panel is hidden and phones keep the drawer, untouched.

**What was dropped:** the four-item `الاكثر مبيعا` rail (see §2). It was the same
four products under every category, incoherent in a per-category preview.

**Image assignments** (all 8 categories now have one; `MAIN_MENU` in
`scripts.js`):

- Offers → `image-48.png` (a product spread). It is portrait with transparent
  margins, so a centred square crop read as blank; `.mega-cat__thumb img` uses
  `object-position: center 78%` to crop to its products. Square photos ignore
  this, so it is a safe global rule, not a special case.
- Nuts/coffee/dates/healthy/spices → their own webp shots; gifts → the gift-box
  photo (moved off offers, where it belongs).
- **المشروبات (drinks) reuses the coffee photo** — no dedicated hot-drinks image
  exists, and it is a warm beverage either way. A distinct photo would stop the
  rail showing two coffee thumbnails. Same absence-over-invention rule as the
  branch phones; flagged for the client.
- **Perf:** three category images are heavy PNGs (`image-48` 749KB,
  `Healthy_Snaks2` 755KB, `gifts` 650KB). They load lazily on first panel open,
  but resized thumbnails would cut ~2MB off that first open. Worth a pass.

Lives in `megaPanelHTML()` + `initMegaMenu()` (`scripts.js`) and the `.mega-*`
block in `styles.css`.

### A card for a multi-size product routes to the choice, it does not add (Ahmed, 2026-09-10)

10 of the 99 catalogue products are sold in more than one weight, and the
siblings are separate SKUs at genuinely different prices — the medium Brazilian
coffee is 50 / 100 / 200 / 400 جم at **74 / 99 / 275 / 500 EGP**. A card shows
one of those SKUs. Its old `اضف الى السلة` therefore committed the shopper to
whichever weight the card happened to render, at a price the other weights do
not share, without ever asking.

Those cards now carry **`اختر الحجم`**, a link to the product page where the
size chips live. Same box, same classes, same 44px height as the button it
replaces — a card must not change height when one becomes the other in a rail.
`size_count()` in `catalog.py` is the single answer to "is this sold in several
sizes", and `product_card()` emits `data-sizes="N"` only when N ≥ 2.

**The guard is a rule about the DOM, not a list of ids.** In `scripts.js` the
add path bails when a `[data-product]` host declares `data-sizes` **and**
contains no `[data-size-chips]`, sending the shopper to the product page
instead. That phrasing is what makes the product page still work: it declares
its sizes too, but its chips resolve the choice (they repoint `data-id` and
`data-price` at the chosen SKU), so adding there is correct — verified:
choosing 200 جم on `product-8560` and buying puts SKU **6348 at 220** in the
cart, not the rendered 8560 at 82.5. Every surface funnels through that one
handler, so the rule holds on the home rails, the listing grid, the favourites
page, the cart page and the drawer without each having to remember it.

Three surfaces are built at runtime rather than by the build, and each carries
the same rule: the recently-viewed rail (the size count rides along in
`productFrom`, so entries stored before this existed simply behave as they
did), the cart drawer's upsell rail (`كرانبيري` is 25 جم / 100 جم at 30 / 121,
so its chip is an arrow link now, not a plus), and the product page's
"قد يعجبك أيضاً" bundle — where multi-size companions are **left out of the
list** rather than shown, because a bundle row is a checkbox and a price and
there is no single price to put on one.

**Not done, and worth a decision:** the card still shows the rendered SKU's
price (`EGP 82.5`) rather than a from-price (`يبدأ من EGP 69`). The min is real
data — it is that SKU's own price — so it can be shown honestly; it was left
out because it changes the card's price treatment, which is a design call
rather than a correctness one.

### The utility bar carries a flash-sale clock, not payment marks (Ahmed, 2026-09-10)

The Visa and Mastercard chips that sat mid-bar are gone; a 3D bolt, `عرض خاطف`
and a live `HH : MM : SS` clock stand in their place. **The payment marks are
not lost** — the same `paymentMarks()` row still runs in the footer and in the
checkout summary, which is where a shopper looks for accepted methods. The top
bar is urgency now, reassurance later.

Three layout consequences, all measured in the browser rather than eyeballed —
the bar is a **33px band with no room to wrap**, so anything that grows in it
pushes a neighbour onto a second, clipped line:

1. **The support links moved from `xl:` to `2xl:`** (`قصتنا`, `المكافآت`, …).
   The clock is 3–4× the width of the two payment chips, and at 1280 the links
   had nowhere to go. Worth knowing: **at 1280 that nav was already wrapping to
   two lines before this change** (measured: 36px tall inside a 33px bar, its
   tail clipped) — the strip made an existing squeeze visible rather than
   creating it. From 1536 up, where the links return, they now sit on one line
   with room to spare. Their internal gap is `gap-4`, and the bar's own group
   gap is `gap-4`; both were `gap-6`. The row is `justify-between`, so at
   widths with slack the groups still spread out and nothing looks tighter.
2. **The promo sentence was shortened** to `خصم 10% بكود DISCOUNT10` (from
   `خصم 10% لما تستخدم برومو كود DISCOUNT10`) — Ahmed's call, to take the
   crowding out rather than trade one element off against another. Same code,
   same offer, ~155px narrower. Both mastheads use the shortened form so the
   two never diverge, and the old string stays in the `EN` dictionary because
   `translateDocument()` keys off exact strings.
3. **The unit labels collapse to `sr-only` above 1536**, leaving
   `12 : 39 : 25`. English is the binding case: its support-link labels run
   longer than the Arabic, and a labelled clock put that nav onto a second line
   again. `sr-only`, never `hidden` — the words stay in the accessibility tree,
   so what a screen reader hears does not shrink with the viewport.

The clock itself: one `setInterval` for the page, started once, **re-querying
the strip every tick** rather than holding a node — so it survives
`repaintForLang()` replacing the whole header with nothing to re-bind. Every
tick recomputes from the deadline instead of decrementing, because
`setInterval` is throttled to roughly once a minute in a backgrounded tab; a
decrementing clock comes back minutes behind, this one comes back correct.
`role="timer"` with **no** `aria-live`: a live region here would announce a new
time every second and make the page unusable with a screen reader.

**On mobile both messages share one 29px band** (Ahmed: "both are
mandatory"). Measured at 320: the clock with its unit words visible needs
343px of a 296px line, and there is no phone width where the words, the clock
and the promo code all fit. So the mobile strip keeps the bolt and the clock —
`12 : 22 : 53` — and carries `عرض خاطف` as `sr-only`: the icon does the work
the words were doing, and a screen reader still hears them. The row is
`flex-wrap` as a safety net rather than a layout: Arabic sits on one line at
320–414, English wraps to two at 320 only (the band grows to 47px, nothing
overflows).

**The 3D bolt is the client's own render** (Ahmed supplied it 2026-09-10; the
in-house SVG stand-in it replaced has been deleted). The master is
`build/art/sources/flash-sale-3d.png` — 1254×1254 RGBA, deliberately **outside**
`static-export/`, because everything under that directory is published and 752KB
is not a thing to ship for a glyph that paints at 22px. What ships is
`images/abuauf/icons/flash-sale-3d.png`, 243×256 and 35KB, produced by
`python3 build/art/prepare_icon.py build/art/sources/flash-sale-3d.png
static-export/images/abuauf/icons/flash-sale-3d.png`. That step trims to the
artwork's own alpha bounds and downscales; it would also cut a white studio
background (reusing `isolate_products.py`'s border-connected fill) but skips it
here, since this file arrived with real transparency. Re-run it, don't hand-edit
the shipped PNG.

The digits are `.latin` + `tabular-nums` so the row cannot jitter as they tick,
and the label ink is `#6B6255` (`onBeigeMuted`) — the token that clears 4.5:1 on
this beige, which `neutral.secondary` does not.

### Google sign-up completes the whole profile, not just the mobile (Ahmed, 2026-10-07)

`complete-mobile.html` (heading now أكمل بياناتك) collects the same personal
info as `my-account-profile.html`: first/last name **prefilled from Google but
editable**, the email read-only with a مؤكد pill, the mobile, date of birth
and gender. The DOB, gender and read-only-email blocks moved into
`components.py` (`dob_field` / `gender_field` / `email_readonly`) so the two
forms are one markup. Names are required; DOB and gender optional, and a
half-chosen date is dropped rather than stored.

Google returns ONE display name; we split it at the first space (first word =
first name). Wrong for some compound names — that is why the fields stay
editable. Still open: the profile page itself shows the baked demo
`CUSTOMER`, not the signed-in user, so what this step saves is not yet
reflected there.

### Register asks where to send the code — WhatsApp or email (Ahmed, 2026-10-07)

Not in the Figma. `register.html` now carries a two-option `radio_card` group
under the email field — **واتساب** (to the mobile, default) or **البريد
الالكتروني** — and the choice rides on the pending auth record as `channel`.
`verify.html` repaints its heading, lead line and destination from it; login
has no channel and keeps the original mobile wording.

**Reframed as the sign-up method (Ahmed, 2026-10-18).** The group now sits
directly under the name fields, is labelled **التسجيل باستخدام** ("sign up
with"), and its cards read **رقم الموبايل** (code on WhatsApp) / **البريد
الالكتروني** (code by email). The mobile is
**always** required, whichever method is chosen — the account is keyed on it.
The choice only decides the email: it carries the red star and `required`
for an email sign-up and is optional for a mobile one. The email field
carries `data-required-when="email"`; `syncRequired()` in `scripts.js` flips
`required` and the star (`data-required-star`) together, so the star cannot
promise a rule the form does not enforce. With JS off the form degrades to
the default (email optional).

Open questions for the client / backend:

- **Choosing email leaves the mobile unproven.** The account model is keyed on
  the mobile (orders track against it, the courier calls it), yet an email
  sign-up never proves that number. The demo marks the email verified and the
  mobile simply unverified; the real backend needs a rule — prompt for the
  mobile later, or require it at first checkout.
- **WhatsApp delivery needs a WhatsApp Business sender** on the backend. There
  is no SMS fallback offered in the UI; if WhatsApp delivery fails the shopper
  has only "resend".
- Login is still mobile-only with no channel choice — ask whether it should
  offer the same option.

### Checkout asks a signed-in shopper to PICK an address, not retype one (Ahmed, 2026-09-13)

The Figma's checkout has one delivery-address block: a blank form, always
present, for everyone. That is right for a guest and wrong for an account that
already has addresses on file — it asks a returning shopper to retype something
the site already knows, in a nine-field form, at the step most likely to be
abandoned.

So the fieldset now has two modes, and which one shows is decided by whether
there is anything to choose from:

| State | What renders |
|---|---|
| Signed out | the blank form, exactly as before |
| Signed in, **no** saved addresses | the blank form, exactly as before |
| Signed in, 1+ saved addresses | radio cards for each, a dashed "إضافة عنوان جديد" control, **and no form** until that control is pressed |

Three things worth keeping if this is ever touched again:

- **The addresses come from the account page's own store** (`abuauf:addresses`,
  via `addrAll()`), not a copy baked into the page. One added on
  `my-account-addresses.html` is selectable here on the next visit and one
  deleted there stops being offered. A build-time copy would be a second source
  of truth that goes stale on the first edit.
- **The block ships `hidden` and JS reveals it.** Same reasoning as
  `[data-reveal]`: if JS fails the page must degrade to the plain form that has
  always worked, never to an empty chooser with no way to enter an address.
- **The dashed border is doing work.** A dashed outline reads as an unfilled
  slot, which is what "not one of these" means, and keeps the control visibly a
  different *kind* of thing from the solid cards above it rather than a fifth
  address. Opening it deselects the saved cards — two visible answers to one
  question is worse than none — and a `اختر من عناويني` link goes back.

~~**Still true:** the checkout CTA does not validate this form.~~ **Resolved
2026-12-06** — the CTA now places the order, so it validates first (see "One-page
checkout" below). The saved addresses are also a **horizontal** row now, with
"add new" as its last tile.

### Search field focus: a single darkened divider, not the offset ring

Ahmed asked (2026-08-02) to drop the "double border" the search field showed on
focus. The cause: `.search-row:focus-within` painted the global focus treatment
— a `2px solid #163300` outline at `outline-offset: 2px` **plus** a white halo
`box-shadow` — around a row that already carries its own `border-b` divider, so
focus stacked a second, floating border outside the first.

The row is now given a lighter single cue instead: `.search-row:focus-within`
just darkens its existing bottom divider to the brand ink (`#163300`). No ring,
no halo, no offset, no layout shift. This is a **deliberate, scoped** softening
of the site's focus-visible standard (documented in `styles.css` under
"Focus"), justified by the search being a self-contained modal whose **close
button keeps the full global ring** — so a keyboard user is never left with no
focus indicator in that context. The newsletter field, which shares the same
pattern, was **left on the full ring** (it lives in the footer, not a modal).
If the single-divider cue is judged too subtle, the fallback is to restore the
ring for `.search-row` — the rule is a two-line change.

### Search is a full-height sheet on phones, and a real combobox (Ahmed, 2026-09-17)

Ahmed asked for the search experience to be taken further, having decided the
search *backend* (Meilisearch was the specific candidate) is the developers'
problem, not ours. A search results page was explicitly **out** of scope — so
everything below happens inside the modal, and the modal now has to carry the
whole feature on its own.

**The shape.** Below `lg` the modal was a `.modal-shell` — a small centred card
— at every width. That is the same objection Ahmed raised against the locale
picker on 2026-07-22, unfixed here: a desktop popup shape on a phone. It is
**not** a `.bottom-sheet` either, though, which is the interesting part. Search
is keyboard-first, and a software keyboard covers the bottom half of the
viewport; on iOS the visual viewport does not resize, so nothing in CSS can
recover a bottom-anchored field from behind it. The sheet therefore fills the
screen with the **field pinned at the top** and the results scrolling under it.
It keeps `.modal-shell`'s own open/close, backdrop and Escape machinery — only
the box moves — so there is still one overlay system, not two.

Measured, all three states (idle / results / empty), 320–1440: 0 contrast
failures, 0 undersized targets, no horizontal scroll. The box is the full
viewport below `xl` and the unchanged 640px card at and above it.

**Second pass, same day, three things Ahmed reported.**

*The breakpoint was too far out.* The sheet became a dialog at `xl` (1280px),
the threshold the locale and address sheets use, and he had to widen the
browser on a laptop a long way before the desktop popup appeared. He is right:
a maximised laptop window often does not clear 1280, so the full-width sheet
was showing on screens that are plainly desktop. Search now switches at **`lg`
(1024px)**. This is a **deliberate, scoped deviation** from the site's
one-breakpoint sheet rule, and scoped on purpose — search is the widest of
these panels and the only one that wants the room, so moving the shared
breakpoint to suit it would drag the small pickers along too. If the pickers
are later judged to have the same problem, move them individually.

*It should not reach the full height of the screen.* It was `height: 100%` with
square corners, which reads as a new **page** rather than a panel over the one
you were on. It is capped at **`86dvh`** now (with a `vh` fallback line first,
for anything that does not know `dvh`), keeps its top anchor so the field still
sits above the software keyboard — that constraint has not gone away — and has
rounded bottom corners. It also sizes to its **content** up to that cap, so the
idle panel is a short sheet (≈400px at 390×844) and only a long result list
reaches the limit.

*Previous searches before you type anything.* The idle panel had a recent-
searches block that a fresh browser never saw, because there was nothing in it
yet. `SEARCH_RECENT_SEED` now fills it on a first-ever visit, on the same
contract as `CART_SEED` and `FAVS_SEED`: absent key = seed, empty array = a
shopper who pressed مسح, and once they search anything it is never consulted
again.

**That seed is invented data** — nobody made those searches, and there is no
search analytics behind this site. It is demo state for the developers and it
is filed under `عمليات بحث سابقة`, **not** `الأكثر بحثاً`: the second is a
claim about what customers actually search for, which we cannot make. That is
the same line the suggestion chips already walk. Every term is counted off the
real catalogue and returns between 2 and 10 products, and none of them
duplicates a suggestion chip — the original chips were phrases like
`قهوة تركي` that matched nothing, so every one was a guaranteed dead end.

**Two bugs this pass, one of them mine.** `recentSearchClear()` used
`removeItem`, which is indistinguishable from a first-ever visit — so with the
seed in place مسح would have refilled the list instead of emptying it. It
writes `"[]"` now. And the dimmed area *around* a centred modal belongs to the
`.modal-shell` (inset:0, z-100), not to the backdrop underneath it at z-90, so
a click there never reached the backdrop handler and tapping beside any modal
did nothing. Pre-existing and true of every `.modal-shell`, fixed site-wide
rather than for search — it only became urgent because the capped sheet now
shows a strip of darkened page, which is an invitation to tap it.

**Third pass: it rises from the bottom, and it opens on a recommendation.**

*The anchor: top, then bottom, then top again — and the third one is settled by
a handset.* Ahmed asked why these sheets came from above. The top anchor was a
deliberate trade: search is keyboard-first, and a short bottom sheet puts its
own input behind the software keyboard, which on iOS nothing in CSS recovers
because the visual viewport does not resize.

It was flipped to the bottom at a **fixed** `86dvh`, on the reasoning that a
top edge at 14dvh would hold the field clear of a keyboard covering about the
bottom half. The geometry checked out here — field at y=110 of 568, y=148 of
844. **Ahmed then opened it on a real phone and the keyboard covered it
anyway**, and it is back to the top.

Worth recording why the arithmetic was not enough, because it is the reusable
part: it assumed the sheet stays where it is painted. A bottom-anchored fixed
element does not — the keyboard does not resize the layout viewport it is
anchored to, so the whole sheet ends up behind it, and measuring its resting
position in a browser with no software keyboard can never show that. **This
sandbox cannot test a software keyboard at all**, so any future change to this
anchor needs a device, not a measurement. It has now cost two rounds.

The sheet hangs from the top, capped at `86dvh`, rounded BOTTOM corners, and
sizes to its content up to that cap — which is safe on this anchor in a way it
was not on the other, because a short panel cannot move a field pinned to the
top edge. The grab mark sits at the **bottom**, this sheet's free edge.

*The idle panel opens on the best sellers.* Ahmed asked for the initial state
to carry the recommendation rows the no-results state already had. There is now
one `bestSellersHTML()` used by both, rather than the block written twice, so
the two cannot drift. This is **real data** — `popularityRank` is the product's
actual position in the client's 653-product store; a product with no rank is
left out rather than padded in, so the list moves when their sales do.

It fills **asynchronously**, after the chips are already painted: it needs
`catalog.json`, `openOverlay()` already warms that fetch while the shopper is
reaching for the keyboard, and a failed fetch leaves the chips alone rather
than a spinner. It is therefore the one part of the idle panel that does not
work from `file://` — the same caveat search itself carries.

*Two bugs this pass.* The richer idle panel outgrew a **short desktop window** —
694px against a 600px viewport, with the bottom of the dialog off-screen and no
way to scroll to it, because `.modal-shell` is not a scroll container. The
centred dialog is capped at `84vh` now and its panes shrink and scroll inside
it (`min-height: 0`, without which a flex child will not shrink below its
content). And a full-bleed `-mx-5` row block inside a plain wrapper gave that
wrapper a real 20px horizontal scroll; the full-bleed box has to be a **direct
child of the pane**, which is `overflow-y-auto` and absorbs it. Same defect as
the clear-recents `-me-2`, caught the same way — by measuring, not by looking.

**The combobox.** `role="combobox"` + `aria-expanded` + `aria-controls` +
`aria-activedescendant` on the field, `role="listbox"` on the list, `role=
"option"` on the rows. Before this, arrow keys did nothing at all and Enter
jumped to the first row, so no other row was reachable without a pointer.
Escape now clears the query first and closes only on the second press (ARIA
behaviour); the document-level handler still does the closing.

The active row is a **selected** state and is deliberately not painted like the
hover (hard rule 8): hover is the wash alone, active is the wash **plus** an
ink marker bar on the inline-start edge and the name in `#163300`. Same for the
scope chips — selected is filled ink with white text and 700 weight, hover on
an unselected chip is a wash, and `aria-pressed` is the state the CSS paints
off, exactly as the favourites heart does.

**Match highlighting.** `fold()` already knew which characters matched and the
row threw it away. That matters most in the case the fold exists for: type
`قهوه`, get back a row reading `قهوة`, and with nothing marked it looks like a
*wrong* result rather than a spelling the search understood. `foldMap()` folds
character by character and keeps an index back into the original string —
a chain of `.replace()` calls cannot, because stripping tashkeel and collapsing
whitespace both shorten the string, so folded offset N is not original offset N.
`fold()` is now defined in terms of `foldMap()` so the matcher and the
highlighter read the same fold by construction.

**Recent searches** — `abuauf:searches`, max 6, deduped on the **folded** form
so `قهوه` and `قهوة` do not both take a slot. Deliberately **not**
`abuauf:recent`, which is already the recently-*viewed* product store; two
unrelated shapes writing one key would have been a silent corruption. Written
on activation only — a term abandoned mid-word is not a search anyone made.
This is the shopper's own data, so unlike the suggestion chips it needs no
defence against the "don't invent data" rule.

**The empty state** is now a recovery surface rather than a full stop: the
client's real best sellers by `popularityRank` and the categories to browse.
A shopper who searched and found nothing is the likeliest to leave.

**The 24-result cap is gone.** With no search results page, a cap meant matches
25+ were simply unreachable, and the count printed above the list was the
*capped* number, so it under-reported. The catalogue is 99 products: the list
scrolls and the scope chips narrow it.

**Two defects found by measuring, not by looking**, both fixed here: the
search field was **22px tall** — under the WCAG 2.5.8 24px floor, on the one
control the whole feature is built around — and `-me-2` on the clear-recents
button hung it 8px outside its parent, which with `overflow-y-auto` on that
pane (the other axis computes to `auto`) was a real horizontal scroll.

**One thing left deliberately undone:** the result count still reads
`5 نتيجة`. Arabic number agreement wants `نتائج` for 3–10, `نتيجتان` for 2 and
`نتيجة واحدة` for 1, so getting it right is a four-branch rule, not a string
swap — and `نتيجة` is pre-existing copy. Flagged for sign-off rather than
half-fixed.

**What the backend swap will and will not need.** The highlight, the scope
chips and the count are all fed from one place, so pointing them at a real
engine's hits, facet counts and match positions is a change inside
`render()`/`paint()`. What genuinely has no home yet is pagination — that is
the search results page Ahmed ruled out, and a server-backed index is the thing
that will eventually force the question.

### The best-seller badge has a second, category-relative tier

Ahmed asked (2026-07-22) for more products to carry a best-seller badge. The
store-wide top 20 is dominated by snacks and offers, so most categories had
no badged product at all and a shopper browsing spices never saw the signal.

Two tiers now, **both from the same real `popularityRank`** — this reads the
existing WooCommerce sales ranking at a narrower scope, it does not invent a
second metric:

| Tier | Condition | Label |
|---|---|---|
| Store-wide | rank ≤ 20 of 653 | `الأكثر مبيعاً` |
| Category | top 3 of its category | `الأكثر مبيعاً في <category>` |

Coverage went **20 → 33 of 99**, and from 6 categories to 9. The store-wide
label wins where both apply; two badges on one card would compete.

`BEST_SELLER_CATEGORY_MIN = 6` guards the obvious abuse: top-3 of a
four-product category is not a distinction, it is three quarters of the shelf.

`sold_proof` follows the badge exactly — a product wearing "best seller in
spices" with no proof line beside it is the same split signal the tiers were
added to remove.

**What was NOT done, and why.** Ahmed's first request was a badge on *every*
product. That cannot be honest: on a product ranked #500 the badge asserts a
sale that did not happen, and `ضمن أفضل 20 مبيعاً` is simply false. The
category tier is how far the real data stretches. 66 products still carry no
badge, and should not.

Fixing this also exposed a latent bug in `sold_proof`: its glyph, its bare
text and the `<span class="latin">` around the number were each separate flex
items, so they wrapped independently. With the short `في أبو عوف` it never
wrapped and nobody saw it; with a long category name the line broke as
`ضمن / أفضل` with the numeral stranded between the two lines. The sentence is
now a single flex child.

### Product benefit tiles now come from the client's own copy

Ahmed reported (2026-07-22) that only the coffee product showed benefit
tiles and everything else showed delivery notes. Correct: `trust_row` was
called with `BENEFIT_ITEMS if hero else SERVICE_ITEMS`, so the hand-written
tiles belonged to the single hero product and the other 98 got the
delivery / returns / branch-count strip. A shopper moving from the hero to
any other product saw the page change template.

`product_benefits()` now derives the tiles from the client's own
`descHtmlAr` benefit list. Coverage after the change:

| | pages |
|---|---|
| 3 benefit tiles from client copy | 59 |
| 2 benefit tiles from client copy | 6 |
| generic benefit trio (client wrote no benefits) | 34 |

**Update (2026-07-29):** the 34 fallback pages previously showed the
delivery / returns / branch-count **service strip**, which Ahmed reported read
as a delivery notice sitting where every other product shows benefits — a
developer opening two pages saw two different spec rows. Those 34 now fall back
to `GENERIC_BENEFITS`, a generic **product-benefit** trio (`منتج مختار بعناية`
/ `طازج وعالي الجودة` / `جودة أبو عوف المضمونة`), so the spec row reads as
product benefits on all 99 pages. `SERVICE_ITEMS` and the `BRANCH_COUNT` import
are removed from `product.py`. The generic copy is **in-house Arabic pending
client sign-off** — see §2 — deliberately brand-level with no auditable
supply-chain claim, the same restraint as the hero copy.

**The 34 having no client copy is the honest limit, not an oversight.** Those
products have no benefits list in the scrape at all, and the alternative is
writing product-specific claims on the client's behalf — the same line the
branch phone numbers and the compare-at prices were held to. The generic trio
sidesteps that by staying brand-level rather than making a claim about the SKU.

Two details worth keeping:

- Lines that are only a pack weight (`"100جرام"`) are filtered out. They are
  spec, not benefit, the size chips already show them, and they read as
  filler in a tile.
- The hero keeps its hand-written tiles **because its own benefits list is a
  single line reading `100جرام`** — deriving from it would be a downgrade.
- `trust_row` now drops the subtitle line when there isn't one and picks its
  column count from the item count, so a two-benefit product gets two columns
  rather than a hole.

### Search and cart now ride along on mobile too, on a green plate

> Since 2026-12-22 only **search** rides along on phones, as one round button:
> the cart lives in the bottom nav, which is always on screen.

Ahmed asked for the desktop ride-along on mobile (2026-07-22). The mobile
masthead scrolls away completely and there is no 48px nav at that width to sit
under, so once you were a screen down the only route back to the cart was
scrolling to the top.

The mobile search/cart group now carries the **same `data-sticky-actions` hook**
as the desktop one, so `initStickyNav` drives both from one handler on one
threshold and they cannot disagree about whether the page has scrolled. Two
things differ from the desktop rule, both forced rather than chosen:

- **It parks at `top: 8px`**, not `top: 60px`. There is no nav to sit beneath.
- **The plate is `#185039`, not translucent white.** The desktop rule's
  `rgba(255,255,255,.92)` works only because the desktop search button carries
  `bg-cta` under a white glyph. The mobile search button is a bare glyph and
  `icon-search.svg` is **white** — on a white plate it disappears entirely.
  Reusing the header's own green keeps both glyphs on exactly the pairing they
  already pass AA against, so this adds no new contrast surface.

Dropping the desktop rule's `backdrop-filter` here was deliberate and not just
thrift: blurring live backdrop pixels under a `position: fixed` element
re-rasterises on every frame of every scroll, which is the same cost the
product-card change below exists to remove.

Overlays are `z-100` against the pill's `z-90`, so opening search, cart or the
menu covers it rather than fighting it — verified, not assumed.

### Two mobile scroll-performance bugs, both measured

Ahmed reported scroll lag and "sometimes it doesn't want to scroll"
(2026-07-22). Two independent causes, both confirmed in the browser:

**1. Every product card held a permanent compositing layer.**
`.product-card__frame` carried an unconditional `will-change: transform` to
prime its 4px hover lift. Counted live: **35 promoted layers on the home page,
99 on `shop.html`** — one per card, held for the life of the page whether or
not the card was ever pointed at. That is the exact misuse MDN warns about, and
on a phone it is paid as scroll jank and memory pressure to prime a transform a
touch device **can never fire**. Removed outright rather than moved to `:hover`:
the compositor already promotes for the duration of a transform transition, so
the hint was buying nothing on desktop either. Now **0 promoted layers**.

All the card `:hover` rules moved behind `@media (hover: hover) and (pointer:
fine)` at the same time, which also fixes a second-order bug — on touch,
`:hover` latches after a tap and stays latched, so a tapped card sat lifted and
zoomed, looking stuck under a pointer that was never there. That is the
`CLAUDE.md` selected-vs-hover rule arrived at from the other direction.
`:focus-within` is deliberately **not** gated, so keyboard focus still reveals
the quick-look chip on a touchscreen laptop.

**2. The carousels were eating vertical scroll.** This is the "won't scroll"
half. A rail is a horizontal scroll container with `scroll-snap-type: x
mandatory`, and the home page stacks four of them down its length — so a thumb
drag beginning on a rail, which is most of the page's height, was a coin toss.
When the browser's gesture disambiguation locked to the horizontal axis the
rail consumed the gesture, the mandatory snap pinned it to the current slide,
and the page did not move at all. It reads as the site freezing, not as a
carousel working. `.carousel-track` now sets `touch-action: pan-x pinch-zoom`,
handing the vertical axis straight back to the page. **`pinch-zoom` is kept
explicitly** — bare `pan-x` would also kill zoom on every rail, trading a WCAG
1.4.4 regression for a scroll fix. `overscroll-behavior-x: contain` stops a
fling off the end of a rail chaining into a browser back-navigation.

Sweep after these changes: `pageOver: 0` everywhere, **0 contrast failures
across ~4,900 text nodes**. The residual `sr-only` and `carousel-dot` offenders
the sweep reports were verified byte-identical against a stashed baseline —
they pre-date this work. `sr-only` is 1px-clipped by design and the sweep's
`byDesign` filter only covers `ellipsis`/`line-clamp`, so it does not catch it.

### The same scroll pass, on desktop (Ahmed, 2026-07-22)

The mobile pass above fixed mobile. Ahmed reported the lag on desktop too, and
the causes were different ones — none of them touched by `touch-action` or by
the `will-change` removal.

**1. A blurred backdrop on a fixed element, held for the whole page.** The
sticky search/cart pill carried `background: rgba(255,255,255,.92)` over
`backdrop-filter: blur(10px)`. A blurred backdrop has to re-read and
re-rasterise whatever is behind it **every frame**, and because the pill sticks
the moment you pass 150px it did that for the entire scrolled length of every
page. The mobile rule had already dropped the blur for exactly this reason —
desktop just never followed. Now an opaque `#fff`, which is strictly *more*
contrast than 92% white over unknown content, so no pairing needed re-checking.

**2. One `update()` per scroll EVENT, not per frame.** `.carousel-track`'s
handler called `requestAnimationFrame(update)` unconditionally, so a burst of
scroll events inside a single frame queued a callback each — and momentum
scrolling and snap-settling both produce exactly that burst. Now latched to one
per frame.

**3. `update()` forced a synchronous layout on every call.** It interleaved
geometry reads with class writes, and reached `getComputedStyle` twice per
call — once inside `getPos()`, which runs on every scroll frame. Direction now
comes from `document.documentElement.dir` (an attribute read, no style recalc,
and `dir` is only ever set on the root element — verified across all 130
pages); the gap is measured once and re-measured only on resize; and every read
happens before the first write. Measured against a reconstruction of the old
shape in the browser: **~1.7x cheaper per call**, on top of the far larger win
from calling it once a frame instead of N times.

**4. Every language switch leaked a listener set and a timer per rail.**
`kInit()` re-runs over the whole document on repaint and `initCarousel` was not
idempotent, so each toggle bound another scroll listener, another resize
listener and another autoplay `setInterval` to every carousel — compounding
scroll work, and autoplay timers fighting each other for the same `scrollLeft`.
Guarded on `data-carousel-ready`. Verified: two full `kInit` re-runs now add
**0** listeners and **0** timers.

**5. Autoplay ran forever.** A bare `setInterval` that kept ticking in a hidden
tab (queueing a smooth-scroll animation nobody could see), kept ticking while
the visitor was reading or dragging the rail, and ran under
`prefers-reduced-motion`. Now stops on `visibilitychange`, stops while a
pointer or the keyboard is inside the carousel, and never starts under reduced
motion. `scroll-behavior: smooth` is gated behind the same preference.

**Frame timing could not be measured in this environment** — the browser pane
reports `visibilityState: "hidden"`, where `requestAnimationFrame` does not
fire and CSS transitions do not advance. The numbers above are counts and
per-call benchmarks, which are real; an fps figure would not have been. (The
same trap made a working `aria-pressed` style look broken: the transitioned
properties were frozen at their start value while the untransitioned one had
already changed.)

### The language switch now covers the whole site, in three passes

Ahmed asked for every string to convert, not just the chrome (2026-07-22).
Measured before: **1,457 of 1,524** distinct Arabic strings had no dictionary
entry — about **70% of every page stayed Arabic** — plus 499 Arabic attribute
values the switch never looked at at all.

Adding keys could not have fixed most of it. `translateDocument()` matched
whole text nodes only, so three surfaces were structurally unreachable:

- **Any run broken by an inline child.** `4.8 (126 تقييم)` is three text nodes
  because the rating and count are `.latin` spans; no fragment of it could
  match any key, however the dictionary was written. Same for the best-seller
  badge, the delivery promise, every account-menu row, every form label with a
  required marker. Fixed with a **template pass**: an element is keyed on its
  content with element children replaced by `{0}`, `{1}`…, so one key covers
  every product, price and rank, and the original child nodes are spliced back
  in — `.latin` spans keep their class, their digits and any state on them.
  Applying a translation that would drop a slot is refused outright: losing a
  price to a typo'd entry is worse than staying in Arabic.
- **Attributes.** `placeholder` / `aria-label` / `title` / `alt` now switch.
- **`<title>` and the meta description.** A page that reads English and titles
  itself in Arabic is half-switched.

The dictionary moved to **`build/i18n.py`**, generated into
`static-export/i18n-en.js` on every build (so it cannot go stale against the
markup, same contract as the Tailwind build). It lives there because that is
the only place that can read `catalog.json` — all 99 product names resolve to
the client's **own English `name` field** rather than being retyped — and
because formulaic families are better looped than listed: gallery labels alone
would be 40 hand-written entries, and the mega-menu's `"تسوق كل " + name` links
are built by *concatenation*, so the string that reaches the DOM is not a
literal anywhere and is now generated from the same category list the nav uses.

It is a plain script, not a fetch, so **translation still works from
`file://`** — search remains the only feature that does not.

Result: **0 untranslated text nodes and 0 untranslated attributes** across a
16-page sample covering every layout. The only Arabic left in English mode is
the **310 branch street addresses**, deliberately — a postal address is not
copy, and transliterating "برج نفرتيتى - تقاطع جمال عبد الناصر" would produce
something a courier cannot use. Governorate *names* do translate, because they
are also section headings.

Round trip ar → en → ar restores `textContent`, element count and comment count
exactly; `index.html` and `cart.html` come back byte-identical. Whitespace
*between* the parts of a templated element is normalised to single spaces and
does not survive — that is the price of a collapsed dictionary key, and HTML
collapses runs of whitespace in text anyway, so nothing moves on screen.

**Status of the English: still placeholder, and now in two tiers.**
`build/i18n.py` splits them deliberately, because they do not carry the same
authority. `UI` is our own interface copy — standard commerce terminology,
written in-house, the same status the chrome strings always had. `COPY`/`COPY2`
is the **client's own marketing and product prose**, translated in-house
because there is no English source for any of it: the Store API returns English
*names* but never English *descriptions*. That is the one place in this project
where we write English for text the client wrote in Arabic. It is honest
translation — nothing machine-translated, nothing claiming more than the Arabic
does — but it is our words for their product and **needs their approval before
launch**.

### Translating the site exposed two latent layout bugs

Both were always there. Arabic simply happened to be short enough to hide them,
which is worth recording: a layout verified in one language is not verified.

- **`<fieldset>` carries a UA `min-inline-size: min-content`**, which outranks
  the `min-width: auto` every other flex/grid child gets and **cannot be
  cancelled by a `min-w-0` utility** — the utility sets `min-width`, the UA
  rule sets `min-inline-size`, and the logical property wins. The checkout
  order-type fieldset held the form at 359px inside a 328px track at 375, and
  the page's `overflow-x-hidden` ate the difference: clipped copy no scrolling
  could reach. `styles.css` now sets `fieldset { min-inline-size: 0 }`
  site-wide. This is the `min-w-0` rule from `CLAUDE.md`, in the one place a
  `min-w-0` class cannot express it.
- **`label { white-space: nowrap }`** sat on the bare element selector,
  inherited from the original static export, and was therefore inherited by
  everything a label wraps — including the checkout order-type cards, a whole
  sentence of body copy that physically could not wrap at any width in any
  language. Now scoped to `.label`, the short stacked caption it was written
  for. A caption may reasonably refuse to wrap; a label that *contains* layout
  must not decide that for its contents.

Also fixed while re-balancing: the cart line's stepper + delete row had a
hand-tuned 320px budget balanced against the Arabic `حذف`. "Remove" is ~21px
wider and put the row 7px over the same 141px column — the identical failure,
one translation later. It now wraps rather than being re-tuned, so it stays
one line wherever it fits and does not need re-balancing for the next language.

**Sweep after all of the above, seeded cart, two lines at two-digit quantity:
33 pages x 2 languages at 375 and at 320 — `pageOver: 0` everywhere, 0 real
overflow, 0 contrast failures across ~1,970 text nodes per language.** The
residual `sr-only` entries the sweep reports pre-date this work (1px-clipped by
design; the `byDesign` filter only covers `ellipsis`/`line-clamp`).

### Product short descriptions were rendering raw markup

Not a design decision — a defect found while auditing translatable text. 20 of
the 99 products carry pasted editor debris inside the client's own
`short_description`: `<span data-sheets-root="1">` from a Google Sheets paste,
`x_MsoListParagraph` from Word, and on `product-8543` an entire
`<div class="… AIPRM__conversation__response">` wrapper, which is what a ChatGPT
web export leaves behind. `descAr` goes through `e()` into a `<p>`, so all of
it escaped and **rendered as literal visible angle brackets in body copy**.

Stripped at render (`_plain()` in `build/pages/product.py`), not in the JSON:
`catalog.json` is fetched data and is meant to stay a faithful copy of what the
client's endpoints return, so laundering it in place would mean the next
re-scrape silently reintroduces this. **The underlying data problem is the
client's to fix** — worth raising with them, since it is in their live product
records, not only in our copy.

### The scroll reveal is site-wide, and carries a failsafe

Ahmed asked for an entrance animation across the whole site (2026-07-22). The
`[data-reveal]` system already existed but had been hand-applied to home,
product and the auth layout only — 14 elements — so most of the site scrolled
dead. It is now injected centrally by `_with_reveal()` in `components.py` onto
every `<section>` of every page, which keeps it one decision rather than 37.

Two properties worth preserving:

- **Above-the-fold sections are never animated.** The observer marks anything
  already in the viewport as revealed without transitioning it, so arriving on
  a page does not trigger a wave of fades. Only content you scroll to moves.
- **A 2.5s failsafe reveals anything still pending.** This is not belt-and-
  braces paranoia: `IntersectionObserver` genuinely does not fire in a hidden
  or backgrounded document — verified here, where even a default-config
  control observer stayed silent and the affected sections rendered visibly
  washed out. Before the reveal went site-wide the cost of that was one home
  rail; now it would be most of every page. The failsafe holds the system's
  founding rule — degrade to *unanimated*, never to *invisible*.

The sweep must force-reveal before measuring or it reads the whole page at
opacity 0. `HANDOFF.md` §5 does this; do not drop that line.

### Search reads `catalog.json` at runtime — the one place that does

Everywhere else the catalogue is baked in at build time on purpose, and
`scripts.js` deliberately had no runtime access to it. Search cannot work that
way: it has to reach products that are not on the current page. So the modal
`fetch`es `data/catalog.json` once, lazily, on first open, and caches it.

Two consequences, both accepted:

- **Search needs HTTP.** It cannot work from `file://`, unlike the category
  chips, which filter cards already in the DOM specifically so they would.
  Everything else on the page still works from `file://`; only search degrades,
  and it degrades to a message rather than a spinner that never resolves.
- **Arabic is folded before matching.** The catalogue writes `قهوة` with a
  `ة` and shoppers type `ه`; `ى`/`ي` and `أ إ آ`/`ا` are used
  interchangeably; tashkeel is never typed. Without folding, `قهوه` returned
  nothing while `قهوة` returned six, which reads as a broken search rather
  than a spelling difference.

The five idle chips are no longer labelled `الأكثر بحثاً`. There is no search
analytics behind this build, so calling them the most-searched was inventing
data — and the old terms (`قهوة تركي`, `بوكس هدايا`) matched **zero**
catalogue products, so every chip was a guaranteed empty result. They are now
`اقتراحات البحث`, counted off the real product names at 5–7 hits each.

### The product page's buy block is now the stepper (Ahmed, 2026-07-26)

Two passes on the same complaint: *"3 actions I should do to continue."* The
block was `[− 1 +] [اضف الى السلة]` plus an `اشتري الان` link — set a quantity,
commit it, then leave the page to find out what was in the basket.

The first pass kept the add button and made it open the summary drawer on
landing. Ahmed's follow-up was the sharper version: **if the counter is bound
to the cart, the commit step has nothing left to do.** So:

- The stepper **is** the add control. `+` on a product that is not in the
  basket is what puts it there; every press after that moves the same line;
  `−` at 1 removes it.
- It therefore reads the CART's quantity and **shows 0 when the product is not
  in it.** A counter that "syncs directly" cannot sit at 1 while the basket
  holds none, and `−` is disabled at 0.
- The button beside it is **`اشتري الان`**: it opens the summary drawer to
  carry on, adding one first if the basket is empty of this product, so "buy
  now" always buys something.
- The FIRST `+` throws a ghost to the cart; later presses only move the number
  and the badge (Ahmed, 2026-12-22 — every `+` used to).

`qty_stepper(cart_bound=True)` marks these with `data-cart-bound`, and
`initSteppers` skips them deliberately — they are driven by the delegated cart
handler instead, so there is exactly one writer. `syncBuyBlock()` repaints them
from the store on every `cart:change`, the same contract `syncCardSteppers()`
uses, so the drawer, the cards and this block can never disagree.

**The gallery moved to the RTL-right column and is sticky** (`lg:sticky
lg:top-[60px]`, matching where `[data-sticky-actions]` parks). This required
changing `<main>` from `overflow-x-hidden` to **`overflow-x-clip`** site-wide:
`hidden` on one axis forces the other to `auto`, which makes `<main>` a scroll
container, and a scroll container is what `sticky` resolves against — the
element silently did nothing. `clip` clips identically without creating one.

### Checkout's CTA is still a link, so its `required` fields never fire

The checkout form has `required` on 12 fields and native validation enabled,
but the primary CTA is an `<a href="thank-you.html">` sitting inside the form
rather than a submit button — so the browser never validates and an order can
be placed with every field empty. The summary and the empty-basket guard were
fixed in this pass; **this was left alone at Ahmed's direction** (2026-07-22),
as converting it to a real submit is a flow decision, not a markup fix.

**Needs:** a decision on whether checkout should validate client-side before
advancing, and what "advancing" means without a backend.

### `SITE_ORIGIN` is empty, so canonical and `og:url` are not emitted

`components.py` gates the three absolute-URL tags behind `SITE_ORIGIN`, which
is deliberately blank. This build is not deployed, and `abuauf.com` is the
client's *existing* live site — pointing canonical at it would tell search
engines these pages are duplicates of someone else's. The relative tags
(og:title, og:description, og:type, og:site_name, og:locale, twitter:card,
theme-color) ship on all 130 pages regardless.

**Needs:** the production host, set once, before launch.

### Hero banners are taller than the artwork, so the sides are cropped

Requested by Ahmed: more height on the home hero. The banners are supplied at
exactly 1440×440 (desktop) and 505×680 (mobile), so height can only come from
cropping — the slide box is now `md:aspect-[1440/470]` / `aspect-[505/728]`
with `object-cover`, about +7%.

**How far this can go is set by one banner.** `UAE-Abuauf-desktop-Ar.webp`
carries the أبو عوف wordmark hard against the trailing edge, its ® at roughly
96% of the width. At 1440/470 the crop is 46px a side and the ® survives with
about 8px to spare; past that the mark starts losing its registered symbol.
Verified by rendering the crop, not by eye. **Re-check this if a banner is
swapped**, and ask the client for taller artwork if more height is wanted —
that is the honest fix.

### Rating marks are stars (Ahmed, 2026-07-22), and 4.8 draws as 4.8

Two things were wrong with the rating: five identical full marks sat next to
the text "4.8", contradicting it, and the marks were spaced far enough apart to
read as five separate objects rather than one score.

The fifth mark is now filled to the exact fraction (80% for 4.8) by layering
one glyph over another and clipping by width, so the empty and full states are
guaranteed the same shape. The clip uses `inset-inline-start`, so it fills from
the right in RTL.

**The marks are stars.** They shipped as the brand heart, flagged here as a
brand decision to be asked about — Ahmed answered on 2026-07-22: stars. The
deciding observation stands on its own: on the product page the heart row sat
one gesture away from the card's *favourites* heart, so a rating read as a
save-count. The heart now means favourites and nothing else; `rating()` is
shared, so the swap is site-wide by construction.

The unfilled remainder is `#E4D9B4`, about 1.9:1 on white. That is deliberate
and not a contrast failure: it is a decorative shape, the row carries
`role="img"` with the score as its label, and the numeric value is printed
beside it in full-contrast text.

### The product page's worked example is no longer the Figma's product

The Figma hero is a chocolate-dates product and the page used to render
`معمول بعجوه المجدول مغطى بالشيكولاته` to match it. That product has exactly
one photograph on the client's CMS, so it could not demonstrate the gallery
Ahmed asked for.

It then became `قهوة بن برازيلى سادة فاتح - 100 جم`, and the reason is worth
recording because it is a genuine trade rather than a preference.

Ahmed asked for the weight chips to move the price. Only **10 of our 99
products are sold in more than one size at all**, and the dates product is not
one of them — it is a single 300 جم SKU, so on that page the chips could only
ever have been theatre. The coffee is the one product that makes *every*
signal on the page real at once:

| Signal | Coffee (current) | Dates (previous) |
|---|---|---|
| Real size SKUs | **3** — 50/100/200 جم at 69/82.5/220 | 1 |
| Real gallery photos | 3 | 9 |
| Popularity rank | **#12** — badge earned | #7 |

The cost is a thinner gallery, 3 shots instead of 9. That was judged the
smaller loss: the gallery still works and still shows real photography, whereas
size-to-price cannot be shown at all without a multi-size product.

`_hero()` falls through a list of names in order, so **both previous picks are
still in it** — move a name to the front to switch the page back. If you do,
note that `DESCRIPTION`, `BENEFITS`, `STORAGE` and `BENEFIT_ITEMS` in that file
all describe the coffee and would need rewriting; the breadcrumb category is
already read off the product and needs nothing.

### The product page's reassurance strip: benefits on the hero, services elsewhere

The three icons under the CTA mirror the reference design's "100% vegan /
60-day guarantee / 3rd-party tested" row. **None of those specific claims are
made about Abu Auf's products by anyone**, so none of them are used. On the
hero the row carries the product's own benefits — light roast, Brazilian
beans, smooth taste — a translation of the client's own English `shortDesc`
for that SKU plus what the product name states.

It first shipped carrying delivery/returns/branch-pickup instead; Ahmed asked
for product benefits, matching the reference. The delivery line still exists on
the page, in its own strip below.

When every product got its own page (2026-07-22), Ahmed asked for the layout
to be uniform across all 99 — so the other 98 pages carry the strip too, with
`SERVICE_ITEMS` in `product.py`: two-hour delivery (restates the row lower on
the same page), 14-day returns (restates return-policy.html), and the branch
count (computed from `branches.json`, never typed). Per-product benefit trios
for 98 products would have been mass invention; service restatements are the
exact use `trust_row()`'s contract describes. The three service strings are
in-house Arabic, unsigned like the rest.

Still unsigned-off, like every translated string in this build. The line worth
holding is the distinction that decided the copy: *"light roast"* restates the
client's own product name, whereas *"third-party tested"* is an auditable claim
about a supply chain. Restate; never invent. `trust_row()` takes its items as
an argument, so a signed-off claim drops straight in.

### Contrast — sanctioned by Ahmed

See §7. The build intentionally diverges from the Figma to pass WCAG AA. **The
designer should be told**, because the Figma is still the failing version.

### Account menu sheet lists seven rows; the Figma draws six

The Figma omits `نقاطي`, but `my-account-point.html` exists and is linked from
the desktop sidebar. Both the sidebar and the sheet render from one `NAV` list,
so dropping it from the sheet would mean maintaining a second divergent list.
**Ask whether `نقاطي` is being retired** — and if so remove the page, not just
the row.

### `تأكيد` closes the account sheet rather than confirming a selection

In the Figma the rows look selectable with `تأكيد` committing the choice. Here
each row is a plain link that navigates on tap, which is standard and keeps the
sheet keyboard- and screen-reader-navigable. `تأكيد` is retained for visual
fidelity but is a dismiss.

### Checkout summary is not collapsible

The Figma mobile frame shows a chevron on `ملخص السلة`. The build renders it
expanded with a `تعديل` link. Left as-is at Ahmed's direction — on a checkout
page, putting the order total behind a tap is a conversion decision, not a
styling one.

### Language toggle exists at all

`HANDOFF.md` §2 records **"Arabic-first, not bilingual"** as a client decision.
The toggle is a direction/UI test harness, not a reversal. See `HANDOFF.md` §6
for exactly what it does and doesn't translate.

### The saved-favourite heart is pink — a colour outside the design system

Ahmed's direction (2026-07-29): the heart icon should paint solid pink once
saved, rather than the brand CTA green every other "selected" state in this
build uses. Neither the Figma variables nor `tailwind.config.js` define a pink
token anywhere in the palette — this is a deliberate one-off exception, the
conventional red/pink "liked" heart from outside this design system, not a
value pulled from Figma or measured off abuauf.com (their live storefront has
no favourites/wishlist affordance to measure against). Implemented as a literal
`#E11D48` in `styles.css` on `.fav-btn[aria-pressed="true"]` rather than a new
config token, because it is used in exactly one place. **The designer should
be told** — same footing as the WCAG contrast deviation above.

### `complete-mobile.html` has no Figma frame at all

**Deviation, and the largest one in §3: this page is not in the Figma.** Ahmed
asked (2026-09-23) for a mobile-number capture step for shoppers who sign in
with Google and have no number on file. The Figma auth set
(205:10427 / 206:9768 / 368:21314) covers sign-in, create-account and the OTP
step and nothing else, so **every pixel of this page is assembled from existing
components rather than measured off a frame**: the `_auth.py` single-card shell
(the same `side=False, social=False` shape `verify.html` uses), `phone_field()`,
the `btn-elevate` CTA, the bare 3D hero icon above the title. Nothing new was
invented at the token level, but the *composition* is in-house and **needs the
designer's sign-off before launch**, alongside the Arabic copy on it.

The one genuinely new control is the **country dial-code picker**. It started
on this page alone; since 2026-12-08 it is on **every** phone field (see
"Every phone field has a dial-code picker" in §3).
The 21 dial codes in `COUNTRY_CODES` are public ITU codes, not client data.

Two smaller things settled while building it:

- **The seeded Google profile is placeholder** (`DEMO_GOOGLE` in `scripts.js`):
  `mohamed.adel@gmail.com` / محمد عادل. It belongs with the rest of the demo
  auth in §1 and is ripped out with it. Its `mobile: ""` is the point, not an
  oversight — it is the case the page exists for, and seeding a number there
  would skip the page under test.
- **The form is `novalidate` while the input keeps `required`.** Without it the
  browser swallows the submit event on an empty field and paints its own
  bubble — untranslated, untinted, gone on the next click — instead of the
  page's inline Arabic message. `required` stays for assistive tech and for a
  JS-less fallback.

Still open on this page: no EN dictionary entries, so switching to English
leaves it in Arabic. That is the documented exact-match behaviour and it
matches its neighbours — `verify.html`, `login.html` and `register.html` have
no entries for their body copy either — but the whole auth flow needs a
translation pass before launch.

---

---

### One primary green (Mark, 2026-12-28)

The Figma has two greens doing the same job: **Primary/Green `#185039`**
(masthead, brand surfaces) and **Interaction/Primary CTA `#163300`** (buttons,
steppers, checks, the phone location pill). Side by side — the location pill
directly under the masthead — they read as a mismatch, so on request every
`#163300` now paints `#185039`, and the CTA hover, which used to go LIGHTER to
`#185039`, now goes one step DARKER to `#14432f` (`primary-700`). Tokens:
`cta`, `interaction.primary`, `primary.hover`/`800` in `tailwind.config.js`;
literals in `styles.css`, `scripts.js` and `build/`. White on `#185039` is
~9.9:1, so contrast only improved. Text ink `#062A1C` is unchanged — it is a
near-black, not the primary. **Needs the client's sign-off** as a change to
their design system.

## 4. Where the live site beat the Figma

Ahmed supplied live screenshots and asked for parity with abuauf.com. Where the
live site and the Figma disagree on chrome, **the live site wins**. All values
below were measured in the browser on abuauf.com at 1920, not eyeballed.

### Layout constants

| | Live | Ours |
|---|---|---|
| Content container | 1536px, bars full-bleed behind | 1536px |
| Utility bar / masthead / nav | 33 / 79 / 48 (total 161) | 33 / 79 / 48 (160) |
| Footer (CTA + main + legal) | 306 / 390 / 68 (total 764) | 305 / 462 (767) |
| Cart & search buttons | 48×48 both | 48×48 both |
| Masthead logo | **120×31** (aspect 3.91) | 120×31 |

### The header was 64px narrower than the page, on every page

The three header bands were wrapped in `px-4 xl:px-20`, with `max-w-[1536px]`
on the *inner* container. Because the 80px was subtracted **before** the cap
applied, the cap never bound: at a 1440 viewport the logo's outer edge landed
at 1345 while page content and the footer ran to 1409. Measured at **exactly
64px on all 31 pages**.

On the live site that offset is **zero** — the logo's outer edge sits precisely
on the content container edge. Fixed by moving the inline padding off the
full-bleed background element and onto the inner `mx-auto px-4 max-w-[1536px]`
container, which is the same container the rest of the site uses. The
mega-panel's cap came down from 1600 to 1536 at the same time, since it hangs
off a now-full-bleed parent and would otherwise have been 64px wider than the
nav above it.

Before this, containers were `max-w-[1920px]` with `xl:px-[190px]` — near-right
at 1920 but a 1060px column at 1440 against the live site's ~1408 — and the
masthead and nav had no max-width at all, running to 1745px.

### Masthead is one pill, not three

This is why our header read heavier even at the correct height.

| Control | Live |
|---|---|
| `المنتجات` | **18px / 500**, filled pill, h48, padding 8/16, gap 12 |
| Delivery | **13px / 400**, plain link, **no pill** |
| `تسجيل الدخول` / `الحساب` | **13px / 400**, plain link, **no pill** |

### Chrome typography

| Element | Live |
|---|---|
| Nav row links | 16px / 600 |
| Footer column links | 16px / 400 |
| Footer column headings | 16px / 700 |
| Utility bar links | 13px / 600 |
| Footer logo | 180×46 |
| Hotline | 36px / 700 |
| CTA subtitle / input / button | 20/600, 16/400, 16/700 |

The newsletter field also has a mail glyph the build was missing.

### Nav hover, lifted from their stylesheet

Read out of `8939158812c59106.css` rather than approximated:

```css
.hoverFromCenter:after { border-bottom: 4px solid #dcc498; transform: scaleX(0);
                         transition: transform .25s ease-in-out; }
.active:after, .hoverFromCenter:hover:after { transform: scaleX(1); }
```

Our nav already had a `#DCC498` bar but faded it with **opacity**. It now scales
from centre on the same curve. Note Tailwind's `ease-in-out` is
`cubic-bezier(0.4,0,0.2,1)` while CSS `ease-in-out` is `(0.42,0,0.58,1)` — the
build uses the arbitrary value so the easing matches exactly.

### Products dropdown, cart drawer, location picker

- **`المنتجات` opens a three-column dropdown on desktop** (categories →
  sub-categories → product rail), not the mobile side drawer it used to open at
  every width. Switches on hover *and* focus; closes on outside click or Escape.
  Phones keep the drawer (`hidden lg:block`).
- **Cart drawer** rebuilt to match: price chip per line, `العدد`, 44px stepper,
  `حذف`, `قد يعجبك أيضا` upsell, delivery line, split
  `عرض السلة` / `اتمام الشراء` footer.
- **Location picker** is a bottom sheet on phones and a centred 420px dialog
  from `xl` — the live site opens a popup there. Centring uses `inset-inline` +
  `margin-inline`, not `left`/`right`, so it holds in RTL.

---

## 5. Canonical Figma frames

The `Mobile` page has duplicate frames with nothing marking which is current.
Ahmed's rule: **use the most built-out and record the choice.** Entries marked
*inferred* are completeness judgements, not designer confirmation.

| Route | Chosen | Passed over | Basis |
|---|---|---|---|
| Home | `2595:60104` | `753:30987` | **Confirmed by Ahmed** (both 12361.52px, so completeness couldn't decide) |
| Collection | `350:17805` | 3 others, two identical at 2593px | **Confirmed by Ahmed** |
| Product | `918:34326` (4723px) | `350:25883` (4038px) | *inferred* — 685px more content, includes the FBT block |
| Cart | `804:32907` (3007px) | `359:18661` (2786px) | *inferred* — 221px more content |
| Checkout > Info | `753:36339` (2554px) | `753:34950` (2242px) | *inferred* |

Other frames used: `Account > Overview` `383:33392`, `Account > menu bottom
sheet` `973:47270`, auth `368:21314`, branches `426:33692`.

Still unresolved: `Account > Wallet` has three frames, none yet built against.

---

## 6. Open questions for the designer

1. Is `نقاطي` being retired? (§3)
2. Was select-then-confirm intended for the account sheet, or tap-to-navigate? (§3)
3. Should the checkout summary collapse on mobile? (§3)
4. The Figma still contains the contrast failures the build diverges from. (§7)
5. The live site differs from the Figma on chrome sizing, the masthead pills and
   the location picker. Which is authoritative going forward? (§4)
6. Confirm the inferred canonical frames. (§5)
7. Which HQ address is current? (§2)

---

## 7. Colour contrast

**The build passes WCAG 2.1 AA everywhere** (4.5:1 body, 3:1 large). Achieving
that required deviating from the Figma. Verified live against computed styles —
currently **0 failures across all 31 pages, ~5000 text nodes** (the count rose
from ~4500 when the favourites page went from 6 cards to the full catalogue).

| Where | Figma | Ratio | Now | Ratio |
|-------|-------|-------|-----|-------|
| Footer column headings + HQ address | `#185039` on `#062B1C` | **1.64:1** | `onDarkGreen #7FA894` | 5.79:1 |
| Secondary text everywhere (546 uses) | `#777777` | 4.48 / 3.87 / 3.39 | `neutral.secondary #5F5F5F` | 6.39 / 5.52 / 4.83 |
| Legal-bar text on black | — | — | `onBlack #949494` | 6.92:1 |
| Newsletter placeholder on beige | `#ABA08F` | **1.95:1** | `onBeigeMuted #6B6255` | 4.54:1 |
| Utility-bar links on beige | `text-white` (bug) | **1.32:1** | `#5F5035` | 5.92:1 |
| Tab buttons | `#777777` | 4.48:1 | `#5F5F5F` | 6.39:1 |
| Mobile drawer links | `#868685` / `#bbbbbb` | 3.64 / 1.92 | `neutral.secondary` | 6.39:1 |
| Breadcrumb `/` separators | `#C6C6C6` | 1.71:1 | `aria-hidden` + `neutral.outline` | decorative |

Two of those were **my own bugs**, not the Figma's: the utility-bar links kept
`text-white` after I recoloured the bar beige (invisible text), and `.tab-btn`
hardcoded `#777777` instead of the token.

**Tap targets** were audited at ≥44px (WCAG 2.5.5). Before that pass the
hamburger was 32×30, the location bar 38px, filter chips 38px, and 10 of 18
mobile-drawer items under 44.

### That tap-target claim is no longer accurate — open issue

A fresh measurement of `cart.html` at 390 found **58 controls under 44×44**.
Most are inline text links inside a block of text, which WCAG 2.5.5 explicitly
exempts, but several are discrete controls that are not exempt:

| Control | Size | Where |
|---|---|---|
| Stepper `−` / `+` | **32×32** | every cart line, drawer and cart page |
| ~~`حذف` remove~~ | ~~**24 wide** (44 tall)~~ | **GONE — see below** |
| ~~`خصم المبلغ` apply promo~~ | ~~89×**34**~~ | **GONE — replaced by the wallet switch, §1** |
| `أضف` | 76×**36** | cart page |
| Card stepper `−` / `+` | 44×44, except **40.7×44** | `shop.html` at 320 only, and only at a 2-digit quantity |

**The `حذف` link is gone (Ahmed, 2026-07-26)** — at quantity 1 the `−` becomes
a trash can and removing is what it does. The behaviour was already that:
`Cart.setQty` removes below 1, so that press always emptied the row and only
the glyph lied about it. Two consequences worth recording:

- It **frees the budget that was blocking the stepper resize.** The arithmetic
  above (162 against 141 available) counted `حذف` and its gap; with both gone
  the row has room, so growing the stepper to 44×44 is now a size tweak rather
  than the layout decision it used to be. **Not done in this pass** — it is a
  separate change and deserves its own measurement.
- One control now carries two meanings, so the accessible name follows the
  glyph: `syncLineDecrement()` swaps `aria-label` between `إنقاص` and `حذف`. A
  screen-reader user hearing "decrease" would otherwise get no warning that the
  next press removes the line entirely.

The same swap is on the product page's stepper, which is now cart-bound (§3).

**The review sheet's star input is 44×44 (2026-09-13)** — the AAA goal, not the
24px floor, because there was no layout decision to trade against: five 44px
buttons plus their gaps come to 236px, which fits the sheet at 320. Recorded
here so the next person sizing a control in a sheet knows the room was checked
rather than assumed. The glyph inside is 30px; the box is the target.

Re-audit the whole site's tap targets before trusting the "≥44px, audited and
passing" claim elsewhere.

The product-card stepper is the one case that was sized deliberately against
this budget rather than inheriting it. It holds a full 44×44 everywhere except
`shop.html` at exactly 320px with a two-digit quantity, where the card is
128.5px wide — 96.5px of content — and 44 + 16 + 44 = 104 does not fit. The
buttons absorb the 7px rather than the row overflowing, landing at 40.7px. The
alternatives were all worse: a hard 104px floor overflowed the card, and an
88px floor left the control wedged beside the heart at 414 and squeezed the
taps to 38px. See the `basis` note in §8.

### Cart-line quantity clips past two digits — pre-existing, found in passing

`[data-line-qty-num]` in the cart drawer is a fixed `w-4` (16px). Measured: `1`
and `10` fit, `99` is 1px over, `123` is 7px over and visibly clipped. Not
touched, because widening it puts the row back over the 320px budget described
above — the same layout decision that is already blocking the stepper resize.
Only reachable at a quantity of 100+, which takes a hundred taps to reach from
the UI.

---

## 8. Technical traps

### A leading `+`/`−` on a number lands on the WRONG END in RTL

Found on the wallet's transaction table while building the points history
against it (2026-09-13), and fixed on both. `-320 EGP` inside the page's RTL
flow rendered as **`EGP 320-`**: the sign is bidi-neutral, so it is not part of
the number's run and gets pushed to the paragraph end. A debit therefore read
as a credit at a glance — the one thing an amount column exists to distinguish
— and it had been live on the wallet page the whole time.

`.latin` does not help: it sets the font family only, never a direction.

The fix is `dir="ltr"` on the **number span alone**, not on the row. Putting it
on the row would also move the up/down chip out of the RTL start position it
shares with every other cell. Anywhere a signed number, a range or a phone
number is printed in Arabic copy, wrap the run itself.

### A transform does NOT take a descendant out of the overflow calculation

Found while stopping a new bottom sheet from adding to a pre-existing 6px
overflow (2026-09-13). Every bottom sheet's header row ends with a close button
carrying `-me-1.5` — an optical pull so the glyph lines up with the sheet's own
padding edge — and a negative end margin on the last flex item makes the flex
LINE wider than its container. Eight sheets, eight 6px overflows in the sweep.

The obvious fix, moving the button with `transform: translateX()` instead of a
margin, **does not work**: a transformed descendant still contributes its
*shifted* border box to an ancestor's scrollable overflow region, so the 6px
moved from the margin to the transform and the measurement did not change at
all. Transforms are out of *flow*, not out of *overflow*.

What works is moving the 6px up a level: the ROW borrows 6px of the sheet's own
inline padding (`margin-inline-end: -0.375rem`) and the button then sits flush
at that widened row's end. Measured before and after: the glyph is in the same
place to the pixel, and nothing overflows anything.

The rule is in `styles.css` on `.bottom-sheet > div:has(> [data-close])`, using
`:has()` rather than a shared class because those rows live in eight separate
template literals in `scripts.js` and the shape already identifies them exactly.

### `neutral.secondary` is for light surfaces only

It inverts badly on black (3.29:1) — that is why `onBlack` exists. Don't reuse
`text-neutral-secondary` on dark backgrounds.

### Tailwind Play CDN — nested colour keys

A key containing a hyphen (e.g. `primary["on-dark"]`) produces **no usable
class**; `text-primary-on-dark` is ambiguous between colour and shade and
silently falls back to the inherited colour. This cost a debugging cycle where
the ratios were right on paper while the browser painted the old colour.
Accessibility tokens are therefore **flat**: `onDarkGreen`, `onBlack`,
`onBeigeMuted`.

### Tailwind Play CDN — `xl:` variants that never apply

On the filter chips the CDN did not apply `xl:` variants at all: an identical
probe element created at runtime resolved to white at 1440 while the real chips
stayed filled. Where this bites, author the rule in `styles.css` under a media
query with a selector that wins on specificity — `a.chip-filter` (0,1,1) beats
Tailwind's `.bg-white` (0,1,0) regardless of emit order.

### The `hidden` attribute loses to any author `display` rule

`hidden` only sets `display:none` via the UA stylesheet, so an element carrying
both `hidden` and Tailwind's `.flex` stays visible — all eight mega-menu
sub-lists rendered stacked at once. `styles.css` now carries
`[hidden] { display: none !important; }`. Anything toggling `hidden` on a
flex/grid element depends on that rule.

### `min-w-0`, and grids with no base column rule

The most common bug class here. A `flex-1` child has `min-width: auto` and
cannot shrink below its content, so it pushes its parent wider; a top-level
`overflow-x-hidden` then hides the overhang and page scroll reads 0, so nothing
looks wrong. Likewise `lg:grid-cols-[Npx_1fr]` **with no base rule** collapses
below `lg` to a single max-content column — this hit the account shell, cart,
thank-you and the product FBT block. Grep for both patterns when adding a
two-column layout.

### `min-width` sizes a flex item; `flex-basis` also breaks the line

Building the product-card stepper burned three rebuild-and-sweep rounds on
this. Two different jobs get confused:

- **When does the control drop to its own line?** That is decided by the item's
  **flex base size**. `min-width` does not participate.
- **How small may it get once it is there?** That is `min-width`.

Using `min-width` for both is a trap with no good value. At `min-w-[104px]`
(the comfortable size) the control could not shrink into the 96.5px card on
`shop.html` at 320, so the row overflowed by 6px. At `min-w-[88px]` it fit, but
it also still *fit beside the heart* at 414, so it never wrapped and the taps
were squeezed to 38px. `grow shrink basis-[104px]` gets both: 104 decides the
wrap, and the control still shrinks to 96.5 once it is alone.

Two riders, both of which bit:

- **Do not write `flex-1 basis-[104px]`.** Tailwind emits the `flex` shorthand
  *after* `basis`, so `flex: 1 1 0%` silently resets the basis to 0 and the
  wrap never happens. Use the longhands, `grow shrink basis-[…]`. Same family
  of bug as the `relative`/`fixed` emit-order trap in CLAUDE.md.
- **A nested flex container needs its own `min-w-0`.** The stepper is itself a
  flex row, so its automatic minimum resolved to its own min-content (103px)
  and it refused to shrink to the 97px row *even though its children could
  shrink*. Measured: buttons at 44 each, `flex-shrink: 1`, `min-width: 36px`,
  and still a 6px overflow. `min-w-0` on the container is what released it.

### Figma exports can be pre-transformed

The logo exports upside-down and stretched: its wrapper carries
`-rotate-180 -scale-x-100` (a net vertical flip) plus
`preserveAspectRatio="none"`. The flip is baked into
`images/abuauf/brand/logo-abuauf-white.svg`. Several icons also carry
`preserveAspectRatio="none"` — `icon-grid.svg` does, though its viewBox is
near-square so distortion there is under 0.01%.

### The footer payment strip

The first mark is **Etisalat Cash**, not Meeza, and ships as white artwork on an
opaque black plate — it must not be placed on a white chip.

### Serve with no-store, and trust screenshots over computed styles

`python3 -m http.server` sends no cache headers and browsers hold `scripts.js`
and `styles.css` hard. **Two separate "this is still wrong" reports in this
project were a stale asset, not a bug.**

The original remedy was to bump the port on every check. That worked, but it
made the dev URL a moving target — open tabs, bookmarks and anything mid-typed
pointed at a dead port, and Ahmed asked for it to stop. It was a symptom fix:
the problem was never the port, it was the missing headers.

`build/serve.py` sends `Cache-Control: no-store` and serves on **8000, fixed**.
A plain refresh is then always current, verified by editing `styles.css` and
reloading the same URL with no cache-buster. It also refuses to fall back to a
different port on its own — silently moving is the behaviour it exists to end.

Separately: `getComputedStyle` read from the top-level document **right after a
viewport resize returned stale values** — a no-media `!important` rule appeared
to have no effect, which is impossible. Screenshots and same-origin iframe
measurements were both accurate. **If a computed style contradicts a screenshot,
distrust the computed style.**

### The cart renderer is a keyed reconcile on purpose

`renderCart()` updates rows in place rather than replacing the list with
`innerHTML`. Wholesale replacement destroys nodes mid-transition and drops
focus, which makes row-level micro-interactions impossible. Don't "simplify" it.
One consequence: `remove()` detaches the node in the same render, so exit
animations should animate first and call `remove()` on completion.

### A CSS comment block was silently eating the rule after it

Found while adding the ghost styles. The scroll-reveal comment in `styles.css`
closed with `*/`, then carried four more lines of prose, then closed *again*.
Everything after the first `*/` parsed as a selector, and CSS error recovery
swallows a bad qualified rule **up to and including the next `{ }` block** — so
`.js-reveal [data-reveal] { opacity: 0 }`, the rule immediately following, was
being discarded. The reveals were running as a no-op fade-in from full opacity.
Fixed. Worth remembering that a broken comment does not fail loudly in CSS; it
quietly deletes its neighbour.

### A "selected" state must not be painted like a "hover" state

**Reported four times, across two different components.** Now a hard rule in
CLAUDE.md.

*The mega-menu column.* It marks the chosen category, and pointing at a
category is also what chooses it. With selection expressed as a **filled**
background (`#EDEFEB`), the fill stayed behind after the pointer left — so the
column permanently had one row that looked hovered, including the instant the
panel opened and nothing had been touched. An earlier pass tried making hover
and selected *different* fills, which did not help: the problem was never that
they matched, it was that selection was painted in the one visual language a
pointer owns. Now a wash means only "the pointer is here, right now", and
selection is the leading brand bar, the ink colour and the arrow.

*The primary nav underline.* Same bug, and it survived two rounds of me
measuring the wrong thing. Both earlier investigations found every underline at
`scaleX(0)` and concluded the navbar was fine — but they were run on the home
page, where **no category is current**. On a category page one tab carries a
solid `#DCC498` bar permanently, and it was drawn *pixel-identically* to the
hover bar. Nothing was stuck; "you are here" was simply written in the
pointer's handwriting.

Current is now a solid full-width brand bar; hover is a **thinner, half-opacity
white** bar. Neither can be mistaken for the other, and hovering the current
tab keeps the current treatment.

**Two lessons for whoever hits this next.** Reproduce a state-dependent bug on
a page where the state actually exists — a nav "active" bug is invisible on a
page with no active item. And when measuring hover states through the browser
pane, **park the pointer somewhere neutral first**: an automation cursor left
sitting over the nav reported a phantom stuck underline on a tab that was
simply under the mouse.

### Don't reach for `requestAnimationFrame` to kick off a transition

The standard "next frame" trick for starting a CSS transition does not fire in
a backgrounded tab, so the pick-up stage of the add-to-cart flight was skipped
entirely there — and worse, the class could land *after* the throw had already
removed it. `void el.offsetWidth` forces the style flush synchronously and has
no such dependency. This is also why the browser pane is a poor place to verify
mid-animation state: it reports `visibilityState: "hidden"`, so transitions are
registered but never tick.

---

## 9. Resolved

### Full-site UX pass, 2026-07-22

A scenario sweep over all 130 pages and every interactive flow. What it found
and what changed:

- **The checkout summary was static and contradicted the cart.** Its line
  items and totals were baked at build time, so a basket worth EGP 60 was
  checked out against a printed **EGP 322.50** beside two products the shopper
  had never added — while the cart drawer *on the same page* showed the right
  figure. It now carries the cart page's own hooks (`data-cart-lines`,
  `data-cart-subtotal`, `data-cart-total`, `data-cart-discount-row`), so
  `renderCart` owns every figure on both pages. `syncPointsUI`'s parallel
  `data-base-total` mechanism is gone with it — there was one renderer to keep
  correct instead of two to keep agreeing. Verified: cart and checkout now
  print the same subtotal and total for the same basket.

  **Deviation this introduces, flagged rather than silently taken:** reusing
  the cart's `cartLineHTML` means the checkout summary rows now carry a
  `−/n/+` stepper and `حذف`, where the Figma summary is read-only. Editing
  quantities at checkout is a common pattern and it is what makes a second
  renderer unnecessary — but it *is* a design change, and the alternative
  (a dedicated read-only checkout renderer) is exactly the duplicate-source
  problem that produced the EGP 322.50 in the first place. Designer's call.
- **Checkout let an empty basket through.** The cart page had disabled its CTA
  on an empty or below-minimum basket since the minimum-order work; checkout
  never got the same guard, so empty → checkout → thank-you was reachable. The
  CTA now carries `data-cart-checkout` and is gated by the same code path.
- **Site search did nothing at all.** The masthead magnifier opened a modal
  whose input only took focus — no handler, no results, no empty state — and
  whose five "الأكثر بحثاً" chips were all links to the same category page.
  Now a real client-side search (see §3 for the two deviations it introduces).
- **"أضف الجميع الى السلة" was a dead button.** The frequently-bought-together
  block's rows carried no product data, so `productFrom()` found no
  `[data-product]` host and the handler returned silently — the *same* defect
  the upsell rail had already been fixed for. Rows are now `[data-product]`
  hosts, the button has its own `data-bundle-add` handler (it adds several
  products, so it could never have gone through the single-product one), and
  the total answers the checkboxes instead of quoting a price for something
  you just declined. Verified: what the total promises is exactly what lands.
- **113 pages carried an empty `<h1></h1>`.** `page_header("")` is called by
  product, blog, account and auth pages, which title themselves further down.
  It emitted the heading anyway, so those pages had two h1s, the first silent.
  Now emitted only when there is a heading.
- **The home page had no `<h1>` at all** — its outline started at h2, because
  the hero is banner artwork. Given an `sr-only` h1.
- **Eleven pages skipped h1 → h3.** Account cards became h2 (they are the
  page's top-level sections); the listing grids, blog list and branch panels
  got `sr-only` h2s. The branch one doubles as the governorate name, which the
  tab button alone was not exposing to heading navigation.
- **No page had a skip link**, past a three-band header with a mega-menu.
- **Carousel dots failed WCAG 2.2 AA (2.5.8).** 10×10 controls with 8px gaps —
  centres 18px apart, so they failed both the 24px floor and the spacing
  exception that would otherwise excuse them. They now carry a transparent
  24×44 hit area (a `::before` overlay, not padding, which would have pushed
  the dots down). The `gap-2` utility had to come *off the markup* — it ties
  with `.carousel-dots` on specificity and won on emit order, the trap already
  documented in `CLAUDE.md`.

  **The gap and the dot size are one decision, not two.** What 2.5.8 actually
  constrains is the *centre-to-centre* distance: `dot width + gap >= 24`. That
  budget was first paid entirely out of the gap (10px dot, 14px gap) and read
  far too airy — Ahmed pushed back on exactly that. It is now paid out of the
  dot instead: **14px dot, 10px gap**, same 24px centres, same compliance, and
  a gap back near the original 8px feel. Do not tighten the gap again without
  widening the dot by the same amount. Verified by hit-testing rather than by
  computed style: 11px off-centre still hits (the 24px band), 20px above and
  below still hits (the 44px band), and 18px off-centre lands on the
  neighbouring dot — adjacent, with neither a dead zone nor an overlap.
- **Three controls had no focus indicator.** The global ring is on a
  `:where(...)` selector — zero specificity by design — so Tailwind's
  `outline-none` (0,1,0) beat it on the search box, the footer newsletter
  input and the listing sort select. Re-armed on selectors that outrank a
  single utility class. Any new `outline-none` needs the same treatment.
- **The password reveal was a 20×20 target**; now 44×44 around the same glyph.
- **No form field on the site had `autocomplete`.** A browser or password
  manager could not fill one box of the ten-field checkout. Tokens are now
  inferred from the field names in `components.py` (the names were already
  semantic), so a field cannot be added later without one. Register passes
  `new-password` so a manager offers to generate rather than fill.
- **No page had Open Graph, theme-color or canonical.** Storefront links get
  shared on WhatsApp constantly in Egypt and rendered as bare grey URLs.
  og:/twitter:/theme-color now ship on all 130 pages.
- **Three product names were damaged by the scrape** — see §1.
- The cart order-note textarea had a placeholder and no label.

**Empty cart, and a second ungated CTA (Ahmed, 2026-07-22).** The empty cart
was a bare centred `<p>` reading `سلتك فارغة.` — a dead end with nothing to
look at and nowhere to go. Rebuilt to the **same shape as the favourites
empty state** (glyph tile, heading, one supporting line, one CTA) reusing its
exact `تصفح المنتجات` label, so the build's two empty states read as one idea.
It renders in three containers now — drawer, cart page, checkout aside — and
is sized to survive a ~310px column; verified at 0 overflow in all three.

Fixing it surfaced the same defect class as the checkout CTA, on the cart page
itself: `أطلب الآن` (the big 332×54 primary) chose between a disabled
`<button>` and a live `<a>` **at build time**, from the seeded catalogue
subtotal, and then never changed. So it sat fully live over an empty basket
while the drawer's own smaller CTA beside it was correctly greyed out. The
shortfall warning had the same problem. Both are now always rendered and
gated at runtime by `data-cart-checkout` / `data-cart-warning` +
`data-cart-shortfall`. `MIN_ORDER` left `cart.py` with them — the minimum is a
runtime rule, so `scripts.js` holds the only copy rather than two that can
drift. Verified across all three states: empty → both CTAs blocked, warning
hidden; EGP 72.50 → both blocked, warning shows EGP 77.50 remaining; EGP
292.50 → both live, warning hidden.

**Not** a regression, though it looked like one twice, and both are traps for
whoever tests next:

- The **cart badge froze at a stale number** and a `.fly-ghost` stranded in the
  DOM — reproducible only while the automation pane reports `0×0` and
  `visibilityState: "hidden"`. In a correctly-sized frame the badge stayed in
  sync through rapid clicks, off-screen sources and a scroll mid-flight. With
  `innerHeight === 0` the flight's destination clamp degenerates. Measure
  interactions inside a **sized iframe**, never the top-level automation pane.
- The **sweep reported 110 contrast failures** in the injected chrome. The
  Play CDN does not generate utilities for scripts.js-injected markup inside
  an offscreen iframe, so `text-white` never applied and every footer link
  read as dark-on-dark. In the real document it is white on `#062B1C`. The old
  "0 failures" baseline was 0 partly because the footer had not been injected
  yet at 140ms. **The sweep can only speak for build-time markup** — scope it
  to `main` and check the chrome in a real page.

- **Arabic product names — solved.** The WooCommerce Store API only ever returns
  English names (`?lang=ar`, `Accept-Language: ar` and `X-WPML-Language: ar` all
  return English). But the Arabic storefront *server-renders* names into its
  Next.js RSC flight payload at `https://www.abuauf.com/ar/category/<slug>`,
  keyed by the same product slug the Store API returns. Category routes only
  render their first page, so the remainder were fetched per product from
  `/ar/products/<slug>`. Coverage is **99/99**, stored as `nameAr` in
  `catalog.json`. Scripts: `fetch_arabic_names.py`, `fill_missing_names.py`.
  The public routes are `/ar/category/<slug>` and `/ar/products/<slug>` —
  **not** `/product-category/…`, which 404s.

- **Filters and nav routes now work over real data.** Every `/shop/<slug>` used
  to resolve to `shop-category.html`, which shows coffee — tapping `المكسرات`
  showed coffee. Category chips now filter client-side over the cards already in
  the DOM (no fetch, still works from `file://`), verified: all 9 chips return
  only their own category with counts matching `catalog.json` exactly
  (12/8/12/12/8/12/8/11). Nav destinations went from 1 to 14.

- **The cart is real state.** `[data-add-to-cart]` previously had no handler at
  all. See `CLAUDE.md` for the `window.abuaufCart` API and the `cart:change`
  event contract.

- **Favourites are real state.** The heart on the product card was inert markup
  — **184 buttons across 7 pages with no handler anywhere in `scripts.js`**.
  There is now a `window.abuaufFavs` store built to the same contract as the
  cart (localStorage `abuauf:favs`, `favs:change` event, no fetch), and
  `my-account-favorites.html` renders from it instead of hard-coding six
  products. Saved state is carried by `aria-pressed` alone so the accessible
  state and the painted state cannot drift; `styles.css` swaps the glyph off
  that selector. The page ships the whole catalogue hidden and reveals what is
  saved — the same "filter what is already rendered" approach the listing chips
  use, which keeps card markup in `components.py` alone. The six products the
  page used to hard-code are now `FAVS_SEED`, so a fresh browser sees the same
  design. Verified: 6 seeded → toggle off → 5, persists across pages, empty
  state at 0, hearts 44×44, 31/31 sweep still clean.

- **Two dead "اضف" buttons in the cart drawer.** The upsell rows carried
  `data-add-to-cart` but had no `[data-product]` ancestor, so `productFrom()`
  returned `null` and the handler returned silently — the buttons did nothing
  at all. Same class as the dead nav routes. Both rows are now `[data-product]`
  hosts with real catalogue ids.

- **A fabricated product was on display in the cart drawer.** The first upsell
  row was `مارشميلو بطيخ - 60 جرام` at EGP 30 — it matches **no product in
  `catalog.json`** and was illustrated with the photograph of a *different*
  real product (`قراصيا بدون نواه`, id 1445). Replaced with a real catalogue
  item at the same price (`كرانبيري - 25 جم`, id 1631) so the layout is
  unchanged. The code comment above it claimed "real catalogue items", which
  was true of the second row only.

- **`CART_SEED` used barcodes as product ids.** The two seeded lines were keyed
  `"6223006310759"` and `"2000102000000"` — barcodes lifted off the image
  filenames, matching no product card's `data-id`. Because `Cart.add()` dedupes
  on id, adding either seeded product **from its own card created a second line
  for the same product** instead of incrementing the first. Reproduced in the
  browser, then fixed to the real catalogue ids `1431` / `1445` and re-verified
  (qty 1 → 2, one line). **Any future seed must use catalogue ids.**

- **The brand logo was the wrong artwork.** `logo-abuauf-white.svg` was five
  paths all filled white — **the green leaf was missing entirely** — and it was
  drawn at 180×60 (aspect 3.0) against the real mark's 3.91, so it was both
  oversized and the wrong shape. Replaced with the client's own asset,
  `abuauf.com/images/logo_white.webp` (524×134), which carries the leaf in
  **#4AA948** (sampled from the file). Now 120×31 in the masthead, matching
  live exactly. The mobile masthead and drawer had also inherited the stretched
  3.0 box (132×44, 110×36) and are now 132×34 and 110×28; the footer's 180×46
  was already the correct aspect and only needed the asset swapped.

- **`icon-leaf.svg` did not exist.** All 8 mega-panel category bullets were
  broken images on every page, and the reference carried
  `onerror="this.style.display='none'"` so they failed **silently** — the build's
  asset check never saw it because the reference lives in `scripts.js`, not in
  generated HTML. The icon is now drawn from the brand mark's own leaf in
  #4AA948, and the `onerror` swallow is gone so the next missing asset is
  visible. **The leaf icon is in-house artwork** derived from the client's logo;
  it is not a Figma export and should be replaced if the designer supplies one.

- **The language switch only ever applied to the page you clicked on.**
  `translateDocument()` was called from `repaintForLang()` alone, which runs on
  the toggle click — **never on page load**. So navigating with English stored
  gave you English chrome (rendered through `t()` at render time) over entirely
  Arabic page copy. Measured coverage in English mode was **17–43% of visible
  text nodes, ~26% average**. Split out as `applyLangToContent()` and called on
  boot as well; coverage is now **59–95%, ~75% average**. The remainder is
  genuine prose with no English source (FAQ answers, About copy, blog posts)
  plus Arabic-only branch names and addresses.

- **Listing filter chips now translate**, using the catalogue's own English
  category names copied verbatim from `catalog.json` — real client data, not
  translations written here.

- **The sticky nav never actually stuck.** `initStickyNav` added Tailwind's
  `fixed`, but the bar's base classes include `relative`; both are single-class
  selectors, so specificity ties and **source order decides** — Tailwind emits
  `.relative` after `.fixed`. The classes were being applied correctly all
  along, they just lost the cascade. Now driven by
  `[data-navbar][data-stuck="true"]` in `styles.css` (0,2,0 beats 0,1,0),
  positioned with `inset-inline` so it holds in RTL. **Same family as the
  `[hidden]` and `xl:` CDN traps** — when a utility silently loses, author the
  rule in `styles.css`.

- **Cart line rows overflowed 13px at 320.** Stepper (122) + `حذف` (24) + gap
  (8) came to 154 inside a 141px column. The documented "31/31 clean" baseline
  missed it because that sweep happened to run against an **emptied cart**, so
  no line ever rendered — worth remembering when quoting the sweep: seed the
  cart first.

- **Product photos are cut out, not sitting on a white tile.** 101 of 110 files
  arrived from the client's CDN as opaque photos on a white studio sweep, and
  the card plate is `bg-interaction-base` (#EDEFEB — the same value the live
  site uses), so each one drew a white rectangle inside the beige plate. The
  handful that shipped with an alpha channel looked right, which is what made
  it obvious. `build/isolate_products.py` flood-fills near-white **from the
  border only**, so white *enclosed* by product — packaging, labels,
  highlights — survives; a naive "all white becomes transparent" pass punches
  holes through bags. Edge pixels get an alpha ramp so there is no halo.
  Idempotent, and the originals are in git. 102 isolated, 7 already had alpha,
  1 was a lone raisin whose background is legitimately 95% of the frame (the
  runaway-fill guard sits at 98.5% for exactly that reason). **Re-run it after
  any re-scrape.**

- **Icon sizes are wrapper-driven now.** Every glyph in `ICON` is
  `w-full h-full` + `currentColor`, so the wrapper decides size and colour.
  They used to carry their own `w-4`/`w-5`/`w-6` and silently fight it: the
  masthead chevrons sat in a `w-6 h-6` span but drew at 16px, the breadcrumb
  arrows drew at 20px inside a 16px box and overflowed, and `menu` was
  hardcoded `width="31" height="30" stroke="white"` so it ignored both.
  Masthead chevrons are now a true 18px at stroke-width 2.4 against 16-18px
  labels.

- **The mega-menu caret eased instead of snapping.** It was flipped with an
  inline `style.transform`, which competed with the `transition-transform`
  utility. `.chevron` in `styles.css` owns the transition and the rotation,
  and every chevron on the site shares it.

- **Selected vs hovered are now distinguishable in the products panel.** Both
  painted the identical #EDEFEB, and because hovering a category also
  *activates* it, the whole column read as permanently hovered. Hover is a
  faint wash; selected is a tinted surface with a brand-green bar on the
  leading edge and a revealed arrow.

- **The Christmas tree is gone** — it was a seasonal badge on المكسرات
  (`nav-nuts-badge.png`, now deleted). **The discount glyph moved to the right
  of its label**, which in RTL means rendering it *before* the text.

- **A shared interaction system** lives at the end of `styles.css`: one easing
  token (`--ease-out`), two shadow tokens, and classes for card lift
  (`.product-card__*`), button press (`.btn-elevate`), tile shadow
  (`.tile-lift`) and link underline sweep (`.link-sweep`). Durations are
  120-350ms. All of it collapses under `prefers-reduced-motion: reduce`.
  Prefer extending these over inventing per-component hovers.

- **Fly-to-cart / fly-to-favourites.** This is what the `cart:change` and
  `favs:change` event APIs and the keyed reconcile were built for. `flyTo()`
  clones a bit of the page onto a fixed-position ghost and arcs it to a
  destination; add-to-cart sends the product image to the cart button,
  favouriting sends a filled heart to the account button. A ghost clone rather
  than moving the real node, because the card must stay put and keep working,
  and a fixed ghost is immune to whatever scroll container it started in.

  **The badge is held, the store is not.** `badgeHold` freezes the *displayed*
  count while a ghost is in flight so the number ticks up on landing rather
  than before the item has left. The mutation happens immediately, so state
  and display can never desync — only the paint lags, by ~720ms. Verified:
  mid-flight the store reads 3 while the badge still reads 2; on landing both
  read 3 and the ghost is removed. There is a 1400ms belt-and-braces timeout
  because a backgrounded tab may never fire `onfinish`, and a stranded ghost
  would sit over the page forever.

  Removal never flies — only additions. Under `prefers-reduced-motion` there
  is no ghost at all and the badge updates immediately.

- **The account button gained a favourites counter** (`[data-fav-count]`), so
  the heart has somewhere to land and "the number goes up" is true for
  favourites as well as the cart.

- **New cart glyph.** A solid shopping bag with a stroked handle, replacing a
  Figma-exported basket that carried `preserveAspectRatio="none"` and a
  hardcoded fill — so it neither inherited colour nor scaled honestly. Now
  inline (`ICON.cart`) rather than an `<img>`, so it inherits `currentColor`
  and is wrapper-sized like every other glyph. The cart buttons set
  `text-[#163300]` explicitly; without it the glyph inherited the body text
  colour rather than the brand green.

- **Scroll reveal** on the home and product page sections — the single biggest
  contributor to the site feeling current, and cheap: one IntersectionObserver,
  unobserved after firing. Anything already on screen at load is revealed
  *without* animation so the fold never animates in after the fact.

  **The hidden state is gated behind `.js-reveal`**, which `scripts.js` adds to
  `<html>` only once it runs. Without that gate a JS failure would leave every
  section stuck at `opacity: 0` — invisible content is a far worse failure than
  unanimated content. Verified: all 8 home sections reveal on a full scroll,
  none stranded, and nothing is ever invisible while on screen.

  **When sweeping, force-reveal first** — `d.querySelectorAll('[data-reveal]')
  .forEach(el => el.setAttribute('data-reveal','in'))` — or below-fold sections
  are measured at opacity 0. Doing this raised the checked-node count from
  ~4,500 to ~5,300.

- **`site/Abu-Auf-flags.webp` is cut out too.** It renders inside an
  `info_card`, whose surface is #EDEFEB, so its baked-in white drew the same
  box the product photos did. `isolate_products.py` now takes explicit paths
  for exactly this. **Do not run it on the hero banners or the export-page
  photos** — those are displayed on white, where a white background is correct
  and cutting it out only costs image quality.

- **The Figma footer carries a "Web Design by MITCH DESIGNS" credit.** Retained
  at the client's request — do not remove it again.

### Text fields draw no focus ring (Ahmed, 2026-12-07)

The global `#163300` focus outline + white halo is no longer drawn on any
text-entry field (inputs other than checkbox/radio/range/buttons/file, and
textareas) — one rule after the global ring in `styles.css`. Browsers match
`:focus-visible` on every click into a text field, so it showed as a dark
second border on every click. Fields keep their own focus cue (the caret, a
bordered field's own darkened border, the header search's focus-within
ring). Buttons, links, selects, radios, checkboxes and switches keep the
ring for keyboard users.

### Checkout pickers are bottom sheets on phones (Ahmed, 2026-12-07)

The branch picker and the day/time picker slide up from the bottom edge below
xl (the site's sheet breakpoint), with the grab handle, 22px top corners and
85dvh cap the other sheets use; from xl they stay the centred dialog. One
markup, CSS only (`.modal-shell--sheet`); open, close, Escape and
tap-outside are the unchanged `.modal-shell` plumbing.

### Drawer delivery line — a line icon, not the 3D scooter (Ahmed, 2026-12-09)

**Superseded 2026-12-22:** the line left the drawer with the conversion pass, and
`ICON.delivery` with it. Kept as history.

The cart drawer's "توصيل خلال 60 دقيقة" line now uses Hugeicons
`delivery-truck-01` (free set, MIT, inlined as `ICON.delivery` in
`scripts.js`, `text-cta`, 24px) instead of `spec-delivery.png`. The 3D scooter
read as an unrecognisable blob at 24px. The truck is mirrored with
`rtl:-scale-x-100` so it faces the reading direction in both languages. The
scooter PNG still serves the home page's spec cards, where it is shown large.
This is the site's first Hugeicons glyph; the rest of `ICON` is Figma exports.

### One icon library and a custom set (Ahmed, 2026-12-28)

**Everyday icons** are Hugeicons Pro, rounded, all from `build/icons.py`. They
replaced 67 separate drawings with line weights from 0.9px to 3.2px on phones.
Line by default; solid for a selected state and for the bin. The stroke is held
at one thickness at every size (`.hi` in styles.css). The cart is
`shopping-cart-01` (his pick, Figma node 4:2915). The best-seller flame became
`crown`, because the library has no plain flame.

**Custom icons** (`images/abuauf/icons/custom/`) replaced every 3D render and the
points page emoji: thin dark outline, one pale green shape offset behind it, a
leaf where it fits. In-house artwork, after the style of Ahmed's HRMS icons.
Points is a medal, not a coin. `points-small` and `flash-small` are simpler
drawings for 14 to 16px; `points-on-dark` is for the green points card.

**Left alone:** brand, payment and social marks, flags, the gradient leaf, and
the orange offers seal with its twin on the promo chip. The 3D files are still in
`images/abuauf/icons/` but nothing uses them.

**The order page uses the shared tracker** (`order_tracker()`), no longer its own
numbered dots.

**The masthead cart disc is `#0d2419`** from 768px. As `bg-cta` it matched the
header exactly once the CTA became the brand green, and disappeared.

### Language link in the checkout header (Ahmed, 2026-12-28)

Checkout has no utility bar, so the other language's name sits at the end of the
masthead as an underlined link, level with the page's 1100px content; the logo
stays centred. It is the same `[data-lang-toggle]` as everywhere else. Typed
fields survive the switch, because only the chrome is redrawn.
`applyLang()` now repaints the name in every toggle: after a refresh in English
they all still said "English".

### Type and button pass (Ahmed, 2026-12-29)

- Three button sizes replace about twelve heights (30 to 58px). See CLAUDE.md.
- Page titles were 32 or 24 on phones and 48, 36 or 32 on desktop; now 28 / 40.
  Section titles went 32 to 24 on phones so they stay under the page title, and
  32, 36, 42 and 48 to 36 on desktop.
- Product page: price 28, name 32 on desktop; the best-seller line is 500. The
  points label on cards is 500. Category subtitles are 16 regular at most.
- Not taken up: 14px cart prices and 12px tracking labels on phones.
- The wallet is offered at checkout only, and leads the extras there; the note
  sits where it was. `orderTotals()` ignores it on any page without its switch.
- Two causes worth remembering: `[data-roll]` set `position: relative` and beat
  the cart badge's `absolute`; and a rail in a hidden tab measures 0, so
  `applyFit()` has to run again when its tab opens (`track._refit`).
- On phones a card's old price drops its "EGP" so it fits beside the price.

