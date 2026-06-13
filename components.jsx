/* 奶霜物所 — shared UI components */
const { useState, useEffect, useRef, useCallback } = React;

/* —— helpers —— */
const NT = (n) => "NT$" + n.toLocaleString("en-US");
const cx = (...a) => a.filter(Boolean).join(" ");

/* —— line icons (UI, not imagery) —— */
const Icon = {
  cart: (p) => (<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 4h2l2.4 12.3a1.5 1.5 0 0 0 1.5 1.2h8.7a1.5 1.5 0 0 0 1.5-1.2L21 8H6"/><circle cx="9.5" cy="20.5" r="1.2"/><circle cx="18" cy="20.5" r="1.2"/></svg>),
  search: (p) => (<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>),
  heart: (p) => (<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M12 20s-7-4.3-9.3-8.4C1.2 8.7 2.6 5.5 5.8 5.5c1.9 0 3.2 1.1 4.2 2.4 1-1.3 2.3-2.4 4.2-2.4 3.2 0 4.6 3.2 3.1 6.1C19 15.7 12 20 12 20Z"/></svg>),
  menu: (p) => (<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><path d="M3 6h18M3 12h18M3 18h18"/></svg>),
  close: (p) => (<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><path d="M6 6l12 12M18 6 6 18"/></svg>),
  arrow: (p) => (<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5 12h14M13 6l6 6-6 6"/></svg>),
  plus: (p) => (<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" {...p}><path d="M12 5v14M5 12h14"/></svg>),
  minus: (p) => (<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" {...p}><path d="M5 12h14"/></svg>),
  check: (p) => (<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M5 12.5 10 17l9-10"/></svg>),
  star: (p) => (<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" {...p}><path d="m12 2 2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 18.6 6.1 20.2l1.2-6.6L2.5 9l6.6-.9Z"/></svg>),
  truck: (p) => (<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 6h11v9H3zM14 9h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg>),
  leaf: (p) => (<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M4 20c0-8 6-14 16-14 0 10-6 14-14 14"/><path d="M4 20c4-6 8-8 12-9"/></svg>),
  gift: (p) => (<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7S10.5 3 8 4s.5 3 4 3 4.5-2 2-3-2 3-2 3"/></svg>),
  user: (p) => (<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}><circle cx="12" cy="8" r="3.4"/><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5"/></svg>),
  bag: (p) => (<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>),
  camera: (p) => (<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" {...p}><path d="M3 8h3l1.5-2h9L17 8h4v11H3z"/><circle cx="12" cy="13" r="3.2"/></svg>),
};

/* —— image helper: downscale a File to a JPEG data URL —— */
function fileToDataURL(file, cb) {
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const max = 1100;
    let w = img.naturalWidth, h = img.naturalHeight;
    const s = Math.min(1, max / Math.max(w, h));
    w = Math.round(w * s); h = Math.round(h * s);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    c.getContext("2d").drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(url);
    cb(c.toDataURL("image/jpeg", 0.84));
  };
  img.onerror = () => { URL.revokeObjectURL(url); };
  img.src = url;
}

/* —— warm tonal placeholder that doubles as a drag-and-drop image slot ——
   Pass an `id` to make it fillable (drop a photo or click ＋照片). Filled images
   persist in localStorage and sync across every slot sharing the same id, so a
   product photo shows up in the grid, detail page, cart and checkout at once.
   Pass `readOnly` to mirror an image without showing upload controls. */
function Ph({ id, tint, label, tag, className, style, fit, readOnly }) {
  const KEY = id ? "naiso_img_" + id : null;
  const [img, setImg] = useState(() => (KEY ? localStorage.getItem(KEY) : null));
  const [over, setOver] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!KEY) return;
    setImg(localStorage.getItem(KEY));
    const h = (e) => { if (e.detail === id) setImg(localStorage.getItem(KEY)); };
    window.addEventListener("naiso-img", h);
    return () => window.removeEventListener("naiso-img", h);
  }, [KEY, id]);

  const save = (dataUrl) => {
    try { localStorage.setItem(KEY, dataUrl); }
    catch (err) { alert("照片太大無法儲存，請換一張小一點的圖片。"); return; }
    setImg(dataUrl);
    window.dispatchEvent(new CustomEvent("naiso-img", { detail: id }));
  };
  const onFile = (e) => { const f = e.target.files[0]; if (f) fileToDataURL(f, save); e.target.value = ""; };
  const pick = (e) => { e.stopPropagation(); inputRef.current && inputRef.current.click(); };
  const remove = (e) => { e.stopPropagation(); localStorage.removeItem(KEY); setImg(null); window.dispatchEvent(new CustomEvent("naiso-img", { detail: id })); };
  const onDrop = (e) => { e.preventDefault(); e.stopPropagation(); setOver(false); const f = e.dataTransfer.files[0]; if (f && f.type.startsWith("image/")) fileToDataURL(f, save); };

  // plain decorative / read-only mirror
  if (!KEY || readOnly) {
    return (
      <div className={cx("ph", img && "filled", className)} data-label={img ? "" : (label || "")} style={{ "--ph-tint": tint, ...style }}>
        {img ? <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: fit || "cover", display: "block" }} /> : (tag && <span className="ph-tag">{tag}</span>)}
      </div>
    );
  }

  return (
    <div className={cx("ph", "ph-fill", img && "filled", over && "over", className)}
         data-label={img ? "" : (label || "")} style={{ "--ph-tint": tint, ...style }}
         onDrop={onDrop} onDragOver={(e) => { e.preventDefault(); setOver(true); }}
         onDragLeave={() => setOver(false)}>
      {img && <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: fit || "cover", display: "block" }} />}
      {!img && tag && <span className="ph-tag">{tag}</span>}
      <input ref={inputRef} type="file" accept="image/*" onChange={onFile} onClick={(e) => e.stopPropagation()} style={{ display: "none" }} />
      <div className="ph-tools">
        {!img && <button type="button" className="ph-up" onClick={pick}><Icon.camera /> 加入照片</button>}
        {img && <button type="button" className="ph-up" onClick={pick}>更換</button>}
        {img && <button type="button" className="ph-up ghost" onClick={remove}>移除</button>}
      </div>
    </div>
  );
}

/* —— rating stars —— */
function Stars({ value, count }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--primary-d)" }}>
      <span style={{ display: "flex", gap: 2 }}>{[0,1,2,3,4].map(i => <Icon.star key={i} style={{ opacity: i < Math.round(value) ? 1 : 0.25 }} />)}</span>
      <span style={{ fontSize: 13, color: "var(--ink-2)" }}>{value.toFixed(1)}{count != null && <span className="faint"> · {count} 則評價</span>}</span>
    </div>
  );
}

/* —— reveal-on-scroll wrapper —— */
function Reveal({ children, delay = 0, tag = "div", className, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver((es) => {
      es.forEach(e => { if (e.isIntersecting) { setTimeout(() => el.setAttribute("data-in", "true"), delay); io.unobserve(el); } });
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);
  const Tag = tag;
  return <Tag ref={ref} className={cx("reveal", className)} {...rest}>{children}</Tag>;
}

/* —— Header —— */
function Header({ route, cartCount, user, onNav, onCart, onMenu, onLogout }) {
  const [scrolled, setScrolled] = useState(false);
  const [acct, setAcct] = useState(false);
  useEffect(() => {
    const onDoc = () => setAcct(false);
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const nav = [
    { k: "list:all", label: "全部商品" },
    { k: "list:tableware", label: "餐桌" },
    { k: "list:textile", label: "織品" },
    { k: "list:fragrance", label: "香氛" },
    { k: "list:storage", label: "收納" },
  ];
  const activeNav = (k) => {
    if (route.name === "list") return k === "list:" + (route.cat || "all");
    return false;
  };
  return (
    <header className="site-header" data-scrolled={scrolled}>
      <div className="container header-row">
        <button className="icon-btn menu-toggle" onClick={onMenu} aria-label="選單"><Icon.menu /></button>
        <a className="brand" onClick={() => onNav({ name: "home" })} style={{ cursor: "pointer", marginRight: 8 }}>
          <span className="brand-zh">奶霜物所</span>
          <span className="brand-lat">Naisō Studio</span>
        </a>
        <nav className="nav" style={{ marginInline: "auto" }}>
          {nav.map(n => (
            <a key={n.k} className="nav-link" data-active={activeNav(n.k)}
               onClick={() => onNav({ name: "list", cat: n.k.split(":")[1] })}>{n.label}</a>
          ))}
        </nav>
        <div className="header-actions">
          <button className="icon-btn" aria-label="搜尋"><Icon.search /></button>
          <div className="acct-wrap" onClick={(e) => e.stopPropagation()}>
            <button className="icon-btn" aria-label="帳號" title="帳號" data-active={acct} onClick={() => setAcct(v => !v)}><Icon.user /></button>
            {acct && (
              <div className="acct-menu">
                {user ? (
                  <>
                    <div className="am-head"><div className="am-name">{user.name}</div><div className="am-mail">{user.email}</div></div>
                    <button onClick={() => { setAcct(false); onNav({ name: "account" }); }}>會員中心</button>
                    <button onClick={() => { setAcct(false); onNav({ name: "account" }); }}>我的訂單</button>
                    <div className="am-div" />
                    <button onClick={() => { setAcct(false); onNav({ name: "admin" }); }}>商家後台</button>
                    <button className="am-out" onClick={() => { setAcct(false); onLogout && onLogout(); onNav({ name: "home" }); }}>登出</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => { setAcct(false); onNav({ name: "auth", mode: "login" }); }}>登入</button>
                    <button onClick={() => { setAcct(false); onNav({ name: "auth", mode: "register" }); }}>註冊會員</button>
                    <div className="am-div" />
                    <button onClick={() => { setAcct(false); onNav({ name: "admin" }); }}>商家後台</button>
                  </>
                )}
              </div>
            )}
          </div>
          <button className="icon-btn" aria-label="購物車" onClick={onCart}>
            <Icon.bag />
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}

/* —— Product card —— */
function ProductCard({ p, onOpen, onAdd, onToast }) {
  const stock = p.stock == null ? 25 : p.stock;
  const out = stock <= 0;
  const low = stock > 0 && stock <= 10;
  return (
    <div className={cx("prod-card", out && "is-out")} onClick={() => onOpen(p)}>
      <div className="prod-thumb">
        <Ph id={"prod_" + p.id} tint={p.tint} label={p.en} />
        {p.badge && !out && <span className={cx("prod-badge", p.was && "sale")}>{p.badge}</span>}
        {out && <span className="prod-badge out">售完</span>}
        {low && <span className="prod-badge low">僅剩 {stock}</span>}
        <button className="prod-fav" aria-label="收藏" onClick={(e) => { e.stopPropagation(); onToast && onToast("已加入收藏 ♡"); }}><Icon.heart /></button>
        <div className="prod-quick" onClick={(e) => e.stopPropagation()}>
          <button className="btn btn-soft btn-block btn-sm" disabled={out} onClick={() => onAdd(p)}>{out ? "暫時缺貨" : "加入購物車"}</button>
        </div>
      </div>
      <div className="prod-info">
        <span className="prod-cat">{(STORE_DATA.CATEGORIES.find(c => c.key === p.cat) || {}).en}</span>
        <span className="prod-name">{p.name}</span>
        <div className="prod-price">
          <span className="now">{NT(p.price)}</span>
          {p.was && <span className="was">{NT(p.was)}</span>}
        </div>
        <div className="swatches">
          {p.colors.map((c, i) => <span key={i} className="swatch" style={{ background: c.hex }} title={c.name} />)}
        </div>
      </div>
    </div>
  );
}

/* —— Footer —— */
function Footer({ onNav }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <div className="brand-zh" style={{ fontFamily: "var(--font-head)", fontWeight: 600 }}>奶霜物所</div>
            <p>把日子過得好看。我們為居家生活挑選溫潤、耐用、值得長久相伴的物件。</p>
            <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
              <button className="btn btn-soft btn-sm">Instagram</button>
              <button className="btn btn-soft btn-sm">Newsletter</button>
            </div>
          </div>
          <div className="footer-col">
            <h4>選購</h4>
            <a onClick={() => onNav({ name: "list", cat: "tableware" })}>餐桌器物</a>
            <a onClick={() => onNav({ name: "list", cat: "textile" })}>織品</a>
            <a onClick={() => onNav({ name: "list", cat: "fragrance" })}>香氛</a>
            <a onClick={() => onNav({ name: "list", cat: "storage" })}>收納</a>
          </div>
          <div className="footer-col">
            <h4>服務</h4>
            <a onClick={() => onNav({ name: "service" })}>運送與退換</a>
            <a onClick={() => onNav({ name: "service" })}>保養指南</a>
            <a onClick={() => onNav({ name: "service" })}>禮品包裝</a>
            <a onClick={() => onNav({ name: "service" })}>常見問題</a>
          </div>
          <div className="footer-col">
            <h4>關於</h4>
            <a onClick={() => onNav({ name: "about" })}>品牌故事</a>
            <a onClick={() => onNav({ name: "about" })}>實體門市</a>
            <a onClick={() => onNav({ name: "about" })}>聯絡我們</a>
            <a onClick={() => onNav({ name: "about" })}>批發合作</a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2024 奶霜物所 Naisō Studio · 台北市大安區溫州街 3 巷</span>
          <span style={{ display: "flex", gap: 16 }}><a onClick={() => onNav({ name: "admin" })} style={{ cursor: "pointer" }}>商家後台</a><span>隱私權政策 · 服務條款</span></span>
        </div>
      </div>
    </footer>
  );
}

Object.assign(window, { NT, cx, Icon, Ph, Stars, Reveal, Header, ProductCard, Footer });
