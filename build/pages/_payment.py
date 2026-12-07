"""
Payment marks and glyphs shared by checkout (where the method is chosen) and
payment.html (the card form). Every mark is one the client's own footer
already shows — `images/abuauf/payments/` carries exactly COD, Etisalat Cash,
Visa and Mastercard.
"""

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
