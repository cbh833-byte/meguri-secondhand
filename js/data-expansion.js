/**
 * 巡日選物 MEGURI - 大規模獨特商品與動漫/K-pop收藏擴充模組
 * 目標總量：
 *   學生用品 50 / 藝術與設計 60 / 理工與科技 50 / 服飾穿搭 80 / 生活用品 60
 *   3C數位 40 / 娛樂收藏(含動漫與K-pop) 153 / 書籍學習 50 / 運動用品 40 / 美妝個人 40
 *   合計：623 件完全不同名稱、品牌/成員、價格、瑕疵、賣家與展示圖之商品！
 */

(function () {
  // 已於本環境驗證 HTTP 200 的 36 張真實攝影參考圖（每張僅綁定唯一一件相符商品，零重複！）
  const UNIQUE_REAL_PHOTOS = {
    "fa-01": "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=700&q=75",
    "fa-02": "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=700&q=75",
    "fa-03": "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=700&q=75",
    "fa-04": "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=700&q=75",
    "fa-06": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=75",
    "st-05": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=75",
    "lv-01": "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=700&q=75",
    "lv-02": "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=700&q=75",
    "lv-03": "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=700&q=75",
    "dc-01": "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=700&q=75",
    "dc-02": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=75",
    "dc-03": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=700&q=75",
    "dc-04": "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=700&q=75",
    "bs-01": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=700&q=75",
    "bs-02": "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=700&q=75",
    "bs-03": "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=700&q=75",
    "bs-04": "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=700&q=75",
    "bs-05": "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=700&q=75",
    "ad-02": "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=700&q=75",
    "st-01": "https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=700&q=75",
    "bt-04": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=700&q=75",
    "fa-x01": "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=700&q=75",
    "fa-x02": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=700&q=75",
    "fa-x03": "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=75",
    "fa-x04": "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=75",
    "fa-x05": "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=700&q=75",
    "dc-x01": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=75",
    "dc-x02": "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=700&q=75",
    "dc-x03": "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=700&q=75",
    "lv-x01": "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=700&q=75",
    "lv-x02": "https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?auto=format&fit=crop&w=700&q=75",
    "lv-x03": "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=700&q=75",
    "lv-x04": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=75",
    "lv-x05": "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=700&q=75",
    "lv-x06": "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=700&q=75",
    "lv-x07": "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=700&q=75"
  };

  // 真實品牌與規格詞庫（確保每件商品名稱、品牌、型號、材質、尺寸、瑕疵皆具差異性）
  const CAT_BLUEPRINTS = {
    student: {
      needed: 42,
      brands: ["MUJI 無印良品", "KOKUYO", "Pentel", "Pilot 百樂", "Uni 三菱", "Zebra", "Lihit Lab", "Midori", "CASIO", "MOFT"],
      colors: ["米白", "奶茶卡其", "霧灰", "橄欖綠", "深海藍", "原木色"],
      materials: ["植林木紙漿", "純棉帆布", "再生ABS樹脂", "霧面陽極鋁", "牛皮紙板"],
      sizes: ["B5", "A5", "A4", "標準桌面款", "輕巧攜帶型"],
      models: ["Classic", "Slim", "Compact", "Campus", "Minimal", "Eco-24", "Pro-Note", "Desk-S"],
      depts: ["chinese-lit", "ba", "accounting", "japanese", "psychology", "im", "medicine"]
    },
    "art-design": {
      needed: 52,
      brands: ["COPIC", "Faber-Castell", "Holbein", "Sakura 櫻花", "OLFA", "Wacom", "Winsor & Newton", "Canson", "Arches", "Staedtler", "Rotring"],
      colors: ["灰階色組", "暖大地色", "原木棕", "霧黑", "莫蘭迪綠", "經典銀"],
      materials: ["酒精墨水筆桿", "300g 棉漿紙", "高碳鋼刃材", "環保橡膠墊", "天然松木", "鋁合金"],
      sizes: ["A4", "A3", "A2", "B4", "24色盒裝", "12支套組", "30cm"],
      models: ["Sketch-II", "Artist", "Studio", "Micron", "Draft-Pro", "Fine-05", "Heavy-Cut", "Creative"],
      depts: ["commercial-design", "visual-comm", "product-design", "interior-design", "architecture", "fine-arts", "animation", "industrial-design"]
    },
    "stem-tech": {
      needed: 42,
      brands: ["CASIO", "Arduino", "Raspberry Pi", "ESP32", "Texas Instruments", "Mitutoyo", "Hakko", "Fluke", "Bosch", "Elegoo"],
      colors: ["經典黑", "消光灰", "藍綠色板", "不鏽鋼銀", "純白", "軍綠色"],
      materials: ["PCB 玻璃纖維板", "不鏽鋼", "工程級塑膠", "純銅導線", "抗化學聚乙烯"],
      sizes: ["標準開發板", "150mm", "30cm", "實驗室 M 號", "830 孔規格"],
      models: ["R3-Kit", "V4-Pro", "FX-Class", "Lab-Set", "Precision-X", "Sensor-Pack", "EDU-25", "Core-S3"],
      depts: ["csie", "ee", "me", "che", "ce", "electronic-eng", "physics", "chemistry", "biotech", "materials"]
    },
    fashion: {
      needed: 72,
      brands: ["UNIQLO U", "MUJI Labo", "BEAMS", "GU", "niko and ...", "FREAK'S STORE", "GLOBAL WORK", "New Balance", "CONVERSE", "PORTER"],
      colors: ["奶油白", "燕麥米", "淺卡其", "亞麻棕", "霧灰", "鼠尾草綠", "炭黑", "牛仔藍"],
      materials: ["100% 法國亞麻", "有機棉", "美利奴羊毛", "重磅帆布", "植鞣牛皮", "天絲混紡"],
      sizes: ["S", "M", "L", "Free Size", "23.5cm", "24.5cm", "26.5cm", "可調式"],
      models: ["Relaxed Fit", "Wide Tuck", "Basic Line", "Vintage Wash", "2WAY Tote", "Daily Knit", "Retro 80s"],
      depts: ["fashion-design", "drama", "ba", "tourism", "japanese", "performing-arts"]
    },
    living: {
      needed: 52,
      brands: ["KINTO", "HARIO", "野田琺瑯", "無印良品", "BALMUDA", "TOFFY", "±0 正負零", "IDEACO", "波佐見燒", "柳宗理"],
      colors: ["霧白", "沙米色", "原木褐", "亞麻灰", "茶綠色", "復古奶白"],
      materials: ["高溫陶瓷", "鋼板琺瑯", "山毛櫸實木", "二重紗純棉", "食品級 304 不鏽鋼", "耐熱玻璃"],
      sizes: ["450ml", "700ml", "單人標準", "30×22cm", "3層收納", "1.0L"],
      models: ["Slow Life", "Minimal-W", "Compact", "Natural", "Home-S2", "Daily Pour", "Eco-Clean"],
      depts: ["home-econ", "culinary", "baking", "nutrition", "interior-design", "life-app", "cultural-creative"]
    },
    "digital-3c": {
      needed: 32,
      brands: ["Apple", "Sony", "Logitech", "Keychron", "Anker", "Canon", "Fujifilm", "Marshall", "Samsung", "Audio-Technica"],
      colors: ["星光白", "銀灰", "奶茶白", "霧黑", "鼠尾草綠", "經典銀"],
      materials: ["航太鋁合金", "PBT 雙色鍵帽", "荔枝紋皮革", "再生聚碳酸酯", "光學玻璃鏡片"],
      sizes: ["標準尺寸", "輕量隨身", "64GB", "128GB", "256GB", "75% 鍵盤配置"],
      models: ["Series-4", "XM-Lite", "Air-Gen", "GaN-65W", "Studio-M", "Compact-35", "Pro-Link"],
      depts: ["csie", "im", "photography", "film", "digital-media", "broadcast", "ecommerce"]
    },
    "books-study": {
      needed: 42,
      brands: ["天下文化", "臉譜出版", "大塊文化", "三采文化", "寂天文化", "眾文圖書", "東華書局", "合記圖書", "KADOKAWA", "暮しの手帖"],
      colors: ["精裝米白", "平裝暖灰", "書衣原色", "柔和卡其"],
      materials: ["道林紙", "雪銅彩頁", "再生環保紙"],
      sizes: ["17×23cm", "A5 開本", "B5 教材", "口袋辭典"],
      models: ["2024 增訂版", "2025 最新版", "全彩圖解", "重點精華本", "雙語對照版"],
      depts: ["japanese", "korean", "foreign-lang", "chinese-lit", "psychology", "nursing", "medicine", "history", "philosophy", "economics"]
    },
    sports: {
      needed: 32,
      brands: ["ASICS", "Nike", "adidas", "Molten", "Yonex", "Decathlon", "Snow Peak", "Lululemon", "Mikasa", "Under Armour"],
      colors: ["莫蘭迪綠", "霧灰", "奶油白", "深卡其", "大地棕", "海鹽藍"],
      materials: ["TPE 環保泡棉", "透氣網布", "鈦金屬", "天然橡膠", "防水尼龍布"],
      sizes: ["S", "M", "L", "6mm 加厚", "8mm 加厚", "25.5cm", "7 號標準"],
      models: ["Lite-Run", "Active-Eco", "Camp-2P", "Pro-Grip", "Flex-Mat", "Core-Fit"],
      depts: ["pe", "sports-health", "sports-mgmt", "leisure-sports", "dance", "pt"]
    },
    beauty: {
      needed: 32,
      brands: ["MUJI 無印良品", "ROSY ROSA", "ETVOS", "SOFINA", "Curel", "DHC", "innisfree", "THREE", "Aesop", "JILL STUART"],
      colors: ["霧白", "裸粉米", "奶油色", "透明壓克力", "原木色"],
      materials: ["純棉帆布", "高級壓克力", "光學銀鏡", "植物萃取配方", "低敏合成刷毛"],
      sizes: ["隨身款", "大容量直立", "三層收納", "150ml", "200ml", "50g"],
      models: ["Pure-Care", "Travel-Set", "Vanity-LED", "Daily-Brush", "Sensitive", "Mini-Mirror"],
      depts: ["beauty-dept", "cosmetics", "drama", "life-app", "home-econ"]
    }
  };

  const FLAW_SAMPLES = [
    "無明顯瑕疵，保存極佳",
    "外盒邊角有極輕微運送壓痕，內容物全新完好",
    "表面有細微日常使用髮絲紋，不影響實際功能",
    "邊角有輕微磨損，已在賣家備註如實說明",
    "內頁約有 5% 整齊鉛筆註記，可輕鬆擦除",
    "曾下水清洗保養過，無異味無污漬"
  ];

  const USAGE_SAMPLES = ["全新未拆封", "1 個月內", "約 3 個月", "約半年", "約 1 年", "約 1.5 年"];
  const YEARS = [2026, 2025, 2024, 2023, 2022];

  // 子分類具體品項命名模板（避免「商品 1、商品 2」這種假名字）
  const SUB_NOUNS = {
    stationery: ["壓克力紙膠帶台", "黃銅書籤長尺", "奶油白釘書機", "柔和色螢光筆套組", "自動修正帶補充組", "木質印章清潔組"],
    notebook: ["方眼點陣手帳本", "A5 軟皮週計畫本", "B5 橫線縫線筆記本", "牛皮紙空白速寫冊", "日本MD棉紙日記本"],
    "loose-leaf": ["26孔 B5 方格活頁紙", "30孔 A4 空白活頁紙", "康乃爾格式活頁紙", "色分類活頁索引紙"],
    calculator: ["靜音 12 位數商用計算機", "口袋型太陽能計算機", "財務雙行顯示計算機", "復古奶茶圓鍵計算機"],
    "books-s": ["大學報告寫作實用指南", "簡報視覺排版心法", "效率時間管理手帳術", "通識自然科學導論"],
    "reference-s": ["多益 850 分金色證書題庫", "統計學期中期末歷屆試題", "線性代數重點整理講義", "微積分詳解練習冊"],
    "school-bag": ["防水尼龍大學通勤後背包", "14 吋筆電夾層日系書包", "大容量帆布托特書袋", "極簡方形電腦後背包"],
    "pencil-case": ["植鞣感簡約拉鍊筆袋", "直立透明網格筆袋", "雙層分隔大容量筆盒", "日系帆布捲式筆袋"],
    "desk-organizer": ["木紋分隔遙控筆筒", "金屬網格文件直立架", "疊加式透明文具收納盒", "磁吸洞洞板置物架"],
    "pc-tablet-acc": ["防撞毛氈筆電內膽包", "Type-C 七合一擴充集線器", "折疊式鋁合金筆電散熱架", "類紙膜平板觸控筆筆套"],
    marker: ["雙頭油性麥克筆 12 色暖灰", "皮膚色系酒精麥克筆 6 支", "森林莫蘭迪色麥克筆組", "可補充墨水寬頭麥克筆"],
    "colored-pencil": ["油性精繪色鉛筆 24 色", "柔和粉彩系色鉛筆 18 色", "軟芯疊色專用色鉛筆 12 色", "單支補色專業木質色鉛筆"],
    watercolor: ["塊狀固體水彩攜帶盒 12 色", "管裝透明水彩大地色系 8 支", "珠光金屬點綴水彩盤", "學生級基礎水彩顏料組"],
    acrylic: ["霧面不透明壓克力顏料 6 色", "厚塗立體壓克力底劑 250ml", "金屬金銀色壓克力顏料", "速乾壓克力練習組"],
    "paint-brush": ["平頭尼龍壓克力畫筆 6 支", "動物毛圓頭水彩勾線筆", "建築模型點膠細節細筆", "帆布筆捲附畫筆套組"],
    palette: ["折疊式密封保濕調色盤", "陶瓷 12 格重磅水彩調色盤", "壓克力手持透明調色板", "磁吸口袋金屬調色盒"],
    sketchbook: ["160g 粗紋棉漿素描本 A4", "硬皮線圈炭筆速寫本", "口袋型水彩旅遊速寫冊", "牛皮紙懷舊設計草圖本"],
    "drawing-paper": ["A3 肯特紙模型繪圖組", "B4 漫畫網點原稿紙", "日本水彩明信片空白組", "200g 細紋粉彩紙 20 張"],
    "utility-knife": ["30 度精密切割筆刀", "不鏽鋼自動鎖定重型美工刀", "圓規刀模型圓孔切割器", "防滑握柄替換刀片組"],
    "cutting-mat": ["A3 雙面自癒綠灰切割墊", "A4 隨身模型微雕切割墊", "加厚 3mm 大尺寸裁切墊", "透明背光描圖切割墊"],
    "technical-pen": ["0.25mm 製圖工程針筆", "0.5mm 建築製圖針筆組", "可填充墨水製圖針筆", "針筆清潔超音波保養液"],
    fineliner: ["防水咖啡色代針筆 3 支組", "極細 0.03mm 繪圖代針筆", "灰色陰影線條代針筆組", "書寫速寫兩用代針筆"],
    "model-material": ["輕木巴爾沙木條模型材料包", "1mm 白色豪卡板 10 片", "壓克力透明片 2mm 裁切版", "建築景觀微型樹粉與人偶"],
    "drawing-tablet": ["輕量無源繪圖板 6×4 吋", "藍牙無線數位繪圖板 M 號", "備用感壓筆與標準筆芯組", "防誤觸二指繪圖手套組"],
    "digital-drawing": ["繪圖螢幕多角度傾斜腳架", "左手快捷鍵無線旋鈕控制器", "Type-C 繪圖螢幕專用傳輸線", "數位色卡螢幕校色器"],
    "design-books": ["《平面設計排版原則》中文版", "《日本字體設計美學誌》", "《建築模型製作全圖解》", "《色彩心理與品牌識別實務》"],
    "sci-calculator": ["可程式工程統計計算機", "雙行液晶顯示工程計算機", "考試許可型基礎科學計算機", "大學微積分向量計算機"],
    "electronic-parts": ["杜邦線公對母 120 條彩排線", "5mm LED 發光二極體收納盒", "精密碳膜電阻 30 種規格包", "小型伺服馬達 SG90 四入組"],
    pcb: ["雙面玻璃纖維洞洞實驗板", "ESP32 擴充轉接實驗底板", "小型電源穩壓 PCB 模組", "銅箔蝕刻練習基板 5 片"],
    "lab-gear": ["耐熱硼矽酸鹽燒杯 250ml", "精密玻璃量筒 100ml", "防靜電長袖實驗工作衣 L", "防潑濺實驗室透明護目鏡"],
    "sci-model": ["人體骨架解剖迷你教學模型", "晶體結構教學幾何組裝模型", "DNA 雙螺旋組裝展示模型", "幾何力學滑輪實驗展示組"],
    "measuring-tool": ["雷射數位捲尺 5m 攜帶款", "精密千分尺測量規 0-25mm", "高精度不鏽鋼角尺與直尺", "工業溫濕度紅外線測溫槍"],
    "eng-drafting": ["金屬防滑工程圓規套裝組", "透明工程橢圓形模板尺組", "T 型壓克力精密製圖丁字尺", "30/60 度大尺寸專業三角板"],
    "dev-board": ["ESP32-WROOM Wi-Fi 開發板", "STM32 核心學習開發模組", "Raspberry Pi Pico W 焊接版", "Arduino Nano 輕巧專案板"],
    "electronic-lab": ["溫控電烙鐵＋焊錫吸錫器組", "迷你數位萬用電表附探針", "830 孔免焊麵包板電源套組", "ESD 防靜電鑷子維修工具組"],
    womenswear: ["寬鬆棉麻素色洋裝", "法式方領針織短袖上衣", "日系條紋牛津布襯衫", "輕盈雪紡碎花長袖罩衫", "燕麥色羅紋高領打底衫", "日系吊帶疊穿背心"],
    menswear: ["重磅純棉落肩素T", "經典直筒水洗丹寧襯衫", "米白色燈芯絨長袖襯衫", "日系工裝多口袋短袖", "寬版條紋海魂衫", "柔和卡其針織背心"],
    outerwear: ["防風連帽卡其教練外套", "日系雙排釦羊毛長版風衣", "輕羽絨霧面米白背心", "工裝斜紋帆布短夾克", "復古刷毛連帽針織外套", "立領防潑水登山外套"],
    pants: ["九分錐形亞麻休閒長褲", "寬鬆直筒原色單寧牛仔褲", "工裝束口抽繩工作褲", "霧灰西裝布垂墜直筒褲", "米白色燈芯絨寬褲"],
    skirt: ["A 字挺版卡其棉質中長裙", "深褐復古百褶毛呢裙", "米白棉麻拼接荷葉長裙", "水洗牛仔前開衩長裙", "柔軟針織直筒過膝裙"],
    shoes: ["極簡霧白真皮德訓鞋", "低跟焦糖復古樂福鞋", "帆布高筒燕麥色休閒鞋", "軟木底麂皮簡約涼鞋", "防潑水切爾西短靴"],
    bags: ["重磅有機棉斜背托特包", "防潑水半月形日系郵差包", "皮革壓紋迷你手提方包", "尼龍輕量多口袋單肩包", "復古格紋束口水桶包"],
    hats: ["羊羔毛保暖米色漁夫帽", "素面刺繡老帽（霧綠）", "亞麻編織遮陽寬簷草帽", "羊毛針織保暖毛帽（炭灰）"],
    jewelry: ["極簡黃銅素圈幾何耳環", "925 銀細鍊單鑽鎖骨鏈", "霧面溫潤不規則金屬戒指", "淡水珍珠米白造型髮夾"],
    accessories: ["格紋羊絨保暖長圍巾", "植鞣牛皮極簡針扣皮帶", "琥珀色復古框抗藍光眼鏡", "棉質刺繡日系中筒襪 3 雙"],
    kitchen: ["耐熱玻璃手沖咖啡下壺", "木柄防燙單手雪平鍋", "霧白陶瓷日系飯碗 2 入", "簡約不鏽鋼餐具旅行組", "矽膠摺疊瀝水籃", "波浪紋雙層隔熱玻璃杯"],
    "home-goods": ["棉麻素色抱枕套 45×45cm", "天然珪藻土吸水杯墊組", "日系編織防滑玄關地墊", "無框實木掛牆穿衣全身鏡", "暖灰遮光素色單片窗簾"],
    storage: ["竹製多層調味瓶置物架", "附蓋霧白桌面小物整理盒", "壁掛式無痕帆布雜誌袋", "滑輪縫隙推車 3 層款", "衣櫃吊掛式分格收納袋"],
    "small-appliance": ["復古奶白快煮手沖電熱壺", "迷你雙層不鏽鋼蒸煮鍋", "低噪音桌扇（霧灰 USB 款）", "陶瓷負離子折疊吹風機", "輕量手持無線除塵吸塵器"],
    bedding: ["天絲涼感親膚單人床包", "法蘭絨保暖霧米毛毯", "記憶棉低回彈護頸枕芯", "水洗純棉枕頭套 2 入組"],
    cleaning: ["無印極簡風靜電除塵滾筒", "天然檸檬酸水垢清潔粉", "小蘇打萬用清潔噴霧（未拆）", "超細纖維快乾擦拭布 5 入"],
    decor: ["侘寂粗陶手拉胚花器", "大豆蠟木芯香氛蠟燭（檜木）", "原木相框與日系植物掛畫", "復古靜音木質指針時鐘"],
    phone: ["Pixel 7a 128GB 雪花白", "iPhone 12 mini 64GB 薄荷綠", "Samsung S22 128GB 霧白", "iPhone SE3 64GB 午夜黑"],
    tablet: ["iPad 第 9 代 64GB 銀色", "Samsung Tab S6 Lite 附筆", "Kindle Paperwhite 電子書閱讀器", "iPad mini 6 64GB 星光色"],
    computer: ["MacBook Air M1 256GB 銀", "輕薄文書筆電 14 吋 (i5/16G)", "ASUS 24 吋窄邊框護眼螢幕", "外接 1TB SSD 固態行動硬碟"],
    headphones: ["AirPods 3 藍牙耳機充電盒", "Audio-Technica 監聽耳機", "Sony WF-C500 輕巧無線耳機", "Jabra 降噪辦公藍牙耳機"],
    keyboard: ["Logitech K380 跨平台藍牙鍵盤", "65% 客製紅軸無線機械鍵盤", "極簡薄型剪刀腳辦公鍵盤"],
    mouse: ["Logitech Lift 人體工學垂直鼠", "Razer 輕量無線電競滑鼠白", "Apple Magic Mouse 2 銀白"],
    camera: ["Fujifilm Instax 拍立得相機米白", "Sony ZV-1 影音 Vlog 輕相機", "Canon 50mm f/1.8 定焦鏡頭", "底片顯影防潮乾燥密封箱"],
    "elec-acc": ["USB-C 編織 100W 快充線 2m", "筆電支架與無線充電二合一", "藍牙遙控手機穩定三腳架", "HDMI 4K 螢幕轉接線"],
    charging: ["MagSafe 磁吸無線行動電源", "10000mAh 輕巧奶油行動電源", "65W 折疊插腳雙口充電器", "桌面 4 孔 USB 充電延長線"],
    "leisure-book": ["《小森食光》生活散文選", "《京都老舖的器物哲學》", "《斷捨離的日常實踐》", "《世界咖啡地圖》全彩精裝", "《極簡主義的減法生活》", "《設計中的設計》原研哉"],
    textbook: ["《經濟學原理》中譯最新版", "《管理學》大學商用教科書", "《基礎微積分》原版精裝", "《有機化學》上下冊合售", "《行銷管理》個案實戰版", "《社會學與台灣社會》"],
    "language-book": ["新制多益聽力滿分攻略", "大家的日本語初級 I-II 合售", "法語初級會話隨身手冊", "德語 A1 檢定單字練習本", "西班牙語發音基礎教材"],
    "exam-book": ["高普考行政法重點題庫", "會計師中會精華講義", "營養師國考歷屆解析", "設計研究所歷屆作品集指南"],
    dictionary: ["三省堂日日小辭典攜帶版", "朗文當代進階英英辭典", "韓漢雙解學習實用字典", "新編漢語成語大辭典"],
    "learning-kit": ["英文單字記憶字卡 500 張", "日文五十音磁吸練習圖板", "解剖學彩色系統掛圖組", "吉他入門和弦指法教材書"],
    sportswear: ["快乾透氣長袖運動外套", "高腰防滑素面瑜伽褲 M", "純棉重磅連帽訓練帽T", "吸濕排汗網球百褶運動裙"],
    "sport-shoes": ["室內羽球專用防滑膠底鞋", "越野登山防水健行低筒靴", "極簡透氣慢跑訓練鞋", "重訓平底穩固舉重鞋"],
    "yoga-mat": ["6mm 軟木天然止滑瑜伽墊", "旅行折疊式薄款瑜伽鋪巾", "加寬加厚核心伸展運動墊"],
    "fitness-gear": ["五段強度乳膠阻力彈力帶組", "無繩計數室內跳繩（米白）", "防滑伏地挺身訓練俯臥撐架", "10kg 可調式壺鈴（霧灰）"],
    "ball-gear": ["Yonex 碳纖維羽球拍附拍袋", "室內專用無聲訓練籃球", "Mikasa 軟式排球 5 號", "初階高爾夫練習推桿組"],
    outdoor: ["輕量 20L 摺疊登山日背包", "露營折疊鋁合金蛋捲小桌", "充電式暖光復古露營燈", "保溫 12 小時不鏽鋼登山瓶"],
    "makeup-pouch": ["防水透明霧面旅行盥洗包", "燈芯絨刺繡日系隨身小包", "雙層拉鍊刷具分類化妝包", "磁吸翻蓋硬殼收納化妝箱"],
    "beauty-storage": ["360 度旋轉保養品壓克力架", "防塵翻蓋口紅 24 格收納盒", "北歐霧白陶瓷棉棒飾品罐", "壁掛式吹風機與梳具架"],
    mirror: ["輕薄手持霧面雙面放大鏡", "桌立式木框橢圓補光鏡", "LED 充電三折化妝桌鏡", "吸盤式浴室除霧小圓鏡"],
    "beauty-tool": ["全新密封粉撲海綿蛋 4 入組", "不鏽鋼專業眉夾與修眉剪（全新）", "天然氣墊木梳防靜電款（全新）", "捲翹睫毛夾附替換膠條（全新）"],
    "personal-care": ["玻尿酸保濕修護面膜 5 片盒（未拆）", "胺基酸溫和潔面乳（全新未拆）", "檜木天然香氛護唇膏（全新未拆）", "草本舒緩沐浴球禮盒（未開封）"]
  };

  function pick(arr, idx) {
    return arr[idx % arr.length];
  }

  function makeDetailedDefaults(item, idx) {
    const brand = item.brand || (CAT_BLUEPRINTS[item.category] ? pick(CAT_BLUEPRINTS[item.category].brands, idx) : "巡日嚴選");
    const model = item.model || (CAT_BLUEPRINTS[item.category] ? pick(CAT_BLUEPRINTS[item.category].models, idx * 3) : "Standard");
    const color = item.color || (CAT_BLUEPRINTS[item.category] ? pick(CAT_BLUEPRINTS[item.category].colors, idx * 5) : "柔和米白");
    const material = item.material || (CAT_BLUEPRINTS[item.category] ? pick(CAT_BLUEPRINTS[item.category].materials, idx * 2) : "優質實材");
    const size = item.size || (CAT_BLUEPRINTS[item.category] ? pick(CAT_BLUEPRINTS[item.category].sizes, idx * 7) : "標準尺寸");
    const purchaseYear = item.purchaseYear || pick(YEARS, idx);
    const usageDuration = item.usageDuration || (item.condition === "全新未拆封" ? "全新未拆封" : pick(USAGE_SAMPLES, idx + 1));
    const flawDesc = item.flawDesc || (item.condition === "全新未拆封" ? "原廠封膜完整，無瑕疵。" : pick(FLAW_SAMPLES, idx));
    const shippingInfo = item.shippingInfo || (item.campusMeetup ? "校園面交免運 / 7-11·全家 $60 / 滿 $1,500 免運" : "超商 $60 / 宅配 $90");
    return {
      ...item,
      brand,
      model,
      color,
      material,
      size,
      purchaseYear,
      usageDuration,
      flawDesc,
      shippingInfo,
      realPhotoUrl: UNIQUE_REAL_PHOTOS[item.id] || item.realPhotoUrl || null,
      photoProvenance: UNIQUE_REAL_PHOTOS[item.id] ? "展示參考照（非賣家實拍）" : "規格展示示意圖（待賣家補拍）",
      isOfficial: item.isOfficial !== undefined ? item.isOfficial : true,
      hasBenefit: Boolean(item.hasBenefit),
      benefitType: item.benefitType || "無特典",
      isTodayNew: Boolean(item.isTodayNew || item.listedDate === "2026-12-30"),
      isVintage: Boolean(item.isVintage),
      isEditorPick: Boolean(item.isEditorPick || item.isFeatured),
      isAlmostGone: Boolean(item.isAlmostGone || item.stock === 1 && item.views > 140),
      isUnder100: Number(item.price) <= 100
    };
  }

  function generateCategoryExtras(sellers) {
    const out = [];
    const realPhotoMap = { fashion: 5, "digital-3c": 3, living: 7 };
    let globalCounter = 1;

    Object.entries(CAT_BLUEPRINTS).forEach(([catId, bp]) => {
      const catObj = MEGURI_CATEGORIES_DEFAULT.find(c => c.id === catId);
      if (!catObj) return;
      const subs = catObj.subcategories;

      for (let i = 0; i < bp.needed; i++) {
        const sub = subs[i % subs.length];
        const nouns = SUB_NOUNS[sub.id] || [`${sub.name}日系精選`];
        const baseNoun = nouns[Math.floor(i / subs.length) % nouns.length];
        const brand = pick(bp.brands, i * 3 + Math.floor(i / subs.length) + globalCounter);
        const color = pick(bp.colors, i * 2 + Math.floor(i / 5) + 1);
        const size = pick(bp.sizes, i + Math.floor(i / 3) + 2);
        const seller = sellers[(i + globalCounter) % sellers.length];

        // 合理價格分布（確保有 NT$100 以下好物、限時降價與中高價位）
        let orig = 320 + ((i * 137 + globalCounter * 53) % 2400);
        if (catId === "digital-3c") orig = 890 + ((i * 410) % 12000);
        if (catId === "student" || catId === "beauty") orig = 120 + ((i * 75) % 850);
        let ratio = 0.35 + ((i * 11) % 35) / 100;
        let price = Math.max(50, Math.round((orig * ratio) / 10) * 10);
        if (i % 9 === 0 && (catId === "student" || catId === "books-study" || catId === "beauty")) {
          price = 60 + (i % 4) * 10;
          orig = Math.max(150, price * 2);
        }

        const cond = catId === "beauty"
          ? (sub.id === "personal-care" || sub.id === "beauty-tool" ? "全新未拆封" : pick(["全新未拆封", "近全新", "保存良好"], i))
          : pick(["全新未拆封", "近全新", "保存良好", "正常使用痕跡", "有明顯瑕疵"], i * 3);

        const dayOffset = i % 30;
        const listedDate = new Date(new Date("2026-12-30").getTime() - dayOffset * 86400000).toISOString().slice(0, 10);
        const idPrefix = catId === "fashion" ? "fa-x" : catId === "digital-3c" ? "dc-x" : catId === "living" ? "lv-x" : `${catId.slice(0, 3)}-x`;
        const id = `${idPrefix}${String(i + 1).padStart(2, "0")}`;

        const seasonSuffix = i >= subs.length * 2 ? `・${size}#${Math.floor(i / subs.length)}` : i >= subs.length ? `・${pick(["2026款", "日系版", "限定款", "復古洗色", "簡約版", "經典款", "厚磅款"], i)}` : "";
        const title = `${brand} ${baseNoun}（${color}${seasonSuffix}）`;
        const stock = (i % 7 === 0) ? 1 : (1 + (i % 3));
        const beautyMeta = catId === "beauty" ? {
          isBrandNew: cond === "全新未拆封",
          isOpened: false,
          expiryDate: sub.id === "personal-care" ? `2028-0${(i % 9) + 1}-28` : "無效期限制（工具/收納/鏡具）",
          isPersonalHygiene: sub.id === "personal-care" || sub.id === "beauty-tool"
        } : null;

        out.push(makeDetailedDefaults({
          id,
          title,
          titleEn: `${brand} ${sub.name} (${color})`,
          titleJa: `${brand} ${sub.name}・${color}`,
          titleKo: `${brand} ${sub.name} (${color})`,
          category: catId,
          categoryName: catObj.name,
          subcategory: sub.id,
          subcategoryName: sub.name,
          brand,
          model: pick(bp.models, i + globalCounter),
          color,
          size,
          material: pick(bp.materials, i * 2),
          price,
          originalPrice: orig,
          condition: cond,
          conditionNote: cond === "有明顯瑕疵" ? "邊角有明顯使用磨損，反映於優惠價格。" : "保存狀態透明誠實，歡迎私訊確認細圖。",
          description: `${brand} ${baseNoun}，${color}款、${size}規格。前任主人於 ${seller.school} 就讀期間購入，功能正常、清潔整理完畢。`,
          sellerId: seller.id,
          school: seller.school,
          location: seller.location,
          listedDate,
          stock,
          tradeStatus: "available",
          allowBarter: i % 2 === 0,
          allowOffer: i % 3 !== 0,
          departments: [pick(bp.depts, i), pick(bp.depts, i + 2)],
          isHot: i % 6 === 0,
          isNew: dayOffset <= 5,
          isTodayNew: dayOffset === 0,
          isFeatured: i % 8 === 0,
          isPriceDrop: i % 5 === 0,
          isBudget: price <= 300,
          isUnder100: price <= 100,
          isVintage: (catId === "fashion" || catId === "living" || catId === "digital-3c") && i % 4 === 0,
          isAlmostGone: stock === 1 && i % 4 === 1,
          isEditorPick: i % 10 === 0,
          carbonSavedKg: Number(Math.max(0.8, orig / 340).toFixed(1)),
          campusMeetup: i % 5 !== 0,
          views: 30 + ((i * 19 + globalCounter * 7) % 280),
          likes: 3 + ((i * 7 + globalCounter) % 45),
          beautyMeta,
          images: []
        }, globalCounter));

        globalCounter++;
      }
    });
    return out;
  }

  // 生成動漫收藏（BLEACH 死神 35 件 + 其他動漫 30 件）
  function generateAnimeCollections(sellers) {
    const out = [];
    const bleach = MEGURI_ANIME_SERIES.find(s => s.id === "bleach");
    const subList = MEGURI_ANIME_SUBCATEGORIES;

    // 1. BLEACH 死神：35 件涵蓋全 10 子分類與 9 位角色
    for (let i = 0; i < 35; i++) {
      const sub = subList[i % subList.length];
      const charName = bleach.characters[i % bleach.characters.length];
      const isOfficial = i % 8 !== 7; // 標示少數為非官方同人創作以展示誠實標示功能
      const hasBenefit = i % 3 === 0;
      const seller = sellers[i % sellers.length];
      const price = 90 + ((i * 65) % 1350);
      const orig = Math.round(price * (1.4 + (i % 4) * 0.2));
      const dayOffset = i % 25;
      const listedDate = new Date(new Date("2026-12-30").getTime() - dayOffset * 86400000).toISOString().slice(0, 10);
      const edition = i >= subList.length ? `・${pick(["千年血戰篇", "護廷十三隊篇", "破面篇", "動畫20週年", "Pop-Up限定", "劇場版"], Math.floor(i / subList.length) + i)}` : "";

      out.push(makeDetailedDefaults({
        id: `bl-${String(i + 1).padStart(2, "0")}`,
        title: `${isOfficial ? "【官方】" : "【同人創作】"}BLEACH 死神 ${charName} ${sub.name}${edition}`,
        titleEn: `${isOfficial ? "[Official]" : "[Fanwork]"} BLEACH ${charName} ${sub.name}${edition ? " Ed." + (i + 1) : ""}`,
        titleJa: `${isOfficial ? "【公式】" : "【同人】"}BLEACH ${charName} ${sub.name}${edition}`,
        titleKo: `${isOfficial ? "[공식]" : "[팬메이드]"} BLEACH ${charName} ${sub.name}${edition}`,
        category: "collectibles",
        categoryName: "娛樂收藏",
        subcategory: (sub.id === "official-merch") ? "anime-merch" : sub.id,
        subcategoryName: sub.name,
        collectionType: "anime",
        franchise: "bleach",
        franchiseName: "BLEACH 死神",
        characterOrMember: charName,
        isOfficial,
        hasBenefit,
        benefitType: hasBenefit ? pick(["安利美特特典", "ジャンプショップ特典", "展覽限定特典"], i) : "無特典",
        brand: isOfficial ? pick(["Jump Shop", "萬代 Bandai", "Aniplex", "集英社", "G.E.M."], i) : "同人創作者",
        model: `BLEACH-${sub.id.toUpperCase()}-${2021 + (i % 6)}`,
        color: pick(["黑紅", "冰雪白", "靈壓藍", "護廷黑"], i),
        size: sub.id === "poster" ? "B2" : sub.id === "acrylic-stand" ? "高約 15cm" : sub.id === "figure" ? "1/8 比例" : "標準尺寸",
        material: sub.id === "acrylic-stand" ? "高透壓克力" : sub.id === "badge" ? "馬口鐵" : "紙製品/PVC",
        price,
        originalPrice: orig,
        condition: pick(["全新未拆封", "近全新", "保存良好"], i),
        description: `${isOfficial ? "日本正版授權商品" : "非官方同人創作（絕非冒充官方商品）"}，角色為 ${charName}，類別：${sub.name}${edition}。${hasBenefit ? "附限量特典。" : ""}展示圖為規格示意卡，購買前可私訊賣家確認實拍細圖。`,
        sellerId: seller.id,
        school: seller.school,
        location: seller.location,
        listedDate,
        stock: i % 5 === 0 ? 1 : 2,
        tradeStatus: "available",
        allowBarter: i % 2 === 0,
        allowOffer: true,
        departments: ["animation", "japanese", "cultural-creative"],
        isHot: i < 10,
        isNew: dayOffset <= 4,
        isTodayNew: dayOffset === 0,
        isFeatured: i % 4 === 0,
        isPriceDrop: i % 6 === 0,
        isBudget: price <= 300,
        isUnder100: price <= 100,
        isEditorPick: i < 6,
        carbonSavedKg: 1.5,
        campusMeetup: true,
        views: 80 + i * 7,
        likes: 12 + (i % 35),
        images: []
      }, 900 + i));
    }

    // 2. 其他 6 大動漫系列：各 5 件 = 30 件
    const otherSeries = MEGURI_ANIME_SERIES.filter(s => s.id !== "bleach");
    otherSeries.forEach((ser, si) => {
      for (let i = 0; i < 5; i++) {
        const sub = subList[(si * 3 + i) % subList.length];
        const charName = ser.characters[i % ser.characters.length];
        const seller = sellers[(si + i) % sellers.length];
        const price = 110 + ((si * 4 + i) * 70) % 980;
        const orig = Math.round(price * 1.7);
        const dayOffset = (si * 2 + i) % 20;
        out.push(makeDetailedDefaults({
          id: `an-${ser.id.slice(0, 3)}-${i + 1}`,
          title: `【官方】${ser.name} ${charName} ${sub.name}`,
          titleEn: `[Official] ${ser.nameJp} ${charName} ${sub.name}`,
          titleJa: `【公式】${ser.nameJp} ${charName} ${sub.name}`,
          titleKo: `[공식] ${ser.name} ${charName} ${sub.name}`,
          category: "collectibles",
          categoryName: "娛樂收藏",
          subcategory: sub.id,
          subcategoryName: sub.name,
          collectionType: "anime",
          franchise: ser.id,
          franchiseName: ser.name,
          characterOrMember: charName,
          isOfficial: true,
          hasBenefit: i % 2 === 0,
          benefitType: i % 2 === 0 ? "劇場版/通路特典" : "無特典",
          brand: pick(["Bandai", "Good Smile", "Movic", "集英社"], si + i),
          model: `${ser.id.toUpperCase()}-0${i + 1}`,
          price,
          originalPrice: orig,
          condition: pick(["全新未拆封", "近全新", "保存良好"], i),
          description: `${ser.name}（${charName}）正版周邊收藏，保存良好無太陽直曬褪色。可議價或與同好交換。`,
          sellerId: seller.id,
          school: seller.school,
          location: seller.location,
          listedDate: new Date(new Date("2026-12-30").getTime() - dayOffset * 86400000).toISOString().slice(0, 10),
          stock: 1,
          tradeStatus: "available",
          allowBarter: true,
          allowOffer: true,
          departments: ["animation", "japanese", "cultural-creative"],
          isHot: i === 0,
          isNew: dayOffset <= 4,
          isFeatured: i === 1,
          isPriceDrop: i === 2,
          isBudget: price <= 300,
          carbonSavedKg: 1.4,
          campusMeetup: true,
          views: 70 + (si * 11 + i * 9),
          likes: 10 + (si * 3 + i * 2),
          images: []
        }, 950 + si * 5 + i));
      }
    });

    return out;
  }

  // 生成 K-pop 收藏（SEVENTEEN 35 件 + TWICE 30 件 + 其他團體 15 件 = 80 件）
  function generateKpopCollections(sellers) {
    const out = [];
    const subList = MEGURI_KPOP_SUBCATEGORIES;

    const addGroup = (group, count, prefix, offset) => {
      for (let i = 0; i < count; i++) {
        // 提高小卡佔比，確保「K-pop 熱門小卡」與交換市集內容豐富
        const sub = (i % 3 === 1) ? subList.find(s => s.id === "photocard") : subList[i % subList.length];
        const member = group.members[i % group.members.length];
        const album = group.albums[i % group.albums.length];
        const version = pick(MEGURI_KPOP_VERSIONS, i);
        const isPhotocard = sub.id === "photocard";
        const pcType = isPhotocard ? pick(MEGURI_PHOTOCARD_TYPES, i) : null;
        const hasBenefit = isPhotocard ? (i % 2 === 0) : (i % 3 === 0);
        const benefitType = hasBenefit ? pick(MEGURI_BENEFIT_TYPES.filter(b => b !== "無特典"), i) : "無特典";
        const seller = sellers[(i + offset) % sellers.length];
        const price = isPhotocard ? (80 + (i % 6) * 45) : sub.id === "lightstick" ? 1150 : sub.id === "dvd" ? 890 : (220 + ((i * 55) % 680));
        const orig = Math.round(price * 1.55);
        const dayOffset = i % 24;
        const listedDate = new Date(new Date("2026-12-30").getTime() - dayOffset * 86400000).toISOString().slice(0, 10);

        out.push(makeDetailedDefaults({
          id: `${prefix}-${String(i + 1).padStart(2, "0")}`,
          title: isPhotocard
            ? `${group.name} ${member} ${album} ${pcType}（${version}）`
            : `${group.name} ${album} ${sub.name}（${version}・#${i + 1}）`,
          titleEn: isPhotocard ? `${group.name} ${member} ${album} ${pcType}` : `${group.name} ${album} ${sub.name} (${version})`,
          titleJa: isPhotocard ? `${group.name} ${member} トレカ (${album})` : `${group.name} ${album} ${sub.name}`,
          titleKo: isPhotocard ? `${group.name} ${member} 포토카드 (${album})` : `${group.name} ${album} ${sub.name}`,
          category: "collectibles",
          categoryName: "娛樂收藏",
          subcategory: sub.id,
          subcategoryName: sub.name,
          collectionType: "kpop",
          franchise: group.id,
          franchiseName: group.name,
          memberName: member,
          characterOrMember: member,
          albumName: album,
          version,
          isOfficial: true,
          hasBenefit,
          benefitType,
          brand: group.id === "seventeen" ? "PLEDIS / HYBE" : group.id === "twice" ? "JYP Entertainment" : "Official Label",
          model: `${group.name}-${version}`,
          color: group.id === "seventeen" ? "玫瑰石英/寧靜藍" : group.id === "twice" ? "杏桃/霓虹品紅" : "經典色",
          size: isPhotocard ? "55×85mm 標準卡" : sub.id === "album" ? "標準專輯" : "官方尺寸",
          material: isPhotocard ? "卡紙（附無酸卡膜+硬卡套）" : "官方印刷品",
          price,
          originalPrice: orig,
          condition: pick(["全新未拆封", "近全新", "保存良好"], i),
          description: isPhotocard
            ? `${group.name} 成員 ${member} 官方小卡（${album} / ${version}），全程放入無酸卡膜與硬卡套防潮保存。支援同團/異團成員 1v1 交換或補差價交換。`
            : `${group.name} 官方 ${sub.name}，專輯：${album}（${version}）。${hasBenefit ? `含 ${benefitType}。` : ""}展示圖為規格示意卡，絕非 AI 假專輯，歡迎私訊確認對光實拍。`,
          photocardMeta: isPhotocard ? {
            groupName: group.name,
            memberName: member,
            albumName: album,
            version,
            photocardType: pcType,
            source: hasBenefit ? benefitType : "韓國官方通路專輯親拆",
            cardCondition: i % 3 === 0 ? "對光無瑕（近全新）" : "保存良好（無折角、微廠損已誠實備註）",
            hasBenefit
          } : null,
          sellerId: seller.id,
          school: seller.school,
          location: seller.location,
          listedDate,
          stock: i % 4 === 0 ? 1 : 2,
          tradeStatus: "available",
          allowBarter: true,
          allowOffer: true,
          departments: ["korean", "pop-music", "music", "cultural-creative"],
          isHot: isPhotocard || i < 8,
          isNew: dayOffset <= 4,
          isTodayNew: dayOffset === 0,
          isFeatured: i % 5 === 0,
          isPriceDrop: i % 6 === 0,
          isBudget: price <= 300,
          isUnder100: price <= 100,
          isEditorPick: i < 4,
          carbonSavedKg: 1.2,
          campusMeetup: true,
          views: 95 + (i * 8),
          likes: 18 + (i % 42),
          images: []
        }, 1200 + offset + i));
      }
    };

    const svt = MEGURI_KPOP_GROUPS.find(g => g.id === "seventeen");
    const twice = MEGURI_KPOP_GROUPS.find(g => g.id === "twice");
    const other = MEGURI_KPOP_GROUPS.find(g => g.id === "other-kpop");
    addGroup(svt, 35, "svt", 0);
    addGroup(twice, 30, "twc", 50);
    addGroup(other, 15, "kpo", 100);
    return out;
  }

  // 對外暴露建置函數（保留原有 80 件商品 ID，並補齊所有詳細欄位與 623 件完整庫存）
  window.buildFullMeguriProducts = function (sellers) {
    const base = buildInitialProducts().map((p, idx) => makeDetailedDefaults({
      ...p,
      images: [] // 改由 getMeguriProductImages 動態產生，節省 localStorage 配額
    }, idx));
    const extras = generateCategoryExtras(sellers);
    const anime = generateAnimeCollections(sellers);
    const kpop = generateKpopCollections(sellers);
    return [...base, ...extras, ...anime, ...kpop];
  };
})();
