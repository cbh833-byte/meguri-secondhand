/**
 * 巡日選物 MEGURI - 動漫與 K-pop 收藏專區、小卡交換市集、二手衣櫃、想要清單、降價通知、時間軸、主題交換市集
 */

window.MeguriCollections = {
  animeSub: "all",
  animeChar: "all",
  kpopSub: "all",
  kpopMember: "all",
  kpopAlbum: "all",
  kpopVersion: "all",
  kpopPcType: "all",
  kpopBenefit: "all",
  kpopCond: "all",
  kpopMaxPrice: "",
  activeSwapTheme: "all",
  page: 1,
  pageSize: 24,

  // ===== 1. 收藏專區首頁 (#/collections) — 10 大區塊 =====
  renderHome(container) {
    const allCol = MeguriStore.db.products.filter(p => p.category === "collectibles" && p.tradeStatus !== "suspended");
    const bleach = allCol.filter(p => p.franchise === "bleach");
    const svt = allCol.filter(p => p.franchise === "seventeen");
    const twice = allCol.filter(p => p.franchise === "twice");
    const hotPcs = allCol.filter(p => p.photocardMeta).sort((a, b) => b.likes - a.likes);
    const concerts = allCol.filter(p => p.subcategory === "concert-merch" || p.subcategory === "lightstick");
    const albums = allCol.filter(p => p.subcategory === "album");
    const plushChar = allCol.filter(p => ["plush", "figure", "acrylic-stand", "keychain"].includes(p.subcategory));
    const latest = [...allCol].sort((a, b) => (b.listedDate || "").localeCompare(a.listedDate || ""));
    const hotChar = allCol.filter(p => p.collectionType === "anime").sort((a, b) => b.views - a.views);

    const shelf = (title, items, link, badge) => `
      <section class="home-shelf">
        <div class="container">
          <div class="shelf-head">
            <div><span class="shelf-badge">${badge}</span><h2>${title} <small class="muted-sm">(${items.length})</small></h2></div>
            <a href="${link}" class="shelf-more">查看更多 →</a>
          </div>
          <div class="product-grid product-grid-4">
            ${items.slice(0, 8).map(p => MeguriApp.renderProductCard(p)).join("")}
          </div>
        </div>
      </section>
    `;

    container.innerHTML = `
      <section class="collection-hero">
        <div class="container">
          <span class="hanko-stamp">收藏專區</span>
          <h1>動漫 ＆ K-pop 官方與同好收藏市集</h1>
          <p>收錄超過 <strong>${allCol.length}</strong> 件獨立收藏品：BLEACH 死神、柯南、咒術、航海王、鬼滅、排球少年，以及 SEVENTEEN（13 位成員）、TWICE（9 位成員）與其他團體。<br>所有展示圖均誠實標示為規格示意圖或同人創作，絕不使用 AI 假人臉與假專輯。</p>
          <div class="collection-quick-links">
            <a href="#/anime/bleach" class="btn btn-primary btn-sm">BLEACH 死神 (${bleach.length})</a>
            <a href="#/kpop/seventeen" class="btn btn-outline btn-sm">SEVENTEEN (${svt.length})</a>
            <a href="#/kpop/twice" class="btn btn-outline btn-sm">TWICE (${twice.length})</a>
            <a href="#/pc-swap" class="btn btn-dark btn-sm">小卡與周邊交換市集</a>
          </div>
          <div class="series-nav-strip">
            ${MEGURI_ANIME_SERIES.map(s => `<a href="#/anime/${s.id}" class="mini-chip">${s.name}</a>`).join("")}
            ${MEGURI_KPOP_GROUPS.map(g => `<a href="#/kpop/${g.id}" class="mini-chip">${g.name}</a>`).join("")}
          </div>
        </div>
      </section>

      ${shelf("1. BLEACH 死神精選", bleach, "#/anime/bleach", "BLEACH")}
      ${shelf("2. SEVENTEEN 精選", svt, "#/kpop/seventeen", "SEVENTEEN")}
      ${shelf("3. TWICE 精選", twice, "#/kpop/twice", "TWICE")}
      ${shelf("4. 本週熱門小卡", hotPcs, "#/kpop/seventeen", "PHOTOCARD")}
      ${shelf("5. 演唱會周邊與應援棒", concerts, "#/kpop/seventeen", "CONCERT")}
      ${shelf("6. 官方專輯收藏", albums, "#/kpop/twice", "ALBUM")}
      ${shelf("7. 娃娃及角色周邊", plushChar, "#/anime/bleach", "CHARM & FIGURE")}
      <section class="home-shelf home-shelf-soft">
        <div class="container">
          <div class="shelf-head">
            <div><span class="shelf-badge">FAN SWAP</span><h2>8. 粉絲交換市集</h2></div>
            <a href="#/pc-swap" class="shelf-more">前往交換大廳 →</a>
          </div>
          <div class="barter-list">
            ${(MeguriStore.db.pcSwaps || []).slice(0, 3).map(s => this.renderPcSwapCard(s)).join("")}
          </div>
        </div>
      </section>
      ${shelf("9. 最新收藏商品", latest, "#/catalog/collectibles", "NEW ARRIVALS")}
      ${shelf("10. 熱門角色周邊", hotChar, "#/anime/bleach", "ANIME PICKS")}
    `;
    lucide.createIcons();
  },

  // ===== 2. 動漫專屬頁面 (#/anime/:series) =====
  renderAnime(container, seriesId = "bleach") {
    const ser = MEGURI_ANIME_SERIES.find(s => s.id === seriesId) || MEGURI_ANIME_SERIES[0];
    const itemsAll = MeguriStore.db.products.filter(p => p.collectionType === "anime" && p.franchise === ser.id && p.tradeStatus !== "suspended");
    const filtered = itemsAll.filter(p => {
      if (this.animeSub !== "all") {
        const matchSub = p.subcategory === this.animeSub || (this.animeSub === "official-merch" && p.subcategory === "anime-merch");
        if (!matchSub) return false;
      }
      if (this.animeChar !== "all" && p.characterOrMember !== this.animeChar) return false;
      return true;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    const curPage = Math.min(this.page, totalPages);
    const pageItems = filtered.slice((curPage - 1) * this.pageSize, curPage * this.pageSize);

    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <button class="btn-back" onclick="MeguriApp.navigate('#/collections')">← 返回收藏專區</button>
          <div class="dept-hero-banner" style="border-left:4px solid ${ser.accent};">
            <div>
              <span class="eco-stamp" style="border-color:${ser.accent};color:${ser.accent};background:${ser.accent}12;">${ser.nameJp}</span>
              <h1>${ser.name} 專屬收藏館</h1>
              <p class="muted-sm">${ser.tagline}</p>
            </div>
            <div class="dept-hero-stats"><strong>${itemsAll.length}</strong><span>件商品</span></div>
          </div>

          <div class="category-pills" style="margin:1.25rem 0;">
            ${MEGURI_ANIME_SERIES.map(s => `<button class="cat-pill ${s.id === ser.id ? "active" : ""}" onclick="MeguriCollections.animeSub='all';MeguriCollections.animeChar='all';MeguriCollections.page=1;MeguriApp.navigate('#/anime/${s.id}');">${s.name}</button>`).join("")}
          </div>

          <div class="filter-toolbar">
            <div class="muted-sm" style="margin-bottom:.4rem;">商品分類（10 大類）：</div>
            <div class="subcat-pills" style="margin-top:0;padding-top:0;border:none;">
              <button class="mini-chip ${this.animeSub === "all" ? "active" : ""}" onclick="MeguriCollections.animeSub='all';MeguriCollections.page=1;MeguriApp.renderCurrentView();">全部</button>
              ${MEGURI_ANIME_SUBCATEGORIES.map(sc => `<button class="mini-chip ${this.animeSub === sc.id ? "active" : ""}" onclick="MeguriCollections.animeSub='${sc.id}';MeguriCollections.page=1;MeguriApp.renderCurrentView();">${sc.name}</button>`).join("")}
            </div>
            <div class="muted-sm" style="margin:.85rem 0 .4rem;">角色搜尋篩選：</div>
            <div class="subcat-pills" style="margin-top:0;padding-top:0;border:none;">
              <button class="mini-chip ${this.animeChar === "all" ? "active" : ""}" onclick="MeguriCollections.animeChar='all';MeguriCollections.page=1;MeguriApp.renderCurrentView();">全部角色</button>
              ${ser.characters.map(ch => `<button class="mini-chip ${this.animeChar === ch ? "active" : ""}" onclick="MeguriCollections.animeChar='${ch}';MeguriCollections.page=1;MeguriApp.renderCurrentView();">${ch}</button>`).join("")}
            </div>
          </div>

          <div class="beauty-alert" style="margin-bottom:1.25rem;">
            誠實標示原則：所有「非官方同人創作」均明確標註，絕不冒充官方商品；展示卡為規格示意，購買前可私訊賣家確認實拍。
          </div>

          <div class="product-grid product-grid-4">
            ${pageItems.map(p => MeguriApp.renderProductCard(p)).join("") || `<div class="empty-state"><h3>此篩選暫無商品</h3></div>`}
          </div>
          ${MeguriApp.renderPagination(curPage, totalPages, "MeguriCollections.page=PAGE; MeguriApp.renderCurrentView();")}
        </div>
      </section>
    `;
    lucide.createIcons();
  },

  // ===== 3. K-pop 專屬頁面 (#/kpop/:group) — 含專輯版本與成員篩選 =====
  renderKpop(container, groupId = "seventeen") {
    const grp = MEGURI_KPOP_GROUPS.find(g => g.id === groupId) || MEGURI_KPOP_GROUPS[0];
    const itemsAll = MeguriStore.db.products.filter(p => p.collectionType === "kpop" && p.franchise === grp.id && p.tradeStatus !== "suspended");
    const filtered = itemsAll.filter(p => {
      if (this.kpopSub !== "all" && p.subcategory !== this.kpopSub) return false;
      if (this.kpopMember !== "all" && p.memberName !== this.kpopMember) return false;
      if (this.kpopAlbum !== "all" && p.albumName !== this.kpopAlbum) return false;
      if (this.kpopVersion !== "all" && p.version !== this.kpopVersion) return false;
      if (this.kpopPcType !== "all" && p.photocardMeta?.photocardType !== this.kpopPcType) return false;
      if (this.kpopBenefit !== "all" && p.benefitType !== this.kpopBenefit) return false;
      if (this.kpopCond !== "all" && p.condition !== this.kpopCond) return false;
      if (this.kpopMaxPrice && p.price > Number(this.kpopMaxPrice)) return false;
      return true;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / this.pageSize));
    const curPage = Math.min(this.page, totalPages);
    const pageItems = filtered.slice((curPage - 1) * this.pageSize, curPage * this.pageSize);

    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <button class="btn-back" onclick="MeguriApp.navigate('#/collections')">← 返回收藏專區</button>
          <div class="dept-hero-banner" style="border-left:4px solid ${grp.accent};">
            <div>
              <span class="eco-stamp" style="border-color:${grp.accent};color:${grp.accent};background:${grp.accent}12;">${grp.nameKr}</span>
              <h1>${grp.name} 專屬收藏與小卡篩選館</h1>
              <p class="muted-sm">${grp.tagline}</p>
            </div>
            <div style="display:flex;gap:.75rem;align-items:center;">
              <a href="#/pc-swap" class="btn btn-primary btn-sm">前往小卡交換</a>
              <div class="dept-hero-stats"><strong>${itemsAll.length}</strong><span>件商品</span></div>
            </div>
          </div>

          <div class="category-pills" style="margin:1.25rem 0;">
            ${MEGURI_KPOP_GROUPS.map(g => `<button class="cat-pill ${g.id === grp.id ? "active" : ""}" onclick="MeguriCollections.resetKpopFilters(); MeguriApp.navigate('#/kpop/${g.id}');">${g.name}</button>`).join("")}
          </div>

          <div class="filter-toolbar">
            <div class="muted-sm" style="margin-bottom:.4rem;">分類：</div>
            <div class="subcat-pills" style="margin-top:0;padding-top:0;border:none;">
              <button class="mini-chip ${this.kpopSub === "all" ? "active" : ""}" onclick="MeguriCollections.kpopSub='all';MeguriCollections.page=1;MeguriApp.renderCurrentView();">全部</button>
              ${MEGURI_KPOP_SUBCATEGORIES.map(sc => `<button class="mini-chip ${this.kpopSub === sc.id ? "active" : ""}" onclick="MeguriCollections.kpopSub='${sc.id}';MeguriCollections.page=1;MeguriApp.renderCurrentView();">${sc.name}</button>`).join("")}
            </div>

            <div class="muted-sm" style="margin:.85rem 0 .4rem;">成員篩選（${grp.members.length} 位）：</div>
            <div class="subcat-pills" style="margin-top:0;padding-top:0;border:none;">
              <button class="mini-chip ${this.kpopMember === "all" ? "active" : ""}" onclick="MeguriCollections.kpopMember='all';MeguriCollections.page=1;MeguriApp.renderCurrentView();">全部成員</button>
              ${grp.members.map(m => `<button class="mini-chip ${this.kpopMember === m ? "active" : ""}" onclick="MeguriCollections.kpopMember='${m}';MeguriCollections.page=1;MeguriApp.renderCurrentView();">${m}</button>`).join("")}
            </div>

            <div class="advanced-filter-row">
              <select class="mini-select" onchange="MeguriCollections.kpopAlbum=this.value;MeguriCollections.page=1;MeguriApp.renderCurrentView();">
                <option value="all">專輯名稱：全部</option>
                ${grp.albums.map(a => `<option value="${a}" ${this.kpopAlbum === a ? "selected" : ""}>${a}</option>`).join("")}
              </select>
              <select class="mini-select" onchange="MeguriCollections.kpopVersion=this.value;MeguriCollections.page=1;MeguriApp.renderCurrentView();">
                <option value="all">專輯版本：全部</option>
                ${MEGURI_KPOP_VERSIONS.map(v => `<option value="${v}" ${this.kpopVersion === v ? "selected" : ""}>${v}</option>`).join("")}
              </select>
              <select class="mini-select" onchange="MeguriCollections.kpopPcType=this.value;MeguriCollections.page=1;MeguriApp.renderCurrentView();">
                <option value="all">小卡類型：全部</option>
                ${MEGURI_PHOTOCARD_TYPES.map(v => `<option value="${v}" ${this.kpopPcType === v ? "selected" : ""}>${v}</option>`).join("")}
              </select>
              <select class="mini-select" onchange="MeguriCollections.kpopBenefit=this.value;MeguriCollections.page=1;MeguriApp.renderCurrentView();">
                <option value="all">特典類型：全部</option>
                ${MEGURI_BENEFIT_TYPES.map(v => `<option value="${v}" ${this.kpopBenefit === v ? "selected" : ""}>${v}</option>`).join("")}
              </select>
              <select class="mini-select" onchange="MeguriCollections.kpopCond=this.value;MeguriCollections.page=1;MeguriApp.renderCurrentView();">
                <option value="all">成色：全部</option>
                ${MEGURI_CONDITIONS.map(c => `<option value="${c.label}" ${this.kpopCond === c.label ? "selected" : ""}>${c.label}</option>`).join("")}
              </select>
              <input class="mini-input" type="number" placeholder="最高價" value="${this.kpopMaxPrice}" onchange="MeguriCollections.kpopMaxPrice=this.value;MeguriCollections.page=1;MeguriApp.renderCurrentView();">
              <button class="btn btn-outline btn-sm" onclick="MeguriCollections.resetKpopFilters(); MeguriApp.renderCurrentView();">重設</button>
            </div>
            <div class="muted-sm" style="margin-top:.6rem;">共找到 <strong>${filtered.length}</strong> 件商品</div>
          </div>

          <div class="product-grid product-grid-4">
            ${pageItems.map(p => MeguriApp.renderProductCard(p, true)).join("") || `<div class="empty-state"><h3>此條件暫無符合商品</h3></div>`}
          </div>
          ${MeguriApp.renderPagination(curPage, totalPages, "MeguriCollections.page=PAGE; MeguriApp.renderCurrentView();")}
        </div>
      </section>
    `;
    lucide.createIcons();
  },

  resetKpopFilters() {
    this.kpopSub = "all"; this.kpopMember = "all"; this.kpopAlbum = "all";
    this.kpopVersion = "all"; this.kpopPcType = "all"; this.kpopBenefit = "all";
    this.kpopCond = "all"; this.kpopMaxPrice = ""; this.page = 1;
  },

  // ===== 4. 小卡及周邊專屬交換市集 (#/pc-swap) =====
  renderPcSwap(container) {
    const swaps = MeguriStore.db.pcSwaps || [];
    const me = MeguriStore.getCurrentUser();
    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="page-head">
            <span class="section-eyebrow">FAN PHOTOCARD SWAP</span>
            <h1>小卡及周邊交換市集</h1>
            <p>例：SEVENTEEN Jeonghan 小卡 ⇄ Hoshi 小卡，或 TWICE Sana ⇄ Mina。支援直接交換、補差價交換與私訊討論。</p>
          </div>

          <div class="panel-card" style="margin-bottom:1.5rem;">
            <h3>＋ 發起小卡／周邊交換邀請</h3>
            <form onsubmit="MeguriCollections.handlePcSwapSubmit(event)">
              <div class="form-row-2">
                <div class="form-group"><label class="form-label">團體 / 作品</label><select name="group" class="form-input" onchange="MeguriCollections.updateSwapMemberOptions(this.value)"><option value="SEVENTEEN">SEVENTEEN</option><option value="TWICE">TWICE</option><option value="BLEACH">BLEACH 死神</option><option value="其他團體">其他團體</option></select></div>
                <div class="form-group"><label class="form-label">交換方式</label><select name="swapType" class="form-input"><option value="direct">直接交換 (1v1)</option><option value="cash_diff">交換並補差價</option></select></div>
              </div>
              <div class="form-row-2">
                <div class="form-group"><label class="form-label">我方提供成員／角色 *</label><input name="offeredMember" id="swapOfferMem" class="form-input" required placeholder="例：Jeonghan" value="Jeonghan"></div>
                <div class="form-group"><label class="form-label">希望交換成員／角色 *</label><input name="wantedMember" id="swapWantMem" class="form-input" required placeholder="例：Hoshi" value="Hoshi"></div>
              </div>
              <div class="form-row-2">
                <div class="form-group"><label class="form-label">我方商品名稱 *</label><input name="offeredTitle" class="form-input" required placeholder="例：SEVENTEEN Jeonghan FML 專卡"></div>
                <div class="form-group"><label class="form-label">希望收到商品名稱 *</label><input name="wantedTitle" class="form-input" required placeholder="例：SEVENTEEN Hoshi FML 專卡"></div>
              </div>
              <div class="form-row-2">
                <div class="form-group"><label class="form-label">差價（NT$，正數代表我方補）</label><input name="cashDiff" type="number" class="form-input" value="0"></div>
                <div class="form-group"><label class="form-label">運送與確認方式</label><input name="shipping" class="form-input" value="校園面交 / 雙向賣貨便（附硬卡套）"></div>
              </div>
              <button class="btn btn-primary" type="submit">送出粉絲交換邀請</button>
            </form>
          </div>

          <div class="sub-block-head"><h3>目前交換配對清單 (${swaps.length})</h3></div>
          <div class="barter-list">
            ${swaps.map(s => this.renderPcSwapCard(s, me)).join("")}
          </div>
        </div>
      </section>
    `;
    lucide.createIcons();
  },

  updateSwapMemberOptions(grp) {
    const off = document.getElementById("swapOfferMem");
    const wan = document.getElementById("swapWantMem");
    if (!off || !wan) return;
    if (grp === "TWICE") { off.value = "Sana"; wan.value = "Mina"; }
    else if (grp === "BLEACH") { off.value = "黑崎一護"; wan.value = "朽木露琪亞"; }
    else { off.value = "Jeonghan"; wan.value = "Hoshi"; }
  },

  handlePcSwapSubmit(e) {
    e.preventDefault();
    const f = e.target;
    const res = MeguriStore.createPcSwap({
      group: f.group.value, swapType: f.swapType.value,
      offeredMember: f.offeredMember.value, wantedMember: f.wantedMember.value,
      offeredTitle: f.offeredTitle.value, wantedTitle: f.wantedTitle.value,
      cashDiff: f.cashDiff.value, shipping: f.shipping.value
    });
    if (!res.ok) { MeguriApp.toast(res.error); return; }
    MeguriApp.toast("已發布交換邀請！");
    this.renderPcSwap(document.getElementById("appView"));
  },

  renderPcSwapCard(s, me = MeguriStore.getCurrentUser()) {
    const labelMap = { pending: "交換配對中", accepted: "已接受・待確認", rejected: "已婉拒", confirmed: "雙方已確認交換" };
    return `
      <div class="barter-card">
        <div class="barter-card-head">
          <span class="status-pill">${s.group} ・ ${labelMap[s.status] || s.status}</span>
          <span class="muted-xs">${s.date} ・ ${s.swapType === "direct" ? "直接 1v1" : "補差價交換"}</span>
        </div>
        <div class="barter-card-body">
          <div class="barter-side">
            <span class="muted-sm">出卡：{ ${s.offeredMember} }・${s.fromUserName}</span>
            <strong>${s.offeredTitle}</strong>
          </div>
          <div class="barter-arrow">⇄${s.cashDiff ? `<small>${s.cashDiff > 0 ? `+補$${s.cashDiff}` : `收$${Math.abs(s.cashDiff)}`}</small>` : ""}</div>
          <div class="barter-side">
            <span class="muted-sm">求卡：{ ${s.wantedMember} }・${s.toUserName}</span>
            <strong>${s.wantedTitle}</strong>
          </div>
        </div>
        <p class="barter-terms">卡況：${s.conditionNote} ｜ 運送：${s.shipping}</p>
        <div class="barter-actions">
          ${s.status === "pending" ? `
            <button class="btn btn-primary btn-sm" onclick="MeguriStore.updatePcSwapStatus('${s.id}','accepted'); MeguriApp.toast('已接受交換邀請'); MeguriApp.renderCurrentView();">接受交換</button>
            <button class="btn btn-outline btn-sm" onclick="MeguriStore.updatePcSwapStatus('${s.id}','rejected'); MeguriApp.renderCurrentView();">拒絕</button>
          ` : ""}
          ${s.status === "accepted" ? `<button class="btn btn-primary btn-sm" onclick="MeguriStore.updatePcSwapStatus('${s.id}','confirmed'); MeguriApp.toast('雙方已確認交換！'); MeguriApp.renderCurrentView();">確認雙方交換內容</button>` : ""}
          <button class="btn btn-outline btn-sm" onclick="MeguriApp.startChat('${s.fromUserId === me?.id ? s.toUserId : s.fromUserId}')">私訊同好</button>
        </div>
      </div>
    `;
  },

  // ===== 5. 我的二手衣櫃 (#/wardrobe) =====
  renderWardrobe(container) {
    const me = MeguriStore.getCurrentUser();
    const myClothes = MeguriStore.db.products.filter(p => p.category === "fashion" && (!me || p.sellerId === me.id || p.sellerId === "u-hsu"));
    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="page-head">
            <span class="section-eyebrow">MY SECOND-HAND WARDROBE</span>
            <h1>我的二手衣櫃</h1>
            <p>整理換季衣物、管理出售狀態、一鍵降價通知收藏者，或直接上架新衣服。</p>
          </div>
          <div style="display:flex;gap:.75rem;justify-content:center;margin-bottom:1.5rem;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" onclick="MeguriViews.memberTab='seller_publish'; MeguriApp.navigate('#/member');">＋ 新增衣物到衣櫃出售</button>
            <a href="#/catalog/fashion" class="btn btn-outline btn-sm">瀏覽全部服飾穿搭 (80)</a>
          </div>
          <div class="product-grid product-grid-4">
            ${myClothes.slice(0, 12).map(p => `
              <div>
                ${MeguriApp.renderProductCard(p)}
                <div style="display:flex;gap:.4rem;margin-top:.4rem;">
                  <button class="mini-btn" style="flex:1;" onclick="const np=Math.max(50,Math.round(${p.price}*0.9)); MeguriStore.dropProductPrice('${p.id}',np); MeguriApp.toast('已降價至 NT$'+np+' 並發送降價通知！'); MeguriApp.refreshChrome(); MeguriApp.renderCurrentView();">降價 10%</button>
                  <button class="mini-btn" style="flex:1;" onclick="MeguriStore.updateProduct('${p.id}',{tradeStatus:'${p.tradeStatus === "sold" ? "available" : "sold"}'}); MeguriApp.renderCurrentView();">${p.tradeStatus === "sold" ? "重新上架" : "標記已售"}</button>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      </section>
    `;
    lucide.createIcons();
  },

  // ===== 6. 想要清單 / 願望清單 (#/wishlist) =====
  renderWantList(container) {
    const wants = MeguriStore.db.wantList || [];
    container.innerHTML = `
      <section class="page-section">
        <div class="container container-narrow">
          <div class="page-head">
            <span class="section-eyebrow">WISHLIST ・ 想要清單</span>
            <h1>我的想要清單（願望清單）</h1>
            <p>寫下正在尋找的物品與預算上限，系統自動比對全站 ${MeguriStore.db.products.length} 件商品。</p>
          </div>
          <div class="panel-card" style="margin-bottom:1.5rem;">
            <h3>＋ 新增想要的物品</h3>
            <form onsubmit="event.preventDefault(); MeguriStore.addWantItem({title:this.title.value,category:this.cat.value,maxPrice:this.maxPrice.value,priority:this.priority.value,note:this.note.value}); this.reset(); MeguriApp.toast('已加入想要清單'); MeguriApp.renderCurrentView();">
              <div class="form-row-2">
                <input name="title" class="form-input" required placeholder="想找什麼？（例：建築比例尺、Sana 小卡）">
                <select name="cat" class="form-input">${MeguriStore.db.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join("")}</select>
              </div>
              <div class="form-row-2" style="margin-top:.6rem;">
                <input name="maxPrice" type="number" class="form-input" placeholder="預算上限 NT$" value="400">
                <select name="priority" class="form-input"><option value="高">優先度：高</option><option value="中" selected>優先度：中</option><option value="低">優先度：低</option></select>
              </div>
              <input name="note" class="form-input" style="margin-top:.6rem;" placeholder="成色或面交備註...">
              <button class="btn btn-primary btn-sm" style="margin-top:.75rem;" type="submit">加入願望清單</button>
            </form>
          </div>

          <div class="barter-list">
            ${wants.map(w => {
              const kw = w.title.split(/[\s（(]/)[0];
              const matches = MeguriStore.db.products.filter(p => p.price <= w.maxPrice && (p.category === w.category || p.title.includes(kw))).slice(0, 3);
              return `
                <div class="barter-card">
                  <div class="barter-card-head">
                    <strong>${w.title}</strong>
                    <div style="display:flex;gap:.5rem;align-items:center;">
                      <span class="status-pill">預算 ≤ NT$${w.maxPrice}・${w.priority}</span>
                      <button class="item-remove-btn" onclick="MeguriStore.removeWantItem('${w.id}'); MeguriApp.renderCurrentView();">刪除</button>
                    </div>
                  </div>
                  <p class="muted-sm">${w.note || "無備註"} ｜ ${w.createdAt}</p>
                  ${matches.length ? `<div style="margin-top:.6rem;display:flex;gap:.5rem;flex-wrap:wrap;">${matches.map(m => `<button class="mini-chip" onclick="MeguriApp.openProductModal('${m.id}')">相符：${m.title.slice(0, 14)} ($${m.price})</button>`).join("")}</div>` : ""}
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </section>
    `;
    lucide.createIcons();
  },

  // ===== 7. 商品降價通知 (#/alerts) =====
  renderAlerts(container) {
    const alerts = MeguriStore.db.notifications || [];
    container.innerHTML = `
      <section class="page-section">
        <div class="container container-narrow">
          <div class="page-head">
            <span class="section-eyebrow">PRICE DROP ALERTS</span>
            <h1>商品降價通知</h1>
            <p>當您收藏或關注的商品調降售價時，系統會立即通知您。</p>
          </div>
          <div style="display:flex;justify-content:flex-end;margin-bottom:1rem;">
            <button class="btn btn-outline btn-sm" onclick="MeguriStore.markAllAlertsRead(); MeguriApp.refreshChrome(); MeguriApp.renderCurrentView();">全部標為已讀</button>
          </div>
          <div class="barter-list">
            ${alerts.map(a => `
              <div class="barter-card" style="border-left:4px solid ${a.read ? "#D5CCC2" : "#B85D43"};">
                <div class="barter-card-head">
                  <strong>${a.read ? "" : "● "}限時降價：${a.title}</strong>
                  <span class="muted-xs">${a.date}</span>
                </div>
                <p class="muted-sm">原價 <span style="text-decoration:line-through;">NT$ ${a.oldPrice}</span> → 新價格 <strong style="color:#B85D43;">NT$ ${a.newPrice}</strong>（省 NT$ ${a.oldPrice - a.newPrice}）</p>
                <div class="barter-actions"><button class="btn btn-primary btn-sm" onclick="MeguriApp.openProductModal('${a.productId}')">查看商品</button></div>
              </div>
            `).join("") || `<div class="empty-state"><h3>目前尚無降價通知</h3></div>`}
          </div>
        </div>
      </section>
    `;
    lucide.createIcons();
  },

  // ===== 8. 商品上架時間軸 (#/timeline) =====
  renderTimeline(container) {
    const sorted = [...MeguriStore.db.products].filter(p => p.tradeStatus !== "suspended").sort((a, b) => (b.listedDate || "").localeCompare(a.listedDate || ""));
    const grouped = {};
    sorted.slice(0, 96).forEach(p => {
      const k = p.listedDate || "近期";
      if (!grouped[k]) grouped[k] = [];
      grouped[k].push(p);
    });
    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="page-head">
            <span class="section-eyebrow">NEW ARRIVALS TIMELINE</span>
            <h1>商品上架時間軸</h1>
            <p>依最新上架日期倒序瀏覽，第一時間挖寶日系好物、設計工具與限定小卡。</p>
          </div>
          ${Object.entries(grouped).slice(0, 8).map(([date, list]) => `
            <div class="timeline-group">
              <div class="timeline-date"><span class="hanko-stamp">${date === "2026-12-30" ? "今日新品" : date}</span> <strong>${list.length} 件上架</strong></div>
              <div class="product-grid product-grid-4">
                ${list.slice(0, 8).map(p => MeguriApp.renderProductCard(p)).join("")}
              </div>
            </div>
          `).join("")}
        </div>
      </section>
    `;
    lucide.createIcons();
  },

  // ===== 9. 主題交換市集 (#/swap-market) =====
  renderSwapMarket(container) {
    const activeTheme = this.activeSwapTheme;
    const pool = MeguriStore.db.products.filter(p => p.allowBarter && p.tradeStatus === "available");
    const filtered = activeTheme === "all" ? pool
      : activeTheme === "photocard" ? pool.filter(p => p.photocardMeta)
      : activeTheme === "anime" ? pool.filter(p => p.collectionType === "anime")
      : pool.filter(p => p.category === activeTheme);

    container.innerHTML = `
      <section class="page-section">
        <div class="container">
          <div class="page-head">
            <span class="section-eyebrow">WEEKLY THEMED SWAP MARKET</span>
            <h1>主題交換市集</h1>
            <p>每週精選不同主題的交換好物，讓設計工具、小卡、動漫周邊與古著找到新主人。</p>
          </div>
          <div class="dept-chips-grid" style="margin-bottom:1.75rem;">
            ${MEGURI_SWAP_THEMES.map(th => `
              <button class="dept-chip" style="border-top:3px solid ${th.accent}; ${activeTheme === th.filterKey ? "background:var(--bg-milktea);" : ""}" onclick="MeguriCollections.activeSwapTheme='${th.filterKey}'; MeguriApp.renderCurrentView();">
                <span class="muted-xs">${th.weekLabel}</span>
                <strong class="dept-chip-name">${th.title}</strong>
                <span class="dept-chip-meta">${th.desc}</span>
              </button>
            `).join("")}
          </div>
          <div class="product-grid product-grid-4">
            ${filtered.slice(0, 24).map(p => MeguriApp.renderProductCard(p, true)).join("")}
          </div>
        </div>
      </section>
    `;
    lucide.createIcons();
  }
};
