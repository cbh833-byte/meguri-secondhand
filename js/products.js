/**
 * 巡日選物 MEGURI - 二手良品資料庫
 * 日系簡約生活風格、溫暖物盡其用理念
 */

const PRODUCTS_DATA = [
  {
    id: "meguri-001",
    title: "日系水洗高密亞麻立領寬版襯衫",
    japaneseTitle: "フレンチリネン スタンドカラーシャツ",
    category: "clothes",
    categoryName: "衣著服飾",
    price: 680,
    originalPrice: 1980,
    conditionGrade: "A+",
    conditionText: "95% 近全新",
    conditionDesc: "面料硬挺平整，僅試穿洗滌過一次，無污漬、起毛球或褪色痕跡，備用釦完整。",
    images: [
      "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80"
    ],
    tags: ["純天然亞麻", "寬鬆版型", "透氣舒適", "只此一件"],
    isNew: true,
    isFeatured: true,
    ownerStory: "這件是在鎌倉旅行的小店買的，原色亞麻的觸感非常純粹。後來因為工作換了需要穿正式西裝的環境，一直收在衣櫃防塵袋裡，希望有緣人能帶著它吹夏天的風。",
    specs: {
      "材質": "100% 法國進口亞麻",
      "尺寸": "M (衣長 72cm / 胸寬 58cm / 肩寬 49cm)",
      "產地": "日本企劃 / 越南製",
      "清潔": "已完成天然茶樹精油溫和乾洗消毒"
    },
    carbonSavedKg: 5.4
  },
  {
    id: "meguri-002",
    title: "手工植鞣皮革手提托特包（焦糖蜜糖色）",
    japaneseTitle: "ベジタブルタンニンレザー トートバッグ",
    category: "bags",
    categoryName: "包袋配飾",
    price: 1850,
    originalPrice: 4600,
    conditionGrade: "A",
    conditionText: "90% 良好・自然包漿",
    conditionDesc: "皮革呈現自然蜜糖色光澤，底部角邊有極輕微自然皮質日常摺痕，無破損與劃痕，五金黃銅件運作順暢。",
    images: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=80"
    ],
    tags: ["義大利植鞣牛皮", "手工縫線", "歷久彌新", "店長推薦"],
    isNew: false,
    isFeatured: true,
    ownerStory: "大學畢業時送給自己的成年禮，陪伴我度過了實習與第一份設計師工作。皮革隨著時間慢慢養出了溫潤厚實的光澤，容量剛好能放下一本A4筆記本和手沖水瓶。",
    specs: {
      "材質": "義大利產特級植鞣牛皮 / 純黃銅實心釦件",
      "尺寸": "高 36cm × 寬 32cm × 底寬 11cm",
      "重量": "約 620g",
      "清潔": "已使用德國有機貂油深層保養上油"
    },
    carbonSavedKg: 12.8
  },
  {
    id: "meguri-003",
    title: "日本波佐見燒・侘寂啞光米白手作茶壺杯組",
    japaneseTitle: "波佐見焼 急須＆湯呑みセット",
    category: "living",
    categoryName: "生活選物",
    price: 890,
    originalPrice: 2280,
    conditionGrade: "A+",
    conditionText: "98% 絕佳美品",
    conditionDesc: "釉面細緻無裂痕、無茶垢殘留，木質把手無受潮，附全新替換不鏽鋼濾網。",
    images: [
      "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1563227812-0ea4c22e6cc8?auto=format&fit=crop&w=1000&q=80"
    ],
    tags: ["波佐見燒", "茶道日常", "溫潤啞光", "生活之美"],
    isNew: true,
    isFeatured: true,
    ownerStory: "在長崎陶器市集購入的茶具套組。週末午後泡上一壺煎茶，看著茶葉舒展，心情格外平靜。因為要出國留學無法攜帶陶瓷器，希望給同樣喜歡喝茶的朋友。",
    specs: {
      "包含": "茶壺 1 入 (450ml) + 茶杯 2 入 (各 120ml)",
      "材質": "天草陶石・啞光霧面白釉・天然竹把",
      "產地": "日本長崎縣波佐見町",
      "清潔": "已高溫紫外線超音波清潔殺菌"
    },
    carbonSavedKg: 3.1
  },
  {
    id: "meguri-004",
    title: "Olympus 經典復古膠捲底片相機 (機械快門已校準)",
    japaneseTitle: "オリンパス フィルムカメラ",
    category: "tech",
    categoryName: "3C產品",
    price: 3200,
    originalPrice: 7500,
    conditionGrade: "A",
    conditionText: "90% 功能完好・經典良品",
    conditionDesc: "觀景窗清晰明亮，鏡片通透無霉無霧，測光系統與機械快門皆經專業師傅校正，電池槽潔淨。",
    images: [
      "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=1000&q=80"
    ],
    tags: ["純機械底片機", "復古手感", "已專業調校", "攝影愛好"],
    isNew: false,
    isFeatured: true,
    ownerStory: "外公送我的舊相機，伴隨我走過京都與東京的街巷。它捕捉到的色彩顆粒感是數位相機無法複製的浪漫。整理生活後決定傳遞給下一位想踏入銀鹽世界的朋友。",
    specs: {
      "鏡頭": "F.Zuiko Auto-S 50mm f/1.8 定焦鏡",
      "快門速度": "1s ~ 1/1000s, B快門",
      "底片格式": "標準 135 (35mm) 膠捲底片",
      "附件": "原裝金屬鏡頭蓋 + 復古皮革肩帶 + 附贈柯達200底片一卷"
    },
    carbonSavedKg: 18.5
  },
  {
    id: "meguri-005",
    title: "《暮しの手帖》與日系生活風格精選刊物合輯 (三冊)",
    japaneseTitle: "暮らしの手帖・ライフスタイル誌セット",
    category: "books",
    categoryName: "書籍雜誌",
    price: 420,
    originalPrice: 1260,
    conditionGrade: "A",
    conditionText: "92% 良好書況",
    conditionDesc: "內頁潔淨無劃線、無折角受潮，邊緣有自然微泛黃的紙張質感，書脊牢固。",
    images: [
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1000&q=80"
    ],
    tags: ["生活哲學", "日系美學", "料理日常", "書香沉澱"],
    isNew: true,
    isFeatured: false,
    ownerStory: "每當生活感到焦慮迷茫時，翻開這些書籍總能被裡面樸實專注的字句治癒。書中的料理食譜與收納智慧陪伴了我許多安靜的雨天，希望將這份平靜分享出去。",
    specs: {
      "內容": "生活手帖特刊 1 本 + 日常美學器物選 1 本 + 旬味料理集 1 本",
      "語言": "繁體中文版 / 日文原版對照",
      "頁數": "全三冊共 480 頁",
      "清潔": "已紫外線物理照光除菌處理"
    },
    carbonSavedKg: 2.2
  },
  {
    id: "meguri-006",
    title: "天然山毛櫸木暖光調光閱讀床頭檯燈",
    japaneseTitle: "ブナ材 テーブルランプ（調光式）",
    category: "living",
    categoryName: "生活選物",
    price: 760,
    originalPrice: 1800,
    conditionGrade: "A+",
    conditionText: "95% 近全新",
    conditionDesc: "原木底座紋理自然溫潤，棉麻布燈罩潔淨無髒污，旋鈕式無段調光功能完全正常，附暖白光LED護眼燈泡。",
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1000&q=80"
    ],
    tags: ["實木手感", "柔和暖光", "臥室閱讀", "無段調光"],
    isNew: true,
    isFeatured: true,
    ownerStory: "之前租屋處床頭陪伴我深夜閱讀的小燈，光線很溫柔不刺眼。搬家後新公寓已經有內嵌床頭壁燈，希望這盞能繼續照亮某個夜讀旅人的溫馨角落。",
    specs: {
      "材質": "FSC認證環保山毛櫸實木 + 純棉麻手工燈罩",
      "尺寸": "燈罩直徑 18cm × 總高 32cm",
      "電壓": "110V 台灣標準插頭 (線長 1.8m 附編織耐磨線)",
      "光源": "E27 暖黃光 2700K 護眼燈泡"
    },
    carbonSavedKg: 6.7
  },
  {
    id: "meguri-007",
    title: "無印簡約風羊毛混紡暖米色針織開襟衫",
    japaneseTitle: "ウールブレンド ニットカーディガン",
    category: "clothes",
    categoryName: "衣著服飾",
    price: 590,
    originalPrice: 1650,
    conditionGrade: "A",
    conditionText: "90% 良好・柔軟溫潤",
    conditionDesc: "羊毛手感軟糯不刺膚，無破損抽絲，袖口微有自然穿著彈性，已用羊毛專用毛球修剪器整理。",
    images: [
      "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80"
    ],
    tags: ["柔軟羊毛", "百搭奶茶色", "秋冬保暖", "寬鬆自然"],
    isNew: false,
    isFeatured: false,
    ownerStory: "初秋時套在洋裝外面非常舒服，顏色就像熱呼呼的烏龍奶茶一樣溫柔。因為去年冬天買了長版外套，這件短款便比較少穿到了，推薦給喜愛層次穿搭的女孩。",
    specs: {
      "材質": "70% 美利奴羊毛 + 30% 舒柔尼龍",
      "尺寸": "Free Size (胸寬 56cm / 衣長 62cm)",
      "清洗保養": "已使用天然羊毛酵素洗劑手工水洗並低溫平鋪陰乾"
    },
    carbonSavedKg: 4.8
  },
  {
    id: "meguri-008",
    title: "一澤信三郎帆布風手提肩背兩用工裝包",
    japaneseTitle: "帆布 2WAYショルダートート",
    category: "bags",
    categoryName: "包袋配飾",
    price: 1100,
    originalPrice: 2880,
    conditionGrade: "B+",
    conditionText: "88% 歲月洗練・復古韻味",
    conditionDesc: "厚磅有機帆布，角處有極輕微自然洗色沉澱，呈現老帆布獨特的歲月光澤，背帶銅環牢固堅韌。",
    images: [
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80"
    ],
    tags: ["16安重磅帆布", "工裝耐磨", "大容量", "歷久越耐用"],
    isNew: false,
    isFeatured: true,
    ownerStory: "這是我在京都買的第一個帆布包，陪我走過下雨天的市集與圖書館。帆布越用越軟，比剛買來時更有個性，是一隻有故事的包包。",
    specs: {
      "材質": "100% 重磅純棉帆布 / 植鞣牛皮手把墊片",
      "尺寸": "寬 40cm × 高 30cm × 底厚 14cm (可容納 15 吋筆電)",
      "收納": "內附雙層拉鍊暗袋與鑰匙扣環"
    },
    carbonSavedKg: 8.3
  },
  {
    id: "meguri-009",
    title: "深澤直人《Without Thought》設計原點與日常物論",
    japaneseTitle: "深澤直人 デザインの原点",
    category: "books",
    categoryName: "書籍雜誌",
    price: 360,
    originalPrice: 850,
    conditionGrade: "A+",
    conditionText: "96% 極美品",
    conditionDesc: "全書完整封套，內頁近乎全新，無任何筆跡折痕，珍藏等級書況。",
    images: [
      "https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1000&q=80"
    ],
    tags: ["工業設計", "直覺美學", "深澤直人", "設計師必讀"],
    isNew: true,
    isFeatured: false,
    ownerStory: "設計系求學期間啟發我最深的一本書。深澤直人先生對人與物品之間『無意識行為』的探討，讓人重新審視身邊的每一件日常器具。希望將這份靈感交給下一位創作者。",
    specs: {
      "作者": "深澤直人 (Naoto Fukasawa)",
      "裝幀": "精裝本・全彩高品質印刷",
      "頁數": "224 頁"
    },
    carbonSavedKg: 1.8
  },
  {
    id: "meguri-010",
    title: "野田琺瑯月兔印復古手沖細口手沖壺 (0.7L 奶油白)",
    japaneseTitle: "月兎印 スリムポット 琺瑯ケトル",
    category: "living",
    categoryName: "生活選物",
    price: 790,
    originalPrice: 1680,
    conditionGrade: "A",
    conditionText: "92% 美品",
    conditionDesc: "琺瑯釉面光滑亮麗，內部乾淨無水垢，壺底微有些許瓦斯爐火加熱接觸痕跡，水流穩定順暢。",
    images: [
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80"
    ],
    tags: ["日本製造", "百年琺瑯", "手沖咖啡", "溫潤奶油白"],
    isNew: false,
    isFeatured: true,
    ownerStory: "每天清晨手沖咖啡的靈魂夥伴。水流細柔穩定，奶白色的琺瑯放在廚房光是看著就很撫慰人心。近期換了溫控電熱壺，將它讓出給同樣喜愛慢步調沖咖啡的朋友。",
    specs: {
      "容量": "700 ml (約 2-4 人份手沖)",
      "材質": "鋼板琺瑯釉彩 (耐熱 500度)",
      "適用爐具": "瓦斯爐、黑晶爐、IH電磁爐 (小火適用)",
      "產地": "日本"
    },
    carbonSavedKg: 4.2
  },
  {
    id: "meguri-011",
    title: "Marshall 便攜式復古藍牙音響 (奶油白經典荔枝紋皮質)",
    japaneseTitle: "ポータブル ワイヤレススピーカー",
    category: "tech",
    categoryName: "3C產品",
    price: 2680,
    originalPrice: 5990,
    conditionGrade: "A",
    conditionText: "90% 良好・音質渾厚",
    conditionDesc: "外觀皮革無破損，金色旋鈕阻尼手感紮實，藍牙連線快速，電池健康度充飽可連續播放約 15 小時，附原廠編織Type-C充電線。",
    images: [
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=1000&q=80"
    ],
    tags: ["復古黃金時代", "低音澎湃", "長效續航", "居家美學"],
    isNew: false,
    isFeatured: true,
    ownerStory: "露營和野餐時不可或缺的背景音樂來源，外型優雅又好攜帶。重低音非常飽滿，音色溫暖不刺耳。因升級家用大音響系統而讓出。",
    specs: {
      "連線模式": "Bluetooth 5.0 / 3.5mm AUX 音源輸入",
      "續航時間": "約 15 小時連續播放",
      "配件": "原裝編織充電線 + 繁體說明手冊",
      "檢測": "電池循環數 42 次，喇叭單元無破音"
    },
    carbonSavedKg: 14.1
  },
  {
    id: "meguri-012",
    title: "日系昭和復古木質可折疊茶几 / 矮几",
    japaneseTitle: "昭和レトロな 折りたたみ文机",
    category: "living",
    categoryName: "生活選物",
    price: 1350,
    originalPrice: 3200,
    conditionGrade: "B+",
    conditionText: "88% 歲月風霜・結構扎實",
    conditionDesc: "厚實木料，桌面保留自然木紋與微小歲月使用淺痕，整體結構穩固毫不晃動，折疊鉸鏈順暢。",
    images: [
      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1000&q=80"
    ],
    tags: ["天然實木", "折疊收納", "日式榻榻米", "溫暖質樸"],
    isNew: false,
    isFeatured: false,
    ownerStory: "在東京老物店遇見的折疊矮桌。放上一杯茶與一本書，就能在客廳地板度過一整個下午。小戶型非常實用，不用時折疊靠牆完全不佔空間。",
    specs: {
      "尺寸": "長 75cm × 寬 45cm × 高 34cm (折疊後厚度僅 7cm)",
      "材質": "天然榆木實木板 / 傳統五金鉸鏈",
      "承重": "約 40kg"
    },
    carbonSavedKg: 9.5
  }
];

// 分類定義
const CATEGORIES = [
  { id: "all", name: "全部物件", icon: "sparkles", count: 12 },
  { id: "clothes", name: "衣著服飾", icon: "shirt", count: 2 },
  { id: "bags", name: "包袋配飾", icon: "shopping-bag", count: 2 },
  { id: "books", name: "書籍雜誌", icon: "book-open", count: 2 },
  { id: "living", name: "生活選物", icon: "coffee", count: 4 },
  { id: "tech", name: "3C產品", icon: "camera", count: 2 }
];

// 成色評級標準說明
const CONDITION_GUIDE = {
  "S": {
    label: "S級・近全新 (98%)",
    desc: "幾乎未使用過，包裝或標籤可能保留，完全無外觀磨損與功能瑕疵。"
  },
  "A+": {
    label: "A+級・極美品 (95%)",
    desc: "僅有極微少試用或短暫穿著，清潔完整，整體外觀如新。"
  },
  "A": {
    label: "A級・良好 (90%)",
    desc: "有正常生活使用輕微痕跡（如極淺壓痕或正常手感），無重大損傷，功能 100% 完好。"
  },
  "B+": {
    label: "B+級・歲月韻味 (85%)",
    desc: "有明顯時光沉澱特徵（如皮革包漿、金屬自然微褪色），充滿中古獨特質感與老件溫度。"
  }
};
