/**
 * 巡日選物 MEGURI - 核心互動邏輯與狀態管理
 * 日系簡約生活選物店
 */

// 應用程式全域狀態
const APP_STATE = {
  products: PRODUCTS_DATA,
  activeCategory: "all",
  searchQuery: "",
  conditionFilter: "all",
  sortBy: "default",
  cart: [],
  wishlist: [],
  activeDetailProduct: null,
  activeImageIndex: 0,
  isEcoPackaging: true,
  shippingThreshold: 1500, // 滿1500免運
  shippingFee: 80,
  ecoDiscount: 20
};

// 初始化載入
document.addEventListener("DOMContentLoaded", () => {
  loadStoredData();
  initCategoryPills();
  initEventListeners();
  renderProducts();
  updateNavBadges();
  renderCartDrawer();
  renderWishlistDrawer();
  lucide.createIcons();
});

// ==========================================
// 本地儲存資料 (LocalStorage)
// ==========================================
function loadStoredData() {
  try {
    const savedCart = localStorage.getItem("meguri_cart");
    if (savedCart) APP_STATE.cart = JSON.parse(savedCart);

    const savedWishlist = localStorage.getItem("meguri_wishlist");
    if (savedWishlist) APP_STATE.wishlist = JSON.parse(savedWishlist);
  } catch (e) {
    console.error("載入本地紀錄失敗", e);
  }
}

function saveCartToStorage() {
  try {
    localStorage.setItem("meguri_cart", JSON.stringify(APP_STATE.cart));
  } catch (e) {
    console.error(e);
  }
}

function saveWishlistToStorage() {
  try {
    localStorage.setItem("meguri_wishlist", JSON.stringify(APP_STATE.wishlist));
  } catch (e) {
    console.error(e);
  }
}

// ==========================================
// 分類導覽生成
// ==========================================
function initCategoryPills() {
  const container = document.getElementById("categoryPills");
  if (!container) return;

  container.innerHTML = CATEGORIES.map(cat => {
    // 計算該分類的商品數量
    const count = cat.id === "all" 
      ? PRODUCTS_DATA.length 
      : PRODUCTS_DATA.filter(p => p.category === cat.id).length;

    return `
      <button class="cat-pill ${cat.id === APP_STATE.activeCategory ? 'active' : ''}" data-cat="${cat.id}">
        <i data-lucide="${cat.icon}" style="width: 15px; height: 15px;"></i>
        <span>${cat.name}</span>
        <span class="cat-count">(${count})</span>
      </button>
    `;
  }).join("");

  // 綁定點擊事件
  container.querySelectorAll(".cat-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      container.querySelectorAll(".cat-pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      APP_STATE.activeCategory = btn.getAttribute("data-cat");
      renderProducts();
    });
  });
}

// ==========================================
// 篩選與排序邏輯
// ==========================================
function getFilteredProducts() {
  let list = [...APP_STATE.products];

  // 1. 分類篩選
  if (APP_STATE.activeCategory !== "all") {
    list = list.filter(item => item.category === APP_STATE.activeCategory);
  }

  // 2. 關鍵字搜尋 (支援品名、日文名、標籤、前主人故事)
  if (APP_STATE.searchQuery.trim() !== "") {
    const q = APP_STATE.searchQuery.toLowerCase().trim();
    list = list.filter(item => {
      const matchTitle = item.title.toLowerCase().includes(q);
      const matchJp = item.japaneseTitle.toLowerCase().includes(q);
      const matchCat = item.categoryName.toLowerCase().includes(q);
      const matchTags = item.tags.some(t => t.toLowerCase().includes(q));
      const matchStory = item.ownerStory.toLowerCase().includes(q);
      return matchTitle || matchJp || matchCat || matchTags || matchStory;
    });
  }

  // 3. 成色篩選
  if (APP_STATE.conditionFilter !== "all") {
    list = list.filter(item => item.conditionGrade.startsWith(APP_STATE.conditionFilter));
  }

  // 4. 排序方式
  if (APP_STATE.sortBy === "price-asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (APP_STATE.sortBy === "price-desc") {
    list.sort((a, b) => b.price - a.price);
  } else if (APP_STATE.sortBy === "newest") {
    list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  } else if (APP_STATE.sortBy === "discount") {
    list.sort((a, b) => (b.originalPrice - b.price) - (a.originalPrice - a.price));
  }

  return list;
}

// ==========================================
// 商品清單渲染
// ==========================================
function renderProducts() {
  const grid = document.getElementById("productsGrid");
  const resultStats = document.getElementById("resultsStats");
  if (!grid) return;

  const filtered = getFilteredProducts();

  if (resultStats) {
    resultStats.textContent = `共 ${filtered.length} 件美好良品在候選`;
  }

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">
          <i data-lucide="package-open" style="width: 28px; height: 28px;"></i>
        </div>
        <h3>未能找到相符的良品</h3>
        <p>也許這件舊物正在等待有緣人，嘗試換個關鍵字或清除篩選條件看看吧。</p>
        <button class="btn btn-outline btn-sm" onclick="resetFilters()">
          <i data-lucide="rotate-ccw" style="width: 14px; height: 14px;"></i>
          重設所有篩選
        </button>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  grid.innerHTML = filtered.map(item => {
    const isFav = APP_STATE.wishlist.includes(item.id);
    const discount = Math.round((1 - item.price / item.originalPrice) * 100);

    return `
      <article class="product-card" data-id="${item.id}">
        <div class="card-img-wrap">
          <img src="${item.images[0]}" alt="${item.title}" class="card-img" loading="lazy">
          
          <div class="card-badges">
            <span class="badge-condition">${item.conditionText}</span>
            ${item.isNew ? '<span class="badge-new">新著良品</span>' : ''}
          </div>

          <button class="card-fav-btn ${isFav ? 'is-fav' : ''}" 
                  onclick="toggleWishlist('${item.id}', event)" 
                  title="${isFav ? '已收藏' : '加入收藏'}">
            <i data-lucide="heart" style="width: 18px; height: 18px;" ${isFav ? 'fill="#B85D43"' : ''}></i>
          </button>
        </div>

        <div class="card-body">
          <div class="card-category-row">
            <span class="card-cat">${item.categoryName}</span>
            <span class="card-eco-tag">
              <i data-lucide="leaf" style="width: 10px; height: 10px; display: inline-block; vertical-align: middle;"></i>
              減碳 ${item.carbonSavedKg}kg
            </span>
          </div>

          <h3 class="card-title" title="${item.title}">${item.title}</h3>
          <p class="card-sub-jp">${item.japaneseTitle}</p>

          <div class="card-price-row">
            <div class="price-current">
              <span class="price-currency">NT$</span>${item.price.toLocaleString()}
            </div>
            <div class="price-original">NT$${item.originalPrice.toLocaleString()}</div>
            <div class="price-save">省 ${discount}%</div>
          </div>

          <div class="card-actions-row">
            <button class="btn-card-cart" onclick="addToCart('${item.id}', 1, event)">
              <i data-lucide="shopping-bag" style="width: 14px; height: 14px;"></i>
              加入購物車
            </button>
            <button class="btn-card-detail" onclick="openProductDetail('${item.id}')">
              查看詳情
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  lucide.createIcons();
}

// 重設篩選器
function resetFilters() {
  APP_STATE.activeCategory = "all";
  APP_STATE.searchQuery = "";
  APP_STATE.conditionFilter = "all";
  APP_STATE.sortBy = "default";

  const searchInput = document.getElementById("searchInput");
  if (searchInput) searchInput.value = "";

  const clearBtn = document.getElementById("searchClearBtn");
  if (clearBtn) clearBtn.classList.remove("visible");

  const sortSelect = document.getElementById("sortSelect");
  if (sortSelect) sortSelect.value = "default";

  // 重設 pills
  const pills = document.querySelectorAll("#categoryPills .cat-pill");
  pills.forEach(p => {
    if (p.getAttribute("data-cat") === "all") p.classList.add("active");
    else p.classList.remove("active");
  });

  // 重設成色
  const condBtns = document.querySelectorAll(".cond-btn");
  condBtns.forEach(b => {
    if (b.getAttribute("data-cond") === "all") b.classList.add("active");
    else b.classList.remove("active");
  });

  renderProducts();
  showToast("已重設所有篩選條件", "rotate-ccw");
}

// ==========================================
// 收藏功能 (Wishlist)
// ==========================================
function toggleWishlist(productId, event) {
  if (event) event.stopPropagation();

  const index = APP_STATE.wishlist.indexOf(productId);
  const product = PRODUCTS_DATA.find(p => p.id === productId);
  if (!product) return;

  if (index > -1) {
    APP_STATE.wishlist.splice(index, 1);
    showToast(`已從收藏中移除「${product.title.slice(0, 8)}...」`, "heart-off");
  } else {
    APP_STATE.wishlist.push(productId);
    showToast(`已珍藏「${product.title.slice(0, 8)}...」`, "heart");
  }

  saveWishlistToStorage();
  updateNavBadges();
  renderProducts();
  renderWishlistDrawer();

  // 若當前打開的是該商品的詳情彈窗，更新彈窗內收藏按鈕
  if (APP_STATE.activeDetailProduct && APP_STATE.activeDetailProduct.id === productId) {
    updateModalFavButton();
  }
}

// ==========================================
// 購物車功能 (Shopping Cart)
// ==========================================
function addToCart(productId, qty = 1, event) {
  if (event) event.stopPropagation();

  const product = PRODUCTS_DATA.find(p => p.id === productId);
  if (!product) return;

  const existing = APP_STATE.cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity += qty;
  } else {
    APP_STATE.cart.push({ id: productId, quantity: qty });
  }

  saveCartToStorage();
  updateNavBadges();
  renderCartDrawer();
  showToast(`已加入購物車：「${product.title.slice(0, 10)}」`, "shopping-bag");
}

function updateCartQuantity(productId, delta) {
  const existing = APP_STATE.cart.find(item => item.id === productId);
  if (!existing) return;

  existing.quantity += delta;
  if (existing.quantity <= 0) {
    APP_STATE.cart = APP_STATE.cart.filter(item => item.id !== productId);
  }

  saveCartToStorage();
  updateNavBadges();
  renderCartDrawer();
}

function removeFromCart(productId) {
  APP_STATE.cart = APP_STATE.cart.filter(item => item.id !== productId);
  saveCartToStorage();
  updateNavBadges();
  renderCartDrawer();
  showToast("已從購物車移除品項", "trash-2");
}

function toggleEcoPackaging(checked) {
  APP_STATE.isEcoPackaging = checked;
  renderCartDrawer();
}

// 導航列徽章更新
function updateNavBadges() {
  const cartBadge = document.getElementById("cartBadge");
  const wishlistBadge = document.getElementById("wishlistBadge");

  const totalCartCount = APP_STATE.cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalWishCount = APP_STATE.wishlist.length;

  if (cartBadge) {
    cartBadge.textContent = totalCartCount;
    cartBadge.style.display = totalCartCount > 0 ? "flex" : "none";
  }

  if (wishlistBadge) {
    wishlistBadge.textContent = totalWishCount;
    wishlistBadge.style.display = totalWishCount > 0 ? "flex" : "none";
  }
}

// ==========================================
// 購物車抽屜渲染
// ==========================================
function renderCartDrawer() {
  const itemsContainer = document.getElementById("cartDrawerItems");
  const footerContainer = document.getElementById("cartDrawerFooter");
  if (!itemsContainer || !footerContainer) return;

  if (APP_STATE.cart.length === 0) {
    itemsContainer.innerHTML = `
      <div class="empty-state" style="padding: 3rem 1rem;">
        <div class="empty-icon">
          <i data-lucide="shopping-basket" style="width: 28px; height: 28px;"></i>
        </div>
        <h3>購物車裡還是空空的</h3>
        <p>每件二手好物都是只此一件的緣分，去逛逛挑選喜歡的生活良品吧。</p>
        <button class="btn btn-primary btn-sm" onclick="closeAllDrawers(); scrollToCatalog();">
          開始挑選良品
        </button>
      </div>
    `;
    footerContainer.style.display = "none";
    lucide.createIcons();
    return;
  }

  footerContainer.style.display = "block";

  // 計算金額
  let subtotal = 0;
  let totalSavedCarbon = 0;

  const itemsHtml = APP_STATE.cart.map(cartItem => {
    const product = PRODUCTS_DATA.find(p => p.id === cartItem.id);
    if (!product) return "";

    const itemTotal = product.price * cartItem.quantity;
    subtotal += itemTotal;
    totalSavedCarbon += (product.carbonSavedKg * cartItem.quantity);

    return `
      <div class="drawer-item">
        <img src="${product.images[0]}" alt="${product.title}" class="drawer-item-img">
        <div class="drawer-item-info">
          <h4 class="drawer-item-title">${product.title}</h4>
          <span class="drawer-item-cond">${product.conditionText}</span>
          <div class="drawer-item-bottom">
            <span class="drawer-item-price">NT$ ${product.price.toLocaleString()}</span>
            <div class="qty-control">
              <button class="qty-btn" onclick="updateCartQuantity('${product.id}', -1)">-</button>
              <span class="qty-num">${cartItem.quantity}</span>
              <button class="qty-btn" onclick="updateCartQuantity('${product.id}', 1)">+</button>
            </div>
            <button class="item-remove-btn" onclick="removeFromCart('${product.id}')">刪除</button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  itemsContainer.innerHTML = itemsHtml;

  // 計算折扣與運費
  const ecoDiscount = APP_STATE.isEcoPackaging ? APP_STATE.ecoDiscount : 0;
  const isFreeShipping = subtotal >= APP_STATE.shippingThreshold;
  const shipping = isFreeShipping ? 0 : APP_STATE.shippingFee;
  const finalTotal = Math.max(0, subtotal - ecoDiscount + shipping);

  footerContainer.innerHTML = `
    <!-- 環保寄送承諾選項 -->
    <div class="eco-packaging-opt">
      <input type="checkbox" id="ecoPackCheck" class="eco-checkbox" 
             ${APP_STATE.isEcoPackaging ? "checked" : ""} 
             onchange="toggleEcoPackaging(this.checked)">
      <div class="eco-opt-text">
        <h5>
          <i data-lucide="sprout" style="width: 14px; height: 14px;"></i>
          響應綠色寄送（折抵 NT$ 20）
        </h5>
        <p>全店採用二次利用潔淨瓦楞紙箱與蜂巢防震紙包裝，杜絕一次性塑膠氣泡袋。</p>
      </div>
    </div>

    <!-- 結帳金額明細 -->
    <div class="cart-summary-table">
      <div class="summary-row">
        <span>商品小計</span>
        <span>NT$ ${subtotal.toLocaleString()}</span>
      </div>
      ${APP_STATE.isEcoPackaging ? `
        <div class="summary-row discount">
          <span>綠色包材愛地球優惠</span>
          <span>- NT$ ${APP_STATE.ecoDiscount}</span>
        </div>
      ` : ""}
      <div class="summary-row">
        <span>運費 ${isFreeShipping ? '(已達滿 $1500 免運門檻)' : ''}</span>
        <span>${isFreeShipping ? '免運費' : 'NT$ ' + shipping}</span>
      </div>
      <div class="summary-row total">
        <span>應付總額</span>
        <span class="total-amount">NT$ ${finalTotal.toLocaleString()}</span>
      </div>
    </div>

    <div style="font-size: 0.75rem; color: #5E7A63; margin-bottom: 0.85rem; text-align: center;">
      🌱 本筆訂單預計為地球延續物命，減少約 <strong>${totalSavedCarbon.toFixed(1)} kg</strong> 碳排放
    </div>

    <button class="btn btn-primary" style="width: 100%;" onclick="openCheckoutModal()">
      前往結帳確認 (NT$ ${finalTotal.toLocaleString()})
    </button>
  `;

  lucide.createIcons();
}

// ==========================================
// 收藏夾抽屜渲染
// ==========================================
function renderWishlistDrawer() {
  const container = document.getElementById("wishlistDrawerItems");
  const footerContainer = document.getElementById("wishlistDrawerFooter");
  if (!container || !footerContainer) return;

  if (APP_STATE.wishlist.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 3rem 1rem;">
        <div class="empty-icon">
          <i data-lucide="heart" style="width: 28px; height: 28px;"></i>
        </div>
        <h3>尚無收藏的良品</h3>
        <p>在喜愛的商品卡片上點擊愛心，就能把想慢慢考慮的舊物保存在這裡。</p>
        <button class="btn btn-outline btn-sm" onclick="closeAllDrawers(); scrollToCatalog();">
          瀏覽最新物件
        </button>
      </div>
    `;
    footerContainer.style.display = "none";
    lucide.createIcons();
    return;
  }

  footerContainer.style.display = "block";

  const itemsHtml = APP_STATE.wishlist.map(id => {
    const product = PRODUCTS_DATA.find(p => p.id === id);
    if (!product) return "";

    return `
      <div class="drawer-item">
        <img src="${product.images[0]}" alt="${product.title}" class="drawer-item-img">
        <div class="drawer-item-info">
          <h4 class="drawer-item-title">${product.title}</h4>
          <span class="drawer-item-cond">${product.conditionText}</span>
          <div class="drawer-item-bottom">
            <span class="drawer-item-price">NT$ ${product.price.toLocaleString()}</span>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
              <button class="btn btn-sm btn-outline" style="padding: 0.3rem 0.6rem; font-size: 0.75rem;" 
                      onclick="addToCart('${product.id}', 1, event)">
                移至購物車
              </button>
              <button class="item-remove-btn" onclick="toggleWishlist('${product.id}')">移除</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join("");

  container.innerHTML = itemsHtml;

  footerContainer.innerHTML = `
    <button class="btn btn-primary" style="width: 100%;" onclick="moveAllWishlistToCart()">
      全部加入購物車
    </button>
  `;

  lucide.createIcons();
}

function moveAllWishlistToCart() {
  APP_STATE.wishlist.forEach(id => {
    const existing = APP_STATE.cart.find(c => c.id === id);
    if (!existing) {
      APP_STATE.cart.push({ id, quantity: 1 });
    }
  });

  saveCartToStorage();
  updateNavBadges();
  renderCartDrawer();
  closeWishlistDrawer();
  openCartDrawer();
  showToast("已將所有收藏良品加入購物車", "check-circle");
}

// ==========================================
// 商品詳情彈窗 (Product Detail Modal)
// ==========================================
function openProductDetail(productId) {
  const product = PRODUCTS_DATA.find(p => p.id === productId);
  if (!product) return;

  APP_STATE.activeDetailProduct = product;
  APP_STATE.activeImageIndex = 0;

  const modal = document.getElementById("productDetailModal");
  const overlay = document.getElementById("backdropOverlay");
  const container = document.getElementById("productDetailContent");

  const isFav = APP_STATE.wishlist.includes(product.id);
  const discount = Math.round((1 - product.price / product.originalPrice) * 100);

  // 渲染規格列表
  const specsRows = Object.entries(product.specs).map(([k, v]) => `
    <div class="spec-row">
      <span class="spec-key">${k}</span>
      <span class="spec-val">${v}</span>
    </div>
  `).join("");

  // 渲染縮圖按鈕
  const thumbsHtml = product.images.map((img, idx) => `
    <button class="modal-thumb-btn ${idx === 0 ? 'active' : ''}" onclick="switchDetailImage(${idx})">
      <img src="${img}" alt="縮圖 ${idx + 1}">
    </button>
  `).join("");

  container.innerHTML = `
    <div class="modal-detail-grid">
      <!-- 左側相簿 -->
      <div class="modal-gallery">
        <img src="${product.images[0]}" alt="${product.title}" id="detailMainImg" class="modal-main-img">
        <div class="modal-thumbs">
          ${thumbsHtml}
        </div>
      </div>

      <!-- 右側詳情 -->
      <div class="modal-info-panel">
        <div class="detail-badge-row">
          <span class="hanko-stamp">一點物・二手良品</span>
          <span class="eco-stamp">
            <i data-lucide="leaf" style="width: 12px; height: 12px;"></i>
            物命延續 ・ 減碳 ${product.carbonSavedKg} kg
          </span>
        </div>

        <h2 class="detail-title">${product.title}</h2>
        <p class="detail-sub-jp">${product.japaneseTitle}</p>

        <div class="detail-price-box">
          <div class="detail-current-price">
            <span style="font-size: 1.1rem; font-weight: normal; margin-right: 4px;">NT$</span>${product.price.toLocaleString()}
          </div>
          <div style="font-size: 0.9rem; color: #B5ACA3; text-decoration: line-through;">
            新品參考價 NT$${product.originalPrice.toLocaleString()}
          </div>
          <div style="margin-left: auto; font-size: 0.8rem; color: #B85D43; background: rgba(184, 93, 67, 0.08); padding: 3px 8px; border-radius: 4px;">
            省下 NT$ ${(product.originalPrice - product.price).toLocaleString()} (${discount}% OFF)
          </div>
        </div>

        <!-- 成色說明卡片 -->
        <div class="detail-condition-box">
          <div class="cond-box-header">
            <h5>【成色評定】：${product.conditionText}</h5>
            <span style="font-size: 0.75rem; color: #8E857C;">專業實物檢查通過</span>
          </div>
          <p class="cond-desc-text">${product.conditionDesc}</p>
        </div>

        <!-- 前主人的溫暖話語 (心意寄語) -->
        <div class="owner-story-box">
          <h5>
            <i data-lucide="message-square-heart" style="width: 14px; height: 14px;"></i>
            來自前主人的心意信箋
          </h5>
          <p>“${product.ownerStory}”</p>
        </div>

        <!-- 規格參數 -->
        <div class="detail-specs-table">
          ${specsRows}
        </div>

        <!-- 購買保障 -->
        <div style="display: flex; gap: 1.25rem; font-size: 0.75rem; color: #5C554E; margin-bottom: 1.5rem; padding: 0.75rem; background: #FAF7F2; border-radius: 6px;">
          <span>✓ 7天鑑賞期</span>
          <span>✓ 專業清洗殺菌</span>
          <span>✓ 環保二次包材</span>
          <span>✓ 實物實拍零修飾</span>
        </div>

        <!-- 操作按鈕列 -->
        <div class="detail-actions-row">
          <button class="btn btn-primary" style="flex: 1;" onclick="addToCart('${product.id}', 1); closeProductDetail();">
            <i data-lucide="shopping-bag" style="width: 16px; height: 16px;"></i>
            放入購物車
          </button>
          
          <button id="modalFavBtn" class="btn btn-outline" style="padding: 0.8rem 1.2rem;" 
                  onclick="toggleWishlist('${product.id}')">
            <i data-lucide="heart" style="width: 16px; height: 16px;" ${isFav ? 'fill="#B85D43" color="#B85D43"' : ''}></i>
            <span>${isFav ? '已珍藏' : '收藏'}</span>
          </button>
        </div>
      </div>
    </div>
  `;

  overlay.classList.add("active");
  modal.classList.add("active");
  document.body.style.overflow = "hidden";
  lucide.createIcons();
}

function switchDetailImage(index) {
  if (!APP_STATE.activeDetailProduct) return;
  APP_STATE.activeImageIndex = index;
  const mainImg = document.getElementById("detailMainImg");
  if (mainImg) {
    mainImg.src = APP_STATE.activeDetailProduct.images[index];
  }

  const thumbBtns = document.querySelectorAll(".modal-thumb-btn");
  thumbBtns.forEach((btn, idx) => {
    if (idx === index) btn.classList.add("active");
    else btn.classList.remove("active");
  });
}

function updateModalFavButton() {
  const btn = document.getElementById("modalFavBtn");
  if (!btn || !APP_STATE.activeDetailProduct) return;
  const isFav = APP_STATE.wishlist.includes(APP_STATE.activeDetailProduct.id);
  btn.innerHTML = `
    <i data-lucide="heart" style="width: 16px; height: 16px;" ${isFav ? 'fill="#B85D43" color="#B85D43"' : ''}></i>
    <span>${isFav ? '已珍藏' : '收藏'}</span>
  `;
  lucide.createIcons();
}

function closeProductDetail() {
  const modal = document.getElementById("productDetailModal");
  const overlay = document.getElementById("backdropOverlay");
  if (modal) modal.classList.remove("active");
  if (overlay) overlay.classList.remove("active");
  document.body.style.overflow = "";
  APP_STATE.activeDetailProduct = null;
}

// ==========================================
// 結帳彈窗與模擬訂單流程 (Checkout Flow)
// ==========================================
function openCheckoutModal() {
  closeAllDrawers();
  const modal = document.getElementById("checkoutModal");
  const overlay = document.getElementById("backdropOverlay");
  const container = document.getElementById("checkoutContent");

  let subtotal = 0;
  APP_STATE.cart.forEach(item => {
    const prod = PRODUCTS_DATA.find(p => p.id === item.id);
    if (prod) subtotal += prod.price * item.quantity;
  });

  const ecoDiscount = APP_STATE.isEcoPackaging ? APP_STATE.ecoDiscount : 0;
  const isFreeShipping = subtotal >= APP_STATE.shippingThreshold;
  const shipping = isFreeShipping ? 0 : APP_STATE.shippingFee;
  const finalTotal = Math.max(0, subtotal - ecoDiscount + shipping);

  container.innerHTML = `
    <div class="checkout-header">
      <span class="hanko-stamp" style="margin-bottom: 0.5rem;">循環結帳確認</span>
      <h3 class="font-serif">填寫配送與付款資訊</h3>
      <p style="font-size: 0.85rem; color: #8E857C;">每件二手物品都將帶著祝福，被溫柔包裝寄送至您的手中。</p>
    </div>

    <form id="checkoutForm" onsubmit="submitOrder(event, ${finalTotal})">
      <div class="form-row-2">
        <div class="form-group">
          <label class="form-label">收件人姓名 *</label>
          <input type="text" class="form-input" placeholder="例：林森川" required value="林森川">
        </div>
        <div class="form-group">
          <label class="form-label">聯絡電話 *</label>
          <input type="tel" class="form-input" placeholder="0912-345-678" required value="0912-345-678">
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">配送方式 *</label>
        <select class="form-input" id="deliveryMethodSelect" onchange="toggleAddressLabel(this.value)">
          <option value="711">7-11 超商門市取貨 (響應循環寄送免排隊)</option>
          <option value="family">全家便利商店取貨</option>
          <option value="home">黑貓宅急便（低碳配送路線）</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label" id="addressLabel">取件門市名稱 / 店號 *</label>
        <input type="text" class="form-input" id="addressInput" placeholder="例：台大門市 (店號 991823)" required value="松山綠樹門市 (店號 182736)">
      </div>

      <div class="form-group">
        <label class="form-label">付款方式 *</label>
        <div class="payment-options">
          <div class="pay-card active" onclick="selectPayment(this)">
            <i data-lucide="banknote" style="width: 18px; height: 18px; margin-bottom: 4px;"></i>
            <div>超商取貨付款</div>
          </div>
          <div class="pay-card" onclick="selectPayment(this)">
            <i data-lucide="credit-card" style="width: 18px; height: 18px; margin-bottom: 4px;"></i>
            <div>信用卡付款</div>
          </div>
          <div class="pay-card" onclick="selectPayment(this)">
            <i data-lucide="smartphone" style="width: 18px; height: 18px; margin-bottom: 4px;"></i>
            <div>LINE Pay</div>
          </div>
        </div>
      </div>

      <div class="form-group">
        <label class="form-label">寄送留言或包材特別提醒 (選填)</label>
        <input type="text" class="form-input" placeholder="例：請使用乾淨紙箱即可，減少封箱膠帶使用">
      </div>

      <!-- 費用確認摘要 -->
      <div style="background: #FBF9F5; padding: 1.25rem; border-radius: 8px; margin: 1.5rem 0; font-size: 0.88rem;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
          <span style="color: #5C554E;">商品金額 (${APP_STATE.cart.reduce((s, i) => s + i.quantity, 0)} 件)</span>
          <span>NT$ ${subtotal.toLocaleString()}</span>
        </div>
        ${ecoDiscount > 0 ? `
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem; color: #5E7A63;">
            <span>循環包裝優惠</span>
            <span>- NT$ ${ecoDiscount}</span>
          </div>
        ` : ''}
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem; color: #5C554E;">
          <span>運費</span>
          <span>${shipping === 0 ? '免運費' : 'NT$ ' + shipping}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-weight: 600; font-size: 1.15rem; color: #2C2825; border-top: 1px solid rgba(130,107,84,0.18); padding-top: 0.6rem; margin-top: 0.4rem;">
          <span>結帳總額</span>
          <span style="font-family: var(--font-serif); color: #826B54;">NT$ ${finalTotal.toLocaleString()}</span>
        </div>
      </div>

      <div style="display: flex; gap: 1rem;">
        <button type="button" class="btn btn-outline" style="flex: 1;" onclick="closeCheckoutModal()">
          返回購物車
        </button>
        <button type="submit" class="btn btn-primary" style="flex: 2;">
          確認送出訂單
        </button>
      </div>
    </form>
  `;

  overlay.classList.add("active");
  modal.classList.add("active");
  document.body.style.overflow = "hidden";
  lucide.createIcons();
}

function toggleAddressLabel(val) {
  const label = document.getElementById("addressLabel");
  const input = document.getElementById("addressInput");
  if (!label || !input) return;

  if (val === "home") {
    label.textContent = "收件地址 (宅配到府) *";
    input.placeholder = "例：台北市松山區延壽街 123 號 4 樓";
  } else {
    label.textContent = "取件門市名稱 / 店號 *";
    input.placeholder = "例：松山綠樹門市 (店號 182736)";
  }
}

function selectPayment(el) {
  document.querySelectorAll(".pay-card").forEach(c => c.classList.remove("active"));
  el.classList.add("active");
}

function submitOrder(e, totalAmount) {
  e.preventDefault();

  // 隨機產生一個雅緻的日系訂單編號
  const orderId = "MGR-" + Math.floor(100000 + Math.random() * 900000);
  const container = document.getElementById("checkoutContent");

  // 計算累計減碳
  let orderCarbon = 0;
  APP_STATE.cart.forEach(item => {
    const prod = PRODUCTS_DATA.find(p => p.id === item.id);
    if (prod) orderCarbon += prod.carbonSavedKg * item.quantity;
  });

  // 清空購物車
  APP_STATE.cart = [];
  saveCartToStorage();
  updateNavBadges();

  container.innerHTML = `
    <div class="success-card">
      <div class="success-stamp">
        巡日良品<br>緣結
      </div>
      <h3 class="font-serif" style="font-size: 1.6rem; margin-bottom: 0.5rem; color: #2C2825;">
        感謝您珍惜舊物・訂單已成立
      </h3>
      <p style="font-size: 0.9rem; color: #5C554E; margin-bottom: 1.5rem;">
        每一件流轉的良品，都是對地球最溫柔的心意。
      </p>

      <div style="background: #F5EFEB; border: 1px dashed #826B54; border-radius: 8px; padding: 1.25rem; max-width: 480px; margin: 0 auto 2rem; text-align: left; font-size: 0.85rem;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
          <span style="color: #8E857C;">訂單編號</span>
          <strong>${orderId}</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
          <span style="color: #8E857C;">應付總金額</span>
          <strong>NT$ ${totalAmount.toLocaleString()} (取貨付款)</strong>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.4rem;">
          <span style="color: #8E857C;">預計出貨</span>
          <span>下單後 24 小時內以循環包材出貨</span>
        </div>
        <div style="display: flex; justify-content: space-between; color: #5E7A63; border-top: 1px dashed rgba(130,107,84,0.3); padding-top: 0.4rem; margin-top: 0.4rem;">
          <span>本次為地球減少</span>
          <strong>約 ${orderCarbon.toFixed(1)} kg 碳足跡 🌱</strong>
        </div>
      </div>

      <button class="btn btn-primary" onclick="closeCheckoutModal(); scrollToCatalog();">
        繼續探索其他良品
      </button>
    </div>
  `;
}

function closeCheckoutModal() {
  const modal = document.getElementById("checkoutModal");
  const overlay = document.getElementById("backdropOverlay");
  if (modal) modal.classList.remove("active");
  if (overlay) overlay.classList.remove("active");
  document.body.style.overflow = "";
}

// ==========================================
// 抽屜開關控制
// ==========================================
function openCartDrawer() {
  closeAllDrawers();
  const drawer = document.getElementById("cartDrawer");
  const overlay = document.getElementById("backdropOverlay");
  renderCartDrawer();
  if (drawer) drawer.classList.add("active");
  if (overlay) overlay.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeCartDrawer() {
  const drawer = document.getElementById("cartDrawer");
  const overlay = document.getElementById("backdropOverlay");
  if (drawer) drawer.classList.remove("active");
  if (overlay) overlay.classList.remove("active");
  document.body.style.overflow = "";
}

function openWishlistDrawer() {
  closeAllDrawers();
  const drawer = document.getElementById("wishlistDrawer");
  const overlay = document.getElementById("backdropOverlay");
  renderWishlistDrawer();
  if (drawer) drawer.classList.add("active");
  if (overlay) overlay.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeWishlistDrawer() {
  const drawer = document.getElementById("wishlistDrawer");
  const overlay = document.getElementById("backdropOverlay");
  if (drawer) drawer.classList.remove("active");
  if (overlay) overlay.classList.remove("active");
  document.body.style.overflow = "";
}

function closeAllDrawers() {
  document.querySelectorAll(".drawer").forEach(d => d.classList.remove("active"));
  const detailModal = document.getElementById("productDetailModal");
  if (detailModal) detailModal.classList.remove("active");
  const checkoutModal = document.getElementById("checkoutModal");
  if (checkoutModal) checkoutModal.classList.remove("active");
  const overlay = document.getElementById("backdropOverlay");
  if (overlay) overlay.classList.remove("active");
  document.body.style.overflow = "";
}

// ==========================================
// 溫柔 Toast 訊息通知
// ==========================================
function showToast(message, iconName = "check") {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `
    <i data-lucide="${iconName}" style="width: 16px; height: 16px;"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  lucide.createIcons();

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// ==========================================
// 事件監聽與互動綁定
// ==========================================
function initEventListeners() {
  // 搜尋輸入監聽
  const searchInput = document.getElementById("searchInput");
  const clearBtn = document.getElementById("searchClearBtn");

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      APP_STATE.searchQuery = e.target.value;
      if (clearBtn) {
        if (e.target.value.length > 0) clearBtn.classList.add("visible");
        else clearBtn.classList.remove("visible");
      }
      renderProducts();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (searchInput) searchInput.value = "";
      clearBtn.classList.remove("visible");
      APP_STATE.searchQuery = "";
      renderProducts();
    });
  }

  // 排序下拉選單
  const sortSelect = document.getElementById("sortSelect");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      APP_STATE.sortBy = e.target.value;
      renderProducts();
    });
  }

  // 成色篩選按鈕
  const condBtns = document.querySelectorAll(".cond-btn");
  condBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      condBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      APP_STATE.conditionFilter = btn.getAttribute("data-cond");
      renderProducts();
    });
  });

  // 遮罩點擊關閉所有浮窗
  const overlay = document.getElementById("backdropOverlay");
  if (overlay) {
    overlay.addEventListener("click", closeAllDrawers);
  }

  // ESC 鍵關閉所有浮層
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllDrawers();
  });

  // 頁首滾動陰影
  window.addEventListener("scroll", () => {
    const header = document.querySelector(".site-header");
    if (!header) return;
    if (window.scrollY > 20) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });
}

function scrollToCatalog() {
  const el = document.getElementById("catalogSection");
  if (el) el.scrollIntoView({ behavior: "smooth" });
}
