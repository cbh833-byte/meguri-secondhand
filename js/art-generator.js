/**
 * 巡日選物 MEGURI - 誠實展示圖片引擎 v2
 * 原則：
 * 1. 已驗證 HTTP 200 的真實攝影照片僅綁定單一相符商品，並標示「展示參考照（非賣家實拍）」。
 * 2. 其餘商品與受版權保護之動漫/K-pop 商品使用乾淨的日系規格展示卡（無假 AI 繪製人臉或假專輯），
 *    清楚標示「展示示意圖｜待賣家補拍」及商品/團體/成員/版本/成色/官方與否資訊。
 */

(function () {
  const PALETTES = [
    { bg: "#F4EFE6", card: "#EAE1D2", ink: "#3E362E", accent: "#826B54", line: "#D8CBB8" },
    { bg: "#F2F5F0", card: "#E4EAE0", ink: "#354036", accent: "#5E7A63", line: "#CBD5C4" },
    { bg: "#F6EFEA", card: "#EBE0D7", ink: "#43342D", accent: "#B85D43", line: "#DAC4B5" },
    { bg: "#F2F2EF", card: "#E4E4DF", ink: "#363735", accent: "#6B7069", line: "#CECEC7" },
    { bg: "#EFF2F5", card: "#E0E6EC", ink: "#2F3942", accent: "#4E6478", line: "#C6D1DB" },
    { bg: "#F5F0F1", card: "#EAE0E2", ink: "#443639", accent: "#9E6E74", line: "#DAC8CC" },
    { bg: "#F5F2E9", card: "#E9E3D3", ink: "#453D30", accent: "#9C7B52", line: "#D6CBB3" }
  ];

  function hash(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function buildSpecPlate(p, angle) {
    const seed = hash(`${p.id}-v2-${angle}`);
    const pal = p.collectionType === "anime"
      ? { bg: "#F1F1F0", card: "#E5E4E1", ink: "#2D3136", accent: "#4A525A", line: "#C9C8C3" }
      : p.collectionType === "kpop"
        ? (p.franchise === "seventeen"
          ? { bg: "#F0F3F6", card: "#E2E8EE", ink: "#323C46", accent: "#6B7E91", line: "#C8D3DC" }
          : { bg: "#F7F0F0", card: "#EEE1E1", ink: "#473535", accent: "#AE7A7A", line: "#DEC8C8" })
        : PALETTES[seed % PALETTES.length];

    const angleLabel = angle === 0 ? "FRONT VIEW · 展示示意" : angle === 1 ? "DETAIL & SPEC · 規格明細" : "CONDITION NOTE · 成色確認";
    const officialTag = p.collectionType
      ? (p.isOfficial === false ? "非官方同人創作" : "官方商品資訊")
      : (p.condition || "保存良好");
    const officialColor = p.isOfficial === false ? "#9E6E46" : "#B85D43";

    const brandLine = esc((p.brand || p.franchiseName || p.categoryName || "MEGURI").slice(0, 22));
    const title1 = esc((p.title || "").slice(0, 16));
    const title2 = esc((p.title || "").slice(16, 32));
    const detailLine = p.photocardMeta
      ? `${esc(p.photocardMeta.groupName)} · ${esc(p.photocardMeta.memberName)} · ${esc(p.photocardMeta.version)}`
      : p.characterOrMember
        ? `${esc(p.franchiseName || "")} · ${esc(p.characterOrMember)}`
        : `${esc(p.brand || "")} ${esc(p.model || "")}`;

    const midContent = angle === 0
      ? `
        <rect x="44" y="64" width="432" height="196" rx="10" fill="#FFFDF9" stroke="${pal.line}" stroke-width="1.4"/>
        <rect x="64" y="84" width="128" height="156" rx="8" fill="${pal.card}" stroke="${pal.line}" stroke-width="1.2"/>
        <circle cx="128" cy="146" r="34" fill="none" stroke="${pal.accent}" stroke-width="2" stroke-dasharray="${p.collectionType ? "4 3" : "none"}"/>
        <text x="128" y="151" text-anchor="middle" font-family="Noto Serif TC, serif" font-size="14" font-weight="600" fill="${pal.ink}">${esc((p.collectionType === "kpop" ? (p.memberName || p.franchise || "KPOP") : p.collectionType === "anime" ? (p.characterOrMember || "ANIME") : (p.brand || "ITEM")).slice(0, 8))}</text>
        <text x="128" y="218" text-anchor="middle" font-family="sans-serif" font-size="9.5" letter-spacing="1.2" fill="${pal.accent}">NO. ${esc(p.id.toUpperCase())}</text>
        <text x="212" y="106" font-family="sans-serif" font-size="10.5" letter-spacing="1.4" fill="${pal.accent}">${brandLine}</text>
        <text x="212" y="132" font-family="Noto Serif TC, serif" font-size="15" font-weight="600" fill="${pal.ink}">${title1}</text>
        <text x="212" y="153" font-family="Noto Serif TC, serif" font-size="14" fill="${pal.ink}">${title2}</text>
        <line x1="212" y1="169" x2="454" y2="169" stroke="${pal.line}" stroke-width="1"/>
        <text x="212" y="191" font-family="Noto Sans TC, sans-serif" font-size="11.5" fill="${pal.accent}">${detailLine.slice(0, 28)}</text>
        <text x="212" y="216" font-family="Noto Serif TC, serif" font-size="16" font-weight="600" fill="${pal.ink}">NT$ ${Number(p.price || 0).toLocaleString()}</text>
        <text x="330" y="215" font-family="sans-serif" font-size="11" fill="#8E857C" text-decoration="line-through">原價 $${Number(p.originalPrice || 0).toLocaleString()}</text>
      `
      : angle === 1
        ? `
          <rect x="44" y="64" width="432" height="196" rx="10" fill="#FFFDF9" stroke="${pal.line}" stroke-width="1.4"/>
          <text x="68" y="96" font-family="Noto Serif TC, serif" font-size="13.5" font-weight="600" fill="${pal.ink}">商品規格明細 / Specification</text>
          <line x1="68" y1="108" x2="452" y2="108" stroke="${pal.line}"/>
          <text x="68" y="134" font-family="Noto Sans TC, sans-serif" font-size="12" fill="${pal.accent}">品牌 / 團體：</text><text x="168" y="134" font-family="Noto Sans TC, sans-serif" font-size="12" fill="${pal.ink}">${brandLine}</text>
          <text x="68" y="159" font-family="Noto Sans TC, sans-serif" font-size="12" fill="${pal.accent}">型號 / 版本：</text><text x="168" y="159" font-family="Noto Sans TC, sans-serif" font-size="12" fill="${pal.ink}">${esc((p.model || p.photocardMeta?.version || "-").slice(0, 26))}</text>
          <text x="68" y="184" font-family="Noto Sans TC, sans-serif" font-size="12" fill="${pal.accent}">尺寸 / 材質：</text><text x="168" y="184" font-family="Noto Sans TC, sans-serif" font-size="12" fill="${pal.ink}">${esc((p.size || "-").slice(0, 14))} ・ ${esc((p.material || "-").slice(0, 12))}</text>
          <text x="68" y="209" font-family="Noto Sans TC, sans-serif" font-size="12" fill="${pal.accent}">顏色 / 年份：</text><text x="168" y="209" font-family="Noto Sans TC, sans-serif" font-size="12" fill="${pal.ink}">${esc(p.color || "-")} ・ ${esc(p.purchaseYear || "-")} 年購入</text>
          <text x="68" y="234" font-family="Noto Sans TC, sans-serif" font-size="12" fill="${pal.accent}">運費 / 交易：</text><text x="168" y="234" font-family="Noto Sans TC, sans-serif" font-size="12" fill="${pal.ink}">${esc((p.shippingInfo || "超商 $60 / 校園面交 $0").slice(0, 28))}</text>
        `
        : `
          <rect x="44" y="64" width="432" height="196" rx="10" fill="#FFFDF9" stroke="${pal.line}" stroke-width="1.4"/>
          <text x="68" y="96" font-family="Noto Serif TC, serif" font-size="13.5" font-weight="600" fill="${pal.ink}">成色與來源誠實揭露 / Condition</text>
          <line x1="68" y1="108" x2="452" y2="108" stroke="${pal.line}"/>
          <text x="68" y="138" font-family="Noto Sans TC, sans-serif" font-size="12.5" font-weight="600" fill="${officialColor}">● ${esc(p.condition || "保存良好")} ・ 使用約 ${esc(p.usageDuration || "半年內")}</text>
          <text x="68" y="168" font-family="Noto Sans TC, sans-serif" font-size="11.5" fill="${pal.ink}">瑕疵說明：${esc((p.flawDesc || p.conditionNote || "無明顯瑕疵").slice(0, 32))}</text>
          <text x="68" y="196" font-family="Noto Sans TC, sans-serif" font-size="11.5" fill="${pal.accent}">所在地：${esc(p.location || "台北市")}（${esc(p.school || "")}）</text>
          <text x="68" y="226" font-family="Noto Sans TC, sans-serif" font-size="11" fill="#8E857C">※ 圖片為商品規格展示卡，非賣家實拍；購買前可私訊索取實拍細圖。</text>
        `;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 320" width="520" height="320">
      <rect width="520" height="320" fill="${pal.bg}"/>
      <rect x="12" y="12" width="496" height="296" rx="12" fill="none" stroke="${pal.line}" stroke-width="1" stroke-dasharray="3 3"/>
      <text x="44" y="42" font-family="sans-serif" font-size="10.5" letter-spacing="1.6" fill="${pal.accent}">MEGURI · ${angleLabel}</text>
      <g transform="translate(390,22)">
        <rect width="86" height="24" rx="4" fill="none" stroke="${officialColor}" stroke-width="1.3"/>
        <text x="43" y="16" text-anchor="middle" font-family="Noto Serif TC, serif" font-size="10" fill="${officialColor}">${esc(officialTag.slice(0, 7))}</text>
      </g>
      ${midContent}
      <text x="44" y="286" font-family="Noto Sans TC, sans-serif" font-size="10.5" fill="#8E857C">展示示意圖｜非賣家實拍・非 AI 假人臉/假專輯</text>
      <text x="476" y="286" text-anchor="end" font-family="sans-serif" font-size="10" fill="${pal.accent}">0${angle + 1} / 03</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  window.getMeguriProductImages = function (product) {
    if (Array.isArray(product.uploadedImages) && product.uploadedImages.length > 0) {
      return product.uploadedImages;
    }
    const imgs = [];
    // 若此商品具有專屬不重複的已驗證真實參考照，置於首圖並標註 photoProvenance
    if (product.realPhotoUrl) {
      imgs.push(product.realPhotoUrl);
    }
    while (imgs.length < 3) {
      imgs.push(buildSpecPlate(product, imgs.length));
    }
    return imgs;
  };

  window.generateMeguriImage = function (product, angleIndex = 0) {
    if (angleIndex === 0 && product.realPhotoUrl) return product.realPhotoUrl;
    return buildSpecPlate(product, angleIndex);
  };
})();
