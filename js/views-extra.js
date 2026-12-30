/**
 * 巡日選物 MEGURI - 擴充專區視圖模組
 * 包含：科系專區、校園專區、以物換物中心、私訊聊天、賣家頁面、會員中心、管理員後台
 */

window.MeguriViews = {
  deptSearch: "",
  activeDeptGroup: "all",
  campusSchool: "",
  campusMeetupOnly: false,
  memberTab: "profile",
  adminTab: "overview",
  activeThreadId: null,
  editingProductId: null,
  uploadImages: [],

  // ===================== 1. 科系總覽專區 =====================
  renderDepartments(container) {
    const t = k => MeguriI18n.t(k);
    const q = this.deptSearch.trim().toLowerCase();
    const groups = MEGURI_DEPARTMENT_GROUPS.map(g => {
      const matched = g.departments.filter(d => {
        if (this.activeDeptGroup !== "all" && g.id !== this.activeDeptGroup) return false;
        if (!q) return true;
        return d.name.toLowerCase().includes(q) || g.name.toLowerCase().includes(q) || d.keywords.some(k => k.toLowerCase().includes(q));
      });
      return { ...g, matched };
    }).filter(g => g.matched.length > 0);

    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="page-head">
            <span class="section-eyebrow">DEPARTMENTS ・ 8 FIELDS / 74 MAJORS</span>
            <h1>${t("deptTitle")}</h1>
            <p>${t("deptSub")}</p>
          </div>

          <div class="filter-toolbar">
            <div class="filter-search-row">
              <div class="search-input-box">
                <i data-lucide="search" class="search-icon" style="width:18px;height:18px;"></i>
                <input id="deptSearchInput" class="search-input" value="${this.deptSearch}" placeholder="${t("deptSearchPlaceholder")}">
              </div>
              <button class="btn btn-outline btn-sm" onclick="MeguriViews.deptSearch=''; MeguriViews.activeDeptGroup='all'; MeguriApp.renderCurrentView();">
                ${t("filterReset")}
              </button>
            </div>
            <div class="category-pills">
              <button class="cat-pill ${this.activeDeptGroup === "all" ? "active" : ""}" onclick="MeguriViews.activeDeptGroup='all'; MeguriApp.renderCurrentView();">${t("all")} (${MEGURI_ALL_DEPARTMENTS.length})</button>
              ${MEGURI_DEPARTMENT_GROUPS.map(g => `
                <button class="cat-pill ${this.activeDeptGroup === g.id ? "active" : ""}" onclick="MeguriViews.activeDeptGroup='${g.id}'; MeguriApp.renderCurrentView();">
                  <i data-lucide="${g.icon}" style="width:14px;height:14px;"></i>
                  <span>${MeguriI18n.deptGroupName(g)}</span>
                  <span class="cat-count">(${g.departments.length})</span>
                </button>
              `).join("")}
            </div>
          </div>

          <div class="dept-groups-stack">
            ${groups.map(g => `
              <div class="dept-group-card">
                <div class="dept-group-head">
                  <div class="dept-group-icon" style="background:${g.accent}18; color:${g.accent};">
                    <i data-lucide="${g.icon}" style="width:20px;height:20px;"></i>
                  </div>
                  <div>
                    <h3>${MeguriI18n.deptGroupName(g)}</h3>
                    <span class="muted-sm">${g.matched.length} 個相關科系</span>
                  </div>
                </div>
                <div class="dept-chips-grid">
                  ${g.matched.map(d => {
                    const recCount = MeguriApp.getDeptProducts(d.id).length;
                    return `
                      <button class="dept-chip" onclick="MeguriApp.navigate('#/dept/${d.id}')">
                        <span class="dept-chip-name">${MeguriI18n.deptName(d.name)}</span>
                        <span class="dept-chip-meta">${recCount} 件推薦</span>
                      </button>
                    `;
                  }).join("")}
                </div>
              </div>
            `).join("") || `<div class="empty-state"><h3>${t("noResults")}</h3></div>`}
          </div>
        </div>
      </section>
    `;

    const input = document.getElementById("deptSearchInput");
    if (input) {
      input.addEventListener("input", e => {
        this.deptSearch = e.target.value;
        this.renderDepartments(container);
        const refocus = document.getElementById("deptSearchInput");
        if (refocus) { refocus.focus(); refocus.setSelectionRange(this.deptSearch.length, this.deptSearch.length); }
      });
    }
    lucide.createIcons();
  },

  // ===================== 2. 單一科系商品推薦頁 =====================
  renderDepartmentDetail(container, deptId) {
    const t = k => MeguriI18n.t(k);
    const dept = MEGURI_ALL_DEPARTMENTS.find(d => d.id === deptId) || MEGURI_ALL_DEPARTMENTS[0];
    const items = MeguriApp.getDeptProducts(dept.id);

    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <button class="btn-back" onclick="MeguriApp.navigate('#/departments')">
            <i data-lucide="arrow-left" style="width:15px;height:15px;"></i> ${t("navDepartments")}
          </button>
          <div class="dept-hero-banner" style="border-left:4px solid ${dept.accent};">
            <div>
              <span class="eco-stamp" style="border-color:${dept.accent}; color:${dept.accent}; background:${dept.accent}12;">${MeguriI18n.text(dept.groupName)}</span>
              <h1 style="margin-top:.5rem;">${MeguriI18n.deptName(dept.name)} ・ 專屬推薦選物</h1>
              <p class="muted-sm" style="margin-top:.4rem;">常用關鍵工具：${dept.keywords.map(k => `<span class="mini-tag">${MeguriI18n.text(k)}</span>`).join(" ")}</p>
            </div>
            <div class="dept-hero-stats">
              <strong>${items.length}</strong>
              <span>推薦良品</span>
            </div>
          </div>

          <div class="product-grid" style="margin-top:2rem;">
            ${items.map(p => MeguriApp.renderProductCard(p)).join("") || `<div class="empty-state"><h3>${t("noResults")}</h3></div>`}
          </div>
        </div>
      </section>
    `;
    lucide.createIcons();
  },

  // ===================== 3. 校園交易專區 =====================
  renderCampus(container) {
    const t = k => MeguriI18n.t(k);
    const me = MeguriStore.getCurrentUser();
    const activeSchool = this.campusSchool || (me && MEGURI_SCHOOLS.includes(me.school) ? me.school : "");
    const allProds = MeguriStore.db.products.filter(p => p.tradeStatus !== "suspended");
    const schoolItems = allProds.filter(p => {
      if (activeSchool && p.school !== activeSchool) return false;
      if (this.campusMeetupOnly && !p.campusMeetup) return false;
      return true;
    });
    const campusHot = [...schoolItems].sort((a, b) => (b.views + b.likes * 3) - (a.views + a.likes * 3)).slice(0, 8);

    // 計算各校件數
    const schoolCounts = {};
    allProds.forEach(p => { schoolCounts[p.school] = (schoolCounts[p.school] || 0) + 1; });
    const topSchools = Object.entries(schoolCounts).sort((a, b) => b[1] - a[1]);

    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="page-head">
            <span class="section-eyebrow">CAMPUS MARKET ・ FACE-TO-FACE</span>
            <h1>${t("campusTitle")}</h1>
            <p>${t("campusSub")}</p>
          </div>

          <div class="filter-toolbar">
            <div class="filter-search-row" style="flex-wrap:wrap;">
              <select class="sort-select" style="min-width:240px;" onchange="MeguriViews.campusSchool=this.value; MeguriApp.renderCurrentView();">
                <option value="">全部合作大學 (${allProds.length})</option>
                ${MEGURI_SCHOOLS.map(s => `<option value="${s}" ${activeSchool === s ? "selected" : ""}>${MeguriI18n.text(s)} (${schoolCounts[s] || 0})</option>`).join("")}
              </select>
              <label class="checkbox-pill">
                <input type="checkbox" ${this.campusMeetupOnly ? "checked" : ""} onchange="MeguriViews.campusMeetupOnly=this.checked; MeguriApp.renderCurrentView();">
                <span>${t("campusMeetup")}</span>
              </label>
              ${me ? `<button class="btn btn-outline btn-sm" onclick="MeguriViews.campusSchool='${me.school}'; MeguriApp.renderCurrentView();">只看我的學校（${me.school}）</button>` : ""}
            </div>
            <div class="category-pills">
              ${topSchools.slice(0, 10).map(([sch, cnt]) => `
                <button class="cat-pill ${activeSchool === sch ? "active" : ""}" onclick="MeguriViews.campusSchool='${sch}'; MeguriApp.renderCurrentView();">
                  <i data-lucide="map-pin" style="width:13px;height:13px;"></i>
                  <span>${MeguriI18n.text(sch)}</span>
                  <span class="cat-count">(${cnt})</span>
                </button>
              `).join("")}
            </div>
          </div>

          <div class="sub-block-head">
            <h3>${activeSchool ? MeguriI18n.text(activeSchool) + "・" : ""}${t("secCampusHot")}</h3>
            <span class="muted-sm">共 ${schoolItems.length} 件可面交良品</span>
          </div>
          <div class="product-grid">
            ${campusHot.map(p => MeguriApp.renderProductCard(p)).join("") || `<div class="empty-state"><h3>${t("noResults")}</h3></div>`}
          </div>
        </div>
      </section>
    `;
    lucide.createIcons();
  },

  // ===================== 4. 以物換物中心 =====================
  renderBarter(container) {
    const t = k => MeguriI18n.t(k);
    const swappable = MeguriStore.db.products.filter(p => p.allowBarter && p.tradeStatus === "available");
    const me = MeguriStore.getCurrentUser();
    const myBarters = me ? MeguriStore.db.barters.filter(b => b.fromUserId === me.id || b.toUserId === me.id || me.role === "admin") : MeguriStore.db.barters;

    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="page-head">
            <span class="section-eyebrow">BARTER & SWAP ・ ZERO WASTE</span>
            <h1>${t("barterTitle")}</h1>
            <p>${t("barterSub")}</p>
          </div>

          <div class="barter-explainer">
            <div class="barter-step"><strong>1. 直接交換</strong><span>價值相近物品 1 換 1</span></div>
            <div class="barter-step"><strong>2. 交換並補差價</strong><span>例：NT$500 包包 ⇄ NT$300 耳機 + NT$200</span></div>
            <div class="barter-step"><strong>3. 自訂條件確認</strong><span>雙方確認地點與內容後保留商品</span></div>
          </div>

          ${myBarters.length > 0 ? `
            <div class="sub-block-head" style="margin-top:2rem;">
              <h3>交換邀請紀錄 (${myBarters.length})</h3>
            </div>
            <div class="barter-list">
              ${myBarters.map(b => this.renderBarterCard(b, me)).join("")}
            </div>
          ` : ""}

          <div class="sub-block-head" style="margin-top:2.5rem;">
            <h3>目前開放交換的良品 (${swappable.length})</h3>
          </div>
          <div class="product-grid">
            ${swappable.slice(0, 24).map(p => MeguriApp.renderProductCard(p, true)).join("")}
          </div>
        </div>
      </section>
    `;
    lucide.createIcons();
  },

  renderBarterCard(b, me) {
    const target = MeguriStore.getProduct(b.targetProductId);
    const statusMap = { pending: "待對方回覆", accepted: "已接受・待確認", rejected: "已婉拒", confirmed: "雙方已確認" };
    const statusColor = { pending: "#B88B4A", accepted: "#4E6478", rejected: "#B85D43", confirmed: "#5E7A63" };
    const isReceiver = me && me.id === b.toUserId;
    const isSender = me && me.id === b.fromUserId;
    return `
      <div class="barter-card">
        <div class="barter-card-head">
          <span class="status-pill" style="background:${statusColor[b.status]}1a; color:${statusColor[b.status]};">${statusMap[b.status] || b.status}</span>
          <span class="muted-sm">${b.createdAt} ・ ${b.swapType === "direct" ? "直接交換" : b.swapType === "cash_diff" ? "交換補差價" : "自訂交換"}</span>
        </div>
        <div class="barter-card-body">
          <div class="barter-side">
            <span class="muted-sm">發起方：${b.fromUserName}</span>
            <strong>${MeguriI18n.text(b.offeredTitle)}</strong>
            <span>估值 NT$ ${Number(b.offeredValue).toLocaleString()}</span>
          </div>
          <div class="barter-arrow">⇄${b.cashDiff ? `<small>${b.cashDiff > 0 ? `+ 補 NT$${b.cashDiff}` : `退 NT$${Math.abs(b.cashDiff)}`}</small>` : ""}</div>
          <div class="barter-side">
            <span class="muted-sm">目標賣家：${b.toUserName}</span>
            <strong>${target ? MeguriI18n.productTitle(target) : b.targetProductId}</strong>
            <span>標價 NT$ ${Number(b.targetValue).toLocaleString()}</span>
          </div>
        </div>
        <p class="barter-terms">條件備註：${MeguriI18n.text(b.terms)}</p>
        <div class="barter-actions">
          ${b.status === "pending" && isReceiver ? `
            <button class="btn btn-primary btn-sm" onclick="MeguriStore.updateBarterStatus('${b.id}','accepted'); MeguriApp.toast('已接受交換邀請'); MeguriApp.renderCurrentView();">接受交換</button>
            <button class="btn btn-outline btn-sm" onclick="MeguriStore.updateBarterStatus('${b.id}','rejected'); MeguriApp.toast('已拒絕交換'); MeguriApp.renderCurrentView();">拒絕</button>
          ` : ""}
          ${b.status === "accepted" && (isSender || isReceiver) ? `
            <button class="btn btn-primary btn-sm" onclick="MeguriStore.updateBarterStatus('${b.id}','confirmed'); MeguriApp.toast('雙方已確認交換，商品已標記為預訂中'); MeguriApp.renderCurrentView();">確認交換內容</button>
          ` : ""}
          ${target ? `<button class="btn btn-outline btn-sm" onclick="MeguriApp.openProductModal('${target.id}')">查看目標商品</button>` : ""}
        </div>
      </div>
    `;
  },

  // ===================== 5. 私訊聊天中心 =====================
  renderMessages(container) {
    const t = k => MeguriI18n.t(k);
    const me = MeguriStore.getCurrentUser();
    if (!me) {
      container.innerHTML = `<section class="page-section"><div class="container"><div class="empty-state"><h3>請先登入以使用私訊功能</h3><button class="btn btn-primary btn-sm" onclick="MeguriApp.navigate('#/member')">前往登入</button></div></div></section>`;
      return;
    }
    const threads = MeguriStore.db.threads.filter(th => th.participants.includes(me.id) || me.role === "admin");
    if (!this.activeThreadId && threads.length > 0) this.activeThreadId = threads[0].id;
    const active = threads.find(th => th.id === this.activeThreadId) || threads[0] || null;

    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="page-head">
            <span class="section-eyebrow">DIRECT MESSAGE</span>
            <h1>${t("msgTitle")}</h1>
          </div>
          <div class="chat-layout">
            <aside class="chat-sidebar">
              ${threads.map(th => {
                const otherId = th.participants.find(id => id !== me.id) || th.participants[0];
                const other = MeguriStore.getUser(otherId);
                const lastMsg = th.messages[th.messages.length - 1];
                return `
                  <button class="chat-thread-item ${active && active.id === th.id ? "active" : ""}" onclick="MeguriViews.activeThreadId='${th.id}'; MeguriApp.renderCurrentView();">
                    <div class="avatar-sm" style="background:${other?.avatarBg || "#826B54"};">${other?.avatarChar || "友"}</div>
                    <div class="chat-thread-meta">
                      <strong>${other ? other.name : "用戶"}</strong>
                      <span class="muted-sm truncate">${th.productTitle || "一般對話"}</span>
                      <span class="muted-xs truncate">${lastMsg ? lastMsg.text : "點擊開始聊天"}</span>
                    </div>
                  </button>
                `;
              }).join("") || `<div class="muted-sm" style="padding:1.5rem;">尚無對話紀錄，去商品詳情點擊「私訊賣家」即可開始！</div>`}
            </aside>

            <div class="chat-main">
              ${active ? (() => {
                const otherId = active.participants.find(id => id !== me.id) || active.participants[0];
                const other = MeguriStore.getUser(otherId);
                return `
                  <div class="chat-main-head">
                    <div style="display:flex;align-items:center;gap:.75rem;">
                      <div class="avatar-sm" style="background:${other?.avatarBg || "#826B54"};">${other?.avatarChar || "友"}</div>
                      <div>
                        <strong>${other ? other.name : "用戶"}</strong>
                        <div class="muted-xs">${other?.school || ""} ・ ${active.productTitle ? "詢問商品：" + active.productTitle : ""}</div>
                      </div>
                    </div>
                    ${active.productId ? `<button class="btn btn-outline btn-sm" onclick="MeguriApp.openProductModal('${active.productId}')">看商品</button>` : ""}
                  </div>
                  <div class="chat-messages" id="chatMsgList">
                    ${active.messages.map(m => `
                      <div class="chat-bubble-row ${m.senderId === me.id ? "mine" : ""}">
                        <div class="chat-bubble">
                          <div>${m.text}</div>
                          <small>${m.time}</small>
                        </div>
                      </div>
                    `).join("")}
                  </div>
                  <div class="chat-quick-chips">
                    ${["請問商品還在嗎？", "可以提供尺寸細節嗎？", "請問能小議價嗎？", "想討論以物換物", "請問方便校園面交嗎？"].map(q =>
                      `<button class="mini-chip" onclick="MeguriViews.sendChat('${active.id}', '${q}')">${q}</button>`
                    ).join("")}
                  </div>
                  <form class="chat-input-bar" onsubmit="event.preventDefault(); const v=this.msg.value; if(v.trim()){ MeguriViews.sendChat('${active.id}', v); this.msg.value=''; }">
                    <input name="msg" class="form-input" placeholder="輸入訊息..." autocomplete="off">
                    <button class="btn btn-primary btn-sm" type="submit">${t("send")}</button>
                  </form>
                `;
              })() : `<div class="empty-state"><h3>選擇左側對話開始聊天</h3></div>`}
            </div>
          </div>
        </div>
      </section>
    `;
    const list = document.getElementById("chatMsgList");
    if (list) list.scrollTop = list.scrollHeight;
    lucide.createIcons();
  },

  sendChat(threadId, text) {
    MeguriStore.sendMessage(threadId, text);
    this.renderMessages(document.getElementById("appView"));
  },

  // ===================== 6. 賣家個人頁面 =====================
  renderSeller(container, sellerId) {
    const t = k => MeguriI18n.t(k);
    const seller = MeguriStore.getUser(sellerId);
    if (!seller) {
      container.innerHTML = `<section class="page-section"><div class="container"><div class="empty-state"><h3>找不到此賣家</h3></div></div></section>`;
      return;
    }
    const listings = MeguriStore.db.products.filter(p => p.sellerId === seller.id && p.tradeStatus !== "suspended");
    const reviews = MeguriStore.db.reviews.filter(r => r.sellerId === seller.id);
    const isFollowed = MeguriStore.db.following.includes(seller.id);

    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="seller-profile-card">
            <div class="avatar-lg" style="background:${seller.avatarBg};">${seller.avatarChar}</div>
            <div class="seller-profile-info">
              <h2>${seller.name} <span class="eco-stamp">${seller.department}</span></h2>
              <p class="muted-sm">${seller.school} ・ ${seller.location} ・ 回覆率 ${seller.responseRate}</p>
              <p style="margin-top:.5rem;">${seller.bio}</p>
              <div class="seller-profile-metrics">
                <span><strong>${seller.rating}</strong> ★ 評價 (${seller.reviewCount})</span>
                <span><strong>${seller.followers}</strong> 位追蹤</span>
                <span><strong>${seller.completedTrades}</strong> 筆完成交易</span>
                <span><strong>${listings.length}</strong> 件上架商品</span>
              </div>
            </div>
            <div class="seller-profile-actions">
              <button class="btn ${isFollowed ? "btn-outline" : "btn-primary"} btn-sm" onclick="MeguriStore.toggleFollow('${seller.id}'); MeguriApp.renderCurrentView();">
                ${isFollowed ? t("following") : t("followSeller")}
              </button>
              <button class="btn btn-outline btn-sm" onclick="MeguriApp.startChat('${seller.id}')">
                ${t("messageSeller")}
              </button>
            </div>
          </div>

          <div class="sub-block-head" style="margin-top:2rem;">
            <h3>上架中的良品 (${listings.length})</h3>
          </div>
          <div class="product-grid">${listings.map(p => MeguriApp.renderProductCard(p)).join("")}</div>

          <div class="sub-block-head" style="margin-top:2.5rem;">
            <h3>買家評價 (${reviews.length})</h3>
          </div>
          <div class="review-list">
            ${reviews.map(r => `
              <div class="review-card">
                <div class="review-head"><strong>${r.buyerName}</strong><span class="stars">${"★".repeat(r.rating)}</span><span class="muted-xs">${r.date}</span></div>
                <p>${r.comment}</p>
              </div>
            `).join("") || `<p class="muted-sm">尚無評價</p>`}
          </div>
        </div>
      </section>
    `;
    lucide.createIcons();
  },

  // ===================== 7. 會員中心（買家＋賣家） =====================
  renderMember(container) {
    const t = k => MeguriI18n.t(k);
    const me = MeguriStore.getCurrentUser();
    if (!me) {
      container.innerHTML = this.renderAuthBox();
      lucide.createIcons();
      return;
    }
    const tabs = [
      ["profile", t("tabProfile"), "user"],
      ["orders", t("tabOrders"), "package"],
      ["wishlist", t("tabWishlist"), "heart"],
      ["barter", t("tabBarter"), "repeat"],
      ["offers", t("tabOffers"), "badge-dollar-sign"],
      ["following", t("tabFollowing"), "users"],
      ["seller_dash", t("tabSellerDash"), "bar-chart-3"],
      ["seller_publish", t("tabSellerPublish"), "plus-circle"],
      ["seller_listings", t("tabSellerListings"), "boxes"],
      ["seller_orders", t("tabSellerOrders"), "clipboard-list"]
    ];

    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="member-head">
            <div style="display:flex;align-items:center;gap:1rem;">
              <div class="avatar-lg" style="background:${me.avatarBg};">${me.avatarChar}</div>
              <div>
                <h2>${me.name} <span class="hanko-stamp" style="margin-left:.4rem;">${me.role === "admin" ? "管理員" : me.role === "seller" ? "賣家/買家" : "買家/賣家"}</span></h2>
                <p class="muted-sm">${me.school} ・ ${me.department} ・ ${me.grade} ・ ${me.email}</p>
              </div>
            </div>
            <div style="display:flex;gap:.5rem;flex-wrap:wrap;">
              <button class="btn btn-outline btn-sm" onclick="MeguriStore.switchRoleDemo('buyer'); MeguriApp.toast('已切換至買家示範帳號'); MeguriApp.refreshChrome(); MeguriApp.renderCurrentView();">切換買家</button>
              <button class="btn btn-outline btn-sm" onclick="MeguriStore.switchRoleDemo('seller'); MeguriApp.toast('已切換至賣家（林柚子）'); MeguriApp.refreshChrome(); MeguriApp.renderCurrentView();">切換賣家</button>
              <button class="btn btn-outline btn-sm" onclick="MeguriStore.switchRoleDemo('admin'); MeguriApp.toast('已切換至管理員帳號'); MeguriApp.refreshChrome(); MeguriApp.navigate('#/admin');">管理員後台</button>
              <button class="btn btn-outline btn-sm" onclick="MeguriStore.logout(); MeguriApp.refreshChrome(); MeguriApp.renderCurrentView();">${t("logout")}</button>
            </div>
          </div>

          <div class="member-layout">
            <nav class="member-tabs">
              ${tabs.map(([id, label, icon]) => `
                <button class="member-tab ${this.memberTab === id ? "active" : ""}" onclick="MeguriViews.memberTab='${id}'; MeguriViews.editingProductId=null; MeguriApp.renderCurrentView();">
                  <i data-lucide="${icon}" style="width:16px;height:16px;"></i>
                  <span>${label}</span>
                </button>
              `).join("")}
            </nav>
            <div class="member-panel">
              ${this.renderMemberTabContent(me)}
            </div>
          </div>
        </div>
      </section>
    `;
    lucide.createIcons();
  },

  renderAuthBox() {
    const t = k => MeguriI18n.t(k);
    return `
      <section class="page-section">
        <div class="container container-narrow">
          <div class="auth-grid">
            <div class="panel-card">
              <h3>${t("login")}</h3>
              <p class="muted-sm" style="margin-bottom:1rem;">示範帳號：buyer@meguri.tw / yuzu@meguri.tw / admin@meguri.tw</p>
              <form onsubmit="event.preventDefault(); const r=MeguriStore.login(this.email.value,this.pw.value); if(r.ok){MeguriApp.toast('歡迎回來！');MeguriApp.refreshChrome();MeguriApp.renderCurrentView();}else{MeguriApp.toast(r.error);}">
                <div class="form-group"><label class="form-label">Email</label><input name="email" class="form-input" value="buyer@meguri.tw" required></div>
                <div class="form-group"><label class="form-label">密碼</label><input name="pw" type="password" class="form-input" value="demo123" required></div>
                <button class="btn btn-primary" style="width:100%;" type="submit">${t("login")}</button>
              </form>
              <div style="display:flex;gap:.5rem;margin-top:1rem;flex-wrap:wrap;">
                <button class="btn btn-outline btn-sm" onclick="MeguriStore.switchRoleDemo('buyer'); MeguriApp.refreshChrome(); MeguriApp.renderCurrentView();">一鍵體驗買家</button>
                <button class="btn btn-outline btn-sm" onclick="MeguriStore.switchRoleDemo('seller'); MeguriApp.refreshChrome(); MeguriApp.renderCurrentView();">一鍵體驗賣家</button>
                <button class="btn btn-outline btn-sm" onclick="MeguriStore.switchRoleDemo('admin'); MeguriApp.refreshChrome(); MeguriApp.navigate('#/admin');">一鍵管理員</button>
              </div>
            </div>

            <div class="panel-card">
              <h3>${t("register")}</h3>
              <p class="muted-sm" style="margin-bottom:1rem;">選擇學校與科系，系統將自動為你推薦相關用品</p>
              <form onsubmit="event.preventDefault(); const r=MeguriStore.register({name:this.name.value,email:this.email.value,password:this.pw.value,school:this.school.value,department:this.dept.value,grade:this.grade.value,role:'buyer'}); if(r.ok){MeguriApp.toast('註冊成功！已為您推薦科系良品');MeguriApp.refreshChrome();MeguriApp.renderCurrentView();}else{MeguriApp.toast(r.error);}">
                <div class="form-row-2">
                  <div class="form-group"><label class="form-label">姓名</label><input name="name" class="form-input" required placeholder="例：陳小晴"></div>
                  <div class="form-group"><label class="form-label">Email</label><input name="email" type="email" class="form-input" required placeholder="you@edu.tw"></div>
                </div>
                <div class="form-row-2">
                  <div class="form-group"><label class="form-label">學校</label><select name="school" class="form-input">${MEGURI_SCHOOLS.map(s => `<option>${s}</option>`).join("")}</select></div>
                  <div class="form-group"><label class="form-label">科系</label><select name="dept" class="form-input">${MEGURI_ALL_DEPARTMENTS.map(d => `<option>${d.name}</option>`).join("")}</select></div>
                </div>
                <div class="form-row-2">
                  <div class="form-group"><label class="form-label">年級</label><select name="grade" class="form-input"><option>大一</option><option>大二</option><option>大三</option><option>大四</option><option>碩士/其他</option></select></div>
                  <div class="form-group"><label class="form-label">密碼</label><input name="pw" type="password" class="form-input" value="demo123" required></div>
                </div>
                <button class="btn btn-primary" style="width:100%;" type="submit">${t("register")}</button>
              </form>
            </div>
          </div>
        </div>
      </section>
    `;
  },

  renderMemberTabContent(me) {
    const t = k => MeguriI18n.t(k);
    switch (this.memberTab) {
      case "profile":
        return `
          <div class="panel-card">
            <h3>個人資料設定</h3>
            <form onsubmit="event.preventDefault(); MeguriStore.updateProfile({name:this.name.value,school:this.school.value,department:this.dept.value,grade:this.grade.value,location:this.loc.value,bio:this.bio.value}); MeguriApp.toast('已更新個人資料與推薦科系'); MeguriApp.renderCurrentView();">
              <div class="form-row-2">
                <div class="form-group"><label class="form-label">姓名</label><input name="name" class="form-input" value="${me.name}"></div>
                <div class="form-group"><label class="form-label">所在地</label><select name="loc" class="form-input">${MEGURI_LOCATIONS.map(l => `<option ${me.location === l ? "selected" : ""}>${l}</option>`).join("")}</select></div>
              </div>
              <div class="form-row-2">
                <div class="form-group"><label class="form-label">學校</label><select name="school" class="form-input">${MEGURI_SCHOOLS.map(s => `<option ${me.school === s ? "selected" : ""}>${s}</option>`).join("")}</select></div>
                <div class="form-group"><label class="form-label">科系</label><select name="dept" class="form-input">${MEGURI_ALL_DEPARTMENTS.map(d => `<option ${me.department === d.name ? "selected" : ""}>${d.name}</option>`).join("")}</select></div>
              </div>
              <div class="form-row-2">
                <div class="form-group"><label class="form-label">年級</label><select name="grade" class="form-input">${["大一","大二","大三","大四","大五","碩士/其他"].map(g => `<option ${me.grade === g ? "selected" : ""}>${g}</option>`).join("")}</select></div>
                <div class="form-group"><label class="form-label">自我介紹</label><input name="bio" class="form-input" value="${me.bio || ""}"></div>
              </div>
              <button class="btn btn-primary btn-sm" type="submit">${t("save")}</button>
            </form>
          </div>
          <div class="panel-card" style="margin-top:1.25rem;">
            <h3>收件地址與常用面交點管理</h3>
            <div class="address-list">
              ${(me.addresses || []).map(a => `
                <div class="address-item">
                  <div><strong>${a.name} (${a.phone})</strong><div class="muted-sm">${a.type === "campus" ? "校園面交" : "超商/宅配"}・${a.detail}</div></div>
                  <button class="item-remove-btn" onclick="MeguriStore.removeAddress('${a.id}'); MeguriApp.renderCurrentView();">${t("delete")}</button>
                </div>
              `).join("")}
            </div>
            <form style="margin-top:1rem;" onsubmit="event.preventDefault(); MeguriStore.addAddress({name:this.name.value,phone:this.phone.value,type:this.type.value,detail:this.detail.value}); MeguriApp.toast('已新增地址'); MeguriApp.renderCurrentView();">
              <div class="form-row-2">
                <input name="name" class="form-input" placeholder="收件人" value="${me.name}" required>
                <input name="phone" class="form-input" placeholder="手機號碼" required>
              </div>
              <div class="form-row-2" style="margin-top:.6rem;">
                <select name="type" class="form-input"><option value="campus">校園面交地點</option><option value="cvs">超商門市</option><option value="home">宅配地址</option></select>
                <input name="detail" class="form-input" placeholder="門市/校內地點/地址" required>
              </div>
              <button class="btn btn-outline btn-sm" style="margin-top:.6rem;" type="submit">＋ 新增收件地址</button>
            </form>
          </div>
        `;

      case "orders": {
        const myOrders = MeguriStore.db.orders.filter(o => o.buyerId === me.id);
        const steps = ["pending_payment", "pending_shipment", "shipping", "delivered", "completed"];
        return `
          <div class="panel-card">
            <h3>我的購買訂單 (${myOrders.length})</h3>
            ${myOrders.map(o => {
              const stepIdx = steps.indexOf(o.status);
              return `
                <div class="order-card">
                  <div class="order-head">
                    <strong>${o.id}</strong>
                    <span class="muted-xs">${o.date} ・ 賣家：${o.sellerName}</span>
                    <span class="status-pill">${MeguriI18n.orderLabel(o.status)}</span>
                  </div>
                  ${stepIdx >= 0 ? `
                    <div class="order-stepper">
                      ${steps.map((s, i) => `<div class="stepper-node ${i <= stepIdx ? "done" : ""}"><span>${MeguriI18n.orderLabel(s)}</span></div>`).join("")}
                    </div>
                  ` : ""}
                  <div class="order-items-mini">
                    ${o.items.map(it => `<div>${MeguriI18n.text(it.title)} × ${it.qty} <span>NT$ ${it.price * it.qty}</span></div>`).join("")}
                  </div>
                  <div class="order-foot">
                    <span class="muted-sm">運費 NT$${o.shippingFee} / 環保折抵 -NT$${o.ecoDiscount} / 追蹤碼：${o.trackingNo}</span>
                    <strong>總計 NT$ ${o.total}</strong>
                  </div>
                  <div class="order-actions">
                    ${o.status === "pending_payment" ? `<button class="btn btn-primary btn-sm" onclick="MeguriStore.updateOrderStatus('${o.id}','pending_shipment'); MeguriApp.toast('已完成模擬付款'); MeguriApp.renderCurrentView();">完成付款</button>` : ""}
                    ${o.status === "delivered" ? `<button class="btn btn-primary btn-sm" onclick="MeguriStore.updateOrderStatus('${o.id}','completed'); MeguriApp.toast('訂單已完成，感謝支持循環利用！'); MeguriApp.renderCurrentView();">確認收貨完成</button>` : ""}
                    ${["pending_payment", "pending_shipment"].includes(o.status) ? `<button class="btn btn-outline btn-sm" onclick="MeguriStore.updateOrderStatus('${o.id}','cancelled'); MeguriApp.toast('已取消訂單'); MeguriApp.renderCurrentView();">取消訂單</button>` : ""}
                    ${["shipping", "delivered"].includes(o.status) ? `<button class="btn btn-outline btn-sm" onclick="const rs=prompt('請簡述退款/糾紛原因：','商品與描述不符'); if(rs){MeguriStore.updateOrderStatus('${o.id}','refund_requested',{disputeReason:rs}); MeguriApp.toast('已送出退款申請，管理員將協助處理'); MeguriApp.renderCurrentView();}">申請退款</button>` : ""}
                    ${o.status === "completed" ? `<button class="btn btn-outline btn-sm" onclick="const c=prompt('為本次交易留下評價：','商品保存很好，推薦賣家！'); if(c){MeguriStore.addReview({productId:'${o.items[0]?.productId}',sellerId:'${o.sellerId}',rating:5,comment:c}); MeguriApp.toast('感謝您的評價！');}">留下評價</button>` : ""}
                  </div>
                </div>
              `;
            }).join("") || `<p class="muted-sm">尚無訂單紀錄。</p>`}
          </div>
        `;
      }

      case "wishlist": {
        const items = MeguriStore.db.wishlist.map(id => MeguriStore.getProduct(id)).filter(Boolean);
        return `
          <div class="panel-card">
            <h3>${t("tabWishlist")} (${items.length})</h3>
            <div class="product-grid product-grid-2">${items.map(p => MeguriApp.renderProductCard(p)).join("") || `<p class="muted-sm">${t("wishEmpty")}</p>`}</div>
          </div>
        `;
      }

      case "barter": {
        const list = MeguriStore.db.barters.filter(b => b.fromUserId === me.id || b.toUserId === me.id);
        return `<div class="panel-card"><h3>${t("tabBarter")} (${list.length})</h3><div class="barter-list">${list.map(b => this.renderBarterCard(b, me)).join("") || `<p class="muted-sm">尚無交換紀錄。</p>`}</div></div>`;
      }

      case "offers": {
        const list = MeguriStore.db.offers.filter(o => o.buyerId === me.id || o.sellerId === me.id);
        return `
          <div class="panel-card">
            <h3>${t("tabOffers")} (${list.length})</h3>
            ${list.map(o => `
              <div class="order-card">
                <div class="order-head"><strong>${MeguriI18n.text(o.productTitle)}</strong><span class="status-pill">${o.status}</span></div>
                <p class="muted-sm">原價 NT$${o.originalPrice} → 出價 <strong>NT$${o.offerPrice}</strong> ・ ${o.buyerName}：${o.note || "無備註"}</p>
                <div class="order-actions">
                  ${o.status === "pending" && o.sellerId === me.id ? `
                    <button class="btn btn-primary btn-sm" onclick="MeguriStore.updateOfferStatus('${o.id}','accepted'); MeguriApp.toast('已接受議價'); MeguriApp.renderCurrentView();">接受出價</button>
                    <button class="btn btn-outline btn-sm" onclick="MeguriStore.updateOfferStatus('${o.id}','rejected'); MeguriApp.renderCurrentView();">拒絕</button>
                  ` : ""}
                  ${o.status === "accepted" && o.buyerId === me.id ? `
                    <button class="btn btn-primary btn-sm" onclick="MeguriStore.addToCart('${o.productId}',1,${o.offerPrice}); MeguriApp.refreshChrome(); MeguriApp.openCartDrawer();">以議價 NT$${o.offerPrice} 加入購物車</button>
                  ` : ""}
                </div>
              </div>
            `).join("") || `<p class="muted-sm">尚無議價紀錄。</p>`}
          </div>
        `;
      }

      case "following": {
        const sellers = MeguriStore.db.following.map(id => MeguriStore.getUser(id)).filter(Boolean);
        return `
          <div class="panel-card">
            <h3>${t("tabFollowing")} (${sellers.length})</h3>
            <div class="sellers-grid">
              ${sellers.map(s => MeguriApp.renderSellerMiniCard(s)).join("") || `<p class="muted-sm">尚未追蹤任何賣家。</p>`}
            </div>
          </div>
        `;
      }

      case "seller_dash": {
        const myProds = MeguriStore.db.products.filter(p => p.sellerId === me.id);
        const mySales = MeguriStore.db.orders.filter(o => o.sellerId === me.id);
        const rev = mySales.filter(o => o.status !== "cancelled" && o.status !== "refunded").reduce((s, o) => s + o.total, 0);
        return `
          <div class="kpi-grid">
            <div class="kpi-card"><span>上架商品數</span><strong>${myProds.length}</strong></div>
            <div class="kpi-card"><span>累計收到訂單</span><strong>${mySales.length}</strong></div>
            <div class="kpi-card"><span>累計銷售金額</span><strong>NT$ ${rev.toLocaleString()}</strong></div>
            <div class="kpi-card"><span>賣家評分</span><strong>${me.rating} ★</strong></div>
          </div>
          <div class="panel-card" style="margin-top:1.25rem;">
            <h3>快速操作</h3>
            <div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:.75rem;">
              <button class="btn btn-primary btn-sm" onclick="MeguriViews.memberTab='seller_publish'; MeguriApp.renderCurrentView();">＋ 上架新商品</button>
              <button class="btn btn-outline btn-sm" onclick="MeguriViews.memberTab='seller_orders'; MeguriApp.renderCurrentView();">處理待出貨訂單</button>
            </div>
          </div>
        `;
      }

      case "seller_publish": {
        const editProd = this.editingProductId ? MeguriStore.getProduct(this.editingProductId) : null;
        const selectedCat = editProd ? editProd.category : MeguriStore.db.categories[0].id;
        const catObj = MeguriStore.getCategory(selectedCat) || MeguriStore.db.categories[0];
        return `
          <div class="panel-card">
            <h3>${editProd ? "編輯商品資訊" : "上架新二手商品"}</h3>
            <form id="publishForm" onsubmit="MeguriViews.handlePublishSubmit(event)">
              <div class="form-row-2">
                <div class="form-group"><label class="form-label">商品名稱 *</label><input name="title" class="form-input" required value="${editProd ? editProd.title : ""}" placeholder="例：COPIC 麥克筆 12 色組"></div>
                <div class="form-group"><label class="form-label">成色標籤 *</label><select name="condition" class="form-input">${MEGURI_CONDITIONS.map(c => `<option ${editProd?.condition === c.label ? "selected" : ""}>${c.label}</option>`).join("")}</select></div>
              </div>
              <div class="form-row-2">
                <div class="form-group">
                  <label class="form-label">主分類 *</label>
                  <select name="category" id="pubCatSel" class="form-input" onchange="MeguriViews.updatePublishSubcats(this.value)">
                    ${MeguriStore.db.categories.map(c => `<option value="${c.id}" ${selectedCat === c.id ? "selected" : ""}>${c.name}</option>`).join("")}
                  </select>
                </div>
                <div class="form-group">
                  <label class="form-label">子分類</label>
                  <select name="subcategory" id="pubSubSel" class="form-input">
                    ${catObj.subcategories.map(s => `<option value="${s.id}" ${editProd?.subcategory === s.id ? "selected" : ""}>${s.name}</option>`).join("")}
                  </select>
                </div>
              </div>
              <div id="beautySafetyFields" class="beauty-form-box" style="display:${selectedCat === "beauty" ? "block" : "none"};">
                <strong>⚠ ${t("beautyComplianceTitle")}</strong>
                <div class="form-row-2" style="margin-top:.5rem;">
                  <select name="isBrandNew" class="form-input"><option value="true">${t("beautyBrandNew")}</option><option value="false">${t("beautyUsed")}</option></select>
                  <select name="isOpened" class="form-input"><option value="false">${t("beautyUnopened")}</option><option value="true">${t("beautyOpened")}</option></select>
                </div>
                <div class="form-row-2" style="margin-top:.5rem;">
                  <input name="expiryDate" class="form-input" placeholder="保存期限（例：2028-06-30）" value="${editProd?.beautyMeta?.expiryDate || ""}">
                  <label class="checkbox-pill"><input type="checkbox" name="isPersonalHygiene" ${editProd?.beautyMeta?.isPersonalHygiene ? "checked" : ""}><span>屬於個人衛生用品（禁止已拆封）</span></label>
                </div>
              </div>
              <div class="form-row-2">
                <div class="form-group"><label class="form-label">售價 (NT$) *</label><input name="price" type="number" min="1" class="form-input" required value="${editProd ? editProd.price : ""}"></div>
                <div class="form-group"><label class="form-label">原價 (NT$)</label><input name="originalPrice" type="number" min="1" class="form-input" value="${editProd ? editProd.originalPrice : ""}"></div>
              </div>
              <div class="form-row-2">
                <div class="form-group"><label class="form-label">庫存數量</label><input name="stock" type="number" min="1" class="form-input" value="${editProd ? editProd.stock : 1}"></div>
                <div class="form-group"><label class="form-label">所在地</label><select name="location" class="form-input">${MEGURI_LOCATIONS.map(l => `<option ${(editProd?.location || me.location) === l ? "selected" : ""}>${l}</option>`).join("")}</select></div>
              </div>
              <div class="form-group">
                <label class="form-label">上傳多張商品真實照片（可選 1～3 張，留空將自動配對日系插畫）</label>
                <input type="file" accept="image/*" multiple class="form-input" style="padding-top:.55rem;" onchange="MeguriViews.handlePhotoUpload(this.files)">
                <div id="uploadPreviewRow" class="upload-preview-row"></div>
              </div>
              <div class="form-group"><label class="form-label">詳細介紹與瑕疵說明 *</label><textarea name="description" class="form-input" rows="3" style="height:auto;padding:.75rem;" required>${editProd ? editProd.description : ""}</textarea></div>
              <div style="display:flex;gap:1.25rem;flex-wrap:wrap;margin-bottom:1rem;">
                <label class="checkbox-pill"><input type="checkbox" name="allowBarter" ${editProd?.allowBarter ? "checked" : ""}><span>開放以物換物</span></label>
                <label class="checkbox-pill"><input type="checkbox" name="allowOffer" ${editProd?.allowOffer !== false ? "checked" : ""}><span>開放議價出價</span></label>
                <label class="checkbox-pill"><input type="checkbox" name="campusMeetup" ${editProd?.campusMeetup !== false ? "checked" : ""}><span>支援校園面交</span></label>
              </div>
              <button class="btn btn-primary" type="submit">${editProd ? "儲存修改" : "確認上架商品"}</button>
            </form>
          </div>
        `;
      }

      case "seller_listings": {
        const list = MeguriStore.db.products.filter(p => p.sellerId === me.id);
        return `
          <div class="panel-card">
            <h3>${t("tabSellerListings")} (${list.length})</h3>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>商品</th><th>價格</th><th>庫存</th><th>狀態</th><th>操作</th></tr></thead>
                <tbody>
                  ${list.map(p => `
                    <tr>
                      <td><strong>${p.title}</strong><div class="muted-xs">${p.categoryName} / ${p.condition}</div></td>
                      <td>NT$ ${p.price}</td>
                      <td>${p.stock}</td>
                      <td><span class="status-pill">${MeguriI18n.tradeLabel(p.tradeStatus)}</span></td>
                      <td style="white-space:nowrap;">
                        <button class="mini-btn" onclick="MeguriViews.editingProductId='${p.id}'; MeguriViews.memberTab='seller_publish'; MeguriApp.renderCurrentView();">編輯</button>
                        <button class="mini-btn" onclick="MeguriStore.updateProduct('${p.id}',{tradeStatus:'${p.tradeStatus === "suspended" ? "available" : "suspended"}'}); MeguriApp.renderCurrentView();">${p.tradeStatus === "suspended" ? "重新上架" : "下架"}</button>
                        <button class="mini-btn danger" onclick="if(confirm('確定刪除此商品？')){MeguriStore.deleteProduct('${p.id}'); MeguriApp.renderCurrentView();}">刪除</button>
                      </td>
                    </tr>
                  `).join("") || `<tr><td colspan="5">尚無上架商品。</td></tr>`}
                </tbody>
              </table>
            </div>
          </div>
        `;
      }

      case "seller_orders": {
        const list = MeguriStore.db.orders.filter(o => o.sellerId === me.id);
        return `
          <div class="panel-card">
            <h3>${t("tabSellerOrders")} (${list.length})</h3>
            ${list.map(o => `
              <div class="order-card">
                <div class="order-head"><strong>${o.id}</strong><span class="muted-xs">買家：${o.buyerName}</span><span class="status-pill">${MeguriI18n.orderLabel(o.status)}</span></div>
                <div class="order-items-mini">${o.items.map(it => `<div>${it.title} × ${it.qty}</div>`).join("")}</div>
                <div class="order-foot"><span class="muted-sm">${o.recipient.method}：${o.recipient.address}</span><strong>NT$ ${o.total}</strong></div>
                <div class="order-actions">
                  ${o.status === "pending_shipment" ? `
                    <button class="btn btn-primary btn-sm" onclick="MeguriStore.updateOrderStatus('${o.id}','shipping'); MeguriApp.toast('已更新為運送中'); MeguriApp.renderCurrentView();">接受並標記出貨</button>
                    <button class="btn btn-outline btn-sm" onclick="MeguriStore.updateOrderStatus('${o.id}','cancelled'); MeguriApp.toast('已婉拒並取消訂單'); MeguriApp.renderCurrentView();">拒絕訂單</button>
                  ` : ""}
                  ${o.status === "shipping" ? `<button class="btn btn-primary btn-sm" onclick="MeguriStore.updateOrderStatus('${o.id}','delivered'); MeguriApp.toast('已標記已送達'); MeguriApp.renderCurrentView();">標記已送達</button>` : ""}
                </div>
              </div>
            `).join("") || `<p class="muted-sm">目前尚無賣家訂單。</p>`}
          </div>
        `;
      }
    }
    return "";
  },

  updatePublishSubcats(catId) {
    const cat = MeguriStore.getCategory(catId);
    const subSel = document.getElementById("pubSubSel");
    if (subSel && cat) subSel.innerHTML = cat.subcategories.map(s => `<option value="${s.id}">${s.name}</option>`).join("");
    const beautyBox = document.getElementById("beautySafetyFields");
    if (beautyBox) beautyBox.style.display = catId === "beauty" ? "block" : "none";
  },

  handlePhotoUpload(files) {
    this.uploadImages = [];
    const preview = document.getElementById("uploadPreviewRow");
    if (!files || !files.length) return;
    Array.from(files).slice(0, 3).forEach(file => {
      const reader = new FileReader();
      reader.onload = e => {
        this.uploadImages.push(e.target.result);
        if (preview) {
          preview.innerHTML = this.uploadImages.map(src => `<img src="${src}" class="upload-thumb">`).join("");
        }
      };
      reader.readAsDataURL(file);
    });
  },

  handlePublishSubmit(e) {
    e.preventDefault();
    const f = e.target;
    const cat = f.category.value;
    const payload = {
      title: f.title.value,
      category: cat,
      subcategory: f.subcategory.value,
      condition: f.condition.value,
      price: f.price.value,
      originalPrice: f.originalPrice.value,
      stock: f.stock.value,
      location: f.location.value,
      description: f.description.value,
      allowBarter: f.allowBarter.checked,
      allowOffer: f.allowOffer.checked,
      campusMeetup: f.campusMeetup.checked,
      images: this.uploadImages.length > 0 ? this.uploadImages : undefined
    };
    if (cat === "beauty") {
      payload.beautyMeta = {
        isBrandNew: f.isBrandNew.value === "true",
        isOpened: f.isOpened.value === "true",
        expiryDate: f.expiryDate.value.trim(),
        isPersonalHygiene: f.isPersonalHygiene.checked
      };
    }
    const res = this.editingProductId
      ? MeguriStore.updateProduct(this.editingProductId, payload)
      : MeguriStore.publishProduct(payload);
    if (!res.ok) {
      MeguriApp.toast(res.error);
      return;
    }
    this.editingProductId = null;
    this.uploadImages = [];
    this.memberTab = "seller_listings";
    MeguriApp.toast("商品已成功儲存並同步更新！");
    MeguriApp.renderCurrentView();
  },

  // ===================== 8. 管理員後台 =====================
  renderAdmin(container) {
    const t = k => MeguriI18n.t(k);
    const tabs = [
      ["overview", t("adminOverview"), "pie-chart"],
      ["products", t("adminProducts"), "package"],
      ["members", t("adminMembers"), "users"],
      ["orders", t("adminOrders"), "shopping-cart"],
      ["categories", t("adminCategories"), "layout-grid"],
      ["disputes", t("adminDisputes"), "scale"],
      ["reports", t("adminReports"), "flag"]
    ];

    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="page-head" style="text-align:left;">
            <span class="section-eyebrow">ADMIN CONSOLE ・ 營運管理後台</span>
            <h1>${t("adminTitle")}</h1>
            <p class="muted-sm">目前儲存模式：${MeguriStore.apiConnected ? "本機 REST API (data/db.json 持久同步)" : "瀏覽器 localStorage 持久儲存"}</p>
          </div>
          <div class="member-layout">
            <nav class="member-tabs">
              ${tabs.map(([id, label, icon]) => `
                <button class="member-tab ${this.adminTab === id ? "active" : ""}" onclick="MeguriViews.adminTab='${id}'; MeguriApp.renderCurrentView();">
                  <i data-lucide="${icon}" style="width:16px;height:16px;"></i><span>${label}</span>
                </button>
              `).join("")}
              <button class="member-tab" style="margin-top:1rem;color:#B85D43;" onclick="if(confirm('確定還原所有示範初始資料？')){MeguriStore.resetDemoData(); MeguriApp.toast('已還原初始資料'); MeguriApp.refreshChrome(); MeguriApp.renderCurrentView();}">
                <i data-lucide="rotate-ccw" style="width:16px;height:16px;"></i><span>還原示範資料</span>
              </button>
            </nav>
            <div class="member-panel">${this.renderAdminPanel()}</div>
          </div>
        </div>
      </section>
    `;
    lucide.createIcons();
  },

  renderAdminPanel() {
    const db = MeguriStore.db;
    switch (this.adminTab) {
      case "overview": {
        const gmv = db.orders.filter(o => !["cancelled", "refunded"].includes(o.status)).reduce((s, o) => s + o.total, 0);
        const catCounts = db.categories.map(c => ({
          name: c.name.slice(0, 4),
          count: db.products.filter(p => p.category === c.id).length,
          color: c.accent || "#826B54"
        }));
        const maxC = Math.max(1, ...catCounts.map(x => x.count));
        return `
          <div class="kpi-grid">
            <div class="kpi-card"><span>全站商品總數</span><strong>${db.products.length}</strong></div>
            <div class="kpi-card"><span>會員與賣家數</span><strong>${db.users.length}</strong></div>
            <div class="kpi-card"><span>訂單總金額</span><strong>NT$ ${gmv.toLocaleString()}</strong></div>
            <div class="kpi-card"><span>待處理檢舉/糾紛</span><strong>${db.reports.filter(r => r.status === "open").length + db.orders.filter(o => ["refund_requested", "disputed"].includes(o.status)).length}</strong></div>
          </div>
          <div class="panel-card" style="margin-top:1.25rem;">
            <h3>各分類商品數量分布</h3>
            <div class="admin-bar-chart">
              ${catCounts.map(c => `
                <div class="bar-col">
                  <span class="bar-val">${c.count}</span>
                  <div class="bar-fill" style="height:${Math.round((c.count / maxC) * 140)}px;background:${c.color};"></div>
                  <span class="bar-label">${c.name}</span>
                </div>
              `).join("")}
            </div>
          </div>
        `;
      }

      case "products":
        return `
          <div class="panel-card">
            <h3>管理所有商品 (${db.products.length})</h3>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>ID</th><th>商品名稱</th><th>分類</th><th>價格</th><th>狀態</th><th>操作</th></tr></thead>
                <tbody>
                  ${db.products.map(p => `
                    <tr>
                      <td class="muted-xs">${p.id}</td>
                      <td>${p.title}</td>
                      <td>${p.categoryName}</td>
                      <td>NT$${p.price}</td>
                      <td><span class="status-pill">${MeguriI18n.tradeLabel(p.tradeStatus)}</span></td>
                      <td style="white-space:nowrap;">
                        <button class="mini-btn" onclick="MeguriStore.updateProduct('${p.id}',{tradeStatus:'${p.tradeStatus === "suspended" ? "available" : "suspended"}'}); MeguriApp.renderCurrentView();">${p.tradeStatus === "suspended" ? "上架" : "下架"}</button>
                        <button class="mini-btn danger" onclick="MeguriStore.deleteProduct('${p.id}'); MeguriApp.renderCurrentView();">刪除</button>
                      </td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        `;

      case "members":
        return `
          <div class="panel-card">
            <h3>管理會員 (${db.users.length})</h3>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>姓名</th><th>學校 / 科系</th><th>身分</th><th>狀態</th><th>操作</th></tr></thead>
                <tbody>
                  ${db.users.map(u => `
                    <tr>
                      <td><strong>${u.name}</strong><div class="muted-xs">${u.email}</div></td>
                      <td>${u.school} / ${u.department}</td>
                      <td>${u.role}</td>
                      <td><span class="status-pill">${u.suspended ? "停權中" : "正常"}</span></td>
                      <td>${u.role !== "admin" ? `<button class="mini-btn" onclick="const usr=MeguriStore.getUser('${u.id}'); usr.suspended=!usr.suspended; MeguriStore.save(); MeguriApp.renderCurrentView();">${u.suspended ? "解除停權" : "停權"}</button>` : "-"}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        `;

      case "orders":
        return `
          <div class="panel-card">
            <h3>全部訂單 (${db.orders.length})</h3>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>訂單編號</th><th>買家 / 賣家</th><th>金額</th><th>狀態</th><th>快速更新</th></tr></thead>
                <tbody>
                  ${db.orders.map(o => `
                    <tr>
                      <td><strong>${o.id}</strong><div class="muted-xs">${o.date}</div></td>
                      <td>${o.buyerName} ← ${o.sellerName}</td>
                      <td>NT$${o.total}</td>
                      <td><span class="status-pill">${MeguriI18n.orderLabel(o.status)}</span></td>
                      <td>
                        <select class="sort-select" style="height:32px;min-width:120px;font-size:.78rem;" onchange="MeguriStore.updateOrderStatus('${o.id}',this.value); MeguriApp.renderCurrentView();">
                          ${MEGURI_ORDER_STATUS.map(s => `<option value="${s.id}" ${o.status === s.id ? "selected" : ""}>${s.label}</option>`).join("")}
                        </select>
                      </td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        `;

      case "categories":
        return `
          <div class="panel-card">
            <h3>管理商品分類 (${db.categories.length})</h3>
            <form style="display:flex;gap:.5rem;margin-bottom:1rem;" onsubmit="event.preventDefault(); if(this.cat.value.trim()){MeguriStore.addCategory(this.cat.value); MeguriApp.renderCurrentView();}">
              <input name="cat" class="form-input" placeholder="新增主分類名稱..." style="max-width:260px;">
              <button class="btn btn-primary btn-sm" type="submit">＋ 新增分類</button>
            </form>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>分類</th><th>子分類數量</th><th>新增子分類</th></tr></thead>
                <tbody>
                  ${db.categories.map(c => `
                    <tr>
                      <td><strong>${c.name}</strong></td>
                      <td>${c.subcategories.length} 項</td>
                      <td>
                        <form style="display:flex;gap:.4rem;" onsubmit="event.preventDefault(); if(this.sub.value.trim()){MeguriStore.addSubcategory('${c.id}',this.sub.value); MeguriApp.renderCurrentView();}">
                          <input name="sub" class="form-input" style="height:32px;max-width:160px;" placeholder="子分類名稱">
                          <button class="mini-btn" type="submit">新增</button>
                        </form>
                      </td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        `;

      case "disputes": {
        const list = db.orders.filter(o => ["refund_requested", "disputed"].includes(o.status));
        return `
          <div class="panel-card">
            <h3>退款與交易糾紛處理 (${list.length})</h3>
            ${list.map(o => `
              <div class="order-card">
                <div class="order-head"><strong>${o.id}</strong><span class="status-pill">${MeguriI18n.orderLabel(o.status)}</span></div>
                <p class="muted-sm">買家：${o.buyerName} / 賣家：${o.sellerName} / 金額：NT$${o.total}</p>
                <p style="margin:.4rem 0;">原因說明：${o.disputeReason || "買家申請退款處理中"}</p>
                <div class="order-actions">
                  <button class="btn btn-primary btn-sm" onclick="MeguriStore.updateOrderStatus('${o.id}','refunded'); MeguriApp.toast('已核准退款'); MeguriApp.renderCurrentView();">核准退款</button>
                  <button class="btn btn-outline btn-sm" onclick="MeguriStore.updateOrderStatus('${o.id}','completed'); MeguriApp.toast('已協調結案'); MeguriApp.renderCurrentView();">協調結案</button>
                </div>
              </div>
            `).join("") || `<p class="muted-sm">目前無待處理的退款或糾紛。</p>`}
          </div>
        `;
      }

      case "reports":
        return `
          <div class="panel-card">
            <h3>商品檢舉管理 (${db.reports.length})</h3>
            ${db.reports.map(r => `
              <div class="order-card">
                <div class="order-head"><strong>${r.productTitle}</strong><span class="status-pill">${r.status === "open" ? "待處理" : "已結案"}</span></div>
                <p class="muted-sm">${r.date} ・ 檢舉人：${r.reporterName} ・ 原因：${r.reason}</p>
                ${r.status === "open" ? `
                  <div class="order-actions">
                    <button class="btn btn-outline btn-sm" onclick="MeguriStore.updateProduct('${r.productId}',{tradeStatus:'suspended'}); const rp=MeguriStore.db.reports.find(x=>x.id==='${r.id}'); if(rp) rp.status='resolved'; MeguriStore.save(); MeguriApp.renderCurrentView();">下架該商品</button>
                    <button class="btn btn-primary btn-sm" onclick="const rp=MeguriStore.db.reports.find(x=>x.id==='${r.id}'); if(rp) rp.status='resolved'; MeguriStore.save(); MeguriApp.renderCurrentView();">標記已處理</button>
                  </div>
                ` : ""}
              </div>
            `).join("") || `<p class="muted-sm">目前無檢舉紀錄。</p>`}
          </div>
        `;
    }
    return "";
  }
};
