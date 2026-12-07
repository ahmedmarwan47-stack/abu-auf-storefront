"""
Card payment — the one checkout step that has its own page (Ahmed, 2026-12-06).

Payment is CHOSEN on checkout.html now. Cash on delivery and Etisalat Cash
place the order from there; only a card leaves it, for this page, which takes
the card details and nothing else.

**The order is locked here.** The shopper must not be able to change anything
that affects the amount once they are on the card form: no wallet switch, no
promo field, no gift switch, no "تعديل" link to the cart (the summary is
rendered with `interactive=False`). Checkout writes a pending-order record at
the hand-off (`abuauf:pendingOrder`: method, total, and a signature of the
basket, promo, wallet and delivery method); scripts.js (initCardPayment)
refuses to show this page without one, and sends the shopper back to checkout
if the live basket no longer matches it — on load, on a change made in another
tab, and again at the moment of paying. The amount on the Pay button is the
amount that was agreed on checkout, or there is no Pay button.

**Card fields — a reversal, on request.** This page used to collect NO card
details on purpose (a static export cannot protect a card number). Ahmed asked
for the card form (2026-12-06), so it exists, built so it cannot leak:

  * the inputs have NO `name` — a form that somehow submitted would serialise
    nothing; the submit handler always calls preventDefault anyway;
  * nothing typed here is written to storage, the URL, or the console;
  * validation is client-side (Luhn, expiry in the future, 3-4 digit CVC).

In production these four fields must be the payment gateway's hosted fields
(iframe), not inputs on this page — DESIGN-NOTES §3.
"""
from catalog import e, in_category, money
from components import checkout_summary, page
from _payment import _marks

SLUG = "payment.html"

DELIVERY_FEE = 30.0


def _card_input(label, id_, autocomplete, placeholder, maxlength, extra=""):
    """A card field. Deliberately no `name` (see the module docstring), LTR
    because card numbers, dates and codes are read left to right in Arabic
    too, and numeric keyboards on phones."""
    return f"""
                <div class="flex flex-col gap-1.5 min-w-0" data-card-field>
                  <label for="{id_}" class="font-medium text-neutral-secondary text-sm">{e(label)}<span class="text-accent-error">*</span></label>
                  <div class="relative">
                    <input type="text" id="{id_}" autocomplete="{autocomplete}" inputmode="numeric" dir="ltr"
                           maxlength="{maxlength}" placeholder="{e(placeholder)}" required aria-describedby="{id_}-err"
                           class="bg-white px-4 py-3 border-2 border-neutral-divider focus:border-cta rounded-xl outline-none w-full text-[#062A1C] text-base text-start transition-colors latin{extra}" />
                  </div>
                  <p id="{id_}-err" data-card-error hidden class="text-accent-error text-xs leading-[18px]"></p>
                </div>"""


def build():
    items = in_category("Dates & Dried Fruits", 2)
    subtotal = sum(p["price"] for p in items)
    total = subtotal + DELIVERY_FEE

    summary_lines = "".join(f"""
                <div data-cart-static class="flex items-center gap-3">
                  <img src="{e(p['image'])}" alt="" class="bg-interaction-base p-1.5 rounded-lg w-16 h-16 object-contain shrink-0" loading="lazy" />
                  <div class="flex flex-col flex-1 gap-0.5 min-w-0">
                    <span class="font-semibold text-[#062A1C] text-sm line-clamp-2">{e(p.get('nameAr') or p['name'])}</span>
                  </div>
                  <span class="font-bold text-[#062A1C] text-sm latin shrink-0">EGP {money(p['price'])}</span>
                </div>""" for p in items)

    # The cardholder name is text, not digits — its own markup rather than a
    # flag on _card_input, so the numeric hints never leak onto it.
    name_field = """
                <div class="flex flex-col gap-1.5 min-w-0" data-card-field>
                  <label for="card-name" class="font-medium text-neutral-secondary text-sm">الاسم على البطاقة<span class="text-accent-error">*</span></label>
                  <input type="text" id="card-name" autocomplete="cc-name" dir="ltr" required aria-describedby="card-name-err"
                         placeholder="AHMED MOHAMED"
                         class="bg-white px-4 py-3 border-2 border-neutral-divider focus:border-cta rounded-xl outline-none w-full text-[#062A1C] text-base text-start uppercase transition-colors latin" />
                  <p id="card-name-err" data-card-error hidden class="text-accent-error text-xs leading-[18px]"></p>
                </div>"""

    body = f"""
      <section class="py-8">
        <form data-card-form novalidate
              class="items-start gap-x-10 gap-y-6 lg:gap-y-8 grid grid-cols-1 lg:grid-cols-[1fr_380px] mx-auto px-4 max-w-[1100px]">

          <div class="flex flex-col gap-3 order-1 lg:order-none lg:col-span-2 min-w-0">
            <h1 class="font-bold text-[#062A1C] text-2xl xl:text-3xl">الدفع بالبطاقة</h1>
          </div>

          <div class="flex flex-col gap-6 order-3 lg:order-none lg:col-start-1 lg:row-start-2 min-w-0">
            <fieldset class="flex flex-col gap-4 bg-white p-5 border border-neutral-divider rounded-xl">
              <div class="flex flex-wrap justify-between items-center gap-3">
                <legend class="font-bold text-[#062A1C] text-lg">بيانات البطاقة</legend>
                <!-- The detected brand lights up as the number is typed;
                     the other mark dims (data-card-brand on the wrapper). -->
                <span class="card-brands" data-card-brands>{_marks("pay-visa.svg", "pay-mastercard.svg")}</span>
              </div>
{_card_input("رقم البطاقة", "card-number", "cc-number", "0000 0000 0000 0000", 23)}
{name_field}
              <div class="gap-4 grid grid-cols-2">
{_card_input("تاريخ الانتهاء", "card-exp", "cc-exp", "MM / YY", 7)}
{_card_input("رمز الأمان (CVV)", "card-cvc", "cc-csc", "123", 4)}
              </div>
              <p class="flex items-start gap-2 text-neutral-secondary text-xs leading-[18px]">
                <span aria-hidden="true">🔒</span>
                <span>بيانات البطاقة لا تُحفظ على هذا الجهاز ولا تُرسل إلا لبوابة الدفع عند التأكيد.</span>
              </p>
            </fieldset>

            <!-- What is being paid for, read from the pending order — the
                 contact and delivery answers given on checkout. Changing any of
                 it means going back there: "تعديل" is the only way, so this page
                 stays a page that pays and nothing else. -->
            <div data-order-recap hidden class="flex flex-col gap-3 bg-white p-5 border border-neutral-divider rounded-xl">
              <div class="flex justify-between items-center gap-3">
                <h2 class="font-bold text-[#062A1C] text-base">تفاصيل الطلب</h2>
                <a href="checkout.html" class="link-sweep font-semibold text-cta text-sm">تعديل</a>
              </div>
              <!-- data-i18n-skip on the list only: it prints what the SHOPPER
                   typed (name, address), which the exact-match dictionary
                   must not rewrite. Its row labels are passed through t(). -->
              <dl class="gap-x-4 gap-y-3 grid sm:grid-cols-2 text-sm" data-order-recap-list data-i18n-skip></dl>
            </div>
          </div>

{checkout_summary(summary_lines, subtotal, total, DELIVERY_FEE, interactive=False)}

          <div class="flex flex-col gap-3 order-6 lg:order-none lg:col-start-1 lg:row-start-3 min-w-0">
            <button type="submit" data-card-pay
                    class="flex justify-center items-center gap-2 bg-cta hover:bg-cta-hover disabled:opacity-60 py-4 rounded-full w-full min-h-11 font-semibold text-white text-base transition-colors">
              <span data-pay-label>ادفع</span>
              <span data-pay-amount class="latin">EGP {money(total)}</span>
            </button>
          </div>
        </form>
      </section>"""

    return page("الدفع بالبطاقة | أبو عوف",
                "أدخل بيانات بطاقتك لإتمام الدفع لطلبك من أبو عوف.",
                body, "checkout", "/payment")
