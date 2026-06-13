/* 奶霜物所 — main app: routing, cart, tweaks, toasts */
const { useState: useS, useEffect: useE, useCallback: useC } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "style": "soft",
  "primary": "oklch(0.60 0.105 45)",
  "fontHead": "serif",
  "radius": "12",
  "density": "regular"
}/*EDITMODE-END*/;

const FONT_MAP = {
  serif: '"Noto Serif TC", serif',
  sans: '"Noto Sans TC", sans-serif',
  kai: '"LXGW WenKai TC", "Noto Serif TC", serif',
};

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [route, setRoute] = useS({ name: "home" });
  const [cart, setCart] = useS([]);
  const [cartOpen, setCartOpen] = useS(false);
  const [menuOpen, setMenuOpen] = useS(false);
  const [toasts, setToasts] = useS([]);

  /* —— products: editable + persistent (seeded from data.js) —— */
  const [products, setProducts] = useS(() => {
    const seedStock = {}; STORE_DATA.PRODUCTS.forEach(p => { seedStock[p.id] = p.stock; });
    try { const s = localStorage.getItem("naiso_products"); if (s) { const arr = JSON.parse(s); return arr.map(p => ({ ...p, stock: p.stock == null ? (seedStock[p.id] != null ? seedStock[p.id] : 25) : p.stock })); } } catch (e) {}
    return STORE_DATA.PRODUCTS;
  });
  useE(() => { try { localStorage.setItem("naiso_products", JSON.stringify(products)); } catch (e) {} }, [products]);
  const upsertProduct = useC((p) => setProducts(list => {
    const i = list.findIndex(x => x.id === p.id);
    if (i >= 0) { const n = [...list]; n[i] = p; return n; }
    return [p, ...list];
  }), []);
  const deleteProduct = useC((id) => setProducts(list => list.filter(x => x.id !== id)), []);
  const importProducts = useC((rows) => setProducts(list => {
    const byId = new Map(list.map(p => [p.id, p]));
    rows.forEach(p => byId.set(p.id, p));
    return Array.from(byId.values());
  }), []);
  const resetProducts = useC(() => setProducts(STORE_DATA.PRODUCTS), []);
  const setStock = useC((id, stock) => setProducts(list => list.map(p => p.id === id ? { ...p, stock: Math.max(0, stock) } : p)), []);

  /* —— discount codes: persistent —— */
  const DEFAULT_CODES = [
    { code: "NAISO10", type: "percent", value: 10, minSpend: 0, active: true, note: "全品 9 折" },
    { code: "WELCOME100", type: "fixed", value: 100, minSpend: 800, active: true, note: "滿 800 減 100" },
    { code: "FREESHIP", type: "shipping", value: 0, minSpend: 0, active: true, note: "免運費" },
  ];
  const [codes, setCodes] = useS(() => {
    try { const s = localStorage.getItem("naiso_codes"); if (s) return JSON.parse(s); } catch (e) {}
    return DEFAULT_CODES;
  });
  useE(() => { try { localStorage.setItem("naiso_codes", JSON.stringify(codes)); } catch (e) {} }, [codes]);
  const upsertCode = useC((c, originalCode) => setCodes(list => {
    const key = (originalCode || c.code).toUpperCase();
    const i = list.findIndex(x => x.code.toUpperCase() === key);
    if (i >= 0) { const n = [...list]; n[i] = c; return n; }
    return [...list, c];
  }), []);
  const deleteCode = useC((code) => setCodes(list => list.filter(x => x.code.toUpperCase() !== code.toUpperCase())), []);
  const lookupCode = useC((input, subtotal) => {
    const c = codes.find(x => x.active && x.code.toUpperCase() === String(input).trim().toUpperCase());
    if (!c) return { ok: false, msg: "查無此折扣碼" };
    if (subtotal < (c.minSpend || 0)) return { ok: false, msg: `滿 ${NT(c.minSpend)} 才能使用` };
    return { ok: true, code: c };
  }, [codes]);

  /* —— orders: persistent —— */
  const [orders, setOrders] = useS(() => {
    try { const s = localStorage.getItem("naiso_orders"); if (s) return JSON.parse(s); } catch (e) {}
    return [];
  });
  useE(() => { try { localStorage.setItem("naiso_orders", JSON.stringify(orders)); } catch (e) {} }, [orders]);
  const setOrderStatus = useC((id, status) => setOrders(list => list.map(o => o.id === id ? { ...o, status, updatedAt: Date.now() } : o)), []);

  /* —— members + session: persistent —— */
  const [members, setMembers] = useS(() => {
    try { const s = localStorage.getItem("naiso_members"); if (s) return JSON.parse(s); } catch (e) {}
    return [];
  });
  useE(() => { try { localStorage.setItem("naiso_members", JSON.stringify(members)); } catch (e) {} }, [members]);
  const [session, setSession] = useS(() => { try { return localStorage.getItem("naiso_session") || null; } catch (e) { return null; } });
  useE(() => { try { session ? localStorage.setItem("naiso_session", session) : localStorage.removeItem("naiso_session"); } catch (e) {} }, [session]);
  const currentUser = session ? members.find(m => m.email === session) || null : null;

  const register = useC(({ email, name, password, phone }) => {
    email = email.trim().toLowerCase();
    let ok = true, msg = "";
    setMembers(list => {
      if (list.some(m => m.email === email)) { ok = false; msg = "此 Email 已註冊，請直接登入。"; return list; }
      return [...list, { email, name: name.trim(), password, phone: (phone || "").trim(), addresses: [], createdAt: Date.now() }];
    });
    if (ok) { setSession(email); }
    return { ok, msg };
  }, []);
  const login = useC(({ email, password }) => {
    email = email.trim().toLowerCase();
    const m = members.find(x => x.email === email);
    if (!m) return { ok: false, msg: "查無此帳號，請先註冊。" };
    if (m.password !== password) return { ok: false, msg: "密碼錯誤，請再試一次。" };
    setSession(email); return { ok: true };
  }, [members]);
  const logout = useC(() => { setSession(null); }, []);
  const updateMember = useC((patch) => setMembers(list => list.map(m => m.email === session ? { ...m, ...patch } : m)), [session]);
  const deleteMember = useC((email) => { setMembers(list => list.filter(m => m.email !== email)); if (email === session) setSession(null); }, [session]);

  /* —— apply tweaks to :root —— */
  useE(() => {
    const r = document.documentElement;
    r.setAttribute("data-style", t.style);
    r.setAttribute("data-density", t.density);
    r.style.setProperty("--primary", t.primary);
    r.style.setProperty("--radius", t.radius + "px");
    r.style.setProperty("--font-head", FONT_MAP[t.fontHead] || FONT_MAP.serif);
  }, [t.style, t.density, t.primary, t.radius, t.fontHead]);

  /* —— toast —— */
  const toast = useC((msg) => {
    const id = Date.now() + Math.random();
    setToasts(ts => [...ts, { id, msg }]);
    setTimeout(() => setToasts(ts => ts.filter(x => x.id !== id)), 2400);
  }, []);

  /* —— nav —— */
  const nav = useC((next) => {
    setMenuOpen(false); setCartOpen(false);
    setRoute(next);
    if (next.name !== "list") window.scrollTo({ top: 0 });
  }, []);
  const openProduct = useC((p) => { setRoute({ name: "detail", product: p }); window.scrollTo({ top: 0 }); }, []);

  /* —— cart —— */
  const addToCart = useC((p, opts) => {
    if (p.stock != null && p.stock <= 0) { toast("此商品目前缺貨"); return; }
    const o = opts || {};
    const color = o.color || p.colors[0].name;
    const size = o.size || p.sizes[0];
    const qty = o.qty || 1;
    const key = `${p.id}__${color}__${size}`;
    setCart(c => {
      const i = c.findIndex(x => x.key === key);
      if (i >= 0) { const n = [...c]; n[i] = { ...n[i], qty: n[i].qty + qty }; return n; }
      return [...c, { key, id: p.id, name: p.name, price: p.price, tint: p.tint, color, size, qty }];
    });
    toast(`已加入購物車 · ${p.name}`);
  }, [toast]);

  const changeQty = useC((key, d) => setCart(c => c.map(x => x.key === key ? { ...x, qty: x.qty + d } : x).filter(x => x.qty > 0)), []);
  const removeItem = useC((key) => setCart(c => c.filter(x => x.key !== key)), []);
  const cartCount = cart.reduce((s, x) => s + x.qty, 0);

  /* —— place order: create record, decrement stock, bind to member —— */
  const placeOrder = useC((details) => {
    const id = "NS" + Math.floor(100000 + Math.random() * 899999);
    const order = {
      id, createdAt: Date.now(), status: "pending",
      items: cart.map(it => ({ ...it })),
      ...details, // {customer, shipMethod, payMethod, totals}
      memberEmail: session || null,
    };
    setOrders(list => [order, ...list]);
    setProducts(list => list.map(p => {
      const inCart = cart.filter(it => it.id === p.id).reduce((s, it) => s + it.qty, 0);
      return inCart ? { ...p, stock: Math.max(0, (p.stock == null ? 25 : p.stock) - inCart) } : p;
    }));
    setCart([]);
    return id;
  }, [cart, session]);

  /* —— render route —— */
  let page;
  if (route.name === "home") page = <HomePage products={products} onNav={nav} onOpen={openProduct} onAdd={addToCart} onToast={toast} />;
  else if (route.name === "list") page = <ListPage products={products} route={route} onNav={(r, keep) => { setRoute(r); if (!keep) window.scrollTo({ top: 0 }); }} onOpen={openProduct} onAdd={addToCart} onToast={toast} />;
  else if (route.name === "detail") page = <DetailPage products={products} product={route.product} onNav={nav} onOpen={openProduct} onAdd={addToCart} onToast={toast} />;
  else if (route.name === "checkout") page = <CheckoutPage items={cart} user={currentUser} onLookupCode={lookupCode} onNav={nav} onPlaceOrder={placeOrder} />;
  else if (route.name === "service") page = <ServicePage onNav={nav} />;
  else if (route.name === "about") page = <AboutPage onNav={nav} />;
  else if (route.name === "auth") page = <AuthPage mode={route.mode} onNav={nav} onToast={toast} onLogin={login} onRegister={register} />;
  else if (route.name === "account") page = <AccountPage user={currentUser} orders={orders.filter(o => o.memberEmail === session)} onNav={nav} onToast={toast} onLogout={logout} onUpdate={updateMember} />;
  else if (route.name === "admin") page = <AdminPage products={products} orders={orders} members={members} codes={codes} onNav={nav} onToast={toast} onUpsert={upsertProduct} onDelete={deleteProduct} onImport={importProducts} onReset={resetProducts} onSetStock={setStock} onSetOrderStatus={setOrderStatus} onDeleteMember={deleteMember} onUpsertCode={upsertCode} onDeleteCode={deleteCode} />;

  // guard member-only routes
  if (route.name === "account" && !currentUser) page = <AuthPage mode="login" onNav={nav} onToast={toast} onLogin={login} onRegister={register} />;

  return (
    <>
      <Header route={route} cartCount={cartCount} user={currentUser} onNav={nav} onCart={() => setCartOpen(true)} onMenu={() => setMenuOpen(true)} onLogout={logout} />
      {page}
      {route.name !== "checkout" && route.name !== "admin" && route.name !== "auth" && <Footer onNav={nav} />}

      <CartDrawer open={cartOpen} items={cart} onClose={() => setCartOpen(false)}
        onQty={changeQty} onRemove={removeItem} onNav={nav}
        onCheckout={() => { setCartOpen(false); nav({ name: "checkout" }); }} />
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} onNav={nav} />

      <div className="toast-wrap">
        {toasts.map(t => (
          <div className="toast" key={t.id}><span className="ti"><Icon.check style={{ width: 16, height: 16 }} /></span>{t.msg}</div>
        ))}
      </div>

      {/* —— Tweaks —— */}
      <TweaksPanel title="Tweaks">
        <TweakSection label="風格方向" />
        <TweakRadio label="版面風格" value={t.style}
          options={[{ value: "soft", label: "溫潤" }, { value: "editorial", label: "編輯" }, { value: "gallery", label: "藝廊" }]}
          onChange={(v) => setTweak("style", v)} />
        <TweakSection label="外觀" />
        <TweakColor label="主色調" value={t.primary}
          options={["oklch(0.60 0.105 45)", "oklch(0.60 0.095 78)", "oklch(0.60 0.072 150)", "oklch(0.60 0.095 22)"]}
          onChange={(v) => setTweak("primary", v)} />
        <TweakRadio label="標題字體" value={t.fontHead}
          options={[{ value: "serif", label: "襯線" }, { value: "sans", label: "黑體" }, { value: "kai", label: "楷書" }]}
          onChange={(v) => setTweak("fontHead", v)} />
        <TweakRadio label="圓角" value={t.radius}
          options={[{ value: "2", label: "直角" }, { value: "12", label: "微圓" }, { value: "20", label: "圓潤" }]}
          onChange={(v) => setTweak("radius", v)} />
        <TweakRadio label="版面密度" value={t.density}
          options={[{ value: "comfy", label: "寬鬆" }, { value: "regular", label: "標準" }, { value: "compact", label: "緊湊" }]}
          onChange={(v) => setTweak("density", v)} />
      </TweaksPanel>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
