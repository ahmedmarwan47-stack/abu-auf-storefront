"""Store closed / out-of-hours notice."""
from components import page
from icons import hi

SLUG = "store-closed.html"


def build():
    body = """
      <section class="py-20">
        <div class="flex flex-col items-center gap-5 mx-auto px-4 max-w-[560px] text-center">
          <span class="place-items-center grid bg-interaction-base rounded-full size-24">
            __CLOCK__
          </span>
          <h1 class="font-bold text-[#062A1C] text-[28px] xl:text-[40px] leading-tight">المتجر مغلق حالياً</h1>
          <p class="text-neutral-secondary text-base xl:text-lg leading-8">
            مواعيد العمل من <span class="latin">9</span> صباحاً حتى <span class="latin">11</span> مساءً يومياً.
            تقدر تتصفح المنتجات دلوقتي وتكمل طلبك في المواعيد.
          </p>
          <div class="flex flex-wrap justify-center gap-3 mt-2">
            <a href="shop.html" class="btn-main bg-cta hover:bg-cta-hover px-8 rounded-full font-semibold text-white transition-colors">تصفح المنتجات</a>
            <a href="branches.html" class="btn-main hover:bg-interaction-base px-8 border border-cta rounded-full font-semibold text-cta transition-colors">أقرب فرع</a>
          </div>
        </div>
      </section>"""
    return page("المتجر مغلق | أبو عوف", "مواعيد عمل متجر أبو عوف الإلكتروني.",
                body.replace("__CLOCK__", hi("clock-01", "w-12 h-12 text-cta")), "store-closed", "/store-closed")
