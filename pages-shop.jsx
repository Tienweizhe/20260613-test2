/* 奶霜物所 — shop pages: Home, List, Detail */

/* ====================== HOME ====================== */
/* 可刪除 / 可編輯的分類英文標籤；刪除狀態存 localStorage */
function CatEn({ catKey, text }) {
  const KEY = "naiso_caten_hidden";
  const [hidden, setHidden] = useState(() => {
    try { return (JSON.parse(localStorage.getItem(KEY) || "[]")).includes(catKey); } catch (e) { return false; }
  });
  const remove = (e) => {
    e.preventDefault(); e.stopPropagation();
    setHidden(true);
    try {
      const arr = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (!arr.includes(catKey)) { arr.push(catKey); localStorage.setItem(KEY, JSON.stringify(arr)); }
    } catch (err) {}
  };
  if (hidden) return null;
  return (
    <div className="cat-en">
      <span>{text}</span>
      <button className="cat-en-del" title="刪除英文" aria-label="刪除英文" onClick={remove}>×</button>
    </div>
  );
}

function HomePage({ products, onNav, onOpen, onAdd, onToast }) {
  const { CATEGORIES, TESTIMONIAL } = STORE_DATA;
  const PRODUCTS = products;
  const featured = PRODUCTS.slice(0, 8);
  return (
    <main>
      {/* hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow hero-eyebrow">為日常 · 添一抹溫潤</div>
            <h1>把日子<br/>過得<em>好看</em>。</h1>
            <p className="hero-lede">奶霜物所為居家生活挑選溫潤、耐用、值得長久相伴的物件。陶瓷、亞麻、香氛——讓平凡的午後有了重量。</p>
            <div className="hero-cta">
              <button className="btn btn-primary btn-lg" onClick={() => onNav({ name: "list", cat: "all" })}>開始選購<Icon.arrow /></button>
              <button className="btn btn-ghost btn-lg" onClick={() => onNav({ name: "list", cat: "fragrance" })}>本季新品</button>
            </div>
          </div>
          <div className="hero-media">
            <Ph id="hero" className="hero-ph" tint="oklch(0.82 0.055 55)" label="Lifestyle · Hero" tag="主視覺 · 拖入照片" />
            <div className="hero-badge">
              <span className="num">12</span>
              <span className="lbl">職人手作 · 嚴選物件</span>
            </div>
          </div>
        </div>
      </section>

      {/* trust bar */}
      <div className="trust-bar">
        <div className="container trust-row">
          <div className="trust-item"><Icon.truck style={{ color: "var(--primary-d)" }} /> 滿 NT$1,500 免運</div>
          <div className="trust-item"><Icon.leaf style={{ color: "var(--primary-d)" }} /> 永續材質 · 友善包裝</div>
          <div className="trust-item"><Icon.gift style={{ color: "var(--primary-d)" }} /> 免費禮品包裝</div>
          <div className="trust-item"><Icon.heart style={{ color: "var(--primary-d)" }} /> 14 天無條件退換</div>
        </div>
      </div>

      {/* categories */}
      <section className="section">
        <div className="container" style={{ color: "rgb(234, 234, 234)" }}>
          <Reveal className="section-head">
            <div>
              <div className="eyebrow" style={{ marginBottom: 14 }}>Collections</div>
              <h2>依空間 · 選物</h2>
            </div>
            <a className="link-arrow" onClick={() => onNav({ name: "list", cat: "all" })}>看全部分類 <Icon.arrow /></a>
          </Reveal>
          <div className="cat-grid">
            {CATEGORIES.map((c, i) => (
              <Reveal key={c.key} tag="a" delay={i * 70} className="cat-card" onClick={() => onNav({ name: "list", cat: c.key })}>
                <Ph id={"cat_" + c.key} tint={c.tint} label={c.en} />
                <div className="cat-meta">
                  <div className="cat-zh">{c.zh}</div>
                  <CatEn catKey={c.key} text={c.en} />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* featured */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal className="section-head">
            <div>
              <div className="eyebrow" style={{ marginBottom: 14 }}>Best Sellers</div>
              <h2>精選物件</h2>
              <p className="sub">每一件都經過我們親手試用，留下最值得長久相伴的那些。</p>
            </div>
            <a className="link-arrow" onClick={() => onNav({ name: "list", cat: "all" })}>探索更多 <Icon.arrow /></a>
          </Reveal>
          <div className="prod-grid">
            {featured.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 60}>
                <ProductCard p={p} onOpen={onOpen} onAdd={onAdd} onToast={onToast} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* editorial feature */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal className="feature">
            <div className="feature-media">
              <Ph id="feature" tint="oklch(0.80 0.05 48)" label="Studio · Craft" tag="情境照 · 拖入照片" />
            </div>
            <div className="feature-body">
              <div className="eyebrow" style={{ marginBottom: 16 }}>Our Promise</div>
              <h2>慢一點，<br/>挑得久一點。</h2>
              <p>我們相信好物件值得被等待。每一款上架前，都會在自家廚房與客廳裡實際用上數週，從手感、耐用到清洗，逐一確認。</p>
              <ul className="feature-list">
                <li><span className="n">01</span><div><div className="t">職人手作</div><div className="d">與台灣與日本的小型工坊合作，保留手感溫度。</div></div></li>
                <li><span className="n">02</span><div><div className="t">永續材質</div><div className="d">天然亞麻、FSC 木材與大豆蠟，對環境溫柔。</div></div></li>
                <li><span className="n">03</span><div><div className="t">終身保養</div><div className="d">提供保養諮詢與維修服務，陪它走得更久。</div></div></li>
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* quote band */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal className="band">
            <div className="eyebrow">主理人筆記</div>
            <blockquote>{TESTIMONIAL.quote}</blockquote>
            <div className="by">{TESTIMONIAL.by}</div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

/* ====================== LIST ====================== */
function ListPage({ products, route, onNav, onOpen, onAdd, onToast }) {
  const { CATEGORIES } = STORE_DATA;
  const PRODUCTS = products;
  const [cat, setCat] = useState(route.cat || "all");
  const [sort, setSort] = useState("featured");
  useEffect(() => { setCat(route.cat || "all"); }, [route.cat]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [cat, route]);

  let items = PRODUCTS.filter(p => cat === "all" || p.cat === cat);
  items = [...items].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "rating") return b.rating - a.rating;
    return 0;
  });
  const catObj = CATEGORIES.find(c => c.key === cat);
  const title = cat === "all" ? "全部商品" : catObj.zh;
  const sub = cat === "all" ? "為居家生活挑選的每一件溫潤物件。" : catObj.desc;

  return (
    <main className="listing">
      <div className="container">
        <div className="breadcrumb">
          <a onClick={() => onNav({ name: "home" })}>首頁</a><Icon.arrow style={{ width: 12, height: 12 }} /><span>{title}</span>
        </div>
        <div className="list-hero">
          <div className="eyebrow" style={{ marginBottom: 16 }}>{cat === "all" ? "All Products" : catObj.en}</div>
          <h1>{title}</h1>
          <p className="sub">{sub}</p>
        </div>
        <div className="list-toolbar">
          <div className="filter-chips">
            <button className="chip" data-active={cat === "all"} onClick={() => { setCat("all"); onNav({ name: "list", cat: "all" }, true); }}>全部</button>
            {CATEGORIES.map(c => (
              <button key={c.key} className="chip" data-active={cat === c.key} onClick={() => { setCat(c.key); onNav({ name: "list", cat: c.key }, true); }}>{c.zh}</button>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span className="faint" style={{ fontSize: 13 }}>{items.length} 件商品</span>
            <label className="select">排序
              <select value={sort} onChange={e => setSort(e.target.value)}>
                <option value="featured">推薦</option>
                <option value="price-asc">價格低至高</option>
                <option value="price-desc">價格高至低</option>
                <option value="rating">評價最高</option>
              </select>
            </label>
          </div>
        </div>
        <div className="prod-grid">
          {items.map((p, i) => (
            <Reveal key={p.id} delay={(i % 4) * 50}>
              <ProductCard p={p} onOpen={onOpen} onAdd={onAdd} onToast={onToast} />
            </Reveal>
          ))}
        </div>
      </div>
    </main>
  );
}

/* ====================== DETAIL ====================== */
function DetailPage({ products, product, onNav, onOpen, onAdd, onToast }) {
  const { CATEGORIES } = STORE_DATA;
  const PRODUCTS = products;
  const [activeImg, setActiveImg] = useState(0);
  const [color, setColor] = useState(0);
  const [size, setSize] = useState(0);
  const [qty, setQty] = useState(1);
  const [openAcc, setOpenAcc] = useState("mat");
  useEffect(() => { window.scrollTo({ top: 0 }); setActiveImg(0); setColor(0); setSize(0); setQty(1); }, [product.id]);

  const catObj = CATEGORIES.find(c => c.key === product.cat);
  const related = PRODUCTS.filter(p => p.cat === product.cat && p.id !== product.id).slice(0, 4);
  const imgTints = [product.tint, "oklch(0.84 0.04 70)", "oklch(0.80 0.05 50)", "oklch(0.86 0.03 85)"];

  const addThis = () => onAdd(product, { color: product.colors[color].name, size: product.sizes[size], qty });
  const outOfStock = (product.stock == null ? 25 : product.stock) <= 0;

  const accs = [
    { k: "mat", title: "材質與規格", body: product.materials },
    { k: "care", title: "保養方式", body: product.care },
    { k: "ship", title: "運送與退換", body: "滿 NT$1,500 免運，一般約 2–4 個工作天送達。提供 14 天鑑賞期，未使用可申請退換。" },
  ];

  return (
    <main className="pdp">
      <div className="container">
        <div className="breadcrumb">
          <a onClick={() => onNav({ name: "home" })}>首頁</a><Icon.arrow style={{ width: 12, height: 12 }} />
          <a onClick={() => onNav({ name: "list", cat: product.cat })}>{catObj.zh}</a><Icon.arrow style={{ width: 12, height: 12 }} />
          <span>{product.name}</span>
        </div>

        <div className="pdp-grid">
          <div className="pdp-gallery">
            <div className="pdp-thumbs">
              {imgTints.map((t, i) => (
                <div key={i} className="pdp-thumb" data-active={i === activeImg} onClick={() => setActiveImg(i)}>
                  <Ph id={i === 0 ? "prod_" + product.id : "prod_" + product.id + "_" + i} tint={t} label="" readOnly />
                </div>
              ))}
            </div>
            <div className="pdp-main-img">
              <Ph id={activeImg === 0 ? "prod_" + product.id : "prod_" + product.id + "_" + activeImg} tint={imgTints[activeImg]} label={product.en} tag={`圖 ${activeImg + 1} / ${imgTints.length} · 拖入照片`} />
            </div>
          </div>

          <div className="pdp-info">
            <div className="eyebrow">{catObj.en}</div>
            <h1>{product.name}</h1>
            <div style={{ marginTop: 14 }}><Stars value={product.rating} count={product.reviews} /></div>
            <div className="pdp-price">
              <span className="now">{NT(product.price)}</span>
              {product.was && <span className="was">{NT(product.was)}</span>}
              {product.was && <span className="prod-badge sale" style={{ position: "static" }}>省 {NT(product.was - product.price)}</span>}
            </div>
            <div className="pdp-stock">
              {(() => {
                const stock = product.stock == null ? 25 : product.stock;
                if (stock <= 0) return <span className="ps-out">● 目前缺貨</span>;
                if (stock <= 10) return <span className="ps-low">● 僅剩 {stock} 件，手别太慢</span>;
                return <span className="ps-ok">● 現貨充足 · 快速出貨</span>;
              })()}
            </div>
            <p className="pdp-desc">{product.desc}</p>

            <div className="opt-group">
              <div className="opt-label">顏色 <span className="sel">{product.colors[color].name}</span></div>
              <div className="opt-row">
                {product.colors.map((c, i) => (
                  <span key={i} className="opt-color" data-active={i === color} style={{ background: c.hex }} title={c.name} onClick={() => setColor(i)} />
                ))}
              </div>
            </div>

            <div className="opt-group">
              <div className="opt-label">規格 <span className="sel">{product.sizes[size]}</span></div>
              <div className="opt-row">
                {product.sizes.map((s, i) => (
                  <button key={i} className="opt-pill" data-active={i === size} onClick={() => setSize(i)}>{s}</button>
                ))}
              </div>
            </div>

            <div className="pdp-buy">
              <div className="qty" style={{ marginTop: 0 }}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="減少"><Icon.minus /></button>
                <span>{qty}</span>
                <button onClick={() => setQty(q => q + 1)} aria-label="增加"><Icon.plus /></button>
              </div>
              <button className="btn btn-primary btn-lg" style={{ flex: 1 }} disabled={outOfStock} onClick={addThis}>{outOfStock ? "暗時缺貨" : `加入購物車 · ${NT(product.price * qty)}`}</button>
            </div>
            {!outOfStock && <button className="btn btn-ghost btn-lg btn-block" style={{ marginTop: 12 }} onClick={() => { addThis(); onNav({ name: "checkout" }); }}>直接購買</button>}

            <div style={{ display: "flex", gap: 20, marginTop: 22, color: "var(--ink-2)", fontSize: 13.5, flexWrap: "wrap" }}>
              <span style={{ display: "flex", gap: 8, alignItems: "center" }}><Icon.truck style={{ width: 17, height: 17, color: "var(--primary-d)" }} /> 滿額免運</span>
              <span style={{ display: "flex", gap: 8, alignItems: "center" }}><Icon.gift style={{ width: 17, height: 17, color: "var(--primary-d)" }} /> 可選禮品包裝</span>
              <span style={{ display: "flex", gap: 8, alignItems: "center" }}><Icon.leaf style={{ width: 17, height: 17, color: "var(--primary-d)" }} /> 友善材質</span>
            </div>

            <div className="pdp-meta">
              {accs.map(a => (
                <div key={a.k} className="acc" data-open={openAcc === a.k}>
                  <div className="acc-head" onClick={() => setOpenAcc(openAcc === a.k ? "" : a.k)}>
                    {a.title}<Icon.plus className="ic" />
                  </div>
                  <div className="acc-body"><div className="acc-body-inner">{a.body}</div></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* related */}
        <section className="section" style={{ paddingBottom: 0 }}>
          <div className="section-head"><h2 style={{ fontSize: "clamp(24px,2.6vw,34px)" }}>你可能也會喜歡</h2></div>
          <div className="prod-grid">
            {related.map((p, i) => (
              <Reveal key={p.id} delay={i * 60}><ProductCard p={p} onOpen={onOpen} onAdd={onAdd} onToast={onToast} /></Reveal>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

Object.assign(window, { HomePage, ListPage, DetailPage });
