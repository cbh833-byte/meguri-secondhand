/**
 * 巡日選物 MEGURI - 主應用程式路由、13 大首頁區塊、搜尋篩選、詳情/購物車/換物/議價彈窗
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

    // 同步導航亮燈
    document.querySelectorAll("[data-nav]").forEach(el => {
      const target = el.getAttribute("data-nav");
      const active = (route.view === target) || (route.view === "deptDetail" && target === "departments");
      el.classList.toggle("active", active);
    });

    if (route.view === "home") this.renderHome(viewEl);
    else if (route.view === "catalog") {
      if (route.category && route.category !== this.filters.category) {
        this.filters.category = route.category;
        this.filters.subcategory = route.subcategory || "all";
      }
      this.renderCatalog(viewEl);
    } else if (route.view === "departments") MeguriViews.renderDepartments(viewEl);
    else if (route.view === "deptDetail") MeguriViews.renderDepartmentDetail(viewEl, route.deptId);
    else if (route.view === "campus") MeguriViews.renderCampus(viewEl);
    else if (route.view === "barter") MeguriViews.renderBarter(viewEl);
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
                <span class="brand-sub">${t("brandSub")}</span>
              </div>
            </a>

            <nav class="nav-links" id="desktopNav">
              <a href="#/" class="nav-link" data-nav="home">${t("navHome")}</a>
              <a href="#/catalog/all" class="nav-link" data-nav="catalog">${t("navCatalog")}</a>
              <a href="#/departments" class="nav-link" data-nav="departments">${t("navDepartments")}</a>
              <a href="#/campus" class="nav-link" data-nav="campus">${t("navCampus")}</a>
              <a href="#/barter" class="nav-link" data-nav="barter">${t("navBarter")}</a>
              <a href="#/messages" class="nav-link" data-nav="messages">${t("navMessages")}</a>
              <a href="#/admin" class="nav-link" data-nav="admin">${t("navAdmin")}</a>
            </nav>

            <div class="nav-actions">
              <div class="lang-switcher">
                <button class="lang-btn" onclick="MeguriApp.toggleLangMenu(event)" title="Language">
                  <i data-lucide="globe" style="width:16px;height:16px;"></i>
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

              <button class="icon-btn" onclick="MeguriApp.openWishlistDrawer()" title="${t("wishTitle")}">
                <i data-lucide="heart" style="width:19px;height:19px;"></i>
                ${wishCount > 0 ? `<span class="badge-count">${wishCount}</span>` : ""}
              </button>

              <button class="icon-btn" onclick="MeguriApp.openCartDrawer()" title="${t("cartTitle")}">
                <i data-lucide="shopping-bag" style="width:19px;height:19px;"></i>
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
        <div class="mobile-nav" id="mobileNav">
          <a href="#/" onclick="MeguriApp.closeMobileNav()">${t("navHome")}</a>
          <a href="#/catalog/all" onclick="MeguriApp.closeMobileNav()">${t("navCatalog")}</a>
          <a href="#/departments" onclick="MeguriApp.closeMobileNav()">${t("navDepartments")}</a>
          <a href="#/campus" onclick="MeguriApp.closeMobileNav()">${t("navCampus")}</a>
          <a href="#/barter" onclick="MeguriApp.closeMobileNav()">${t("navBarter")}</a>
          <a href="#/messages" onclick="MeguriApp.closeMobileNav()">${t("navMessages")}</a>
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
            <div><strong>${t("statusBannerTitle")}</strong></div>
            <p>✓ ${t("statusBannerLocal")}</p>
            <p>△ ${t("statusBannerCloud")}</p>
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
              <h4>${t("secCategories")}</h4>
              <ul>${MeguriStore.db.categories.slice(0, 5).map(c => `<li><a href="#/catalog/${c.id}">${MeguriI18n.catName(c)}</a></li>`).join("")}</ul>
            </div>
            <div class="footer-col">
              <h4>${t("navDepartments")}</h4>
              <ul>${MeguriStore.db.categories.slice(5, 10).map(c => `<li><a href="#/catalog/${c.id}">${MeguriI18n.catName(c)}</a></li>`).join("")}</ul>
            </div>
            <div class="footer-col">
              <h4>平台功能</h4>
              <ul>
                <li><a href="#/departments">${t("navDepartments")}</a></li>
                <li><a href="#/campus">${t("navCampus")}</a></li>
                <li><a href="#/barter">${t("navBarter")}</a></li>
                <li><a href="#/member">${t("navMember")}</a></li>
                <li><a href="#/admin">${t("navAdmin")}</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <div>© 2026 巡日選物 MEGURI ・ 日系簡約二手與校園循環市集</div>
            <div>${MeguriStore.db.products.length} 件獨特良品 ・ ${MeguriStore.db.categories.length} 大分類 ・ ${MEGURI_ALL_DEPARTMENTS.length} 個大學科系 ・ 5 種語言</div>
          </div>
        </div>
      `;
    }
    lucide.createIcons();
  },

  toggleLangMenu(e) {
    e.stopPropagation();
    this.langMenuOpen = !this.langMenuOpen;
    const menu = document.getElementById("langMenu");
    if (menu) menu.classList.toggle("open", this.langMenuOpen);
  },

  switchLang(code) {
    this.langMenuOpen = false;
    MeguriI18n.setLang(code);
    this.refreshChrome();
    this.renderCurrentView();
    this.toast(`Language: ${code}`);
  },

  toggleMobileNav() {
    document.getElementById("mobileNav")?.classList.toggle("open");
  },

  closeMobileNav() {
    document.getElementById("mobileNav")?.classList.remove("open");
  },

  // ===================== 首頁（完整 13 大推薦區 + 環保統計） =====================
  renderHome(container) {
    const t = k => MeguriI18n.t(k);
    const active = MeguriStore.db.products.filter(p => p.tradeStatus !== "suspended");
    const eco = MeguriStore.getEcoStats();
    const me = MeguriStore.getCurrentUser();
    const myDept = me ? MEGURI_ALL_DEPARTMENTS.find(d => d.name === me.department) : null;

    const weeklyHot = active.filter(p => p.isHot).slice(0, 8);
    const latest = [...active].sort((a, b) => (b.listedDate || "").localeCompare(a.listedDate || "")).slice(0, 8);
    const designZone = active.filter(p => p.category === "art-design").slice(0, 4);
    const studentZone = active.filter(p => p.category === "student").slice(0, 4);
    const deptRecs = this.getDeptProducts(myDept ? myDept.id : "commercial-design").slice(0, 4);
    const barterZone = active.filter(p => p.allowBarter && p.tradeStatus === "available").slice(0, 4);
    const featured = active.filter(p => p.isFeatured).slice(0, 8);
    const priceDrop = active.filter(p => p.isPriceDrop).slice(0, 4);
    const budget = active.filter(p => p.price <= 300).slice(0, 4);
    const campusHot = active.filter(p => me && p.school === me.school).length >= 4
      ? active.filter(p => p.school === me.school).slice(0, 4)
      : active.slice().sort((a, b) => b.views - a.views).slice(0, 4);
    const topSellers = MeguriStore.db.users.filter(u => u.role === "seller").sort((a, b) => b.followers - a.followers).slice(0, 6);

    const shelf = (title, items, link, badge = "", cols = 4) => `
      <section class="home-shelf">
        <div class="container">
          <div class="shelf-head">
            <div>
              ${badge ? `<span class="shelf-badge">${badge}</span>` : ""}
              <h2>${title}</h2>
            </div>
            <a href="${link}" class="shelf-more">${t("viewAll")} →</a>
          </div>
          <div class="product-grid ${cols === 4 ? "product-grid-4" : ""}">
            ${items.map(p => this.renderProductCard(p, badge === "SWAP")).join("")}
          </div>
        </div>
      </section>
    `;

    container.innerHTML = `
      <!-- 1. 大型主視覺 Banner -->
      <section class="hero-section">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-content">
              <div class="hero-eyebrow">
                <span class="hanko-stamp">めぐり</span>
                <span>${t("heroEyebrow")}</span>
              </div>
              <h1 class="hero-title">${t("heroTitle1")}<br><span>${t("heroTitle2")}</span></h1>
              <p class="hero-desc">${t("heroDesc")}</p>
              <form class="hero-search-bar" onsubmit="event.preventDefault(); MeguriApp.filters.keyword=this.kw.value; MeguriApp.navigate('#/catalog/all');">
                <i data-lucide="search" style="width:18px;height:18px;color:#8E857C;"></i>
                <input name="kw" placeholder="${t("searchPlaceholder")}">
                <button class="btn btn-primary btn-sm" type="submit">搜尋</button>
              </form>
              <div class="hero-actions">
                <a href="#/catalog/all" class="btn btn-primary"><i data-lucide="sparkles" style="width:16px;height:16px;"></i> ${t("heroCtaPrimary")}</a>
                <a href="#/departments" class="btn btn-outline">${t("heroCtaSecondary")}</a>
              </div>
              <div class="hero-stats">
                <div class="stat-item"><span class="stat-num">${active.length}+</span><span class="stat-label">架上獨特良品</span></div>
                <div class="stat-item"><span class="stat-num">${MeguriStore.db.categories.length} / ${MEGURI_ALL_DEPARTMENTS.length}</span><span class="stat-label">分類 / 大學科系</span></div>
                <div class="stat-item"><span class="stat-num">${eco.carbonKg.toLocaleString()} kg</span><span class="stat-label">累計減碳貢獻</span></div>
              </div>
            </div>
            <div class="hero-visual">
              <div class="hero-collage">
                <img src="${window.generateMeguriImage(active[8] || active[0], 0)}" alt="精選設計良品" class="collage-main">
                <div class="collage-side">
                  <img src="${window.generateMeguriImage(active[32] || active[1], 0)}" alt="日系生活選物">
                  <img src="${window.generateMeguriImage(active[40] || active[2], 0)}" alt="復古相機選品">
                </div>
                <div class="hero-tag-card">
                  <div class="hero-tag-icon"><i data-lucide="leaf" style="width:20px;height:20px;"></i></div>
                  <div class="hero-tag-info">
                    <h4>本月再利用 ${eco.reusedItems.toLocaleString()} 件</h4>
                    <p>支援一般購買・換物補差價・校園面交</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 2. 商品分類圖示總覽 -->
      <section class="home-shelf home-shelf-soft">
        <div class="container">
          <div class="shelf-head">
            <div>
              <span class="shelf-badge">CATEGORIES</span>
              <h2>${t("secCategories")}</h2>
              <p class="muted-sm">${t("secCategoriesSub")}</p>
            </div>
            <a href="#/catalog/all" class="shelf-more">${t("viewAll")} →</a>
          </div>
          <div class="cat-icon-grid">
            ${MeguriStore.db.categories.map(c => {
              const cnt = active.filter(p => p.category === c.id).length;
              return `
                <button class="cat-icon-card" onclick="MeguriApp.filters.category='${c.id}'; MeguriApp.filters.subcategory='all'; MeguriApp.navigate('#/catalog/${c.id}');">
                  <div class="cat-icon-circle" style="background:${c.accent}18;color:${c.accent};">
                    <i data-lucide="${c.icon}" style="width:22px;height:22px;"></i>
                  </div>
                  <strong>${MeguriI18n.catName(c)}</strong>
                  <span>${cnt} 件</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      </section>

      <!-- 十三、二手環保與循環數據 -->
      <section class="eco-dashboard-strip">
        <div class="container">
          <div class="eco-strip-head">
            <span class="eco-stamp"><i data-lucide="leaf" style="width:12px;height:12px;"></i> MOTTAINAI IMPACT</span>
            <h3>${t("secEcoStats")}</h3>
          </div>
          <div class="eco-kpi-grid">
            <div class="eco-kpi"><strong>${eco.monthlyTrades.toLocaleString()}</strong><span>${t("ecoTrades")} (${t("ecoUnitItem")})</span></div>
            <div class="eco-kpi"><strong>${eco.monthlyBarters.toLocaleString()}</strong><span>${t("ecoBarters")} (${t("ecoUnitItem")})</span></div>
            <div class="eco-kpi"><strong>${eco.reusedItems.toLocaleString()}</strong><span>${t("ecoReused")} (${t("ecoUnitItem")})</span></div>
            <div class="eco-kpi"><strong>${eco.wasteReduced.toLocaleString()}</strong><span>${t("ecoWaste")} (${t("ecoUnitItem")})</span></div>
          </div>
        </div>
      </section>

      <!-- 3. 本週熱門商品 -->
      ${shelf(t("secWeeklyHot"), weeklyHot, "#/catalog/all", "HOT", 4)}
      <!-- 4. 最新上架 -->
      ${shelf(t("secLatest"), latest, "#/catalog/all", "NEW", 4)}
      <!-- 5. 設計系專區 -->
      ${shelf(t("secDesignZone"), designZone, "#/catalog/art-design", "DESIGN", 4)}
      <!-- 6. 學生用品專區 -->
      ${shelf(t("secStudentZone"), studentZone, "#/catalog/student", "STUDENT", 4)}
      <!-- 7. 科系推薦專區 -->
      ${shelf(`${t("secDeptRec")}（${myDept ? MeguriI18n.deptName(myDept.name) : "商業設計系"}）`, deptRecs, `#/dept/${myDept ? myDept.id : "commercial-design"}`, "FOR YOU", 4)}
      <!-- 8. 以物換物專區 -->
      ${shelf(t("secBarterZone"), barterZone, "#/barter", "SWAP", 4)}
      <!-- 9. 精選商品 -->
      ${shelf(t("secFeatured"), featured, "#/catalog/all", "CURATED", 4)}
      <!-- 10. 降價商品 -->
      ${shelf(t("secPriceDrop"), priceDrop, "#/catalog/all", "SALE", 4)}
      <!-- 11. 平價好物 -->
      ${shelf(t("secBudget"), budget, "#/catalog/all", "BUDGET", 4)}

      <!-- 12. 精選賣家 -->
      <section class="home-shelf home-shelf-soft">
        <div class="container">
          <div class="shelf-head">
            <div><span class="shelf-badge">SELLERS</span><h2>${t("secSellers")}</h2></div>
            <a href="#/campus" class="shelf-more">${t("viewAll")} →</a>
          </div>
          <div class="sellers-grid">
            ${topSellers.map(s => this.renderSellerMiniCard(s)).join("")}
          </div>
        </div>
      </section>

      <!-- 13. 校園熱門商品 -->
      ${shelf(t("secCampusHot"), campusHot, "#/campus", "CAMPUS", 4)}
    `;
  },

  // ===================== 商品總覽與完整篩選頁 =====================
  renderCatalog(container) {
    const t = k => MeguriI18n.t(k);
    const f = this.filters;
    const catObj = f.category !== "all" ? MeguriStore.getCategory(f.category) : null;
    const items = this.getFilteredProducts();

    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="page-head" style="text-align:left;">
            <span class="section-eyebrow">${catObj ? MeguriI18n.catName(catObj) : "ALL GOODS"}</span>
            <h1>${catObj ? MeguriI18n.catName(catObj) : t("navCatalog")}</h1>
            ${catObj?.safetyNotice ? `<div class="beauty-alert">⚠ ${t("beautyBlockRule")} 所有美妝與個人用品均已標示是否全新、是否拆封與保存期限。</div>` : ""}
          </div>

          <div class="filter-toolbar">
            <div class="filter-search-row">
              <div class="search-input-box">
                <i data-lucide="search" class="search-icon" style="width:18px;height:18px;"></i>
                <input id="catKeyword" class="search-input" value="${f.keyword}" placeholder="${t("searchPlaceholder")}">
              </div>
              <select class="sort-select" onchange="MeguriApp.filters.sort=this.value; MeguriApp.renderCurrentView();">
                <option value="default" ${f.sort === "default" ? "selected" : ""}>${t("sortDefault")}</option>
                <option value="newest" ${f.sort === "newest" ? "selected" : ""}>${t("sortNewest")}</option>
                <option value="price-asc" ${f.sort === "price-asc" ? "selected" : ""}>${t("sortPriceAsc")}</option>
                <option value="price-desc" ${f.sort === "price-desc" ? "selected" : ""}>${t("sortPriceDesc")}</option>
                <option value="discount" ${f.sort === "discount" ? "selected" : ""}>${t("sortDiscount")}</option>
              </select>
            </div>

            <!-- 主分類藥丸 -->
            <div class="category-pills">
              <button class="cat-pill ${f.category === "all" ? "active" : ""}" onclick="MeguriApp.filters.category='all'; MeguriApp.filters.subcategory='all'; MeguriApp.navigate('#/catalog/all');">${t("all")}</button>
              ${MeguriStore.db.categories.map(c => `
                <button class="cat-pill ${f.category === c.id ? "active" : ""}" onclick="MeguriApp.filters.category='${c.id}'; MeguriApp.filters.subcategory='all'; MeguriApp.navigate('#/catalog/${c.id}');">
                  <i data-lucide="${c.icon}" style="width:14px;height:14px;"></i>
                  <span>${MeguriI18n.catName(c)}</span>
                </button>
              `).join("")}
            </div>

            <!-- 子分類列 -->
            ${catObj ? `
              <div class="subcat-pills">
                <button class="mini-chip ${f.subcategory === "all" ? "active" : ""}" onclick="MeguriApp.filters.subcategory='all'; MeguriApp.renderCurrentView();">${t("all")}</button>
                ${catObj.subcategories.map(s => `
                  <button class="mini-chip ${f.subcategory === s.id ? "active" : ""}" onclick="MeguriApp.filters.subcategory='${s.id}'; MeguriApp.renderCurrentView();">${MeguriI18n.subName(s.name)}</button>
                `).join("")}
              </div>
            ` : ""}

            <!-- 進階多維度篩選列 -->
            <div class="advanced-filter-row">
              <select class="mini-select" onchange="MeguriApp.filters.department=this.value; MeguriApp.renderCurrentView();">
                <option value="all">${t("filterDept")}：${t("all")}</option>
                ${MEGURI_ALL_DEPARTMENTS.map(d => `<option value="${d.id}" ${f.department === d.id ? "selected" : ""}>${MeguriI18n.deptName(d.name)}</option>`).join("")}
              </select>
              <select class="mini-select" onchange="MeguriApp.filters.condition=this.value; MeguriApp.renderCurrentView();">
                <option value="all">${t("filterCondition")}：${t("all")}</option>
                ${MEGURI_CONDITIONS.map(c => `<option value="${c.label}" ${f.condition === c.label ? "selected" : ""}>${MeguriI18n.condName(c.label)}</option>`).join("")}
              </select>
              <select class="mini-select" onchange="MeguriApp.filters.location=this.value; MeguriApp.renderCurrentView();">
                <option value="all">${t("filterLocation")}：${t("all")}</option>
                ${MEGURI_LOCATIONS.map(l => `<option value="${l}" ${f.location === l ? "selected" : ""}>${MeguriI18n.text(l)}</option>`).join("")}
              </select>
              <select class="mini-select" onchange="MeguriApp.filters.days=this.value; MeguriApp.renderCurrentView();">
                <option value="all" ${f.days === "all" ? "selected" : ""}>${t("dateAll")}</option>
                <option value="7" ${f.days === "7" ? "selected" : ""}>${t("date7")}</option>
                <option value="30" ${f.days === "30" ? "selected" : ""}>${t("date30")}</option>
                <option value="90" ${f.days === "90" ? "selected" : ""}>${t("date90")}</option>
              </select>
              <select class="mini-select" onchange="MeguriApp.filters.status=this.value; MeguriApp.renderCurrentView();">
                <option value="all">${t("filterStatus")}：${t("all")}</option>
                ${MEGURI_TRADE_STATUS.filter(s => s.id !== "suspended").map(s => `<option value="${s.id}" ${f.status === s.id ? "selected" : ""}>${MeguriI18n.tradeLabel(s.id)}</option>`).join("")}
              </select>
              <input class="mini-input" type="number" placeholder="${t("filterPriceMin")}" value="${f.priceMin}" onchange="MeguriApp.filters.priceMin=this.value; MeguriApp.renderCurrentView();">
              <input class="mini-input" type="number" placeholder="${t("filterPriceMax")}" value="${f.priceMax}" onchange="MeguriApp.filters.priceMax=this.value; MeguriApp.renderCurrentView();">
              <label class="checkbox-pill">
                <input type="checkbox" ${f.barterOnly ? "checked" : ""} onchange="MeguriApp.filters.barterOnly=this.checked; MeguriApp.renderCurrentView();">
                <span>${t("filterBarterOnly")}</span>
              </label>
              <button class="btn btn-outline btn-sm" onclick="MeguriApp.resetFilters()">${t("filterReset")}</button>
            </div>
            <div class="muted-sm" style="margin-top:.6rem;">共找到 <strong>${items.length}</strong> 件符合條件的商品</div>
          </div>

          <div class="product-grid product-grid-4">
            ${items.map(p => this.renderProductCard(p)).join("") || `<div class="empty-state"><h3>${t("noResults")}</h3></div>`}
          </div>
        </div>
      </section>
    `;

    const kw = document.getElementById("catKeyword");
    if (kw) {
      kw.addEventListener("input", e => {
        this.filters.keyword = e.target.value;
        this.renderCatalog(container);
        const r = document.getElementById("catKeyword");
        if (r) { r.focus(); r.setSelectionRange(this.filters.keyword.length, this.filters.keyword.length); }
      });
    }
    lucide.createIcons();
  },

  resetFilters() {
    this.filters = { keyword: "", category: "all", subcategory: "all", department: "all", priceMin: "", priceMax: "", condition: "all", location: "all", days: "all", status: "all", barterOnly: false, sort: "default" };
    this.navigate("#/catalog/all");
  },

  getDeptProducts(deptId) {
    const dept = MEGURI_ALL_DEPARTMENTS.find(d => d.id === deptId);
    if (!dept) return [];
    const active = MeguriStore.db.products.filter(p => p.tradeStatus !== "suspended");
    const direct = active.filter(p => (p.departments || []).includes(deptId));
    const related = active.filter(p => !direct.includes(p) && (dept.cats.includes(p.category) || dept.keywords.some(k => p.title.includes(k) || p.description.includes(k))));
    return [...direct, ...related];
  },

  getFilteredProducts() {
    const f = this.filters;
    const now = new Date("2026-12-30").getTime();
    let list = MeguriStore.db.products.filter(p => p.tradeStatus !== "suspended");
    if (f.category !== "all") list = list.filter(p => p.category === f.category);
    if (f.subcategory !== "all") list = list.filter(p => p.subcategory === f.subcategory);
    if (f.department !== "all") list = list.filter(p => this.getDeptProducts(f.department).some(x => x.id === p.id));
    if (f.condition !== "all") list = list.filter(p => p.condition === f.condition);
    if (f.location !== "all") list = list.filter(p => p.location === f.location);
    if (f.status !== "all") list = list.filter(p => p.tradeStatus === f.status);
    if (f.barterOnly) list = list.filter(p => p.allowBarter);
    if (f.priceMin !== "") list = list.filter(p => p.price >= Number(f.priceMin));
    if (f.priceMax !== "") list = list.filter(p => p.price <= Number(f.priceMax));
    if (f.days !== "all") {
      const limit = Number(f.days) * 86400000;
      list = list.filter(p => now - new Date(p.listedDate).getTime() <= limit);
    }
    if (f.keyword.trim()) {
      const q = f.keyword.toLowerCase().trim();
      list = list.filter(p => {
        const s = MeguriStore.getUser(p.sellerId);
        return [p.title, p.titleEn, p.titleJa, p.titleKo, p.categoryName, p.subcategoryName, p.description, p.school, p.location, s?.name || ""].some(x => (x || "").toLowerCase().includes(q));
      });
    }
    if (f.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (f.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (f.sort === "newest") list.sort((a, b) => (b.listedDate || "").localeCompare(a.listedDate || ""));
    else if (f.sort === "discount") list.sort((a, b) => (1 - b.price / b.originalPrice) - (1 - a.price / a.originalPrice));
    return list;
  },

  // ===================== 商品卡片與賣家小卡 =====================
  renderProductCard(p, highlightBarter = false) {
    const t = k => MeguriI18n.t(k);
    const isFav = MeguriStore.db.wishlist.includes(p.id);
    const seller = MeguriStore.getUser(p.sellerId);
    const discount = Math.max(0, Math.round((1 - p.price / p.originalPrice) * 100));
    const imgSrc = (p.images && p.images[0]) ? p.images[0] : window.generateMeguriImage(p, 0);

    return `
      <article class="product-card" onclick="MeguriApp.openProductModal('${p.id}')">
        <div class="card-img-wrap">
          <img src="${imgSrc}" alt="${MeguriI18n.productTitle(p)}" class="card-img" loading="lazy">
          <div class="card-badges">
            <span class="badge-condition">${MeguriI18n.condName(p.condition)}</span>
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              ${p.allowBarter ? `<span class="badge-barter">${t("barterBadge")}</span>` : ""}
              ${p.allowOffer ? `<span class="badge-offer">${t("offerBadge")}</span>` : ""}
              ${p.tradeStatus !== "available" ? `<span class="badge-sold">${MeguriI18n.tradeLabel(p.tradeStatus)}</span>` : ""}
            </div>
          </div>
          <button class="card-fav-btn ${isFav ? "is-fav" : ""}" onclick="event.stopPropagation(); MeguriApp.toggleWish('${p.id}')">
            <i data-lucide="heart" style="width:16px;height:16px;" ${isFav ? 'fill="#B85D43"' : ""}></i>
          </button>
        </div>
        <div class="card-body">
          <div class="card-category-row">
            <span class="card-cat">${MeguriI18n.catName(p.category)}</span>
            <span class="card-eco-tag">${MeguriI18n.text(p.location.slice(0, 3))}</span>
          </div>
          <h3 class="card-title">${MeguriI18n.productTitle(p)}</h3>
          <div class="card-seller-line">
            <span class="truncate">${seller ? seller.name : "賣家"} ・ ${MeguriI18n.text(p.school.replace("國立", ""))}</span>
          </div>
          <div class="card-price-row">
            <div class="price-current"><span class="price-currency">NT$</span>${Number(p.price).toLocaleString()}</div>
            <div class="price-original">$${Number(p.originalPrice).toLocaleString()}</div>
            ${discount > 0 ? `<div class="price-save">-${discount}%</div>` : ""}
          </div>
          <div class="card-meta-line">
            <span>${t("stockLabel")} ${p.stock}</span>
            <span>${p.listedDate}</span>
          </div>
          <div class="card-actions-row">
            ${highlightBarter && p.allowBarter
              ? `<button class="btn-card-cart" onclick="event.stopPropagation(); MeguriApp.openBarterModal('${p.id}')"><i data-lucide="repeat" style="width:14px;height:14px;"></i> ${t("proposeBarter")}</button>`
              : `<button class="btn-card-cart" onclick="event.stopPropagation(); MeguriApp.addToCart('${p.id}')"><i data-lucide="shopping-bag" style="width:14px;height:14px;"></i> ${t("addToCart")}</button>`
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
          <strong>${s.name}</strong>
          <span class="muted-xs truncate">${s.school}・${s.department}</span>
          <span class="muted-xs">★ ${s.rating} (${s.reviewCount}) ・ ${s.followers} 追蹤</span>
        </div>
        <button class="mini-btn ${isFollowed ? "active" : ""}" onclick="event.stopPropagation(); MeguriStore.toggleFollow('${s.id}'); MeguriApp.renderCurrentView();">
          ${isFollowed ? MeguriI18n.t("following") : "+ 追蹤"}
        </button>
      </div>
    `;
  },

  // ===================== 商品詳情彈窗 =====================
  openProductModal(productId) {
    const t = k => MeguriI18n.t(k);
    const p = MeguriStore.getProduct(productId);
    if (!p) return;
    p.views = (p.views || 0) + 1;
    this.activeDetailId = productId;
    this.activeDetailImgIdx = 0;

    const seller = MeguriStore.getUser(p.sellerId);
    const isFav = MeguriStore.db.wishlist.includes(p.id);
    const isFollowed = seller ? MeguriStore.db.following.includes(seller.id) : false;
    const reviews = MeguriStore.db.reviews.filter(r => r.productId === p.id || r.sellerId === p.sellerId).slice(0, 3);
    const images = (p.images && p.images.length) ? p.images : [window.generateMeguriImage(p, 0)];

    const modal = document.getElementById("productDetailModal");
    const content = document.getElementById("productDetailContent");
    content.innerHTML = `
      <div class="modal-detail-grid">
        <div class="modal-gallery">
          <img src="${images[0]}" id="detailMainImg" class="modal-main-img" alt="${p.title}">
          <div class="modal-thumbs">
            ${images.map((src, i) => `
              <button class="modal-thumb-btn ${i === 0 ? "active" : ""}" onclick="MeguriApp.switchDetailImg(${i})">
                <img src="${src}" alt="angle ${i + 1}">
              </button>
            `).join("")}
          </div>
          ${seller ? `
            <div class="detail-seller-box" onclick="MeguriApp.closeModals(); MeguriApp.navigate('#/seller/${seller.id}')">
              <div class="avatar-sm" style="background:${seller.avatarBg};">${seller.avatarChar}</div>
              <div style="flex:1;">
                <strong>${seller.name}</strong> <span class="muted-xs">★ ${seller.rating} (${seller.reviewCount})</span>
                <div class="muted-xs">${seller.school} ・ ${seller.department}</div>
              </div>
              <button class="mini-btn" onclick="event.stopPropagation(); MeguriStore.toggleFollow('${seller.id}'); MeguriApp.openProductModal('${p.id}');">${isFollowed ? t("following") : t("followSeller")}</button>
            </div>
          ` : ""}
        </div>

        <div class="modal-info-panel">
          <div class="detail-badge-row" style="flex-wrap:wrap;">
            <span class="hanko-stamp">${MeguriI18n.condName(p.condition)}</span>
            <span class="status-pill">${MeguriI18n.tradeLabel(p.tradeStatus)}</span>
            ${p.allowBarter ? `<span class="eco-stamp">${t("barterBadge")}</span>` : ""}
            <span class="eco-stamp">減碳 ${p.carbonSavedKg} kg</span>
          </div>
          <h2 class="detail-title">${MeguriI18n.productTitle(p)}</h2>
          <p class="muted-sm" style="margin-bottom:.9rem;">${MeguriI18n.catName(p.category)} / ${MeguriI18n.subName(p.subcategoryName)}</p>

          <div class="detail-price-box">
            <div class="detail-current-price">NT$ ${Number(p.price).toLocaleString()}</div>
            <div class="price-original">NT$ ${Number(p.originalPrice).toLocaleString()}</div>
            <span class="muted-xs" style="margin-left:auto;">${t("stockLabel")}: ${p.stock}</span>
          </div>

          ${p.beautyMeta ? `
            <div class="beauty-alert" style="margin-bottom:1rem;">
              <strong>${t("beautyComplianceTitle")}</strong>：
              ${p.beautyMeta.isBrandNew ? t("beautyBrandNew") : t("beautyUsed")} ・
              ${p.beautyMeta.isOpened ? t("beautyOpened") : t("beautyUnopened")} ・
              ${t("beautyExpiry")}：${p.beautyMeta.expiryDate}
            </div>
          ` : ""}

          <p class="detail-desc-text">${MeguriI18n.productDesc(p)}</p>
          <div class="detail-specs-table" style="margin-top:.85rem;">
            <div class="spec-row"><span class="spec-key">${t("conditionLabel")}</span><span class="spec-val">${MeguriI18n.condName(p.condition)} — ${MeguriI18n.text(p.conditionNote)}</span></div>
            <div class="spec-row"><span class="spec-key">${t("schoolLabel")}</span><span class="spec-val">${MeguriI18n.text(p.school)} ${p.campusMeetup ? "（支援校園面交）" : ""}</span></div>
            <div class="spec-row"><span class="spec-key">${t("locationLabel")}</span><span class="spec-val">${MeguriI18n.text(p.location)}</span></div>
            <div class="spec-row"><span class="spec-key">${t("listedLabel")}</span><span class="spec-val">${p.listedDate}</span></div>
          </div>

          <div class="detail-actions-stack">
            <div style="display:flex;gap:.6rem;flex-wrap:wrap;">
              <button class="btn btn-primary" style="flex:1;" onclick="MeguriApp.addToCart('${p.id}'); MeguriApp.closeModals(); MeguriApp.openCartDrawer();">
                <i data-lucide="shopping-bag" style="width:16px;height:16px;"></i> ${t("addToCart")}
              </button>
              <button class="btn btn-dark" style="flex:1;" onclick="MeguriApp.buyNow('${p.id}')">${t("buyNow")}</button>
            </div>
            <div style="display:flex;gap:.5rem;flex-wrap:wrap;">
              ${p.allowBarter ? `<button class="btn btn-outline btn-sm" onclick="MeguriApp.openBarterModal('${p.id}')"><i data-lucide="repeat" style="width:14px;height:14px;"></i> ${t("proposeBarter")}</button>` : ""}
              ${p.allowOffer ? `<button class="btn btn-outline btn-sm" onclick="MeguriApp.openOfferModal('${p.id}')"><i data-lucide="badge-dollar-sign" style="width:14px;height:14px;"></i> ${t("makeOffer")}</button>` : ""}
              ${seller ? `<button class="btn btn-outline btn-sm" onclick="MeguriApp.startChat('${seller.id}','${p.id}')"><i data-lucide="message-circle" style="width:14px;height:14px;"></i> ${t("messageSeller")}</button>` : ""}
              <button class="btn btn-outline btn-sm" onclick="MeguriApp.toggleWish('${p.id}'); MeguriApp.openProductModal('${p.id}');">${isFav ? t("favorited") : t("favorite")}</button>
              <button class="btn btn-outline btn-sm" style="color:#B85D43;" onclick="const rs=prompt('請填寫檢舉原因：','商品資訊不清'); if(rs){MeguriStore.addReport({productId:'${p.id}',reason:rs}); MeguriApp.toast('已送出檢舉，管理員將審核');}">${t("reportItem")}</button>
            </div>
          </div>

          ${reviews.length ? `
            <div class="detail-reviews-mini">
              <strong class="muted-sm">賣家相關評價 (${reviews.length})</strong>
              ${reviews.map(r => `<div class="review-mini-row"><span>${r.buyerName} ${"★".repeat(r.rating)}</span><p>${r.comment}</p></div>`).join("")}
            </div>
          ` : ""}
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
    const main = document.getElementById("detailMainImg");
    if (main && p.images[idx]) main.src = p.images[idx];
    document.querySelectorAll(".modal-thumb-btn").forEach((b, i) => b.classList.toggle("active", i === idx));
  },

  // ===================== 換物 / 議價 彈窗 =====================
  openBarterModal(productId) {
    const p = MeguriStore.getProduct(productId);
    if (!p) return;
    this.closeModals();
    const myItems = MeguriStore.db.products.filter(x => x.sellerId === MeguriStore.db.currentUserId && x.id !== p.id);
    const modal = document.getElementById("checkoutModal");
    document.getElementById("checkoutContent").innerHTML = `
      <div class="checkout-header">
        <span class="hanko-stamp">以物換物邀請</span>
        <h3>交換目標：${MeguriI18n.productTitle(p)}</h3>
        <p class="muted-sm">目標標價 NT$ ${p.price.toLocaleString()}</p>
      </div>
      <form onsubmit="event.preventDefault(); const r=MeguriStore.createBarter({targetProductId:'${p.id}',offeredTitle:this.offeredTitle.value,offeredValue:this.offeredValue.value,swapType:this.swapType.value,cashDiff:this.cashDiff.value,terms:this.terms.value}); if(r.ok){MeguriApp.closeModals(); MeguriApp.toast('已發送交換邀請！可在會員中心查看進度'); MeguriApp.navigate('#/barter');}else{MeguriApp.toast(r.error);}">
        <div class="form-group">
          <label class="form-label">交換方式</label>
          <select name="swapType" class="form-input">
            <option value="direct">直接交換（1 換 1）</option>
            <option value="cash_diff">交換並補差價</option>
            <option value="custom">自訂交換條件</option>
          </select>
        </div>
        ${myItems.length ? `<div class="form-group"><label class="form-label">快速帶入我的上架商品</label><select class="form-input" onchange="if(this.value){const o=JSON.parse(this.value); this.form.offeredTitle.value=o.t; this.form.offeredValue.value=o.p; this.form.cashDiff.value=${p.price}-o.p;}"><option value="">-- 手動填寫或選擇 --</option>${myItems.map(m => `<option value='${JSON.stringify({ t: m.title, p: m.price })}'>${m.title} (NT$${m.price})</option>`).join("")}</select></div>` : ""}
        <div class="form-row-2">
          <div class="form-group"><label class="form-label">我方提供物品 *</label><input name="offeredTitle" class="form-input" required placeholder="例：藍牙耳機（保存良好）"></div>
          <div class="form-group"><label class="form-label">我方物品估值 (NT$) *</label><input name="offeredValue" type="number" class="form-input" required value="300"></div>
        </div>
        <div class="form-group"><label class="form-label">補差價金額 (NT$，正數代表我方補錢)</label><input name="cashDiff" type="number" class="form-input" value="${Math.max(0, p.price - 300)}"></div>
        <div class="form-group"><label class="form-label">交換條件與面交備註</label><input name="terms" class="form-input" value="可約校門口面交，雙方現場確認成色。"></div>
        <div style="display:flex;gap:.75rem;">
          <button type="button" class="btn btn-outline" style="flex:1;" onclick="MeguriApp.closeModals()">取消</button>
          <button type="submit" class="btn btn-primary" style="flex:2;">送出交換邀請</button>
        </div>
      </form>
    `;
    document.getElementById("backdropOverlay").classList.add("active");
    modal.classList.add("active");
  },

  openOfferModal(productId) {
    const p = MeguriStore.getProduct(productId);
    if (!p) return;
    this.closeModals();
    const modal = document.getElementById("checkoutModal");
    document.getElementById("checkoutContent").innerHTML = `
      <div class="checkout-header">
        <span class="hanko-stamp">商品議價</span>
        <h3>${MeguriI18n.productTitle(p)}</h3>
        <p class="muted-sm">目前售價 NT$ ${p.price.toLocaleString()}</p>
      </div>
      <form onsubmit="event.preventDefault(); const r=MeguriStore.createOffer({productId:'${p.id}',offerPrice:this.price.value,note:this.note.value}); if(r.ok){MeguriApp.closeModals(); MeguriApp.toast('已送出議價出價！可在會員中心「議價紀錄」追蹤');}else{MeguriApp.toast(r.error);}">
        <div class="form-group"><label class="form-label">出價金額 (NT$) *</label><input name="price" type="number" min="1" class="form-input" value="${Math.round(p.price * 0.9)}" required></div>
        <div class="form-group"><label class="form-label">留言給賣家</label><input name="note" class="form-input" placeholder="例：可配合您的時間面交，誠收！"></div>
        <button type="submit" class="btn btn-primary" style="width:100%;">送出議價邀請</button>
      </form>
    `;
    document.getElementById("backdropOverlay").classList.add("active");
    modal.classList.add("active");
  },

  // ===================== 購物車 / 收藏 / 結帳 =====================
  addToCart(id) {
    const r = MeguriStore.addToCart(id, 1);
    if (!r.ok) { this.toast(r.error); return; }
    this.refreshChrome();
    this.renderCartDrawer();
    this.toast("已加入購物車");
  },

  buyNow(id) {
    const r = MeguriStore.addToCart(id, 1);
    if (!r.ok) { this.toast(r.error); return; }
    this.closeModals();
    this.refreshChrome();
    this.openCheckoutModal();
  },

  toggleWish(id) {
    const added = MeguriStore.toggleWishlist(id);
    this.refreshChrome();
    this.renderCurrentView();
    this.toast(added ? "已加入收藏" : "已取消收藏");
  },

  startChat(sellerId, productId = null) {
    if (!MeguriStore.getCurrentUser()) {
      this.toast("請先登入後再發送私訊");
      this.navigate("#/member");
      return;
    }
    const th = MeguriStore.ensureThread(sellerId, productId);
    if (th) MeguriViews.activeThreadId = th.id;
    this.closeModals();
    this.navigate("#/messages");
  },

  openCartDrawer() {
    this.closeModals();
    this.renderCartDrawer();
    document.getElementById("backdropOverlay").classList.add("active");
    document.getElementById("cartDrawer").classList.add("active");
  },

  renderCartDrawer() {
    const t = k => MeguriI18n.t(k);
    const body = document.getElementById("cartDrawerItems");
    const foot = document.getElementById("cartDrawerFooter");
    const cart = MeguriStore.db.cart;
    if (!cart.length) {
      body.innerHTML = `<div class="empty-state" style="padding:3rem 1rem;"><h3>${t("cartEmpty")}</h3><button class="btn btn-primary btn-sm" onclick="MeguriApp.closeModals(); MeguriApp.navigate('#/catalog/all');">${t("heroCtaPrimary")}</button></div>`;
      foot.style.display = "none";
      return;
    }
    foot.style.display = "block";
    let subtotal = 0;
    body.innerHTML = cart.map(it => {
      const p = MeguriStore.getProduct(it.id);
      if (!p) return "";
      const unit = it.customPrice !== null && it.customPrice !== undefined ? it.customPrice : p.price;
      subtotal += unit * it.qty;
      return `
        <div class="drawer-item">
          <img src="${p.images[0]}" class="drawer-item-img" alt="${p.title}">
          <div class="drawer-item-info">
            <div class="drawer-item-title">${MeguriI18n.productTitle(p)}</div>
            <div class="drawer-item-cond">${MeguriI18n.condName(p.condition)}</div>
            <div class="drawer-item-bottom">
              <span class="drawer-item-price">NT$ ${unit}</span>
              <div class="qty-control">
                <button class="qty-btn" onclick="MeguriStore.updateCartQty('${p.id}',-1); MeguriApp.refreshChrome(); MeguriApp.renderCartDrawer();">-</button>
                <span class="qty-num">${it.qty}</span>
                <button class="qty-btn" onclick="MeguriStore.updateCartQty('${p.id}',1); MeguriApp.refreshChrome(); MeguriApp.renderCartDrawer();">+</button>
              </div>
              <button class="item-remove-btn" onclick="MeguriStore.removeFromCart('${p.id}'); MeguriApp.refreshChrome(); MeguriApp.renderCartDrawer();">${t("delete")}</button>
            </div>
          </div>
        </div>
      `;
    }).join("");
    const ecoDisc = MeguriStore.db.isEcoPackaging ? 20 : 0;
    const ship = subtotal >= 1500 ? 0 : 60;
    const total = Math.max(0, subtotal + ship - ecoDisc);
    foot.innerHTML = `
      <div class="eco-packaging-opt">
        <input type="checkbox" class="eco-checkbox" ${MeguriStore.db.isEcoPackaging ? "checked" : ""} onchange="MeguriStore.db.isEcoPackaging=this.checked; MeguriStore.save(); MeguriApp.renderCartDrawer();">
        <div class="eco-opt-text"><h5>${t("ecoPackTitle")}</h5><p>${t("ecoPackDesc")}</p></div>
      </div>
      <div class="cart-summary-table">
        <div class="summary-row"><span>${t("subtotal")}</span><span>NT$ ${subtotal.toLocaleString()}</span></div>
        ${ecoDisc ? `<div class="summary-row discount"><span>環保包材折抵</span><span>- NT$ 20</span></div>` : ""}
        <div class="summary-row"><span>${t("shipping")}</span><span>${ship === 0 ? t("freeShipping") : "NT$ " + ship}</span></div>
        <div class="summary-row total"><span>${t("totalAmount")}</span><span class="total-amount">NT$ ${total.toLocaleString()}</span></div>
      </div>
      <button class="btn btn-primary" style="width:100%;" onclick="MeguriApp.openCheckoutModal()">${t("checkout")}</button>
    `;
  },

  openWishlistDrawer() {
    this.closeModals();
    const t = k => MeguriI18n.t(k);
    const body = document.getElementById("wishlistDrawerItems");
    const foot = document.getElementById("wishlistDrawerFooter");
    const items = MeguriStore.db.wishlist.map(id => MeguriStore.getProduct(id)).filter(Boolean);
    if (!items.length) {
      body.innerHTML = `<div class="empty-state" style="padding:3rem 1rem;"><h3>${t("wishEmpty")}</h3></div>`;
      foot.style.display = "none";
    } else {
      foot.style.display = "block";
      body.innerHTML = items.map(p => `
        <div class="drawer-item">
          <img src="${p.images[0]}" class="drawer-item-img">
          <div class="drawer-item-info">
            <div class="drawer-item-title">${MeguriI18n.productTitle(p)}</div>
            <div class="drawer-item-bottom">
              <span class="drawer-item-price">NT$ ${p.price}</span>
              <button class="mini-btn" onclick="MeguriApp.addToCart('${p.id}')">${t("addToCart")}</button>
              <button class="item-remove-btn" onclick="MeguriStore.toggleWishlist('${p.id}'); MeguriApp.refreshChrome(); MeguriApp.openWishlistDrawer();">${t("delete")}</button>
            </div>
          </div>
        </div>
      `).join("");
      foot.innerHTML = `<button class="btn btn-primary" style="width:100%;" onclick="MeguriStore.db.wishlist.forEach(id=>MeguriStore.addToCart(id,1)); MeguriApp.refreshChrome(); MeguriApp.openCartDrawer();">${t("moveAllToCart")}</button>`;
    }
    document.getElementById("backdropOverlay").classList.add("active");
    document.getElementById("wishlistDrawer").classList.add("active");
  },

  openCheckoutModal() {
    this.closeModals();
    const t = k => MeguriI18n.t(k);
    const me = MeguriStore.getCurrentUser();
    if (!me) { this.toast("請先登入帳號再結帳"); this.navigate("#/member"); return; }
    const defAddr = (me.addresses && me.addresses[0]) || { name: me.name, phone: "0912-345-678", detail: `${me.school} 門口面交` };
    document.getElementById("checkoutContent").innerHTML = `
      <div class="checkout-header">
        <span class="hanko-stamp">循環結帳確認</span>
        <h3>填寫收件與配送方式</h3>
      </div>
      <form onsubmit="MeguriApp.handleCheckoutSubmit(event)">
        <div class="form-row-2">
          <div class="form-group"><label class="form-label">收件人姓名</label><input name="name" class="form-input" value="${defAddr.name}" required></div>
          <div class="form-group"><label class="form-label">聯絡電話</label><input name="phone" class="form-input" value="${defAddr.phone}" required></div>
        </div>
        <div class="form-row-2">
          <div class="form-group"><label class="form-label">配送方式</label><select name="method" class="form-input"><option value="校園面交">校園面交（免運）</option><option value="7-11 取貨">7-11 超商取貨</option><option value="宅配">黑貓宅急便</option></select></div>
          <div class="form-group"><label class="form-label">付款方式</label><select name="payment" class="form-input"><option>超商取貨付款</option><option>模擬信用卡付款</option><option>模擬 LINE Pay</option></select></div>
        </div>
        <div class="form-group"><label class="form-label">面交地點 / 門市 / 地址</label><input name="address" class="form-input" value="${defAddr.detail}" required></div>
        <div class="form-group"><label class="form-label">備註</label><input name="notes" class="form-input" placeholder="例：希望使用乾淨二手紙箱"></div>
        <button type="submit" class="btn btn-primary" style="width:100%;">${t("submitOrder")}</button>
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
      notes: f.notes.value,
      ecoPackaging: MeguriStore.db.isEcoPackaging
    });
    if (!res.ok) { this.toast(res.error); return; }
    MeguriStore.clearCart();
    this.refreshChrome();
    document.getElementById("checkoutContent").innerHTML = `
      <div class="success-card">
        <div class="success-stamp">緣結<br>成立</div>
        <h3>訂單已建立：${res.order.id}</h3>
        <p class="muted-sm" style="margin:.75rem 0 1.5rem;">總金額 NT$ ${res.order.total.toLocaleString()} ・ 追蹤碼 ${res.order.trackingNo}</p>
        <button class="btn btn-primary" onclick="MeguriApp.closeModals(); MeguriViews.memberTab='orders'; MeguriApp.navigate('#/member');">查看訂單追蹤</button>
      </div>
    `;
  },

  closeModals() {
    document.querySelectorAll(".drawer,.modal-center").forEach(el => el.classList.remove("active"));
    document.getElementById("backdropOverlay")?.classList.remove("active");
  },

  toast(msg) {
    let box = document.getElementById("toastContainer");
    if (!box) {
      box = document.createElement("div");
      box.id = "toastContainer";
      box.className = "toast-container";
      document.body.appendChild(box);
    }
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  },

  bindGlobalEvents() {
    document.addEventListener("click", e => {
      if (!e.target.closest(".lang-switcher")) {
        this.langMenuOpen = false;
        document.getElementById("langMenu")?.classList.remove("open");
      }
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape") this.closeModals(); });
    document.getElementById("backdropOverlay")?.addEventListener("click", () => this.closeModals());
  }
};

document.addEventListener("DOMContentLoaded", () => MeguriApp.init());
