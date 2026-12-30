/**
 * 巡日選物 MEGURI - 主應用程式路由、14 大首頁展示區、24 件分頁、誠實商品詳情彈窗
 */

const MeguriApp = {
  filters: {
    keyword: "",
    category: "all",
    subcategory: "all",
    department: "all",
    priceMin: "",
    priceMax: "",
    condition: "all",
    location: "all",
    days: "all",
    status: "all",
    barterOnly: false,
    sort: "default"
  },
  catalogPage: 1,
  catalogPageSize: 24,
  activeDetailId: null,
  activeDetailImgIdx: 0,
  langMenuOpen: false,

  async init() {
    MeguriI18n.loadLang();
    await MeguriStore.init();
    this.bindGlobalEvents();
    this.refreshChrome();
    window.addEventListener("hashchange", () => this.renderCurrentView());
    if (!location.hash) location.hash = "#/";
    this.renderCurrentView();
  },

  navigate(hash) {
    if (location.hash === hash) this.renderCurrentView();
    else location.hash = hash;
    window.scrollTo({ top: 0, behavior: "smooth" });
    this.closeMobileNav();
  },

  parseRoute() {
    const h = (location.hash || "#/").replace(/^#/, "");
    const parts = h.split("/").filter(Boolean);
    if (parts.length === 0) return { view: "home" };
    if (parts[0] === "catalog") return { view: "catalog", category: parts[1] || "all", subcategory: parts[2] || "all" };
    if (parts[0] === "departments") return { view: "departments" };
    if (parts[0] === "dept") return { view: "deptDetail", deptId: parts[1] };
    if (parts[0] === "campus") return { view: "campus" };
    if (parts[0] === "barter") return { view: "barter" };
    if (parts[0] === "collections") return { view: "collections" };
    if (parts[0] === "anime") return { view: "anime", seriesId: parts[1] || "bleach" };
    if (parts[0] === "kpop") return { view: "kpop", groupId: parts[1] || "seventeen" };
    if (parts[0] === "pc-swap") return { view: "pcSwap" };
    if (parts[0] === "wardrobe") return { view: "wardrobe" };
    if (parts[0] === "wishlist") return { view: "wantList" };
    if (parts[0] === "alerts") return { view: "alerts" };
    if (parts[0] === "timeline") return { view: "timeline" };
    if (parts[0] === "swap-market") return { view: "swapMarket" };
    if (parts[0] === "messages") return { view: "messages" };
    if (parts[0] === "seller") return { view: "seller", sellerId: parts[1] };
    if (parts[0] === "member") return { view: "member" };
    if (parts[0] === "admin") return { view: "admin" };
    return { view: "home" };
  },

  renderCurrentView() {
    const route = this.parseRoute();
    const viewEl = document.getElementById("appView");
    if (!viewEl) return;

    document.querySelectorAll("[data-nav]").forEach(el => {
      const target = el.getAttribute("data-nav");
      const active = (route.view === target)
        || (route.view === "deptDetail" && target === "departments")
        || (["anime", "kpop", "pcSwap"].includes(route.view) && target === "collections");
      el.classList.toggle("active", active);
    });

    if (route.view === "home") this.renderHome(viewEl);
    else if (route.view === "catalog") {
      if (route.category && route.category !== this.filters.category) {
        this.filters.category = route.category;
        this.filters.subcategory = route.subcategory || "all";
        this.catalogPage = 1;
      }
      this.renderCatalog(viewEl);
    } else if (route.view === "departments") MeguriViews.renderDepartments(viewEl);
    else if (route.view === "deptDetail") MeguriViews.renderDepartmentDetail(viewEl, route.deptId);
    else if (route.view === "campus") MeguriViews.renderCampus(viewEl);
    else if (route.view === "barter") MeguriViews.renderBarter(viewEl);
    else if (route.view === "collections") MeguriCollections.renderHome(viewEl);
    else if (route.view === "anime") MeguriCollections.renderAnime(viewEl, route.seriesId);
    else if (route.view === "kpop") MeguriCollections.renderKpop(viewEl, route.groupId);
    else if (route.view === "pcSwap") MeguriCollections.renderPcSwap(viewEl);
    else if (route.view === "wardrobe") MeguriCollections.renderWardrobe(viewEl);
    else if (route.view === "wantList") MeguriCollections.renderWantList(viewEl);
    else if (route.view === "alerts") MeguriCollections.renderAlerts(viewEl);
    else if (route.view === "timeline") MeguriCollections.renderTimeline(viewEl);
    else if (route.view === "swapMarket") MeguriCollections.renderSwapMarket(viewEl);
    else if (route.view === "messages") MeguriViews.renderMessages(viewEl);
    else if (route.view === "seller") MeguriViews.renderSeller(viewEl, route.sellerId);
    else if (route.view === "member") MeguriViews.renderMember(viewEl);
    else if (route.view === "admin") MeguriViews.renderAdmin(viewEl);

    lucide.createIcons();
  },

  refreshChrome() {
    const t = k => MeguriI18n.t(k);
    const header = document.getElementById("siteHeader");
    const cartCount = MeguriStore.db.cart.reduce((s, c) => s + c.qty, 0);
    const wishCount = MeguriStore.db.wishlist.length;
    const unreadAlerts = (MeguriStore.db.notifications || []).filter(n => !n.read).length;
    const me = MeguriStore.getCurrentUser();
    const currentLangObj = MEGURI_LANGS.find(l => l.code === MeguriI18n.lang) || MEGURI_LANGS[0];

    document.title = `${t("brandName")} MEGURI ｜ ${t("heroEyebrow")}`;

    if (header) {
      header.innerHTML = `
        <div class="container">
          <div class="nav-inner">
            <a href="#/" class="brand-logo">
              <img src="assets/logo-symbol.svg" alt="巡日選物" class="brand-logo-symbol">
              <div class="brand-titles">
                <div style="display:flex;align-items:center;gap:.4rem;">
                  <span class="brand-name">${t("brandName")}</span>
                  <span class="hanko-stamp" style="font-size:.6rem;padding:1px 4px;">古物</span>
                </div>
                <span class="brand-sub">${MeguriStore.db.products.length} ITEMS ・ CIRCULAR</span>
              </div>
            </a>

            <nav class="nav-links" id="desktopNav">
              <a href="#/" class="nav-link" data-nav="home">${t("navHome")}</a>
              <a href="#/catalog/all" class="nav-link" data-nav="catalog">${t("navCatalog")}</a>
              <a href="#/collections" class="nav-link" data-nav="collections">收藏專區</a>
              <a href="#/departments" class="nav-link" data-nav="departments">${t("navDepartments")}</a>
              <a href="#/campus" class="nav-link" data-nav="campus">${t("navCampus")}</a>
              <a href="#/swap-market" class="nav-link" data-nav="swapMarket">主題交換</a>
              <a href="#/wardrobe" class="nav-link" data-nav="wardrobe">二手衣櫃</a>
              <a href="#/admin" class="nav-link" data-nav="admin">${t("navAdmin")}</a>
            </nav>

            <div class="nav-actions">
              <div class="lang-switcher">
                <button class="lang-btn" onclick="MeguriApp.toggleLangMenu(event)" title="Language">
                  <i data-lucide="globe" style="width:15px;height:15px;"></i>
                  <span>${currentLangObj.short}</span>
                </button>
                <div class="lang-menu ${this.langMenuOpen ? "open" : ""}" id="langMenu">
                  ${MEGURI_LANGS.map(l => `
                    <button class="lang-opt ${l.code === MeguriI18n.lang ? "active" : ""}" onclick="MeguriApp.switchLang('${l.code}')">
                      <span>${l.flag} ${l.label}</span>
                    </button>
                  `).join("")}
                </div>
              </div>

              <button class="icon-btn" onclick="MeguriApp.navigate('#/alerts')" title="降價通知">
                <i data-lucide="bell" style="width:18px;height:18px;"></i>
                ${unreadAlerts > 0 ? `<span class="badge-count">${unreadAlerts}</span>` : ""}
              </button>

              <button class="icon-btn" onclick="MeguriApp.openWishlistDrawer()" title="${t("wishTitle")}">
                <i data-lucide="heart" style="width:18px;height:18px;"></i>
                ${wishCount > 0 ? `<span class="badge-count">${wishCount}</span>` : ""}
              </button>

              <button class="icon-btn" onclick="MeguriApp.openCartDrawer()" title="${t("cartTitle")}">
                <i data-lucide="shopping-bag" style="width:18px;height:18px;"></i>
                ${cartCount > 0 ? `<span class="badge-count">${cartCount}</span>` : ""}
              </button>

              <button class="account-pill" onclick="MeguriApp.navigate('#/member')" title="${t("navMember")}">
                <span class="avatar-xs" style="background:${me?.avatarBg || "#826B54"};">${me ? me.avatarChar : "登"}</span>
                <span class="account-name">${me ? me.name : t("login")}</span>
              </button>

              <button class="icon-btn mobile-menu-btn" onclick="MeguriApp.toggleMobileNav()">
                <i data-lucide="menu" style="width:20px;height:20px;"></i>
              </button>
            </div>
          </div>
        </div>
        <div class="sub-feature-bar">
          <div class="container sub-feature-inner">
            <a href="#/anime/bleach">BLEACH 死神</a>
            <a href="#/kpop/seventeen">SEVENTEEN</a>
            <a href="#/kpop/twice">TWICE</a>
            <a href="#/pc-swap">小卡交換市集</a>
            <a href="#/timeline">上架時間軸</a>
            <a href="#/wishlist">想要清單</a>
            <a href="#/messages">私訊聊天</a>
            <a href="#/barter">以物換物</a>
          </div>
        </div>
        <div class="mobile-nav" id="mobileNav">
          <a href="#/" onclick="MeguriApp.closeMobileNav()">${t("navHome")}</a>
          <a href="#/catalog/all" onclick="MeguriApp.closeMobileNav()">${t("navCatalog")}</a>
          <a href="#/collections" onclick="MeguriApp.closeMobileNav()">動漫 / K-pop 收藏專區</a>
          <a href="#/anime/bleach" onclick="MeguriApp.closeMobileNav()">BLEACH 死神</a>
          <a href="#/kpop/seventeen" onclick="MeguriApp.closeMobileNav()">SEVENTEEN / TWICE</a>
          <a href="#/pc-swap" onclick="MeguriApp.closeMobileNav()">小卡交換市集</a>
          <a href="#/departments" onclick="MeguriApp.closeMobileNav()">${t("navDepartments")}</a>
          <a href="#/campus" onclick="MeguriApp.closeMobileNav()">${t("navCampus")}</a>
          <a href="#/wardrobe" onclick="MeguriApp.closeMobileNav()">我的二手衣櫃</a>
          <a href="#/wishlist" onclick="MeguriApp.closeMobileNav()">想要清單</a>
          <a href="#/timeline" onclick="MeguriApp.closeMobileNav()">上架時間軸</a>
          <a href="#/swap-market" onclick="MeguriApp.closeMobileNav()">主題交換市集</a>
          <a href="#/alerts" onclick="MeguriApp.closeMobileNav()">降價通知</a>
          <a href="#/messages" onclick="MeguriApp.closeMobileNav()">私訊聊天</a>
          <a href="#/member" onclick="MeguriApp.closeMobileNav()">${t("navMember")}</a>
          <a href="#/admin" onclick="MeguriApp.closeMobileNav()">${t("navAdmin")}</a>
        </div>
      `;
    }

    const footer = document.getElementById("siteFooter");
    if (footer) {
      footer.innerHTML = `
        <div class="container">
          <div class="honest-status-strip">
            <div><strong>${t("statusBannerTitle")} ＆ 圖片標示說明</strong></div>
            <p>✓ 已驗證真實攝影照片（36 張唯一不重複）皆標示「展示參考照（非賣家實拍）」，其餘商品及動漫／K-pop 收藏採用無假人臉、無假專輯之日系「規格展示示意卡」。</p>
            <p>✓ 資料儲存：${MeguriStore.apiConnected ? "已連線本機 REST API（data/db.json）與 localStorage" : "瀏覽器 localStorage 持久儲存"}；共 ${MeguriStore.db.products.length} 件商品。△ 真實金流／簡訊驗證／多使用者雲端 DB 尚未串接。</p>
          </div>
          <div class="footer-grid">
            <div class="footer-brand">
              <div style="display:flex;align-items:center;gap:.85rem;margin-bottom:1rem;">
                <img src="assets/logo-symbol.svg" alt="巡日選物" style="width:42px;height:42px;filter:brightness(1.2);">
                <div>
                  <h3 style="margin-bottom:2px;">${t("brandName")} MEGURI</h3>
                  <span style="font-size:.72rem;letter-spacing:.2em;color:#A29990;">めぐり・循環生活選物</span>
                </div>
              </div>
              <p>${t("footerDesc")}</p>
            </div>
            <div class="footer-col">
              <h4>商品分類</h4>
              <ul>${MeguriStore.db.categories.slice(0, 5).map(c => `<li><a href="#/catalog/${c.id}">${MeguriI18n.catName(c)}</a></li>`).join("")}</ul>
            </div>
            <div class="footer-col">
              <h4>動漫與 K-pop 收藏</h4>
              <ul>
                <li><a href="#/collections">收藏專區首頁</a></li>
                <li><a href="#/anime/bleach">BLEACH 死神</a></li>
                <li><a href="#/kpop/seventeen">SEVENTEEN</a></li>
                <li><a href="#/kpop/twice">TWICE</a></li>
                <li><a href="#/pc-swap">小卡交換市集</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h4>特色功能</h4>
              <ul>
                <li><a href="#/wardrobe">我的二手衣櫃</a></li>
                <li><a href="#/wishlist">想要清單</a></li>
                <li><a href="#/alerts">商品降價通知</a></li>
                <li><a href="#/timeline">商品上架時間軸</a></li>
                <li><a href="#/swap-market">主題交換市集</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <div>© 2026 巡日選物 MEGURI ・ 日系簡約二手與校園循環市集</div>
            <div>${MeguriStore.db.products.length} 件獨特良品 ・ 10 大分類 ・ 74 個大學科系 ・ 5 種語言</div>
          </div>
        </div>
      `;
    }
    lucide.createIcons();
  },

  toggleLangMenu(e) {
    e.stopPropagation();
    this.langMenuOpen = !this.langMenuOpen;
    document.getElementById("langMenu")?.classList.toggle("open", this.langMenuOpen);
  },

  switchLang(code) {
    this.langMenuOpen = false;
    MeguriI18n.setLang(code);
    this.refreshChrome();
    this.renderCurrentView();
    this.toast(`Language: ${code}`);
  },

  toggleMobileNav() { document.getElementById("mobileNav")?.classList.toggle("open"); },
  closeMobileNav() { document.getElementById("mobileNav")?.classList.remove("open"); },

  // ===================== 首頁（完整 14 大指定展示區塊 + 分類圖示 + 環保數據 + 精選賣家） =====================
  renderHome(container) {
    const t = k => MeguriI18n.t(k);
    const active = MeguriStore.db.products.filter(p => p.tradeStatus !== "suspended");
    const eco = MeguriStore.getEcoStats();

    const todayNew = active.filter(p => p.isTodayNew || p.listedDate === "2026-12-30").slice(0, 8);
    const weeklyHot = active.filter(p => p.isHot).sort((a, b) => b.views - a.views).slice(0, 8);
    const priceDrops = active.filter(p => p.isPriceDrop).slice(0, 8);
    const under100 = active.filter(p => p.price <= 100).slice(0, 8);
    const studentMust = active.filter(p => p.category === "student").slice(0, 8);
    const designFinds = active.filter(p => p.category === "art-design").slice(0, 8);
    const vintage = active.filter(p => p.isVintage || p.category === "fashion" || p.category === "living").slice(0, 8);
    const almostGone = active.filter(p => p.stock === 1).sort((a, b) => b.likes - a.likes).slice(0, 8);
    const barterItems = active.filter(p => p.allowBarter && p.tradeStatus === "available").slice(0, 8);
    const editorPicks = active.filter(p => p.isEditorPick || p.isFeatured).slice(0, 8);
    const bleachPicks = active.filter(p => p.franchise === "bleach").slice(0, 8);
    const svtPicks = active.filter(p => p.franchise === "seventeen").slice(0, 8);
    const twicePicks = active.filter(p => p.franchise === "twice").slice(0, 8);
    const hotPhotocards = active.filter(p => p.photocardMeta).sort((a, b) => b.likes - a.likes).slice(0, 8);
    const topSellers = MeguriStore.db.users.filter(u => u.role === "seller").sort((a, b) => b.followers - a.followers).slice(0, 6);

    const shelf = (title, items, link, badge = "", soft = false, swapMode = false) => `
      <section class="home-shelf ${soft ? "home-shelf-soft" : ""}">
        <div class="container">
          <div class="shelf-head">
            <div><span class="shelf-badge">${badge}</span><h2>${title}</h2></div>
            <a href="${link}" class="shelf-more">查看更多 →</a>
          </div>
          <div class="product-grid product-grid-4">
            ${items.map(p => this.renderProductCard(p, swapMode)).join("")}
          </div>
        </div>
      </section>
    `;

    const heroImgs = [
      this.getCardImg(active.find(p => p.id === "lv-01") || active[0]),
      this.getCardImg(active.find(p => p.id === "dc-01") || active[1]),
      this.getCardImg(active.find(p => p.id === "fa-01") || active[2])
    ];

    container.innerHTML = `
      <section class="hero-section">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-content">
              <div class="hero-eyebrow"><span class="hanko-stamp">めぐり</span><span>${t("heroEyebrow")}</span></div>
              <h1 class="hero-title">${t("heroTitle1")}<br><span>${t("heroTitle2")}</span></h1>
              <p class="hero-desc">現已收錄 <strong>${active.length} 件</strong> 獨特二手與收藏商品：10 大完整分類、74 個大學科系、BLEACH 死神、SEVENTEEN、TWICE 專屬館與小卡交換市集。</p>
              <form class="hero-search-bar" onsubmit="event.preventDefault(); MeguriApp.filters.keyword=this.kw.value; MeguriApp.catalogPage=1; MeguriApp.navigate('#/catalog/all');">
                <i data-lucide="search" style="width:18px;height:18px;color:#8E857C;"></i>
                <input name="kw" placeholder="搜尋商品、品牌、科系、BLEACH、Jeonghan、Sana...">
                <button class="btn btn-primary btn-sm" type="submit">搜尋</button>
              </form>
              <div class="hero-actions">
                <a href="#/catalog/all" class="btn btn-primary">探索 ${active.length} 件良品</a>
                <a href="#/collections" class="btn btn-outline">動漫 ＆ K-pop 收藏</a>
                <a href="#/departments" class="btn btn-outline">科系專區</a>
              </div>
              <div class="hero-stats">
                <div class="stat-item"><span class="stat-num">${active.length}</span><span class="stat-label">獨特上架商品</span></div>
                <div class="stat-item"><span class="stat-num">10 / 74</span><span class="stat-label">分類 / 大學科系</span></div>
                <div class="stat-item"><span class="stat-num">${eco.carbonKg.toLocaleString()} kg</span><span class="stat-label">累計減碳貢獻</span></div>
              </div>
            </div>
            <div class="hero-visual">
              <div class="hero-collage">
                <img src="${heroImgs[0]}" alt="生活選物參考圖" class="collage-main">
                <div class="collage-side">
                  <img src="${heroImgs[1]}" alt="底片相機參考圖">
                  <img src="${heroImgs[2]}" alt="亞麻襯衫參考圖">
                </div>
                <div class="hero-tag-card">
                  <div class="hero-tag-icon"><i data-lucide="leaf" style="width:20px;height:20px;"></i></div>
                  <div class="hero-tag-info">
                    <h4>本月再利用 ${eco.reusedItems.toLocaleString()} 件</h4>
                    <p>36 張驗證參考照 + 規格展示示意卡</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="home-shelf home-shelf-soft">
        <div class="container">
          <div class="shelf-head">
            <div><span class="shelf-badge">CATEGORIES</span><h2>${t("secCategories")}</h2></div>
            <a href="#/catalog/all" class="shelf-more">查看全部 →</a>
          </div>
          <div class="cat-icon-grid">
            ${MeguriStore.db.categories.map(c => {
              const cnt = active.filter(p => p.category === c.id).length;
              return `
                <button class="cat-icon-card" onclick="MeguriApp.filters.category='${c.id}';MeguriApp.filters.subcategory='all';MeguriApp.catalogPage=1;MeguriApp.navigate('#/catalog/${c.id}');">
                  <div class="cat-icon-circle" style="background:${c.accent}18;color:${c.accent};"><i data-lucide="${c.icon}" style="width:22px;height:22px;"></i></div>
                  <strong>${MeguriI18n.catName(c)}</strong>
                  <span>${cnt} 件</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      </section>

      <section class="eco-dashboard-strip">
        <div class="container">
          <div class="eco-kpi-grid">
            <div class="eco-kpi"><strong>${eco.monthlyTrades.toLocaleString()}</strong><span>${t("ecoTrades")}</span></div>
            <div class="eco-kpi"><strong>${eco.monthlyBarters.toLocaleString()}</strong><span>${t("ecoBarters")}</span></div>
            <div class="eco-kpi"><strong>${eco.reusedItems.toLocaleString()}</strong><span>${t("ecoReused")}</span></div>
            <div class="eco-kpi"><strong>${eco.wasteReduced.toLocaleString()}</strong><span>${t("ecoWaste")}</span></div>
          </div>
        </div>
      </section>

      ${shelf("1. 今日新品", todayNew, "#/timeline", "TODAY NEW", false)}
      ${shelf("2. 本週熱門", weeklyHot, "#/catalog/all", "WEEKLY HOT", true)}
      ${shelf("3. 限時降價", priceDrops, "#/alerts", "PRICE DROP", false)}
      ${shelf("4. NT$100以下挖寶", under100, "#/catalog/all", "UNDER NT$100", true)}
      ${shelf("5. 學生必備", studentMust, "#/catalog/student", "STUDENT", false)}
      ${shelf("6. 設計系挖寶區", designFinds, "#/catalog/art-design", "DESIGN", true)}
      ${shelf("7. 復古選物", vintage, "#/catalog/fashion", "VINTAGE", false)}
      ${shelf("8. 即將售出（僅剩 1 件）", almostGone, "#/catalog/all", "ALMOST GONE", true)}
      ${shelf("9. 以物換物專區", barterItems, "#/barter", "SWAP ZONE", false, true)}
      ${shelf("10. 編輯精選", editorPicks, "#/catalog/all", "EDITOR'S PICK", true)}
      ${shelf("11. BLEACH 死神精選", bleachPicks, "#/anime/bleach", "BLEACH", false)}
      ${shelf("12. SEVENTEEN 精選", svtPicks, "#/kpop/seventeen", "SEVENTEEN", true)}
      ${shelf("13. TWICE 精選", twicePicks, "#/kpop/twice", "TWICE", false)}
      ${shelf("14. K-pop 熱門小卡", hotPhotocards, "#/pc-swap", "PHOTOCARD", true, true)}

      <section class="home-shelf">
        <div class="container">
          <div class="shelf-head">
            <div><span class="shelf-badge">SELLERS</span><h2>精選賣家商店</h2></div>
            <a href="#/campus" class="shelf-more">更多校園賣家 →</a>
          </div>
          <div class="sellers-grid">${topSellers.map(s => this.renderSellerMiniCard(s)).join("")}</div>
        </div>
      </section>
    `;
  },

  // ===================== 商品總覽與 24 件分頁 =====================
  renderCatalog(container) {
    const t = k => MeguriI18n.t(k);
    const f = this.filters;
    const catObj = f.category !== "all" ? MeguriStore.getCategory(f.category) : null;
    const items = this.getFilteredProducts();
    const totalPages = Math.max(1, Math.ceil(items.length / this.catalogPageSize));
    const curPage = Math.min(this.catalogPage, totalPages);
    const pageItems = items.slice((curPage - 1) * this.catalogPageSize, curPage * this.catalogPageSize);

    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="page-head" style="text-align:left;">
            <span class="section-eyebrow">${catObj ? MeguriI18n.catName(catObj) : "ALL GOODS"}</span>
            <h1>${catObj ? MeguriI18n.catName(catObj) : t("navCatalog")} <small class="muted-sm">(${items.length} 件)</small></h1>
            ${catObj?.safetyNotice ? `<div class="beauty-alert">⚠ ${t("beautyBlockRule")} 所有美妝與個人用品皆標示是否全新、拆封狀態與保存期限。</div>` : ""}
          </div>

          <div class="filter-toolbar">
            <div class="filter-search-row">
              <div class="search-input-box">
                <i data-lucide="search" class="search-icon" style="width:18px;height:18px;"></i>
                <input id="catKeyword" class="search-input" value="${f.keyword}" placeholder="搜尋商品名稱、品牌、成員、角色、科系...">
              </div>
              <select class="sort-select" onchange="MeguriApp.filters.sort=this.value;MeguriApp.catalogPage=1;MeguriApp.renderCurrentView();">
                <option value="default" ${f.sort === "default" ? "selected" : ""}>${t("sortDefault")}</option>
                <option value="newest" ${f.sort === "newest" ? "selected" : ""}>${t("sortNewest")}</option>
                <option value="price-asc" ${f.sort === "price-asc" ? "selected" : ""}>${t("sortPriceAsc")}</option>
                <option value="price-desc" ${f.sort === "price-desc" ? "selected" : ""}>${t("sortPriceDesc")}</option>
                <option value="discount" ${f.sort === "discount" ? "selected" : ""}>${t("sortDiscount")}</option>
              </select>
            </div>
            <div class="category-pills">
              <button class="cat-pill ${f.category === "all" ? "active" : ""}" onclick="MeguriApp.filters.category='all';MeguriApp.filters.subcategory='all';MeguriApp.catalogPage=1;MeguriApp.navigate('#/catalog/all');">${t("all")}</button>
              ${MeguriStore.db.categories.map(c => `<button class="cat-pill ${f.category === c.id ? "active" : ""}" onclick="MeguriApp.filters.category='${c.id}';MeguriApp.filters.subcategory='all';MeguriApp.catalogPage=1;MeguriApp.navigate('#/catalog/${c.id}');"><i data-lucide="${c.icon}" style="width:14px;height:14px;"></i><span>${MeguriI18n.catName(c)}</span></button>`).join("")}
            </div>
            ${catObj ? `<div class="subcat-pills"><button class="mini-chip ${f.subcategory === "all" ? "active" : ""}" onclick="MeguriApp.filters.subcategory='all';MeguriApp.catalogPage=1;MeguriApp.renderCurrentView();">${t("all")}</button>${catObj.subcategories.map(s => `<button class="mini-chip ${f.subcategory === s.id ? "active" : ""}" onclick="MeguriApp.filters.subcategory='${s.id}';MeguriApp.catalogPage=1;MeguriApp.renderCurrentView();">${MeguriI18n.subName(s.name)}</button>`).join("")}</div>` : ""}
            <div class="advanced-filter-row">
              <select class="mini-select" onchange="MeguriApp.filters.department=this.value;MeguriApp.catalogPage=1;MeguriApp.renderCurrentView();">
                <option value="all">${t("filterDept")}：全部</option>
                ${MEGURI_ALL_DEPARTMENTS.map(d => `<option value="${d.id}" ${f.department === d.id ? "selected" : ""}>${d.name}</option>`).join("")}
              </select>
              <select class="mini-select" onchange="MeguriApp.filters.condition=this.value;MeguriApp.catalogPage=1;MeguriApp.renderCurrentView();">
                <option value="all">${t("filterCondition")}：全部</option>
                ${MEGURI_CONDITIONS.map(c => `<option value="${c.label}" ${f.condition === c.label ? "selected" : ""}>${c.label}</option>`).join("")}
              </select>
              <select class="mini-select" onchange="MeguriApp.filters.location=this.value;MeguriApp.catalogPage=1;MeguriApp.renderCurrentView();">
                <option value="all">${t("filterLocation")}：全部</option>
                ${MEGURI_LOCATIONS.map(l => `<option value="${l}" ${f.location === l ? "selected" : ""}>${l}</option>`).join("")}
              </select>
              <input class="mini-input" type="number" placeholder="最低價" value="${f.priceMin}" onchange="MeguriApp.filters.priceMin=this.value;MeguriApp.catalogPage=1;MeguriApp.renderCurrentView();">
              <input class="mini-input" type="number" placeholder="最高價" value="${f.priceMax}" onchange="MeguriApp.filters.priceMax=this.value;MeguriApp.catalogPage=1;MeguriApp.renderCurrentView();">
              <label class="checkbox-pill"><input type="checkbox" ${f.barterOnly ? "checked" : ""} onchange="MeguriApp.filters.barterOnly=this.checked;MeguriApp.catalogPage=1;MeguriApp.renderCurrentView();"><span>僅顯示可換物</span></label>
              <button class="btn btn-outline btn-sm" onclick="MeguriApp.resetFilters()">重設</button>
            </div>
            <div class="muted-sm" style="margin-top:.55rem;">顯示第 ${(curPage - 1) * this.catalogPageSize + (pageItems.length ? 1 : 0)}–${(curPage - 1) * this.catalogPageSize + pageItems.length} 件 / 共 ${items.length} 件</div>
          </div>

          <div class="product-grid product-grid-4">
            ${pageItems.map(p => this.renderProductCard(p)).join("") || `<div class="empty-state"><h3>${t("noResults")}</h3></div>`}
          </div>
          ${this.renderPagination(curPage, totalPages, "MeguriApp.catalogPage=PAGE; MeguriApp.renderCurrentView(); window.scrollTo({top:0,behavior:'smooth'});")}
        </div>
      </section>
    `;

    const kw = document.getElementById("catKeyword");
    if (kw) {
      kw.addEventListener("input", e => {
        this.filters.keyword = e.target.value;
        this.catalogPage = 1;
        this.renderCatalog(container);
        const r = document.getElementById("catKeyword");
        if (r) { r.focus(); r.setSelectionRange(this.filters.keyword.length, this.filters.keyword.length); }
      });
    }
    lucide.createIcons();
  },

  renderPagination(cur, total, exprTemplate) {
    if (total <= 1) return "";
    const pages = [];
    for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || Math.abs(i - cur) <= 2) pages.push(i);
      else if (pages[pages.length - 1] !== "...") pages.push("...");
    }
    return `
      <div class="pagination-bar">
        <button class="page-btn" ${cur <= 1 ? "disabled" : ""} onclick="${exprTemplate.replace(/PAGE/g, cur - 1)}">‹ 上一頁</button>
        ${pages.map(p => p === "..." ? `<span class="muted-sm">…</span>` : `<button class="page-btn ${p === cur ? "active" : ""}" onclick="${exprTemplate.replace(/PAGE/g, p)}">${p}</button>`).join("")}
        <button class="page-btn" ${cur >= total ? "disabled" : ""} onclick="${exprTemplate.replace(/PAGE/g, cur + 1)}">下一頁 ›</button>
      </div>
    `;
  },

  resetFilters() {
    this.filters = { keyword: "", category: "all", subcategory: "all", department: "all", priceMin: "", priceMax: "", condition: "all", location: "all", days: "all", status: "all", barterOnly: false, sort: "default" };
    this.catalogPage = 1;
    this.navigate("#/catalog/all");
  },

  getDeptProducts(deptId) {
    const dept = MEGURI_ALL_DEPARTMENTS.find(d => d.id === deptId);
    if (!dept) return [];
    const active = MeguriStore.db.products.filter(p => p.tradeStatus !== "suspended");
    const direct = active.filter(p => (p.departments || []).includes(deptId));
    const related = active.filter(p => !direct.includes(p) && (dept.cats.includes(p.category) || dept.keywords.some(k => (p.title || "").includes(k))));
    return [...direct, ...related];
  },

  getFilteredProducts() {
    const f = this.filters;
    let list = MeguriStore.db.products.filter(p => p.tradeStatus !== "suspended");
    if (f.category !== "all") list = list.filter(p => p.category === f.category);
    if (f.subcategory !== "all") list = list.filter(p => p.subcategory === f.subcategory);
    if (f.department !== "all") {
      const deptIds = new Set(this.getDeptProducts(f.department).map(x => x.id));
      list = list.filter(p => deptIds.has(p.id));
    }
    if (f.condition !== "all") list = list.filter(p => p.condition === f.condition);
    if (f.location !== "all") list = list.filter(p => p.location === f.location);
    if (f.status !== "all") list = list.filter(p => p.tradeStatus === f.status);
    if (f.barterOnly) list = list.filter(p => p.allowBarter);
    if (f.priceMin !== "") list = list.filter(p => p.price >= Number(f.priceMin));
    if (f.priceMax !== "") list = list.filter(p => p.price <= Number(f.priceMax));
    if (f.keyword.trim()) {
      const q = f.keyword.toLowerCase().trim();
      list = list.filter(p => {
        const s = MeguriStore.getUser(p.sellerId);
        return [p.title, p.titleEn, p.titleJa, p.titleKo, p.brand, p.model, p.categoryName, p.subcategoryName, p.franchiseName, p.characterOrMember, p.memberName, p.albumName, p.description, p.school, p.location, s?.name || ""].some(x => String(x || "").toLowerCase().includes(q));
      });
    }
    if (f.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (f.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (f.sort === "newest") list.sort((a, b) => (b.listedDate || "").localeCompare(a.listedDate || ""));
    else if (f.sort === "discount") list.sort((a, b) => (1 - b.price / b.originalPrice) - (1 - a.price / a.originalPrice));
    return list;
  },

  getCardImg(p) {
    if (Array.isArray(p.uploadedImages) && p.uploadedImages.length > 0) return p.uploadedImages[0];
    if (p.realPhotoUrl) return p.realPhotoUrl;
    return window.generateMeguriImage(p, 0);
  },

  handleImgError(imgEl, productId) {
    if (!imgEl || imgEl.dataset.fallbackApplied) return;
    imgEl.dataset.fallbackApplied = "1";
    const p = MeguriStore.getProduct(productId);
    if (p) imgEl.src = window.generateMeguriImage(p, 1);
  },

  renderProductCard(p, highlightBarter = false) {
    const t = k => MeguriI18n.t(k);
    const isFav = MeguriStore.db.wishlist.includes(p.id);
    const seller = MeguriStore.getUser(p.sellerId);
    const discount = Math.max(0, Math.round((1 - p.price / p.originalPrice) * 100));
    const imgSrc = this.getCardImg(p);
    const isRealRef = Boolean(p.realPhotoUrl && !p.uploadedImages?.length);

    return `
      <article class="product-card" onclick="MeguriApp.openProductModal('${p.id}')">
        <div class="card-img-wrap">
          <img src="${imgSrc}" alt="${MeguriI18n.productTitle(p).replace(/"/g, '&quot;')}" class="card-img" loading="lazy" onerror="MeguriApp.handleImgError(this,'${p.id}')">
          <div class="card-badges">
            <span class="badge-condition">${MeguriI18n.condName(p.condition)}</span>
            <div style="display:flex;gap:3px;flex-wrap:wrap;">
              ${isRealRef ? `<span class="badge-ref">參考實拍</span>` : p.uploadedImages?.length ? `<span class="badge-real">賣家實拍</span>` : `<span class="badge-spec">展示示意</span>`}
              ${p.collectionType && p.isOfficial === false ? `<span class="badge-sold">同人創作</span>` : ""}
              ${p.allowBarter ? `<span class="badge-barter">${t("barterBadge")}</span>` : ""}
            </div>
          </div>
          <button class="card-fav-btn ${isFav ? "is-fav" : ""}" onclick="event.stopPropagation(); MeguriApp.toggleWish('${p.id}')">
            <i data-lucide="heart" style="width:15px;height:15px;" ${isFav ? 'fill="#B85D43"' : ""}></i>
          </button>
        </div>
        <div class="card-body">
          <div class="card-category-row">
            <span class="card-cat">${p.brand || MeguriI18n.catName(p.category)}</span>
            <span class="card-eco-tag">♥ ${p.likes || 0}</span>
          </div>
          <h3 class="card-title" title="${MeguriI18n.productTitle(p)}">${MeguriI18n.productTitle(p)}</h3>
          <div class="card-seller-line"><span class="truncate">${seller ? seller.name : "賣家"} ・ ${MeguriI18n.text((p.school || "").replace("國立", ""))}</span></div>
          <div class="card-price-row">
            <div class="price-current"><span class="price-currency">NT$</span>${Number(p.price).toLocaleString()}</div>
            <div class="price-original">$${Number(p.originalPrice).toLocaleString()}</div>
            ${discount > 0 ? `<div class="price-save">-${discount}%</div>` : ""}
          </div>
          <div class="card-actions-row">
            ${highlightBarter && p.allowBarter
              ? `<button class="btn-card-cart" onclick="event.stopPropagation(); ${p.photocardMeta ? `MeguriApp.navigate('#/pc-swap')` : `MeguriApp.openBarterModal('${p.id}')`}">${t("proposeBarter")}</button>`
              : `<button class="btn-card-cart" onclick="event.stopPropagation(); MeguriApp.addToCart('${p.id}')">${t("addToCart")}</button>`
            }
            <button class="btn-card-detail" onclick="event.stopPropagation(); MeguriApp.openProductModal('${p.id}')">${t("viewDetail")}</button>
          </div>
        </div>
      </article>
    `;
  },

  renderSellerMiniCard(s) {
    const isFollowed = MeguriStore.db.following.includes(s.id);
    return `
      <div class="seller-mini-card" onclick="MeguriApp.navigate('#/seller/${s.id}')">
        <div class="avatar-md" style="background:${s.avatarBg};">${s.avatarChar}</div>
        <div class="seller-mini-info">
          <strong>${s.shopName || s.name}</strong>
          <span class="muted-xs truncate">${s.school}・${s.department}</span>
          <span class="muted-xs">★ ${s.rating} (${s.reviewCount}) ・ ${s.followers} 追蹤</span>
        </div>
        <button class="mini-btn ${isFollowed ? "active" : ""}" onclick="event.stopPropagation(); MeguriStore.toggleFollow('${s.id}'); MeguriApp.renderCurrentView();">${isFollowed ? "已追蹤" : "+ 追蹤"}</button>
      </div>
    `;
  },

  openProductModal(productId) {
    const t = k => MeguriI18n.t(k);
    const p = MeguriStore.getProduct(productId);
    if (!p) return;
    p.views = (p.views || 0) + 1;
    this.activeDetailId = productId;
    this.activeDetailImgIdx = 0;

    const seller = MeguriStore.getUser(p.sellerId);
    const isFav = MeguriStore.db.wishlist.includes(p.id);
    const images = window.getMeguriProductImages(p);
    const modal = document.getElementById("productDetailModal");

    document.getElementById("productDetailContent").innerHTML = `
      <div class="modal-detail-grid">
        <div class="modal-gallery">
          <img src="${images[0]}" id="detailMainImg" class="modal-main-img" alt="${p.title}">
          <div class="modal-thumbs">
            ${images.map((src, i) => `<button class="modal-thumb-btn ${i === 0 ? "active" : ""}" onclick="MeguriApp.switchDetailImg(${i})"><img src="${src}" alt="angle ${i + 1}"></button>`).join("")}
          </div>
          <div class="muted-xs" style="background:#fff;padding:.55rem .75rem;border-radius:6px;border:1px solid var(--border-light);">
            圖片來源揭露：<strong>${p.photoProvenance || "展示示意圖（非賣家實拍）"}</strong>
          </div>
          ${seller ? `
            <div class="detail-seller-box" onclick="MeguriApp.closeModals(); MeguriApp.navigate('#/seller/${seller.id}')">
              <div class="avatar-sm" style="background:${seller.avatarBg};">${seller.avatarChar}</div>
              <div style="flex:1;"><strong>${seller.shopName || seller.name}</strong><div class="muted-xs">${seller.school} ・ ★ ${seller.rating}</div></div>
              <button class="mini-btn">進入商店</button>
            </div>
          ` : ""}
        </div>

        <div class="modal-info-panel">
          <div class="detail-badge-row" style="flex-wrap:wrap;">
            <span class="hanko-stamp">${MeguriI18n.condName(p.condition)}</span>
            ${p.collectionType ? `<span class="status-pill">${p.isOfficial === false ? "非官方同人創作" : "官方商品"}</span>` : ""}
            ${p.hasBenefit ? `<span class="eco-stamp">附特典：${p.benefitType}</span>` : ""}
            <span class="eco-stamp">♥ ${p.likes || 0}</span>
          </div>
          <h2 class="detail-title">${MeguriI18n.productTitle(p)}</h2>
          <div class="detail-price-box">
            <div class="detail-current-price">NT$ ${Number(p.price).toLocaleString()}</div>
            <div class="price-original">原始購買價 NT$ ${Number(p.originalPrice).toLocaleString()}</div>
            <span class="muted-xs" style="margin-left:auto;">庫存 ${p.stock}</span>
          </div>

          ${p.beautyMeta ? `<div class="beauty-alert" style="margin-bottom:.75rem;">美妝衛生標示：${p.beautyMeta.isBrandNew ? "全新" : "非全新"} ・ ${p.beautyMeta.isOpened ? "已拆封" : "未拆封"} ・ 保存期限：${p.beautyMeta.expiryDate}</div>` : ""}

          ${p.photocardMeta ? `
            <div class="pc-meta-box">
              <strong>小卡專屬資訊</strong>
              <div>團體：${p.photocardMeta.groupName} ｜ 成員：${p.photocardMeta.memberName}</div>
              <div>專輯：${p.photocardMeta.albumName} ｜ 版本：${p.photocardMeta.version}</div>
              <div>類型：${p.photocardMeta.photocardType} ｜ 來源：${p.photocardMeta.source}</div>
              <div>卡況：${p.photocardMeta.cardCondition} ｜ 特典：${p.photocardMeta.hasBenefit ? "有" : "無"}</div>
            </div>
          ` : ""}

          <p class="detail-desc-text">${MeguriI18n.productDesc(p)}</p>
          <div class="detail-specs-table" style="margin-top:.75rem;">
            <div class="spec-row"><span class="spec-key">品牌 / 型號</span><span class="spec-val">${p.brand || "-"} / ${p.model || "-"}</span></div>
            <div class="spec-row"><span class="spec-key">購買 / 使用</span><span class="spec-val">${p.purchaseYear || "-"} 年購入 ・ 使用 ${p.usageDuration || "-"}</span></div>
            <div class="spec-row"><span class="spec-key">尺寸 / 顏色</span><span class="spec-val">${p.size || "-"} ・ ${p.color || "-"} ・ ${p.material || "-"}</span></div>
            <div class="spec-row"><span class="spec-key">瑕疵說明</span><span class="spec-val">${p.flawDesc || p.conditionNote}</span></div>
            <div class="spec-row"><span class="spec-key">交易方式</span><span class="spec-val">${p.allowOffer ? "✓可議價 " : ""}${p.allowBarter ? "✓可換物 " : ""}${p.campusMeetup ? "✓可面交" : ""}</span></div>
            <div class="spec-row"><span class="spec-key">運費資訊</span><span class="spec-val">${p.shippingInfo || "超商 $60 / 校園面交 $0"}</span></div>
          </div>

          <div class="detail-actions-stack">
            <div style="display:flex;gap:.6rem;flex-wrap:wrap;">
              <button class="btn btn-primary" style="flex:1;" onclick="MeguriApp.addToCart('${p.id}');MeguriApp.closeModals();MeguriApp.openCartDrawer();">${t("addToCart")}</button>
              <button class="btn btn-dark" style="flex:1;" onclick="MeguriApp.buyNow('${p.id}')">${t("buyNow")}</button>
            </div>
            <div style="display:flex;gap:.45rem;flex-wrap:wrap;">
              ${p.allowBarter ? `<button class="btn btn-outline btn-sm" onclick="MeguriApp.openBarterModal('${p.id}')">${t("proposeBarter")}</button>` : ""}
              ${p.allowOffer ? `<button class="btn btn-outline btn-sm" onclick="MeguriApp.openOfferModal('${p.id}')">${t("makeOffer")}</button>` : ""}
              ${seller ? `<button class="btn btn-outline btn-sm" onclick="MeguriApp.startChat('${seller.id}','${p.id}')">${t("messageSeller")}</button>` : ""}
              <button class="btn btn-outline btn-sm" onclick="MeguriApp.toggleWish('${p.id}');MeguriApp.openProductModal('${p.id}');">${isFav ? t("favorited") : t("favorite")}</button>
              <button class="btn btn-outline btn-sm" style="color:#B85D43;" onclick="const rs=prompt('請填寫檢舉原因：','商品資訊不清'); if(rs){MeguriStore.addReport({productId:'${p.id}',reason:rs}); MeguriApp.toast('已送出檢舉');}">檢舉</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.getElementById("backdropOverlay").classList.add("active");
    modal.classList.add("active");
    lucide.createIcons();
  },

  switchDetailImg(idx) {
    const p = MeguriStore.getProduct(this.activeDetailId);
    if (!p) return;
    const imgs = window.getMeguriProductImages(p);
    const main = document.getElementById("detailMainImg");
    if (main && imgs[idx]) main.src = imgs[idx];
    document.querySelectorAll(".modal-thumb-btn").forEach((b, i) => b.classList.toggle("active", i === idx));
  },

  openBarterModal(productId) {
    const p = MeguriStore.getProduct(productId);
    if (!p) return;
    this.closeModals();
    document.getElementById("checkoutContent").innerHTML = `
      <div class="checkout-header"><span class="hanko-stamp">以物換物邀請</span><h3>交換目標：${p.title}</h3><p class="muted-sm">目標標價 NT$ ${p.price.toLocaleString()}</p></div>
      <form onsubmit="event.preventDefault(); const r=MeguriStore.createBarter({targetProductId:'${p.id}',offeredTitle:this.offeredTitle.value,offeredValue:this.offeredValue.value,swapType:this.swapType.value,cashDiff:this.cashDiff.value,terms:this.terms.value}); if(r.ok){MeguriApp.closeModals(); MeguriApp.toast('已發送交換邀請！'); MeguriApp.navigate('#/barter');}else{MeguriApp.toast(r.error);}">
        <div class="form-group"><label class="form-label">交換方式</label><select name="swapType" class="form-input"><option value="direct">直接交換</option><option value="cash_diff">交換補差價</option><option value="custom">自訂條件</option></select></div>
        <div class="form-row-2"><div class="form-group"><label class="form-label">我方物件 *</label><input name="offeredTitle" class="form-input" required></div><div class="form-group"><label class="form-label">估值 (NT$)</label><input name="offeredValue" type="number" class="form-input" value="300"></div></div>
        <div class="form-group"><label class="form-label">補差價金額 (NT$)</label><input name="cashDiff" type="number" class="form-input" value="${Math.max(0, p.price - 300)}"></div>
        <div class="form-group"><label class="form-label">備註</label><input name="terms" class="form-input" value="校園面交現場確認"></div>
        <button type="submit" class="btn btn-primary" style="width:100%;">送出交換邀請</button>
      </form>
    `;
    document.getElementById("backdropOverlay").classList.add("active");
    document.getElementById("checkoutModal").classList.add("active");
  },

  openOfferModal(productId) {
    const p = MeguriStore.getProduct(productId);
    if (!p) return;
    this.closeModals();
    document.getElementById("checkoutContent").innerHTML = `
      <div class="checkout-header"><span class="hanko-stamp">商品議價</span><h3>${p.title}</h3><p class="muted-sm">目前售價 NT$ ${p.price.toLocaleString()}</p></div>
      <form onsubmit="event.preventDefault(); const r=MeguriStore.createOffer({productId:'${p.id}',offerPrice:this.price.value,note:this.note.value}); if(r.ok){MeguriApp.closeModals(); MeguriApp.toast('已送出議價！');}else{MeguriApp.toast(r.error);}">
        <div class="form-group"><label class="form-label">出價金額 (NT$)</label><input name="price" type="number" class="form-input" value="${Math.round(p.price * 0.9)}" required></div>
        <div class="form-group"><label class="form-label">留言</label><input name="note" class="form-input" placeholder="可配合時間面交"></div>
        <button type="submit" class="btn btn-primary" style="width:100%;">送出議價</button>
      </form>
    `;
    document.getElementById("backdropOverlay").classList.add("active");
    document.getElementById("checkoutModal").classList.add("active");
  },

  addToCart(id) {
    const r = MeguriStore.addToCart(id, 1);
    if (!r.ok) { this.toast(r.error); return; }
    this.refreshChrome(); this.renderCartDrawer(); this.toast("已加入購物車");
  },
  buyNow(id) {
    const r = MeguriStore.addToCart(id, 1);
    if (!r.ok) { this.toast(r.error); return; }
    this.closeModals(); this.refreshChrome(); this.openCheckoutModal();
  },
  toggleWish(id) {
    const added = MeguriStore.toggleWishlist(id);
    this.refreshChrome(); this.renderCurrentView();
    this.toast(added ? "已加入收藏" : "已取消收藏");
  },
  startChat(sellerId, productId = null) {
    if (!MeguriStore.getCurrentUser()) { this.toast("請先登入"); this.navigate("#/member"); return; }
    const th = MeguriStore.ensureThread(sellerId, productId);
    if (th) MeguriViews.activeThreadId = th.id;
    this.closeModals(); this.navigate("#/messages");
  },

  openCartDrawer() {
    this.closeModals(); this.renderCartDrawer();
    document.getElementById("backdropOverlay").classList.add("active");
    document.getElementById("cartDrawer").classList.add("active");
  },
  renderCartDrawer() {
    const body = document.getElementById("cartDrawerItems");
    const foot = document.getElementById("cartDrawerFooter");
    const cart = MeguriStore.db.cart;
    if (!cart.length) {
      body.innerHTML = `<div class="empty-state" style="padding:3rem 1rem;"><h3>購物車目前是空的</h3></div>`;
      foot.style.display = "none"; return;
    }
    foot.style.display = "block";
    let subtotal = 0;
    body.innerHTML = cart.map(it => {
      const p = MeguriStore.getProduct(it.id); if (!p) return "";
      const unit = it.customPrice ?? p.price; subtotal += unit * it.qty;
      return `<div class="drawer-item"><img src="${this.getCardImg(p)}" class="drawer-item-img"><div class="drawer-item-info"><div class="drawer-item-title">${p.title}</div><div class="drawer-item-bottom"><span class="drawer-item-price">NT$${unit}</span><div class="qty-control"><button class="qty-btn" onclick="MeguriStore.updateCartQty('${p.id}',-1);MeguriApp.refreshChrome();MeguriApp.renderCartDrawer();">-</button><span class="qty-num">${it.qty}</span><button class="qty-btn" onclick="MeguriStore.updateCartQty('${p.id}',1);MeguriApp.refreshChrome();MeguriApp.renderCartDrawer();">+</button></div><button class="item-remove-btn" onclick="MeguriStore.removeFromCart('${p.id}');MeguriApp.refreshChrome();MeguriApp.renderCartDrawer();">刪除</button></div></div></div>`;
    }).join("");
    const ecoDisc = MeguriStore.db.isEcoPackaging ? 20 : 0;
    const ship = subtotal >= 1500 ? 0 : 60;
    foot.innerHTML = `<div class="eco-packaging-opt"><input type="checkbox" class="eco-checkbox" ${MeguriStore.db.isEcoPackaging ? "checked" : ""} onchange="MeguriStore.db.isEcoPackaging=this.checked;MeguriStore.save();MeguriApp.renderCartDrawer();"><div class="eco-opt-text"><h5>響應循環包材（折抵 NT$20）</h5></div></div><div class="cart-summary-table"><div class="summary-row"><span>小計</span><span>NT$${subtotal}</span></div><div class="summary-row"><span>運費</span><span>${ship === 0 ? "免運" : "NT$" + ship}</span></div><div class="summary-row total"><span>總額</span><span class="total-amount">NT$${Math.max(0, subtotal + ship - ecoDisc)}</span></div></div><button class="btn btn-primary" style="width:100%;" onclick="MeguriApp.openCheckoutModal()">前往結帳</button>`;
  },

  openWishlistDrawer() {
    this.closeModals();
    const body = document.getElementById("wishlistDrawerItems");
    const foot = document.getElementById("wishlistDrawerFooter");
    const items = MeguriStore.db.wishlist.map(id => MeguriStore.getProduct(id)).filter(Boolean);
    if (!items.length) { body.innerHTML = `<div class="empty-state" style="padding:3rem 1rem;"><h3>尚無收藏商品</h3></div>`; foot.style.display = "none"; }
    else {
      foot.style.display = "block";
      body.innerHTML = items.map(p => `<div class="drawer-item"><img src="${this.getCardImg(p)}" class="drawer-item-img"><div class="drawer-item-info"><div class="drawer-item-title">${p.title}</div><div class="drawer-item-bottom"><span class="drawer-item-price">NT$${p.price}</span><button class="mini-btn" onclick="MeguriApp.addToCart('${p.id}')">加入購物車</button></div></div></div>`).join("");
      foot.innerHTML = `<button class="btn btn-primary" style="width:100%;" onclick="MeguriStore.db.wishlist.forEach(id=>MeguriStore.addToCart(id,1));MeguriApp.refreshChrome();MeguriApp.openCartDrawer();">全部移至購物車</button>`;
    }
    document.getElementById("backdropOverlay").classList.add("active");
    document.getElementById("wishlistDrawer").classList.add("active");
  },

  openCheckoutModal() {
    this.closeModals();
    const me = MeguriStore.getCurrentUser();
    if (!me) { this.toast("請先登入"); this.navigate("#/member"); return; }
    const def = (me.addresses && me.addresses[0]) || { name: me.name, phone: "0912-345-678", detail: `${me.school} 門口面交` };
    document.getElementById("checkoutContent").innerHTML = `
      <div class="checkout-header"><span class="hanko-stamp">循環結帳</span><h3>填寫收件資訊</h3></div>
      <form onsubmit="MeguriApp.handleCheckoutSubmit(event)">
        <div class="form-row-2"><div class="form-group"><label class="form-label">收件人</label><input name="name" class="form-input" value="${def.name}" required></div><div class="form-group"><label class="form-label">電話</label><input name="phone" class="form-input" value="${def.phone}" required></div></div>
        <div class="form-row-2"><div class="form-group"><label class="form-label">配送方式</label><select name="method" class="form-input"><option value="校園面交">校園面交（免運）</option><option value="7-11 取貨">7-11 取貨</option><option value="宅配">宅配</option></select></div><div class="form-group"><label class="form-label">付款方式</label><select name="payment" class="form-input"><option>超商取貨付款</option><option>模擬信用卡付款</option><option>模擬 LINE Pay</option></select></div></div>
        <div class="form-group"><label class="form-label">地點／地址</label><input name="address" class="form-input" value="${def.detail}" required></div>
        <button type="submit" class="btn btn-primary" style="width:100%;">確認送出訂單</button>
      </form>
    `;
    document.getElementById("backdropOverlay").classList.add("active");
    document.getElementById("checkoutModal").classList.add("active");
  },

  handleCheckoutSubmit(e) {
    e.preventDefault();
    const f = e.target;
    const res = MeguriStore.createOrder({
      items: [...MeguriStore.db.cart],
      recipient: { name: f.name.value, phone: f.phone.value, method: f.method.value, address: f.address.value },
      paymentMethod: f.payment.value,
      notes: "", ecoPackaging: MeguriStore.db.isEcoPackaging
    });
    if (!res.ok) { this.toast(res.error); return; }
    MeguriStore.clearCart(); this.refreshChrome();
    document.getElementById("checkoutContent").innerHTML = `<div class="success-card"><div class="success-stamp">緣結<br>成立</div><h3>訂單已建立：${res.order.id}</h3><p class="muted-sm">總計 NT$ ${res.order.total}</p><button class="btn btn-primary" style="margin-top:1rem;" onclick="MeguriApp.closeModals();MeguriViews.memberTab='orders';MeguriApp.navigate('#/member');">查看訂單</button></div>`;
  },

  closeModals() {
    document.querySelectorAll(".drawer,.modal-center").forEach(el => el.classList.remove("active"));
    document.getElementById("backdropOverlay")?.classList.remove("active");
  },

  toast(msg) {
    let box = document.getElementById("toastContainer");
    if (!box) { box = document.createElement("div"); box.id = "toastContainer"; box.className = "toast-container"; document.body.appendChild(box); }
    const el = document.createElement("div"); el.className = "toast"; el.textContent = msg; box.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  },

  bindGlobalEvents() {
    document.addEventListener("click", e => { if (!e.target.closest(".lang-switcher")) { this.langMenuOpen = false; document.getElementById("langMenu")?.classList.remove("open"); } });
    document.addEventListener("keydown", e => { if (e.key === "Escape") this.closeModals(); });
    document.getElementById("backdropOverlay")?.addEventListener("click", () => this.closeModals());
  }
};

document.addEventListener("DOMContentLoaded", () => MeguriApp.init());
