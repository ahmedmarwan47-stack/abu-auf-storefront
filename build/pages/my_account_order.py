"""Single order — Figma 'Account > Single Order' (312:20393)."""
from _account import account_page, card, order_tracker
from catalog import e, in_category, money

SLUG = "my-account-order.html"
DELIVERY_FEE = 30.0



def build():
    items = in_category("Dates & Dried Fruits", 2)
    subtotal = sum(p["price"] for p in items)
    total = subtotal + DELIVERY_FEE

    lines = "".join(f"""
                <div class="flex items-center gap-3 py-3 border-neutral-divider border-b last:border-0">
                  <img src="{e(p['image'])}" alt="" class="bg-interaction-base p-1.5 rounded-lg w-16 h-16 object-contain shrink-0" loading="lazy" />
                  <div class="flex flex-col flex-1 gap-0.5 min-w-0">
                    <span class="font-semibold text-[#062A1C] text-sm line-clamp-2">{e(p.get('nameAr') or p['name'])}</span>
                    <span class="text-neutral-secondary text-xs">250 جم · عدد <span class="latin">1</span></span>
                  </div>
                  <span class="font-bold text-[#062A1C] text-sm latin shrink-0">EGP {money(p['price'])}</span>
                </div>""" for p in items)

    content = f"""
            <div class="flex flex-wrap justify-between items-center gap-3">
              <h1 class="font-bold text-[#062A1C] text-[28px] xl:text-[40px] leading-tight">طلب رقم <span class="latin">#30941</span></h1>
              <span class="bg-accent-yellow px-4 py-1.5 rounded-full font-semibold text-[#062A1C] text-xs">تحت التحضير</span>
            </div>
            {card("", order_tracker(1))}
            {card("تفاصيل الطلب", f'''<div class="flex flex-col">{lines}</div>
              <div class="flex flex-col gap-2 pt-3 border-neutral-divider border-t text-sm">
                <div class="flex justify-between"><span class="text-neutral-secondary">مصاريف التوصيل</span><span class="font-semibold text-[#062A1C] latin">EGP {money(DELIVERY_FEE)}</span></div>
                <div class="flex justify-between"><span class="text-neutral-secondary">الإجمالي</span><span class="font-semibold text-[#062A1C] latin">EGP {money(subtotal)}</span></div>
              </div>
              <div class="flex justify-between items-center pt-3 border-neutral-divider border-t">
                <span class="font-bold text-[#062A1C]">الإجمالي</span>
                <span class="font-bold text-[#062A1C] text-2xl latin">EGP {money(total)}</span>
              </div>''')}
            {card("عنوان التوصيل", '''<div class="flex flex-col gap-1 text-neutral-secondary text-sm">
                <span>شقة 3 - 220 شارع الحرية - الدور الأول</span><span>مصر الجديدة، القاهرة</span></div>''')}"""

    return account_page("تفاصيل الطلب | أبو عوف", "تفاصيل وحالة طلبك من أبو عوف.",
                        content, "my-account-order", "/my-account/order",
                        "تفاصيل الطلب", "my-account-orders.html")
