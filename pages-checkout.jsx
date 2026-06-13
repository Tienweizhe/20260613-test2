/* 奶霜物所 — cart drawer, checkout, mobile menu, toasts */

/* ====================== CART DRAWER ====================== */
function CartDrawer({ open, items, onClose, onQty, onRemove, onCheckout, onNav }) {
  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
  const freeAt = 1500;
  const remain = Math.max(0, freeAt - subtotal);
  const pct = Math.min(100, (subtotal / freeAt) * 100);
  return (
    <>
      <div className="scrim" data-open={open} onClick={onClose} />
      <aside className="drawer" data-open={open} aria-hidden={!open}>
        <div className="drawer-head">
          <h3>購物車 <span className="ct">{items.reduce((s, it) => s + it.qty, 0)} 件</span></h3>
          <button className="icon-btn" onClick={onClose} aria-label="關閉"><Icon.close /></button>
        </div>

        {items.length === 0 ? (
          <div className="drawer-body">
            <div className="empty-cart">
              <div className="ec-ic"><Icon.bag /></div>
              <p style={{ fontWeight: 500, color: "var(--ink)" }}>購物車是空的</p>
              <p style={{ marginTop: 6, fontSize: 14 }}>挑幾件溫潤的物件帶回家吧。</p>
              <button className="btn btn-primary" style={{ marginTop: 22 }} onClick={() => { onClose(); onNav({ name: "list", cat: "all" }); }}>開始選購</button>
            </div>
          </div>
        ) : (
          <>
            <div className="drawer-body">
              <div style={{ padding: "16px 0 8px" }}>
                <div style={{ fontSize: 13, color: "var(--ink-2)", marginBottom: 9 }}>
                  {remain > 0 ? <>再買 <b style={{ color: "var(--primary-d)" }}>{NT(remain)}</b> 即可免運</> : <b style={{ color: "var(--primary-d)" }}>已達免運門檻 ✓</b>}
                </div>
                <div style={{ height: 6, borderRadius: 100, background: "var(--line)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: pct + "%", background: "var(--primary)", borderRadius: 100, transition: "width .4s" }} />
                </div>
              </div>
              {items.map(it => (
                <div className="cart-line" key={it.key}>
                  <Ph id={"prod_" + it.id} tint={it.tint} label="" readOnly />
                  <div>
                    <div className="cl-name">{it.name}</div>
                    <div className="cl-var">{it.color} · {it.size}</div>
                    <div className="qty">
                      <button onClick={() => onQty(it.key, -1)} aria-label="減少"><Icon.minus /></button>
                      <span>{it.qty}</span>
                      <button onClick={() => onQty(it.key, 1)} aria-label="增加"><Icon.plus /></button>
                    </div>
                  </div>
                  <div className="cl-right">
                    <span className="cl-price">{NT(it.price * it.qty)}</span>
                    <button className="cl-remove" onClick={() => onRemove(it.key)}>移除</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="drawer-foot">
              <div className="summary-row"><span>小計</span><span style={{ fontFamily: "var(--font-lat)" }}>{NT(subtotal)}</span></div>
              <div className="summary-row"><span>運費</span><span>{remain > 0 ? NT(120) : "免運"}</span></div>
              <div className="summary-row total"><span>合計</span><span className="v">{NT(subtotal + (remain > 0 ? 120 : 0))}</span></div>
              <button className="btn btn-primary btn-lg btn-block" style={{ marginTop: 16 }} onClick={onCheckout}>前往結帳 <Icon.arrow /></button>
              <button className="btn btn-block" style={{ marginTop: 8, background: "transparent", color: "var(--ink-2)" }} onClick={onClose}>繼續選購</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}

/* ====================== MOBILE MENU ====================== */
function MobileMenu({ open, onClose, onNav }) {
  const nav = [
    ["all", "全部商品"], ["tableware", "餐桌"], ["textile", "織品"], ["fragrance", "香氛"], ["storage", "收納"],
  ];
  return (
    <>
      <div className="scrim" data-open={open} onClick={onClose} />
      <aside className="drawer" data-open={open} style={{ left: 0, right: "auto", transform: open ? "translateX(0)" : "translateX(-100%)", width: "min(360px, 86vw)" }}>
        <div className="drawer-head">
          <span className="brand-zh">奶霜物所</span>
          <button className="icon-btn" onClick={onClose} aria-label="關閉"><Icon.close /></button>
        </div>
        <div className="drawer-body" style={{ padding: "16px 26px" }}>
          {nav.map(([k, label]) => (
            <a key={k} onClick={() => { onNav({ name: "list", cat: k }); onClose(); }}
               style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "18px 0", borderBottom: "1px solid var(--line)", fontSize: 19, fontFamily: "var(--font-head)", cursor: "pointer" }}>
              {label}<Icon.arrow style={{ color: "var(--ink-3)" }} />
            </a>
          ))}
        </div>
      </aside>
    </>
  );
}

/* ====================== CHECKOUT ====================== */
const TW_CITIES = ["台北市", "新北市", "桃園市", "台中市", "台南市", "高雄市", "新竹市", "其他"];

function CheckoutPage({ items, user, onLookupCode, onNav, onPlaceOrder }) {
  const [step, setStep] = useState(0);
  const [shipMethod, setShipMethod] = useState("home");
  const [payMethod, setPayMethod] = useState("card");
  const [gift, setGift] = useState(false);
  const [promo, setPromo] = useState("");
  const [appliedCode, setAppliedCode] = useState(null);
  const [promoMsg, setPromoMsg] = useState(null);
  const [errors, setErrors] = useState({});
  const defaultAddr = (user && user.addresses && user.addresses[0]) || {};
  const [form, setForm] = useState({
    email: (user && user.email) || "", name: (user && user.name) || defaultAddr.name || "",
    phone: (user && user.phone) || "", city: defaultAddr.city || TW_CITIES[0],
    address: defaultAddr.address || "", note: "", card: "", exp: "", cvc: "",
  });
  const [placedId, setPlacedId] = useState(null);
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  useEffect(() => { window.scrollTo({ top: 0 }); }, [step]);

  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
  const baseShip = shipMethod === "pickup" || shipMethod === "store" ? 0 : (subtotal >= 1500 ? 0 : 120);
  const freeShip = appliedCode && appliedCode.type === "shipping";
  const shipFee = freeShip ? 0 : baseShip;
  const giftFee = gift ? 80 : 0;
  let discount = 0;
  if (appliedCode) {
    if (appliedCode.type === "percent") discount = Math.round(subtotal * appliedCode.value / 100);
    else if (appliedCode.type === "fixed") discount = Math.min(subtotal, appliedCode.value);
  }
  const total = Math.max(0, subtotal + shipFee + giftFee - discount);

  const applyPromo = () => {
    if (!promo.trim()) return;
    const res = onLookupCode(promo, subtotal);
    if (res.ok) { setAppliedCode(res.code); setPromoMsg({ ok: true, text: `已套用「${res.code.code}」· ${res.code.note}` }); }
    else { setAppliedCode(null); setPromoMsg({ ok: false, text: res.msg }); }
  };

  const validateInfo = () => {
    const e = {};
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = "請輸入有效的 Email";
    if (form.name.trim().length < 2) e.name = "請輸入收件人姓名";
    if (!/^09\d{8}$/.test(form.phone.replace(/\D/g, ""))) e.phone = "請輸入 10 碼手機號碼";
    if (form.address.trim().length < 4) e.address = "請輸入完整地址";
    setErrors(e); return Object.keys(e).length === 0;
  };
  const validatePay = () => {
    if (payMethod !== "card") { setErrors({}); return true; }
    const e = {};
    if (form.card.replace(/\s/g, "").length < 16) e.card = "請輸入 16 碼卡號";
    if (!/^\d{2}\/\d{2}$/.test(form.exp)) e.exp = "MM/YY";
    if (form.cvc.length < 3) e.cvc = "3 碼";
    setErrors(e); return Object.keys(e).length === 0;
  };

  const next = () => {
    if (step === 0 && !validateInfo()) return;
    if (step === 1) { setErrors({}); }
    if (step === 2) {
      if (!validatePay()) return;
      const id = onPlaceOrder({
        customer: { email: form.email, name: form.name, phone: form.phone, city: form.city, address: form.address, note: form.note },
        shipMethod, payMethod, gift,
        totals: { subtotal, shipFee, giftFee, discount, total },
        promoCode: appliedCode ? appliedCode.code : null,
      });
      setPlacedId(id); setStep(3); return;
    }
    setStep(s => s + 1);
  };

  if (items.length === 0 && step < 3) {
    return (
      <main className="checkout"><div className="container">
        <div className="empty-cart" style={{ padding: "120px 0" }}>
          <div className="ec-ic" style={{ width: 64, height: 64 }}><Icon.bag /></div>
          <p style={{ fontWeight: 500, color: "var(--ink)", fontSize: 18 }}>購物車是空的</p>
          <button className="btn btn-primary" style={{ marginTop: 22 }} onClick={() => onNav({ name: "list", cat: "all" })}>開始選購</button>
        </div>
      </div></main>
    );
  }

  if (step === 3) {
    return (
      <main className="checkout"><div className="container">
        <div className="confirm">
          <div className="check"><Icon.check style={{ width: 38, height: 38 }} /></div>
          <div className="eyebrow" style={{ marginBottom: 14 }}>Order Confirmed</div>
          <h1>謝謝你的訂購</h1>
          <p>我們已收到你的訂單，確認信將寄至 <b style={{ color: "var(--ink)" }}>{form.email || "你的信箱"}</b>。我們會盡快為你細心包裝、寄出。</p>
          <div className="order-id">訂單編號 <b>#{placedId || "NS000000"}</b></div>
          <div style={{ marginTop: 36, display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn btn-primary btn-lg" onClick={() => onNav({ name: "home" })}>回到首頁</button>
            <button className="btn btn-ghost btn-lg" onClick={() => onNav({ name: "account" })}>查看我的訂單</button>
          </div>
        </div>
      </div></main>
    );
  }

  const steps = ["配送資料", "運送方式", "付款"];

  return (
    <main className="checkout">
      <div className="container">
        <div className="breadcrumb"><a onClick={() => onNav({ name: "home" })}>首頁</a><Icon.arrow style={{ width: 12, height: 12 }} /><span>結帳</span></div>

        <div className="steps">
          {steps.map((s, i) => (
            <React.Fragment key={s}>
              <div className="step" data-state={i === step ? "active" : i < step ? "done" : ""}>
                <span className="num">{i < step ? <Icon.check style={{ width: 14, height: 14 }} /> : i + 1}</span>{s}
              </div>
              {i < steps.length - 1 && <div className="step-line" />}
            </React.Fragment>
          ))}
        </div>

        <div className="checkout-grid">
          <div>
            {/* STEP 0 — info */}
            {step === 0 && (
              <div>
                <div className="form-section">
                  <h3>聯絡資訊</h3>
                  <div className={cx("field", errors.email && "err")}>
                    <label>Email</label>
                    <input type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" />
                    <div className="msg">{errors.email}</div>
                  </div>
                </div>
                <div className="form-section">
                  <h3>配送地址</h3>
                  <div className={cx("field", errors.name && "err")}>
                    <label>收件人姓名</label>
                    <input value={form.name} onChange={set("name")} placeholder="王小明" />
                    <div className="msg">{errors.name}</div>
                  </div>
                  <div className={cx("field", errors.phone && "err")}>
                    <label>手機號碼</label>
                    <input value={form.phone} onChange={set("phone")} placeholder="0912 345 678" inputMode="numeric" />
                    <div className="msg">{errors.phone}</div>
                  </div>
                  <div className="field-row">
                    <div className="field">
                      <label>縣市</label>
                      <select value={form.city} onChange={set("city")}>{TW_CITIES.map(c => <option key={c}>{c}</option>)}</select>
                    </div>
                    <div className={cx("field", errors.address && "err")}>
                      <label>詳細地址</label>
                      <input value={form.address} onChange={set("address")} placeholder="大安區溫州街 3 巷 5 號" />
                      <div className="msg">{errors.address}</div>
                    </div>
                  </div>
                  <div className="field">
                    <label>訂單備註（選填）</label>
                    <textarea rows="2" value={form.note} onChange={set("note")} placeholder="配送時間偏好、包裝需求…" />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 1 — shipping */}
            {step === 1 && (
              <div className="form-section">
                <h3>選擇運送方式</h3>
                {[
                  ["home", "宅配到府", "黑貓宅急便 · 2–4 個工作天", subtotal >= 1500 ? "免運" : NT(120)],
                  ["pickup", "超商取貨", "全家 / 7-11 · 3–5 個工作天", "免運"],
                  ["store", "門市自取", "台北溫州街門市 · 隔日可取", NT(0) === "NT$0" ? "免運" : "免運"],
                ].map(([k, t, sub, price]) => (
                  <div key={k} className="radio-card" data-active={shipMethod === k} onClick={() => setShipMethod(k)}>
                    <span className="rdot" />
                    <div className="rc-main"><div className="rc-title">{t}</div><div className="rc-sub">{sub}</div></div>
                    <span className="rc-price">{price}</span>
                  </div>
                ))}
                <div className="radio-card" data-active={gift} onClick={() => setGift(g => !g)} style={{ marginTop: 20 }}>
                  <span className="rdot" style={{ borderRadius: 6 }} />
                  <div className="rc-main"><div className="rc-title">加購禮品包裝</div><div className="rc-sub">牛皮紙盒 + 棉繩 + 手寫卡片</div></div>
                  <span className="rc-price">{NT(80)}</span>
                </div>
              </div>
            )}

            {/* STEP 2 — payment */}
            {step === 2 && (
              <div className="form-section">
                <h3>付款方式</h3>
                {[
                  ["card", "信用卡 / 金融卡", "支援 Visa · Mastercard · JCB"],
                  ["linepay", "LINE Pay", "導向 LINE Pay 完成付款"],
                  ["atm", "ATM 轉帳", "取得虛擬帳號，3 日內付款"],
                ].map(([k, t, sub]) => (
                  <div key={k} className="radio-card" data-active={payMethod === k} onClick={() => setPayMethod(k)}>
                    <span className="rdot" />
                    <div className="rc-main"><div className="rc-title">{t}</div><div className="rc-sub">{sub}</div></div>
                  </div>
                ))}
                {payMethod === "card" && (
                  <div style={{ marginTop: 22 }}>
                    <div className={cx("field", errors.card && "err")}>
                      <label>卡號</label>
                      <input value={form.card} onChange={set("card")} placeholder="1234 5678 9012 3456" inputMode="numeric" />
                      <div className="msg">{errors.card}</div>
                    </div>
                    <div className="field-row">
                      <div className={cx("field", errors.exp && "err")}>
                        <label>有效期限</label>
                        <input value={form.exp} onChange={set("exp")} placeholder="MM/YY" />
                        <div className="msg">{errors.exp}</div>
                      </div>
                      <div className={cx("field", errors.cvc && "err")}>
                        <label>安全碼</label>
                        <input value={form.cvc} onChange={set("cvc")} placeholder="CVC" inputMode="numeric" maxLength="4" />
                        <div className="msg">{errors.cvc}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
              <button className="btn btn-ghost btn-lg" onClick={() => step === 0 ? onNav({ name: "list", cat: "all" }) : setStep(s => s - 1)}>
                {step === 0 ? "繼續選購" : "上一步"}
              </button>
              <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={next}>
                {step === 2 ? `確認付款 · ${NT(total)}` : "下一步"} <Icon.arrow />
              </button>
            </div>
          </div>

          {/* order summary */}
          <aside className="order-summary">
            <h3>訂單摘要</h3>
            {items.map(it => (
              <div className="os-line" key={it.key}>
                <Ph id={"prod_" + it.id} tint={it.tint} label="" readOnly />
                <div><div className="os-name">{it.name}</div><div className="os-qty">{it.color} · {it.size} · ×{it.qty}</div></div>
                <span className="os-price">{NT(it.price * it.qty)}</span>
              </div>
            ))}
            <div className="promo">
              <input value={promo} onChange={e => { setPromo(e.target.value); setPromoMsg(null); }} placeholder="折扣碼（試試 NAISO10）" onKeyDown={e => e.key === "Enter" && applyPromo()} />
              <button className="btn btn-soft btn-sm" onClick={applyPromo}>套用</button>
            </div>
            {promoMsg && (
              <div style={{ fontSize: 12.5, marginTop: -8, marginBottom: 10, color: promoMsg.ok ? "var(--primary-d)" : "var(--ink-3)" }}>
                {promoMsg.ok ? promoMsg.text + " ✓" : promoMsg.text}
              </div>
            )}
            <div className="os-totals">
              <div className="summary-row"><span>小計</span><span style={{ fontFamily: "var(--font-lat)" }}>{NT(subtotal)}</span></div>
              <div className="summary-row"><span>運費</span><span>{shipFee === 0 ? "免運" : NT(shipFee)}</span></div>
              {freeShip && <div className="summary-row" style={{ color: "var(--primary-d)" }}><span>運費優惠 ({appliedCode.code})</span><span>−{NT(baseShip)}</span></div>}
              {giftFee > 0 && <div className="summary-row"><span>禮品包裝</span><span>{NT(giftFee)}</span></div>}
              {discount > 0 && <div className="summary-row" style={{ color: "var(--primary-d)" }}><span>折扣 ({appliedCode.code})</span><span>−{NT(discount)}</span></div>}
              <div className="summary-row total"><span>合計</span><span className="v">{NT(total)}</span></div>
            </div>
            <div style={{ display: "flex", gap: 9, alignItems: "center", marginTop: 18, color: "var(--ink-3)", fontSize: 12.5 }}>
              <Icon.leaf style={{ width: 16, height: 16 }} /> 結帳即代表同意服務條款與隱私權政策
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

Object.assign(window, { CartDrawer, MobileMenu, CheckoutPage });
