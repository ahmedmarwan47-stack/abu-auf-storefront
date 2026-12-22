"""
Checkout — Figma 'Checkout > Info' (173:17235).

Header and footer collapse to the minimal checkout variants automatically:
scripts.js keys off data-page="checkout" via isCheckout().
"""
from _geo import CAIRO_AREAS, GOVERNORATES
import json

from catalog import BRANCH_GROUPS, e, in_category, money
from components import (
    checkout_summary, field, page, phone_field, radio_card, select_field,
)
from _payment import ICON_COD, _marks, card_panel

SLUG = "checkout.html"

DELIVERY_FEE = 30.0

ICON_CAL = ('<svg viewBox="0 0 24 24" fill="none" class="w-6 h-6">'
            '<rect x="3" y="5" width="18" height="16" rx="2" stroke="currentColor" stroke-width="1.7"/>'
            '<path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>')
ICON_TRUCK = ('<svg viewBox="0 0 24 24" fill="none" class="w-6 h-6">'
              '<path d="M1 3h13v13H1zM14 8h4l3 3v5h-7V8ZM7.5 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM19.5 19a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" '
              'stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>')
ICON_STORE = ('<svg viewBox="0 0 24 24" fill="none" class="w-6 h-6">'
              '<path d="M3 9 4.5 4h15L21 9M3 9h18M3 9v11h18V9M9 20v-6h6v6" stroke="currentColor" '
              'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>')


def build():
    items = in_category("Dates & Dried Fruits", 2)
    subtotal = sum(p["price"] for p in items)
    total = subtotal + DELIVERY_FEE

    # The store picker's data, baked in at build time as JSON rather than
    # fetched. Everything on this site except search is build-time data on
    # purpose, so the pages keep working from file:// — see CLAUDE.md. Only
    # checkout carries this payload; the other 30 pages have no store picker
    # and should not pay for one.
    #
    # Governorate -> area -> branch (Ahmed, 2026-12-08). The area is the
    # client's own `area_ar`, from the branch endpoint build/fetch_branches.py
    # reads — the old snapshot had no area field, which is why this was two
    # levels until now. Names are the client's Arabic ones where they exist.
    # Temporarily closed branches are left out: you cannot collect from one.
    # Addresses come along because four branches in one area still need
    # telling apart; `phone` is omitted — every one is empty (DESIGN-NOTES §1).
    store_tree = json.dumps(
        [{"gov": g["gov"],
          "branches": [{"t": b.get("title_ar") or b["title"],
                        "a": b.get("address", ""), "r": b.get("area", "")}
                       for b in g["branches"] if not b.get("closed")]}
         for g in BRANCH_GROUPS],
        ensure_ascii=False, separators=(",", ":"),
    )


    # data-cart-static: server-rendered so the summary is never blank before
    # scripts.js boots, and dropped by renderCart on the first paint — the
    # same contract the cart page's line list uses. Before this, the summary
    # was baked at build time and never read the store at all, so a basket
    # worth EGP 60 was checked out against a printed EGP 322.50 and two
    # products the shopper had never added.
    summary_lines = "".join(f"""
                <div data-cart-static class="flex items-center gap-3">
                  <img src="{e(p['image'])}" alt="" class="bg-interaction-base p-1.5 rounded-lg w-16 h-16 object-contain shrink-0" loading="lazy" />
                  <div class="flex flex-col flex-1 gap-0.5 min-w-0">
                    <span class="font-semibold text-[#062A1C] text-sm line-clamp-2">{e(p.get('nameAr') or p['name'])}</span>
                  </div>
                  <span class="font-bold text-[#062A1C] text-sm latin shrink-0">EGP {money(p['price'])}</span>
                </div>""" for p in items)

    body = f"""
      <!-- application/json, not a JS assignment: the browser never parses or
           executes it, so a stray quote in a branch name cannot break the
           page, and scripts.js reads it with JSON.parse only when the picker
           is first opened. -->
      <script type="application/json" data-store-tree>{store_tree}</script>
      <section class="py-8">
        <!-- ONE <form> is the whole page grid (Ahmed, 2026-12-06), summary
             included, so the gift switch and the promo field that now live in
             the summary are part of the order they describe, and the CTA can be
             its own grid item — last on phones, under the form at lg.

             1100px, NOT the site's 1536px container (Ahmed, 2026-07-26):
             checkout is a form, not a shop window; 1100 leaves the form ~680px
             beside the 380px summary.

             `novalidate`: scripts.js runs the browser's own validity check
             itself on submit (initCheckoutFlow), after it has disabled the
             groups that are hidden, so a hidden required field can never block
             the order with a bubble pointing at nothing. Every path through
             the handler calls preventDefault — this form never submits to a
             URL. -->
        <form data-checkout-form novalidate
              class="items-start gap-x-10 gap-y-6 lg:gap-y-8 grid grid-cols-1 lg:grid-cols-[1fr_380px] mx-auto px-4 max-w-[1100px]">

          <div class="flex flex-col gap-3 order-1 lg:order-none lg:col-span-2 min-w-0">
            <h1 class="font-bold text-[#062A1C] text-2xl xl:text-3xl">إتمام عملية الشراء بأمان</h1>
          </div>

          <!-- RTL start: the form body -->
          <div class="flex flex-col gap-8 order-3 lg:order-none lg:col-start-1 lg:row-start-2 min-w-0">
            <fieldset class="flex flex-col gap-4">
              <div class="flex flex-wrap justify-between items-center gap-2 mb-1">
                <legend class="font-bold text-[#062A1C] text-lg">بيانات العميل</legend>
                <p class="text-neutral-secondary text-sm">
                  هل لديك حساب بالفعل؟
                  <!-- ?next=checkout.html so a shopper who signs in mid-flow
                       lands back HERE after the OTP (Ahmed, 2026-08-04). -->
                  <a href="login.html?next=checkout.html" class="font-semibold text-cta underline">تسجيل الدخول</a>
                </p>
              </div>
              <!-- Three fields, not four (Ahmed, 2026-12-06): one full-name
                   field beside the phone, the email under them. -->
              <div class="gap-4 grid sm:grid-cols-2">
{field("الاسم بالكامل", "full-name", required=True, autocomplete="name")}
{phone_field("رقم الهاتف", "phone")}
              </div>
{field("البريد الالكتروني", "email", "email", required=True)}
            </fieldset>

            <!-- Delivery time, method and address (Ahmed, 2026-12-08, to his
                 two Figma states, nodes 5419:24608 / 5417:24612). One column,
                 32px between sections. Each section's link sits at the END of
                 its title row, and the chosen option below it is ONE line:
                 icon, then "title • detail" at 16px ("اليوم • خلال 60 دقيقة",
                 "الاستلام من الفرع • <branch>").

                 Delivering: time, then the address, whose title row carries
                 "اختر الفرع" ([data-pick-proxy] — it presses the method
                 group's own link, so the pick still goes through the branch
                 picker and commitPendingPick). The method section is hidden:
                 "توصيل" is the default and needs no line of its own.
                 Picking up: time, then طريقة التوصيل with the branch and
                 "التوصيل للعنوان" to undo it; the address is hidden+disabled.

                 The links open their pickers straight away; a pick only
                 becomes the answer when its picker confirms. Tapping a
                 picker line reopens its picker to change the pick.

                 Titles are <h2> + aria-labelledby rather than <legend>: a
                 legend that is not the fieldset's first child names nothing,
                 and the title has to share a row with its link.

                 scripts.js sets [data-collapsed], unhides the links and hides
                 the method section. Without JS every card shows as a plain
                 radio and the defaults stand. -->
            <!-- Time (Ahmed, 2026-12-08): the line is the promise alone —
                 "خلال 60 دقيقة", or the picked slot — with no "اليوم" title
                 and no dot (styles.css, [data-choice="time"]), and its link
                 sits BESIDE that line at lg; below lg it goes to the far (left) end
                 of the line, as the other sections' links do.
                 flex-wrap: on a narrow phone with a long slot the link drops
                 under the line instead of squeezing it. -->
            <fieldset class="min-w-0" data-choice="time" aria-labelledby="h-time">
              <h2 id="h-time" class="mb-3 font-bold text-[#062A1C] text-lg">وقت التوصيل</h2>
              <div class="flex flex-wrap justify-between lg:justify-start items-center gap-x-4 gap-y-1 min-w-0">
                <div class="choice-options flex sm:flex-row flex-col gap-3 min-w-0">
{radio_card("delivery-time", "now", "اليوم", "خلال 60 دقيقة", ICON_CAL, checked=True)}
{radio_card("delivery-time", "later", "اختر موعداً", "", ICON_CAL,
            meta_key="later", meta_prompt="حدد اليوم والوقت", opens="schedule", meta_below=True)}
                </div>
                <button type="button" data-choice-pick="later" data-choice-default="now"
                        data-label-pick="حدد اليوم والوقت" data-label-back="التوصيل خلال 60 دقيقة" hidden
                        class="-my-3 py-3 font-semibold text-cta text-sm underline underline-offset-4 shrink-0">حدد اليوم والوقت</button>
              </div>
            </fieldset>

            <fieldset class="min-w-0" data-choice="method" aria-labelledby="h-method">
              <div class="flex justify-between items-center gap-3 mb-3">
                <h2 id="h-method" class="font-bold text-[#062A1C] text-lg">طريقة التوصيل</h2>
                <button type="button" data-choice-pick="pickup" data-choice-default="delivery"
                        data-label-pick="اختر توصيل من الفرع" data-label-back="التوصيل للعنوان" hidden
                        class="-my-3 py-3 font-semibold text-cta text-sm text-end underline underline-offset-4 shrink-0">اختر توصيل من الفرع</button>
              </div>
              <div class="choice-options flex sm:flex-row flex-col gap-3 min-w-0">
{radio_card("delivery-method", "delivery", "توصيل", "برسوم توصيل إضافية", ICON_TRUCK, checked=True)}
                <div class="flex flex-1 min-w-0" data-pickup-option>
{radio_card("delivery-method", "pickup", "الاستلام من الفرع", "", ICON_STORE,
            blocked_note="غير متاح لطلبات الهدايا",
            meta_key="pickup", meta_prompt="اختر الفرع", opens="storepicker", meta_below=True)}
                </div>
              </div>
            </fieldset>

            <!-- Hidden AND disabled while pickup is chosen: there is nothing to
                 deliver to, and a disabled fieldset takes its required fields
                 out of validation with it. -->
            <fieldset class="flex flex-col gap-3" data-delivery-address aria-labelledby="h-address">
              <div class="flex justify-between items-center gap-3">
                <h2 id="h-address" class="font-bold text-[#062A1C] text-lg">عنوان التوصيل</h2>
                <button type="button" data-pick-proxy="method" hidden
                        class="-my-3 py-3 font-semibold text-cta text-sm text-end underline underline-offset-4 shrink-0">اختر توصيل من الفرع</button>
                <!-- A gift order rules pickup out; the link gives way to the
                     reason rather than vanishing. -->
                <span data-pick-proxy-blocked hidden class="max-w-[160px] text-neutral-secondary text-xs leading-[18px] text-end shrink-0">الاستلام غير متاح لطلبات الهدايا</span>
              </div>

              <!-- SAVED ADDRESSES — signed-in shoppers only. Cards side by
                   side (Ahmed, 2026-12-06), as many to a row as fit and then
                   wrapping — never a sideways scroll — with "add new" as a full-
                   width dashed bar BELOW them. initCheckoutAddress fills the
                   list from the same store my-account-addresses.html writes
                   (abuauf:addresses). Ships `hidden`, so a JS failure degrades
                   to the plain form. -->
              <div data-saved-address-block hidden class="flex flex-col gap-3">
                <div class="gap-3 grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))]" data-saved-address-list></div>
                <!-- Dashed: a slot not filled yet, visibly a different KIND of
                     control from the solid cards above it. -->
                <button type="button" data-address-new
                        class="flex justify-center items-center gap-2 hover:bg-interaction-base px-4 py-2 border-2 border-neutral-divider hover:border-cta border-dashed rounded-xl w-full min-h-12 font-semibold text-cta text-sm transition-colors">
                  <span class="text-xl leading-7" aria-hidden="true">+</span>
                  إضافة عنوان جديد
                </button>
              </div>

              <!-- The address form, a fieldset so one `disabled` takes every
                   required field in it out of validation while a saved address
                   is the answer. -->
              <fieldset data-address-fields class="flex flex-col gap-4 min-w-0">
                <div data-address-cancel-row hidden class="flex justify-between items-center gap-3">
                  <span class="font-semibold text-[#062A1C] text-sm">عنوان جديد</span>
                  <button type="button" data-address-cancel class="min-h-11 font-semibold text-cta text-sm underline">
                    اختر من عناويني
                  </button>
                </div>
{select_field("المدينة", "city", GOVERNORATES, required=True)}
                <!-- One row at every width (Ahmed, 2026-12-08). -->
                <div class="gap-3 sm:gap-4 grid grid-cols-2 [&>*]:min-w-0">
{select_field("الحي", "district", CAIRO_AREAS, required=True)}
                <!-- Typed, not picked (Mark's review, 2026-12-08): the
                     district list already narrows the place; the area is the
                     shopper's own words. -->
{field("المنطقة", "area", required=True)}
                </div>
{field("رقم العقار و الشارع", "street", required=True)}
              </fieldset>
            </fieldset>

            <!-- PAYMENT finishes on this page whatever the method (Ahmed,
                 2026-12-22). A card opens its fields right under the option,
                 inside the same outline; the others have nothing to fill in.
                 Every option is a mark the client's own footer already shows. -->
            <fieldset class="flex flex-col gap-3" data-payment-section>
              <legend class="mb-3 font-bold text-[#062A1C] text-lg">طريقة الدفع</legend>
              <div class="flex flex-col gap-3" data-payment-options>
                <div data-card-option class="card-option">
                  <div class="flex">
                <!-- card-brands: the detected brand stays lit as the number is
                     typed, the other dims (data-brand, scripts.js). -->
{radio_card("payment-method", "card", "بطاقة ائتمان", "فيزا أو ماستركارد",
            '<span class="card-brands" data-card-brands>' + _marks("pay-visa.svg", "pay-mastercard.svg") + '</span>')}
                  </div>
{card_panel()}
                </div>
                <!-- COD is blocked for a gift order, live, on this page — the
                     gift card states it, and the switch now sits on the same
                     page as the choice it rules out. -->
                <div class="flex" data-cod-option>
{radio_card("payment-method", "cod", "الدفع عند الاستلام", "ادفع نقداً عند وصول طلبك", ICON_COD, checked=True,
            blocked_note="غير متاح لطلبات الهدايا")}
                </div>
                <div class="flex">
{radio_card("payment-method", "etisalat", "اتصالات كاش", "ادفع من محفظتك على الموبايل",
            _marks("pay-etisalat-cash.png"))}
                </div>
              </div>
              <!-- When the wallet covers the whole bill there is nothing left
                   to pay with anything, so the options give way to this. -->
              <p data-payment-covered hidden class="flex items-center gap-3 bg-[#E9F3E6] px-4 py-3 rounded-xl font-semibold text-[#163300] text-sm">
                <img src="images/abuauf/icons/wallet-3d.png" alt="" class="w-9 h-9 object-contain shrink-0" />
                سيتم دفع قيمة الطلب بالكامل من رصيد محفظتك
              </p>
            </fieldset>
          </div>

{checkout_summary(summary_lines, subtotal, total, DELIVERY_FEE)}

          <!-- The CTA, its own grid item: last on phones (after the payment
               summary), under the form at lg. Its label follows the payment
               method (scripts.js syncCheckoutFlow): "ادفع EGP 262" for a card,
               "تأكيد الطلب" for anything paid on delivery or from the wallet. data-cart-checkout keeps the empty / below-minimum
               gate renderCart already applies to every checkout CTA. -->
          <div class="flex flex-col gap-3 order-6 lg:order-none lg:col-start-1 lg:row-start-3 min-w-0">
            <button type="submit" data-checkout-submit data-cart-checkout
                    class="flex justify-center items-center gap-2 bg-cta hover:bg-cta-hover disabled:opacity-60 py-4 rounded-full w-full min-h-11 font-semibold text-white text-base transition-colors">
              <span data-cta-label>تأكيد الطلب</span>
              <span data-cta-amount class="latin"></span>
            </button>
          </div>
        </form>
      </section>"""

    return page("إتمام عملية الشراء | أبو عوف",
                "أكمل بيانات التوصيل وأتمم طلبك من أبو عوف بأمان.",
                body, "checkout", "/checkout")
