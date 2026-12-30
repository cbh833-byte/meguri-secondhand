/**
 * 巡日選物 MEGURI - 核心資料儲存與持久化引擎 v3
 * 支援無痛升級保留舊版會員/訂單/收藏/聊天/自建商品，並容納 623 件完整商品與新增收藏/衣櫃/願望/降價通知。
 */

const STORAGE_KEY_V3 = "meguri_platform_db_v3";
const STORAGE_KEY_OLD = "meguri_platform_db_v2";

function createSeedDatabaseV3(legacy = null) {
  const baseUsers = [...SEED_SELLERS, SEED_ADMIN].map(u => ({
    ...u,
    password: u.role === "admin" ? "admin123" : "demo123",
    addresses: u.addresses || [{ id: "addr-def-" + u.id, name: u.name, phone: "0912-000-000", type: "campus", detail: `${u.school} 校門口（面交）` }],
    shopName: `${u.name} 的巡日選物鋪`,
    shopBanner: u.avatarBg,
    shopNotice: `歡迎光臨 ${u.name} 的個人小鋪！${u.school} 附近可面交，買多件可小議價。`,
    suspended: false
  }));

  // 合併舊版會員資料（若存在）
  const users = legacy?.users?.length
    ? [...legacy.users.map(u => ({ ...u, shopName: u.shopName || `${u.name} 的巡日選物鋪`, shopBanner: u.shopBanner || u.avatarBg || "#826B54", shopNotice: u.shopNotice || "歡迎光臨！支援校園面交與安心打包。" })), ...baseUsers.filter(bu => !legacy.users.some(lu => lu.id === bu.id))]
    : baseUsers;

  const fullProducts = window.buildFullMeguriProducts(users.filter(u => u.role === "seller"));
  // 保留舊版使用者自建商品（id 以 usr- 開頭）
  const userCustomProducts = (legacy?.products || []).filter(p => String(p.id || "").startsWith("usr-"));
  const mergedProducts = [...userCustomProducts, ...fullProducts];

  const seedPcSwaps = [
    {
      id: "pcs-1",
      fromUserId: "u-demo",
      fromUserName: "王森川",
      toUserId: "u-hsu",
      toUserName: "許漫雲",
      group: "SEVENTEEN",
      offeredMember: "Jeonghan",
      offeredTitle: "SEVENTEEN Jeonghan FML 專輯專卡",
      offeredValue: 170,
      wantedMember: "Hoshi",
      wantedTitle: "SEVENTEEN Hoshi FML 專輯專卡",
      wantedValue: 170,
      swapType: "direct",
      cashDiff: 0,
      conditionNote: "對光無瑕、附硬卡套",
      shipping: "北車/輔大面交或賣貨便互寄",
      status: "pending",
      date: "2026-12-29"
    },
    {
      id: "pcs-2",
      fromUserId: "u-satou",
      fromUserName: "佐藤小麥",
      toUserId: "u-demo",
      toUserName: "王森川",
      group: "TWICE",
      offeredMember: "Sana",
      offeredTitle: "TWICE Sana With YOU-th 通路特典卡",
      offeredValue: 260,
      wantedMember: "Mina",
      wantedTitle: "TWICE Mina With YOU-th 專輯專卡",
      wantedValue: 180,
      swapType: "cash_diff",
      cashDiff: -80,
      conditionNote: "全新拆封即套膜，無廠損",
      shipping: "政大/台大面交",
      status: "pending",
      date: "2026-12-30"
    }
  ];

  const seedWantList = [
    { id: "wl-1", title: "COPIC 暖灰色系麥克筆（W1/W3/W5）", category: "art-design", maxPrice: 400, priority: "高", note: "設計課急需，出水正常即可", createdAt: "2026-12-27" },
    { id: "wl-2", title: "SEVENTEEN Hoshi 克拉棒吊飾或小卡", category: "collectibles", maxPrice: 350, priority: "中", note: "願意用 Jeonghan 小卡交換", createdAt: "2026-12-28" },
    { id: "wl-3", title: "日系無印風亞麻襯衫（米白 M）", category: "fashion", maxPrice: 600, priority: "低", note: "近全新或保存良好", createdAt: "2026-12-29" }
  ];

  const seedAlerts = [
    { id: "al-1", productId: "ad-01", title: "COPIC Sketch 二代雙頭麥克筆 24 色灰色建築組", oldPrice: 1880, newPrice: 1680, date: "2026-12-30", read: false },
    { id: "al-2", productId: "lv-01", title: "日本波佐見燒 侘寂啞光米白手作茶壺杯組", oldPrice: 980, newPrice: 890, date: "2026-12-29", read: false },
    { id: "al-3", productId: "svt-02", title: "SEVENTEEN Jeonghan 專輯小卡", oldPrice: 180, newPrice: 125, date: "2026-12-29", read: true }
  ];

  return {
    version: 3,
    categories: (legacy?.categories?.length ? legacy.categories : JSON.parse(JSON.stringify(MEGURI_CATEGORIES_DEFAULT))),
    products: mergedProducts,
    users,
    reviews: legacy?.reviews?.length ? legacy.reviews : JSON.parse(JSON.stringify(SEED_REVIEWS)),
    barters: legacy?.barters?.length ? legacy.barters : JSON.parse(JSON.stringify(SEED_BARTERS)),
    pcSwaps: seedPcSwaps,
    orders: legacy?.orders?.length ? legacy.orders : JSON.parse(JSON.stringify(SEED_ORDERS)),
    threads: legacy?.threads?.length ? legacy.threads : JSON.parse(JSON.stringify(SEED_THREADS)),
    reports: legacy?.reports?.length ? legacy.reports : JSON.parse(JSON.stringify(SEED_REPORTS)),
    offers: legacy?.offers?.length ? legacy.offers : JSON.parse(JSON.stringify(SEED_OFFERS)),
    wantList: seedWantList,
    notifications: seedAlerts,
    ecoBase: legacy?.ecoBase || { monthlyTrades: 428, monthlyBarters: 126, reusedItems: 1840, wasteReduced: 2015 },
    cart: legacy?.cart || [],
    wishlist: legacy?.wishlist || ["ad-01", "lv-01", "dc-01", "bl-01", "svt-02", "twc-02"],
    following: legacy?.following || ["u-lin", "u-satou", "u-yang"],
    currentUserId: legacy?.currentUserId !== undefined ? legacy.currentUserId : "u-demo",
    isEcoPackaging: legacy?.isEcoPackaging !== undefined ? legacy.isEcoPackaging : true
  };
}

const MeguriStore = {
  db: null,
  apiConnected: false,

  async init() {
    let loaded = null;
    let legacy = null;
    try {
      const v3 = localStorage.getItem(STORAGE_KEY_V3);
      if (v3) loaded = JSON.parse(v3);
      const v2 = localStorage.getItem(STORAGE_KEY_OLD);
      if (v2) legacy = JSON.parse(v2);
    } catch (_) {}

    // 偵測本機 REST API
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) {
        this.apiConnected = true;
        const dbRes = await fetch("/api/db", { cache: "no-store" });
        if (dbRes.ok) {
          const remote = await dbRes.json();
          if (remote && remote.version === 3 && Array.isArray(remote.products) && remote.products.length >= 500) {
            loaded = remote;
          } else if (remote && remote.version === 2) {
            legacy = remote;
          }
        }
      }
    } catch (_) {
      this.apiConnected = false;
    }

    if (!loaded || loaded.version !== 3 || !Array.isArray(loaded.products) || loaded.products.length < 500) {
      this.db = createSeedDatabaseV3(legacy);
      this.save();
    } else {
      this.db = loaded;
    }
    return this.db;
  },

  // 儲存時自動剝離大型 SVG data URI，讓 localStorage 與 data/db.json 維持輕量高速
  serializeLight() {
    const copy = {
      ...this.db,
      products: this.db.products.map(p => {
        const { images, ...rest } = p;
        return rest;
      })
    };
    return JSON.stringify(copy);
  },

  save() {
    const json = this.serializeLight();
    try {
      localStorage.setItem(STORAGE_KEY_V3, json);
    } catch (e) {
      console.warn("localStorage save warning:", e.message);
    }
    if (this.apiConnected) {
      fetch("/api/db", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: json
      }).catch(() => {});
    }
  },

  resetDemoData() {
    this.db = createSeedDatabaseV3(null);
    this.save();
  },

  getUser(id) { return this.db.users.find(u => u.id === id) || null; },
  getCurrentUser() { return this.db.currentUserId ? this.getUser(this.db.currentUserId) : null; },
  getProduct(id) { return this.db.products.find(p => p.id === id) || null; },
  getCategory(id) { return this.db.categories.find(c => c.id === id) || null; },

  getEcoStats() {
    const completedOrders = this.db.orders.filter(o => o.status === "completed").length;
    const confirmedBarters = this.db.barters.filter(b => b.status === "confirmed").length + (this.db.pcSwaps || []).filter(s => s.status === "confirmed").length;
    const totalCarbon = this.db.products.reduce((s, p) => s + (Number(p.carbonSavedKg) || 0), 0);
    return {
      monthlyTrades: this.db.ecoBase.monthlyTrades + completedOrders,
      monthlyBarters: this.db.ecoBase.monthlyBarters + confirmedBarters,
      reusedItems: this.db.ecoBase.reusedItems + completedOrders + confirmedBarters,
      wasteReduced: this.db.ecoBase.wasteReduced + completedOrders + confirmedBarters * 2,
      carbonKg: Math.round(totalCarbon * 3.5)
    };
  },

  // === Auth ===
  login(email, password) {
    const u = this.db.users.find(x => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u) return { ok: false, error: "找不到此帳號，請確認 Email 或先註冊。" };
    if (u.suspended) return { ok: false, error: "此帳號已被停權。" };
    if (password && u.password && u.password !== password) return { ok: false, error: "密碼不正確（示範：demo123 / 管理員：admin123）" };
    this.db.currentUserId = u.id;
    this.save();
    return { ok: true, user: u };
  },

  switchRoleDemo(role) {
    const target = role === "admin"
      ? this.db.users.find(u => u.role === "admin")
      : role === "seller"
        ? this.db.users.find(u => u.id === "u-lin")
        : this.db.users.find(u => u.id === "u-demo");
    if (target) { this.db.currentUserId = target.id; this.save(); }
    return target;
  },

  register({ name, email, password, school, department, grade, role }) {
    if (!name || !email) return { ok: false, error: "請填寫姓名與 Email。" };
    if (this.db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) return { ok: false, error: "此 Email 已被註冊。" };
    const newUser = {
      id: "u-" + Date.now().toString(36),
      name: name.trim(),
      email: email.trim(),
      password: password || "demo123",
      role: role === "seller" ? "seller" : "buyer",
      school: school || MEGURI_SCHOOLS[0],
      department: department || "商業設計系",
      grade: grade || "大一",
      location: "台北市大安區",
      rating: 5.0, reviewCount: 0, followers: 0, completedTrades: 0, responseRate: "100%",
      bio: `${school || ""} ${department || ""} 同學，歡迎交流！`,
      shopName: `${name.trim()} 的巡日選物鋪`,
      shopBanner: "#7D8B78",
      shopNotice: "歡迎來逛逛我的二手小鋪！",
      avatarBg: "#7D8B78", avatarChar: name.trim().charAt(0) || "新",
      addresses: [{ id: "addr-" + Date.now(), name: name.trim(), phone: "0900-000-000", type: "campus", detail: `${school || "校園"} 門口面交` }],
      suspended: false
    };
    this.db.users.push(newUser);
    this.db.currentUserId = newUser.id;
    this.save();
    return { ok: true, user: newUser };
  },

  logout() { this.db.currentUserId = null; this.save(); },
  updateProfile(patch) { const u = this.getCurrentUser(); if (!u) return false; Object.assign(u, patch); this.save(); return true; },
  addAddress(addr) { const u = this.getCurrentUser(); if (!u) return false; u.addresses = u.addresses || []; u.addresses.push({ id: "addr-" + Date.now().toString(36), ...addr }); this.save(); return true; },
  removeAddress(addrId) { const u = this.getCurrentUser(); if (!u?.addresses) return false; u.addresses = u.addresses.filter(a => a.id !== addrId); this.save(); return true; },

  // === Wishlist / Follow / Price-drop alerts ===
  toggleWishlist(productId) {
    const i = this.db.wishlist.indexOf(productId);
    const p = this.getProduct(productId);
    if (i > -1) { this.db.wishlist.splice(i, 1); if (p && p.likes > 0) p.likes--; }
    else { this.db.wishlist.push(productId); if (p) p.likes = (p.likes || 0) + 1; }
    this.save();
    return i === -1;
  },

  toggleFollow(sellerId) {
    const i = this.db.following.indexOf(sellerId);
    const s = this.getUser(sellerId);
    if (i > -1) { this.db.following.splice(i, 1); if (s && s.followers > 0) s.followers--; }
    else { this.db.following.push(sellerId); if (s) s.followers++; }
    this.save();
    return i === -1;
  },

  dropProductPrice(productId, newPrice) {
    const p = this.getProduct(productId);
    if (!p || Number(newPrice) >= p.price || Number(newPrice) <= 0) return false;
    const oldPrice = p.price;
    p.price = Number(newPrice);
    p.isPriceDrop = true;
    p.isUnder100 = p.price <= 100;
    p.isBudget = p.price <= 300;
    this.db.notifications.unshift({
      id: "al-" + Date.now().toString(36),
      productId: p.id,
      title: p.title,
      oldPrice,
      newPrice: p.price,
      date: new Date().toISOString().slice(0, 10),
      read: false
    });
    this.save();
    return true;
  },

  markAllAlertsRead() {
    (this.db.notifications || []).forEach(n => n.read = true);
    this.save();
  },

  // === Want List (想要清單 / 願望清單) ===
  addWantItem({ title, category, maxPrice, priority, note }) {
    if (!title?.trim()) return false;
    this.db.wantList.unshift({
      id: "wl-" + Date.now().toString(36),
      title: title.trim(),
      category: category || "all",
      maxPrice: Number(maxPrice) || 500,
      priority: priority || "中",
      note: note || "",
      createdAt: new Date().toISOString().slice(0, 10)
    });
    this.save();
    return true;
  },

  removeWantItem(id) {
    this.db.wantList = this.db.wantList.filter(w => w.id !== id);
    this.save();
  },

  // === Cart ===
  addToCart(productId, qty = 1, customPrice = null) {
    const p = this.getProduct(productId);
    if (!p || p.tradeStatus !== "available" || p.stock <= 0) return { ok: false, error: "此商品目前無法購買" };
    const existing = this.db.cart.find(c => c.id === productId);
    if (existing) { existing.qty = Math.min(p.stock, existing.qty + qty); if (customPrice !== null) existing.customPrice = customPrice; }
    else this.db.cart.push({ id: productId, qty: Math.min(p.stock, qty), customPrice });
    this.save();
    return { ok: true };
  },
  updateCartQty(productId, delta) {
    const item = this.db.cart.find(c => c.id === productId);
    const p = this.getProduct(productId);
    if (!item) return;
    item.qty += delta;
    if (p && item.qty > p.stock) item.qty = p.stock;
    if (item.qty <= 0) this.db.cart = this.db.cart.filter(c => c.id !== productId);
    this.save();
  },
  removeFromCart(productId) { this.db.cart = this.db.cart.filter(c => c.id !== productId); this.save(); },
  clearCart() { this.db.cart = []; this.save(); },

  // === Products CRUD ===
  publishProduct(payload) {
    const u = this.getCurrentUser();
    if (!u) return { ok: false, error: "請先登入會員" };
    if (!payload.title || !payload.price) return { ok: false, error: "請填寫商品名稱與價格" };
    if (payload.category === "beauty") {
      if (!payload.beautyMeta?.expiryDate) return { ok: false, error: "美妝與個人用品必須填寫保存期限！" };
      if (payload.beautyMeta.isPersonalHygiene && payload.beautyMeta.isOpened) return { ok: false, error: MeguriI18n.t("beautyBlockRule") };
    }
    const catObj = this.getCategory(payload.category);
    const subObj = catObj?.subcategories.find(s => s.id === payload.subcategory);
    const item = {
      id: "usr-" + Date.now().toString(36),
      title: payload.title.trim(),
      category: payload.category,
      categoryName: catObj ? catObj.name : payload.category,
      subcategory: payload.subcategory,
      subcategoryName: subObj ? subObj.name : "",
      brand: payload.brand || "個人自售",
      model: payload.model || "-",
      color: payload.color || "-",
      size: payload.size || "-",
      material: payload.material || "-",
      purchaseYear: payload.purchaseYear || 2025,
      usageDuration: payload.usageDuration || "約半年",
      flawDesc: payload.flawDesc || "賣家已如實描述。",
      shippingInfo: payload.shippingInfo || "校園面交免運 / 超商 $60",
      price: Number(payload.price),
      originalPrice: Number(payload.originalPrice) || Math.round(Number(payload.price) * 1.8),
      condition: payload.condition || "保存良好",
      conditionNote: payload.flawDesc || "賣家已如實說明。",
      description: payload.description || "二手良品，歡迎私訊詢問。",
      sellerId: u.id,
      school: payload.school || u.school,
      location: payload.location || u.location,
      listedDate: new Date().toISOString().slice(0, 10),
      stock: Math.max(1, Number(payload.stock) || 1),
      tradeStatus: "available",
      allowBarter: Boolean(payload.allowBarter),
      allowOffer: Boolean(payload.allowOffer),
      campusMeetup: Boolean(payload.campusMeetup !== false),
      departments: payload.departments || [],
      isHot: false, isNew: true, isTodayNew: true, isFeatured: false, isPriceDrop: false,
      isBudget: Number(payload.price) <= 300,
      isUnder100: Number(payload.price) <= 100,
      carbonSavedKg: Number(Math.max(1.0, (Number(payload.originalPrice || payload.price * 2) / 350)).toFixed(1)),
      views: 1, likes: 0,
      photoProvenance: payload.images?.length ? "賣家實拍上傳照片" : "規格展示示意圖（待賣家補拍）",
      uploadedImages: payload.images?.length ? payload.images : [],
      beautyMeta: payload.category === "beauty" ? payload.beautyMeta : null
    };
    this.db.products.unshift(item);
    this.save();
    return { ok: true, product: item };
  },

  updateProduct(id, patch) {
    const p = this.getProduct(id);
    if (!p) return { ok: false, error: "找不到商品" };
    if (patch.category === "beauty" && patch.beautyMeta?.isPersonalHygiene && patch.beautyMeta?.isOpened) {
      return { ok: false, error: MeguriI18n.t("beautyBlockRule") };
    }
    if (patch.images?.length) { patch.uploadedImages = patch.images; patch.photoProvenance = "賣家實拍上傳照片"; delete patch.images; }
    if (patch.price !== undefined && Number(patch.price) < p.price) {
      this.dropProductPrice(id, Number(patch.price));
      delete patch.price;
    }
    Object.assign(p, patch);
    if (patch.stock !== undefined) p.stock = Math.max(0, Number(patch.stock));
    this.save();
    return { ok: true, product: p };
  },

  deleteProduct(id) {
    this.db.products = this.db.products.filter(p => p.id !== id);
    this.db.cart = this.db.cart.filter(c => c.id !== id);
    this.db.wishlist = this.db.wishlist.filter(w => w !== id);
    this.save();
  },

  // === Orders ===
  createOrder({ items, recipient, paymentMethod, notes, ecoPackaging }) {
    const buyer = this.getCurrentUser();
    if (!buyer) return { ok: false, error: "請先登入後再結帳" };
    if (!items?.length) return { ok: false, error: "購物車是空的" };
    const firstProd = this.getProduct(items[0].id);
    const seller = firstProd ? this.getUser(firstProd.sellerId) : null;
    const subtotal = items.reduce((s, it) => {
      const p = this.getProduct(it.id);
      return s + (it.customPrice ?? (p ? p.price : 0)) * it.qty;
    }, 0);
    const shippingFee = recipient.method === "校園面交" || subtotal >= 1500 ? 0 : 60;
    const ecoDiscount = ecoPackaging ? 20 : 0;
    const total = Math.max(0, subtotal + shippingFee - ecoDiscount);
    const order = {
      id: "MGR-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.floor(10 + Math.random() * 89),
      buyerId: buyer.id, buyerName: buyer.name, sellerId: seller?.id || "u-lin", sellerName: seller?.name || "賣家",
      items: items.map(it => { const p = this.getProduct(it.id); return { productId: it.id, title: p?.title || it.id, qty: it.qty, price: it.customPrice ?? (p?.price || 0) }; }),
      subtotal, shippingFee, ecoDiscount, total,
      paymentStatus: paymentMethod === "超商取貨付款" ? "pending_payment" : "paid",
      status: paymentMethod === "超商取貨付款" ? "pending_payment" : "pending_shipment",
      recipient, date: new Date().toISOString().slice(0, 10),
      trackingNo: recipient.method === "校園面交" ? "CAMPUS-" + Math.floor(100 + Math.random() * 899) : "TRK-" + Math.floor(1000000 + Math.random() * 8999999),
      notes: notes || ""
    };
    items.forEach(it => { const p = this.getProduct(it.id); if (p) { p.stock = Math.max(0, p.stock - it.qty); if (p.stock === 0) p.tradeStatus = "sold"; } });
    this.db.orders.unshift(order);
    this.save();
    return { ok: true, order };
  },
  updateOrderStatus(orderId, status, extra = {}) {
    const o = this.db.orders.find(x => x.id === orderId);
    if (!o) return false;
    o.status = status; Object.assign(o, extra);
    if (status === "pending_shipment" && o.paymentStatus === "pending_payment") o.paymentStatus = "paid";
    if (status === "refunded") o.paymentStatus = "refunded";
    if (status === "completed") { const s = this.getUser(o.sellerId); if (s) s.completedTrades = (s.completedTrades || 0) + 1; }
    this.save(); return true;
  },

  // === Barter & PC Swap ===
  createBarter(data) {
    const me = this.getCurrentUser();
    const target = this.getProduct(data.targetProductId);
    if (!me || !target) return { ok: false, error: "請先登入並確認目標商品" };
    const seller = this.getUser(target.sellerId);
    const barter = { id: "bt-req-" + Date.now().toString(36), fromUserId: me.id, fromUserName: me.name, toUserId: seller?.id || "u-lin", toUserName: seller?.name || "賣家", targetProductId: target.id, offeredProductId: data.offeredProductId || "", offeredTitle: data.offeredTitle || "自訂交換物件", offeredValue: Number(data.offeredValue) || 0, targetValue: target.price, cashDiff: data.swapType === "cash_diff" ? Number(data.cashDiff) || 0 : 0, swapType: data.swapType || "direct", terms: data.terms || "校門口面交確認", status: "pending", createdAt: new Date().toISOString().slice(0, 10) };
    this.db.barters.unshift(barter); this.save(); return { ok: true, barter };
  },
  updateBarterStatus(id, status) {
    const b = this.db.barters.find(x => x.id === id);
    if (!b) return false;
    b.status = status;
    if (status === "confirmed") { const p = this.getProduct(b.targetProductId); if (p) p.tradeStatus = "reserved"; }
    this.save(); return true;
  },
  createPcSwap(data) {
    const me = this.getCurrentUser();
    if (!me) return { ok: false, error: "請先登入" };
    const req = {
      id: "pcs-" + Date.now().toString(36),
      fromUserId: me.id, fromUserName: me.name,
      toUserId: data.toUserId || "u-satou", toUserName: data.toUserName || "其他粉絲",
      group: data.group || "SEVENTEEN",
      offeredMember: data.offeredMember, offeredTitle: data.offeredTitle, offeredValue: Number(data.offeredValue) || 150,
      wantedMember: data.wantedMember, wantedTitle: data.wantedTitle, wantedValue: Number(data.wantedValue) || 150,
      swapType: data.swapType || "direct", cashDiff: Number(data.cashDiff) || 0,
      conditionNote: data.conditionNote || "附硬卡套與無酸卡膜",
      shipping: data.shipping || "超商互寄或校園面交",
      status: "pending", date: new Date().toISOString().slice(0, 10)
    };
    this.db.pcSwaps.unshift(req);
    this.save();
    return { ok: true, req };
  },
  updatePcSwapStatus(id, status) {
    const s = this.db.pcSwaps.find(x => x.id === id);
    if (!s) return false;
    s.status = status;
    this.save();
    return true;
  },

  // === Price Offers ===
  createOffer({ productId, offerPrice, note }) {
    const me = this.getCurrentUser(); const p = this.getProduct(productId);
    if (!me || !p) return { ok: false, error: "請先登入" };
    const offer = { id: "of-" + Date.now().toString(36), productId, productTitle: p.title, buyerId: me.id, buyerName: me.name, sellerId: p.sellerId, originalPrice: p.price, offerPrice: Number(offerPrice), note: note || "", status: "pending", date: new Date().toISOString().slice(0, 10) };
    this.db.offers.unshift(offer); this.save(); return { ok: true, offer };
  },
  updateOfferStatus(id, status) { const of = this.db.offers.find(x => x.id === id); if (!of) return false; of.status = status; this.save(); return true; },

  // === Chat ===
  ensureThread(otherUserId, productId = null) {
    const me = this.getCurrentUser(); if (!me) return null;
    let th = this.db.threads.find(t => t.participants.includes(me.id) && t.participants.includes(otherUserId) && (!productId || t.productId === productId));
    if (!th) { const p = productId ? this.getProduct(productId) : null; th = { id: "th-" + Date.now().toString(36), participants: [me.id, otherUserId], productId: productId || "", productTitle: p?.title || "", messages: [] }; this.db.threads.unshift(th); this.save(); }
    return th;
  },
  sendMessage(threadId, text) {
    const me = this.getCurrentUser(); const th = this.db.threads.find(t => t.id === threadId);
    if (!me || !th || !text.trim()) return false;
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    th.messages.push({ id: "m-" + Date.now().toString(36), senderId: me.id, text: text.trim(), time: stamp });
    this.save(); return true;
  },

  // === Reviews / Reports / Categories ===
  addReview({ productId, sellerId, rating, comment }) {
    const me = this.getCurrentUser();
    this.db.reviews.unshift({ id: "rv-" + Date.now().toString(36), productId, sellerId, buyerName: me?.name || "買家", rating: Number(rating) || 5, comment: comment || "交易愉快！", date: new Date().toISOString().slice(0, 10) });
    const s = this.getUser(sellerId);
    if (s) { const all = this.db.reviews.filter(r => r.sellerId === sellerId); s.reviewCount = all.length; s.rating = Number((all.reduce((a, r) => a + r.rating, 0) / all.length).toFixed(1)); }
    this.save();
  },
  addReport({ productId, reason }) {
    const p = this.getProduct(productId); const me = this.getCurrentUser();
    this.db.reports.unshift({ id: "rp-" + Date.now().toString(36), productId, productTitle: p?.title || productId, reporterName: me?.name || "匿名用戶", reason, status: "open", date: new Date().toISOString().slice(0, 10) });
    this.save();
  },
  addCategory(name, icon = "tag") { this.db.categories.push({ id: "cat-" + Date.now().toString(36), name: name.trim(), icon, accent: "#826B54", subcategories: [] }); this.save(); },
  addSubcategory(catId, subName) { const c = this.getCategory(catId); if (!c || !subName.trim()) return false; c.subcategories.push({ id: "sub-" + Date.now().toString(36), name: subName.trim() }); this.save(); return true; },
  deleteCategory(catId) { this.db.categories = this.db.categories.filter(c => c.id !== catId); this.save(); }
};
