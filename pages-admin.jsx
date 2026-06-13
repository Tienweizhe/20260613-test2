/* 奶霜物所 — 商家後台：商品管理、貨源匯入、代發平台建議 */

const ADMIN_TINTS = [
  "oklch(0.84 0.05 58)", "oklch(0.86 0.04 38)", "oklch(0.88 0.045 88)", "oklch(0.80 0.04 55)",
  "oklch(0.87 0.03 42)", "oklch(0.78 0.05 65)", "oklch(0.76 0.07 48)", "oklch(0.83 0.045 50)",
  "oklch(0.86 0.025 80)", "oklch(0.80 0.045 72)", "oklch(0.85 0.035 44)", "oklch(0.88 0.04 80)",
];
const randTint = () => ADMIN_TINTS[Math.floor(Math.random() * ADMIN_TINTS.length)];
const genId = () => "p" + Date.now().toString(36) + Math.floor(Math.random() * 1000);
const ZH_CAT = { "餐桌": "tableware", "織品": "textile", "香氛": "fragrance", "收納": "storage" };

function parseColors(s) {
  if (Array.isArray(s)) return s;
  if (!s || !String(s).trim()) return [{ name: "原色", hex: "oklch(0.85 0.03 70)" }];
  return String(s).split(/[\n|;]/).map(p => p.trim()).filter(Boolean).map(p => {
    const idx = p.indexOf(":");
    const name = idx >= 0 ? p.slice(0, idx).trim() : p.trim();
    const hex = idx >= 0 ? p.slice(idx + 1).trim() : "oklch(0.8 0.03 70)";
    return { name: name || "原色", hex: hex || "oklch(0.8 0.03 70)" };
  });
}
function parseSizes(s) {
  if (Array.isArray(s)) return s.length ? s : ["均一"];
  if (!s || !String(s).trim()) return ["均一"];
  return String(s).split(/[\n|;,]/).map(x => x.trim()).filter(Boolean);
}
const serColors = (arr) => (arr || []).map(c => `${c.name}:${c.hex}`).join("\n");
const serSizes = (arr) => (arr || []).join(", ");

function normalizeProduct(o) {
  const num = (v) => { const n = parseInt(String(v == null ? "" : v).replace(/[^\d.]/g, ""), 10); return isNaN(n) ? 0 : n; };
  const cats = STORE_DATA.CATEGORIES.map(c => c.key);
  let cat = String(o.cat || "").trim();
  if (ZH_CAT[cat]) cat = ZH_CAT[cat];
  if (!cats.includes(cat)) cat = "storage";
  const was = o.was && String(o.was).trim() ? num(o.was) : null;
  return {
    id: (o.id && String(o.id).trim()) || genId(),
    name: String(o.name || "未命名商品").trim(),
    en: String(o.en || "").trim(),
    cat, price: num(o.price), was: was && was > 0 ? was : null,
    tint: (o.tint && String(o.tint).trim()) || randTint(),
    badge: (o.badge && String(o.badge).trim()) || null,
    stock: o.stock == null || String(o.stock).trim() === "" ? 25 : Math.max(0, num(o.stock)),
    colors: parseColors(o.colors), sizes: parseSizes(o.sizes),
    desc: String(o.desc || "").trim(),
    materials: String(o.materials || "").trim(),
    care: String(o.care || "").trim(),
    rating: parseFloat(o.rating) || 4.8,
    reviews: parseInt(o.reviews, 10) || Math.floor(20 + Math.random() * 180),
  };
}

function parseCSV(text) {
  const rows = []; let row = [], field = "", inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
      else field += c;
    } else if (c === '"') inQ = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(field); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.some(c => String(c).trim() !== ""));
}

function parseImport(text) {
  const t = text.trim();
  if (!t) return [];
  if (t[0] === "[" || t[0] === "{") {
    const data = JSON.parse(t);
    const arr = Array.isArray(data) ? data : (data.products || [data]);
    return arr.map(normalizeProduct);
  }
  const rows = parseCSV(t);
  if (rows.length < 2) return [];
  const headers = rows[0].map(h => h.trim());
  return rows.slice(1).map(r => { const o = {}; headers.forEach((h, i) => o[h] = r[i]); return normalizeProduct(o); });
}

const CSV_TEMPLATE = `name,en,cat,price,was,badge,stock,colors,sizes,tint,desc,materials,care
亞麻餐墊,Linen Placemat,tableware,420,,新品,40,燕麥:#d9c7a8|磚紅:#b5764a,單片|四入,,水洗亞麻餐墊，自然垂墜的餐桌風景。,100% 亞麻,冷水手洗陰乾
陶瓷小皿,Ceramic Dish,tableware,260,320,,25,奶白:#efe7d8|霧灰:#bfb8ac,小|中,,手作陶瓷醬料碟，一組三入。,高溫陶土,可微波與洗碗機
香氛擴香瓶,Reed Diffuser,fragrance,780,,,18,白茶:#efe7d8|雪松:#b5764a,100ml,,藤條擴香，氣味溫和持久約 2 個月。,精油 · 藤條,避免日照與孩童誤食`;

const JSON_TEMPLATE = JSON.stringify([
  { name: "亞麻餐墊", en: "Linen Placemat", cat: "tableware", price: 420, badge: "新品", stock: 40,
    colors: [{ name: "燕麥", hex: "#d9c7a8" }, { name: "磚紅", hex: "#b5764a" }], sizes: ["單片", "四入"],
    desc: "水洗亞麻餐墊，自然垂墜的餐桌風景。", materials: "100% 亞麻", care: "冷水手洗陰乾" },
  { name: "陶瓷小皿", en: "Ceramic Dish", cat: "tableware", price: 260, was: 320, stock: 25,
    colors: [{ name: "奶白", hex: "#efe7d8" }], sizes: ["小", "中"],
    desc: "手作陶瓷醬料碟，一組三入。", materials: "高溫陶土", care: "可微波與洗碗機" },
], null, 2);

function download(filename, text, mime) {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* —— 平台欄位對應：把各平台導出的欄位名映射到我們的欄位 —— */
const PLATFORM_MAPS = {
  generic: { label: "通用（我們的欄位）", map: null },
  shopify: { label: "Shopify CSV", map: {
    name: ["Title"], en: ["Handle"], desc: ["Body (HTML)", "Body"],
    price: ["Variant Price"], was: ["Variant Compare At Price"],
    stock: ["Variant Inventory Qty"], sizes: ["Option1 Value"], cat: ["Type", "Product Category"],
  } },
  cj: { label: "CJ Dropshipping", map: {
    name: ["nameZh", "productNameZh", "productName", "nameEn", "productNameEn"], en: ["nameEn", "productNameEn"],
    price: ["sellPrice", "price"], stock: ["inventory", "stock", "quantity"], desc: ["description", "remark"],
  } },
  shopline: { label: "SHOPLINE / EasyStore", map: {
    name: ["商品名稱", "名稱", "Name"], price: ["售價", "價格", "Price"], was: ["原價", "建議售價"],
    stock: ["庫存", "數量", "Quantity"], sizes: ["規格", "規格名稱"], desc: ["商品描述", "描述", "Description"], cat: ["分類", "商品分類"],
  } },
  alibaba: { label: "1688 / 淘寶", map: {
    name: ["标题", "商品标题", "宝贝标题", "title"], price: ["价格", "单价", "售价"], was: ["原价"],
    stock: ["库存", "数量"], desc: ["描述", "详情"],
  } },
};

function parseRawRows(text) {
  const t = text.trim();
  if (!t) return [];
  if (t[0] === "[" || t[0] === "{") {
    const data = JSON.parse(t);
    return Array.isArray(data) ? data : (data.products || [data]);
  }
  const rows = parseCSV(t);
  if (rows.length < 2) return [];
  const headers = rows[0].map(h => h.trim());
  return rows.slice(1).map(r => { const o = {}; headers.forEach((h, i) => o[h] = r[i]); return o; });
}
function remapRow(raw, platformKey) {
  const preset = PLATFORM_MAPS[platformKey];
  if (!preset || !preset.map) return raw;
  const out = { ...raw };
  for (const [field, aliases] of Object.entries(preset.map)) {
    for (const a of aliases) {
      if (raw[a] != null && String(raw[a]).trim() !== "") { out[field] = raw[a]; break; }
    }
  }
  return out;
}

/* —— 模擬供應商 Feed（示範自動同步用）—— */
const MOCK_FEED = [
  { id: "sup-101", name: "石紋陶瓷湯碗", en: "Stone Ceramic Bowl", cat: "tableware", price: 540, colors: [{ name: "霧白", hex: "#e8e0d2" }, { name: "石墨", hex: "#6b675f" }], sizes: ["中", "大"], desc: "供應商同步 · 石紋釉陶瓷湯碗。", materials: "陶瓷", care: "可洗碗機" },
  { id: "sup-102", name: "亞麻桌旗", en: "Linen Table Runner", cat: "textile", price: 720, colors: [{ name: "亞麻原色", hex: "#d9c7a8" }], sizes: ["150cm", "180cm"], desc: "供應商同步 · 水洗亞麻桌旗。", materials: "100% 亞麻", care: "冷水手洗" },
  { id: "sup-103", name: "黃銅燭台", en: "Brass Candle Holder", cat: "fragrance", price: 880, was: 1080, colors: [{ name: "黃銅", hex: "#b08d57" }], sizes: ["單入", "對組"], desc: "供應商同步 · 復古黃銅燭台。", materials: "黃銅", care: "乾布擦拭" },
  { id: "sup-104", name: "編織置物籃", en: "Woven Basket", cat: "storage", price: 980, colors: [{ name: "原藤", hex: "#cBae84" }, { name: "深棕", hex: "#7a5238" }], sizes: ["中", "大"], desc: "供應商同步 · 手工編織置物籃。", materials: "天然藤", care: "避免潮濕" },
  { id: "sup-105", name: "陶土香氛盤", en: "Terracotta Dish", cat: "fragrance", price: 360, colors: [{ name: "陶土", hex: "#b5764a" }], sizes: ["單入"], desc: "供應商同步 · 擴香石陶土盤。", materials: "陶土", care: "滴入精油使用" },
];

/* —— 訂單匯出 CSV —— */
function csvCell(v) {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function ordersToCSV(orders) {
  const cols = ["訂單編號", "建立時間", "狀態", "顧客", "Email", "電話", "縣市", "地址", "商品明細", "件數", "小計", "運費", "禮品", "折扣", "折扣碼", "合計", "付款方式", "配送方式", "會員"];
  const statusZh = { pending: "待出貨", shipped: "已出貨", completed: "已完成", cancelled: "已取消" };
  const payZh = { card: "信用卡", linepay: "LINE Pay", atm: "ATM 轉帳" };
  const shipZh = { home: "宅配到府", pickup: "超商取貨", store: "門市自取" };
  const lines = [cols.join(",")];
  orders.forEach(o => {
    const c = o.customer || {};
    const t = o.totals || {};
    const items = o.items.map(it => `${it.name}(${it.color}/${it.size})x${it.qty}`).join(" · ");
    const qty = o.items.reduce((s, it) => s + it.qty, 0);
    const row = [
      o.id, fmtDate(o.createdAt), statusZh[o.status] || o.status, c.name, c.email, c.phone, c.city, c.address,
      items, qty, t.subtotal, t.shipFee, t.giftFee, t.discount, o.promoCode || "", t.total,
      payZh[o.payMethod] || o.payMethod, shipZh[o.shipMethod] || o.shipMethod, o.memberEmail || "訪客",
    ];
    lines.push(row.map(csvCell).join(","));
  });
  return "\ufeff" + lines.join("\n"); // BOM for Excel 中文
}

/* —— 平台建議資料 —— */
const PLATFORMS = [
  { t: "CJ Dropshipping", tag: "華語 · 寄台灣", d: "中文介面、品項多、支援一件代發與客製包裝。居家雜貨選擇豐富，適合入門。" },
  { t: "1688 / 淘寶（＋集運）", tag: "成本最低", d: "華語供應商最大宗，居家生活品項齊全、價格低；需自行處理集運與品管。" },
  { t: "Spocket / Modalyst", tag: "歐美在地倉", d: "含歐美供應商，出貨快、質感較好，適合精品居家路線——與奶霜物所定位最相符。" },
  { t: "AliExpress ＋ DSers / AutoDS", tag: "自動同步", d: "工具可自動同步訂單、庫存與物流追蹤，適合規模化後使用。" },
  { t: "SHOPLINE / EasyStore / Cyberbiz", tag: "台灣開店平台", d: "皆有「分銷／一件代發」App 或合作供應商，可直接在後台串接金流與物流。" },
];
const INTEGRATIONS = [
  { t: "CSV / JSON 匯入", d: "最通用：任何平台導出的商品表都能貼進左側「貨源匯入」。就是這個後台用的方式。" },
  { t: "開店平台官方 App", d: "SHOPLINE / EasyStore 的 dropshipping app，自動同步庫存與訂單，免人工。" },
  { t: "中介工具", d: "DSers、AutoDS、AfterShip 對接 AliExpress / CJ，自動下單與追蹤物流。" },
];

/* ====================== 後台主頁 ====================== */
function AdminPage({ products, orders, members, codes, onNav, onToast, onUpsert, onDelete, onImport, onReset, onSetStock, onSetOrderStatus, onDeleteMember, onUpsertCode, onDeleteCode }) {
  const [tab, setTab] = useState("dash");
  const [editing, setEditing] = useState(null); // product or {} for new
  useEffect(() => { window.scrollTo({ top: 0 }); }, [tab]);
  const catZh = (k) => (STORE_DATA.CATEGORIES.find(c => c.key === k) || {}).zh || k;
  const lowStock = products.filter(p => (p.stock == null ? 25 : p.stock) <= 10);
  const pendingCount = (orders || []).filter(o => o.status === "pending").length;
  const revenue = (orders || []).filter(o => o.status !== "cancelled").reduce((s, o) => s + (o.totals ? o.totals.total : 0), 0);

  return (
    <main className="listing admin">
      <div className="container">
        <div className="admin-top">
          <div>
            <div className="eyebrow" style={{ marginBottom: 12 }}>Merchant Console</div>
            <h1 style={{ fontSize: "clamp(28px,3.4vw,42px)" }}>商家後台</h1>
          </div>
          <button className="btn btn-ghost" onClick={() => onNav({ name: "home" })}>← 回到商店</button>
        </div>

        <div className="admin-tabs">
          <button className="atab" data-active={tab === "dash"} onClick={() => setTab("dash")}>概覽</button>
          <button className="atab" data-active={tab === "orders"} onClick={() => setTab("orders")}>訂單{pendingCount > 0 && <span className="atab-n">{pendingCount}</span>}</button>
          <button className="atab" data-active={tab === "list"} onClick={() => setTab("list")}>商品 · 庫存 <span className="atab-n">{products.length}</span></button>
          <button className="atab" data-active={tab === "members"} onClick={() => setTab("members")}>會員 <span className="atab-n">{(members || []).length}</span></button>
          <button className="atab" data-active={tab === "discounts"} onClick={() => setTab("discounts")}>行銷 · 折扣碼</button>
          <button className="atab" data-active={tab === "import"} onClick={() => setTab("import")}>貨源匯入</button>
          <button className="atab" data-active={tab === "platforms"} onClick={() => setTab("platforms")}>代發平台</button>
        </div>

        {/* 概覽 */}
        {tab === "dash" && (
          <div>
            <div className="dash-grid">
              <div className="dash-card"><span className="dl">營業額（含進行中）</span><span className="dn">{NT(revenue)}</span></div>
              <div className="dash-card"><span className="dl">總訂單</span><span className="dn">{(orders || []).length}</span></div>
              <div className="dash-card" data-flag={pendingCount > 0}><span className="dl">待出貨</span><span className="dn">{pendingCount}</span></div>
              <div className="dash-card"><span className="dl">會員數</span><span className="dn">{(members || []).length}</span></div>
              <div className="dash-card" data-flag={lowStock.length > 0}><span className="dl">低庫存品項</span><span className="dn">{lowStock.length}</span></div>
            </div>
            <div className="dash-cols">
              <div className="panel-card">
                <div className="panel-head"><h3>最新訂單</h3><button className="link-arrow" onClick={() => setTab("orders")}>全部 <Icon.arrow /></button></div>
                {(orders || []).length === 0 ? <p className="faint" style={{ fontSize: 14, padding: "20px 0" }}>尚無訂單。可到商店下一筆測試訂單。</p> :
                  (orders.slice(0, 5).map(o => (
                    <div className="mini-row" key={o.id}>
                      <span className="oc-no">#{o.id}</span>
                      <span className="faint" style={{ fontSize: 12.5 }}>{fmtDate(o.createdAt)}</span>
                      <StatusTag status={o.status} />
                      <span className="oc-total">{NT(o.totals ? o.totals.total : 0)}</span>
                    </div>
                  )))}
              </div>
              <div className="panel-card">
                <div className="panel-head"><h3>補貨提醒</h3><button className="link-arrow" onClick={() => setTab("list")}>管理 <Icon.arrow /></button></div>
                {lowStock.length === 0 ? <p className="faint" style={{ fontSize: 14, padding: "20px 0" }}>庫存充足。</p> :
                  lowStock.slice(0, 6).map(p => (
                    <div className="mini-row" key={p.id}>
                      <span className="oc-sw" style={{ background: p.tint, width: 16, height: 16, borderRadius: 4 }} />
                      <span className="at-name" style={{ fontSize: 14 }}>{p.name}</span>
                      <span className={cx("stock-pill", (p.stock || 0) === 0 && "out")}>{(p.stock || 0) === 0 ? "售完" : "剩 " + p.stock}</span>
                    </div>
                  ))}
              </div>
            </div>
            <SalesCharts orders={orders || []} products={products} />
          </div>
        )}

        {/* 訂單管理 */}
        {tab === "orders" && <OrdersPanel orders={orders || []} onSetStatus={onSetOrderStatus} onToast={onToast} />}

        {/* 行銷 · 折扣碼 */}
        {tab === "discounts" && <DiscountsPanel codes={codes || []} orders={orders || []} onUpsert={onUpsertCode} onDelete={onDeleteCode} onToast={onToast} />}

        {/* 會員管理 */}
        {tab === "members" && <MembersPanel members={members || []} orders={orders || []} onDeleteMember={onDeleteMember} onToast={onToast} />}

        {/* 商品 · 庫存 */}
        {tab === "list" && (
          <div>
            <div className="admin-bar">
              <button className="btn btn-primary" onClick={() => setEditing({ _new: true })}><Icon.plus /> 新增商品</button>
              <button className="btn btn-soft btn-sm" onClick={() => { if (confirm("確定要還原為預設商品？所有新增與編輯將被清除。")) { onReset(); onToast("已還原預設商品"); } }}>還原預設</button>
            </div>
            <div className="admin-table">
              <div className="at-row at-head"><span>商品</span><span>分類</span><span>售價</span><span>庫存</span><span>操作</span></div>
              {products.map(p => {
                const stock = p.stock == null ? 25 : p.stock;
                return (
                <div className="at-row" key={p.id}>
                  <div className="at-prod">
                    <div className="at-thumb"><Ph id={"prod_" + p.id} tint={p.tint} label="" readOnly /></div>
                    <div><div className="at-name">{p.name}</div><div className="at-en">{p.en || "—"}</div></div>
                  </div>
                  <span className="at-cat">{catZh(p.cat)}</span>
                  <span className="at-price">{NT(p.price)}{p.was && <s> {NT(p.was)}</s>}</span>
                  <span className="at-stock">
                    <button className="sb" onClick={() => onSetStock(p.id, stock - 1)} disabled={stock <= 0}>−</button>
                    <span className={cx("stock-pill", stock === 0 && "out", stock > 0 && stock <= 10 && "low")}>{stock === 0 ? "售完" : stock}</span>
                    <button className="sb" onClick={() => onSetStock(p.id, stock + 1)}>+</button>
                  </span>
                  <span className="at-actions">
                    <button onClick={() => setEditing(p)}>編輯</button>
                    <button className="danger" onClick={() => { if (confirm(`刪除「${p.name}」？`)) { onDelete(p.id); onToast("已刪除商品"); } }}>刪除</button>
                  </span>
                </div>
              ); })}
            </div>
          </div>
        )}

        {/* 貨源匯入 */}
        {tab === "import" && <ImportPanel onImport={onImport} onToast={onToast} />}

        {/* 代發平台 */}
        {tab === "platforms" && (
          <div className="admin-platforms">
            <div className="section-head" style={{ marginBottom: 24 }}>
              <div><h2 style={{ fontSize: "clamp(22px,2.6vw,32px)" }}>適合台灣的代發貨源</h2>
              <p className="sub">我無法直接成為供應商，但以下是常見且支援台灣的選擇。挑定平台後，用左側「貨源匯入」把它導出的商品表貼進來即可上架。</p></div>
            </div>
            <div className="value-grid" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))" }}>
              {PLATFORMS.map((p, i) => (
                <div className="value-card" key={i}>
                  <span className="at-badge" style={{ background: "var(--primary-soft)", color: "var(--primary-d)" }}>{p.tag}</span>
                  <h3 style={{ marginTop: 12 }}>{p.t}</h3>
                  <p>{p.d}</p>
                </div>
              ))}
            </div>
            <div className="section-head" style={{ margin: "48px 0 20px" }}><div><h2 style={{ fontSize: "clamp(20px,2.2vw,26px)" }}>三種串接方式</h2></div></div>
            <div className="care-grid">
              {INTEGRATIONS.map((x, i) => (
                <div className="care-item" key={i}><span className="care-n">{String.fromCharCode(65 + i)}</span><div><div className="care-t">{x.t}</div><p>{x.d}</p></div></div>
              ))}
            </div>
            <div className="admin-note">
              <b>實務提醒：</b>留意關稅與運費、出貨天數（影響體驗）、先索取樣品做品管、毛利建議抓進貨價的 2.5–3 倍，並確認金流與電子發票合規。平台政策與費率時有變動，請以各官方最新資訊為準。
            </div>
          </div>
        )}
      </div>

      {editing && <ProductForm initial={editing} onClose={() => setEditing(null)}
        onSave={(p) => { onUpsert(p); setEditing(null); onToast(editing._new ? "已新增商品" : "已更新商品"); }} />}
    </main>
  );
}

/* ====================== 匯入面板 ====================== */
function ImportPanel({ onImport, onToast, onSetStock }) {
  const [text, setText] = useState("");
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");
  const [platform, setPlatform] = useState("generic");
  const fileRef = useRef(null);

  const doParse = (raw) => {
    try {
      const rows = parseRawRows(raw).map(r => normalizeProduct(remapRow(r, platform)));
      if (!rows.length) { setError("找不到可匯入的商品，請確認格式。"); setPreview(null); return; }
      setError(""); setPreview(rows);
    } catch (e) { setError("解析失敗：" + e.message); setPreview(null); }
  };
  const onFile = (e) => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { setText(r.result); doParse(r.result); }; r.readAsText(f); e.target.value = ""; };

  return (
    <div>
      <OneClickPanel onImport={onImport} onToast={onToast} />
      <div className="import-divider"><span>或手動匯入貨源表</span></div>
      <div className="import-grid">
      <div>
        <div className="import-drop" onClick={() => fileRef.current.click()}
          onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add("over"); }}
          onDragLeave={e => e.currentTarget.classList.remove("over")}
          onDrop={e => { e.preventDefault(); e.currentTarget.classList.remove("over"); const f = e.dataTransfer.files[0]; if (f) { const r = new FileReader(); r.onload = () => { setText(r.result); doParse(r.result); }; r.readAsText(f); } }}>
          <Icon.plus style={{ width: 26, height: 26, color: "var(--primary-d)" }} />
          <div style={{ fontWeight: 500, marginTop: 10 }}>拖入或點擊上傳 CSV / JSON</div>
          <div className="faint" style={{ fontSize: 13, marginTop: 4 }}>貨源商品表，支援 .csv 與 .json</div>
          <input ref={fileRef} type="file" accept=".csv,.json,text/csv,application/json" onChange={onFile} style={{ display: "none" }} />
        </div>
        <div style={{ display: "flex", gap: 10, margin: "16px 0", flexWrap: "wrap" }}>
          <button className="btn btn-soft btn-sm" onClick={() => download("奶霜物所_貨源範本.csv", CSV_TEMPLATE, "text/csv;charset=utf-8")}>下載 CSV 範本</button>
          <button className="btn btn-soft btn-sm" onClick={() => download("奶霜物所_貨源範本.json", JSON_TEMPLATE, "application/json")}>下載 JSON 範本</button>
        </div>
        <label className="faint" style={{ fontSize: 13, display: "block", marginBottom: 8 }}>貨源平台格式</label>
        <div className="plat-seg">
          {Object.entries(PLATFORM_MAPS).map(([k, v]) => (
            <button key={k} className="plat-btn" data-active={platform === k} onClick={() => { setPlatform(k); if (text.trim()) doParse(text); }}>{v.label}</button>
          ))}
        </div>
        <label className="faint" style={{ fontSize: 13, display: "block", margin: "4px 0 8px" }}>或直接貼上內容</label>
        <textarea className="import-text" value={text} onChange={e => setText(e.target.value)}
          placeholder={"貼上 CSV 或 JSON…\n\n選了上方的平台格式，會自動對應該平台的欄位名稱。"} />
        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          <button className="btn btn-ghost" onClick={() => doParse(text)}>預覽</button>
          <button className="btn btn-primary" disabled={!preview} onClick={() => { onImport(preview); onToast(`已匯入 ${preview.length} 件商品`); setPreview(null); setText(""); }}>
            匯入{preview ? ` ${preview.length} 件` : ""}
          </button>
        </div>
        {error && <div className="import-err">{error}</div>}
      </div>

      <div>
        <div className="import-help">
          <h4>支援的欄位</h4>
          <ul>
            <li><code>name</code> 商品名 · <code>en</code> 英文名</li>
            <li><code>cat</code> 分類：tableware / textile / fragrance / storage（或中文 餐桌·織品·香氛·收納）</li>
            <li><code>price</code> 售價 · <code>was</code> 原價（選填）· <code>stock</code> 庫存 · <code>badge</code> 標籤</li>
            <li><code>colors</code> 顏色：<code>名稱:色碼</code>，多個用 <code>|</code> 分隔</li>
            <li><code>sizes</code> 規格：多個用 <code>|</code> 分隔</li>
            <li><code>desc</code> 描述 · <code>materials</code> 材質 · <code>care</code> 保養</li>
          </ul>
          <p className="faint" style={{ fontSize: 12.5, marginTop: 12 }}>未填的欄位會自動帶入合理預設（暖色佔位圖、評價等）。相同 id 會覆蓋更新。</p>
        </div>
        {preview && (
          <div className="import-preview">
            <div className="ip-head">預覽 · {preview.length} 件</div>
            {preview.slice(0, 8).map((p, i) => (
              <div className="ip-row" key={i}>
                <span className="ip-sw" style={{ background: p.tint }} />
                <span className="ip-name">{p.name}</span>
                <span className="faint">{(STORE_DATA.CATEGORIES.find(c => c.key === p.cat) || {}).zh}</span>
                <span className="ip-price">{NT(p.price)}</span>
              </div>
            ))}
            {preview.length > 8 && <div className="faint" style={{ fontSize: 13, padding: "8px 2px" }}>…還有 {preview.length - 8} 件</div>}
          </div>
        )}
      </div>
      <div style={{ gridColumn: "1 / -1" }}>
        <BackendSyncPanel onImport={onImport} onToast={onToast} />
        <MockSyncPanel onImport={onImport} onToast={onToast} />
      </div>
      </div>
    </div>
  );
}

/* ====================== 從供應商後端同步（真實）====================== */
function BackendSyncPanel({ onImport, onToast }) {
  const [urlInput, setUrlInput] = useState(() => { try { return localStorage.getItem("naiso_backend_url") || ""; } catch (e) { return ""; } });
  const [status, setStatus] = useState(null); // {ok, mode, msg}
  const [busy, setBusy] = useState("");

  const base = () => urlInput.trim().replace(/\/+$/, "");
  const saveUrl = () => { try { localStorage.setItem("naiso_backend_url", base()); } catch (e) {} };

  const test = async () => {
    if (!base()) { setStatus({ ok: false, msg: "請先貼上後端網址" }); return; }
    saveUrl(); setBusy("test"); setStatus(null);
    try {
      const r = await fetch(base() + "/api/health");
      const d = await r.json();
      if (d && d.ok) setStatus({ ok: true, mode: d.mode, msg: `連線成功 · ${d.mode === "live" ? "已接真實供應商金鑰" : "目前為 mock 測試資料"}` });
      else setStatus({ ok: false, msg: "後端有回應但格式不符" });
    } catch (e) {
      setStatus({ ok: false, msg: "連不到後端。請確認網址、已部署、且 CORS 允許此來源。" });
    }
    setBusy("");
  };

  const sync = async () => {
    if (!base()) { setStatus({ ok: false, msg: "請先貼上後端網址" }); return; }
    saveUrl(); setBusy("sync");
    try {
      const r = await fetch(base() + "/api/products?limit=40");
      const d = await r.json();
      if (d && d.ok && Array.isArray(d.products) && d.products.length) {
        onImport(d.products);
        setStatus({ ok: true, mode: "live", msg: `同步成功 · 匯入 ${d.products.length} 件供應商商品` });
        onToast(`已從後端同步 ${d.products.length} 件商品`);
      } else {
        setStatus({ ok: false, msg: "後端沒有回傳商品資料" });
      }
    } catch (e) {
      setStatus({ ok: false, msg: "同步失敗，連不到後端或被 CORS 擋下。" });
    }
    setBusy("");
  };

  return (
    <div className="sync-panel be-panel">
      <div className="sync-head">
        <div>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Supplier Backend · 真實串接</div>
          <h3 style={{ fontSize: 19 }}>從供應商後端同步</h3>
          <p className="faint" style={{ fontSize: 13.5, marginTop: 6, maxWidth: "56ch" }}>把你部署好的後端橋接網址貼進來（見 naiso-backend 資料夾的部署教學）。它會帶著供應商金鑰去抓真實商品與庫存，前台只跟你的後端對話、看不到金鑰。</p>
        </div>
        <span className={cx("be-badge", status && (status.ok ? "ok" : "err"))}>{status ? (status.ok ? (status.mode === "live" ? "● LIVE" : "● MOCK") : "● 未連線") : "● 未連線"}</span>
      </div>
      <div className="be-row">
        <input className="be-input" value={urlInput} onChange={e => setUrlInput(e.target.value)} placeholder="https://naiso-backend.你的帳號.workers.dev" spellCheck="false" />
        <button className="btn btn-ghost" onClick={test} disabled={busy}>{busy === "test" ? "測試中…" : "測試連線"}</button>
        <button className="btn btn-primary" onClick={sync} disabled={busy}>{busy === "sync" ? "同步中…" : "同步商品"}</button>
      </div>
      {status && <div className={cx("be-status", status.ok ? "ok" : "err")}>{status.msg}</div>}
      <div className="be-hint">尚未部署後端？打開專案的 <code>naiso-backend</code> 資料夾，照 <code>README.md</code> 用 Cloudflare Workers 五分鐘上線（沒填金鑰也能先用 mock 測試）。</div>
    </div>
  );
}

/* ====================== 一鍵導入精選貨源包 ====================== */
function OneClickPanel({ onImport, onToast }) {
  const packs = window.SOURCE_PACKS || [];
  const [done, setDone] = useState({});
  const allItems = packs.reduce((a, p) => a + p.items.length, 0);

  const importPack = (pack) => {
    const rows = pack.items.map(it => normalizeProduct({ ...it, id: "pk-" + pack.key + "-" + (it.en || it.name).toLowerCase().replace(/[^a-z0-9]+/g, "-") }));
    onImport(rows);
    setDone(d => ({ ...d, [pack.key]: true }));
    onToast(`已一鍵導入「${pack.zh}」· ${rows.length} 件商品`);
  };
  const importAll = () => {
    let n = 0;
    packs.forEach(pack => {
      const rows = pack.items.map(it => normalizeProduct({ ...it, id: "pk-" + pack.key + "-" + (it.en || it.name).toLowerCase().replace(/[^a-z0-9]+/g, "-") }));
      onImport(rows); n += rows.length;
    });
    const all = {}; packs.forEach(p => all[p.key] = true); setDone(all);
    onToast(`已一鍵導入全部 ${n} 件商品`);
  };

  return (
    <div className="oneclick">
      <div className="oc-banner">
        <div>
          <div className="eyebrow" style={{ marginBottom: 10 }}>One-click Import</div>
          <h2 style={{ fontSize: "clamp(22px,2.6vw,30px)" }}>一鍵導入精選貨源</h2>
          <p className="sub" style={{ marginTop: 10, maxWidth: "46ch" }}>已為你備好符合品牌調性的居家選品包，按一下即整組上架——這就是最快的「一件導入」。</p>
        </div>
        <button className="btn btn-primary btn-lg" onClick={importAll}>一鍵導入全部 · {allItems} 件</button>
      </div>
      <div className="oc-packs">
        {packs.map(pack => (
          <div className="oc-pack" key={pack.key}>
            <div className="oc-pack-cover ph" style={{ "--ph-tint": pack.tint }}>
              <span className="oc-pack-count">{pack.items.length} 件</span>
            </div>
            <div className="oc-pack-body">
              <div className="oc-pack-zh">{pack.zh}</div>
              <div className="oc-pack-en">{pack.en}</div>
              <p className="oc-pack-desc">{pack.desc}</p>
              <button className={cx("btn", "btn-block", done[pack.key] ? "btn-soft" : "btn-ghost")} onClick={() => importPack(pack)}>
                {done[pack.key] ? "✓ 已導入 · 再次導入" : "一鍵導入"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ====================== 模擬 API 自動同步（示範）====================== */
function MockSyncPanel({ onImport, onToast }) {
  const [log, setLog] = useState([]);
  const [auto, setAuto] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const timer = useRef(null);

  const addLog = (text, kind) => setLog(l => [{ t: Date.now(), text, kind }, ...l].slice(0, 20));

  const runSync = () => {
    setSyncing(true);
    addLog("連線至 feed.naiso-supplier.demo …", "info");
    setTimeout(() => {
      // 模擬供應商庫存波動
      const rows = MOCK_FEED.map(p => ({ ...p, stock: Math.floor(5 + Math.random() * 80) }));
      onImport(rows);
      setLastSync(Date.now());
      setSyncing(false);
      addLog(`同步完成 · 更新 ${rows.length} 件商品庫存`, "ok");
    }, 700);
  };

  useEffect(() => {
    if (auto) {
      addLog("已開啟自動同步（每 10 秒）", "info");
      timer.current = setInterval(runSync, 10000);
      runSync();
    } else if (timer.current) {
      clearInterval(timer.current); timer.current = null;
    }
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [auto]);

  return (
    <div className="sync-panel">
      <div className="sync-head">
        <div>
          <div className="eyebrow" style={{ marginBottom: 8 }}>Auto-sync · 示範</div>
          <h3 style={{ fontSize: 19 }}>自動同步排程（示範）</h3>
          <p className="faint" style={{ fontSize: 13.5, marginTop: 6, maxWidth: "52ch" }}>示範「定時自動同步」長怎樣：按「立即同步」或開啟排程，會拉入內建的模擬 Feed。實際接上後端後，這裡會改成定時呼叫你的後端 /api/products。</p>
        </div>
        <code className="sync-url">GET feed.naiso-supplier.demo/products.json</code>
      </div>
      <div className="sync-actions">
        <button className="btn btn-primary" onClick={runSync} disabled={syncing}>{syncing ? "同步中…" : "立即同步"}</button>
        <label className="sync-toggle">
          <input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} />
          <span>自動同步（每 10 秒）</span>
        </label>
        {lastSync && <span className="faint" style={{ fontSize: 12.5 }}>上次同步 {fmtDate(lastSync)}</span>}
      </div>
      {log.length > 0 && (
        <div className="sync-log">
          {log.map((l, i) => (
            <div className="sync-line" key={i} data-kind={l.kind}>
              <span className="sl-dot" /><span className="sl-time">{fmtDate(l.t).split(" ")[1]}</span><span>{l.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ====================== 商品表單 ====================== */
function ProductForm({ initial, onClose, onSave }) {
  const isNew = !!initial._new;
  const [f, setF] = useState(() => ({
    id: initial.id || "", name: initial.name || "", en: initial.en || "",
    cat: initial.cat || "tableware", price: initial.price || "", was: initial.was || "",
    badge: initial.badge || "", tint: initial.tint || randTint(), stock: initial.stock == null ? "" : String(initial.stock),
    colors: serColors(initial.colors), sizes: serSizes(initial.sizes),
    desc: initial.desc || "", materials: initial.materials || "", care: initial.care || "",
  }));
  const set = (k) => (e) => setF(s => ({ ...s, [k]: e.target.value }));
  const save = () => {
    if (!f.name.trim()) { alert("請輸入商品名稱"); return; }
    onSave(normalizeProduct({ ...f, id: f.id || genId() }));
  };

  return (
    <>
      <div className="scrim" data-open="true" onClick={onClose} />
      <div className="modal" role="dialog">
        <div className="modal-head"><h3>{isNew ? "新增商品" : "編輯商品"}</h3><button className="icon-btn" onClick={onClose}><Icon.close /></button></div>
        <div className="modal-body">
          <div className="field-row">
            <div className="field"><label>商品名稱</label><input value={f.name} onChange={set("name")} placeholder="霧面陶瓷馬克杯" /></div>
            <div className="field"><label>英文名稱</label><input value={f.en} onChange={set("en")} placeholder="Matte Ceramic Mug" /></div>
          </div>
          <div className="field-row">
            <div className="field"><label>分類</label><select value={f.cat} onChange={set("cat")}>{STORE_DATA.CATEGORIES.map(c => <option key={c.key} value={c.key}>{c.zh}</option>)}</select></div>
            <div className="field"><label>標籤（選填）</label><input value={f.badge} onChange={set("badge")} placeholder="新品 / 限時 / 套組" /></div>
          </div>
          <div className="field-row">
            <div className="field"><label>售價 NT$</label><input value={f.price} onChange={set("price")} inputMode="numeric" placeholder="680" /></div>
            <div className="field"><label>原價（選填）</label><input value={f.was} onChange={set("was")} inputMode="numeric" placeholder="880" /></div>
            <div className="field"><label>庫存數量</label><input value={f.stock} onChange={set("stock")} inputMode="numeric" placeholder="25" /></div>
          </div>
          <div className="field">
            <label>佔位色（顧客可在前台拖入照片取代）</label>
            <div className="tint-row">
              {ADMIN_TINTS.map((t, i) => <span key={i} className="tint-sw" data-active={f.tint === t} style={{ background: t }} onClick={() => setF(s => ({ ...s, tint: t }))} />)}
            </div>
          </div>
          <div className="field"><label>顏色（每行一個，格式 名稱:色碼）</label><textarea rows="3" value={f.colors} onChange={set("colors")} placeholder={"奶茶:#efe7d8\n陶土:#b5764a"} /></div>
          <div className="field"><label>規格（用逗號分隔）</label><input value={f.sizes} onChange={set("sizes")} placeholder="280ml, 380ml" /></div>
          <div className="field"><label>商品描述</label><textarea rows="3" value={f.desc} onChange={set("desc")} /></div>
          <div className="field-row">
            <div className="field"><label>材質規格</label><textarea rows="2" value={f.materials} onChange={set("materials")} /></div>
            <div className="field"><label>保養方式</label><textarea rows="2" value={f.care} onChange={set("care")} /></div>
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>取消</button>
          <button className="btn btn-primary" onClick={save}>{isNew ? "新增商品" : "儲存變更"}</button>
        </div>
      </div>
    </>
  );
}

/* ====================== 訂單管理 ====================== */
function OrdersPanel({ orders, onSetStatus, onToast }) {
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState(null);
  const counts = ORDER_FLOW.reduce((a, k) => { a[k] = orders.filter(o => o.status === k).length; return a; }, {});
  const shown = filter === "all" ? orders : orders.filter(o => o.status === filter);

  if (!orders.length) return (
    <div className="empty-cart" style={{ padding: "90px 0" }}>
      <div className="ec-ic"><Icon.bag /></div>
      <p style={{ fontWeight: 500, color: "var(--ink)" }}>尚無訂單</p>
      <p className="faint" style={{ fontSize: 14, marginTop: 6 }}>到商店完成一筆結帳，訂單就會出現在這裡。</p>
    </div>
  );

  return (
    <div>
      <div className="orders-toolbar">
        <div className="filter-chips">
          <button className="chip" data-active={filter === "all"} onClick={() => setFilter("all")}>全部 {orders.length}</button>
          {ORDER_FLOW.map(k => (
            <button key={k} className="chip" data-active={filter === k} onClick={() => setFilter(k)}>{ORDER_STATUS[k].zh} {counts[k]}</button>
          ))}
        </div>
        <button className="btn btn-soft btn-sm" onClick={() => { download(`奶霜物所_訂單_${fmtDate(Date.now()).slice(0,10).replace(/\//g,"")}.csv`, ordersToCSV(shown), "text/csv;charset=utf-8"); onToast(`已匯出 ${shown.length} 筆訂單`); }}><Icon.arrow style={{ width: 14, height: 14, transform: "rotate(90deg)" }} /> 匯出 CSV</button>
      </div>
      <div className="admin-table">
        <div className="at-row ord-row at-head"><span>訂單</span><span>顧客</span><span>商品</span><span>金額</span><span>狀態</span></div>
        {shown.map(o => (
          <React.Fragment key={o.id}>
            <div className="at-row ord-row" onClick={() => setOpen(open === o.id ? null : o.id)} style={{ cursor: "pointer" }}>
              <div><div className="oc-no">#{o.id}</div><div className="faint" style={{ fontSize: 12 }}>{fmtDate(o.createdAt)}</div></div>
              <div><div className="at-name" style={{ fontSize: 14 }}>{o.customer ? o.customer.name : "—"}</div><div className="faint" style={{ fontSize: 12 }}>{o.memberEmail || "訪客"}</div></div>
              <span className="faint">{o.items.reduce((s, it) => s + it.qty, 0)} 件</span>
              <span className="at-price">{NT(o.totals ? o.totals.total : 0)}</span>
              <span><StatusTag status={o.status} /></span>
            </div>
            {open === o.id && (
              <div className="ord-detail">
                <div className="ord-items">
                  {o.items.map((it, i) => (
                    <div className="oc-line" key={i}>
                      <span className="oc-sw" style={{ background: it.tint }} />
                      <div><div className="oc-name">{it.name}</div><div className="faint" style={{ fontSize: 12.5 }}>{it.color} · {it.size}</div></div>
                      <span className="faint">×{it.qty}</span>
                      <span className="oc-lp">{NT(it.price * it.qty)}</span>
                    </div>
                  ))}
                </div>
                <div className="ord-side">
                  {o.customer && (
                    <div className="ord-cust">
                      <div className="oc-k">配送資訊</div>
                      <div>{o.customer.name}　{o.customer.phone}</div>
                      <div>{o.customer.city}{o.customer.address}</div>
                      {o.customer.note && <div className="faint" style={{ marginTop: 4 }}>備註：{o.customer.note}</div>}
                    </div>
                  )}
                  <div className="oc-k" style={{ marginTop: 14 }}>更新狀態</div>
                  <div className="status-actions">
                    {ORDER_FLOW.map(k => (
                      <button key={k} className={cx("chip", o.status === k && "on")} data-active={o.status === k}
                        onClick={() => { onSetStatus(o.id, k); onToast(`訂單 #${o.id} → ${ORDER_STATUS[k].zh}`); }}>{ORDER_STATUS[k].zh}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

/* ====================== 會員管理 ====================== */
function MembersPanel({ members, orders, onDeleteMember, onToast }) {
  if (!members.length) return (
    <div className="empty-cart" style={{ padding: "90px 0" }}>
      <div className="ec-ic"><Icon.user /></div>
      <p style={{ fontWeight: 500, color: "var(--ink)" }}>尚無會員</p>
      <p className="faint" style={{ fontSize: 14, marginTop: 6 }}>顧客在前台註冊後，會出現在這裡。</p>
    </div>
  );
  const stat = (email) => {
    const os = orders.filter(o => o.memberEmail === email);
    const spent = os.filter(o => o.status !== "cancelled").reduce((s, o) => s + (o.totals ? o.totals.total : 0), 0);
    return { n: os.length, spent };
  };
  return (
    <div className="admin-table">
      <div className="at-row mem-row at-head"><span>會員</span><span>Email</span><span>訂單</span><span>消費</span><span>操作</span></div>
      {members.map(m => {
        const s = stat(m.email);
        return (
          <div className="at-row mem-row" key={m.email}>
            <div className="at-prod">
              <div className="mem-av">{(m.name || "?").slice(0, 1)}</div>
              <div><div className="at-name">{m.name}</div><div className="at-en">加入於 {fmtDate(m.createdAt).split(" ")[0]}</div></div>
            </div>
            <span className="at-cat" style={{ wordBreak: "break-all" }}>{m.email}</span>
            <span className="at-price">{s.n}</span>
            <span className="at-price">{NT(s.spent)}</span>
            <span className="at-actions">
              <button className="danger" onClick={() => { if (confirm(`刪除會員「${m.name}」？`)) { onDeleteMember(m.email); onToast("已刪除會員"); } }}>刪除</button>
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ====================== 銷售圖表 ====================== */
function SalesCharts({ orders, products }) {
  const valid = orders.filter(o => o.status !== "cancelled");
  const catOf = (id) => { const p = products.find(x => x.id === id); return p ? p.cat : "storage"; };

  // 近 7 日營收
  const days = [];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  for (let i = 6; i >= 0; i--) { const d = new Date(today); d.setDate(d.getDate() - i); days.push(d); }
  const dayRev = days.map(d => {
    const next = new Date(d); next.setDate(d.getDate() + 1);
    const sum = valid.filter(o => o.createdAt >= d.getTime() && o.createdAt < next.getTime()).reduce((s, o) => s + (o.totals ? o.totals.total : 0), 0);
    return { d, sum };
  });
  const maxRev = Math.max(1, ...dayRev.map(x => x.sum));

  // 熱銷商品 Top 5（依銷售額）
  const prodAgg = {};
  valid.forEach(o => o.items.forEach(it => { prodAgg[it.name] = (prodAgg[it.name] || 0) + it.price * it.qty; }));
  const topProds = Object.entries(prodAgg).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const maxProd = Math.max(1, ...topProds.map(x => x[1]));

  // 分類佔比
  const catAgg = {};
  valid.forEach(o => o.items.forEach(it => { const c = catOf(it.id); catAgg[c] = (catAgg[c] || 0) + it.price * it.qty; }));
  const catTotal = Object.values(catAgg).reduce((s, v) => s + v, 0);
  const catColors = { tableware: "var(--primary)", textile: "oklch(0.66 0.09 150)", fragrance: "oklch(0.7 0.1 85)", storage: "oklch(0.6 0.08 250)" };
  const catEntries = STORE_DATA.CATEGORIES.map(c => ({ key: c.key, zh: c.zh, v: catAgg[c.key] || 0 })).filter(c => c.v > 0);
  let acc = 0;
  const stops = catEntries.map(c => { const from = acc / (catTotal || 1) * 100; acc += c.v; const to = acc / (catTotal || 1) * 100; return `${catColors[c.key]} ${from}% ${to}%`; });
  const donut = catEntries.length ? `conic-gradient(${stops.join(",")})` : "var(--line)";

  if (!valid.length) return (
    <div className="panel-card" style={{ marginTop: 24, maxWidth: "none" }}>
      <div className="panel-head"><h3>銷售圖表</h3></div>
      <p className="faint" style={{ fontSize: 14, padding: "30px 0", textAlign: "center" }}>完成幾筆訂單後，這裡會顯示營收趨勢、熱銷商品與分類佔比。</p>
    </div>
  );

  return (
    <div className="charts-grid">
      <div className="panel-card chart-rev">
        <div className="panel-head"><h3>近 7 日營收</h3><span className="faint" style={{ fontSize: 13 }}>合計 {NT(dayRev.reduce((s, x) => s + x.sum, 0))}</span></div>
        <div className="bar-chart">
          {dayRev.map((x, i) => (
            <div className="bar-col" key={i}>
              <div className="bar-wrap"><div className="bar" style={{ height: (x.sum / maxRev * 100) + "%" }} title={NT(x.sum)}><span className="bar-val">{x.sum > 0 ? (x.sum >= 1000 ? Math.round(x.sum / 100) / 10 + "k" : x.sum) : ""}</span></div></div>
              <span className="bar-x">{(x.d.getMonth() + 1)}/{x.d.getDate()}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-head"><h3>分類佔比</h3></div>
        <div className="donut-row">
          <div className="donut" style={{ background: donut }}><div className="donut-hole"><span>{NT(catTotal)}</span><small>總銷售</small></div></div>
          <div className="donut-legend">
            {catEntries.map(c => (
              <div className="dl-row" key={c.key}>
                <span className="dl-sw" style={{ background: catColors[c.key] }} /><span className="dl-name">{c.zh}</span>
                <span className="faint">{Math.round(c.v / catTotal * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel-card chart-top">
        <div className="panel-head"><h3>熱銷商品 Top 5</h3></div>
        <div className="hbar-list">
          {topProds.map(([name, v], i) => (
            <div className="hbar" key={name}>
              <span className="hbar-rank">{i + 1}</span>
              <div className="hbar-main">
                <div className="hbar-top"><span className="hbar-name">{name}</span><span className="hbar-val">{NT(v)}</span></div>
                <div className="hbar-track"><div className="hbar-fill" style={{ width: (v / maxProd * 100) + "%" }} /></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ====================== 折扣碼管理 ====================== */
const CODE_TYPE_ZH = { percent: "百分比折扣", fixed: "定額折抵", shipping: "免運費" };
function codeEffectLabel(c) {
  if (c.type === "percent") return `${100 - c.value}折（−${c.value}%）`;
  if (c.type === "fixed") return `折抵 ${NT(c.value)}`;
  return "免運費";
}
function DiscountsPanel({ codes, orders, onUpsert, onDelete, onToast }) {
  const [editing, setEditing] = useState(null);
  const usage = (code) => orders.filter(o => o.promoCode && o.promoCode.toUpperCase() === code.toUpperCase()).length;

  return (
    <div>
      <div className="admin-bar">
        <button className="btn btn-primary" onClick={() => setEditing({ _new: true })}><Icon.plus /> 新增折扣碼</button>
        <span className="faint" style={{ fontSize: 13 }}>結帳時顧客輸入折扣碼即自動套用</span>
      </div>
      <div className="admin-table">
        <div className="at-row code-row at-head"><span>折扣碼</span><span>優惠</span><span>門檻</span><span>已使用</span><span>狀態</span><span>操作</span></div>
        {codes.length === 0 ? <div style={{ padding: "30px 22px" }} className="faint">尚無折扣碼。</div> :
          codes.map(c => (
            <div className="at-row code-row" key={c.code}>
              <div><div className="code-tag">{c.code}</div>{c.note && <div className="at-en" style={{ marginTop: 4 }}>{c.note}</div>}</div>
              <span className="at-cat">{codeEffectLabel(c)}</span>
              <span className="at-cat">{c.minSpend > 0 ? `滿 ${NT(c.minSpend)}` : "無"}</span>
              <span className="at-price">{usage(c.code)}</span>
              <span>
                <button className={cx("toggle", c.active && "on")} onClick={() => { onUpsert({ ...c, active: !c.active }, c.code); onToast(c.active ? "已停用" : "已啟用"); }}>
                  <span className="toggle-dot" />
                </button>
              </span>
              <span className="at-actions">
                <button onClick={() => setEditing(c)}>編輯</button>
                <button className="danger" onClick={() => { if (confirm(`刪除折扣碼「${c.code}」？`)) { onDelete(c.code); onToast("已刪除折扣碼"); } }}>刪除</button>
              </span>
            </div>
          ))}
      </div>
      {editing && <CodeForm initial={editing} existing={codes} onClose={() => setEditing(null)}
        onSave={(c, orig) => { onUpsert(c, orig); setEditing(null); onToast(editing._new ? "已新增折扣碼" : "已更新折扣碼"); }} />}
    </div>
  );
}

function CodeForm({ initial, existing, onClose, onSave }) {
  const isNew = !!initial._new;
  const [f, setF] = useState(() => ({
    code: initial.code || "", type: initial.type || "percent",
    value: initial.value != null ? String(initial.value) : "10",
    minSpend: initial.minSpend != null ? String(initial.minSpend) : "0",
    active: initial.active != null ? initial.active : true, note: initial.note || "",
  }));
  const set = (k) => (e) => setF(s => ({ ...s, [k]: e.target.value }));
  const save = () => {
    const code = f.code.trim().toUpperCase();
    if (!code) { alert("請輸入折扣碼"); return; }
    if (isNew && existing.some(x => x.code.toUpperCase() === code)) { alert("此折扣碼已存在"); return; }
    onSave({
      code, type: f.type,
      value: f.type === "shipping" ? 0 : Math.max(0, parseInt(f.value, 10) || 0),
      minSpend: Math.max(0, parseInt(f.minSpend, 10) || 0),
      active: f.active, note: f.note.trim(),
    }, initial.code);
  };
  return (
    <>
      <div className="scrim" data-open="true" onClick={onClose} />
      <div className="modal" role="dialog" style={{ width: "min(480px, 94vw)" }}>
        <div className="modal-head"><h3>{isNew ? "新增折扣碼" : "編輯折扣碼"}</h3><button className="icon-btn" onClick={onClose}><Icon.close /></button></div>
        <div className="modal-body">
          <div className="field"><label>折扣碼</label><input value={f.code} onChange={e => setF(s => ({ ...s, code: e.target.value.toUpperCase() }))} placeholder="SPRING20" style={{ fontFamily: "var(--font-lat)", letterSpacing: "0.05em" }} /></div>
          <div className="field">
            <label>折扣類型</label>
            <div className="plat-seg">
              {Object.entries(CODE_TYPE_ZH).map(([k, zh]) => (
                <button key={k} className="plat-btn" data-active={f.type === k} onClick={() => setF(s => ({ ...s, type: k }))}>{zh}</button>
              ))}
            </div>
          </div>
          {f.type !== "shipping" && (
            <div className="field"><label>{f.type === "percent" ? "折扣百分比 %" : "折抵金額 NT$"}</label><input value={f.value} onChange={set("value")} inputMode="numeric" placeholder={f.type === "percent" ? "10" : "100"} /></div>
          )}
          <div className="field"><label>最低消費門檻 NT$（0 = 無）</label><input value={f.minSpend} onChange={set("minSpend")} inputMode="numeric" placeholder="0" /></div>
          <div className="field"><label>說明（顯示給顧客）</label><input value={f.note} onChange={set("note")} placeholder="全品 9 折" /></div>
          <label className="sync-toggle" style={{ marginTop: 4 }}>
            <input type="checkbox" checked={f.active} onChange={e => setF(s => ({ ...s, active: e.target.checked }))} /><span>啟用此折扣碼</span>
          </label>
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>取消</button>
          <button className="btn btn-primary" onClick={save}>{isNew ? "新增" : "儲存"}</button>
        </div>
      </div>
    </>
  );
}

Object.assign(window, { AdminPage });
