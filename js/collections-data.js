/**
 * 巡日選物 MEGURI - 完整動漫收藏（BLEACH 等）與 K-pop 收藏（SEVENTEEN / TWICE 等）結構定義
 * 保留原有 catalog.js，此模組擴充專屬收藏與主題交換資料。
 */

const MEGURI_ANIME_SERIES = [
  {
    id: "bleach",
    name: "BLEACH 死神",
    nameJp: "BLEACH",
    accent: "#4A525A",
    tagline: "護廷十三隊・斬魄刀・死神官方周邊與收藏卡",
    featured: true,
    characters: [
      "黑崎一護", "朽木露琪亞", "井上織姬", "石田雨龍",
      "阿散井戀次", "日番谷冬獅郎", "朽木白哉", "藍染惣右介", "其他角色"
    ]
  },
  { id: "conan", name: "名偵探柯南", nameJp: "名探偵コナン", accent: "#3E546B", tagline: "劇場版特典・立牌・徽章與漫畫", characters: ["江戶川柯南", "毛利蘭", "灰原哀", "怪盜基德", "安室透", "赤井秀一", "其他角色"] },
  { id: "jujutsu", name: "咒術迴戰", nameJp: "呪術廻戦", accent: "#5A5366", tagline: "領域展開・高專角色周邊與公仔", characters: ["虎杖悠仁", "伏黑惠", "釘崎野薔薇", "五條悟", "兩面宿儺", "夏油傑", "其他角色"] },
  { id: "onepiece", name: "航海王", nameJp: "ONE PIECE", accent: "#8A5E46", tagline: "草帽一行人・公仔・一番賞與卡牌", characters: ["魯夫", "索隆", "娜美", "香吉士", "喬巴", "羅", "其他角色"] },
  { id: "demonslayer", name: "鬼滅之刃", nameJp: "鬼滅の刃", accent: "#5B6E5C", tagline: "柱・隊士立牌・吊飾與畫冊", characters: ["竈門炭治郎", "竈門禰豆子", "我妻善逸", "嘴平伊之助", "富岡義勇", "胡蝶忍", "其他角色"] },
  { id: "haikyuu", name: "排球少年", nameJp: "ハイキュー!!", accent: "#9C6E48", tagline: "烏野・音駒・青葉城西周邊與漫畫", characters: ["日向翔陽", "影山飛雄", "孤爪研磨", "黑尾鐵朗", "及川徹", "赤葦京治", "其他角色"] },
  { id: "other-anime", name: "其他熱門動漫", nameJp: "その他アニメ", accent: "#7A7268", tagline: "間諜家家酒・葬送的芙莉蓮・進擊的巨人等", characters: ["安妮亞", "芙莉蓮", "艾連", "星街彗星", "其他角色"] }
];

const MEGURI_ANIME_SUBCATEGORIES = [
  { id: "official-merch", name: "官方角色周邊" },
  { id: "acrylic-stand", name: "角色立牌" },
  { id: "trading-card", name: "收藏卡" },
  { id: "manga", name: "漫畫" },
  { id: "artbook", name: "畫冊" },
  { id: "poster", name: "海報" },
  { id: "keychain", name: "吊飾" },
  { id: "figure", name: "公仔" },
  { id: "badge", name: "徽章" },
  { id: "collab", name: "官方聯名商品" }
];

const MEGURI_KPOP_GROUPS = [
  {
    id: "seventeen",
    name: "SEVENTEEN",
    nameKr: "세븐틴",
    accent: "#7A8999",
    tagline: "CARAT 應援必備・13 位成員小卡・專輯與克拉棒",
    featured: true,
    members: [
      "S.Coups", "Jeonghan", "Joshua", "Jun", "Hoshi", "Wonwoo", "Woozi",
      "The 8", "Mingyu", "DK", "Seungkwan", "Vernon", "Dino"
    ],
    albums: [
      "17 IS RIGHT HERE", "SEVENTEENTH HEAVEN", "FML", "Face the Sun", "Attacca", "Your Choice", "Sector 17"
    ]
  },
  {
    id: "twice",
    name: "TWICE",
    nameKr: "트와이스",
    accent: "#AE7A7A",
    tagline: "ONCE 收藏專區・9 位成員小卡・CandyBong 與專輯",
    featured: true,
    members: [
      "Nayeon", "Jeongyeon", "Momo", "Sana", "Jihyo", "Mina", "Dahyun", "Chaeyoung", "Tzuyu"
    ],
    albums: [
      "With YOU-th", "READY TO BE", "BETWEEN 1&2", "Formula of Love", "Taste of Love", "Eyes wide open"
    ]
  },
  {
    id: "other-kpop",
    name: "其他 K-pop 團體",
    nameKr: "기타 K-POP",
    accent: "#7D7885",
    tagline: "NewJeans・aespa・Stray Kids・LE SSERAFIM・IVE・BTS・TXT",
    featured: false,
    members: [
      "Minji (NewJeans)", "Hanni (NewJeans)", "Karina (aespa)", "Winter (aespa)",
      "Felix (Stray Kids)", "Hyunjin (Stray Kids)", "Wonyoung (IVE)", "Sakura (LE SSERAFIM)", "Jungkook (BTS)"
    ],
    albums: [
      "Get Up", "Armageddon", "ATE", "CRAZY", "IVE SWITCH", "GOLDEN"
    ]
  }
];

const MEGURI_KPOP_SUBCATEGORIES = [
  { id: "album", name: "官方專輯" },
  { id: "photocard", name: "小卡（Photocard）" },
  { id: "official-merch", name: "官方周邊" },
  { id: "plush", name: "娃娃" },
  { id: "lightstick", name: "應援棒" },
  { id: "concert-merch", name: "演唱會周邊" },
  { id: "badge", name: "官方徽章" },
  { id: "poster", name: "官方海報" },
  { id: "benefit", name: "官方特典" },
  { id: "dvd", name: "DVD及收藏品" }
];

const MEGURI_KPOP_VERSIONS = [
  "Regular A版", "Regular B版", "Weverse版", "CARAT版", "Digipack版", "Limited限定版", "KIT智能專"
];

const MEGURI_PHOTOCARD_TYPES = [
  "專輯專卡", "通路特典卡", "簽售特典卡", "演唱會滿額卡", "Lucky Draw 幸運卡", "會員禮小卡"
];

const MEGURI_BENEFIT_TYPES = [
  "Weverse Shop 特典", "Ktown4u 特典", "Apple Music 特典", "JYP Shop 特典", "塔店特典", "Soundwave 特典", "無特典"
];

const MEGURI_SWAP_THEMES = [
  {
    id: "theme-kpop-pc",
    weekLabel: "本週主題 01",
    title: "K-pop 小卡 1v1 交換週",
    desc: "SEVENTEEN / TWICE 專卡、特典卡互換，支援直接交換與補差價",
    filterKey: "photocard",
    accent: "#AE7A7A"
  },
  {
    id: "theme-design-tools",
    weekLabel: "本週主題 02",
    title: "設計系畫具與工具流轉",
    desc: "麥克筆、切割墊、比例尺、模型材料與設計書籍交換",
    filterKey: "art-design",
    accent: "#B85D43"
  },
  {
    id: "theme-bleach",
    weekLabel: "本週主題 03",
    title: "BLEACH 死神與動漫收藏市集",
    desc: "立牌、徽章、吊飾與收藏卡交換，讓喜愛的角色找到同好",
    filterKey: "anime",
    accent: "#4A525A"
  },
  {
    id: "theme-wardrobe",
    weekLabel: "本週主題 04",
    title: "日系古著與帆布包交換",
    desc: "整理換季衣櫃，米白亞麻、針織外套與托特包以物易物",
    filterKey: "fashion",
    accent: "#826B54"
  }
];
