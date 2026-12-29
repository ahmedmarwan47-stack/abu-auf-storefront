/* =====================================================================
   scripts.js — shared behaviour for the static Abu Auf build.

   Replaces the React runtime with vanilla JS:
     • Injects the shared header, footer and overlay chrome into every
       page (each page only ships a #site-header / #site-footer mount
       point, so markup stays DRY and works from the file:// protocol).
     • Re-implements the interactive pieces that were React components:
       mobile menu drawer, cart drawer, search modal, location bottom
       sheet, sticky-on-scroll navbar and mega-menu hover.
     • Provides page-level helpers: carousels (replacing Swiper),
       accordions, tabs, quantity steppers, toasts and demo forms.

   The document is Arabic-first and renders RTL. Anything that positions
   against a physical edge must use logical properties (ms/me, ps/pe,
   start/end) so it mirrors correctly.

   Menus, footer columns, socials and contact details below mirror the
   Abu Auf Figma; product data lives in data/catalog.json.
   ===================================================================== */
(function () {
  "use strict";

  /* ---------------------------------------------------------------
     Placeholder content (formerly fetched from the CMS)
     --------------------------------------------------------------- */
  /*
   * Category names and slugs are the real ones from the Abu Auf WooCommerce
   * catalog (see data/catalog.json). Arabic labels in the header nav follow
   * the Figma wording, which is occasionally shorter than the CMS category
   * name — e.g. "المكسرات" in the nav vs "مكسرات وحبوب ومقرمشات" in the grid.
   */
  const SUPPORT_MENU = [
    { title: "قصتنا", url: "/about" },
    { title: "المكافآت", url: "/rewards" },
    { title: "الفروع", url: "/branches" },
    { title: "منتجات أبو عوف خارج مصر", url: "/export" },
    { title: "البلوج", url: "/blogs" },
    { title: "سياسة التوصيل والاسترجاع", url: "/return-policy" },
    { title: "أتصل بنا", url: "/contact-us" },
  ];

  const MAIN_MENU = [
    {
      name: "العروض و الخصومات",
      url: "/shop/offers-promotions",
      icon: "images/abuauf/icons/icon-coupon.svg",
      // A mixed spread (dates, nuts, dried fruit, coffee) reads as "offers across
      // the store". offers.png replaces the old flattened montage (offers.webp)
      // with a shot framed to match the rest of the set: cream textured ground,
      // speckled bowls + wooden tray, leaf garnish, product margin on every side
      // so it survives any crop.
      image: "images/abuauf/categories/offers.webp",
    },
    {
      // The seasonal Christmas-tree badge that used to sit here was removed at
      // Ahmed's request. `desktopNavItem` no longer renders a badge at all.
      name: "المكسرات",
      url: "/shop/nuts-crackers",
      image: "images/abuauf/categories/Nuts.webp",
      children: [
        { name: "مكسرات نيئة", url: "/shop/raw-nuts" },
        { name: "مكسرات محمصة ومملحة", url: "/shop/roasted-salted-nuts" },
        { name: "مكسرات بنكهات", url: "/shop/flavored-nuts" },
        { name: "تشكيلة مكسرات", url: "/shop/mix-nuts" },
        { name: "حبوب ومقرمشات", url: "/shop/seeds-crackers" },
      ],
    },
    {
      name: "القهوة",
      url: "/shop/coffee-beverage",
      image: "images/abuauf/categories/Drinks-1.webp",
      // Real coffee sub-categories (slug + Arabic label off the live abuauf.com
      // coffee filter bar), limited to the ones our 99-product sample actually
      // covers — the others (brazilian-packed, espresso, hot-drinks, …) hold
      // none of our products, so a tile for them would land on an empty filter.
      // These slugs match the chips shop_category.py builds, so a click opens
      // shop-category.html#<slug> with that sub-category already applied.
      children: [
        { name: "قهوة تركي معبأة", url: "/shop/turkish-coffee-packed" },
        { name: "قهوة مطحونة فريش", url: "/shop/fresh-grounded-coffee" },
        { name: "قهوة سريعة التحضير", url: "/shop/instant-coffee" },
        { name: "قهوة عربي", url: "/shop/arabic-coffee" },
      ],
    },
    {
      name: "التمور والفواكه المجففة",
      url: "/shop/dates-dried-fruits",
      image: "images/abuauf/categories/Dates.webp",
      children: [
        { name: "تمور", url: "/shop/dates-datesdried-fruits" },
        { name: "فواكه مجففة", url: "/shop/dried-fruits" },
      ],
    },
    {
      name: "الوجبات صحية",
      url: "/shop/healthy-snacks",
      image: "images/abuauf/categories/Healthy_Snaks2.webp",
      children: [
        { name: "ألواح صحية", url: "/shop/healthy-bars" },
        { name: "سناكس بروتين", url: "/shop/protein-healthy-bars" },
        { name: "حبوب صحية", url: "/shop/healthy-grains" },
      ],
    },
    // Distinct from القهوة above: sharing a slug made both tabs read as the
    // active page at once. No dedicated hot-drinks photo exists, so it borrows
    // the coffee shot — a warm beverage either way. Flagged in DESIGN-NOTES.
    { name: "المشروبات", url: "/shop/hot-drinks", image: "images/abuauf/categories/Drinks-1.webp" },
    { name: "البهارات والزيوت", url: "/shop/spices-kitchen-baking", image: "images/abuauf/categories/Spices-Category-1.webp" },
    { name: "الهدايا", url: "/shop/gifting-seasonal", image: "images/abuauf/categories/gifts.webp" },
  ];

  /* Column order is RTL reading order: rightmost column first. */
  const FOOTER_COLUMNS = [
    {
      name: "أقسام المنتجات",
      links: [
        { title: "العروض و الخصومات", url: "/shop/offers-promotions" },
        { title: "المكسرات", url: "/shop/nuts-crackers" },
        { title: "القهوة", url: "/shop/coffee-beverage" },
        { title: "التمور والفواكه المجففة", url: "/shop/dates-dried-fruits" },
        { title: "الوجبات صحية", url: "/shop/healthy-snacks" },
        { title: "البهارات والزيوت", url: "/shop/spices-kitchen-baking" },
        { title: "الهدايا", url: "/shop/gifting-seasonal" },
      ],
    },
    {
      name: "عن الشركة",
      links: [
        { title: "قصتنا", url: "/about" },
        { title: "فروعنا", url: "/branches" },
        { title: "وصفاتنا", url: "/recipes" },
        { title: "التصدير", url: "/export" },
        { title: "الموزعين في مصر", url: "/distributors" },
        { title: "شركاء النجاح", url: "/partners" },
        { title: "فرص وظائف", url: "/careers" },
        { title: "إبداء الرأي", url: "/contact-us" },
      ],
    },
    {
      name: "المساعدة",
      links: [
        { title: "الاسئلة الشائعة", url: "/faqs" },
        { title: "تعليقات العملاء", url: "/reviews" },
        { title: "التوصيل أو الاستلام", url: "/return-policy" },
        { title: "تطبيق الجوال", url: "/app" },
        { title: "الشروط والاحكام", url: "/terms-conditions" },
        { title: "سياسة الخصوصية", url: "/privacy-policy" },
        { title: "سياسة الاسترجاع", url: "/return-policy" },
      ],
    },
  ];

  /* Contact details from the Figma footer. */
  const CONTACT = {
    hotline: "19969",
    address: "المنطقة الصناعية 31-33، التجمع الثالث، القاهرة الجديدة، مصر",
  };

  /* Real Abu Auf accounts; glyphs are the Figma social icon set. */
  const SOCIALS = [
    {
      title: "فيسبوك",
      href: "https://www.facebook.com/abuauf",
      icon: "images/abuauf/social/icon-facebook.svg",
    },
    {
      title: "انستجرام",
      href: "https://www.instagram.com/abuauf_egypt",
      icon: "images/abuauf/social/icon-instagram.svg",
    },
    {
      title: "لينكد إن",
      href: "https://www.linkedin.com/company/abu-auf",
      icon: "images/abuauf/social/icon-linkedin.svg",
    },
    {
      title: "يوتيوب",
      href: "https://www.youtube.com/@abuauf7602",
      icon: "images/abuauf/social/icon-youtube.svg",
    },
  ];

  /* ---------------------------------------------------------------
     Route → static-file mapping
     --------------------------------------------------------------- */
  /* Every nav category has its own page now (shop_category.build_many,
     Mark 2026-12-28): its own title and only its own sub-category chips.
     Coffee keeps the page it always had. */
  const CATEGORY_PAGE = {
    "coffee-beverage": "shop-category.html",
    "offers-promotions": "shop-offers-promotions.html",
    "nuts-crackers": "shop-nuts-crackers.html",
    "dates-dried-fruits": "shop-dates-dried-fruits.html",
    "healthy-snacks": "shop-healthy-snacks.html",
    "kitchen-baking": "shop-kitchen-baking.html",
    "spices-kitchen-baking": "shop-spices-kitchen-baking.html",
    "gifting-seasonal": "shop-gifting-seasonal.html",
  };

  /* Sub-category slug → parent category slug, taken from the nav itself so the
     two cannot drift apart. */
  const CHILD_TO_PARENT = (function () {
    const m = {};
    MAIN_MENU.forEach(function (i) {
      const parent = (i.url || "").replace("/shop/", "");
      (i.children || []).forEach(function (c) {
        m[(c.url || "").replace("/shop/", "")] = parent;
      });
    });
    // المشروبات rides on /shop/hot-drinks but hot-drinks is no longer a listed
    // coffee child (our sample has none), so alias it to the coffee category so
    // that tab still lands on the coffee page rather than an unfiltered shop.
    m["hot-drinks"] = "coffee-beverage";
    return m;
  })();

  /* Children of a category that has its OWN listing page (CATEGORY_PAGE) route
     to that page with the child slug as a hash, so the page's sub-category chip
     is applied on arrival — this is what makes the coffee sub-categories filter
     from the mega menu. Children of every other category have no dedicated page,
     so they fall through to CHILD_TO_PARENT and filter their parent on shop.html
     (the same path التمور / المكسرات already take). */
  const CHILD_PAGE_HASH = (function () {
    const m = {};
    MAIN_MENU.forEach(function (i) {
      const page = CATEGORY_PAGE[(i.url || "").replace("/shop/", "")];
      if (!page) return;
      (i.children || []).forEach(function (c) {
        m[(c.url || "").replace("/shop/", "")] = page;
      });
    });
    return m;
  })();

  /* Demo: static informational pages link nowhere (Ahmed, 2026-08-02). The
     client is being walked through the shipping cycle — browse, cart, checkout,
     account — so the chrome's links to the placeholder content pages (about,
     blog, branches, contact, policies, rewards, export) resolve to "#" and stay
     put instead of wandering off into unfinished static pages. Empty this set to
     restore full navigation for launch. */
  const DEMO_DEAD_PAGES = new Set([
    "about.html", "branches.html", "faqs.html", "contact-us.html",
    "privacy-policy.html", "terms-conditions.html", "return-policy.html",
    "blogs.html", "blog.html", "rewards.html", "export.html", "store-closed.html",
  ]);
  function pageHref(url) {
    const href = pageHrefRaw(url);
    return DEMO_DEAD_PAGES.has(href) ? "#" : href;
  }
  function pageHrefRaw(url) {
    if (!url) return "#";
    if (/^https?:\/\//.test(url) || url.startsWith("#") || url.endsWith(".html"))
      return url;
    const clean = "/" + url.replace(/^\/+/, "").replace(/\/+$/, "");
    const map = {
      "/": "index.html",
      "/about": "about.html",
      "/branches": "branches.html",
      "/faqs": "faqs.html",
      "/contact-us": "contact-us.html",
      "/privacy-policy": "privacy-policy.html",
      "/terms-conditions": "terms-conditions.html",
      "/return-policy": "return-policy.html",
      "/blogs": "blogs.html",
      "/recipes": "recipe.html",
      "/rewards": "rewards.html",
      "/export": "export.html",
      "/shop": "shop.html",
      "/cart": "cart.html",
      "/checkout": "checkout.html",
      "/thank-you": "thank-you.html",
      "/login": "login.html",
      "/register": "register.html",
      "/verify": "verify.html",
      "/complete-mobile": "complete-mobile.html",
      "/forget-password": "forget-password.html",
      "/reset-password": "reset-password.html",
      "/store-closed": "store-closed.html",
      "/my-account": "my-account.html",
    };
    if (map[clean]) return map[clean];
    /*
     * Category routes. Only one category page exists — shop-category.html, the
     * Figma Collection worked example for coffee — and every /shop/<slug> used
     * to resolve to it, so tapping "المكسرات" in the nav landed you on coffee.
     * Real category slugs now open the listing filtered to that category.
     * Sub-category slugs have no field in catalog.json, so they fall back to
     * their parent, which MAIN_MENU already records.
     */
    if (clean.startsWith("/shop/")) {
      const slug = clean.slice("/shop/".length);
      // A sub-category of a category that has its own page (coffee) opens that
      // page with its chip pre-applied; everything else filters its parent.
      if (CHILD_PAGE_HASH[slug]) return CHILD_PAGE_HASH[slug] + "#" + slug;
      const cat = CHILD_TO_PARENT[slug] || slug;
      return CATEGORY_PAGE[cat] || "shop.html#" + cat;
    }
    if (clean.startsWith("/products/")) return "product.html";
    // Mix-and-match offers: one page per offer, built from build/bundles.py.
    if (clean.startsWith("/offers/")) return "offer-" + clean.split("/")[2] + ".html";
    if (clean.startsWith("/blogs/")) return "blog.html";
    // One recipe page exists, so every recipe route opens it (DESIGN-NOTES §1).
    if (clean.startsWith("/recipes/")) return "recipe.html";
    if (clean.startsWith("/my-account/"))
      return "my-account-" + clean.split("/")[2] + ".html";
    return "index.html";
  }

  const esc = (s) =>
    String(s == null ? "" : s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );

  /* ---------------------------------------------------------------
     SVG icons (ported from the React icon components)

     Every glyph is `w-full h-full` and paints in `currentColor`, so **the
     wrapper decides the size and the colour** — one rule, no surprises.

     They used to carry their own `w-4`/`w-5`/`w-6`, which silently fought the
     wrapper: the masthead chevrons sat in a `w-6 h-6` span but drew at 16px,
     and the breadcrumb arrows drew at 20px inside a 16px box and overflowed
     it. `menu` was worse — hardcoded `width="31" height="30"` and
     `stroke="white"`, so it ignored both.
     --------------------------------------------------------------- */
  /* icons:start, written by build/icons.py; edit it there */
  const ICON = {
    account: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M6.57757 15.4816C9.89519 13.5061 14.1048 13.5061 17.4224 15.4816C18.8372 16.324 22.5466 18.0441 20.2873 20.1966C19.1837 21.248 17.9545 22 16.4091 22H7.59087C6.04549 22 4.81631 21.248 3.71266 20.1966C1.45336 18.0441 5.1628 16.324 6.57757 15.4816Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M16.5 6.5C16.5 8.98528 14.4853 11 12 11C9.51472 11 7.5 8.98528 7.5 6.5C7.5 4.01472 9.51472 2 12 2C14.4853 2 16.5 4.01472 16.5 6.5Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/></svg>",
    search: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M17.5 17.5L22 22\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M20 11C20 6.02944 15.9706 2 11 2C6.02944 2 2 6.02944 2 11C2 15.9706 6.02944 20 11 20C15.9706 20 20 15.9706 20 11Z\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    location: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M13.6177 21.367C13.1841 21.773 12.6044 22 12.0011 22C11.3978 22 10.8182 21.773 10.3845 21.367C6.41302 17.626 1.09076 13.4469 3.68627 7.37966C5.08963 4.09916 8.45834 2 12.0011 2C15.5439 2 18.9126 4.09916 20.316 7.37966C22.9082 13.4393 17.599 17.6389 13.6177 21.367Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M15.5 11C15.5 12.933 13.933 14.5 12 14.5C10.067 14.5 8.5 12.933 8.5 11C8.5 9.067 10.067 7.5 12 7.5C13.933 7.5 15.5 9.067 15.5 11Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/></svg>",
    globe: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\" stroke-width=\"1.5\" stroke=\"currentColor\"/><ellipse cx=\"12\" cy=\"12\" rx=\"4\" ry=\"10\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M2 12H22\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    grid: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M6 22C4.45956 22 3.68934 22 3.12353 21.6533C2.80693 21.4593 2.54074 21.1931 2.34673 20.8765C2 20.3107 2 19.5404 2 18C2 16.4596 2 15.6893 2.34673 15.1235C2.54074 14.8069 2.80693 14.5407 3.12353 14.3467C3.68934 14 4.45956 14 6 14C7.54044 14 8.31066 14 8.87647 14.3467C9.19307 14.5407 9.45926 14.8069 9.65327 15.1235C10 15.6893 10 16.4596 10 18C10 19.5404 10 20.3107 9.65327 20.8765C9.45926 21.1931 9.19307 21.4593 8.87647 21.6533C8.31066 22 7.54044 22 6 22Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M18 22C16.4596 22 15.6893 22 15.1235 21.6533C14.8069 21.4593 14.5407 21.1931 14.3467 20.8765C14 20.3107 14 19.5404 14 18C14 16.4596 14 15.6893 14.3467 15.1235C14.5407 14.8069 14.8069 14.5407 15.1235 14.3467C15.6893 14 16.4596 14 18 14C19.5404 14 20.3107 14 20.8765 14.3467C21.1931 14.5407 21.4593 14.8069 21.6533 15.1235C22 15.6893 22 16.4596 22 18C22 19.5404 22 20.3107 21.6533 20.8765C21.4593 21.1931 21.1931 21.4593 20.8765 21.6533C20.3107 22 19.5404 22 18 22Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M6 10C4.45956 10 3.68934 10 3.12353 9.65327C2.80693 9.45926 2.54074 9.19307 2.34673 8.87647C2 8.31066 2 7.54044 2 6C2 4.45956 2 3.68934 2.34673 3.12353C2.54074 2.80693 2.80693 2.54074 3.12353 2.34673C3.68934 2 4.45956 2 6 2C7.54044 2 8.31066 2 8.87647 2.34673C9.19307 2.54074 9.45926 2.80693 9.65327 3.12353C10 3.68934 10 4.45956 10 6C10 7.54044 10 8.31066 9.65327 8.87647C9.45926 9.19307 9.19307 9.45926 8.87647 9.65327C8.31066 10 7.54044 10 6 10Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M18 10C16.4596 10 15.6893 10 15.1235 9.65327C14.8069 9.45926 14.5407 9.19307 14.3467 8.87647C14 8.31066 14 7.54044 14 6C14 4.45956 14 3.68934 14.3467 3.12353C14.5407 2.80693 14.8069 2.54074 15.1235 2.34673C15.6893 2 16.4596 2 18 2C19.5404 2 20.3107 2 20.8765 2.34673C21.1931 2.54074 21.4593 2.80693 21.6533 3.12353C22 3.68934 22 4.45956 22 6C22 7.54044 22 8.31066 21.6533 8.87647C21.4593 9.19307 21.1931 9.45926 20.8765 9.65327C20.3107 10 19.5404 10 18 10Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/></svg>",
    mail: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M2 6L8.91302 9.91697C11.4616 11.361 12.5384 11.361 15.087 9.91697L22 6\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M9.09882 3.53656C11.0393 3.48781 12.9607 3.48781 14.9012 3.53657C18.0497 3.61568 19.6239 3.65523 20.7551 4.79066C21.8862 5.92609 21.9189 7.45886 21.9842 10.5244C22.0053 11.5101 22.0053 12.4899 21.9842 13.4756C21.9189 16.5412 21.8862 18.0739 20.7551 19.2094C19.6239 20.3448 18.0497 20.3843 14.9012 20.4634C12.9607 20.5122 11.0393 20.5122 9.09883 20.4634C5.95033 20.3843 4.37608 20.3448 3.24496 19.2094C2.11383 18.0739 2.08114 16.5412 2.01577 13.4756C1.99475 12.4899 1.99474 11.5101 2.01576 10.5244C2.08114 7.45885 2.11382 5.92608 3.24495 4.79065C4.37608 3.65521 5.95033 3.61566 9.09882 3.53656Z\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    plus: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M12 4V20M20 12H4\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    minus: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M20 12L4 12\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    gift: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M4 11V15C4 18.2998 4 19.9497 5.02513 20.9749C6.05025 22 7.70017 22 11 22H13C16.2998 22 17.9497 22 18.9749 20.9749C20 19.9497 20 18.2998 20 15V11\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M5.5 11H18.5C19.4346 11 19.9019 11 20.25 10.8392C20.478 10.7339 20.6674 10.5824 20.799 10.4C21 10.1215 21 9.74769 21 9C21 8.25231 21 7.87846 20.799 7.6C20.6674 7.41758 20.478 7.26609 20.25 7.16077C19.9019 7 19.4346 7 18.5 7H5.5C4.56538 7 4.09808 7 3.75 7.16077C3.52197 7.26609 3.33261 7.41758 3.20096 7.6C3 7.87846 3 8.25231 3 9C3 9.74769 3 10.1215 3.20096 10.4C3.33261 10.5824 3.52197 10.7339 3.75 10.8392C4.09808 11 4.56538 11 5.5 11Z\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M12 7V5.85714C12 3.7269 10.2731 2 8.14286 2H7.78571C6.79949 2 6 2.79949 6 3.78571C6 5.56091 7.43908 7 9.21429 7H12Z\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M12 7V5.85714C12 3.7269 13.7269 2 15.8571 2H16.2143C17.2005 2 18 2.79949 18 3.78571C18 5.56091 16.5609 7 14.7857 7H12Z\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M12 11L12 22\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    alert: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M12 21.5C7.17265 21.5 4.75897 21.5 3.46496 20.3097C2.75308 19.6549 2.26239 18.7866 2.06322 17.8293C1.70119 16.0893 2.90803 13.9539 5.32171 9.68293C7.73539 5.41199 8.94222 3.27651 10.5983 2.72681C11.5093 2.4244 12.4907 2.4244 13.4017 2.72681C15.0578 3.27651 16.2646 5.41199 18.6783 9.68293C21.092 13.9539 22.2988 16.0893 21.9368 17.8293C21.7376 18.7866 21.2469 19.6549 20.535 20.3097C19.241 21.5 16.8274 21.5 12 21.5Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M12.2422 17V13C12.2422 12.5286 12.2422 12.2929 12.0957 12.1464C11.9493 12 11.7136 12 11.2422 12\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M11.992 9H12.001\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    error: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M11.992 15H12.001\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M12 12L12 8\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    info: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M12.2422 17V12C12.2422 11.5286 12.2422 11.2929 12.0957 11.1464C11.9493 11 11.7136 11 11.2422 11\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M11.992 8H12.001\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    close: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M19 5L5 19M5 5L19 19\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    check: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M5 14L8.5 17.5L19 6.5\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    chevronDown: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M18 9.00005C18 9.00005 13.5811 15 12 15C10.4188 15 6 9 6 9\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    star: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M11.9961 1.25C13.0454 1.25 13.8719 2.04253 14.3995 3.11191L16.1616 6.66516C16.215 6.77513 16.3417 6.92998 16.5321 7.07164C16.7223 7.21315 16.9086 7.29121 17.0311 7.3118L20.2207 7.84613C21.3729 8.03973 22.3386 8.60449 22.6521 9.5879C22.9653 10.5705 22.5064 11.5916 21.6778 12.4216L21.677 12.4225L19.1991 14.9209C19.1009 15.0199 18.9909 15.2064 18.9219 15.4494C18.8534 15.6908 18.8473 15.9107 18.8784 16.0527L18.8788 16.0547L19.5877 19.1454C19.8818 20.4317 19.7843 21.7073 18.8771 22.3742C17.9667 23.0433 16.7227 22.7467 15.5925 22.0736L12.6026 20.289C12.477 20.214 12.2614 20.1532 12.0011 20.1532C11.7427 20.1532 11.5226 20.2132 11.3888 20.291L11.3869 20.2921L8.40288 22.0732C7.27405 22.7487 6.03154 23.04 5.12111 22.3702C4.21449 21.7032 4.11214 20.43 4.40711 19.1447L5.1159 16.0547L5.11633 16.0527C5.14741 15.9107 5.14133 15.6908 5.0728 15.4494C5.0038 15.2064 4.89379 15.0199 4.79558 14.9209L2.31585 12.4206C1.49265 11.5906 1.03521 10.5704 1.34595 9.58925C1.65759 8.60525 2.62143 8.0398 3.77433 7.84606L6.96132 7.31219L6.96233 7.31202C7.07917 7.29175 7.2627 7.21456 7.45248 7.07268C7.64261 6.93054 7.76959 6.77535 7.82312 6.66516L7.82582 6.65967L9.58562 3.11097L9.58632 3.10957C10.119 2.04108 10.948 1.25 11.9961 1.25Z\" fill=\"currentColor\"/></svg>",
    logout: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M15 17.625C14.9264 19.4769 13.3831 21.0494 11.3156 20.9988C10.8346 20.987 10.2401 20.8194 9.05112 20.484C6.18961 19.6768 3.70555 18.3203 3.10956 15.2815C3 14.723 3 14.0944 3 12.8373L3 11.1627C3 9.90561 3 9.27705 3.10956 8.71846C3.70555 5.67965 6.18961 4.32316 9.05112 3.51603C10.2401 3.18064 10.8346 3.01295 11.3156 3.00119C13.3831 2.95061 14.9264 4.52307 15 6.37501\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke=\"currentColor\"/><path d=\"M21 12H10M21 12C21 11.2998 19.0057 9.99153 18.5 9.5M21 12C21 12.7002 19.0057 14.0085 18.5 14.5\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    cart: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M1.5 2C1.5 1.44772 1.94772 1 2.5 1H3.43845C4.81505 1 6.015 1.93689 6.34887 3.27239L6.35349 3.29084L8.75951 14.7507C8.87299 15.2912 8.52682 15.8214 7.98632 15.9348C7.44582 16.0483 6.91566 15.7021 6.80218 15.1616L4.40464 3.74218C4.28811 3.30517 3.89205 3 3.43845 3H2.5C1.94772 3 1.5 2.55228 1.5 2Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"currentColor\"/><path d=\"M21.9392 6.45417C21.6333 6.03323 21.2009 5.87453 20.7861 5.80867C20.4157 5.74986 19.9521 5.74993 19.4483 5.75001L5.08203 5.75001L7.39151 16.75H15.2636C16.4615 16.75 17.4602 16.5622 18.2933 16.1756C19.1348 15.785 19.7674 15.21 20.2536 14.5004C21.1921 13.1307 21.5912 11.2313 21.9967 9.2171L22.0061 9.17024C22.1174 8.61746 22.2152 8.13213 22.2424 7.73698C22.2712 7.31751 22.2336 6.85935 21.9392 6.45417Z\" fill=\"currentColor\"/><path d=\"M5.96124 15.987C6.55421 15.2897 7.43219 14.7617 8.46857 14.7617H9C9.55228 14.7617 10 15.2094 10 15.7617C10 16.314 9.55228 16.7617 9 16.7617H8.46857C8.1416 16.7617 7.78529 16.9293 7.48481 17.2826C7.30846 17.49 7.17262 17.7388 7.09019 18.0016H17.5C18.0523 18.0016 18.5 18.4493 18.5 19.0016C18.5 19.5539 18.0523 19.1245 17.5 19.1245L16.0969 20.0016H11.9557L10.5696 19.1245L9.18357 20.0016H6.41143C5.59384 20.0016 5 19.3231 5 18.573C5 17.6124 5.36948 16.6828 5.96124 15.987Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"currentColor\"/><path d=\"M10.5 19.4961C10.0858 19.4961 9.75 19.8319 9.75 20.2461C9.75 20.6603 10.0858 20.9961 10.5 20.9961C10.9142 20.9961 11.25 20.6603 11.25 20.2461C11.25 19.8319 10.9142 19.4961 10.5 19.4961ZM8.25 20.2461C8.25 19.0035 9.25736 17.9961 10.5 17.9961C11.7426 17.9961 12.75 19.0035 12.75 20.2461C12.75 21.4887 11.7426 22.4961 10.5 22.4961C9.25736 22.4961 8.25 21.4887 8.25 20.2461Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"currentColor\"/><path d=\"M17.5 19.4961C17.0858 19.4961 16.75 19.8319 16.75 20.2461C16.75 20.6603 17.0858 20.9961 17.5 20.9961C17.9142 20.9961 18.25 20.6603 18.25 20.2461C18.25 19.8319 17.9142 19.4961 17.5 19.4961ZM15.25 20.2461C15.25 19.0035 16.2574 17.9961 17.5 17.9961C18.7426 17.9961 19.75 19.0035 19.75 20.2461C19.75 21.4887 18.7426 22.4961 17.5 22.4961C16.2574 22.4961 15.25 21.4887 15.25 20.2461Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"currentColor\"/></svg>",
    arrowRight: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M9.00005 6C9.00005 6 15 10.4189 15 12C15 13.5812 9 18 9 18\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    arrowLeft: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M15 6C15 6 9.00001 10.4189 9 12C8.99999 13.5812 15 18 15 18\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    up: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M12 4L12 20\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M17 8.99996C17 8.99996 13.3176 4.00001 12 4C10.6824 3.99999 7 9 7 9\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    down: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M12 19.9999L12 3.99988\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/><path d=\"M17 15C17 15 13.3176 20 12 20C10.6824 20 7 15 7 15\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    phone: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M3.77762 11.9424C2.8296 10.2893 2.37185 8.93948 2.09584 7.57121C1.68762 5.54758 2.62181 3.57081 4.16938 2.30947C4.82345 1.77638 5.57323 1.95852 5.96 2.6524L6.83318 4.21891C7.52529 5.46057 7.87134 6.08139 7.8027 6.73959C7.73407 7.39779 7.26737 7.93386 6.33397 9.00601L3.77762 11.9424ZM3.77762 11.9424C5.69651 15.2883 8.70784 18.3013 12.0576 20.2224M12.0576 20.2224C13.7107 21.1704 15.0605 21.6282 16.4288 21.9042C18.4524 22.3124 20.4292 21.3782 21.6905 19.8306C22.2236 19.1766 22.0415 18.4268 21.3476 18.04L19.7811 17.1668C18.5394 16.4747 17.9186 16.1287 17.2604 16.1973C16.6022 16.2659 16.0661 16.7326 14.994 17.666L12.0576 20.2224Z\" stroke-width=\"1.5\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    trash: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M19.5825 15.6564C19.5058 16.9096 19.4449 17.9041 19.3202 18.6984C19.1922 19.5131 18.9874 20.1915 18.5777 20.7849C18.2029 21.3278 17.7204 21.786 17.1608 22.1303C16.5491 22.5067 15.8661 22.6713 15.0531 22.75L8.92739 22.7499C8.1135 22.671 7.42972 22.5061 6.8176 22.129C6.25763 21.7841 5.77494 21.3251 5.40028 20.7813C4.99073 20.1869 4.78656 19.5075 4.65957 18.6917C4.53574 17.8962 4.47623 16.9003 4.40122 15.6453L3.75 4.75H20.25L19.5825 15.6564ZM9.5 17.9609C9.08579 17.9609 8.75 17.6252 8.75 17.2109L8.75 11.2109C8.75 10.7967 9.08579 10.4609 9.5 10.4609C9.91421 10.4609 10.25 10.7967 10.25 11.2109L10.25 17.2109C10.25 17.6252 9.91421 17.9609 9.5 17.9609ZM15.25 11.2109C15.25 10.7967 14.9142 10.4609 14.5 10.4609C14.0858 10.4609 13.75 10.7967 13.75 11.2109V17.2109C13.75 17.6252 14.0858 17.9609 14.5 17.9609C14.9142 17.9609 15.25 17.6252 15.25 17.2109V11.2109Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"currentColor\"/><path d=\"M13.3473 1.28277C13.9124 1.33331 14.4435 1.50576 14.8996 1.84591C15.2369 2.09748 15.4712 2.40542 15.6714 2.73893C15.8569 3.04798 16.0437 3.4333 16.2555 3.8704L16.6823 4.7507H21C21.5523 4.7507 22 5.19842 22 5.7507C22 6.30299 21.5523 6.7507 21 6.7507C14.9998 6.7507 9.00019 6.7507 3 6.7507C2.44772 6.7507 2 6.30299 2 5.7507C2 5.19842 2.44772 4.7507 3 4.7507H7.40976L7.76556 3.97016C7.97212 3.51696 8.15403 3.11782 8.33676 2.79754C8.53387 2.45207 8.76721 2.13237 9.10861 1.87046C9.57032 1.51626 10.1121 1.33669 10.6899 1.28409C11.1249 1.24449 11.5634 1.24994 12 1.25064C12.5108 1.25146 12.97 1.24902 13.3473 1.28277ZM9.60776 4.7507H14.4597C14.233 4.28331 14.088 3.98707 13.9566 3.7682C13.7643 3.44787 13.5339 3.30745 13.1691 3.27482C12.9098 3.25163 12.5719 3.2507 12.0345 3.2507C11.4837 3.2507 11.137 3.25166 10.8712 3.27585C10.4971 3.30991 10.2639 3.45568 10.0739 3.78866C9.94941 4.00687 9.81387 4.29897 9.60776 4.7507Z\" fill-rule=\"evenodd\" clip-rule=\"evenodd\" fill=\"currentColor\"/></svg>",
    heart: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M13.0344 4.06801C14.4404 3.01211 16.7809 2.34923 19.4626 3.99415C22.9819 6.15294 23.7783 13.2749 15.6605 19.2834C14.1143 20.4278 13.3412 21 12 21C10.6588 21 9.88572 20.4278 8.33953 19.2834C0.221721 13.2749 1.01807 6.15294 4.53744 3.99415C7.21909 2.34923 9.55962 3.01211 10.9656 4.06801C11.5422 4.50096 11.8304 4.71743 12 4.71743C12.1696 4.71743 12.4578 4.50096 13.0344 4.06801Z\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke=\"currentColor\"/></svg>",
    heartFull: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M4.1449 3.35515C7.12587 1.52662 9.8001 2.25537 11.4156 3.46861C11.6814 3.6682 11.8638 3.8048 11.9996 3.89704C12.1354 3.8048 12.3178 3.6682 12.5836 3.46861C14.1991 2.25537 16.8734 1.52662 19.8543 3.35515C21.9156 4.61952 23.0754 7.2606 22.6684 10.2951C22.2595 13.3443 20.2859 16.7929 16.1063 19.8865C14.6549 20.9614 13.5897 21.7503 11.9996 21.7503C10.4095 21.7503 9.34433 20.9614 7.89294 19.8865C3.71334 16.7929 1.73976 13.3443 1.33081 10.2951C0.923824 7.2606 2.08365 4.61952 4.1449 3.35515Z\" fill=\"currentColor\"/></svg>",
    clock: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M12 8V12L14 14\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke=\"currentColor\"/></svg>",
    wallet: "<svg viewBox=\"0 0 24 24\" fill=\"none\" class=\"hi w-full h-full\" aria-hidden=\"true\"><path d=\"M16 14C16 14.8284 16.6716 15.5 17.5 15.5C18.3284 15.5 19 14.8284 19 14C19 13.1716 18.3284 12.5 17.5 12.5C16.6716 12.5 16 13.1716 16 14Z\" stroke-width=\"1.5\" stroke=\"currentColor\"/><path d=\"M10 7H16C18.8284 7 20.2426 7 21.1213 7.87868C22 8.75736 22 10.1716 22 13V15C22 17.8284 22 19.2426 21.1213 20.1213C20.2426 21 18.8284 21 16 21H10C6.22876 21 4.34315 21 3.17157 19.8284C2 18.6569 2 16.7712 2 13V11C2 7.22876 2 5.34315 3.17157 4.17157C4.34315 3 6.22876 3 10 3H14C14.93 3 15.395 3 15.7765 3.10222C16.8117 3.37962 17.6204 4.18827 17.8978 5.22354C18 5.60504 18 6.07003 18 7\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke=\"currentColor\"/></svg>",
  };
  /* icons:end */

  const isCheckout = () => document.body.getAttribute("data-page") === "checkout";
  const currentPath = () => document.body.getAttribute("data-path") || "/";

  /* ---------------------------------------------------------------
     Country / currency selector.
     Egypt-only in this build; the markup carries the full control so the
     export drops straight into the real storefront.
     --------------------------------------------------------------- */
  /*
   * Country / language switcher. The live site opens a 288px panel headed
   * اللغة with English and العربية rows, a flag per row and a check on the
   * active one — replicated here, measured off abuauf.com rather than eyeballed.
   *
   * The toggle really does flip `dir` and `lang` on <html>, which is the point:
   * it makes the RTL↔LTR layout testable. It does NOT translate page copy —
   * see initLangSwitcher and DESIGN-NOTES.
   */
  /*
   * English chrome strings, keyed by the Arabic original so the existing data
   * literals do not have to be restructured. `t()` returns the Arabic unchanged
   * unless the document is in English mode.
   *
   * IMPORTANT: these English strings are written in-house — standard commerce
   * terminology, not the client's approved wording. They are placeholder and
   * flagged as such in DESIGN-NOTES. Page body copy is NOT translated: there is
   * no English source for it and machine-translating a storefront would be
   * inventing content. See the "Language" section in DESIGN-NOTES.
   */
  const EN = {
    // complete-mobile — personal info
    "أكمل بياناتك": "Complete your details",
    "مؤكد": "Verified",
    "يوم": "Day",
    "شهر": "Month",
    "سنة": "Year",
    "من فضلك أدخل الاسم الأول": "Please enter your first name",
    "من فضلك أدخل الاسم الاخير": "Please enter your last name",
    // register / verify — OTP channel
    "التسجيل باستخدام": "Sign up with",
    "واتساب": "WhatsApp",
    "رمز التحقق على واتساب": "Code sent on WhatsApp",
    "رمز التحقق على الإيميل": "Code sent to your email",
    "أدخل رمز التحقق المكوّن من 6 أرقام المُرسل على الإيميل": "Enter the 6-digit code sent to your email",
    "أدخل رمز التحقق المكوّن من 6 أرقام المُرسل على واتساب إلى": "Enter the 6-digit code sent on WhatsApp to",
    "التحقق من البريد الالكتروني": "Verify your email",
    // primary nav
    "العروض و الخصومات": "Offers & Discounts",
    "المكسرات": "Nuts",
    "القهوة": "Coffee",
    "التمور والفواكه المجففة": "Dates & Dried Fruits",
    "الوجبات صحية": "Healthy Snacks",
    "المشروبات": "Beverages",
    "البهارات والزيوت": "Spices & Oils",
    "الهدايا": "Gifting",
    // search
    "اقتراحات البحث": "Search suggestions",
    "ابحث عن قهوة، مكسرات، تمور…": "Search for coffee, nuts, dates…",
    "نتيجة": "results",
    "لا توجد نتائج لـ": "No results for",
    "تعذر تحميل نتائج البحث. حاول مرة أخرى.": "Could not load search results. Please try again.",
    "عمليات بحث سابقة": "Recent searches",
    "مسح": "Clear",
    "الكل": "All",
    "في": "in",
    "نتائج البحث": "Search results",
    "تصفية النتائج حسب الفئة": "Filter results by category",
    "جرب اسم منتج أو فئة، أو ابدأ من الأكثر مبيعاً.": "Try a product or category name, or start from the best sellers.",
    "تصفح الفئات": "Browse categories",
    "منتجات أُضيفت إلى السلة": "products added to cart",
    // masthead + utility
    "عرض خاطف": "Flash sale",
    "المنتجات": "Products",
    "الحساب": "Account",
    "تسجيل الدخول": "Sign in",
    "قصتنا": "Our Story",
    "المكافآت": "Rewards",
    "الفروع": "Branches",
    "منتجات أبو عوف خارج مصر": "Abu Auf Worldwide",
    "البلوج": "Blog",
    "سياسة التوصيل والاسترجاع": "Delivery & Returns",
    "أتصل بنا": "Contact Us",
    // footer columns
    "أقسام المنتجات": "Categories",
    "عن الشركة": "About",
    "المساعدة": "Help",
    "فروعنا": "Our Branches",
    "وصفاتنا": "Recipes",
    "التصدير": "Export",
    "الموزعين في مصر": "Distributors in Egypt",
    "شركاء النجاح": "Partners",
    "فرص وظائف": "Careers",
    "إبداء الرأي": "Feedback",
    "الاسئلة الشائعة": "FAQs",
    "تعليقات العملاء": "Reviews",
    "التوصيل أو الاستلام": "Delivery or Pickup",
    "تطبيق الجوال": "Mobile App",
    "الشروط والاحكام": "Terms & Conditions",
    "سياسة الخصوصية": "Privacy Policy",
    "سياسة الاسترجاع": "Return Policy",
    // cart / overlays
    "سلة التسوق": "Shopping Cart",
    "قد يعجبك أيضا": "You may also like",
    "مصاريف التوصيل": "Delivery fee",
    "الإجمالي": "Total",
    "خصم المحفظة": "Wallet discount",
    "خصم كود الخصم": "Promo code discount",
    "الدفع من المحفظة": "Pay from wallet",
    "تم الخصم من رصيدك": "Deducted from your balance",
    // locale popup + addresses
    "الدولة واللغة": "Country & language",
    "تغيير الدولة": "Change country",
    "اختر الدولة": "Choose country",
    "تم تغيير الدولة": "Country changed",
    "الدولة و العملة": "Country & currency",
    "تطبيق": "Apply",
    "اضف عنوان": "Add address",
    "تعديل العنوان": "Edit address",
    "اسم العنوان": "Address name",
    "العنوان": "Address",
    "المنطقة والمدينة": "Area & city",
    "اجعله العنوان الرئيسي": "Make it the main address",
    "حفظ العنوان": "Save address",
    "العنوان الرئيسي": "Main address",
    "تعديل": "Edit",
    "لا توجد عناوين محفوظة بعد.": "No saved addresses yet.",
    "تم النسخ ✓": "Copied ✓",
    "عرض السلة": "View cart",
    "اتمام الشراء": "Checkout",
    // Heading has no full stop; the older "سلتك فارغة." entry is kept because
    // translateDocument() may still meet that exact string in stored copy.
    "سلتك فارغة.": "Your cart is empty.",
    "سلتك فارغة": "Your cart is empty",
    "المنتجات اللي تضيفها هتظهر هنا.": "Products you add will appear here.",
    "حذف": "Remove",
    "اضف": "Add",
    "القائمة": "Menu",
    "المزيد": "More",
    "الاكثر مبيعا": "Best sellers",
    "اللغة": "Language",
    // build-time UI strings — these live in the generated HTML, and are picked
    // up by translateDocument()'s text-node pass rather than by t()
    // Shortened (Ahmed, 2026-09-10) to make room for the flash-sale clock in
    // the utility bar. The long form is kept below: translateDocument() keys
    // off exact strings and may still meet it in stored copy.
    "خصم 10% بكود": "10% off with code",
    "خصم 10% لما تستخدم برومو كود": "10% off with promo code",
    // Demo sign-in
    "تم تسجيل الدخول بنجاح": "Signed in successfully",
    "البريد الإلكتروني أو كلمة المرور غير صحيحة": "Incorrect email or password",
    "تم تسجيل الخروج": "Signed out",
    "تسجيل الخروج": "Sign out",
    "حساب تجريبي للاختبار": "Demo account for testing",
    "استخدم البيانات دي لتجربة تسجيل الدخول والمفضلة:": "Use these details to try signing in and favourites:",
    "املأ البيانات تلقائياً": "Fill automatically",
    // Listing filter-chip labels. These are the catalogue's OWN English
    // category names copied verbatim out of catalog.json — real client data,
    // not translations written here. The chips were the last visibly-Arabic
    // UI left on the shop pages in English mode.
    "العروض والخصومات": "Offers & Promotions",
    "مكسرات وحبوب ومقرمشات": "Nuts | Seeds & Crackers",
    "قهوة ومشروبات": "Coffee & Beverages",
    "قهوة تركي معبأة": "Packed Turkish coffee",
    "قهوة مطحونة فريش": "Freshly ground coffee",
    "قهوة سريعة التحضير": "Instant coffee",
    "قهوة عربي": "Arabic coffee",
    "تمور وفواكه مجففة": "Dates & Dried Fruits",
    "سناكس صحية": "Snacks",
    "اساسيات المطبخ": "Kitchen & Baking",
    "الهدايا والمشاركة": "Gifting & Sharing",
    "الحلويات": "Confectionary",
    "مخبوزات وبسكويت": "Baked Snacks & Biscuits",
    "اضف الى السلة": "Add to cart",
    "أضف إلى المفضلة": "Add to favourites",
    "إزالة من المفضلة": "Remove from favourites",
    "تمت الإضافة إلى المفضلة": "Added to favourites",
    "تمت الإزالة من المفضلة": "Removed from favourites",
    "لا توجد منتجات في المفضلة": "No saved products yet",
    "المنتجات اللي تحفظها هتظهر هنا.": "Products you save will appear here.",
    "تصفح المنتجات": "Browse products",
    "عرض المزيد": "Show more",
    "تسوق اكتر": "Shop more",
    "تسوق منتجاتنا": "Shop our products",
    "كل المنتجات": "All products",
    "الرئيسية": "Home",
    "المنتجات": "Products",
    "منتج": "products",
    "ترتيب حسب": "Sort by",
    "الأكثر مبيعاً": "Best selling",
    "وصل حديثاً": "New arrivals",
    "السعر: من الأقل": "Price: low to high",
    "السعر: من الأعلى": "Price: high to low",
    "سلة التسوق": "Shopping cart",
    "ملخص السلة": "Cart summary",
    "تعديل": "Edit",
    "الإجمالي": "Total",
    "مصاريف التوصيل": "Delivery fee",
    "أطلب الآن": "Order now",
    "اشتري الان": "Buy now",
    "هل لديك برومو كود؟": "Have a promo code?",
    "أضف كود خصم": "Add discount code",
    "كود الخصم": "Discount code",
    "توصيل خلال 60 دقيقة": "Delivered within 60 minutes",
    "داخل القاهرة الكبرى، ولباقي المحافظات حسب المنطقة": "Within Greater Cairo, and to other governorates by area",
    "أدخل كود الخصم": "Enter discount code",
    "تم تطبيق": "Applied",
    "إلغاء": "Remove",
    "أضف ملاحظات على الطلب": "Add order notes",
    "لا توجد منتجات في هذا القسم حالياً.": "No products in this section yet.",
    "شكراً لك": "Thank you",
    "الاسئلة و الاجابات": "FAQs",
    "اشتراك": "Subscribe",
    "أشتراك": "Subscribe",
    "تسجيل الخروج": "Sign out",
    "تحتاج مساعدة؟": "Need help?",
    "الأسئلة المتداولة": "FAQs",
    "تواصل معنا": "Contact us",
    "مرحبا": "Welcome",
    "تأكيد": "Confirm",
    "إغلاق": "Close",
    "فيديو": "Video",
    "تشغيل الفيديو بالصوت": "Play video with sound",
    "بحث": "Search",
    "الفروع": "Branches",
  };

  /* The BULK of the dictionary is generated, not written above: build/i18n.py
     emits static-export/i18n-en.js, because it is the only place that can
     read catalog.json — so all 99 product names come from the client's own
     English `name` field instead of being retyped here, and the formulaic
     families (gallery labels, governorate rows) are looped rather than listed.
     See DESIGN-NOTES for which parts of it are client copy awaiting sign-off.

     A plain script, deliberately not a fetch: translation therefore still
     works from file://, where search — the one runtime reader of
     catalog.json — does not.

     The literals above are the FLOOR and win any collision. If i18n-en.js
     fails to load, the chrome still switches languages instead of the whole
     feature dying silently. */
  const EN_TPL = {};
  (function mergeGeneratedDictionary() {
    const g = window.ABUAUF_I18N;
    if (!g) return;
    if (g.text) {
      Object.keys(g.text).forEach((k) => {
        if (!(k in EN)) EN[k] = g.text[k];
      });
    }
    if (g.tpl) Object.assign(EN_TPL, g.tpl);
  })();

  function currentLang() {
    return document.documentElement.getAttribute("lang") === "en" ? "en" : "ar";
  }

  /*
   * Build-time copy lives in the generated HTML, so t() cannot reach it.
   * translateDocument() is the pass that does, and it runs in three parts
   * because build-time copy shows up in three shapes.
   *
   * It used to be ONE part: walk text nodes, swap any whose exact trimmed
   * text has a dictionary entry. That left most of the site in Arabic even
   * where a translation existed, for two structural reasons rather than for
   * want of dictionary keys (Ahmed: "the language transition doesn't work in
   * every text node", 2026-07-22):
   *
   *   1. A run of copy broken by ANY inline child is several text nodes, and
   *      no fragment of it matches anything. `4.8 (126 تقييم)` is three nodes
   *      because the rating and the count are `.latin` spans, so it could
   *      never match however the dictionary was written. Same for the
   *      best-seller badge, the delivery promise, every account-menu row
   *      (icon + label), and every form label with a required marker. The
   *      TEMPLATE pass below fixes that by keying on the element with its
   *      element children replaced by {0}, {1}… — one key covers every
   *      product, price and rank, and the original child nodes are spliced
   *      back in, so `.latin` spans and their digits survive untouched.
   *
   *   2. Text in ATTRIBUTES was never looked at at all — 86 distinct Arabic
   *      placeholder/aria-label/title/alt values across the site, including
   *      every gallery thumbnail's label and every form's placeholder.
   *
   * Everything is stashed on first translation so switching back is lossless,
   * and every pass is still exact-match: a string with no entry is left in
   * Arabic rather than half-translated.
   */
  const I18N_STASH = new WeakMap(); // text node  -> original nodeValue
  const TPL_STASH = new WeakMap(); // element    -> { ar, slots }
  const ATTR_STASH = new WeakMap(); // element    -> { attr: original }

  const I18N_SKIP = { SCRIPT: 1, STYLE: 1, TITLE: 1, NOSCRIPT: 1, svg: 1 };
  const I18N_ATTRS = ["placeholder", "aria-label", "title", "alt"];
  const collapse = (s) => s.replace(/\s+/g, " ").trim();

  /* `data-i18n-skip` opts a subtree out of the walk. The dictionary is keyed
     on exact Arabic strings, which is right for chrome copy and wrong for text
     the SHOPPER wrote: a recent search for "تمر" is their query, not a nav
     label, and it was being rewritten to "Dates" in English simply because the
     nav happens to contain that word. Their own typing is not ours to
     translate — and the chip's data-search-seed still carried the Arabic, so
     the label and what the chip actually searched had drifted apart. */
  const inSkipped = (el) => {
    for (let n = el; n; n = n.parentElement) {
      if (I18N_SKIP[n.tagName]) return true;
      if (n.hasAttribute && n.hasAttribute("data-i18n-skip")) return true;
    }
    return false;
  };

  /* An element's content as a template: text kept verbatim, each element
     child replaced by a positional slot. Returns null unless there is BOTH
     real text and at least one slot — anything else is already covered by the
     plain text-node pass.

     The KEY is whitespace-collapsed so a dictionary entry can be written on
     one line regardless of how the generator happened to indent the markup.
     The element's own leading and trailing whitespace is kept aside and put
     back on apply, so a round trip does not quietly eat the space that
     separated this element's last word from whatever follows it.

     Whitespace BETWEEN the parts is normalised to single spaces and does not
     survive a round trip — that is the price of a collapsed key, and it is
     the right price: HTML collapses runs of whitespace in text anyway, so
     nothing moves on screen. Measured on ar -> en -> ar: textContent, element
     count and comment count all restore exactly, and index.html and cart.html
     come back byte-identical. */
  function templateOf(el) {
    let raw = "";
    const slots = [];
    let hasText = false;
    for (const n of el.childNodes) {
      if (n.nodeType === 3) {
        raw += n.nodeValue;
        if (n.nodeValue.trim()) hasText = true;
      } else if (n.nodeType === 1) {
        raw += "{" + slots.length + "}";
        slots.push(n);
      }
      // comments contribute nothing to copy and are dropped on rebuild
    }
    if (!hasText || !slots.length) return null;
    return {
      tpl: collapse(raw),
      slots,
      lead: raw.match(/^\s*/)[0],
      tail: raw.match(/\s*$/)[0],
    };
  }

  /* Rebuild an element from a template, re-inserting the ORIGINAL child
     elements rather than clones — so a `.latin` span keeps its class, its
     digits, and any listener or state attached to it. */
  function applyTemplate(el, tpl, slots, lead, tail) {
    // Refuse to apply a translation that would drop a slot: losing a price or
    // a product image to a typo'd dictionary entry is far worse than leaving
    // the string in Arabic.
    for (let i = 0; i < slots.length; i++) {
      if (tpl.indexOf("{" + i + "}") === -1) return false;
    }
    const frag = document.createDocumentFragment();
    (lead || "") &&
      frag.appendChild(document.createTextNode(lead));
    tpl.split(/(\{\d+\})/).forEach((part) => {
      if (!part) return;
      const m = /^\{(\d+)\}$/.exec(part);
      if (m) frag.appendChild(slots[+m[1]]);
      else frag.appendChild(document.createTextNode(part));
    });
    if (tail) frag.appendChild(document.createTextNode(tail));
    el.textContent = "";
    el.appendChild(frag);
    return true;
  }

  function translateTemplates(en) {
    document.querySelectorAll("*").forEach((el) => {
      if (inSkipped(el)) return;
      const stashed = TPL_STASH.get(el);
      if (stashed) {
        // Already handled once; drive it from the stash so repeated switches
        // stay lossless and never re-key off already-translated text.
        const target = en ? EN_TPL[stashed.ar] : stashed.ar;
        if (target) {
          applyTemplate(el, target, stashed.slots, stashed.lead, stashed.tail);
        }
        return;
      }
      const t = templateOf(el);
      if (!t || !EN_TPL[t.tpl]) return;
      TPL_STASH.set(el, { ar: t.tpl, slots: t.slots, lead: t.lead, tail: t.tail });
      if (en) applyTemplate(el, EN_TPL[t.tpl], t.slots, t.lead, t.tail);
    });
  }

  function translateTextNodes(en) {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p || inSkipped(p)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);

    nodes.forEach((node) => {
      const original = I18N_STASH.has(node) ? I18N_STASH.get(node) : node.nodeValue;
      const key = collapse(original);
      if (!EN[key]) return;
      if (!I18N_STASH.has(node)) I18N_STASH.set(node, original);
      if (!en) {
        node.nodeValue = original;
        return;
      }
      // Preserve the node's own leading/trailing whitespace: it is often the
      // only thing separating it from an adjacent inline element.
      const lead = original.match(/^\s*/)[0];
      const tail = original.match(/\s*$/)[0];
      node.nodeValue = lead + EN[key] + tail;
    });
  }

  function translateAttributes(en) {
    document.querySelectorAll("[placeholder],[aria-label],[title],[alt]").forEach((el) => {
      if (inSkipped(el)) return;
      let stash = ATTR_STASH.get(el);
      I18N_ATTRS.forEach((a) => {
        const cur = el.getAttribute(a);
        if (cur === null) return;
        const original = stash && a in stash ? stash[a] : cur;
        const key = collapse(original);
        if (!EN[key]) return;
        if (!stash) {
          stash = {};
          ATTR_STASH.set(el, stash);
        }
        if (!(a in stash)) stash[a] = original;
        el.setAttribute(a, en ? EN[key] : original);
      });
    });
  }

  /* The tab title and the meta description are copy too — a page that reads
     English and titles itself in Arabic is half-switched. */
  let headStash = null;
  function translateHead(en) {
    const meta = document.querySelector('meta[name="description"]');
    if (!headStash) {
      headStash = { title: document.title, desc: meta ? meta.content : null };
    }
    const tk = collapse(headStash.title);
    document.title = en && EN[tk] ? EN[tk] : headStash.title;
    if (meta && headStash.desc !== null) {
      const dk = collapse(headStash.desc);
      meta.content = en && EN[dk] ? EN[dk] : headStash.desc;
    }
  }

  function translateDocument() {
    const en = currentLang() === "en";
    // Templates FIRST: it rebuilds child lists, which would invalidate a text
    // node list collected before it ran.
    translateTemplates(en);
    translateTextNodes(en);
    translateAttributes(en);
    translateHead(en);
  }
  function t(s) {
    return currentLang() === "en" && EN[s] ? EN[s] : s;
  }

  const LANGS = [
    { code: "en", label: "English", dir: "ltr" },
    { code: "ar", label: "العربية", dir: "rtl" },
  ];

  /*
   * Country + currency, mirroring the live site's switcher. Selecting a
   * country is DEMO state beyond the header label: every price in this build
   * is the client's real EGP figure and no AED price list exists to convert
   * to honestly — flagged in DESIGN-NOTES. `short` is what fits in the
   * masthead pill; `ar` is the full name the popup shows.
   */
  const COUNTRIES = [
    { code: "EG", currency: "EGP", ar: "مصر", short: "مصر", en: "Egypt", flag: "images/abuauf/brand/flag-egypt.svg" },
    { code: "AE", currency: "AED", ar: "الامارات العربية المتحدة", short: "الامارات", en: "UAE", flag: "images/abuauf/brand/flag-uae.svg" },
  ];
  const COUNTRY_KEY = "abuauf:country";
  function currentCountry() {
    let code = "EG";
    try {
      code = localStorage.getItem(COUNTRY_KEY) || "EG";
    } catch (e) {
      /* ignore */
    }
    return COUNTRIES.find((c) => c.code === code) || COUNTRIES[0];
  }

  /* Each country is its own store on its own site (Mark, 2026-12-28): the
     phone's More sheet offers the OTHER country as a link there. The URLs are
     the client's to give — DESIGN-NOTES §1. Until one is set, the row falls
     back to switching the country here, as the locale popup did. */
  const COUNTRY_SITES = { EG: "", AE: "" };
  function countryRowHTML() {
    const c = currentCountry();
    return `
      <button type="button" data-open="locale" class="flex items-center gap-2 min-h-11 font-semibold text-[#185039] text-sm">
        <img src="${c.flag}" alt="" class="rounded-full w-5 h-5 object-cover" />
        <span>${esc(currentLang() === "ar" ? c.short : c.en)}</span>
        <span aria-hidden="true" class="bg-neutral-divider w-px h-4"></span>
        <span class="font-medium text-neutral-secondary">${esc(t("تغيير الدولة"))}</span>
      </button>`;
  }

  /* The desktop utility bar's country control: the flag and the country's
     name, going to the other country's store (same target and fallback as
     countryRowHTML). */
  function countryLinkHTML() {
    const c = currentCountry();
    return `
      <button type="button" data-open="locale" aria-label="${esc(t("تغيير الدولة"))}" class="flex items-center gap-1.5 hover:bg-black/5 px-3 rounded-full min-h-8 font-semibold text-[#5F5035] text-[13px] transition-colors">
        <img src="${c.flag}" alt="" class="rounded-full w-4 h-4 object-cover" />
        <span>${esc(currentLang() === "ar" ? c.short : c.en)}</span>
      </button>`;
  }



  /* ---------------------------------------------------------------
     Flash-sale countdown (desktop utility bar)

     Replaces the Visa / Mastercard marks that used to sit in the middle of the
     beige utility bar (Ahmed, 2026-09-10). The marks are not lost: the same
     paymentMarks() row still runs in the footer and in the checkout summary,
     which is where a shopper actually looks for accepted payment methods. The
     utility bar is urgency now, not reassurance.

     FLASH_SALE_END is the ONE invented value here - Abu Auf have not given us
     a campaign window, so it is placeholder and flagged in DESIGN-NOTES.
     Left empty it means "a sale that ends at local midnight", recomputed every
     tick, so the strip rolls over on its own. Set it to an ISO 8601 string
     WITH an explicit offset ("2026-09-30T23:59:59+02:00") and the strip counts
     to that instant and then removes itself instead of rolling.
     --------------------------------------------------------------- */
  const FLASH_SALE_END = "";

  /* Unit labels are deliberately NOT dictionary entries. t() already
     translates a standalone "ثانية" for the OTP resend cooldown, where it is
     part of a sentence; one shared entry cannot read correctly in both a
     sentence and a clock. So the clock owns its own labels and paintFlashSale
     re-applies them, which also covers the load-with-English-stored case
     where the chrome is rendered before applyLang has run. */
  const FLASH_UNITS = {
    ar: { h: "ساعة", m: "دقيقة", s: "ثانية" },
    en: { h: "hrs", m: "mins", s: "secs" },
  };

  /* Milliseconds left, or null for "there is no sale to show". */
  function flashSaleLeft() {
    const now = Date.now();
    if (FLASH_SALE_END) {
      const end = Date.parse(FLASH_SALE_END);
      // An unparseable date is a config mistake, not a sale: draw nothing
      // rather than a clock counting down from NaN.
      if (!isFinite(end) || end <= now) return null;
      return end - now;
    }
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    return midnight.getTime() - now;
  }

  function flashSaleParts(ms) {
    const total = Math.floor(ms / 1000);
    const pad = (n) => (n < 10 ? "0" + n : String(n));
    // Hours are not rolled into days: the strip is a same-day urgency cue and
    // a "1 day" chunk reads as permission to come back tomorrow. A deadline
    // further out than 99 hours simply widens the first number.
    return {
      h: pad(Math.floor(total / 3600)),
      m: pad(Math.floor(total / 60) % 60),
      s: pad(total % 60),
    };
  }

  /*
   * `opts.compact` is the mobile band's version: 16px bolt, 11px type, and the
   * unit words carried as sr-only rather than painted. Both mastheads show the
   * clock AND the promo code (Ahmed: "both are mandatory"), and at 320 the two
   * only share one 29px line if the clock reads 12:38:59 — three labelled
   * units do not fit beside the code at any phone width.
   * `opts.cls` is the caller's visibility/spacing, because the desktop bar
   * wants `hidden lg:flex` and the mobile band wants neither.
   */
  function flashSaleHTML(opts) {
    const o = opts || {};
    const compact = !!o.compact;
    const ms = flashSaleLeft();
    if (ms === null) return "";
    const parts = flashSaleParts(ms);
    const units = FLASH_UNITS[currentLang()] || FLASH_UNITS.ar;
    const num = compact
      ? "font-bold text-[#185039] text-[11px] tabular-nums latin"
      : "font-bold text-[#185039] text-[11px] tabular-nums latin";
    const lbl = compact
      ? "sr-only"
      : "font-semibold text-[#6B6255] text-[10px] 2xl:sr-only";
    /* One unit = a bold two-digit number plus a muted label. The number is
       .latin (Inter) and tabular-nums, so the strip cannot jitter as the
       seconds tick and the text beside it cannot shuffle. The label ink is
       #6B6255 - onBeigeMuted, the token that clears 4.5:1 on this bar; the
       neutral-secondary grey used on white does not. */
    const unit = (k) => `
          <span class="flex items-baseline gap-1">
            <span class="${num}" data-flash-unit="${k}">${parts[k]}</span>
            <!-- 2xl:sr-only, not 2xl:hidden: 1536 is where the support links
                 come back into this bar, and in English - whose link labels
                 run longer than the Arabic - a labelled clock pushes that nav
                 onto a second line inside a 33px band, which the bar clips.
                 So above 1536 the clock collapses to 12 : 41 : 59, which a
                 colon-separated triple already reads as. sr-only keeps the
                 words in the accessibility tree, so what a screen reader
                 hears does not shrink with the viewport; display:none would
                 drop them outright. -->
            <span class="${lbl}" data-flash-label="${k}">${esc(units[k])}</span>
          </span>`;
    // The colon is decoration between two labelled numbers, so it is hidden
    // from assistive tech rather than read out as punctuation every tick.
    const sep = `<span class="font-bold text-[#6B6255] text-[11px] latin" aria-hidden="true">:</span>`;
    return `
        <div data-flash-sale class="${o.cls || "hidden lg:flex items-center gap-2 shrink-0"}">
          <img src="images/abuauf/icons/custom/flash-small.svg" alt="" class="shrink-0 w-4 h-4 object-contain flash-bolt" />
          <!-- On mobile the words go sr-only and the bolt carries the meaning:
               measured at 320 the visible pair (words + clock + code) needs
               343px of a 296px line, and there is no phone width where all
               three fit. The clock still says a sale is running, the code
               still says what the offer is, and a screen reader still hears
               "عرض خاطف" - only the sighted duplicate of the icon is dropped. -->
          <span class="${compact ? "sr-only" : "font-bold text-[#185039] text-[11px] leading-[140%] whitespace-nowrap"}">${esc(t("عرض خاطف"))}</span>
          <!-- role=timer with NO aria-live: the value is meaningful, but a
               live region here would announce a new time every second and make
               the rest of the page unusable with a screen reader. -->
          <span class="flex items-center gap-1" role="timer" data-flash-clock>${unit("h")}${sep}${unit("m")}${sep}${unit("s")}</span>
        </div>`;
  }

  /* Both mastheads carry a strip (the mobile one is display:none above md and
     vice versa), so this paints every match rather than the first. */
  function paintFlashSale() {
    const ms = flashSaleLeft();
    document.querySelectorAll("[data-flash-sale]").forEach((strip) => paintOneStrip(strip, ms));
  }

  function paintOneStrip(strip, ms) {
    if (ms === null) {
      // Sale over: take the strip out rather than park it on 00:00:00. A dead
      // clock is worse than no clock, and the next repaint agrees - with an
      // expired FLASH_SALE_END, flashSaleHTML() returns nothing either.
      strip.remove();
      return;
    }
    const parts = flashSaleParts(ms);
    const units = FLASH_UNITS[currentLang()] || FLASH_UNITS.ar;
    Object.keys(parts).forEach((k) => {
      const n = strip.querySelector('[data-flash-unit="' + k + '"]');
      if (n && n.textContent !== parts[k]) n.textContent = parts[k];
      const l = strip.querySelector('[data-flash-label="' + k + '"]');
      if (l && l.textContent !== units[k]) l.textContent = units[k];
    });
  }

  /*
   * One interval per page, started once and never cleared. It re-queries the
   * strip on every tick, so it survives repaintForLang() replacing the whole
   * header with nothing to re-bind - the same reason the cart renderer keys
   * off `cart:change` rather than holding node references.
   *
   * Every tick recomputes from the deadline instead of decrementing a counter:
   * setInterval is throttled to about once a minute in a backgrounded tab, so
   * a decrementing clock would come back minutes behind, while this one comes
   * back correct.
   */
  function initFlashSale() {
    paintFlashSale();
    if (initFlashSale._timer) return;
    initFlashSale._timer = setInterval(paintFlashSale, 1000);
  }

  /* ---------------------------------------------------------------
     Header
     --------------------------------------------------------------- */
  /*
   * A nav tab. The 4px underline is the Figma "Highlight" element — it sits in
   * the layout at all times and only changes transform, so tabs never shift
   * vertically on hover or when the active page changes.
   *
   * The current page and a hovered tab are drawn DIFFERENTLY on purpose; see
   * `.nav-underline` in styles.css. Ahmed reported the navbar as looking
   * permanently hovered three times, and the cause was that the two states
   * were pixel-identical: on a category page one tab carries a solid bar
   * forever, and with nothing to distinguish it from the hover bar it simply
   * reads as stuck. Same lesson as the mega-menu column.
   */
  function desktopNavItem(item) {
    const href = pageHref(item.url);
    const isActive = currentPath() === item.url;
    /* The discount glyph renders BEFORE the label in the DOM, which in RTL
       puts it on the right-hand side of the text — where Ahmed wants it. It
       used to come after, so it sat on the left. 24px to sit level with the
       16px label rather than towering over it. */
    const markIcon = item.icon
      ? `<img src="${item.icon}" alt="" class="shrink-0 w-6 h-6" />`
      : "";

    /* This column must sum to EXACTLY the bar's 48px: pt-3 (12) + label h-6
       (24) + gap-2 (8) + underline h-1 (4). It used to be pt-3.5 + gap-3 =
       54px, and because the ul's overflow-x-auto forces overflow-y to
       compute to auto as well, the last 6px were CLIPPED — the underline
       (hover and current-page alike) was being painted 2px below the visible
       bar on every page. Ahmed reported the hover states as simply not
       working; they worked, invisibly. If the bar height or any of these
       four numbers changes, re-do this sum. */
    const label = `
      <a href="${href}" class="flex flex-col gap-2 pt-3 shrink-0 group">
        <span class="flex items-center gap-1.5 h-6">
          ${markIcon}
          <span class="font-semibold text-white/90 group-hover:text-white text-base leading-6 whitespace-nowrap transition-colors duration-200">${esc(t(item.name))}</span>
        </span>
        <span class="nav-underline h-1 w-full rounded-full origin-center${isActive ? " is-current" : ""}"></span>
      </a>`;

    // Every nav tab is now a PLAIN LINK to its category page — the per-tab
    // hover dropdown was removed at Ahmed's request (2026-08-05). The big
    // "المنتجات" mega-panel (data-megamenu-toggle) already lists every main
    // category AND its sub-categories in one place, so a second per-tab
    // dropdown repeating the same sub-categories was redundant. `item.children`
    // is still consumed by megaPanelHTML and CHILD_TO_PARENT; it is
    // intentionally ignored here so a tab is only ever a route to its category.
    return `<li class="flex items-center gap-2.5 shrink-0">${label}</li>`;
  }

  /*
   * Products mega-panel (desktop) — the full-width dropdown under المنتجات.
   *
   * REDESIGN (Ahmed, 2026-08-03). The old three-column layout (categories →
   * sub-categories → a product rail, RTL) forced the pointer to travel almost
   * the full panel width to reach anything, and because categories switch on
   * hover, any vertical drift on that journey crossed a sibling row and swapped
   * the whole panel out from under the cursor — the "I have to travel to the
   * left to choose" complaint.
   *
   * It is a RAIL + STAGE. The rail (RTL start / right) is one LINK per category,
   * each carrying its own photo. Hovering a row opens that category's tiles in
   * the stage beside it; clicking the row shops the whole category in one hit,
   * so the commonest goal needs no reach at all. initMegaMenu adds the
   * hover-intent that makes crossing rows safe.
   *
   * PART 2 (same day). Two changes that finish off the reach:
   *   - The branded photo used to sit on the FAR side of the stage — the very
   *     end of the reach. It is now a COMPACT PROMO card docked UNDER the rail,
   *     so the stage is sub-category tiles alone, sitting immediately beside the
   *     rail (shortest possible move).
   *   - The visible card is capped (~980) and hugged to the start edge with
   *     me-auto, instead of spanning the full 1536 container, so it opens BESIDE
   *     the categories rather than stretching the tiles across the whole width.
   *     The full-bleed #mega-panel stays (sticky nav untouched) but is now a
   *     pointer-transparent positioning layer only.
   * Phones are untouched — the drawer is still the right control there.
   */
  function megaPanelHTML() {
    // RAIL — one link per category, carrying its photo. The row is a real <a>
    // to the category page: hover/focus opens its preview (initMegaMenu), a
    // click shops the whole category with no reach into the stage. Selected and
    // hover stay DIFFERENT treatments (styles.css, rule 8): selected = brand
    // bar + ink + a ring on the thumb; hover = a faint transient wash.
    const rail = MAIN_MENU.map((item, i) => {
      const thumb = item.image
        ? `<img src="${item.image}" alt="" class="w-full h-full object-cover" loading="lazy" decoding="async" />`
        : `<span class="grid place-items-center w-full h-full text-primary-300"><span class="w-5 h-5">${ICON.arrowRight}</span></span>`;
      return `<li>
        <a href="${pageHref(item.url)}" data-mega-cat="${i}" data-active="${i === 0}"
           class="mega-cat flex items-center gap-3 ps-2 pe-3 py-2 rounded-2xl w-full min-h-[60px] text-start">
          <span class="mega-cat__thumb place-items-center grid bg-interaction-base rounded-xl w-12 h-12 overflow-hidden shrink-0">${thumb}</span>
          <span class="flex-1 min-w-0 font-semibold text-[#062A1C] text-[15px] leading-tight truncate">${esc(t(item.name))}</span>
          <span class="mega-cat__arrow place-items-center grid w-5 h-5 text-primary rtl:scale-flip shrink-0">${ICON.arrowRight}</span>
        </a>
      </li>`;
    }).join("");

    // PROMO — the resized category "widget", docked UNDER the sub-category tiles
    // (Ahmed, 2026-08-03 part 2). It lives INSIDE each stage, so it shows and
    // hides with the stage it belongs to — no separate toggling.
    //
    // The photo sits in a SQUARE frame, not a wide banner. Every category shot
    // is a square 600×600 bowl; a wide banner cropped them to a thin strip and
    // cut the bowl off — worst for the many-sub-category rows (nuts, coffee),
    // whose tiles left the banner shortest. A square frame shows the whole shot
    // for every category (square source into a square box never crops). Text and
    // CTA sit beside it. It links to the whole category (same target as the rail
    // row); the photo reinforces which category the pointer has settled on.
    const promoCard = (item) => {
      const name = esc(t(item.name));
      return `
        <a href="${pageHref(item.url)}" class="group/promo flex items-center gap-4 tile-lift mt-4 p-3 bg-interaction-base rounded-2xl overflow-hidden">
          <span class="flex flex-col flex-1 gap-1.5 min-w-0 ps-3">
            <span class="block font-bold text-[#062A1C] text-xl leading-tight">${name}</span>
            <span class="text-neutral-secondary text-[13px] leading-snug">اكتشف تشكيلة ${name} كاملة من أبو عوف.</span>
            <span class="inline-flex items-center gap-1.5 mt-1 font-semibold text-[#185039] text-sm">
              تسوّق الكل
              <span class="w-4 h-4 rtl:scale-flip">${ICON.arrowRight}</span>
            </span>
          </span>
          <span class="block shrink-0 w-40 aspect-square rounded-xl overflow-hidden">
            <img src="${item.image}" alt="" class="w-full h-full object-cover" loading="lazy" decoding="async" />
          </span>
        </a>`;
    };

    // STAGE — sub-category tiles, then the promo beneath them. With the photo
    // gone from the far side, the tiles sit immediately beside the rail and the
    // pointer no longer crosses a wide panel to reach them. Categories with no
    // sub-categories get a single prominent "shop all" tile above the promo so
    // the stage is never empty.
    const stages = MAIN_MENU.map((item, i) => {
      const href = pageHref(item.url);
      const name = esc(t(item.name));
      const kids = item.children || [];
      const shown = i === 0 ? "" : "hidden";

      // No sub-categories: the promo banner IS the whole stage — its "تسوّق
      // الكل" is the shop-everything action, so no separate tile is needed.
      if (!kids.length) {
        return `<div data-mega-sub="${i}" ${shown} class="flex flex-col flex-1 mega-stage">
          ${promoCard(item)}
        </div>`;
      }

      // No truncate: two lines fit inside the 52px tile, so a long name wraps
      // and stays whole rather than losing its tail.
      const tiles = kids.map((c) => `<a href="${pageHref(c.url)}" class="mega-tile group/tile flex justify-between items-center gap-2 px-4 py-2 rounded-xl min-h-[52px] text-[#062A1C]">
            <span class="min-w-0 leading-tight">${esc(t(c.name))}</span>
            <span class="w-4 h-4 text-neutral-secondary rtl:scale-flip shrink-0 mega-tile__arrow">${ICON.arrowRight}</span>
          </a>`).join("");

      return `<div data-mega-sub="${i}" ${shown} class="flex flex-col flex-1 mega-stage">
        <!-- No uppercase/tracking: both are Latin-centric and letter-spacing
             breaks Arabic's cursive joining. -->
        <h3 class="mb-3 font-bold text-neutral-secondary text-[13px]">تصفّح ${name}</h3>
        <div class="content-start gap-2 grid grid-cols-2">${tiles}</div>
        ${promoCard(item)}
      </div>`;
    }).join("");

    return `
      <!-- The panel stays full-bleed (start-0 end-0) so the sticky nav is
           untouched, but it is now a POINTER-TRANSPARENT layer: the visible
           card is capped and hugged to the start edge with me-auto, so it opens
           beside the categories instead of spanning the whole 1536 container.
           The cap is deliberately tight (800) — the tiles then sit right next to
           the rail, so choosing a sub-category is a short move, not a trek to
           the far edge.
           start-0 end-0, NOT inset-inline-0: the latter is not a real Tailwind
           class and compiled to nothing. -->
      <div id="mega-panel" data-megamenu hidden class="hidden lg:block top-full start-0 end-0 z-40 absolute pointer-events-none">
        <div class="mx-auto px-4 max-w-[1536px]">
          <!-- Rail is a fixed 300; the stage (tiles + promo) takes the rest, up
               to the 800 cap, so the tiles stay right beside the rail. -->
          <div class="pointer-events-auto gap-6 grid grid-cols-[300px_minmax(0,1fr)] bg-white shadow-custom3 p-5 rounded-b-2xl max-w-[800px] me-auto">
            <ul data-mega-rail class="flex flex-col gap-0.5 pe-5 border-neutral-divider border-e">${rail}</ul>
            <div data-mega-stages class="relative flex flex-col min-w-0">${stages}</div>
          </div>
        </div>
      </div>`;
  }

  /* ---------------------------------------------------------------
     Delivery location (Ahmed, 2026-12-06)

     What abuauf.com asks in its first-visit popup — city, then area —
     offered as a dropdown under the header's location trigger (desktop,
     xl+, where that trigger is shown) and as the location sheet everywhere
     else. LOC_TREE is the live site's own list, read off its picker for
     all 27 governorates on 2026-12-06; nothing here is invented.

     One store, abuauf:location = {city, area}. Every place that names the
     area paints from it (paintLocation): the header label, the phone bar,
     the product page's delivery promise. On a first visit (no key) the
     picker opens by itself over a dimmed page; dismissing it without a
     pick stores the default, so the gate is one-time — the same contract
     as the Exception build this follows.
     --------------------------------------------------------------- */
  const LOC_KEY = "abuauf:location";
  const LOC_DEFAULT = { city: "القاهرة", area: "الشروق" };
  const LOC_TREE = {"القاهرة": ["15 من مايو", "العباسيه", "عين شمس الشرقيه", "الظاهر", "المطريه", "الرحاب", "الحلميه الجديده", "وسط البلد", "عين شمس الغربيه", "الشروق", "النزهه الجديده", "جاردن سيتي", "حدائق القبه", "هليوبوليس", "حلوان", "القطاميه", "المعادي", "مدينتي", "المنيل", "المقطم", "مدينه نصر", "المعادي الجديده", "شيراتون", "شبرا", "التجمع الاول", "التجمع الثالث", "التجمع الخامس", "زهراء المعادي", "زهراء مدينه نصر", "الزمالك", "الزيتون"], "الاسكندريه": ["ابو قير", "العجمي", "شرق الاسكندريه", "المعموره البلد", "الماكس", "ميامي", "وسط الاسكندريه", "الساحل الشمالي", "طوسن", "غرب الاسكندريه"], "اسوان": ["اسوان"], "اسيوط": ["اسيوط", "ديروط", "المنفلوط", "اسيوط الجديده"], "بني سويف": ["بني سويف"], "الدقهليه": ["الدقاهليه", "المنصوره"], "دمياط": ["دمياط"], "البحيره": ["البحيره", "دمنهور"], "الوادي الجديد": ["الوادي الجديد"], "الفيوم": ["الفيوم"], "الغربيه": ["المحله الكبرى", "طنطا"], "الجيزه": ["6 اكتوبر", "800 فدان", "ابو رواش", "ابو نمرس", "العجوزه", "ايات", "الدقي", "الصف", "فيصل", "الجيزه", "حدائق اكتوبر", "الهرم", "الحوامديه", "امبابه", "المنطقه الصناعيه", "المهندسين", "حدائق الاهرام", "صقاره", "شبرامنت", "شيخ زايد"], "الاسماعليه": ["الاسماعليه"], "كفر الشيخ": ["كفر الشيخ"], "الاقصر": ["الاقصر"], "مرسي مطروح": ["مرسي مطروح", "السلوم", "واحه سيوه"], "المنوفيه": ["المنوفيه"], "شمال سيناء": ["شمال سيناء"], "بورسعيد": ["بورسعيد"], "القليوبيه": ["العبور", "القليوبيه", "شبرا الخيمه"], "قنا": ["قنا", "الغردقه"], "البحر الاحمر": ["البحر الاحمر"], "الشرقيه": ["العاشر من رمضان", "الشرقيه", "الزقازيق"], "سوهاج": ["سوهاج"], "جنوب سيناء": ["دهب", "راس السدر", "سانت كاثرين", "شرم الشيخ", "جنوب سيناء"], "السويس": ["العين السخنه", "عيون موسي", "السويس"], "المنيا": ["المنيا"]};

  function readLocation() {
    try {
      const v = JSON.parse(localStorage.getItem(LOC_KEY));
      if (v && LOC_TREE[v.city] && LOC_TREE[v.city].includes(v.area)) return v;
    } catch (e) {
      /* fall through */
    }
    return Object.assign({}, LOC_DEFAULT);
  }
  function hasLocation() {
    try {
      return !!localStorage.getItem(LOC_KEY);
    } catch (e) {
      return true; // no storage: never gate a visit we cannot remember
    }
  }
  function locLabel(l) {
    return l.city + " - " + l.area;
  }

  /* The form, shared by the dropdown and the sheet so the two cannot drift.
     Options are filled by fillLocationForm(), which preselects the stored
     pick. Both selects are required: the CTA cannot store "no area". */
  function locationFormHTML(uid) {
    return `<form data-location-form class="flex flex-col gap-3" novalidate>
        <label class="block" for="loc-city-${uid}">
          <span class="label">${esc(t("المدينة"))}</span>
          <select id="loc-city-${uid}" data-loc-city required data-dd-filter data-dd-next="[data-loc-area]" class="select-control mt-1 px-3 border border-neutral-divider rounded-lg w-full h-12 text-[#062A1C]"></select>
        </label>
        <label class="block" for="loc-area-${uid}">
          <span class="label">${esc(t("المنطقة"))}</span>
          <select id="loc-area-${uid}" data-loc-area required data-dd-filter class="select-control mt-1 px-3 border border-neutral-divider rounded-lg w-full h-12 text-[#062A1C]"></select>
        </label>
        <button type="submit" class="btn-std bg-cta hover:bg-cta-hover mt-2 rounded-full font-semibold text-white transition-colors">${esc(t("أختار المنطقة"))}</button>
      </form>`;
  }

  /* The name of the OTHER language, inside every [data-lang-toggle].
     applyLang() repaints it, because the header is first drawn before the
     stored language is known. */
  function langNameHTML() {
    return currentLang() === "ar"
      ? '<span data-lang-name class="latin">English</span>'
      : '<span data-lang-name>العربية</span>';
  }

  /* Checkout has no utility bar, so the language is an underlined link at the
     end of the masthead, clear of the centred logo (Ahmed, 2026-12-28). */
  /* Phones and tablets: the way out of a page with no menu (Ahmed,
     2026-12-29). Goes back to where the shopper was; see initCheckoutBack. */
  function checkoutBackHTML() {
    return `<a href="cart.html" data-checkout-back aria-label="${esc(t("الرجوع"))}" class="lg:hidden top-1/2 start-1 absolute place-items-center grid text-white size-11 -translate-y-1/2"><span class="w-6 h-6 ltr:-scale-x-100">${ICON.arrowRight}</span></a>`;
  }

  function checkoutLangHTML() {
    return `<button type="button" data-lang-toggle lang="${currentLang() === "ar" ? "en" : "ar"}" data-i18n-skip class="top-1/2 end-4 absolute flex items-center min-h-11 font-semibold text-white hover:text-white/80 text-sm underline underline-offset-4 -translate-y-1/2 transition-colors">${langNameHTML()}</button>`;
  }

  function headerHTML() {
    const checkout = isCheckout();

    /* --- support (utility) menu --- */
    // The last two only from 1840px (measured, both languages): below it five fit, and a sixth would show
    // half-clipped by the nav's overflow.
    const support = SUPPORT_MENU.map(
      (i, n) =>
        `<a href="${pageHref(i.url)}" class="${n >= 5 ? "hidden min-[1840px]:inline " : ""}font-semibold text-[#5F5035] hover:text-cta text-xs leading-[140%] whitespace-nowrap transition-colors">${esc(t(i.title))}</a>`,
    ).join("");

    /* --- desktop primary nav --- */
    const nav = MAIN_MENU.map(desktopNavItem).join("");

    const desktop = `
      <div class="hidden md:block">
        ${
          checkout
            ? ""
            : `<div class="relative z-50 bg-beige h-[33px]">
                 <!-- Three zones (Mark, 2026-12-28): quick links at the
                      start, small; the offer (clock + code) in the centre;
                      language and country at the end. The side columns are
                      equal 1fr so the offer sits on the true centre. Links
                      appear only where they fit (xl) and clip, never wrap,
                      inside a 33px band. -->
                 <div class="items-center gap-4 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] mx-auto px-4 max-w-[1536px] h-full">
                   <nav class="hidden xl:flex items-center gap-3 min-w-0 overflow-hidden">${support}</nav>
                   <div class="flex items-center gap-2 col-start-2">
                     ${flashSaleHTML()}
                     <span aria-hidden="true" class="hidden lg:block bg-[#5F5035]/25 w-px h-3 shrink-0"></span>
                     <p class="hidden lg:block shrink-0 font-semibold text-[#5F5035] text-[11px] whitespace-nowrap">
                       خصم 10% بكود <span class="latin">DISCOUNT10</span>
                     </p>
                   </div>
                   <!-- Language and country apart (Mark, 2026-12-28), as on
                        phones: the language is a one-tap button naming the
                        OTHER language; the country, a link to the other
                        country's store (countryLinkHTML). -->
                   <div class="flex justify-end items-center gap-1 col-start-3">
                     ${countryLinkHTML()}
                     <span aria-hidden="true" class="bg-[#5F5035]/25 w-px h-4"></span>
                     <button type="button" data-lang-toggle lang="${currentLang() === "ar" ? "en" : "ar"}" data-i18n-skip class="flex items-center gap-1.5 hover:bg-black/5 px-3 rounded-full min-h-8 font-semibold text-[#185039] text-[13px] transition-colors">
                       <span class="w-4 h-4 shrink-0">${ICON.globe}</span>${langNameHTML()}
                     </button>
                   </div>
                 </div>
               </div>`
        }
        <!-- Full-bleed background; the inline padding belongs to the inner
             container, not out here. With px-4 xl:px-20 on this element the
             80px was subtracted BEFORE max-w-[1536px] applied, so the cap
             never bound and the header sat 64px inside the page content edge
             on every page. On the live site the logo's outer edge lands
             exactly on the content container edge. -->
        <div class="relative z-40 bg-primary" data-masthead>
          <div class="relative flex ${checkout ? "justify-center" : "justify-between"} items-center gap-8 mx-auto px-4 h-[79px] ${checkout ? "max-w-[1100px]" : "border-[#0F6140] border-b max-w-[1536px]"}">
            <!-- Checkout centres the logo (Ahmed, 2026-08-04): the account/
                 search/cart group is dropped on checkout, so justify-center puts
                 the bare logo dead-centre instead of parked at the RTL start. -->
            ${checkout ? checkoutBackHTML() + checkoutLangHTML() : ""}
            <!-- RTL start (right edge): logo, products, delivery -->
            <div class="flex items-center gap-6 min-w-0">
              <!-- The client's own asset (abuauf.com/images/logo_white.webp,
                   524x134). The hand-derived SVG it replaced was five white
                   paths with the green leaf missing entirely, and was drawn at
                   180x60 (aspect 3.0) against the real mark's 3.91. Live
                   renders it 120x31. -->
              <a href="index.html" class="block shrink-0 w-[120px] h-[31px]">
                <img src="images/abuauf/brand/logo-abuauf-white.webp" alt="أبو عوف" class="w-full h-full object-contain" />
              </a>
              ${
                checkout
                  ? ""
                  : `<!-- No colour utilities here on purpose: the pill's fill is
                          state-driven and lives in styles.css (.mega-toggle).
                          Rest is unfilled, hover is a faint wash, and the solid
                          CTA fill now means exactly one thing - "the panel is
                          open". With bg-cta baked into the markup the button
                          sat permanently filled, which read as a stuck hover;
                          Ahmed reported it. -->
                     <button type="button" data-megamenu-toggle aria-expanded="false" aria-controls="mega-panel" class="mega-toggle hidden lg:flex items-center gap-3 shrink-0 px-4 py-2 rounded-full h-12">
                       <span class="w-6 h-6 text-white shrink-0" aria-hidden="true">${ICON.grid}</span>
                       <span class="font-medium text-white text-[18px] leading-6 whitespace-nowrap">${esc(t("المنتجات"))}</span>
                       <span class="w-[18px] h-[18px] text-white shrink-0 chevron" data-megamenu-caret>${ICON.chevronDown}</span>
                     </button>
                     <!-- Delivery location: a DROPDOWN anchored under its own
                          trigger (Ahmed, 2026-12-06, after the Exception
                          Orderbase header), carrying what abuauf.com puts in
                          its first-visit popup: city, area, "أختار المنطقة".
                          On a first visit it opens by itself over a dimmed page
                          (initLocation). The label follows the live site's
                          "التوصيل إلى <city> - <area>". -->
                     <div class="hidden xl:block relative min-w-0" data-locmenu>
                       <button type="button" data-loc-toggle aria-expanded="false" aria-controls="loc-panel" class="flex items-center gap-2 hover:text-white/80 py-3 h-12 min-w-0 transition-colors">
                         <span class="font-normal text-white text-sm leading-5 truncate">${esc(t("التوصيل إلى"))} <span data-loc-place data-i18n-skip>${esc(locLabel(readLocation()))}</span></span>
                         <span class="shrink-0 w-[18px] h-[18px] text-white chevron">${ICON.chevronDown}</span>
                       </button>
                       <div id="loc-panel" class="loc-panel top-full absolute start-0 bg-white shadow-custom3 mt-2 p-5 rounded-lg w-[360px] text-start" role="dialog" aria-label="${esc(t("أختار منطقة التوصيل"))}">
                         <div class="flex justify-between items-center gap-3 mb-4">
                           <h2 class="font-bold text-[#062A1C] text-lg">${esc(t("أختار منطقة التوصيل"))}</h2>
                           <button type="button" data-loc-close class="place-items-center grid hover:bg-interaction-base -me-1.5 rounded-full w-9 h-9 text-[#062A1C]" aria-label="${esc(t("إغلاق"))}"><span class="w-5 h-5">${ICON.close}</span></button>
                         </div>
                         ${locationFormHTML("menu")}
                       </div>
                     </div>`
              }
            </div>

            <!-- RTL end (left edge): account, search, cart. The WHOLE group is
                 dropped on checkout (Ahmed, 2026-08-02) — the header becomes a
                 bare logo bar so the shopper cannot wander off or edit the order
                 mid-flow. Mobile checkout was already logo-only. -->
            ${
              checkout
                ? ""
                : `<div class="flex flex-1 justify-end items-center gap-6 min-w-0">
              <!-- The search is an OPEN FIELD in the full masthead (Ahmed,
                   2026-12-07): a real input the shopper types into where it
                   stands, with the results dropping down under it (the search
                   panel in "anchored" mode, initSearch). Not a button that
                   opens a dialog — that was the first try, and rejected. lg+
                   only; the round icon in [data-sticky-actions] stands in for
                   it below lg and once the header has scrolled away
                   (styles.css hides that icon in the unstuck masthead at lg+,
                   so there is one search, not two). -->
              <!-- 400px, not 560, and white at 80% over the green until it is
                   in use (Mark's review, 2026-12-08): solid white while it has
                   focus or its results are open (.is-active, initSearch) —
                   styles.css, [data-search-field]. -->
              <div data-search-field class="hidden lg:flex flex-1 items-center gap-3 bg-white/80 focus-within:shadow-md shadow-sm ps-5 pe-1 rounded-full focus-within:ring-2 focus-within:ring-accent-yellow h-12 max-w-[400px] min-w-[200px] transition-[background-color,box-shadow]">
                <label class="sr-only" for="header-search">ابحث عن قهوة، مكسرات، تمور…</label>
                <input type="search" id="header-search" data-search-inline autocomplete="off"
                       role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="search-listbox"
                       placeholder="ابحث عن قهوة، مكسرات، تمور…"
                       class="flex-1 bg-transparent outline-none min-w-0 h-full text-[#062A1C] text-sm leading-5 header-search-input" />
                <span class="place-items-center grid bg-cta rounded-full size-10 shrink-0" aria-hidden="true"><span class="w-5 h-5 text-white" aria-hidden="true">${ICON.search}</span></span>
              </div>
              <a href="login.html" data-account-link class="hidden lg:flex items-center gap-3 hover:text-white/80 py-2 h-12 transition-colors">
                <!-- Also the landing pad for the favourites flight, hence
                     data-fav-target on the icon rather than the whole link. -->
                <span class="relative shrink-0" data-fav-target>
                  <span class="block w-6 h-6 text-white" aria-hidden="true">${ICON.account}</span>
                </span>
                <span class="font-normal text-white text-[13px] leading-5" data-account-label>${esc(t("الحساب"))}</span>
                <!-- No chevron (Ahmed, 2026-08-04): the link goes straight to the
                     dashboard, so a caret promising a dropdown was misleading. -->
              </a>
              <!-- Search and cart ride along on scroll: parked out of flow by
                   [data-sticky-actions][data-stuck] in styles.css. gap-3 matches
                   the parked pill's own 12px gap so the pair sits identically
                   spaced before and after it sticks. -->
              <div data-sticky-actions class="flex items-center gap-3">
                <button type="button" data-open="search" data-search-icon aria-label="بحث" class="btn-elevate place-items-center grid bg-cta hover:bg-primary-900 rounded-full size-12">
                  <span class="w-5 h-5 text-white" aria-hidden="true">${ICON.search}</span>
                </button>
                <button type="button" data-open="cart" aria-label="السلة" class="btn-elevate relative place-items-center grid bg-cta hover:bg-primary-900 rounded-full text-white size-12">
                  <span class="w-6 h-6" data-cart-glyph>${ICON.cart}</span>
                  <!-- Yellow chip, ringed in the masthead's own green; the ring
                       is dropped once parked (styles.css). Dark ink keeps AA. -->
                  <span class="-top-2 -end-2 absolute place-items-center grid bg-accent-yellow ring-2 ring-primary px-1.5 rounded-full min-w-[22px] h-[22px] font-bold text-[#185039] text-xs latin" data-cart-count>2</span>
                </button>
              </div>
            </div>`
            }
          </div>

          ${
            checkout
              ? ""
                 /* bg-primary is carried on the bar itself, not inherited from
                    the masthead, so it stays opaque once initStickyNav pulls
                    it out of flow with position:fixed. */
              : `<div data-navbar class="relative z-30 bg-primary h-[48px]">
                   <nav class="mx-auto px-4 max-w-[1536px] h-full">
                     <!-- The scroll is dropped from lg up, and that is a bug fix,
                          not a tidy-up. CSS does not allow scrolling one axis and
                          leaving the other visible: set overflow-x to auto and
                          overflow-y computes to auto too. So this 48px bar was a
                          scroll container 287px tall - the per-category hover
                          panels hang 239px below it and were being clipped and
                          scrolled inside a 48px window. Wheeling over the nav
                          scrolled the panel rather than the page, which is the
                          scroll that was noticed.

                          It cannot simply be deleted: the row genuinely needs
                          970px (Arabic; 960 English, measured in both) and the
                          band starts at md, where only 736px exists. So the
                          scroll stays below lg, where the categories would
                          otherwise be unreachable, and goes at lg where they fit.

                          gap-6 until xl buys the headroom that makes lg safe:
                          at gap-9 the row needed 970 of the 992 available at lg,
                          a 22px margin that one longer category name would eat.
                          At gap-6 it needs 886, leaving 106px. Full spacing
                          returns at xl, where there was never any pressure. -->
                     <ul class="flex items-start gap-6 xl:gap-9 h-full overflow-x-auto lg:overflow-visible no-scrollbar">${nav}</ul>
                   </nav>
                 </div>`
          }
          ${checkout ? "" : megaPanelHTML()}
        </div>
      </div>`;

    /* --- mobile header (refined against the Figma Mobile page later) --- */
    const mobile = `
      <div class="md:hidden block">
        ${
          checkout
            ? ""
            : `<!-- Clock AND promo code on one 29px line (Ahmed: "both are
                       mandatory"). That only fits at 320 in short form: the
                       clock drops its unit words to sr-only and reads
                       12:38:59, and the code keeps the shortened sentence the
                       desktop bar uses. justify-center with a hairline rule
                       between them, so the two read as two facts rather than
                       one run-on line. -->
                 <!-- Sale at the start, the language at the end (Mark,
                      2026-12-28). The button names the OTHER language in its
                      own script ("English" / "العربية"), because that is the
                      word a shopper who cannot read this one looks for, and
                      switches in one tap. No flag: a flag is a country, and
                      the country lives in the More sheet. -->
                 <div class="flex justify-between items-center gap-1.5 bg-beige ps-3 pe-1 py-0.5">
                   <div class="flex flex-wrap items-center gap-x-1.5 min-[360px]:gap-x-2 gap-y-0.5 min-w-0">
                     ${flashSaleHTML({ compact: true, cls: "flex items-center gap-1.5 shrink-0" })}
                     <span aria-hidden="true" class="max-[359px]:hidden bg-[#5F5035]/25 w-px h-3 shrink-0"></span>
                     <p class="font-semibold text-[#5F5035] text-[11px] whitespace-nowrap">
                       خصم 10% بكود <span class="latin">DISCOUNT10</span>
                     </p>
                   </div>
                   <button type="button" data-lang-toggle lang="${currentLang() === "ar" ? "en" : "ar"}" data-i18n-skip class="flex items-center gap-1 hover:bg-black/5 px-1 min-[360px]:px-2 rounded-full min-h-7 font-semibold text-[#185039] text-[11px] shrink-0">
                     <span class="max-[359px]:hidden w-3.5 h-3.5 shrink-0">${ICON.globe}</span>${langNameHTML()}
                   </button>
                 </div>`
        }
        <!-- Logo and search, nothing else (Ahmed, 2026-12-22): the hamburger
             and the cart moved into the bottom nav (bottomNavHTML), so the
             logo takes the start edge and search the end. Checkout keeps its
             centred logo, with the language link at the end. -->
        <div class="relative flex items-center ${checkout ? "justify-center" : "justify-between"} gap-2 bg-primary px-4 py-2 text-white">
          ${checkout ? checkoutBackHTML() + checkoutLangHTML() : ""}
          <a href="index.html" class="block shrink-0"><img src="images/abuauf/brand/logo-abuauf-white.webp" alt="أبو عوف" class="w-[120px] h-[31px] object-contain" /></a>
          ${
            checkout
              ? ""
              : `<!-- Same data-sticky-actions hook as the desktop masthead, so
                       one scroll handler drives both. On phones the masthead
                       scrolls away completely and this parks as a single round
                       search button (the max-width rule in styles.css); the
                       cart is always on screen in the bottom nav. -->
                 <div data-sticky-actions class="flex justify-end items-center min-w-0">
                   <button type="button" data-open="search" class="place-items-center grid shrink-0 size-11" aria-label="بحث">
                     <span class="w-5 h-5 text-white" aria-hidden="true">${ICON.search}</span>
                   </button>
                 </div>`
          }
        </div>
      </div>
      ${
        checkout
          ? ""
          : `<div class="md:hidden block bg-interaction-base px-4 py-2">
               <button type="button" data-open="location" class="flex justify-between items-center gap-1 bg-cta px-5 py-2.5 rounded-full w-full min-h-11 text-white">
                 <span class="font-semibold text-xs truncate">${esc(t("التوصيل إلى"))} <span data-loc-place data-i18n-skip>${esc(locLabel(readLocation()))}</span></span>
                 <span class="shrink-0 w-4 h-4 chevron">${ICON.chevronDown}</span>
               </button>
             </div>`
      }`;

    return `<header>${desktop}${mobile}</header>`;
  }

  /* ---------------------------------------------------------------
     Footer
     --------------------------------------------------------------- */
  /*
   * Payment marks, shared by the footer bar and the checkout summary.
   * Sizes are explicit px rather than percentages: these sit inside centred
   * flex/grid boxes where a percentage height resolves against the wrong
   * containing block and distorts the mark.
   */
  function paymentMarks(size) {
    const sm = size === "sm";
    const card = sm ? "w-[23px] h-4" : "w-[35px] h-6";
    const radius = sm ? "rounded-sm" : "rounded";
    const glyphW = sm ? 15 : 22;
    const glyphH = sm ? 9 : 14;
    const cod = sm ? "w-[41px] h-4" : "w-[61px] h-6";
    return `
      <div class="flex items-center gap-1 md:gap-2">
        <!-- Etisalat Cash ships as white artwork on its own opaque black
             plate, so it gets no white chip — it would read as a black box. -->
        <img src="images/abuauf/payments/pay-etisalat-cash.png" alt="اتصالات كاش" class="${card} ${radius} object-cover shrink-0" />
        <span class="inline-flex justify-center items-center bg-white border border-neutral-divider ${card} ${radius} shrink-0">
          <img src="images/abuauf/payments/pay-mastercard-alt.svg" alt="Mastercard" style="width:${glyphW}px;height:${glyphH}px" />
        </span>
        <img src="images/abuauf/payments/pay-visa.svg" alt="Visa" class="${card} ${radius} shrink-0" />
        <img src="images/abuauf/payments/pay-cod.png" alt="الدفع عند الاستلام" class="${cod} object-contain shrink-0" />
      </div>`;
  }

  function footerHTML() {
    const copyright = `جميع حقوق النشر تنتمي إلى ابو عوف, <span class="latin">${YEAR}</span>`;

    if (isCheckout()) {
      return `<footer class="bg-black py-6">
        <div class="mx-auto px-4 max-w-[1392px] text-onBlack text-xs text-center">${copyright}</div>
      </footer>`;
    }

    const columns = FOOTER_COLUMNS.map(
      (col) => `
      <div class="flex-1 min-w-[150px]">
        <h2 class="mb-5 font-bold text-onDarkGreen text-base leading-[22px]">${esc(t(col.name))}</h2>
        <ul class="flex flex-col gap-2">
          ${col.links
            .map(
              (l) =>
                `<li><a href="${pageHref(l.url)}" class="font-normal text-white hover:text-accent-yellow text-base leading-6 transition-colors">${esc(t(l.title))}</a></li>`,
            )
            .join("")}
        </ul>
      </div>`,
    ).join("");

    /* Mobile-only accordion (Ahmed, 2026-08-03): below md the 3 groups above
       become 3 full-width collapsible rows with a chevron, all closed by
       default — the whole point of an accordion on a phone is the vertical
       space it gives back versus every link printed at once. Reuses the
       SAME .accordion-item/.accordion-trigger/.accordion-chevron/
       .accordion-panel contract the FAQ page and product page already use
       (styles.css owns the open/close transition and the chevron rotation,
       initAccordions() in this file wires the click), rather than a second
       accordion implementation. data-accordion-multi so a shopper can have
       more than one group open — nothing here makes them mutually exclusive.
       The chevron SVG is inlined because this file's own ICON object has no
       chevron entry (that one lives only in build/components.py's
       build-time ICON dict). Border is white/10, not the light-grey
       neutral-divider the same component uses on white cards elsewhere —
       that grey barely shows against this footer's dark green. */
    const columnsMobile = `
      <div data-accordion data-accordion-multi class="md:hidden flex flex-col">
        ${FOOTER_COLUMNS.map(
          (col) => `
        <div class="accordion-item border-white/10 border-b">
          <button type="button" class="accordion-trigger flex justify-between items-center gap-4 py-4 w-full text-start">
            <span class="font-bold text-white text-base leading-[22px]">${esc(t(col.name))}</span>
            <span class="accordion-chevron text-white shrink-0 w-5 h-5">${ICON.chevronDown}</span>
          </button>
          <div class="accordion-panel">
            <ul class="flex flex-col gap-2 pb-4">
              ${col.links
                .map(
                  (l) =>
                    `<li><a href="${pageHref(l.url)}" class="font-normal text-white hover:text-accent-yellow text-base leading-6 transition-colors">${esc(t(l.title))}</a></li>`,
                )
                .join("")}
            </ul>
          </div>
        </div>`,
        ).join("")}
      </div>`;

    const socials = SOCIALS.map(
      (s) =>
        `<li><a href="${s.href}" target="_blank" rel="noopener noreferrer" aria-label="${esc(s.title)}" class="block opacity-90 hover:opacity-100 transition-opacity">
           <img src="${s.icon}" alt="" class="w-6 h-6" />
         </a></li>`,
    ).join("");

    /* --- pre-footer: newsletter + FAQ, split 50/50 on desktop --- */
    const preFooter = `
      <div class="bg-beige border-primary border-b">
        <div class="flex md:flex-row flex-col justify-center items-stretch gap-8 md:gap-12 mx-auto px-4 py-6 max-w-[1536px]">
          <div class="flex flex-col justify-center gap-6 py-6 md:py-[42px] flex-1">
            <div class="flex flex-col gap-2">
              <h2 class="font-bold text-[#062A1C] text-2xl md:text-3xl xl:text-4xl leading-tight xl:leading-[48px]">عندك اي اسئلة؟ كل حاجة هنا..</h2>
              <p class="font-semibold text-primary text-sm xl:text-xl leading-relaxed">لو عندك أي استفسار أو عايز تطرح أي سؤال ، هتلاقي كل حاجة هنا</p>
            </div>
            <a href="faqs.html" class="btn-main self-start bg-cta hover:bg-cta-hover px-8 xl:px-10 rounded-full font-semibold text-white transition-colors">الاسئلة و الاجابات</a>
          </div>

          <div class="flex flex-col justify-center gap-6 py-6 md:py-[42px] flex-1">
            <div class="flex flex-col gap-2">
              <h2 class="font-bold text-[#062A1C] text-2xl md:text-3xl xl:text-4xl leading-tight xl:leading-[48px]">اشترك لتعرف على أجدد العروض والخصومات</h2>
              <p class="font-semibold text-primary text-sm xl:text-xl leading-relaxed">كن أول من يعرف كل ما هو جديد في ابو عوف</p>
            </div>
            <form data-newsletter class="flex flex-row-reverse items-center gap-2 bg-transparent py-2 xl:py-[9px] pe-5 ps-2.5 border-2 border-neutral-outline rounded-2xl w-full">
              <span class="text-neutral-secondary shrink-0 w-6 h-6" aria-hidden="true">${ICON.mail}</span>
              <input type="email" required aria-label="البريد الالكتروني"
                     placeholder="أدخل عنوان البريد الالكتروني"
                     class="flex-1 bg-transparent outline-none min-w-0 font-normal text-[#062A1C] placeholder:text-onBeigeMuted text-sm xl:text-base" />
              <button type="submit" class="btn-small bg-cta hover:bg-cta-hover px-5 rounded-full font-bold text-white whitespace-nowrap transition-colors">اشتراك</button>
            </form>
          </div>
        </div>
      </div>`;

    return `<footer>
      ${preFooter}
      <div class="bg-[#062B1C]">
        <div class="flex xl:flex-row flex-col-reverse gap-10 xl:gap-6 mx-auto px-4 py-6 xl:py-12 max-w-[1536px]">
          <!-- RTL start (right): brand, hotline, address, socials -->
          <div class="flex flex-col gap-3 xl:flex-1 xl:order-first">
            <img src="images/abuauf/brand/logo-abuauf-white.webp" alt="أبو عوف" class="w-[180px] h-[46px] object-contain" />
            <a href="tel:${CONTACT.hotline}" class="mt-auto xl:mt-10 font-bold text-white text-2xl xl:text-4xl latin">${CONTACT.hotline}</a>
            <p class="max-w-[277px] font-semibold text-onDarkGreen text-sm xl:text-base leading-relaxed">${esc(CONTACT.address)}</p>
            <ul class="flex items-center gap-6 mt-1">${socials}</ul>
          </div>
          <!-- link columns: 3-row accordion below md, the original always-
               expanded multi-column layout from md up. -->
          ${columnsMobile}
          <div class="hidden md:flex flex-wrap gap-8 xl:gap-6 xl:flex-[3]">${columns}</div>
        </div>

        <div class="bg-black">
          <div class="flex md:flex-row flex-col-reverse justify-between items-center gap-4 mx-auto px-4 py-4 max-w-[1536px] min-h-[60px]">
            <a href="https://www.mitchdesigns.com" target="_blank" rel="noopener noreferrer"
               class="flex items-center gap-2 opacity-30 hover:opacity-60 p-1.5 transition-opacity shrink-0" dir="ltr">
              <img src="images/abuauf/brand/mitchdesigns-logomark.svg" alt="" class="w-[30px] h-[30px]" />
              <span class="flex flex-col gap-0.5 text-onBlack text-start latin">
                <span class="text-[10px] leading-[14px]">Web Design by</span>
                <span class="font-medium text-sm leading-4">MITCH DESIGNS</span>
              </span>
            </a>
            ${paymentMarks()}
            <p class="font-medium text-onBlack text-xs xl:text-base">${copyright}</p>
          </div>
        </div>
      </div>
    </footer>`;
  }

  const YEAR = 2026; // static build stamp (Date.now avoided for determinism)

  /* ---------------------------------------------------------------
     Overlays: backdrop, cart drawer, mobile menu, search, location
     --------------------------------------------------------------- */
  /* The compact product card (Ahmed's reference, 2026-12-22): three to a
     375px screen. Photo with the heart in its far corner and a + over the
     photo's bottom edge — no stepper: once added, the card leaves the row and
     its cart line is where the quantity lives (syncUpsell) — then the price on
     its marker band, the name on two lines, the pack size.

     A plain [data-product] host, so add and heart are the same
     delegated handlers every other card uses; only the paint is its own
     (.mini-card in styles.css). */
  function miniCardHTML(p) {
    return `
        <article class="mini-card" data-product data-id="${esc(p.id)}" data-name="${esc(p.name)}"
                 data-price="${p.price}" data-image="${esc(p.img)}">
          <div class="mini-card__media">
            <button type="button" data-fav-toggle aria-pressed="false" aria-label="أضف إلى المفضلة" class="fav-btn mini-card__fav">${ICON.heart}${ICON.heartFull}</button>
            <a href="product-${esc(p.id)}.html" tabindex="-1" aria-hidden="true"><img data-product-img src="${esc(p.img)}" alt="" loading="lazy" /></a>
            <div class="mini-card__ctl">
              <button type="button" data-add-to-cart aria-label="اضف الى السلة" class="mini-step mini-step--plus"><span>${ICON.plus}</span></button>
            </div>
          </div>
          <span class="mini-card__price latin">EGP ${p.price}</span>
          <a href="product-${esc(p.id)}.html" class="mini-card__name">${esc(p.short)}</a>
          <span class="mini-card__pack">${esc(p.pack)}</span>
        </article>`;
  }

  /* ---------------------------------------------------------------
     Phone navigation (Ahmed, 2026-12-22: "more appy")

     Five tabs on the bottom edge below md, in place of the hamburger and the
     masthead's cart button (Ahmed, 2026-12-23). السلة sits in the middle on a
     raised yellow disc, opens the cart sheet and carries the count. المنتجات and
     المزيد open full-height panels ABOVE the bar, so the bar stays under the
     thumb and one tap switches between them. حسابي is a plain link: the
     account dashboard signed in, the sign-in page signed out.

     One thing owns the bottom edge at a time. The bar is not rendered at
     checkout or on an offer page (its own bar is always up), steps aside for
     the product page's buy bar (html.buybar-shown), and goes away while a
     field has the keyboard up (html.kb-open). All of that is styles.css,
     under .bottom-nav.
     --------------------------------------------------------------- */
  /* Hugeicons Pro, rounded: the stroke set at rest, the solid set for the tab
     you are on (Ahmed's Figma, 2026-12-22). Exported as they are, two real
     drawings each: never fake the solid one by filling the outline. */
  const ICON_CART_PATHS = ICON.cart.replace(/^<svg[^>]*>|<\/svg>$/g, "");
  const TAB_ICON = {
    // home-03
    home: {
      line: '<path d="M8.99932 22L8.74868 18.4911C8.61394 16.6046 10.108 15 11.9993 15C13.8906 15 15.3847 16.6046 15.25 18.4911L14.9993 22" stroke-width="1.5" stroke="currentColor"/><path d="M7.02099 4.6L5.58114 5.64106C3.65403 7.03443 2.69047 7.73112 2.25617 8.74938C1.82186 9.76763 1.99837 10.9162 2.35139 13.2135L2.65243 15.1724C3.15287 18.4289 3.40309 20.0572 4.571 21.0286C5.73891 22 7.44633 22 10.8612 22H13.1388C16.5537 22 18.2611 22 19.429 21.0286C20.5969 20.0572 20.8471 18.4289 21.3476 15.1724L21.6486 13.2135C22.0016 10.9162 22.1781 9.76763 21.7438 8.74938C21.3095 7.73112 20.346 7.03443 18.4189 5.64106L16.979 4.6C14.5817 2.86667 13.3831 2 12 2C10.6169 2 9.41829 2.86667 7.02099 4.6Z" stroke-width="1.5" stroke-linejoin="round" stroke="currentColor"/>',
      solid: '<path d="M9.52396 1.99594C10.3598 1.52688 11.1341 1.25 12.0002 1.25C12.8662 1.25 13.6405 1.52688 14.4764 1.99594C15.2863 2.45043 16.2143 3.12145 17.3813 3.96523L17.3813 3.96525L18.8903 5.05633C19.8269 5.73347 20.5749 6.2743 21.1391 6.77487C21.7216 7.29173 22.1574 7.807 22.4339 8.45513C22.7109 9.10469 22.7779 9.77045 22.7407 10.5381C22.7049 11.2789 22.5675 12.1726 22.3963 13.2871L22.081 15.3387C21.8376 16.9225 21.6438 18.1837 21.3591 19.1662C21.0647 20.1821 20.65 20.9887 19.9088 21.6052C19.1706 22.2192 18.2913 22.4926 17.2171 22.6231C16.8515 22.6675 16.4524 22.6964 16.0167 22.7151L16.2481 18.554C16.4191 16.0923 14.4682 14 11.9994 14C9.53054 14 7.57961 16.0923 7.75069 18.554L7.98199 22.7151C7.54694 22.6963 7.14839 22.6675 6.78321 22.6231C5.70906 22.4926 4.82973 22.2192 4.09156 21.6052C3.35031 20.9887 2.9356 20.1821 2.6412 19.1662C2.3565 18.1836 2.16271 16.9225 1.91934 15.3387L1.60408 13.2872C1.43279 12.1727 1.29543 11.2789 1.25957 10.5381C1.2224 9.77045 1.28941 9.10469 1.56645 8.45513C1.84289 7.807 2.2787 7.29173 2.86125 6.77487C3.42544 6.27429 4.17345 5.73346 5.10999 5.05632L6.61902 3.96524C7.78602 3.12145 8.71406 2.45043 9.52396 1.99594ZM9.98698 22.7494C10.2518 22.75 10.5265 22.75 10.8112 22.75H13.1891C13.4733 22.75 13.7474 22.75 14.0118 22.7494L14.252 18.4277L14.2525 18.4199C14.3459 17.1122 13.3103 16 11.9994 16C10.6884 16 9.65279 17.1122 9.74619 18.4199L9.74676 18.4277L9.98698 22.7494Z" fill-rule="evenodd" clip-rule="evenodd" fill="currentColor"/>',
    },
    // dashboard-square-01
    products: {
      line: '<path d="M6 22C4.45956 22 3.68934 22 3.12353 21.6533C2.80693 21.4593 2.54074 21.1931 2.34673 20.8765C2 20.3107 2 19.5404 2 18C2 16.4596 2 15.6893 2.34673 15.1235C2.54074 14.8069 2.80693 14.5407 3.12353 14.3467C3.68934 14 4.45956 14 6 14C7.54044 14 8.31066 14 8.87647 14.3467C9.19307 14.5407 9.45926 14.8069 9.65327 15.1235C10 15.6893 10 16.4596 10 18C10 19.5404 10 20.3107 9.65327 20.8765C9.45926 21.1931 9.19307 21.4593 8.87647 21.6533C8.31066 22 7.54044 22 6 22Z" stroke-width="1.5" stroke="currentColor"/><path d="M18 22C16.4596 22 15.6893 22 15.1235 21.6533C14.8069 21.4593 14.5407 21.1931 14.3467 20.8765C14 20.3107 14 19.5404 14 18C14 16.4596 14 15.6893 14.3467 15.1235C14.5407 14.8069 14.8069 14.5407 15.1235 14.3467C15.6893 14 16.4596 14 18 14C19.5404 14 20.3107 14 20.8765 14.3467C21.1931 14.5407 21.4593 14.8069 21.6533 15.1235C22 15.6893 22 16.4596 22 18C22 19.5404 22 20.3107 21.6533 20.8765C21.4593 21.1931 21.1931 21.4593 20.8765 21.6533C20.3107 22 19.5404 22 18 22Z" stroke-width="1.5" stroke="currentColor"/><path d="M6 10C4.45956 10 3.68934 10 3.12353 9.65327C2.80693 9.45926 2.54074 9.19307 2.34673 8.87647C2 8.31066 2 7.54044 2 6C2 4.45956 2 3.68934 2.34673 3.12353C2.54074 2.80693 2.80693 2.54074 3.12353 2.34673C3.68934 2 4.45956 2 6 2C7.54044 2 8.31066 2 8.87647 2.34673C9.19307 2.54074 9.45926 2.80693 9.65327 3.12353C10 3.68934 10 4.45956 10 6C10 7.54044 10 8.31066 9.65327 8.87647C9.45926 9.19307 9.19307 9.45926 8.87647 9.65327C8.31066 10 7.54044 10 6 10Z" stroke-width="1.5" stroke="currentColor"/><path d="M18 10C16.4596 10 15.6893 10 15.1235 9.65327C14.8069 9.45926 14.5407 9.19307 14.3467 8.87647C14 8.31066 14 7.54044 14 6C14 4.45956 14 3.68934 14.3467 3.12353C14.5407 2.80693 14.8069 2.54074 15.1235 2.34673C15.6893 2 16.4596 2 18 2C19.5404 2 20.3107 2 20.8765 2.34673C21.1931 2.54074 21.4593 2.80693 21.6533 3.12353C22 3.68934 22 4.45956 22 6C22 7.54044 22 8.31066 21.6533 8.87647C21.4593 9.19307 21.1931 9.45926 20.8765 9.65327C20.3107 10 19.5404 10 18 10Z" stroke-width="1.5" stroke="currentColor"/>',
      solid: '<path d="M6.03656 1.25C6.7757 1.24999 7.38322 1.24998 7.87471 1.29671C8.38544 1.34527 8.84779 1.44953 9.26834 1.70725C9.68586 1.9631 10.0369 2.31414 10.2928 2.73166C10.5505 3.15221 10.6547 3.61456 10.7033 4.12529C10.75 4.61678 10.75 5.22429 10.75 5.96343V5.96344V6.03656V6.03658C10.75 6.77571 10.75 7.38322 10.7033 7.87471C10.6547 8.38544 10.5505 8.84779 10.2928 9.26834C10.0369 9.68586 9.68586 10.0369 9.26834 10.2928C8.84779 10.5505 8.38544 10.6547 7.87471 10.7033C7.38322 10.75 6.77571 10.75 6.03658 10.75H6.03656H5.96344H5.96343C5.22429 10.75 4.61678 10.75 4.12529 10.7033C3.61456 10.6547 3.15221 10.5505 2.73166 10.2928C2.31414 10.0369 1.9631 9.68586 1.70725 9.26834C1.44953 8.84779 1.34527 8.38544 1.29671 7.87471C1.24998 7.38322 1.24999 6.7757 1.25 6.03656V6.03655V5.96345V5.96344C1.24999 5.2243 1.24998 4.61679 1.29671 4.12529C1.34527 3.61456 1.44953 3.15221 1.70725 2.73166C1.9631 2.31414 2.31414 1.9631 2.73166 1.70725C3.15221 1.44953 3.61456 1.34527 4.12529 1.29671C4.61678 1.24998 5.2243 1.24999 5.96344 1.25H5.96345H6.03655H6.03656Z" fill="currentColor"/><path d="M6.03656 13.25C6.7757 13.25 7.38322 13.25 7.87471 13.2967C8.38544 13.3453 8.84779 13.4495 9.26834 13.7072C9.68586 13.9631 10.0369 14.3141 10.2928 14.7317C10.5505 15.1522 10.6547 15.6146 10.7033 16.1253C10.75 16.6168 10.75 17.2243 10.75 17.9634V17.9634V18.0366V18.0366C10.75 18.7757 10.75 19.3832 10.7033 19.8747C10.6547 20.3854 10.5505 20.8478 10.2928 21.2683C10.0369 21.6859 9.68586 22.0369 9.26834 22.2928C8.84779 22.5505 8.38544 22.6547 7.87471 22.7033C7.38322 22.75 6.77571 22.75 6.03658 22.75H6.03656H5.96344H5.96343C5.22429 22.75 4.61678 22.75 4.12529 22.7033C3.61456 22.6547 3.15221 22.5505 2.73166 22.2928C2.31414 22.0369 1.9631 21.6859 1.70725 21.2683C1.44953 20.8478 1.34527 20.3854 1.29671 19.8747C1.24998 19.3832 1.24999 18.7757 1.25 18.0366V18.0365V17.9635V17.9634C1.24999 17.2243 1.24998 16.6168 1.29671 16.1253C1.34527 15.6146 1.44953 15.1522 1.70725 14.7317C1.9631 14.3141 2.31414 13.9631 2.73166 13.7072C3.15221 13.4495 3.61456 13.3453 4.12529 13.2967C4.61678 13.25 5.2243 13.25 5.96344 13.25H5.96345H6.03655H6.03656Z" fill="currentColor"/><path d="M18.0366 1.25C18.7757 1.24999 19.3832 1.24998 19.8747 1.29671C20.3854 1.34527 20.8478 1.44953 21.2683 1.70725C21.6859 1.9631 22.0369 2.31414 22.2928 2.73166C22.5505 3.15221 22.6547 3.61456 22.7033 4.12529C22.75 4.61678 22.75 5.22429 22.75 5.96343V5.96344V6.03656V6.03658C22.75 6.77571 22.75 7.38322 22.7033 7.87471C22.6547 8.38544 22.5505 8.84779 22.2928 9.26834C22.0369 9.68586 21.6859 10.0369 21.2683 10.2928C20.8478 10.5505 20.3854 10.6547 19.8747 10.7033C19.3832 10.75 18.7757 10.75 18.0366 10.75H18.0366H17.9634H17.9634C17.2243 10.75 16.6168 10.75 16.1253 10.7033C15.6146 10.6547 15.1522 10.5505 14.7317 10.2928C14.3141 10.0369 13.9631 9.68586 13.7072 9.26834C13.4495 8.84779 13.3453 8.38544 13.2967 7.87471C13.25 7.38322 13.25 6.7757 13.25 6.03656V6.03655V5.96345V5.96344C13.25 5.2243 13.25 4.61679 13.2967 4.12529C13.3453 3.61456 13.4495 3.15221 13.7072 2.73166C13.9631 2.31414 14.3141 1.9631 14.7317 1.70725C15.1522 1.44953 15.6146 1.34527 16.1253 1.29671C16.6168 1.24998 17.2243 1.24999 17.9634 1.25H17.9635H18.0365H18.0366Z" fill="currentColor"/><path d="M18.0366 13.25C18.7757 13.25 19.3832 13.25 19.8747 13.2967C20.3854 13.3453 20.8478 13.4495 21.2683 13.7072C21.6859 13.9631 22.0369 14.3141 22.2928 14.7317C22.5505 15.1522 22.6547 15.6146 22.7033 16.1253C22.75 16.6168 22.75 17.2243 22.75 17.9634V17.9634V18.0366V18.0366C22.75 18.7757 22.75 19.3832 22.7033 19.8747C22.6547 20.3854 22.5505 20.8478 22.2928 21.2683C22.0369 21.6859 21.6859 22.0369 21.2683 22.2928C20.8478 22.5505 20.3854 22.6547 19.8747 22.7033C19.3832 22.75 18.7757 22.75 18.0366 22.75H18.0366H17.9634H17.9634C17.2243 22.75 16.6168 22.75 16.1253 22.7033C15.6146 22.6547 15.1522 22.5505 14.7317 22.2928C14.3141 22.0369 13.9631 21.6859 13.7072 21.2683C13.4495 20.8478 13.3453 20.3854 13.2967 19.8747C13.25 19.3832 13.25 18.7757 13.25 18.0366V18.0365V17.9635V17.9634C13.25 17.2243 13.25 16.6168 13.2967 16.1253C13.3453 15.6146 13.4495 15.1522 13.7072 14.7317C13.9631 14.3141 14.3141 13.9631 14.7317 13.7072C15.1522 13.4495 15.6146 13.3453 16.1253 13.2967C16.6168 13.25 17.2243 13.25 17.9634 13.25H17.9635H18.0365H18.0366Z" fill="currentColor"/>',
    },
    // shopping-cart-01, the cart everywhere. It never claims the current tab, so
    // both states share the drawing.
    cart: {
      line: ICON_CART_PATHS,
      solid: ICON_CART_PATHS,
    },
    // user
    account: {
      line: '<path d="M6.57757 15.4816C9.89519 13.5061 14.1048 13.5061 17.4224 15.4816C18.8372 16.324 22.5466 18.0441 20.2873 20.1966C19.1837 21.248 17.9545 22 16.4091 22H7.59087C6.04549 22 4.81631 21.248 3.71266 20.1966C1.45336 18.0441 5.1628 16.324 6.57757 15.4816Z" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor"/><path d="M16.5 6.5C16.5 8.98528 14.4853 11 12 11C9.51472 11 7.5 8.98528 7.5 6.5C7.5 4.01472 9.51472 2 12 2C14.4853 2 16.5 4.01472 16.5 6.5Z" stroke-width="1.5" stroke="currentColor"/>',
      solid: '<path d="M17.8063 14.8372C17.9226 14.9064 18.0663 14.9875 18.229 15.0793C18.9418 15.4814 20.0193 16.0893 20.7575 16.8118C21.2191 17.2637 21.6578 17.8592 21.7375 18.5888C21.8223 19.3646 21.4839 20.0927 20.8048 20.7396C19.6334 21.8556 18.2276 22.75 16.4093 22.75H7.59104C5.77274 22.75 4.36695 21.8556 3.1955 20.7396C2.51649 20.0927 2.17802 19.3646 2.26283 18.5888C2.34257 17.8592 2.78123 17.2637 3.2429 16.8118C3.98106 16.0893 5.05857 15.4814 5.77139 15.0793C5.93404 14.9875 6.07773 14.9064 6.19404 14.8372C9.74809 12.7209 14.2523 12.7209 17.8063 14.8372Z" fill="currentColor"/><path d="M6.75018 6.5C6.75018 3.6005 9.10068 1.25 12.0002 1.25C14.8997 1.25 17.2502 3.6005 17.2502 6.5C17.2502 9.39949 14.8997 11.75 12.0002 11.75C9.10068 11.75 6.75018 9.39949 6.75018 6.5Z" fill="currentColor"/>',
    },
    // more-horizontal: three filled dots, so rest and current share a drawing
    more: {
      line: '<path d="M6.00449 12.5V12M18.0045 12.5V12M12.0045 12.5V12M7.00449 12.5C7.00449 11.9477 6.55677 11.5 6.00449 11.5C5.4522 11.5 5.00449 11.9477 5.00449 12.5C5.00449 13.0523 5.4522 13.5 6.00449 13.5C6.55677 13.5 7.00449 13.0523 7.00449 12.5ZM19.0045 12.5C19.0045 11.9477 18.5568 11.5 18.0045 11.5C17.4522 11.5 17.0045 11.9477 17.0045 12.5C17.0045 13.0523 17.4522 13.5 18.0045 13.5C18.5568 13.5 19.0045 13.0523 19.0045 12.5ZM13.0045 12.5C13.0045 11.9477 12.5568 11.5 12.0045 11.5C11.4522 11.5 11.0045 11.9477 11.0045 12.5C11.0045 13.0523 11.4522 13.5 12.0045 13.5C12.5568 13.5 13.0045 13.0523 13.0045 12.5Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>',
      solid: '<path d="M6.00449 12.5V12M18.0045 12.5V12M12.0045 12.5V12M7.00449 12.5C7.00449 11.9477 6.55677 11.5 6.00449 11.5C5.4522 11.5 5.00449 11.9477 5.00449 12.5C5.00449 13.0523 5.4522 13.5 6.00449 13.5C6.55677 13.5 7.00449 13.0523 7.00449 12.5ZM19.0045 12.5C19.0045 11.9477 18.5568 11.5 18.0045 11.5C17.4522 11.5 17.0045 11.9477 17.0045 12.5C17.0045 13.0523 17.4522 13.5 18.0045 13.5C18.5568 13.5 19.0045 13.0523 19.0045 12.5ZM13.0045 12.5C13.0045 11.9477 12.5568 11.5 12.0045 11.5C11.4522 11.5 11.0045 11.9477 11.0045 12.5C11.0045 13.0523 11.4522 13.5 12.0045 13.5C12.5568 13.5 13.0045 13.0523 13.0045 12.5Z" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/>',
    },
  };
  const tabIcon = (k, set) =>
    `<svg viewBox="0 0 24 24" fill="none" data-set="${set || "line"}" class="w-full h-full">${TAB_ICON[k][set || "line"]}</svg>`;

  /* Which tab the current page belongs to; "" where none does. The cart never
     claims one: it is a sheet, not a place. */
  function pageTab() {
    const p = currentPath();
    if (p === "/") return "home";
    if (/^\/(my-account|login|register|verify|complete-mobile|forget-password|reset-password)/.test(p)) return "account";
    if (/^\/(shop|products?|offers?)(\/|$)/.test(p)) return "products";
    return "";
  }

  function bottomNavHTML() {
    if (isCheckout() || document.body.dataset.page === "offer") return "";
    const tab = (key, label, attrs, tag) =>
      `<${tag || "button type=\"button\""} data-tab="${key}" ${attrs} class="bottom-nav__tab${key === "cart" ? " bottom-nav__tab--cart" : ""}">
         <span class="bottom-nav__icon"${key === "cart" ? " data-cart-glyph" : ""}>${tabIcon(key)}${tabIcon(key, "solid")}${
           key === "cart" ? '<span class="bottom-nav__badge latin" data-cart-count hidden>0</span>' : ""
         }</span>
         <span>${esc(t(label))}</span>
       </${tag ? "a" : "button"}>`;
    return `<nav data-bottom-nav class="bottom-nav" aria-label="${esc(t("التنقل الرئيسي"))}">
      ${tab("home", "الرئيسية", 'href="index.html"', "a")}
      ${tab("products", "المنتجات", 'data-open="menu" aria-expanded="false"')}
      ${tab("cart", "السلة", 'data-open="cart"')}
      ${tab("account", "حسابي", `data-account-link href="${pageHref("/login")}"`, "a")}
      ${tab("more", "المزيد", 'data-open="more" aria-expanded="false"')}
    </nav>`;
  }

  /* Selected = the open panel, else the page you are on. aria-current names
     the page only; the panel's own state is aria-expanded on its tab. */
  function paintTabs(openKey) {
    const open = openKey === "menu" ? "products" : openKey === "more" ? "more" : "";
    const here = pageTab();
    document.querySelectorAll("[data-tab]").forEach((el) => {
      const k = el.dataset.tab;
      el.classList.toggle("is-active", k === (open || here));
      if (k === here) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
      if (el.hasAttribute("aria-expanded")) el.setAttribute("aria-expanded", k === open ? "true" : "false");
    });
  }

  /* The two panels. Products is the category list the hamburger used to hold,
     with the categories' own photographs. More is everything else it held:
     the support links, the language and, signed in, sign-out (paintAccountLinks
     shows [data-authed-only]). Nothing from the account is repeated here — the
     tab beside it goes straight there. */
  function tabPanelsHTML() {
    if (isCheckout()) return "";
    const chev = `<span class="w-4 h-4 text-neutral-secondary shrink-0 rtl:scale-flip">${ICON.arrowRight}</span>`;
    const head = (label) => `
      <div class="flex justify-between items-center gap-3 px-4 py-2 border-neutral-divider border-b min-h-14 shrink-0">
        <h2 class="font-bold text-[#062A1C] text-xl leading-7">${esc(t(label))}</h2>
        <button type="button" data-close class="place-items-center grid hover:bg-interaction-base rounded-full size-11 -me-2 text-[#062A1C]" aria-label="${esc(t("إغلاق"))}"><span class="w-5 h-5">${ICON.close}</span></button>
      </div>`;
    const cats = [{ name: "كل المنتجات", url: "/shop" }]
      .concat(MAIN_MENU)
      .map(
        (i) => `
        <li><a href="${pageHref(i.url)}" class="tab-row">
          <span class="tab-row__pic">${i.image ? `<img src="${i.image}" alt="" loading="lazy" />` : `<span class="w-6 h-6 text-cta">${tabIcon("products")}</span>`}</span>
          <span class="flex-1 min-w-0">${esc(t(i.name))}</span>${chev}</a></li>`,
      )
      .join("");
    const more = SUPPORT_MENU.map(
      (i) => `<li><a href="${pageHref(i.url)}" class="tab-row"><span class="flex-1 min-w-0">${esc(t(i.title))}</span>${chev}</a></li>`,
    ).join("");
    return `
    <section data-drawer="menu" class="nav-panel" aria-label="${esc(t("المنتجات"))}">
      ${head("المنتجات")}
      <ul class="flex-1 px-4 pt-2 pb-8 min-h-0 overflow-y-auto">${cats}</ul>
    </section>
    <section data-drawer="more" class="nav-panel nav-panel--sheet" aria-label="${esc(t("المزيد"))}">
      <!-- More is a short bottom sheet, not a full screen (Mark, 2026-12-28):
           the page stays in view, dimmed, and tapping it closes the sheet. -->
      <div data-close class="nav-sheet-scrim" aria-hidden="true"></div>
      <span class="nav-sheet-grab" aria-hidden="true"></span>
      ${head("المزيد")}
      <div class="flex-1 px-4 pt-2 pb-4 min-h-0 overflow-y-auto">
        <ul>${more}</ul>
        <div class="flex justify-between items-center gap-3 mt-2 pt-4 border-neutral-divider border-t min-h-11">
          ${countryRowHTML()}
          <button type="button" data-logout data-authed-only hidden class="flex items-center gap-2 min-h-11 font-semibold text-accent-error text-sm">
            <span class="w-[18px] h-[18px]">${ICON.logout}</span>${esc(t("تسجيل الخروج"))}</button>
        </div>
      </div>
    </section>`;
  }

  function overlaysHTML() {
    /* Seed contents for a first-ever visit, so the drawer and cart page are
       not empty on a fresh browser. Real catalogue items. Once the shopper
       touches the cart this is never consulted again — Cart owns state. */
    /* (kept in CART_SEED at module scope) */

    /* Every one is a real catalogue product: id, Arabic name, price and image
       all copied from data/catalog.json, the ten best sellers by the client's
       own popularityRank that cost under EGP 90 and are sold in ONE size — so
       the + on every card adds in one tap. They are literals here because the
       drawer is built at boot and scripts.js has no build-time access to the
       catalogue; if these drift from catalog.json, the prices on the card are
       what goes stale. `pack` is the size off the end of the client's name,
       printed on its own line under it. */
    const upsell = [
      { id: "16499", short: "بافس بالجبنة", pack: "40 جم", name: "بافس بالجبنة 40 جرام", price: 11, img: "images/abuauf/products/6223011438028.webp" },
      { id: "1368", short: "بروتين بار براونيز شيكولاتة", pack: "70 جم", name: "بروتين بار براونيز شيكولاتة - 70 جم", price: 65, img: "images/abuauf/products/6223006315341-thumb.webp" },
      { id: "1320", short: "فول سوداني بالشيكولاتة", pack: "100 جم", name: "فول سوداني بالشيكولاتة - 100 جم", price: 35.5, img: "images/abuauf/products/2000208000000.webp" },
      { id: "16502", short: "بافس بالشطة والليمون", pack: "40 جم", name: "بافس بالشطة والليمون 40 جرام", price: 11, img: "images/abuauf/products/6223011438035.webp" },
      { id: "1370", short: "بروتين بار بالشكولاته والقهوه", pack: "70 جم", name: "بروتين بار بالشكولاته والقهوه - 70 جم", price: 65, img: "images/abuauf/products/6223006312388-thumb.webp" },
      { id: "46238", short: "بسكويت محشو تمر", pack: "12 قطعة", name: "بسكويت محشو تمر - 12 قطعة", price: 65, img: "images/abuauf/products/image-600x600-1.png" },
      { id: "1445", short: "قراصيا بدون نواه", pack: "100 جم", name: "قراصيا بدون نواه - 100 جم", price: 72.5, img: "images/abuauf/products/2000102000000.webp" },
      { id: "16494", short: "بافس بالكاتشب", pack: "40 جم", name: "بافس بالكاتشب 40 جرام", price: 11, img: "images/abuauf/products/6223011438011.webp" },
      { id: "1576", short: "مقرمشات بروتين بالباربيكيو المدخن", pack: "60 جم", name: "مقرمشات بروتين بالباربيكيو المدخن - 60 جرام", price: 20, img: "images/abuauf/products/image-600x600-6.webp" },
      { id: "1372", short: "بروتين بار بندق", pack: "70 جم", name: "بروتين بار بندق - 70 جم", price: 65, img: "images/abuauf/products/6223006315389-thumb.webp" },
    ]
      .map(miniCardHTML)
      .join("");

    /* The part that never scrolls away: the total, what is in it, and the one
       button (Ahmed, 2026-12-22). No free-delivery bar, no "continue
       shopping", and no promo field — the code is entered on the cart page
       and at checkout. Static shell only; renderCart() fills the figure, the
       line under it and the button's label on every cart:change. */
    const cartFooter = `
        <div class="flex flex-col min-w-0 shrink-0">
          <span class="font-bold text-[#062A1C] text-lg leading-7 whitespace-nowrap latin" data-cart-foot-total>${egp(0)}</span>
          <span class="text-neutral-secondary text-xs leading-4 whitespace-nowrap" data-cart-foot-note></span>
        </div>
        <a href="checkout.html" data-cart-checkout data-cart-cta
           class="btn-main cart-cta flex flex-1 justify-center items-center bg-cta hover:bg-cta-hover px-4 rounded-full min-w-0 font-semibold text-white leading-5 text-center transition-colors">${esc(t("إتمام الطلب"))}</a>`;

    return `
    <div data-backdrop class="overlay-backdrop"></div>

    <!-- Cart: a side drawer from md, a BOTTOM SHEET on phones (Ahmed,
         2026-12-22) — same node, same markup, re-docked by styles.css under
         [data-drawer="cart"]. On phones the header is also the grab area:
         dragging it down closes the sheet (initSheetDrag), and so does the
         phone's Back button (openOverlay pushes one history entry).

         Lines, then suggestions, one rule between them. -->
    <aside data-drawer="cart" class="side-drawer side-drawer--right" role="dialog" aria-modal="true" aria-label="${esc(t("سلة التسوق"))}">
      <button type="button" data-close aria-label="إغلاق"
              class="drawer-close place-items-center grid bg-white shadow-custom3 rounded-full size-8 text-[#062A1C]"><span class="w-3.5 h-3.5">${ICON.close}</span></button>
      <div data-sheet-grab class="cart-head flex justify-between items-center gap-3 px-5 py-4 border-neutral-divider border-b shrink-0">
        <h2 class="font-bold text-[#062A1C] text-lg leading-7">${esc(t("سلة التسوق"))}</h2>
        <a href="cart.html" class="link-sweep font-semibold text-cta text-sm underline">${esc(t("عرض السلة"))}</a>
        <button type="button" data-close aria-label="إغلاق"
                class="cart-head__close place-items-center grid bg-interaction-base rounded-full size-9 text-[#062A1C]"><span class="w-4 h-4">${ICON.close}</span></button>
      </div>
      <div class="cart-body flex-1 px-5 min-h-0 overflow-y-auto">
        <div data-cart-lines></div>
        <!-- Suggestions: three compact cards to the width, swiped, no arrows on
             phones. Full-bleed (-mx-5 with px-5 inside the track) so cards run
             to the panel's edges; safe only because this block is a DIRECT
             child of the pane that scrolls. A product in the basket is never
             in this row too: adding one from here takes its card away and the
             line above is the only place to change its quantity (syncUpsell). -->
        <div data-upsell class="-mx-5 pt-4 pb-5 border-neutral-divider border-t">
          <div class="flex justify-between items-center gap-2 mb-2 px-5">
            <p class="font-bold text-[#062A1C] text-base leading-6">${esc(t("قد يعجبك أيضا"))}</p>
            <div class="hidden md:flex items-center gap-1.5 shrink-0">
              <button type="button" data-upsell-nav="-1" class="place-items-center grid bg-interaction-base hover:bg-interaction-tertiary-hover rounded-full text-cta transition size-8" aria-label="السابق">
                <span class="w-4 h-4 rtl:scale-flip">${ICON.arrowLeft}</span>
              </button>
              <button type="button" data-upsell-nav="1" class="place-items-center grid bg-interaction-base hover:bg-interaction-tertiary-hover rounded-full text-cta transition size-8" aria-label="التالي">
                <span class="w-4 h-4 ltr:scale-flip">${ICON.arrowLeft}</span>
              </button>
            </div>
          </div>
          <div data-upsell-track class="upsell-track no-scrollbar">${upsell}</div>
        </div>
      </div>
      <div data-cart-foot class="cart-foot flex items-center gap-4 shadow-cart-overview px-5 py-3 border-neutral-divider border-t shrink-0">
        ${cartFooter}
      </div>
    </aside>

    ${tabPanelsHTML()}
    ${bottomNavHTML()}

    <!-- Search modal

         Below xl this is a FULL-HEIGHT sheet, not the centred card it used to
         be at every width (Ahmed, 2026-09-17). Same reasoning as the locale
         picker: a small floating box in the middle of a phone screen is a
         desktop shape on a surface the thumb never reaches. Search has one
         constraint the locale sheet does not, though, so it is NOT a
         .bottom-sheet: it is keyboard-first, and a software keyboard eats the
         bottom half of the viewport. On iOS the visual viewport does not
         resize, so a bottom-anchored sheet puts its own input behind the
         keyboard. This fills the screen instead, with the field pinned at the
         TOP and the results scrolling underneath it. The shape lives in
         styles.css under .modal-shell--search; the open/close mechanism,
         backdrop and Escape handling are the unchanged .modal-shell ones.

         The field is a real combobox now - role, aria-expanded, aria-controls
         and aria-activedescendant, with the result list as its listbox. Arrow
         keys used to do nothing at all: Enter jumped to the first row and no
         other row was reachable without a pointer.
    -->
    <!-- Full-screen film player, opened from the hero film's play button
         (data-open="video" + data-video-src). The banner copy plays muted;
         this one plays with sound, which browsers allow because the press is
         a user gesture. Paused in closeOverlay, so Escape, the close button
         and an outside tap all stop the audio. -->
    <div data-modal="video" class="modal-shell modal-shell--video" role="dialog" aria-modal="true" aria-label="${esc(t("فيديو"))}">
      <video data-video-player controls playsinline preload="none"></video>
      <button type="button" data-close class="top-4 end-4 absolute place-items-center grid bg-white/15 hover:bg-white/30 rounded-full size-12 text-white transition-colors" aria-label="إغلاق"><span class="size-6">${ICON.close}</span></button>
    </div>

    <div data-modal="search" class="modal-shell modal-shell--search">
      <div class="flex flex-col bg-white shadow-custom3 rounded-2xl w-full max-w-[640px] overflow-hidden" data-modal-box>
        <div class="flex items-center gap-3 px-5 py-2.5 border-transparent border-b search-row shrink-0">
          <span class="w-5 h-5 text-neutral-secondary shrink-0">${ICON.search}</span>
          <label class="sr-only" for="site-search">${esc(t("ابحث عن قهوة، مكسرات، تمور…"))}</label>
          <input type="search" id="site-search" data-search-input autocomplete="off"
                 role="combobox" aria-expanded="false" aria-autocomplete="list"
                 aria-controls="search-listbox"
                 placeholder="ابحث عن قهوة، مكسرات، تمور…"
                 class="flex-1 bg-transparent outline-none min-w-0 min-h-11 text-[#062A1C] text-base" />
          <button type="button" data-close class="place-items-center grid hover:bg-interaction-base rounded-full w-11 h-11 -me-2 text-[#062A1C] shrink-0" aria-label="إغلاق"><span class="w-5 h-5">${ICON.close}</span></button>
        </div>

        <!-- Scope chips, built from the CURRENT result set with its real
             counts, so a chip can never offer a category that returns
             nothing and a count can never disagree with the list under it.
             Rendered only from two categories up - one chip is not a choice.
             Selected is filled ink, hover is a wash; see styles.css. -->
        <div class="flex gap-2 px-5 pt-3 pb-1 overflow-x-auto no-scrollbar shrink-0" data-search-scopes role="group" aria-label="تصفية النتائج حسب الفئة" hidden></div>

        <!-- Idle state: the query is empty. The shopper's own recent searches
             sit above the standing suggestions.

             The label is NOT "الأكثر بحثاً" and the terms are not the old
             invented ones. There is no search analytics behind this, so
             claiming these are the most-searched was inventing data - and the
             terms themselves were phrases like "قهوة تركي" that match nothing
             in the catalogue, so every chip was a guaranteed empty result.
             These five are counted off the real product names (5-7 products
             each), so a chip always lands on something. The recent list is
             the shopper's own typing and needs no such defence. -->
        <div class="px-5 py-6 overflow-y-auto" data-search-idle></div>

        <!-- Result count is a live region so a screen reader hears the list
             change; the list itself is plain anchors, which stay operable if
             the fetch or the JS ever fails. -->
        <p class="px-5 text-neutral-secondary text-xs shrink-0" data-search-status data-i18n-skip role="status" aria-live="polite" hidden></p>

        <!-- The first query pays a catalog.json fetch and a 140ms debounce on
             top of it. Without this the modal simply sat there for that beat,
             which reads as a dead box rather than a working one. -->
        <div class="px-5 py-1 shrink-0" data-search-skeleton hidden aria-hidden="true">
          ${[0, 1, 2]
            .map(
              () => `
          <div class="search-skel__row">
            <span class="bg-interaction-base rounded-lg w-12 h-12 shrink-0 search-skel__pulse"></span>
            <span class="flex flex-col flex-1 gap-2 min-w-0">
              <span class="bg-interaction-base rounded w-3/4 h-2.5 search-skel__pulse"></span>
              <span class="bg-interaction-base rounded w-1/2 h-2.5 search-skel__pulse"></span>
            </span>
          </div>`,
            )
            .join("")}
        </div>

        <div id="search-listbox" role="listbox" aria-label="نتائج البحث"
             class="max-h-[52vh] overflow-y-auto overscroll-contain" data-search-results hidden></div>

        <!-- No hits is a recovery surface, not a full stop. A shopper who
             searched and found nothing is the likeliest to leave, so this
             offers the client's real best sellers (popularityRank, fetched
             not authored) and the categories to browse. -->
        <div class="px-5 pb-6 overflow-y-auto" data-search-empty hidden></div>

        <!-- Grab affordance, the same mark the locale and address sheets
             carry. It sits at the BOTTOM because that is this sheet's free
             edge — it hangs from the top of the screen, so the bottom is the
             edge that moves and the one a thumb pushes at. Meaningless once
             this is a centred dialog, hence lg:hidden — lg, not the xl those
             sheets use, because this panel switches earlier. -->
        <div class="lg:hidden bg-neutral-200 mx-auto mt-1 mb-3 rounded-full w-10 h-1 shrink-0" aria-hidden="true"></div>
      </div>
    </div>

    <!-- Locale picker: country/currency + language, applied TOGETHER.
         Not the dropdown it replaced: the live site's dropdown applies each
         row the moment it is clicked, which repaints the page once per
         choice - Ahmed wants to pick both and pay the repaint once, so the
         rows here only set radios and nothing happens until تطبيق.

         A BOTTOM SHEET on phones and tablets, a centred dialog from xl
         (Ahmed, 2026-07-22). It was a .modal-shell at every width, so on a
         phone a control reached from the bottom of the menu drawer opened as
         a small floating card in the middle of the screen - a desktop popup
         shape on a surface where the thumb is nowhere near it. This is the
         same .bottom-sheet--modal pattern the location sheet already uses,
         reused rather than re-invented, so the site has ONE sheet system and
         one breakpoint at which sheets become dialogs.

         Stacking: .bottom-sheet and .side-drawer both sit at z-100 and the
         sheet is emitted later, so it lands above the still-open menu drawer
         it was launched from rather than behind it. Verified, not assumed. -->
    <div data-sheet="locale" class="bottom-sheet bottom-sheet--modal" role="dialog" aria-modal="true" aria-labelledby="locale-sheet-title">
      <!-- Drag affordance: meaningless once this is a centred dialog. -->
      <div class="xl:hidden bg-neutral-200 mx-auto mb-4 rounded-full w-10 h-1"></div>
      <div class="flex justify-between items-center mb-4">
        <h2 id="locale-sheet-title" class="font-bold text-[#062A1C] text-lg">${esc(t("اختر الدولة"))}</h2>
        <button type="button" data-close class="place-items-center grid hover:bg-interaction-base rounded-full w-9 h-9 -me-1.5 text-[#062A1C]" aria-label="إغلاق"><span class="w-5 h-5">${ICON.close}</span></button>
      </div>
      <div class="flex flex-col gap-5">
        <!-- Countries only (Mark, 2026-12-28): the language is the one-tap
             button in the top bar. Each country is its own store, so nothing
             changes on a pick: the button wakes up only once the OTHER
             country is chosen, and pressing it is the change. -->
        <fieldset class="flex flex-col gap-2">
          <legend class="sr-only">${esc(t("الدولة و العملة"))}</legend>
          ${COUNTRIES.map(
            (c) => `
          <label class="cursor-pointer">
            <input type="radio" name="locale-country" value="${c.code}" class="peer sr-only"${c.code === currentCountry().code ? " checked" : ""} />
            <span class="flex items-center gap-3 px-4 py-2.5 border-2 border-neutral-divider peer-checked:border-cta rounded-xl min-h-11 transition-colors">
              <img src="${c.flag}" alt="" class="rounded-full w-6 h-6 object-cover shrink-0" />
              <span class="flex-1 min-w-0 text-[#062A1C] text-sm">${esc(c.ar)} <span class="latin">(${c.currency})</span></span>
              <span class="radio-dot shrink-0" aria-hidden="true"></span>
            </span>
          </label>`,
          ).join("")}
        </fieldset>
        <button type="button" data-locale-apply disabled class="btn-std bg-cta enabled:hover:bg-cta-hover disabled:bg-interaction-disabled rounded-full w-full font-semibold text-white transition-colors disabled:cursor-not-allowed">${esc(t("تغيير الدولة"))}</button>
      </div>
    </div>

    <!-- Address form: add and edit share it; data-address-id says which. -->
    <!-- Bottom sheet on phones, centred dialog from xl (Ahmed, 2026-08-05) —
         the account popups all use the same sheet pattern as the location/locale
         pickers so a thumb reaches them from the bottom edge on mobile. -->
    <div data-sheet="address" class="bottom-sheet bottom-sheet--modal" role="dialog" aria-modal="true" aria-labelledby="address-sheet-title">
      <div class="xl:hidden bg-neutral-200 mx-auto mb-4 rounded-full w-10 h-1"></div>
      <div class="flex justify-between items-center mb-4">
        <h2 id="address-sheet-title" class="font-bold text-[#062A1C] text-lg" data-address-form-title>${esc(t("اضف عنوان"))}</h2>
        <button type="button" data-close class="place-items-center grid hover:bg-interaction-base rounded-full w-9 h-9 -me-1.5 text-[#062A1C]" aria-label="إغلاق"><span class="w-5 h-5">${ICON.close}</span></button>
      </div>
      <form data-address-form data-address-id="" class="flex flex-col gap-3">
          <label class="block">
            <span class="label">${esc(t("اسم العنوان"))}</span>
            <input type="text" name="label" required placeholder="المنزل، العمل…"
                   class="mt-1 px-3 border border-neutral-divider focus:border-cta rounded-lg outline-none w-full h-12 text-[#062A1C] text-sm transition-colors" />
          </label>
          <label class="block">
            <span class="label">${esc(t("العنوان"))}</span>
            <input type="text" name="line1" required placeholder="رقم الشقة والمبنى واسم الشارع"
                   class="mt-1 px-3 border border-neutral-divider focus:border-cta rounded-lg outline-none w-full h-12 text-[#062A1C] text-sm transition-colors" />
          </label>
          <label class="block">
            <span class="label">${esc(t("المنطقة والمدينة"))}</span>
            <input type="text" name="line2" required placeholder="المنطقة، المدينة"
                   class="mt-1 px-3 border border-neutral-divider focus:border-cta rounded-lg outline-none w-full h-12 text-[#062A1C] text-sm transition-colors" />
          </label>
          <label class="flex items-center gap-2 py-1 cursor-pointer">
            <input type="checkbox" name="main" class="check-box" />
            <span class="text-[#062A1C] text-sm">${esc(t("اجعله العنوان الرئيسي"))}</span>
          </label>
          <button type="submit" class="btn-std bg-cta hover:bg-cta-hover mt-1 rounded-full font-semibold text-white transition-colors">${esc(t("حفظ العنوان"))}</button>
        </form>
    </div>

    <!-- Location bottom sheet -->
    <!-- Bottom sheet on phones, centred dialog from xl — the live site opens
         this as a popup on desktop, where a full-width sheet pinned to the
         bottom of a 1440px window reads as a mobile pattern out of place. -->
    <div data-sheet="location" class="bottom-sheet bottom-sheet--modal" role="dialog" aria-modal="true" aria-label="أختار منطقة التوصيل">
      <!-- Drag affordance: meaningless once this is a centred dialog. -->
      <div class="xl:hidden bg-neutral-200 mx-auto mb-4 rounded-full w-10 h-1"></div>
      <div class="flex justify-between items-center mb-4">
        <h2 class="font-bold text-[#062A1C] text-lg">أختار منطقة التوصيل</h2>
        <button type="button" data-close class="place-items-center grid hover:bg-interaction-base rounded-full w-9 h-9 -me-1.5 text-[#062A1C]" aria-label="إغلاق"><span class="w-5 h-5">${ICON.close}</span></button>
      </div>
      ${locationFormHTML("sheet")}
    </div>

    <!-- The two checkout pickers are BOTTOM SHEETS below xl, sliding up
         from the bottom edge like every other sheet on the site (Ahmed,
         2026-12-07), and a centred dialog from xl. One markup, CSS only:
         .modal-shell--sheet in styles.css. They stay .modal-shell so open,
         close, Escape and tap-outside run through the same plumbing.

         Store picker (checkout). Governorate -> area -> branch, on the
         client's real branches and their own area field (build/pages/
         checkout.py, build/fetch_branches.py). Confirm stays disabled until a branch is chosen, so
         the row's meta can never resolve to nothing. -->
    <div data-modal="storepicker" class="modal-shell modal-shell--sheet" role="dialog" aria-modal="true">
      <div class="bg-white shadow-custom3 rounded-2xl w-full max-w-[480px] overflow-hidden" data-modal-box>
        <div class="xl:hidden bg-neutral-200 mx-auto mt-3 rounded-full w-10 h-1" aria-hidden="true"></div>
        <div class="flex justify-between items-center px-5 py-4 border-neutral-divider border-b">
          <h2 class="font-bold text-[#062A1C] text-lg">${esc(t("اختر الفرع"))}</h2>
          <button type="button" data-close class="place-items-center grid hover:bg-interaction-base rounded-full w-9 h-9 -me-1.5 text-[#062A1C]" aria-label="إغلاق"><span class="w-5 h-5">${ICON.close}</span></button>
        </div>
        <div class="flex flex-col gap-3 p-5">
          <div class="gap-3 grid grid-cols-2">
            <label class="block min-w-0">
              <span class="label">${esc(t("المحافظة"))}</span>
              <select data-store-gov data-dd-filter data-dd-next="[data-store-area]" class="select-control mt-1 px-3 border border-neutral-divider rounded-lg w-full h-12 text-[#062A1C]"></select>
            </label>
            <label class="block min-w-0">
              <span class="label">${esc(t("المنطقة"))}</span>
              <select data-store-area data-dd-filter class="select-control mt-1 px-3 border border-neutral-divider rounded-lg w-full h-12 text-[#062A1C]"></select>
            </label>
          </div>
          <div data-store-list class="flex flex-col gap-2 pe-1 max-h-[280px] overflow-y-auto"></div>
        </div>
        <div class="px-5 pb-5">
          <button type="button" data-store-confirm disabled
                  class="btn-std disabled:opacity-40 bg-cta hover:bg-cta-hover rounded-full w-full font-semibold text-white transition-colors disabled:cursor-not-allowed">${esc(t("تأكيد الفرع"))}</button>
        </div>
      </div>
    </div>

    <!-- Schedule picker (checkout). Days are computed at RUNTIME from today,
         never baked at build time — a build-time date list is wrong the next
         morning and silently offers a delivery slot in the past. -->
    <div data-modal="schedule" class="modal-shell modal-shell--sheet" role="dialog" aria-modal="true">
      <div class="bg-white shadow-custom3 rounded-2xl w-full max-w-[480px] overflow-hidden" data-modal-box>
        <div class="xl:hidden bg-neutral-200 mx-auto mt-3 rounded-full w-10 h-1" aria-hidden="true"></div>
        <div class="flex justify-between items-center px-5 py-4 border-neutral-divider border-b">
          <h2 class="font-bold text-[#062A1C] text-lg">${esc(t("حدد اليوم والوقت"))}</h2>
          <button type="button" data-close class="place-items-center grid hover:bg-interaction-base rounded-full w-9 h-9 -me-1.5 text-[#062A1C]" aria-label="إغلاق"><span class="w-5 h-5">${ICON.close}</span></button>
        </div>
        <div class="flex flex-col gap-4 p-5">
          <!-- The arrows sit OUTSIDE [data-sched-days] deliberately:
               renderSchedule() replaces that container's innerHTML on every
               day and slot press, so anything inside it is destroyed and would
               lose its listeners. -->
          <div class="flex items-center gap-2">
            <button type="button" data-sched-nav="-1" aria-label="أيام سابقة"
                    class="sched-arrow place-items-center grid shrink-0 border border-neutral-divider rounded-full size-8 text-cta transition-colors">
              <span class="w-4 h-4 rtl:scale-flip">${ICON.arrowLeft}</span>
            </button>
            <div data-sched-days class="flex flex-1 gap-2 -mx-1 px-1 min-w-0 overflow-x-auto no-scrollbar scroll-smooth"></div>
            <button type="button" data-sched-nav="1" aria-label="أيام تالية"
                    class="sched-arrow place-items-center grid shrink-0 border border-neutral-divider rounded-full size-8 text-cta transition-colors">
              <span class="w-4 h-4 rtl:scale-flip">${ICON.arrowRight}</span>
            </button>
          </div>
          <div data-sched-slots class="gap-2 grid grid-cols-2"></div>
        </div>
        <div class="px-5 pb-5">
          <button type="button" data-sched-confirm disabled
                  class="btn-std disabled:opacity-40 bg-cta hover:bg-cta-hover rounded-full w-full font-semibold text-white transition-colors disabled:cursor-not-allowed">${esc(t("تأكيد الموعد"))}</button>
        </div>
      </div>
    </div>

    <!-- Account modals (Ahmed, 2026-08-04): add/activate a voucher, redeem
         points. All demo — activating a voucher or redeeming points lands the
         value in the wallet (initVouchers / initPointsRedeem). -->
    <div data-sheet="voucherAdd" class="bottom-sheet bottom-sheet--modal" role="dialog" aria-modal="true" aria-labelledby="voucherAdd-sheet-title">
      <div class="xl:hidden bg-neutral-200 mx-auto mb-4 rounded-full w-10 h-1"></div>
      <div class="flex justify-between items-center mb-4">
        <h2 id="voucherAdd-sheet-title" class="font-bold text-[#062A1C] text-lg">${esc(t("أضف كود قسيمة"))}</h2>
        <button type="button" data-close class="place-items-center grid hover:bg-interaction-base rounded-full w-9 h-9 -me-1.5 text-[#062A1C]" aria-label="إغلاق"><span class="w-5 h-5">${ICON.close}</span></button>
      </div>
      <form data-voucher-add-form class="flex flex-col gap-3">
        <label class="block">
          <span class="label">${esc(t("الكود"))}</span>
          <input type="text" name="code" required placeholder="مثال: ABUAUF150" dir="ltr"
                 class="mt-1 px-3 border border-neutral-divider focus:border-cta rounded-lg outline-none w-full h-12 text-[#062A1C] text-sm text-start transition-colors latin" />
        </label>
        <p class="text-neutral-secondary text-xs">${esc(t("الكود صالح للاستخدام مرة واحدة فقط."))}</p>
        <button type="submit" class="btn-std bg-cta hover:bg-cta-hover mt-1 rounded-full font-semibold text-white transition-colors">${esc(t("أضف القسيمة"))}</button>
      </form>
    </div>

    <div data-sheet="voucherActivate" class="bottom-sheet bottom-sheet--modal" role="dialog" aria-modal="true" aria-labelledby="voucherActivate-sheet-title">
      <div class="xl:hidden bg-neutral-200 mx-auto mb-4 rounded-full w-10 h-1"></div>
      <div class="flex justify-between items-center mb-4">
        <h2 id="voucherActivate-sheet-title" class="font-bold text-[#062A1C] text-lg">${esc(t("تفعيل القسيمة"))}</h2>
        <button type="button" data-close class="place-items-center grid hover:bg-interaction-base rounded-full w-9 h-9 -me-1.5 text-[#062A1C]" aria-label="إغلاق"><span class="w-5 h-5">${ICON.close}</span></button>
      </div>
      <div class="flex flex-col items-center gap-3 text-center">
        <img src="images/abuauf/icons/custom/discount.svg" alt="" class="w-16 h-16 object-contain" />
        <p class="text-[#062A1C] text-sm leading-6">${esc(t("سيتم إضافة"))} <span class="font-bold text-cta latin" data-voucher-activate-value></span> ${esc(t("إلى رصيد محفظتك"))}</p>
        <button type="button" data-voucher-activate-confirm class="btn-std bg-cta hover:bg-cta-hover mt-1 rounded-full w-full font-semibold text-white transition-colors">${esc(t("تفعيل القسيمة"))}</button>
      </div>
    </div>

    <div data-sheet="pointsRedeem" class="bottom-sheet bottom-sheet--modal" role="dialog" aria-modal="true" aria-labelledby="pointsRedeem-sheet-title">
      <div class="xl:hidden bg-neutral-200 mx-auto mb-4 rounded-full w-10 h-1"></div>
      <div class="flex justify-between items-start mb-4">
        <div class="flex flex-col">
          <h2 id="pointsRedeem-sheet-title" class="font-bold text-[#062A1C] text-lg">${esc(t("استبدال النقاط"))}</h2>
          <span class="text-neutral-secondary text-xs">${esc(t("حوّل نقاطك إلى رصيد في محفظتك"))}</span>
        </div>
        <button type="button" data-close class="place-items-center grid hover:bg-interaction-base rounded-full w-9 h-9 -me-1.5 text-[#062A1C]" aria-label="إغلاق"><span class="w-5 h-5">${ICON.close}</span></button>
      </div>
      <div class="flex flex-col gap-4">
        <div class="flex items-center gap-2 bg-interaction-base px-3 py-2 rounded-xl">
          <img src="images/abuauf/icons/custom/points-small.svg" alt="" class="w-6 h-6" />
          <span class="text-[#062A1C] text-sm"><span class="font-bold latin" data-redeem-available>0</span> ${esc(t("نقطة متاحة"))}</span>
        </div>
        <div class="flex items-end gap-2">
          <label class="flex flex-col flex-1 gap-1">
            <span class="font-medium text-neutral-secondary text-xs">${esc(t("عدد النقاط"))}</span>
            <input type="number" inputmode="numeric" data-redeem-input min="0" step="10"
                   class="bg-white px-3 border-2 border-neutral-divider focus:border-cta rounded-xl outline-none w-full h-11 text-[#062A1C] text-base transition-colors latin" />
          </label>
          <button type="button" data-redeem-all class="bg-interaction-base hover:bg-interaction-tertiary-hover px-4 border border-neutral-divider rounded-xl h-11 font-semibold text-cta text-xs whitespace-nowrap transition-colors">${esc(t("كل النقاط"))}</button>
        </div>
        <p class="text-neutral-secondary text-sm">${esc(t("القيمة"))}: <span class="font-bold text-cta latin" data-redeem-egp>EGP 0</span></p>
        <p data-redeem-msg hidden class="font-semibold text-accent-error text-xs"></p>
        <div class="pt-1">
          <button type="button" data-redeem-confirm class="btn-std bg-cta hover:bg-cta-hover px-6 rounded-full w-full font-semibold text-white transition-colors">${esc(t("تأكيد الاستبدال"))}</button>
        </div>
      </div>
    </div>

    <!-- Write a review. A bottom sheet on phones and a centred dialog from xl,
         the same shape every other short form on this site uses.

         The rating is five BUTTONS in a radiogroup rather than five radio
         inputs: the paint has to run from the first star up to the chosen one,
         which no :checked sibling selector can express. aria-checked is the
         state — styles.css paints off that selector alone, so the accessible
         state and the painted one cannot drift (the same contract the
         favourites heart uses). -->
    <div data-sheet="reviewWrite" class="bottom-sheet bottom-sheet--modal" role="dialog" aria-modal="true" aria-labelledby="reviewWrite-sheet-title">
      <div class="xl:hidden bg-neutral-200 mx-auto mb-4 rounded-full w-10 h-1"></div>
      <div data-review-compose>
      <div class="flex justify-between items-center mb-4">
        <h2 id="reviewWrite-sheet-title" class="font-bold text-[#062A1C] text-lg">${esc(t("اكتب تقييمك"))}</h2>
        <button type="button" data-close class="place-items-center grid hover:bg-interaction-base rounded-full w-9 h-9 -me-1.5 text-[#062A1C]" aria-label="إغلاق"><span class="w-5 h-5">${ICON.close}</span></button>
      </div>
      <form data-review-form class="flex flex-col gap-4">
        <!-- Which ORDER is being rated. Shown only when the sheet is opened
             from a delivered order; on a product page the product is the page.
             Filled at runtime, hence i18n-skip on the photos and number. -->
        <div data-review-subject hidden class="flex items-center gap-3 bg-interaction-base p-3 rounded-xl">
          <div data-review-subject-imgs data-i18n-skip class="flex -space-x-3 rtl:space-x-reverse shrink-0"></div>
          <div class="flex flex-col min-w-0">
            <span data-review-subject-no data-i18n-skip class="font-semibold text-[#062A1C] text-sm"></span>
            <span data-review-subject-date class="text-neutral-secondary text-xs"></span>
          </div>
        </div>
        <div class="flex flex-col gap-2">
          <span class="font-medium text-neutral-secondary text-sm">${esc(t("تقييمك"))}</span>
          <div class="flex items-center gap-1 -ms-2" role="radiogroup" aria-label="${esc(t("تقييمك"))}" data-review-stars>
            ${[1, 2, 3, 4, 5]
              .map(
                (n) =>
                  `<button type="button" class="star-input" role="radio" aria-checked="false" data-review-star="${n}" aria-label="${n} ${esc(t("من 5"))}"><span>${ICON.star}</span></button>`,
              )
              .join("")}
          </div>
        </div>
        <label class="flex flex-col gap-2">
          <span data-review-text-label class="font-medium text-neutral-secondary text-sm">${esc(t("رأيك في المنتج"))}</span>
          <textarea data-review-text rows="4" maxlength="600"
                    placeholder="${esc(t("احكيلنا إيه اللي عجبك في المنتج…"))}"
                    class="bg-white p-3 border border-neutral-divider focus:border-cta rounded-xl outline-none w-full text-[#062A1C] text-sm leading-7 transition-colors resize-none"></textarea>
        </label>
        <p data-review-msg hidden class="font-semibold text-accent-error text-xs"></p>
        <button type="submit" data-review-submit class="btn-std bg-cta hover:bg-cta-hover rounded-full w-full font-semibold text-white transition-colors">${esc(t("إرسال التقييم"))}</button>
      </form>
      </div>
      <!-- Sent. The review is NOT added to the list on the page: a real
           review goes to moderation first, so the honest confirmation is
           "received", not "published". Swapped in place of the form, inside
           the same sheet, so there is no second overlay to stack. -->
      <div data-review-done hidden class="flex flex-col items-center gap-3 pt-2 text-center" role="status">
        <span class="place-items-center grid bg-interaction-base rounded-full w-16 h-16 text-cta"><span class="w-8 h-8">${ICON.check}</span></span>
        <h2 class="font-bold text-[#062A1C] text-lg">${esc(t("شكراً لتقييمك!"))}</h2>
        <p class="text-neutral-secondary text-sm leading-6">${esc(t("استلمنا تقييمك وسيظهر بعد مراجعته."))}</p>
        <button type="button" data-close class="btn-std bg-cta hover:bg-cta-hover mt-2 rounded-full w-full font-semibold text-white transition-colors">${esc(t("تم"))}</button>
      </div>
    </div>

    <div id="toast-container"></div>`;
  }

  /* ---------------------------------------------------------------
     Overlay open/close plumbing
     --------------------------------------------------------------- */
  const openMap = {
    storepicker: '[data-modal="storepicker"]',
    schedule: '[data-modal="schedule"]',
    cart: '[data-drawer="cart"]',
    order: '[data-drawer="order"]',
    menu: '[data-drawer="menu"]',
    more: '[data-drawer="more"]',
    search: '[data-modal="search"]',
    video: '[data-modal="video"]',
    locale: '[data-sheet="locale"]',
    address: '[data-sheet="address"]',
    location: '[data-sheet="location"]',
    accountMenu: '[data-sheet="account-menu"]',
    voucherAdd: '[data-sheet="voucherAdd"]',
    voucherActivate: '[data-sheet="voucherActivate"]',
    pointsRedeem: '[data-sheet="pointsRedeem"]',
    reviewWrite: '[data-sheet="reviewWrite"]',
    orderCancel: '[data-sheet="orderCancel"]',
  };
  let openEl = null;

  /* The cart and the two tab panels behave like screens on a phone, so they
     carry three things the small pickers do not:

     - BACK closes them. Opening pushes one history entry; Back pops it and the
       popstate listener closes; any other way of closing takes the entry back
       out. That last step waits a tick, so close-then-open (one tab straight
       to another) keeps the entry instead of popping the panel that just
       opened.
     - The page behind is `inert`, so Tab and a screen reader stay inside. The
       bottom nav stays live under a panel — it is how you switch — and goes
       inert under the cart, which covers it.
     - Focus goes to the panel's own close button and returns to the opener. */
  const PHONE = window.matchMedia("(max-width: 767.98px)");
  const PAGE_PARTS = "#site-header, #main, #site-footer";
  let backEntry = false;
  let backTimer = 0;
  let returnFocus = null;

  function holdPage(key, el, opener) {
    const panel = el.classList.contains("nav-panel");
    if (key !== "cart" && !panel) return;
    document.documentElement.classList.toggle("tab-open", panel);
    paintTabs(panel ? key : "");
    document.querySelectorAll(PAGE_PARTS).forEach((n) => (n.inert = true));
    const nav = document.querySelector("[data-bottom-nav]");
    if (nav) nav.inert = !panel;
    if (!returnFocus) returnFocus = opener || document.activeElement;
    if (key === "cart") syncUpsell(true);
    const close = [...el.querySelectorAll("[data-close]")].find((b) => b.offsetParent);
    // A tab keeps its own focus: the panel opens beside it, not over it.
    if (close && !panel) setTimeout(() => close.focus({ preventScroll: true }), 60);
    clearTimeout(backTimer);
    if (PHONE.matches && !backEntry) {
      try {
        history.pushState({ abuaufSheet: true }, "");
        backEntry = true;
      } catch (e) {
        /* file:// in some browsers — Back then leaves the page, as before */
      }
    }
  }

  function releasePage() {
    document.documentElement.classList.remove("tab-open");
    paintTabs("");
    document.querySelectorAll(PAGE_PARTS + ", [data-bottom-nav]").forEach((n) => (n.inert = false));
    if (returnFocus && returnFocus.isConnected && returnFocus.focus) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
    if (backEntry) {
      clearTimeout(backTimer);
      backTimer = setTimeout(() => {
        if (!backEntry || openEl) return;
        backEntry = false;
        history.back();
      }, 0);
    }
  }

  window.addEventListener("popstate", () => {
    if (!backEntry) return;
    backEntry = false;
    if (openEl) closeOverlay();
  });

  function openOverlay(key, opener) {
    const sel = openMap[key];
    if (!sel) return;
    const el = document.querySelector(sel);
    const backdrop = document.querySelector("[data-backdrop]");
    if (!el) return;
    // One panel at a time: a tab pressed over an open panel replaces it.
    if (openEl && openEl !== el && openEl.classList.contains("nav-panel")) openEl.classList.remove("is-open");
    openEl = el;
    el.classList.remove("is-anchored");
    el.classList.add("is-open");
    const panel = el.classList.contains("nav-panel");
    if (backdrop) backdrop.classList.toggle("is-open", !panel);
    document.body.classList.add("no-scroll");
    holdPage(key, el, opener);
    const player = el.querySelector("[data-video-player]");
    const src = opener && opener.getAttribute("data-video-src");
    if (player && src) {
      if (player.getAttribute("src") !== src) player.setAttribute("src", src);
      player.currentTime = 0;
      player.muted = false;
      const playing = player.play();
      if (playing) playing.catch(() => {});
      setTimeout(() => player.focus(), 80);
    }
    const input = el.querySelector("[data-search-input]");
    if (input) {
      // Warm the catalogue while the shopper is still reaching for the
      // keyboard, so the first keystroke renders instead of waiting on I/O.
      loadCatalog();
      setTimeout(() => input.focus(), 80);
    }
  }

  function closeOverlay() {
    document
      .querySelectorAll(".side-drawer.is-open, .nav-panel.is-open, .modal-shell.is-open, .bottom-sheet.is-open")
      .forEach((el) => el.classList.remove("is-open"));
    document.querySelectorAll("[data-video-player]").forEach((v) => v.pause());
    // The header field's dropdown is the search panel in another mode; a
    // close from anywhere must not leave that mode on for the next open.
    document.querySelectorAll(".modal-shell.is-anchored").forEach((el) =>
      setTimeout(() => {
        if (!el.classList.contains("is-open")) el.classList.remove("is-anchored");
      }, 200),
    );
    const backdrop = document.querySelector("[data-backdrop]");
    if (backdrop) backdrop.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
    openEl = null;
    releasePage();
  }

  /* Drag the cart sheet down by its header to close it. Phones only — from md
     the cart is a side drawer and the header is just a header. Past a quarter
     of the sheet, or a quick flick, closes; anything less springs back. */
  function initSheetDrag() {
    let sheet = null;
    let startY = 0;
    let startT = 0;
    let dy = 0;
    document.addEventListener("pointerdown", (e) => {
      const grab = PHONE.matches && e.target.closest("[data-sheet-grab]");
      if (!grab || e.target.closest("a, button")) return;
      sheet = grab.closest(".side-drawer");
      startY = e.clientY;
      startT = e.timeStamp;
      dy = 0;
      sheet.style.transition = "none";
    });
    document.addEventListener("pointermove", (e) => {
      if (!sheet) return;
      dy = Math.max(0, e.clientY - startY);
      sheet.style.transform = "translateY(" + dy + "px)";
    });
    const end = (e) => {
      if (!sheet) return;
      const el = sheet;
      sheet = null;
      el.style.transition = "";
      el.style.transform = "";
      const speed = dy / Math.max(1, e.timeStamp - startT);
      if (dy > el.offsetHeight / 4 || (dy > 40 && speed > 0.6)) closeOverlay();
    };
    document.addEventListener("pointerup", end);
    document.addEventListener("pointercancel", end);
  }

  /* The keyboard and a bar fixed to the bottom edge want the same space, so
     while a field is being typed into the bars step aside (styles.css,
     html.kb-open). Buttons, checkboxes and radios raise no keyboard. */
  function initKeyboardState() {
    const typing = (el) =>
      el instanceof Element &&
      el.matches('textarea, input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="range"])');
    const root = document.documentElement;
    document.addEventListener("focusin", (e) => root.classList.toggle("kb-open", typing(e.target)));
    document.addEventListener("focusout", () => root.classList.remove("kb-open"));
  }

  /* ---------------------------------------------------------------
     Site search

     The magnifier was in the masthead of all 130 pages and did nothing:
     the modal took focus and had no handler, no results and no empty
     state, so every query was a dead end.

     This is the one place scripts.js reads catalog.json at runtime.
     Everywhere else the catalogue is baked in at build time on purpose,
     but search cannot be — it has to reach products that are not on the
     current page. Fetched once, lazily, on first open, and cached; a
     failed fetch degrades to a message rather than a spinner that never
     resolves.
     --------------------------------------------------------------- */
  let catalogPromise = null;
  // Whether the fetch has SETTLED, either way. The skeleton is shown on the
  // first query only, and a failed fetch must not keep showing it for ever.
  let catalogReady = false;

  function loadCatalog() {
    if (!catalogPromise) {
      catalogPromise = fetch("data/catalog.json")
        .then((r) => {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then((d) => {
          catalogReady = true;
          return d.products || [];
        })
        .catch(() => {
          catalogReady = true;
          return null;
        });
    }
    return catalogPromise;
  }

  /*
   * Arabic needs folding before it can be matched the way a shopper types.
   * The catalogue writes قهوة with a ة and shoppers type ه; ى and ي, أ إ آ
   * and ا are used interchangeably; and the tashkeel that appears in a few
   * product names is never typed at all. Without this, searching "قهوه"
   * returns nothing while "قهوة" returns twelve products, which reads as a
   * broken search rather than a spelling difference.
   *
   * foldMap folds CHARACTER BY CHARACTER and keeps an index back into the
   * original string, because the highlighter has to know which run of the
   * original name a match landed on. A chain of .replace() calls cannot
   * answer that: stripping tashkeel and collapsing whitespace both shorten
   * the string, so folded offset N is not original offset N. fold() is
   * defined in terms of foldMap so the matcher and the highlighter cannot
   * drift apart — they are by construction reading the same fold.
   */
  const TASHKEEL = /[ً-ْـ]/;

  function foldMap(s) {
    const src = String(s == null ? "" : s);
    let out = "";
    const map = [];
    // Starts true so leading whitespace is dropped, which is the trim() the
    // old chain ended with.
    let lastSpace = true;
    for (let i = 0; i < src.length; i++) {
      let ch = src.charAt(i).toLowerCase();
      if (TASHKEEL.test(ch)) continue;
      if (/\s/.test(ch)) {
        if (lastSpace) continue;
        out += " ";
        map.push(i);
        lastSpace = true;
        continue;
      }
      lastSpace = false;
      if (ch === "أ" || ch === "إ" || ch === "آ" || ch === "ٱ") ch = "ا";
      else if (ch === "ى") ch = "ي";
      else if (ch === "ة") ch = "ه";
      else if (ch === "ؤ" || ch === "ئ") ch = "ء";
      out += ch;
      map.push(i);
    }
    while (out.length && out.charAt(out.length - 1) === " ") {
      out = out.slice(0, -1);
      map.pop();
    }
    return { folded: out, map: map };
  }

  function fold(s) {
    return foldMap(s).folded;
  }

  function searchTerms(q) {
    const needle = fold(q);
    return needle ? needle.split(" ").filter(Boolean) : [];
  }

  /*
   * Bold the run the shopper actually typed. fold() already knows exactly
   * which characters matched and the old row threw that away, printing the
   * plain name — which matters most in the case the fold exists for: typing
   * قهوه and being handed a row reading قهوة looks like a WRONG result
   * unless the page shows why it matched.
   *
   * Every segment is escaped on its own, so the only markup this can emit is
   * the <mark> pair it inserts itself.
   */
  function highlight(name, terms) {
    const text = String(name == null ? "" : name);
    const fm = foldMap(text);
    if (!fm.folded || !terms || !terms.length) return esc(text);
    const spans = [];
    terms.forEach((term) => {
      if (!term) return;
      let from = 0;
      for (;;) {
        const at = fm.folded.indexOf(term, from);
        if (at < 0) break;
        const s0 = fm.map[at];
        const s1 = fm.map[at + term.length - 1];
        if (s0 != null && s1 != null) spans.push([s0, s1 + 1]);
        from = at + term.length;
      }
    });
    if (!spans.length) return esc(text);
    spans.sort((a, b) => a[0] - b[0]);
    // Two terms can overlap on one run ("قهوة قهو"); painting both would
    // nest <mark> inside <mark>.
    const merged = [];
    spans.forEach((sp) => {
      const last = merged[merged.length - 1];
      if (last && sp[0] <= last[1]) last[1] = Math.max(last[1], sp[1]);
      else merged.push([sp[0], sp[1]]);
    });
    let html = "";
    let cursor = 0;
    merged.forEach((m) => {
      html += esc(text.slice(cursor, m[0]));
      html += "<mark>" + esc(text.slice(m[0], m[1])) + "</mark>";
      cursor = m[1];
    });
    return html + esc(text.slice(cursor));
  }

  function searchProducts(products, q) {
    const terms = searchTerms(q);
    if (!terms.length) return [];
    const scored = [];
    products.forEach((p) => {
      const ar = fold(p.nameAr);
      const en = fold(p.name);
      // Every term must appear somewhere, so "قهوه تركي" narrows rather
      // than widening the way an OR match would.
      if (!terms.every((t2) => ar.includes(t2) || en.includes(t2))) return;
      // A prefix match is what the shopper is most likely reaching for, so
      // it outranks a match buried mid-name; popularityRank breaks ties
      // with the client's real sales order rather than catalogue order.
      const starts = ar.startsWith(terms[0]) || en.startsWith(terms[0]);
      scored.push({
        p: p,
        score: (starts ? 0 : 1000) + (Number(p.popularityRank) || 999),
      });
    });
    scored.sort((a, b) => a.score - b.score);
    // No slice. The old cap was 24, which with no search results page in the
    // site meant matches 25+ were simply unreachable — and the count printed
    // above the list was the capped one, so it under-reported. The catalogue
    // is 99 products: the list scrolls, and the scope chips narrow it.
    return scored.map((x) => x.p);
  }

  /*
   * A row is an <a> either way; `optId` is what makes it an option of the
   * listbox. The best-seller rows in the empty state are NOT in the listbox,
   * so they are rendered without the option role — role="option" outside a
   * listbox is invalid and would be announced as a stray control.
   */
  function searchResultHTML(p, terms, optId) {
    const name = currentLang() === "en" ? p.name || p.nameAr : p.nameAr || p.name;
    const img = (p.images && p.images[0]) || p.image || "";
    const cat = p.categoryAr || p.category || "";
    const opt = optId
      ? ' role="option" id="' + esc(optId) + '" aria-selected="false"'
      : "";
    return `
      <a href="product-${esc(String(p.id))}.html"${opt}
         class="relative flex items-center gap-3 hover:bg-interaction-base px-5 py-3 border-neutral-divider border-b last:border-b-0 transition-colors search-opt">
        <img src="${esc(img)}" alt="" loading="lazy"
             class="bg-interaction-base shrink-0 p-1 rounded-lg w-12 h-12 object-contain" />
        <span class="flex-1 min-w-0">
          <span class="block font-semibold text-[#062A1C] text-sm line-clamp-2 search-opt__name">${highlight(
            name,
            terms,
          )}</span>
          ${cat ? `<span class="block mt-0.5 text-neutral-secondary text-xs">${esc(cat)}</span>` : ""}
        </span>
        <span class="bg-accent-yellow shrink-0 px-2 py-0.5 rounded font-bold text-[#062A1C] text-xs latin">EGP ${esc(
          String(p.price),
        )}</span>
      </a>`;
  }

  /* ---------------------------------------------------------------
     Recent searches

     NOT `abuauf:recent` — that key is already the recently-VIEWED product
     store further down this file, and reusing it would have two unrelated
     shapes writing the same array. This is `abuauf:searches`: the shopper's
     own query strings, most recent first, deduped on the FOLDED form so
     قهوه and قهوة do not both earn a slot.

     Written on activation (a row clicked, or Enter on the active row), not
     on every keystroke — a term the shopper abandoned mid-word is not a
     search they made.
     --------------------------------------------------------------- */
  const SEARCH_RECENT_KEY = "abuauf:searches";
  const SEARCH_RECENT_MAX = 6;
  const SEARCH_SEEDS = ["قهوة", "مكسرات", "تمر", "معمول", "بروتين"];

  /*
   * Seeded on a first-ever visit only, exactly like CART_SEED and FAVS_SEED
   * and for the same reason: Ahmed asked (2026-09-17) for the idle panel to
   * show previous searches before anything is typed, and a fresh browser has
   * none, so the whole block was invisible until you had used the search once.
   * Once the shopper searches anything, this is never consulted again.
   *
   * This is INVENTED data — nobody made these searches, and there is no search
   * analytics behind the site. It is demo state for the developers, flagged in
   * DESIGN-NOTES §1, and it is deliberately filed under "عمليات بحث سابقة"
   * rather than "الأكثر بحثاً": the second would be a claim about what
   * customers actually search for, which we cannot make. Same line the seed
   * CHIPS already walk.
   *
   * Every term is counted off the real catalogue and returns between 2 and 10
   * products (قهوة سريعة التحضير 2, كاجو 2, شيكولاتة 10, عين جمل 2, فستق 2,
   * بسكويت 4). That check is the point: the original suggestion chips were
   * phrases like "قهوة تركي" that matched nothing, so every one was a
   * guaranteed dead end. None of these duplicates a suggestion chip either,
   * so the two rows never show the same word twice.
   */
  const SEARCH_RECENT_SEED = [
    "قهوة سريعة التحضير",
    "كاجو",
    "شيكولاتة",
    "عين جمل",
    "فستق",
    "بسكويت",
  ];

  function recentSearches() {
    try {
      const raw = localStorage.getItem(SEARCH_RECENT_KEY);
      // No key at all = a first-ever visit, so seed. An empty array is a
      // shopper who pressed مسح on purpose — leave that alone.
      const list = raw === null ? SEARCH_RECENT_SEED.slice() : JSON.parse(raw);
      return Array.isArray(list) ? list.filter((x) => typeof x === "string") : [];
    } catch (e) {
      return [];
    }
  }

  function recentSearchAdd(q) {
    const term = String(q == null ? "" : q).trim();
    const key = fold(term);
    if (!key) return;
    const next = [term]
      .concat(recentSearches().filter((x) => fold(x) !== key))
      .slice(0, SEARCH_RECENT_MAX);
    try {
      localStorage.setItem(SEARCH_RECENT_KEY, JSON.stringify(next));
    } catch (e) {
      /* private mode — the list simply does not persist */
    }
  }

  function recentSearchClear() {
    try {
      // Writes an EMPTY ARRAY, never removeItem. Removing the key is
      // indistinguishable from a first-ever visit, so the seed above would
      // come straight back and مسح would look broken — the button that is
      // supposed to empty the list would refill it.
      localStorage.setItem(SEARCH_RECENT_KEY, "[]");
    } catch (e) {
      /* private mode — the list is empty for this page view either way */
    }
  }

  function initSearch() {
    const modal = document.querySelector('[data-modal="search"]');
    if (!modal) return;
    const input = modal.querySelector("[data-search-input]");
    const results = modal.querySelector("[data-search-results]");
    const status = modal.querySelector("[data-search-status]");
    const idle = modal.querySelector("[data-search-idle]");
    const scopes = modal.querySelector("[data-search-scopes]");
    const skeleton = modal.querySelector("[data-search-skeleton]");
    const empty = modal.querySelector("[data-search-empty]");
    if (!input || !results || !status || !idle) return;

    let timer = null;
    let token = 0;
    let hits = [];
    let terms = [];
    let scope = "all";
    let active = -1;
    let idleToken = 0;

    function options() {
      return results.querySelectorAll('[role="option"]');
    }

    /*
     * The active row is a SELECTED state, so it is not painted the way the
     * hover is (rule 8): hover is a wash, active is the wash plus an ink
     * marker bar on the inline-start edge, so a row the pointer merely
     * passed over never looks like the row Enter will open.
     */
    function setActive(i) {
      const rows = options();
      if (!rows.length || i < 0) {
        active = -1;
        rows.forEach((r) => {
          r.setAttribute("aria-selected", "false");
          r.classList.remove("is-active");
        });
        input.removeAttribute("aria-activedescendant");
        return;
      }
      active = ((i % rows.length) + rows.length) % rows.length;
      rows.forEach((r, n) => {
        const on = n === active;
        r.setAttribute("aria-selected", on ? "true" : "false");
        r.classList.toggle("is-active", on);
        if (on) {
          input.setAttribute("aria-activedescendant", r.id);
          if (r.scrollIntoView) r.scrollIntoView({ block: "nearest" });
        }
      });
    }

    function renderIdle() {
      const recent = recentSearches();
      const seedChip = (s) =>
        `<button type="button" data-search-seed="${esc(s)}" class="bg-interaction-base hover:bg-cta px-3 py-2 rounded-full min-h-11 text-[#062A1C] hover:text-white text-sm transition-colors">${esc(s)}</button>`;
      const recentChip = (s) =>
        `<button type="button" data-search-seed="${esc(s)}" data-i18n-skip class="flex items-center gap-1.5 hover:bg-interaction-base px-3 py-2 border border-neutral-divider rounded-full min-h-11 text-[#062A1C] text-sm transition-colors"><span class="w-4 h-4 text-neutral-secondary shrink-0" aria-hidden="true">${ICON.clock}</span>${esc(s)}</button>`;
      const recentBlock = recent.length
        ? `<div class="mb-5">
             <div class="flex justify-between items-center gap-3 mb-3">
               <p class="text-neutral-secondary text-xs">${esc(t("عمليات بحث سابقة"))}</p>
               <button type="button" data-search-recent-clear class="hover:bg-interaction-base px-2 py-1 rounded-full min-h-8 font-medium text-[#062A1C] text-xs transition-colors">${esc(t("مسح"))}</button>
             </div>
             <div class="flex flex-wrap gap-2">${recent.map(recentChip).join("")}</div>
           </div>`
        : "";
      idle.innerHTML =
        recentBlock +
        `<p class="mb-3 text-neutral-secondary text-xs">${esc(t("اقتراحات البحث"))}</p>
         <div class="flex flex-wrap gap-2 mb-5">${SEARCH_SEEDS.map(seedChip).join("")}</div>
         <div class="-mx-5" data-search-recs></div>`;

      /*
       * The recommendation rows are filled ASYNCHRONOUSLY, after the chips are
       * already on screen. They need catalog.json, and the idle panel must not
       * wait on a fetch to paint anything — openOverlay() warms the catalogue
       * while the shopper is still reaching for the keyboard, so in practice
       * this lands immediately, and if the fetch fails the panel is the chips
       * alone rather than a spinner or an empty box. It is also why this is
       * the one part of the idle state that does not work from file://, the
       * same caveat the search itself carries.
       */
      const mine = ++idleToken;
      loadCatalog().then((products) => {
        // The shopper may have typed, closed, or re-opened the panel while the
        // fetch was in flight; any of those makes this paint stale.
        if (mine !== idleToken || idle.hidden || !products) return;
        const host = idle.querySelector("[data-search-recs]");
        if (host) host.innerHTML = bestSellersHTML(products, 4);
      });
    }

    function showIdle() {
      renderIdle();
      idle.hidden = false;
      results.hidden = true;
      results.innerHTML = "";
      status.hidden = true;
      if (scopes) {
        scopes.hidden = true;
        scopes.innerHTML = "";
      }
      if (empty) {
        empty.hidden = true;
        empty.innerHTML = "";
      }
      if (skeleton) skeleton.hidden = true;
      hits = [];
      terms = [];
      scope = "all";
      setActive(-1);
      input.setAttribute("aria-expanded", "false");
    }

    /* Counts come off the rendered hit set, never off catalog.json's own
       per-category totals — those count the client's whole 653-product
       store, so a chip would promise more than this search can show. */
    function scopeChipsHTML() {
      const groups = [];
      const index = {};
      hits.forEach((p) => {
        const slug = p.categorySlug;
        const label = p.categoryAr || p.category;
        if (!slug || !label) return;
        if (!index[slug]) {
          index[slug] = { slug: slug, label: label, n: 0 };
          groups.push(index[slug]);
        }
        index[slug].n++;
      });
      if (groups.length < 2) return "";
      groups.sort((a, b) => b.n - a.n);
      const chip = (value, label, n, on) =>
        `<button type="button" data-search-scope="${esc(value)}" aria-pressed="${on ? "true" : "false"}"
           class="flex items-center gap-1.5 bg-interaction-base shrink-0 px-3.5 py-2 rounded-full min-h-11 text-[#062A1C] text-xs whitespace-nowrap transition-colors search-scope">${esc(
             label,
           )} <span class="latin" dir="ltr">(${n})</span></button>`;
      return (
        chip("all", t("الكل"), hits.length, scope === "all") +
        groups.map((g) => chip(g.slug, g.label, g.n, scope === g.slug)).join("")
      );
    }

    /*
     * The best-seller block, shared by the idle panel and the no-results state
     * rather than written twice — Ahmed asked (2026-09-17) for the idle panel
     * to open on the same recommendation the empty state already showed, so
     * there is now one renderer and the two can never drift apart.
     *
     * REAL data: `popularityRank` is the product's actual position in the
     * client's 653-product store, fetched and never authored. Rank 1 first.
     * A product without a rank is not a best seller and is left out rather
     * than padded in, so if the client's sales change, this list changes.
     */
    function bestSellersHTML(products, n) {
      const best = products
        .filter((p) => Number(p.popularityRank))
        .sort((a, b) => Number(a.popularityRank) - Number(b.popularityRank))
        .slice(0, n);
      if (!best.length) return "";
      /*
       * Returns the INNER content only. The caller supplies the `-mx-5` box
       * that cancels the pane's px-5 so the rows go full bleed, and that box
       * has to be a DIRECT child of the pane — the pane is overflow-y-auto,
       * which computes overflow-x to auto and absorbs the 20px. Put a plain
       * wrapper in between and that wrapper gets a real 20px horizontal
       * scroll instead; measured, and the same defect the clear-recents
       * button's -me-2 had. Hence the heading carries its own px-5 rather
       * than inheriting the pane's.
       */
      return (
        `<p class="px-5 mb-1 font-bold text-[#062A1C] text-sm">${esc(t("الأكثر مبيعاً"))}</p>` +
        best.map((pr) => searchResultHTML(pr, [], null)).join("")
      );
    }

    function renderEmpty(products, q) {
      if (!empty) return;
      const best = bestSellersHTML(products, 4);
      const cats = [];
      const seen = {};
      products.forEach((p) => {
        const slug = p.categorySlug;
        const label = p.categoryAr || p.category;
        if (!slug || !label || seen[slug]) return;
        seen[slug] = true;
        cats.push({ slug: slug, label: label });
      });
      /*
       * The "nothing found" answer leads, centred on a tinted plate with an
       * icon, so it reads as the outcome of the search and not as a caption
       * over the best sellers. A divider then hands over to the recovery
       * content. The query is the shopper's own text, so it carries
       * data-i18n-skip (see the note on that attribute).
       */
      empty.innerHTML =
        `<div class="flex flex-col items-center gap-2 bg-cta-light mt-2 px-5 py-7 rounded-2xl text-center">
           <span class="place-items-center grid bg-white shadow-sm mb-2 rounded-full size-16 text-cta" aria-hidden="true">
             <span class="block size-7">${ICON.search}</span>
           </span>
           <p class="max-w-full font-bold text-[#062A1C] text-lg break-words">${esc(
             t("لا توجد نتائج لـ"),
           )} <mark class="bg-beige px-1.5 rounded text-[#062A1C]" data-i18n-skip>${esc(
             String(q).trim(),
           )}</mark></p>
           <p class="text-neutral-secondary text-sm">${esc(
             t("جرب اسم منتج أو فئة، أو ابدأ من الأكثر مبيعاً."),
           )}</p>
         </div>
         <hr class="my-6 border-neutral-200">` +
        (best ? `<div class="-mx-5 mb-5">${best}</div>` : "") +
        (cats.length
          ? `<p class="mb-3 font-bold text-[#062A1C] text-sm">${esc(t("تصفح الفئات"))}</p>
             <div class="flex flex-wrap gap-2">${cats
               .slice(0, 8)
               .map(
                 (c) =>
                   `<a href="${esc(
                     pageHref("/shop/" + c.slug),
                   )}" class="flex items-center bg-interaction-base hover:bg-cta px-3 py-2 rounded-full min-h-11 text-[#062A1C] hover:text-white text-sm transition-colors">${esc(
                     c.label,
                   )}</a>`,
               )
               .join("")}</div>`
          : "");
      empty.hidden = false;
    }

    function paint(q) {
      status.hidden = false;
      status.classList.remove("sr-only");
      if (skeleton) skeleton.hidden = true;
      if (!hits.length) {
        results.hidden = true;
        results.innerHTML = "";
        if (scopes) {
          scopes.hidden = true;
          scopes.innerHTML = "";
        }
        // The visible answer is the empty-state plate; the status line stays
        // as the live region a screen reader hears, but painted only once.
        status.classList.add("sr-only");
        status.textContent = t("لا توجد نتائج لـ") + ' "' + String(q).trim() + '"';
        input.setAttribute("aria-expanded", "false");
        setActive(-1);
        return;
      }
      if (empty) {
        empty.hidden = true;
        empty.innerHTML = "";
      }
      if (scopes) {
        const chips = scopeChipsHTML();
        scopes.innerHTML = chips;
        scopes.hidden = !chips;
      }
      const shown =
        scope === "all" ? hits : hits.filter((p) => p.categorySlug === scope);
      const label = shown.length && shown[0] ? shown[0].categoryAr || shown[0].category : "";
      status.textContent =
        shown.length +
        " " +
        t("نتيجة") +
        (scope === "all" || !label ? "" : " " + t("في") + " " + label);
      results.innerHTML = shown
        .map((p, i) => searchResultHTML(p, terms, "search-opt-" + i))
        .join("");
      results.hidden = false;
      results.scrollTop = 0;
      input.setAttribute("aria-expanded", "true");
      setActive(-1);
    }

    function render(q) {
      const mine = ++token;
      terms = searchTerms(q);
      if (!terms.length) {
        showIdle();
        return;
      }
      idle.hidden = true;
      scope = "all";
      // Only the first query can be waiting on the fetch; after that the
      // catalogue is cached and painting is synchronous, so a skeleton would
      // be a flash of nothing.
      if (!catalogReady && skeleton) {
        skeleton.hidden = false;
        status.hidden = true;
        results.hidden = true;
        if (empty) empty.hidden = true;
        if (scopes) scopes.hidden = true;
      }
      loadCatalog().then((products) => {
        // A slow response for an abandoned query must not overwrite the
        // results of the one the shopper is actually looking at.
        if (mine !== token) return;
        if (skeleton) skeleton.hidden = true;
        if (!products) {
          hits = [];
          results.hidden = true;
          results.innerHTML = "";
          if (scopes) scopes.hidden = true;
          if (empty) empty.hidden = true;
          status.hidden = false;
          status.classList.remove("sr-only");
          status.textContent = t("تعذر تحميل نتائج البحث. حاول مرة أخرى.");
          input.setAttribute("aria-expanded", "false");
          return;
        }
        hits = searchProducts(products, q);
        paint(q);
        if (!hits.length) renderEmpty(products, q);
      });
    }

    input.addEventListener("input", () => {
      clearTimeout(timer);
      timer = setTimeout(() => render(input.value), 140);
    });

    input.addEventListener("keydown", (e) => {
      const rows = options();
      if (e.key === "ArrowDown") {
        if (!rows.length) return;
        e.preventDefault();
        setActive(active + 1);
        return;
      }
      if (e.key === "ArrowUp") {
        if (!rows.length) return;
        e.preventDefault();
        setActive(active <= 0 ? rows.length - 1 : active - 1);
        return;
      }
      // Enter with nothing highlighted goes to the first row, which is what
      // it did before arrow keys existed.
      if (e.key === "Enter") {
        const target = active >= 0 ? rows[active] : rows[0];
        if (!target) return;
        e.preventDefault();
        recentSearchAdd(input.value);
        window.location.href = target.getAttribute("href");
        return;
      }
      // Escape clears the query first and closes the modal only once it is
      // empty (ARIA combobox behaviour). The document-level Escape handler
      // does the closing, so this only has to stop the first press.
      if (e.key === "Escape" && input.value) {
        e.stopPropagation();
        input.value = "";
        clearTimeout(timer);
        render("");
      }
    });

    results.addEventListener("click", (e) => {
      if (e.target.closest("a")) recentSearchAdd(input.value);
    });

    modal.addEventListener("click", (e) => {
      const sc = e.target.closest("[data-search-scope]");
      if (sc) {
        scope = sc.getAttribute("data-search-scope");
        paint(input.value);
        // paint() rebuilds the chip row, which destroys the very button that
        // was just clicked — focus would land on <body> and a keyboard user
        // would lose their place. Put it back on the chip's replacement.
        // Deliberately NOT input.focus(): on a phone that throws the software
        // keyboard back over the results the shopper just filtered.
        if (scopes) {
          const rows = scopes.querySelectorAll("[data-search-scope]");
          for (let i = 0; i < rows.length; i++) {
            if (rows[i].getAttribute("data-search-scope") === scope) {
              rows[i].focus();
              break;
            }
          }
        }
        return;
      }
      if (e.target.closest("[data-search-recent-clear]")) {
        recentSearchClear();
        renderIdle();
        input.focus();
        return;
      }
      const seed = e.target.closest("[data-search-seed]");
      if (!seed) return;
      input.value = seed.dataset.searchSeed;
      input.focus();
      clearTimeout(timer);
      render(input.value);
    });

    /*
     * The masthead's OPEN FIELD (Ahmed, 2026-12-07). The shopper types in the
     * header itself and this same panel drops down under it ("anchored"
     * mode: no backdrop, no scroll lock, its own field row hidden). All the
     * matching, keyboard and recent-search logic above is reused unchanged:
     * the header input mirrors its value into the panel's input and forwards
     * the keys that logic reads, and the panel's ARIA state is mirrored back,
     * so the header input is the combobox a screen reader meets.
     */
    const inline = document.querySelector("[data-search-inline]");
    const field = inline && inline.closest("[data-search-field]");
    const box = modal.querySelector("[data-modal-box]");
    if (inline && field && box) {
      const isAnchored = () => modal.classList.contains("is-anchored");
      let unanchorTimer = null;
      const place = () => {
        const r = field.getBoundingClientRect();
        if (!r.width || r.bottom < 0) {
          closeAnchored();
          return;
        }
        const vw = document.documentElement.clientWidth;
        // Exactly the field's own width and edges (Ahmed, 2026-12-28).
        const rtl = document.documentElement.getAttribute("dir") !== "ltr";
        modal.style.setProperty("--sa-top", Math.round(r.bottom + 8) + "px");
        modal.style.setProperty("--sa-width", Math.round(r.width) + "px");
        modal.style.setProperty("--sa-start", Math.round(rtl ? vw - r.right : r.left) + "px");
      };
      const openAnchored = () => {
        if (isAnchored() && modal.classList.contains("is-open")) return;
        clearTimeout(unanchorTimer);
        if (openEl) closeOverlay();
        loadCatalog();
        modal.classList.add("is-anchored", "is-open");
        field.classList.add("is-active");
        place();
        if (input.value !== inline.value) {
          input.value = inline.value;
          clearTimeout(timer);
          render(input.value);
        }
      };
      // Close IN PLACE: fade out first, and only drop .is-anchored once the
      // fade is over. Removing both at once put the box back in the centred
      // dialog's position for the length of the fade, so it visibly jumped
      // across the page on its way out (Ahmed, 2026-12-07).
      function closeAnchored() {
        if (!isAnchored() || !modal.classList.contains("is-open")) return;
        modal.classList.remove("is-open");
        field.classList.remove("is-active");
        clearTimeout(unanchorTimer);
        unanchorTimer = setTimeout(() => {
          if (!modal.classList.contains("is-open")) modal.classList.remove("is-anchored");
        }, 200);
        inline.setAttribute("aria-expanded", "false");
        inline.removeAttribute("aria-activedescendant");
      }
      new MutationObserver(() => {
        if (!isAnchored()) return;
        inline.setAttribute("aria-expanded", input.getAttribute("aria-expanded") || "false");
        const ad = input.getAttribute("aria-activedescendant");
        if (ad) inline.setAttribute("aria-activedescendant", ad);
        else inline.removeAttribute("aria-activedescendant");
      }).observe(input, { attributes: true, attributeFilter: ["aria-expanded", "aria-activedescendant"] });

      inline.addEventListener("focus", openAnchored);
      inline.addEventListener("click", openAnchored);
      inline.addEventListener("input", () => {
        openAnchored();
        input.value = inline.value;
        input.dispatchEvent(new Event("input"));
      });
      inline.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          if (inline.value) {
            inline.value = "";
            input.value = "";
            clearTimeout(timer);
            render("");
          } else {
            closeAnchored();
          }
          return;
        }
        if (e.key === "Tab") {
          closeAnchored();
          return;
        }
        if (!["ArrowDown", "ArrowUp", "Enter"].includes(e.key)) return;
        openAnchored();
        const fwd = new KeyboardEvent("keydown", { key: e.key, cancelable: true });
        input.dispatchEvent(fwd);
        if (fwd.defaultPrevented) e.preventDefault();
      });
      // A seed chip or "clear recent" writes the panel's input and focuses
      // it; in anchored mode that input is hidden, so hand both back.
      modal.addEventListener("click", () => {
        if (!isAnchored()) return;
        if (inline.value !== input.value) inline.value = input.value;
        if (document.activeElement === document.body || document.activeElement === input) inline.focus();
      });
      document.addEventListener("pointerdown", (e) => {
        if (!isAnchored()) return;
        if (field.contains(e.target) || box.contains(e.target)) return;
        closeAnchored();
      });
      window.addEventListener("scroll", () => isAnchored() && place(), { passive: true });
      window.addEventListener("resize", () => isAnchored() && place());
    }

    showIdle();
  }

  /* ---------------------------------------------------------------
     Toast
     --------------------------------------------------------------- */
  /* Toasts carry a glyph and an accent keyed to the ACTION, not just a generic
     "done" (Ahmed, 2026-08-05). A credit to the wallet, a spend against it and
     an undo of that spend used to read as three identical green bars; now the
     icon and the ink say which one happened at a glance. `type` is one of
     success | error | info | wallet | spend | cart; anything else falls back to
     success, and the old `"error"` call sites keep working unchanged. */
  const TOAST_ICONS = {
    success: ICON.check,
    error: ICON.error,
    info: ICON.info,
    wallet: ICON.wallet,
    spend: ICON.wallet,
    cart: ICON.cart,
  };
  function toast(msg, type) {
    const c = document.getElementById("toast-container");
    if (!c) return;
    const kind = TOAST_ICONS[type] ? type : "success";
    /* Confirmation toasts are gone site-wide (Ahmed, 2026-12-08): "added to
       cart", "saved", "applied" and the rest only repeated what the page
       already shows (the cart badge and flight, the stepper, the heart, the
       chip). Only ERRORS still pop, because for those — a wrong code, an
       empty basket at checkout, a below-minimum order — the toast is the one
       place the failure is said. Callers are left as they are, so a kind can
       be brought back here in one line. */
    if (kind !== "error") return;
    const el = document.createElement("div");
    el.className = "toast toast--" + kind;
    el.setAttribute("role", kind === "error" ? "alert" : "status");
    const icon = document.createElement("span");
    icon.className = "toast__icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = TOAST_ICONS[kind];
    const text = document.createElement("span");
    text.className = "toast__msg";
    text.textContent = msg;
    el.append(icon, text);
    c.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity .3s";
      setTimeout(() => el.remove(), 300);
    }, 3000);
  }
  window.kToast = toast;

  /* ---------------------------------------------------------------
     Carousel (Swiper replacement)
     --------------------------------------------------------------- */
  /*
   * Browsers disagree on how scrollLeft is reported inside an RTL container.
   * Detect it once, then express every position as a *logical* offset where
   * 0 is the start of the track and `maxPos()` is the end — in both
   * directions. Everything below is written against that logical axis.
   */
  const rtlScrollType = (function detect() {
    const probe = document.createElement("div");
    probe.dir = "rtl";
    probe.style.cssText =
      "position:absolute;top:-9999px;width:100px;height:1px;overflow:scroll;visibility:hidden";
    probe.innerHTML = '<div style="width:200px;height:1px"></div>';
    document.body.appendChild(probe);
    let type = "negative"; // spec: 0 at the right edge, negative going left
    if (probe.scrollLeft > 0) {
      type = "positive"; // legacy WebKit: starts at max, counts down
    } else {
      probe.scrollLeft = 1;
      if (probe.scrollLeft !== 0) type = "positive";
    }
    probe.remove();
    return type;
  })();

  function initCarousel(root) {
    const track = root.querySelector(".carousel-track");
    if (!track) return;

    /* kInit() re-runs across the whole document on every language switch, and
       nothing here used to be idempotent. So each toggle bound a SECOND
       scroll listener, a second resize listener and a second autoplay timer
       to every rail on the page — scroll work that compounded with each
       toggle, and autoplay timers that then fought each other over the same
       scrollLeft. Bind once. */
    if (root.dataset.carouselReady === "true") return;
    root.dataset.carouselReady = "true";

    const prev = root.querySelector(".carousel-prev");
    const next = root.querySelector(".carousel-next");
    const dotsWrap = root.querySelector(".carousel-dots");

    /* `data-carousel-loop` — wrap around instead of stopping at the ends.
       Wrap-around, NOT cloned slides. Cloning would put a second element
       carrying the same `data-id` in the DOM, and both the cart store and
       syncCardSteppers key off that id; a rail of two products would end up
       with duplicate hosts for one line. Jumping the scroll position is the
       same affordance with none of that. */
    const loop = root.hasAttribute("data-carousel-loop");

    /* Direction is read off <html>, not off the track's computed style.
       getComputedStyle forces a style recalc, and this used to sit inside
       getPos() — which runs on every scroll frame, twice per update(). `dir`
       is only ever set on the root element (verified across all 130 pages),
       so an attribute read is an exact substitute for a computed one here and
       costs nothing. It also stays correct across a language switch, which a
       value cached at init time would not. */
    const isRTL = () => document.documentElement.getAttribute("dir") === "rtl";

    /* The gap DOES need computed style, so it is read once and re-read only
       on resize — it cannot change otherwise. */
    let gap = 16;
    function measureGap() {
      const style = getComputedStyle(track);
      gap = parseFloat(style.columnGap || style.gap || "16") || 16;
    }
    measureGap();

    /* Fit whole cards — the rail never rests showing a half "cropped" card at
       the trailing edge (Ahmed, 2026-08-02). Product rails size each slide to
       fill an integer number of columns for the current width, so only whole
       cards are ever in view. Skipped for the hero (full-width slides) and the
       looping drawer rail; the target is a paged rail of fixed-width product
       cards. If the script never runs, the slides keep their Tailwind widths —
       the current no-JS behaviour. */
    const firstSlide0 = track.querySelector(".carousel-slide");
    // Any product slide, not the first: the offers rail opens on a bundle card,
    // which is no [data-product] host, and so was never fitted at all.
    const fitCols = !loop && !!track.querySelector(".carousel-slide[data-product]");
    function applyFit() {
      if (!fitCols) return;
      const w = track.clientWidth;
      // A rail in a hidden tab has no width to divide. Its first real size
      // arrives through the ResizeObserver below.
      if (!w) return;
      const cols = w >= 1280 ? 5 : w >= 1024 ? 4 : w >= 640 ? 3 : 2;
      const cardW = Math.max(1, Math.floor((w - (cols - 1) * gap) / cols));
      track.querySelectorAll(".carousel-slide").forEach((s) => {
        s.style.flex = "0 0 " + cardW + "px";
        s.style.width = cardW + "px";
      });
    }
    applyFit();

    /* Seamless infinite loop for the hero (Ahmed, 2026-08-02): a clone of the
       first banner is appended so autoplay can advance PAST the last banner
       into a copy of the first, then silently reset to the real first with no
       animation — the shopper never sees the rail rewind to the start. Scoped
       to data-carousel-seamless (the hero only); the clone carries no data-id,
       so the duplicate-host concern that rules out cloning on product rails
       does not apply. */
    const seamless = root.hasAttribute("data-carousel-seamless");
    if (seamless && firstSlide0) {
      const clone = firstSlide0.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.setAttribute("data-carousel-clone", "");
      clone
        .querySelectorAll("a,button,input,select,textarea,[tabindex]")
        .forEach((el) => el.setAttribute("tabindex", "-1"));
      track.appendChild(clone);
    }
    function jumpInstant(pos) {
      const prevBehavior = track.style.scrollBehavior;
      track.style.scrollBehavior = "auto";
      setPos(pos);
      void track.offsetWidth; // commit the jump before smooth is restored
      track.style.scrollBehavior = prevBehavior;
    }
    function seamlessNext() {
      if (getPos() >= maxPos() - 1) jumpInstant(0);
      setPos(getPos() + slideStep());
    }
    function seamlessPrev() {
      if (getPos() <= 1) jumpInstant(maxPos());
      setPos(getPos() - slideStep());
    }

    const maxPos = () =>
      Math.max(0, track.scrollWidth - track.clientWidth - 1);

    // Physical scrollLeft -> logical offset (0 = start of track).
    function getPos() {
      const sl = track.scrollLeft;
      if (!isRTL()) return sl;
      return rtlScrollType === "negative" ? -sl : maxPos() - sl;
    }

    // Logical offset -> physical scrollLeft.
    function setPos(pos) {
      const p = Math.max(0, Math.min(maxPos(), pos));
      if (!isRTL()) track.scrollLeft = p;
      else if (rtlScrollType === "negative") track.scrollLeft = -p;
      else track.scrollLeft = maxPos() - p;
    }

    function slideStep() {
      const first = track.querySelector(".carousel-slide");
      if (!first) return track.clientWidth;
      return first.getBoundingClientRect().width + gap;
    }

    /* Every geometry read happens before the first class write. Interleaving
       them — read scrollLeft, toggle a class, read scrollWidth, toggle
       another — invalidates layout between reads, so each later read forces a
       synchronous re-layout. On the home page that was four rails paying it
       on every scroll frame. */
    function update() {
      const pos = getPos();
      const max = maxPos();
      const idx = Math.round(pos / slideStep());
      // A looping OR seamless rail has no ends to be at, so its arrows never
      // disable — greying one out would say "you cannot go that way" about the
      // one direction that always works.
      if (prev && !loop && !seamless) prev.classList.toggle("is-disabled", pos <= 1);
      if (prev && (loop || seamless)) prev.classList.remove("is-disabled");
      if (next) next.classList.toggle("is-disabled", !loop && !seamless && pos >= max);
      if (dotsWrap) {
        const dots = dotsWrap.querySelectorAll(".carousel-dot");
        const n = dots.length || 1;
        // Modulo so the clone position (idx === real slide count) lights the
        // first dot rather than none while the seamless hero sits on it.
        dots.forEach((d, i) => d.classList.toggle("is-active", i === (((idx % n) + n) % n)));
      }
    }

    /* One update per FRAME, not one per event. The scroll handler used to
       call requestAnimationFrame unconditionally, so a burst of scroll events
       arriving inside a single frame queued a callback each — every one of
       them repeating the same layout reads to arrive at the same answer.
       Momentum scrolling and scroll-snap settling both produce exactly that
       burst. */
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    }

    let resizing = false;
    function onResize() {
      if (resizing) return;
      resizing = true;
      window.requestAnimationFrame(() => {
        resizing = false;
        measureGap();
        applyFit();
        update();
      });
    }
    /* A rail inside a hidden tab measures 0, so it can only be fitted once the
       tab opens; without this the home tabs each had their own card size
       (Ahmed, 2026-12-29). Observers run before the frame is painted, so the
       cards are never seen at the wrong size. */
    if (fitCols) {
      let fitted = track.clientWidth;
      track._refit = () => {
        const w = track.clientWidth;
        if (!w || w === fitted) return;
        fitted = w;
        measureGap();
        applyFit();
        update();
      };
      if (window.ResizeObserver) new ResizeObserver(track._refit).observe(track);
    }

    /* "Within half a slide of the end" — not an exact comparison, and not a
       fixed pixel slop either. A snap-settled rail does not park on its own
       maximum: measured here it sat 4px short of the end, and 18px past the
       start right after a wrap. A fixed tolerance big enough for one of those
       was still too small for the other.

       Half a slide is the honest rule. Resting positions are multiples of the
       step (144px here), so anything inside 72px of an end IS that end, and no
       genuine mid-rail position can be mistaken for one. It also scales with
       the card size instead of needing a new magic number per rail. */
    const atStart = (pos) => pos <= slideStep() / 2;
    const atEnd = (pos) => pos >= maxPos() - slideStep() / 2;
    if (prev)
      prev.addEventListener("click", () => {
        if (seamless) return seamlessPrev();
        const pos = getPos();
        if (loop && atStart(pos)) setPos(maxPos());
        else setPos(pos - slideStep());
      });
    if (next)
      next.addEventListener("click", () => {
        if (seamless) return seamlessNext();
        const pos = getPos();
        if (loop && atEnd(pos)) setPos(0);
        else setPos(pos + slideStep());
      });

    if (dotsWrap) {
      const slides = track.querySelectorAll(".carousel-slide:not([data-carousel-clone])");
      const perView = Math.max(1, Math.round(track.clientWidth / slideStep()));
      const pages = Math.max(1, slides.length - perView + 1);
      dotsWrap.innerHTML = "";
      for (let i = 0; i < pages; i++) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "carousel-dot" + (i === 0 ? " is-active" : "");
        dot.addEventListener("click", () => setPos(i * slideStep()));
        dotsWrap.appendChild(dot);
      }
    }

    /* passive: this handler never calls preventDefault, and saying so up
       front lets the compositor start the scroll without waiting to find
       out. */
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    update();

    /* ---------------------------------------------------------------
       Touch scrolls the rail NATIVELY; the pointer-drag below is MOUSE-only.

       History: a vertical swipe STARTING on a rail once failed to scroll the
       page on iOS/WebKit, and the fix was `touch-action: pan-x` plus a
       JS pointer-drag that drove scrollLeft by hand. That fixed the freeze but
       traded away native touch scrolling — the finger-drag had no momentum, no
       fling, and a slightly-diagonal thumb swipe would stall — so the rails
       "swiped oddly" next to the home-page review row, which is a plain native
       scroller and always felt right (Ahmed, 2026-08-05).

       The review row is the proof that native is the answer: it is a
       `touch-action: auto` scroll-snap container and it neither stalls nor
       traps a vertical swipe. The earlier WebKit trap was specific to `pan-x`,
       which forbids vertical panning ON the element — `auto` lets the browser
       disambiguate the axis and hand vertical straight to the page. So the
       rails now scroll natively on touch too (styles.css sets the track's
       `touch-action`, and `overscroll-behavior-x: contain` keeps a fling from
       chaining into a back-navigation).

       The pointer-drag stays, but only for a MOUSE: a desktop click-drag is the
       one gesture the browser will NOT turn into a scroll on a scrollbar-hidden
       rail, so we still drive that by hand. Touch and pen fall through to the
       native scroller above. */

    let dragActive = false; // a pointer is down and being tracked
    let dragScroll = false; // it has crossed the slop into a real drag
    let dragStartX = 0, dragStartSL = 0, dragMoved = 0, dragId = null;

    track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return; // touch/pen scroll natively
      if (e.button !== 0) return;
      dragActive = true;
      dragScroll = false;
      dragMoved = 0;
      dragStartX = e.clientX;
      dragStartSL = track.scrollLeft;
      dragId = e.pointerId;
    });

    track.addEventListener("pointermove", (e) => {
      if (!dragActive || e.pointerId !== dragId) return;
      const dx = e.clientX - dragStartX;
      /* 4px of slop before we claim the gesture: below it a tap is still a tap,
         and a nascent vertical swipe still belongs to the page (the browser
         will pointercancel us the instant it decides the drag is vertical). */
      if (!dragScroll && Math.abs(dx) > 4) {
        dragScroll = true;
        track.classList.add("is-dragging"); // suspends snap + smooth mid-drag
        try { track.setPointerCapture(dragId); } catch (_) {}
      }
      if (dragScroll) {
        dragMoved = dx;
        // Physical scrollLeft, moved opposite the finger so content follows it.
        // A physical coordinate needs no RTL branch — unlike getPos/setPos.
        track.scrollLeft = dragStartSL - dx;
        e.preventDefault();
      }
    });

    const endDrag = () => {
      if (!dragActive) return;
      dragActive = false;
      if (!dragScroll) return;
      dragScroll = false;
      track.classList.remove("is-dragging"); // restores snap + smooth
      // Settle on the nearest slide rather than wherever the finger stopped.
      setPos(Math.round(getPos() / slideStep()) * slideStep());
    };
    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);

    /* A drag must not also click the card under it. Capture phase, so this
       beats the link/button's own handler; only a real drag (past the tap
       slop) is suppressed, so a genuine tap still activates the card. */
    track.addEventListener(
      "click",
      (e) => {
        if (Math.abs(dragMoved) > 4) {
          e.preventDefault();
          e.stopPropagation();
        }
        dragMoved = 0;
      },
      true,
    );

    if (root.hasAttribute("data-autoplay")) {
      /* Was a bare setInterval that ran for the life of the page. Three
         problems, all of them paid on the main thread:

         - It kept ticking in a hidden or backgrounded tab, queueing a smooth
           scroll animation every 4.5s that nobody could see.
         - It kept ticking while the visitor was reading the rail or dragging
           it, yanking the slide out from under them mid-gesture.
         - It ran under prefers-reduced-motion, where an unbidden auto-advance
           is precisely the motion the preference asks us not to make.

         Now it stops on hidden, stops while a pointer or the keyboard is
         inside the carousel, and never starts at all under reduced motion.

         A slide carrying a [data-autoplay-hold] video (the hero film) is
         held until that clip has played through once: the tick skips while
         it runs, and the moment it wraps round the rail advances and the
         next slide gets its full interval. Arriving on it by autoplay starts
         the clip from the top. A clip that is not actually playing (no
         autoplay, failed load) holds nothing, so it can never stall the
         rail. */
      let timer = null;
      const slideAt = () =>
        track.querySelectorAll(".carousel-slide")[Math.round(getPos() / slideStep())];
      const holding = () => {
        const cur = slideAt();
        const film = cur && cur.querySelector("[data-autoplay-hold]");
        return !!film && !film.paused && film.readyState >= 2 && !film.dataset.played;
      };
      const stop = () => {
        if (timer) clearInterval(timer);
        timer = null;
      };
      const start = () => {
        if (timer || reduceMotion() || document.hidden) return;
        timer = setInterval(() => {
          if (holding()) return;
          advance();
        }, 4500);
      };
      // The last playhead seen per clip. arrive() zeroes it alongside the
      // rewind, or the rewind itself reads as a wrap and skips the slide.
      const lastTime = new WeakMap();
      root.querySelectorAll("[data-autoplay-hold]").forEach((film) => {
        film.addEventListener("timeupdate", () => {
          const wrapped = film.currentTime < (lastTime.get(film) || 0) - 1;
          lastTime.set(film, film.currentTime);
          if (!wrapped) return;
          film.dataset.played = "1";
          if (timer && slideAt() && slideAt().contains(film)) {
            stop();
            advance();
            start();
          }
        });
      });
      function arrive() {
        // Let the smooth scroll settle before reading which slide is current.
        setTimeout(() => {
          const cur = slideAt();
          const film = cur && cur.querySelector("[data-autoplay-hold]");
          if (!film) return;
          delete film.dataset.played;
          lastTime.set(film, 0);
          film.currentTime = 0;
        }, 700);
      }
      function advance() {
        if (seamless) {
          if (getPos() >= maxPos() - 1) {
            // On the clone (a copy of slide 1) — reset to the real slide 1
            // with no animation, then advance. The rail never rewinds.
            jumpInstant(0);
            setPos(slideStep());
          } else {
            setPos(getPos() + slideStep());
          }
        } else if (getPos() >= maxPos()) {
          setPos(0);
        } else {
          setPos(getPos() + slideStep());
        }
        arrive();
      }
      root.addEventListener("pointerenter", stop);
      root.addEventListener("pointerleave", start);
      root.addEventListener("focusin", stop);
      root.addEventListener("focusout", start);
      document.addEventListener("visibilitychange", () =>
        document.hidden ? stop() : start(),
      );
      start();
    }
  }

  /* Plain drag-to-scroll for a horizontal overflow row that ISN'T a carousel
     (no slides, no snap, no arrows) — the category filter-chip row on shop
     listing pages. MOUSE-only, exactly like the carousel: a desktop click-drag
     is the one gesture the browser won't turn into a scroll on a
     scrollbar-hidden row, so we drive it by hand. Touch and pen scroll the row
     natively (styles.css leaves it a native `touch-action` scroller), which is
     smoother and never stalls a slightly-diagonal swipe — the same move the
     carousel made (Ahmed, 2026-08-05). Kept separate from initCarousel rather
     than forcing the chip row to become a one-slide carousel it doesn't need. */
  function initDragScroll(el) {
    let active = false;
    let dragging = false;
    let startX = 0, startSL = 0, moved = 0, id = null;

    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return; // touch/pen scroll natively
      if (e.button !== 0) return;
      // Nothing to drag once xl wraps the chips instead of scrolling them —
      // bail before arming, so a jittery click near the tap-slop threshold
      // never eats a chip's own click on desktop.
      if (el.scrollWidth <= el.clientWidth) return;
      active = true;
      dragging = false;
      moved = 0;
      startX = e.clientX;
      startSL = el.scrollLeft;
      id = e.pointerId;
    });

    el.addEventListener("pointermove", (e) => {
      if (!active || e.pointerId !== id) return;
      const dx = e.clientX - startX;
      if (!dragging && Math.abs(dx) > 4) {
        dragging = true;
        try { el.setPointerCapture(id); } catch (_) {}
      }
      if (dragging) {
        moved = dx;
        el.scrollLeft = startSL - dx;
        e.preventDefault();
      }
    });

    const endDrag = () => {
      active = false;
      dragging = false;
    };
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);

    /* Same guard as the carousel: a real drag must not also fire the chip's
       own click/navigation underneath it. */
    el.addEventListener(
      "click",
      (e) => {
        if (Math.abs(moved) > 4) {
          e.preventDefault();
          e.stopPropagation();
        }
        moved = 0;
      },
      true,
    );
  }

  /* ---------------------------------------------------------------
     Accordion / tabs / steppers / forms
     --------------------------------------------------------------- */
  function initAccordions(scope) {
    scope.querySelectorAll("[data-accordion]").forEach((acc) => {
      acc.querySelectorAll(".accordion-item").forEach((item) => {
        const btn = item.querySelector(".accordion-trigger");
        if (!btn) return;
        btn.addEventListener("click", () => {
          const isOpen = item.classList.contains("is-open");
          if (!acc.hasAttribute("data-accordion-multi")) {
            acc
              .querySelectorAll(".accordion-item.is-open")
              .forEach((o) => o.classList.remove("is-open"));
          }
          item.classList.toggle("is-open", !isOpen);
        });
      });
    });
  }

  function initTabs(scope) {
    scope.querySelectorAll("[data-tabs]").forEach((tabs) => {
      const btns = tabs.querySelectorAll(".tab-btn");
      const panels = tabs.querySelectorAll(".tab-panel");
      btns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-tab");
          btns.forEach((b) =>
            b.classList.toggle("is-active", b === btn),
          );
          panels.forEach((p) =>
            p.toggleAttribute("hidden", p.getAttribute("data-panel") !== target),
          );
          // The rail in the tab just opened has a width for the first time.
          tabs.querySelectorAll(".carousel-track").forEach((tr) => tr._refit && tr._refit());
        });
      });
    });
  }

  /* ---------------------------------------------------------------
     Product gallery

     Thumbnails swap the main image. Selection is `aria-pressed` and nothing
     else — styles.css draws the ring off that selector — so the accessible
     state and the painted state are the same attribute and cannot drift. The
     same contract the favourites heart uses.

     The swap cross-fades: the main image is faded out, the src is changed
     while it is invisible, and it fades back in once the new file has
     decoded. Waiting on decode matters — swapping src on a visible <img>
     paints a blank frame while the next photo loads, and these are real
     900px photographs, not sprites.
     --------------------------------------------------------------- */
  function initGallery(scope) {
    scope.querySelectorAll("[data-gallery]").forEach((gallery) => {
      const main = gallery.querySelector("[data-gallery-main]");
      const thumbs = [...gallery.querySelectorAll("[data-gallery-thumb]")];
      if (!main || !thumbs.length) return;

      const plate = gallery.querySelector("[data-gallery-plate]");

      const show = (btn) => {
        const img = btn.querySelector("img");
        const src = img && img.getAttribute("src");
        if (!src || src === main.getAttribute("src")) return;

        thumbs.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        /* Carry the fill mode across with the image. The main shot is a
           background-isolated cut-out and has to sit inside the plate's
           padding; the gallery shots are photographs with their own
           backgrounds and fill the frame. Painting a photograph "contain"
           leaves it marooned in a border of plate colour. */
        if (plate) plate.dataset.fill = btn.dataset.fill || "contain";

        const swap = () => {
          main.setAttribute("src", src);
          // Only reveal once the bitmap is ready. decode() is unsupported on
          // older Safari, hence the fallback to the load event.
          const reveal = () => main.removeAttribute("data-swapping");
          if (main.decode) main.decode().then(reveal, reveal);
          else main.addEventListener("load", reveal, { once: true });
        };

        if (reduceMotion()) {
          swap();
          return;
        }
        main.dataset.swapping = "true";
        // One frame of fade-out before the src changes, so the old photo is
        // gone rather than cut. The timeout matches the CSS transition.
        setTimeout(swap, 180);
      };

      thumbs.forEach((btn) => btn.addEventListener("click", () => show(btn)));
    });
  }

  /* ---------------------------------------------------------------
     Size + quantity -> price

     The size chips are real SKUs (see build/fetch_sizes.py), each carrying its
     own live price and product id. Choosing one has to do three things, and
     missing any of them leaves the page lying to the shopper:

       1. repoint the displayed price at that size's price,
       2. repoint `data-price` AND `data-id` on the [data-product] host, so the
          cart adds the SKU that was actually chosen rather than whichever one
          the page happened to render with,
       3. survive the quantity multiplier without compounding.

     (3) is why the unit price lives in its own attribute. Multiplying the
     DISPLAYED number would square it on the second press.
     --------------------------------------------------------------- */
  function initSizeAndPrice(scope) {
    (scope || document).querySelectorAll("[data-product]").forEach((host) => {
      const display = host.querySelector("[data-price-display]");
      if (!display) return;
      const breakdown = host.querySelector("[data-price-breakdown]");
      const qtyEl = host.querySelector("[data-stepper] [data-qty]");
      const chips = [...host.querySelectorAll("[data-size-option]")];

      const paint = () => {
        // Show the SINGLE-ITEM price only (Ahmed, 2026-08-02). Quantity no
        // longer multiplies the figure on the product page — the number the
        // shopper reads here is the unit price of the chosen SKU, and the
        // running order total lives in the cart drawer and summary instead.
        // Size chips still repoint this at the selected SKU's own price.
        const unit = Number(display.dataset.unitPrice) || 0;
        display.textContent = egp(unit);
        if (breakdown) {
          breakdown.hidden = true;
          breakdown.textContent = "";
        }
      };

      chips.forEach((chip) => {
        chip.addEventListener("change", () => {
          if (!chip.checked) return;
          const price = Number(chip.dataset.sizePrice) || 0;
          display.dataset.unitPrice = price;
          // Point the cart at the chosen SKU, not the rendered one.
          host.dataset.price = price;
          if (chip.dataset.sizeId) host.dataset.id = chip.dataset.sizeId;
          // The pack tag under the title states a size, so it has to follow the
          // chosen one — left alone it kept saying the size the PAGE was built
          // for while the chip beneath it said something else. The chip's own
          // label is the size ("200 جم"), so there is nothing to recompute.
          const packVal = host.querySelector("[data-pack-tag] [data-pack-value]");
          const sizeLabel = (chip.dataset.sizeLabel || "").trim();
          if (packVal && sizeLabel) {
            const m = sizeLabel.match(/^([\d.,]+)\s*(.*)$/);
            packVal.innerHTML = m
              ? '<span class="latin">' + esc(m[1]) + "</span> " + esc(m[2])
              : esc(sizeLabel);
          }
          paint();
          if (!reduceMotion() && display.animate) {
            display.animate(
              [{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }],
              { duration: 240, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
            );
          }
        });
      });

      // The stepper owns the number; this just recomputes after it changes.
      // Listening on the host rather than the buttons keeps it working if the
      // stepper is ever re-rendered.
      host.addEventListener("click", (e) => {
        if (e.target.closest("[data-stepper] [data-step]")) setTimeout(paint, 0);
      });

      paint();
    });
  }

  /* `:not([data-cart-bound])` — a cart-bound stepper is a view of the cart
     line, not an independent counter, so it is driven by the delegated
     handler in the cart section. Binding this one too would give the same
     button two writers: this one would move the local digit while the other
     moved the store, and whichever painted last would win. */
  function initSteppers(scope) {
    scope.querySelectorAll("[data-stepper]:not([data-cart-bound])").forEach((st) => {
      const qtyEl = st.querySelector("[data-qty]");
      st.querySelectorAll("[data-step]").forEach((b) => {
        b.addEventListener("click", () => {
          const delta = parseInt(b.getAttribute("data-step"), 10);
          let v = parseInt(qtyEl.textContent, 10) || 1;
          const next = Math.max(1, v + delta);
          const changed = next !== v;
          /* Rolls the way you pressed (rollTo). At the floor of 1 nothing
             changed, so nothing animates. */
          if (changed) rollTo(qtyEl, next, delta);
        });
      });
    });
  }

  /* ---------------------------------------------------------------
     Scroll reveal

     Sections fade and rise once, the first time they come into view. This is
     the bulk of what makes the page feel current, and it is cheap: one
     IntersectionObserver, unobserved after firing, and entirely skipped when
     the user asks for reduced motion.

     Anything already on screen at load is revealed immediately without
     animation, so the fold never appears to animate in after the fact.
     --------------------------------------------------------------- */
  function initReveal(scope) {
    const els = [...(scope || document).querySelectorAll("[data-reveal]")];
    if (!els.length) return;
    // Only now does the hidden state exist at all — see the .js-reveal gate in
    // styles.css. Set here rather than in markup so a JS failure degrades to
    // "no animation" instead of "no content".
    document.documentElement.classList.add("js-reveal");
    if (reduceMotion() || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.setAttribute("data-reveal", "in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-reveal", "in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
    );
    const pending = [];
    els.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) {
        el.setAttribute("data-reveal", "in"); // above the fold: no animation
      } else {
        pending.push(el);
        io.observe(el);
      }
    });

    /*
     * Failsafe. The reveal now applies to every <section> on all 130 pages,
     * so the cost of the observer not firing went from "one home page rail
     * stays faded" to "most of the site does" — and IntersectionObserver
     * does NOT fire in every context (it is inert in a hidden/background
     * document, which is exactly where this was being tested; a
     * default-config control observer did not fire either).
     *
     * The guiding rule for this system has always been that a failure
     * degrades to UNANIMATED, never to INVISIBLE. The .js-reveal gate gives
     * that when JS is off entirely; this gives it when JS runs but the
     * observer never reports. Worst case the shopper gets no animation on
     * content they had not reached yet — which they cannot tell apart from
     * having already scrolled past it.
     *
     * Deliberately not rAF- or scroll-driven: a backgrounded tab throttles
     * both, and this has to survive precisely the case where the observer
     * has already failed.
     */
    if (pending.length) {
      setTimeout(() => {
        pending.forEach((el) => {
          if (el.getAttribute("data-reveal") !== "in") {
            el.setAttribute("data-reveal", "in");
            io.unobserve(el);
          }
        });
      }, 2500);
    }
  }

  function initDemoForms(scope) {
    scope.querySelectorAll("[data-newsletter]").forEach((f) =>
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        f.reset();
        toast("تم الاشتراك بنجاح! 🎉");
      }),
    );
    scope.querySelectorAll("[data-demo-form]").forEach((f) =>
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        toast(f.getAttribute("data-demo-form") || "تم الإرسال بنجاح.");
        if (f.getAttribute("data-reset") !== "false") f.reset();
        // Optional: navigate to another page after the toast (mock success flow).
        const redirect = f.getAttribute("data-redirect");
        if (redirect) setTimeout(() => (window.location.href = redirect), 850);
      }),
    );
  }

  /* ---------------------------------------------------------------
     Sticky navbar on scroll (desktop) — mirrors useWindowScroll(150)
     --------------------------------------------------------------- */
  function initStickyNav() {
    const nav = document.querySelector("[data-navbar]");
    if (!nav) return;
    const placeholder = document.createElement("div");
    nav.parentNode.insertBefore(placeholder, nav.nextSibling);
    let stuck = false;
    function onScroll() {
      const should = window.scrollY > 150;
      if (should === stuck) return;
      stuck = should;
      /* Positioning is driven by data-stuck, not by Tailwind's `fixed`.
         The bar's base classes include `relative`, which ties `.fixed` on
         specificity and wins on source order, so the utility never took
         effect and this bar never actually stuck. styles.css carries the
         real rule. No inline padding either: the <nav> inside is already
         mx-auto px-4 max-w-[1536px], so it centres itself once fixed. */
      const stickyClasses = ["shadow-md", "animate-slideDown"];
      if (should) {
        placeholder.style.height = nav.offsetHeight + "px";
        nav.dataset.stuck = "true";
        nav.classList.add(...stickyClasses);
      } else {
        placeholder.style.height = "0px";
        delete nav.dataset.stuck;
        nav.classList.remove(...stickyClasses);
      }
      // Search + cart ride along, on the same threshold as the nav.
      document.querySelectorAll("[data-sticky-actions]").forEach((el) => {
        if (should) el.dataset.stuck = "true";
        else delete el.dataset.stuck;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------------------------------------------------------------
     Global click / key delegation
     --------------------------------------------------------------- */
  function initDelegation() {
    document.addEventListener("click", (e) => {
      const opener = e.target.closest("[data-open]");
      if (opener) {
        e.preventDefault();
        const key = opener.getAttribute("data-open");
        // Pressing the tab of the panel that is already up puts it away.
        if (opener.matches("[data-tab]") && openEl && openEl === document.querySelector(openMap[key])) closeOverlay();
        else openOverlay(key, opener);
        return;
      }
      /* الرئيسية on the home page itself: close whatever is over it and go to
         the top, rather than reload the page the shopper is already on. */
      if (e.target.closest('[data-tab="home"]') && currentPath() === "/") {
        e.preventDefault();
        if (openEl) closeOverlay();
        window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
        return;
      }
      const upsellNav = e.target.closest("[data-upsell-nav]");
      if (upsellNav) {
        const track = document.querySelector("[data-upsell-track]");
        const rtl = document.documentElement.getAttribute("dir") === "rtl" ? -1 : 1;
        track.scrollBy({ left: rtl * Number(upsellNav.dataset.upsellNav) * track.clientWidth * 0.9, behavior: "smooth" });
        return;
      }
      if (e.target.closest("[data-close]")) {
        closeOverlay();
        return;
      }
      if (e.target.classList.contains("overlay-backdrop")) {
        closeOverlay();
        return;
      }
      /*
       * The dimmed area AROUND a centred modal belongs to the .modal-shell,
       * not to the backdrop — the shell is inset:0 at z-100 and the backdrop
       * sits under it at z-90, so a click outside the box never reaches the
       * rule above and tapping beside a modal did nothing at all. Site-wide,
       * every .modal-shell, not a search-only patch.
       *
       * `classList.contains` on the TARGET is what keeps this safe: the shell
       * is only ever the target when the pointer lands on the shell itself,
       * because [data-modal-box] and everything inside it is a descendant.
       * Same test the backdrop line above uses.
       *
       * This mattered less while the search sheet covered the whole screen.
       * It is capped now and shows a strip of the darkened page underneath,
       * which is an invitation to tap it.
       */
      if (e.target.classList.contains("modal-shell")) {
        closeOverlay();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && openEl) closeOverlay();
    });
  }

  /* ---------------------------------------------------------------
     Public re-init hook for dynamically added markup
     --------------------------------------------------------------- */
  /* Password reveal toggles on the auth forms. */
  function initPasswordReveals(scope) {
    // [data-pw-toggle], not [data-reveal]: the latter is the section entrance-
    // animation hook (initReveal), and sharing it swept the eye buttons into
    // that system — see the note in _auth.py password_field.
    scope.querySelectorAll("[data-pw-toggle]").forEach((btn) => {
      const input = scope.getElementById
        ? scope.getElementById(btn.getAttribute("data-pw-toggle"))
        : document.getElementById(btn.getAttribute("data-pw-toggle"));
      if (!input) return;
      btn.addEventListener("click", () => {
        const shown = input.type === "text";
        input.type = shown ? "password" : "text";
        btn.setAttribute(
          "aria-label",
          shown ? "إظهار كلمة السر" : "إخفاء كلمة السر",
        );
      });
    });
  }

  /* ---------------------------------------------------------------
     Listing filter + sort

     The export is static, so filtering happens over the cards already in the
     DOM — no fetch, still works from file://. Cards carry data-cat / data-price
     / data-id from catalog.json.

     Only chips rendered with a `data-filter` slug take part. Sub-category
     chips deliberately have none: the catalogue has no sub-category field, so
     filtering by them would empty the grid (see DESIGN-NOTES).
     --------------------------------------------------------------- */
  const CHIP_ON = ["bg-cta", "text-white", "border-cta"];
  const CHIP_OFF = ["chip-filter", "bg-white", "text-[#062A1C]",
                    "border-neutral-divider", "hover:border-cta"];

  /* ---------------------------------------------------------------
     Cart store

     Single source of truth for cart state, persisted to localStorage so it
     survives navigation between the standalone pages. No fetch — the store
     reads product details straight off `[data-product]` markup, so it works
     from file:// like the rest of the export.

     Every mutation dispatches a `cart:change` CustomEvent on `document`:

       document.addEventListener("cart:change", (e) => {
         e.detail.reason   // "add" | "qty" | "remove" | "clear" | "init"
         e.detail.product  // the item involved (absent for clear/init)
         e.detail.items    // full array after the change
         e.detail.count    // total units
         e.detail.subtotal // EGP
       });

     That event is the hook for micro-interactions — fly-to-cart, badge bounce,
     row collapse — none of which belong in here.
     --------------------------------------------------------------- */
  const CART_KEY = "abuauf:cart";

  /*
   * Seed for a first-ever visit only, so a fresh browser does not land on an
   * empty cart and lose the design. Real catalogue items. Written once, on the
   * first load where no cart key exists; after that the shopper owns the cart,
   * including deliberately emptying it.
   */
  /*
   * `id` MUST be the catalog.json product id — the same value product cards
   * carry in `data-id`. These were previously the barcodes lifted off the
   * image filenames ("6223006310759", "2000102000000"), which match no card,
   * so adding a seeded product from its own card created a SECOND line
   * instead of incrementing the first. Keep these in sync with the catalogue.
   */
  const CART_SEED = [
    { id: "1431", name: "تمر صحاري بالشيكولاته و اللوز - 300 جم", price: 220, image: "images/abuauf/products/6223006310759.webp", qty: 1 },
    { id: "1445", name: "قراصيا بدون نواه - 100 جم", price: 72.5, image: "images/abuauf/products/2000102000000.webp", qty: 1 },
  ];

  const Cart = (function () {
    let items = [];

    function load() {
      try {
        const raw = localStorage.getItem(CART_KEY);
        // No key at all = first ever visit, so seed. An empty array is a
        // shopper who emptied their cart on purpose — leave it alone.
        items = raw === null ? CART_SEED.slice() : JSON.parse(raw);
        if (!Array.isArray(items)) items = [];
      } catch (e) {
        items = [];
      }
    }

    function save() {
      try {
        localStorage.setItem(CART_KEY, JSON.stringify(items));
      } catch (e) {
        /* private mode — state still lives for this page view */
      }
    }

    function subtotal() {
      return items.reduce((s, it) => s + Number(it.price) * it.qty, 0);
    }
    function count() {
      return items.reduce((s, it) => s + it.qty, 0);
    }

    function emit(reason, product) {
      save();
      document.dispatchEvent(
        new CustomEvent("cart:change", {
          detail: { reason: reason, product: product || null, items: items.slice(), count: count(), subtotal: subtotal() },
        }),
      );
    }

    return {
      init: function () {
        load();
        emit("init");
      },
      items: function () {
        return items.slice();
      },
      count: count,
      subtotal: subtotal,
      find: function (id) {
        return items.find((it) => String(it.id) === String(id)) || null;
      },
      add: function (product, qty) {
        qty = Math.max(1, parseInt(qty, 10) || 1);
        const existing = items.find((it) => String(it.id) === String(product.id));
        if (existing) {
          existing.qty += qty;
          if (product.gift) existing.gift = product.gift;
        } else {
          const line = { id: product.id, name: product.name, price: Number(product.price), image: product.image, qty: qty };
          /* A mix-and-match offer (initOffer) is ONE line at ONE fixed price;
             what the shopper chose rides along as `mix` so the drawer, the cart
             page and checkout can say what is in it. The mix is part of the
             line's id, so two different mixes are two lines. */
          if (product.offer) {
            line.offer = product.offer;
            line.mix = (product.mix || []).map((m) => ({ name: m.name, qty: m.qty }));
          }
          /* A free-gift offer (initGiftOffer): the chosen gift rides on the
             product's OWN line rather than being a line of its own, so it
             follows that line's quantity — one gift per pack — goes when the
             line goes, and never touches the subtotal. The line keeps the
             product's id, so cards and steppers still find it. */
          if (product.gift) line.gift = product.gift;
          items.push(line);
        }
        emit("add", product);
        return this;
      },
      /* Swap the free gift on a line already in the basket — the shopper
         changed their pick on the product page after adding. */
      setGift: function (id, gift) {
        const it = items.find((x) => String(x.id) === String(id));
        if (!it || !gift) return this;
        it.gift = gift;
        emit("gift", it);
        return this;
      },
      setQty: function (id, qty) {
        const it = items.find((x) => String(x.id) === String(id));
        if (!it) return this;
        qty = parseInt(qty, 10) || 0;
        if (qty < 1) return this.remove(id);
        it.qty = qty;
        emit("qty", it);
        return this;
      },
      remove: function (id) {
        const i = items.findIndex((x) => String(x.id) === String(id));
        if (i === -1) return this;
        const [gone] = items.splice(i, 1);
        emit("remove", gone);
        return this;
      },
      clear: function () {
        items = [];
        emit("clear");
        return this;
      },
    };
  })();

  window.abuaufCart = Cart;

  /* ---------------------------------------------------------------
     Favourites store

     Deliberately the same shape as the cart store above: localStorage, no
     fetch, product details read straight off `[data-product]` markup so it
     works from file://. Items are {id, name, price, image} — no qty, a
     product is either saved or it isn't.

     Every mutation dispatches a `favs:change` CustomEvent on `document`:

       document.addEventListener("favs:change", (e) => {
         e.detail.reason   // "add" | "remove" | "clear" | "init"
         e.detail.product  // the item involved (absent for clear/init)
         e.detail.items    // full array after the change
         e.detail.count    // number saved
       });

     Before this the heart button on every product card was inert markup —
     184 of them across 7 pages, with no handler anywhere in this file.
     --------------------------------------------------------------- */
  const FAVS_KEY = "abuauf:favs";

  /*
   * Seeded on a first-ever visit only, exactly like CART_SEED and for the
   * same reason: my-account-favorites.html used to hard-code six products,
   * so a fresh browser would otherwise land on an empty favourites page and
   * lose the design. These are those same six, by real catalogue id. Once
   * the shopper touches a heart this is never consulted again.
   */
  const FAVS_SEED = [
    { id: "1320", name: "فول سوداني بالشيكولاتة - 100 جم", price: 35.5, image: "images/abuauf/products/2000208000000.webp" },
    { id: "1280", name: "عين جمل مقشر - 100 جم", price: 121, image: "images/abuauf/products/2000079000000.webp" },
    { id: "1287", name: "كاجو محمص ملح جامبو - 100 جم", price: 156, image: "images/abuauf/products/2000404000000.webp" },
    { id: "10573", name: "سودانى كرى كرى بطعم الجبنة -45 جم", price: 17, image: "images/abuauf/products/6223011434013-6.webp" },
    { id: "1288", name: "فستق امريكى ملح - 100 جم", price: 146.5, image: "images/abuauf/products/2000197000000.webp" },
    { id: "1319", name: "فول سودانى بطعم الجبنه - 100 جم", price: 33, image: "images/abuauf/products/Thumb-2000150000000.webp" },
  ];

  const Favs = (function () {
    let items = [];

    function load() {
      try {
        const raw = localStorage.getItem(FAVS_KEY);
        // No key = first ever visit, so seed. An empty array is a shopper who
        // cleared their favourites on purpose — leave it alone.
        items = raw === null ? FAVS_SEED.slice() : JSON.parse(raw);
        if (!Array.isArray(items)) items = [];
      } catch (e) {
        items = [];
      }
    }

    function save() {
      try {
        localStorage.setItem(FAVS_KEY, JSON.stringify(items));
      } catch (e) {
        /* private mode — state still lives for this page view */
      }
    }

    function emit(reason, product) {
      save();
      document.dispatchEvent(
        new CustomEvent("favs:change", {
          detail: { reason: reason, product: product || null, items: items.slice(), count: items.length },
        }),
      );
    }

    return {
      init: function () {
        load();
        emit("init");
      },
      items: function () {
        return items.slice();
      },
      count: function () {
        return items.length;
      },
      has: function (id) {
        return items.some((it) => String(it.id) === String(id));
      },
      add: function (product) {
        if (this.has(product.id)) return this;
        items.push({ id: product.id, name: product.name, price: Number(product.price), image: product.image });
        emit("add", product);
        return this;
      },
      remove: function (id) {
        const i = items.findIndex((x) => String(x.id) === String(id));
        if (i === -1) return this;
        const [gone] = items.splice(i, 1);
        emit("remove", gone);
        return this;
      },
      /* Returns the new state, so callers can react without re-querying. */
      toggle: function (product) {
        if (this.has(product.id)) {
          this.remove(product.id);
          return false;
        }
        this.add(product);
        return true;
      },
      clear: function () {
        items = [];
        emit("clear");
        return this;
      },
    };
  })();

  window.abuaufFavs = Favs;

  /* ---------------------------------------------------------------
     Recently viewed — window.abuaufRecent, localStorage `abuauf:recent`.

     Same store contract as Cart and Favs: load once, mutate through one
     object, persist to localStorage, broadcast a `recent:change`
     CustomEvent on every write. No seed data, unlike Cart/Favs — those
     exist so a first-ever visit is not empty by design; a shopper who has
     genuinely viewed nothing yet SHOULD see nothing here.

     Holds each product's own id/name/price/image, captured off the page's
     `[data-record-view]` host at view time (via `productFrom`, the same
     helper the cart uses) rather than a bare id resolved against
     catalog.json later. `loadCatalog()` is documented as the ONE feature
     that fetches the catalogue, and everything else works from file:// —
     keeping this store self-contained, like the cart and favourites cards,
     means the "previously seen" rail does not quietly become a second
     fetch dependency.
     --------------------------------------------------------------- */
  const RECENT_KEY = "abuauf:recent";
  const RECENT_MAX = 12;

  const Recent = (function () {
    let items = [];

    function load() {
      try {
        const raw = localStorage.getItem(RECENT_KEY);
        items = raw === null ? [] : JSON.parse(raw);
        if (!Array.isArray(items)) items = [];
      } catch (e) {
        items = [];
      }
    }

    function save() {
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(items));
      } catch (e) {
        /* private mode — state still lives for this page view */
      }
    }

    function emit(reason) {
      save();
      document.dispatchEvent(
        new CustomEvent("recent:change", {
          detail: { reason: reason, items: items.slice(), count: items.length },
        }),
      );
    }

    return {
      init: function () {
        load();
      },
      items: function () {
        return items.slice();
      },
      // Most-recently-viewed first, with `id` excluded — a product's own
      // page must never list itself among "شاهدت هذا مؤخراً".
      exclude: function (id) {
        return items.filter((x) => String(x.id) !== String(id));
      },
      add: function (product) {
        if (!product || !product.id) return this;
        items = items.filter((x) => String(x.id) !== String(product.id));
        items.unshift({
          id: product.id,
          name: product.name,
          price: Number(product.price) || 0,
          image: product.image,
          sizes: product.sizes || 0,
          hasGift: !!product.hasGift,
        });
        if (items.length > RECENT_MAX) items.length = RECENT_MAX;
        emit("add");
        return this;
      },
      clear: function () {
        items = [];
        emit("clear");
        return this;
      },
    };
  })();

  window.abuaufRecent = Recent;

  /* ---------------------------------------------------------------
     Demo auth

     A local stand-in for a real session so the account and favourites
     flows can actually be walked end to end. Same contract as the two
     stores above: localStorage, no fetch, an `auth:change` event.

     THIS IS NOT AUTHENTICATION. The credentials are hard-coded below and
     printed on the sign-in page; the check happens in client-side JS that
     anyone can read. It exists so the logged-in chrome and the favourites
     flow are demonstrable in a static export. **Rip this out and replace it
     with the real backend before launch** — see DESIGN-NOTES.
     --------------------------------------------------------------- */
  const AUTH_KEY = "abuauf:auth";
  const PENDING_KEY = "abuauf:authPending";
  // Passwordless now (Ahmed, 2026-08-04): sign-in is a mobile number then an
  // OTP. This is still a static export with no SMS backend, so verification is
  // a stand-in — any mobile is accepted and any well-formed 6-digit code passes
  // (the on-screen "test code" hint was removed, Ahmed 2026-08-04). Rip this out
  // with the rest of the demo auth before launch (DESIGN-NOTES).
  const DEMO_USER = {
    email: "demo@abuauf.com",
    name: "محمد عادل",
    nameEn: "Mohamed Adel",
    mobile: "01000000000",
  };

  /* The Google account the demo "sign in with Google" returns. It deliberately
     carries NO mobile: Google never hands one back, and that absence is the
     whole reason complete-mobile.html exists. `mobile: ""` is the case the
     real integration must handle too, so the demo models it rather than
     quietly seeding a number that would skip the page under test. */
  const DEMO_GOOGLE = {
    email: "mohamed.adel@gmail.com",
    name: "محمد عادل",
    nameEn: "Mohamed Adel",
    mobile: "",
  };

  const Auth = (function () {
    let user = null;

    function emit(reason) {
      try {
        if (user) localStorage.setItem(AUTH_KEY, JSON.stringify(user));
        else localStorage.removeItem(AUTH_KEY);
      } catch (e) {
        /* private mode — the session still holds for this page view */
      }
      document.dispatchEvent(
        new CustomEvent("auth:change", { detail: { reason: reason, user: user } }),
      );
    }

    // A pending flow survives the hop to the OTP page (which is a separate
    // document), so the verify page knows the mobile, the mode and where to
    // return afterwards.
    function readPending() {
      try {
        return JSON.parse(localStorage.getItem(PENDING_KEY) || "null");
      } catch (e) {
        return null;
      }
    }
    function writePending(p) {
      try {
        if (p) localStorage.setItem(PENDING_KEY, JSON.stringify(p));
        else localStorage.removeItem(PENDING_KEY);
      } catch (e) {
        /* ignore */
      }
    }

    return {
      demo: DEMO_USER,
      init: function () {
        try {
          const raw = localStorage.getItem(AUTH_KEY);
          user = raw ? JSON.parse(raw) : null;
        } catch (e) {
          user = null;
        }
        emit("init");
      },
      user: function () {
        return user ? Object.assign({}, user) : null;
      },
      isAuthed: function () {
        return !!user;
      },
      pending: readPending,
      /* Passwordless login: stash the mobile (and where to return afterwards)
         and hand off to the OTP page, which is the real gate. */
      startLogin: function (mobile, next) {
        const p = { mode: "login", mobile: String(mobile || "").trim(), next: next || "" };
        writePending(p);
        return p;
      },
      /* Google sign-in. The provider gives back a verified email and a name
         and never a phone number, so the pending record starts WITHOUT a
         mobile and `needsMobile` says so. The caller routes on that flag —
         complete-mobile.html when it is true, straight to the OTP when the
         account already has a number on file. Splitting the decision out
         here keeps it one rule rather than one per sign-in button. */
      startGoogle: function (profile, next) {
        const prof = profile || {};
        const mobile = String(prof.mobile || "").trim();
        const p = {
          mode: "google",
          next: next || "",
          provider: "google",
          name: String(prof.name || "").trim(),
          nameEn: String(prof.nameEn || "").trim(),
          email: String(prof.email || "").trim(),
          mobile: mobile,
          needsMobile: !mobile,
        };
        writePending(p);
        return p;
      },
      /* Attach the mobile the shopper just typed to the pending flow, so the
         shared OTP page verifies THAT number. Returns the updated record, or
         null when there is no flow to attach it to. */
      setPendingMobile: function (mobile) {
        const p = readPending();
        if (!p) return null;
        p.mobile = String(mobile || "").trim();
        p.needsMobile = false;
        writePending(p);
        return p;
      },
      /* The personal info complete-mobile.html collects alongside the
         number (names, date of birth, gender). Carried on the pending record
         so verifyOtp builds the account from what the shopper confirmed,
         not from the raw Google profile. */
      setPendingProfile: function (info) {
        const p = readPending();
        if (!p) return null;
        const d = info || {};
        p.firstName = String(d.firstName || "").trim();
        p.lastName = String(d.lastName || "").trim();
        p.dob = d.dob || null;
        p.gender = d.gender || "";
        writePending(p);
        return p;
      },
      startRegister: function (data, next) {
        const p = {
          mode: "register",
          next: next || "",
          firstName: String(data.firstName || "").trim(),
          lastName: String(data.lastName || "").trim(),
          mobile: String(data.mobile || "").trim(),
          email: String(data.email || "").trim(),
          // Where the OTP was sent: "whatsapp" (the mobile) or "email".
          channel: data.channel === "email" ? "email" : "whatsapp",
        };
        writePending(p);
        return p;
      },
      /* Verify the OTP against the pending flow. On success the user is signed
         in — created from the pending record on register, with the email left
         UNVERIFIED so the dashboard can prompt for it — and pending is cleared.
         Returns { ok, next } / { ok:false, reason }. */
      verifyOtp: function (code) {
        const p = readPending();
        if (!p) return { ok: false, reason: "no-pending" };
        // No SMS backend: any well-formed 6-digit code passes (demo).
        if (!/^\d{6}$/.test(String(code || "").trim())) return { ok: false, reason: "bad-otp" };
        if (p.mode === "google") {
          // The email arrived verified from the provider, so there is no
          // dashboard email prompt for a Google account — only the mobile
          // needed proving, and this OTP is what proved it.
          // Prefer the names the shopper confirmed on complete-mobile over
          // the raw provider name.
          const gFull = [p.firstName, p.lastName].filter(Boolean).join(" ") || p.name || DEMO_GOOGLE.name;
          user = {
            name: p.firstName || gFull,
            full: gFull,
            nameEn: p.nameEn || DEMO_GOOGLE.nameEn,
            dob: p.dob || null,
            gender: p.gender || "",
            email: p.email || "",
            mobile: p.mobile,
            provider: "google",
            emailVerified: true,
          };
        } else if (p.mode === "register") {
          const full = [p.firstName, p.lastName].filter(Boolean).join(" ") || DEMO_USER.name;
          user = {
            name: p.firstName || DEMO_USER.name,
            full: full,
            nameEn: DEMO_USER.nameEn,
            email: p.email || "",
            mobile: p.mobile,
            // A code sent by email proves the email, so the dashboard's
            // verify-your-email prompt has nothing left to ask.
            emailVerified: p.channel === "email",
          };
        } else {
          user = {
            name: DEMO_USER.name,
            full: DEMO_USER.name,
            nameEn: DEMO_USER.nameEn,
            email: DEMO_USER.email,
            mobile: p.mobile || DEMO_USER.mobile,
            emailVerified: true,
          };
        }
        writePending(null);
        emit("login");
        return { ok: true, next: p.next || "" };
      },
      /* Mark the signed-in user's email verified — the dashboard banner. */
      verifyEmail: function () {
        if (!user) return false;
        user.emailVerified = true;
        emit("email-verified");
        return true;
      },
      logout: function () {
        user = null;
        writePending(null);
        emit("logout");
        return this;
      },
    };
  })();

  window.abuaufAuth = Auth;

  /* Read a product off the nearest [data-product] element. */
  function productFrom(el) {
    const host = el.closest("[data-product]");
    if (!host) return null;
    const d = host.dataset;
    if (!d.id || !d.name) return null;
    // `sizes` is the number of real SKUs the product is sold as, emitted by the
    // build only when there is a genuine choice (>= 2). It rides along so a
    // card rendered from stored data — the recently-viewed rail — knows to
    // route to the choice rather than offer an add.
    return {
      id: d.id,
      name: d.name,
      price: Number(d.price) || 0,
      image: d.image || "",
      sizes: Number(d.sizes) || 0,
      // `data-has-gift`: the product carries a free-gift offer. Off the page
      // that offers the choice it routes there, like a multi-size product;
      // on it, the checked [data-gift-option] is the gift that rides along.
      hasGift: "hasGift" in d,
      gift: giftFrom(host),
    };
  }

  function giftFrom(host) {
    const pick = host.querySelector("[data-gift-option]:checked");
    if (!pick) return null;
    return { id: pick.dataset.giftId, name: pick.dataset.giftName, image: pick.dataset.giftImage };
  }

  const egp = (n) => "EGP " + (Math.round(n * 100) / 100).toFixed(2);

  /* ---------------------------------------------------------------
     Language switcher

     Flips `dir` and `lang` on <html> so the RTL↔LTR layout can actually be
     exercised, and remembers the choice across pages via localStorage.

     It does NOT translate copy. Every string in this build is Arabic — there
     is no English content to switch to, and machine-translating the client's
     store into English would be inventing copy. So English mode is an
     honest direction/layout test: the writing direction, logical properties
     and mirrored components all flip, the words do not. Real bilingual
     support is a separate piece of work needing English copy (DESIGN-NOTES).
     --------------------------------------------------------------- */
  const LANG_KEY = "abuauf:lang";

  function applyLang(code) {
    const l = LANGS.find((x) => x.code === code) || LANGS[1];
    const c = currentCountry();
    document.documentElement.setAttribute("lang", l.code);
    document.documentElement.setAttribute("dir", l.dir);
    document.querySelectorAll("[data-lang-label]").forEach((el) => {
      el.textContent = l.code === "ar" ? c.short + " (العربية)" : c.en + " (English)";
    });
    document.querySelectorAll("[data-country-flag]").forEach((el) => {
      el.src = c.flag;
    });
    // Every language button names the language you are NOT in.
    document.querySelectorAll("[data-lang-toggle]").forEach((el) => {
      el.setAttribute("lang", l.code === "ar" ? "en" : "ar");
      const name = el.querySelector("[data-lang-name]");
      if (name) name.outerHTML = langNameHTML();
    });
    try {
      localStorage.setItem(LANG_KEY, l.code);
    } catch (e) {
      /* private mode — the toggle still works for this page view */
    }
  }

  /*
   * Re-render the JS-injected chrome in the new language and swap product
   * titles to the English names that already exist in catalog.json. Body copy
   * baked into the page stays Arabic — there is no English source for it.
   */
  /* Apply the current language to build-time page content: the catalogue's
     real English product names, then the exact-match dictionary pass.

     Split out of repaintForLang() so it can ALSO run on first paint. Without
     that, opening any page with English already stored left every build-time
     string in Arabic — the JS-injected chrome came out English because it is
     rendered through t() at render time, but translateDocument() only ever
     ran on a toggle click, never on load. So the language appeared to change
     on the page you clicked and then half-revert on every page you navigated
     to. */
  function applyLangToContent() {
    // data-name is Arabic, data-name-en is the catalogue's real English
    // name. Nothing invented here.
    const en = currentLang() === "en";
    document.querySelectorAll("[data-product][data-name-en]").forEach((card) => {
      const target = card.querySelector("[data-product-title]");
      if (!target) return;
      target.textContent = en ? card.dataset.nameEn : card.dataset.name;
    });
    translateDocument();
  }

  function repaintForLang() {
    const header = document.getElementById("site-header");
    const footer = document.getElementById("site-footer");
    const overlays = document.getElementById("site-overlays");
    if (header) header.innerHTML = headerHTML();
    if (footer) footer.innerHTML = footerHTML();
    if (overlays) overlays.innerHTML = overlaysHTML();
    paintTabs("");

    applyLangToContent();

    initMegaMenu();
    // The strip is rebuilt with the header, so its labels need re-applying at
    // once; without this they stay in the old language for up to a second.
    initFlashSale();
    initLangSwitcher(true);
    window.kInit(document);
    renderCart();
    document.dispatchEvent(new CustomEvent("auth:change", { detail: { reason: "lang", user: Auth.user() } }));
    // Heart aria-labels come from t(), so they have to be re-derived here —
    // repaint replaces the chrome but the cards are build-time markup.
    syncFavButtons();
  }

  function initLangSwitcher(skipApply) {
    if (!skipApply) {
      let stored = "ar";
      try {
        stored = localStorage.getItem(LANG_KEY) || "ar";
      } catch (e) {
        /* ignore */
      }
      applyLang(stored);
    }

    /* The choices live in the locale modal now and commit on تطبيق alone —
       one repaint however much changed. Delegated on document (bound once,
       via the guard below) so it survives the chrome re-render that apply
       itself triggers. */
    if (initLangSwitcher._bound) return;
    initLangSwitcher._bound = true;
    document.addEventListener("click", (e) => {
      // One tap, no popup: the top-bar button names the other language.
      if (e.target.closest("[data-lang-toggle]")) {
        applyLang(currentLang() === "ar" ? "en" : "ar");
        repaintForLang();
        return;
      }
      // Opening the sheet starts from where the shopper is: the current
      // country picked, the button asleep. A pick left unapplied last time
      // must not reopen as if it were chosen.
      if (e.target.closest('[data-open="locale"]')) {
        const sheet = document.querySelector('[data-sheet="locale"]');
        if (sheet) {
          sheet.querySelectorAll('input[name="locale-country"]').forEach((r) => (r.checked = r.value === currentCountry().code));
          sheet.querySelector("[data-locale-apply]").disabled = true;
        }
        return;
      }
      const apply = e.target.closest("[data-locale-apply]");
      if (!apply || apply.disabled) return;
      const country = apply.closest('[data-sheet="locale"]').querySelector('input[name="locale-country"]:checked');
      if (!country || country.value === currentCountry().code) return;
      // Each country is its own store: go there. Until the client gives the
      // address (COUNTRY_SITES, DESIGN-NOTES §1), switch the country here.
      const url = COUNTRY_SITES[country.value];
      if (url) {
        location.href = url;
        return;
      }
      try {
        localStorage.setItem(COUNTRY_KEY, country.value);
      } catch (err) {
        /* ignore */
      }
      closeOverlay();
      applyLang(currentLang());
      repaintForLang();
      toast("تم تغيير الدولة");
    });
    document.addEventListener("change", (e) => {
      if (!e.target.matches || !e.target.matches('[data-sheet="locale"] input[name="locale-country"]')) return;
      const btn = e.target.closest('[data-sheet="locale"]').querySelector("[data-locale-apply]");
      if (btn) btn.disabled = e.target.value === currentCountry().code;
    });
  }

  /* ---------------------------------------------------------------
     Cart rendering — drawer body, badge, cart page

     Everything here is a pure function of Cart state and re-runs on
     `cart:change`. Nothing mutates state; the handlers below do that.
     --------------------------------------------------------------- */
  const DELIVERY_FEE = 30;
  const MIN_ORDER = 150;
  /* Free delivery above this basket subtotal (Ahmed, 2026-08-02). The cart's
     progress bar counts up to it, and renderCart zeroes the delivery fee — and
     therefore the total — the moment it is reached, so the bar is a real
     incentive rather than decoration. */
  const FREE_SHIP = 500;

  /* ---------------------------------------------------------------
     Fly-to-target

     Clones a bit of the page, arcs it to a destination, and resolves when it
     lands. Used for add-to-cart (the product image flies to the cart) and for
     favouriting (a heart flies to the account button).

     Deliberately a ghost clone on `position: fixed` rather than moving the
     real node: the real card must stay put and keep working, and a fixed
     ghost is immune to whatever scroll container it started in.
     --------------------------------------------------------------- */
  const reduceMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let badgeHold = 0;

  /*
   * Directional roll for a counter. The new value slides in from below on an
   * increment and from above on a decrement, so the motion itself says which
   * way the number went — a swap-and-pulse only says "something changed".
   * The write happens unconditionally; only the motion is optional, so
   * reduced-motion users get the same truth without the ride.
   */
  function rollTo(el, value, dir) {
    const next = String(value);
    const prev = el.textContent;
    if (prev === next) return;
    el.textContent = next;
    if (reduceMotion()) return;
    if (dir === undefined) dir = (parseFloat(next) || 0) >= (parseFloat(prev) || 0) ? 1 : -1;
    /* Odometer (Mark, 2026-12-28): the old number rolls out one way while the
       new one rolls in behind it, both drawn by ::before/::after in
       styles.css ([data-roll]) off two attributes. The element's own text is
       written FIRST and stays the single truth — every reader that parses
       textContent keeps working mid-animation; the real glyphs are only
       painted transparent while the pseudo pair plays. */
    // Drop any roll still playing BEFORE reading the ink: mid-roll the text
    // is painted transparent, and reading it then made the next roll invisible.
    el.removeAttribute("data-roll");
    el.style.setProperty("--roll-ink", getComputedStyle(el).color);
    el.dataset.rollFrom = prev;
    el.dataset.rollTo = next;
    void el.offsetWidth; // restart on rapid presses
    el.setAttribute("data-roll", dir < 0 ? "down" : "up");
    clearTimeout(el._rollT);
    el._rollT = setTimeout(() => el.removeAttribute("data-roll"), 340);
  }

  function syncCartBadges() {
    const n = Cart.count();
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      const old = parseInt(el.textContent, 10) || 0;
      // Only a badge the shopper can currently see earns the roll — animating
      // inside a hidden badge, or on first paint, is motion with no witness.
      if (el.hidden || !el.offsetParent || old === n) el.textContent = n;
      else rollTo(el, n, n > old ? 1 : -1);
      el.hidden = n === 0;
    });
  }

  /* The catch: the destination dips under the landing's weight and springs
     back. Deliberately smaller travel than pulse() — it plays on the whole
     48px cart button, where a 1.28 spike reads as a glitch, not a catch. */
  function squash(el) {
    if (!el || reduceMotion() || !el.animate) return;
    el.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(0.9)", offset: 0.3 },
        { transform: "scale(1.06)", offset: 0.65 },
        { transform: "scale(1)" },
      ],
      { duration: 360, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    );
  }

  /* A short scale pulse on the destination, so the landing is felt. */
  function pulse(el) {
    if (!el || reduceMotion() || !el.animate) return;
    el.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.28)", offset: 0.4 },
        { transform: "scale(0.94)", offset: 0.72 },
        { transform: "scale(1)" },
      ],
      { duration: 420, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
    );
  }

  /* A small burst from the centre of `el` — the "you just saved money" beat on
     the wallet toggle. Deliberately modest: a dozen 6px dots on the brand
     greens over roughly half a second, no sound, no full-screen confetti. It
     marks a discount on a shopping cart, not a prize.

     Fixed-position particles appended to <body>, like the fly-to-cart ghost,
     so no ancestor's overflow can clip them — the toggle sits inside the
     summary column, which is exactly the kind of box that would. They are
     removed on their own animation end, and the wrapper is pointer-events:none
     so it can never swallow a click on the switch underneath.

     Skipped entirely under reduced motion, where the toast is the whole
     feedback. Also skipped when Element.animate is missing rather than
     hand-rolling a fallback: this is decoration, and its absence costs the
     shopper nothing. */
  function celebrate(el) {
    if (!el || reduceMotion() || !el.animate) return;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const wrap = document.createElement("div");
    wrap.style.cssText =
      "position:fixed;left:0;top:0;width:0;height:0;z-index:120;pointer-events:none";
    const colors = ["#185039", "#185039", "#346853", "#EDC843", "#ffffff"];
    for (let i = 0; i < 12; i++) {
      const dot = document.createElement("span");
      const angle = (Math.PI * 2 * i) / 12 + Math.random() * 0.4;
      const dist = 46 + Math.random() * 38;
      dot.style.cssText =
        "position:fixed;width:6px;height:6px;border-radius:9999px;left:" +
        cx + "px;top:" + cy + "px;background:" + colors[i % colors.length];
      wrap.appendChild(dot);
      dot.animate(
        [
          { transform: "translate(-50%,-50%) scale(0.4)", opacity: 1 },
          {
            transform:
              "translate(calc(-50% + " + Math.cos(angle) * dist + "px), calc(-50% + " +
              Math.sin(angle) * dist + "px)) scale(1)",
            opacity: 1,
            offset: 0.55,
          },
          {
            transform:
              "translate(calc(-50% + " + Math.cos(angle) * (dist + 16) + "px), calc(-50% + " +
              Math.sin(angle) * (dist + 16) + "px)) scale(0.3)",
            opacity: 0,
          },
        ],
        { duration: 520 + Math.random() * 220, easing: "cubic-bezier(0.2,0.8,0.2,1)" },
      );
    }
    document.body.appendChild(wrap);
    setTimeout(() => wrap.remove(), 900);
    pulse(el);
  }

  /*
   * `ghostHTML` overrides what flies; by default the source element is cloned.
   * Resolves as soon as the ghost lands (or immediately when motion is
   * reduced / the geometry is unusable), so callers can chain the landing
   * beat without caring which happened.
   *
   * The flight is two staged movements, not one:
   *
   *   1. PICK UP — the ghost stays exactly where the source is and condenses
   *      into a small rounded, shadowed white tile. The product visibly
   *      gathers into something pocket-sized before anything is thrown.
   *   2. THROW — the tile arcs to the target and shrinks the rest of the way
   *      into the cart, carrying its gathered scale the whole distance.
   *
   * Splitting them is the whole reason this reads as smooth. One keyframe
   * list that both gathers and travels has to compromise its easing across the
   * two, and the throw ends up starting before the eye has found the thing
   * being thrown — which is exactly what the single-stage version did.
   *
   * opts.card   — draw the tile chrome. Hearts fly bare (opts omitted).
   * opts.tag    — small text chip riding along with the tile, e.g. "+1".
   */
  function flyTo(sourceEl, targetEl, ghostHTML, opts) {
    opts = opts || {};
    if (!sourceEl || !targetEl || reduceMotion() || !document.body.animate) {
      return Promise.resolve(false);
    }
    const s = sourceEl.getBoundingClientRect();
    const t = targetEl.getBoundingClientRect();
    if (!s.width || !s.height || !t.width) return Promise.resolve(false);

    const ghost = document.createElement("div");
    ghost.className = "fly-ghost" + (opts.card ? " fly-ghost--card" : "");
    ghost.style.cssText =
      "position:fixed;z-index:200;pointer-events:none;left:" +
      s.left + "px;top:" + s.top + "px;width:" + s.width + "px;height:" + s.height + "px;";

    /* The plate is a separate node from the ghost so the two stages never
       fight over one transform: the plate owns the pick-up scale (a CSS
       transition), the ghost owns the travel (a WAAPI animation). */
    const plate = document.createElement("div");
    plate.className = "fly-ghost__plate";
    if (ghostHTML) plate.innerHTML = ghostHTML;
    else {
      const clone = sourceEl.cloneNode(true);
      clone.removeAttribute("id");
      clone.style.width = "100%";
      clone.style.height = "100%";
      plate.appendChild(clone);
    }
    ghost.appendChild(plate);
    if (opts.tag) {
      const tag = document.createElement("span");
      tag.className = "fly-ghost__tag latin";
      tag.textContent = opts.tag;
      ghost.appendChild(tag);
    }
    document.body.appendChild(ghost);

    /*
     * Clamp the destination into the viewport.
     *
     * Normally the cart button is on screen wherever you are on the page:
     * [data-sticky-actions] goes position:fixed once you scroll and parks it
     * at top 68. But that only happens on a scroll *handler*, so there is a
     * window — a click landing in the same tick as a programmatic scroll, or
     * any page without that bar — where the only cart button is the masthead
     * one, sitting a thousand-odd pixels above the viewport. Measured at -1514
     * from the home page's first rail. Unclamped, the item is thrown off the
     * top of the screen and the shopper sees nothing but the badge tick.
     * Clamping keeps the heading and stops the item at the edge instead; when
     * the target is already visible this is inert.
     */
    const edge = 24;
    const tx = t.left + t.width / 2;
    const ty = Math.min(Math.max(t.top + t.height / 2, edge), window.innerHeight - edge);

    const dx = tx - (s.left + s.width / 2);
    const dy = ty - (s.top + s.height / 2);
    // Arc height scales with distance but is capped, so a short hop does not
    // loop absurdly and a long one still reads as a throw rather than a slide.
    const lift = Math.min(160, Math.hypot(dx, dy) * 0.32) + 40;

    const pickupMs = opts.card ? 230 : 0;
    const flightMs = 700;

    /* Force a style flush so the transition has a resolved start value to
       move away from. Deliberately NOT requestAnimationFrame: rAF does not
       fire in a backgrounded tab, so the pick-up would be skipped there and
       could then land *after* the throw had already removed the class. */
    if (pickupMs) {
      void ghost.offsetWidth;
      ghost.classList.add("is-picked");
    }

    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        ghost.remove();
        resolve(true);
      };

      const throwIt = () => {
        // `is-picked` deliberately STAYS on for the whole flight. It is what
        // holds the plate at its gathered-up scale, and dropping it here would
        // ease the tile back to full size just as it starts travelling — the
        // ghost would visibly swell in mid-air. The ghost's own scale keyframes
        // multiply with the plate's, so the tile keeps shrinking all the way
        // into the cart.
        //
        // The path is SAMPLED, not three-point. WAAPI interpolates keyframes
        // linearly in transform space, so with only start/apex/end the "arc"
        // was two straight lines with a corner at the apex — visible on every
        // long throw. Sixteen samples along a real parabola cost nothing and
        // the corner disappears. Time-easing rides on the sample spacing
        // (easeInOut on p), so the overall easing stays: gathers speed,
        // crests, decelerates into the cart.
        const N = 16;
        const frames = [];
        for (let i = 0; i <= N; i++) {
          const t = i / N;
          const p = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const x = dx * p;
          // sin(pi*p) peaks at exactly `lift` mid-flight and lands at 0 — the
          // same arc height the old apex keyframe had, without its corner.
          const y = dy * p - lift * Math.sin(Math.PI * p);
          const scale = 1 - 0.84 * p;
          // A held tilt against the direction of travel, righting itself on
          // approach — reads as carried momentum rather than a spin.
          const rot = -7 * Math.sin(Math.PI * p) + 4 * p;
          frames.push({
            transform:
              "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) " +
              "scale(" + scale.toFixed(3) + ") rotate(" + rot.toFixed(2) + "deg)",
            // Stay fully present for most of the flight; only melt into the
            // cart over the last fifth so the landing is crisp, not a fade-out
            // that starts mid-air.
            opacity: p < 0.8 ? 1 : 1 - ((p - 0.8) / 0.2) * 0.85,
            offset: t,
          });
        }
        const anim = ghost.animate(frames, {
          duration: flightMs, easing: "linear", fill: "forwards",
        });
        anim.onfinish = finish;
      };

      setTimeout(throwIt, pickupMs);
      // Belt and braces: if the tab is backgrounded the animation may never
      // fire onfinish, and a stranded ghost would sit over the page forever.
      setTimeout(finish, pickupMs + flightMs + 700);
    });
  }

  /* The visible cart button for the current breakpoint: the masthead's on
     desktop, the bottom nav's tab on phones. Both exist in the DOM at all
     times; only one is laid out. The visibility test is for the nav, which
     steps aside for the product page's buy bar: a ghost thrown at a tab that
     is off screen lands nowhere, so there is no flight and the count simply
     changes. */
  function visibleCartButton() {
    return (
      [...document.querySelectorAll('[data-open="cart"]')].find(
        (b) => b.getBoundingClientRect().width > 0 && getComputedStyle(b).visibility !== "hidden",
      ) || null
    );
  }

  function visibleAccountTarget() {
    return (
      [...document.querySelectorAll("[data-fav-target], [data-account-link]")].find(
        (b) => b.getBoundingClientRect().width > 0,
      ) || null
    );
  }

  /*
   * Empty cart.
   *
   * Was a bare centred <p> reading "سلتك فارغة." — a dead end with nothing to
   * look at and nowhere to go, in a container otherwise sized for a list.
   * Built to the SAME shape as the favourites empty state (glyph, heading,
   * one supporting line, one CTA) and reusing its exact CTA label, so the two
   * empty states in this build read as one idea rather than two designs.
   *
   * It renders in three places — the drawer, the cart page and (since the
   * checkout summary started reading the store) the checkout aside — so it is
   * built to survive a ~340px column: nothing here has a fixed width.
   */
  function cartEmptyHTML() {
    return (
      '<div class="cart-empty flex flex-col items-center gap-2 px-4 py-12 text-center">' +
      '<span class="cart-empty__badge place-items-center grid bg-interaction-base mb-1 rounded-full text-cta size-16">' +
      '<span class="w-8 h-8">' + ICON.cart + "</span>" +
      "</span>" +
      '<p class="font-bold text-[#062A1C] text-lg">' + esc(t("سلتك فارغة")) + "</p>" +
      '<p class="max-w-[30ch] text-neutral-secondary text-sm leading-6">' +
      esc(t("المنتجات اللي تضيفها هتظهر هنا.")) + "</p>" +
      '<a href="shop.html" class="btn-std btn-elevate flex justify-center items-center bg-cta hover:bg-cta-hover mt-3 px-6 rounded-full font-semibold text-white transition-colors">' +
      esc(t("تصفح المنتجات")) + "</a>" +
      "</div>"
    );
  }

  /* The contents of an offer line — "سادة ×2 · فراولة ×2". Each entry is
     its own nowrap run so a long mix wraps between flavours, never inside one,
     and the count sits in its own LTR span (the bidi note in CLAUDE.md). */
  function offerMixHTML(it) {
    if (!it.mix || !it.mix.length) return "";
    return (
      '<p class="flex flex-wrap gap-x-2 gap-y-0.5 text-neutral-secondary text-xs leading-5" data-line-mix>' +
      it.mix
        .map(
          (m) =>
            '<span class="whitespace-nowrap">' + esc(t(m.name)) +
            ' <span class="latin" dir="ltr">×' + esc(String(m.qty)) + "</span></span>",
        )
        .join("") +
      "</p>"
    );
  }

  /* The free gift riding on a line — "🎁 هدية مجانية: بن أبو عوف ×2". One
     per pack, so the count is the line's own quantity. Lives in a
     [data-line-gift] slot that renderCart refills, because the gift can change
     on a line that already exists (initGiftOffer → Cart.setGift). */
  function giftLineHTML(it) {
    if (!it.gift) return "";
    return (
      '<p class="flex items-start gap-1.5 text-xs leading-5">' +
      '<span class="mt-0.5 w-4 h-4 text-cta shrink-0" aria-hidden="true">' + ICON.gift + "</span>" +
      '<span class="min-w-0"><span class="font-bold text-primary">' + esc(t("هدية مجانية")) + ":</span> " +
      '<span class="text-[#062A1C]">' + esc(t(it.gift.name)) + "</span> " +
      '<span class="latin" dir="ltr">×' + esc(String(it.qty)) + "</span></span></p>"
    );
  }

  /* The drawer / sheet line (Ahmed, 2026-12-22: "more compact in height"):
     one row — 56px photo, name with its price under it, stepper — about 78px
     against the cart page's 128. Same hooks as the full line below, so the
     keyed reconcile updates either without knowing which it has. */
  function cartLineCompactHTML(it) {
    return `
      <div class="flex items-center gap-3 py-2.5 border-neutral-divider border-b last:border-b-0" data-cart-line data-id="${esc(String(it.id))}">
        <img src="${esc(it.image)}" alt="" class="bg-interaction-base p-1 rounded-xl w-14 h-14 object-contain shrink-0" />
        <div class="flex flex-col flex-1 min-w-0">
          <p class="font-semibold text-[#062A1C] text-sm leading-5 line-clamp-2">${esc(it.name)}</p>
          ${offerMixHTML(it)}
          <div data-line-gift class="empty:hidden">${giftLineHTML(it)}</div>
          <span data-line-total class="self-start font-bold text-primary text-sm leading-5 latin">${egp(it.price * it.qty)}</span>
        </div>
        <div data-cart-stepper role="group" aria-label="${esc(t("العدد"))}" class="mini-stepper shrink-0">
          <button type="button" data-cart-step="-1" data-line-dec aria-label="إنقاص" class="mini-step"><span data-line-dec-minus>${ICON.minus}</span><span data-line-dec-trash hidden>${ICON.trash}</span></button>
          <span data-line-qty-num class="latin">${it.qty}</span>
          <button type="button" data-cart-step="1" aria-label="زيادة" class="mini-step mini-step--plus"><span>${ICON.plus}</span></button>
        </div>
      </div>`;
  }

  /* Which suggestions show: never one that is in the basket (Ahmed,
     2026-12-23), so a quantity is changed in one place, its own line. Runs on
     every cart:change. Added from the rail, the card fades and its neighbours
     slide into the gap; removed from the basket, it comes back. */
  function syncUpsell(opening) {
    const box = document.querySelector("[data-upsell]");
    if (!box) return;
    const track = box.querySelector("[data-upsell-track]");
    const cards = [...box.querySelectorAll("[data-product]")];
    const live = !opening && openEl && openEl.contains(box) && !box.hidden && !reduceMotion();
    const settle = () => {
      cards.forEach((c) => {
        c.hidden = !!Cart.find(c.dataset.id);
        c.inert = false;
      });
      box.hidden = cards.every((c) => c.hidden);
    };
    const going = cards.filter((c) => !c.hidden && !c.inert && Cart.find(c.dataset.id));
    if (!live || !going.length) {
      // A card still fading is left to its own timer.
      if (opening || !cards.some((c) => c.inert)) settle();
      if (opening && track) track.scrollLeft = 0;
      return;
    }
    going.forEach((card) => {
      const held = card.contains(document.activeElement);
      const next = cards.slice(cards.indexOf(card) + 1).concat(cards).find((c) => c !== card && !c.hidden && !c.inert);
      // inert at once: a second tap must not add a second one.
      card.inert = true;
      card.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.9)" }], { duration: 160, easing: "ease-out", fill: "forwards" });
      setTimeout(() => {
        const was = new Map(cards.filter((c) => !c.hidden).map((c) => [c, c.getBoundingClientRect().left]));
        card.getAnimations().forEach((a) => a.cancel());
        card.inert = false;
        card.hidden = !!Cart.find(card.dataset.id);
        box.hidden = cards.every((c) => c.hidden);
        was.forEach((x, c) => {
          const dx = c.hidden ? 0 : x - c.getBoundingClientRect().left;
          if (dx) c.animate([{ transform: `translateX(${dx}px)` }, { transform: "none" }], { duration: 200, easing: "ease-out" });
        });
        if (held) {
          const to = (next && next.querySelector("[data-add-to-cart]")) || box.closest("[data-drawer]").querySelector("[data-cart-line]:last-child [data-cart-step='1']");
          if (to) to.focus({ preventScroll: true });
        }
      }, 160);
    });
  }

  function cartLineHTML(it) {
    /* On checkout the order is LOCKED (Ahmed, 2026-08-02): no stepper,
       no remove, and a COMPACT row. The shopper has already decided what they
       are buying, so the summary is a receipt to confirm, not an editor to be
       distracted by. Everywhere else — the cart page and the drawer — the full
       editable row below stands. renderCart's in-place update only touches
       [data-line-total] and [data-line-qty], both present here, so the keyed
       reconcile works for either shape. */
    if (isCheckout()) {
      return `
      <div class="flex items-center gap-3 py-2.5 border-neutral-divider border-b last:border-b-0" data-cart-line data-id="${esc(String(it.id))}">
        <img src="${esc(it.image)}" alt="${esc(it.name)}" class="bg-interaction-base shrink-0 p-1 rounded-lg w-12 h-12 object-contain" loading="lazy" />
        <div class="flex flex-col flex-1 min-w-0">
          <p class="font-semibold text-[#062A1C] text-sm line-clamp-1">${esc(it.name)}</p>
          ${offerMixHTML(it)}
          <div data-line-gift class="empty:hidden">${giftLineHTML(it)}</div>
          <!-- "4 × EGP 220.00" (Mark, 2026-12-24): quantity and unit price, so
               the line total beside it explains itself. The run is dir=ltr or
               the multiplication reads backwards in the RTL row. -->
          <p class="text-neutral-secondary text-xs"><span dir="ltr" class="latin"><span data-line-qty>${it.qty}</span> × ${egp(it.price)}</span></p>
        </div>
        <span data-line-total class="font-bold text-primary text-sm latin shrink-0">${egp(it.price * it.qty)}</span>
      </div>`;
    }
    return `
      <div class="flex items-start gap-3 py-4 border-neutral-divider border-b last:border-b-0" data-cart-line data-id="${esc(String(it.id))}">
        <!-- A SQUARE thumb (Mark's review, 2026-12-08), as on the cards and
             the product page: 72px, 96px from sm. It used to stretch to the
             row's height, which made it a tall portrait once the text column
             grew. 72px at 320 still leaves the stepper row its budget
             (DESIGN-NOTES section 7). -->
        <img src="${esc(it.image)}" alt="${esc(it.name)}" class="bg-interaction-base shrink-0 p-1.5 rounded-lg w-[72px] sm:w-24 aspect-square object-contain" />
        <!-- Stacked from the top, not justify-between: the stepper sits right
             under the title (Mark, 2026-12-08) instead of being pushed to the
             foot of the row. No "العدد: n" line — the stepper shows it. -->
        <div class="flex flex-col flex-1 gap-1 min-w-0">
          <div class="flex justify-between items-start gap-2">
            <p class="flex-1 min-w-0 font-semibold text-[#062A1C] text-sm line-clamp-2">${esc(it.name)}</p>
            <span data-line-total class="bg-accent-yellow shrink-0 px-2 py-0.5 rounded font-bold text-[#062A1C] text-xs latin">${egp(it.price * it.qty)}</span>
          </div>
          ${offerMixHTML(it)}
          <div data-line-gift class="empty:hidden">${giftLineHTML(it)}</div>
          <!-- gap-1 until sm: at 320 the stepper (122) + حذف (24) + gap (8)
               came to 154 inside a 141px column, overflowing the row by 13px.
               The tighter gap brings it to 138. The baseline sweep missed
               this because it happened to run against an emptied cart, so no
               line ever rendered.

               flex-wrap because that budget is language-dependent and was
               only ever balanced against the Arabic. "Remove" is about 21px
               wider than "حذف", which put the row 7px over the same 141px
               column in English at 320 — the identical failure, one
               translation later. Wrapping is the fix that does not need
               re-balancing for the next language: the row stays on one line
               wherever it fits (375 and up, both languages) and drops the
               button below the stepper only where it genuinely cannot. -->
          <div class="flex flex-wrap justify-between items-center gap-2 mt-2">
            <!-- p-1, matching the product page counter's uniform 4px inset
                 between container and buttons - the px-2 py-1 it had gave
                 8px sides against 4px verticals and read as a different
                 control. Also 2px narrower, which the 320px budget likes. -->
            <!-- data-cart-stepper is a STYLING hook only (styles.css pins the
                 − … + axis to LTR so it does not mirror in Arabic). The click
                 handling is delegated off [data-cart-step] on the buttons, so
                 this attribute deliberately does not match [data-stepper],
                 which initStepper would bind a second, conflicting handler to. -->
            <div data-cart-stepper role="group" aria-label="${esc(t("العدد"))}" class="mini-stepper">
              <!-- At quantity 1 the − becomes a trash can and removing is what
                   it does (Ahmed, 2026-07-26). The behaviour was already this:
                   the handler removes the line when the step would take it
                   below 1. Only the glyph lied, showing "one fewer" for a press
                   that emptied the row.

                   This replaced a separate حذف text link, which is a real win
                   beyond the tidying: that link was a 24px-wide target on every
                   cart line (DESIGN-NOTES §7), and its width was what pushed
                   the row over its 320px budget and blocked the stepper being
                   grown to 44px. One control instead of two, and the budget
                   back.

                   Both glyphs ship and are toggled, rather than the innerHTML
                   being rewritten: the rows are keyed-reconciled and keep their
                   DOM nodes, so swapping markup under a live row would discard
                   whatever the icon was doing mid-transition. -->
              <button type="button" data-cart-step="-1" data-line-dec aria-label="إنقاص" class="mini-step"><span data-line-dec-minus>${ICON.minus}</span><span data-line-dec-trash hidden>${ICON.trash}</span></button>
              <span class="latin" data-line-qty-num>${it.qty}</span>
              <button type="button" data-cart-step="1" aria-label="زيادة" class="mini-step mini-step--plus"><span>${ICON.plus}</span></button>
          </div>
        </div>
      </div>`;
  }

  /* ---------------------------------------------------------------
     Per-card quantity stepper

     Once a product is in the cart, its card swaps the add button for a
     −/n/+ control, so the second unit is one tap away instead of a re-add
     that gives no feedback. State comes from the same place as everything
     else — the card's `data-id` against the store — so every card for the
     same product on the page (rail + grid + upsell) stays in step, and the
     control survives a reload with no extra persistence.

     Driven off `cart:change`, so a change made in the drawer repaints the
     cards and vice versa.
     --------------------------------------------------------------- */
  function syncCardSteppers(scope) {
    (scope || document).querySelectorAll("[data-card-stepper]").forEach((stepper) => {
      const card = stepper.closest("[data-product]");
      if (!card) return;
      // Sibling lookup, not a card-wide query: on the product page the
      // outer [data-product] host also contains the related-products rail,
      // whose cards have add buttons of their own.
      // Either control can be sitting there: an add button, or the
      // "اختر الحجم" link a multi-size product's card carries instead. Both
      // occupy the same box, so whichever is present is the one to hide when
      // the stepper takes over.
      const addBtn = stepper.parentElement.querySelector("[data-add-to-cart], [data-card-choose]");
      const it = Cart.find(card.dataset.id);
      stepper.hidden = !it;
      if (addBtn) addBtn.hidden = !!it;
      // At 1 the − empties the line, so it shows the bin — same rule, same
      // function, as the cart lines and the product page.
      if (it) syncLineDecrement(stepper, it.qty);
      const num = stepper.querySelector("[data-card-qty]");
      if (it && num && num.textContent !== String(it.qty)) {
        // Rolls in the direction the quantity moved — see rollTo above.
        rollTo(num, it.qty, it.qty > (parseInt(num.textContent, 10) || 0) ? 1 : -1);
      }
    });
  }

  /* ---------------------------------------------------------------
     Checkout option rows, and the two pickers behind them.

     `setOptMeta(key, text, resolved)` is the ONE writer of a row's status
     text. A row is either prompting for a choice it still needs ("اختر الفرع",
     painted as a call to action) or showing the answer. Keeping both states in
     one function is what stops a confirmed branch name from being repainted as
     a prompt by some later handler.
     --------------------------------------------------------------- */
  function setOptMeta(key, text, resolved) {
    document.querySelectorAll('[data-opt-meta="' + key + '"]').forEach((el) => {
      el.textContent = text;
      el.classList.toggle("is-prompt", !resolved);
      el.classList.toggle("is-resolved", !!resolved);
    });
  }

  function optMetaText(key) {
    const el = document.querySelector('[data-opt-meta="' + key + '"]');
    return el ? el.textContent.trim() : "";
  }

  function optMetaResolved(key) {
    const el = document.querySelector('[data-opt-meta="' + key + '"]');
    return !!el && el.classList.contains("is-resolved");
  }

  /* The radio waiting on a picker. A card that needs a picker is NOT the
     answer until the picker confirms (Ahmed, 2026-12-06): with the delivery
     choices collapsed to one visible card, selecting-on-click would leave
     "الاستلام من الفرع / اختر الفرع" standing as the answer after a dismissed
     picker, with no branch behind it. */
  let pendingPick = null;

  function openPicker(key) {
    if (key === "storepicker") initStorePicker();
    if (key === "schedule") renderSchedule();
    openOverlay(key);
    /* Re-measure once the modal is actually on screen. Everything inside a
       hidden overlay has zero width, so the arrows sized during the render
       above would conclude there is nothing to scroll. */
    if (key === "schedule") setTimeout(syncSchedArrows, 60);
  }

  function commitPendingPick() {
    const input = pendingPick;
    pendingPick = null;
    if (!input) return;
    input.checked = true;
    const group = input.closest("[data-choice]");
    if (group) setChoiceCollapsed(group, true);
    syncCheckoutFlow();
  }

  /* Store picker ---------------------------------------------------
     Reads the governorate/branch tree baked into checkout.html at build time
     (see build/pages/checkout.py). Parsed once, lazily, on first open — the
     payload is only needed if the shopper actually picks up in store, and
     parsing 316 branches on every checkout load to serve the minority who do
     is work most visits never use. */
  let storeTree = null;
  function loadStoreTree() {
    if (storeTree) return storeTree;
    const tag = document.querySelector("[data-store-tree]");
    if (!tag) return (storeTree = []);
    try {
      storeTree = JSON.parse(tag.textContent) || [];
    } catch (err) {
      storeTree = [];
    }
    return storeTree;
  }

  let pickedStore = null;

  /* The area <select> lists the chosen governorate's areas, busiest first,
     behind an "all areas" entry; the branch list is the governorate filtered
     to the area. data-store-pick stays the branch's index in its governorate,
     so the pick handler reads the tree the same way whatever the filter. */
  const ALL_AREAS = "all";
  function storeAreas(group) {
    const n = new Map();
    ((group && group.branches) || []).forEach((b) => {
      if (b.r) n.set(b.r, (n.get(b.r) || 0) + 1);
    });
    return [...n.entries()].sort((x, y) => y[1] - x[1]).map((e) => e[0]);
  }
  function fillStoreAreas(govIndex) {
    const area = document.querySelector("[data-store-area]");
    if (!area) return;
    const areas = storeAreas(loadStoreTree()[govIndex]);
    area.innerHTML =
      `<option value="${ALL_AREAS}">${esc(t("كل المناطق"))}</option>` +
      areas.map((a) => `<option value="${esc(a)}">${esc(a)}</option>`).join("");
    area.value = ALL_AREAS;
    // One area (or none) is no choice: keep the field, but do not offer it.
    area.disabled = areas.length < 2;
  }

  function renderStoreList(govIndex, areaName) {
    const list = document.querySelector("[data-store-list]");
    const confirm = document.querySelector("[data-store-confirm]");
    if (!list) return;
    const tree = loadStoreTree();
    const group = tree[govIndex];
    const branches = (group && group.branches) || [];
    pickedStore = null;
    if (confirm) confirm.disabled = true;
    const shown = branches
      .map((b, i) => [b, i])
      .filter(([b]) => !areaName || areaName === ALL_AREAS || b.r === areaName);

    if (!shown.length) {
      // Says what happened rather than rendering nothing — an empty box reads
      // as a broken picker, which is the same failure the search modal's empty
      // state exists to avoid.
      list.innerHTML =
        '<p class="py-6 text-neutral-secondary text-sm text-center">' +
        esc(t("لا توجد فروع في هذه المحافظة")) +
        "</p>";
      return;
    }
    list.innerHTML = shown
      .map(
        ([b, i]) => `
        <button type="button" data-store-pick="${i}"
                class="store-option flex flex-col items-start gap-0.5 bg-white p-3 border border-neutral-divider rounded-xl w-full text-start transition-colors">
          <span class="font-semibold text-[#062A1C] text-sm">${esc(b.t)}</span>
          ${b.a ? `<span class="text-neutral-secondary text-xs leading-5">${esc(b.a)}</span>` : ""}
        </button>`,
      )
      .join("");
    list.scrollTop = 0;
  }

  function initStorePicker() {
    const gov = document.querySelector("[data-store-gov]");
    const area = document.querySelector("[data-store-area]");
    if (!gov || gov.dataset.ready === "true") return;
    gov.dataset.ready = "true";
    const tree = loadStoreTree();
    gov.innerHTML = tree
      .map((g, i) => `<option value="${i}">${esc(g.gov)}</option>`)
      .join("");
    // Open on the shopper's own governorate when the delivery location names
    // one (abuauf:location; spellings differ, so compare folded).
    const loc = readLocation();
    const start = loc
      ? tree.findIndex((g) => fold(g.gov) === fold(loc.city))
      : -1;
    gov.value = String(start > -1 ? start : 0);
    const refresh = () => {
      fillStoreAreas(+gov.value || 0);
      renderStoreList(+gov.value || 0, ALL_AREAS);
    };
    refresh();
    gov.addEventListener("change", refresh);
    if (area)
      area.addEventListener("change", () =>
        renderStoreList(+gov.value || 0, area.value),
      );
  }

  /* Schedule picker ------------------------------------------------
     Slots are in-house placeholder — the client publishes no delivery windows
     anywhere, so these are plausible rather than real (DESIGN-NOTES). The DAYS
     are real and computed from the device clock at open time. */
  /* Per language, for the same reason as the day names: these are picked by
     INDEX and pasted into the row's status text, so a single Arabic array left
     English mode showing "Tuesday 28 July · 12:00 م - 2:00 م" — half a
     sentence in each language. Kept as parallel arrays rather than formatted
     from numbers because ص/م do not map onto AM/PM by a rule worth writing for
     six fixed windows. */
  const SCHED_SLOTS_BY_LANG = {
    ar: [
      "10:00 ص - 12:00 م",
      "12:00 م - 2:00 م",
      "2:00 م - 4:00 م",
      "4:00 م - 6:00 م",
      "6:00 م - 8:00 م",
      "8:00 م - 10:00 م",
    ],
    en: [
      "10:00 AM - 12:00 PM",
      "12:00 PM - 2:00 PM",
      "2:00 PM - 4:00 PM",
      "4:00 PM - 6:00 PM",
      "6:00 PM - 8:00 PM",
      "8:00 PM - 10:00 PM",
    ],
  };
  const schedSlots = () => SCHED_SLOTS_BY_LANG[currentLang()] || SCHED_SLOTS_BY_LANG.ar;
  /* Day and month names per language. These CANNOT go through t(): the strings
     are assembled at runtime from the device clock, so there is no fixed
     Arabic phrase for the dictionary to key on — "الإثنين 27 يوليو" only
     exists on one day of one year. Shipping only the Arabic set left the
     English chips reading "Today, الإثنين 27 يوليو", which is how this was
     caught.

     Deliberately NOT Intl.DateTimeFormat: it resolves against the BROWSER's
     locale, not the site's language toggle, so a visitor on an English OS
     reading the Arabic site would get English day names inside Arabic copy.
     The site's own language has to win. */
  const DAY_NAMES = {
    ar: ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  };
  const MONTH_NAMES = {
    ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
         "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
    en: ["January", "February", "March", "April", "May", "June",
         "July", "August", "September", "October", "November", "December"],
  };

  let pickedDay = null;
  let pickedSlot = null;
  // Survives a gift toggle so a chosen branch is not lost to an unrelated
  // switch — see the restore in the gift handler.
  let savedPickupMeta = "";

  function schedDays() {
    const out = [];
    const lang = currentLang();
    const days = DAY_NAMES[lang] || DAY_NAMES.ar;
    const months = MONTH_NAMES[lang] || MONTH_NAMES.ar;
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      out.push({
        label: i === 0
          ? t("اليوم")
          : days[d.getDay()] + " " + d.getDate() + " " + months[d.getMonth()],
        key: d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(),
      });
    }
    return out;
  }

  /* Day-strip arrows.

     All the arithmetic is done on the ABSOLUTE scroll offset, because RTL
     reports `scrollLeft` as negative in this engine — the same trap that broke
     the product carousels (HANDOFF §4.1) and that `getPos()` there exists to
     paper over. Working in absolute terms means one set of comparisons for
     both directions; only the sign applied to the final scroll differs.

     `dir` is LOGICAL (+1 = further into the strip), so the arrows mean the
     same thing in Arabic and English and the glyphs mirror via rtl:scale-flip. */
  const schedPos = (el) => Math.abs(el.scrollLeft);
  const schedMax = (el) => Math.max(0, el.scrollWidth - el.clientWidth);

  function syncSchedArrows() {
    const strip = document.querySelector("[data-sched-days]");
    if (!strip) return;
    const pos = schedPos(strip);
    const max = schedMax(strip);
    // 2px tolerance: a scrolled strip settles a fraction short of its own
    // maximum, and an arrow that stays lit at the end reads as broken.
    document.querySelectorAll("[data-sched-nav]").forEach((btn) => {
      const dir = +btn.dataset.schedNav;
      const atEnd = dir > 0 ? pos >= max - 2 : pos <= 2;
      btn.disabled = max === 0 || atEnd;
      btn.classList.toggle("is-disabled", btn.disabled);
    });
  }

  function scrollSchedDays(dir) {
    const strip = document.querySelector("[data-sched-days]");
    if (!strip) return;
    const chip = strip.querySelector("[data-sched-day]");
    // Two chips per press — enough to feel like progress, small enough that
    // nothing is skipped past unseen. Falls back to half the strip if the
    // chips have not been measured yet.
    const step = chip
      ? (chip.getBoundingClientRect().width + 8) * 2
      : strip.clientWidth / 2;
    const rtl = document.documentElement.getAttribute("dir") === "rtl";
    strip.scrollBy({ left: (rtl ? -1 : 1) * dir * step, behavior: "smooth" });
  }

  function renderSchedule() {
    const daysBox = document.querySelector("[data-sched-days]");
    const slotsBox = document.querySelector("[data-sched-slots]");
    const confirm = document.querySelector("[data-sched-confirm]");
    if (!daysBox || !slotsBox) return;
    const days = schedDays();
    if (pickedDay === null) pickedDay = 0;
    daysBox.innerHTML = days
      .map(
        (d, i) => `
        <button type="button" data-sched-day="${i}"
                class="sched-chip shrink-0 px-4 py-2 border rounded-full font-semibold text-sm whitespace-nowrap transition-colors${i === pickedDay ? " is-active" : ""}">${esc(d.label)}</button>`,
      )
      .join("");
    slotsBox.innerHTML = schedSlots().map(
      (s, i) => `
        <button type="button" data-sched-slot="${i}"
                class="sched-chip px-3 py-2 border rounded-xl text-sm transition-colors${i === pickedSlot ? " is-active" : ""}">${esc(s)}</button>`,
    ).join("");
    if (confirm) confirm.disabled = pickedSlot === null;

    /* Arrow state is measured AFTER the chips exist, and again on the next
       frame. While the modal is still hidden every width reports 0, so a
       measurement taken at render time concludes the strip does not overflow
       and greys both arrows out permanently — the blueprint calls this out and
       it is the one thing that makes this control look broken on first open. */
    syncSchedArrows();
    requestAnimationFrame(syncSchedArrows);
    if (!daysBox.dataset.navReady) {
      daysBox.dataset.navReady = "1";
      daysBox.addEventListener("scroll", syncSchedArrows, { passive: true });
    }
  }

  /* ---------------------------------------------------------------
     Product-page buy block — the CTA label and the cart-bound stepper.

     Same contract as syncCardSteppers: state is read from the store by the
     host's `data-id`, never held here, so a change made in the drawer, on a
     card, or in another tab's restored cart repaints this block too, and a
     reload restores it with no extra persistence.

     The label is two spans toggled on `hidden`, not one span whose text is
     rewritten, because translateDocument() keys off exact strings and stashes
     the original text node in a WeakMap. Rewriting textContent under it would
     either lose the English on the next language switch or restore the wrong
     Arabic on the way back.
     --------------------------------------------------------------- */
  function syncBuyBlock(scope) {
    (scope || document).querySelectorAll("[data-cart-bound]").forEach((stepper) => {
      const host = stepper.closest("[data-product]");
      if (!host) return;
      const line = Cart.find(host.dataset.id);
      const qty = line ? line.qty : 0;

      /* The DIGIT floors at 1; the STATE does not (Ahmed, 2026-07-26). A
         product page opens on someone who has not decided anything yet, and a
         0 there reads as out of stock — so it rests at 1 even with an empty
         basket. The real quantity still drives everything else below, which is
         what keeps the floor from becoming a lie. */
      const qtyEl = stepper.querySelector("[data-qty]");
      const shown = Math.max(1, qty);
      if (qtyEl) {
        rollTo(qtyEl, shown, shown >= (parseInt(qtyEl.textContent, 10) || 0) ? 1 : -1);
      }

      /* ...and the − button is what tells the two apart, since "1, not in the
         basket" and "1, in the basket" are now drawn with the same digit:

             not in basket   disabled + dimmed, minus glyph
             1 in basket     live, trash glyph
             2+ in basket    live, minus glyph

         So the first + leaves the digit at 1 and still visibly answers the
         press — the − lights up, the ghost flies, the badge ticks. */
      const dec = stepper.querySelector("[data-line-dec]");
      if (dec) {
        dec.disabled = qty === 0;
        dec.classList.toggle("opacity-40", qty === 0);
        syncLineDecrement(stepper, qty);
      }
    });
  }

  /* ---------------------------------------------------------------
     Sticky buy bar (product page)

     A re-CTA that appears once the real buy block has scrolled ABOVE the
     viewport: on the bottom edge on phones, a floating card clear of it from
     lg (Ahmed, 2026-12-22). It owns NO state — its −/＋ and CTA forward to the
     real cart-bound stepper and buy button, and its title/price/quantity
     mirror them, so there is exactly one writer of the cart (the existing
     delegated handlers).

     Show/hide keys off `boundingClientRect.top < 0`, not plain
     `!isIntersecting`: on mobile the buy block starts BELOW the fold, and a bar
     that appeared before the shopper had even reached the product would be
     noise. It shows only after the block has left past the TOP.
     --------------------------------------------------------------- */
  /* What the top of the visible page really is: the nav is stuck over the
     first 48px from md, so a button behind it has already gone. */
  const topEdge = () => (window.innerWidth >= 768 ? 48 : 0);

  /* Shared by the product bar and the bundle bar: shows `bar` while `wanted()`
     says so. The floating card also bows out once the footer arrives, so it
     never sits on the page's last lines; the phone bar stays, because the page
     reserves room for it. html.buybar-shown is what sends the phone's bottom
     nav away — the two never share the edge. */
  function buyBarSwitch(bar, wanted) {
    const footer = document.getElementById("site-footer");
    let shown = null;
    return () => {
      const atFooter =
        window.innerWidth >= 1024 && footer && footer.getBoundingClientRect().top < window.innerHeight - 24;
      const on = !atFooter && wanted();
      if (on === shown) return;
      shown = on;
      bar.classList.toggle("is-visible", on);
      bar.setAttribute("aria-hidden", on ? "false" : "true");
      document.documentElement.classList.toggle("buybar-shown", on);
    };
  }

  function initStickyBuyBar() {
    const bar = document.querySelector("[data-sticky-buybar]");
    if (!bar) return;
    const buyBlock = document.querySelector("[data-buy-block]");
    const host = buyBlock && buyBlock.closest("[data-product]");
    if (!buyBlock || !host) return;

    const mainStepper = host.querySelector("[data-cart-bound]");
    const mainBuy = host.querySelector("[data-buy-cta]");
    const mainPrice = host.querySelector("[data-price-display]");
    const mainQty = mainStepper && mainStepper.querySelector("[data-qty]");
    const barPrice = bar.querySelector("[data-sticky-price]");
    const barQty = bar.querySelector("[data-sticky-qty]");

    // Mirror the real controls' text. Idempotent, so it can run on any signal
    // that might have moved either number.
    const mirror = () => {
      if (barPrice && mainPrice) barPrice.textContent = mainPrice.textContent;
      if (barQty && mainQty) rollTo(barQty, mainQty.textContent);
      const line = Cart.find(host.dataset.id);
      const dec = bar.querySelector("[data-line-dec]");
      if (dec) dec.disabled = !line;
      syncLineDecrement(bar, line ? line.qty : 0);
      bar.querySelectorAll("[data-buy-idle]").forEach((el) => (el.hidden = !!line));
      bar.querySelectorAll("[data-buy-held]").forEach((el) => (el.hidden = !line));
    };

    // Forward, don't duplicate: the bar drives the real controls so the cart
    // keeps a single writer. The +/− mirror the stepper; the CTA mirrors the
    // real buy button, which opens the side cart once the quantity is set.
    bar.addEventListener("click", (e) => {
      const step = e.target.closest("[data-sticky-step]");
      if (step) {
        if (mainStepper) {
          const real = mainStepper.querySelector(
            '[data-step="' + step.getAttribute("data-sticky-step") + '"]',
          );
          if (real) real.click();
        }
        return;
      }
      if (e.target.closest("[data-sticky-buy]") && mainBuy) mainBuy.click();
    });

    // A size chip fires no cart:change but does repoint the price, and the
    // quantity rolls its own text node — so watch the nodes themselves rather
    // than only the store.
    if (window.MutationObserver) {
      const mo = new MutationObserver(mirror);
      const opts = { childList: true, characterData: true, subtree: true };
      if (mainPrice) mo.observe(mainPrice, opts);
      if (mainQty) mo.observe(mainQty, opts);
    }
    document.addEventListener("cart:change", mirror);
    mirror();

    // Visible only once the block has left past the top edge.
    const syncBar = buyBarSwitch(bar, () => buyBlock.getBoundingClientRect().bottom < topEdge());
    /* On a phone the buy block starts below the fold, so a fling or a jump
       straight past it goes from "not intersecting" to "not intersecting" and
       the observer alone never reports — the bar stayed away. The passive
       scroll check catches that; the observer covers everything else. Same
       pair as initOffer's bar. */
    if (window.IntersectionObserver) {
      new IntersectionObserver(syncBar, { threshold: 0 }).observe(buyBlock);
    }
    window.addEventListener("scroll", syncBar, { passive: true });
    syncBar();
  }

  /* ---------------------------------------------------------------
     Points discount (the "خصم المبلغ" banner on cart and checkout)

     Stored, not held in a variable: the shopper applies it on the cart page
     and expects checkout to remember. The amount comes off the banner's own
     data attribute at click time; nothing here knows what a point is worth.
     Demo state like the points balance itself — see DESIGN-NOTES.
     --------------------------------------------------------------- */
  const WALLET_KEY = "abuauf:walletApplied";
  const walletApplied = () => Number(localStorage.getItem(WALLET_KEY)) || 0;

  /* Wallet balance = a base PLUS everything transferred in (Ahmed, 2026-08-04):
     redeemed loyalty points AND activated vouchers both land here, so the wallet
     is the single balance the whole account reflects. Every wallet display
     ([data-wallet-amount], the toggle's data-wallet-balance) reads the total.
     BASE_WALLET mirrors components.WALLET_BALANCE; POINTS_BASE mirrors
     _account.CUSTOMER["points"]. Demo state — no live endpoint (DESIGN-NOTES). */
  const BASE_WALLET = 1200;
  const POINTS_BASE = 3200;
  const POINTS_PER_EGP = 10; // 10 points -> EGP 1
  const POINTS_TIERS = [["فضية", 0], ["ذهبية", 2000], ["بلاتينية", 4000]];
  const PT_SPENT_KEY = "abuauf:pointsSpent";
  const VOUCHERS_KEY = "abuauf:vouchersWallet";
  const V_USED_KEY = "abuauf:vouchersUsed";
  // Vouchers a shopper added by code (Ahmed, 2026-08-05): each is stored as
  // {id,label,validity,value} and lands in the AVAILABLE list — it is NOT
  // credited to the wallet until the shopper activates it, exactly like the
  // seeded vouchers. Kept apart from V_USED_KEY (which records activations of
  // either kind) so a reload re-renders the ones still waiting to be activated.
  const V_ADDED_KEY = "abuauf:vouchersAdded";
  const VOUCHERS_TOTAL = 3; // mirrors _account.VOUCHERS length
  const vouchersUsed = () => { try { return JSON.parse(localStorage.getItem(V_USED_KEY) || "[]"); } catch (e) { return []; } };
  const vouchersAdded = () => { try { return JSON.parse(localStorage.getItem(V_ADDED_KEY) || "[]"); } catch (e) { return []; } };
  const numKey = (k) => { try { return Number(localStorage.getItem(k)) || 0; } catch (e) { return 0; } };
  const pointsSpent = () => numKey(PT_SPENT_KEY);
  const pointsRemaining = () => Math.max(0, POINTS_BASE - pointsSpent());
  const vouchersCredit = () => numKey(VOUCHERS_KEY);
  function walletBonus() {
    return Math.round(pointsSpent() / POINTS_PER_EGP) + vouchersCredit();
  }
  /* Count a wallet display from its current value up to `to`, with a soft scale
     "pop" (Ahmed, 2026-08-04) — so activating a voucher or redeeming points is
     felt, not just shown. Smooth ease-out on the number, a CSS bounce on the
     box; skipped under reduced motion. */
  function walletCountUp(el, from, to) {
    if (reduceMotion() || from === to) { el.textContent = "EGP " + to; return; }
    const dur = 900, t0 = performance.now();
    const ease = (p) => 1 - Math.pow(1 - p, 3);
    el.classList.remove("wallet-pop");
    void el.offsetWidth;
    el.classList.add("wallet-pop");
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = "EGP " + Math.round(from + (to - from) * ease(p));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    // rAF is throttled/paused in a hidden or backgrounded tab, so it may never
    // reach the last frame; a timer (which still fires) guarantees the final
    // value and cleanup regardless. Worst case: the number jumps, never sticks.
    setTimeout(() => { el.textContent = "EGP " + to; el.classList.remove("wallet-pop"); }, dur + 120);
  }

  /* The "money just landed in your wallet" beat (Ahmed, 2026-08-05). On top of
     the count-up, three layered cues so a credit is unmissable:
       - the wallet CARD glows and lifts (a green ring pulse), so the eye is
         pulled to the whole balance panel, not just the digits;
       - a "+EGP N" chip rises off the balance and fades, naming the amount that
         arrived;
       - the celebrate() burst already used on the cart wallet toggle.
     All are decoration: each is guarded by reduceMotion() and Element.animate,
     and the number itself is always set correctly by walletCountUp regardless. */
  function walletCreditFX(el, delta) {
    if (!el || delta <= 0 || reduceMotion()) return;
    const card = el.closest("[data-wallet-card]");
    if (card) {
      card.classList.remove("wallet-card-glow");
      void card.offsetWidth;
      card.classList.add("wallet-card-glow");
      setTimeout(() => card.classList.remove("wallet-card-glow"), 1400);
    }
    if (el.animate) {
      const r = el.getBoundingClientRect();
      const chip = document.createElement("div");
      chip.className = "wallet-delta-chip";
      chip.textContent = "+EGP " + delta;
      chip.style.left = r.left + r.width / 2 + "px";
      chip.style.top = r.top + "px";
      document.body.appendChild(chip);
      chip.animate(
        [
          { transform: "translate(-50%, 0) scale(0.8)", opacity: 0 },
          { transform: "translate(-50%, -12px) scale(1)", opacity: 1, offset: 0.25 },
          { transform: "translate(-50%, -44px) scale(1)", opacity: 0 },
        ],
        { duration: 1200, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
      ).onfinish = () => chip.remove();
    }
    celebrate(el);
  }

  function syncWalletBalance(animate) {
    const total = BASE_WALLET + walletBonus();
    document.querySelectorAll("[data-wallet-amount]").forEach((el) => {
      const cur = parseInt((el.textContent || "").replace(/[^\d]/g, ""), 10) || 0;
      if (animate && cur !== total) {
        walletCountUp(el, cur, total);
        if (total > cur) walletCreditFX(el, total - cur);
      } else {
        el.textContent = "EGP " + total;
      }
    });
    document.querySelectorAll("[data-wallet-toggle]").forEach((el) => (el.dataset.walletBalance = String(total)));
  }

  /* Promo codes. DISCOUNT10 is not invented — it is the code the site's own
     announcement bar advertises at the top of every page ("خصم 10% لما تستخدم
     برومو كود DISCOUNT10"), so the bar and the checkout now agree. Keep them
     in sync: a promo bar advertising a code the checkout rejects is worse than
     no bar. Anything else here would be inventing an offer on the client's
     behalf, which is the line this project holds elsewhere too. */
  // Stored rather than held in a variable, so it survives a reload — see the
  // gift handler.
  const GIFT_KEY = "abuauf:gift";
  const isGiftOrder = () => localStorage.getItem(GIFT_KEY) === "1";

  const PROMO_CODES = { DISCOUNT10: { type: "percent", value: 10 } };
  const PROMO_KEY = "abuauf:promo";
  const promoCode = () => (localStorage.getItem(PROMO_KEY) || "").toUpperCase();

  /* Computed from the subtotal every time rather than stored as an amount:
     a percentage banked as EGP would go stale the moment the basket changed,
     and would keep discounting a line the shopper had already removed. */
  function promoDiscount(sub) {
    const rule = PROMO_CODES[promoCode()];
    if (!rule) return 0;
    return rule.type === "percent"
      ? Math.round(sub * rule.value) / 100
      : Math.min(rule.value, sub);
  }

  /* Applying a code. Success and failure both SAY something — an Apply button
     that silently does nothing on a typo is indistinguishable from a broken
     one, which is how the old dead button read for its whole life. */
  function applyPromo(wrap) {
    // Scope to the field that was used — the drawer and the cart page each own
    // a [data-promo], so a bare document.querySelector would read (and message)
    // whichever happens to sit first in the DOM rather than the one clicked.
    wrap = wrap || document.querySelector("[data-promo]");
    const input = wrap && wrap.querySelector("[data-promo-input]");
    const msg = wrap && wrap.querySelector("[data-promo-msg]");
    if (!input) return;
    const code = input.value.trim().toUpperCase();
    if (!code) return;
    const ok = !!PROMO_CODES[code];
    if (ok) {
      localStorage.setItem(PROMO_KEY, code);
      renderCart();
      celebrate(wrap);
    } else {
      localStorage.removeItem(PROMO_KEY);
      renderCart();
    }
    if (msg) {
      msg.hidden = false;
      msg.textContent = ok
        ? t("تم تطبيق الكود") + " " + code
        : t("كود غير صالح");
      msg.classList.toggle("text-accent-green", ok);
      msg.classList.toggle("text-accent-error", !ok);
    }
  }

  /* Promo field state: the open field, or the applied chip in its place.
     Called from renderCart, so it is correct on load, after apply/remove, and
     across cart -> checkout. The drawer has no field (Ahmed, 2026-12-22), only
     the saving in its foot. */
  function syncPromoUI() {
    const code = promoCode();
    const applied = !!PROMO_CODES[code];
    document.querySelectorAll("[data-promo]").forEach((wrap) => {
      const box = wrap.querySelector("[data-promo-box]");
      const appliedEl = wrap.querySelector("[data-promo-applied]");
      const codeEl = wrap.querySelector("[data-promo-applied-code]");
      // Three states (Ahmed, 2026-12-09): the chip, the field it opens, and
      // the applied chip. A wrapper with no chip is the old always-open field.
      const chip = wrap.querySelector("[data-promo-chip]");
      const open = !chip || wrap.dataset.promoOpen === "1";
      if (chip) {
        chip.hidden = applied || open;
        chip.setAttribute("aria-expanded", String(open && !applied));
      }
      if (box) box.hidden = applied || !open;
      if (appliedEl) appliedEl.hidden = !applied;
      if (applied && codeEl) codeEl.textContent = code;
    });
  }

  /* Open or fold one promo field. Folding clears what it held, so the chip
     never hides a half-typed code or a stale message. */
  function setPromoOpen(wrap, open, focus) {
    if (!wrap) return;
    if (open) wrap.dataset.promoOpen = "1";
    else delete wrap.dataset.promoOpen;
    if (!open) {
      const input = wrap.querySelector("[data-promo-input]");
      const msg = wrap.querySelector("[data-promo-msg]");
      if (input) input.value = "";
      if (msg) {
        msg.hidden = true;
        msg.textContent = "";
      }
    }
    syncPromoUI();
    if (!focus) return;
    const target = wrap.querySelector(open ? "[data-promo-input]" : "[data-promo-chip]");
    if (target && !target.closest("[hidden]")) target.focus();
  }

  /* Rules a gift order imposes, applied on ARRIVAL as well as on toggle.
     The flag is stored, so a reload keeps the order a gift.

     Both blocked rows follow the same contract as the pickup row: dimmed, not
     removed, with the reason in place of the control, and the selection handed
     to a sibling if the blocked one was chosen — a disabled row left checked
     is a form the shopper cannot submit and cannot fix. */
  function syncGiftRules() {
    const on = isGiftOrder();

    const giftSwitch = document.querySelector("[data-gift-switch]");
    if (giftSwitch && giftSwitch.checked !== on) {
      giftSwitch.checked = on;
      giftSwitch.dispatchEvent(new Event("change", { bubbles: true }));
      return; // the change handler does the rest, including this row's rules
    }

    syncCodBlock(on);
  }

  /* Cash on delivery is ruled out by a gift order. Called on arrival AND live
     from the gift switch — payment is chosen on the same page as the switch
     now (Ahmed, 2026-12-06), so the rule has to land the moment it is turned
     on, not on the next page load. A COD selection hands over to the card
     (the first remaining method), and says so. */
  function syncCodBlock(on) {
    const cod = document.querySelector("[data-cod-option]");
    if (!cod) return;
    cod.classList.toggle("option-blocked", on);
    const input = cod.querySelector("input[type=radio]");
    if (!input) return;
    input.disabled = on;
    if (on && input.checked) {
      const fallback = document.querySelector(
        'input[name="' + input.name + '"]:not([value="cod"]):not(:disabled)',
      );
      if (fallback) {
        fallback.checked = true;
        toast(t("الدفع عند الاستلام غير متاح لطلبات الهدايا"));
      }
    }
    if (typeof syncCheckoutFlow === "function") syncCheckoutFlow();
  }

  function syncWalletUI() {
    const d = walletApplied();
    /* The switch is the state, so it is set rather than asked. This also
       covers the load path: arriving at checkout with the wallet already on
       from the cart page has to paint the switch on, and a checkbox does not
       remember anything across a navigation by itself. */
    document.querySelectorAll("[data-wallet-switch]").forEach((input) => {
      if (input.checked !== !!d) input.checked = !!d;
    });
    /* The card's caption follows the state: a spent balance must not keep
       being offered as available.

       `invisible`, not `hidden`. The two copies are stacked in one grid cell
       (see wallet_toggle in components.py) so the card keeps the height of its
       tallest state — toggling them in and out of flow instead collapsed the
       block on press and shunted the whole order summary up under the cursor. */
    document
      .querySelectorAll("[data-wallet-idle]")
      .forEach((el) => el.classList.toggle("invisible", !!d));
    document
      .querySelectorAll("[data-wallet-used]")
      .forEach((el) => el.classList.toggle("invisible", !d));
    /* Deliberately no totals work here. The checkout summary used to be
       static build-time markup with its own data-base-total, so this function
       carried a second, parallel set of totals hooks. It now carries the cart
       page's hooks instead: renderCart owns every figure on both pages, and
       every caller of this function already calls it. One renderer to keep
       correct rather than two to keep agreeing. */
  }

  /* The decrement button's two meanings. At 2+ it subtracts; at 1 the next
     press empties the row, so it says so — trash glyph, error ink, and an
     accessible name that matches, because a screen-reader user hearing
     "decrease" would have no warning at all that the row is about to go. */
  function syncLineDecrement(row, qty) {
    if (!row) return;
    const btn = row.querySelector("[data-line-dec]");
    if (!btn) return;
    /* Exactly 1, not <= 1. At 0 the button is disabled and there is nothing to
       delete, so a trash can there promises an action that cannot happen; the
       product page's stepper sits at 0 whenever the product is out of the
       basket, which is most of the time. Cart rows never reach 0 — the line is
       gone by then — so this reads the same on both. */
    const removes = qty === 1;
    const minus = btn.querySelector("[data-line-dec-minus]");
    const trash = btn.querySelector("[data-line-dec-trash]");
    if (minus) minus.hidden = removes;
    if (trash) trash.hidden = !removes;
    btn.setAttribute("aria-label", removes ? t("حذف") : t("إنقاص"));
  }

  /* THE money math, as a pure function, so the card-payment guard can ask
     "what would this basket cost right now?" without painting anything.
     renderCart reads the same object, so the figure on the screen and the
     figure the guard compares can never be computed two ways.
       afterPromo = max(0, subtotal + delivery − promo)
       walletUsed = min(wallet, afterPromo)     ← capped at the bill
       total      = afterPromo − walletUsed */
  function orderTotals() {
    const items = Cart.items();
    const sub = Cart.subtotal();
    const empty = items.length === 0;
    // Free delivery at/above FREE_SHIP; below it the flat fee applies.
    const deliveryFee = empty ? 0 : sub >= FREE_SHIP ? 0 : DELIVERY_FEE;
    const gross = empty ? 0 : sub + deliveryFee;
    const promo = empty ? 0 : Math.min(promoDiscount(sub), gross);
    const afterPromo = Math.max(0, gross - promo);
    // Only where the switch is (checkout). Anywhere else the total would drop
    // with nothing on the page to say why (Ahmed, 2026-12-29).
    const hasWallet = !!document.querySelector("[data-wallet-switch]");
    const walletUsed = empty || !hasWallet ? 0 : Math.min(walletApplied(), afterPromo);
    const total = Math.max(0, afterPromo - walletUsed);
    return { items, sub, empty, deliveryFee, gross, promo, afterPromo, walletUsed, total };
  }

  function renderCart() {
    const items = Cart.items();
    const sub = Cart.subtotal();
    const shortfall = Math.max(0, MIN_ORDER - sub);
    const belowMin = shortfall > 0;
    const empty = items.length === 0;
    // Capped at the order's own worth — a 100 EGP wallet against a 60 EGP
    // basket discounts 60, it does not owe the shopper money.
    /* THE money math, in one place and in this order:
         afterPromo = max(0, subtotal + delivery − promo)
         walletUsed = min(wallet, afterPromo)     ← capped at the bill
         total      = afterPromo − walletUsed
       Promo resolves first because it is a discount ON the order; the wallet is
       a payment against whatever is left. Reversing them would let a wallet
       cover the pre-discount figure and hand back the difference as change. */
    const { deliveryFee, promo, afterPromo, walletUsed } = orderTotals();

    /* Badge — every cart button on the page.
       While a ghost is mid-flight the badge is held at its old value, so the
       number ticks up at the moment the item lands rather than before it has
       left. State is still the truth; only the display waits. */
    if (!badgeHold) syncCartBadges();

    // The card stepper is the thing being pressed, so it is NOT held back
    // with the badge — its number has to answer the tap immediately. The
    // product page's buy block is the same case for the same reason.
    syncCardSteppers();
    syncBuyBlock();
    syncUpsell();

    /*
     * Keyed reconcile rather than innerHTML replacement. Blowing the list away
     * on every change would destroy nodes mid-transition and drop focus, which
     * makes row-level micro-interactions impossible to build on top. Rows that
     * survive a change keep their DOM node; only genuinely new or gone rows are
     * created or detached.
     */
    document.querySelectorAll("[data-cart-lines]").forEach((host) => {
      // Drop the server-rendered rows the first time the store paints.
      host.querySelectorAll("[data-cart-static]").forEach((el) => el.remove());
      let emptyMsg = host.querySelector("[data-cart-empty]");
      if (empty && !emptyMsg) {
        emptyMsg = document.createElement("div");
        emptyMsg.setAttribute("data-cart-empty", "");
        emptyMsg.innerHTML = cartEmptyHTML();
        host.appendChild(emptyMsg);
      } else if (!empty && emptyMsg) {
        emptyMsg.remove();
      }

      const seen = {};
      items.forEach((it, i) => {
        seen[it.id] = true;
        let row = host.querySelector('[data-cart-line][data-id="' + CSS.escape(String(it.id)) + '"]');
        if (!row) {
          const tmp = document.createElement("div");
          tmp.innerHTML = host.closest('[data-drawer="cart"]') ? cartLineCompactHTML(it) : cartLineHTML(it);
          row = tmp.firstElementChild;
          host.appendChild(row);
        } else {
          // Update in place so the node — and anything animating it — survives.
          const price = row.querySelector("[data-line-total]");
          const qtyTxt = row.querySelector("[data-line-qty]");
          const qtyNum = row.querySelector("[data-line-qty-num]");
          if (price) price.textContent = egp(it.price * it.qty);
          if (qtyTxt) qtyTxt.textContent = it.qty;
          // The gift row is the one part of a line rebuilt as markup: its
          // product can be swapped, not just its count. Only on a change, so
          // an unrelated cart:change does not churn it.
          const giftSlot = row.querySelector("[data-line-gift]");
          const giftNow = giftLineHTML(it);
          if (giftSlot && giftSlot.innerHTML !== giftNow) giftSlot.innerHTML = giftNow;
          if (qtyNum) {
            rollTo(qtyNum, it.qty, it.qty > (parseInt(qtyNum.textContent, 10) || 0) ? 1 : -1);
          }
        }
        /* Runs for BOTH branches — a freshly created row starts at whatever
           quantity it was added with, which is routinely 1, so painting this
           only on the update path would ship every new line with a minus that
           removes. */
        syncLineDecrement(row, it.qty);
        // Keep DOM order in step with state order.
        if (host.children[i] !== row) host.insertBefore(row, host.children[i] || null);
      });

      host.querySelectorAll("[data-cart-line]").forEach((row) => {
        if (!seen[row.dataset.id]) row.remove();
      });
    });

    /* Totals + checkout gating, drawer and cart page alike. */
    document.querySelectorAll("[data-cart-subtotal]").forEach((el) => (el.textContent = egp(sub)));
    document.querySelectorAll("[data-cart-total]").forEach((el) => {
      el.textContent = egp(Math.max(0, afterPromo - walletUsed));
    });
    /* The drawer's foot. It does NOT show or apply the wallet (Ahmed,
       2026-08-04): its total is the real order cost, after promo, before
       wallet. Below the minimum it shows what is IN the basket against the
       minimum, since that is the comparison the blocked button is about. */
    document.querySelectorAll("[data-cart-foot]").forEach((el) => (el.hidden = empty));
    document.querySelectorAll("[data-cart-foot-total]").forEach((el) => (el.textContent = egp(belowMin ? sub : afterPromo)));
    document.querySelectorAll("[data-cart-foot-note]").forEach((el) => {
      const fig = (n) => ' <span class="latin" dir="ltr">' + egp(n) + "</span>";
      el.innerHTML = belowMin
        ? esc(t("الحد الأدنى")) + fig(MIN_ORDER)
        : promo
          ? esc(t("وفّرت")) + fig(promo)
          : deliveryFee
            ? esc(t("شامل التوصيل")) + fig(deliveryFee)
            : esc(t("التوصيل مجاني"));
      el.classList.toggle("text-accent-green", !belowMin && (promo > 0 || !deliveryFee));
      el.classList.toggle("font-semibold", !belowMin && (promo > 0 || !deliveryFee));
    });
    document.querySelectorAll("[data-cart-discount-row]").forEach((el) => (el.hidden = !walletUsed));
    document.querySelectorAll("[data-cart-discount]").forEach((el) => (el.textContent = "− " + egp(walletUsed)));
    // The same figure on the switch itself (Ahmed, 2026-12-29).
    document.querySelectorAll("[data-wallet-used-amount]").forEach((el) => (el.textContent = egp(walletUsed)));
    document.querySelectorAll("[data-cart-promo-row]").forEach((el) => (el.hidden = !promo));
    document.querySelectorAll("[data-cart-promo-discount]").forEach((el) => (el.textContent = "− " + egp(promo)));
    document.querySelectorAll("[data-cart-shortfall]").forEach((el) => (el.textContent = egp(shortfall)));
    document.querySelectorAll("[data-cart-warning]").forEach((el) => (el.hidden = !belowMin || empty));
    document.querySelectorAll("[data-cart-checkout]").forEach((el) => {
      const blocked = belowMin || empty;
      el.classList.toggle("pointer-events-none", blocked);
      el.setAttribute("aria-disabled", blocked ? "true" : "false");
      if (el.hasAttribute("data-cart-cta")) {
        /* The drawer's button says what is missing instead of fading out, so
           it is repainted, not dimmed: 50% opacity would take the one line
           that explains itself under the contrast floor. */
        el.classList.toggle("is-blocked", blocked);
        el.innerHTML = blocked
          ? "<span>" + esc(t("أضف بـ")) + ' <span class="latin" dir="ltr">' + egp(shortfall) + "</span> " + esc(t("لإتمام الطلب")) + "</span>"
          : esc(t("إتمام الطلب"));
        return;
      }
      el.classList.toggle("opacity-50", blocked);
    });

    /* Delivery fee — a data hook now, not static build-time text, so free
       delivery can zero it live. Reads "مجاني" in green once earned. */
    document.querySelectorAll("[data-cart-delivery]").forEach((el) => {
      const free = !empty && deliveryFee === 0;
      el.textContent = free ? t("مجاني") : egp(deliveryFee);
      el.classList.toggle("text-accent-green", free);
      el.classList.toggle("font-bold", free);
    });
    /* "Add X more for free delivery" progress bar. Hidden on an empty basket;
       fills toward FREE_SHIP and flips to the success message once reached. */
    const toFree = Math.max(0, FREE_SHIP - sub);
    document.querySelectorAll("[data-freeship]").forEach((el) => (el.hidden = empty));
    document.querySelectorAll("[data-freeship-fill]").forEach((el) => {
      el.style.width = (empty ? 0 : Math.min(100, (sub / FREE_SHIP) * 100)) + "%";
      el.classList.toggle("bg-accent-green", toFree === 0);
      el.classList.toggle("bg-cta", toFree !== 0);
    });
    document.querySelectorAll("[data-freeship-msg]").forEach((el) => {
      el.innerHTML =
        toFree > 0
          ? esc(t("أضف")) +
            ' <span class="font-bold latin">' + egp(toFree) + "</span> " +
            esc(t("لتحصل على شحن مجاني"))
          : "🎉 " + esc(t("مبروك! توصيل طلبك مجاني"));
    });
    /* The collapsed phone summary names how much is in it. Units, not lines:
       "3 منتجات" for one product at qty 3 is what the shopper is buying. */
    const units = items.reduce((n, it) => n + (Number(it.qty) || 0), 0);
    document.querySelectorAll("[data-summary-count]").forEach((el) => {
      // Arabic number agreement: 1 singular, 2 dual, 3–10 plural, 11+ singular.
      el.textContent =
        units === 1 ? t("منتج واحد")
        : units === 2 ? t("منتجان")
        : units + " " + (units <= 10 ? t("منتجات") : t("منتج"));
    });
    syncPromoUI();
    // Checkout's CTA and payment section answer the total (a wallet that
    // covers the whole bill leaves nothing to pay by card).
    if (typeof syncCheckoutFlow === "function") syncCheckoutFlow();
  }

  /*
   * Throw a product's image into the cart button and tick the badge when it
   * lands. Returns whether a flight actually started, because the caller has
   * to know: the badge is held from BEFORE the mutation until the landing, so
   * a hold with no flight to release it would freeze the number forever.
   */
  /* opts.onLand fires when the ghost arrives — or immediately when there is
     no flight to wait for (no source, no cart button on screen, or reduced
     motion). Callers that open something on arrival need it to run in EVERY
     one of those cases, or the drawer silently never opens for a shopper who
     has reduced motion turned on. It is called before the badgeHold guard
     below for the same reason: that guard is about which flight repaints the
     badge, and has nothing to do with this caller's follow-up. */
  /* The flight source is meant to be the product PHOTO. On a product card
     that is simply the card's own first <img>. But on the single-product
     page the buy controls (the cart-bound stepper and اشتري الان) live in the
     DETAILS column — a [data-product] host whose first <img> is a spec icon
     (the 3D leaf/bolt/shield PNGs in trust_row_3d), not the product — while
     the real photo is the gallery's [data-gallery-main] over in the media
     column. Prefer that when it exists so the PRODUCT flies to the cart, not
     the leaf icon (Ahmed, 2026-07-30). Rails on the product page keep using
     their own card image (the card-step path passes it directly and does not
     call this), so a companion product still flies from its own card. */
  function productFlightImg(scope) {
    return (
      document.querySelector("[data-gallery-main]") ||
      cardImg(scope) ||
      null
    );
  }

  /* The product photo inside a card or row. Cards mark it [data-product-img]
     because their first img is no longer the photo — the points chip's icon
     sits before it in the image plate, and "first img" threw the coin at the
     cart instead of the product. Falls back to the first img for scopes
     (cart rows, bundles) that carry only the one. */
  function cardImg(scope) {
    if (!scope || !scope.querySelector) return null;
    return scope.querySelector("[data-product-img]") || scope.querySelector("img");
  }

  function throwToCart(sourceEl, opts) {
    const target = visibleCartButton();
    const onLand = opts && opts.onLand;
    if (!sourceEl || !target || reduceMotion()) {
      if (onLand) onLand();
      return false;
    }
    badgeHold++;
    // The tab is icon + label; the product goes into the bag, not the word.
    const pad = (target.matches("[data-tab]") && target.querySelector("[data-cart-glyph]")) || target;
    flyTo(sourceEl, pad, null, opts).then(() => {
      if (onLand) onLand();
      badgeHold = Math.max(0, badgeHold - 1);
      if (badgeHold) return;
      // syncCartBadges rolls the badge to its new number, so the badge is not
      // ALSO pulsed — a pulse started a frame later would take over the
      // transform and cut the roll off mid-slide. The button itself takes the
      // catch instead: a small squash, plus the glyph's pulse.
      syncCartBadges();
      squash(target);
      const glyph = target.querySelector("[data-cart-glyph]");
      if (glyph) pulse(glyph);
    });
    return true;
  }

  /* The bundle total has to answer the checkboxes. It was baked at build
     time, so unticking a companion left the figure claiming a price for
     something you had just declined to buy. */
  function syncBundleTotal() {
    document.querySelectorAll("[data-bundle]").forEach((box) => {
      const out = box.querySelector("[data-bundle-total]");
      if (!out) return;
      let sum = Number(box.dataset.bundleBase) || 0;
      box.querySelectorAll("[data-bundle-item]").forEach((row) => {
        const check = row.querySelector("[data-bundle-check]");
        if (check && !check.checked) return;
        sum += Number(row.dataset.price) || 0;
      });
      out.textContent = egp(sum);
    });
  }

  function initCartUI() {
    Cart.init();
    document.addEventListener("cart:change", renderCart);
    renderCart();
    syncBundleTotal();
    document.addEventListener("change", (e) => {
      if (e.target.closest("[data-bundle-check]")) syncBundleTotal();

      /* Wallet switch. `change`, not `click`: the control is a checkbox inside
         a <label>, so a click on the label fires click TWICE (once for the
         label, once for the forwarded activation) but change exactly once.
         Reading e.target.checked also means the keyboard path (space) works
         without a second handler. */
      /* Gift order. Three things follow the switch, and they have to move
         together or the form contradicts itself. */
      const giftSwitch = e.target.closest("[data-gift-switch]");
      if (giftSwitch) {
        const on = giftSwitch.checked;
        const panel = document.querySelector("[data-gift-panel]");

        // Persisted, so a reload or a trip to sign-in keeps the order a gift.

        if (on) localStorage.setItem(GIFT_KEY, "1");
        else localStorage.removeItem(GIFT_KEY);

        /* `required` is added and removed with the toggle, never authored into
           the markup. A required field inside the collapsed panel makes the
           browser refuse to submit and point its validation bubble at an
           element with no height — the shopper gets a blocked form and nothing
           to look at. */
        if (panel) {
          panel.querySelectorAll("input").forEach((input) => {
            if (on) input.setAttribute("required", "");
            else input.removeAttribute("required");
          });
          /* aria-hidden follows the collapse so a screen reader does not walk
             into fields that are visually gone. */
          panel.setAttribute("aria-hidden", on ? "false" : "true");
        }

        /* Pickup contradicts gifting — the recipient is the point — so it is
           blocked rather than merely discouraged. If it was already the
           selection, hand the choice back to delivery: leaving a dimmed,
           unclickable option checked would strand the form in a state the
           shopper cannot get out of. */
        const pickupBox = document.querySelector("[data-pickup-option]");
        if (pickupBox) {
          /* One class does the whole visual change: dimming, blocking the
             pointer, and swapping the radio dot for the reason (styles.css).
             Nothing here shows or hides the note itself, so the two can never
             disagree about which is on screen. */
          pickupBox.classList.toggle("option-blocked", on);

          /* The chosen branch is SAVED and restored, not recomputed. Turning
             gifting on and off again used to be enough to lose it: the row's
             meta would come back as the generic "اختر الفرع" prompt and the
             shopper would have to re-pick a store they had already chosen. */
          if (on) {
            if (optMetaResolved("pickup")) savedPickupMeta = optMetaText("pickup");
          } else if (savedPickupMeta) {
            setOptMeta("pickup", savedPickupMeta, true);
          }

          const pickupInput = pickupBox.querySelector("input[type=radio]");
          if (on && pickupInput && pickupInput.checked) {
            const fallback = document.querySelector(
              'input[name="' + pickupInput.name + '"]:not([value="pickup"])',
            );
            if (fallback) {
              fallback.checked = true;
              toast("الاستلام من المتجر غير متاح لطلبات الهدايا");
            }
          }
          if (pickupInput) pickupInput.disabled = on;
        }
        syncCodBlock(on);
        syncCheckoutFlow();
        return;
      }

      const walletSwitch = e.target.closest("[data-wallet-switch]");
      if (walletSwitch) {
        const card = walletSwitch.closest("[data-wallet-toggle]");
        const balance = Number(card && card.dataset.walletBalance) || 0;
        if (walletSwitch.checked && balance > 0) {
          localStorage.setItem(WALLET_KEY, String(balance));
          /* renderCart caps the figure at the bill, so quote what was actually
             taken off rather than the whole balance — telling someone with a
             EGP 90 basket that EGP 1,200 came off is wrong twice over. */
          renderCart();
          syncWalletUI();
          const used = Math.min(balance, Cart.subtotal() + DELIVERY_FEE);
          toast("تم خصم " + egp(used) + " من الإجمالي", "spend");
          celebrate(card);
        } else {
          localStorage.removeItem(WALLET_KEY);
          renderCart();
          syncWalletUI();
          toast("تم إلغاء خصم المحفظة", "info");
        }
        return;
      }
    });
    // A discount applied on a previous page (cart -> checkout) must paint on
    // arrival, not wait for the first click.
    syncWalletUI();
    syncGiftRules();

    /* Enter inside a promo input applies it — the field is not a <form> (it can
       sit inside the checkout's place-order form, and a nested form would submit
       the order), so the submit gesture is wired by hand. Scoped to the field
       that holds focus, like the Apply button. */
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== "Escape") return;
      const input = e.target.closest && e.target.closest("[data-promo-input]");
      if (!input) return;
      const wrap = input.closest("[data-promo]");
      if (e.key === "Escape") {
        // Fold back to the chip — only where there is one to fold to. Stops
        // here so the drawer's own Escape does not close it in the same press.
        if (!wrap.querySelector("[data-promo-chip]")) return;
        e.preventDefault();
        e.stopPropagation();
        setPromoOpen(wrap, false, true);
        return;
      }
      e.preventDefault();
      applyPromo(wrap);
    }, true);

    /* Focus leaving an opened field with nothing typed and no message folds it
       back to the chip, so a curious tap costs nothing. A typed code or an
       "invalid" message keeps it open — that is work the shopper would lose. */
    document.addEventListener("focusout", (e) => {
      const wrap = e.target.closest && e.target.closest("[data-promo]");
      if (!wrap || !wrap.querySelector("[data-promo-chip]")) return;
      if (wrap.dataset.promoOpen !== "1") return;
      // Only focus leaving the FIELD folds it. The chip blurs as it hides on
      // the opening press itself — counting that folded the field shut again.
      if (!e.target.closest("[data-promo-box]")) return;
      if (e.relatedTarget && wrap.contains(e.relatedTarget)) return;
      const input = wrap.querySelector("[data-promo-input]");
      const msg = wrap.querySelector("[data-promo-msg]");
      if ((input && input.value.trim()) || (msg && !msg.hidden)) return;
      setPromoOpen(wrap, false);
    });

    document.addEventListener("click", (e) => {

      /* Promo apply. Lives here rather than in the component so the cart
         page, the drawer and checkout share one implementation. */
      const promoChip = e.target.closest("[data-promo-chip]");
      if (promoChip) {
        setPromoOpen(promoChip.closest("[data-promo]"), true, true);
        return;
      }

      const promoApply = e.target.closest("[data-promo-apply]");
      if (promoApply) {
        applyPromo(promoApply.closest("[data-promo]"));
        return;
      }

      /* Remove/cancel an applied code — back to the trigger state. Resets EVERY
         field, not just the one clicked: one code is stored globally, so the
         drawer and the page both have to fall back to their trigger. */
      if (e.target.closest("[data-promo-remove]")) {
        localStorage.removeItem(PROMO_KEY);
        document.querySelectorAll("[data-promo]").forEach((wrap) => {
          const box = wrap.querySelector("[data-promo-box]");
          const input = wrap.querySelector("[data-promo-input]");
          const msg = wrap.querySelector("[data-promo-msg]");
          // Back to the chip where there is one; a chipless field reopens.
          delete wrap.dataset.promoOpen;
          if (box && !wrap.querySelector("[data-promo-chip]")) box.hidden = false;
          if (input) input.value = "";
          if (msg) {
            msg.hidden = true;
            msg.textContent = "";
          }
        });
        renderCart();
        toast(t("تم إلغاء الكود"));
        return;
      }

      /* An option row that owns a picker (a scheduled time, a branch). A row
         that is ALREADY the answer reopens its picker to change the pick; an
         unchosen one is handled by the `change` listener in initCheckoutFlow,
         which keeps the previous answer until the picker confirms. Only the
         label's own click counts here — the synthetic click the browser then
         sends to the radio would open the picker twice. */
      const opensRow = e.target.closest("[data-opens]");
      if (opensRow && e.target.tagName !== "INPUT") {
        const input = opensRow.querySelector("input[type=radio]");
        if (input && input.checked) {
          pendingPick = input;
          openPicker(opensRow.getAttribute("data-opens"));
        }
      }

      const storePick = e.target.closest("[data-store-pick]");
      if (storePick) {
        const list = storePick.closest("[data-store-list]");
        list.querySelectorAll("[data-store-pick]").forEach((b) => b.classList.remove("is-active"));
        storePick.classList.add("is-active");
        const gov = document.querySelector("[data-store-gov]");
        const tree = loadStoreTree();
        const group = tree[(gov && +gov.value) || 0];
        pickedStore = group && group.branches[+storePick.dataset.storePick];
        const confirm = document.querySelector("[data-store-confirm]");
        if (confirm) confirm.disabled = !pickedStore;
        return;
      }

      if (e.target.closest("[data-store-confirm]")) {
        if (pickedStore) {
          setOptMeta("pickup", pickedStore.t, true);
          commitPendingPick();
          closeOverlay();
        }
        return;
      }

      const schedNav = e.target.closest("[data-sched-nav]");
      if (schedNav) {
        scrollSchedDays(+schedNav.dataset.schedNav);
        return;
      }

      const schedDay = e.target.closest("[data-sched-day]");
      if (schedDay) {
        pickedDay = +schedDay.dataset.schedDay;
        // Changing the day clears the slot: slot 3 on Tuesday is not slot 3 on
        // Wednesday, and silently carrying the index over would confirm a time
        // the shopper never looked at.
        pickedSlot = null;
        renderSchedule();
        return;
      }

      const schedSlot = e.target.closest("[data-sched-slot]");
      if (schedSlot) {
        pickedSlot = +schedSlot.dataset.schedSlot;
        renderSchedule();
        return;
      }

      if (e.target.closest("[data-sched-confirm]")) {
        if (pickedSlot !== null) {
          const days = schedDays();
          setOptMeta("later", days[pickedDay].label + " · " + schedSlots()[pickedSlot], true);
          commitPendingPick();
          closeOverlay();
        }
        return;
      }

      /* Product-page buy CTA. Two states on one button — see the block
         comment in build/pages/product.py for the flow it replaces.

         Already in the cart: this is "عرض السلة", so just open the summary.
         Adding nothing is the point; the stepper is how you change quantity
         now, and a CTA that silently re-added would fight it.

         Not in the cart: add the stepper's quantity, then open the summary
         WHEN THE GHOST LANDS. Opening immediately would slide the drawer over
         the top of the flight it was supposed to complete — the item would
         appear to be thrown at a panel that was already covering the target.
         onLand also fires when there is no flight at all (reduced motion, or
         the cart button off-screen), so the drawer opens either way. */
      const buyCta = e.target.closest("[data-buy-cta]");
      if (buyCta) {
        const product = productFrom(buyCta);
        if (!product) return;
        /* Already in the basket — the stepper put it there — so this is purely
           "carry on", and the summary is what carries on. */
        if (Cart.find(product.id)) {
          openOverlay("cart");
          return;
        }
        /* Not in the basket. "Buy now" that buys nothing would be a dead
           button, so add one and open the summary when it lands. */
        const scope = buyCta.closest("[data-product]") || document;
        const img = productFlightImg(scope);
        throwToCart(img, {
          card: true,
          tag: "+1",
          onLand: () => openOverlay("cart"),
        });
        Cart.add(product, 1);
        toast("تمت الإضافة إلى السلة", "cart");
        return;
      }

      /* Cart-bound stepper (product page). This is the add control: there is
         no separate "add to cart" press any more, so + on a product that is
         not in the basket is what puts it there, and every press after that
         moves the same line. − at 1 removes it and the counter returns to 0.

         Only the FIRST + throws a ghost (Ahmed, 2026-12-22): the flight says
         "this product is in the basket now", which is true once. Every press
         after that answers with the number and the badge alone. Cart.setQty
         removes below 1 by itself, so there is no separate branch for the
         trash state. */
      const boundStep = e.target.closest("[data-cart-bound] [data-step]");
      if (boundStep) {
        const delta = parseInt(boundStep.getAttribute("data-step"), 10);
        const product = productFrom(boundStep);
        if (!product) return;
        const line = Cart.find(product.id);
        const scope = boundStep.closest("[data-product]");

        if (!line) {
          if (delta > 0) {
            throwToCart(productFlightImg(scope), { card: true, tag: "+1" });
            Cart.add(product, 1);
          }
          return; // at 0 a − has nothing to take away
        }
        const next = line.qty + delta;
        Cart.setQty(product.id, next);
        if (next < 1) toast("تمت الإزالة من السلة", "info");
        return; // syncBuyBlock repaints the digit off the store
      }

      const add = e.target.closest("[data-add-to-cart]");
      if (add) {
        const product = productFrom(add);
        if (!product) return;
        // Respect a quantity stepper sitting next to the button (product page).
        const scope = add.closest("[data-product]") || document;

        /* A product sold in several sizes cannot be added from a surface that
           does not offer the choice: its siblings are different SKUs at
           different prices, so "add this one" is a guess made on the shopper's
           behalf. The test is chips, not the attribute — the product page
           declares its sizes too and DOES resolve the choice (the chips
           repoint data-id and data-price at the chosen SKU), so adding there
           is correct. Anywhere else we send them to the page that asks.
           Cards render a link rather than a button, so this is the backstop
           for anything built at runtime; it never fires on a normal card. */
        if (product.sizes >= 2 && !scope.querySelector("[data-size-chips]")) {
          window.location.href = "product-" + product.id + ".html";
          return;
        }
        // Same backstop for a free-gift offer: the gift is a choice, and only
        // the product page offers it.
        if (product.hasGift && !scope.querySelector("[data-gift-offer]")) {
          window.location.href = "product-" + product.id + ".html";
          return;
        }
        const qtyEl = scope.querySelector("[data-stepper] [data-qty]");

        /* Send the product image to the cart, and hold the badge at its old
           number until it lands. The mutation itself is not delayed — the
           store updates now, only the badge waits, so nothing can desync.
           The hold has to start BEFORE the mutation, or Cart.add's
           `cart:change` repaints the badge on the way past. */
        const img = cardImg(scope);
        const qty = qtyEl ? parseInt(qtyEl.textContent, 10) : 1;
        /* No flight for a product already in the basket, and none from inside
           the cart itself: the line appears in place, two finger-widths above
           the press, and there is nowhere further for it to go. */
        if (!Cart.find(product.id) && !add.closest('[data-drawer="cart"]')) {
          throwToCart(img, { card: true, tag: "+" + qty });
        }

        Cart.add(product, qty);
        toast("تمت الإضافة إلى السلة", "cart");
        return;
      }

      /* "أضف الجميع الى السلة" — the frequently-bought-together block.
         Adds this product plus every companion still ticked, in one go and
         with one flight, rather than three separate ghosts racing each
         other. Nothing ticked still adds the product being viewed, which is
         what the total says it will do. */
      const bundleAdd = e.target.closest("[data-bundle-add]");
      if (bundleAdd) {
        const box = bundleAdd.closest("[data-bundle]");
        if (!box) return;
        const picks = [];
        const base = productFrom(box);
        if (base) picks.push(base);
        box.querySelectorAll("[data-bundle-item]").forEach((row) => {
          const check = row.querySelector("[data-bundle-check]");
          if (check && !check.checked) return;
          const prod = productFrom(row);
          if (prod) picks.push(prod);
        });
        if (!picks.length) return;
        const img = box.querySelector("[data-bundle-item] img") || box.querySelector("img");
        // One ghost for the set, and only if it puts something new in there.
        if (picks.some((prod) => !Cart.find(prod.id))) {
          throwToCart(img, { card: true, tag: "+" + picks.length });
        }
        picks.forEach((prod) => Cart.add(prod, 1));
        toast(picks.length + " " + t("منتجات أُضيفت إلى السلة"));
        return;
      }

      /* Card stepper. No flight here, in either direction (Ahmed,
         2026-12-22): the add button already flew the product in, and a second
         ghost on every + slowed down anyone adding several. The number rolls
         and the badge ticks at once. Stepping below 1 drops the line, which
         puts the add button back. */
      const cardStep = e.target.closest("[data-card-step]");
      if (cardStep) {
        const product = productFrom(cardStep);
        if (!product) return;
        const delta = parseInt(cardStep.dataset.cardStep, 10);
        const it = Cart.find(product.id);
        const next = (it ? it.qty : 0) + delta;

        if (next < 1) {
          Cart.remove(product.id);
          toast("تمت الإزالة من السلة", "info");
          return;
        }
        if (it) Cart.setQty(product.id, next);
        else Cart.add(product, 1);

        pulse(cardStep);
        // The quantity itself is NOT pulsed here any more: syncCardSteppers
        // rolls it directionally on the same tick, and a pulse started after
        // the roll would win the transform and cancel it mid-slide.
        return;
      }

      /* Cart line stepper. Cart.setQty removes the line by itself below 1, so
         the trash state of the − button needs no separate branch — it is the
         same press, and the store already did the right thing with it. The
         toast is here because removal is now one tap from a quantity of 1,
         where it used to need the separate حذف link: it names what went, so an
         accidental press is recoverable knowledge rather than a row that
         vanished. */
      const step = e.target.closest("[data-cart-step]");
      if (step) {
        const line = step.closest("[data-cart-line]");
        const it = Cart.find(line.dataset.id);
        if (!it) return;
        const next = it.qty + parseInt(step.dataset.cartStep, 10);
        Cart.setQty(it.id, next);
        if (next < 1) toast("تمت الإزالة من السلة", "info");
        return;
      }
    });
  }

  /* ---------------------------------------------------------------
     Favourites UI

     Two jobs: reflect saved state onto every heart button on the page, and
     drive the favourites account page.

     The heart's filled/outline state is expressed purely through
     `aria-pressed` — the accessible state and the visual state are the same
     attribute, so they cannot drift. styles.css does the icon swap off that
     selector. Note it does NOT use the `hidden` attribute: `[hidden]` is
     already forced with `!important` in styles.css, which would make the
     state impossible to override back on. See CLAUDE.md.
     --------------------------------------------------------------- */
  function syncFavButtons(scope) {
    (scope || document).querySelectorAll("[data-fav-toggle]").forEach((btn) => {
      const product = productFrom(btn);
      if (!product) return;
      const on = Favs.has(product.id);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.setAttribute("aria-label", t(on ? "إزالة من المفضلة" : "أضف إلى المفضلة"));
    });
  }

  /*
   * The favourites page ships every catalogue card in the DOM, hidden, and
   * this reveals the saved ones — the same "filter what is already rendered"
   * approach the listing chips use, so the card markup still comes from
   * components.py alone rather than being duplicated in JS, and it works
   * from file:// with no fetch.
   */
  function renderFavsPage() {
    const grid = document.querySelector("[data-favs-grid]");
    if (!grid) return;
    let shown = 0;
    grid.querySelectorAll("[data-product]").forEach((card) => {
      const on = Favs.has(card.dataset.id);
      card.hidden = !on;
      if (on) shown++;
    });
    const empty = document.querySelector("[data-favs-empty]");
    if (empty) empty.hidden = shown > 0;
    grid.hidden = shown === 0;
    const countEl = document.querySelector("[data-favs-count]");
    if (countEl) countEl.textContent = String(shown);
  }

  /* ---------------------------------------------------------------
     Demo auth UI — the sign-in form, and the chrome that reflects it.
     --------------------------------------------------------------- */
  function initAuthUI() {
    Auth.init();

    // Return-destination from ?next= — only a same-site .html filename is
    // honoured, never an absolute URL from the query string (open-redirect).
    const nextParam = () => {
      try {
        return new URLSearchParams(location.search).get("next") || "";
      } catch (e) {
        return "";
      }
    };
    const safeNext = (n) => (/^[a-z0-9_-]+\.html$/i.test(String(n || "")) ? n : "");

    const paintAccountLinks = () => {
      const authed = Auth.isAuthed();
      const u = Auth.user();
      document.querySelectorAll("[data-account-link]").forEach((el) => {
        el.setAttribute("href", pageHref(authed ? "/my-account" : "/login"));
        const label = el.querySelector("[data-account-label]");
        if (label) {
          label.textContent = authed
            ? currentLang() === "en"
              ? u.nameEn
              : u.name
            : t("الحساب");
        }
      });
      document.querySelectorAll("[data-authed-only]").forEach((el) => {
        el.hidden = !authed;
      });
      document.querySelectorAll("[data-anon-only]").forEach((el) => {
        el.hidden = authed;
      });
      // Email-verify banner — only for a signed-in user whose email is
      // EXPLICITLY unverified (a freshly registered account). Undefined counts
      // as verified, so an older demo session never surfaces it.
      document.querySelectorAll("[data-email-unverified]").forEach((el) => {
        el.hidden = !(authed && u && u.emailVerified === false);
      });
      // The verify page shows the mobile the OTP was "sent" to.
      const p = Auth.pending();
      // Register lets the shopper pick the channel; login has none and keeps
      // the plain mobile wording.
      const via = p && p.channel;
      document.querySelectorAll("[data-otp-mobile]").forEach((el) => {
        el.textContent = (p && (via === "email" ? p.email : p.mobile)) || "—";
      });
      document.querySelectorAll("[data-otp-lead]").forEach((el) => {
        if (via === "email") el.textContent = t("أدخل رمز التحقق المكوّن من 6 أرقام المُرسل على الإيميل");
        else if (via === "whatsapp") el.textContent = t("أدخل رمز التحقق المكوّن من 6 أرقام المُرسل على واتساب إلى");
      });
      document.querySelectorAll("[data-otp-heading]").forEach((el) => {
        if (via === "email") el.textContent = t("التحقق من البريد الالكتروني");
      });
    };

    document.addEventListener("auth:change", paintAccountLinks);
    paintAccountLinks();

    // Passwordless LOGIN — a mobile number, then hand off to the OTP page.
    document.querySelectorAll("[data-login-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const mobile = (form.querySelector('[name="mobile"]') || {}).value || "";
        if (String(mobile).replace(/\D/g, "").length < 6) {
          toast(t("من فضلك أدخل رقم موبايل صحيح"), "error");
          return;
        }
        Auth.startLogin(mobile, safeNext(nextParam()));
        window.location.href = pageHref("/verify");
      });
    });

    // REGISTER — capture the details, then hand off to the same OTP page.
    // The sign-up method decides whether the email is mandatory (the mobile
    // always is): a wrapper whose data-required-when names the checked method
    // gets required on its input AND its star shown, otherwise it loses both.
    // One function paints both, so the star can never promise a rule the form
    // does not enforce.
    document.querySelectorAll("[data-register-form]").forEach((form) => {
      const channel = () => (form.querySelector('[name="otp-channel"]:checked') || {}).value || "whatsapp";
      const syncRequired = () => {
        const via = channel();
        form.querySelectorAll("[data-required-when]").forEach((wrap) => {
          const on = wrap.getAttribute("data-required-when") === via;
          const input = wrap.querySelector("input");
          if (input) input.required = on;
          const star = wrap.querySelector("[data-required-star]");
          if (star) star.hidden = !on;
        });
      };
      form.querySelectorAll('[name="otp-channel"]').forEach((r) => r.addEventListener("change", syncRequired));
      syncRequired();

      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const val = (n) => (form.querySelector('[name="' + n + '"]') || {}).value || "";
        const mobile = val("phone") || val("mobile");
        if (String(mobile).replace(/\D/g, "").length < 6) {
          toast(t("من فضلك أدخل رقم موبايل صحيح"), "error");
          return;
        }
        Auth.startRegister(
          {
            firstName: val("first-name"),
            lastName: val("last-name"),
            mobile: mobile,
            email: val("email"),
            channel: channel(),
          },
          safeNext(nextParam()),
        );
        window.location.href = pageHref("/verify");
      });
    });

    /* ---- Field-level validation -------------------------------------
       The error slot is built by `phone_field(error_id=...)` and already
       carries the aria wiring, so this only flips `hidden` and the invalid
       class. The message and the red border therefore cannot drift apart:
       one call paints both, one call clears both. */
    const setFieldError = (fieldEl, message) => {
      if (!fieldEl) return;
      const box = fieldEl.querySelector("[data-phone-box]");
      const err = fieldEl.querySelector("[data-field-error]");
      const txt = err && err.querySelector("[data-field-error-text]");
      if (box) box.classList.toggle("is-invalid", !!message);
      const input = fieldEl.querySelector("input");
      if (input) input.setAttribute("aria-invalid", message ? "true" : "false");
      if (!err) return;
      if (message) {
        if (txt) txt.textContent = message;
        err.hidden = false;
      } else {
        err.hidden = true;
      }
    };

    // GOOGLE sign-in. No provider SDK in a static export, so this stands in
    // for the OAuth round-trip and returns the demo profile — which, like a
    // real Google profile, has no phone number. The ROUTING below is the part
    // that is not a stand-in: an account with no mobile cannot complete, so it
    // goes to complete-mobile.html; one that already has a number goes
    // straight to the shared OTP page.
    document.querySelectorAll("[data-google-signin]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = Auth.startGoogle(DEMO_GOOGLE, safeNext(nextParam()));
        window.location.href = pageHref(p.needsMobile ? "/complete-mobile" : "/verify");
      });
    });

    // COMPLETE-MOBILE — the Google account's missing phone number.
    const gForm = document.querySelector("[data-google-mobile-form]");
    if (gForm) {
      const pending = Auth.pending();
      // Same guard verify.html uses: no pending Google flow means there is
      // nothing to complete, so this page was reached directly.
      if (!pending || pending.mode !== "google") {
        window.location.href = pageHref("/login");
        return;
      }
      // Paint the provider identity from the pending record — never baked
      // into the page, the same rule the checkout address chooser follows.
      // Google gives one display name; the first word is the first name and
      // the rest the last name, prefilled but still editable. A value the
      // shopper already typed (or confirmed on an earlier visit) wins.
      document.querySelectorAll("[data-google-email]").forEach((el) => {
        el.textContent = pending.email || "";
      });
      const gField = (n) => gForm.querySelector('[name="' + n + '"]');
      const parts = String(pending.name || "").trim().split(/\s+/).filter(Boolean);
      const fillIfEmpty = (n, v) => {
        const el = gField(n);
        if (el && !el.value && v) el.value = v;
      };
      fillIfEmpty("first-name", pending.firstName || parts[0] || "");
      fillIfEmpty("last-name", pending.lastName || parts.slice(1).join(" "));
      ["first-name", "last-name"].forEach((n) => {
        const el = gField(n);
        if (el) el.addEventListener("input", () => el.removeAttribute("aria-invalid"));
      });

      const fieldEl = gForm.querySelector("[data-phone-field]");
      const input = gForm.querySelector('[name="mobile"]');
      const country = gForm.querySelector('[name="mobile-country"]');
      // Clear the error the moment they start fixing it — an error that
      // outlives the mistake reads as a field that will not accept anything.
      if (input) input.addEventListener("input", () => setFieldError(fieldEl, ""));

      gForm.addEventListener("submit", (e) => {
        e.preventDefault();
        // Names first, in reading order. The form is novalidate (see
        // complete_mobile.py), so the required check is ours.
        for (const n of ["first-name", "last-name"]) {
          const el = gField(n);
          if (el && !el.value.trim()) {
            el.setAttribute("aria-invalid", "true");
            toast(t(n === "first-name" ? "من فضلك أدخل الاسم الأول" : "من فضلك أدخل الاسم الاخير"), "error");
            el.focus();
            return;
          }
        }
        const raw = String((input && input.value) || "").trim();
        const digits = raw.replace(/\D/g, "");
        if (!raw) {
          setFieldError(fieldEl, t("رقم الموبايل مطلوب لإكمال إنشاء الحساب"));
          if (input) input.focus();
          return;
        }
        if (digits.length < 8 || digits.length > 15) {
          setFieldError(fieldEl, t("من فضلك أدخل رقم موبايل صحيح"));
          if (input) input.focus();
          return;
        }
        setFieldError(fieldEl, "");
        const code = (country && country.value) || "+20";
        // Stored with its dial code so the OTP page states the number the
        // code was "sent" to in full, exactly as typed.
        Auth.setPendingMobile(code + " " + digits);
        // Date of birth only counts when all three parts are chosen; a half
        // date is dropped rather than stored as a guess.
        const dv = (n) => ((gField(n) || {}).value || "").trim();
        const dob =
          dv("dob-day") && dv("dob-month") && dv("dob-year")
            ? { day: dv("dob-day"), month: dv("dob-month"), year: dv("dob-year") }
            : null;
        const g = gForm.querySelector('[name="gender"]:checked');
        Auth.setPendingProfile({
          firstName: dv("first-name"),
          lastName: dv("last-name"),
          dob: dob,
          gender: g ? g.value : "",
        });
        window.location.href = pageHref("/verify");
      });

      // "Sign in with another account" — drop the half-finished Google flow
      // rather than leave it pending, or the next visit to the OTP page would
      // resume a sign-in the shopper just abandoned.
      const cancel = gForm.querySelector("[data-google-cancel]");
      if (cancel) {
        cancel.addEventListener("click", () => {
          Auth.logout();
          window.location.href = pageHref("/login");
        });
      }
    }

    // OTP verify page.
    const otpForm = document.querySelector("[data-otp-form]");
    if (otpForm) {
      // No pending flow means there is nothing to verify — bounce to sign in.
      if (!Auth.pending()) {
        window.location.href = pageHref("/login");
        return;
      }
      const boxes = [...otpForm.querySelectorAll("[data-otp-box]")];
      const readCode = () => boxes.map((b) => b.value).join("").trim();
      // Single-digit boxes with auto-advance and backspace between them.
      boxes.forEach((box, i) => {
        box.addEventListener("input", () => {
          box.value = box.value.replace(/\D/g, "").slice(-1);
          box.classList.toggle("is-filled", !!box.value);
          if (box.value && i < boxes.length - 1) boxes[i + 1].focus();
        });
        box.addEventListener("keydown", (ev) => {
          if (ev.key === "Backspace" && !box.value && i > 0) boxes[i - 1].focus();
        });
      });
      const msg = otpForm.querySelector("[data-otp-msg]");
      otpForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const res = Auth.verifyOtp(readCode());
        if (res.ok) {
          if (msg) msg.hidden = true;
          // Flip the button to a "verified" state before the redirect so the
          // shopper sees the success, not an instant page swap (Ahmed).
          const submitBtn = otpForm.querySelector("[data-otp-submit]");
          if (submitBtn) {
            submitBtn.textContent = "✓ " + t("تم التحقق");
            submitBtn.disabled = true;
            submitBtn.classList.add("opacity-90", "pointer-events-none");
          }
          toast(t("تم تسجيل الدخول بنجاح"));
          const dest = safeNext(res.next);
          setTimeout(() => {
            window.location.href = dest || pageHref("/my-account");
          }, 1100);
        } else if (msg) {
          msg.textContent = t("رمز التحقق غير صحيح، حاول مرة أخرى");
          msg.hidden = false;
        } else {
          toast(t("رمز التحقق غير صحيح، حاول مرة أخرى"), "error");
        }
      });
      // Resend with a cooldown (Ahmed, 2026-08-04): after a "send" the button
      // disables and counts down the seconds left before another send is
      // allowed; it re-enables at zero. The cooldown also runs on load, since a
      // code was just sent arriving here.
      const RESEND_COOLDOWN = 30;
      const resendBtn = otpForm.querySelector("[data-resend-otp]");
      if (resendBtn) {
        const baseLabel = resendBtn.textContent.trim();
        let resendTimer = null;
        const cooldown = (secs) => {
          let left = secs;
          resendBtn.disabled = true;
          resendBtn.classList.add("opacity-50", "pointer-events-none");
          const paint = () => {
            if (left <= 0) {
              clearInterval(resendTimer);
              resendTimer = null;
              resendBtn.disabled = false;
              resendBtn.classList.remove("opacity-50", "pointer-events-none");
              resendBtn.textContent = baseLabel;
              return;
            }
            resendBtn.textContent =
              t("إعادة الإرسال خلال") +
              ' ' + left + ' ' + t("ثانية");
            left -= 1;
          };
          paint();
          resendTimer = setInterval(paint, 1000);
        };
        resendBtn.addEventListener("click", () => {
          if (resendBtn.disabled) return;
          toast(t("تم إرسال رمز جديد"));
          cooldown(RESEND_COOLDOWN);
        });
        cooldown(RESEND_COOLDOWN);
      }
    }

    // Verify-email button on the dashboard banner.
    document.querySelectorAll("[data-verify-email]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (Auth.verifyEmail()) toast(t("تم تأكيد بريدك الإلكتروني بنجاح"));
      });
    });

    document.querySelectorAll("[data-logout]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        Auth.logout();
        toast(t("تم تسجيل الخروج"));
        setTimeout(() => (window.location.href = pageHref("/")), 600);
      });
    });
  }

  /* ---------------------------------------------------------------
     "شاهدت هذا مؤخراً" — the recently-viewed rail on the product page.

     Renders the SAME card shape as `product_card()` in components.py
     (`.product-card`, `.product-card__frame`, `[data-card-stepper]` and all)
     so it drops straight into the existing add-to-cart delegation and
     `syncCardSteppers()` with no card-specific wiring. It only omits the
     sale strike-through and the "peek" zoom badge, because a stored view —
     unlike a card built from catalog.json — never carries `regular`/`sale`.
     --------------------------------------------------------------- */
  function recentCardHTML(p) {
    const id = esc(String(p.id));
    const name = esc(p.name || "");
    // Same rule as the build-time card: a product sold in several sizes routes
    // to the choice instead of offering an add. Entries stored before the size
    // count existed simply come back as 0 and behave as they always did.
    const sizes = Number(p.sizes) || 0;
    const choose = sizes >= 2 ? "اختر الحجم" : p.hasGift ? "اختر هديتك" : "";
    return `
      <article class="product-card carousel-slide w-[260px] xl:w-[300px] shrink-0"
               data-product data-id="${id}" data-name="${name}" data-price="${Number(p.price) || 0}" data-image="${esc(p.image || "")}"${sizes >= 2 ? ` data-sizes="${sizes}"` : ""}${p.hasGift ? " data-has-gift" : ""}>
        <div class="product-card__frame flex flex-col bg-white shadow-custom4 rounded-2xl h-full overflow-hidden">
          <a href="product-${id}.html" class="product-card__media product-ratio block relative bg-white p-4">
            <img src="${esc(p.image || "")}" alt="${name}" class="mx-auto w-full h-full object-contain" loading="lazy" />
          </a>
          <div class="flex flex-col flex-1 gap-1.5 p-4">
            <h3 class="min-h-10 font-semibold text-[#062A1C] text-sm xl:text-base leading-5 line-clamp-2">
              <a href="product-${id}.html" data-product-title class="hover:text-primary transition-colors">${name}</a>
            </h3>
            <div class="flex flex-wrap items-center gap-2 pt-0.5">
              <span style="line-height:.62" class="bg-accent-yellow px-2 rounded font-bold text-[#062A1C] text-base latin">${egp(Number(p.price) || 0)}</span>
            </div>
            <div class="pt-2">
              ${
                choose
                  ? `<a href="product-${id}.html" data-card-choose class="btn-std btn-elevate block bg-cta hover:bg-cta-hover rounded-full w-full font-semibold text-white text-center">${esc(t(choose))}</a>`
                  : `<button type="button" data-add-to-cart
                      class="btn-std btn-elevate w-full bg-cta hover:bg-cta-hover rounded-full font-semibold text-white">اضف الى السلة</button>`
              }
              <div data-card-stepper hidden role="group" aria-label="العدد" class="mini-stepper mini-stepper--card">
                <button type="button" data-card-step="-1" data-line-dec aria-label="إنقاص" class="mini-step"><span data-line-dec-minus>${ICON.minus}</span><span data-line-dec-trash hidden>${ICON.trash}</span></button>
                <span data-card-qty class="latin">1</span>
                <button type="button" data-card-step="1" aria-label="زيادة" class="mini-step mini-step--plus"><span>${ICON.plus}</span></button>
              </div>
            </div>
          </div>
        </div>
      </article>`;
  }

  // The rail must show at least this many on EVERY product page (Ahmed,
  // 2026-07-30) — an empty "previously seen" strip on a first visit read as
  // broken. Genuine history leads; when there is less of it than this we top
  // up from a real-product pool so the section is never sparse. Display-only:
  // the padding is NOT written back into the Recent store, so it never
  // masquerades as something the shopper actually viewed once they browse.
  const RECENT_MIN = 4;
  const RECENT_FALLBACK = FAVS_SEED; // real catalogue products, {id,name,price,image}

  function initRecentlyViewed() {
    Recent.init();

    document.querySelectorAll("[data-recently-viewed]").forEach((section) => {
      const track = section.querySelector("[data-recent-track]");
      if (!track) return;
      const excludeId = section.dataset.excludeId;
      const items = Recent.exclude(excludeId);

      // Pad up to RECENT_MIN with fallback products, skipping the current
      // product and anything already in the list (dedupe by id).
      if (items.length < RECENT_MIN) {
        const have = new Set(items.map((x) => String(x.id)));
        have.add(String(excludeId));
        for (const p of RECENT_FALLBACK) {
          if (items.length >= RECENT_MIN) break;
          if (have.has(String(p.id))) continue;
          items.push(p);
          have.add(String(p.id));
        }
      }

      if (!items.length) return; // only if the pool itself is empty
      track.innerHTML = items.map(recentCardHTML).join("");
      section.hidden = false;
      syncCardSteppers(section);
    });

    // Record the CURRENT product as viewed AFTER rendering the rail above,
    // so a product never lists itself the first time its own page loads.
    const host = document.querySelector("[data-record-view]");
    const product = host && productFrom(host);
    if (product) Recent.add(product);
  }

  function initFavsUI() {
    Favs.init();

    const refresh = () => {
      syncFavButtons();
      renderFavsPage();
      // Keep every wishlist-count pill in step with the store — the account
      // sidebar shows one on ALL its pages, not just the favourites page that
      // renderFavsPage runs on (Ahmed, 2026-08-04).
      const n = String(Favs.count());
      document
        .querySelectorAll("[data-favs-count]")
        .forEach((el) => (el.textContent = n));
    };
    document.addEventListener("favs:change", refresh);
    refresh();

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-fav-toggle]");
      if (!btn) return;
      const product = productFrom(btn);
      if (!product) return;

      const wasOn = Favs.has(product.id);
      const on = Favs.toggle(product);
      toast(on ? "تمت الإضافة إلى المفضلة" : "تمت الإزالة من المفضلة");

      // The heart itself always reacts, so the control feels alive even where
      // there is nowhere to fly to (the phone masthead has no account icon).
      pulse(btn);
      if (!on || wasOn) return;

      const target = visibleAccountTarget();
      if (!target) return;
      // A filled heart in the brand red-pink, not a clone of the button — the
      // button is an outline at rest, and an outline reads as nothing at 16px.
      const heartGhost =
        '<span style="display:grid;place-items:center;width:100%;height:100%;color:#e0245e">' +
        ICON.heartFull +
        "</span>";
      flyTo(btn, target, heartGhost).then(() => {
        pulse(target);
      });
    });
  }

  /* ---------------------------------------------------------------
     Products mega-panel (desktop)
     --------------------------------------------------------------- */
  function initMegaMenu() {
    const toggle = document.querySelector("[data-megamenu-toggle]");
    const panel = document.getElementById("mega-panel");
    if (!toggle || !panel) return;
    const caret = toggle.querySelector("[data-megamenu-caret]");
    const cats = [...panel.querySelectorAll("[data-mega-cat]")];
    const subs = [...panel.querySelectorAll("[data-mega-sub]")];

    /* The caret flip is a class, not an inline transform, so it eases with the
       shared `.chevron` rule rather than snapping. */
    const setOpen = (open) => {
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (caret) caret.classList.toggle("chevron--open", open);
    };

    const activate = (idx) => {
      idx = String(idx);
      cats.forEach((b) => (b.dataset.active = b.dataset.megaCat === idx));
      subs.forEach((u) => (u.hidden = u.dataset.megaSub !== idx));
    };

    /* Hover-intent — the fix for "travelling to the left". Crossing sibling
       rows to reach the stage must not swap the panel, so a switch is delayed
       and each fresh mouseenter cancels the pending one: only the row the
       pointer SETTLES on — the last entered before it dives into the stage —
       actually wins. ~110ms is under the notice threshold for a deliberate
       hover yet long enough to skip rows merely brushed in transit. The pending
       switch is deliberately NOT cancelled when the pointer leaves a row toward
       the stage (a fast dive would otherwise drop the category being aimed at)
       — only when it leaves the whole panel. Keyboard focus activates at once. */
    let timer = null;
    const clearPending = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };
    cats.forEach((b) => {
      const idx = b.dataset.megaCat;
      b.addEventListener("mouseenter", () => {
        clearPending();
        timer = setTimeout(() => activate(idx), 110);
      });
      b.addEventListener("focus", () => {
        clearPending();
        activate(idx);
      });
      // A row is a link: click navigates to the category — no activate() here.
    });
    panel.addEventListener("mouseleave", clearPending);

    // Up/Down move between rail rows for parity with hover.
    panel.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const i = cats.indexOf(document.activeElement);
      if (i === -1) return;
      e.preventDefault();
      const next = e.key === "ArrowDown" ? i + 1 : i - 1;
      cats[(next + cats.length) % cats.length].focus();
    });

    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(panel.hidden);
    });
    document.addEventListener("click", (e) => {
      if (!panel.hidden && !panel.contains(e.target) && !toggle.contains(e.target))
        setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  function initListing(scope) {
    const grid = scope.querySelector("[data-product-grid]");
    const chips = [...scope.querySelectorAll("[data-filter]")];
    if (!grid || !chips.length) return;

    const cards = [...grid.children];
    cards.forEach((c, i) => (c.dataset.order = i)); // "الأكثر مبيعاً" = as published
    const countEl = scope.querySelector("[data-result-count]");
    const emptyEl = scope.querySelector("[data-empty-state]");
    const select = scope.querySelector("[data-listing] select, select");

    const setChip = (el, on) => {
      el.classList.remove(...(on ? CHIP_OFF : CHIP_ON));
      el.classList.add(...(on ? CHIP_ON : CHIP_OFF));
      el.setAttribute("aria-current", on ? "true" : "false");
    };

    function apply(slug, sort) {
      const visible = cards.filter((c) => {
        const show = slug === "all" || c.dataset.cat === slug;
        c.hidden = !show;
        return show;
      });
      if (sort && sort !== "popular") {
        const dir = sort === "price-desc" ? -1 : 1;
        const key = sort === "newest" ? "id" : "price";
        visible.sort((a, b) =>
          sort === "newest"
            ? Number(b.dataset.id) - Number(a.dataset.id)
            : dir * (Number(a.dataset.price) - Number(b.dataset.price))
        );
      } else {
        visible.sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
      }
      visible.forEach((c) => grid.appendChild(c));
      if (countEl) countEl.textContent = visible.length;
      if (emptyEl) emptyEl.hidden = visible.length > 0;
      chips.forEach((c) => setChip(c, c.dataset.filter === slug));
    }

    let current = "all";
    chips.forEach((c) =>
      c.addEventListener("click", (ev) => {
        ev.preventDefault();
        current = c.dataset.filter;
        apply(current, select ? select.value : "popular");
        history.replaceState(null, "", "#" + current);
      })
    );
    if (select) {
      select.addEventListener("change", () => apply(current, select.value));
    }

    const readHash = () => {
      const h = (location.hash || "").replace("#", "");
      return h && chips.some((c) => c.dataset.filter === h) ? h : null;
    };

    // Arriving from the nav at shop.html#<slug> while already on shop.html is
    // a hash change, not a load — without this the page would sit unfiltered.
    window.addEventListener("hashchange", () => {
      const h = readHash();
      if (!h) return;
      current = h;
      apply(current, select ? select.value : "popular");
    });

    current = readHash() || "all";
    apply(current, select ? select.value : "popular");
  }

  /* ---------------------------------------------------------------
     Custom sort dropdown (desktop)

     A native <select> stays the source of truth, the mobile control (the OS
     picker beats a popover on a phone) and the no-JS fallback — see
     sort_select() in components.py. On desktop this hides it and drives a
     styled listbox that writes the choice straight back to the select and
     fires `change`, so initListing's sort wiring is untouched.

     The option labels are rendered at build time in Arabic, so
     translateDocument() — which runs BEFORE kInit on a language switch — keeps
     both the native <option>s and these rows translated. We only re-sync the
     trigger's own label text, on every kInit, from the already-translated row.
     --------------------------------------------------------------- */
  function initFancySelect(scope) {
    scope.querySelectorAll("[data-fancy-select]").forEach((box) => {
      const select = box.querySelector("select");
      const fallback = box.querySelector("[data-fancy-fallback]");
      const ui = box.querySelector("[data-fancy-ui]");
      const trigger = box.querySelector("[data-fancy-trigger]");
      const pop = box.querySelector("[data-fancy-pop]");
      const label = box.querySelector("[data-fancy-label]");
      const items = [...box.querySelectorAll("[data-fancy-opt]")];
      if (!select || !ui || !trigger || !pop || !label || !items.length) return;

      // Trigger label + selected marks, read from the (already translated)
      // rows. Runs on every kInit, so a language switch and a pick made through
      // the native mobile control both land here.
      // Size the native select to its CURRENT value's text (Ahmed, 2026-08-02).
      // A native <select> is otherwise as wide as its LONGEST option, so on
      // mobile — where the native control is what shows — the chevron sat after
      // the width of "السعر: من الأعلى" even while "الأكثر مبيعاً" was picked,
      // leaving a gap. Measuring the selected option lets the field hug its word
      // with the chevron a fixed gap away, on the phone as on desktop.
      const sizeNative = () => {
        const opt = select.options[select.selectedIndex];
        if (!opt) return;
        const cs = getComputedStyle(select);
        const probe = document.createElement("span");
        probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
        probe.style.fontSize = cs.fontSize;
        probe.style.fontFamily = cs.fontFamily;
        probe.style.fontWeight = cs.fontWeight;
        probe.textContent = opt.text;
        document.body.appendChild(probe);
        select.style.width = Math.ceil(probe.getBoundingClientRect().width) + 2 + "px";
        probe.remove();
      };
      const sync = () => {
        const active =
          items.find((li) => li.dataset.value === select.value) || items[0];
        label.textContent = active.querySelector("[data-opt-text]").textContent;
        items.forEach((li) =>
          li.setAttribute("aria-selected", li === active ? "true" : "false"),
        );
        sizeNative();
      };

      if (box.dataset.fancyReady) {
        sync();
        return;
      }
      box.dataset.fancyReady = "1";

      // Reveal the custom UI on desktop only; drop the native select from the
      // a11y tree there (this listbox replaces it) but keep it functional.
      // At every width now (Ahmed, 2026-12-08): the phone used to get the OS
      // picker here, and the site-wide dropdown made that the odd one out.
      fallback.classList.add("hidden");
      ui.classList.remove("hidden");
      select.setAttribute("aria-hidden", "true");
      select.tabIndex = -1;
      // Re-hug the native select on every pick (including the mobile OS picker),
      // and once now on init.
      select.addEventListener("change", sizeNative);
      sizeNative();

      const isOpen = () => !pop.classList.contains("hidden");
      function onOutside(e) {
        if (!box.contains(e.target)) close(false);
      }
      const open = () => {
        pop.classList.remove("hidden");
        trigger.setAttribute("aria-expanded", "true");
        (
          items.find((li) => li.getAttribute("aria-selected") === "true") ||
          items[0]
        ).focus();
        document.addEventListener("pointerdown", onOutside, true);
      };
      const close = (focusTrigger) => {
        pop.classList.add("hidden");
        trigger.setAttribute("aria-expanded", "false");
        document.removeEventListener("pointerdown", onOutside, true);
        if (focusTrigger) trigger.focus();
      };
      const choose = (li) => {
        if (select.value !== li.dataset.value) {
          select.value = li.dataset.value;
          select.dispatchEvent(new Event("change", { bubbles: true }));
        }
        sync();
        close(true);
      };

      trigger.addEventListener("click", () =>
        isOpen() ? close(false) : open(),
      );
      trigger.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
      items.forEach((li, i) => {
        li.tabIndex = -1;
        li.addEventListener("click", () => choose(li));
        li.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            choose(li);
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            (items[i + 1] || items[0]).focus();
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            (items[i - 1] || items[items.length - 1]).focus();
          } else if (e.key === "Escape") {
            e.preventDefault();
            close(true);
          } else if (e.key === "Tab") {
            close(false);
          }
        });
      });

      select.addEventListener("change", sync);
      sync();
    });
  }

  /* ---------------------------------------------------------------
     Shared dropdown (Ahmed, 2026-12-08: "unify that drop down style site
     wide"). Every select.select-control and select.country-select gets the
     sort control's look: a trigger that paints the current value, and a white
     floating list with a check on the chosen row. Selects marked
     data-dd-filter get a search box at the top of their list — the place
     lists (governorate, city, area, district) and the dial code alike. It
     folds Arabic the way search does, so "اسكندريه" finds "الإسكندرية".

     The native <select> stays the source of truth: it keeps its name, value,
     `required` and its change events, so the checkout, location and store
     code that reads and writes it did not change. It is hidden from view
     only (opacity, not display), so reportValidity() can still focus it and
     anchor the browser's "please select" bubble. The trigger is a pure paint
     of the select — every way the select can change (a pick, a programmatic
     .value, an option list rebuilt by innerHTML, a language switch, a
     disabled/hidden flip) repaints it — the aria-pressed contract again.

     The list is portalled to <body>, position:fixed off the trigger's rect:
     the selects live inside boxes that clip (the phone box, the sheets, the
     store list), and a sheet's transform would trap a fixed child. Because it
     is outside those boxes, its clicks and keys stop at the list, so the
     header location menu and the modal plumbing never read them as "outside".

     This reverses "native picker on phones" (DESIGN-NOTES section 3): typing
     to filter needs the custom list at every width. Tapping a place field on a
     phone raises the keyboard (that is the point of typing in the field); the
     dial-code list's own filter is never auto-focused on a touch screen.
     --------------------------------------------------------------- */
  const DD_CHECK =
    ICON.check;
  let ddUid = 0;
  let ddOpen = null; // the one open dropdown's close()

  function enhanceSelect(select) {
    if (select.dataset.ddReady) return;
    select.dataset.ddReady = "1";
    const uid = "dd" + ++ddUid;
    const country = select.classList.contains("country-select");
    const filterable = select.hasAttribute("data-dd-filter");
    // Every filterable list, place lists included, filters from a search
    // box at the TOP OF THE LIST (Ahmed, 2026-12-08, restored after a round
    // of typing into the field itself). The in-field combo below is kept
    // but switched off; set this back to `filterable && !country` to bring it
    // back.
    const combo = false;
    const baseCls =
      select.className.replace(/\b(select-control|country-select)\b/g, "") +
      " dd-trigger" + (country ? " dd-trigger--country" : "") + (combo ? " dd-combo" : "");

    let trigger, focusEl, text;
    if (combo) {
      trigger = document.createElement("div");
      trigger.className = baseCls;
      trigger.innerHTML =
        `<input type="text" class="dd-combo__input" role="combobox" autocomplete="off"
                aria-autocomplete="list" aria-haspopup="listbox" aria-expanded="false"
                aria-controls="${uid}-list" />`;
      focusEl = trigger.firstElementChild;
      // A press on the chevron or padding lands in the field, not beside it.
      trigger.addEventListener("pointerdown", (e) => {
        if (e.target !== focusEl && !focusEl.disabled) {
          e.preventDefault();
          focusEl.focus();
        }
      });
    } else {
      trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = baseCls;
      trigger.setAttribute("role", "combobox");
      trigger.setAttribute("aria-haspopup", "listbox");
      trigger.setAttribute("aria-expanded", "false");
      trigger.setAttribute("aria-controls", uid + "-list");
      trigger.innerHTML = '<span class="dd-trigger__text" data-dd-text></span>';
      text = trigger.firstChild;
      focusEl = trigger;
    }
    trigger.ddFocus = focusEl;
    // Name the control the way the select was named: its <label>, else its
    // aria-label.
    const lab = select.labels && select.labels[0];
    if (lab) {
      if (!lab.id) lab.id = uid + "-label";
      if (combo) focusEl.setAttribute("aria-labelledby", lab.id);
      else {
        text.id = uid + "-text";
        trigger.setAttribute("aria-labelledby", lab.id + " " + uid + "-text");
      }
      // A click on the label would focus the invisible select; send it to
      // the visible control instead.
      lab.addEventListener("click", (e) => {
        if (trigger.contains(e.target)) return;
        e.preventDefault();
        if (!focusEl.disabled) focusEl.focus();
      });
    } else if (select.getAttribute("aria-label")) {
      focusEl.setAttribute("aria-label", select.getAttribute("aria-label"));
    }
    select.after(trigger);
    select.classList.add("dd-native");
    select.tabIndex = -1;
    select.setAttribute("aria-hidden", "true");

    const isOpen = () => ddOpen && ddOpen.select === select;
    const paint = () => {
      const opt = select.options[select.selectedIndex];
      const empty = !opt || opt.value === "";
      if (combo) {
        // The prompt option ("اختر") becomes the field's placeholder; a real
        // value is the field's text — unless the shopper is mid-typing.
        if (!(isOpen() && ddOpen.typed)) focusEl.value = empty ? "" : opt.text;
        focusEl.placeholder = empty && opt ? opt.text : "";
        focusEl.disabled = select.disabled;
        trigger.classList.toggle("is-disabled", select.disabled);
      } else {
        text.textContent = opt ? opt.dataset.ddShort || opt.text : "";
        trigger.classList.toggle("is-placeholder", empty);
        trigger.disabled = select.disabled;
      }
      trigger.hidden = select.hidden;
      if (isOpen()) ddOpen.rebuild();
    };
    // Programmatic writes fire no event; catch them at the property.
    ["value", "selectedIndex"].forEach((prop) => {
      const d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, prop);
      Object.defineProperty(select, prop, {
        configurable: true,
        get() { return d.get.call(this); },
        set(v) { d.set.call(this, v); paint(); },
      });
    });
    select.addEventListener("change", () => {
      trigger.classList.remove("is-invalid");
      paint();
    });
    // The browser's bubble points at the invisible select; the red border
    // goes on what the shopper can see.
    select.addEventListener("invalid", () => trigger.classList.add("is-invalid"));
    new MutationObserver(paint).observe(select, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ["disabled", "hidden"],
    });
    const form = select.form;
    if (form) form.addEventListener("reset", () => setTimeout(paint));
    // Kept so a chained list (data-dd-next) can open this one by itself.
    select.ddTrigger = trigger;
    paint();

    if (combo) {
      const openIfClosed = () => {
        if (!isOpen() && !trigger.ddNoOpen) openDropdown(select, trigger);
      };
      focusEl.addEventListener("focus", openIfClosed);
      focusEl.addEventListener("click", openIfClosed);
      focusEl.addEventListener("input", () => {
        if (!isOpen()) openDropdown(select, trigger);
        ddOpen.typed = true;
        ddOpen.rebuild();
      });
      focusEl.addEventListener("keydown", (e) => {
        if (!isOpen() && ["ArrowDown", "ArrowUp", "Enter"].includes(e.key)) {
          e.preventDefault();
          openDropdown(select, trigger);
        }
      });
    } else {
      trigger.addEventListener("click", () => {
        if (isOpen()) ddOpen.close(false);
        else openDropdown(select, trigger);
      });
      trigger.addEventListener("keydown", (e) => {
        if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
          e.preventDefault();
          openDropdown(select, trigger);
        } else if (filterable && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          // Typing on the closed dial code opens it with the letter already
          // in its filter, as a native select's type-ahead would.
          e.preventDefault();
          openDropdown(select, trigger, e.key);
        }
      });
    }
  }

  function openDropdown(select, trigger, seed, opts) {
    if (ddOpen) ddOpen.close(false);
    const swap = !!(opts && opts.swap);
    const combo = trigger.classList.contains("dd-combo");
    const filterable = select.hasAttribute("data-dd-filter");
    const touch = window.matchMedia("(hover: none)").matches;
    const focusEl = trigger.ddFocus || trigger;
    const listId = focusEl.getAttribute("aria-controls");
    /* On phones a searchable list is a BOTTOM SHEET (Ahmed, 2026-12-08):
       the field's label as its title, a close button, the search box, then
       the list, over a dimmed page. Below md only; wider screens keep the
       list floating under the field. Unsearchable selects stay floating at
       every width — a short list does not need a sheet. */
    const sheet = filterable && !combo && window.matchMedia("(max-width: 767.98px)").matches;
    const lab = select.labels && select.labels[0];
    // A label may WRAP its select (the listing's area filter does), and then
    // its textContent carries every option too. Read the label's own words:
    // its text minus anything inside a control or the enhanced dropdown.
    const labelText = (el) => {
      const c = el.cloneNode(true);
      c.querySelectorAll("select, option, button, input, ul, [role=listbox], .dd-native").forEach((n) => n.remove());
      return c.textContent.replace(/\*/g, "").replace(/\s+/g, " ").trim();
    };
    const title = (lab && labelText(lab)) || select.getAttribute("aria-label") || "";
    const scrim = sheet ? document.createElement("div") : null;
    if (scrim) {
      scrim.className = "dd-scrim fixed inset-0 z-[129] bg-black/40" + (swap ? " dd-scrim--held" : "");
      document.body.appendChild(scrim);
    }
    const pop = document.createElement("div");
    pop.className = sheet
      ? "dd-pop dd-pop--sheet fixed inset-x-0 bottom-0 z-[130] flex flex-col bg-white shadow-custom3 px-4 pt-3 rounded-t-2xl" + (swap ? " dd-pop--swap" : "")
      : "dd-pop fixed z-[130] flex flex-col bg-white shadow-custom3 p-1.5 border border-neutral-divider rounded-2xl";
    pop.setAttribute("dir", document.documentElement.dir || "rtl");
    if (sheet) {
      pop.setAttribute("role", "dialog");
      pop.setAttribute("aria-modal", "true");
      if (title) pop.setAttribute("aria-label", title);
    }
    pop.innerHTML =
      (sheet
        ? `<div class="flex justify-between items-center gap-3 mb-2 shrink-0">
             <p class="font-bold text-[#062A1C] text-base">${esc(title)}</p>
             <button type="button" data-dd-close aria-label="${esc(t("إغلاق"))}"
                     class="place-items-center grid -me-2 rounded-full text-[#062A1C] size-11"><span class="w-4 h-4">${ICON.close}</span></button>
           </div>`
        : "") +
      (filterable && !combo
        ? `<div class="${sheet ? "dd-sheet-search flex items-center gap-2 mb-2 px-3 border border-neutral-divider rounded-lg h-11 shrink-0" : "flex items-center gap-2 mb-1.5 px-3 border-neutral-divider border-b h-11 shrink-0"}">
             <span class="w-4 h-4 text-neutral-secondary shrink-0">${ICON.search}</span>
             <input type="search" data-dd-filter-input autocomplete="off" role="combobox" aria-autocomplete="list"
                    aria-controls="${listId}" aria-expanded="true" placeholder="${esc(t("اكتب للبحث"))}"
                    class="flex-1 bg-transparent outline-none min-w-0 text-[#062A1C] text-sm placeholder:text-neutral-secondary" />
           </div>`
        : "") +
      `<ul role="listbox" id="${listId}" tabindex="-1" class="flex flex-col gap-0.5 min-h-0 overflow-y-auto overscroll-contain outline-none"></ul>
       <p data-dd-empty hidden class="px-3 py-4 text-neutral-secondary text-sm text-center">${esc(t("لا توجد نتائج"))}</p>`;
    document.body.appendChild(pop);
    const list = pop.querySelector("ul");
    // The text the list filters on: the field itself (combo), the list's own
    // search box (dial code), or none.
    const input = combo ? focusEl : pop.querySelector("[data-dd-filter-input]");
    const empty = pop.querySelector("[data-dd-empty]");
    const keyEl = input || list;
    let rows = [];
    let active = -1;

    const visible = () => rows.filter((li) => !li.hidden);
    const setActive = (li) => {
      rows.forEach((r) => r.classList.toggle("is-active", r === li));
      active = li ? rows.indexOf(li) : -1;
      if (li) {
        keyEl.setAttribute("aria-activedescendant", li.id);
        li.scrollIntoView({ block: "nearest" });
      } else keyEl.removeAttribute("aria-activedescendant");
    };
    const build = () => {
      const opts = [...select.options];
      list.innerHTML = opts
        .map((o, i) => {
          const on = i === select.selectedIndex && o.value !== "";
          return `<li role="option" id="${listId}-${i}" data-dd-index="${i}" aria-selected="${on}"
                      ${o.disabled ? 'aria-disabled="true"' : ""}
                      class="dd-opt flex items-center gap-2 px-3 py-2 rounded-xl cursor-pointer text-sm font-medium text-[#062A1C] transition-colors${o.value === "" ? " dd-opt--prompt" : ""}">
                    <span class="w-4 h-4 shrink-0 text-cta dd-opt__check">${DD_CHECK}</span>
                    ${o.dataset.ddName
                      ? `<span class="min-w-0">${esc(o.dataset.ddName)}</span>
                         <span class="ms-auto text-neutral-secondary"><span dir="ltr" class="latin">${esc(o.dataset.ddShort || "")}</span></span>`
                      : `<span class="min-w-0">${esc(o.text)}</span>`}
                  </li>`;
        })
        .join("");
      rows = [...list.children];
    };
    const filter = () => {
      // In the field, its text is the current value until the shopper types;
      // only typed text filters.
      const q = input && (!combo || handle.typed) ? fold(input.value.trim()) : "";
      // The empty "اختر" prompt row is a placeholder, not an answer, so it
      // is never a row in the list (Ahmed, 2026-12-08). It still paints the
      // closed field while nothing is chosen.
      rows.forEach((li) => {
        const o = select.options[+li.dataset.ddIndex];
        li.hidden = o.value === "" || (!!q && !fold(o.text).includes(q));
      });
      // Places that START with what was typed come first.
      if (q) {
        const v = visible();
        const head = v.filter((li) => fold(select.options[+li.dataset.ddIndex].text).startsWith(q));
        head.concat(v.filter((li) => !head.includes(li))).forEach((li) => list.appendChild(li));
      } else rows.forEach((li) => list.appendChild(li));
      empty.hidden = visible().length > 0;
      const v = visible();
      setActive(q ? v[0] : v.find((li) => li.getAttribute("aria-selected") === "true") || null);
      place();
    };
    const place = () => {
      if (sheet) {
        // Sit on the VISIBLE viewport's floor, so a raised keyboard pushes
        // the sheet up instead of covering its list.
        const vv = window.visualViewport;
        const floor = vv ? window.innerHeight - (vv.height + vv.offsetTop) : 0;
        const vh = vv ? vv.height : window.innerHeight;
        pop.style.bottom = Math.max(0, floor) + "px";
        pop.style.maxHeight = Math.round(Math.min(vh * 0.75, vh - 48)) + "px";
        return;
      }
      const r = trigger.getBoundingClientRect();
      const vv = window.visualViewport;
      const vh = vv ? vv.height + vv.offsetTop : window.innerHeight;
      const vw = document.documentElement.clientWidth;
      const minW = select.classList.contains("country-select") ? 260 : 200;
      const w = Math.min(Math.max(r.width, minW), vw - 16);
      const rtl = pop.getAttribute("dir") === "rtl";
      // Align the list's start edge with the trigger's, then keep it on screen.
      let left = rtl ? r.right - w : r.left;
      left = Math.max(8, Math.min(left, vw - w - 8));
      const below = vh - r.bottom - 12;
      const above = r.top - 12;
      const want = Math.min(pop.scrollHeight, 360);
      const up = below < Math.min(want, 220) && above > below;
      const room = Math.max(140, Math.min(360, up ? above : below));
      pop.style.width = w + "px";
      pop.style.left = left + "px";
      pop.style.maxHeight = room + "px";
      pop.style.top = up ? "" : r.bottom + 6 + "px";
      pop.style.bottom = up ? window.innerHeight - r.top + 6 + "px" : "";
    };
    const choose = (li) => {
      if (!li || li.getAttribute("aria-disabled") === "true") return;
      const i = +li.dataset.ddIndex;
      handle.typed = false;
      if (select.selectedIndex !== i) {
        select.selectedIndex = i;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
      /* On a phone, a governorate pick SWAPS the sheet to its area list
         (Ahmed, 2026-12-08): data-dd-next names the select that depends on
         this one. Its options were refilled by the change above, so it is
         opened as it now stands; one area (or none) is no choice, and then
         the sheet just closes. */
      const nextSel = sheet && select.dataset.ddNext;
      const scope = select.form || select.closest("[data-modal], [data-sheet], [data-drawer]") || document;
      const next = nextSel && scope.querySelector(nextSel);
      const real = next ? [...next.options].filter((o) => o.value !== "").length : 0;
      if (next && next.ddTrigger && !next.disabled && !next.hidden && real > 1) {
        close(false);
        openDropdown(next, next.ddTrigger, undefined, { swap: true });
        return;
      }
      close(true);
    };
    const onOutside = (e) => {
      if (!pop.contains(e.target) && !trigger.contains(e.target)) close(false);
    };
    const onMove = () => place();
    const onKey = (e) => {
      const v = visible();
      const i = v.indexOf(rows[active]);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!v.length) return;
        const n = e.key === "ArrowDown" ? (i + 1) % v.length : (i - 1 + v.length) % v.length;
        setActive(v[i === -1 ? 0 : n]);
      } else if (e.key === "Home" && !input) {
        e.preventDefault(); setActive(v[0]);
      } else if (e.key === "End" && !input) {
        e.preventDefault(); setActive(v[v.length - 1]);
      } else if (e.key === "Enter" || (e.key === " " && !input)) {
        // Also keeps Enter in the field from submitting the checkout form.
        e.preventDefault();
        choose(rows[active]);
      } else if (e.key === "Escape") {
        e.preventDefault();
        // Stop here, or the sheet / location menu underneath closes too.
        e.stopPropagation();
        // Escape clears typed text before it closes, as search does.
        if (combo && handle.typed) {
          handle.typed = false;
          input.value = "";
          filter();
        } else if (!combo && input && input.value) {
          input.value = "";
          filter();
        } else close(true);
      } else if (e.key === "Tab") {
        close(false);
      }
    };
    function close(refocus) {
      if (ddOpen !== handle) return;
      ddOpen = null;
      pop.remove();
      if (scrim) scrim.remove();
      focusEl.setAttribute("aria-expanded", "false");
      focusEl.removeAttribute("aria-activedescendant");
      document.removeEventListener("pointerdown", onOutside, true);
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
      if (window.visualViewport) window.visualViewport.removeEventListener("resize", onMove);
      if (combo) {
        focusEl.removeEventListener("keydown", onKey);
        // Half-typed text that was never picked goes back to the value.
        handle.typed = false;
        const opt = select.options[select.selectedIndex];
        focusEl.value = opt && opt.value !== "" ? opt.text : "";
      }
      if (refocus) {
        // Refocusing the field must not reopen the list it just closed.
        trigger.ddNoOpen = true;
        focusEl.focus();
        trigger.ddNoOpen = false;
      }
    }
    const handle = { select, close, typed: false, rebuild: () => { build(); filter(); } };
    ddOpen = handle;

    // Stop at the list: outside it, the header menu and the overlay
    // plumbing would take these as clicks / keys meant for them.
    ["click", "pointerdown", "keydown"].forEach((type) =>
      pop.addEventListener(type, (e) => e.stopPropagation()),
    );
    // Keep focus in the field while a row is pressed.
    if (combo) pop.addEventListener("pointerdown", (e) => e.preventDefault());
    if (scrim) {
      // The scrim is outside the list, so onOutside closes on it; stop the
      // press there so nothing under the dimmed page reads it as a click.
      ["click", "pointerdown"].forEach((type) => scrim.addEventListener(type, (e) => e.stopPropagation()));
    }
    const closeBtn = pop.querySelector("[data-dd-close]");
    if (closeBtn) closeBtn.addEventListener("click", () => close(true));
    list.addEventListener("click", (e) => choose(e.target.closest("[role=option]")));
    list.addEventListener("pointermove", (e) => {
      const li = e.target.closest("[role=option]");
      if (li && !li.classList.contains("is-active")) setActive(li);
    });
    pop.addEventListener("keydown", onKey);
    if (combo) focusEl.addEventListener("keydown", onKey);
    else if (input) input.addEventListener("input", filter);

    build();
    if (input && seed && !combo) input.value = seed;
    focusEl.setAttribute("aria-expanded", "true");
    filter();
    document.addEventListener("pointerdown", onOutside, true);
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", onMove);
    if (combo) {
      if (document.activeElement !== focusEl) {
        trigger.ddNoOpen = true;
        focusEl.focus({ preventScroll: true });
        trigger.ddNoOpen = false;
      }
      // Selected text: the first key typed replaces the value.
      focusEl.select();
    } else {
      (input && (!touch || seed) ? input : list).focus({ preventScroll: true });
    }
  }

  function initDropdowns(scope) {
    scope
      .querySelectorAll("select.select-control, select.country-select")
      .forEach(enhanceSelect);
  }

  /* ---------------------------------------------------------------
     Order notes, referral copy, addresses

     Three controls that shipped as dead markup and now do what they say
     (Ahmed pressed all three, 2026-07-22). Same store discipline as the
     cart: localStorage state, render as a pure function of it.
     --------------------------------------------------------------- */
  const NOTE_KEY = "abuauf:orderNote";

  /* Order note, with real states now (Ahmed, 2026-08-02): an EDIT view
     (textarea + save) and an APPLIED view (the saved note, with edit / remove).
     syncNoteUI swaps between them off the stored note, so a saved note comes
     back on reload already applied rather than as a filled-in textarea. */
  function readNote() {
    try {
      return (localStorage.getItem(NOTE_KEY) || "").trim();
    } catch (e) {
      return "";
    }
  }
  /* Three resting states now (Ahmed, 2026-08-04): the TRIGGER
     ([data-note-open]) when there is no note, the FILLED field
     ([data-note-view]) when there is, and the EDITOR ([data-note-edit]) which
     is only ever shown transiently by a click — never by sync — so this resets
     to whichever resting state the stored note implies. */
  function syncNoteUI() {
    const note = readNote();
    document.querySelectorAll("[data-note]").forEach((wrap) => {
      const open = wrap.querySelector("[data-note-open]");
      const edit = wrap.querySelector("[data-note-edit]");
      const view = wrap.querySelector("[data-note-view]");
      const text = wrap.querySelector("[data-note-text]");
      const ta = wrap.querySelector("[data-order-note]");
      if (note) {
        if (text) text.textContent = note;
        if (open) open.hidden = true;
        if (edit) edit.hidden = true;
        if (view) view.hidden = false;
      } else {
        if (open) open.hidden = false;
        if (edit) edit.hidden = true;
        if (view) view.hidden = true;
        if (ta) ta.value = "";
      }
    });
  }

  function initOrderNotes() {
    syncNoteUI();

    // Reveal the editor for one wrap, prefilled and focused.
    const openEditor = (wrap, prefill) => {
      const open = wrap.querySelector("[data-note-open]");
      const edit = wrap.querySelector("[data-note-edit]");
      const view = wrap.querySelector("[data-note-view]");
      const ta = wrap.querySelector("[data-order-note]");
      if (open) open.hidden = true;
      if (view) view.hidden = true;
      if (edit) edit.hidden = false;
      if (ta) {
        ta.value = prefill || "";
        ta.focus();
      }
    };

    document.addEventListener("click", (e) => {
      // Open the editor — from the trigger (empty) or by clicking a filled note
      // (prefilled). Both read the stored note, which is "" before one exists.
      const opener = e.target.closest("[data-note-open], [data-note-edit-btn]");
      if (opener) {
        openEditor(opener.closest("[data-note]") || document, readNote());
        return;
      }
      // Cancel — drop back to the resting state (filled note if stored, else the
      // trigger). Storage is untouched, so an in-progress edit is discarded.
      if (e.target.closest("[data-note-cancel]")) {
        syncNoteUI();
        return;
      }
      const save = e.target.closest("[data-order-note-save]");
      if (save) {
        const wrap = save.closest("[data-note]") || document;
        const ta = wrap.querySelector("[data-order-note]");
        if (!ta) return;
        const note = ta.value.trim();
        try {
          if (note) localStorage.setItem(NOTE_KEY, note);
          else localStorage.removeItem(NOTE_KEY);
        } catch (err) {
          /* ignore */
        }
        syncNoteUI();
        toast(note ? "تمت إضافة ملاحظتك على الطلب" : "تمت إزالة الملاحظات");
        pulse(save);
        return;
      }
      // Remove an applied note.
      if (e.target.closest("[data-note-remove]")) {
        try {
          localStorage.removeItem(NOTE_KEY);
        } catch (err) {
          /* ignore */
        }
        syncNoteUI();
        toast("تمت إزالة الملاحظات");
        return;
      }
    });
  }

  function initReferralCopy() {
    /* navigator.clipboard.writeText rejects in more places than you would
       think (unfocused document, older WebViews), so a hidden-textarea
       execCommand copy backs it up — and the copied state must only ever
       paint when one of the two actually took. */
    function copyText(text) {
      const legacy = () => {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;top:-9999px;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try {
          ok = document.execCommand("copy");
        } catch (err) {
          ok = false;
        }
        ta.remove();
        return ok;
      };
      /* writeText does not merely reject in awkward contexts — with a
         pending permission decision it can simply never settle, which left
         the button frozen on neither branch. So it races a short timer:
         whoever finishes first wins, and the timer path still sits inside
         the click's transient user activation, which execCommand needs. */
      return new Promise((resolve, reject) => {
        let settled = false;
        const win = () => {
          if (!settled) {
            settled = true;
            resolve();
          }
        };
        const viaLegacy = () => {
          if (settled) return;
          if (legacy()) win();
          else {
            settled = true;
            reject(new Error("copy failed"));
          }
        };
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(win, viaLegacy);
          setTimeout(viaLegacy, 350);
        } else {
          viaLegacy();
        }
      });
    }

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-copy-ref], [data-copy-url]");
      if (!btn || btn.dataset.copied) return;
      /* data-copy-url copies the page's own address (the recipe share row);
         data-copy-ref copies the referral link printed beside the button. */
      let text = "";
      if (btn.hasAttribute("data-copy-url")) {
        text = location.href.split("#")[0];
      } else {
        const link = (btn.closest("div") || document).querySelector("[data-ref-link]");
        text = link ? link.textContent.trim() : "";
      }
      if (!text) return;
      /* A button that carries an icon names its text span data-copy-label, so
         the feedback swaps the words and leaves the glyph in place. */
      const label = btn.querySelector("[data-copy-label]") || btn;
      copyText(text).then(
        () => {
          /* The copied state lives on the button itself — a toast alone is
             off in the corner, and the question being answered is "did THIS
             button work". Reverts after a beat so it can be used again. */
          btn.dataset.copied = "true";
          const old = label.textContent;
          label.textContent = t("تم النسخ ✓");
          btn.classList.add("pointer-events-none");
          setTimeout(() => {
            label.textContent = old;
            btn.classList.remove("pointer-events-none");
            delete btn.dataset.copied;
          }, 2600);
        },
        () => toast("تعذر النسخ — انسخ الرابط يدوياً", "error"),
      );
    });
  }

  /* Share links on the recipe page. The page's address is only known here
     (SITE_ORIGIN is empty at build time), so the links ship hidden with no
     href and are revealed once filled — never a share link that goes nowhere. */
  function initShareLinks() {
    const url = location.href.split("#")[0];
    const msg = document.title + " " + url;
    const nets = {
      whatsapp: "https://wa.me/?text=" + encodeURIComponent(msg),
      facebook: "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url),
    };
    document.querySelectorAll("a[data-share-net]").forEach((a) => {
      const href = nets[a.dataset.shareNet];
      if (!href) return;
      a.href = href;
      a.hidden = false;
    });
  }

  /* ---------------------------------------------------------------
     Loyalty points redeem + vouchers (Ahmed, 2026-08-04). All demo, no live
     endpoint (DESIGN-NOTES §1). Redeeming points AND activating vouchers both
     add EGP to the wallet (walletBonus/syncWalletBalance above). The points
     balance, its progress bar and the tier ladder update live.
     --------------------------------------------------------------- */
  const nfEn = (n) => Number(n).toLocaleString("en-US");
  function tierInfo(pts) {
    let idx = 0;
    for (let i = 0; i < POINTS_TIERS.length; i++) if (pts >= POINTS_TIERS[i][1]) idx = i;
    const cur = POINTS_TIERS[idx], nxt = POINTS_TIERS[idx + 1] || null;
    let pct = 100, toNext = 0;
    if (nxt) { const span = nxt[1] - cur[1]; pct = Math.max(0, Math.min(100, Math.round(((pts - cur[1]) / span) * 100))); toNext = Math.max(0, nxt[1] - pts); }
    return { idx: idx, nxt: nxt, pct: pct, toNext: toNext };
  }
  function syncPointsUI() {
    const rem = pointsRemaining();
    const ti = tierInfo(rem);
    document.querySelectorAll("[data-points-balance]").forEach((el) => (el.textContent = nfEn(rem)));
    document.querySelectorAll("[data-points-badge]").forEach((el) => (el.textContent = nfEn(rem)));
    document.querySelectorAll("[data-points-progress]").forEach((el) => (el.style.width = ti.pct + "%"));
    document.querySelectorAll("[data-points-tonext]").forEach((el) => {
      el.innerHTML = ti.nxt
        ? '<span class="latin">' + nfEn(ti.toNext) + "</span> " + esc(t("نقطة للوصول لعضوية")) + " " + esc(ti.nxt[0])
        : esc(t("وصلت لأعلى مستوى عضوية")) + " 🎉";
    });
    document.querySelectorAll("[data-tier-cards]").forEach((wrap) => {
      wrap.querySelectorAll("[data-tier]").forEach((c) => {
        if (Number(c.dataset.tier) === ti.idx) c.setAttribute("data-current", "");
        else c.removeAttribute("data-current");
      });
    });
  }
  /* Points history ("سجل النقاط") — the live half of the table
     build/pages/my_account_point.py seeds. A redeem done on the page is
     recorded here and PREPENDED to the seeded rows, so the newest-first order
     the table already reads in still holds, and it survives a reload the same
     way the redeem itself does.

     The balance is stored WITH the row rather than recomputed on render: the
     row is a record of what the balance was after that transaction, and
     recomputing it from today's figure would rewrite history every time the
     shopper spends again. */
  const PT_HIST_KEY = "abuauf:pointsHistory";
  function pointsHistory() {
    try {
      const v = JSON.parse(localStorage.getItem(PT_HIST_KEY));
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return [];
    }
  }
  function pointsHistRow(h) {
    // Same four cells, same chips and same column order as _point_rows() in
    // my_account_point.py — a dynamic row must be indistinguishable from a
    // seeded one or the table reads as two tables.
    const credit = Number(h.delta) > 0;
    const arrow = credit
      ? ICON.up
      : ICON.down;
    return (
      '<tr data-points-hist-row class="border-neutral-divider border-b last:border-0">' +
      '<td class="py-4 pe-3"><span class="inline-flex items-center gap-2 font-bold text-sm latin ' +
      (credit ? "text-primary" : "text-accent-error") + '">' +
      '<span class="place-items-center grid rounded-full size-6 shrink-0 ' +
      (credit ? "bg-[#E9F3E6]" : "bg-[#F6E9E7]") + '"><span class="w-3 h-3">' + arrow + "</span></span>" +
      // dir="ltr" on the number alone, matching _point_rows() — the sign is
      // bidi-neutral and lands on the wrong end of the run without it.
      '<span dir="ltr">' + (credit ? "+" : "−") + nfEn(Math.abs(Number(h.delta) || 0)) + "</span></span></td>" +
      '<td class="py-4 px-3 text-neutral-secondary text-sm whitespace-nowrap">' + esc(h.date) + "</td>" +
      '<td class="py-4 px-3 text-[#062A1C] text-sm">' + esc(t(h.reason)) + "</td>" +
      '<td class="py-4 ps-3 font-semibold text-[#062A1C] text-sm text-end latin whitespace-nowrap">' +
      '<span class="sm:hidden font-normal text-neutral-secondary">' + esc(t("الرصيد")) + "</span> " +
      nfEn(Number(h.balance) || 0) + "</td></tr>"
    );
  }
  function renderPointsHistory() {
    const body = document.querySelector("[data-points-history]");
    if (!body) return;
    body.querySelectorAll("[data-points-hist-row]").forEach((el) => el.remove());
    pointsHistory()
      .slice()
      .forEach((h) => body.insertAdjacentHTML("afterbegin", pointsHistRow(h)));
  }
  function addPointsHistory(delta, reason, balance) {
    try {
      const h = pointsHistory();
      h.push({ delta: delta, reason: reason, balance: balance, date: fmtDateAr(new Date()) });
      localStorage.setItem(PT_HIST_KEY, JSON.stringify(h));
    } catch (e) {
      /* ignore */
    }
    renderPointsHistory();
  }

  function initPointsRedeem() {
    syncPointsUI();
    renderPointsHistory();
    const modal = document.querySelector('[data-sheet="pointsRedeem"]');
    if (!modal) return;
    const input = modal.querySelector("[data-redeem-input]");
    const egpEl = modal.querySelector("[data-redeem-egp]");
    const availEl = modal.querySelector("[data-redeem-available]");
    const msg = modal.querySelector("[data-redeem-msg]");
    const clampVal = () => {
      let v = Math.floor(Number(input && input.value) || 0);
      if (v < 0) v = 0;
      if (v > pointsRemaining()) v = pointsRemaining();
      return v;
    };
    const paint = () => {
      const v = clampVal();
      if (egpEl) egpEl.textContent = "EGP " + Math.round(v / POINTS_PER_EGP);
      if (msg) msg.hidden = true;
    };
    document.querySelectorAll('[data-open="pointsRedeem"]').forEach((b) =>
      b.addEventListener("click", () => {
        if (availEl) availEl.textContent = nfEn(pointsRemaining());
        if (input) { input.max = String(pointsRemaining()); input.value = String(Math.min(pointsRemaining(), 500)); }
        paint();
      }));
    if (input) input.addEventListener("input", paint);
    const allBtn = modal.querySelector("[data-redeem-all]");
    if (allBtn) allBtn.addEventListener("click", () => { if (input) input.value = String(pointsRemaining()); paint(); });
    const confirm = modal.querySelector("[data-redeem-confirm]");
    if (confirm) confirm.addEventListener("click", () => {
      const v = clampVal();
      if (v < POINTS_PER_EGP) {
        if (msg) { msg.textContent = t("أقل عدد للاستبدال هو") + " " + POINTS_PER_EGP + " " + t("نقاط"); msg.hidden = false; }
        return;
      }
      try { localStorage.setItem(PT_SPENT_KEY, String(pointsSpent() + v)); } catch (e) { /* ignore */ }
      // Log it BEFORE the UI sync reads the new balance, so the row records the
      // balance the shopper is left with rather than the one they started from.
      addPointsHistory(-v, "استبدال نقاط برصيد محفظة", pointsRemaining());
      syncPointsUI();
      syncWalletBalance(true);
      closeOverlay();
      toast(t("تم تحويل") + " " + nfEn(v) + " " + t("نقطة إلى محفظتك"), "wallet");
    });
  }
  function syncVouchersCount() {
    // Sidebar badge on EVERY account page reads the same remaining count, so an
    // activation (or a newly added code) on the vouchers page shows up in the
    // nav everywhere. Counted from localStorage, not the DOM, because the list
    // only exists on the vouchers page: seeded vouchers still waiting +
    // code-added vouchers still waiting, each minus the ones already activated.
    const used = vouchersUsed();
    const staticUsed = used.filter((id) => String(id).indexOf("added-") !== 0).length;
    const staticRemain = Math.max(0, VOUCHERS_TOTAL - staticUsed);
    const addedRemain = vouchersAdded().filter((v) => used.indexOf(v.id) < 0).length;
    const remain = staticRemain + addedRemain;
    document.querySelectorAll("[data-vouchers-count]").forEach((el) => (el.textContent = remain));
    const empty = document.querySelector("[data-vouchers-empty]");
    if (empty) {
      const list = document.querySelector("[data-vouchers-list]");
      empty.hidden = !list || list.querySelectorAll("[data-voucher]").length > 0;
    }
  }
  /* Voucher history ("القسائم السابقة") — activated vouchers are logged here so
     they show as USED under the static expired ones, and survive reload (Ahmed,
     2026-08-04). */
  const V_HIST_KEY = "abuauf:vouchersHistory";
  const AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  const fmtDateAr = (d) => d.getDate() + " " + AR_MONTHS[d.getMonth()] + " " + d.getFullYear();
  const vouchersHistory = () => { try { return JSON.parse(localStorage.getItem(V_HIST_KEY) || "[]"); } catch (e) { return []; } };
  function voucherHistRow(label, dateStr) {
    return '<div class="flex items-center gap-3 bg-white/70 p-4 border border-neutral-divider rounded-2xl">'
      + '<img src="images/abuauf/icons/custom/discount.svg" alt="" class="w-11 h-11 object-contain shrink-0 opacity-60 grayscale" />'
      + '<div class="flex flex-col flex-1 min-w-0"><span class="font-bold text-neutral-secondary text-sm">' + esc(label) + '</span>'
      + '<span class="text-neutral-secondary text-xs">' + esc(t("تم الاستخدام")) + ' ' + esc(dateStr) + '</span></div>'
      + '<span class="inline-flex items-center bg-[#E9F3E6] px-2.5 py-1 rounded-full font-semibold text-[#185039] text-xs shrink-0">' + esc(t("مستخدمة")) + '</span></div>';
  }
  function renderVoucherHistory() {
    const host = document.querySelector("[data-vouchers-history-dynamic]");
    if (!host) return;
    host.innerHTML = vouchersHistory().slice().reverse().map((h) => voucherHistRow(h.label, h.date)).join("");
  }
  function addVoucherHistory(label, value) {
    try {
      const h = vouchersHistory();
      h.push({ label: label, value: value, date: fmtDateAr(new Date()) });
      localStorage.setItem(V_HIST_KEY, JSON.stringify(h));
    } catch (e) { /* ignore */ }
    renderVoucherHistory();
  }
  // Markup for an available-voucher card, matching the seeded ones the vouchers
  // page renders (build/pages/my_account_vouchers.py) so a code-added voucher is
  // indistinguishable from a seeded one — same activate (+) control, same hooks.
  const V_PLUS = ICON.plus;
  function voucherCardHTML(v) {
    return '<div data-voucher data-voucher-id="' + esc(v.id) + '" class="flex items-center gap-3 bg-white shadow-custom4 p-4 rounded-2xl">'
      + '<img src="images/abuauf/icons/custom/discount.svg" alt="" class="w-11 h-11 object-contain shrink-0" />'
      + '<div class="flex flex-col flex-1 min-w-0"><span class="font-bold text-cta text-sm">' + esc(v.label) + '</span>'
      + '<span class="text-neutral-secondary text-xs">' + esc(v.validity) + '</span></div>'
      + '<button type="button" data-voucher-activate data-value="' + esc(String(v.value)) + '" data-label="' + esc(v.label) + '" aria-label="' + esc("تفعيل " + v.label) + '" '
      + 'class="place-items-center grid bg-interaction-base hover:bg-cta hover:text-white border border-neutral-divider rounded-full size-10 text-cta shrink-0 transition-colors"><span class="w-4 h-4">' + V_PLUS + '</span></button>'
      + '</div>';
  }
  function initVouchers() {
    renderVoucherHistory();
    const list = document.querySelector("[data-vouchers-list]");
    const used = vouchersUsed();
    // Drop already-activated seeded cards on load so they can't be claimed twice
    // (the wallet credit is persisted separately in VOUCHERS_KEY).
    document.querySelectorAll("[data-voucher]").forEach((v) => {
      if (used.indexOf(v.dataset.voucherId) >= 0) v.remove();
    });
    // Re-render code-added vouchers that are still waiting to be activated,
    // newest first — they live in the available list exactly like seeded ones.
    if (list) vouchersAdded().forEach((v) => {
      if (used.indexOf(v.id) >= 0) return;
      if (list.querySelector('[data-voucher-id="' + v.id + '"]')) return;
      list.insertAdjacentHTML("afterbegin", voucherCardHTML(v));
    });
    syncVouchersCount();

    // Add a voucher BY CODE — it joins the AVAILABLE list with its value and an
    // expiry, and is NOT credited to the wallet here (Ahmed, 2026-08-05): the
    // shopper still chooses to activate it, the same two-step the seeded
    // vouchers already use. The value is read off the code's trailing digits
    // (ABUAUF150 -> 150), else a default; expiry is 90 days out. Demo — there is
    // no live voucher endpoint (DESIGN-NOTES §1).
    const addForm = document.querySelector("[data-voucher-add-form]");
    if (addForm) addForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const code = ((addForm.querySelector('[name="code"]') || {}).value || "").trim();
      if (!code) return;
      const m = code.match(/(\d{2,4})/);
      const value = m ? Number(m[1]) : 50;
      const exp = new Date(); exp.setDate(exp.getDate() + 90);
      const v = {
        id: "added-" + Date.now(),
        label: t("خصم") + " " + value + " " + t("جنيه"),
        validity: t("صالحة حتى") + " " + fmtDateAr(exp),
        value: value,
      };
      try {
        const arr = vouchersAdded(); arr.push(v);
        localStorage.setItem(V_ADDED_KEY, JSON.stringify(arr));
      } catch (e2) { /* ignore */ }
      if (list) list.insertAdjacentHTML("afterbegin", voucherCardHTML(v));
      addForm.reset();
      syncVouchersCount();
      closeOverlay();
      toast(t("تمت إضافة القسيمة إلى قائمتك"), "success");
    });

    // Activate (+) — DELEGATED on the list so code-added cards (built after load)
    // work the same as the seeded ones. Opens the confirm sheet with the value.
    let pending = null;
    if (list) list.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-voucher-activate]");
      if (!btn) return;
      pending = btn.closest("[data-voucher]");
      const val = Number(btn.dataset.value) || 0;
      const sheet = document.querySelector('[data-sheet="voucherActivate"]');
      if (sheet) {
        sheet.dataset.value = String(val);
        const vEl = sheet.querySelector("[data-voucher-activate-value]");
        if (vEl) vEl.textContent = "EGP " + val;
      }
      openOverlay("voucherActivate");
    });
    const vConfirm = document.querySelector("[data-voucher-activate-confirm]");
    if (vConfirm && list) vConfirm.addEventListener("click", () => {
      const sheet = document.querySelector('[data-sheet="voucherActivate"]');
      const val = Number(sheet && sheet.dataset.value) || 0;
      const id = pending && pending.dataset.voucherId;
      try {
        localStorage.setItem(VOUCHERS_KEY, String(vouchersCredit() + val));
        if (id) { const u = vouchersUsed(); u.push(id); localStorage.setItem(V_USED_KEY, JSON.stringify(u)); }
      } catch (e) { /* ignore */ }
      const label = (pending && pending.querySelector("[data-voucher-activate]") && pending.querySelector("[data-voucher-activate]").dataset.label) || t("قسيمة خصم");
      if (pending) pending.remove();
      pending = null;
      addVoucherHistory(label, val);
      syncVouchersCount();
      closeOverlay();
      syncWalletBalance(true);
      toast(t("تم تفعيل القسيمة وإضافتها لمحفظتك"), "wallet");
    });
  }

  /* Order detail drawer (Ahmed, 2026-08-02): the whole order row opens a shared
     side-drawer and reveals that order's pre-rendered panel, so several orders
     can be viewed in turn without leaving the list. Buttons carrying
     data-order-open (the dashboard's tracker/detail) fire the same path
     natively; the keydown covers the <tr role="button"> rows. */
  // Set by initOrders so other overlays (the review sheet) can hand the
  // shopper back to the order they came from.
  let openOrderPanel = null;

  function initOrders() {
    const drawer = document.querySelector('[data-drawer="order"]');
    if (!drawer) return;
    openOrderPanel = open;
    function open(id) {
      drawer.querySelectorAll("[data-order-panel]").forEach((panel) => {
        panel.hidden = panel.getAttribute("data-order-id") !== id;
      });
      const body = drawer.querySelector("[data-order-panels]");
      if (body) body.scrollTop = 0;
      openOverlay("order");
    }
    document.addEventListener("click", (e) => {
      const row = e.target.closest("[data-order-open]");
      if (!row) return;
      open(row.getAttribute("data-order-open"));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const row = e.target.closest("tr[data-order-open]");
      if (!row) return;
      e.preventDefault();
      open(row.getAttribute("data-order-open"));
    });

    /* Cancel an ongoing order (Ahmed, 2026-09-13): the drawer's cancel button
       only opens the orderCancel confirm sheet — a bottom sheet on phones, a
       centred dialog on desktop — and the red confirm inside it is what
       actually cancels. Backing out (the X, or the الرجوع link) reopens the
       order's panel, because closeOverlay takes the drawer down with the
       sheet. Cancelled ids persist under abuauf:cancelled so the demo state
       survives a reload the way the cart and favourites do; the orders
       themselves are still the static ORDERS placeholder (DESIGN-NOTES). */
    const OC_KEY = "abuauf:cancelled";
    function cancelledIds() {
      try {
        const v = JSON.parse(localStorage.getItem(OC_KEY));
        if (Array.isArray(v)) return v;
      } catch (e) {
        /* fall through */
      }
      return [];
    }
    function cancelledBadgeHTML() {
      return (
        '<span data-order-status class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold text-xs bg-accent-error text-white">' +
        esc(t("ملغي")) +
        "</span>"
      );
    }
    function applyCancelled(id) {
      // The drawer panel: settled badge, no tracker, no second cancel.
      document
        .querySelectorAll('[data-order-panel][data-order-id="' + id + '"]')
        .forEach((panel) => {
          const badge = panel.querySelector("[data-order-status]");
          if (badge) badge.outerHTML = cancelledBadgeHTML();
          const track = panel.querySelector("[data-order-track]");
          if (track) track.remove();
          const btn = panel.querySelector("[data-order-cancel]");
          if (btn) btn.remove();
        });
      // The orders table row's status pill.
      document
        .querySelectorAll('tr[data-order-open="' + id + '"] [data-order-status]')
        .forEach((badge) => {
          badge.outerHTML = cancelledBadgeHTML();
        });
      // The dashboard "track your current order" card: a live, pulsing tracker
      // on a cancelled order would be a lie — swap it for a settled note.
      document.querySelectorAll('[data-order-card="' + id + '"]').forEach((card) => {
        const track = card.querySelector("[data-order-tracker]");
        if (track)
          track.outerHTML =
            '<div class="flex items-center gap-2 bg-interaction-base p-3 rounded-xl">' +
            cancelledBadgeHTML() +
            '<span class="text-neutral-secondary text-sm">' +
            esc(t("تم إلغاء الطلب")) +
            "</span></div>";
      });
    }
    cancelledIds().forEach(applyCancelled);

    let cancelPending = null;
    document.addEventListener("click", (e) => {
      const ask = e.target.closest("[data-order-cancel]");
      if (ask) {
        cancelPending = ask.getAttribute("data-order-cancel");
        const no = document.querySelector("[data-order-cancel-no]");
        if (no) no.textContent = cancelPending;
        // Below xl the confirm sheet REPLACES the drawer instead of stacking
        // on it — two sliding layers over the page is clutter on a phone
        // (Ahmed, 2026-09-13). From xl the centred dialog sits over the
        // drawer as every other dialog here does. Either way the back path
        // reopens the order's panel, so nothing is lost.
        if (!window.matchMedia("(min-width: 1280px)").matches) {
          drawer.classList.remove("is-open");
        }
        openOverlay("orderCancel");
        return;
      }
      if (e.target.closest("[data-order-cancel-back]")) {
        const id = cancelPending;
        cancelPending = null;
        closeOverlay();
        if (id) open(id);
        return;
      }
      if (e.target.closest("[data-order-cancel-confirm]") && cancelPending) {
        const id = cancelPending;
        cancelPending = null;
        try {
          const ids = cancelledIds();
          if (ids.indexOf(id) === -1) ids.push(id);
          localStorage.setItem(OC_KEY, JSON.stringify(ids));
        } catch (e2) {
          /* state just won't survive a reload */
        }
        applyCancelled(id);
        closeOverlay();
        toast(t("تم إلغاء الطلب"), "info");
      }
    });
  }

  /* Re-order — add a past order's whole item list back to the cart in one
     press, then open the cart drawer. Items ride on hidden [data-reorder-item]
     payloads next to the button, keyed by the catalogue id so the store dedupes
     against existing lines rather than creating a second one. */
  function initReorder() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-reorder]");
      if (!btn) return;
      const card = btn.closest("[data-reorder-card]") || document;
      let n = 0;
      card.querySelectorAll("[data-reorder-item]").forEach((it) => {
        const qty = Number(it.dataset.qty) || 1;
        Cart.add(
          {
            id: it.dataset.id,
            name: it.dataset.name,
            price: Number(it.dataset.price) || 0,
            image: it.dataset.image,
          },
          qty,
        );
        n += qty;
      });
      if (n) {
        toast("تمت إضافة منتجات الطلب إلى السلة");
        openOverlay("cart");
      }
    });
  }

  /*
   * Addresses — the same contract as the cart and favourites stores: seeded
   * from the page's two demo addresses, persisted under abuauf:addresses,
   * and the grid re-rendered from state on every change. Exactly one address
   * is main at all times: setting a new main clears the old one, deleting
   * the main promotes the first survivor.
   */
  const ADDR_KEY = "abuauf:addresses";
  const ADDR_SEED = [
    { id: "a-home", label: "المنزل", line1: "شقة 3 - 220 شارع الحرية - الدور الأول", line2: "مصر الجديدة، القاهرة", main: true },
    { id: "a-work", label: "العمل", line1: "مبنى 12 - شارع التسعين الشمالي", line2: "التجمع الخامس، القاهرة", main: false },
  ];

  function addrAll() {
    try {
      const v = JSON.parse(localStorage.getItem(ADDR_KEY));
      if (Array.isArray(v)) return v;
    } catch (e) {
      /* fall through to seed */
    }
    return ADDR_SEED.map((a) => Object.assign({}, a));
  }

  function addrWrite(list) {
    if (list.length && !list.some((a) => a.main)) list[0].main = true;
    try {
      localStorage.setItem(ADDR_KEY, JSON.stringify(list));
    } catch (e) {
      /* ignore */
    }
    renderAddresses();
  }

  function addressCardHTML(a) {
    return `
      <div class="flex flex-col gap-4 bg-white shadow-custom4 p-6 rounded-[20px]" data-address-card data-id="${esc(a.id)}">
        <div class="flex justify-between items-center gap-3">
          <h3 class="font-bold text-[#062A1C] text-base">${esc(a.label)}</h3>
        </div>
        <div class="flex flex-col gap-1 text-neutral-secondary text-sm">
          <span>${esc(a.line1)}</span><span>${esc(a.line2)}</span>
        </div>
        ${a.main ? `<span class="bg-interaction-base px-3 py-1 rounded-full font-semibold text-primary text-xs self-start">${esc(t("العنوان الرئيسي"))}</span>` : ""}
        <div class="flex gap-2 mt-auto">
          <button type="button" data-address-edit class="btn-small hover:bg-interaction-base px-4 border border-neutral-divider rounded-full font-semibold text-[#062A1C] transition-colors">${esc(t("تعديل"))}</button>
          <button type="button" data-address-remove class="px-4 py-1.5 font-semibold text-accent-error text-xs">${esc(t("حذف"))}</button>
        </div>
      </div>`;
  }

  function renderAddresses() {
    const grid = document.querySelector("[data-addresses-grid]");
    if (!grid) return;
    const list = addrAll();
    grid.innerHTML = list.length
      ? list.map(addressCardHTML).join("")
      : `<p class="col-span-full py-8 text-neutral-secondary text-sm">${esc(t("لا توجد عناوين محفوظة بعد."))}</p>`;
  }

  function openAddressForm(addr) {
    const form = document.querySelector("[data-address-form]");
    if (!form) return;
    form.dataset.addressId = addr ? addr.id : "";
    form.elements.label.value = addr ? addr.label : "";
    form.elements.line1.value = addr ? addr.line1 : "";
    form.elements.line2.value = addr ? addr.line2 : "";
    form.elements.main.checked = addr ? !!addr.main : false;
    // The main address cannot demote itself — there would be no main left.
    form.elements.main.disabled = !!(addr && addr.main);
    const title = document.querySelector("[data-address-form-title]");
    if (title) title.textContent = addr ? t("تعديل العنوان") : t("اضف عنوان");
    openOverlay("address");
    setTimeout(() => form.elements.label.focus(), 80);
  }

  function initAddresses() {
    if (!document.querySelector("[data-addresses-grid]")) return;
    renderAddresses();

    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-address-add]")) {
        openAddressForm(null);
        return;
      }
      const card = e.target.closest("[data-address-card]");
      if (!card) return;
      const list = addrAll();
      const addr = list.find((a) => a.id === card.dataset.id);
      if (!addr) return;
      if (e.target.closest("[data-address-edit]")) {
        openAddressForm(addr);
      } else if (e.target.closest("[data-address-remove]")) {
        addrWrite(list.filter((a) => a.id !== addr.id));
        toast("تم حذف العنوان");
      }
    });

    document.addEventListener("submit", (e) => {
      const form = e.target.closest("[data-address-form]");
      if (!form) return;
      e.preventDefault();
      const list = addrAll();
      const id = form.dataset.addressId;
      const entry = {
        id: id || "a-" + Date.now(),
        label: form.elements.label.value.trim(),
        line1: form.elements.line1.value.trim(),
        line2: form.elements.line2.value.trim(),
        main: form.elements.main.checked,
      };
      if (!entry.label || !entry.line1 || !entry.line2) return;
      if (entry.main) list.forEach((a) => (a.main = false));
      const at = list.findIndex((a) => a.id === id);
      if (at >= 0) list[at] = Object.assign({}, list[at], entry);
      else list.push(entry);
      addrWrite(list);
      closeOverlay();
      toast(id ? "تم تعديل العنوان" : "تمت إضافة العنوان");
    });
  }

  /* ---------------------------------------------------------------
     Product reviews

     Three jobs, all on the product page: reveal the rest of the seeded list,
     drive the star input in the "write a review" sheet, and fold a shopper's
     own review into the page.

     A submitted review is stored under `abuauf:reviews` KEYED BY THE PRODUCT'S
     catalog id — the same key the cart and favourites dedupe on — so a review
     written on one product never surfaces on another, and a reload brings it
     back. There is no endpoint behind this: the client's review API returns
     ten identical QA rows (DESIGN-NOTES §1), so nothing is posted anywhere and
     the sheet says as much rather than implying a submission that was received.

     The summary and the header rating are recomputed from the SEEDED average
     and count, not replaced by it: 4.9 on one new 5★ review over a base of 126
     would be a lie about the base, so the new score is the honest weighted
     mean of the two. Both rows read the same numbers, so they cannot disagree.
     --------------------------------------------------------------- */
  const REVIEWS_KEY = "abuauf:reviews";
  const REVIEW_TINTS = [
    "bg-[#E9F3E6] text-[#1B5E3B]",
    "bg-[#FDF0DA] text-[#8A5A12]",
    "bg-[#E7EFF6] text-[#1F4E79]",
    "bg-[#F6E9E7] text-[#8C3125]",
  ];

  function reviewsAll() {
    try {
      const v = JSON.parse(localStorage.getItem(REVIEWS_KEY));
      return v && typeof v === "object" ? v : {};
    } catch (e) {
      return {};
    }
  }

  function reviewsFor(id) {
    const list = reviewsAll()[String(id)];
    return Array.isArray(list) ? list : [];
  }

  function reviewsWrite(id, list) {
    try {
      const all = reviewsAll();
      all[String(id)] = list;
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(all));
    } catch (e) {
      /* a full or blocked store must not break the page */
    }
  }

  /* Five marks for `score`, the same partial-fill contract as rating() in
     components.py: one glyph over another, clipped on the INLINE axis so it
     fills from the right in RTL. Rebuilt here rather than toggled, because the
     boundary mark's width changes with the value. */
  function ratingMarksHTML(score) {
    let out = "";
    for (let i = 0; i < 5; i++) {
      const fill = Math.max(0, Math.min(1, Number(score) - i));
      if (fill >= 0.999) out += '<span class="rating-mark is-full">' + ICON.star + "</span>";
      else if (fill <= 0.001) out += '<span class="rating-mark">' + ICON.star + "</span>";
      else
        out +=
          '<span class="rating-mark">' + ICON.star +
          '<span class="rating-mark__fill" style="--rating-fill:' + Math.round(fill * 100) + '%">' +
          ICON.star + "</span></span>";
    }
    return out;
  }

  function reviewCardHTML(r, index) {
    const tint = REVIEW_TINTS[index % REVIEW_TINTS.length];
    const parts = String(r.name || "").split(" ").filter(Boolean);
    const initials = parts.slice(0, 2).map((w) => w.charAt(0)).join("");
    return `
      <article class="flex flex-col gap-3 bg-white p-5 xl:p-6 border border-neutral-divider rounded-2xl" data-review-mine>
        <div class="flex justify-between items-center gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <span class="place-items-center grid rounded-full font-bold text-sm shrink-0 size-10 ${tint}" aria-hidden="true">${esc(initials)}</span>
            <span class="font-bold text-[#062A1C] text-sm truncate">${esc(r.name || "")}</span>
          </div>
          <span class="text-neutral-secondary text-xs whitespace-nowrap shrink-0">${esc(r.date || "")}</span>
        </div>
        <!-- Marks only, no numeral — same as product_review_card(), which
             passes show_score=False. A digit beside the marks on a card that
             carries no count just repeats the picture. -->
        <div class="flex items-center gap-1.5">
          <span class="rating-marks flex items-center" role="img" aria-label="${esc(String(r.score))} ${esc(t("من 5"))}">${ratingMarksHTML(r.score)}</span>
        </div>
        <p class="text-neutral-secondary text-sm leading-7">${esc(r.text || "")}</p>
      </article>`;
  }

  /* The product this page is ABOUT.

     Deliberately anchored on [data-record-view], not on the first
     [data-product]: this page is full of [data-product] hosts that are other
     products — every bundle row in "قد يعجبك أيضاً" is one, and so is every
     card in the rails below. [data-record-view] is on the details column alone
     and is already the marker for "this is the product this page records a
     view of", so it is the only hook here that means the page's own subject.

     The fallback is the details column by shape rather than the first
     [data-product] anywhere, for the same reason. */
  function reviewProductId() {
    const host =
      document.querySelector("[data-product][data-record-view][data-id]") ||
      document.querySelector("[data-reviews]") &&
        document.querySelector("[data-buy-block]") &&
        document.querySelector("[data-buy-block]").closest("[data-product][data-id]");
    return host ? host.dataset.id : "";
  }

  function syncReviewTotals() {
    const summary = document.querySelector("[data-review-summary]");
    if (!summary) return;
    const mine = reviewsFor(reviewProductId());
    const baseScore = Number(summary.dataset.reviewBaseScore) || 0;
    const baseCount = Number(summary.dataset.reviewBaseCount) || 0;
    const count = baseCount + mine.length;
    const sum = baseScore * baseCount + mine.reduce((a, r) => a + (Number(r.score) || 0), 0);
    // One decimal, matching the seeded "4.8" — two would imply a precision the
    // base number does not have.
    const score = count ? Math.round((sum / count) * 10) / 10 : baseScore;
    const text = score.toFixed(1);

    // Every row that quotes the rating: the summary AND the header rating on
    // the product block, which carries data-rating-sync for exactly this.
    const rows = [summary].concat([...document.querySelectorAll("[data-rating-sync]")]);
    rows.forEach((row) => {
      const marks = row.querySelector("[data-rating-marks]");
      if (marks) {
        // The product header shows one star; only the number moves there.
        if (marks.dataset.ratingMarks !== "one") marks.innerHTML = ratingMarksHTML(score);
        marks.setAttribute("aria-label", text + " " + t("من 5"));
      }
      const scoreEl = row.querySelector("[data-rating-score]");
      if (scoreEl) scoreEl.textContent = text;
      const countEl = row.querySelector("[data-rating-count]");
      if (countEl) countEl.textContent = nfEn(count);
    });
  }

  function renderMyReviews() {
    const grid = document.querySelector("[data-reviews-grid]");
    if (!grid) return;
    grid.querySelectorAll("[data-review-mine]").forEach((el) => el.remove());
    const mine = reviewsFor(reviewProductId());
    // Newest first, and ahead of the seeded cards — a shopper who just wrote
    // one should not have to press "show more" to find it.
    mine
      .slice()
      .reverse()
      .forEach((r, i) => grid.insertAdjacentHTML("afterbegin", reviewCardHTML(r, mine.length - 1 - i)));
    syncReviewTotals();
  }

  function initReviews() {
    const section = document.querySelector("[data-reviews]");
    const sheet = document.querySelector('[data-sheet="reviewWrite"]');
    if (!section && !sheet) return;

    if (section) {
      renderMyReviews();
      // Show more: reveals the rest and retires itself. No "show less" — a
      // control that undoes the only thing it was pressed for.
      const moreBtn = section.querySelector("[data-reviews-more]");
      if (moreBtn) {
        moreBtn.addEventListener("click", () => {
          section.querySelectorAll("[data-review-extra]").forEach((el) => {
            el.hidden = false;
            el.removeAttribute("data-review-extra");
          });
          const wrap = section.querySelector("[data-reviews-more-wrap]");
          if (wrap) wrap.remove();
          // The revealed cards are new DOM: translate and animate them the
          // same way the rest of the page was.
          if (currentLang() === "en") applyLangToContent();
        });
      }
    }

    if (!sheet) return;
    const stars = [...sheet.querySelectorAll("[data-review-star]")];
    const textEl = sheet.querySelector("[data-review-text]");
    const msg = sheet.querySelector("[data-review-msg]");
    let picked = 0;

    const paint = (preview) => {
      stars.forEach((b, i) => {
        const n = i + 1;
        b.setAttribute("aria-checked", n <= picked ? "true" : "false");
        // The preview wash only ever shows on stars that are NOT chosen, so
        // the committed rating keeps its own paint under the pointer.
        b.classList.toggle("is-preview", preview > 0 && n <= preview && n > picked);
        // Roving tabindex: one stop for the whole group, on the chosen star.
        b.tabIndex = n === (picked || 1) ? 0 : -1;
      });
    };
    const setMsg = (m) => {
      if (!msg) return;
      msg.textContent = m || "";
      msg.hidden = !m;
    };
    const compose = sheet.querySelector("[data-review-compose]");
    const done = sheet.querySelector("[data-review-done]");
    const showDone = (on) => {
      if (compose) compose.hidden = on;
      if (done) done.hidden = !on;
    };

    stars.forEach((b, i) => {
      const n = i + 1;
      b.addEventListener("click", () => {
        picked = n;
        paint(0);
        setMsg("");
      });
      b.addEventListener("mouseenter", () => paint(n));
      b.addEventListener("focus", () => paint(n));
      b.addEventListener("blur", () => paint(0));
      b.addEventListener("keydown", (ev) => {
        // Arrow keys walk the group. The row is drawn 1→5 in source order and
        // RTL mirrors it on screen, so "next" follows the visual direction.
        const back = document.documentElement.dir === "rtl" ? "ArrowRight" : "ArrowLeft";
        const fwd = document.documentElement.dir === "rtl" ? "ArrowLeft" : "ArrowRight";
        let to = 0;
        if (ev.key === fwd || ev.key === "ArrowDown") to = Math.min(5, (picked || 0) + 1);
        else if (ev.key === back || ev.key === "ArrowUp") to = Math.max(1, (picked || 1) - 1);
        else return;
        ev.preventDefault();
        picked = to;
        paint(0);
        stars[to - 1].focus();
      });
    });
    sheet.querySelectorAll("[data-review-stars]").forEach((g) =>
      g.addEventListener("mouseleave", () => paint(0)),
    );

    const subject = sheet.querySelector("[data-review-subject]");
    const textLabel = sheet.querySelector("[data-review-text-label]");
    // Reset on every open, so a second review never starts pre-filled with the
    // first one's words. `orderBtn` is the order's "rate" button the sheet was
    // opened from, or null on the product page — the copy asks about the
    // product or the order accordingly.
    let fromOrder = null;
    const reset = (orderBtn) => {
      picked = 0;
      if (textEl) textEl.value = "";
      setMsg("");
      paint(0);
      showDone(false);
      fromOrder = orderBtn || null;
      if (textLabel) textLabel.textContent = t(fromOrder ? "رأيك في الطلب" : "رأيك في المنتج");
      if (textEl)
        textEl.placeholder = t(
          fromOrder ? "احكيلنا عن تجربتك مع الطلب…" : "احكيلنا إيه اللي عجبك في المنتج…",
        );
      if (!subject) return;
      subject.hidden = !fromOrder;
      if (!fromOrder) return;
      // Up to three overlapping item photos — enough to recognise the order.
      const imgs = (fromOrder.dataset.images || "").split(",").filter(Boolean).slice(0, 3);
      subject.querySelector("[data-review-subject-imgs]").innerHTML = imgs
        .map(
          (src) =>
            `<img src="${esc(src)}" alt="" class="bg-white p-1 border-2 border-interaction-base rounded-lg w-11 h-11 object-contain" />`,
        )
        .join("");
      // Built here in the current language: the dictionary only knows this
      // string as the "طلب رقم {0}" template, which a runtime fill never meets.
      const no = fromOrder.dataset.reviewOrder || "";
      subject.querySelector("[data-review-subject-no]").textContent =
        currentLang() === "en" ? "Order " + no : "طلب رقم " + no;
      subject.querySelector("[data-review-subject-date]").textContent = fromOrder.dataset.date || "";
    };
    document.querySelectorAll('[data-open="reviewWrite"]').forEach((b) =>
      b.addEventListener("click", () => reset(null)),
    );
    paint(0);

    /* Rate a delivered order as a whole (Ahmed, 2026-10-14) — one review per
       order, not per product. Same sheet, same confirm-only submit. The drawer
       is handled the way the cancel sheet handles it: below xl the sheet
       REPLACES the drawer rather than stacking a second sliding layer on a
       phone, and closing the sheet lands the shopper back on the order. */
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-review-order]");
      if (!btn || btn.disabled) return;
      reset(btn);
      const drawer = document.querySelector('[data-drawer="order"]');
      if (drawer && !window.matchMedia("(min-width: 1280px)").matches) {
        drawer.classList.remove("is-open");
      }
      openOverlay("reviewWrite");
    });
    // Capture phase on the sheet, so this runs BEFORE the document-level
    // [data-close] handler — which would otherwise close the drawer too and
    // leave nothing to return to.
    sheet.addEventListener(
      "click",
      (e) => {
        if (!fromOrder || !e.target.closest("[data-close]")) return;
        e.stopPropagation();
        const orderId = fromOrder.dataset.reviewOrder;
        fromOrder = null;
        closeOverlay();
        if (orderId && openOrderPanel) openOrderPanel(orderId);
      },
      true,
    );

    const form = sheet.querySelector("[data-review-form]");
    if (!form) return;
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      if (!picked) {
        setMsg(t("من فضلك اختر تقييمك بالنجوم أولاً"));
        return;
      }
      const body = String((textEl && textEl.value) || "").trim();
      if (body.length < 4) {
        setMsg(t("اكتب كلمة عن المنتج قبل الإرسال"));
        return;
      }
      // Confirmation only — nothing is written or added to the list. The
      // sheet stays open on the "received" panel until the shopper closes it.
      showDone(true);
      if (fromOrder) {
        // DOM-only: the order reads as rated until a reload, nothing stored.
        fromOrder.disabled = true;
        fromOrder.classList.remove("hover:bg-interaction-base", "text-[#062A1C]");
        fromOrder.classList.add("text-neutral-secondary", "cursor-default");
        const label = fromOrder.querySelector("[data-review-order-label]");
        if (label) label.textContent = t("تم إرسال تقييمك");
      }
      const ok = done && done.querySelector("[data-close]");
      if (ok) ok.focus();
    });
  }

  /* ---------------------------------------------------------------
     Checkout — delivery address

     Two modes for one fieldset, decided by whether there is anything to
     choose from:

       * signed in WITH saved addresses → pick one; the blank form is not
         rendered until "إضافة عنوان جديد" is pressed
       * signed out, or signed in with none saved → the blank form alone,
         exactly as the page has always behaved

     The addresses come from the SAME store my-account-addresses.html writes
     (addrAll / abuauf:addresses), so an address added on the account page is
     selectable here on the next visit and one deleted there stops being
     offered — there is no second copy to drift.

     Nothing here validates or submits: the checkout CTA still does not check
     its own form (DESIGN-NOTES §3). This decides what the shopper is asked to
     fill in, not what happens when they press continue.
     --------------------------------------------------------------- */
  function checkoutAddressCardHTML(a, checked) {
    // Same treatment as radio_card() in components.py — a sr-only radio, a
    // peer-checked border and a real .radio-dot — so a saved address and a
    // delivery-method card read as the same kind of control. Selected takes
    // the ink border and a filled dot; hover is the wash styles.css puts on
    // the label. Never the same paint for both (CLAUDE.md).
    return `
      <label class="block min-w-0 cursor-pointer">
        <input type="radio" name="saved-address" class="peer sr-only" value="${esc(a.id)}"${checked ? " checked" : ""} />
        <span class="flex flex-col gap-2 bg-white p-4 border-2 border-neutral-divider peer-checked:border-cta rounded-xl h-full transition-colors">
          <span class="flex justify-between items-center gap-2 min-w-0">
            <span class="flex items-center gap-2 min-w-0">
              <span class="font-semibold text-[#062A1C] text-base truncate">${esc(a.label)}</span>
              ${a.main ? `<span class="bg-interaction-base px-2 rounded-full font-semibold text-primary text-xs leading-[18px] shrink-0">${esc(t("العنوان الرئيسي"))}</span>` : ""}
            </span>
            <span class="radio-dot shrink-0" aria-hidden="true"></span>
          </span>
          <span class="text-neutral-secondary text-xs leading-[18px]">${esc(a.line1)}</span>
          <span class="text-neutral-secondary text-xs leading-[18px]">${esc(a.line2)}</span>
        </span>
      </label>`;
  }

  function initCheckoutAddress() {
    const root = document.querySelector("[data-delivery-address]");
    if (!root) return;
    const block = root.querySelector("[data-saved-address-block]");
    const list = root.querySelector("[data-saved-address-list]");
    const fields = root.querySelector("[data-address-fields]");
    const cancelRow = root.querySelector("[data-address-cancel-row]");
    if (!block || !list || !fields) return;

    // Whether the shopper has asked for the blank form. Reset whenever the
    // list changes underneath them (a sign-out, say), so the mode is always
    // derived from the current state rather than remembered from an old one.
    let adding = false;

    const saved = () => (Auth.isAuthed() ? addrAll() : []);

    const paint = () => {
      const rows = saved();
      const choosing = rows.length > 0;
      if (!choosing) adding = false;

      block.hidden = !choosing;
      // The form is hidden ONLY when there is a list to choose from and the
      // shopper has not asked for a new address. Every other case shows it,
      // so the page can never end up with no way to enter an address.
      fields.hidden = choosing && !adding;
      // Disabled with it: a hidden required field would block the order with
      // a validation bubble pointing at nothing.
      fields.disabled = fields.hidden;
      if (cancelRow) cancelRow.hidden = !choosing;

      if (!choosing) {
        list.innerHTML = "";
        return;
      }
      // Keep the current pick across a repaint; fall back to the main address,
      // which is the one the shopper already told us to prefer.
      const was = list.querySelector('input[name="saved-address"]:checked');
      const wasId = was ? was.value : "";
      const keep = rows.some((a) => a.id === wasId) ? wasId : "";
      const main = rows.find((a) => a.main) || rows[0];
      const pick = adding ? "" : keep || main.id;
      list.innerHTML = rows.map((a) => checkoutAddressCardHTML(a, a.id === pick)).join("");
      // The cards are new DOM every repaint, so an English session has to have
      // them walked again — boot's own pass ran before they existed.
      if (currentLang() === "en") applyLangToContent();
    };

    // Opening the blank form DESELECTS the saved cards: two visible answers to
    // one question is worse than none, and the shopper has just said the
    // address they want is not in that list.
    root.addEventListener("click", (ev) => {
      if (ev.target.closest("[data-address-new]")) {
        adding = true;
        paint();
        const first = fields.querySelector("select, input");
        if (first) first.focus();
        return;
      }
      if (ev.target.closest("[data-address-cancel]")) {
        adding = false;
        paint();
        return;
      }
    });

    // Picking a saved address closes the blank form again — the two are
    // alternatives, so choosing one has to retire the other.
    root.addEventListener("change", (ev) => {
      const r = ev.target.closest('input[name="saved-address"]');
      if (!r) return;
      if (adding) {
        adding = false;
        paint();
        // paint() rebuilt the list, so re-check the address that was clicked.
        const again = list.querySelector('input[value="' + r.value.replace(/"/g, '\\"') + '"]');
        if (again) again.checked = true;
      }
    });

    // Signing in or out mid-checkout swaps the mode, same as a fresh load.
    document.addEventListener("auth:change", paint);
    paint();
  }

  /* ---------------------------------------------------------------
     Checkout flow (Ahmed, 2026-12-06)

     One page collects everything — contact, delivery time and method,
     address, payment method, card details — and the CTA places the order from
     here whatever the method (Ahmed, 2026-12-22). Nothing leaves this page;
     the separate card page and its locked pending order are gone.

     syncCheckoutFlow() is the ONE place that derives what the page shows from
     what is chosen, and everything that changes a choice calls it — including
     the programmatic paths (a gift order moving pickup to delivery, COD to
     card), because setting `.checked` from script fires no event.
     --------------------------------------------------------------- */
  /* What the shopper typed on checkout, saved when they press pay: a bank's
     code step can take the whole tab away and bring it back, and must not hand
     them an empty form. Contact and address only — never a card detail — and
     sessionStorage, so it dies with the tab. */
  const DRAFT_KEY = "abuauf:checkoutDraft";
  const DRAFT_FIELDS = ["full-name", "phone-country", "phone", "email", "city", "district", "area",
    "street", "payment-method",
    "delivery-time", "delivery-method", "saved-address"];
  // A picker answer is only an answer with its resolved text (the slot, the
  // branch), so that travels with the radio.
  const DRAFT_META = { "delivery-time": ["later", "later"], "delivery-method": ["pickup", "pickup"] };

  function saveCheckoutDraft(form) {
    const d = {};
    DRAFT_FIELDS.forEach((n) => {
      const els = form.querySelectorAll('[name="' + n + '"]');
      if (!els.length) return;
      if (els[0].type === "radio") {
        const c = form.querySelector('[name="' + n + '"]:checked');
        if (c) d[n] = c.value;
      } else {
        d[n] = els[0].value;
      }
    });
    Object.keys(DRAFT_META).forEach((n) => {
      const [value, key] = DRAFT_META[n];
      if (d[n] === value && optMetaResolved(key)) d["meta:" + key] = optMetaText(key);
    });
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d));
    } catch (err) {
      /* private mode — the form just starts empty */
    }
  }

  function restoreCheckoutDraft(form) {
    let d = null;
    try {
      d = JSON.parse(sessionStorage.getItem(DRAFT_KEY));
    } catch (err) {
      d = null;
    }
    if (!d) return;
    Object.keys(d).forEach((n) => {
      if (DRAFT_FIELDS.indexOf(n) < 0) return;
      const els = form.querySelectorAll('[name="' + n + '"]');
      if (!els.length) return;
      if (els[0].type === "radio") {
        // A picker radio comes back only WITH its answer; without one the
        // default stands rather than an unresolved "اختر الفرع".
        const meta = DRAFT_META[n];
        if (meta && d[n] === meta[0]) {
          const text = d["meta:" + meta[1]];
          if (!text) return;
          setOptMeta(meta[1], text, true);
        }
        const r = form.querySelector('[name="' + n + '"][value="' + String(d[n]).replace(/"/g, "") + '"]');
        if (r && !r.disabled) r.checked = true;
      } else if (!els[0].value) {
        els[0].value = d[n];
        // Styled selects repaint off change.
        if (els[0].tagName === "SELECT") els[0].dispatchEvent(new Event("change", { bubbles: true }));
      }
    });
  }
  const checkedVal = (scope, name) => {
    const el = scope.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : "";
  };

  /* A delivery choice shows only its chosen card, as a read-only tile
     (styles.css, off [data-collapsed]). It never expands: the alternative is
     reached through the link beside the title, which opens its picker
     directly — see [data-choice-pick] in initCheckoutFlow. */
  function setChoiceCollapsed(group, collapsed) {
    if (!group || !group.hasAttribute("data-choice-ready")) return;
    group.toggleAttribute("data-collapsed", collapsed);
  }

  function syncCheckoutFlow() {
    const form = document.querySelector("[data-checkout-form]");
    if (!form) return;

    /* The committed answer of each delivery choice — what a dismissed picker
       reverts to. Recorded here because every path that changes an answer,
       scripted ones included, ends in this function; a picker row that is
       merely being asked about is reverted synchronously before it can be
       recorded. */
    form.querySelectorAll("[data-choice]").forEach((g) => {
      const c = g.querySelector("input[type=radio]:checked");
      if (c) g.dataset.committed = c.value;
      if (!g.hasAttribute("data-choice-ready")) return;
      /* One link per choice: it asks for the pick, and once the pick is the
         answer it becomes the way back to the default. */
      const pick = g.querySelector("[data-choice-pick]");
      if (pick) {
        const back = !!c && c.value === pick.getAttribute("data-choice-pick");
        pick.dataset.mode = back ? "back" : "pick";
        pick.textContent = t(pick.getAttribute(back ? "data-label-back" : "data-label-pick"));
      }
      /* A gift order rules pickup out: its link gives way to the reason. */
      const target = pick && g.querySelector('input[value="' + pick.getAttribute("data-choice-pick") + '"]');
      const blocked = !!(target && target.disabled);
      if (pick) pick.hidden = blocked;
      const why = g.querySelector("[data-choice-blocked]");
      if (why) why.hidden = !blocked;
    });

    // Pickup has no address to deliver to. Hidden AND disabled, so its
    // required fields leave validation with it.
    const pickup = checkedVal(form, "delivery-method") === "pickup";
    const addr = form.querySelector("[data-delivery-address]");
    if (addr) {
      addr.hidden = pickup;
      addr.disabled = pickup;
    }

    /* Delivering, the method section has nothing to say ("توصيل" is the
       default), so it steps aside and its link moves to the address title
       row as [data-pick-proxy] (Ahmed's Figma, 2026-12-08). Only once JS has
       taken the choice over: without it the plain radios must stay. */
    const method = form.querySelector('[data-choice="method"]');
    if (method && method.hasAttribute("data-choice-ready")) {
      method.hidden = !pickup;
      const own = method.querySelector("[data-choice-pick]");
      const target = method.querySelector('input[value="pickup"]');
      const blocked = !!(target && target.disabled);
      const proxy = form.querySelector('[data-pick-proxy="method"]');
      const why = form.querySelector("[data-pick-proxy-blocked]");
      if (proxy) {
        proxy.hidden = pickup || blocked;
        if (own) proxy.textContent = t(own.getAttribute("data-label-pick"));
      }
      if (why) why.hidden = pickup || !blocked;
    }

    // A wallet that covers the whole bill leaves nothing to pay with.
    const tot = orderTotals();
    const covered = !tot.empty && tot.total <= 0;
    const options = form.querySelector("[data-payment-options]");
    const coveredNote = form.querySelector("[data-payment-covered]");
    if (options) options.hidden = covered;
    if (coveredNote) coveredNote.hidden = !covered;
    const walletCard = form.querySelector("[data-wallet-toggle]");
    if (walletCard) walletCard.toggleAttribute("data-covers", covered);
    const paySection = form.querySelector("[data-payment-section]");
    if (paySection) paySection.toggleAttribute("data-covered", covered);

    const pay = covered ? "wallet" : checkedVal(form, "payment-method");
    const card = pay === "card";

    /* The amount the shopper is looking at. Compared with a fresh reading of
       the basket at the moment of paying (amountMoved). */
    form.dataset.shown = String(tot.total);

    const label = form.querySelector("[data-cta-label]");
    const amount = form.querySelector("[data-cta-amount]");
    if (label && !form.dataset.busy) {
      label.textContent = card ? t("ادفع") : t("تأكيد الطلب");
      if (amount) amount.textContent = card ? egp(tot.total) : "";
    }

    /* The card's fields and the bank's answer. The fieldset is disabled while
       closed, so nothing in it can hold up another method. Leaving the card
       for another method drops the answer with it. */
    const panel = form.querySelector("[data-card-panel]");
    if (panel) {
      panel.toggleAttribute("data-open", card);
      panel.querySelector("[data-card-fields]").disabled = !card;
    }
    if (!card) {
      delete form.dataset.card;
      delete form.dataset.retry;
    }
    paintCardResult(form);
  }

  /* What the bank said, and what the shopper can do about it.
       funds / declined   the reason, and one button that finishes the order in
                          cash. The page's own Pay button steps aside until a
                          card field is touched, so there is one next step, not
                          two (Ahmed, 2026-12-22).
     The same message on every order. A gift order cannot be paid in cash, so
     there the page's own Pay button simply stays. */
  const CARD_REASON = {
    funds: "الرصيد في البطاقة غير كافٍ",
    declined: "رفض البنك هذه البطاقة",
  };
  function paintCardResult(form) {
    const box = form.querySelector("[data-card-result]");
    if (!box) return;
    const kind = form.dataset.card || "";
    const gift = isGiftOrder();
    box.hidden = !kind;
    box.dataset.kind = kind;
    if (kind) {
      box.querySelector("[data-card-reason]").textContent = t(CARD_REASON[kind]);
      box.querySelector("[data-card-cod]").hidden = gift;
    }
    const cta = form.querySelector("[data-checkout-submit]");
    if (cta) cta.hidden = !!kind && !gift && !form.dataset.retry;
  }

  /* True, with a message, if the basket, code or wallet changed under the page
     (another tab) since the amount on the button was painted. */
  function amountMoved(form) {
    const shown = Number(form.dataset.shown) || 0;
    Cart.init(); // re-reads the store and repaints
    if (Math.abs(orderTotals().total - shown) < 0.005) return false;
    toast(t("تغيّر طلبك. راجع الإجمالي ثم أكد الطلب."), "error");
    return true;
  }

  function setBusy(btn, labelEl, text) {
    if (btn) btn.disabled = true;
    if (labelEl) labelEl.textContent = text;
  }

  /* Placing the order. There is no backend: this is the point at which a
     real build POSTs the order. What it does locally is what a placed order
     means to the shopper — the basket, the applied code, the wallet
     application, the gift flag and the note are spent and cleared, so going
     back does not offer to buy the same basket twice. */
  function placeOrder(order) {
    try {
      localStorage.setItem("abuauf:lastOrder", JSON.stringify(
        Object.assign({}, order, { placedAt: Date.now(), status: "placed" })));
    } catch (err) {
      /* storage full — the order still goes through */
    }
    localStorage.removeItem(PROMO_KEY);
    localStorage.removeItem(WALLET_KEY);
    localStorage.removeItem(GIFT_KEY);
    localStorage.removeItem(NOTE_KEY);
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch (err) {
      /* nothing to clear */
    }
    Cart.clear();
    window.location.href = pageHref("/thank-you");
  }

  function buildOrder(form, pay, tot) {
    const v = (name) => {
      const el = form.querySelector('[name="' + name + '"]');
      return el ? String(el.value || "").trim() : "";
    };
    const optText = (name) => {
      const el = form.querySelector('select[name="' + name + '"]');
      return el && el.selectedIndex >= 0 && el.value ? el.options[el.selectedIndex].text.trim() : "";
    };
    const method = checkedVal(form, "delivery-method");
    let place = "";
    if (method === "pickup") {
      place = optMetaText("pickup");
    } else {
      const savedId = checkedVal(form, "saved-address");
      const fields = form.querySelector("[data-address-fields]");
      const saved = savedId && fields && fields.disabled
        ? addrAll().find((a) => a.id === savedId) : null;
      place = saved
        ? [saved.line1, saved.line2].filter(Boolean).join("، ")
        : [v("street"), v("area"), optText("district"), optText("city")].filter(Boolean).join("، ");
    }
    const when = checkedVal(form, "delivery-time") === "later"
      ? optMetaText("later")
      : t("اليوم") + " · " + t("خلال 60 دقيقة");
    return {
      v: 1,
      createdAt: Date.now(),
      method: pay,
      total: tot.total,
      contact: {
        name: v("full-name"),
        // The dial code is its own field now (every phone field, 2026-12-08).
        phone: [v("phone-country"), v("phone")].filter(Boolean).join(" "),
        email: v("email"),
      },
      delivery: { method: method, place: place, when: when },
      gift: isGiftOrder(),
    };
  }

  function initCheckoutFlow() {
    const form = document.querySelector("[data-checkout-form]");
    if (!form || form.dataset.flowReady) return;
    form.dataset.flowReady = "true";

    restoreCheckoutDraft(form);
    const card = initCardFields(form);

    /* Collapsed choices. Set here, never in the markup, so without JS every
       card shows and the defaults stand as valid answers. */
    form.querySelectorAll("[data-choice]").forEach((group) => {
      group.setAttribute("data-choice-ready", "");
      // The collapsed tile is the starting state, not a change: without this
      // every load fades the card from its bordered look into the tile.
      const faces = group.querySelectorAll(".choice-options input + span");
      faces.forEach((f) => (f.style.transition = "none"));
      setChoiceCollapsed(group, true);
      void group.offsetHeight;
      faces.forEach((f) => (f.style.transition = ""));
    });

    syncCheckoutFlow();

    /* The links beside the titles, as on the live checkout: "حدد اليوم
       والوقت" / "اختر الفرع" open the picker straight away. The radio list is
       never shown; the pick becomes the answer only when the picker confirms
       (commitPendingPick), so a dismissed picker changes nothing. Once it
       has, the same link reads as the way back and restores the default. */
    form.addEventListener("click", (e) => {
      /* The address title's "اختر الفرع" is the method group's own link,
         pressed from where the shopper is looking. */
      const proxy = e.target.closest("[data-pick-proxy]");
      if (proxy) {
        const own = form.querySelector('[data-choice="' + proxy.getAttribute("data-pick-proxy") + '"] [data-choice-pick]');
        if (own) own.click();
        return;
      }
      const pick = e.target.closest("[data-choice-pick]");
      if (pick) {
        const group = pick.closest("[data-choice]");
        const input = group.querySelector('input[value="' + pick.getAttribute("data-choice-pick") + '"]');
        if (pick.dataset.mode === "back") {
          const def = group.querySelector('input[value="' + pick.getAttribute("data-choice-default") + '"]');
          if (def) def.checked = true;
          syncCheckoutFlow();
          return;
        }
        const row = input && input.closest("[data-opens]");
        if (!row || input.disabled) return;
        pendingPick = input;
        openPicker(row.getAttribute("data-opens"));
        return;
      }
    });

    form.addEventListener("change", (e) => {
      const radio = e.target.closest("[data-choice] input[type=radio]");
      if (radio) {
        const group = radio.closest("[data-choice]");
        const row = radio.closest("[data-opens]");
        if (row) {
          /* Not the answer yet: put the previous one back and ask the
             picker. commitPendingPick() checks this radio on confirm. */
          const prev = group.querySelector('input[value="' + (group.dataset.committed || "") + '"]');
          if (prev && prev !== radio) prev.checked = true;
          pendingPick = radio;
          openPicker(row.getAttribute("data-opens"));
          return;
        }
        setChoiceCollapsed(group, true);
      }
      syncCheckoutFlow();
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (form.dataset.busy) return;
      syncCheckoutFlow();
      const tot = orderTotals();
      if (tot.empty) {
        toast(t("سلة التسوق فارغة"), "error");
        return;
      }
      if (tot.sub < MIN_ORDER) {
        toast(t("الحد الأدنى للطلب") + " " + egp(MIN_ORDER), "error");
        return;
      }
      // Defensive: a picker row can only be the answer once confirmed, but
      // never place an order against an unresolved one.
      if (checkedVal(form, "delivery-method") === "pickup" && !optMetaResolved("pickup")) {
        openPicker("storepicker");
        return;
      }
      if (checkedVal(form, "delivery-time") === "later" && !optMetaResolved("later")) {
        openPicker("schedule");
        return;
      }
      const pay = !tot.empty && tot.total <= 0 ? "wallet" : checkedVal(form, "payment-method");
      if (!pay) {
        toast(t("اختر طريقة الدفع"), "error");
        return;
      }
      /* The card's own check writes its messages under its fields, so its
         `required` inputs are left out of the browser's bubble. */
      const fields = form.querySelector("[data-card-fields]");
      if (fields) fields.disabled = true;
      const restOk = form.reportValidity();
      if (fields) fields.disabled = pay !== "card";
      if (!restOk) return;
      if (pay === "card" && !card.validate()) return;
      if (amountMoved(form)) return;

      const order = buildOrder(form, pay, orderTotals());
      const btn = form.querySelector("[data-checkout-submit]");
      const label = form.querySelector("[data-cta-label]");
      form.dataset.busy = "true";
      if (pay === "card") {
        saveCheckoutDraft(form);
        delete form.dataset.card;
        delete form.dataset.retry;
        paintCardResult(form);
        if (fields) fields.inert = true;
        const amount = form.querySelector("[data-cta-amount]");
        if (amount) amount.textContent = "";
        setBusy(btn, label, t("نتأكد من البنك…"));
        askBank(card.digits()).then((answer) => {
          if (fields) fields.inert = false;
          if (answer === "ok") return placeOrder(order);
          delete form.dataset.busy;
          btn.disabled = false;
          form.dataset.card = answer;
          syncCheckoutFlow();
          const box = form.querySelector("[data-card-result]");
          box.scrollIntoView({ block: "center", behavior: reduceMotion() ? "auto" : "smooth" });
          box.focus({ preventScroll: true });
        });
        return;
      }
      setBusy(btn, label, t("جارٍ تأكيد الطلب…"));
      setTimeout(() => placeOrder(order), 500);
    });

    /* The way out of a decline: the same order, paid in cash. One press places
       it — nothing is asked again. In production the server closes the card
       attempt before it creates this order (DESIGN-NOTES §3). */
    form.addEventListener("click", (e) => {
      const cod = e.target.closest("[data-card-cod]");
      if (cod) {
        if (form.dataset.busy || isGiftOrder()) return;
        if (amountMoved(form)) return;
        form.dataset.busy = "true";
        setBusy(cod, cod.firstElementChild, t("جارٍ تأكيد الطلب…"));
        const order = buildOrder(form, "cod", orderTotals());
        order.afterDecline = true; // so these can be followed to delivery
        setTimeout(() => placeOrder(order), 500);
      }
    });

    /* Back/forward cache: a page restored after the thank-you page must not
       come back with its CTA stuck on "جارٍ تأكيد الطلب…". */
    window.addEventListener("pageshow", () => {
      delete form.dataset.busy;
      const btn = form.querySelector("[data-checkout-submit]");
      if (btn) btn.disabled = false;
      syncCheckoutFlow();
    });

    syncCheckoutFlow();
  }

  /* Phone summary: collapsed by default, total in its header. The collapse
     only means anything below lg (styles.css scopes it to a media query);
     `inert` keeps a screen reader and the keyboard out of the folded list. */
  /* Back returns to the page the shopper came from. Arriving any other way (a
     fresh tab, or straight from signing in) it is the plain link to the cart. */
  function initCheckoutBack() {
    if (!isCheckout()) return;
    document.addEventListener("click", (e) => {
      if (!e.target.closest("[data-checkout-back]")) return;
      let from = null;
      try {
        from = new URL(document.referrer);
      } catch (err) {
        return;
      }
      if (from.origin !== location.origin || history.length < 2) return;
      if (/(login|register|verify|complete-mobile|checkout|thank-you)\.html/.test(from.pathname)) return;
      e.preventDefault();
      history.back();
    });
  }

  /* The wallet card is a way to pay, so below lg it is a block of its own
     above the payment section; at lg it leads the summary's extras (Ahmed, 2026-12-29).
     The ONE card is moved, not copied and not re-ordered in CSS: the slot is
     inside another grid item, and moving it keeps tab order as it is seen. */
  function initWalletPlace() {
    const slot = document.querySelector("[data-wallet-slot]");
    const extras = document.querySelector("[data-summary-extras]");
    const card = extras && extras.querySelector("[data-wallet-toggle]");
    if (!slot || !card) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const placeWallet = () => (mq.matches ? extras : slot).prepend(card);
    placeWallet();
    if (mq.addEventListener) mq.addEventListener("change", placeWallet);
  }

  function initSummaryToggle() {
    const box = document.querySelector("[data-summary]");
    const btn = box && box.querySelector("[data-summary-toggle]");
    const body = box && box.querySelector(".summary-body");
    if (!btn || !body || box.dataset.ready) return;
    box.dataset.ready = "true";
    const mq = window.matchMedia("(min-width: 1024px)");
    let open = false;
    const paint = () => {
      box.toggleAttribute("data-summary-collapsed", !open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      body.inert = !open && !mq.matches;
    };
    btn.addEventListener("click", () => {
      open = !open;
      paint();
    });
    if (mq.addEventListener) mq.addEventListener("change", paint);
    /* The first paint is a starting state, not a change: without this the
       list visibly folds shut on every page load. The forced reflow commits
       the collapsed height before the transition comes back. */
    body.style.transition = "none";
    paint();
    void body.offsetHeight;
    body.style.transition = "";

    /* A sticky column taller than the window could never show its own foot
       — the total — until the page ended. So the sticky offset is negative by
       exactly the overflow: the column scrolls with the page until its bottom
       edge is on screen, then holds there. Re-measured whenever the column
       resizes (the gift panel opening, a line removed) and on window resize. */
    const aside = box.closest("aside");
    if (aside && window.ResizeObserver) {
      const GAP = 16;
      const fit = () => {
        if (!mq.matches) return aside.style.removeProperty("top");
        const over = aside.offsetHeight + GAP * 2 - window.innerHeight;
        aside.style.top = (over > 0 ? GAP - over : GAP) + "px";
      };
      new ResizeObserver(fit).observe(aside);
      window.addEventListener("resize", fit);
      fit();
    }
  }

  /* ---------------------------------------------------------------
     Card fields (card_panel in build/pages/_payment.py)

     Card details are NEVER stored: the inputs have no `name`, nothing here
     writes them anywhere, and the submit handler always prevents the default.
     --------------------------------------------------------------- */

  /* THE STAND-IN FOR THE BANK. There is no gateway behind this build, so the
     answer comes off the card number, using the gateways' own published test
     numbers. Replace this one function with the gateway's call (3-D Secure
     included) and nothing else in the flow changes.
       4000 0000 0000 9995   not enough balance
       4000 0000 0000 0002   declined
       any other valid card  paid */
  function askBank(digits) {
    const answer = {
      "4000000000009995": "funds",
      "4000000000000002": "declined",
    }[digits];
    return new Promise((resolve) => setTimeout(() => resolve(answer || "ok"), 1200));
  }

  function luhnOk(digits) {
    let sum = 0;
    let dbl = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let d = digits.charCodeAt(i) - 48;
      if (dbl) {
        d *= 2;
        if (d > 9) d -= 9;
      }
      sum += d;
      dbl = !dbl;
    }
    return digits.length >= 13 && sum % 10 === 0;
  }

  function cardBrand(digits) {
    if (/^4/.test(digits)) return "visa";
    if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) return "mastercard";
    return "";
  }

  function initCardFields(form) {
    const num = form.querySelector("#card-number");
    const name = form.querySelector("#card-name");
    const exp = form.querySelector("#card-exp");
    const cvc = form.querySelector("#card-cvc");
    const brands = form.querySelector("[data-card-brands]");

    const setErr = (input, msg) => {
      const field = input.closest("[data-card-field]");
      const out = field && field.querySelector("[data-card-error]");
      input.setAttribute("aria-invalid", msg ? "true" : "false");
      if (out) {
        out.textContent = msg || "";
        out.hidden = !msg;
      }
    };

    if (num) {
      num.addEventListener("input", () => {
        const d = num.value.replace(/\D/g, "").slice(0, 19);
        num.value = d.replace(/(\d{4})(?=\d)/g, "$1 ");
        if (brands) brands.dataset.brand = cardBrand(d);
        setErr(num, "");
      });
    }
    if (exp) {
      exp.addEventListener("input", () => {
        const d = exp.value.replace(/\D/g, "").slice(0, 4);
        exp.value = d.length > 2 ? d.slice(0, 2) + " / " + d.slice(2) : d;
        setErr(exp, "");
      });
    }
    if (cvc) {
      cvc.addEventListener("input", () => {
        cvc.value = cvc.value.replace(/\D/g, "").slice(0, 4);
        setErr(cvc, "");
      });
    }
    if (name) name.addEventListener("input", () => setErr(name, ""));

    const validate = () => {
      const errs = [];
      const d = num ? num.value.replace(/\D/g, "") : "";
      if (!d) errs.push([num, t("أدخل رقم البطاقة")]);
      else if (!luhnOk(d) || d.length > 19) errs.push([num, t("رقم البطاقة غير صحيح")]);
      const e = exp ? exp.value.replace(/\D/g, "") : "";
      const mm = +e.slice(0, 2);
      const yy = +e.slice(2, 4);
      if (e.length !== 4 || mm < 1 || mm > 12) {
        errs.push([exp, t("أدخل تاريخ الانتهاء بالشكل MM / YY")]);
      } else {
        // Valid through the LAST day of its month.
        const end = new Date(2000 + yy, mm, 1);
        if (end <= new Date()) errs.push([exp, t("انتهت صلاحية هذه البطاقة")]);
      }
      const c = cvc ? cvc.value : "";
      if (!/^\d{3,4}$/.test(c)) errs.push([cvc, t("رمز الأمان 3 أو 4 أرقام")]);
      if (name && name.value.trim().length < 2) errs.push([name, t("أدخل الاسم كما هو على البطاقة")]);
      [num, name, exp, cvc].forEach((el) => el && setErr(el, ""));
      errs.forEach(([el, msg]) => el && setErr(el, msg));
      if (errs.length && errs[0][0]) errs[0][0].focus();
      return errs.length === 0;
    };

    /* After a decline: reaching for a field brings the Pay button back (the
       same card may work a second time), and changing one clears the answer,
       which was about a card that is no longer in the form. */
    const panel = form.querySelector("[data-card-fields]");
    if (panel) {
      panel.addEventListener("focusin", (e) => {
        if (!form.dataset.card || !e.target.matches("input")) return;
        form.dataset.retry = "1";
        paintCardResult(form);
      });
      panel.addEventListener("input", () => {
        if (!form.dataset.card) return;
        delete form.dataset.card;
        delete form.dataset.retry;
        paintCardResult(form);
      });
    }

    return { validate, digits: () => (num ? num.value.replace(/\D/g, "") : "") };
  }

  function fillAreaSelect(form, city, area) {
    const sel = form.querySelector("[data-loc-area]");
    if (!sel) return;
    const list = LOC_TREE[city] || [];
    sel.innerHTML =
      `<option value="">${esc(t("اختر المنطقة"))}</option>` +
      list.map((a) => `<option value="${esc(a)}"${a === area ? " selected" : ""}>${esc(a)}</option>`).join("");
    sel.disabled = !list.length;
  }
  function fillLocationForm(form) {
    const cur = readLocation();
    const city = form.querySelector("[data-loc-city]");
    if (!city) return;
    city.innerHTML =
      `<option value="">${esc(t("اختر المدينة"))}</option>` +
      Object.keys(LOC_TREE)
        .map((c) => `<option value="${esc(c)}"${c === cur.city ? " selected" : ""}>${esc(c)}</option>`)
        .join("");
    fillAreaSelect(form, cur.city, cur.area);
  }

  function paintLocation() {
    const l = readLocation();
    document.querySelectorAll("[data-loc-place]").forEach((el) => (el.textContent = locLabel(l)));
    // Product page: "التوصيل خلال 60 دقيقة في <area>، <city>" (live says ساعتين; Ahmed chose 60 min site-wide, 2026-12-07).
    document.querySelectorAll("[data-loc-promise]").forEach((el) => (el.textContent = l.area + "، " + l.city));
  }

  function commitLocation(l) {
    try {
      localStorage.setItem(LOC_KEY, JSON.stringify(l));
    } catch (e) {
      /* private mode: the pick lasts this page only */
    }
    paintLocation();
  }

  function locMenu() {
    return document.querySelector("[data-locmenu]");
  }
  function setLocMenuOpen(open) {
    const wrap = locMenu();
    if (!wrap) return;
    if (open) document.querySelectorAll("[data-location-form]").forEach(fillLocationForm);
    wrap.classList.toggle("is-open", open);
    const btn = wrap.querySelector("[data-loc-toggle]");
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (!open) endLocationGate();
  }

  /* The first-visit gate: the dropdown over a dimmed page where its
     trigger is on screen, the sheet everywhere else. */
  function openLocationGate() {
    const wrap = locMenu();
    const visible = wrap && wrap.offsetParent !== null;
    if (visible) {
      document.body.classList.add("loc-gate");
      const backdrop = document.querySelector("[data-backdrop]");
      if (backdrop) backdrop.classList.add("is-open");
      document.body.classList.add("no-scroll");
      setLocMenuOpen(true);
      const first = wrap.querySelector("[data-loc-city]");
      if (first) setTimeout(() => first.focus(), 80);
    } else {
      document.body.classList.add("loc-gate");
      openOverlay("location");
    }
  }
  /* Any way out of the gate — a pick, the close button, Escape, a click
     outside — ends it; without a pick, the default area is stored, so the
     gate never comes back. */
  function endLocationGate() {
    if (!document.body.classList.contains("loc-gate")) return;
    document.body.classList.remove("loc-gate");
    if (!hasLocation()) commitLocation(readLocation());
    if (!openEl) {
      const backdrop = document.querySelector("[data-backdrop]");
      if (backdrop) backdrop.classList.remove("is-open");
      document.body.classList.remove("no-scroll");
    }
  }

  function initLocation() {
    document.querySelectorAll("[data-location-form]").forEach(fillLocationForm);
    paintLocation();

    document.addEventListener("change", (e) => {
      const city = e.target.closest("[data-loc-city]");
      if (city) fillAreaSelect(city.form, city.value, "");
    });
    document.addEventListener("submit", (e) => {
      const form = e.target.closest("[data-location-form]");
      if (!form) return;
      e.preventDefault();
      if (!form.reportValidity()) return;
      commitLocation({
        city: form.querySelector("[data-loc-city]").value,
        area: form.querySelector("[data-loc-area]").value,
      });
      document.querySelectorAll("[data-location-form]").forEach(fillLocationForm);
      if (form.closest("[data-locmenu]")) setLocMenuOpen(false);
      else {
        closeOverlay();
        endLocationGate();
      }
      toast(t("تم تحديث منطقة التوصيل."));
    });
    document.addEventListener("click", (e) => {
      // The sheet is refilled from the store each time it opens, so a pick
      // abandoned last time is not what it shows next time.
      if (e.target.closest('[data-open="location"]')) {
        document.querySelectorAll('[data-sheet="location"] [data-location-form]').forEach(fillLocationForm);
      }
      const toggle = e.target.closest("[data-loc-toggle]");
      if (toggle) {
        const open = !locMenu().classList.contains("is-open");
        setLocMenuOpen(open);
        return;
      }
      if (e.target.closest("[data-loc-close]")) {
        setLocMenuOpen(false);
        if (!openEl) {
          const backdrop = document.querySelector("[data-backdrop]");
          if (backdrop) backdrop.classList.remove("is-open");
        }
        return;
      }
      const wrap = locMenu();
      if (wrap && wrap.classList.contains("is-open") && !e.target.closest("[data-locmenu]")) {
        setLocMenuOpen(false);
      }
      // The sheet closed some other way (its ×, the backdrop): that ends the
      // gate too. closeOverlay() has already run by now.
      if (document.body.classList.contains("loc-gate") && !openEl && !(wrap && wrap.classList.contains("is-open"))) {
        endLocationGate();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const wrap = locMenu();
      if (wrap && wrap.classList.contains("is-open")) {
        setLocMenuOpen(false);
        const btn = wrap.querySelector("[data-loc-toggle]");
        if (btn) btn.focus();
      } else if (document.body.classList.contains("loc-gate")) {
        endLocationGate();
      }
    });

    // First visit. Never on checkout or card payment: the minimal header
    // has no trigger, and a shopper mid-purchase is answering exactly this
    // question in the form in front of them.
    if (!hasLocation() && !isCheckout() && !document.querySelector("[data-checkout-form], [data-card-form]")) {
      setTimeout(() => {
        if (!openEl && !hasLocation()) openLocationGate();
      }, 600);
    }
  }

  window.kInit = function (scope) {
    scope = scope || document;
    scope.querySelectorAll(".carousel").forEach(initCarousel);
    scope.querySelectorAll("[data-drag-scroll]").forEach(initDragScroll);
    initAccordions(scope);
    initTabs(scope);
    initGallery(scope);
    initSteppers(scope);
    initSizeAndPrice(scope);
    initDemoForms(scope);
    initPasswordReveals(scope);
    initListing(scope);
    initFancySelect(scope);
    initDropdowns(scope);
    initReveal(scope);
  };

  /* ---------------------------------------------------------------
     Free gift with every pack (gift_picker() in components.py)

     The picker is native radios inside the product page's [data-product]
     host, so productFrom() already reads the checked one into `gift` and
     every add path — the cart-bound stepper, buy now, the sticky bar —
     carries it with no gift-specific code. What is left is the case where
     the product is ALREADY in the basket:

       * on arrival, the picker shows the gift the basket holds, so the page
         and the drawer never name two different gifts;
       * a line added before it had a gift (an older visit) gets the default;
       * changing the pick swaps the gift on that line, live.
     --------------------------------------------------------------- */
  function initGiftOffer() {
    const box = document.querySelector("[data-gift-offer]");
    const host = box && box.closest("[data-product]");
    if (!host) return;
    const line = Cart.find(host.dataset.id);
    if (line && line.gift) {
      const held = box.querySelector(
        '[data-gift-option][data-gift-id="' + CSS.escape(String(line.gift.id)) + '"]',
      );
      if (held) held.checked = true;
    } else if (line) {
      Cart.setGift(line.id, giftFrom(host));
    }
    box.addEventListener("change", (e) => {
      if (!e.target.closest("[data-gift-option]")) return;
      if (!Cart.find(host.dataset.id)) return; // not added yet — the add carries it
      Cart.setGift(host.dataset.id, giftFrom(host));
      toast(t("تم تغيير هديتك"), "cart");
    });
  }

  /* ---------------------------------------------------------------
     Mix-and-match offer builder ("كوّن عرضك")

     The smart-light bundle mechanic on this storefront: ONE fixed price for
     `size` units spread across an offer's flavours however the shopper likes.
     Data comes from build/bundles.py via the JSON in [data-offer-config]; the
     rows are server-rendered and this only repaints numbers and disabled
     states, so focus stays on the button that was pressed.

     One rule drives every control: when the mix is full, every + is disabled
     (and so is a + whose flavour has reached maxEach). The add button is live
     only at exactly `size`.

     The draft mix persists under abuauf:offer:<slug>, so a reload or a trip
     to the cart does not lose a half-built offer. Adding it puts ONE line in
     the cart store — id "offer:<slug>:<mix>", the offer's fixed price, the
     mix riding along — so re-adding the same mix bumps that line's quantity
     and a different mix is a second line, exactly like the cart treats SKUs.
     --------------------------------------------------------------- */
  function initOffer() {
    const root = document.querySelector("[data-offer]");
    if (!root) return;
    let cfg;
    try {
      cfg = JSON.parse(root.querySelector("[data-offer-config]").textContent);
    } catch (e) {
      return;
    }
    const KEY = "abuauf:offer:" + cfg.slug;
    const valid = new Set(cfg.items.map((it) => it.key));
    let mix = {};
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "{}");
      Object.keys(saved || {}).forEach((k) => {
        const n = parseInt(saved[k], 10) || 0;
        if (valid.has(k) && n > 0) mix[k] = n;
      });
    } catch (e) {
      mix = {};
    }

    const total = () => Object.keys(mix).reduce((a, k) => a + mix[k], 0);
    // A stale draft from before the offer was resized cannot exceed it.
    while (total() > cfg.size) {
      const k = Object.keys(mix).pop();
      mix[k] -= 1;
      if (!mix[k]) delete mix[k];
    }
    const cap = (k) => (cfg.maxEach ? mix[k] >= cfg.maxEach : false);

    const rows = [...root.querySelectorAll("[data-offer-row]")];
    const all = (sel) => [...document.querySelectorAll(sel)];
    const totals = all("[data-offer-total]");
    const adds = all("[data-offer-add]");
    const labels = all("[data-offer-label]");
    const capNote = root.querySelector("[data-offer-cap]");
    const sticky = document.querySelector("[data-offer-sticky]");

    function save() {
      try {
        localStorage.setItem(KEY, JSON.stringify(mix));
      } catch (e) {
        /* private mode — the draft lives for this page view */
      }
    }

    function paint() {
      const n = total();
      const done = n === cfg.size;
      const rest = cfg.size - n;
      totals.forEach((el) => rollTo(el, n));
      root.querySelectorAll("[data-offer-ring]").forEach((arc) => {
        arc.style.strokeDashoffset = String(100 - (100 * n) / cfg.size);
      });
      const count = root.querySelector("[data-offer-count]");
      if (count) count.classList.toggle("is-done", done);
      let capped = false;
      rows.forEach((row) => {
        const k = row.dataset.key;
        const q = mix[k] || 0;
        if (cap(k)) capped = true;
        row.dataset.picked = String(q > 0);
        // At its per-flavour limit the box gets a check badge (styles.css).
        row.dataset.full = String(cap(k));
        const out = row.querySelector("[data-offer-qty]");
        rollTo(out, q);
        row.querySelector('[data-offer-step="-1"]').disabled = q === 0;
        row.querySelector('[data-offer-step="1"]').disabled = done || cap(k);
      });
      // A flavour at its limit has a dead +; the line that says why comes up.
      if (capNote) capNote.classList.toggle("is-hit", capped && !done);
      adds.forEach((el) => {
        el.setAttribute("aria-disabled", String(!done));
        el.classList.toggle("is-ready", done);
      });
      labels.forEach((el) => {
        el.innerHTML = done
          ? esc(t("أضف العرض")) + ' · <span class="latin" dir="ltr">' + esc(cfg.priceLabel) + "</span>"
          : esc(t(n ? "باقي" : "اختر")) + ' <span class="latin">' + rest + "</span>";
      });
    }

    root.addEventListener("click", (e) => {
      const step = e.target.closest("[data-offer-step]");
      if (step && !step.disabled) {
        const k = step.closest("[data-offer-row]").dataset.key;
        if (step.dataset.offerStep === "1") {
          if (total() < cfg.size && !cap(k)) mix[k] = (mix[k] || 0) + 1;
        } else if (mix[k]) {
          mix[k] -= 1;
          if (!mix[k]) delete mix[k];
        }
        save();
        paint();
        /* The press that completes the offer disables the very + that made
           it, which would drop focus to <body>. Hand it to the add button —
           the next thing to do — instead. */
        if (step.disabled && document.activeElement === step) {
          const ready = total() === cfg.size && adds.find((el) => el.offsetParent);
          (ready || step.closest("[data-offer-row]").querySelector('[data-offer-step="-1"]')).focus({ preventScroll: true });
        }
      }
    });

    /* Every copy of the button does the same thing. Short of a full bundle it
       takes the shopper to the flavours rather than doing nothing. */
    adds.forEach((el) =>
      el.addEventListener("click", () => {
        if (total() === cfg.size) return addToCart();
        root.querySelector("[data-offer-rows]").scrollIntoView({
          block: "center",
          behavior: reduceMotion() ? "auto" : "smooth",
        });
      }),
    );

    function addToCart() {
      if (total() !== cfg.size) return;
      const picked = cfg.items.filter((it) => mix[it.key]);
      const product = {
        id: cfg.id + ":" + picked.map((it) => it.key + "-" + mix[it.key]).join("."),
        name: cfg.name,
        price: cfg.price,
        image: cfg.image,
        offer: cfg.slug,
        mix: picked.map((it) => ({ name: it.short, qty: mix[it.key] })),
      };
      if (Cart.find(product.id)) {
        // The same mix again: nothing new to fly, just show the line.
        Cart.add(product, 1);
        openOverlay("cart");
        return;
      }
      throwToCart(document.querySelector("[data-gallery-main]") || root.querySelector("img"), {
        card: true,
        tag: "+1",
        onLand: () => openOverlay("cart"),
      });
      Cart.add(product, 1);
      toast(t("تمت إضافة العرض إلى السلة"), "cart");
    }

    /* The bar. Phones: always up — there is no button in the page there, and
       no bottom nav on this page. From lg: up whenever the page's own button
       is off screen in EITHER direction, since on a short window it can start
       below the fold. */
    const block = root.querySelector("[data-offer-cta-block]");
    if (sticky && block) {
      const sync = buyBarSwitch(sticky, () => {
        if (window.innerWidth < 1024) return true;
        const r = block.getBoundingClientRect();
        return r.bottom < topEdge() || r.top > window.innerHeight;
      });
      window.addEventListener("scroll", sync, { passive: true });
      window.addEventListener("resize", sync);
      sync();
    }

    paint();
  }

  /* ---------------------------------------------------------------
     Boot
     --------------------------------------------------------------- */
  /* Image placeholder (Mark, 2026-12-28): while a photo is still loading,
     its box shows the brand leaf, gently pulsing, instead of an empty plate.
     Icons, flags, payment marks and the logo are skipped: they are tiny and
     local, and a leaf flashing behind them would read as a glitch. Images
     added later (drawer lines, search results, rails) are caught by the
     observer. The class comes off on load OR error, so a broken file never
     pulses forever. */
  const IMG_SKIP = /\/(icons|payments|brand|flags?)\//;
  function waitImg(img) {
    if (img.complete || img.classList.contains("img-wait")) return;
    const src = img.getAttribute("src") || "";
    if (!src || IMG_SKIP.test(src) || /\.svg($|\?)/.test(src)) return;
    img.classList.add("img-wait");
    const done = () => img.classList.remove("img-wait");
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
  }
  function initImgWait() {
    document.querySelectorAll("img").forEach(waitImg);
    if (!("MutationObserver" in window)) return;
    new MutationObserver((list) => {
      for (const m of list) {
        for (const n of m.addedNodes) {
          if (n.nodeType !== 1) continue;
          if (n.tagName === "IMG") waitImg(n);
          else n.querySelectorAll && n.querySelectorAll("img").forEach(waitImg);
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  }

  function boot() {
    const header = document.getElementById("site-header");
    const footer = document.getElementById("site-footer");
    if (header) header.innerHTML = headerHTML();
    if (footer) footer.innerHTML = footerHTML();

    const overlays = document.createElement("div");
    overlays.id = "site-overlays";
    overlays.innerHTML = overlaysHTML();
    document.body.appendChild(overlays);

    initDelegation();
    initSheetDrag();
    initKeyboardState();
    paintTabs("");
    initLocation();
    initStickyNav();
    initMegaMenu();
    initSearch();
    initLangSwitcher();
    initCartUI();
    syncWalletBalance();
    initAuthUI();
    initFavsUI();
    // Reads/writes localStorage only — no fetch — so it can safely run
    // before applyLangToContent() and window.kInit() below, which need the
    // rail's cards (if any) already in the DOM to translate and reveal them.
    initRecentlyViewed();
    initOrderNotes();
    initReferralCopy();
    initShareLinks();
    initAddresses();
    initCheckoutAddress();
    initCheckoutFlow();
    initWalletPlace();
    initSummaryToggle();
    initCheckoutBack();
    initPointsRedeem();
    initReviews();
    initVouchers();
    initOrders();
    initReorder();
    // Must run after the chrome is in the DOM and after initFavsUI, so the
    // dictionary pass sees every string on the page. Without this call a
    // stored English preference only styled the chrome.
    applyLangToContent();
    // After applyLangToContent, so the first paint of the clock already knows
    // whether the stored language is English.
    initFlashSale();
    window.kInit(document);
    // Once per page, after the buy block and its host are in the DOM. Guards
    // itself off [data-sticky-buybar], so it is a no-op everywhere but product.
    initStickyBuyBar();
    // Mix-and-match offer builder; a no-op on every page without [data-offer].
    initOffer();
    // Free-gift picker; a no-op on every page without [data-gift-offer].
    initGiftOffer();
    // Last, so it also catches every image the chrome and rails just added.
    initImgWait();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
