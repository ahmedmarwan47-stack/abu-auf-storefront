# CLAUDE.md — operating rules for this repo

Read this before touching anything. It is the standing brief; `HANDOFF.md` has
the rationale and history, `DESIGN-NOTES.md` has every open question and
deviation.

## What this project is

A **static Abu Auf storefront**, rebuilt from a Koueider/OrderBase static export
against the Abu Auf Figma (`tQiydoANmIdYWq0IfmTsMz`) and, increasingly, against
the live site at **abuauf.com**. 36 core pages plus a generated
`product-<id>.html` for every catalogue product (135 HTML files), Arabic-first,
right-to-left. (Counts in the older notes below still say 31/130 — that figure
went stale several pages ago; `len(PAGES)` in `build/build.py` is the truth.) No framework, no server — plain HTML + a build-time Tailwind
stylesheet + vanilla JS.

Abu Auf is the client; we have rights to their assets.

**Status:** rebrand complete, mobile pass complete, cart **and favourites** are
real state with event APIs, listing filters and nav routes genuinely work, and
the chrome is measured against the live site. The product page carries a
reviews section with a working write-review modal, the mobile drawer can sign
out, the points page has a history, and checkout offers a signed-in shopper
their saved addresses instead of a blank form. Remaining work is in
`DESIGN-NOTES.md` under "Open questions" and "Blocked on client data".

## Hard rules

1. **Never hand-edit `static-export/*.html`.** They are generated. Edit
   `build/` and run `python3 build/build.py`. The next build silently
   overwrites anything you type into the HTML.
2. **Changes must reflect site-wide.** An explicit client requirement. Shared
   markup goes in `build/components.py`; chrome (header/footer/overlays/cart) in
   `static-export/scripts.js`; tokens in `tailwind.config.js`. Never
   copy-paste between pages.
3. **Arabic-first, RTL.** Every page is `<html lang="ar" dir="rtl">`. Use
   logical properties (`ms/me`, `ps/pe`, `start/end`, `inset-inline`) — never
   `left`/`right`. New user-facing copy is Arabic. Latin runs get `class="latin"`.
4. **Measure, don't eyeball.** Design values come from Figma *variables*
   (`get_variable_defs`) or from measuring the live site in the browser. Several
   "it still looks bigger" rounds in this project were resolved only by opening
   abuauf.com and reading computed styles off it. Do that.
5. **Verify in the browser** — see "How to verify" below. Do not trust that a
   config change took effect.
6. **Real data over invented data.** If it can be fetched from Abu Auf's
   endpoints, fetch it. Anything you write yourself is placeholder and goes in
   `DESIGN-NOTES.md`. This has teeth: branch phone numbers, product compare-at
   prices and English prose were all left *missing* rather than invented.
7. **Don't silently "fix" the client's design system.** Flag deviations in
   `DESIGN-NOTES.md`. Sanctioned exceptions: colour contrast, and matching the
   live site where it differs from the Figma.
8. **Never paint a "selected" state the way a "hover" state is painted.**
   This has been reported four times across two components. If pointing at a
   thing also selects it, an identical treatment makes the survivor look stuck
   under a pointer that left. Selected gets weight, a marker bar, ink colour;
   hover gets a transient wash. See `.nav-underline` and `.mega-cat`.
8. **Report failures honestly.** If something doesn't work, say so with the
   output.

## Three editing layers

**Runtime — no rebuild, refresh is enough:**

| File | Owns |
|---|---|
| `static-export/styles.css` | base styles, tabs, accordions, drawers, sheets, carousel |
| `static-export/scripts.js` | header, footer, mega-menu, cart store, i18n, all overlays |

**Build-time — `python3 build/build.py`:**

- `build/components.py` — single source of truth for shared markup
- `build/catalog.py` — data access, price/name formatting
- `build/pages/<name>.py` — one per page; `_`-prefixed are shared layouts
  (`_listing`, `_auth`, `_account`, `_legal`, `_geo`, `_posts`)

The build fails loudly on any unresolved asset reference. Keep it that way.

### Three systems inside `scripts.js` worth knowing before you edit it

**Cart store** — `window.abuaufCart`, persisted to `localStorage` under
`abuauf:cart`. `add/setQty/remove/clear/items/count/subtotal/find`. Every
mutation dispatches `cart:change` on `document` with
`{reason, product, items, count, subtotal}`. The renderer is a **keyed
reconcile, not an innerHTML swap** — rows keep their DOM nodes so animations and
focus survive. Don't "simplify" it back to innerHTML; that breaks the
micro-interaction work it exists for.

**Favourites store** — `window.abuaufFavs`, `localStorage` key `abuauf:favs`,
built to the same contract as the cart: `add/remove/toggle/has/items/count/
clear`, every mutation dispatching `favs:change` with
`{reason, product, items, count}`. Saved state is expressed by **`aria-pressed`
on the button and nothing else** — `styles.css` swaps the heart glyph off that
selector, so the accessible state and the painted state cannot drift. It
deliberately does not use the `hidden` attribute (see the `[hidden]` trap
below). `my-account-favorites.html` ships the whole catalogue hidden and
reveals what is saved, the same way the listing chips filter cards already in
the DOM — so card markup stays in `components.py` alone.

**A product sold in several sizes cannot be added from a card.** `sizes` in
`catalog.json` holds real sibling SKUs at real different prices, so
`product_card()` swaps the add button for an `اختر الحجم` link to the product
page (same box, same 44px) and emits `data-sizes="N"`. The runtime rule is in
the add handler and is about the DOM, not a list of ids: a `[data-product]`
host that declares `data-sizes` and has no `[data-size-chips]` inside it does
not add — it routes. The product page passes that test because its chips
repoint `data-id`/`data-price` at the chosen SKU. See DESIGN-NOTES §3.

**Mix-and-match offers ("كوّن عرضك")** — `build/bundles.py` is the only
place an offer is defined: one fixed `price` for `size` units spread across
its flavours any way the shopper likes (the smart-light bundle mechanic). The
offer page is **the base SKU's product page**, `product._render(p, offer=b)`,
with only the purchase controls swapped for `offer.builder_html()` — never fork
the layout, or the offer silently loses whatever the product page gains next.
`bundle_card()` leads the shop grid and home offers rail and is **not** a
`[data-product]` host. `initOffer()` repaints server-rendered rows (never
innerHTML), keeps the draft under `abuauf:offer:<slug>`, and adds ONE cart line
`offer:<slug>:<mix>` carrying `mix`/`offer`, printed by `offerMixHTML()`. Real
photos only — DESIGN-NOTES §1. The builder (Ahmed, 2026-12-22, his
Figma of 2026-12-23): one line with كوّن عرضك, the count and the per-flavour cap
(there is no "clear all"), then **same-size outlined white flavour boxes, no
panel around them** (2 a row under 360px, 3 above; a short last row is CENTRED, so
flex-wrap, not grid; photo, short name, stepper stacked; picked = ink outline
+ bold name, Mark 2026-12-28) — then the CTA, full width. **The slots live in the bar
only and are the
progress bar**: one box per unit, filled with the picked flavour's photo; above
`MAX_SLOTS` (6) they become a count. Short of a full bundle the CTA is
`aria-disabled`, not `disabled`, and scrolls to the flavours. The bar is always
up on phones (there is no in-page CTA and no bottom nav on this page) and, from
`lg`, whenever the in-page CTA is off screen.

**Product page order** (Ahmed's Figma, 2026-12-23; offers included) — name,
price, pack size, then ONE row of rating (one star, `rating(one=True)`) + proof line + points. That row is
`flex-wrap-reverse`, so the points pill wraps ABOVE the rating when the column is
narrow and never gets a line of its own on a wide one. The details panel is
`#F7F7F7` at `lg`. Below it: shop-more rail, recipes, reviews, recently viewed.

**Free gift with every pack** — `GIFT_OFFERS` in `build/catalog.py` maps a
product id to the ids its gift can be chosen from; `gift_picker()` renders the
radios on that product's page, and the card for it routes (`data-has-gift`,
`اختر هديتك`) the way a multi-size card does. The gift is **a `gift` field on
the product's own cart line**, never a line of its own: it follows the
quantity, costs nothing, and keeps the line's id so cards and steppers still
find it. `productFrom()` reads the checked radio, so every add path carries it;
`initGiftOffer()` restores the held gift on arrival and swaps it via
`Cart.setGift()`. The offer is invented placeholder — DESIGN-NOTES §1.

**Any seeded product must be keyed by its `catalog.json` id**, not its barcode.
Both stores dedupe on id against the `data-id` on product cards; a barcode key
silently creates a second line for a product already in the cart.

**Card stepper** — once a product is in the cart, its card swaps the add button
for a `−/n/+` control (`[data-card-stepper]`, `[data-card-step]`,
`[data-card-qty]`). It is not separate state: `syncCardSteppers()` runs on every
`cart:change` and reads the store by the card's `data-id`, so every card for the
same product stays in step, the drawer and the cards agree, and a reload
restores it. Stepping below 1 removes the line and the add button returns. **Only the add button flies the
product in; `+` and `−` never do** (Ahmed, 2026-12-22, reversing the earlier
"every + repeats it"): the number rolls and the badge ticks at once. Same rule
on the product page (first `+` only) and nothing flies from inside the cart.
`−` is bare and turns into the bin at 1; `+` carries the CTA fill; `+` is on the
right in both languages. The control and the add button carry the **same `basis-[104px]`** so they
wrap identically and the card never changes height on the swap; read the `basis`
vs `min-width` note in `DESIGN-NOTES.md` §8 before touching those numbers.

**Phone navigation (below `md`)** — `bottomNavHTML()`: الرئيسية, المنتجات,
السلة, حسابي, المزيد (Ahmed, 2026-12-23). السلة is the middle one, on a raised
yellow disc with a dark badge. حسابي is a plain `[data-account-link]`: the
dashboard signed in, the sign-in page signed out. There is no hamburger and no masthead cart on phones; the header is
logo + search. المنتجات and المزيد open `.nav-panel`s that sit ABOVE the bar (never
`.tab-panel`, which is the home and branches tabs: sharing it once hid them all).
Its icons are Hugeicons Pro, rounded (Ahmed's Figma): `TAB_ICON` holds the
stroke drawing (at rest) and the solid one (current tab) of each; CSS shows one.
The cart never is the current tab, so both of its states are the same drawing.
المزيد holds the support links, the language and sign-out, nothing from the account.
**One thing owns the bottom edge at a time:** the nav is not rendered at checkout
or on an offer page, and steps aside for the buy bar (`html.buybar-shown`) and
the keyboard (`html.kb-open`). The cart and the panels push one history entry so
Back closes them, and make the page behind `inert` (`holdPage()` /
`releasePage()`) — any new way of opening or closing an overlay has to go through
`openOverlay()` / `closeOverlay()` or that bookkeeping breaks.

**Cart drawer = cart sheet** — one node, `[data-drawer="cart"]`: a side drawer
from `md`, docked to the bottom on phones by CSS alone. Lines are
`cartLineCompactHTML()` there and `cartLineHTML()` on the cart page. Lines, ONE
rule, suggestions, then a foot with the total and one button that never scrolls
away; under the minimum the button itself says what is missing. No promo field,
no free-delivery bar, no "مواصلة التسوق" (Ahmed, 2026-12-22; the bar is still on
the cart page). A suggestion that is in the basket is never
in the suggestions row too (Ahmed, 2026-12-23): `syncUpsell()` runs on every
`cart:change`, and the cart line is the only place its quantity changes. Do not
put a stepper back on `.mini-card`.

**Button sizes** (Ahmed, 2026-12-29) — every text button is `.btn-main` (56px,
20px text), `.btn-std` (44/16) or `.btn-small` (36/14), all in `styles.css`.
They own height, text size and centring; markup gives colour, width and `px-*`
and never `py-*`, `min-h-*` or `text-*`. Titles: page 28 on phones / 40 desktop,
section 24 / 36, product name 24 / 32 with its price 24 / 28.

**Checkout below `lg`** (Ahmed, 2026-12-29) — sticky header with a back arrow
(`[data-checkout-back]`: where the shopper came from, else the cart) and the
order button fixed to the bottom (`.checkout-bar`).

**Buy bar** — `.sticky-buybar`, shared by the product and offer pages, always
from the BOTTOM: on the edge below `lg`, a floating card (880px at most, 24px up)
from `lg`. No counter on phones, so the name gets the room, on two lines if it
needs them. Placement is all in `styles.css`; `buyBarSwitch()` owns when it shows.

**Motion** — `flyTo(source, target, ghostHTML?, opts?)` arcs a fixed-position
clone to a destination and resolves on landing; `pulse(el)` is the landing beat.
The flight is **two stages**: a *pick-up*, where the ghost stays put and
condenses into a small rounded shadowed white tile (`opts.card`, optionally with
a `+n` chip via `opts.tag`), then the throw. The tile **keeps** its gathered
scale for the whole flight — `is-picked` stays on; removing it mid-flight makes
the ghost swell in mid-air. Keep the stages separate — a single keyframe list that
both grows and travels has to compromise its easing and the throw starts before
the eye has found the object. The pick-up is a CSS transition on an inner
`.fly-ghost__plate`, kicked off with `void ghost.offsetWidth` and **not** `rAF`,
which does not fire in a background tab. The destination is clamped into the viewport, so a
click that lands before `[data-sticky-actions]` has stuck does not throw the
item off the top of the screen.
**Every quantity goes through `rollTo(el, value, dir?)`** — an odometer: the
old number rolls out and the new one in, up or down, drawn by `[data-roll]`
pseudo-elements while the element's own text (written first) stays the truth
for anything that parses it. A new counter must use it, not set `textContent`.
`badgeHold` freezes the *displayed* cart count while a ghost is in flight so
the number lands with the item — the store mutates immediately, only the paint
waits, so the two can never desync. Everything checks `reduceMotion()` first.
The shared interaction system (easing token, shadow tokens, `.btn-elevate`,
`.product-card__*`, `.tile-lift`, `.link-sweep`, `[data-reveal]`) is at the
foot of `styles.css` — **extend those rather than inventing per-component
hovers.**

`[data-reveal]` is applied to **every `<section>` on every page**, injected
centrally by `_with_reveal()` in `components.py` — not hand-placed per page, so
the entrance stays one decision. Sections that already carry the attribute are
skipped.

Its hidden state is gated behind `.js-reveal`, which JS adds to `<html>` at
runtime. Never move that into the markup: if JS fails, the page must degrade to
*unanimated*, not *invisible*. For the same reason `initReveal` carries a
**2.5s failsafe** that reveals anything still pending — `IntersectionObserver`
does **not** fire in a hidden or backgrounded document, and now that the reveal
covers the whole site, an observer that never reports would leave most of every
page faded out. Worst case is no animation, never no content. Don't remove it,
and don't replace it with rAF or a scroll listener — both are throttled in
exactly the case it exists to cover.

**When running the sweep, force-reveal first** (the snippet in `HANDOFF.md` §5
does this) or below-fold content is measured at opacity 0 and the run is
meaningless.

**Product reviews** — `reviews_section()` builds the block; `initReviews()` in
`scripts.js` runs it. **Submitting a review only confirms it** — the sheet swaps
its form for a "received, will appear after review" panel (`[data-review-done]`)
and nothing is written or added to the list, by client request (2026-10-14).
The same sheet rates a **delivered order as a whole** — one "قيّم طلبك"
button per order in the order drawer, never one per product
(`[data-review-order]`, `order_review_btn()` in `_account.py`). The sheet then
shows the order (photos, number, date) at its head and asks about the order;
closing it hands back to that order, as the cancel sheet does. The
"تم إرسال تقييمك" state on the button is DOM-only.
The storage path below is still read on load but no longer written. A written review was stored under `abuauf:reviews` **keyed
by the product's `catalog.json` id** (same rule as the cart and favourites — a
barcode key files it against the wrong product), and folded into the printed
average as a weighted mean over the seeded base rather than replacing it, so
the header rating and the section summary can never disagree. Both rows are
repainted from one place: `[data-rating-sync]` on the header, `[data-review-
summary]` on the section. **The seeded reviews are invented placeholder** and
are the largest block of fabricated content on the site — DESIGN-NOTES §1 before
you extend them. The star input is five BUTTONS in a radiogroup, not radio
inputs: the paint runs from the first star up to the chosen one, which no
`:checked` sibling selector expresses. `aria-pressed`'s sibling contract applies
— `aria-checked` is the state and CSS paints off that alone.

**Checkout is one page and nothing leaves it** (Ahmed, 2026-12-22) — the
whole page grid is one `<form data-checkout-form novalidate>`. The summary
`<aside>` is `contents` below `lg`, so its three parts (items, extras, totals)
are re-placed by `order-*` around the form on phones; never render a control
twice to get a layout. The wallet card alone is MOVED below `lg`, to its own
block above the payment section (`initWalletPlace()`, Ahmed, 2026-12-29). `syncCheckoutFlow()` derives everything shown from what
is chosen (address hidden+disabled for pickup, methods hidden when the wallet
covers the bill, CTA label) — call it after any
programmatic `.checked`, which fires no event. Delivery time/method are
read-only one-line statements ("title • detail", 16px) that never expand, stacked one column (Ahmed's Figma, 2026-12-08): each section's link right beside its title at every width (Ahmed, 2026-12-29); time shows only "خلال 60 دقيقة" with a clock, or the slot with a calendar (`[data-choice-pick]`, "حدد اليوم والوقت" / "اختر الفرع", as on the live checkout) opens the picker directly. Delivering, the method section is hidden and its link ("اختر توصيل من الفرع") appears on the address title row as `[data-pick-proxy]`, which just presses the real one, and once that pick stands the same link (`data-label-back`) restores the default; a card with `data-opens` is committed only by
its picker's confirm (`pendingPick` / `commitPendingPick()`). Submit checks the form with
`reportValidity()`, then the card's own fields, then `amountMoved()` (another tab
changed the basket, code or wallet since the button's figure was painted), then
`placeOrder()`. **A card opens its fields under its own option** (`card_panel()`
in `_payment.py`; the inputs have **no `name`** and are never stored).
`askBank()` is the one stand-in for the gateway: it answers from the card number,
using published test numbers (…9995 no balance, …0002 declined,
any other valid number pays). A decline opens under the fields with **one**
button that finishes the order in cash — no "try another card" button (Ahmed);
touching a field brings Pay back. A gift order gets the same message
without the cash button, and Pay stays. No other card states (Ahmed).
**The promo code is on the cart page and at checkout and nowhere else** — it is
deliberately not in the cart drawer/sheet. It is a **chip** ("أضف كود خصم", Ahmed
2026-12-09): `[data-promo-chip]` opens the field, Escape or an empty blur folds
it back (`setPromoOpen()`), the applied chip replaces both. DESIGN-NOTES §3.

**Saved addresses at checkout** — signed in with addresses on file, the delivery
step is radio cards side by side, wrapping (never a sideways scroll), with a full-width dashed "add new" bar below, and the form is **not
rendered** until that control is pressed; signed out or with none saved, it is
the plain form as always. `initCheckoutAddress()` reads the SAME store the
account page writes (`abuauf:addresses` via `addrAll()`) — never bake a copy
into the page. The block ships `hidden` so a JS failure degrades to the working
form, never to an empty chooser.

**Google sign-in has a second step, and it is not optional.** Google returns a
verified email and a name and **never a phone number**, but the whole account
model is keyed on the mobile — the OTP *is* the sign-in, orders track against
it, the courier calls it. So `Auth.startGoogle()` writes a pending record with
`mobile: ""` and `needsMobile: true`, and the button routes on that flag:
`complete-mobile.html` when true, straight to `verify.html` when the account
already has a number. That decision lives in **one place** (the
`[data-google-signin]` handler), not per button. From complete-mobile the flow
rejoins the shared OTP page every other sign-in uses — `setPendingMobile()`
attaches the typed number to the SAME pending record, so `verifyOtp()` needs no
Google-specific path beyond building the user from the provider profile.
Both pages guard on the pending record and bounce to `/login` without one; that
guard is why the sweep must seed `abuauf:authPending` (HANDOFF §5).

The identity strip on that page is painted from the pending record at runtime,
never baked into the markup, and carries **`data-i18n-skip`** — it shows a
person's name and email, and the i18n walk is keyed on exact Arabic strings.

**Every phone field carries the dial-code picker** (Ahmed, 2026-12-08) —
`phone_field()` defaults to `country_select=True`, Egypt first; the old fixed
`+20` chip is still one argument away. Phone inputs go through `phone_field()`
and nothing else (checkout, gift recipient, contact, profile, login, register,
complete-mobile). The number is `tel-national`; the code is its own field
(`<name>-country`), and a stored local number loses its trunk `0`.

**Shared dropdown** — `initDropdowns()` enhances every `select.select-control`
and `select.country-select` into the sort control's look (trigger + white list
with a check), at **every width**: phones no longer get the OS picker. The
native `<select>` stays the source of truth (value, `required`, change events)
and stays focusable, invisible, so `reportValidity()` still works; the trigger
is a pure paint of it, repainted on `.value =` (instance property hook), option
rebuilds, language switch and `disabled`/`hidden` flips. `data-dd-filter` makes it
typeable (fold-matched, prefix first) through a **search box at the top of
the list**, on place lists and the dial code alike (Ahmed, 2026-12-08). Typing
in the field itself (`.dd-combo`) was tried and reverted on request; the code
is kept behind `const combo = false` in `enhanceSelect()`. Below `md` a filterable list opens as a **bottom sheet** (title, close, search, dimmed page); the empty "اختر" option is never a row. `data-dd-next="<selector>"` chains a sheet to the select that depends on it (governorate → area). The list is **portalled to `<body>`** and stops its own
click/pointerdown/keydown, so a pick inside the header location menu or a sheet
is never read as an outside click. New selects need nothing: give them
`select-control` and they are enhanced. The sort control keeps its own markup
(`initFancySelect`) but now shows its custom list on phones too.

**Search** — the **only** runtime reader of `catalog.json`. `loadCatalog()`
fetches it once, lazily, on first modal open and caches the promise; a failed
fetch resolves to `null` and paints a message rather than hanging. `fold()`
normalises Arabic before matching (`ة`→`ه`, `ى`→`ي`, `أإآ`→`ا`, tashkeel
stripped) — without it `قهوه` returns nothing while `قهوة` returns six. All
terms must match (AND, not OR), prefix matches outrank buried ones, and
`popularityRank` breaks ties. Because it fetches, **search is the one feature
that does not work from `file://`** — everything else still does.

At lg+ the unscrolled masthead has an **open search field**: the header input mirrors into the panel's input and the panel drops down under it in `.is-anchored` mode (initSearch) — one matcher, two entry points. The modal around that matcher is a **top-anchored sheet below `lg`**, capped at
`86dvh` and sizing to its content — the field starts at the top of the screen
because that is the only placement a software keyboard cannot cover. It was
flipped to a bottom anchor once on geometry that looked sound and **a real
handset disproved**; this sandbox cannot test a software keyboard, so do not
move this anchor without a device. (`lg` rather than the `xl` the other sheets
use is a scoped deviation, DESIGN-NOTES §3.) The centred dialog above `lg` is capped at `84vh` so a short
desktop window cannot push its bottom off-screen. The idle panel opens on the
real best sellers via `bestSellersHTML()`, shared with the no-results state and
filled asynchronously from `catalog.json`. A full-bleed `-mx-5` block must be a
**direct child** of a pane that scrolls, or the wrapper in between gets a real
20px horizontal scroll. It is also a **real combobox** (arrow keys, `aria-activedescendant`,
Escape clears before it closes). `fold()` is now defined in terms of
**`foldMap()`**, which folds character by character and keeps an index back
into the original string — that index is what the match highlighter needs and
what a chain of `.replace()` calls cannot give you. Recent searches live under
**`abuauf:searches`**; `abuauf:recent` is the recently-*viewed* product store
and the two must not be confused. `abuauf:searches` is **seeded on a first-ever
visit** so the idle panel is not empty — invented demo data, DESIGN-NOTES §1 —
so anything clearing it must write `"[]"`, never `removeItem`, which reads as a
first visit and brings the seed back. The active row and the scope chips are
**selected** states and are painted accordingly (rule 8): marker bar and ink,
never the hover wash alone. There is no result cap — with no search results
page, capping made matches unreachable and under-reported the count. See
DESIGN-NOTES §3.

**Delivery location** — `abuauf:location` = `{city, area}`, written by the
header dropdown (`[data-locmenu]`, xl+) and the location sheet, both built from
one `locationFormHTML()`. `LOC_TREE` is the live picker's real list. Anything
that names the area paints from `paintLocation()` (`[data-loc-place]`,
`[data-loc-promise]`) — never bake a place into new markup. With no key, the
first page opens the picker over a dimmed page (`body.loc-gate`); any exit
stores the default, so it is one-time. Seed the key before sweeping (HANDOFF
§5). DESIGN-NOTES §3.

**`data-i18n-skip`** opts a subtree out of the i18n walk. The dictionary is
keyed on exact Arabic strings, which is right for chrome copy and wrong for
text the **shopper** wrote — a recent search for `تمر` was being rewritten to
"Dates" because the nav contains that word. Any surface showing user-authored
text needs it.

**i18n** — `t()` for chrome strings and `translateDocument()` for build-time
copy, both keyed off an `EN` dictionary of exact Arabic strings. Switching
language re-renders the injected chrome and walks text nodes, stashing originals
in a `WeakMap` so switching back is lossless. Exact-match only: a string with no
entry is deliberately left in Arabic rather than half-translated.

## Environment gotchas

These have each cost real time. Read them.

- **Python is 3.9.** f-strings reject backslashes inside the expression part.
- **Serve with `python3 build/serve.py`. One port, 8000, always.**
  Do **not** use `python3 -m http.server`: it sends no cache headers at all, so
  browsers hold `scripts.js` and `styles.css` hard and a refresh keeps showing
  the old file. Two "this is still wrong" reports in this project were exactly
  that. The old workaround was to bump the port on every check, which fixed the
  staleness but made the URL move constantly — Ahmed asked for it to stop, and
  it should: it was treating the symptom. `serve.py` sends
  `Cache-Control: no-store` on every response, so a **plain refresh on a fixed
  URL** always shows the current build. Verified: editing `styles.css` and
  reloading `http://localhost:8000` with no cache-buster picks the change up.
  It is rooted at `static-export/` no matter where it is invoked from, running
  it twice is a no-op, and it refuses to move to another port on its own.
- **`getComputedStyle` from the top-level document can be stale right after a
  viewport resize.** A no-media `!important` rule appeared to have no effect,
  which is impossible. **Screenshots and same-origin iframe measurements were
  both accurate.** If computed styles contradict a screenshot, distrust the
  computed style.
- **Tailwind only emits classes it can SEE as literal strings.** This replaced
  the Play CDN's quirks as the thing to watch. `tailwind.config.js` scans the
  generated HTML, `scripts.js` **and** `build/**/*.py`; drop any of the three
  and whole regions lose their styling (the chrome lives entirely in
  `scripts.js` template literals). **Never build a class by concatenation**
  (`"bg-" + name`) — it compiles to nothing, silently.
- **A class that isn't a real Tailwind utility compiles to nothing, silently.**
  `inset-inline-0` and `inset-inline-start-0` were used on the mega-menu for
  months; neither exists. The panel sat at its static position, 300px narrower
  than intended, and looked close enough in RTL to pass. The logical
  utilities are **`start-*` / `end-*`** (they emit `inset-inline-start/end`).
  If you are unsure a class is real, grep the built `tailwind.css` for it.
- **Nested colour keys with a hyphen** (e.g. `primary["on-dark"]`) produce no
  usable class — `text-primary-on-dark` is ambiguous between colour and shade.
  Accessibility tokens are deliberately flat: `onDarkGreen`, `onBlack`,
  `onBeigeMuted`.
- **A stale `xl:` variant note:** under the Play CDN some `xl:` variants did
  not apply, and a few rules were moved into `styles.css` under a media query
  with a winning selector (`a.chip-filter` beats `.bg-white`) to work around
  it. Those workarounds are harmless and still in place, but the underlying
  CDN bug is gone — don't add new ones on that reasoning without confirming
  the variant genuinely fails in the compiled CSS.
- **The `hidden` attribute is overridden by any author `display` rule.** An
  element with both `hidden` and `.flex` stays visible. `styles.css` carries
  `[hidden] { display: none !important; }` — anything toggling `hidden` on a
  flex/grid element depends on it.
- **Two Tailwind utilities in the same group tie on specificity, so emit order
  wins.** Adding `fixed` to an element whose base classes include `relative`
  does nothing — Tailwind emits `.relative` after `.fixed`. The sticky nav was
  broken this way for the whole project. Same remedy as the `xl:` trap: author
  the rule in `styles.css` on a selector that outranks a single class, e.g.
  `[data-navbar][data-stuck="true"]` (0,2,0).
- **Never let a missing asset fail silently.** `icon-leaf.svg` was referenced
  with `onerror="this.style.display='none'"` and did not exist — 8 broken
  images per page that nothing surfaced. The build only validates asset
  references in generated HTML, **not** the ones inside `scripts.js`.
- **Never put a backtick inside an HTML comment in `scripts.js`.** Nearly all
  of that file's markup is in template literals, so a backtick in a comment
  **ends the string** and turns the rest into expressions. The header renders
  completely empty and nothing reaches the console, because it throws inside a
  function called during boot. `node --check` does not catch it — the result is
  still valid JavaScript. This cost two debugging rounds, so `build.py` now
  fails the build on it. Write `.mega-cat`, not the backticked form.
- **Icons are wrapper-driven.** Every glyph in `ICON` is `w-full h-full` +
  `currentColor`; the wrapper sets size and colour. Don't reintroduce a size
  class on the `<svg>` — it silently fights the wrapper.
- **One icon source: `build/icons.py`** (Hugeicons Pro, rounded, exported from
  Ahmed's Figma into `build/hugeicons.json`). Pages read `ICON` / `hi()` from it,
  and the build writes the same drawings into the `icons:start` / `icons:end`
  block of `scripts.js`: never edit that block or hand-draw an icon. The cart is
  `shopping-cart-01`, solid, everywhere. Checkboxes are `input.check-box`
  (styles.css), never the browser's own box. The illustrated icons (account tabs, order
  tracking, points, offers) are the custom set in `images/abuauf/icons/custom/`;
  there are no 3D icons any more.
- **Figma asset exports can be pre-transformed.** The logo exported upside-down
  and stretched (net vertical flip + `preserveAspectRatio="none"`). Several
  icons carry `preserveAspectRatio="none"` too. Check exported SVGs render.
- **`neutral.secondary` is for light surfaces only.** It inverts badly on black
  (3.29:1); use `onBlack` there.
- **`overflow-x-hidden` silently kills `position: sticky` in its subtree.**
  `hidden` on one axis forces the other to `auto`, which makes the element a
  scroll container — and a scroll container is what a sticky descendant sticks
  to, so it resolves against a box that never scrolls and simply does nothing.
  No error, no warning. `<main>` is **`overflow-x-clip`** for exactly this
  reason (see `page()` in components.py); `clip` clips identically without
  creating a scroll container. If a sticky element "does nothing", walk its
  ancestors for an overflow that is not `visible` or `clip` before touching the
  element itself.
- **A leading `+`/`−` on a number lands on the wrong end in RTL.** The sign is
  bidi-neutral, so it is not part of the number's run and gets pushed to the
  paragraph end: the wallet table rendered `-320 EGP` as `EGP 320-`, and a
  debit read as a credit at a glance. `.latin` does not help — it sets the font
  family only, never a direction. Wrap the **number span alone** in `dir="ltr"`,
  not the row: on the row it also moves the leading icon out of the RTL start.
- **`min-w-0` on flex/grid children.** The single most common bug class in this
  codebase. A `flex-1` child has `min-width: auto`, so it cannot shrink below its
  content and pushes its parent wider. Symptom: clipped content that page-level
  scroll never reveals, because a top-level `overflow-x-hidden` eats it.
  Related: `lg:grid-cols-[Npx_1fr]` **with no base rule** collapses below `lg`
  to one max-content column. Four separate pages had this.

## Layout constants

- **Content container is `mx-auto px-4 max-w-[1536px]`** — measured off the live
  site. Coloured bars stay full-bleed behind it. **The padding belongs on the
  same element as the cap**, not on a wrapper outside it: the header bands
  carried `px-4 xl:px-20` on the outer element, which subtracted 80px *before*
  `max-w-[1536px]` applied, so the cap never bound and the header ran 64px
  narrower than the page on all 31 pages.
- **Masthead logo is 120×31**; the real mark's aspect is **3.91** (524×134).
  Anything at aspect 3.0 is the old stretched box.
- **Header bands:** utility 33px, masthead 79px, nav 48px (total 161 live / 160
  ours). Footer 764 live / 767 ours.
- **Header z-order:** utility `z-50` > masthead `z-40` > nav `z-30`. Anything
  opening a dropdown must live in a bar above what it needs to overlap.
- **Tap targets: 44px is the target, 24px is the floor.** The "≥44px, audited
  and passing" claim does **not** hold site-wide — see `HANDOFF.md` §11 and
  `DESIGN-NOTES.md` §7 for the surviving exceptions and why each was a layout
  decision rather than a size tweak. Treat WCAG 2.2 **2.5.8 (24×24, AA)** as
  the hard line and 2.5.5 (44px, AAA) as the goal. A control under 24px only
  passes if a 24px circle on its centre clears its neighbours', so for a row
  of small controls the rule binds **`size + gap >= 24`, not the gap alone** —
  which means you can spend that budget on either. The carousel dots pay it
  with a 14px dot and a 10px gap; paying it all out of the gap (10px dot, 14px
  gap) satisfied the checker and looked wrong, and was rejected. Never tighten
  such a gap without widening the control by the same amount.

## How to verify

```bash
npm install                               # once; Tailwind CLI (v3) for the CSS build
python3 build/build.py                    # 36 page(s) + 99 fanned-out, no missing assets,
                                          # and rebuilds static-export/tailwind.css
node --check static-export/scripts.js
grep -ril 'koueider\|kouider' static-export/   # must return nothing
git status --porcelain                    # rebuild must produce no diff
python3 build/serve.py                    # http://localhost:8000, always
```

Then in the browser run the **sweep** in `HANDOFF.md` §5 — it loads all 33 pages
in a same-origin iframe at 320/360/375/390/414 and reports horizontal overflow
plus WCAG contrast. Current baseline: **0 contrast failures at every width
(~7,100 nodes per width) and no page-level horizontal scroll anywhere.**
The old "31/31 clean" overflow figure no longer reproduces and should not be
quoted — `.sr-only` is `width:1px` + `overflow:hidden` by design and the sweep
counts it as overflow, so nearly every page now reports one. Verified identical
against the previous commit; see HANDOFF §5 for the detail and the fix. The sweep's page list is the 31 core
pages; the 92 generated product pages share one layout, so sweep a
representative sample rather than all of them (multi-size + gallery, e.g.
`product-1322`; single-image + no client copy, e.g. `product-1631`).

**Seed the cart before you quote that number.** An earlier "31/31 clean" was
measured against an emptied cart, so no cart line ever rendered and a 13px
overflow at 320 went unnoticed. `localStorage.removeItem("abuauf:cart")` before
sweeping re-seeds it. Seed **several products, some at a two-digit quantity** —
card steppers only render for products that are in the cart, and the two-digit
case is the one that overflows.

The sweep distinguishes real overflow from intentional `line-clamp`/ellipsis
truncation. If you quote a number, know which you're quoting.

## Accessibility baseline

Passes **WCAG 2.1 AA** (4.5:1 body, 3:1 large) across all 31 pages, verified
against computed styles. Don't regress it; re-run the sweep after any colour
change, and read the tap-target note under "Layout constants" before changing
a control's size or spacing.

**The sweep's contrast pass is scoped to `main`.** This was originally a
workaround for the Play CDN not styling injected chrome inside an offscreen
iframe (110 false dark-on-dark failures once). The CDN is gone and the chrome
is styled from a real stylesheet now, so that specific cause is fixed — but
keep the scoping: the chrome is identical on all 130 pages, so measuring it
130 times only adds noise. Verify chrome colours once, in a real page.

Every page carries a skip link to `#main`, and the focus ring is global but
lives on a **zero-specificity `:where(...)`** selector — any Tailwind
`outline-none` beats it and must re-arm the ring on a selector that outranks a
single utility class (`styles.css` does this for three controls already).

## Data

- `static-export/data/catalog.json` — 92 products (`nameAr` + English `name`,
  `categorySlug`, price/sale, `images`, `popularityRank`, `sizes`, and the
  client's own Arabic copy in `descAr`/`descHtmlAr`), 12 categories
- `static-export/data/branches.json` — a list of **27 governorates**, each
  holding its own `branches` array; 336 branches in total. `len()` on the outer
  list gives 27, not 336 — use `catalog.BRANCH_COUNT`, which sums the inner
  ones. Written by `build/fetch_branches.py` from the client's
  `backend.abuauf.com/wp-json/apis/v2/branches-new`: each branch has the
  client's own `area` (feeds the checkout's governorate → area → branch
  picker), `title_ar`, a maps link in `map`, and `closed`. **Every `phone`
  field is empty.

`images` is the product's real gallery, main shot first, and `popularityRank`
is its real position in the client's 653-product store (1 = best selling).
Both are fetched, never authored — the product page's gallery, best-seller
badge and social-proof line all key off them, so a product loses its badge when
the client's sales say it should. A missing `popularityRank` means "not a best
seller"; a one-entry `images` means the client has only shot the product once,
and `product_gallery()` drops the thumbnail strip rather than render a
one-item carousel.

**The pack size lives in the NAME, and `catalog.pack_label()` reads it out.**
Abu Auf record no weight at all — the Store API returns `weight: ""` for every
product — so "80 جم" / "12 قطعة" is parsed off the client's own Arabic name,
which is the same reason `fetch_sizes.py` has to recover sibling SKUs by
stripping that suffix. 81 of 92 yield a label; the 11 that do not are gift
boxes, baskets and multi-item offers with no single pack size, and they render
no tag rather than a guessed one. `pack_tag()` puts it under the product title,
and the size chips repoint it (`[data-pack-value]`) so it can never state a
weight the chosen chip disagrees with.

`sizes` is the real answer to "what weights is this sold in, and for how
much". **Abu Auf do not use product variations** — the Store API returns
`type: "simple"`, `variations: []`, `attributes: []`, `weight: ""` for
everything. Each size is a separate SKU with the weight in its name, so
`fetch_sizes.py` recovers them by grouping the store on the name with the size
suffix stripped. 41 base products across their store are sold in more than one
size; 10 of our 92. Each entry carries that SKU's own `price` and `id`, and
`size_chips()` renders nothing below two sizes rather than imply a choice that
does not exist.

Scrapers: `build/scrape_assets.py`, `build/fetch_arabic_names.py`,
`build/fill_missing_names.py`, `build/fetch_galleries.py`,
`build/fetch_popularity.py`, `build/fetch_sizes.py`,
`build/fetch_descriptions.py`, `build/fetch_branches.py`, `build/fetch_recipes.py` (the client's 17
recipes → `data/recipes.json`; `recipe.html` renders one — DESIGN-NOTES §1).

**Gifts are four empty baskets** (Ahmed, 2026-12-29): 1269, 1270, 1271, 1272,
exactly what the live gifts page sells. A basket is an ordinary product (same
card, same page) bought ALONG with an order. Some orders arrive packed inside it
and some cannot, so **no copy may promise that**, and the home section never says
"gift", which is checkout's send-as-a-gift option.

**Category pages** (Mark, 2026-12-28): every nav category opens its own
`shop-<slug>.html` (coffee keeps `shop-category.html`), built by
`shop_category.build_many()`: titled with the category's name, its chips are
that category's OWN sub-categories, never the list of all categories (that is
the nav bar again). Labels and order are the live site's, in
`data/subcategories.json` (`build/fetch_subcategory_labels.py`); a chip with
none of our products is dropped, and fewer than two means no chip row.
`CATEGORY_PAGE` in `scripts.js` routes `/shop/<slug>` to them, and a
mega-menu child lands as `#<sub-slug>` with its chip applied.

`descAr`/`descHtmlAr` are the client's own Arabic `short_description` and
benefits `description` HTML, pulled by `fetch_descriptions.py` from the
product detail pages' flight payload (the Store API truncates them, and only
in English). 90 of 92 products have them; the two that don't (62393, 1631)
render without a description — same rule as the branch phones, absence over
invention. The per-product pages key off these.

**`fetch_galleries.py` compares images by content, not by URL.** Every product's
API image list starts with the same photograph twice — a 600px `-thumb` and a
1400px `-gal` — so taking the list at face value gives every gallery two
identical opening thumbnails. Re-encodes measure 0.2–3.5 mean levels apart,
genuinely different photographs 140–190, and the threshold sits between them.
It writes into `products/gallery/`, deliberately a subdirectory:
`isolate_products.py` uses a non-recursive `listdir`, so lifestyle shots never
reach the white-background flood fill — their backgrounds are the photograph.

**`build/isolate_products.py`** cuts the white studio background out of the
product photos (border-connected flood fill, so white *inside* packaging
survives). Idempotent — it skips anything that already has alpha. **Run it
after any re-scrape**, or the new files will draw white rectangles inside the
`#EDEFEB` card plate.

Abu Auf's public routes are `/ar/category/<slug>` and `/ar/products/<slug>` —
**not** `/product-category/...`, which 404s. Product names are English in the
WooCommerce Store API under every locale hint; the Arabic ones are
server-rendered into the storefront's Next.js flight payload.

## Before launch

See `DESIGN-NOTES.md`. **Blocking:** the three legal pages are in-house
placeholder and must be replaced with the client's legal copy. Also outstanding:
branch phone numbers, and sign-off on every in-house English and Arabic string.
(Sale prices are **no longer** outstanding — `regular`/`sale`/`onSale` are real
API fields and 6 of 92 products carry a genuine discount. See DESIGN-NOTES §1.)

### Deploying to GitHub Pages

**Every page links its CSS/JS as `file?v=<content hash>`** — `stamp_assets()`
in `build.py`, the build's last step. Pages serves them `max-age=600`, so
without it a browser paired fresh HTML with a ten-minute-old `tailwind.css` /
`scripts.js` after every push (new classes unstyled, new JS absent). The
catch: the runtime layer is "refresh is enough" locally, but **run the build
before you push** an edit to `styles.css` or `scripts.js`, or the deployed
hash is stale and so is the cache.

Checked and clean: no root-absolute paths (so a `/repo/` subpath works), no
case-mismatched asset references (Pages is case-sensitive, macOS is not), no
underscore-prefixed files, and `static-export/.nojekyll` is present so Pages
serves the directory as-is. Publish **`static-export/`** as the site root, not
the repo root. Every asset reference resolves — 436 checked, 0 missing.

**The Play CDN is gone (2026-07-22).** Tailwind is now compiled at build time
by the CLI into `static-export/tailwind.css` — one 30KB cacheable file instead
of ~120KB of JavaScript that had to scan the DOM and generate the stylesheet on
every visit. `python3 build/build.py` runs the CSS build as its last step and
**fails the build** if it cannot, so the stylesheet can never go stale against
the markup. Config is `tailwind.config.js` at the repo root; `tw-config.js` is
deleted. `npm install` once, then the normal build command is all you need.

Also still true at deploy time: the reviews and the `4.8 (126 تقييم)` rating on
the product page are invented placeholder (DESIGN-NOTES §1), the card form is a
demo that must become the gateway's hosted fields (§3), and `SITE_ORIGIN` is empty so canonical
and `og:url` are not emitted (§3).
