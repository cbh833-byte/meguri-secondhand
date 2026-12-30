/**
 * 巡日選物 MEGURI - 完整分類、科系、學校與成色資料定義
 */

const MEGURI_CONDITIONS = [
  { id: "sealed", grade: "S", label: "全新未拆封", desc: "未開封、原廠封膜或吊牌完整，無任何使用痕跡。" },
  { id: "near-new", grade: "A+", label: "近全新", desc: "僅試用或極短暫使用 1-3 次，外觀潔淨如新，無瑕疵。" },
  { id: "good", grade: "A", label: "保存良好", desc: "正常妥善保存，可能有極細微日常接觸痕跡，功能 100% 正常。" },
  { id: "used", grade: "B+", label: "正常使用痕跡", desc: "具日常使用感（如書頁微翻閱、皮革包漿或輕微刮紋），不影響使用。" },
  { id: "flawed", grade: "B", label: "有明顯瑕疵", desc: "有明顯磨損、缺件或污痕，已如實拍照標註並反映於優惠價格。" }
];

const MEGURI_TRADE_STATUS = [
  { id: "available", label: "可購買", color: "#5E7A63" },
  { id: "reserved", label: "預訂中", color: "#B88B4A" },
  { id: "sold", label: "已售出", color: "#8E857C" },
  { id: "suspended", label: "已下架", color: "#B85D43" }
];

const MEGURI_ORDER_STATUS = [
  { id: "pending_payment", label: "待付款" },
  { id: "pending_shipment", label: "待出貨" },
  { id: "shipping", label: "運送中" },
  { id: "delivered", label: "已送達" },
  { id: "completed", label: "已完成" },
  { id: "cancelled", label: "已取消" },
  { id: "refund_requested", label: "退款申請中" },
  { id: "disputed", label: "糾紛處理中" },
  { id: "refunded", label: "已退款" }
];

const MEGURI_LOCATIONS = [
  "台北市大安區", "台北市中正區", "台北市信義區", "台北市松山區", "台北市文山區",
  "新北市板橋區", "新北市新莊區", "新北市淡水區", "桃園市中壢區", "新竹市東區",
  "台中市西屯區", "台中市南區", "台南市東區", "高雄市鼓山區", "高雄市三民區"
];

const MEGURI_SCHOOLS = [
  "國立臺灣大學", "國立政治大學", "國立臺灣師範大學", "國立臺灣科技大學",
  "國立臺北科技大學", "國立臺北藝術大學", "國立臺灣藝術大學", "實踐大學",
  "輔仁大學", "銘傳大學", "世新大學", "大同大學", "淡江大學", "中原大學",
  "國立清華大學", "國立陽明交通大學", "國立成功大學", "國立中興大學",
  "東海大學", "逢甲大學", "國立中山大學", "高雄醫學大學", "臺北醫學大學", "長庚大學"
];

const MEGURI_CATEGORIES_DEFAULT = [
  {
    id: "student",
    name: "學生用品",
    icon: "backpack",
    accent: "#6B7E68",
    subcategories: [
      { id: "stationery", name: "文具用品" },
      { id: "notebook", name: "筆記本" },
      { id: "loose-leaf", name: "活頁紙" },
      { id: "calculator", name: "計算機" },
      { id: "books-s", name: "書籍" },
      { id: "reference-s", name: "參考書" },
      { id: "school-bag", name: "書包" },
      { id: "pencil-case", name: "筆袋" },
      { id: "desk-organizer", name: "桌面收納" },
      { id: "pc-tablet-acc", name: "電腦及平板配件" }
    ]
  },
  {
    id: "art-design",
    name: "藝術與設計類",
    icon: "palette",
    accent: "#B85D43",
    subcategories: [
      { id: "marker", name: "麥克筆" },
      { id: "colored-pencil", name: "色鉛筆" },
      { id: "watercolor", name: "水彩" },
      { id: "acrylic", name: "壓克力顏料" },
      { id: "paint-brush", name: "畫筆" },
      { id: "palette", name: "調色盤" },
      { id: "sketchbook", name: "素描本" },
      { id: "drawing-paper", name: "畫紙" },
      { id: "utility-knife", name: "美工刀" },
      { id: "cutting-mat", name: "切割墊" },
      { id: "technical-pen", name: "針筆" },
      { id: "fineliner", name: "代針筆" },
      { id: "model-material", name: "設計模型材料" },
      { id: "drawing-tablet", name: "繪圖板" },
      { id: "digital-drawing", name: "數位繪圖設備" },
      { id: "design-books", name: "設計相關書籍" }
    ]
  },
  {
    id: "stem-tech",
    name: "理工與科技類",
    icon: "cpu",
    accent: "#4E6478",
    subcategories: [
      { id: "sci-calculator", name: "工程計算機" },
      { id: "electronic-parts", name: "電子零件" },
      { id: "pcb", name: "電路板" },
      { id: "lab-gear", name: "實驗器材" },
      { id: "sci-model", name: "科學模型" },
      { id: "measuring-tool", name: "測量工具" },
      { id: "eng-drafting", name: "工程繪圖工具" },
      { id: "dev-board", name: "開發板" },
      { id: "electronic-lab", name: "電子實驗用品" }
    ]
  },
  {
    id: "fashion",
    name: "服飾穿搭",
    icon: "shirt",
    accent: "#9C7B63",
    subcategories: [
      { id: "womenswear", name: "女裝" },
      { id: "menswear", name: "男裝" },
      { id: "outerwear", name: "外套" },
      { id: "pants", name: "褲子" },
      { id: "skirt", name: "裙子" },
      { id: "shoes", name: "鞋子" },
      { id: "bags", name: "包包" },
      { id: "hats", name: "帽子" },
      { id: "jewelry", name: "飾品" },
      { id: "accessories", name: "配件" }
    ]
  },
  {
    id: "living",
    name: "生活用品",
    icon: "coffee",
    accent: "#826B54",
    subcategories: [
      { id: "kitchen", name: "廚房用品" },
      { id: "home-goods", name: "家居用品" },
      { id: "storage", name: "收納用品" },
      { id: "small-appliance", name: "小家電" },
      { id: "bedding", name: "寢具" },
      { id: "cleaning", name: "清潔用品" },
      { id: "decor", name: "裝飾品" }
    ]
  },
  {
    id: "digital-3c",
    name: "3C 數位產品",
    icon: "smartphone",
    accent: "#5C6872",
    subcategories: [
      { id: "phone", name: "手機" },
      { id: "tablet", name: "平板" },
      { id: "computer", name: "電腦" },
      { id: "headphones", name: "耳機" },
      { id: "keyboard", name: "鍵盤" },
      { id: "mouse", name: "滑鼠" },
      { id: "camera", name: "相機" },
      { id: "elec-acc", name: "電子配件" },
      { id: "charging", name: "充電設備" }
    ]
  },
  {
    id: "collectibles",
    name: "娛樂收藏",
    icon: "disc-3",
    accent: "#A06B6B",
    subcategories: [
      { id: "album", name: "音樂專輯" },
      { id: "photocard", name: "明星小卡" },
      { id: "plush", name: "娃娃" },
      { id: "anime-merch", name: "動漫周邊" },
      { id: "figure", name: "公仔" },
      { id: "manga", name: "漫畫" },
      { id: "game", name: "遊戲" },
      { id: "concert-merch", name: "演唱會周邊" },
      { id: "collection", name: "收藏品" }
    ]
  },
  {
    id: "books-study",
    name: "書籍及學習用品",
    icon: "book-open",
    accent: "#5E7A63",
    subcategories: [
      { id: "leisure-book", name: "課外讀物" },
      { id: "textbook", name: "教科書" },
      { id: "language-book", name: "語言學習書" },
      { id: "exam-book", name: "考試參考書" },
      { id: "dictionary", name: "字典" },
      { id: "learning-kit", name: "學習教材" }
    ]
  },
  {
    id: "sports",
    name: "運動用品",
    icon: "dumbbell",
    accent: "#587266",
    subcategories: [
      { id: "sportswear", name: "運動服" },
      { id: "sport-shoes", name: "運動鞋" },
      { id: "yoga-mat", name: "瑜伽墊" },
      { id: "fitness-gear", name: "健身器材" },
      { id: "ball-gear", name: "球類用品" },
      { id: "outdoor", name: "戶外用品" }
    ]
  },
  {
    id: "beauty",
    name: "美妝及個人用品",
    icon: "sparkles",
    accent: "#AE7A72",
    safetyNotice: true,
    subcategories: [
      { id: "makeup-pouch", name: "化妝包" },
      { id: "beauty-storage", name: "美妝收納" },
      { id: "mirror", name: "鏡子" },
      { id: "beauty-tool", name: "美妝工具" },
      { id: "personal-care", name: "個人護理用品" }
    ]
  }
];

const MEGURI_DEPARTMENT_GROUPS = [
  {
    id: "art-design-group",
    name: "藝術與設計類",
    icon: "palette",
    accent: "#B85D43",
    departments: [
      { id: "commercial-design", name: "商業設計系", cats: ["art-design", "student", "digital-3c"], keywords: ["麥克筆", "素描本", "切割墊", "繪圖板", "設計"] },
      { id: "visual-comm", name: "視覺傳達設計系", cats: ["art-design", "books-study", "student"], keywords: ["代針筆", "色鉛筆", "設計", "字體", "素描"] },
      { id: "product-design", name: "產品設計系", cats: ["art-design", "stem-tech"], keywords: ["模型", "麥克筆", "切割墊", "美工刀", "比例尺"] },
      { id: "interior-design", name: "室內設計系", cats: ["art-design", "living"], keywords: ["比例尺", "模型", "繪圖", "麥克筆", "切割墊"] },
      { id: "architecture", name: "建築系", cats: ["art-design", "stem-tech"], keywords: ["模型", "比例尺", "製圖", "切割墊", "針筆"] },
      { id: "digital-media", name: "數位媒體設計系", cats: ["art-design", "digital-3c"], keywords: ["繪圖板", "平板", "耳機", "鍵盤", "設計"] },
      { id: "animation", name: "動畫系", cats: ["art-design", "collectibles"], keywords: ["繪圖板", "素描本", "色鉛筆", "公仔", "畫紙"] },
      { id: "multimedia", name: "多媒體設計系", cats: ["digital-3c", "art-design"], keywords: ["相機", "耳機", "繪圖板", "充電", "滑鼠"] },
      { id: "fashion-design", name: "服裝設計系", cats: ["fashion", "art-design"], keywords: ["布料", "縫紉", "人台", "切割墊", "穿搭"] },
      { id: "fine-arts", name: "美術系", cats: ["art-design"], keywords: ["水彩", "壓克力", "畫筆", "調色盤", "畫紙"] },
      { id: "industrial-design", name: "工業設計系", cats: ["art-design", "stem-tech"], keywords: ["模型", "繪圖", "游標卡尺", "麥克筆", "測量"] },
      { id: "photography", name: "攝影系", cats: ["digital-3c", "art-design"], keywords: ["相機", "鏡頭", "腳架", "底片", "包包"] }
    ]
  },
  {
    id: "stem-group",
    name: "理工與科技類",
    icon: "cpu",
    accent: "#4E6478",
    departments: [
      { id: "csie", name: "資訊工程系", cats: ["stem-tech", "digital-3c", "books-study"], keywords: ["開發板", "鍵盤", "電子", "電腦", "滑鼠"] },
      { id: "ee", name: "電機工程系", cats: ["stem-tech", "digital-3c"], keywords: ["電路板", "電子零件", "開發板", "計算機", "實驗"] },
      { id: "me", name: "機械工程系", cats: ["stem-tech", "student"], keywords: ["測量", "卡尺", "計算機", "製圖", "模型"] },
      { id: "che", name: "化學工程系", cats: ["stem-tech", "books-study"], keywords: ["實驗", "護目鏡", "教科書", "科學", "計算機"] },
      { id: "ce", name: "土木工程系", cats: ["stem-tech", "art-design"], keywords: ["比例尺", "測量", "製圖", "計算機", "教科書"] },
      { id: "electronic-eng", name: "電子工程系", cats: ["stem-tech", "digital-3c"], keywords: ["焊接", "麵包板", "電路板", "開發板", "電子"] },
      { id: "im", name: "資訊管理系", cats: ["digital-3c", "books-study", "student"], keywords: ["電腦", "滑鼠", "參考書", "平板", "筆記本"] },
      { id: "math", name: "數學系", cats: ["books-study", "student", "stem-tech"], keywords: ["計算機", "筆記本", "活頁紙", "參考書", "教科書"] },
      { id: "physics", name: "物理系", cats: ["stem-tech", "books-study"], keywords: ["實驗", "計算機", "教科書", "科學模型", "電子"] },
      { id: "chemistry", name: "化學系", cats: ["stem-tech", "books-study"], keywords: ["分子模型", "實驗", "實驗衣", "教科書", "玻璃"] },
      { id: "biotech", name: "生物科技系", cats: ["stem-tech", "books-study"], keywords: ["實驗", "教科書", "筆記本", "科學模型", "收納"] },
      { id: "materials", name: "材料工程系", cats: ["stem-tech", "art-design"], keywords: ["測量", "實驗", "模型", "計算機", "教科書"] }
    ]
  },
  {
    id: "humanities-group",
    name: "人文與社會科學類",
    icon: "book-open",
    accent: "#5E7A63",
    departments: [
      { id: "chinese-lit", name: "中文系", cats: ["books-study", "student"], keywords: ["課外讀物", "字典", "筆記本", "文具", "書"] },
      { id: "foreign-lang", name: "外文系", cats: ["books-study", "student"], keywords: ["語言", "字典", "小說", "耳機", "筆記本"] },
      { id: "japanese", name: "日文系", cats: ["books-study", "collectibles", "student"], keywords: ["日文", "字典", "JLPT", "教材", "漫畫"] },
      { id: "korean", name: "韓文系", cats: ["books-study", "collectibles"], keywords: ["韓文", "小卡", "專輯", "教材", "語言"] },
      { id: "history", name: "歷史系", cats: ["books-study", "student"], keywords: ["歷史", "教科書", "活頁紙", "書", "文具"] },
      { id: "philosophy", name: "哲學系", cats: ["books-study", "living"], keywords: ["課外讀物", "筆記本", "教科書", "咖啡", "書"] },
      { id: "psychology", name: "心理系", cats: ["books-study", "student"], keywords: ["心理學", "教科書", "統計", "參考書", "筆記本"] },
      { id: "sociology", name: "社會系", cats: ["books-study", "student"], keywords: ["社會", "課外讀物", "參考書", "筆記本", "書包"] },
      { id: "mass-comm", name: "大眾傳播系", cats: ["digital-3c", "books-study"], keywords: ["相機", "耳機", "麥克風", "腳架", "充電"] },
      { id: "journalism", name: "新聞系", cats: ["digital-3c", "student", "books-study"], keywords: ["相機", "筆記本", "筆袋", "平板", "書"] },
      { id: "advertising", name: "廣告系", cats: ["art-design", "books-study", "digital-3c"], keywords: ["設計", "繪圖", "書籍", "行銷", "相機"] },
      { id: "cultural-creative", name: "文化創意產業系", cats: ["art-design", "living", "collectibles"], keywords: ["設計", "收藏", "書", "手作", "生活"] }
    ]
  },
  {
    id: "business-group",
    name: "商業與管理類",
    icon: "briefcase",
    accent: "#8A765E",
    departments: [
      { id: "ba", name: "企業管理系", cats: ["books-study", "student", "fashion"], keywords: ["計算機", "參考書", "襯衫", "包包", "教科書"] },
      { id: "intl-trade", name: "國際貿易系", cats: ["books-study", "student"], keywords: ["英文", "計算機", "證照", "字典", "書"] },
      { id: "finance", name: "財務金融系", cats: ["student", "books-study", "fashion"], keywords: ["財務計算機", "參考書", "證照", "襯衫", "活頁紙"] },
      { id: "accounting", name: "會計系", cats: ["student", "books-study"], keywords: ["會計", "計算機", "參考書", "活頁紙", "桌面收納"] },
      { id: "marketing", name: "行銷系", cats: ["books-study", "digital-3c", "art-design"], keywords: ["行銷", "書", "平板", "相機", "筆記本"] },
      { id: "economics", name: "經濟系", cats: ["books-study", "student"], keywords: ["經濟", "教科書", "計算機", "統計", "參考書"] },
      { id: "tourism", name: "觀光系", cats: ["fashion", "sports", "books-study"], keywords: ["行李", "語言", "戶外", "包包", "相機"] },
      { id: "logistics", name: "物流管理系", cats: ["student", "books-study"], keywords: ["收納", "計算機", "教科書", "參考書", "書包"] },
      { id: "ecommerce", name: "電子商務系", cats: ["digital-3c", "living", "books-study"], keywords: ["腳架", "燈", "相機", "鍵盤", "書"] }
    ]
  },
  {
    id: "medical-group",
    name: "醫療與健康類",
    icon: "heart-pulse",
    accent: "#6B8B7C",
    departments: [
      { id: "medicine", name: "醫學系", cats: ["books-study", "stem-tech", "student"], keywords: ["教科書", "國考", "筆記本", "平板", "科學模型"] },
      { id: "nursing", name: "護理系", cats: ["books-study", "stem-tech", "student"], keywords: ["護理", "教材", "筆記本", "練習", "鞋"] },
      { id: "pharmacy", name: "藥學系", cats: ["books-study", "stem-tech"], keywords: ["化學", "分子模型", "計算機", "參考書", "實驗"] },
      { id: "pt", name: "物理治療系", cats: ["sports", "books-study", "stem-tech"], keywords: ["解剖", "瑜伽墊", "健身", "教材", "彈力帶"] },
      { id: "ot", name: "職能治療系", cats: ["books-study", "art-design", "living"], keywords: ["教材", "手作", "工具", "模型", "書"] },
      { id: "med-lab", name: "醫學檢驗系", cats: ["stem-tech", "books-study"], keywords: ["實驗", "實驗衣", "護目鏡", "教科書", "筆記本"] },
      { id: "public-health", name: "公共衛生系", cats: ["books-study", "student"], keywords: ["統計", "參考書", "教科書", "平板", "書"] },
      { id: "nutrition", name: "營養系", cats: ["living", "books-study"], keywords: ["廚房", "秤", "教材", "教科書", "收納"] },
      { id: "radiology", name: "醫學影像暨放射科學系", cats: ["stem-tech", "books-study"], keywords: ["物理", "計算機", "教科書", "平板", "實驗"] }
    ]
  },
  {
    id: "living-app-group",
    name: "生活與應用類",
    icon: "utensils",
    accent: "#9C7358",
    departments: [
      { id: "culinary", name: "餐飲管理系", cats: ["living", "books-study"], keywords: ["廚房", "模具", "電子秤", "圍裙", "料理"] },
      { id: "food-sci", name: "食品科學系", cats: ["stem-tech", "living"], keywords: ["實驗", "廚房", "測量", "教科書", "秤"] },
      { id: "baking", name: "烘焙管理系", cats: ["living", "books-study"], keywords: ["烘焙", "模具", "打蛋器", "廚房", "圍裙"] },
      { id: "hospitality", name: "觀光餐旅系", cats: ["fashion", "living", "books-study"], keywords: ["制服", "襯衫", "語言", "鞋", "收納"] },
      { id: "beauty-dept", name: "美容系", cats: ["beauty", "living"], keywords: ["化妝包", "鏡子", "美妝工具", "收納", "刷具"] },
      { id: "cosmetics", name: "化妝品應用系", cats: ["beauty", "stem-tech"], keywords: ["美妝收納", "實驗", "鏡子", "工具", "護理"] },
      { id: "ece", name: "幼兒教育系", cats: ["books-study", "art-design", "collectibles"], keywords: ["繪本", "手作", "娃娃", "色鉛筆", "剪紙"] },
      { id: "home-econ", name: "家政系", cats: ["living", "fashion", "art-design"], keywords: ["廚房", "收納", "家居", "布料", "裝飾"] },
      { id: "life-app", name: "生活應用科學系", cats: ["living", "beauty", "books-study"], keywords: ["家居", "收納", "廚房", "美妝", "書"] }
    ]
  },
  {
    id: "performing-group",
    name: "表演與創意類",
    icon: "music",
    accent: "#8E6B7B",
    departments: [
      { id: "music", name: "音樂系", cats: ["collectibles", "books-study", "digital-3c"], keywords: ["樂譜", "節拍器", "耳機", "音樂", "專輯"] },
      { id: "dance", name: "舞蹈系", cats: ["sports", "fashion"], keywords: ["瑜伽墊", "運動服", "舞鞋", "伸展", "包包"] },
      { id: "drama", name: "戲劇系", cats: ["books-study", "fashion", "beauty"], keywords: ["劇本", "服裝", "化妝包", "鏡子", "飾品"] },
      { id: "film", name: "電影系", cats: ["digital-3c", "art-design"], keywords: ["相機", "腳架", "耳機", "鏡頭", "硬碟"] },
      { id: "performing-arts", name: "表演藝術系", cats: ["sports", "collectibles", "fashion"], keywords: ["服裝", "運動", "樂譜", "飾品", "鏡子"] },
      { id: "pop-music", name: "流行音樂系", cats: ["digital-3c", "collectibles"], keywords: ["耳機", "麥克風", "專輯", "音響", "節拍器"] },
      { id: "broadcast", name: "廣播電視系", cats: ["digital-3c", "books-study"], keywords: ["相機", "耳機", "燈", "腳架", "充電"] }
    ]
  },
  {
    id: "sports-group",
    name: "運動與體育類",
    icon: "dumbbell",
    accent: "#587266",
    departments: [
      { id: "pe", name: "體育系", cats: ["sports", "fashion"], keywords: ["球拍", "運動鞋", "運動服", "健身", "球"] },
      { id: "sports-health", name: "運動保健系", cats: ["sports", "books-study"], keywords: ["滾筒", "瑜伽墊", "教材", "健身", "肌貼"] },
      { id: "sports-mgmt", name: "運動管理系", cats: ["sports", "books-study", "student"], keywords: ["戶外", "運動", "管理", "書", "計算機"] },
      { id: "leisure-sports", name: "休閒運動管理系", cats: ["sports", "living"], keywords: ["露營", "戶外", "球類", "水壺", "背包"] }
    ]
  }
];

// 扁平科系列表輔助函數
const MEGURI_ALL_DEPARTMENTS = MEGURI_DEPARTMENT_GROUPS.flatMap(g =>
  g.departments.map(d => ({ ...d, groupId: g.id, groupName: g.name, accent: g.accent, icon: g.icon }))
);
