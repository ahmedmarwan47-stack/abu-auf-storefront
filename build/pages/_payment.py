"""
Payment marks, and the card fields that open inside checkout. Every mark is one
the client's own footer already shows — `images/abuauf/payments/` carries
exactly COD, Etisalat Cash, Visa and Mastercard.
"""
from catalog import e
from components import ICON

ICON_COD = ('<svg viewBox="0 0 24 24" fill="none" class="w-6 h-6">'
            '<rect x="2" y="6" width="20" height="12" rx="2" stroke="currentColor" stroke-width="1.7"/>'
            '<circle cx="12" cy="12" r="2.6" stroke="currentColor" stroke-width="1.7"/>'
            '<path d="M5 9.5v5M19 9.5v5" stroke="currentColor" stroke-width="1.7" '
            'stroke-linecap="round"/></svg>')
ICON_PHONE_PAY = ('<svg viewBox="0 0 24 24" fill="none" class="w-6 h-6">'
                  '<rect x="6" y="2" width="12" height="20" rx="2.5" stroke="currentColor" stroke-width="1.7"/>'
                  '<path d="M10 18h4M9.5 8.5h5M9.5 12h5" stroke="currentColor" stroke-width="1.7" '
                  'stroke-linecap="round"/></svg>')


def _marks(*files):
    """
    The client's own payment marks, used AS the option's icon rather than as a
    strip underneath it (Ahmed, 2026-07-26). A generic outline-of-a-card glyph
    beside a row that then repeats the real Visa and Mastercard logos below was
    saying the same thing twice, and the weaker version first.

    ⚠️ These SVGs came out of Figma carrying `preserveAspectRatio="none"`,
    `width/height="100%"` AND `overflow="visible"` — the same export defect
    CLAUDE.md records for the logo. That combination stretches the artwork to
    whatever box it lands in and then paints outside it, which is why the
    Mastercard circles rendered as two enormous blobs across the row. Fixed in
    the assets themselves, so the viewBox is now the only source of intrinsic
    size and every future use gets the right shape for free.

    Explicit `h-6 w-auto` and a `shrink-0` wrapper: `w-auto` on an SVG only
    resolves correctly once the intrinsic ratio exists, which is exactly what
    the repair restored (verified — the file now reports 219x150, i.e. 35/24).

    NOT `loading="lazy"`, unlike the product thumbnails. These are three ~1KB
    marks inside the page's primary control, visible without scrolling, so
    deferring them saves nothing and costs a layout shift: until a lazy image
    loads it has no intrinsic size, so `w-auto` resolves to 0 and the row
    reflows when it arrives. Lazy is right for a 99-product grid and wrong
    here.
    """
    return (
        '<span class="flex items-center gap-1.5 shrink-0">'
        + "".join(
            f'<img src="images/abuauf/payments/{f}" alt="" '
            f'class="h-6 w-auto object-contain" />'
            for f in files
        )
        + "</span>"
    )


def _card_input(label, id_, autocomplete, placeholder, maxlength):
    """A card field. Deliberately no `name` (see card_panel), LTR because card
    numbers, dates and codes are read left to right in Arabic too, and numeric
    keyboards on phones."""
    return f"""
                      <div class="flex flex-col gap-1.5 min-w-0" data-card-field>
                        <label for="{id_}" class="font-medium text-neutral-secondary text-sm leading-5">{e(label)}<span class="text-accent-error">*</span></label>
                        <input type="text" id="{id_}" autocomplete="{autocomplete}" inputmode="numeric" dir="ltr"
                               maxlength="{maxlength}" placeholder="{e(placeholder)}" required aria-describedby="{id_}-err"
                               class="bg-white px-4 py-3 border-2 border-neutral-divider focus:border-cta rounded-xl outline-none w-full min-w-0 text-[#062A1C] text-base text-start transition-colors latin" />
                        <p id="{id_}-err" data-card-error hidden class="text-accent-error text-xs leading-[18px]"></p>
                      </div>"""


def card_panel():
    """
    The card fields, opened under بطاقة ائتمان when it is the chosen method
    (Ahmed, 2026-12-22). A card no longer leaves checkout: payment.html is gone.

    **Built so it cannot leak**, as the page it replaces was:
      * the inputs have NO `name` — a form that somehow submitted would
        serialise nothing, and the submit handler always prevents the default;
      * nothing typed here is written to storage, the URL or the console;
      * validation is client-side (Luhn, expiry in the future, 3-4 digit CVC).

    In production these four fields must be the payment gateway's HOSTED fields
    (iframes), not inputs on this page — DESIGN-NOTES §3.

    **A decline is answered here, at once.** [data-card-result] opens under the
    fields with the reason and one button that finishes the order as cash on
    delivery. There is no "try another card" button (Ahmed, 2026-12-22): the
    fields are right above, and touching one brings the pay button back. A gift
    order cannot be paid in cash, so there the same message shows without the
    button and Pay stays. No special messages for gifts or for a bank that does
    not answer: both were built and removed (Ahmed, 2026-12-22).
    """
    return f"""
                  <div data-card-panel class="card-panel">
                    <fieldset data-card-fields disabled class="min-w-0">
                      <legend class="sr-only">بيانات البطاقة</legend>
                      <div class="flex flex-col gap-4 px-4 sm:px-5 pt-1 pb-5">
{_card_input("رقم البطاقة", "card-number", "cc-number", "0000 0000 0000 0000", 23)}
                      <div class="gap-3 sm:gap-4 grid grid-cols-2">
{_card_input("تاريخ الانتهاء", "card-exp", "cc-exp", "MM / YY", 7)}
{_card_input("رمز الأمان (CVV)", "card-cvc", "cc-csc", "123", 4)}
                      </div>
                      <!-- Text, not digits, so it is its own markup rather than
                           a flag on _card_input. -->
                      <div class="flex flex-col gap-1.5 min-w-0" data-card-field>
                        <label for="card-name" class="font-medium text-neutral-secondary text-sm leading-5">الاسم على البطاقة<span class="text-accent-error">*</span></label>
                        <input type="text" id="card-name" autocomplete="cc-name" dir="ltr" required aria-describedby="card-name-err"
                               placeholder="AHMED MOHAMED"
                               class="bg-white px-4 py-3 border-2 border-neutral-divider focus:border-cta rounded-xl outline-none w-full min-w-0 text-[#062A1C] text-base text-start uppercase transition-colors latin" />
                        <p id="card-name-err" data-card-error hidden class="text-accent-error text-xs leading-[18px]"></p>
                      </div>

                      <div data-card-result hidden tabindex="-1" role="group" aria-labelledby="card-reason" class="card-result">
                        <p class="flex items-center gap-2 font-bold text-accent-error text-base leading-6">
                          <span class="w-6 h-6 shrink-0" aria-hidden="true">{ICON['alert']}</span>
                          <span id="card-reason" data-card-reason></span>
                        </p>
                        <p class="text-[#062A1C] text-sm leading-5">لم نستلم أي مبلغ، وطلبك محفوظ كما هو.</p>
                        <button type="button" data-card-cod
                                class="flex justify-center items-center bg-cta hover:bg-cta-hover mt-1 px-4 py-2.5 rounded-full w-full min-h-12 font-semibold text-white text-base leading-6 text-center transition-colors"><span>أكمل الطلب بالدفع عند الاستلام</span></button>
                      </div>

                      <p class="flex items-start gap-2 text-neutral-secondary text-xs leading-[18px]">
                        <span aria-hidden="true">🔒</span>
                        <span>بيانات البطاقة لا تُحفظ على هذا الجهاز ولا تُرسل إلا لبوابة الدفع عند التأكيد.</span>
                      </p>
                      </div>
                    </fieldset>
                  </div>"""
