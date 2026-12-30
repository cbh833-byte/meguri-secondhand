/**
 * 巡日選物 MEGURI - 核心資料儲存與持久化引擎 (localStorage + 可選本機 REST API /api/db)
 */

const STORAGE_KEY = "meguri_platform_db_v2";

function createSeedDatabase() {
  const products = buildInitialProducts();
  const users = [...SEED_SELLERS, SEED_ADMIN].map(u => ({
    ...u,
    password: u.role === "admin" ? "admin123" : "demo123",
    addresses: u.addresses || [{ id: "addr-def-" + u.id, name: u.name, phone: "0912-000-000", type: "campus", detail: `${u.school} 校門口（面交）` }],
    suspended: false
  }));
  return {
    version: 2,
    categories: JSON.parse(JSON.stringify(MEGURI_CATEGORIES_DEFAULT)),
    products,
    users,
    reviews: JSON.parse(JSON.stringify(SEED_REVIEWS)),
    barters: JSON.parse(JSON.stringify(SEED_BARTERS)),
    orders: JSON.parse(JSON.stringify(SEED_ORDERS)),
    threads: JSON.parse(JSON.stringify(SEED_THREADS)),
    reports: JSON.parse(JSON.stringify(SEED_REPORTS)),
    offers: JSON.parse(JSON.stringify(SEED_OFFERS)),
    ecoBase: {
      monthlyTrades: 318,
      monthlyBarters: 84,
      reusedItems: 1492,
      wasteReduced: 1624
    },
    cart: [],
    wishlist: ["ad-01", "lv-01", "dc-01"],
    following: ["u-lin", "u-satou"],
    currentUserId: "u-demo",
    isEcoPackaging: true
  };
}

const MeguriStore = {
  db: null,
  apiConnected: false,

  async init() {
    // 1. 先從 localStorage 讀取
    let loaded = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) loaded = JSON.parse(raw);
    } catch (_) {}

    // 2. 嘗試偵測本機 REST API (server.ps1)
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) {
        this.apiConnected = true;
        const dbRes = await fetch("/api/db", { cache: "no-store" });
        if (dbRes.ok) {
          const remote = await dbRes.json();
          if (remote && remote.version === 2 && Array.isArray(remote.products) && remote.products.length > 0) {
            loaded = remote;
          }
        }
      }
    } catch (_) {
      this.apiConnected = false;
    }

    if (!loaded || loaded.version !== 2 || !Array.isArray(loaded.products) || loaded.products.length < 10) {
      this.db = createSeedDatabase();
      this.save();
    } else {
      this.db = loaded;
      // 補回插畫圖片 (若 API db.json 僅存 metadata 或重新確保每件商品都有圖片)
      this.db.products.forEach(p => {
        if (!Array.isArray(p.images) || p.images.length === 0) {
          p.images = [
            window.generateMeguriImage(p, 0),
            window.generateMeguriImage(p, 1),
            window.generateMeguriImage(p, 2)
          ];
        }
      });
    }
    return this.db;
  },

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
    } catch (e) {
      // 若使用者上傳過多高解析照片超過配額，提示而不當機
      console.warn("localStorage save warning:", e.message);
    }
    if (this.apiConnected) {
      fetch("/api/db", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(this.db)
      }).catch(() => {});
    }
  },

  resetDemoData() {
    this.db = createSeedDatabase();
    this.save();
  },

  getUser(id) {
    return this.db.users.find(u => u.id === id) || null;
  },

  getCurrentUser() {
    return this.db.currentUserId ? this.getUser(this.db.currentUserId) : null;
  },

  getProduct(id) {
    return this.db.products.find(p => p.id === id) || null;
  },

  getCategory(id) {
    return this.db.categories.find(c => c.id === id) || null;
  },

  getEcoStats() {
    const completedOrders = this.db.orders.filter(o => o.status === "completed").length;
    const confirmedBarters = this.db.barters.filter(b => b.status === "confirmed").length;
    const totalCarbon = this.db.products.reduce((s, p) => s + (Number(p.carbonSavedKg) || 0), 0);
    return {
      monthlyTrades: this.db.ecoBase.monthlyTrades + completedOrders,
      monthlyBarters: this.db.ecoBase.monthlyBarters + confirmedBarters,
      reusedItems: this.db.ecoBase.reusedItems + completedOrders + confirmedBarters,
      wasteReduced: this.db.ecoBase.wasteReduced + completedOrders + confirmedBarters * 2,
      carbonKg: Math.round(8650 + totalCarbon * 4)
    };
  },

  // === Auth ===
  login(email, password) {
    const u = this.db.users.find(x => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u) return { ok: false, error: "找不到此帳號，請確認 Email 或先註冊。" };
    if (u.suspended) return { ok: false, error: "此帳號已被管理員停權。" };
    if (password && u.password && u.password !== password) return { ok: false, error: "密碼不正確（示範帳號密碼：demo123 / 管理員：admin123）。" };
    this.db.currentUserId = u.id;
    this.save();
    return { ok: true, user: u };
  },

  switchRoleDemo(role) {
    let target = null;
    if (role === "admin") target = this.db.users.find(u => u.role === "admin");
    else if (role === "seller") target = this.db.users.find(u => u.id === "u-lin");
    else target = this.db.users.find(u => u.id === "u-demo");
    if (target) {
      this.db.currentUserId = target.id;
      this.save();
    }
    return target;
  },

  register({ name, email, password, school, department, grade, role }) {
    if (!name || !email) return { ok: false, error: "請填寫姓名與 Email。" };
    if (this.db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, error: "此 Email 已被註冊。" };
    }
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
      rating: 5.0,
      reviewCount: 0,
      followers: 0,
      completedTrades: 0,
      responseRate: "100%",
      bio: `${school || ""} ${department || ""} 同學，歡迎交流與校園面交！`,
      avatarBg: "#7D8B78",
      avatarChar: name.trim().charAt(0) || "新",
      addresses: [{ id: "addr-" + Date.now(), name: name.trim(), phone: "0900-000-000", type: "campus", detail: `${school || "校園"} 門口面交` }],
      suspended: false
    };
    this.db.users.push(newUser);
    this.db.currentUserId = newUser.id;
    this.save();
    return { ok: true, user: newUser };
  },

  logout() {
    this.db.currentUserId = null;
    this.save();
  },

  updateProfile(patch) {
    const u = this.getCurrentUser();
    if (!u) return false;
    Object.assign(u, patch);
    this.save();
    return true;
  },

  addAddress(addr) {
    const u = this.getCurrentUser();
    if (!u) return false;
    u.addresses = u.addresses || [];
    u.addresses.push({ id: "addr-" + Date.now().toString(36), ...addr });
    this.save();
    return true;
  },

  removeAddress(addrId) {
    const u = this.getCurrentUser();
    if (!u || !u.addresses) return false;
    u.addresses = u.addresses.filter(a => a.id !== addrId);
    this.save();
    return true;
  },

  // === Wishlist & Follows ===
  toggleWishlist(productId) {
    const i = this.db.wishlist.indexOf(productId);
    if (i > -1) this.db.wishlist.splice(i, 1);
    else this.db.wishlist.push(productId);
    this.save();
    return i === -1;
  },

  toggleFollow(sellerId) {
    const i = this.db.following.indexOf(sellerId);
    const seller = this.getUser(sellerId);
    if (i > -1) {
      this.db.following.splice(i, 1);
      if (seller && seller.followers > 0) seller.followers--;
    } else {
      this.db.following.push(sellerId);
      if (seller) seller.followers++;
    }
    this.save();
    return i === -1;
  },

  // === Cart ===
  addToCart(productId, qty = 1, customPrice = null) {
    const p = this.getProduct(productId);
    if (!p || p.tradeStatus !== "available" || p.stock <= 0) return { ok: false, error: "此商品目前無法購買" };
    const existing = this.db.cart.find(c => c.id === productId);
    if (existing) {
      existing.qty = Math.min(p.stock, existing.qty + qty);
      if (customPrice !== null) existing.customPrice = customPrice;
    } else {
      this.db.cart.push({ id: productId, qty: Math.min(p.stock, qty), customPrice });
    }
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

  removeFromCart(productId) {
    this.db.cart = this.db.cart.filter(c => c.id !== productId);
    this.save();
  },

  clearCart() {
    this.db.cart = [];
    this.save();
  },

  // === Products CRUD (含美妝安全規範檢查) ===
  publishProduct(payload) {
    const u = this.getCurrentUser();
    if (!u) return { ok: false, error: "請先登入會員" };
    if (!payload.title || !payload.price) return { ok: false, error: "請填寫商品名稱與價格" };

    // 美妝與個人衛生用品強制檢核
    if (payload.category === "beauty") {
      if (!payload.beautyMeta?.expiryDate) {
        return { ok: false, error: "美妝與個人用品必須填寫保存期限！" };
      }
      if (payload.beautyMeta.isPersonalHygiene && payload.beautyMeta.isOpened) {
        return { ok: false, error: window.MeguriI18n.t("beautyBlockRule") };
      }
    }

    const catObj = this.getCategory(payload.category);
    const subObj = catObj?.subcategories.find(s => s.id === payload.subcategory);
    const id = "usr-" + Date.now().toString(36);
    const item = {
      id,
      title: payload.title.trim(),
      category: payload.category,
      categoryName: catObj ? catObj.name : payload.category,
      subcategory: payload.subcategory,
      subcategoryName: subObj ? subObj.name : "",
      motif: payload.category === "art-design" ? "marker" : payload.category === "stem-tech" ? "circuit" : payload.category === "digital-3c" ? "headphones" : payload.category === "beauty" ? "beauty" : payload.category === "sports" ? "yoga" : payload.category === "fashion" ? "shirt" : payload.category === "collectibles" ? "album" : payload.category === "books-study" ? "book" : payload.category === "student" ? "notebook" : "kettle",
      price: Number(payload.price),
      originalPrice: Number(payload.originalPrice) || Math.round(Number(payload.price) * 1.8),
      condition: payload.condition || "保存良好",
      conditionNote: payload.conditionNote || "賣家已如實拍攝並說明現況。",
      description: payload.description || "二手良品，歡迎私訊詢問或面交。",
      sellerId: u.id,
      school: payload.school || u.school,
      location: payload.location || u.location,
      listedDate: new Date().toISOString().slice(0, 10),
      stock: Math.max(1, Number(payload.stock) || 1),
      tradeStatus: "available",
      allowBarter: Boolean(payload.allowBarter),
      allowOffer: Boolean(payload.allowOffer),
      departments: payload.departments || [u.department ? (MEGURI_ALL_DEPARTMENTS.find(d => d.name === u.department)?.id || "commercial-design") : "commercial-design"],
      isHot: false,
      isNew: true,
      isFeatured: false,
      isPriceDrop: false,
      isBudget: Number(payload.price) <= 300,
      carbonSavedKg: Number(Math.max(1.0, (Number(payload.originalPrice || payload.price * 2) / 350)).toFixed(1)),
      campusMeetup: Boolean(payload.campusMeetup !== false),
      views: 1,
      likes: 0,
      beautyMeta: payload.category === "beauty" ? payload.beautyMeta : null,
      images: (Array.isArray(payload.images) && payload.images.length > 0)
        ? payload.images
        : []
    };
    if (item.images.length === 0) {
      item.images = [
        window.generateMeguriImage(item, 0),
        window.generateMeguriImage(item, 1)
      ];
    }
    this.db.products.unshift(item);
    this.save();
    return { ok: true, product: item };
  },

  updateProduct(id, patch) {
    const p = this.getProduct(id);
    if (!p) return { ok: false, error: "找不到商品" };
    if (patch.category === "beauty" && patch.beautyMeta?.isPersonalHygiene && patch.beautyMeta?.isOpened) {
      return { ok: false, error: window.MeguriI18n.t("beautyBlockRule") };
    }
    Object.assign(p, patch);
    if (patch.price !== undefined) {
      p.price = Number(patch.price);
      p.isBudget = p.price <= 300;
    }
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
    if (!items || items.length === 0) return { ok: false, error: "購物車是空的" };

    const firstProd = this.getProduct(items[0].id);
    const seller = firstProd ? this.getUser(firstProd.sellerId) : null;
    const subtotal = items.reduce((s, it) => {
      const p = this.getProduct(it.id);
      const price = it.customPrice !== null && it.customPrice !== undefined ? it.customPrice : (p ? p.price : 0);
      return s + price * it.qty;
    }, 0);
    const shippingFee = recipient.method === "校園面交" || subtotal >= 1500 ? 0 : 60;
    const ecoDiscount = ecoPackaging ? 20 : 0;
    const total = Math.max(0, subtotal + shippingFee - ecoDiscount);

    const order = {
      id: "MGR-" + new Date().toISOString().slice(2, 10).replace(/-/g, "") + "-" + Math.floor(10 + Math.random() * 89),
      buyerId: buyer.id,
      buyerName: buyer.name,
      sellerId: seller ? seller.id : "u-lin",
      sellerName: seller ? seller.name : "賣家",
      items: items.map(it => {
        const p = this.getProduct(it.id);
        return {
          productId: it.id,
          title: p ? p.title : it.id,
          qty: it.qty,
          price: it.customPrice !== null && it.customPrice !== undefined ? it.customPrice : (p ? p.price : 0)
        };
      }),
      subtotal,
      shippingFee,
      ecoDiscount,
      total,
      paymentStatus: paymentMethod === "超商取貨付款" ? "pending_payment" : "paid",
      status: paymentMethod === "超商取貨付款" ? "pending_payment" : "pending_shipment",
      recipient,
      date: new Date().toISOString().slice(0, 10),
      trackingNo: recipient.method === "校園面交" ? "CAMPUS-" + Math.floor(100 + Math.random() * 899) : "TRK-" + Math.floor(1000000 + Math.random() * 8999999),
      notes: notes || ""
    };

    // 扣減庫存
    items.forEach(it => {
      const p = this.getProduct(it.id);
      if (p) {
        p.stock = Math.max(0, p.stock - it.qty);
        if (p.stock === 0) p.tradeStatus = "sold";
      }
    });

    this.db.orders.unshift(order);
    this.save();
    return { ok: true, order };
  },

  updateOrderStatus(orderId, status, extra = {}) {
    const o = this.db.orders.find(x => x.id === orderId);
    if (!o) return false;
    o.status = status;
    Object.assign(o, extra);
    if (status === "pending_shipment" && o.paymentStatus === "pending_payment") o.paymentStatus = "paid";
    if (status === "refunded") o.paymentStatus = "refunded";
    if (status === "completed") {
      const seller = this.getUser(o.sellerId);
      if (seller) seller.completedTrades = (seller.completedTrades || 0) + 1;
    }
    this.save();
    return true;
  },

  // === Barter (以物換物) ===
  createBarter({ targetProductId, offeredProductId, offeredTitle, offeredValue, swapType, cashDiff, terms }) {
    const me = this.getCurrentUser();
    const target = this.getProduct(targetProductId);
    if (!me || !target) return { ok: false, error: "請先登入並確認目標商品" };
    const seller = this.getUser(target.sellerId);
    const barter = {
      id: "bt-req-" + Date.now().toString(36),
      fromUserId: me.id,
      fromUserName: me.name,
      toUserId: seller ? seller.id : "u-lin",
      toUserName: seller ? seller.name : "賣家",
      targetProductId,
      offeredProductId: offeredProductId || "",
      offeredTitle: offeredTitle || "自訂交換物件",
      offeredValue: Number(offeredValue) || 0,
      targetValue: target.price,
      cashDiff: swapType === "cash_diff" ? Number(cashDiff) || 0 : 0,
      swapType: swapType || "direct",
      terms: terms || "站內私訊約定時間與校區面交檢查。",
      status: "pending",
      createdAt: new Date().toISOString().slice(0, 10)
    };
    this.db.barters.unshift(barter);
    this.save();
    return { ok: true, barter };
  },

  updateBarterStatus(id, status) {
    const b = this.db.barters.find(x => x.id === id);
    if (!b) return false;
    b.status = status;
    if (status === "confirmed") {
      const p = this.getProduct(b.targetProductId);
      if (p) p.tradeStatus = "reserved";
    }
    this.save();
    return true;
  },

  // === Price Offers (議價) ===
  createOffer({ productId, offerPrice, note }) {
    const me = this.getCurrentUser();
    const p = this.getProduct(productId);
    if (!me || !p) return { ok: false, error: "請先登入" };
    const offer = {
      id: "of-" + Date.now().toString(36),
      productId,
      productTitle: p.title,
      buyerId: me.id,
      buyerName: me.name,
      sellerId: p.sellerId,
      originalPrice: p.price,
      offerPrice: Number(offerPrice),
      note: note || "",
      status: "pending",
      date: new Date().toISOString().slice(0, 10)
    };
    this.db.offers.unshift(offer);
    this.save();
    return { ok: true, offer };
  },

  updateOfferStatus(id, status) {
    const of = this.db.offers.find(x => x.id === id);
    if (!of) return false;
    of.status = status;
    this.save();
    return true;
  },

  // === Chat / Messaging ===
  ensureThread(otherUserId, productId = null) {
    const me = this.getCurrentUser();
    if (!me) return null;
    let th = this.db.threads.find(t => t.participants.includes(me.id) && t.participants.includes(otherUserId) && (!productId || t.productId === productId));
    if (!th) {
      const prod = productId ? this.getProduct(productId) : null;
      th = {
        id: "th-" + Date.now().toString(36),
        participants: [me.id, otherUserId],
        productId: productId || "",
        productTitle: prod ? prod.title : "",
        messages: []
      };
      this.db.threads.unshift(th);
      this.save();
    }
    return th;
  },

  sendMessage(threadId, text) {
    const me = this.getCurrentUser();
    const th = this.db.threads.find(t => t.id === threadId);
    if (!me || !th || !text.trim()) return false;
    const now = new Date();
    const stamp = `${now.toISOString().slice(0, 10)} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    th.messages.push({ id: "m-" + Date.now().toString(36), senderId: me.id, text: text.trim(), time: stamp });
    this.save();
    return true;
  },

  // === Reviews & Reports ===
  addReview({ productId, sellerId, rating, comment }) {
    const me = this.getCurrentUser();
    this.db.reviews.unshift({
      id: "rv-" + Date.now().toString(36),
      productId,
      sellerId,
      buyerName: me ? me.name : "買家",
      rating: Number(rating) || 5,
      comment: comment || "商品如實描述，交易愉快！",
      date: new Date().toISOString().slice(0, 10)
    });
    const seller = this.getUser(sellerId);
    if (seller) {
      const all = this.db.reviews.filter(r => r.sellerId === sellerId);
      seller.reviewCount = all.length;
      seller.rating = Number((all.reduce((s, r) => s + r.rating, 0) / all.length).toFixed(1));
    }
    this.save();
  },

  addReport({ productId, reason }) {
    const p = this.getProduct(productId);
    const me = this.getCurrentUser();
    this.db.reports.unshift({
      id: "rp-" + Date.now().toString(36),
      productId,
      productTitle: p ? p.title : productId,
      reporterName: me ? me.name : "匿名用戶",
      reason,
      status: "open",
      date: new Date().toISOString().slice(0, 10)
    });
    this.save();
  },

  // === Admin Category Management ===
  addCategory(name, icon = "tag") {
    const id = "cat-" + Date.now().toString(36);
    this.db.categories.push({ id, name: name.trim(), icon, accent: "#826B54", subcategories: [] });
    this.save();
  },

  addSubcategory(catId, subName) {
    const c = this.getCategory(catId);
    if (!c || !subName.trim()) return false;
    c.subcategories.push({ id: "sub-" + Date.now().toString(36), name: subName.trim() });
    this.save();
    return true;
  },

  deleteCategory(catId) {
    this.db.categories = this.db.categories.filter(c => c.id !== catId);
    this.save();
  }
};
