"""Loyalty points — redesigned to mirror Exception's points page (Ahmed,
2026-08-04): an available-points card with a live progress bar to the next tier,
the membership-tier ladder, a "how to earn" grid, and a Redeem-Points modal that
converts points into wallet credit. All demo/client-side (no live endpoint,
DESIGN-NOTES §1); scripts.js initPoints/syncPointsUI keep the balance, the bar
and the wallet in step, persisted under abuauf:pointsSpent.

The points history below mirrors the wallet's transaction table (Ahmed): the
same four columns, the same up/down chips, the same running-balance column —
because the two pages answer the same question about two different balances,
and a shopper who has read one should not have to learn a second table. The
seeded rows are demo/placeholder like the wallet's; a real redeem done on this
page is prepended to them live by scripts.js and survives a reload."""
from icons import hi
from _account import (
    CUSTOMER, POINT_TIERS, POINTS_PER_EGP, TIERS, account_page, account_title,
    card, tier_progress,
)

SLUG = "my-account-point.html"

# POINT_TIERS order → the shining metallic badge key (styles.css tier-badge--*).
_TIER_KEYS = ["silver", "gold", "platinum"]

# One earn rule per card: (custom icon, title, line).
_EARN = [
    ("orders", "اكسب نقطة على كل جنيه", "على كل جنيه تشتريه من الموقع"),
    ("review", "قيّم مشترياتك", "نقاط إضافية عند تقييم المنتجات"),
    ("delivered", "مكافأة ترحيبية", "نقاط هدية عند إنشاء حساب جديد"),
    ("occasions", "عروض المناسبات", "نقاط مضاعفة في العروض الموسمية"),
]


# Points history — demo/placeholder, exactly the standing of the wallet's TXNS
# (no live endpoint, DESIGN-NOTES §1). (delta, reason, date) with the running
# balance DERIVED below rather than typed, so the newest row always lands on
# CUSTOMER["points"]: a hand-typed balance column drifts the moment a row is
# edited, and a history whose last line disagrees with the balance printed
# directly above it is worse than no history at all.
_POINT_TXNS = [
    (320, "طلب #30941", "02 يوليو 2026"),
    (-500, "استبدال نقاط برصيد محفظة", "28 يونيو 2026"),
    (150, "تقييم منتجات", "21 يونيو 2026"),
    (430, "طلب #30942", "14 يونيو 2026"),
    (100, "مكافأة ترحيبية", "05 يونيو 2026"),
]

_UP = hi("arrow-up-02-round")
_DOWN = hi("arrow-down-02-round")


def _point_rows(start_balance):
    """Newest first, walking the balance BACKWARDS from today's figure."""
    rows = ""
    bal = start_balance
    for delta, reason, date in _POINT_TXNS:
        credit = delta > 0
        rows += f"""
                  <tr class="border-neutral-divider border-b last:border-0">
                    <td class="py-4 pe-3">
                      <span class="inline-flex items-center gap-2 font-bold text-sm latin {'text-primary' if credit else 'text-accent-error'}">
                        <span class="place-items-center grid rounded-full size-6 shrink-0 {'bg-[#E9F3E6]' if credit else 'bg-[#F6E9E7]'}"><span class="w-3 h-3">{_UP if credit else _DOWN}</span></span>
                        <!-- dir="ltr" on the number alone — see the same note on
                             the wallet's table. Without it the sign resolves to
                             the far end of the run and a −500 reads as +500. -->
                        <span dir="ltr">{'+' if credit else '−'}{abs(delta):,}</span>
                      </span>
                    </td>
                    <td class="py-4 px-3 text-neutral-secondary text-sm whitespace-nowrap">{date}</td>
                    <td class="py-4 px-3 text-[#062A1C] text-sm">{reason}</td>
                    <td class="py-4 ps-3 font-semibold text-[#062A1C] text-sm text-end latin whitespace-nowrap"><span class="sm:hidden font-normal text-neutral-secondary">الرصيد</span> {bal:,}</td>
                  </tr>"""
        bal -= delta
    return rows


def _tier_cards(current_idx):
    """The membership ladder. The current tier is inked and ringed; the others
    stay muted — a selected state that never reads like a hover (CLAUDE.md)."""
    cells = ""
    for i, (label, mn) in enumerate(POINT_TIERS):
        top = POINT_TIERS[i + 1][1] - 1 if i + 1 < len(POINT_TIERS) else None
        rng = f'<span class="latin">{mn:,}+</span>' if top is None else f'<span class="latin">{mn:,} – {top:,}</span>'
        cur = ' data-current' if i == current_idx else ''
        # The shining metallic membership badge (Ahmed, 2026-08-04) — same
        # gloss-swept badge as the sidebar, one per tier. No self-start here so
        # it centres in the card.
        blabel, bcls = TIERS[_TIER_KEYS[i]]
        badge = (f'<span class="tier-badge {bcls} inline-flex items-center px-3 py-1 '
                 f'rounded-full font-bold text-xs"><span class="relative z-10">{blabel}</span></span>')
        cells += f"""
                <div data-tier="{i}"{cur} class="tier-card flex flex-col items-center gap-2 p-4 border-2 rounded-2xl text-center">
                  {badge}
                  <span class="text-xs">{rng} نقطة</span>
                </div>"""
    return cells


def build():
    pts = CUSTOMER["points"]
    tp = tier_progress(pts)
    nxt_label = tp["next"][0] if tp["next"] else ""
    tonext = (f'<span class="latin">{tp["to_next"]:,}</span> نقطة للوصول لعضوية {nxt_label}'
              if tp["next"] else "وصلت لأعلى مستوى عضوية")
    earn = "".join(f"""
                <div class="flex flex-col gap-1 bg-white shadow-custom4 p-4 rounded-2xl">
                  <span class="place-items-center grid bg-interaction-base rounded-xl size-11 " aria-hidden="true"><img src="images/abuauf/icons/custom/{art}.svg" alt="" class="w-7 h-7" /></span>
                  <span class="mt-1 font-bold text-[#062A1C] text-sm">{title}</span>
                  <span class="text-neutral-secondary text-xs leading-5">{sub}</span>
                </div>""" for art, title, sub in _EARN)

    content = f"""
            <div class="flex flex-wrap justify-between items-center gap-3">
              {account_title("my-account-point.html", "نقاطي")}
              <button type="button" data-open="pointsRedeem" class="btn-elevate flex items-center gap-2 bg-cta hover:bg-cta-hover px-6 py-3 rounded-full font-semibold text-white text-sm transition-colors">
                <span class="w-4 h-4">{_COIN}</span>استبدال النقاط
              </button>
            </div>

            <!-- Available points + live tier progress. data-points is the sync
                 root; data-points-base lets scripts.js recompute remaining after
                 a redeem without hard-coding the start. -->
            <div data-points data-points-base="{pts}" class="flex flex-col gap-5 bg-primary shadow-custom4 p-6 xl:p-7 rounded-[20px] text-white">
              <div class="flex items-center gap-4">
                <img src="images/abuauf/icons/custom/points-on-dark.svg" alt="" class="w-16 h-16 object-contain shrink-0" />
                <div class="flex flex-col min-w-0">
                  <span class="text-white/70 text-sm">النقاط المتاحة</span>
                  <span class="font-bold text-4xl latin" data-points-balance>{pts:,}</span>
                </div>
              </div>
              <div>
                <div class="bg-white/20 rounded-full w-full h-2.5 overflow-hidden">
                  <div data-points-progress class="bg-accent-yellow rounded-full h-full transition-[width] duration-500" style="width:{tp['pct']}%"></div>
                </div>
                <p class="mt-2 text-white/80 text-xs text-end" data-points-tonext>{tonext}</p>
              </div>
            </div>

            <div class="flex flex-col gap-3">
              <h2 class="font-bold text-[#062A1C] text-lg">مستويات العضوية</h2>
              <div class="gap-3 grid grid-cols-3" data-tier-cards>{_tier_cards(tp['idx'])}
              </div>
            </div>

            <div class="flex flex-col gap-3">
              <h2 class="font-bold text-[#062A1C] text-lg">إزاي تكسب نقاط؟</h2>
              <div class="gap-3 grid grid-cols-2 lg:grid-cols-4">{earn}
              </div>
            </div>

            <!-- Points history, same table as the wallet's.
                 [data-points-history] is where scripts.js PREPENDS a redeem the
                 shopper has just made, so the row appears above the seeded ones
                 in the same newest-first order the rest of the table reads in.
                 Four columns from sm; on phones each row stacks into two lines
                 (.stack-table, styles.css), so nothing scrolls sideways. -->
            {card("سجل النقاط", f'''<div class="sm:overflow-x-auto"><table class="w-full sm:min-w-[460px] text-start stack-table stack-table--ledger">
              <thead>
                <tr class="border-neutral-divider border-b text-neutral-secondary text-xs">
                  <th class="py-2 pe-3 font-semibold text-start">النقاط</th>
                  <th class="py-2 px-3 font-semibold text-start">التاريخ</th>
                  <th class="py-2 px-3 font-semibold text-start">السبب</th>
                  <th class="py-2 ps-3 font-semibold text-end">الرصيد</th>
                </tr>
              </thead>
              <tbody data-points-history>{_point_rows(pts)}</tbody></table></div>''')}"""
    return account_page("نقاطي | أبو عوف", "رصيد نقاطك وطرق استبدالها.",
                        content, "my-account-point", "/my-account/points",
                        "نقاطي", "my-account-point.html")


_COIN = hi("arrow-up-down-round")
