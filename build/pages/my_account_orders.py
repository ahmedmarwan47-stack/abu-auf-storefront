"""Orders list — Figma 'Account > Orders' (312:27084)."""
from _account import ORDERS, account_page, account_title, card, order_drawer, order_rows

SLUG = "my-account-orders.html"


def build():
    # Whole-row-clickable table + a shared detail drawer (Ahmed, 2026-08-02):
    # the row markup and the drawer both come from _account.py, so the list page
    # and the dashboard stay in step.
    table = f"""
              <!-- Below sm each row is a two-line block, not a sideways scroll
                   (.stack-table, styles.css). -->
              <div class="sm:overflow-x-auto">
                <table class="w-full sm:min-w-[560px] stack-table stack-table--orders">
                  <thead>
                    <tr class="border-neutral-divider border-b text-neutral-secondary text-xs">
                      <th class="py-3 ps-2 font-medium text-start">رقم الطلب</th>
                      <th class="py-3 font-medium text-start">التاريخ</th>
                      <th class="py-3 font-medium text-start">حالة الطلب</th>
                      <th class="py-3 font-medium text-start">المجموع</th>
                      <th class="py-3"></th>
                    </tr>
                  </thead>
                  <tbody>{order_rows(ORDERS)}
                  </tbody>
                </table>
              </div>"""

    content = f"""
            {account_title("my-account-orders.html", "طلباتي")}
            {card("", table)}
            {order_drawer(ORDERS)}"""

    return account_page("طلباتي | أبو عوف", "تابع كل طلباتك من أبو عوف.",
                        content, "my-account-orders", "/my-account/orders",
                        "طلباتي", "my-account-orders.html")
