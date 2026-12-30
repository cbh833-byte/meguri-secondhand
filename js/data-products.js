/**
 * 巡日選物 MEGURI - 完整二手商品、賣家、評論、換物、訂單與環保數據資料庫
 * 共 80 件商品（10 大分類 × 每類 8 件），每件 2-3 張獨立插畫，零重複圖片。
 */

const SEED_SELLERS = [
  { id: "u-lin", name: "林柚子", email: "yuzu@meguri.tw", role: "seller", school: "國立臺灣師範大學", department: "視覺傳達設計系", grade: "大四", location: "台北市大安區", rating: 4.9, reviewCount: 48, followers: 186, completedTrades: 62, responseRate: "98%", bio: "大四視傳系畢業整理畫室與書籍，所有麥克筆與畫具皆經試色清潔，歡迎師大/台大面交。", avatarBg: "#826B54", avatarChar: "柚" },
  { id: "u-chen", name: "陳嶼白", email: "yubai@meguri.tw", role: "seller", school: "國立臺灣科技大學", department: "資訊工程系", grade: "碩一", location: "台北市大安區", rating: 4.8, reviewCount: 31, followers: 124, completedTrades: 41, responseRate: "95%", bio: "資工所實驗室退下的開發板、機械鍵盤與電子零件，功能實測正常，可換物。", avatarBg: "#4E6478", avatarChar: "嶼" },
  { id: "u-satou", name: "佐藤小麥", email: "komugi@meguri.tw", role: "seller", school: "國立政治大學", department: "日文系", grade: "大三", location: "台北市文山區", rating: 5.0, reviewCount: 54, followers: 215, completedTrades: 69, responseRate: "99%", bio: "台日交流生回國斷捨離，日系生活器皿、JLPT教材、衣著小物都保存在防潮箱。", avatarBg: "#5E7A63", avatarChar: "麥" },
  { id: "u-wu", name: "吳書禾", email: "shuhe@meguri.tw", role: "seller", school: "實踐大學", department: "建築系", grade: "大五", location: "台北市中山區", rating: 4.9, reviewCount: 27, followers: 109, completedTrades: 35, responseRate: "96%", bio: "建築系畢製結束，釋出大量模型材料、比例尺、針筆與設計書籍，買多可議。", avatarBg: "#B85D43", avatarChar: "禾" },
  { id: "u-chang", name: "張念秋", email: "nianqiu@meguri.tw", role: "seller", school: "國立臺灣大學", department: "護理系", grade: "大四", location: "台北市中正區", rating: 4.9, reviewCount: 22, followers: 94, completedTrades: 28, responseRate: "97%", bio: "國考上岸釋出醫護教材、全新筆記本與宿舍收納小物，公館捷運站可面交。", avatarBg: "#6B8B7C", avatarChar: "秋" },
  { id: "u-hsu", name: "許漫雲", email: "manyun@meguri.tw", role: "seller", school: "輔仁大學", department: "服裝設計系", grade: "大三", location: "新北市新莊區", rating: 4.8, reviewCount: 39, followers: 162, completedTrades: 51, responseRate: "94%", bio: "熱愛日系古著與亞麻棉料，也分享全新未拆封美妝工具與化妝收納。", avatarBg: "#9C7B63", avatarChar: "雲" },
  { id: "u-tsai", name: "蔡樂言", email: "leyan@meguri.tw", role: "seller", school: "國立臺北藝術大學", department: "攝影系", grade: "大四", location: "台北市北投區", rating: 4.9, reviewCount: 33, followers: 178, completedTrades: 44, responseRate: "96%", bio: "底片與數位雙修，定期清點鏡頭、腳架、專輯與周邊，接受同價位換物。", avatarBg: "#5C6872", avatarChar: "樂" },
  { id: "u-huang", name: "黃青松", email: "qingsong@meguri.tw", role: "seller", school: "國立成功大學", department: "機械工程系", grade: "大四", location: "台南市東區", rating: 4.7, reviewCount: 19, followers: 76, completedTrades: 25, responseRate: "92%", bio: "機械系與運動社團裝備出清，台南成大校區可面交，外縣市寄超商。", avatarBg: "#587266", avatarChar: "松" },
  { id: "u-yang", name: "楊蜜柑", email: "mikan@meguri.tw", role: "seller", school: "高雄醫學大學", department: "化妝品應用系", grade: "大三", location: "高雄市三民區", rating: 5.0, reviewCount: 41, followers: 193, completedTrades: 52, responseRate: "99%", bio: "只賣全新未拆封且在效期內的美妝工具、收納與個人小物，衛生把關超嚴格！", avatarBg: "#AE7A72", avatarChar: "柑" },
  { id: "u-zhou", name: "周聞遠", email: "wenyuan@meguri.tw", role: "seller", school: "國立陽明交通大學", department: "電機工程系", grade: "大四", location: "新竹市東區", rating: 4.8, reviewCount: 25, followers: 88, completedTrades: 33, responseRate: "95%", bio: "清交生活圈面交優先，出清麵包板、焊接工具、計算機與健身用品。", avatarBg: "#6E7382", avatarChar: "遠" },
  { id: "u-su", name: "蘇溫茶", email: "wencha@meguri.tw", role: "seller", school: "東海大學", department: "餐飲管理系", grade: "大四", location: "台中市西屯區", rating: 4.9, reviewCount: 29, followers: 141, completedTrades: 37, responseRate: "97%", bio: "烘焙丙級證照通過！出清模具、咖啡手沖器具與溫柔日系家居選物。", avatarBg: "#9C7358", avatarChar: "茶" },
  { id: "u-demo", name: "王森川", email: "buyer@meguri.tw", role: "buyer", school: "國立臺灣大學", department: "商業設計系", grade: "大二", location: "台北市大安區", rating: 4.9, reviewCount: 8, followers: 15, completedTrades: 11, responseRate: "98%", bio: "商設系大二生，喜歡淘二手設計工具、底片相機與安靜閱讀的舊書。", avatarBg: "#7D756C", avatarChar: "森", addresses: [{ id: "addr-1", name: "王森川", phone: "0912-345-678", type: "campus", detail: "台大總圖前廣場（面交）" }, { id: "addr-2", name: "王森川", phone: "0912-345-678", type: "cvs", detail: "7-11 台大門市 (店號 991823)" }] }
];

// 預設管理員帳號（登入示範用）
const SEED_ADMIN = {
  id: "u-admin",
  name: "平台管理員",
  email: "admin@meguri.tw",
  role: "admin",
  school: "巡日選物營運團隊",
  department: "系統管理",
  grade: "-",
  location: "台北市松山區",
  rating: 5.0,
  reviewCount: 0,
  followers: 320,
  completedTrades: 0,
  responseRate: "100%",
  bio: "負責巡日選物全站商品審核、美妝安全檢核、糾紛仲裁與環保統計維護。",
  avatarBg: "#2C2825",
  avatarChar: "管"
};

// 80 件獨特商品原始資料 (10 大分類 × 8 件)
// 格式: [id, title, titleEn, titleJa, titleKo, cat, sub, motif, price, orig, cond, sellerId, school, loc, date, stock, status, barter, offer, depts, flags, desc, beauty?]
const RAW_PRODUCTS = [
  // ========== 1. 學生用品 (student) ==========
  ["st-01", "MUJI 無印良品 B5 植林木活頁筆記本 5 本組", "MUJI B5 Loose-Leaf Notebook Set (5 pcs)", "無印良品 B5 植林木ルーズリーフ 5冊", "무인양품 B5 루즈리프 노트 5권", "student", "notebook", "notebook", 160, 290, "全新未拆封", "u-satou", "國立政治大學", "台北市文山區", "2026-12-28", 3, "available", true, true, ["japanese", "chinese-lit", "ba"], ["hot", "new", "budget"], "囤貨太多的無印活頁本，全部皆有原廠封膜未拆封，紙質柔滑不透墨。"],
  ["st-02", "KOKUYO Campus 雙線圈活頁紙補充包 (200 張)", "KOKUYO Campus Loose-Leaf Paper (200 sheets)", "コクヨ キャンパス ルーズリーフ 200枚", "고쿠요 캠퍼스 루즈리프 200매", "student", "loose-leaf", "notebook", 120, 240, "全新未拆封", "u-chang", "國立臺灣大學", "台北市中正區", "2026-12-26", 4, "available", false, true, ["medicine", "nursing", "math"], ["new", "budget"], "橫線 6mm 規格，共兩包全新未開封，國考寫筆記超順手。"],
  ["st-03", "Pentel 日系奶茶色鋼珠筆與自動鉛筆組", "Pentel Milk Tea Gel & Mechanical Pen Set", "ぺんてる ミルクティー 筆記具セット", "펜텔 밀크티 필기구 세트", "student", "stationery", "pen", 180, 350, "近全新", "u-lin", "國立臺灣師範大學", "台北市大安區", "2026-12-27", 1, "available", true, true, ["commercial-design", "visual-comm"], ["hot", "budget"], "含 0.38 黑筆兩支、溫柔棕色系螢光筆三支及 0.5 自動鉛筆，幾乎沒寫過。"],
  ["st-04", "CASIO MS-20UC 奶茶米色桌面型計算機", "CASIO MS-20UC Desktop Calculator (Beige)", "カシオ MS-20UC デスク電卓 ベージュ", "카시오 MS-20UC 탁상 계산기", "student", "calculator", "calculator", 260, 480, "保存良好", "u-chang", "國立臺灣大學", "台北市中正區", "2026-12-20", 1, "available", false, true, ["accounting", "finance", "ba"], ["drop", "budget"], "商管與會計必備大按鍵，太陽能＋電池雙供電，螢幕清晰無刮痕。"],
  ["st-05", "日系帆布簡約雙肩後背包（可裝 15.6 吋筆電）", "Minimalist Canvas Laptop Backpack 15.6\"", "日系キャンバス バックパック 15.6インチ", "일본풍 캔버스 백팩 15.6인치", "student", "school-bag", "backpack", 580, 1280, "保存良好", "u-huang", "國立成功大學", "台南市東區", "2026-12-21", 1, "available", true, true, ["csie", "im", "ba"], ["featured", "hot"], "厚磅防潑水帆布，內襯電腦防撞隔層完好，清洗乾淨無異味。"],
  ["st-06", "Lihit Lab 大容量直立帆布雙層筆袋（橄欖綠）", "Lihit Lab Smart Fit Pencil Case (Olive)", "リヒトラブ ペンケース オリーブ", "리히트랩 대용량 필통 올리브", "student", "pencil-case", "pouch", 190, 390, "近全新", "u-lin", "國立臺灣師範大學", "台北市大安區", "2026-12-24", 1, "available", true, false, ["commercial-design", "architecture"], ["budget", "new"], "拉鍊滑順、內袋整潔，可同時收納約 20 支麥克筆或尺規。"],
  ["st-07", "原木風三層桌面文具收納抽屜櫃", "Natural Wood 3-Drawer Desk Organizer", "天然木 3段デスク収納ボックス", "원목 3단 데스크 정리함", "student", "desk-organizer", "storage", 390, 780, "保存良好", "u-su", "東海大學", "台中市西屯區", "2026-12-18", 1, "available", true, true, ["interior-design", "home-econ"], ["featured", "drop"], "溫潤松木材質，尺寸適合放置宿舍書桌收納紙膠帶、印章與充電線。"],
  ["st-08", "Moft 輕薄磁吸平板多角度折疊支架（淺卡其）", "Slim Magnetic Tablet Stand (Khaki)", "スリム 折りたたみタブレットスタンド", "슬림 자석 태블릿 거치대", "student", "pc-tablet-acc", "tablet", 450, 890, "近全新", "u-chen", "國立臺灣科技大學", "台北市大安區", "2026-12-25", 1, "available", false, true, ["digital-media", "im", "medicine"], ["new", "hot"], "iPad Air / Pro 皆適用，僅使用過兩週，背膠清潔度佳附備用鐵片。"],

  // ========== 2. 藝術與設計類 (art-design) ==========
  ["ad-01", "COPIC Sketch 二代雙頭麥克筆 24 色灰色建築組", "COPIC Sketch Markers 24-Color Gray Set", "コピック スケッチ 24色 グレー系", "코픽 스케치 마카 24색 그레이", "art-design", "marker", "marker", 1680, 3200, "保存良好", "u-lin", "國立臺灣師範大學", "台北市大安區", "2026-12-29", 1, "available", true, true, ["commercial-design", "product-design", "architecture", "industrial-design"], ["hot", "new", "featured"], "設計系核心裝備！C/W/N 灰階與皮膚色為主，均逐支試色出水飽滿，附透明收納盒。"],
  ["ad-02", "Faber-Castell 輝柏水性色鉛筆 36 色鐵盒組", "Faber-Castell Watercolor Pencils 36 Set", "ファーバーカステル 水彩色鉛筆 36色", "파버카스텔 수채 색연필 36색", "art-design", "colored-pencil", "marker", 560, 1180, "近全新", "u-wu", "實踐大學", "台北市中山區", "2026-12-23", 1, "available", true, true, ["visual-comm", "fine-arts", "animation", "ece"], ["featured", "drop"], "約九成新，大部分顏色僅削過一次，鐵盒邊角輕微壓痕無生鏽。"],
  ["ad-03", "Holbein 好賓專家級透明水彩 18 色金屬調色盤", "Holbein Artist Watercolor 18 Pan Set", "ホルベイン 透明水彩 18色セット", "홀베인 전문가용 투명 수채화 18색", "art-design", "watercolor", "watercolor", 820, 1650, "正常使用痕跡", "u-lin", "國立臺灣師範大學", "台北市大安區", "2026-12-19", 1, "available", false, true, ["fine-arts", "visual-comm", "animation"], ["featured"], "已擠好經典常用色並附上空白半塊，調色區微有自然水彩暈染痕跡。"],
  ["ad-04", "Liquitex 壓克力顏料 12 色基礎繪畫組 (22ml)", "Liquitex Acrylic Paint 12-Color Set", "リキテックス アクリル絵具 12色", "리퀴텍스 아크릴 물감 12색", "art-design", "acrylic", "watercolor", 480, 920, "保存良好", "u-wu", "實踐大學", "台北市中山區", "2026-12-22", 1, "available", true, true, ["fine-arts", "product-design", "interior-design"], ["drop"], "剩餘容量約 80%-95%，無乾涸結塊，贈送兩支清洗乾淨的扁平尼龍畫筆。"],
  ["ad-05", "日系 Arches 300g 棉漿冷壓水彩畫紙本 (A4)", "Arches 300g Cold-Press Watercolor Pad A4", "アルシュ 300g 水彩紙ブロック A4", "아르쉬 300g 수채화지 패드 A4", "art-design", "drawing-paper", "sketchbook", 520, 980, "近全新", "u-lin", "國立臺灣師範大學", "台北市大安區", "2026-12-27", 2, "available", true, false, ["fine-arts", "commercial-design", "architecture"], ["new"], "原 20 張使用過 3 張，剩餘 17 張完整未受潮，紙面紋理細膩厚實。"],
  ["ad-06", "OLFA A2 雙面切割墊＋不鏽鋼防滑直尺＋筆刀組", "OLFA A2 Cutting Mat + Ruler + Craft Knife", "オルファ A2 カッティングマット セット", "올파 A2 커팅매트+자+아트나이프", "art-design", "cutting-mat", "cutting-mat", 420, 860, "正常使用痕跡", "u-wu", "實踐大學", "台北市中山區", "2026-12-28", 1, "available", true, true, ["architecture", "product-design", "interior-design", "fashion-design"], ["hot", "new", "drop"], "建築系與商設系必備！表面有輕微劃痕但刻度清晰平整，附全新備用刀片一盒。"],
  ["ad-07", "櫻花牌 Sakura Pigma Micron 代針筆 6 支裝", "Sakura Pigma Micron Fineliner 6-Pack", "サクラ ピグマ ミクロン 6本セット", "사쿠라 피그마 마이크론 6종 세트", "art-design", "fineliner", "brush", 210, 360, "全新未拆封", "u-wu", "實踐大學", "台北市中山區", "2026-12-26", 3, "available", false, false, ["visual-comm", "architecture", "animation", "commercial-design"], ["budget", "hot"], "包含 005/01/02/03/05/08 常用號數，防水耐光墨水，原包裝全新。"],
  ["ad-08", "Wacom Intuos Pro Medium 專業數位繪圖板", "Wacom Intuos Pro Medium Drawing Tablet", "ワコム Intuos Pro M ペンタブ", "와콤 인튜어스 프로 M 타블렛", "art-design", "drawing-tablet", "drawing-tablet", 4800, 10900, "保存良好", "u-lin", "國立臺灣師範大學", "台北市大安區", "2026-12-25", 1, "available", true, true, ["digital-media", "animation", "multimedia", "commercial-design"], ["featured", "hot"], "繪圖區貼保護膜幾乎無磨損，附感壓筆、筆座與 8 支替換筆芯，功能完全正常。"],

  // ========== 3. 理工與科技類 (stem-tech) ==========
  ["stec-01", "CASIO fx-991EX 中文顯示工程用科學計算機", "CASIO fx-991EX Scientific Calculator", "カシオ fx-991EX 関数電卓", "카시오 fx-991EX 공학용 계산기", "stem-tech", "sci-calculator", "calculator", 420, 750, "保存良好", "u-zhou", "國立陽明交通大學", "新竹市東區", "2026-12-28", 2, "available", true, true, ["ee", "me", "ce", "physics", "math"], ["hot", "new"], "附原廠保護滑蓋，矩陣與積分運算正常，按鍵彈性佳，考工數微積分必備。"],
  ["stec-02", "Arduino Uno R3 原廠開發板＋基礎感測器套件", "Arduino Uno R3 Starter Kit & Sensors", "Arduino Uno R3 開発ボードキット", "아두이노 Uno R3 스타터 키트", "stem-tech", "dev-board", "dev-board", 650, 1380, "保存良好", "u-chen", "國立臺灣科技大學", "台北市大安區", "2026-12-27", 1, "available", true, true, ["csie", "ee", "electronic-eng", "product-design"], ["hot", "featured"], "含 Uno 板、杜邦線、超音波/溫濕度模組、LED 與麵包板，專題測試完好收箱。"],
  ["stec-03", "Raspberry Pi 4 Model B (4GB) 附鋁合金散熱殼", "Raspberry Pi 4B 4GB with Aluminum Case", "ラズベリーパイ 4B 4GB ケース付", "라즈베리파이 4B 4GB 알루미늄 케이스", "stem-tech", "dev-board", "circuit", 1450, 2680, "近全新", "u-chen", "國立臺灣科技大學", "台北市大安區", "2026-12-24", 1, "available", true, true, ["csie", "ee", "electronic-eng"], ["featured", "drop"], "已預裝原廠散熱墊，附電源供應器與 Micro HDMI 轉接線，可現場通電測試。"],
  ["stec-04", "數位不鏽鋼游標卡尺 (0-150mm) 附硬盒", "Digital Stainless Vernier Caliper 150mm", "デジタルノギス 150mm ケース付", "디지털 버니어 캘리퍼스 150mm", "stem-tech", "measuring-tool", "ruler", 290, 580, "保存良好", "u-huang", "國立成功大學", "台南市東區", "2026-12-22", 1, "available", false, true, ["me", "industrial-design", "materials", "ce"], ["budget", "drop"], "精度 0.01mm，機械與工設必備測量工具，已更換全新 LR44 鈕扣電池。"],
  ["stec-05", "有機化學立體球棍分子模型教具 (239 件組)", "Organic Chemistry Molecular Model Kit", "有機化学 分子モデルキット 239ピース", "유기화학 분자 모형 키트 239피스", "stem-tech", "sci-model", "model", 350, 720, "近全新", "u-chang", "國立臺灣大學", "台北市中正區", "2026-12-20", 1, "available", true, false, ["chemistry", "che", "pharmacy", "biotech"], ["new"], "配件齊全無缺件，附拆鍵器與說明書，考有機化學結構立體異構超好用。"],
  ["stec-06", "純棉白色實驗衣 (M 號) ＋防霧防護眼鏡", "Cotton Lab Coat (M) + Safety Goggles", "綿白衣 Mサイズ＋保護メガネセット", "면 실험가운 M + 보호안경 세트", "stem-tech", "lab-gear", "lab", 280, 620, "保存良好", "u-chang", "國立臺灣大學", "台北市中正區", "2026-12-19", 1, "available", false, true, ["chemistry", "biotech", "med-lab", "che"], ["budget"], "已漂白消毒並熨燙整齊，袖口鬆緊良好，實驗課新生省錢首選。"],
  ["stec-07", "鋁合金三棱建築/土木工程比例尺 (30cm)", "Aluminum Architect Scale Ruler 30cm", "アルミ三角スケール 30cm", "알루미늄 삼각 스케일 자 30cm", "stem-tech", "eng-drafting", "ruler", 180, 380, "近全新", "u-wu", "實踐大學", "台北市中山區", "2026-12-25", 2, "available", true, false, ["architecture", "ce", "interior-design", "me"], ["budget", "hot"], "雷射蝕刻刻度不易褪色，含 1:100 至 1:600 六種比例，附絨布套。"],
  ["stec-08", "麵包板＋電阻電容 IC 電子零件大禮包", "Breadboard & Electronic Components Pack", "ブレッドボード＆電子部品セット", "브레드보드 및 전자부품 세트", "stem-tech", "electronic-parts", "circuit", 240, 520, "保存良好", "u-zhou", "國立陽明交通大學", "新竹市東區", "2026-12-21", 1, "available", true, true, ["ee", "electronic-eng", "physics"], ["budget"], "含 830 孔麵包板 2 片、各式電阻盒、電容、運算放大器與電源模組。"],

  // ========== 4. 服飾穿搭 (fashion) ==========
  ["fa-01", "日系水洗亞麻立領寬鬆襯衫（米白）", "Washed Linen Stand-Collar Shirt (Cream)", "リネン スタンドカラーシャツ キナリ", "워싱 린넨 차이나카라 셔츠 아이보리", "fashion", "menswear", "shirt", 680, 1980, "近全新", "u-satou", "國立政治大學", "台北市文山區", "2026-12-29", 1, "available", true, true, ["japanese", "commercial-design", "hospitality"], ["hot", "new", "featured"], "100% 天然法國亞麻，僅試穿洗滌過一次，已用茶樹精油溫和清洗消毒。"],
  ["fa-02", "大地色系羊毛混紡針織開襟外套（奶茶色）", "Wool Blend Knit Cardigan (Milk Tea)", "ウール混ニットカーディガン ミルクティー", "울 블렌드 니트 가디건 밀크티", "fashion", "outerwear", "coat", 590, 1650, "保存良好", "u-hsu", "輔仁大學", "新北市新莊區", "2026-12-24", 1, "available", true, true, ["fashion-design", "drama"], ["featured", "drop"], "柔軟不刺膚，秋冬搭洋裝或高腰褲都很溫柔，已除毛球並低溫平晾。"],
  ["fa-03", "日系高腰垂墜感卡其打摺寬褲 (S-M)", "High-Waist Pleated Wide Pants (Khaki)", "ハイウエスト タックワイドパンツ", "하이웨이스트 핀턱 와이드 팬츠", "fashion", "pants", "pants", 450, 1280, "保存良好", "u-hsu", "輔仁大學", "新北市新莊區", "2026-12-22", 1, "available", true, true, ["fashion-design", "ba"], ["drop"], "顯瘦剪裁不挑腿型，布料挺闊有質感，腰頭後側有彈性伸縮。"],
  ["fa-04", "復古焦糖手工植鞣牛皮手提托特包", "Handmade Vegetable-Tanned Leather Tote", "ベジタブルタンニン レザートート", "수제 베지터블 가죽 토트백", "fashion", "bags", "bag", 1850, 4600, "保存良好", "u-hsu", "輔仁大學", "新北市新莊區", "2026-12-26", 1, "available", true, true, ["fashion-design", "visual-comm", "ba"], ["featured", "hot"], "可裝 A4 文件與 14 吋筆電，皮革自然蜜糖包漿溫潤好看，已上貂油保養。"],
  ["fa-05", "格紋百褶日系棉質長裙（燕麥棕）", "Oatmeal Plaid Pleated Midi Skirt", "チェック プリーツロングスカート", "오트밀 체크 플리츠 롱스커트", "fashion", "skirt", "skirt", 380, 990, "近全新", "u-satou", "國立政治大學", "台北市文山區", "2026-12-23", 1, "available", false, true, ["japanese", "drama"], ["new"], "內附柔軟透氣內裡，長度約小腿肚，側邊隱形拉鍊滑順。"],
  ["fa-06", "New Balance 復古燕麥灰慢跑鞋 (24.5cm)", "Retro Running Sneakers Oat Gray 24.5cm", "レトロスニーカー オートグレー 24.5", "레트로 스니커즈 오트그레이 24.5", "fashion", "shoes", "shoes", 1280, 2980, "正常使用痕跡", "u-tsai", "國立臺北藝術大學", "台北市北投區", "2026-12-18", 1, "available", true, true, ["dance", "pe", "tourism"], ["drop"], "鞋底紋路約八成五，已送專業洗鞋清潔，原盒保留完整。"],
  ["fa-07", "日系帆布漁夫帽（淺卡其可折疊收納）", "Packable Canvas Bucket Hat (Light Khaki)", "折りたたみ バケットハット カーキ", "패커블 캔버스 버킷햇 카키", "fashion", "hats", "hat", 220, 590, "近全新", "u-satou", "國立政治大學", "台北市文山區", "2026-12-27", 1, "available", true, false, ["tourism", "leisure-sports"], ["budget", "new"], "防曬透氣棉質，內側可調節頭圍，旅行或校園通勤百搭。"],
  ["fa-08", "925 純銀淡水珍珠簡約鎖骨項鍊", "925 Silver Freshwater Pearl Necklace", "925シルバー 淡水パールネックレス", "925 실버 담수 진주 목걸이", "fashion", "jewelry", "jewelry", 390, 980, "全新未拆封", "u-hsu", "輔仁大學", "新北市新莊區", "2026-12-20", 2, "available", false, true, ["fashion-design", "performing-arts"], ["featured"], "溫潤天然小珍珠，附贈拭銀布與米白色絨布收納袋，全新未配戴。"],

  // ========== 5. 生活用品 (living) ==========
  ["lv-01", "日本波佐見燒 侘寂啞光米白手作茶壺杯組", "Hasami Ware Matte Cream Teapot Set", "波佐見焼 マット急須＆湯呑みセット", "하사미야키 무광 크림 다기 세트", "living", "kitchen", "kettle", 890, 2280, "近全新", "u-satou", "國立政治大學", "台北市文山區", "2026-12-29", 1, "available", true, true, ["cultural-creative", "philosophy", "home-econ"], ["hot", "new", "featured"], "日本長崎購入，含 450ml 茶壺與兩只茶杯，釉面無裂痕無茶垢，高溫紫外線消毒。"],
  ["lv-02", "野田琺瑯 月兔印手沖細口壺 0.7L (奶油白)", "Tsukiusagi Enamel Pour-Over Kettle 0.7L", "月兎印 琺瑯スリムポット 0.7L", "츠키우사기 법랑 드립포트 0.7L", "living", "kitchen", "kettle", 790, 1680, "保存良好", "u-su", "東海大學", "台中市西屯區", "2026-12-24", 1, "available", true, true, ["culinary", "baking", "nutrition"], ["featured", "hot"], "水流細柔穩定，壺底微有爐火接觸痕跡，內部乾淨無水垢。"],
  ["lv-03", "天然山毛櫸木暖光調光閱讀檯燈", "Beech Wood Dimmable Reading Lamp", "ブナ材 調光デスクランプ", "너도밤나무 조광 독서 스탠드", "living", "decor", "lamp", 760, 1800, "近全新", "u-su", "東海大學", "台中市西屯區", "2026-12-27", 1, "available", true, true, ["interior-design", "architecture", "philosophy"], ["new", "featured"], "棉麻燈罩潔淨，無段旋鈕調光正常，附 2700K 暖光護眼 LED 燈泡。"],
  ["lv-04", "無印風棉麻可折疊衣物收納箱 (3 入組)", "Foldable Cotton-Linen Storage Boxes (3x)", "綿麻 折りたたみ収納ボックス 3個", "면마 접이식 수납함 3개입", "living", "storage", "storage", 380, 890, "保存良好", "u-chang", "國立臺灣大學", "台北市中正區", "2026-12-21", 1, "available", false, true, ["home-econ", "life-app", "biotech"], ["drop"], "搬家換櫃子釋出，已清潔曝曬，無潮濕霉味，適合宿舍衣櫃分類。"],
  ["lv-05", "日系簡約 3 人份迷你微電腦電子鍋 (米白)", "Mini 3-Cup Digital Rice Cooker (Cream)", "ミニマイコン炊飯器 3合炊き", "미니 디지털 전기밥솥 3인용", "living", "small-appliance", "appliance", 980, 2190, "保存良好", "u-su", "東海大學", "台中市西屯區", "2026-12-23", 1, "available", true, true, ["culinary", "nutrition", "life-app"], ["hot", "drop"], "內鍋塗層完好無刮傷，附飯匙量杯，租屋學生與小家庭剛剛好。"],
  ["lv-06", "純棉二重紗透氣四季薄被套 (單人燕麥色)", "Double Gauze Cotton Duvet Cover (Single)", "二重ガーゼ 掛け布団カバー シングル", "이중거즈 순면 이불커버 싱글", "living", "bedding", "storage", 520, 1290, "近全新", "u-satou", "國立政治大學", "台北市文山區", "2026-12-20", 1, "available", false, true, ["home-econ", "life-app"], ["featured"], "觸感柔軟親膚越洗越蓬鬆，僅試套一次，已高溫烘乾清潔收納。"],
  ["lv-07", "烘焙丙級不鏽鋼慕斯圈＋電子食物秤組", "Baking Stainless Ring + Digital Scale", "製菓用セルクル＆デジタルスケール", "베이킹 무스링 + 디지털 저울 세트", "living", "kitchen", "appliance", 460, 980, "保存良好", "u-su", "東海大學", "台中市西屯區", "2026-12-26", 1, "available", true, true, ["baking", "culinary", "food-sci", "nutrition"], ["new"], "精準度 0.1g，烤模清洗如新，附烘焙矽膠刮刀與打蛋器。"],
  ["lv-08", "天然草本橘油濃縮地板清潔劑 (補充瓶未拆)", "Natural Orange Oil Floor Cleaner (Sealed)", "天然オレンジオイル 床用洗剤", "천연 오렌지 오일 바닥 세정제", "living", "cleaning", "lab", 190, 320, "全新未拆封", "u-yang", "高雄醫學大學", "高雄市三民區", "2026-12-22", 2, "available", false, false, ["home-econ", "life-app"], ["budget"], "無毒溫和柑橘香氣，效期至 2028 年，囤貨多餘全新未開封。"],

  // ========== 6. 3C 數位產品 (digital-3c) ==========
  ["dc-01", "Olympus 經典復古膠捲底片相機 (已調校)", "Olympus Vintage 35mm Film Camera", "オリンパス レトロフィルムカメラ", "올림푸스 빈티지 필름 카메라", "digital-3c", "camera", "camera", 3200, 7500, "保存良好", "u-tsai", "國立臺北藝術大學", "台北市北投區", "2026-12-28", 1, "available", true, true, ["photography", "film", "multimedia", "mass-comm"], ["hot", "new", "featured"], "觀景窗通透無霉，快門測光已請師傅校準，贈皮質背帶與柯達 200 底片一卷。"],
  ["dc-02", "Sony WH-1000XM4 鉑金銀無線降噪耳機", "Sony WH-1000XM4 ANC Headphones (Silver)", "Sony WH-1000XM4 ノイキャンヘッドホン", "소니 WH-1000XM4 노이즈캔슬링 헤드폰", "digital-3c", "headphones", "headphones", 4200, 10900, "保存良好", "u-chen", "國立臺灣科技大學", "台北市大安區", "2026-12-27", 1, "available", true, true, ["pop-music", "music", "film", "broadcast"], ["hot", "featured", "drop"], "耳罩皮革柔軟無脫皮，降噪功能正常，電池續航約 25 小時，附原廠硬殼收納包。"],
  ["dc-03", "Keychron K2 無線機械鍵盤 (奶茶配色/茶軸)", "Keychron K2 Wireless Mechanical Keyboard", "Keychron K2 ワイヤレスメカニカル", "키크론 K2 무선 기계식 키보드", "digital-3c", "keyboard", "keyboard", 1650, 3190, "近全新", "u-chen", "國立臺灣科技大學", "台北市大安區", "2026-12-26", 1, "available", true, true, ["csie", "im", "ecommerce", "digital-media"], ["hot", "new"], "支援 Mac / Windows 雙模藍牙連線，溫柔奶茶色 PBT 鍵帽已清潔除塵。"],
  ["dc-04", "Logitech MX Anywhere 3 靜音無線滑鼠 (灰白)", "Logitech MX Anywhere 3 Mouse (Pale Gray)", "ロジクール MX Anywhere 3 マウス", "로지텍 MX Anywhere 3 무선 마우스", "digital-3c", "mouse", "mouse", 1280, 2990, "近全新", "u-zhou", "國立陽明交通大學", "新竹市東區", "2026-12-23", 1, "available", false, true, ["csie", "im", "commercial-design"], ["featured"], "電磁飛輪滾輪極致順暢，玻璃桌面也能精準追蹤，盒裝充電線齊全。"],
  ["dc-05", "iPad Air 第 4 代 64GB Wi-Fi (天藍色)", "iPad Air 4th Gen 64GB Wi-Fi (Sky Blue)", "iPad Air 第4世代 64GB Wi-Fi", "아이패드 에어 4세대 64GB Wi-Fi", "digital-3c", "tablet", "tablet", 8900, 18900, "保存良好", "u-tsai", "國立臺北藝術大學", "台北市北投區", "2026-12-25", 1, "available", true, true, ["digital-media", "medicine", "im", "marketing"], ["featured", "drop"], "電池健康度 89%，螢幕貼類紙膜無刮痕，附副廠磁吸保護殼。"],
  ["dc-06", "iPhone 13 128GB 星光白 (無維修紀錄)", "iPhone 13 128GB Starlight (Unlocked)", "iPhone 13 128GB スターライト", "아이폰 13 128GB 스타라이트", "digital-3c", "phone", "phone", 9800, 22900, "正常使用痕跡", "u-huang", "國立成功大學", "台南市東區", "2026-12-22", 1, "available", false, true, ["csie", "mass-comm", "journalism"], ["hot"], "電池健康度 85%，邊框有兩處極小使用點痕，附盒與全新 Type-C 轉 Lightning 線。"],
  ["dc-07", "Anker 65W GaN 氮化鎵三孔快充頭 (白)", "Anker 65W GaN 3-Port Fast Charger", "Anker 65W GaN 3ポート充電器", "앤커 65W GaN 3포트 고속 충전기", "digital-3c", "charging", "phone", 690, 1490, "近全新", "u-zhou", "國立陽明交通大學", "新竹市東區", "2026-12-24", 2, "available", true, false, ["csie", "multimedia", "broadcast"], ["new"], "可同時為筆電與手機快充，體積輕巧方便帶進教室與圖書館。"],
  ["dc-08", "鋁合金碳纖維兩用攝影腳架 (附雲台收納袋)", "Compact Camera Tripod with Ball Head", "カメラ用 軽量アルミ三脚 ケース付", "카메라용 경량 삼각대 가방 포함", "digital-3c", "elec-acc", "camera", 780, 1790, "保存良好", "u-tsai", "國立臺北藝術大學", "台北市北投區", "2026-12-19", 1, "available", true, true, ["photography", "film", "ecommerce", "broadcast"], ["drop"], "最高可伸展 160cm，重量僅 1.2kg，管身鎖扣紮實不滑落。"],

  // ========== 7. 娛樂收藏 (collectibles) ==========
  ["co-01", "NewJeans 迷你二輯 Get Up (Bunny Beach 版)", "NewJeans 2nd EP 'Get Up' (Complete)", "NewJeans 2nd EP Get Up アルバム", "뉴진스 미니 2집 Get Up 앨범", "collectibles", "album", "album", 320, 680, "近全新", "u-hsu", "輔仁大學", "新北市新莊區", "2026-12-28", 1, "available", true, true, ["korean", "pop-music"], ["hot", "new"], "專輯內容物完整無折損，含歌詞本、貼紙與原裝隨機小卡一組。"],
  ["co-02", "K-POP 精選特典小卡防潮卡冊組 (附卡套)", "K-POP Photocard Binder + Sleeves Set", "K-POP トレカバインダー＆スリーブ", "K-POP 포토카드 바인더+슬리브 세트", "collectibles", "photocard", "photocard", 240, 480, "全新未拆封", "u-hsu", "輔仁大學", "新北市新莊區", "2026-12-25", 2, "available", true, false, ["korean", "cultural-creative"], ["budget", "new"], "共 20 頁四宮格無酸內頁，加贈 100 張硬質卡膜，收藏追星不泛黃。"],
  ["co-03", "日本吉卜力龍貓小梅羊毛絨毛娃娃 (約 28cm)", "Studio Ghibli Totoro Plush Toy 28cm", "スタジオジブリ トトロ ぬいぐるみ", "스튜디오 지브리 토토로 인형 28cm", "collectibles", "plush", "plush", 480, 980, "近全新", "u-satou", "國立政治大學", "台北市文山區", "2026-12-26", 1, "available", true, true, ["ece", "animation", "japanese"], ["featured", "hot"], "日本橡子共和國購入，放置玻璃展示櫃無灰塵，吊牌仍保留。"],
  ["co-04", "經典日系漫畫《葬送的芙莉蓮》1-10 集整套", "Frieren Manga Vol. 1-10 Full Set", "葬送のフリーレン 1〜10巻セット", "장송의 프리렌 만화 1-10권 세트", "collectibles", "manga", "book", 780, 1400, "保存良好", "u-satou", "國立政治大學", "台北市文山區", "2026-12-24", 1, "available", true, true, ["japanese", "animation"], ["featured", "drop"], "全套皆裝書套，書頁潔白無折痕，僅閱讀一遍。"],
  ["co-05", "Nintendo Switch OLED 主機 (白色經典版)", "Nintendo Switch OLED Console (White)", "Nintendo Switch 有機EL ホワイト", "닌텐도 스위치 OLED 화이트", "collectibles", "game", "game", 6800, 10480, "近全新", "u-huang", "國立成功大學", "台南市東區", "2026-12-23", 1, "available", true, true, ["multimedia", "animation"], ["hot", "featured"], "螢幕已貼鋼化膜，Joy-Con 無飄移，原廠底座與盒裝配件完整。"],
  ["co-06", "精選樂團黑膠唱片 LP (城市流行 City Pop)", "City Pop Vinyl Record LP (VG+)", "シティポップ アナログレコード LP", "시티팝 바이닐 레코드 LP", "collectibles", "album", "vinyl", 850, 1450, "保存良好", "u-tsai", "國立臺北藝術大學", "台北市北投區", "2026-12-20", 1, "available", true, true, ["music", "pop-music", "cultural-creative"], ["featured"], "盤面乾淨無跳針雜音，已更換防靜電內袋，享受溫暖類比音色。"],
  ["co-07", "日本一番賞動畫聯名景品公仔 (未拆盒)", "Anime Prize Figure (Unopened Box)", "一番くじ アニメフィギュア 未開封", "애니메이션 피규어 미개봉", "collectibles", "figure", "figure", 620, 1100, "全新未拆封", "u-chen", "國立臺灣科技大學", "台北市大安區", "2026-12-21", 1, "available", true, false, ["animation", "cultural-creative"], ["new"], "外盒八角完整無壓損，日本秋葉原帶回，多抽出一體割愛。"],
  ["co-08", "機械式木質節拍器 (核桃木經典款)", "Classic Wooden Mechanical Metronome", "木製振り子メトロノーム ウォールナット", "우드 기계식 메트로놈 월넛", "collectibles", "collection", "model", 690, 1480, "保存良好", "u-tsai", "國立臺北藝術大學", "台北市北投區", "2026-12-27", 1, "available", true, true, ["music", "performing-arts", "pop-music"], ["new", "featured"], "節拍準確聲音清脆，琴房練習或書桌擺飾都非常有日系質感。"],

  // ========== 8. 書籍及學習用品 (books-study) ==========
  ["bs-01", "深澤直人《Without Thought》設計原點精裝本", "Naoto Fukasawa 'Without Thought' Hardcover", "深澤直人 デザインの原点 ハードカバー", "후카사와 나오토 디자인의 원점", "books-study", "leisure-book", "book", 360, 850, "近全新", "u-lin", "國立臺灣師範大學", "台北市大安區", "2026-12-29", 1, "available", true, false, ["commercial-design", "product-design", "industrial-design"], ["featured", "new"], "書腰封套齊全，內頁無劃線折角，設計系與品牌愛好者必讀經典。"],
  ["bs-02", "《暮しの手帖》日系生活風格選集 (三冊合售)", "Kurashi no Techo Magazine Set (3 Vols)", "暮らしの手帖 3冊セット", "구라시노테초 매거진 3권 세트", "books-study", "leisure-book", "book", 420, 1260, "保存良好", "u-satou", "國立政治大學", "台北市文山區", "2026-12-22", 1, "available", true, true, ["japanese", "cultural-creative", "home-econ"], ["drop", "featured"], "邊緣微泛自然紙張色澤，內頁潔淨無註記，已完成紫外線消毒。"],
  ["bs-03", "新日檢 JLPT N2/N1 必背單字＋文法完全攻略", "JLPT N2/N1 Grammar & Vocab Study Set", "日本語能力試験 N2/N1 対策本", "JLPT N2/N1 문법·단어 교재 세트", "books-study", "language-book", "book", 380, 960, "保存良好", "u-satou", "國立政治大學", "台北市文山區", "2026-12-28", 1, "available", true, true, ["japanese", "foreign-lang"], ["hot", "new"], "含聽力 MP3 雲端序號說明，約 10% 鉛筆重點痕跡可輕鬆擦除。"],
  ["bs-04", "Oxford 朗文進階英漢雙解當代大辭典", "Oxford Advanced English-Chinese Dictionary", "オックスフォード 英中大辞典", "옥스퍼드 영한/영중 사전", "books-study", "dictionary", "dictionary", 350, 980, "正常使用痕跡", "u-chang", "國立臺灣大學", "台北市中正區", "2026-12-17", 1, "available", false, true, ["foreign-lang", "intl-trade", "chinese-lit"], ["drop"], "書脊穩固，內容完整無撕頁，附光碟與索引標籤貼紙。"],
  ["bs-05", "護理師國考全科精華講義＋內外科題庫 (2冊)", "Nursing Licensure Exam Review Set (2x)", "看護師国家試験 対策テキスト 2冊", "간호사 국가고시 핵심 교재 2권", "books-study", "exam-book", "book", 540, 1280, "保存良好", "u-chang", "國立臺灣大學", "台北市中正區", "2026-12-25", 1, "available", true, true, ["nursing", "medicine", "public-health"], ["hot", "featured"], "2025 最新改版，整理重點螢光標註清晰，已順利上岸分享給學弟妹！"],
  ["bs-06", "《普通心理學》中文最新版 (大學教科書)", "Introduction to Psychology Textbook", "一般心理学 大学教科書", "일반심리학 대학교재", "books-study", "textbook", "book", 490, 1150, "保存良好", "u-chang", "國立臺灣大學", "台北市中正區", "2026-12-24", 1, "available", true, true, ["psychology", "sociology", "ot"], ["hot"], "約 15% 整齊筆記與重點劃線，無缺頁破損，台大社科院面交優先。"],
  ["bs-07", "古典鋼琴初學至中階經典樂譜合輯 (3 本)", "Classical Piano Sheet Music Set (3x)", "クラシックピアノ 楽譜 3冊セット", "클래식 피아노 악보집 3권", "books-study", "learning-kit", "notebook", 290, 680, "保存良好", "u-tsai", "國立臺北藝術大學", "台北市北投區", "2026-12-20", 1, "available", true, false, ["music", "performing-arts"], ["budget"], "含巴哈、蕭邦與久石讓精選改編譜，譜面潔白無折痕。"],
  ["bs-08", "韓語 TOPIK 初中級單字＋對話實戰教材組", "Korean TOPIK I-II Study Book Set", "韓国語 TOPIK 初中級 テキスト", "한국어 TOPIK 초중급 교재 세트", "books-study", "language-book", "book", 280, 650, "近全新", "u-hsu", "輔仁大學", "新北市新莊區", "2026-12-26", 1, "available", true, false, ["korean", "foreign-lang"], ["budget", "new"], "幾乎空白無寫痕跡，贈送發音掛表與韓文練習活頁本。"],

  // ========== 9. 運動用品 (sports) ==========
  ["sp-01", "Lululemon 風格莫蘭迪綠加厚防滑瑜伽墊 (8mm)", "Sage Green Non-Slip Yoga Mat 8mm", "セージグリーン ヨガマット 8mm", "세이지그린 논슬립 요가매트 8mm", "sports", "yoga-mat", "yoga", 480, 1080, "近全新", "u-su", "東海大學", "台中市西屯區", "2026-12-28", 1, "available", true, true, ["dance", "pt", "sports-health"], ["hot", "new", "featured"], "TPE 環保無味材質，附網布背袋與束帶，使用不到五次已酒精擦拭。"],
  ["sp-02", "可調式霧面奶茶色啞鈴組 (2kg × 2)", "Matte Beige Dumbbell Pair (2kg x 2)", "マットベージュ ダンベル 2kg×2", "무광 베이지 아령 2kg 2개입", "sports", "fitness-gear", "fitness", 360, 750, "保存良好", "u-huang", "國立成功大學", "台南市東區", "2026-12-23", 1, "available", true, true, ["pe", "sports-health", "pt"], ["drop"], "浸塑親膚防滑握感，居家核心訓練好物，不傷宿舍木地板。"],
  ["sp-03", "ASICS 透氣慢跑運動上衣＋短褲組 (L 號)", "Breathable Running Tee & Shorts Set (L)", "ランニングウェア 上下セット L", "기능성 러닝 상하의 세트 L", "sports", "sportswear", "shirt", 420, 1180, "保存良好", "u-huang", "國立成功大學", "台南市東區", "2026-12-21", 1, "available", false, true, ["pe", "sports-mgmt"], ["drop"], "吸濕排汗布料無異味無勾絲，已高溫清洗整理。"],
  ["sp-04", "Molten 室內外通用 7 號皮革籃球", "Molten Indoor/Outdoor Size 7 Basketball", "モルテン バスケットボール 7号球", "몰텐 농구공 7호", "sports", "ball-gear", "ball", 520, 1100, "正常使用痕跡", "u-huang", "國立成功大學", "台南市東區", "2026-12-19", 1, "available", true, true, ["pe", "leisure-sports"], ["hot"], "胎皮紋路深、抓握防滑佳，不漏氣，附球針與黑色網袋。"],
  ["sp-05", "日系極簡雙人輕量防水露營帳篷 (卡其)", "Minimalist 2-Person Camping Tent (Khaki)", "ミニマル 2人用キャンプテント カーキ", "미니멀 2인용 캠핑 텐트 카키", "sports", "outdoor", "outdoor", 1650, 3800, "保存良好", "u-zhou", "國立陽明交通大學", "新竹市東區", "2026-12-24", 1, "available", true, true, ["leisure-sports", "tourism"], ["featured", "hot"], "僅露營使用過 2 次，營柱與營釘齊全無彎折，內帳乾燥清潔。"],
  ["sp-06", "Nike 羽量級路跑訓練運動鞋 (26.5cm)", "Lightweight Running Shoes 26.5cm", "軽量ランニングシューズ 26.5cm", "경량 러닝화 26.5cm", "sports", "sport-shoes", "shoes", 1150, 2890, "保存良好", "u-zhou", "國立陽明交通大學", "新竹市東區", "2026-12-20", 1, "available", false, true, ["pe", "dance"], ["drop"], "鞋底彈力良好，穿著約十次內，適合校園操場與健身房。"],
  ["sp-07", "筋膜放鬆按摩花生球＋EVA 瑜伽滾筒組", "Foam Roller & Massage Ball Recovery Set", "フォームローラー＆マッサージボール", "폼롤러 + 마사지볼 세트", "sports", "fitness-gear", "yoga", 290, 620, "近全新", "u-chang", "國立臺灣大學", "台北市中正區", "2026-12-26", 1, "available", true, false, ["pt", "sports-health", "dance"], ["budget", "new"], "低飽和淡綠色，運動後放鬆小腿與肩頸超級舒服。"],
  ["sp-08", "Snow Peak 風格鈦金屬輕量露營杯 450ml", "Ultralight Titanium Camping Mug 450ml", "軽量チタン マグカップ 450ml", "초경량 티타늄 캠핑 머그 450ml", "sports", "outdoor", "kettle", 450, 950, "近全新", "u-su", "東海大學", "台中市西屯區", "2026-12-27", 1, "available", true, false, ["leisure-sports", "tourism", "culinary"], ["new"], "可直火加熱不燙手，重量僅 70g，附束口收納袋。"],

  // ========== 10. 美妝及個人用品 (beauty) — 嚴格標示全新/未拆封/效期 ==========
  ["bt-01", "日系棉麻格紋大容量直立化妝包（全新）", "Linen Check Makeup Organizer Pouch (New)", "リネンチェック 大容量メイクポーチ", "린넨 체크 대용량 파우치 (새상품)", "beauty", "makeup-pouch", "pouch", 240, 490, "全新未拆封", "u-yang", "高雄醫學大學", "高雄市三民區", "2026-12-29", 2, "available", true, false, ["beauty-dept", "cosmetics", "drama"], ["new", "budget", "hot"], "多層分類刷具隔袋，內裡防潑水好擦拭，全新吊牌未拆。", { isBrandNew: true, isOpened: false, expiryDate: "無效期限制（布織品）", isPersonalHygiene: false }],
  ["bt-02", "無印壓克力三層透明美妝桌面收納盒", "Clear Acrylic 3-Tier Makeup Organizer", "アクリル 3段コスメ収納ケース", "아크릴 3단 화장품 정리함", "beauty", "beauty-storage", "storage", 350, 720, "保存良好", "u-yang", "高雄醫學大學", "高雄市三民區", "2026-12-24", 1, "available", true, true, ["beauty-dept", "cosmetics", "life-app"], ["featured", "drop"], "已酒精消毒並仔細擦亮，邊角完整無裂紋，口紅香水整齊分類。", { isBrandNew: false, isOpened: false, expiryDate: "無效期限制（壓克力）", isPersonalHygiene: false }],
  ["bt-03", "北歐原木底座雙面放大 LED 補光化妝鏡", "Wood Base LED Vanity Mirror (Dimming)", "木製台座 LEDメイクミラー", "원목 받침 LED 탁상 거울", "beauty", "mirror", "mirror", 460, 980, "近全新", "u-yang", "高雄醫學大學", "高雄市三民區", "2026-12-27", 1, "available", true, true, ["beauty-dept", "drama", "fashion-design"], ["hot", "new", "featured"], "三種色溫無段調光，鏡面潔淨無水痕刮傷，USB 充電線完整。", { isBrandNew: false, isOpened: false, expiryDate: "無效期限制（鏡具家電）", isPersonalHygiene: false }],
  ["bt-04", "日系職人風 8 支裝動物毛感刷具組（未拆封）", "8-Piece Soft Makeup Brush Set (Sealed)", "メイクブラシ 8本セット 未開封", "메이크업 브러쉬 8종 세트 (미개봉)", "beauty", "beauty-tool", "brush", 390, 880, "全新未拆封", "u-yang", "高雄醫學大學", "高雄市三民區", "2026-12-28", 2, "available", false, true, ["beauty-dept", "cosmetics"], ["new", "featured"], "原廠鋁袋完全未拆封，毛質柔軟細膩不扎臉，附奶茶色捲包。", { isBrandNew: true, isOpened: false, expiryDate: "無效期限制（全新密封工具）", isPersonalHygiene: true }],
  ["bt-05", "無印良品 敏弱肌保濕化妝水 200ml (未拆封)", "MUJI Sensitive Skin Toning Water (Sealed)", "無印良品 敏感肌用化粧水 未開封", "무인양품 민감성 스킨 200ml 미개봉", "beauty", "personal-care", "beauty", 220, 350, "全新未拆封", "u-yang", "高雄醫學大學", "高雄市三民區", "2026-12-26", 2, "available", false, false, ["cosmetics", "beauty-dept", "life-app"], ["budget", "hot"], "封膜完好未拆封，日本專櫃購入囤貨過多出清，溫和保濕。", { isBrandNew: true, isOpened: false, expiryDate: "2028-06-30", isPersonalHygiene: true }],
  ["bt-06", "植物精油保濕護手霜雙支禮盒 (全新未開封)", "Botanical Hand Cream Gift Duo (Sealed)", "ボタニカル ハンドクリームセット 未開封", "보태니컬 핸드크림 듀오 미개봉", "beauty", "personal-care", "beauty", 260, 520, "全新未拆封", "u-satou", "國立政治大學", "台北市文山區", "2026-12-22", 1, "available", true, false, ["beauty-dept", "home-econ"], ["budget", "drop"], "柚子與檜木淡香各 30ml，禮盒封條完整未拆封。", { isBrandNew: true, isOpened: false, expiryDate: "2027-11-30", isPersonalHygiene: true }],
  ["bt-07", "折疊式隨身極簡霧白金屬化妝鏡 (全新)", "Pocket Folding Matte White Mirror (New)", "折りたたみ コンパクトミラー ホワイト", "접이식 매트 화이트 손거울", "beauty", "mirror", "mirror", 150, 290, "全新未拆封", "u-hsu", "輔仁大學", "新北市新莊區", "2026-12-25", 2, "available", true, false, ["beauty-dept", "drama"], ["budget", "new"], "超薄設計好攜帶，雙面 1x / 2x 放大清晰不變形，附防塵袋。", { isBrandNew: true, isOpened: false, expiryDate: "無效期限制（鏡具）", isPersonalHygiene: false }],
  ["bt-08", "日系霧面防潮棉棒與卸妝棉陶瓷收納罐", "Matte Ceramic Vanity Storage Jar", "セラミック コットン収納ジャー", "매트 세라믹 화장솜 정리함", "beauty", "beauty-storage", "storage", 230, 460, "近全新", "u-su", "東海大學", "台中市西屯區", "2026-12-19", 1, "available", true, false, ["cosmetics", "living", "home-econ"], ["budget"], "竹蓋附密封矽膠圈防潮防塵，已完成高溫殺菌消毒。", { isBrandNew: false, isOpened: false, expiryDate: "無效期限制（陶瓷器）", isPersonalHygiene: false }]
];

function buildInitialProducts() {
  return RAW_PRODUCTS.map(r => {
    const [id, title, titleEn, titleJa, titleKo, category, subcategory, motif, price, originalPrice, condition, sellerId, school, location, listedDate, stock, tradeStatus, allowBarter, allowOffer, departments, flags, description, beautyMeta] = r;
    const catObj = MEGURI_CATEGORIES_DEFAULT.find(c => c.id === category);
    const subObj = catObj?.subcategories.find(s => s.id === subcategory);
    const item = {
      id,
      title,
      titleEn,
      titleJa,
      titleKo,
      category,
      categoryName: catObj ? catObj.name : category,
      subcategory,
      subcategoryName: subObj ? subObj.name : subcategory,
      motif,
      price,
      originalPrice,
      condition,
      conditionNote: condition === "全新未拆封" ? "原廠包裝封膜完整，無任何使用痕跡。" : condition === "近全新" ? "外觀潔淨幾乎無痕跡，所有配件功能皆確認正常。" : condition === "保存良好" ? "日常妥善保存，僅極細微自然接觸感，功能 100% 正常。" : "已有如實說明日常使用痕跡，不影響實際功能。",
      description,
      sellerId,
      school,
      location,
      listedDate,
      stock,
      tradeStatus,
      allowBarter,
      allowOffer,
      departments: departments || [],
      isHot: flags.includes("hot"),
      isNew: flags.includes("new"),
      isFeatured: flags.includes("featured"),
      isPriceDrop: flags.includes("drop"),
      isBudget: flags.includes("budget") || price <= 300,
      carbonSavedKg: Number(Math.max(1.2, (originalPrice / 320)).toFixed(1)),
      campusMeetup: true,
      views: 40 + (title.length * 7) % 190,
      likes: 6 + (price % 29),
      beautyMeta: beautyMeta || null,
      images: []
    };
    // 為每件商品產生 3 張獨立不重複的日系極簡多角度插畫
    item.images = [
      window.generateMeguriImage(item, 0),
      window.generateMeguriImage(item, 1),
      window.generateMeguriImage(item, 2)
    ];
    return item;
  });
}

const SEED_REVIEWS = [
  { id: "rv-1", productId: "ad-01", sellerId: "u-lin", buyerName: "陳同學", rating: 5, comment: "麥克筆出水都非常飽滿，包裝還用回收蜂巢紙，質感超好！", date: "2026-12-20" },
  { id: "rv-2", productId: "stec-02", sellerId: "u-chen", buyerName: "李同學", rating: 5, comment: "開發板功能全部正常，賣家還很熱心教我接線，大推！", date: "2026-12-18" },
  { id: "rv-3", productId: "lv-01", sellerId: "u-satou", buyerName: "張小姐", rating: 5, comment: "波佐見燒實品超美，完全沒有茶垢，政大面交很準時。", date: "2026-12-16" },
  { id: "rv-4", productId: "dc-01", sellerId: "u-tsai", buyerName: "吳同學", rating: 5, comment: "底片機快門清脆，還附底片，第一次拍銀鹽很開心。", date: "2026-12-15" },
  { id: "rv-5", productId: "bt-01", sellerId: "u-yang", buyerName: "黃小姐", rating: 5, comment: "真的全新未拆封，效期標示超透明，買得很安心。", date: "2026-12-19" }
];

const SEED_BARTERS = [
  {
    id: "bt-req-1",
    fromUserId: "u-demo",
    fromUserName: "王森川",
    toUserId: "u-lin",
    toUserName: "林柚子",
    targetProductId: "ad-01",
    offeredProductId: "dc-03",
    offeredTitle: "Keychron K2 無線機械鍵盤 (奶茶配色/茶軸)",
    offeredValue: 1650,
    targetValue: 1680,
    cashDiff: 30, // 正數表示發起人補差價
    swapType: "cash_diff", // direct | cash_diff | custom
    terms: "台大或師大圖書館門口面交，現場雙方檢查外觀與出水。",
    status: "pending", // pending | accepted | rejected | confirmed
    createdAt: "2026-12-28"
  },
  {
    id: "bt-req-2",
    fromUserId: "u-tsai",
    fromUserName: "蔡樂言",
    toUserId: "u-demo",
    toUserName: "王森川",
    targetProductId: "bs-01",
    offeredProductId: "co-06",
    offeredTitle: "精選樂團黑膠唱片 LP (City Pop)",
    offeredValue: 850,
    targetValue: 360,
    cashDiff: 0,
    swapType: "direct",
    terms: "我很喜歡深澤直人的書，願意直接 1 換 1，捷運站面交。",
    status: "pending",
    createdAt: "2026-12-29"
  }
];

const SEED_ORDERS = [
  {
    id: "MGR-261224-01",
    buyerId: "u-demo",
    buyerName: "王森川",
    sellerId: "u-satou",
    sellerName: "佐藤小麥",
    items: [{ productId: "st-01", title: "MUJI 無印良品 B5 植林木活頁筆記本 5 本組", qty: 1, price: 160 }],
    subtotal: 160,
    shippingFee: 0,
    ecoDiscount: 20,
    total: 140,
    paymentStatus: "paid",
    status: "delivered",
    recipient: { name: "王森川", phone: "0912-345-678", method: "校園面交", address: "台大總圖前廣場" },
    date: "2026-12-24",
    trackingNo: "CAMPUS-MEET-081",
    notes: "請用乾淨紙袋裝即可。"
  },
  {
    id: "MGR-261227-02",
    buyerId: "u-demo",
    buyerName: "王森川",
    sellerId: "u-wu",
    sellerName: "吳書禾",
    items: [{ productId: "ad-06", title: "OLFA A2 雙面切割墊＋不鏽鋼防滑直尺＋筆刀組", qty: 1, price: 420 }],
    subtotal: 420,
    shippingFee: 60,
    ecoDiscount: 20,
    total: 460,
    paymentStatus: "paid",
    status: "shipping",
    recipient: { name: "王森川", phone: "0912-345-678", method: "7-11 取貨", address: "7-11 台大門市 (991823)" },
    date: "2026-12-27",
    trackingNo: "711-293847561",
    notes: "循環蜂巢紙箱包裝"
  },
  {
    id: "MGR-261228-03",
    buyerId: "u-chang",
    buyerName: "張念秋",
    sellerId: "u-demo",
    sellerName: "王森川",
    items: [{ productId: "ad-07", title: "櫻花牌 Sakura Pigma Micron 代針筆 6 支裝", qty: 1, price: 210 }],
    subtotal: 210,
    shippingFee: 0,
    ecoDiscount: 20,
    total: 190,
    paymentStatus: "paid",
    status: "pending_shipment",
    recipient: { name: "張念秋", phone: "0928-112-334", method: "校園面交", address: "公館捷運站 2 號出口" },
    date: "2026-12-28",
    trackingNo: "-",
    notes: "週末下午方便面交"
  },
  {
    id: "MGR-261222-04",
    buyerId: "u-huang",
    buyerName: "黃青松",
    sellerId: "u-chen",
    sellerName: "陳嶼白",
    items: [{ productId: "dc-04", title: "Logitech MX Anywhere 3 靜音無線滑鼠", qty: 1, price: 1280 }],
    subtotal: 1280,
    shippingFee: 60,
    ecoDiscount: 20,
    total: 1320,
    paymentStatus: "paid",
    status: "disputed",
    disputeReason: "收到後滾輪側鍵感應略鈍，希望協調小額退費或退貨。",
    recipient: { name: "黃青松", phone: "0933-888-776", method: "宅配", address: "台南市東區大學路 1 號" },
    date: "2026-12-22",
    trackingNo: "TCAT-9921840",
    notes: ""
  }
];

const SEED_THREADS = [
  {
    id: "th-1",
    participants: ["u-demo", "u-lin"],
    productId: "ad-01",
    productTitle: "COPIC Sketch 二代雙頭麥克筆 24 色灰色建築組",
    messages: [
      { id: "m1", senderId: "u-demo", text: "你好！請問這組 C3/C5 墨水都還充足嗎？可以師大面交嗎？", time: "2026-12-28 14:20" },
      { id: "m2", senderId: "u-lin", text: "哈囉～昨天剛逐支試色過，C3 跟 C5 出水都很飽滿！師大和平校區平日下午可以面交喔。", time: "2026-12-28 14:35" },
      { id: "m3", senderId: "u-demo", text: "太棒了，我稍微考慮一下要不要用我的機械鍵盤跟您補差價交換～", time: "2026-12-28 14:40" }
    ]
  },
  {
    id: "th-2",
    participants: ["u-demo", "u-satou"],
    productId: "lv-01",
    productTitle: "日本波佐見燒 侘寂啞光米白手作茶壺杯組",
    messages: [
      { id: "m4", senderId: "u-demo", text: "請問茶壺的竹把容易鬆動嗎？想買來放宿舍用。", time: "2026-12-27 19:10" },
      { id: "m5", senderId: "u-satou", text: "完全不會喔，接合處很穩固，附全新不鏽鋼濾網，有需要可以議一點價！", time: "2026-12-27 19:22" }
    ]
  }
];

const SEED_REPORTS = [
  {
    id: "rp-1",
    productId: "fa-06",
    productTitle: "New Balance 復古燕麥灰慢跑鞋 (24.5cm)",
    reporterName: "匿名用戶",
    reason: "建議補充鞋墊內側細節照片",
    status: "open",
    date: "2026-12-27"
  }
];

const SEED_OFFERS = [
  {
    id: "of-1",
    productId: "lv-01",
    productTitle: "日本波佐見燒 侘寂啞光米白手作茶壺杯組",
    buyerId: "u-demo",
    buyerName: "王森川",
    sellerId: "u-satou",
    originalPrice: 890,
    offerPrice: 780,
    note: "政大門口自取，誠心想要！",
    status: "pending",
    date: "2026-12-29"
  }
];
