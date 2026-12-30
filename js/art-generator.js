/**
 * 巡日選物 MEGURI - 日系極簡商品插畫與多角度視覺生成引擎
 * 保證全站每件商品 2-3 張圖片皆 100% 獨立、無重複、無破圖，並維持統一的日系和風美學。
 */

(function () {
  // 低飽和和風底色組 (奶油白、淺米色、淺卡其、淡灰色、淡綠色)
  const PALETTES = [
    { bg: "#F4EFE6", card: "#EFE7D9", ink: "#4A4036", accent: "#826B54", soft: "#DDD0BE", tag: "#5E7A63" },
    { bg: "#F2F4EF", card: "#E5EAE0", ink: "#3A443B", accent: "#5E7A63", soft: "#CED7C7", tag: "#826B54" },
    { bg: "#F6EFEA", card: "#EDE1D8", ink: "#4B3B33", accent: "#B85D43", soft: "#DEC9BB", tag: "#5E7A63" },
    { bg: "#F1F1EE", card: "#E5E4DF", ink: "#3B3C3A", accent: "#6B7069", soft: "#D2D1CA", tag: "#826B54" },
    { bg: "#EFF2F4", card: "#E1E7EC", ink: "#333E47", accent: "#4E6478", soft: "#C8D3DC", tag: "#826B54" },
    { bg: "#F5F1E8", card: "#EAE2D3", ink: "#4C4233", accent: "#9C7B52", soft: "#D8CBB4", tag: "#5E7A63" },
    { bg: "#F5EFEF", card: "#ECE1E1", ink: "#4A3939", accent: "#9E6E6C", soft: "#DECACA", tag: "#5E7A63" },
    { bg: "#F2F2ED", card: "#E6E5DC", ink: "#404037", accent: "#7C795E", soft: "#D2D0BF", tag: "#826B54" }
  ];

  // 簡易雜湊函數，確保每個 (productId, angleIndex) 都得到獨特細節
  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function escXml(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // 繪製特定子分類/物件的日系線性插畫
  function renderMotif(motif, p, seed, angle) {
    const rot = angle === 1 ? -6 + (seed % 12) : angle === 2 ? 4 - (seed % 8) : 0;
    const scale = angle === 2 ? 1.18 : 1;
    const ox = angle === 1 ? 18 : 0;
    const stroke = p.ink;
    const fill = p.accent;
    const soft = p.soft;

    let shape = "";
    switch (motif) {
      case "marker":
        shape = `
          <rect x="-56" y="-44" width="112" height="88" rx="8" fill="#FFFDF9" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="-42" y="-34" width="11" height="68" rx="3" fill="${fill}"/>
          <rect x="-25" y="-34" width="11" height="68" rx="3" fill="${p.tag}"/>
          <rect x="-8" y="-34" width="11" height="68" rx="3" fill="#C9A27A"/>
          <rect x="9" y="-34" width="11" height="68" rx="3" fill="#9E6E6C"/>
          <rect x="26" y="-34" width="11" height="68" rx="3" fill="#6F8699"/>
          <line x1="-42" y1="-12" x2="37" y2="-12" stroke="#FFFDF9" stroke-width="2.5"/>`;
        break;
      case "sketchbook":
      case "notebook":
      case "book":
      case "dictionary":
        shape = `
          <rect x="-48" y="-58" width="96" height="116" rx="5" fill="#FFFDF9" stroke="${stroke}" stroke-width="2.4"/>
          <rect x="-48" y="-58" width="16" height="116" rx="2" fill="${fill}" opacity="0.88"/>
          <line x1="-18" y1="-28" x2="32" y2="-28" stroke="${stroke}" stroke-width="2"/>
          <line x1="-18" y1="-14" x2="26" y2="-14" stroke="${soft}" stroke-width="2"/>
          <line x1="-18" y1="2" x2="30" y2="2" stroke="${soft}" stroke-width="2"/>
          <circle cx="8" cy="30" r="14" fill="none" stroke="${fill}" stroke-width="2"/>
          <circle cx="8" cy="30" r="5" fill="${p.tag}"/>`;
        break;
      case "cutting-mat":
      case "ruler":
        shape = `
          <rect x="-74" y="-48" width="148" height="96" rx="6" fill="#708A74" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M-62 -36 H62 M-62 -18 H62 M-62 0 H62 M-62 18 H62 M-62 36 H62 M-54 -40 V40 M-27 -40 V40 M0 -40 V40 M27 -40 V40 M54 -40 V40" stroke="#F4EFE6" stroke-width="0.9" opacity="0.6"/>
          <rect x="-48" y="-12" width="102" height="16" rx="2" fill="#FFFDF9" stroke="${stroke}" stroke-width="1.6" transform="rotate(-14)"/>
          <line x1="-42" y1="-6" x2="46" y2="-6" stroke="${stroke}" stroke-width="1" stroke-dasharray="3 3" transform="rotate(-14)"/>`;
        break;
      case "watercolor":
      case "acrylic":
        shape = `
          <rect x="-66" y="-40" width="132" height="80" rx="8" fill="#FFFDF9" stroke="${stroke}" stroke-width="2.2"/>
          <circle cx="-38" cy="-14" r="12" fill="#B85D43"/>
          <circle cx="-12" cy="-14" r="12" fill="#D4A36A"/>
          <circle cx="14" cy="-14" r="12" fill="#5E7A63"/>
          <circle cx="40" cy="-14" r="12" fill="#5E748A"/>
          <circle cx="-26" cy="18" r="11" fill="#8C6B54"/>
          <circle cx="0" cy="18" r="11" fill="#C48F84"/>
          <circle cx="26" cy="18" r="11" fill="#8AA294"/>`;
        break;
      case "brush":
      case "pen":
        shape = `
          <g transform="rotate(-28)">
            <rect x="-5" y="-56" width="10" height="82" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
            <rect x="-6" y="20" width="12" height="14" fill="#CFC5B4" stroke="${stroke}" stroke-width="1.6"/>
            <path d="M-6 34 Q0 58 6 34 Z" fill="${stroke}"/>
          </g>
          <g transform="translate(26,6) rotate(-18)">
            <rect x="-4" y="-48" width="8" height="72" rx="3" fill="${p.tag}" stroke="${stroke}" stroke-width="1.8"/>
            <path d="M-4 24 L0 42 L4 24 Z" fill="#FFFDF9" stroke="${stroke}" stroke-width="1.5"/>
          </g>`;
        break;
      case "tablet":
      case "drawing-tablet":
      case "laptop":
        shape = `
          <rect x="-68" y="-44" width="136" height="88" rx="8" fill="#3B3632" stroke="${stroke}" stroke-width="2"/>
          <rect x="-56" y="-34" width="102" height="68" rx="4" fill="#FFFDF9"/>
          <circle cx="56" cy="-18" r="3" fill="#B5ACA3"/>
          <circle cx="56" cy="0" r="6" fill="none" stroke="#B5ACA3" stroke-width="1.6"/>
          <circle cx="56" cy="18" r="3" fill="#B5ACA3"/>
          <path d="M-42 18 Q-10 -22 30 10" fill="none" stroke="${fill}" stroke-width="3" stroke-linecap="round"/>
          <line x1="20" y1="36" x2="72" y2="-16" stroke="${p.tag}" stroke-width="5" stroke-linecap="round"/>`;
        break;
      case "calculator":
        shape = `
          <rect x="-44" y="-60" width="88" height="120" rx="10" fill="#EAE4DA" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="-32" y="-46" width="64" height="24" rx="4" fill="#CAD2C5" stroke="${stroke}" stroke-width="1.6"/>
          <g fill="${fill}" opacity="0.85">
            <rect x="-32" y="-10" width="14" height="11" rx="2"/><rect x="-12" y="-10" width="14" height="11" rx="2"/><rect x="8" y="-10" width="24" height="11" rx="2"/>
            <rect x="-32" y="8" width="14" height="11" rx="2"/><rect x="-12" y="8" width="14" height="11" rx="2"/><rect x="8" y="8" width="14" height="11" rx="2"/>
            <rect x="-32" y="26" width="14" height="11" rx="2"/><rect x="-12" y="26" width="14" height="11" rx="2"/><rect x="8" y="26" width="24" height="11" rx="2" fill="${p.tag}"/>
          </g>`;
        break;
      case "circuit":
      case "dev-board":
        shape = `
          <rect x="-64" y="-42" width="128" height="84" rx="6" fill="#466B5E" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="-36" y="-22" width="32" height="32" rx="3" fill="#2F3532"/>
          <rect x="16" y="-28" width="28" height="14" rx="2" fill="#D9D2C5" stroke="${stroke}" stroke-width="1.2"/>
          <circle cx="24" cy="18" r="8" fill="#C9A27A" stroke="${stroke}" stroke-width="1.5"/>
          <circle cx="-48" cy="24" r="5" fill="#E8D8B0"/>
          <path d="M-4 -6 H16 M-4 6 H24 V10 M-36 -6 H-50 V19" stroke="#E8D8B0" stroke-width="2" fill="none"/>
          <rect x="-68" y="-10" width="10" height="20" rx="2" fill="#C9C5BD"/>`;
        break;
      case "lab":
        shape = `
          <path d="M-16 -52 H16 M-10 -52 V-18 L-44 42 Q-46 50 -36 50 H36 Q46 50 44 42 L10 -18 V-52" fill="#FFFDF9" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M-28 18 L-39 40 Q-41 44 -34 44 H34 Q41 44 39 40 L28 18 Z" fill="${p.tag}" opacity="0.6"/>
          <circle cx="-8" cy="30" r="4" fill="#FFFDF9" opacity="0.8"/>
          <circle cx="12" cy="24" r="3" fill="#FFFDF9" opacity="0.8"/>`;
        break;
      case "model":
        shape = `
          <polygon points="0,-54 58,-22 0,10 -58,-22" fill="#FFFDF9" stroke="${stroke}" stroke-width="2"/>
          <polygon points="-58,-22 0,10 0,52 -58,20" fill="${soft}" stroke="${stroke}" stroke-width="2"/>
          <polygon points="58,-22 0,10 0,52 58,20" fill="${fill}" opacity="0.55" stroke="${stroke}" stroke-width="2"/>
          <rect x="-32" y="-30" width="24" height="20" fill="${p.tag}" opacity="0.5" transform="skewY(28)"/>`;
        break;
      case "shirt":
      case "coat":
        shape = `
          <path d="M-28 -52 L-58 -30 L-44 2 L-30 -6 V54 H30 V-6 L44 2 L58 -30 L28 -52 Q0 -34 -28 -52 Z" fill="${fill}" opacity="0.86" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
          <line x1="0" y1="-34" x2="0" y2="54" stroke="#FFFDF9" stroke-width="2" stroke-dasharray="6 6"/>
          <circle cx="0" cy="-14" r="2.5" fill="#FFFDF9"/><circle cx="0" cy="8" r="2.5" fill="#FFFDF9"/><circle cx="0" cy="30" r="2.5" fill="#FFFDF9"/>`;
        break;
      case "pants":
      case "skirt":
        shape = motif === "skirt"
          ? `<path d="M-28 -48 H28 L52 48 Q0 58 -52 48 Z" fill="${fill}" opacity="0.84" stroke="${stroke}" stroke-width="2.4"/><line x1="-26" y1="-36" x2="26" y2="-36" stroke="#FFFDF9" stroke-width="2"/>`
          : `<path d="M-32 -50 H32 L40 50 H10 L0 -8 L-10 50 H-40 Z" fill="${fill}" opacity="0.84" stroke="${stroke}" stroke-width="2.4"/><line x1="-30" y1="-36" x2="30" y2="-36" stroke="#FFFDF9" stroke-width="2"/>`;
        break;
      case "shoes":
        shape = `
          <path d="M-56 20 Q-48 -28 -20 -30 L-4 -6 Q28 0 58 14 Q62 28 52 34 H-52 Q-62 32 -56 20 Z" fill="#FFFDF9" stroke="${stroke}" stroke-width="2.4"/>
          <path d="M-54 22 H58" stroke="${fill}" stroke-width="6"/>
          <line x1="-18" y1="-12" x2="-4" y2="-18" stroke="${stroke}" stroke-width="2"/>
          <line x1="-10" y1="-2" x2="4" y2="-8" stroke="${stroke}" stroke-width="2"/>`;
        break;
      case "bag":
      case "backpack":
        shape = `
          <path d="M-22 -24 V-44 Q0 -62 22 -44 V-24" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>
          <rect x="-46" y="-26" width="92" height="78" rx="14" fill="${fill}" opacity="0.86" stroke="${stroke}" stroke-width="2.4"/>
          <rect x="-26" y="10" width="52" height="28" rx="6" fill="#FFFDF9" opacity="0.7" stroke="${stroke}" stroke-width="1.8"/>
          <circle cx="0" cy="-2" r="4" fill="#FFFDF9"/>`;
        break;
      case "hat":
        shape = `
          <ellipse cx="0" cy="22" rx="68" ry="18" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M-38 20 Q-36 -38 0 -40 Q36 -38 38 20 Z" fill="${soft}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M-37 10 Q0 22 37 10" fill="none" stroke="${p.tag}" stroke-width="6"/>`;
        break;
      case "jewelry":
        shape = `
          <circle cx="0" cy="-12" r="34" fill="none" stroke="${fill}" stroke-width="3"/>
          <circle cx="0" cy="24" r="14" fill="#FFFDF9" stroke="${stroke}" stroke-width="2"/>
          <circle cx="0" cy="24" r="7" fill="${p.tag}"/>`;
        break;
      case "kettle":
      case "kitchen":
        shape = `
          <path d="M-30 40 L-22 -28 H22 L30 40 Z" fill="#FFFDF9" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M26 10 Q56 -2 54 -28" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>
          <path d="M-24 -16 Q-52 -16 -52 12 Q-52 30 -28 30" fill="none" stroke="${stroke}" stroke-width="4"/>
          <ellipse cx="0" cy="-28" rx="22" ry="6" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <circle cx="0" cy="-38" r="6" fill="${stroke}"/>`;
        break;
      case "lamp":
        shape = `
          <path d="M-38 -12 L-22 -52 H22 L38 -12 Z" fill="#FFFDF9" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="-5" y="-12" width="10" height="52" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
          <ellipse cx="0" cy="42" rx="28" ry="8" fill="${soft}" stroke="${stroke}" stroke-width="2"/>
          <path d="M-26 -4 L-44 12 M26 -4 L44 12" stroke="#D9B26F" stroke-width="2" stroke-linecap="round" opacity="0.8"/>`;
        break;
      case "storage":
        shape = `
          <rect x="-54" y="-32" width="108" height="72" rx="8" fill="${soft}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="-58" y="-42" width="116" height="16" rx="4" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <rect x="-18" y="-6" width="36" height="10" rx="5" fill="#FFFDF9" stroke="${stroke}" stroke-width="1.8"/>`;
        break;
      case "appliance":
        shape = `
          <rect x="-42" y="-42" width="84" height="86" rx="18" fill="#FFFDF9" stroke="${stroke}" stroke-width="2.4"/>
          <rect x="-32" y="-26" width="64" height="22" rx="6" fill="${soft}" stroke="${stroke}" stroke-width="1.6"/>
          <circle cx="0" cy="18" r="14" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
          <circle cx="0" cy="18" r="4" fill="#FFFDF9"/>`;
        break;
      case "phone":
        shape = `
          <rect x="-34" y="-58" width="68" height="116" rx="12" fill="#32302E" stroke="${stroke}" stroke-width="2"/>
          <rect x="-28" y="-50" width="56" height="100" rx="8" fill="#FFFDF9"/>
          <rect x="-10" y="-44" width="20" height="4" rx="2" fill="#32302E"/>
          <circle cx="0" cy="4" r="18" fill="${soft}"/>
          <circle cx="0" cy="4" r="8" fill="${fill}"/>`;
        break;
      case "headphones":
        shape = `
          <path d="M-42 6 V-10 Q-42 -50 0 -50 Q42 -50 42 -10 V6" fill="none" stroke="${stroke}" stroke-width="6" stroke-linecap="round"/>
          <rect x="-54" y="0" width="22" height="44" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="32" y="0" width="22" height="44" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="2.2"/>`;
        break;
      case "keyboard":
        shape = `
          <rect x="-68" y="-26" width="136" height="52" rx="8" fill="#EAE4DA" stroke="${stroke}" stroke-width="2.2"/>
          <g fill="#FFFDF9" stroke="${stroke}" stroke-width="1.1">
            <rect x="-58" y="-16" width="14" height="12" rx="2"/><rect x="-40" y="-16" width="14" height="12" rx="2"/><rect x="-22" y="-16" width="14" height="12" rx="2"/><rect x="-4" y="-16" width="14" height="12" rx="2"/><rect x="14" y="-16" width="14" height="12" rx="2"/><rect x="32" y="-16" width="26" height="12" rx="2" fill="${fill}"/>
            <rect x="-58" y="4" width="20" height="12" rx="2"/><rect x="-34" y="4" width="54" height="12" rx="2"/><rect x="24" y="4" width="16" height="12" rx="2" fill="${p.tag}"/><rect x="44" y="4" width="14" height="12" rx="2"/>
          </g>`;
        break;
      case "mouse":
        shape = `
          <rect x="-28" y="-48" width="56" height="96" rx="28" fill="#FFFDF9" stroke="${stroke}" stroke-width="2.4"/>
          <line x1="-28" y1="-8" x2="28" y2="-8" stroke="${stroke}" stroke-width="1.8"/>
          <line x1="0" y1="-48" x2="0" y2="-8" stroke="${stroke}" stroke-width="1.8"/>
          <rect x="-4" y="-32" width="8" height="16" rx="4" fill="${fill}"/>`;
        break;
      case "camera":
        shape = `
          <rect x="-58" y="-32" width="116" height="72" rx="10" fill="#46403B" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="-58" y="-32" width="116" height="22" rx="6" fill="#E6DFD3" stroke="${stroke}" stroke-width="2"/>
          <rect x="-22" y="-46" width="44" height="16" rx="4" fill="#E6DFD3" stroke="${stroke}" stroke-width="2"/>
          <circle cx="4" cy="8" r="24" fill="#2A2827" stroke="#D9D2C5" stroke-width="4"/>
          <circle cx="4" cy="8" r="11" fill="#5E748A" opacity="0.7"/>
          <circle cx="-38" cy="-12" r="5" fill="#B85D43"/>`;
        break;
      case "album":
      case "vinyl":
        shape = `
          <circle cx="18" cy="0" r="46" fill="#2F2C29"/>
          <circle cx="18" cy="0" r="16" fill="${fill}"/>
          <circle cx="18" cy="0" r="4" fill="#FFFDF9"/>
          <rect x="-62" y="-46" width="84" height="92" rx="4" fill="#FFFDF9" stroke="${stroke}" stroke-width="2.2"/>
          <circle cx="-20" cy="-6" r="22" fill="${p.tag}" opacity="0.65"/>`;
        break;
      case "photocard":
        shape = `
          <rect x="-38" y="-54" width="76" height="108" rx="8" fill="#FFFDF9" stroke="${stroke}" stroke-width="2.2" transform="rotate(-5)"/>
          <rect x="-28" y="-44" width="56" height="66" rx="4" fill="${soft}" transform="rotate(-5)"/>
          <circle cx="0" cy="-20" r="12" fill="${fill}" transform="rotate(-5)"/>
          <path d="M-20 14 Q0 -4 20 14 Z" fill="${p.tag}" transform="rotate(-5)"/>`;
        break;
      case "plush":
      case "figure":
        shape = `
          <circle cx="-24" cy="-34" r="14" fill="${soft}" stroke="${stroke}" stroke-width="2"/>
          <circle cx="24" cy="-34" r="14" fill="${soft}" stroke="${stroke}" stroke-width="2"/>
          <circle cx="0" cy="-16" r="30" fill="#FFFDF9" stroke="${stroke}" stroke-width="2.2"/>
          <ellipse cx="0" cy="30" rx="28" ry="26" fill="${soft}" stroke="${stroke}" stroke-width="2.2"/>
          <circle cx="-10" cy="-18" r="3" fill="${stroke}"/><circle cx="10" cy="-18" r="3" fill="${stroke}"/>
          <ellipse cx="0" cy="-8" rx="8" ry="5" fill="${fill}"/>`;
        break;
      case "game":
        shape = `
          <rect x="-64" y="-28" width="128" height="56" rx="18" fill="${soft}" stroke="${stroke}" stroke-width="2.2"/>
          <rect x="-36" y="-20" width="72" height="40" rx="4" fill="#3B3A39"/>
          <rect x="-64" y="-28" width="22" height="56" rx="12" fill="${p.tag}" stroke="${stroke}" stroke-width="2"/>
          <rect x="42" y="-28" width="22" height="56" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
          <circle cx="-53" cy="-8" r="4" fill="#FFFDF9"/><circle cx="53" cy="8" r="4" fill="#FFFDF9"/>`;
        break;
      case "yoga":
        shape = `
          <rect x="-62" y="-20" width="124" height="40" rx="20" fill="${p.tag}" stroke="${stroke}" stroke-width="2.2"/>
          <ellipse cx="-42" cy="0" rx="14" ry="20" fill="#D8E0D4" stroke="${stroke}" stroke-width="2"/>
          <ellipse cx="-42" cy="0" rx="7" ry="11" fill="none" stroke="${stroke}" stroke-width="1.5"/>
          <line x1="16" y1="-20" x2="16" y2="20" stroke="#FFFDF9" stroke-width="5"/>`;
        break;
      case "fitness":
        shape = `
          <rect x="-46" y="-6" width="92" height="12" rx="4" fill="#CFC8BC" stroke="${stroke}" stroke-width="2"/>
          <rect x="-62" y="-28" width="20" height="56" rx="6" fill="${stroke}"/>
          <rect x="42" y="-28" width="20" height="56" rx="6" fill="${stroke}"/>
          <rect x="-40" y="-20" width="10" height="40" rx="3" fill="${fill}"/>
          <rect x="30" y="-20" width="10" height="40" rx="3" fill="${fill}"/>`;
        break;
      case "ball":
        shape = `
          <circle cx="0" cy="0" r="46" fill="${fill}" opacity="0.88" stroke="${stroke}" stroke-width="2.4"/>
          <path d="M-46 0 H46 M0 -46 V46 M-32 -32 Q0 0 -32 32 M32 -32 Q0 0 32 32" fill="none" stroke="#FFFDF9" stroke-width="2.2"/>`;
        break;
      case "outdoor":
        shape = `
          <polygon points="0,-46 -62,40 62,40" fill="${p.tag}" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round"/>
          <polygon points="0,-24 -22,40 22,40" fill="#FFFDF9" opacity="0.85" stroke="${stroke}" stroke-width="2"/>
          <line x1="-70" y1="40" x2="70" y2="40" stroke="${stroke}" stroke-width="2.4"/>`;
        break;
      case "mirror":
        shape = `
          <ellipse cx="0" cy="-12" rx="38" ry="48" fill="#E8EEF0" stroke="${fill}" stroke-width="8"/>
          <ellipse cx="0" cy="-12" rx="34" ry="44" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <line x1="-22" y1="-34" x2="10" y2="2" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
          <rect x="-24" y="38" width="48" height="10" rx="5" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`;
        break;
      case "beauty":
      case "pouch":
        shape = `
          <rect x="-54" y="-22" width="108" height="62" rx="16" fill="${soft}" stroke="${stroke}" stroke-width="2.2"/>
          <line x1="-46" y1="-8" x2="46" y2="-8" stroke="${stroke}" stroke-width="2" stroke-dasharray="5 3"/>
          <rect x="-28" y="-50" width="16" height="32" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>
          <rect x="8" y="-44" width="18" height="24" rx="4" fill="#FFFDF9" stroke="${stroke}" stroke-width="1.8"/>`;
        break;
      default:
        shape = `
          <rect x="-46" y="-40" width="92" height="80" rx="10" fill="#FFFDF9" stroke="${stroke}" stroke-width="2.2"/>
          <circle cx="0" cy="0" r="22" fill="${soft}"/>
          <circle cx="0" cy="0" r="9" fill="${fill}"/>`;
    }

    return `<g transform="translate(${260 + ox}, ${170}) rotate(${rot}) scale(${scale})">${shape}</g>`;
  }

  window.generateMeguriImage = function (product, angleIndex = 0) {
    const seed = hashStr(`${product.id}-${angleIndex}`);
    const p = PALETTES[(seed + angleIndex * 3) % PALETTES.length];
    const motif = product.motif || "default";
    const titleShort = escXml((product.title || "").slice(0, 14));
    const subTag = angleIndex === 0 ? "STUDIO VIEW" : angleIndex === 1 ? "DETAIL & LAYOUT" : "SPEC & CONDITION";
    const condBadge = escXml(product.condition || "保存良好");
    const stampText = angleIndex === 2 ? "檢驗" : angleIndex === 1 ? "實況" : "一點";
    const priceStr = `NT$ ${Number(product.price || 0).toLocaleString()}`;

    // 背景網格/圓環裝飾隨角度與種子變化，確保每張 SVG 都唯一
    const decoX = 60 + (seed % 340);
    const decoY = 40 + ((seed >> 4) % 210);
    const decoR = 26 + (seed % 28);

    const footerCard = angleIndex === 2
      ? `
        <rect x="34" y="276" width="452" height="62" rx="10" fill="#FFFDF9" fill-opacity="0.92" stroke="${p.soft}" stroke-width="1.4"/>
        <text x="52" y="301" font-family="Noto Sans TC, sans-serif" font-size="13" font-weight="600" fill="${p.ink}">${titleShort}</text>
        <text x="52" y="322" font-family="Noto Sans TC, sans-serif" font-size="11.5" fill="${p.accent}">${condBadge} ・ ${escXml(product.location || "台北市")} ・ ${priceStr}</text>
        <rect x="412" y="290" width="54" height="32" rx="4" fill="none" stroke="#B85D43" stroke-width="1.5"/>
        <text x="439" y="311" text-anchor="middle" font-family="Noto Serif TC, serif" font-size="12" fill="#B85D43">${stampText}済</text>`
      : `
        <rect x="34" y="286" width="452" height="46" rx="8" fill="#FFFDF9" fill-opacity="0.88"/>
        <text x="50" y="314" font-family="Noto Serif TC, serif" font-size="13" fill="${p.ink}">${titleShort}</text>
        <text x="470" y="313" text-anchor="end" font-family="Noto Sans TC, sans-serif" font-size="10.5" letter-spacing="1.6" fill="${p.accent}">${subTag} 0${angleIndex + 1}</text>`;

    const bgPattern = angleIndex === 1
      ? `<path d="M0 90 H520 M0 180 H520 M0 270 H520 M130 0 V360 M260 0 V360 M390 0 V360" stroke="${p.soft}" stroke-width="0.9" opacity="0.65"/>`
      : `<circle cx="${decoX}" cy="${decoY}" r="${decoR}" fill="${p.card}" opacity="0.9"/>
         <circle cx="${520 - decoX}" cy="${300 - decoY * 0.6}" r="${decoR * 0.65}" fill="${p.soft}" opacity="0.5"/>`;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 360" width="520" height="360">
      <rect width="520" height="360" fill="${p.bg}"/>
      ${bgPattern}
      <ellipse cx="260" cy="248" rx="${angleIndex === 2 ? 120 : 100}" ry="14" fill="${p.soft}" opacity="0.65"/>
      ${renderMotif(motif, p, seed, angleIndex)}
      <text x="34" y="36" font-family="sans-serif" font-size="10" letter-spacing="2.2" fill="${p.accent}">MEGURI SELECT ・ ${escXml((product.id || "").toUpperCase())}</text>
      <g transform="translate(454, 18) rotate(${angleIndex === 1 ? 4 : -3})">
        <rect width="40" height="22" rx="3" fill="none" stroke="#B85D43" stroke-width="1.3"/>
        <text x="20" y="15" text-anchor="middle" font-family="Noto Serif TC, serif" font-size="10" fill="#B85D43">${stampText}</text>
      </g>
      ${footerCard}
    </svg>`;

    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };
})();
